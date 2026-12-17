import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Probe } from './codecs';
import { browserParts, encodeVideo, QUEUE_LIMIT } from './encode';
import type { EncodeParts, EncodeRequest, EncoderLike, EncoderInit } from './encode';
import { framePlan } from './framePlan';
import type { FrameSample } from './framePlan';
import type { ChunkLike, Muxer } from './mux';

afterEach(() => vi.unstubAllGlobals());

const webm: Extract<Probe, { ok: true }> = {
  ok: true, format: 'webm', mimeType: 'video/webm', muxCodec: 'vp8', label: 'VP8, software',
  config: { codec: 'vp8', width: 640, height: 360, bitrate: 20_000_000, framerate: 25 },
};

/** A WebM export of `lengthMs` at 25 frames a second that draws nothing, unless a test says otherwise. */
function request(lengthMs: number, change: Partial<EncodeRequest> = {}): EncodeRequest {
  return { format: 'webm', plan: framePlan({ frameRate: 25, lengthMs }), probe: webm, draw: () => {}, ...change };
}

/** Work that never ends, as a browser's may once it has broken. */
const never = () => new Promise<never>(() => {});

/** Work the test ends when it likes. */
function held<T>() {
  let end: (value: T) => void = () => {};
  let breakIt: (error: Error) => void = () => {};
  const work = new Promise<T>((resolve, reject) => { end = resolve; breakIt = reject; });
  return { work, end, breakIt };
}

/** A WebCodecs encoder stand-in: each frame encoded comes straight back out as a chunk, unless `queue` holds it. */
class FakeEncoder implements EncoderLike<FakeFrame> {
  encodeQueueSize = 0;
  readonly encoded: { timestamp: number; keyFrame: boolean }[] = [];
  readonly configure = vi.fn();
  readonly close = vi.fn();
  readonly flush = vi.fn(async () => {});
  readonly listeners = new Set<() => void>();
  encodeError: Error | null = null;
  readonly init: EncoderInit;
  constructor(init: EncoderInit) { this.init = init; }
  encode(frame: FakeFrame, options: { keyFrame: boolean }) {
    if (this.encodeError) throw this.encodeError;
    const { timestamp } = frame;
    this.encoded.push({ timestamp, keyFrame: options.keyFrame });
    const type = options.keyFrame ? 'key' : 'delta';
    const out: ChunkLike = { type, timestamp, duration: 40_000, byteLength: 1, copyTo: () => {} };
    this.init.output(out, undefined);
  }
  addEventListener(_: 'dequeue', listener: () => void) { this.listeners.add(listener); }
  removeEventListener(_: 'dequeue', listener: () => void) { this.listeners.delete(listener); }
  dequeue() { this.encodeQueueSize = 0; for (const l of [...this.listeners]) l(); }
}
class FakeFrame {
  readonly close = vi.fn();
  readonly timestamp: number;
  constructor(timestamp: number) { this.timestamp = timestamp; }
}

/** The first of a list, which the test has made sure is there. */
function first<T>(list: readonly T[]): T {
  const [item] = list;
  if (item === undefined) throw new Error('nothing there yet');
  return item;
}

function harness(change: Partial<EncodeParts<FakeFrame>> = {}) {
  const encoders: FakeEncoder[] = [];
  const frames: FakeFrame[] = [];
  const added: number[] = [];
  const muxer = {
    add: vi.fn((c: ChunkLike) => { added.push(c.timestamp); return Promise.resolve(); }),
    finalize: vi.fn(() => Promise.resolve(new Uint8Array([7, 7]))),
    cancel: vi.fn(() => Promise.resolve()),
  } satisfies Muxer;
  const parts = {
    makeEncoder: (init) => { const e = new FakeEncoder(init); encoders.push(e); return e; },
    makeFrame: (sample) => { const f = new FakeFrame(sample.timestampUs); frames.push(f); return f; },
    loadMuxer: vi.fn(() => Promise.resolve(muxer)),
    wait: vi.fn(() => Promise.resolve()),
    ...change,
  } satisfies EncodeParts<FakeFrame>;
  return { parts, encoders, frames, added, muxer };
}

describe('the WebCodecs loop (v3 _exportWebCodecs, VideoExporter.js:554)', () => {
  it('draws, encodes and muxes every frame of the plan in order, finalizes once and closes everything', async () => {
    const { parts, encoders, frames, added, muxer } = harness();
    const drawn: FrameSample[] = [];
    const progress: number[] = [];
    const asked = request(3000, { draw: (s) => { drawn.push(s); }, onProgress: (p) => progress.push(p) });
    const { plan } = asked;
    const result = await encodeVideo(asked, parts);
    expect(result).toEqual({ kind: 'done', bytes: new Uint8Array([7, 7]), mimeType: 'video/webm', frames: 75 });
    expect(drawn.map((s) => s.frameIndex)).toEqual([...plan.samples()].map((s) => s.frameIndex));
    const [encoder] = encoders;
    expect(encoder?.configure).toHaveBeenCalledWith(webm.config);
    expect(encoder?.encoded.map((e) => e.timestamp)).toEqual([...plan.samples()].map((s) => s.timestampUs));
    expect(encoder?.encoded.filter((e) => e.keyFrame).map((e) => encoder.encoded.indexOf(e))).toEqual([0, 60]);
    expect(added).toEqual(encoder?.encoded.map((e) => e.timestamp));
    expect(frames.every((f) => f.close.mock.calls.length === 1)).toBe(true);
    expect(parts.wait).toHaveBeenCalledTimes(75);
    expect(progress.at(-1)).toBe(100);
    expect(encoder?.close).toHaveBeenCalledOnce();
    expect(muxer.finalize).toHaveBeenCalledOnce();
    expect(muxer.cancel).not.toHaveBeenCalled();
  });

  it('refuses a probe made for another format before it loads or draws anything (v3 format lock)', async () => {
    const { parts, encoders } = harness();
    const draw = vi.fn();
    const result = await encodeVideo(request(1000, { format: 'mp4', draw }), parts);
    expect(result).toMatchObject({ kind: 'failed' });
    expect(draw).not.toHaveBeenCalled();
    expect(encoders).toHaveLength(0);
    expect(parts.loadMuxer).not.toHaveBeenCalled();
  });

  it(`holds the next frame while the encoder has more than ${QUEUE_LIMIT} queued, until it takes one`, async () => {
    const { parts, encoders } = harness();
    let drawn = 0;
    let release: () => void = () => {};
    const done = encodeVideo(request(200, { draw: () => {
      drawn += 1;
      if (drawn === 2) { const e = first(encoders); e.encodeQueueSize = QUEUE_LIMIT + 1; release = () => e.dequeue(); }
    } }), parts);
    await vi.waitFor(() => expect(encoders[0]?.listeners.size).toBe(1));
    expect(drawn).toBe(2);
    release();
    expect(await done).toMatchObject({ kind: 'done', frames: 5 });
    expect(drawn).toBe(5);
    expect(encoders[0]?.listeners.size).toBe(0);
  });

  it('Cancel while held by the queue ends at once: encoder closed, muxer cancelled, never finalized', async () => {
    const { parts, encoders, muxer } = harness();
    const stop = new AbortController();
    let drawn = 0;
    const done = encodeVideo(request(1000, { signal: stop.signal, draw: () => {
      drawn += 1;
      if (drawn === 3) first(encoders).encodeQueueSize = QUEUE_LIMIT + 1;
    } }), parts);
    await vi.waitFor(() => expect(encoders[0]?.listeners.size).toBe(1));
    stop.abort();
    expect(await done).toEqual({ kind: 'cancelled' });
    expect(drawn).toBe(3);
    expect(encoders[0]?.listeners.size).toBe(0);
    expect(encoders[0]?.close).toHaveBeenCalledOnce();
    expect(muxer.cancel).toHaveBeenCalledOnce();
    expect(muxer.finalize).not.toHaveBeenCalled();
  });

  it('an error the encoder reports while the loop is held by the queue ends the wait with that error', async () => {
    const broke = new DOMException('encoder broke');
    const { parts, encoders, muxer } = harness();
    const done = encodeVideo(request(1000, { draw: (s) => {
      if (s.frameIndex === 2) first(encoders).encodeQueueSize = QUEUE_LIMIT + 1;
    } }), parts);
    await vi.waitFor(() => expect(encoders[0]?.listeners.size).toBe(1));
    first(encoders).init.error(broke); // no dequeue follows
    expect(await done).toEqual({ kind: 'failed', error: broke });
    expect(encoders[0]?.listeners.size).toBe(0);
    expect(encoders[0]?.close).toHaveBeenCalledOnce();
    expect(muxer.cancel).toHaveBeenCalledOnce();
  });

  it('Cancel while the encoder flushes, or while the muxer takes the last frames, ends at once', async () => {
    const flushers: FakeEncoder[] = [];
    const flushing = harness({ makeEncoder: (init) => {
      const e = new FakeEncoder(init);
      e.flush.mockImplementation(never);
      flushers.push(e);
      return e;
    } });
    const stopFlush = new AbortController();
    const one = encodeVideo(request(200, { signal: stopFlush.signal }), flushing.parts);
    await vi.waitFor(() => expect(flushers[0]?.flush).toHaveBeenCalled());
    stopFlush.abort();
    expect(await one).toEqual({ kind: 'cancelled' });
    expect(flushers[0]?.close).toHaveBeenCalledOnce();
    expect(flushing.muxer.cancel).toHaveBeenCalledOnce();
    expect(flushing.muxer.finalize).not.toHaveBeenCalled();

    const muxing = harness();
    const stopMux = new AbortController();
    muxing.muxer.add.mockImplementation(never);
    const two = encodeVideo(request(200, { signal: stopMux.signal }), muxing.parts);
    await vi.waitFor(() => expect(muxing.encoders[0]?.flush).toHaveBeenCalled());
    stopMux.abort();
    expect(await two).toEqual({ kind: 'cancelled' });
    expect(muxing.muxer.cancel).toHaveBeenCalledOnce();
    expect(muxing.muxer.finalize).not.toHaveBeenCalled();
  });

  it('Cancel while mediabunny loads ends at once, and a muxer that arrives after is cancelled unused', async () => {
    const loading = held<Muxer>();
    const { parts, encoders, muxer } = harness({ loadMuxer: () => loading.work });
    const stop = new AbortController();
    const done = encodeVideo(request(1000, { signal: stop.signal }), parts);
    stop.abort();
    expect(await done).toEqual({ kind: 'cancelled' });
    expect(encoders).toHaveLength(0);
    expect(muxer.cancel).not.toHaveBeenCalled();
    loading.end(muxer);
    await vi.waitFor(() => expect(muxer.cancel).toHaveBeenCalledOnce());
    expect(encoders).toHaveLength(0);
  });

  it('Cancel as a wait begins ends it too, though its work never does', async () => {
    const stop = new AbortController();
    const { parts } = harness({ loadMuxer: () => { stop.abort(); return never(); } });
    expect(await encodeVideo(request(1000, { signal: stop.signal }), parts)).toEqual({ kind: 'cancelled' });
  });

  it('a load that fails is the answer, and one that fails after Cancel is unheard', async () => {
    const offline = new Error('could not load');
    const failed = harness({ loadMuxer: () => Promise.reject(offline) });
    expect(await encodeVideo(request(1000), failed.parts)).toEqual({ kind: 'failed', error: offline });
    expect(failed.encoders).toHaveLength(0);

    const loading = held<Muxer>();
    const stop = new AbortController();
    const late = encodeVideo(request(1000, { signal: stop.signal }), harness({ loadMuxer: () => loading.work }).parts);
    stop.abort();
    expect(await late).toEqual({ kind: 'cancelled' });
    loading.breakIt(offline); // Vitest fails the run on a rejection nobody handles
    await new Promise((resolve) => { setTimeout(resolve, 0); });
  });

  it('Cancel while the file is finalized ends at once, and no video is answered', async () => {
    const finishing = held<Uint8Array<ArrayBuffer>>();
    const { parts, muxer } = harness();
    muxer.finalize.mockImplementation(() => finishing.work);
    const stop = new AbortController();
    const done = encodeVideo(request(200, { signal: stop.signal }), parts);
    await vi.waitFor(() => expect(muxer.finalize).toHaveBeenCalledOnce());
    stop.abort();
    expect(await done).toEqual({ kind: 'cancelled' });
    expect(muxer.cancel).toHaveBeenCalledOnce();
    finishing.end(new Uint8Array([7, 7]));

    const last = harness();
    const stopLast = new AbortController();
    last.muxer.finalize.mockImplementation(() => { stopLast.abort(); return Promise.resolve(new Uint8Array([7, 7])); });
    expect(await encodeVideo(request(200, { signal: stopLast.signal }), last.parts)).toEqual({ kind: 'cancelled' });
  });

  it('a file that cannot be finalized fails the export with that error, and the muxer is cancelled', async () => {
    const full = new Error('no room');
    const { parts, muxer } = harness();
    muxer.finalize.mockRejectedValueOnce(full);
    expect(await encodeVideo(request(200), parts)).toEqual({ kind: 'failed', error: full });
    expect(muxer.cancel).toHaveBeenCalledOnce();
  });

  it('Cancel, or an error, ends at once while a frame is drawn or the page has its turn', async () => {
    const stopDraw = new AbortController();
    const drawing = harness();
    const draw = vi.fn((s: FrameSample) => (s.frameIndex === 2 ? never() : undefined));
    const one = encodeVideo(request(1000, { signal: stopDraw.signal, draw }), drawing.parts);
    await vi.waitFor(() => expect(draw).toHaveBeenCalledTimes(3));
    stopDraw.abort();
    expect(await one).toEqual({ kind: 'cancelled' });
    expect(drawing.encoders[0]?.encoded).toHaveLength(2);

    const broke = new DOMException('encoder broke');
    const turn = harness({ wait: vi.fn(never) });
    const two = encodeVideo(request(1000), turn.parts);
    await vi.waitFor(() => expect(turn.parts.wait).toHaveBeenCalledOnce());
    first(turn.encoders).init.error(broke);
    expect(await two).toEqual({ kind: 'failed', error: broke });
    expect(turn.encoders[0]?.encoded).toHaveLength(1);
  });

  it('a frame drawn as Cancel comes is not encoded', async () => {
    const stop = new AbortController();
    const { parts, encoders, frames } = harness();
    const draw = async (s: FrameSample) => { await Promise.resolve(); if (s.frameIndex === 2) stop.abort(); };
    expect(await encodeVideo(request(1000, { signal: stop.signal, draw }), parts)).toEqual({ kind: 'cancelled' });
    expect(encoders[0]?.encoded).toHaveLength(2);
    expect(frames).toHaveLength(2);
  });

  it('writes no packet still waiting once one is refused, or once the export is cancelled', async () => {
    const refused = new Error('packet refused');
    const firstPacket = held<void>();
    const failing = harness();
    failing.muxer.add.mockImplementation(() => firstPacket.work);
    const one = encodeVideo(request(200), failing.parts);
    await vi.waitFor(() => expect(failing.encoders[0]?.flush).toHaveBeenCalled()); // four more packets wait behind it
    firstPacket.breakIt(refused);
    expect(await one).toEqual({ kind: 'failed', error: refused });
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(failing.muxer.add).toHaveBeenCalledOnce();

    const taking = held<void>();
    const stop = new AbortController();
    const stopping = harness();
    stopping.muxer.add.mockImplementation(() => taking.work);
    const two = encodeVideo(request(200, { signal: stop.signal }), stopping.parts);
    await vi.waitFor(() => expect(stopping.encoders[0]?.flush).toHaveBeenCalled());
    stop.abort();
    expect(await two).toEqual({ kind: 'cancelled' });
    taking.end();
    await new Promise((resolve) => { setTimeout(resolve, 0); });
    expect(stopping.muxer.add).toHaveBeenCalledOnce();
  });

  it('Cancel between frames stops before the next frame is drawn', async () => {
    const { parts, muxer } = harness();
    const stop = new AbortController();
    const draw = vi.fn((s: FrameSample) => { if (s.frameIndex === 2) stop.abort(); });
    const result = await encodeVideo(request(1000, { signal: stop.signal, draw }), parts);
    expect(result).toEqual({ kind: 'cancelled' });
    expect(draw).toHaveBeenCalledTimes(3);
    expect(muxer.cancel).toHaveBeenCalledOnce();
  });

  it('a signal already aborted loads and draws nothing', async () => {
    const { parts } = harness();
    const draw = vi.fn();
    const result = await encodeVideo(request(1000, { signal: AbortSignal.abort(), draw }), parts);
    expect(result).toEqual({ kind: 'cancelled' });
    expect(draw).not.toHaveBeenCalled();
    expect(parts.loadMuxer).not.toHaveBeenCalled();
  });

  it('closes the frame, the encoder and the muxer when encode throws, and keeps that error (v3 clean-up)', async () => {
    const failure = new Error('encode failed');
    const { parts, encoders, frames, muxer } = harness({
      makeEncoder: (init) => {
        const e = new FakeEncoder(init);
        e.encodeError = failure;
        encoders.push(e);
        return e;
      },
    });
    muxer.cancel.mockRejectedValueOnce(new Error('cancel failed too'));
    const result = await encodeVideo(request(1000), parts);
    expect(result).toEqual({ kind: 'failed', error: failure });
    expect(frames).toHaveLength(1);
    expect(frames[0]?.close).toHaveBeenCalledOnce();
    expect(encoders[0]?.close).toHaveBeenCalledOnce();
    expect(muxer.cancel).toHaveBeenCalledOnce();
    expect(muxer.finalize).not.toHaveBeenCalled();
  });

  it('waits for the muxer to cancel before it answers a failed draw', async () => {
    const failure = new Error('draw failed');
    const { parts, muxer } = harness();
    let cancelled = false;
    muxer.cancel.mockImplementationOnce(async () => {
      await new Promise((resolve) => { setTimeout(resolve, 5); });
      cancelled = true;
    });
    const result = await encodeVideo(request(1000, { draw: () => { throw failure; } }), parts);
    expect(result).toEqual({ kind: 'failed', error: failure });
    expect(cancelled).toBe(true);
  });

  it('an error the encoder reports later, or a packet the muxer refuses, fails the export', async () => {
    const late = new DOMException('encoder broke');
    const one1 = harness();
    const one = await encodeVideo(request(1000, { draw: (s) => {
      if (s.frameIndex === 4) first(one1.encoders).init.error(late);
    } }), one1.parts);
    expect(one).toEqual({ kind: 'failed', error: late });
    expect(one1.muxer.finalize).not.toHaveBeenCalled();

    const refused = new Error('packet refused');
    const second = harness();
    second.muxer.add.mockRejectedValueOnce(refused);
    const two = await encodeVideo(request(1000), second.parts);
    expect(two).toEqual({ kind: 'failed', error: refused });
    expect(second.muxer.finalize).not.toHaveBeenCalled();
    expect(second.muxer.cancel).toHaveBeenCalledOnce();
  });

  it('keeps the first error when a later one follows, and when encode then throws on the broken encoder', async () => {
    const broke = new DOMException('encoder broke');
    const refusedLater = new Error('packet refused after');
    const one = harness();
    one.muxer.add.mockImplementation((c: ChunkLike) => {
      if (c.timestamp !== 80_000) return Promise.resolve();
      first(one.encoders).init.error(broke); // the encoder breaks while its third frame is being written,
      return Promise.reject(refusedLater); // which the muxer then refuses
    });
    expect(await encodeVideo(request(1000), one.parts)).toEqual({ kind: 'failed', error: broke });
    expect(one.muxer.add).toHaveBeenCalledTimes(3);

    const both = harness();
    const twice = await encodeVideo(request(1000, { draw: (s) => {
      if (s.frameIndex !== 2) return;
      first(both.encoders).init.error(broke);
      first(both.encoders).init.error(new DOMException('and again'));
    } }), both.parts);
    expect(twice).toEqual({ kind: 'failed', error: broke });

    const closed = new DOMException('encode on a closed encoder', 'InvalidStateError');
    const two = harness();
    const result = await encodeVideo(request(1000, { draw: (s) => {
      if (s.frameIndex !== 2) return;
      const e = first(two.encoders);
      e.encode = () => { e.init.error(broke); throw closed; };
    } }), two.parts);
    expect(result).toEqual({ kind: 'failed', error: broke });
    expect(two.frames).toHaveLength(3);
    expect(two.frames.at(-1)?.close).toHaveBeenCalledOnce();
  });
});

describe('stopping at any moment', () => {
  /** Lets `turns` turns of the microtask queue pass: a loop that waits can be caught between any two of its steps. */
  const pass = async (turns: number) => { for (let turn = 0; turn < turns; turn += 1) await Promise.resolve(); };

  /** A three-frame export whose every step is noted in order; it stops listening to its signal as it answers. */
  function noted(change: Partial<EncodeRequest> = {}) {
    const happened: string[] = [];
    const stop = new AbortController();
    const made = harness();
    const { makeFrame } = made.parts;
    made.parts.makeFrame = (sample) => { happened.push('frame'); return makeFrame(sample); };
    made.muxer.add.mockImplementation(() => { happened.push('add'); return Promise.resolve(); });
    made.muxer.finalize.mockImplementation(() => {
      happened.push('finalize');
      return Promise.resolve(new Uint8Array([7]));
    });
    made.muxer.cancel.mockImplementation(() => { happened.push('cancel'); return Promise.resolve(); });
    const letGo = vi.spyOn(stop.signal, 'removeEventListener');
    const drawing = { draw: () => Promise.resolve(), signal: stop.signal, ...change };
    const done = encodeVideo(request(120, drawing), made.parts);
    return { ...made, happened, stop, done, answered: () => letGo.mock.calls.length > 0 };
  }

  it.each(['Cancel', 'an error'])('%s between any two steps: nothing goes on after it', async (how) => {
    const broke = new DOMException('encoder broke');
    const lastSteps = new Set<string | undefined>();
    let turns = 0;
    for (let finished = false; !finished; turns += 1) {
      const { happened, stop, encoders, muxer, done, answered } = noted();
      await pass(turns);
      const [encoder] = encoders;
      if (how !== 'Cancel' && !encoder) continue; // nothing to report an error yet
      finished = answered();
      const before = happened.length;
      lastSteps.add(happened.at(-1));
      if (how === 'Cancel') stop.abort(); else encoder?.init.error(broke);
      const answer = await done;
      await pass(20);
      const after = happened.slice(before);
      if (finished) {
        expect(answer, `stopped after ${String(turns)} turns`).toMatchObject({ kind: 'done' });
      } else {
        expect(answer, `stopped after ${String(turns)} turns`)
          .toEqual(how === 'Cancel' ? { kind: 'cancelled' } : { kind: 'failed', error: broke });
        expect(after, `stopped after ${String(turns)} turns`).toEqual(['cancel']);
        expect(muxer.cancel).toHaveBeenCalledOnce();
      }
    }
    expect([...lastSteps]).toEqual(expect.arrayContaining(['frame', 'add', 'finalize'])); // caught in every part of it
  });

  it('a drawing that fails while a packet is being written leaves the packets behind it unwritten', async () => {
    const failure = new Error('draw failed');
    for (const failing of [() => { throw failure; }, () => Promise.reject(failure)]) {
      for (let turns = 0; turns < 60; turns += 1) {
        const packet = held<void>();
        const { happened, muxer, done } = noted({ draw: (s) => (s.frameIndex === 2 ? failing() : undefined) });
        muxer.add.mockImplementation(() => { happened.push('add'); return packet.work; });
        await pass(turns);
        packet.end();
        expect(await done).toEqual({ kind: 'failed', error: failure });
        await pass(20);
        expect(happened.slice(happened.indexOf('cancel')), `written after ${String(turns)} turns`).not.toContain('add');
        expect(muxer.cancel).toHaveBeenCalledOnce();
      }
    }
  });

  it('answers with what came first: Cancel, or an error', async () => {
    const broke = new DOMException('encoder broke');
    const cancelled = noted({ draw: never });
    await vi.waitFor(() => expect(cancelled.encoders).toHaveLength(1));
    cancelled.stop.abort();
    first(cancelled.encoders).init.error(broke);
    expect(await cancelled.done).toEqual({ kind: 'cancelled' });

    const failed = noted({ draw: never });
    await vi.waitFor(() => expect(failed.encoders).toHaveLength(1));
    first(failed.encoders).init.error(broke);
    failed.stop.abort();
    expect(await failed.done).toEqual({ kind: 'failed', error: broke });
  });
});

describe("the browser's parts", () => {
  it("builds WebCodecs' encoder and frames from the canvas, and waits with scheduler.yield if it can", async () => {
    const built: unknown[][] = [];
    vi.stubGlobal('VideoEncoder', class { constructor(...args: unknown[]) { built.push(['encoder', ...args]); } });
    vi.stubGlobal('VideoFrame', class { constructor(...args: unknown[]) { built.push(['frame', ...args]); } });
    const yieldNow = vi.fn(() => Promise.resolve());
    vi.stubGlobal('scheduler', { yield: yieldNow });
    const canvas = new VideoFrame(new Uint8Array(4), { format: 'RGBA', codedWidth: 1, codedHeight: 1, timestamp: 0 });
    built.length = 0;
    const parts = browserParts(canvas);
    const init: EncoderInit = { output: () => {}, error: () => {} };
    parts.makeEncoder(init);
    parts.makeFrame(framePlan({ frameRate: 25, lengthMs: 1000 }).sampleAt(2));
    await parts.wait();
    expect(built).toEqual([['encoder', init], ['frame', canvas, { timestamp: 80_000, duration: 40_000 }]]);
    expect(yieldNow).toHaveBeenCalledOnce();
    vi.stubGlobal('scheduler', undefined);
    await expect(browserParts(canvas).wait()).resolves.toBeUndefined();
  });
});

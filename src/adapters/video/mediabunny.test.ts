import { describe, expect, it, vi } from 'vitest';

const seen = vi.hoisted(() => ({ loads: 0 }));
vi.mock('mediabunny', () => {
  seen.loads += 1;
  return {};
});

describe('mediabunny, loaded on demand (the plan\'s §15)', () => {
  it('importing the encoder and the muxer loads nothing of mediabunny; asking for it loads it once', async () => {
    await import('./encode');
    await import('./mux');
    const { loadMediabunny } = await import('#mediabunny');
    expect(seen.loads).toBe(0);
    await loadMediabunny();
    await loadMediabunny();
    expect(seen.loads).toBe(1);
  });
});

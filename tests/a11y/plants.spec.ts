// CORE-18: the settings slider's planted faults, run by the accessibility gate on its own. The slider trial (CORE-16,
// sub-chats 181-187) planted four faults by hand and showed each failing its check; here each is a style planted on
// every page the test opens (nothing in src/ changes), and the suite's own check runs on the planted page: the
// contrast rows of the shell state, the late-echo journey (whose `thumbAt` reads the knob and the fill from a
// screenshot) and the 1.4.13 journey. Each test is a known-bad test: it carries `a11y-expect: fail`, which the report
// reads as proof of the harness that never credits or fails a criterion. Playwright's own `test.fail()` is set only
// once the plant's own row has failed with the plant's own words and the rows are attached, just before the test's
// last assertion fails it; until then the test is expected to pass. So an error in planting, checking or reporting,
// the plant's style missing from the page, or a failure for another reason ends the test as a pass, and the report
// then fails the run ("known-bad test passed"); a test that runs out of time stays timed out, an unexpected result
// whose nonzero exit from Playwright fails the run. A plant can never pass by breaking. The real slider passes the
// same checks in the same run (states.spec.ts, journeys.spec.ts), each unplanted.
import type { Page } from '@playwright/test';
import { contrastRows, details, expect, open, project, tab, test, type Rows, type State } from './helpers';
import * as projectModule from './project.mjs';

// The drawn-thumb check the late-echo journey calls, exported by project.mjs; it keeps its last observation's words
// in `why`. Reached as helpers.ts reaches the project (Playwright may hand the module back wrapped once more).
const declared: any = projectModule;
const thumbAt: { why?: string } = declared.probeThumbAt ?? declared.default?.probeThumbAt;

// A style added once each page's document is parsed, on every navigation the test makes (a journey opens the page
// afresh more than once). The selectors name the editor's timeline, `#timeline`, the one settings slider every check
// here reads.
const plant = (page: Page, css: string) => page.addInitScript((c) => {
  addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.dataset.plant = 'CORE-18'; s.textContent = c; document.head.append(s); }, { once: true });
}, css);

const state = (name: string): State => {
  const s = project.states.find((x: State) => x.name === name);
  if (!s) throw new Error(`no state ${name} in tests/a11y/project.mjs`);
  return s;
};
// A declared journey, run as journeys.spec.ts runs it on the desktop project (the mouse for its pointer), its rows returned.
const journey = (name: string) => async (page: Page): Promise<Rows> => {
  const j = (project.journeys ?? []).find((x: { name: string }) => x.name === name);
  if (!j) throw new Error(`no journey ${name} in tests/a11y/project.mjs`);
  const rows: Rows = {};
  const record = (id: string, ok: boolean, reason: string) => { rows[id] = { state: ok ? 'pass' : 'fail', reason }; };
  const pointer = { down: async (x: number, y: number) => { await page.mouse.move(x, y); await page.mouse.down(); }, move: (x: number, y: number) => page.mouse.move(x, y), up: () => page.mouse.up(), tap: (x: number, y: number) => page.mouse.click(x, y) };
  await j.run({ page, expect, open: (n: string) => open(page, state(n)), record, tab: (back = false) => tab(page, back), pointer });
  return rows;
};

const PLANTS: { name: string; method: string; row: string; css: string; check: (page: Page) => Promise<Rows>; words: RegExp; knob?: RegExp }[] = [
  {
    // The trial's 182 plant: the knob near the page's colour (#eeeeee on the page's white), 1.16:1 in the trial.
    name: 'a faint knob',
    method: 'contrast', row: '1.4.11',
    css: '#timeline { --knob: #eeeeee !important; }',
    check: async (page) => { const s = state('shell'); await open(page, s); return contrastRows(page, s); },
    words: /#timeline \(drawn parts: .*knob [\d.]+:1/,
  },
  {
    // The trial's 184 plant: the knob drawn 12 px right of its thumb's centre, the thumb itself where the value puts it.
    name: 'a knob drawn away from its value',
    method: 'keyboard', row: '2.1.1',
    css: '#timeline::-webkit-slider-thumb { background: radial-gradient(circle at calc(50% + 12px) 50%, var(--knob) var(--knob-size), transparent calc(var(--knob-size) + 0.5px)) !important; }',
    check: journey('the-late-echo'),
    words: /the thumb is not drawn at the start/,
    knob: /^knob drawn at [\d.]+ px, [\d.]+ px wanted$/,
  },
  {
    // The trial's 184 plant: the fill fixed at half the track, whatever --setting-slider-fill says.
    name: 'a fill that ignores its variable',
    method: 'keyboard', row: '2.1.1',
    css: '#timeline::-webkit-slider-runnable-track { background: linear-gradient(to right, var(--cds-border-inverse) 0 50%, var(--cds-border-strong) 50% 100%) center / 100% 0.125rem no-repeat !important; }',
    check: journey('the-late-echo'),
    words: /the thumb is not drawn at the start/,
    knob: /^fill drawn on the wrong side of the knob/,
  },
  {
    // The trial's 184 plant: a bubble shown beside the timeline while it has focus or the pointer on it.
    name: 'a bubble shown on hover or focus',
    method: 'j-hover', row: '1.4.13',
    css: '.setting-slider:has(#timeline:focus, #timeline:hover)::after { content: "0:01"; position: absolute; inset-block-end: 100%; padding: 0.25rem; background: #161616; color: #ffffff; }',
    check: journey('content-on-hover-or-focus'),
    words: /the timeline: shown on (focus|hover)/,
  },
];

for (const p of PLANTS) {
  test(`plant: ${p.name}`, { annotation: [...details(p.method, [p.row]).annotation, { type: 'a11y-expect', description: 'fail' }] }, async ({ page }, testInfo) => {
    // Not the plant's failure, whatever the cause: the test passes, so the report fails the run as a known-bad test
    // that passed.
    const notCaught = (description: string) => { testInfo.annotations.push({ type: 'plant-not-caught', description }); };
    let rows: Rows;
    try {
      await plant(page, p.css);
      rows = await p.check(page);
      if (!(await page.locator('style[data-plant="CORE-18"]').count())) return notCaught('the plant\'s style was not on the page');
    } catch (e) {
      return notCaught(`planting or checking errored: ${String(e).split('\n')[0]}`);
    }
    const own = rows[p.row];
    const why = p.knob ? String(thumbAt?.why ?? '') : '';
    if (own?.state !== 'fail' || !p.words.test(own.reason) || (p.knob && !p.knob.test(why))) {
      return notCaught(`${p.row} ${own?.state ?? 'not recorded'}: ${own?.reason ?? ''}${p.knob ? `; thumbAt: ${why}` : ''}`);
    }
    if (p.knob) testInfo.annotations.push({ type: 'plant-thumbAt', description: why });
    // The rows are reported as `settle` reports them (helpers.ts), but before the test is marked, so an error in
    // reporting is not the plant's failure either.
    try {
      await testInfo.attach('a11y-rows', { body: JSON.stringify(rows), contentType: 'application/json' });
    } catch (e) {
      return notCaught(`reporting errored: ${String(e).split('\n')[0]}`);
    }
    // The plant's own failure is seen and reported: only now is the test expected to fail, and the same assertion
    // `settle` makes fails it on the plant's own row.
    test.fail(true, `CORE-18: a planted fault (${p.name}); it must fail ${p.row}`);
    expect(Object.entries(rows).filter(([, r]) => r.state === 'fail').map(([id, r]) => `${id}: ${r.reason}`), 'rows failing').toEqual([]);
  });
}

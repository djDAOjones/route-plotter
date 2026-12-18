// GATE-07 and GATE-08: how many browser tests the accessibility run takes at once. Six on a person's machine, where
// three whole runs gave the one-at-a-time run's results; four on GitHub, which sets CI, as tried there; and one for the
// extended and sample runs, on either, which were not tried at more. Playwright's configuration reads its environment
// once, when it is loaded, so each case has its own Node.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CONFIG = join(dirname(fileURLToPath(import.meta.url)), '../a11y/playwright.config.ts');

/** What the configuration says with `set` in the environment, and nothing of this run's own that it reads. */
function configured(set) {
  const env = { ...process.env };
  for (const name of Object.keys(env)) if (name === 'CI' || name.startsWith('A11Y_')) delete env[name];
  const code = `const c = (await import(${JSON.stringify(pathToFileURL(CONFIG).href)})).default;
    process.stdout.write(JSON.stringify(
      { workers: c.workers, fullyParallel: c.fullyParallel, timeout: c.timeout, retries: c.retries }));`;
  const run = spawnSync(process.execPath, ['--input-type=module', '-e', code],
    { env: { ...env, A11Y_RUN_DIR: tmpdir(), ...set }, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

describe('the accessibility run\'s tests at once (GATE-07, GATE-08)', () => {
  const ONE = { workers: 1, fullyParallel: false, timeout: 60_000, retries: 0 };

  test('six at once on a person\'s machine, the planted faults too, with the limit and no retry as before', () => {
    const six = { ...ONE, workers: 6, fullyParallel: true };
    assert.deepEqual(configured({}), six);
    assert.deepEqual(configured({ A11Y_KNOWN_BAD: 'name' }), six);
  });

  test('four at once on GitHub, which sets CI, the planted faults too, with the same limit and no retry', () => {
    const four = { ...ONE, workers: 4, fullyParallel: true };
    assert.deepEqual(configured({ CI: 'true' }), four);
    assert.deepEqual(configured({ CI: 'true', A11Y_KNOWN_BAD: 'name' }), four);
  });

  test('one at a time for the extended and sample runs', () => {
    assert.deepEqual(configured({ A11Y_PROJECTS: JSON.stringify([{ name: 'firefox', stands: 'engines' }]) }), ONE);
    assert.deepEqual(configured({ A11Y_SAMPLE: 'probe' }), ONE);
    assert.deepEqual(configured({ CI: 'true', A11Y_SAMPLE: 'probe' }), ONE);
    const engines = JSON.stringify([{ name: 'firefox', stands: 'engines' }]);
    assert.deepEqual(configured({ CI: 'true', A11Y_PROJECTS: engines }), ONE);
  });
});

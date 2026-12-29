// CORE-11 stage 1: Help names the version that is open and never a newer one published since (version.ts).
import { describe, expect, it } from 'vitest';
import { builtFrom, versionOf } from './version';

const OPEN = 'd3496716febe8f14f8ab920e2070c482a55351e8';
const NEWER = '852ab8d16806a8092b291c5fc063b1814ad6242c';
const record = { app: 'Route Plotter', version: '4.0.0-preview.67', preview: 67, source: OPEN };

/** What this test uses of Node, said here since the app's own type check has no Node types, rightly. */
interface NodeProcess {
  cwd: () => string;
  env: Record<string, string | undefined>;
  execPath: string;
  getBuiltinModule: ((name: 'node:child_process') => {
    execFileSync: (file: string, words: string[], options: object) => string;
  }) & ((name: 'node:fs') => {
    mkdtempSync: (prefix: string) => string;
    copyFileSync: (from: string, to: string) => void;
    rmSync: (folder: string, options: object) => void;
  });
}
declare const process: NodeProcess;

/** The commit `folder`'s own repository is at, or '' when it has none: never a repository round it, nor another's. */
function headOf(folder: string): string {
  const own = Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'));
  const env = { ...Object.fromEntries(own), GIT_CEILING_DIRECTORIES: folder.slice(0, folder.lastIndexOf('/')) };
  const asked = { cwd: folder, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
  try {
    return process.getBuiltinModule('node:child_process').execFileSync('git', ['rev-parse', 'HEAD'], asked).trim();
  } catch {
    return '';
  }
}

/** The commit that `folder`'s own copy of vite.config.mjs builds into the editor, read by a Node of its own. */
function builtIn(folder: string): string {
  const read = `const { default: config } = await import(${JSON.stringify(`file://${folder}/vite.config.mjs`)});
    console.log(JSON.parse(config({ mode: 'production' }).define.BUILT_FROM));`;
  return process.getBuiltinModule('node:child_process').execFileSync(process.execPath,
    ['--input-type=module', '-e', read], { cwd: folder, encoding: 'utf8' }).trim();
}

describe('the version of the page that is open', () => {
  it('is the site’s when the site was built from the same commit', () => {
    expect(versionOf(OPEN, record)).toEqual({ version: '4.0.0-preview.67', commit: OPEN });
    expect(versionOf(OPEN, { ...record, version: '4.0.0' })).toEqual({ version: '4.0.0', commit: OPEN });
  });

  it('is never a newer one published since: only its own commit is given', () => {
    expect(versionOf(OPEN, { ...record, version: '4.0.0-preview.68', source: NEWER }))
      .toEqual({ version: null, commit: OPEN });
  });

  it.each([
    ['no answer', null],
    ['no answer yet', undefined],
    ['a text', 'version'],
    ['a list', [record]],
    ['no source', { version: '4.0.0-preview.67' }],
    ['no version', { source: OPEN }],
    ['a version that is no text', { source: OPEN, version: 67 }],
    ['a version that is no version', { source: OPEN, version: '<b>new</b>' }],
    ['a version of another form', { source: OPEN, version: '4.0.0-map.png' }],
    ['a short commit', { ...record, source: OPEN.slice(0, 7) }],
  ])('gives only the commit for a version.json with %s', (_, given) => {
    expect(versionOf(OPEN, given)).toEqual({ version: null, commit: OPEN });
  });

  it('claims nothing for a build whose commit is not known, whatever the site says', () => {
    expect(versionOf('', { ...record, source: '' })).toEqual({ version: null, commit: null });
  });

  it('is read from the config, which holds the commit this folder is at, or nothing where git knows none', () => {
    expect(builtFrom()).toBe(headOf(process.cwd()));
  });

  // The copy stands in this repository's own node_modules, where it finds its packages and git ignores it.
  it('is nothing in a copy with no history of its own, never the commit of the repository it stands in', () => {
    const files = process.getBuiltinModule('node:fs');
    const copy = files.mkdtempSync(`${process.cwd()}/node_modules/.core-11-no-history-`);
    try {
      files.copyFileSync(`${process.cwd()}/vite.config.mjs`, `${copy}/vite.config.mjs`);
      expect(builtIn(copy)).toBe('');
      expect(builtIn(process.cwd()), 'the same reading, where there is a history').toBe(headOf(process.cwd()));
    } finally {
      files.rmSync(copy, { recursive: true, force: true });
    }
  });
});

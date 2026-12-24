// CORE-11 stage 1: Help names the version that is open and never a newer one published since (version.ts).
import { describe, expect, it } from 'vitest';
import { builtFrom, versionOf } from './version';

const OPEN = 'd3496716febe8f14f8ab920e2070c482a55351e8';
const NEWER = '852ab8d16806a8092b291c5fc063b1814ad6242c';
const record = { app: 'Route Plotter', version: '4.0.0-preview.67', preview: 67, source: OPEN };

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
    ['a short commit', { ...record, source: OPEN.slice(0, 7) }],
  ])('gives only the commit for a version.json with %s', (_, given) => {
    expect(versionOf(OPEN, given)).toEqual({ version: null, commit: OPEN });
  });

  it('claims nothing for a build whose commit is not known, whatever the site says', () => {
    expect(versionOf('', { ...record, source: '' })).toEqual({ version: null, commit: null });
  });

  it('is read from the build, which holds the whole commit', () => {
    expect(builtFrom()).toMatch(/^[0-9a-f]{40}$/);
  });
});

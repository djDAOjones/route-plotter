// CORE-07 stage 1: the outline's keys, v3's stable encoding ported (v3/src/utils/sceneSemantics.js 44 to 66). A key is
// a kind and the ids that place a row ("route", the route's id; "point", the route's and the point's), each part
// encoded so the colon between parts is structural: an id holding a colon or percent-like text cannot pass for another
// tuple. A lone UTF-16 surrogate, which `encodeURIComponent` would throw on, is written `%uXXXX`; a percent sign is
// always `%25`, so that form cannot be forged. A key holds ids only, never a name or a place, so it survives a rename, a
// route moved and a point moved along its run (order.ts relabels lines, never points).

/** One part of a key, encoded: a string's characters by `encodeURIComponent`, a lone surrogate as `%uXXXX`. */
export function encodeKeyPart(part: string | number): string {
  const value = String(part);
  let encoded = '';
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    const next = value.charCodeAt(index + 1);
    if (code >= 0xd800 && code <= 0xdbff && next >= 0xdc00 && next <= 0xdfff) {
      encoded += encodeURIComponent(value.slice(index, index + 2));
      index += 1;
    } else if (code >= 0xd800 && code <= 0xdfff) {
      encoded += `%u${code.toString(16).toUpperCase().padStart(4, '0')}`;
    } else {
      encoded += encodeURIComponent(value.charAt(index));
    }
  }
  return encoded;
}

/** The key of the row `kind` placed by `parts`: every part encoded, joined by colons. Different tuples, different keys. */
export function outlineKey(kind: string, ...parts: readonly (string | number)[]): string {
  return [kind, ...parts].map(encodeKeyPart).join(':');
}

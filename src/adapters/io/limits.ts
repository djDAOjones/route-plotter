// CORE-03: v3's limits on a project file, carried into v4 (the plan's §15, file safety). Each names where it stands in
// frozen v3, under v3/. The limits of the scene itself are the core's (src/core/config/limits.ts); these bound the file.

export const ARCHIVE_LIMITS = Object.freeze({
  /** A project file, compressed (v3/src/services/ImageAssetService.js:18–22, SIZE_LIMITS.ZIP_MAX). */
  zipBytes: 50 * 1024 * 1024,
  /** Entries in the ZIP (v3/src/services/ImageAssetService.js:24–32, MAX_ENTRIES). */
  entries: 256,
  /**
   * project.json, as bytes. v3's MAX_PROJECT_JSON_BYTES (ibid.) was 2 MB; D293 raised it to 8 MB; v4 holds 15 MB
   * (D124 (b), the owner's "raise the file's limits so a full scene always saves", and D304, CORE-13 stage 6): the
   * full scene (10,000 points, 20,000 lines, 32 routes), every line, stop marker and stop label its own look, every
   * point marked both a start and an end, every route setting at its longest, every text 40 emoji, ids as the app
   * makes them (36-character UUIDs) and the most pictures the format allows (IMAGE_LIMITS.count, 128) in the manifest,
   * takes 12,756,316 bytes (12.17 MB; 12,747,934 with one picture); 15 MB (15,728,640 bytes) is that and about a fifth
   * more, rounded up (MB = 1,048,576 bytes). The basis leaves out ids at their longest (256), texts past 40 emoji and
   * scene settings away from their defaults; its picture references all name the first picture, 'image0' (with every
   * picture id a UUID and the references naming one, 13,057,306 bytes, still inside). Save and Open both read it here.
   */
  projectJsonBytes: 15 * 1024 * 1024,
  /** Everything in the ZIP once inflated (MAX_DECOMPRESSED_BYTES, ibid.). */
  inflatedBytes: 64 * 1024 * 1024,
});

export const IMAGE_LIMITS = Object.freeze({
  /** Images in a project (v3/src/services/ImageAssetService.js:24–32, MAX_ASSETS). */
  count: 128,
  /** One image's bytes (v3/src/models/ImageAsset.js:5–12, MAX_BYTES). */
  bytes: 16 * 1024 * 1024,
  /** All images' bytes together (MAX_ASSET_BYTES_TOTAL, v3/src/services/ImageAssetService.js:24–32). */
  totalBytes: 40 * 1024 * 1024,
  /** An image's width or height (v3/src/models/ImageAsset.js:5–12, MAX_DIMENSION). */
  dimension: 8192,
  /** One image's pixels (MAX_PIXELS, ibid.). */
  pixels: 24 * 1000 * 1000,
  /** All images' pixels together (MAX_IMAGE_PIXELS_TOTAL, v3/src/services/ImageAssetService.js:24–32). */
  totalPixels: 48 * 1000 * 1000,
});

/** project.json once parsed, before any field is checked (v3/src/app/persistence.js:63–78, PROJECT_MODEL_LIMITS). */
export const TREE_LIMITS = Object.freeze({
  /**
   * Objects, lists and values, all counted. v3's MAX_TREE_NODES was 100,000; D293 raised it to 250,000; v4 holds
   * 570,000 (D124 (b), the owner's "raise the file's limits so a full scene always saves", and D304, CORE-13 stage 6):
   * the full scene (10,000 points, 20,000 lines, 32 routes) with every point marked both a start and an end and the
   * most pictures the format allows (IMAGE_LIMITS.count, 128, three values each) holds 471,783 values, whatever its
   * looks and texts (471,402 with one picture; 411,402 unmarked); 570,000 is that and about a fifth more, rounded up.
   * Save and Open both read it here.
   */
  values: 570_000,
  /** Nesting, the whole file at depth 0 (MAX_TREE_DEPTH). */
  depth: 64,
  /** One text, in UTF-16 units (MAX_STRING_LENGTH). */
  textLength: 100_000,
  /**
   * All texts and keys together, as UTF-8 bytes. v3's MAX_STRING_BYTES_TOTAL was 2 MB; v4 holds 11 MB (D124 (b) and
   * D304, CORE-13 stage 6): the full scene as above (every look set, every point marked both a start and an end, every
   * route setting at its longest, every text 40 emoji, UUID ids, 128 pictures), in one route, holds 9,549,521 text
   * bytes (9.11 MB; 9,473,407 over 32 routes, as the list indices are shorter; 9,542,644 with one picture); 11 MB
   * (11,534,336 bytes) is that and about a fifth more, rounded up (MB = 1,048,576 bytes). The basis leaves out what
   * projectJsonBytes says; with every picture id a UUID and the references naming one, 9,850,511 bytes (+17.1% to the
   * limit), still inside. Past the basis Save refuses in words naming the limit. Save and Open both read it here.
   */
  textBytes: 11 * 1024 * 1024,
});

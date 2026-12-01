// CORE-03: v3's limits on a project file, carried into v4 (the plan's §15, file safety). Each names where it stands in
// frozen v3, under v3/. The limits of the scene itself are the core's (src/core/config/limits.ts); these bound the file.

export const ARCHIVE_LIMITS = Object.freeze({
  /** A project file, compressed (v3/src/services/ImageAssetService.js:18–22, SIZE_LIMITS.ZIP_MAX). */
  zipBytes: 50 * 1024 * 1024,
  /** Entries in the ZIP (v3/src/services/ImageAssetService.js:24–32, MAX_ENTRIES). */
  entries: 256,
  /**
   * project.json, as bytes. v3's MAX_PROJECT_JSON_BYTES (ibid.) was 2 MB; v4 holds 8 MB (D124 (b), the owner's "raise
   * the file's limits so a full scene always saves", and D293): CORE-13's line looks take some projects the tests
   * promise past 2 MB (up to 2.03 MB measured); at 8 MB, Open's 250,000 values bind first. Save and Open both read it
   * here.
   */
  projectJsonBytes: 8 * 1024 * 1024,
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
   * Objects, lists and values, all counted. v3's MAX_TREE_NODES was 100,000; v4 holds 250,000 (D124 (b), the owner's
   * "raise the file's limits so a full scene always saves", and D293): CORE-13 gives each line its own look, and the
   * 5,000 points with 10,000 lines a project promises to save then hold about 125,000. Stage 6 of CORE-13 settles the
   * figure for the full scene. Save and Open both read it here.
   */
  values: 250_000,
  /** Nesting, the whole file at depth 0 (MAX_TREE_DEPTH). */
  depth: 64,
  /** One text, in UTF-16 units (MAX_STRING_LENGTH). */
  textLength: 100_000,
  /** All texts and keys together, as UTF-8 bytes (MAX_STRING_BYTES_TOTAL). */
  textBytes: 2 * 1024 * 1024,
});

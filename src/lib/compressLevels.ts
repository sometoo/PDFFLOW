/**
 * Compression levels and result wording, kept apart from the PDF code so the
 * page can show them without loading pdf-lib up front.
 */

export type CompressionLevel = 'light' | 'recommended' | 'strong';

/** Resolution cap (pixels per inch at the page's size) and JPEG quality for each level. */
export const COMPRESSION_LEVELS: Record<CompressionLevel, { dpi: number; quality: number }> = {
  light: { dpi: 200, quality: 0.8 },
  recommended: { dpi: 150, quality: 0.72 },
  strong: { dpi: 100, quality: 0.6 }
};

/** Below this saving on the whole file, the result is reported as not worth using. */
export const MEANINGFUL_SAVING = 0.05;

/** How to describe a result to the reader. */
export type CompressionVerdict = 'smaller' | 'little-change' | 'not-smaller';

export const compressionVerdict = (result: { originalBytes: number; outputBytes: number }): CompressionVerdict => {
  if (result.outputBytes >= result.originalBytes) return 'not-smaller';
  if (result.outputBytes > result.originalBytes * (1 - MEANINGFUL_SAVING)) return 'little-change';
  return 'smaller';
};

/** Share of the source file taken up by image data, 0–1. */
export const imageShare = (result: { originalBytes: number; imageBytesBefore: number }): number => (
  result.originalBytes > 0 ? Math.min(1, result.imageBytesBefore / result.originalBytes) : 0
);


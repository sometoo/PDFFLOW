export const MAX_OCR_PAGES = 30;
export const MAX_OCR_PIXELS = 8_000_000;

export const needsPageOcr = (paragraphs: string[], force: boolean): boolean =>
  force || paragraphs.join('').replace(/\s/g, '').length < 10;

export const ocrRenderScale = (width: number, height: number): number => {
  if (!(width > 0) || !(height > 0) || !Number.isFinite(width * height)) {
    throw new Error('Invalid PDF page size');
  }
  return Math.min(300 / 72, Math.sqrt(MAX_OCR_PIXELS / (width * height)), 8192 / width, 8192 / height);
};

export const ocrParagraphs = (text: string): string[] => text
  .replace(/\r\n?/g, '\n')
  .split(/\n\s*\n/)
  .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
  .filter(Boolean);

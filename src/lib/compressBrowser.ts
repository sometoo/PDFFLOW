import type { Deflater, ImageReencoder, Inflater, SourceImage } from './compressPdf';

/** Browser implementations of the pixel and zlib work that compressPdf delegates. */

const streamThrough = async (data: Uint8Array, transform: GenericTransformStream): Promise<Uint8Array> => {
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(transform as unknown as ReadableWritablePair<Uint8Array, Uint8Array>);
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

// PDF FlateDecode is zlib-wrapped deflate, which the streams API calls 'deflate'.
export const browserInflate: Inflater = (data) => streamThrough(data, new DecompressionStream('deflate'));
export const browserDeflate: Deflater = (data) => streamThrough(data, new CompressionStream('deflate'));

const toImageData = (image: Extract<SourceImage, { kind: 'raw' }>): ImageData => {
  const rgba = new Uint8ClampedArray(image.width * image.height * 4);
  const { pixels, components } = image;
  for (let i = 0, j = 0; i < image.width * image.height; i++, j += components) {
    const o = i * 4;
    if (components === 3) {
      rgba[o] = pixels[j]; rgba[o + 1] = pixels[j + 1]; rgba[o + 2] = pixels[j + 2];
    } else {
      rgba[o] = rgba[o + 1] = rgba[o + 2] = pixels[j];
    }
    rgba[o + 3] = 255;
  }
  return new ImageData(rgba, image.width, image.height);
};

const decode = async (image: SourceImage): Promise<CanvasImageSource & { close?: () => void }> => {
  if (image.kind === 'jpeg') {
    return createImageBitmap(new Blob([image.bytes as BlobPart], { type: 'image/jpeg' }));
  }
  return createImageBitmap(toImageData(image));
};

export const canvasReencode: ImageReencoder = async (image, target) => {
  const source = await decode(image);
  const canvas = document.createElement('canvas');
  try {
    canvas.width = target.width;
    canvas.height = target.height;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, target.width, target.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, 0, 0, target.width, target.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', target.quality));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  } finally {
    source.close?.();
    canvas.width = 0;
    canvas.height = 0;
  }
};

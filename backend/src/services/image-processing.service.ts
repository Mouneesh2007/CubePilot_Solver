import sharp from 'sharp';
import {
  CubeColor,
  FaceName,
  ImageDetectionResult,
  StickerDetection,
} from '../types/cube.types';
import { classifyCubeColor, RGB } from '../utils/color-detection';

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const MAX_IMAGE_BYTES =
  Number(process.env.MAX_IMAGE_SIZE_MB || 10) * 1024 * 1024;

export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImageValidationError';
  }
}

export function validateUploadedImageMeta(
  mimeType: string,
  sizeBytes: number
): void {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType.toLowerCase())) {
    throw new ImageValidationError(
      'Unsupported image format. Please upload a JPG, JPEG, PNG, or WEBP image.'
    );
  }
  if (sizeBytes <= 0) {
    throw new ImageValidationError('Uploaded image file is empty.');
  }
  if (sizeBytes > MAX_IMAGE_BYTES) {
    throw new ImageValidationError(
      `Image exceeds the maximum allowed size of ${Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB.`
    );
  }
}

/**
 * Locates the central 3x3 cube face bounding square inside the normalized raster.
 * If the image is surrounded by a dark/plain background, finds the active cube region;
 * if already tightly cropped, preserves nearly the full square.
 */
function detectCubeGridBounds(
  data: Buffer,
  width: number,
  height: number
): { x: number; y: number; width: number; height: number } {
  const minDim = Math.min(width, height);

  // Measure color/luminance activity per row and column inside a central square
  const cx = Math.floor(width / 2);
  const cy = Math.floor(height / 2);
  const half = Math.floor(minDim / 2);
  const sx = cx - half;
  const sy = cy - half;

  const rowEnergy = new Float64Array(minDim);
  const colEnergy = new Float64Array(minDim);

  for (let y = 0; y < minDim; y++) {
    for (let x = 0; x < minDim; x++) {
      const idx = ((sy + y) * width + (sx + x)) * 3;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const chroma = maxC - minC;
      const lum = (r + g + b) / 3;
      // Cube stickers are either chromatic or bright white (distinct from dark background)
      const energy = chroma > 28 || lum > 175 ? 1 : 0;
      rowEnergy[y] += energy;
      colEnergy[x] += energy;
    }
  }

  const rowThreshold = minDim * 0.18;
  const colThreshold = minDim * 0.18;

  let top = 0;
  let bottom = minDim - 1;
  let left = 0;
  let right = minDim - 1;

  while (top < bottom && rowEnergy[top] < rowThreshold) top++;
  while (bottom > top && rowEnergy[bottom] < rowThreshold) bottom--;
  while (left < right && colEnergy[left] < colThreshold) left++;
  while (right > left && colEnergy[right] < colThreshold) right--;

  const detectedW = right - left + 1;
  const detectedH = bottom - top + 1;
  const detectedSize = Math.max(detectedW, detectedH);

  // Use detected square only if it spans a reasonable portion of the frame (>= 35% of minDim)
  if (detectedSize >= minDim * 0.35 && detectedSize <= minDim) {
    const padX = Math.max(0, Math.floor((detectedSize - detectedW) / 2));
    const padY = Math.max(0, Math.floor((detectedSize - detectedH) / 2));
    const bx = Math.max(0, Math.min(width - detectedSize, sx + left - padX));
    const by = Math.max(0, Math.min(height - detectedSize, sy + top - padY));
    return { x: bx, y: by, width: detectedSize, height: detectedSize };
  }

  // Fallback to largest centered square
  return { x: sx, y: sy, width: minDim, height: minDim };
}

/**
 * Samples pixels from the central area of a sticker cell, filters specular glare
 * and shadow/border outliers, and returns a robust trimmed-mean RGB value.
 */
function sampleStickerRgb(
  data: Buffer,
  imgWidth: number,
  cellX: number,
  cellY: number,
  cellW: number,
  cellH: number,
  brightnessScale: number
): RGB {
  // Sample inner 44% x 44% region to avoid dark gaps between stickers
  const startX = Math.floor(cellX + cellW * 0.28);
  const endX = Math.ceil(cellX + cellW * 0.72);
  const startY = Math.floor(cellY + cellH * 0.28);
  const endY = Math.ceil(cellY + cellH * 0.72);

  const stepX = Math.max(1, Math.floor((endX - startX) / 11));
  const stepY = Math.max(1, Math.floor((endY - startY) / 11));

  const samples: Array<{ r: number; g: number; b: number; lum: number }> = [];

  for (let y = startY; y < endY; y += stepY) {
    for (let x = startX; x < endX; x += stepX) {
      const idx = (y * imgWidth + x) * 3;
      const r = Math.min(255, data[idx] * brightnessScale);
      const g = Math.min(255, data[idx + 1] * brightnessScale);
      const b = Math.min(255, data[idx + 2] * brightnessScale);
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      samples.push({ r, g, b, lum });
    }
  }

  if (samples.length === 0) {
    return { r: 0, g: 0, b: 0 };
  }

  // Sort by luminance and trim extreme 15% dark shadow & bright specular glare
  samples.sort((a, b) => a.lum - b.lum);
  const trim = Math.floor(samples.length * 0.15);
  const kept = samples.slice(trim, Math.max(trim + 1, samples.length - trim));

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  for (const s of kept) {
    sumR += s.r;
    sumG += s.g;
    sumB += s.b;
  }

  return {
    r: Math.round(sumR / kept.length),
    g: Math.round(sumG / kept.length),
    b: Math.round(sumB / kept.length),
  };
}

export async function detectCubeFaceFromBuffer(
  buffer: Buffer,
  face?: FaceName
): Promise<ImageDetectionResult> {
  // Auto-orient and normalize dimensions for consistent fast CV analysis
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();

  if (!metadata.width || !metadata.height) {
    throw new ImageValidationError('Unable to read image dimensions.');
  }

  const resized = await image
    .resize(360, 360, { fit: 'inside', withoutEnlargement: false })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = resized;
  const { width, height } = info;

  const gridBounds = detectCubeGridBounds(data, width, height);

  // Compute global 92nd percentile luminance inside grid for gentle exposure normalization
  const luminances: number[] = [];
  for (let y = gridBounds.y; y < gridBounds.y + gridBounds.height; y += 3) {
    for (let x = gridBounds.x; x < gridBounds.x + gridBounds.width; x += 3) {
      const idx = (y * width + x) * 3;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      luminances.push(lum);
    }
  }
  luminances.sort((a, b) => a - b);
  const p92 = luminances[Math.floor(luminances.length * 0.92)] || 220;
  // Boost dim photos slightly while avoiding blowing out already bright photos
  const brightnessScale = p92 > 40 && p92 < 200 ? Math.min(1.45, 220 / p92) : 1.0;

  const cellW = gridBounds.width / 3;
  const cellH = gridBounds.height / 3;

  const stickers: StickerDetection[] = [];
  const colors: CubeColor[] = [];

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      const rgb = sampleStickerRgb(
        data,
        width,
        gridBounds.x + col * cellW,
        gridBounds.y + row * cellH,
        cellW,
        cellH,
        brightnessScale
      );
      const classified = classifyCubeColor(rgb);
      colors.push(classified.color);
      stickers.push({
        index: idx,
        color: classified.color,
        confidence: classified.confidence,
        rgb,
        hsv: classified.hsv,
      });
    }
  }

  const averageConfidence =
    Math.round(
      (stickers.reduce((acc, s) => acc + s.confidence, 0) / stickers.length) * 100
    ) / 100;

  const lowConfidenceCount = stickers.filter((s) => s.confidence < 0.55).length;
  const reliable = averageConfidence >= 0.58 && lowConfidenceCount <= 2;

  let warning: string | undefined;
  if (!reliable) {
    warning =
      'Low color detection confidence due to lighting, glare, or framing. Please review and correct any mismatched stickers or upload a clearer photo.';
  }

  return {
    success: true,
    face,
    colors,
    stickers,
    averageConfidence,
    reliable,
    warning,
    imageDimensions: { width: metadata.width, height: metadata.height },
    gridBounds,
  };
}

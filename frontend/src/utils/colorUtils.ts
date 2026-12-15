import { CubeColor, ImageDetectionResult, StickerDetection, FaceName } from '../types/cube';

export interface ColorMeta {
  name: CubeColor;
  label: string;
  hex: string;
  borderHex: string;
  textClass: string;
  rgb: { r: number; g: number; b: number };
  hsv: { h: number; s: number; v: number };
}

export const CUBE_COLOR_META: Record<CubeColor, ColorMeta> = {
  white: {
    name: 'white',
    label: 'White',
    hex: '#F8FAFC',
    borderHex: '#CBD5E1',
    textClass: 'text-slate-900',
    rgb: { r: 242, g: 244, b: 248 },
    hsv: { h: 220, s: 2, v: 97 },
  },
  yellow: {
    name: 'yellow',
    label: 'Yellow',
    hex: '#FACC15',
    borderHex: '#EAB308',
    textClass: 'text-slate-950',
    rgb: { r: 245, g: 215, b: 30 },
    hsv: { h: 52, s: 88, v: 96 },
  },
  green: {
    name: 'green',
    label: 'Green',
    hex: '#22C55E',
    borderHex: '#16A34A',
    textClass: 'text-white',
    rgb: { r: 25, g: 168, b: 78 },
    hsv: { h: 142, s: 85, v: 66 },
  },
  blue: {
    name: 'blue',
    label: 'Blue',
    hex: '#2563EB',
    borderHex: '#1D4ED8',
    textClass: 'text-white',
    rgb: { r: 28, g: 92, b: 218 },
    hsv: { h: 220, s: 87, v: 85 },
  },
  red: {
    name: 'red',
    label: 'Red',
    hex: '#EF4444',
    borderHex: '#DC2626',
    textClass: 'text-white',
    rgb: { r: 214, g: 36, b: 44 },
    hsv: { h: 357, s: 83, v: 84 },
  },
  orange: {
    name: 'orange',
    label: 'Orange',
    hex: '#F97316',
    borderHex: '#EA580C',
    textClass: 'text-white',
    rgb: { r: 244, g: 118, b: 24 },
    hsv: { h: 26, s: 90, v: 96 },
  },
};

export const CUBE_COLORS_LIST: CubeColor[] = [
  'white',
  'yellow',
  'green',
  'blue',
  'red',
  'orange',
];

export function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta > 1e-6) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;

  return {
    h: Math.round(h * 10) / 10,
    s: Math.round((max === 0 ? 0 : (delta / max) * 100) * 10) / 10,
    v: Math.round(max * 1000) / 10,
  };
}

export function euclideanRgbDistance(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number }
): number {
  return Math.sqrt((c1.r - c2.r) ** 2 + (c1.g - c2.g) ** 2 + (c1.b - c2.b) ** 2);
}

export function classifyRgbColor(rgb: { r: number; g: number; b: number }): {
  color: CubeColor;
  confidence: number;
  hsv: { h: number; s: number; v: number };
} {
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  const scores: Array<{ color: CubeColor; distance: number }> = [];

  for (const candidate of CUBE_COLORS_LIST) {
    const ref = CUBE_COLOR_META[candidate];
    const rgbDist = euclideanRgbDistance(rgb, ref.rgb) / 441.67;

    let hsvDist: number;
    if (candidate === 'white') {
      hsvDist = (hsv.s / 100) * 1.15 + (Math.max(0, 72 - hsv.v) / 72) * 0.45;
    } else {
      const diff = Math.abs(hsv.h - ref.hsv.h);
      const hueDiff = Math.min(diff, 360 - diff) / 180;
      const lowSatPenalty = hsv.s < 28 ? (28 - hsv.s) / 28 : 0;
      const valPenalty = hsv.v < 20 ? (20 - hsv.v) / 20 : 0;
      hsvDist = hueDiff * 1.35 + lowSatPenalty * 0.8 + valPenalty * 0.25;
    }

    scores.push({ color: candidate, distance: hsvDist * 0.68 + rgbDist * 0.32 });
  }

  scores.sort((a, b) => a.distance - b.distance);
  const best = scores[0];
  const second = scores[1];
  const brightnessPenalty = hsv.v < 18 ? 0.35 : 0;
  const margin = Math.max(0, second.distance - best.distance);
  const confidence = Math.min(
    0.99,
    Math.max(0.12, 0.45 + margin * 2.4 - best.distance * 0.55 - brightnessPenalty)
  );

  return {
    color: best.color,
    confidence: Math.round(confidence * 100) / 100,
    hsv,
  };
}

/**
 * Client-side HTML5 Canvas API computer vision pipeline:
 * Loads the image into an offscreen Canvas, locates the 3x3 cube grid,
 * samples multi-pixel central sticker regions, normalizes exposure, filters glare,
 * and classifies all 9 stickers via RGB + HSV color distance.
 */
export async function analyzeImageOnCanvas(
  file: File,
  face?: FaceName
): Promise<ImageDetectionResult> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image in browser canvas.'));
      el.src = objectUrl;
    });

    const maxDim = 360;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(90, Math.round(img.naturalWidth * scale));
    const height = Math.max(90, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('HTML5 Canvas 2D context is unavailable.');
    }

    ctx.drawImage(img, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);

    const minDim = Math.min(width, height);
    const sx = Math.floor((width - minDim) / 2);
    const sy = Math.floor((height - minDim) / 2);

    const rowEnergy = new Float64Array(minDim);
    const colEnergy = new Float64Array(minDim);

    for (let y = 0; y < minDim; y++) {
      for (let x = 0; x < minDim; x++) {
        const idx = ((sy + y) * width + (sx + x)) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        const lum = (r + g + b) / 3;
        if (chroma > 28 || lum > 175) {
          rowEnergy[y]++;
          colEnergy[x]++;
        }
      }
    }

    let top = 0;
    let bottom = minDim - 1;
    let left = 0;
    let right = minDim - 1;
    const thresh = minDim * 0.18;

    while (top < bottom && rowEnergy[top] < thresh) top++;
    while (bottom > top && rowEnergy[bottom] < thresh) bottom--;
    while (left < right && colEnergy[left] < thresh) left++;
    while (right > left && colEnergy[right] < thresh) right--;

    const detectedW = right - left + 1;
    const detectedH = bottom - top + 1;
    const detectedSize = Math.max(detectedW, detectedH);

    let gridBounds = { x: sx, y: sy, width: minDim, height: minDim };
    if (detectedSize >= minDim * 0.35 && detectedSize <= minDim) {
      const padX = Math.max(0, Math.floor((detectedSize - detectedW) / 2));
      const padY = Math.max(0, Math.floor((detectedSize - detectedH) / 2));
      gridBounds = {
        x: Math.max(0, Math.min(width - detectedSize, sx + left - padX)),
        y: Math.max(0, Math.min(height - detectedSize, sy + top - padY)),
        width: detectedSize,
        height: detectedSize,
      };
    }

    // Gentle exposure normalization using 92nd percentile luminance
    const lums: number[] = [];
    for (let y = gridBounds.y; y < gridBounds.y + gridBounds.height; y += 3) {
      for (let x = gridBounds.x; x < gridBounds.x + gridBounds.width; x += 3) {
        const idx = (y * width + x) * 4;
        lums.push(0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]);
      }
    }
    lums.sort((a, b) => a - b);
    const p92 = lums[Math.floor(lums.length * 0.92)] || 220;
    const brightnessScale = p92 > 40 && p92 < 200 ? Math.min(1.45, 220 / p92) : 1.0;

    const cellW = gridBounds.width / 3;
    const cellH = gridBounds.height / 3;
    const stickers: StickerDetection[] = [];
    const colors: CubeColor[] = [];

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const cellX = gridBounds.x + col * cellW;
        const cellY = gridBounds.y + row * cellH;
        const x0 = Math.floor(cellX + cellW * 0.28);
        const x1 = Math.ceil(cellX + cellW * 0.72);
        const y0 = Math.floor(cellY + cellH * 0.28);
        const y1 = Math.ceil(cellY + cellH * 0.72);
        const stepX = Math.max(1, Math.floor((x1 - x0) / 11));
        const stepY = Math.max(1, Math.floor((y1 - y0) / 11));

        const samples: Array<{ r: number; g: number; b: number; lum: number }> = [];
        for (let y = y0; y < y1; y += stepY) {
          for (let x = x0; x < x1; x += stepX) {
            const idx = (y * width + x) * 4;
            const r = Math.min(255, data[idx] * brightnessScale);
            const g = Math.min(255, data[idx + 1] * brightnessScale);
            const b = Math.min(255, data[idx + 2] * brightnessScale);
            samples.push({ r, g, b, lum: 0.299 * r + 0.587 * g + 0.114 * b });
          }
        }

        samples.sort((a, b) => a.lum - b.lum);
        const trim = Math.floor(samples.length * 0.15);
        const kept = samples.slice(trim, Math.max(trim + 1, samples.length - trim));
        const avgRgb = kept.reduce(
          (acc, s) => ({ r: acc.r + s.r, g: acc.g + s.g, b: acc.b + s.b }),
          { r: 0, g: 0, b: 0 }
        );
        const rgb = {
          r: Math.round(avgRgb.r / kept.length),
          g: Math.round(avgRgb.g / kept.length),
          b: Math.round(avgRgb.b / kept.length),
        };

        const classified = classifyRgbColor(rgb);
        colors.push(classified.color);
        stickers.push({
          index: row * 3 + col,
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
    const lowCount = stickers.filter((s) => s.confidence < 0.55).length;
    const reliable = averageConfidence >= 0.58 && lowCount <= 2;

    return {
      success: true,
      face,
      colors,
      stickers,
      averageConfidence,
      reliable,
      warning: reliable
        ? undefined
        : 'Low color detection confidence detected. Please review and correct any mismatched stickers or upload a clearer photo.',
      imageDimensions: { width: img.naturalWidth, height: img.naturalHeight },
      gridBounds,
      source: 'canvas',
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

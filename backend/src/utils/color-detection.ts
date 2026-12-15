import { CubeColor } from '../types/cube.types';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export interface HSV {
  h: number; // 0 - 360
  s: number; // 0 - 100
  v: number; // 0 - 100
}

export const REFERENCE_COLORS: Record<CubeColor, { rgb: RGB; hsv: HSV }> = {
  white: {
    rgb: { r: 242, g: 244, b: 248 },
    hsv: { h: 220, s: 2, v: 97 },
  },
  yellow: {
    rgb: { r: 245, g: 215, b: 30 },
    hsv: { h: 52, s: 88, v: 96 },
  },
  green: {
    rgb: { r: 25, g: 168, b: 78 },
    hsv: { h: 142, s: 85, v: 66 },
  },
  blue: {
    rgb: { r: 28, g: 92, b: 218 },
    hsv: { h: 220, s: 87, v: 85 },
  },
  red: {
    rgb: { r: 214, g: 36, b: 44 },
    hsv: { h: 357, s: 83, v: 84 },
  },
  orange: {
    rgb: { r: 244, g: 118, b: 24 },
    hsv: { h: 26, s: 90, v: 96 },
  },
};

export function rgbToHsv(r: number, g: number, b: number): HSV {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta > 1e-6) {
    if (max === rn) {
      h = 60 * (((gn - bn) / delta) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / delta + 2);
    } else {
      h = 60 * ((rn - gn) / delta + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;

  return {
    h: Math.round(h * 10) / 10,
    s: Math.round(s * 10) / 10,
    v: Math.round(v * 10) / 10,
  };
}

export function euclideanRgbDistance(c1: RGB, c2: RGB): number {
  const dr = c1.r - c2.r;
  const dg = c1.g - c2.g;
  const db = c1.b - c2.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function circularHueDistance(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 360 - diff);
}

/**
 * Computes combined perceptual distance between a sampled pixel average and a reference Rubik's color,
 * blending HSV hue/saturation robustness (for varied lighting) with normalized RGB Euclidean distance.
 */
export function classifyCubeColor(rgb: RGB): {
  color: CubeColor;
  confidence: number;
  hsv: HSV;
} {
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  const colors = Object.keys(REFERENCE_COLORS) as CubeColor[];

  const scores: Array<{ color: CubeColor; distance: number }> = [];

  for (const candidate of colors) {
    const ref = REFERENCE_COLORS[candidate];
    const rgbDist = euclideanRgbDistance(rgb, ref.rgb) / 441.67; // 0..1

    let hsvDist: number;
    if (candidate === 'white') {
      // White is characterized by low saturation and moderate-to-high value; hue is irrelevant
      const satPenalty = hsv.s / 100;
      const valPenalty = Math.max(0, 72 - hsv.v) / 72;
      hsvDist = satPenalty * 1.15 + valPenalty * 0.45;
    } else {
      const hueDiff = circularHueDistance(hsv.h, ref.hsv.h) / 180; // 0..1
      // Low saturation samples are heavily penalized against chromatic colors
      const lowSatPenalty = hsv.s < 28 ? (28 - hsv.s) / 28 : 0;
      const valPenalty = hsv.v < 20 ? (20 - hsv.v) / 20 : 0;
      hsvDist = hueDiff * 1.35 + lowSatPenalty * 0.8 + valPenalty * 0.25;
    }

    // Combined weighted distance (lower is better)
    const combined = hsvDist * 0.68 + rgbDist * 0.32;
    scores.push({ color: candidate, distance: combined });
  }

  scores.sort((a, b) => a.distance - b.distance);
  const best = scores[0];
  const second = scores[1];

  // Very dark pixels (e.g. black plastic or unlit shadow) reduce confidence
  const brightnessPenalty = hsv.v < 18 ? 0.35 : 0;
  const margin = Math.max(0, second.distance - best.distance);
  const rawConfidence = Math.min(
    0.99,
    Math.max(0.12, 0.45 + margin * 2.4 - best.distance * 0.55 - brightnessPenalty)
  );

  return {
    color: best.color,
    confidence: Math.round(rawConfidence * 100) / 100,
    hsv,
  };
}

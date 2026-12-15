import {
  CubeColor,
  CubeState,
  FaceName,
  NormalizedCubeState,
  SolverFaceLetter,
} from '../types/cube.types';
import {
  DEFAULT_CENTER_COLORS,
  FACE_NAMES,
  SOLVER_FACE_ORDER,
  isSupportedColor,
} from '../utils/cube-notation';

export interface ConversionResult {
  normalizedState: NormalizedCubeState;
  facelets: string;
  colorToLetter: Record<CubeColor, SolverFaceLetter>;
  mapping: Array<{
    face: FaceName;
    solverLetter: SolverFaceLetter;
    centerColor: CubeColor;
    stickers: string;
  }>;
}

/**
 * Normalizes raw cube_state strings into lowercase CubeColor values.
 */
export function normalizeCubeState(raw: CubeState): NormalizedCubeState {
  const normalized = {} as NormalizedCubeState;

  for (const face of FACE_NAMES) {
    const faceArr = raw[face];
    if (!Array.isArray(faceArr)) {
      throw new Error(`Missing or invalid "${face}" face array.`);
    }
    normalized[face] = faceArr.map((item) => {
      const clean = String(item ?? '').trim().toLowerCase();
      if (!isSupportedColor(clean)) {
        throw new Error(`Unsupported color "${item}" found on ${face} face.`);
      }
      return clean;
    });
  }

  return normalized;
}

/**
 * Converts a validated CubeState into the 54-character URFDLB facelet string
 * required by Kociemba's Two-Phase solver (cubejs).
 *
 * Visual-to-Solver Face Orientation Mapping:
 * Looking directly at each face:
 *   0 1 2
 *   3 4 5
 *   6 7 8
 * - Front (F): Up on top, Down on bottom, Left on left, Right on right
 * - Right (R): Up on top, Down on bottom, Front on left, Back on right
 * - Back  (B): Up on top, Down on bottom, Right on left, Left on right
 * - Left  (L): Up on top, Down on bottom, Back on left, Front on right
 * - Up    (U): Back on top, Front on bottom, Left on left, Right on right
 * - Down  (D): Front on top, Back on bottom, Left on left, Right on right
 */
export function convertCubeStateToFacelets(
  raw: CubeState,
  expectedCenters: Record<FaceName, CubeColor> = DEFAULT_CENTER_COLORS
): ConversionResult {
  const normalizedState = normalizeCubeState(raw);

  for (const face of FACE_NAMES) {
    if (normalizedState[face].length !== 9) {
      throw new Error(
        `${face.charAt(0).toUpperCase() + face.slice(1)} face must contain exactly 9 stickers.`
      );
    }
  }

  const colorToLetter = {} as Record<CubeColor, SolverFaceLetter>;
  const seenCenterColors = new Set<CubeColor>();

  for (const { face, letter } of SOLVER_FACE_ORDER) {
    const centerColor = normalizedState[face][4];
    const expected = expectedCenters[face];
    if (centerColor !== expected) {
      throw new Error(
        `Incorrect center color on ${face} face: expected "${expected}", got "${centerColor}".`
      );
    }
    if (seenCenterColors.has(centerColor)) {
      throw new Error(`Duplicate center color "${centerColor}" detected.`);
    }
    seenCenterColors.add(centerColor);
    colorToLetter[centerColor] = letter;
  }

  const mapping: ConversionResult['mapping'] = [];
  let facelets = '';

  for (const { face, letter } of SOLVER_FACE_ORDER) {
    const stickers = normalizedState[face]
      .map((color) => colorToLetter[color])
      .join('');
    facelets += stickers;
    mapping.push({
      face,
      solverLetter: letter,
      centerColor: normalizedState[face][4],
      stickers,
    });
  }

  return {
    normalizedState,
    facelets,
    colorToLetter,
    mapping,
  };
}

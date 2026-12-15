import { CubeColor, FaceName, MoveStep, SolverFaceLetter } from '../types/cube.types';

export const SUPPORTED_COLORS: readonly CubeColor[] = [
  'white',
  'yellow',
  'green',
  'blue',
  'red',
  'orange',
] as const;

export const FACE_NAMES: readonly FaceName[] = [
  'front',
  'back',
  'left',
  'right',
  'up',
  'down',
] as const;

/**
 * Standard cube orientation used across CubePilot Solver:
 * - Up (U): White
 * - Down (D): Yellow
 * - Front (F): Green
 * - Back (B): Blue
 * - Right (R): Red
 * - Left (L): Orange
 */
export const DEFAULT_CENTER_COLORS: Record<FaceName, CubeColor> = {
  up: 'white',
  down: 'yellow',
  front: 'green',
  back: 'blue',
  right: 'red',
  left: 'orange',
};

/**
 * Kociemba / cubejs expects a 54-character facelet string in the exact order:
 * U (0..8), R (9..17), F (18..26), D (27..35), L (36..44), B (45..53).
 */
export const SOLVER_FACE_ORDER: readonly { face: FaceName; letter: SolverFaceLetter }[] = [
  { face: 'up', letter: 'U' },
  { face: 'right', letter: 'R' },
  { face: 'front', letter: 'F' },
  { face: 'down', letter: 'D' },
  { face: 'left', letter: 'L' },
  { face: 'back', letter: 'B' },
] as const;

export const FACE_LETTER_TO_NAME: Record<SolverFaceLetter, FaceName> = {
  U: 'up',
  R: 'right',
  F: 'front',
  D: 'down',
  L: 'left',
  B: 'back',
};

const FACE_HUMAN_NAMES: Record<FaceName, string> = {
  up: 'upper (top)',
  down: 'down (bottom)',
  front: 'front',
  back: 'back',
  left: 'left',
  right: 'right',
};

export function capitalizeFace(face: FaceName): string {
  return face.charAt(0).toUpperCase() + face.slice(1);
}

/**
 * Converts a standard move token (e.g. "R", "U'", "F2") into a rich MoveStep
 * with beginner-friendly explanation matching the exact rotation.
 */
export function parseMoveToStep(token: string, index: number): MoveStep {
  const trimmed = token.trim();
  if (!trimmed || trimmed.length > 2) {
    throw new Error(`Invalid move notation: "${token}"`);
  }

  const faceLetter = trimmed[0] as SolverFaceLetter;
  const face = FACE_LETTER_TO_NAME[faceLetter];
  if (!face) {
    throw new Error(`Unsupported face in move notation: "${token}"`);
  }

  const modifier = trimmed.length === 2 ? trimmed[1] : '';
  let direction: MoveStep['direction'] = 'clockwise';
  let degrees: 90 | 180 = 90;
  let instruction = '';
  let shortLabel = '';

  const faceLabel = FACE_HUMAN_NAMES[face];

  if (modifier === '') {
    direction = 'clockwise';
    degrees = 90;
    instruction = `Turn the ${faceLabel} face clockwise by 90 degrees (one quarter turn).`;
    shortLabel = `${capitalizeFace(face)} 90° CW`;
  } else if (modifier === "'") {
    direction = 'counterclockwise';
    degrees = 90;
    instruction = `Turn the ${faceLabel} face anticlockwise by 90 degrees (one quarter turn).`;
    shortLabel = `${capitalizeFace(face)} 90° CCW`;
  } else if (modifier === '2') {
    direction = 'double';
    degrees = 180;
    instruction = `Turn the ${faceLabel} face 180 degrees (half turn in either direction).`;
    shortLabel = `${capitalizeFace(face)} 180°`;
  } else {
    throw new Error(`Invalid move modifier in notation: "${token}"`);
  }

  return {
    index,
    notation: trimmed,
    face,
    faceLetter,
    direction,
    degrees,
    instruction,
    shortLabel,
  };
}

export function isSupportedColor(value: string): value is CubeColor {
  return (SUPPORTED_COLORS as readonly string[]).includes(value);
}

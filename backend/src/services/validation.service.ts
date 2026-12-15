import {
  CubeColor,
  CubeState,
  FaceName,
  NormalizedCubeState,
  SolverFaceLetter,
  ValidationResult,
} from '../types/cube.types';
import {
  DEFAULT_CENTER_COLORS,
  FACE_NAMES,
  SOLVER_FACE_ORDER,
  SUPPORTED_COLORS,
  capitalizeFace,
  isSupportedColor,
} from '../utils/cube-notation';

// Facelet indices in 54-char URFDLB string matching cubejs exactly
const U = (x: number) => x - 1;
const R = (x: number) => 9 + x - 1;
const F = (x: number) => 18 + x - 1;
const D = (x: number) => 27 + x - 1;
const L = (x: number) => 36 + x - 1;
const B = (x: number) => 45 + x - 1;

const CORNER_FACELETS: readonly [number, number, number][] = [
  [U(9), R(1), F(3)], // URF
  [U(7), F(1), L(3)], // UFL
  [U(1), L(1), B(3)], // ULB
  [U(3), B(1), R(3)], // UBR
  [D(3), F(9), R(7)], // DFR
  [D(1), L(9), F(7)], // DLF
  [D(7), B(9), L(7)], // DBL
  [D(9), R(9), B(7)], // DRB
];

const CORNER_COLORS: readonly [SolverFaceLetter, SolverFaceLetter, SolverFaceLetter][] = [
  ['U', 'R', 'F'],
  ['U', 'F', 'L'],
  ['U', 'L', 'B'],
  ['U', 'B', 'R'],
  ['D', 'F', 'R'],
  ['D', 'L', 'F'],
  ['D', 'B', 'L'],
  ['D', 'R', 'B'],
];

const CORNER_NAMES = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];

const EDGE_FACELETS: readonly [number, number][] = [
  [U(6), R(2)], // UR
  [U(8), F(2)], // UF
  [U(4), L(2)], // UL
  [U(2), B(2)], // UB
  [D(6), R(8)], // DR
  [D(2), F(8)], // DF
  [D(4), L(8)], // DL
  [D(8), B(8)], // DB
  [F(6), R(4)], // FR
  [F(4), L(6)], // FL
  [B(6), L(4)], // BL
  [B(4), R(6)], // BR
];

const EDGE_COLORS: readonly [SolverFaceLetter, SolverFaceLetter][] = [
  ['U', 'R'],
  ['U', 'F'],
  ['U', 'L'],
  ['U', 'B'],
  ['D', 'R'],
  ['D', 'F'],
  ['D', 'L'],
  ['D', 'B'],
  ['F', 'R'],
  ['F', 'L'],
  ['B', 'L'],
  ['B', 'R'],
];

const EDGE_NAMES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

const SOLVED_FACELETS =
  'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB';

function permutationParity(perm: number[]): number {
  let inversions = 0;
  for (let i = 0; i < perm.length; i++) {
    for (let j = i + 1; j < perm.length; j++) {
      if (perm[i] > perm[j]) {
        inversions++;
      }
    }
  }
  return inversions % 2;
}

export function validateCubeState(
  rawState: unknown,
  expectedCenters: Record<FaceName, CubeColor> = DEFAULT_CENTER_COLORS
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const colorCounts: Record<CubeColor, number> = {
    white: 0,
    yellow: 0,
    green: 0,
    blue: 0,
    red: 0,
    orange: 0,
  };
  const centerColors: Partial<Record<FaceName, CubeColor>> = {};

  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) {
    return {
      valid: false,
      errors: ['cube_state must be an object containing all six cube faces.'],
      warnings,
      colorCounts,
      centerColors,
    };
  }

  const stateObj = rawState as Partial<CubeState>;
  const normalized = {} as NormalizedCubeState;
  let totalStickers = 0;
  let hasStructuralError = false;

  // 1 & 2 & 3. Check all 6 faces, 9 stickers per face, 54 total, supported colors
  for (const face of FACE_NAMES) {
    const faceData = stateObj[face];
    if (!Array.isArray(faceData)) {
      errors.push(`${capitalizeFace(face)} face is missing.`);
      hasStructuralError = true;
      continue;
    }

    if (faceData.length !== 9) {
      errors.push(
        `${capitalizeFace(face)} face must contain 9 stickers (found ${faceData.length}).`
      );
      hasStructuralError = true;
    }

    totalStickers += faceData.length;
    const faceNormalized: CubeColor[] = [];

    faceData.forEach((rawColor, idx) => {
      const clean = String(rawColor ?? '').trim().toLowerCase();
      if (!clean) {
        errors.push(`${capitalizeFace(face)} face sticker #${idx + 1} is empty.`);
        hasStructuralError = true;
      } else if (!isSupportedColor(clean)) {
        errors.push(
          `Unsupported color "${rawColor}" on ${face} face at position ${idx + 1}.`
        );
        hasStructuralError = true;
      } else {
        colorCounts[clean]++;
        faceNormalized.push(clean);
      }
    });

    if (faceData.length === 9 && faceNormalized.length === 9) {
      normalized[face] = faceNormalized;
    }
  }

  if (totalStickers !== 54 && !hasStructuralError) {
    errors.push(`Total stickers must equal 54 (found ${totalStickers}).`);
  }

  // 4 & 5. Check every color occurs exactly 9 times
  for (const color of SUPPORTED_COLORS) {
    if (colorCounts[color] !== 9) {
      errors.push(
        `${capitalizeFace(color as FaceName)} color appears ${colorCounts[color]} times (expected 9).`
      );
    }
  }

  // 6. Check fixed center stickers
  const seenCenters = new Map<CubeColor, FaceName>();
  for (const face of FACE_NAMES) {
    const faceArr = normalized[face];
    if (!faceArr || faceArr.length < 5) continue;

    const center = faceArr[4];
    centerColors[face] = center;

    const expected = expectedCenters[face];
    if (center !== expected) {
      errors.push(
        `${capitalizeFace(face)} center sticker must be ${expected} (found ${center}).`
      );
    }
    if (seenCenters.has(center)) {
      errors.push(
        `Duplicate center color "${center}" on ${face} and ${seenCenters.get(center)} faces.`
      );
    } else {
      seenCenters.set(center, face);
    }
  }

  // If basic counts/centers already failed, return early before cubie math
  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      warnings,
      colorCounts,
      centerColors,
    };
  }

  // Build 54-char URFDLB string
  const colorToLetter = {} as Record<CubeColor, SolverFaceLetter>;
  for (const { face, letter } of SOLVER_FACE_ORDER) {
    colorToLetter[normalized[face][4]] = letter;
  }

  let facelets = '';
  for (const { face } of SOLVER_FACE_ORDER) {
    facelets += normalized[face].map((c) => colorToLetter[c]).join('');
  }

  // 7 & 8 & 9. Validate all 8 corner cubies and orientations
  const cp: number[] = [];
  const co: number[] = [];
  const seenCorners = new Set<number>();

  for (let i = 0; i < 8; i++) {
    const fIndices = CORNER_FACELETS[i];
    const stickers: [SolverFaceLetter, SolverFaceLetter, SolverFaceLetter] = [
      facelets[fIndices[0]] as SolverFaceLetter,
      facelets[fIndices[1]] as SolverFaceLetter,
      facelets[fIndices[2]] as SolverFaceLetter,
    ];

    const ori = stickers.findIndex((s) => s === 'U' || s === 'D');
    if (ori === -1) {
      errors.push(
        `Corner at ${CORNER_NAMES[i]} is physically impossible (missing Up/Down color).`
      );
      continue;
    }

    const udSticker = stickers[ori];
    const col1 = stickers[(ori + 1) % 3];
    const col2 = stickers[(ori + 2) % 3];

    let matchedIdx = -1;
    for (let j = 0; j < 8; j++) {
      if (
        CORNER_COLORS[j][0] === udSticker &&
        CORNER_COLORS[j][1] === col1 &&
        CORNER_COLORS[j][2] === col2
      ) {
        matchedIdx = j;
        break;
      }
    }

    if (matchedIdx === -1) {
      errors.push(
        `Corner piece at ${CORNER_NAMES[i]} has an impossible color combination (${stickers.join('-')}).`
      );
      continue;
    }

    if (seenCorners.has(matchedIdx)) {
      errors.push(
        `Duplicate corner piece (${CORNER_COLORS[matchedIdx].join('')}) detected.`
      );
    }
    seenCorners.add(matchedIdx);
    cp.push(matchedIdx);
    co.push(ori);
  }

  // 7 & 8 & 10. Validate all 12 edge cubies and orientations
  const ep: number[] = [];
  const eo: number[] = [];
  const seenEdges = new Set<number>();

  for (let i = 0; i < 12; i++) {
    const fIndices = EDGE_FACELETS[i];
    const s0 = facelets[fIndices[0]] as SolverFaceLetter;
    const s1 = facelets[fIndices[1]] as SolverFaceLetter;

    let matchedIdx = -1;
    let ori = 0;

    for (let j = 0; j < 12; j++) {
      if (s0 === EDGE_COLORS[j][0] && s1 === EDGE_COLORS[j][1]) {
        matchedIdx = j;
        ori = 0;
        break;
      }
      if (s0 === EDGE_COLORS[j][1] && s1 === EDGE_COLORS[j][0]) {
        matchedIdx = j;
        ori = 1;
        break;
      }
    }

    if (matchedIdx === -1) {
      errors.push(
        `Edge piece at ${EDGE_NAMES[i]} has an impossible color combination (${s0}-${s1}).`
      );
      continue;
    }

    if (seenEdges.has(matchedIdx)) {
      errors.push(
        `Duplicate edge piece (${EDGE_COLORS[matchedIdx].join('')}) detected.`
      );
    }
    seenEdges.add(matchedIdx);
    ep.push(matchedIdx);
    eo.push(ori);
  }

  // 9. Corner twist parity: sum(co) % 3 === 0
  if (co.length === 8) {
    const cornerTwistSum = co.reduce((acc, v) => acc + v, 0);
    if (cornerTwistSum % 3 !== 0) {
      errors.push(
        'Invalid corner orientation (twisted corner). One or more corners must be twisted to make the cube solvable.'
      );
    }
  }

  // 10. Edge flip parity: sum(eo) % 2 === 0
  if (eo.length === 12) {
    const edgeFlipSum = eo.reduce((acc, v) => acc + v, 0);
    if (edgeFlipSum % 2 !== 0) {
      errors.push(
        'Invalid edge orientation (flipped edge). An odd number of edges are flipped, which is physically impossible without disassembling the cube.'
      );
    }
  }

  // 11. Permutation parity: corner parity must equal edge parity
  if (cp.length === 8 && ep.length === 12 && seenCorners.size === 8 && seenEdges.size === 12) {
    const cParity = permutationParity(cp);
    const eParity = permutationParity(ep);
    if (cParity !== eParity) {
      errors.push(
        'Invalid permutation parity (swapped pair). Two corners or two edges are swapped, making this configuration unsolvable.'
      );
    }
  }

  const valid = errors.length === 0;
  const isSolved = valid && facelets === SOLVED_FACELETS;

  if (isSolved) {
    warnings.push('This cube is already in the solved state.');
  }

  return {
    valid,
    errors,
    warnings,
    colorCounts,
    centerColors,
    facelets: valid ? facelets : undefined,
    isSolved,
  };
}

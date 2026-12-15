import { CubeColor, CubeState, FaceName, SolverFaceLetter } from '../types/cube';

export const FACE_ORDER: FaceName[] = ['front', 'back', 'left', 'right', 'up', 'down'];

export const DEFAULT_CENTER_COLORS: Record<FaceName, CubeColor> = {
  up: 'white',
  down: 'yellow',
  front: 'green',
  back: 'blue',
  right: 'red',
  left: 'orange',
};

export const FACE_METADATA: Record<
  FaceName,
  {
    label: string;
    letter: SolverFaceLetter;
    centerColor: CubeColor;
    orientationHint: string;
  }
> = {
  front: {
    label: 'Front',
    letter: 'F',
    centerColor: 'green',
    orientationHint: 'White on Top, Green facing you',
  },
  back: {
    label: 'Back',
    letter: 'B',
    centerColor: 'blue',
    orientationHint: 'White on Top, turn 180° horizontally to Blue',
  },
  left: {
    label: 'Left',
    letter: 'L',
    centerColor: 'orange',
    orientationHint: 'White on Top, Orange facing you',
  },
  right: {
    label: 'Right',
    letter: 'R',
    centerColor: 'red',
    orientationHint: 'White on Top, Red facing you',
  },
  up: {
    label: 'Up (Top)',
    letter: 'U',
    centerColor: 'white',
    orientationHint: 'Tilt Green Front down so White faces you, Blue at top',
  },
  down: {
    label: 'Down (Bottom)',
    letter: 'D',
    centerColor: 'yellow',
    orientationHint: 'Tilt Green Front up so Yellow faces you, Green at top',
  },
};

export function createSolvedCubeState(): CubeState {
  return {
    front: Array(9).fill('green') as CubeColor[],
    back: Array(9).fill('blue') as CubeColor[],
    left: Array(9).fill('orange') as CubeColor[],
    right: Array(9).fill('red') as CubeColor[],
    up: Array(9).fill('white') as CubeColor[],
    down: Array(9).fill('yellow') as CubeColor[],
  };
}

export function createDefaultCenterOnlyState(): CubeState {
  const createFace = (center: CubeColor): CubeColor[] =>
    Array.from({ length: 9 }, (_, i) => (i === 4 ? center : ('' as CubeColor)));

  return {
    front: createFace('green'),
    back: createFace('blue'),
    left: createFace('orange'),
    right: createFace('red'),
    up: createFace('white'),
    down: createFace('yellow'),
  };
}

export function cloneCubeState(state: CubeState): CubeState {
  return {
    front: [...state.front],
    back: [...state.back],
    left: [...state.left],
    right: [...state.right],
    up: [...state.up],
    down: [...state.down],
  };
}

export function countEnteredStickers(state: CubeState): {
  entered: number;
  remaining: number;
  total: number;
} {
  let entered = 0;
  for (const face of FACE_ORDER) {
    for (const c of state[face]) {
      if (c) entered++;
    }
  }
  return { entered, remaining: 54 - entered, total: 54 };
}

export function isCubeStateComplete(state: CubeState): boolean {
  return FACE_ORDER.every(
    (face) => state[face].length === 9 && state[face].every((c) => Boolean(c))
  );
}

export function isCubeStateSolved(state: CubeState): boolean {
  return FACE_ORDER.every((face) => {
    const center = state[face][4];
    return state[face].length === 9 && state[face].every((c) => c === center);
  });
}

function rotateFaceCW(face: CubeColor[]): CubeColor[] {
  return [
    face[6], face[3], face[0],
    face[7], face[4], face[1],
    face[8], face[5], face[2],
  ];
}

function applyQuarterTurnCW(state: CubeState, faceLetter: SolverFaceLetter): CubeState {
  const next = cloneCubeState(state);

  switch (faceLetter) {
    case 'U': {
      next.up = rotateFaceCW(state.up);
      next.front[0] = state.right[0];
      next.front[1] = state.right[1];
      next.front[2] = state.right[2];
      next.left[0] = state.front[0];
      next.left[1] = state.front[1];
      next.left[2] = state.front[2];
      next.back[0] = state.left[0];
      next.back[1] = state.left[1];
      next.back[2] = state.left[2];
      next.right[0] = state.back[0];
      next.right[1] = state.back[1];
      next.right[2] = state.back[2];
      break;
    }
    case 'D': {
      next.down = rotateFaceCW(state.down);
      next.front[6] = state.left[6];
      next.front[7] = state.left[7];
      next.front[8] = state.left[8];
      next.right[6] = state.front[6];
      next.right[7] = state.front[7];
      next.right[8] = state.front[8];
      next.back[6] = state.right[6];
      next.back[7] = state.right[7];
      next.back[8] = state.right[8];
      next.left[6] = state.back[6];
      next.left[7] = state.back[7];
      next.left[8] = state.back[8];
      break;
    }
    case 'R': {
      next.right = rotateFaceCW(state.right);
      next.up[2] = state.front[2];
      next.up[5] = state.front[5];
      next.up[8] = state.front[8];
      next.back[6] = state.up[2];
      next.back[3] = state.up[5];
      next.back[0] = state.up[8];
      next.down[2] = state.back[6];
      next.down[5] = state.back[3];
      next.down[8] = state.back[0];
      next.front[2] = state.down[2];
      next.front[5] = state.down[5];
      next.front[8] = state.down[8];
      break;
    }
    case 'L': {
      next.left = rotateFaceCW(state.left);
      next.up[0] = state.back[8];
      next.up[3] = state.back[5];
      next.up[6] = state.back[2];
      next.front[0] = state.up[0];
      next.front[3] = state.up[3];
      next.front[6] = state.up[6];
      next.down[0] = state.front[0];
      next.down[3] = state.front[3];
      next.down[6] = state.front[6];
      next.back[8] = state.down[0];
      next.back[5] = state.down[3];
      next.back[2] = state.down[6];
      break;
    }
    case 'F': {
      next.front = rotateFaceCW(state.front);
      next.up[6] = state.left[8];
      next.up[7] = state.left[5];
      next.up[8] = state.left[2];
      next.right[0] = state.up[6];
      next.right[3] = state.up[7];
      next.right[6] = state.up[8];
      next.down[2] = state.right[0];
      next.down[1] = state.right[3];
      next.down[0] = state.right[6];
      next.left[8] = state.down[2];
      next.left[5] = state.down[1];
      next.left[2] = state.down[0];
      break;
    }
    case 'B': {
      next.back = rotateFaceCW(state.back);
      next.up[2] = state.right[8];
      next.up[1] = state.right[5];
      next.up[0] = state.right[2];
      next.left[0] = state.up[2];
      next.left[3] = state.up[1];
      next.left[6] = state.up[0];
      next.down[6] = state.left[0];
      next.down[7] = state.left[3];
      next.down[8] = state.left[6];
      next.right[8] = state.down[6];
      next.right[5] = state.down[7];
      next.right[2] = state.down[8];
      break;
    }
  }

  return next;
}

/**
 * Applies a single move token (e.g. "R", "U'", "F2") or space-separated algorithm
 * to a CubeState, matching standard Kociemba / cubejs semantics identically.
 */
export function applyMoveToCubeState(state: CubeState, algorithm: string): CubeState {
  const tokens = algorithm
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  let current = cloneCubeState(state);

  for (const token of tokens) {
    const face = token[0] as SolverFaceLetter;
    const mod = token.slice(1);
    const turns = mod === '2' ? 2 : mod === "'" ? 3 : 1;
    for (let t = 0; t < turns; t++) {
      current = applyQuarterTurnCW(current, face);
    }
  }

  return current;
}

export function generateRandomScrambleState(moveCount = 16): {
  cubeState: CubeState;
  scramble: string;
} {
  const faces: SolverFaceLetter[] = ['U', 'R', 'F', 'D', 'L', 'B'];
  const mods = ['', "'", '2'];
  const chosen: string[] = [];
  let prevFace = '';

  for (let i = 0; i < moveCount; i++) {
    let f = faces[Math.floor(Math.random() * faces.length)];
    while (f === prevFace) {
      f = faces[Math.floor(Math.random() * faces.length)];
    }
    prevFace = f;
    const mod = mods[Math.floor(Math.random() * mods.length)];
    chosen.push(`${f}${mod}`);
  }

  const scramble = chosen.join(' ');
  const cubeState = applyMoveToCubeState(createSolvedCubeState(), scramble);
  return { cubeState, scramble };
}

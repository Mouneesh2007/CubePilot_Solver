import Cube from 'cubejs';
import { CubeState, MoveStep, SolveResult } from '../types/cube.types';
import { parseMoveToStep } from '../utils/cube-notation';
import { validateCubeState } from './validation.service';

let solverInitialized = false;
let initializationPromise: Promise<void> | null = null;

/**
 * Lazily initializes Kociemba pruning tables once per server lifecycle.
 */
export async function ensureSolverInitialized(): Promise<void> {
  if (solverInitialized) return;
  if (!initializationPromise) {
    initializationPromise = Promise.resolve().then(() => {
      Cube.initSolver();
      solverInitialized = true;
    });
  }
  return initializationPromise;
}

export function isSolverReady(): boolean {
  return solverInitialized;
}

export class CubeValidationError extends Error {
  public readonly errors: string[];
  constructor(errors: string[]) {
    super(errors[0] || 'Invalid cube configuration.');
    this.name = 'CubeValidationError';
    this.errors = errors;
  }
}

export async function solveCubeState(
  rawState: CubeState,
  timeoutMs = Number(process.env.SOLVER_TIMEOUT_MS || 8000)
): Promise<SolveResult> {
  const validation = validateCubeState(rawState);
  if (!validation.valid || !validation.facelets) {
    throw new CubeValidationError(validation.errors);
  }

  await ensureSolverInitialized();

  const startTime = Date.now();
  const cube = Cube.fromString(validation.facelets);

  if (cube.isSolved()) {
    return {
      valid: true,
      solved: true,
      alreadySolved: true,
      moveCount: 0,
      estimatedTimeSeconds: 0,
      solution: '',
      moves: [],
      facelets: validation.facelets,
      solveDurationMs: Date.now() - startTime,
      verifiedSolved: true,
    };
  }

  const solutionString = await new Promise<string>((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('Solver exceeded maximum allowed time.'));
      }
    }, timeoutMs);

    try {
      const result = cube.solve(22);
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(result);
      }
    } catch (err) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    }
  });

  const tokens = solutionString
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  if (tokens.length === 0) {
    throw new Error('Solver returned an empty solution for an unsolved cube.');
  }

  // Verify the solution actually transforms the initial cube to solved state
  const verifier = Cube.fromString(validation.facelets);
  verifier.move(tokens.join(' '));
  const verifiedSolved = verifier.isSolved();

  if (!verifiedSolved) {
    throw new Error('Internal verification failed: generated solution did not solve the cube.');
  }

  const moves: MoveStep[] = tokens.map((token, idx) => parseMoveToStep(token, idx));
  const solveDurationMs = Date.now() - startTime;
  const estimatedTimeSeconds = Math.max(2, Math.round(moves.length * 1.5));

  return {
    valid: true,
    solved: true,
    alreadySolved: false,
    moveCount: moves.length,
    estimatedTimeSeconds,
    solution: tokens.join(' '),
    moves,
    facelets: validation.facelets,
    solveDurationMs,
    verifiedSolved,
  };
}

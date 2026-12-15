import { Request, Response } from 'express';
import { CubeValidationError, solveCubeState } from '../services/solver.service';
import { CubeState } from '../types/cube.types';

export async function solveCubeController(req: Request, res: Response): Promise<void> {
  try {
    const cubeState = req.body?.cube_state as CubeState | undefined;
    if (!cubeState) {
      res.status(400).json({
        valid: false,
        solved: false,
        errors: ['Request body must include "cube_state".'],
      });
      return;
    }

    const result = await solveCubeState(cubeState);
    res.status(200).json(result);
  } catch (err) {
    if (err instanceof CubeValidationError) {
      res.status(400).json({
        valid: false,
        solved: false,
        errors: err.errors,
      });
      return;
    }

    const message =
      err instanceof Error && err.message.includes('timeout')
        ? 'The solver timed out while processing this cube. Please verify the stickers and try again.'
        : 'Failed to solve the provided cube configuration.';

    res.status(500).json({
      valid: false,
      solved: false,
      errors: [message],
    });
  }
}

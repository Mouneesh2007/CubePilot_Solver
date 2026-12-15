import { Request, Response } from 'express';
import { validateCubeState } from '../services/validation.service';
import { convertCubeStateToFacelets } from '../services/cube-state.service';
import { CubeState } from '../types/cube.types';

export function validateCubeController(req: Request, res: Response): void {
  try {
    const cubeState = req.body?.cube_state;
    if (!cubeState) {
      res.status(400).json({
        valid: false,
        errors: ['Request body must include "cube_state".'],
      });
      return;
    }

    const result = validateCubeState(cubeState);
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({
      valid: false,
      errors: [err instanceof Error ? err.message : 'Unable to validate cube state.'],
    });
  }
}

export function convertCubeController(req: Request, res: Response): void {
  try {
    const cubeState = req.body?.cube_state as CubeState | undefined;
    if (!cubeState) {
      res.status(400).json({
        success: false,
        error: 'Request body must include "cube_state".',
      });
      return;
    }

    const validation = validateCubeState(cubeState);
    if (!validation.valid) {
      res.status(400).json({
        success: false,
        errors: validation.errors,
      });
      return;
    }

    const converted = convertCubeStateToFacelets(cubeState);
    res.status(200).json({
      success: true,
      facelets: converted.facelets,
      colorToLetter: converted.colorToLetter,
      mapping: converted.mapping,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err instanceof Error ? err.message : 'Unable to convert cube state.',
    });
  }
}

import { CubeState, ValidationResult } from '../types/cube';
import { apiRequest } from './api';

export async function validateCubeApi(
  cubeState: CubeState
): Promise<ValidationResult> {
  return apiRequest<ValidationResult>('/cube/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cube_state: cubeState }),
  });
}

export async function convertCubeApi(cubeState: CubeState): Promise<{
  success: boolean;
  facelets: string;
  colorToLetter: Record<string, string>;
}> {
  return apiRequest('/cube/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cube_state: cubeState }),
  });
}

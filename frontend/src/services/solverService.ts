import { CubeState, SolveResult } from '../types/cube';
import { apiRequest } from './api';

export async function solveCubeApi(cubeState: CubeState): Promise<SolveResult> {
  return apiRequest<SolveResult>('/cube/solve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cube_state: cubeState }),
  });
}

import assert from 'node:assert/strict';
import Cube from 'cubejs';
import {
  applyMoveToCubeState,
  createSolvedCubeState,
  isCubeStateSolved,
} from '../../../frontend/src/utils/cubeUtils';
import { convertCubeStateToFacelets } from '../services/cube-state.service';
import { solveCubeState } from '../services/solver.service';

async function verifySync() {
  const allMoves = [
    'U', "U'", 'U2',
    'R', "R'", 'R2',
    'F', "F'", 'F2',
    'D', "D'", 'D2',
    'L', "L'", 'L2',
    'B', "B'", 'B2',
  ];

  for (const m of allMoves) {
    const c = new Cube();
    c.move(m);
    const fState = applyMoveToCubeState(createSolvedCubeState(), m);
    const fFacelets = convertCubeStateToFacelets(fState).facelets;
    assert.equal(fFacelets, c.asString(), `Frontend move mismatch on ${m}`);
  }
  console.log('PASS: All 18 moves in frontend cubeUtils match cubejs sticker-for-sticker.');

  const scramble = "R U2 F' L D' B2 R' U F2 L'";
  const scrambled = applyMoveToCubeState(createSolvedCubeState(), scramble);
  const sol = await solveCubeState(scrambled);
  let cur = scrambled;
  for (const step of sol.moves) {
    cur = applyMoveToCubeState(cur, step.notation);
  }
  assert.equal(isCubeStateSolved(cur), true, 'Frontend state must be solved after applying solver moves');
  console.log(`PASS: End-to-end scramble -> Kociemba solve (${sol.moveCount} moves) -> frontend applyMoves -> solved verified!`);
}

verifySync().catch((err) => {
  console.error(err);
  process.exit(1);
});

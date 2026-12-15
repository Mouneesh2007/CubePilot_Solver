import assert from 'node:assert/strict';
import http from 'node:http';
import sharp from 'sharp';
import Cube from 'cubejs';
import app from '../server';
import { validateCubeState } from '../services/validation.service';
import { solveCubeState } from '../services/solver.service';
import { convertCubeStateToFacelets } from '../services/cube-state.service';
import {
  detectCubeFaceFromBuffer,
  validateUploadedImageMeta,
} from '../services/image-processing.service';
import { CubeColor, CubeState } from '../types/cube.types';

function createSolvedState(): CubeState {
  return {
    up: Array(9).fill('white'),
    down: Array(9).fill('yellow'),
    front: Array(9).fill('green'),
    back: Array(9).fill('blue'),
    left: Array(9).fill('orange'),
    right: Array(9).fill('red'),
  };
}

function faceletsToCubeState(facelets: string): CubeState {
  const letterToColor: Record<string, CubeColor> = {
    U: 'white',
    R: 'red',
    F: 'green',
    D: 'yellow',
    L: 'orange',
    B: 'blue',
  };
  const mapSlice = (start: number) =>
    facelets
      .slice(start, start + 9)
      .split('')
      .map((ch) => letterToColor[ch]);

  return {
    up: mapSlice(0),
    right: mapSlice(9),
    front: mapSlice(18),
    down: mapSlice(27),
    left: mapSlice(36),
    back: mapSlice(45),
  };
}

async function generateSyntheticCubeFaceImage(
  colors: CubeColor[],
  dimFactor = 1.0
): Promise<Buffer> {
  const size = 300;
  const rgbMap: Record<CubeColor, [number, number, number]> = {
    white: [242, 244, 248],
    yellow: [244, 214, 28],
    green: [28, 170, 82],
    blue: [30, 96, 218],
    red: [215, 38, 46],
    orange: [244, 120, 26],
  };

  const raw = Buffer.alloc(size * size * 3);
  // Fill dark plastic background
  for (let i = 0; i < size * size; i++) {
    raw[i * 3] = 20;
    raw[i * 3 + 1] = 24;
    raw[i * 3 + 2] = 32;
  }

  const cellSize = 90;
  const pad = 15;
  const gap = 8;

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const color = colors[row * 3 + col];
      const [r, g, b] = rgbMap[color];
      const x0 = pad + col * cellSize + gap;
      const y0 = pad + row * cellSize + gap;
      const x1 = pad + (col + 1) * cellSize - gap;
      const y1 = pad + (row + 1) * cellSize - gap;

      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const idx = (y * size + x) * 3;
          raw[idx] = Math.round(r * dimFactor);
          raw[idx + 1] = Math.round(g * dimFactor);
          raw[idx + 2] = Math.round(b * dimFactor);
        }
      }
    }
  }

  return sharp(raw, { raw: { width: size, height: size, channels: 3 } })
    .png()
    .toBuffer();
}

async function runTests(): Promise<void> {
  console.log('Running CubePilot Backend Test Suite...\n');

  // 1. Solved cube
  {
    const solved = createSolvedState();
    const val = validateCubeState(solved);
    assert.equal(val.valid, true, 'Solved cube must be valid');
    assert.equal(val.isSolved, true, 'Solved cube must be marked isSolved');

    const sol = await solveCubeState(solved);
    assert.equal(sol.alreadySolved, true);
    assert.equal(sol.moveCount, 0);
    assert.equal(sol.verifiedSolved, true);
    console.log('PASS [1] Solved cube validation & 0-move solution');
  }

  // 2. Simple scrambled cube
  {
    const cube = new Cube();
    cube.move("R U R' U' F2 L D'");
    const state = faceletsToCubeState(cube.asString());

    const val = validateCubeState(state);
    assert.equal(val.valid, true, 'Simple scrambled cube must be valid');
    assert.equal(val.isSolved, false);

    const sol = await solveCubeState(state);
    assert.equal(sol.solved, true);
    assert.ok(sol.moveCount > 0, 'Scrambled cube must require >= 1 move');
    assert.equal(sol.verifiedSolved, true);

    const verify = Cube.fromString(sol.facelets);
    verify.move(sol.solution);
    assert.equal(verify.isSolved(), true, 'Applying solution must solve the cube');
    console.log(`PASS [2] Simple scramble solved in ${sol.moveCount} moves: ${sol.solution}`);
  }

  // 3. Random legal scrambled cube (3 trials)
  {
    for (let i = 0; i < 3; i++) {
      const randomCube = Cube.random();
      const state = faceletsToCubeState(randomCube.asString());
      const val = validateCubeState(state);
      assert.equal(val.valid, true, `Random legal cube #${i + 1} must be valid`);

      const sol = await solveCubeState(state);
      assert.equal(sol.verifiedSolved, true);
      const check = Cube.fromString(sol.facelets);
      check.move(sol.solution);
      assert.equal(check.isSolved(), true);
      console.log(`PASS [3.${i + 1}] Random scramble solved in ${sol.moveCount} moves`);
    }
  }

  // 4. Incorrect color count
  {
    const bad = createSolvedState();
    bad.front[0] = 'red';
    const val = validateCubeState(bad);
    assert.equal(val.valid, false);
    assert.ok(val.errors.some((e) => e.includes('appears 8 times') || e.includes('appears 10 times')));
    console.log('PASS [4] Incorrect color count rejected');
  }

  // 5. Missing stickers
  {
    const bad = createSolvedState();
    bad.front = bad.front.slice(0, 7);
    const val = validateCubeState(bad);
    assert.equal(val.valid, false);
    assert.ok(val.errors.some((e) => e.includes('must contain 9 stickers')));
    console.log('PASS [5] Missing stickers rejected');
  }

  // 6. Wrong center color
  {
    const bad = createSolvedState();
    bad.front[4] = 'red';
    bad.right[4] = 'green';
    const val = validateCubeState(bad);
    assert.equal(val.valid, false);
    assert.ok(val.errors.some((e) => e.includes('center sticker must be')));
    console.log('PASS [6] Wrong center color rejected');
  }

  // 7. Impossible cube configurations (twisted corner, flipped edge, swapped parity)
  {
    // 7a. Twisted single corner (U9 <-> F3 on URF)
    const twisted = createSolvedState();
    twisted.up[8] = 'green';
    twisted.front[2] = 'red';
    twisted.right[0] = 'white';
    const valTwist = validateCubeState(twisted);
    assert.equal(valTwist.valid, false);
    assert.ok(valTwist.errors.some((e) => e.toLowerCase().includes('corner orientation')));

    // 7b. Flipped single edge (UF edge: up[7] <-> front[1])
    const flipped = createSolvedState();
    flipped.up[7] = 'green';
    flipped.front[1] = 'white';
    const valFlip = validateCubeState(flipped);
    assert.equal(valFlip.valid, false);
    assert.ok(valFlip.errors.some((e) => e.toLowerCase().includes('edge orientation')));

    // 7c. Permutation parity (swap two edges UF and UB without swapping corners)
    const swappedEdges = createSolvedState();
    // UF is (up[7], front[1]), UB is (up[1], back[1])
    swappedEdges.up[7] = 'white';
    swappedEdges.front[1] = 'blue';
    swappedEdges.up[1] = 'white';
    swappedEdges.back[1] = 'green';
    const valParity = validateCubeState(swappedEdges);
    assert.equal(valParity.valid, false);
    assert.ok(valParity.errors.some((e) => e.toLowerCase().includes('parity')));

    console.log('PASS [7] Impossible cubes (twisted corner, flipped edge, parity swap) rejected');
  }

  // 8. Incorrect image format & large image upload
  {
    assert.throws(() => validateUploadedImageMeta('image/gif', 1024), /Unsupported image format/);
    assert.throws(() => validateUploadedImageMeta('application/pdf', 1024), /Unsupported image format/);
    assert.throws(
      () => validateUploadedImageMeta('image/png', 11 * 1024 * 1024),
      /exceeds the maximum allowed size/
    );
    console.log('PASS [8] Image format & 10MB limit validation verified');
  }

  // 9. Image color detection (normal & dimmed lighting)
  {
    const expectedFace: CubeColor[] = [
      'white',
      'yellow',
      'green',
      'blue',
      'red',
      'orange',
      'green',
      'white',
      'blue',
    ];
    const normalImg = await generateSyntheticCubeFaceImage(expectedFace, 1.0);
    const detectedNormal = await detectCubeFaceFromBuffer(normalImg, 'front');
    assert.deepEqual(detectedNormal.colors, expectedFace);
    assert.equal(detectedNormal.reliable, true);

    const dimImg = await generateSyntheticCubeFaceImage(expectedFace, 0.55);
    const detectedDim = await detectCubeFaceFromBuffer(dimImg, 'front');
    assert.deepEqual(detectedDim.colors, expectedFace);
    console.log(
      `PASS [9] Image color detection accurate (normal avg conf: ${detectedNormal.averageConfidence}, dim avg conf: ${detectedDim.averageConfidence})`
    );
  }

  // 10. Cube state conversion check
  {
    const solved = createSolvedState();
    const conv = convertCubeStateToFacelets(solved);
    assert.equal(
      conv.facelets,
      'UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB'
    );
    console.log('PASS [10] Cube-state conversion matches URFDLB specification');
  }

  // 11. HTTP API integration tests
  {
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    const baseUrl = `http://127.0.0.1:${port}`;

    try {
      const healthRes = await fetch(`${baseUrl}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthJson = (await healthRes.json()) as { status: string };
      assert.equal(healthJson.status, 'ok');

      const cube = new Cube();
      cube.move("U R2 F' L B D'");
      const scrambled = faceletsToCubeState(cube.asString());

      const validateRes = await fetch(`${baseUrl}/api/cube/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cube_state: scrambled }),
      });
      assert.equal(validateRes.status, 200);
      const validateJson = (await validateRes.json()) as { valid: boolean };
      assert.equal(validateJson.valid, true);

      const solveRes = await fetch(`${baseUrl}/api/cube/solve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cube_state: scrambled }),
      });
      assert.equal(solveRes.status, 200);
      const solveJson = (await solveRes.json()) as {
        solved: boolean;
        solution: string;
        verifiedSolved: boolean;
      };
      assert.equal(solveJson.solved, true);
      assert.equal(solveJson.verifiedSolved, true);

      const imgColors: CubeColor[] = [
        'red',
        'green',
        'blue',
        'yellow',
        'white',
        'orange',
        'blue',
        'red',
        'yellow',
      ];
      const imgBuf = await generateSyntheticCubeFaceImage(imgColors, 0.9);
      const detectRes = await fetch(`${baseUrl}/api/image/detect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          face: 'up',
          imageBase64: `data:image/png;base64,${imgBuf.toString('base64')}`,
        }),
      });
      assert.equal(detectRes.status, 200);
      const detectJson = (await detectRes.json()) as {
        success: boolean;
        colors: CubeColor[];
      };
      assert.equal(detectJson.success, true);
      assert.deepEqual(detectJson.colors, imgColors);
      console.log('PASS [11] Express REST API integration tests passed');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  }

  console.log('\nAll 11 backend test groups passed!');
}

runTests().catch((err) => {
  console.error('Backend test suite failed:', err);
  process.exit(1);
});

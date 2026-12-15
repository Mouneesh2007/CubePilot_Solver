# CubePilot Solver – AI-Based Rubik's Cube Photo Solver

**Tagline:** *Capture. Analyze. Solve. Learn.*

CubePilot Solver is a full-stack AI-assisted 3×3×3 Rubik's Cube solving platform featuring real-time computer vision sticker color detection, cubie-level mathematical validation, Kociemba's Two-Phase solving algorithm, and a synchronized 27-cubelet interactive 3D visualizer.

---

## Key Features

- **Dual Input Modes**:
  - **Manual Color Selection**: Interactive 6-face 3×3 grids with locked orientation centers, live sticker counters, random scramble generator, and 2D/3D synchronization.
  - **6-Face Photo Upload & Computer Vision**: Drag-and-drop image upload (JPG, JPEG, PNG, WEBP up to 10 MB) with HTML5 Canvas + Sharp CV color extraction, brightness normalization, glare rejection, RGB + HSV distance scoring, confidence indicators, and one-click manual sticker correction.
- **Full Mathematical Cube Validation**:
  - Verifies all 6 faces, 54 stickers, exact 9-per-color counts, fixed centers, 8 unique corners, 12 unique edges, corner twist sum (`mod 3 = 0`), edge flip sum (`mod 2 = 0`), and corner/edge permutation parity.
- **Kociemba Two-Phase Solver**:
  - Computes real, short (~18–22 moves) solutions for any legal scrambled 3×3 cube and verifies the resulting solved state.
- **Interactive 3D Rubik's Cube Visualizer**:
  - Built with Three.js, React Three Fiber, Drei, and OrbitControls.
  - Physically rotates each 9-cubelet layer (90° CW, 90° CCW, 180°) with Play, Pause, Previous, Next, Restart, and Playback Speed controls (`0.5x`–`2x`).
- **Beginner-Friendly Step-by-Step Guidance**:
  - Individual move cards with standard notation (`R`, `U'`, `F2`, etc.), face indicator, rotation direction, and plain-English instructions.
- **LocalStorage Session Persistence**:
  - Automatically preserves in-progress cube states and recent solved sessions in browser LocalStorage.

---

## Technology Stack

### Frontend
- React 18, TypeScript, Vite
- Tailwind CSS, Framer Motion, React Router, Lucide React Icons
- Three.js, `@react-three/fiber`, `@react-three/drei` (OrbitControls)
- HTML5 Canvas API for client-side computer vision pre-analysis

### Backend
- Node.js, Express.js, TypeScript
- `cubejs` (Kociemba Two-Phase Algorithm)
- `sharp` + `multer` (Image decoding, EXIF auto-rotation, CV sampling, multipart upload validation)

---

## Project Architecture

### Backend (`backend/`)
```
backend/
  src/
    server.ts
    routes/
      health.routes.ts
      cube.routes.ts
      image.routes.ts
      solver.routes.ts
    controllers/
      cube.controller.ts
      image.controller.ts
      solver.controller.ts
    services/
      cube-state.service.ts
      validation.service.ts
      solver.service.ts
      image-processing.service.ts
    utils/
      color-detection.ts
      cube-notation.ts
    types/
      cube.types.ts
      cubejs.d.ts
    tests/
      run-tests.ts
```

### Frontend (`frontend/`)
```
frontend/
  src/
    components/
      Header.tsx
      Footer.tsx
      ColorPalette.tsx
      CubeGrid.tsx
      CubePreview.tsx
      ImageUploader.tsx
      MoveCard.tsx
      ThreeCube.tsx
      ProgressBar.tsx
      LoadingSpinner.tsx
    pages/
      Home.tsx
      CubeInput.tsx
      ImageUpload.tsx
      Validation.tsx
      Solution.tsx
      Visualizer.tsx
      About.tsx
    context/
      CubeContext.tsx
    hooks/
      useCube.ts
      useSolver.ts
    services/
      api.ts
      cubeService.ts
      imageService.ts
      solverService.ts
    utils/
      colorUtils.ts
      cubeUtils.ts
    types/
      cube.ts
```

---

## Face Orientation & Solver Mapping

CubePilot uses a consistent standard orientation across UI, validation, solver, and 3D rendering:

| Visual Face | Solver Letter | Center Color |
| --- | --- | --- |
| Up (Top) | `U` | White |
| Right | `R` | Red |
| Front | `F` | Green |
| Down (Bottom) | `D` | Yellow |
| Left | `L` | Orange |
| Back | `B` | Blue |

The 54-character Kociemba facelet string is serialized in exact `U R F D L B` order (indices `0..8` row-major while looking directly at each face).

---

## Installation & Execution

### Prerequisites
- Node.js `>= 18`
- npm `>= 9`

### 1. Backend Setup (Port `5000`)
```bash
cd backend
npm install
npm run dev
```
Production build & tests:
```bash
npm run build
npm test
```

### 2. Frontend Setup (Port `5173`)
```bash
cd frontend
npm install
npm run dev
```
Production build:
```bash
npm run build
```

Vite automatically proxies `/api/*` requests from `http://localhost:5173` to `http://localhost:5000`.

---

## REST API Documentation

### `GET /api/health`
Returns server and Kociemba solver initialization status.

### `POST /api/cube/validate`
Validates a 6-face cube state (counts, centers, cubie existence, orientation parity, permutation parity).
- **Body**: `{ "cube_state": { "front": [...], "back": [...], "left": [...], "right": [...], "up": [...], "down": [...] } }`

### `POST /api/cube/convert`
Converts a validated `cube_state` into the 54-character `URFDLB` facelet representation.

### `POST /api/cube/solve`
Validates and solves the cube using Kociemba's Two-Phase Algorithm, returning move count, estimated time, solution string, and step-by-step instructions.

### `POST /api/image/upload`
Validates and accepts an uploaded cube face image (`multipart/form-data`, field `image`, max 10 MB, JPG/JPEG/PNG/WEBP).

### `POST /api/image/detect`
Analyzes a cube face image (`multipart/form-data` or JSON `imageBase64`) and returns the 9 detected sticker colors, RGB/HSV values, per-sticker confidence scores, and grid bounds.

---

## Future Enhancements
- Real-time webcam live-capture scanning mode
- CFOP / Beginner Layer-by-Layer alternative teaching mode
- Multi-orientation center auto-detection

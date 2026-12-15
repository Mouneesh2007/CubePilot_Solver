export type CubeColor = 'white' | 'yellow' | 'green' | 'blue' | 'red' | 'orange';

export type FaceName = 'front' | 'back' | 'left' | 'right' | 'up' | 'down';

export type SolverFaceLetter = 'U' | 'R' | 'F' | 'D' | 'L' | 'B';

export type CubeState = Record<FaceName, CubeColor[]>;

export interface MoveStep {
  index: number;
  notation: string;
  face: FaceName;
  faceLetter: SolverFaceLetter;
  direction: 'clockwise' | 'counterclockwise' | 'double';
  degrees: 90 | 180;
  instruction: string;
  shortLabel: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  colorCounts: Record<CubeColor, number>;
  centerColors: Partial<Record<FaceName, CubeColor>>;
  facelets?: string;
  isSolved?: boolean;
}

export interface SolveResult {
  valid: boolean;
  solved: boolean;
  alreadySolved: boolean;
  moveCount: number;
  estimatedTimeSeconds: number;
  solution: string;
  moves: MoveStep[];
  facelets: string;
  solveDurationMs: number;
  verifiedSolved: boolean;
}

export interface StickerDetection {
  index: number;
  color: CubeColor;
  confidence: number;
  rgb: { r: number; g: number; b: number };
  hsv: { h: number; s: number; v: number };
}

export interface ImageDetectionResult {
  success: boolean;
  face?: FaceName;
  colors: CubeColor[];
  stickers: StickerDetection[];
  averageConfidence: number;
  reliable: boolean;
  warning?: string;
  imageDimensions: { width: number; height: number };
  gridBounds: { x: number; y: number; width: number; height: number };
  source?: 'backend' | 'canvas';
}

export interface UploadedFaceImage {
  face: FaceName;
  fileName: string;
  fileSize: number;
  previewUrl: string;
  detection?: ImageDetectionResult;
  status: 'idle' | 'uploading' | 'detected' | 'error';
  error?: string;
}

export interface SavedCubeSession {
  id: string;
  createdAt: string;
  label: string;
  cubeState: CubeState;
  solution?: string;
  moveCount?: number;
}

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CubeColor,
  CubeState,
  FaceName,
  SavedCubeSession,
  SolveResult,
  UploadedFaceImage,
  ValidationResult,
} from '../types/cube';
import {
  cloneCubeState,
  countEnteredStickers,
  createDefaultCenterOnlyState,
  createSolvedCubeState,
  FACE_ORDER,
  generateRandomScrambleState,
  isCubeStateComplete,
} from '../utils/cubeUtils';
import { validateCubeApi } from '../services/cubeService';
import { solveCubeApi } from '../services/solverService';
import { checkBackendHealth } from '../services/api';

const STORAGE_KEY_STATE = 'cubepilot_cube_state_v1';
const STORAGE_KEY_SESSIONS = 'cubepilot_recent_sessions_v1';

const createEmptyUploads = (): Record<FaceName, UploadedFaceImage> => ({
  front: { face: 'front', fileName: '', fileSize: 0, previewUrl: '', status: 'idle' },
  back: { face: 'back', fileName: '', fileSize: 0, previewUrl: '', status: 'idle' },
  left: { face: 'left', fileName: '', fileSize: 0, previewUrl: '', status: 'idle' },
  right: { face: 'right', fileName: '', fileSize: 0, previewUrl: '', status: 'idle' },
  up: { face: 'up', fileName: '', fileSize: 0, previewUrl: '', status: 'idle' },
  down: { face: 'down', fileName: '', fileSize: 0, previewUrl: '', status: 'idle' },
});

interface CubeContextValue {
  cubeState: CubeState;
  selectedColor: CubeColor;
  setSelectedColor: (color: CubeColor) => void;
  setStickerColor: (face: FaceName, index: number, color: CubeColor) => void;
  setFaceColors: (face: FaceName, colors: CubeColor[]) => void;
  resetToSolved: () => void;
  clearAllStickers: () => void;
  loadRandomScramble: () => string;
  replaceCubeState: (next: CubeState) => void;
  stickerCounts: { entered: number; remaining: number; total: number };
  isComplete: boolean;
  uploads: Record<FaceName, UploadedFaceImage>;
  updateUpload: (face: FaceName, patch: Partial<UploadedFaceImage>) => void;
  clearUpload: (face: FaceName) => void;
  validationResult: ValidationResult | null;
  setValidationResult: (res: ValidationResult | null) => void;
  solveResult: SolveResult | null;
  setSolveResult: (res: SolveResult | null) => void;
  isValidating: boolean;
  isSolving: boolean;
  apiError: string | null;
  clearApiError: () => void;
  backendOnline: boolean | null;
  runValidation: () => Promise<ValidationResult | null>;
  runSolve: () => Promise<SolveResult | null>;
  recentSessions: SavedCubeSession[];
  loadSession: (session: SavedCubeSession) => void;
}

const CubeContext = createContext<CubeContextValue | undefined>(undefined);

export const CubeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [cubeState, setCubeState] = useState<CubeState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STATE);
      if (saved) {
        const parsed = JSON.parse(saved) as CubeState;
        if (FACE_ORDER.every((f) => Array.isArray(parsed?.[f]) && parsed[f].length === 9)) {
          return parsed;
        }
      }
    } catch {
      // Ignore malformed storage
    }
    return createDefaultCenterOnlyState();
  });

  const [selectedColor, setSelectedColor] = useState<CubeColor>('green');
  const [uploads, setUploads] = useState<Record<FaceName, UploadedFaceImage>>(
    createEmptyUploads
  );
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(
    null
  );
  const [solveResult, setSolveResult] = useState<SolveResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isSolving, setIsSolving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [recentSessions, setRecentSessions] = useState<SavedCubeSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
      return saved ? (JSON.parse(saved) as SavedCubeSession[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(cubeState));
    } catch {
      // Ignore quota errors
    }
  }, [cubeState]);

  useEffect(() => {
    let active = true;
    checkBackendHealth()
      .then(() => {
        if (active) setBackendOnline(true);
      })
      .catch(() => {
        if (active) setBackendOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stickerCounts = useMemo(() => countEnteredStickers(cubeState), [cubeState]);
  const isComplete = useMemo(() => isCubeStateComplete(cubeState), [cubeState]);

  const setStickerColor = useCallback(
    (face: FaceName, index: number, color: CubeColor) => {
      if (index === 4) return; // Center stickers stay fixed for selected orientation
      setCubeState((prev) => {
        const next = cloneCubeState(prev);
        next[face][index] = color;
        return next;
      });
      setValidationResult(null);
      setSolveResult(null);
    },
    []
  );

  const setFaceColors = useCallback((face: FaceName, colors: CubeColor[]) => {
    if (colors.length !== 9) return;
    setCubeState((prev) => {
      const next = cloneCubeState(prev);
      next[face] = [...colors];
      return next;
    });
    setValidationResult(null);
    setSolveResult(null);
  }, []);

  const resetToSolved = useCallback(() => {
    setCubeState(createSolvedCubeState());
    setValidationResult(null);
    setSolveResult(null);
    setApiError(null);
  }, []);

  const clearAllStickers = useCallback(() => {
    setCubeState(createDefaultCenterOnlyState());
    setValidationResult(null);
    setSolveResult(null);
    setApiError(null);
  }, []);

  const loadRandomScramble = useCallback(() => {
    const { cubeState: scrambled, scramble } = generateRandomScrambleState(16);
    setCubeState(scrambled);
    setValidationResult(null);
    setSolveResult(null);
    setApiError(null);
    return scramble;
  }, []);

  const replaceCubeState = useCallback((next: CubeState) => {
    setCubeState(cloneCubeState(next));
    setValidationResult(null);
    setSolveResult(null);
    setApiError(null);
  }, []);

  const updateUpload = useCallback(
    (face: FaceName, patch: Partial<UploadedFaceImage>) => {
      setUploads((prev) => ({
        ...prev,
        [face]: { ...prev[face], ...patch },
      }));
    },
    []
  );

  const clearUpload = useCallback((face: FaceName) => {
    setUploads((prev) => {
      if (prev[face].previewUrl) {
        URL.revokeObjectURL(prev[face].previewUrl);
      }
      return {
        ...prev,
        [face]: {
          face,
          fileName: '',
          fileSize: 0,
          previewUrl: '',
          status: 'idle',
        },
      };
    });
  }, []);

  const clearApiError = useCallback(() => setApiError(null), []);

  const saveSession = useCallback(
    (state: CubeState, sol?: SolveResult) => {
      const entry: SavedCubeSession = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        label: sol?.alreadySolved
          ? 'Already Solved Cube'
          : sol
          ? `Solved in ${sol.moveCount} moves`
          : 'Saved Cube State',
        cubeState: cloneCubeState(state),
        solution: sol?.solution,
        moveCount: sol?.moveCount,
      };
      setRecentSessions((prev) => {
        const updated = [entry, ...prev].slice(0, 5);
        try {
          localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(updated));
        } catch {
          // Ignore storage error
        }
        return updated;
      });
    },
    []
  );

  const runValidation = useCallback(async () => {
    setIsValidating(true);
    setApiError(null);
    try {
      const res = await validateCubeApi(cubeState);
      setValidationResult(res);
      setBackendOnline(true);
      return res;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to validate cube configuration.';
      setApiError(msg);
      return null;
    } finally {
      setIsValidating(false);
    }
  }, [cubeState]);

  const runSolve = useCallback(async () => {
    setIsSolving(true);
    setApiError(null);
    try {
      const res = await solveCubeApi(cubeState);
      setSolveResult(res);
      setBackendOnline(true);
      saveSession(cubeState, res);
      return res;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to solve cube configuration.';
      setApiError(msg);
      return null;
    } finally {
      setIsSolving(false);
    }
  }, [cubeState, saveSession]);

  const loadSession = useCallback((session: SavedCubeSession) => {
    setCubeState(cloneCubeState(session.cubeState));
    setValidationResult(null);
    setSolveResult(null);
    setApiError(null);
  }, []);

  const value: CubeContextValue = {
    cubeState,
    selectedColor,
    setSelectedColor,
    setStickerColor,
    setFaceColors,
    resetToSolved,
    clearAllStickers,
    loadRandomScramble,
    replaceCubeState,
    stickerCounts,
    isComplete,
    uploads,
    updateUpload,
    clearUpload,
    validationResult,
    setValidationResult,
    solveResult,
    setSolveResult,
    isValidating,
    isSolving,
    apiError,
    clearApiError,
    backendOnline,
    runValidation,
    runSolve,
    recentSessions,
    loadSession,
  };

  return <CubeContext.Provider value={value}>{children}</CubeContext.Provider>;
};

export function useCubeContext(): CubeContextValue {
  const ctx = useContext(CubeContext);
  if (!ctx) {
    throw new Error('useCubeContext must be used inside CubeProvider');
  }
  return ctx;
}

import { useCallback, useEffect, useMemo, useState } from 'react';
import { MoveStep } from '../types/cube';
import { useCubeContext } from '../context/CubeContext';
import { applyMoveToCubeState, cloneCubeState } from '../utils/cubeUtils';

export interface ActiveAnimation {
  id: number;
  notation: string;
  reverse: boolean;
  targetStepIndex: number;
}

export function useSolver() {
  const { cubeState, solveResult, runSolve, isSolving, apiError } = useCubeContext();

  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [activeAnimation, setActiveAnimation] = useState<ActiveAnimation | null>(null);

  const moves: MoveStep[] = useMemo(() => solveResult?.moves ?? [], [solveResult]);

  // Precompute cube states at each step 0..moves.length for instant scrubbing/verification
  const stepStates = useMemo(() => {
    const states = [cloneCubeState(cubeState)];
    let current = cloneCubeState(cubeState);
    for (const move of moves) {
      current = applyMoveToCubeState(current, move.notation);
      states.push(current);
    }
    return states;
  }, [cubeState, moves]);

  const displayedCubeState = useMemo(() => {
    return stepStates[Math.min(currentStep, stepStates.length - 1)] || cubeState;
  }, [stepStates, currentStep, cubeState]);

  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
    setActiveAnimation(null);
  }, [solveResult]);

  const triggerNextMove = useCallback(() => {
    if (activeAnimation || currentStep >= moves.length) {
      setIsPlaying(false);
      return;
    }
    const move = moves[currentStep];
    setActiveAnimation({
      id: Date.now() + Math.random(),
      notation: move.notation,
      reverse: false,
      targetStepIndex: currentStep + 1,
    });
  }, [activeAnimation, currentStep, moves]);

  const triggerPrevMove = useCallback(() => {
    if (activeAnimation || currentStep <= 0) return;
    setIsPlaying(false);
    const move = moves[currentStep - 1];
    setActiveAnimation({
      id: Date.now() + Math.random(),
      notation: move.notation,
      reverse: true,
      targetStepIndex: currentStep - 1,
    });
  }, [activeAnimation, currentStep, moves]);

  const completeAnimation = useCallback(() => {
    if (!activeAnimation) return;
    setCurrentStep(activeAnimation.targetStepIndex);
    setActiveAnimation(null);
  }, [activeAnimation]);

  const restart = useCallback(() => {
    setIsPlaying(false);
    setActiveAnimation(null);
    setCurrentStep(0);
  }, []);

  const jumpToStep = useCallback(
    (stepIdx: number) => {
      setIsPlaying(false);
      setActiveAnimation(null);
      setCurrentStep(Math.max(0, Math.min(moves.length, stepIdx)));
    },
    [moves.length]
  );

  // Auto-advance when playing
  useEffect(() => {
    if (!isPlaying || activeAnimation) return;
    if (currentStep >= moves.length) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(120, Math.round(320 / playbackSpeed));
    const timer = window.setTimeout(() => {
      triggerNextMove();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, activeAnimation, currentStep, moves.length, playbackSpeed, triggerNextMove]);

  return {
    solveResult,
    moves,
    currentStep,
    totalMoves: moves.length,
    displayedCubeState,
    activeMove: moves[currentStep] ?? null,
    lastCompletedMove: currentStep > 0 ? moves[currentStep - 1] : null,
    isPlaying,
    setIsPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    activeAnimation,
    completeAnimation,
    triggerNextMove,
    triggerPrevMove,
    restart,
    jumpToStep,
    runSolve,
    isSolving,
    apiError,
    isAtEnd: moves.length > 0 && currentStep >= moves.length,
  };
}

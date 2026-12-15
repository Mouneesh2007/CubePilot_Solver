import React from 'react';
import { Link } from 'react-router-dom';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  ArrowLeft,
  Box,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useCube } from '../hooks/useCube';
import { useSolver } from '../hooks/useSolver';
import { ThreeCube } from '../components/ThreeCube';
import { MoveCard } from '../components/MoveCard';
import { ProgressBar } from '../components/ProgressBar';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const Solution: React.FC = () => {
  const { isComplete } = useCube();
  const {
    solveResult,
    moves,
    currentStep,
    totalMoves,
    displayedCubeState,
    activeMove,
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
    isAtEnd,
  } = useSolver();

  if (!solveResult) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="glass-card p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-[#B8891B]" />
          <h1 className="mt-4 text-2xl font-bold text-[#111111]">
            No Active Solution Generated Yet
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            {isComplete
              ? 'Your 54-sticker cube configuration is ready. Run the Kociemba Two-Phase solver now to generate step-by-step instructions.'
              : 'Enter or scan all six faces of your Rubik’s Cube first to generate a solution.'}
          </p>

          {apiError && (
            <div className="mx-auto mt-4 max-w-lg rounded-xl border border-rose-500/35 bg-rose-50 p-3 text-sm text-rose-800">
              {apiError}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {isComplete ? (
              <button
                type="button"
                disabled={isSolving}
                onClick={() => runSolve()}
                className="glass-btn-primary"
              >
                {isSolving ? (
                  <LoadingSpinner size="sm" label="Solving..." />
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                    Solve Current Cube
                  </>
                )}
              </button>
            ) : null}
            <Link to="/input" className="glass-btn-secondary">
              <ArrowLeft className="h-4 w-4" />
              Back to Input
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const cubeSolvedNow = solveResult.alreadySolved || isAtEnd;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
            Step 4 · Kociemba Two-Phase Solution
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#111111] sm:text-3xl">
            Step-by-Step Solving Guide
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Follow each beginner-friendly instruction alongside the synchronized 3D cube
            layer rotations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/input" className="glass-btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Back to Input
          </Link>
          <Link to="/visualizer" className="glass-btn-secondary">
            <Box className="h-4 w-4 text-[#B8891B]" />
            3D Visualizer
          </Link>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-4">
          <span className="text-xs font-medium text-neutral-500">Cube Status</span>
          <div className="mt-1.5 flex items-center gap-2">
            <CheckCircle2
              className={`h-5 w-5 ${
                cubeSolvedNow ? 'text-emerald-600' : 'text-[#B8891B]'
              }`}
            />
            <span className="text-base font-bold text-[#111111]">
              {solveResult.alreadySolved
                ? 'Already Solved'
                : isAtEnd
                ? 'Solved!'
                : 'Solution Verified'}
            </span>
          </div>
        </div>

        <div className="glass-card p-4">
          <span className="text-xs font-medium text-neutral-500">Total Moves</span>
          <div className="mt-1.5 flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#111111]" />
            <span className="font-mono text-xl font-bold text-[#111111]">
              {totalMoves} {totalMoves === 1 ? 'move' : 'moves'}
            </span>
          </div>
        </div>

        <div className="glass-card p-4">
          <span className="text-xs font-medium text-neutral-500">
            Estimated Solving Time
          </span>
          <div className="mt-1.5 flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#B8891B]" />
            <span className="font-mono text-xl font-bold text-[#111111]">
              ~{solveResult.estimatedTimeSeconds}s
            </span>
          </div>
        </div>

        <div className="glass-card p-4">
          <span className="text-xs font-medium text-neutral-500">
            Solver Engine Time
          </span>
          <div className="mt-1.5 font-mono text-xl font-bold text-emerald-700">
            {solveResult.solveDurationMs} ms
          </div>
        </div>
      </div>

      {/* Solution sequence tokens */}
      <div className="glass-card mb-6 p-5">
        <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500">
            Solution Sequence
          </h2>
          {!solveResult.alreadySolved && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                disabled={isAtEnd}
                className="glass-btn-primary px-4 py-1.5 text-xs"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Pause Solving
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Start Solving
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={restart}
                className="glass-btn-secondary px-3 py-1.5 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restart
              </button>
            </div>
          )}
        </div>

        {solveResult.alreadySolved ? (
          <div className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
            This cube is already completely solved! Zero moves are required.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {moves.map((m, idx) => {
                const isDone = idx < currentStep;
                const isCurrent = idx === currentStep;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToStep(idx)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-sm font-bold transition-all ${
                      isCurrent
                        ? 'border-[#D4AF37] bg-[#111111] text-[#F3DC8B] shadow-glowGold'
                        : isDone
                        ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                        : 'border-black/15 bg-[#FAF8F2] text-[#111111] hover:border-[#D4AF37]'
                    }`}
                  >
                    {m.notation}
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <ProgressBar
                value={currentStep}
                max={totalMoves}
                label="Solving Progress"
                accent={isAtEnd ? 'green' : 'cyan'}
              />
            </div>
          </>
        )}
      </div>

      {/* Main split: 3D cube + controls on left, move cards on right */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="glass-card p-3 sm:p-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Animated 3D Demonstration
              </span>
              {activeMove && (
                <span className="rounded-full border border-[#D4AF37]/50 bg-[#111111] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#F3DC8B]">
                  Next: {activeMove.notation}
                </span>
              )}
            </div>

            <ThreeCube
              cubeState={displayedCubeState}
              activeAnimation={activeAnimation}
              onAnimationComplete={completeAnimation}
              playbackSpeed={playbackSpeed}
              highlightFace={activeMove?.face ?? null}
              heightClass="h-[340px]"
            />

            {!solveResult.alreadySolved && (
              <div className="mt-4 space-y-3 border-t border-black/10 pt-3">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={restart}
                    disabled={currentStep === 0 && !activeAnimation}
                    className="glass-btn-secondary px-3 py-2 text-xs"
                    title="Restart"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={triggerPrevMove}
                    disabled={currentStep <= 0 || Boolean(activeAnimation)}
                    className="glass-btn-secondary px-3 py-2 text-xs"
                  >
                    <SkipBack className="h-4 w-4" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    disabled={isAtEnd}
                    className="glass-btn-primary px-4 py-2 text-xs"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4 text-[#D4AF37]" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 text-[#D4AF37]" />
                        Play
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={triggerNextMove}
                    disabled={isAtEnd || Boolean(activeAnimation)}
                    className="glass-btn-secondary px-3 py-2 text-xs"
                  >
                    Next
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between px-1 text-xs">
                  <span className="font-medium text-neutral-600">Animation Speed</span>
                  <div className="flex items-center gap-1.5">
                    {[0.5, 1, 1.5, 2].map((speed) => (
                      <button
                        key={speed}
                        type="button"
                        onClick={() => setPlaybackSpeed(speed)}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                          playbackSpeed === speed
                            ? 'bg-[#111111] text-[#F3DC8B] ring-1 ring-[#D4AF37]/60'
                            : 'bg-[#F3EFE6] text-neutral-600 hover:text-[#111111]'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
          {moves.map((move, idx) => (
            <MoveCard
              key={idx}
              move={move}
              isActive={idx === currentStep}
              isCompleted={idx < currentStep}
              onSelect={() => jumpToStep(idx)}
              onNextMove={triggerNextMove}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

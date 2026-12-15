import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  RotateCcw,
  Trash2,
  Shuffle,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useCube } from '../hooks/useCube';
import { FACE_ORDER } from '../utils/cubeUtils';
import { CubeColor } from '../types/cube';
import { CUBE_COLORS_LIST } from '../utils/colorUtils';
import { ColorPalette } from '../components/ColorPalette';
import { CubeGrid } from '../components/CubeGrid';
import { CubePreview } from '../components/CubePreview';
import { ThreeCube } from '../components/ThreeCube';
import { ProgressBar } from '../components/ProgressBar';

export const CubeInput: React.FC = () => {
  const navigate = useNavigate();
  const {
    cubeState,
    selectedColor,
    setSelectedColor,
    setStickerColor,
    resetToSolved,
    clearAllStickers,
    loadRandomScramble,
    stickerCounts,
    isComplete,
  } = useCube();

  const [lastScramble, setLastScramble] = useState<string | null>(null);

  const colorCounts = useMemo(() => {
    const counts = {} as Record<CubeColor, number>;
    for (const c of CUBE_COLORS_LIST) counts[c] = 0;
    for (const face of FACE_ORDER) {
      for (const sticker of cubeState[face]) {
        if (sticker && counts[sticker] !== undefined) counts[sticker]++;
      }
    }
    return counts;
  }, [cubeState]);

  const handleScramble = () => {
    const scramble = loadRandomScramble();
    setLastScramble(scramble);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header bar & method switcher */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
            Cube Input · Option A
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#111111] sm:text-3xl">
            Manual Cube Color Input
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Select a color from the palette and click stickers across all six faces.
            Center stickers remain locked to preserve standard cube orientation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/upload" className="glass-btn-secondary">
            <Camera className="h-4 w-4 text-[#B8891B]" />
            Switch to Photo Upload
          </Link>
        </div>
      </div>

      {/* Progress & quick actions */}
      <div className="glass-card mb-6 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <ProgressBar
              value={stickerCounts.entered}
              max={stickerCounts.total}
              label={`Stickers Entered (${stickerCounts.remaining} remaining)`}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleScramble}
              className="glass-btn-secondary text-xs"
            >
              <Shuffle className="h-3.5 w-3.5 text-[#B8891B]" />
              Random Scramble
            </button>
            <button
              type="button"
              onClick={() => {
                setLastScramble(null);
                resetToSolved();
              }}
              className="glass-btn-secondary text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#111111]" />
              Reset Solved
            </button>
            <button
              type="button"
              onClick={() => {
                setLastScramble(null);
                clearAllStickers();
              }}
              className="glass-btn-secondary border-rose-500/30 text-xs text-rose-700 hover:border-rose-500 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-600" />
              Clear All
            </button>
            <button
              type="button"
              disabled={!isComplete}
              onClick={() => navigate('/validate')}
              className="glass-btn-primary text-xs sm:text-sm"
            >
              Continue to Validate
              <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
            </button>
          </div>
        </div>

        {lastScramble && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-[#D4AF37]/40 bg-[#FAF6EA] px-3 py-2 text-xs text-[#111111]">
            <span className="font-semibold">Applied Scramble:</span>
            <code className="font-mono font-bold text-[#8F6810]">{lastScramble}</code>
          </div>
        )}
      </div>

      {/* Main layout: Grids on left, Palette + 3D + 2D Preview on right */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            {FACE_ORDER.map((face) => (
              <CubeGrid
                key={face}
                face={face}
                stickers={cubeState[face]}
                selectedColor={selectedColor}
                onStickerClick={setStickerColor}
              />
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <ColorPalette
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            colorCounts={colorCounts}
          />

          <div className="glass-card p-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Live 3D Cube State
              </span>
              {isComplete ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  54/54 Complete
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F6810]">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {stickerCounts.remaining} left
                </span>
              )}
            </div>
            <ThreeCube cubeState={cubeState} heightClass="h-[280px]" />
          </div>

          <CubePreview cubeState={cubeState} />
        </div>
      </div>
    </div>
  );
};

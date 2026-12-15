import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useCube } from '../hooks/useCube';
import { CUBE_COLOR_META, CUBE_COLORS_LIST } from '../utils/colorUtils';
import { ThreeCube } from '../components/ThreeCube';
import { CubePreview } from '../components/CubePreview';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const Validation: React.FC = () => {
  const navigate = useNavigate();
  const {
    cubeState,
    isComplete,
    validationResult,
    isValidating,
    isSolving,
    apiError,
    runValidation,
    runSolve,
  } = useCube();

  useEffect(() => {
    runValidation();
  }, [runValidation]);

  const handleSolve = async () => {
    const result = await runSolve();
    if (result) {
      navigate('/solution');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
            Step 3 · Backend Verification
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#111111] sm:text-3xl">
            Cube Configuration Validation
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Verifying all 54 stickers, center orientation, cubie existence, orientation
            sum, and permutation parity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/input" className="glass-btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Edit Cube Colors
          </Link>
          <button
            type="button"
            onClick={() => runValidation()}
            disabled={isValidating}
            className="glass-btn-secondary"
          >
            <RefreshCw className={`h-4 w-4 ${isValidating ? 'animate-spin' : ''}`} />
            Re-validate
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Validation diagnostics */}
        <div className="space-y-5 lg:col-span-7">
          {!isComplete && (
            <div className="glass-card border-amber-500/40 bg-amber-50 p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <h2 className="text-base font-bold text-amber-900">
                    Incomplete Cube Input
                  </h2>
                  <p className="mt-1 text-sm text-amber-800">
                    All 54 stickers across the 6 faces must be filled before solving.
                  </p>
                </div>
              </div>
            </div>
          )}

          {apiError && (
            <div className="glass-card border-rose-500/40 bg-rose-50 p-5">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                <div>
                  <h2 className="text-base font-bold text-rose-900">
                    Connection or Validation Error
                  </h2>
                  <p className="mt-1 text-sm text-rose-800">{apiError}</p>
                </div>
              </div>
            </div>
          )}

          {isValidating ? (
            <div className="glass-card flex min-h-[220px] items-center justify-center p-8">
              <LoadingSpinner size="lg" label="Running cubie legality & parity checks..." />
            </div>
          ) : validationResult ? (
            <div className="glass-card p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {validationResult.valid ? (
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                      <XCircle className="h-6 w-6" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-lg font-bold text-[#111111]">
                      {validationResult.valid
                        ? 'Cube Configuration Valid & Solvable'
                        : 'Invalid or Impossible Cube State'}
                    </h2>
                    <p className="text-xs text-neutral-600">
                      {validationResult.valid
                        ? 'All 8 corners, 12 edges, and parity constraints verified.'
                        : `${validationResult.errors.length} issue(s) detected by validation engine.`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Warnings */}
              {validationResult.warnings.length > 0 && (
                <div className="mt-4 space-y-2">
                  {validationResult.warnings.map((w, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#D4AF37]/40 bg-[#FAF6EA] px-4 py-3 text-sm font-medium text-[#111111]"
                    >
                      {w}
                    </div>
                  ))}
                </div>
              )}

              {/* Errors */}
              {validationResult.errors.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {validationResult.errors.map((err, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                    >
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{err}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Color count grid */}
              <div className="mt-6">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Sticker Color Distribution (Expected: 9 each)
                </h3>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                  {CUBE_COLORS_LIST.map((color) => {
                    const count = validationResult.colorCounts?.[color] ?? 0;
                    const meta = CUBE_COLOR_META[color];
                    const ok = count === 9;

                    return (
                      <div
                        key={color}
                        className={`rounded-xl border p-2.5 text-center ${
                          ok
                            ? 'border-emerald-600/30 bg-emerald-50/80'
                            : 'border-rose-500/35 bg-rose-50/80'
                        }`}
                      >
                        <span
                          className="mx-auto block h-5 w-5 rounded border border-[#111111]/40"
                          style={{ backgroundColor: meta.hex }}
                        />
                        <p className="mt-1.5 text-xs font-semibold text-[#111111]">
                          {meta.label}
                        </p>
                        <p
                          className={`font-mono text-xs font-bold ${
                            ok ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {count}/9
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {validationResult.valid && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
                  <div className="text-xs text-neutral-600">
                    Solver Facelet String:{' '}
                    <code className="block max-w-md truncate font-mono font-semibold text-[#8F6810] sm:inline">
                      {validationResult.facelets}
                    </code>
                  </div>

                  <button
                    type="button"
                    disabled={isSolving}
                    onClick={handleSolve}
                    className="glass-btn-primary px-6 py-3"
                  >
                    {isSolving ? (
                      <LoadingSpinner size="sm" label="Solving with Kociemba..." />
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                        Generate Kociemba Solution
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* 3D + 2D preview */}
        <div className="space-y-4 lg:col-span-5">
          <div className="glass-card p-3">
            <ThreeCube cubeState={cubeState} heightClass="h-[300px]" />
          </div>
          <CubePreview cubeState={cubeState} />
        </div>
      </div>
    </div>
  );
};

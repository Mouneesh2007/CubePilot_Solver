import React from 'react';
import {
  RotateCw,
  RotateCcw,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { MoveStep } from '../types/cube';

interface MoveCardProps {
  move: MoveStep;
  isActive: boolean;
  isCompleted: boolean;
  onSelect?: () => void;
  onNextMove?: () => void;
}

export const MoveCard: React.FC<MoveCardProps> = ({
  move,
  isActive,
  isCompleted,
  onSelect,
  onNextMove,
}) => {
  const Icon =
    move.direction === 'counterclockwise'
      ? RotateCcw
      : move.direction === 'double'
      ? RefreshCw
      : RotateCw;

  const badgeClass =
    move.direction === 'counterclockwise'
      ? 'bg-[#111111]/5 text-[#111111] border-[#111111]/20'
      : move.direction === 'double'
      ? 'bg-[#D4AF37]/20 text-[#7A580B] border-[#D4AF37]/50'
      : 'bg-[#FAF6EA] text-[#8F6810] border-[#D4AF37]/40';

  return (
    <div
      onClick={onSelect}
      className={`group rounded-xl border p-4 transition-all ${
        onSelect ? 'cursor-pointer' : ''
      } ${
        isActive
          ? 'border-[#D4AF37] bg-[#FAF6EA] shadow-glowGold ring-1 ring-[#D4AF37]/60'
          : isCompleted
          ? 'border-emerald-600/30 bg-emerald-50/70 opacity-85'
          : 'border-black/10 bg-white hover:border-[#D4AF37]/60'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border font-mono text-lg font-bold ${
              isActive
                ? 'border-[#D4AF37] bg-[#111111] text-[#F3DC8B]'
                : 'border-black/15 bg-[#FAF8F2] text-[#111111]'
            }`}
          >
            {move.notation}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold text-neutral-500">
                Step {move.index + 1}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
              >
                <Icon className="h-3 w-3" />
                {move.shortLabel}
              </span>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Done
                </span>
              )}
            </div>

            <p className="mt-1.5 text-sm leading-relaxed text-neutral-700">
              {move.instruction}
            </p>
          </div>
        </div>

        {isActive && onNextMove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNextMove();
            }}
            className="glass-btn-primary shrink-0 px-3 py-1.5 text-xs"
          >
            Next Move
            <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
          </button>
        )}
      </div>
    </div>
  );
};

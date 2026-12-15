import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { CubeColor, FaceName } from '../types/cube';
import { CUBE_COLOR_META } from '../utils/colorUtils';
import { FACE_METADATA } from '../utils/cubeUtils';

interface CubeGridProps {
  face: FaceName;
  stickers: CubeColor[];
  selectedColor: CubeColor;
  onStickerClick: (face: FaceName, index: number, color: CubeColor) => void;
  lockCenter?: boolean;
  confidences?: number[];
  compact?: boolean;
}

export const CubeGrid: React.FC<CubeGridProps> = ({
  face,
  stickers,
  selectedColor,
  onStickerClick,
  lockCenter = true,
  confidences,
  compact = false,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const meta = FACE_METADATA[face];
  const centerMeta = CUBE_COLOR_META[meta.centerColor];

  return (
    <div className="glass-panel p-3.5 transition-all hover:border-[#D4AF37]/60">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full border border-[#111111]/40"
            style={{ backgroundColor: centerMeta.hex }}
          />
          <h3 className="text-sm font-bold text-[#111111]">
            {meta.label}{' '}
            <span className="font-mono text-xs text-[#8F6810]">({meta.letter})</span>
          </h3>
        </div>
        <span className="text-[11px] font-mono font-medium text-neutral-500">
          {stickers.filter(Boolean).length}/9
        </span>
      </div>

      {!compact && (
        <p className="mb-3 text-[11px] leading-snug text-neutral-600">
          {meta.orientationHint}
        </p>
      )}

      {/* Dark obsidian tray makes white and colored stickers pop cleanly */}
      <div className="mx-auto grid max-w-[200px] grid-cols-3 gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#141414] p-2 shadow-inner">
        {stickers.map((color, idx) => {
          const isCenter = idx === 4 && lockCenter;
          const colorInfo = color ? CUBE_COLOR_META[color] : null;
          const isHighlighted = activeIndex === idx;
          const conf = confidences?.[idx];

          return (
            <button
              key={idx}
              type="button"
              disabled={isCenter}
              title={
                isCenter
                  ? `Center sticker locked (${centerMeta.label})`
                  : `Sticker ${idx + 1}: click to set ${CUBE_COLOR_META[selectedColor].label}`
              }
              onClick={() => {
                if (isCenter) return;
                setActiveIndex(idx);
                onStickerClick(face, idx, selectedColor);
              }}
              className={`relative aspect-square w-full rounded-lg border transition-all duration-150 ${
                isCenter
                  ? 'cursor-not-allowed border-white/40 opacity-95'
                  : 'cursor-pointer hover:scale-[1.04] active:scale-95'
              } ${
                isHighlighted
                  ? 'ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-[#141414]'
                  : 'border-black/40'
              }`}
              style={{
                backgroundColor: colorInfo ? colorInfo.hex : '#262626',
              }}
            >
              {isCenter && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <Lock
                    className={`h-3.5 w-3.5 opacity-65 ${
                      colorInfo ? colorInfo.textClass : 'text-white'
                    }`}
                  />
                </span>
              )}
              {!colorInfo && !isCenter && (
                <span className="text-[10px] font-mono text-neutral-400">
                  {idx + 1}
                </span>
              )}
              {typeof conf === 'number' && !isCenter && (
                <span
                  className={`absolute bottom-0.5 right-0.5 rounded px-1 text-[9px] font-mono font-bold ${
                    conf >= 0.7
                      ? 'bg-black/70 text-emerald-300'
                      : 'bg-black/80 text-amber-300'
                  }`}
                >
                  {Math.round(conf * 100)}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

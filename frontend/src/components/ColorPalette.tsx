import React from 'react';
import { Check } from 'lucide-react';
import { CubeColor } from '../types/cube';
import { CUBE_COLOR_META, CUBE_COLORS_LIST } from '../utils/colorUtils';

interface ColorPaletteProps {
  selectedColor: CubeColor;
  onSelectColor: (color: CubeColor) => void;
  colorCounts?: Record<CubeColor, number>;
}

export const ColorPalette: React.FC<ColorPaletteProps> = ({
  selectedColor,
  onSelectColor,
  colorCounts,
}) => {
  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Active Sticker Color
        </span>
        <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-xs font-semibold text-[#F3DC8B]">
          {CUBE_COLOR_META[selectedColor].label}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 lg:grid-cols-3">
        {CUBE_COLORS_LIST.map((color) => {
          const meta = CUBE_COLOR_META[color];
          const isSelected = selectedColor === color;
          const count = colorCounts?.[color];

          return (
            <button
              key={color}
              type="button"
              onClick={() => onSelectColor(color)}
              className={`group relative flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 transition-all ${
                isSelected
                  ? 'border-[#D4AF37] bg-[#111111] text-white shadow-glowGold ring-1 ring-[#D4AF37]'
                  : 'border-black/10 bg-white text-[#111111] hover:border-[#D4AF37]/70 hover:bg-[#FAF6EA]'
              }`}
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg border shadow-inner transition-transform group-hover:scale-105"
                style={{
                  backgroundColor: meta.hex,
                  borderColor: color === 'white' ? '#111111' : meta.borderHex,
                }}
              >
                {isSelected && (
                  <Check className={`h-4 w-4 stroke-[3] ${meta.textClass}`} />
                )}
              </span>
              <span
                className={`text-xs font-semibold ${
                  isSelected ? 'text-[#F3DC8B]' : 'text-[#111111]'
                }`}
              >
                {meta.label}
              </span>
              {typeof count === 'number' && (
                <span
                  className={`text-[10px] font-mono font-semibold ${
                    count === 9
                      ? isSelected
                        ? 'text-emerald-300'
                        : 'text-emerald-700'
                      : count > 9
                      ? 'text-rose-500'
                      : isSelected
                      ? 'text-neutral-300'
                      : 'text-neutral-500'
                  }`}
                >
                  {count}/9
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

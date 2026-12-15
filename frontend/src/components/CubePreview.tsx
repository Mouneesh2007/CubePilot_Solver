import React from 'react';
import { CubeColor, CubeState, FaceName } from '../types/cube';
import { CUBE_COLOR_META } from '../utils/colorUtils';

interface CubePreviewProps {
  cubeState: CubeState;
  highlightFace?: FaceName;
}

const MiniFace: React.FC<{
  label: string;
  stickers: CubeColor[];
  highlighted?: boolean;
}> = ({ label, stickers, highlighted }) => (
  <div className="flex flex-col items-center gap-1">
    <div
      className={`grid grid-cols-3 gap-0.5 rounded-lg border p-1 transition-all ${
        highlighted
          ? 'border-[#D4AF37] bg-[#111111] shadow-glowGold ring-1 ring-[#D4AF37]'
          : 'border-black/25 bg-[#161616]'
      }`}
    >
      {stickers.map((color, idx) => (
        <span
          key={idx}
          className="h-3.5 w-3.5 rounded-[3px] border border-black/30 sm:h-4 sm:w-4"
          style={{
            backgroundColor: color ? CUBE_COLOR_META[color].hex : '#2B2B2B',
          }}
        />
      ))}
    </div>
    <span className="text-[10px] font-mono font-bold text-neutral-600">{label}</span>
  </div>
);

/**
 * Unfolded 2D cube net preview (U / L-F-R-B / D) synchronized with the current CubeState.
 */
export const CubePreview: React.FC<CubePreviewProps> = ({
  cubeState,
  highlightFace,
}) => {
  return (
    <div className="glass-panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          2D Unfolded Cube Net
        </span>
        <span className="text-[11px] font-mono font-semibold text-[#8F6810]">
          U · L F R B · D
        </span>
      </div>

      <div className="mx-auto grid w-fit grid-cols-4 gap-2">
        <div />
        <MiniFace
          label="U"
          stickers={cubeState.up}
          highlighted={highlightFace === 'up'}
        />
        <div />
        <div />

        <MiniFace
          label="L"
          stickers={cubeState.left}
          highlighted={highlightFace === 'left'}
        />
        <MiniFace
          label="F"
          stickers={cubeState.front}
          highlighted={highlightFace === 'front'}
        />
        <MiniFace
          label="R"
          stickers={cubeState.right}
          highlighted={highlightFace === 'right'}
        />
        <MiniFace
          label="B"
          stickers={cubeState.back}
          highlighted={highlightFace === 'back'}
        />

        <div />
        <MiniFace
          label="D"
          stickers={cubeState.down}
          highlighted={highlightFace === 'down'}
        />
        <div />
        <div />
      </div>
    </div>
  );
};

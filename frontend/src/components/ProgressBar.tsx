import React from 'react';

interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  accent?: 'blue' | 'cyan' | 'green';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  label,
  accent = 'cyan',
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  const barColor =
    accent === 'green'
      ? 'from-emerald-600 to-emerald-500'
      : accent === 'blue'
      ? 'from-[#111111] via-[#3B3B3B] to-[#D4AF37]'
      : 'from-[#111111] via-[#B8891B] to-[#E5C158]';

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-neutral-700">
          <span>{label}</span>
          <span className="font-mono font-semibold text-[#8F6810]">
            {value} / {max} ({pct}%)
          </span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full border border-black/10 bg-[#EFECE3] p-[1px]">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-300`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

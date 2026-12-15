import React from 'react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  label,
  size = 'md',
}) => {
  const sizeClass =
    size === 'sm' ? 'h-4 w-4 border-2' : size === 'lg' ? 'h-10 w-10 border-3' : 'h-6 w-6 border-2';

  return (
    <div className="inline-flex items-center gap-2.5">
      <span
        className={`${sizeClass} inline-block animate-spin rounded-full border-[#D4AF37]/30 border-t-[#B8891B]`}
        role="status"
        aria-label={label || 'Loading'}
      />
      {label && <span className="text-sm font-medium text-neutral-700">{label}</span>}
    </div>
  );
};

import React from 'react';

interface ProgressBarProps {
  value: number;
  label?: string;
  showValue?: boolean;
  tone?: 'brand' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
}

const fillClasses = {
  brand: 'agga-gradient',
  success: 'bg-[var(--status-success)]',
  warning: 'bg-[var(--status-warning)]',
  danger: 'bg-[var(--status-danger)]',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  showValue = true,
  tone = 'brand',
  size = 'md',
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
          {label && <span className="font-medium text-[var(--text-secondary)]">{label}</span>}
          {showValue && <span className="font-semibold text-[var(--text-primary)]">{clamped}%</span>}
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-[var(--bg-subtle)] ${
          size === 'sm' ? 'h-1.5' : 'h-2.5'
        }`}
      >
        <div
          style={{ width: `${clamped}%` }}
          className={`h-full rounded-full transition-all duration-300 ${fillClasses[tone]}`}
        />
      </div>
    </div>
  );
};

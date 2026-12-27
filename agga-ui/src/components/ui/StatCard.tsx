import React from 'react';
import { Card } from './Card';

export type StatTone = 'brand' | 'cyan' | 'teal' | 'warning' | 'danger';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  tone?: StatTone;
}

const toneClasses: Record<StatTone, string> = {
  brand: 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]',
  cyan: 'bg-[var(--brand-cyan-soft)] text-[var(--brand-cyan)]',
  teal: 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]',
  warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]',
  danger: 'bg-[var(--status-danger-bg)] text-[var(--status-danger)]',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helper,
  icon,
  tone = 'brand',
}) => {
  return (
    <Card hoverable className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--text-muted)] truncate">{label}</p>
        <p className="text-2xl font-bold text-[var(--text-primary)] mt-1.5 tracking-tight">
          {value}
        </p>
        {helper && (
          <p className="text-xs text-[var(--text-secondary)] mt-1 truncate">{helper}</p>
        )}
      </div>
      <div
        className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${toneClasses[tone]}`}
      >
        {icon}
      </div>
    </Card>
  );
};

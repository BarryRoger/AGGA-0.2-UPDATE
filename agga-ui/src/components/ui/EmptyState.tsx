import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actions?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actions,
}) => (
  <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12">
    <div className="h-14 w-14 rounded-2xl bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] flex items-center justify-center mb-4">
      {icon}
    </div>
    <h3 className="text-base font-semibold text-[var(--text-primary)]">{title}</h3>
    <p className="text-sm text-[var(--text-secondary)] max-w-md mt-1.5 leading-relaxed">
      {description}
    </p>
    {actions && <div className="mt-5 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
  </div>
);

import React from 'react';

export type BadgeVariant =
  | 'neutral'
  | 'brand'
  | 'cyan'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}

const badgeStyles: Record<BadgeVariant, string> = {
  neutral:
    'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  brand:
    'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] border-transparent',
  cyan:
    'bg-[var(--brand-cyan-soft)] text-[var(--brand-cyan)] border-transparent',
  success:
    'bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success-border)]',
  warning:
    'bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[var(--status-warning-border)]',
  danger:
    'bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[var(--status-danger-border)]',
  info:
    'bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info-border)]',
};

const dotColors: Record<BadgeVariant, string> = {
  neutral: 'bg-[var(--text-muted)]',
  brand: 'bg-[var(--brand-primary)]',
  cyan: 'bg-[var(--brand-cyan)]',
  success: 'bg-[var(--status-success)]',
  warning: 'bg-[var(--status-warning)]',
  danger: 'bg-[var(--status-danger)]',
  info: 'bg-[var(--status-info)]',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  dot = false,
  className = '',
  children,
}) => {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        badgeStyles[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} />}
      {children}
    </span>
  );
};

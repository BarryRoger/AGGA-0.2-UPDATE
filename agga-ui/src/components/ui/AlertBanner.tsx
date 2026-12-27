import React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

type AlertTone = 'info' | 'success' | 'warning' | 'danger';

interface AlertBannerProps {
  tone?: AlertTone;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const styles: Record<AlertTone, string> = {
  info: 'bg-[var(--status-info-bg)] border-[var(--status-info-border)] text-[var(--status-info)]',
  success:
    'bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success)]',
  warning:
    'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning)]',
  danger:
    'bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger)]',
};

const icons: Record<AlertTone, React.ReactNode> = {
  info: <Info className="h-4 w-4 shrink-0 mt-0.5" />,
  success: <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />,
  warning: <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />,
  danger: <XCircle className="h-4 w-4 shrink-0 mt-0.5" />,
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone = 'info',
  title,
  children,
  className = '',
}) => (
  <div
    className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${styles[tone]} ${className}`}
  >
    {icons[tone]}
    <div className="min-w-0 flex-1">
      {title && <p className="font-semibold mb-0.5">{title}</p>}
      <div className="text-[var(--text-primary)]/90 text-xs sm:text-sm leading-relaxed">
        {children}
      </div>
    </div>
  </div>
);

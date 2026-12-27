import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  startIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  startIcon,
  className = '',
  id,
  ...rest
}) => {
  const inputId = id || React.useId();
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {startIcon && (
          <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--text-muted)]">
            {startIcon}
          </span>
        )}
        <input
          id={inputId}
          className={[
            'w-full h-10 rounded-xl border bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
            'transition-colors duration-150 focus:border-[var(--brand-primary)] focus:outline-none',
            startIcon ? 'ps-9 pe-3' : 'px-3.5',
            error ? 'border-[var(--status-danger)]' : 'border-[var(--border-default)]',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
      </div>
      {error && <p className="mt-1 text-xs text-[var(--status-danger)]">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className = '',
  id,
  ...rest
}) => {
  const inputId = id || React.useId();
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
        >
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={[
          'w-full rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
          'transition-colors duration-150 focus:border-[var(--brand-primary)] focus:outline-none',
          error ? 'border-[var(--status-danger)]' : 'border-[var(--border-default)]',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-[var(--status-danger)]">{error}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  options,
  className = '',
  id,
  ...rest
}) => {
  const inputId = id || React.useId();
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
        >
          {label}
        </label>
      )}
      <select
        id={inputId}
        className={[
          'w-full h-10 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]',
          'transition-colors duration-150 focus:border-[var(--brand-primary)] focus:outline-none',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

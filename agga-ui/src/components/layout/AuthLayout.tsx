import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { Badge } from '../ui';
import { useLanguage } from '../../context/LanguageContext';

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  optionalDemoBadge?: boolean;
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  optionalDemoBadge = false,
  children,
}) => {
  const { t, isRtl } = useLanguage();
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-canvas)]">
      {/* Decorative Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:w-[44%] xl:w-[42%] flex-col justify-between p-10 xl:p-12 border-e border-[var(--border-subtle)] bg-[var(--bg-surface)] relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -end-24 h-72 w-72 rounded-full bg-[var(--brand-primary-soft)] blur-3xl opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-[var(--brand-teal-soft)] blur-3xl opacity-80"
        />

        <div className="relative z-10">
          <Link to="/">
            <BrandLogo size="lg" showSubtitle />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 my-8">
          <Badge variant="brand" dot>
            {t.brand.fullName}
          </Badge>
          <h2 className="text-2xl xl:text-3xl font-bold text-[var(--text-primary)] leading-snug">
            {t.auth.sideTitle}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-md">
            {t.auth.sideSubtitle}
          </p>

          <ul className="space-y-3 pt-2">
            {t.auth.sideHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text-primary)]">
                <CheckCircle2 className="h-4 w-4 text-[var(--brand-teal)] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 pt-6 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          {t.brand.prototypeNotice}
        </div>
      </aside>

      {/* Main Auth Column */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <div className="px-4 sm:px-8 h-16 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] lg:border-b-0">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
            >
              <BackIcon className="h-4 w-4" />
              <span>{t.auth.backToHome}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle compact />
          </div>
        </div>

        {/* Form Container */}
        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-8">
          <div className="w-full max-w-md animate-fade-in">
            <div className="lg:hidden mb-6 flex justify-center">
              <Link to="/">
                <BrandLogo size="md" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8 shadow-[var(--shadow-sm)]">
              <div className="mb-6">
                {optionalDemoBadge && (
                  <div className="mb-3">
                    <Badge variant="warning" dot>
                      {t.common.optionalDemo}
                    </Badge>
                  </div>
                )}
                <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

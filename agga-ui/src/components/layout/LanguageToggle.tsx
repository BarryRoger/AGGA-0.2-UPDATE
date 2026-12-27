import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LanguageToggle: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { lang, toggleLang, t } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      title={lang === 'ar' ? t.common.switchToEnglish : t.common.switchToArabic}
      aria-label={lang === 'ar' ? t.common.switchToEnglish : t.common.switchToArabic}
      className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer text-xs font-medium"
    >
      <Languages className="h-4 w-4 text-[var(--brand-cyan)]" />
      {!compact && (
        <span>{lang === 'ar' ? t.common.switchToEnglish : t.common.switchToArabic}</span>
      )}
    </button>
  );
};

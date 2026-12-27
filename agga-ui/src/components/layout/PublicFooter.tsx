import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../../context/LanguageContext';

export const PublicFooter: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <BrandLogo size="md" showSubtitle />
            <p className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed">
              {t.landing.footer.description}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              {t.landing.footer.linksTitle}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="#features"
                  className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
                >
                  {t.landing.nav.features}
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
                >
                  {t.landing.nav.howItWorks}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              {t.landing.footer.accountTitle}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/login"
                  className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
                >
                  {t.landing.nav.login}
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
                >
                  {t.landing.nav.register}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <p>{t.landing.footer.copyright}</p>
          <span>{t.brand.prototypeNotice}</span>
        </div>
      </div>
    </footer>
  );
};

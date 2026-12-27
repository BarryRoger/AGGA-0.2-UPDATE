import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '../ui';
import { useLanguage } from '../../context/LanguageContext';

export const PublicNavbar: React.FC = () => {
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="focus:outline-none">
          <BrandLogo size="md" />
        </Link>

        {/* Desktop navigation links */}
        <nav className="hidden md:flex items-center gap-6">
          <a
            href="#features"
            className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
          >
            {t.landing.nav.features}
          </a>
          <a
            href="#how-it-works"
            className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-primary)] transition-colors"
          >
            {t.landing.nav.howItWorks}
          </a>
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <LanguageToggle />
          <ThemeToggle compact />
          <div className="h-5 w-px bg-[var(--border-subtle)] mx-1" />
          <Link to="/login">
            <Button variant="ghost" size="sm">
              {t.landing.nav.login}
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="primary" size="sm">
              {t.landing.nav.register}
            </Button>
          </Link>
        </div>

        {/* Mobile menu controls */}
        <div className="flex md:hidden items-center gap-2">
          <LanguageToggle compact />
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="h-9 w-9 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden animate-fade-in border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 space-y-3 shadow-[var(--shadow-md)]">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {t.landing.nav.features}
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            {t.landing.nav.howItWorks}
          </a>
          <div className="pt-2 border-t border-[var(--border-subtle)] grid grid-cols-2 gap-2.5">
            <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" fullWidth>
                {t.landing.nav.login}
              </Button>
            </Link>
            <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" fullWidth>
                {t.landing.nav.register}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

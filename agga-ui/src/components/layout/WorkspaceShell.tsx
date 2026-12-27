import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { useLanguage } from '../../context/LanguageContext';
import type { User } from '../../types/agga';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

interface WorkspaceShellProps {
  navItems: WorkspaceNavItem[];
  activeNavId: string;
  onSelectNav: (id: string) => void;
  roleLabel: string;
  roleVariant?: 'brand' | 'cyan' | 'neutral';
  contextTitle?: string;
  contextSubtitle?: string;
  onSwitchProject?: () => void;
  onLogout?: () => void;
  user: User;
  topbarExtra?: React.ReactNode;
  children: React.ReactNode;
}

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  navItems,
  activeNavId,
  onSelectNav,
  roleLabel,
  roleVariant = 'brand',
  contextTitle,
  contextSubtitle,
  onSwitchProject,
  onLogout,
  user,
  topbarExtra,
  children,
}) => {
  const { t, isRtl, localize } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const CollapseIcon = isRtl
    ? collapsed
      ? ChevronLeft
      : ChevronRight
    : collapsed
    ? ChevronRight
    : ChevronLeft;

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
        <BrandLogo size="sm" iconOnly={!isMobile && collapsed} />
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <CollapseIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Active context card (Project or Admin) */}
      {(isMobile || !collapsed) && (contextTitle || roleLabel) && (
        <div className="px-3 pt-3 pb-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <Badge variant={roleVariant} dot>
                {roleLabel}
              </Badge>
              {onSwitchProject && (
                <button
                  type="button"
                  onClick={onSwitchProject}
                  className="text-[11px] font-medium text-[var(--brand-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <FolderKanban className="h-3.5 w-3.5" />
                  <span>{t.common.switchProject}</span>
                </button>
              )}
            </div>
            {contextTitle && (
              <p className="text-sm font-semibold text-[var(--text-primary)] mt-2 truncate">
                {contextTitle}
              </p>
            )}
            {contextSubtitle && (
              <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                {contextSubtitle}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const isActive = item.id === activeNavId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                if (isMobile) setMobileOpen(false);
              }}
              title={!isMobile && collapsed ? item.label : undefined}
              className={[
                'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 cursor-pointer',
                isActive
                  ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
                !isMobile && collapsed ? 'justify-center px-0' : '',
              ].join(' ')}
            >
              <span className="shrink-0">{item.icon}</span>
              {(isMobile || !collapsed) && (
                <>
                  <span className="flex-1 text-start truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar footer user summary */}
      <div className="p-3 border-t border-[var(--border-subtle)] shrink-0">
        <div
          className={`flex items-center gap-2.5 rounded-xl p-2 bg-[var(--bg-subtle)]/50 ${
            !isMobile && collapsed ? 'justify-center' : ''
          }`}
        >
          <Avatar initials={user.initials} color={user.avatarColor} size="sm" />
          {(isMobile || !collapsed) && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                {localize(user.fullName)}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] truncate">{user.email}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-e border-[var(--border-subtle)] bg-[var(--bg-sidebar)] transition-all duration-200 sticky top-0 h-screen ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/50 backdrop-blur-[2px]"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full bg-[var(--bg-sidebar)] border-e border-[var(--border-subtle)] shadow-[var(--shadow-lg)]"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-xl p-2 border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Badge variant="info" className="hidden sm:inline-flex">
              {t.brand.prototypeNotice}
            </Badge>
            <Badge variant="info" className="sm:hidden">
              {t.common.demoDataBadge}
            </Badge>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {topbarExtra}
            <LanguageToggle />
            <ThemeToggle />
            {onLogout && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<LogOut className="h-4 w-4" />}
                onClick={onLogout}
                title={t.common.signOut}
              >
                <span className="hidden sm:inline">{t.common.signOut}</span>
              </Button>
            )}
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  CheckCircle2,
  FolderKanban,
  FolderPlus,
  Gamepad2,
  Layers,
  Link2,
  LogOut,
  Search,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from '../../components/layout/BrandLogo';
import { LanguageToggle } from '../../components/layout/LanguageToggle';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import {
  AlertBanner,
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Switch,
  Textarea,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { DEMO_INVITE_OFFERS } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';
import type { Project, ProjectRole } from '../../types/agga';

type RoleFilter = 'all' | ProjectRole;

const ICON_OPTIONS: {
  key: Project['iconKey'];
  accent: string;
  render: React.ReactNode;
}[] = [
  { key: 'gamepad', accent: '#1d4ed8', render: <Gamepad2 className="h-5 w-5" /> },
  { key: 'sparkles', accent: '#0891b2', render: <Sparkles className="h-5 w-5" /> },
  { key: 'layers', accent: '#0d9488', render: <Layers className="h-5 w-5" /> },
  { key: 'box', accent: '#6366f1', render: <Box className="h-5 w-5" /> },
];

export const ProjectSelectionPage: React.FC = () => {
  const { t, isRtl, localize } = useLanguage();
  const {
    currentUser,
    userProjects,
    selectProject,
    createProject,
    joinProjectByInvite,
    getUserById,
    logout,
  } = usePrototypeSession();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const ps = t.projectsSelection;
  const OpenArrow = isRtl ? ArrowLeft : ArrowRight;

  /* Filters & Empty State Preview */
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  /* Create Project Modal State */
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newStart, setNewStart] = useState('2026-11-28');
  const [newEnd, setNewEnd] = useState('2027-03-30');
  const [newIconIdx, setNewIconIdx] = useState(0);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});

  /* Join Invite Modal State */
  const [joinOpen, setJoinOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [joinError, setJoinError] = useState('');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return userProjects.filter(({ project, role }) => {
      if (roleFilter !== 'all' && role !== roleFilter) return false;
      if (!q) return true;
      return (
        localize(project.name).toLowerCase().includes(q) ||
        localize(project.description).toLowerCase().includes(q)
      );
    });
  }, [userProjects, roleFilter, searchQuery, localize]);

  const matchedInvitePreview = useMemo(() => {
    const cleaned = inviteCode.trim().toUpperCase();
    if (!cleaned) return null;
    return (
      DEMO_INVITE_OFFERS.find(
        (offer) => cleaned === offer.code || cleaned.endsWith(`/${offer.code}`)
      ) ?? null
    );
  }, [inviteCode]);

  const renderProjectIcon = (iconKey: Project['iconKey']) => {
    switch (iconKey) {
      case 'gamepad':
        return <Gamepad2 className="h-5 w-5" />;
      case 'sparkles':
        return <Sparkles className="h-5 w-5" />;
      case 'layers':
        return <Layers className="h-5 w-5" />;
      case 'box':
        return <Box className="h-5 w-5" />;
    }
  };

  const handleOpenProject = (project: Project, role: ProjectRole) => {
    if (project.status === 'suspended') return;
    selectProject(project.id);
    if (role === 'project_manager') {
      navigate(`/pm/${project.id}`);
    } else {
      navigate(`/member/${project.id}`);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!newName.trim()) errs.name = ps.createModal.errorName;
    if (!newDesc.trim()) errs.desc = ps.createModal.errorDesc;
    setCreateErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const chosen = ICON_OPTIONS[newIconIdx] ?? ICON_OPTIONS[0];
    try {
      await createProject({
        name: newName.trim(),
        description: newDesc.trim(),
        startDate: newStart,
        endDate: newEnd,
        iconKey: chosen.key,
        accentColor: chosen.accent,
      });

      setCreateOpen(false);
      setPreviewEmpty(false);
      setNewName('');
      setNewDesc('');
      setCreateErrors({});
      showToast(ps.createModal.successToast, 'success');
    } catch {
      showToast('Failed to create project.', 'danger');
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      setJoinError(ps.joinModal.errorEmpty);
      return;
    }
    const result = await joinProjectByInvite(inviteCode);
    if (!result.ok) {
      setJoinError(
        result.reason === 'already_joined'
          ? ps.joinModal.errorAlreadyJoined
          : ps.joinModal.errorInvalid
      );
      return;
    }

    setJoinOpen(false);
    setPreviewEmpty(false);
    setInviteCode('');
    setJoinError('');
    showToast(ps.joinModal.successToast, 'success');
  };

  const showEmptyState = previewEmpty || userProjects.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      {/* Focused Portal Header */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-topbar)] backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="shrink-0">
              <BrandLogo size="sm" />
            </Link>
            <Badge variant="info" className="hidden md:inline-flex">
              {t.brand.prototypeNotice}
            </Badge>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <ThemeToggle compact />
            <div className="hidden sm:flex items-center gap-2 ps-2 ms-1 border-s border-[var(--border-subtle)]">
              <Avatar
                initials={currentUser.initials}
                color={currentUser.avatarColor}
                size="sm"
              />
              <span className="text-xs font-medium text-[var(--text-primary)] max-w-[140px] truncate">
                {localize(currentUser.fullName)}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<LogOut className="h-4 w-4" />}
              title={t.common.signOut}
              onClick={() => {
                logout();
                showToast(t.common.signedOutToast, 'info');
                navigate('/login', { replace: true });
              }}
            >
              <span className="hidden sm:inline">{t.common.signOut}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Project Selection Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
        {/* Top Greeting & Primary Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[var(--brand-primary)]">
              {ps.welcomePrefix} {localize(currentUser.fullName)}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
              {ps.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {ps.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={() => {
                setJoinError('');
                setJoinOpen(true);
              }}
            >
              {ps.joinBtn}
            </Button>
            <Button
              variant="primary"
              leftIcon={<FolderPlus className="h-4 w-4" />}
              onClick={() => {
                setCreateErrors({});
                setCreateOpen(true);
              }}
            >
              {ps.createBtn}
            </Button>
          </div>
        </div>

        {/* Clean Filter Bar + Empty State Preview Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            <div className="sm:w-72">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ps.searchPlaceholder}
                startIcon={<Search className="h-4 w-4" />}
                disabled={showEmptyState}
              />
            </div>

            <div className="inline-flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all' as const, label: ps.filterAll },
                  { id: 'project_manager' as const, label: ps.filterPm },
                  { id: 'project_member' as const, label: ps.filterMember },
                ]
              ).map((tab) => {
                const active = roleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    disabled={showEmptyState}
                    onClick={() => setRoleFilter(tab.id)}
                    className={[
                      'rounded-xl px-3 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50',
                      active
                        ? 'bg-[var(--brand-primary-soft)] text-[var(--brand-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]',
                    ].join(' ')}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-[var(--border-subtle)]">
            <Switch
              checked={previewEmpty}
              onChange={setPreviewEmpty}
              label={ps.previewEmptyLabel}
            />
          </div>
        </div>

        {/* Empty State OR Project Cards */}
        {showEmptyState ? (
          <div className="py-4 animate-fade-in">
            <EmptyState
              icon={<FolderKanban className="h-7 w-7" />}
              title={ps.empty.title}
              description={ps.empty.description}
              actions={
                <>
                  <Button
                    variant="primary"
                    size="lg"
                    leftIcon={<FolderPlus className="h-4 w-4" />}
                    onClick={() => setCreateOpen(true)}
                  >
                    {ps.empty.createCta}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    leftIcon={<UserPlus className="h-4 w-4" />}
                    onClick={() => setJoinOpen(true)}
                  >
                    {ps.empty.joinCta}
                  </Button>
                  {previewEmpty && userProjects.length > 0 && (
                    <Button
                      variant="ghost"
                      size="lg"
                      onClick={() => setPreviewEmpty(false)}
                    >
                      {ps.empty.exitPreview}
                    </Button>
                  )}
                </>
              }
            />
          </div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title={ps.noMatchingTitle}
            description={ps.noMatchingDesc}
            actions={
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setRoleFilter('all');
                }}
              >
                {ps.clearFiltersBtn}
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map(({ project, role }) => {
              const manager = getUserById(project.managerId);
              const isPm = role === 'project_manager';
              const isSuspended = project.status === 'suspended';

              return (
                <Card
                  key={project.id}
                  hoverable={!isSuspended}
                  className="flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    {/* Top Row: Project Icon + Role Badge */}
                    <div className="flex items-start justify-between gap-3">
                      <div
                        style={{ backgroundColor: `${project.accentColor}18`, color: project.accentColor }}
                        className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0"
                      >
                        {renderProjectIcon(project.iconKey)}
                      </div>

                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Badge variant={isPm ? 'brand' : 'cyan'} dot>
                          {t.roles[role]}
                        </Badge>
                        {isSuspended && (
                          <Badge variant="danger">{t.statuses.suspended}</Badge>
                        )}
                      </div>
                    </div>

                    {/* Name & Short Description */}
                    <div>
                      <h2 className="text-lg font-bold text-[var(--text-primary)]">
                        {localize(project.name)}
                      </h2>
                      <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed line-clamp-3">
                        {localize(project.description)}
                      </p>
                    </div>

                    {isSuspended && (
                      <AlertBanner tone="danger">{ps.suspendedNote}</AlertBanner>
                    )}
                  </div>

                  {/* Card Footer: Manager Info + Open Project CTA */}
                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-4">
                    <div className="flex items-center gap-2.5">
                      {manager && (
                        <Avatar
                          initials={manager.initials}
                          color={manager.avatarColor}
                          size="sm"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {ps.managerLabel}
                        </p>
                        <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {manager ? localize(manager.fullName) : '—'}
                        </p>
                      </div>
                    </div>

                    <Button
                      variant={isPm ? 'primary' : 'outline'}
                      fullWidth
                      disabled={isSuspended}
                      rightIcon={<OpenArrow className="h-4 w-4" />}
                      onClick={() => handleOpenProject(project, role)}
                    >
                      {ps.openProjectBtn}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Create New Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={ps.createModal.title}
        subtitle={ps.createModal.subtitle}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleCreateSubmit}>
              {ps.createModal.submitBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4" noValidate>
          <Input
            label={ps.createModal.nameLabel}
            placeholder={ps.createModal.namePlaceholder}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            error={createErrors.name}
          />

          <Textarea
            rows={3}
            label={ps.createModal.descLabel}
            placeholder={ps.createModal.descPlaceholder}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            error={createErrors.desc}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              type="date"
              label={ps.createModal.startDateLabel}
              value={newStart}
              onChange={(e) => setNewStart(e.target.value)}
            />
            <Input
              type="date"
              label={ps.createModal.endDateLabel}
              value={newEnd}
              onChange={(e) => setNewEnd(e.target.value)}
            />
          </div>

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
              {ps.createModal.iconLabel}
            </p>
            <div className="flex items-center gap-2.5">
              {ICON_OPTIONS.map((opt, idx) => {
                const selected = idx === newIconIdx;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setNewIconIdx(idx)}
                    style={{ backgroundColor: `${opt.accent}18`, color: opt.accent }}
                    className={`h-11 w-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      selected
                        ? 'ring-2 ring-[var(--brand-primary)] ring-offset-2 ring-offset-[var(--bg-elevated)]'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                    aria-label={opt.key}
                  >
                    {opt.render}
                  </button>
                );
              })}
            </div>
          </div>

          <AlertBanner tone="info">{ps.createModal.roleRuleNote}</AlertBanner>
        </form>
      </Modal>

      {/* Join Project via Invite Modal */}
      <Modal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        title={ps.joinModal.title}
        subtitle={ps.joinModal.subtitle}
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setJoinOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleJoinSubmit}>
              {ps.joinModal.submitBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleJoinSubmit} className="space-y-4" noValidate>
          <Input
            label={ps.joinModal.codeLabel}
            placeholder={ps.joinModal.codePlaceholder}
            value={inviteCode}
            onChange={(e) => {
              setInviteCode(e.target.value);
              setJoinError('');
            }}
            error={joinError}
            startIcon={<Link2 className="h-4 w-4" />}
          />

          {/* Quick Sample Demo Invite Chips */}
          <div className="space-y-2">
            <p className="text-xs text-[var(--text-muted)]">{ps.joinModal.sampleHint}</p>
            <div className="flex flex-wrap gap-2">
              {DEMO_INVITE_OFFERS.map((offer) => (
                <button
                  key={offer.code}
                  type="button"
                  onClick={() => {
                    setInviteCode(offer.code);
                    setJoinError('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-mono text-[var(--text-primary)] hover:border-[var(--brand-primary)] transition-colors cursor-pointer"
                >
                  <span>{offer.code}</span>
                  <span className="text-[var(--text-muted)] font-sans">
                    ({localize(offer.project.name)})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Invite Preview when valid demo code entered */}
          {matchedInvitePreview && (
            <div className="animate-fade-in rounded-xl border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--status-success)]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{ps.joinModal.previewFoundTitle}</span>
              </div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {localize(matchedInvitePreview.project.name)}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {localize(matchedInvitePreview.project.description)}
              </p>
              <p className="text-xs text-[var(--text-muted)] pt-1">
                {ps.joinModal.previewManager}{' '}
                <span className="font-semibold text-[var(--text-primary)]">
                  {(() => {
                    const mgr = getUserById(matchedInvitePreview.project.managerId);
                    return mgr ? localize(mgr.fullName) : '—';
                  })()}
                </span>
              </p>
            </div>
          )}

          <AlertBanner tone="info">{ps.joinModal.roleRuleNote}</AlertBanner>
        </form>
      </Modal>
    </div>
  );
};

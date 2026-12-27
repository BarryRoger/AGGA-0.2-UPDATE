import React, { useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  Code2,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  Lock,
  Music,
  Palette,
  Search,
  Shield,
  Sparkles,
  Table2,
  Users,
} from 'lucide-react';
import { WorkspaceShell } from '../components/layout/WorkspaceShell';
import { BrandLogo } from '../components/layout/BrandLogo';
import {
  getAdminNavItems,
  getMemberNavItems,
  getPMNavItems,
} from '../components/layout/navigationConfig';
import {
  AlertBanner,
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
  Drawer,
  EmptyState,
  Input,
  Modal,
  ProgressBar,
  Select,
  StatCard,
  Switch,
  Tabs,
} from '../components/ui';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { DEMO_ASSETS, DEMO_PROJECTS, DEMO_USERS } from '../data/mockData';
import type { Asset } from '../types/agga';

type PreviewRole = 'project_manager' | 'project_member' | 'system_admin';

export const Phase1DesignSystemPage: React.FC = () => {
  const { t, localize } = useLanguage();
  const { showToast } = useToast();
  const s = t.phase1Showcase;

  const [previewRole, setPreviewRole] = useState<PreviewRole>('project_manager');
  const [activeNavId, setActiveNavId] = useState<string>('dashboard');
  const [activeTab, setActiveTab] = useState<string>('identity');
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [demoSwitch, setDemoSwitch] = useState(true);

  const navItems = useMemo(() => {
    if (previewRole === 'project_manager') return getPMNavItems(t.nav.pm);
    if (previewRole === 'project_member') return getMemberNavItems(t.nav.member);
    return getAdminNavItems(t.nav.admin);
  }, [previewRole, t.nav]);

  const activeUser =
    previewRole === 'system_admin'
      ? DEMO_USERS.find((u) => u.id === 'usr-admin')!
      : DEMO_USERS[0];

  const contextProject =
    previewRole === 'project_manager'
      ? DEMO_PROJECTS[0]
      : previewRole === 'project_member'
      ? DEMO_PROJECTS[1]
      : undefined;

  const gameAssets = useMemo(() => {
    const list = DEMO_ASSETS.filter((a) => a.projectId === 'proj-game-assets');
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase();
    return list.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        localize(a.displayName).toLowerCase().includes(q) ||
        a.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  }, [searchQuery, localize]);

  const fileTypeIcon = (type: Asset['fileType']) => {
    switch (type) {
      case '3d_model':
        return <Box className="h-4 w-4 text-[var(--brand-primary)]" />;
      case 'code':
        return <Code2 className="h-4 w-4 text-[var(--brand-cyan)]" />;
      case 'audio':
        return <Music className="h-4 w-4 text-[var(--brand-teal)]" />;
      case 'image':
        return <ImageIcon className="h-4 w-4 text-indigo-500" />;
    }
  };

  const statusBadgeVariant = (status: Asset['status']) => {
    switch (status) {
      case 'approved':
        return 'success' as const;
      case 'in_review':
        return 'info' as const;
      case 'changes_requested':
        return 'warning' as const;
      default:
        return 'neutral' as const;
    }
  };

  const colorSwatches = [
    { name: 'Primary Brand', hex: '#1D4ED8 / #3B82F6', css: 'bg-[var(--brand-primary)]' },
    { name: 'Tech Cyan', hex: '#0891B2 / #22D3EE', css: 'bg-[var(--brand-cyan)]' },
    { name: 'Calm Teal', hex: '#0D9488 / #2DD4BF', css: 'bg-[var(--brand-teal)]' },
    { name: 'Success', hex: '#059669 / #34D399', css: 'bg-[var(--status-success)]' },
    { name: 'Warning', hex: '#D97706 / #FBBF24', css: 'bg-[var(--status-warning)]' },
    { name: 'Danger', hex: '#DC2626 / #F87171', css: 'bg-[var(--status-danger)]' },
  ];

  const handleRoleSwitch = (role: PreviewRole) => {
    setPreviewRole(role);
    setActiveNavId('dashboard');
  };

  return (
    <WorkspaceShell
      navItems={navItems}
      activeNavId={activeNavId}
      onSelectNav={(id) => {
        setActiveNavId(id);
        showToast(`${navItems.find((n) => n.id === id)?.label ?? id}`, 'info');
      }}
      roleLabel={t.roles[previewRole]}
      roleVariant={
        previewRole === 'project_manager'
          ? 'brand'
          : previewRole === 'project_member'
          ? 'cyan'
          : 'neutral'
      }
      contextTitle={contextProject ? localize(contextProject.name) : t.brand.name}
      contextSubtitle={
        contextProject ? localize(contextProject.description) : t.roles.system_admin
      }
      user={activeUser}
    >
      <div className="space-y-6 animate-fade-in">
        {/* Phase 1 Header */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand" dot>
              Phase 1 / Design System
            </Badge>
            <Badge variant="cyan">React + Vite + TypeScript + Tailwind</Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight">
            {s.title}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            {s.subtitle}
          </p>
        </div>

        {/* Showcase Tabs */}
        <Tabs
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: 'identity', label: s.tabs.identity, icon: <Palette className="h-4 w-4" /> },
            { id: 'components', label: s.tabs.components, icon: <Layers className="h-4 w-4" /> },
            { id: 'data', label: s.tabs.dataLayout, icon: <Table2 className="h-4 w-4" /> },
            { id: 'architecture', label: s.tabs.architecture, icon: <Shield className="h-4 w-4" /> },
          ]}
        />

        {/* TAB 1: Brand Identity & Color System */}
        {activeTab === 'identity' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader title={s.brandSectionTitle} subtitle={s.brandSectionDesc} />
                <div className="flex flex-wrap items-center gap-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-6">
                  <BrandLogo size="lg" showSubtitle />
                  <BrandLogo size="md" />
                  <BrandLogo size="sm" iconOnly />
                </div>
                <div className="mt-4">
                  <AlertBanner tone="info">{t.brand.tagline}</AlertBanner>
                </div>
              </Card>

              <Card>
                <CardHeader title={s.typographyTitle} />
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-[var(--bg-subtle)]/60">
                    <p className="text-xs text-[var(--text-muted)] mb-1">Heading / IBM Plex Sans Arabic & Inter</p>
                    <p className="text-xl font-bold text-[var(--text-primary)]">
                      AGGA — إدارة مشاريع تطوير الألعاب والأصول الرقمية
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-subtle)]/60">
                    <p className="text-xs text-[var(--text-muted)] mb-1">Body Text</p>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      بيئة تعاونية موحدة لمتابعة المهام ومعاينة الأصول وتتبع الاعتماديات بدقة وسلاسة.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--bg-subtle)]/60">
                    <p className="text-xs text-[var(--text-muted)] mb-1">Monospace / JetBrains Mono</p>
                    <code className="text-xs font-mono text-[var(--brand-cyan)]">
                      Hero_Knight_Rigged.glb • v2.1 • PlayerCombatController.cs
                    </code>
                  </div>
                </div>
              </Card>
            </div>

            <Card>
              <CardHeader title={s.paletteTitle} />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {colorSwatches.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="rounded-xl border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-surface)]"
                  >
                    <div className={`h-16 w-full ${swatch.css}`} />
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {swatch.name}
                      </p>
                      <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                        {swatch.hex}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* TAB 2: Shared UI Components */}
        {activeTab === 'components' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader title={s.buttonsBadgesTitle} />
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="primary">{t.common.create}</Button>
                  <Button variant="secondary">{t.common.edit}</Button>
                  <Button variant="outline">{t.common.preview}</Button>
                  <Button variant="ghost">{t.common.cancel}</Button>
                  <Button variant="danger">{t.common.delete}</Button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="brand" dot>{t.roles.project_manager}</Badge>
                  <Badge variant="cyan" dot>{t.roles.project_member}</Badge>
                  <Badge variant="neutral" dot>{t.roles.system_admin}</Badge>
                  <Badge variant="success">{t.statuses.approved}</Badge>
                  <Badge variant="info">{t.statuses.in_review}</Badge>
                  <Badge variant="warning">{t.statuses.changes_requested}</Badge>
                  <Badge variant="danger">{t.statuses.overdue}</Badge>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  {DEMO_USERS.slice(0, 5).map((u) => (
                    <Avatar key={u.id} initials={u.initials} color={u.avatarColor} />
                  ))}
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title={s.inputsTitle} />
              <div className="space-y-4">
                <Input
                  label={t.common.search}
                  placeholder="Hero_Knight_Rigged.glb..."
                  startIcon={<Search className="h-4 w-4" />}
                />
                <Select
                  label={t.common.priority}
                  options={[
                    { value: 'low', label: t.priorities.low },
                    { value: 'medium', label: t.priorities.medium },
                    { value: 'high', label: t.priorities.high },
                    { value: 'urgent', label: t.priorities.urgent },
                  ]}
                  defaultValue="high"
                />
                <div className="pt-1 flex items-center justify-between">
                  <Switch
                    checked={demoSwitch}
                    onChange={setDemoSwitch}
                    label={t.statuses.locked}
                  />
                  <Badge variant={demoSwitch ? 'warning' : 'neutral'}>
                    {demoSwitch ? t.statuses.active : t.common.cancel}
                  </Badge>
                </div>
              </div>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader title={s.overlaysTitle} />
              <div className="flex flex-wrap gap-3 mb-4">
                <Button variant="primary" onClick={() => setModalOpen(true)}>
                  {s.openModalBtn}
                </Button>
                <Button variant="outline" onClick={() => setDrawerOpen(true)}>
                  {s.openDrawerBtn}
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={() => showToast(s.toastMessage, 'success')}
                >
                  {s.triggerToastBtn}
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <AlertBanner tone="warning" title={t.statuses.warning}>
                  {t.brand.prototypeNotice}
                </AlertBanner>
                <AlertBanner tone="success" title={t.statuses.approved}>
                  {s.multiRoleNote}
                </AlertBanner>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: Cards, Progress & Data Table */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label={s.stats.projects}
                value={2}
                helper="Game Assets • Starlight Odyssey"
                icon={<FolderKanban className="h-5 w-5" />}
                tone="brand"
              />
              <StatCard
                label={s.stats.assets}
                value={4}
                helper="3D • Code • Audio • Image"
                icon={<Layers className="h-5 w-5" />}
                tone="cyan"
              />
              <StatCard
                label={s.stats.tasks}
                value={4}
                helper={`1 ${t.statuses.overdue}`}
                icon={<CheckCircle2 className="h-5 w-5" />}
                tone="teal"
              />
              <StatCard
                label={s.stats.reviews}
                value={2}
                helper={t.statuses.in_review}
                icon={<Users className="h-5 w-5" />}
                tone="warning"
              />
            </div>

            <Card>
              <CardHeader
                title={s.tableTitle}
                action={
                  <div className="w-60">
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.common.search}
                      startIcon={<Search className="h-4 w-4" />}
                    />
                  </div>
                }
              />
              <DataTable
                data={gameAssets}
                rowKey={(row) => row.id}
                emptyMessage={t.common.noResults}
                columns={[
                  {
                    key: 'name',
                    header: 'Asset',
                    render: (row) => (
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
                          {fileTypeIcon(row.fileType)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-[var(--text-primary)] truncate">
                              {localize(row.displayName)}
                            </span>
                            {row.lockedByUserId && (
                              <Lock
                                className="h-3.5 w-3.5 text-[var(--status-warning)] shrink-0"
                                aria-label={t.statuses.locked}
                              />
                            )}
                          </div>
                          <p className="text-xs font-mono text-[var(--text-muted)]">{row.name}</p>
                        </div>
                      </div>
                    ),
                  },
                  {
                    key: 'type',
                    header: t.common.filter,
                    render: (row) => (
                      <span className="text-xs text-[var(--text-secondary)]">
                        {t.assetTypes[row.fileType]}
                      </span>
                    ),
                  },
                  {
                    key: 'version',
                    header: t.common.version,
                    render: (row) => (
                      <code className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-subtle)]">
                        {row.currentVersion}
                      </code>
                    ),
                  },
                  {
                    key: 'status',
                    header: t.common.status,
                    render: (row) => (
                      <Badge variant={statusBadgeVariant(row.status)} dot>
                        {t.statuses[row.status]}
                      </Badge>
                    ),
                  },
                ]}
              />

              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                <ProgressBar label="Game Assets — Progress" value={68} tone="brand" />
                <ProgressBar label="Starlight Odyssey — Progress" value={54} tone="success" />
              </div>
            </Card>

            <EmptyState
              icon={<FolderKanban className="h-6 w-6" />}
              title={t.common.noResults}
              description={t.brand.tagline}
              actions={
                <>
                  <Button variant="primary">{t.common.create}</Button>
                  <Button variant="outline">{t.common.open}</Button>
                </>
              }
            />
          </div>
        )}

        {/* TAB 4: Consolidated Role Workspaces Architecture Preview */}
        {activeTab === 'architecture' && (
          <Card>
            <CardHeader
              title={s.workspacePreviewTitle}
              subtitle={s.workspacePreviewDesc}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              {(
                [
                  {
                    role: 'project_manager' as const,
                    variant: 'brand' as const,
                    summary: s.pmRoleSummary,
                    count: 7,
                  },
                  {
                    role: 'project_member' as const,
                    variant: 'cyan' as const,
                    summary: s.memberRoleSummary,
                    count: 6,
                  },
                  {
                    role: 'system_admin' as const,
                    variant: 'neutral' as const,
                    summary: s.adminRoleSummary,
                    count: 5,
                  },
                ]
              ).map((item) => {
                const selected = previewRole === item.role;
                return (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => handleRoleSwitch(item.role)}
                    className={[
                      'text-start rounded-2xl border p-5 transition-all duration-150 cursor-pointer',
                      selected
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]/50 shadow-[var(--shadow-sm)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-default)]',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge variant={item.variant} dot>
                        {t.roles[item.role]}
                      </Badge>
                      <span className="text-xs font-semibold text-[var(--text-muted)]">
                        {item.count}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {item.summary}
                    </p>
                  </button>
                );
              })}
            </div>
            <AlertBanner tone="info">{s.multiRoleNote}</AlertBanner>
          </Card>
        )}
      </div>

      {/* Preview Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={s.modalTitle}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setModalOpen(false);
                showToast(s.toastMessage, 'success');
              }}
            >
              {t.common.confirm}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.modalBody}</p>
      </Modal>

      {/* Preview Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={s.drawerTitle}
        subtitle="Hero_Knight_Rigged.glb • v2.1"
        footer={
          <Button variant="outline" onClick={() => setDrawerOpen(false)}>
            {t.common.close}
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.drawerBody}</p>
          <ProgressBar label="Phase 2" value={72} />
        </div>
      </Drawer>
    </WorkspaceShell>
  );
};

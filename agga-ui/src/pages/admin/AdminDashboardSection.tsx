import React from 'react';
import {
  AlertTriangle,
  FolderKanban,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertBanner,
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  ProgressBar,
  StatCard,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { ADMIN_PLATFORM_GROWTH } from '../../data/mockData';

interface AdminDashboardSectionProps {
  onNavigateSection: (sectionId: string) => void;
}

export const AdminDashboardSection: React.FC<AdminDashboardSectionProps> = ({
  onNavigateSection,
}) => {
  const { t, localize } = useLanguage();
  const { users, projects, getUserById } = usePrototypeSession();
  const ov = t.admin.overview;

  const activeAccounts = users.filter((u) => u.status === 'active').length;
  const suspendedProjects = projects.filter((p) => p.status === 'suspended').length;
  const activeProjects = projects.filter((p) => p.status === 'active').length;

  const growthData = ADMIN_PLATFORM_GROWTH.map((pt) => ({
    month: localize(pt.month),
    users: pt.users,
    projects: pt.projects,
  }));

  const accountStatusVariant = (status: string) => {
    if (status === 'active') return 'success' as const;
    if (status === 'suspended') return 'danger' as const;
    return 'warning' as const;
  };

  const projectStatusVariant = (status: string) => {
    if (status === 'active' || status === 'completed') return 'success' as const;
    if (status === 'suspended') return 'danger' as const;
    return 'info' as const;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ov.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{ov.subtitle}</p>
      </div>

      <AlertBanner tone="info">{t.admin.scopeNotice}</AlertBanner>

      {/* 4 Required KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label={ov.kpiTotalUsers}
          value={users.length}
          helper={`${activeAccounts} ${t.statuses.active}`}
          icon={<Users className="h-5 w-5" />}
          tone="brand"
        />
        <StatCard
          label={ov.kpiTotalProjects}
          value={projects.length}
          helper={`${activeProjects} ${t.statuses.active}`}
          icon={<FolderKanban className="h-5 w-5" />}
          tone="cyan"
        />
        <StatCard
          label={ov.kpiActiveAccounts}
          value={activeAccounts}
          helper={`${Math.round((activeAccounts / Math.max(1, users.length)) * 100)}%`}
          icon={<UserCheck className="h-5 w-5" />}
          tone="teal"
        />
        <StatCard
          label={ov.kpiSuspendedProjects}
          value={suspendedProjects}
          helper={suspendedProjects > 0 ? t.statuses.suspended : t.statuses.healthy}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={suspendedProjects > 0 ? 'danger' : 'teal'}
        />
      </div>

      {/* Growth Chart & Status Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader
            title={ov.growthChartTitle}
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigateSection('statistics')}>
                {ov.manageAll}
              </Button>
            }
          />
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="adminUsersGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="adminProjGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: '12px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  name={t.admin.statistics.usersSeries}
                  stroke="#1d4ed8"
                  fill="url(#adminUsersGrad)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="projects"
                  name={t.admin.statistics.projectsSeries}
                  stroke="#0d9488"
                  fill="url(#adminProjGrad)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between gap-4">
          <CardHeader title={ov.statusSummaryTitle} />
          <div className="space-y-4">
            <ProgressBar
              label={t.admin.statistics.activeRatioLabel}
              value={Math.round((activeAccounts / Math.max(1, users.length)) * 100)}
              tone="success"
            />
            <ProgressBar
              label={t.admin.statistics.healthyProjectsLabel}
              value={Math.round(
                (projects.filter((p) => p.status === 'active' || p.status === 'completed').length /
                  Math.max(1, projects.length)) *
                  100
              )}
              tone="brand"
            />
            <ProgressBar
              label={ov.kpiSuspendedProjects}
              value={Math.round((suspendedProjects / Math.max(1, projects.length)) * 100)}
              tone="danger"
            />
          </div>
        </Card>
      </div>

      {/* Latest Accounts & Latest Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-6">
          <CardHeader
            title={ov.latestUsersTitle}
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigateSection('users')}>
                {ov.manageAll}
              </Button>
            }
          />
          <div className="divide-y divide-[var(--border-subtle)]">
            {users.slice(0, 5).map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar initials={u.initials} color={u.avatarColor} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                      {localize(u.fullName)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">{u.email}</p>
                  </div>
                </div>
                <Badge variant={accountStatusVariant(u.status)} dot>
                  {t.statuses[u.status]}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title={ov.latestProjectsTitle}
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigateSection('projects')}>
                {ov.manageAll}
              </Button>
            }
          />
          <div className="divide-y divide-[var(--border-subtle)]">
            {projects.slice(0, 5).map((proj) => {
              const mgr = getUserById(proj.managerId);
              return (
                <div key={proj.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                      {localize(proj.name)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {t.admin.projects.colManager}: {mgr ? localize(mgr.fullName) : '—'} •{' '}
                      {proj.createdAt}
                    </p>
                  </div>
                  <Badge variant={projectStatusVariant(proj.status)} dot>
                    {t.statuses[proj.status]}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
};

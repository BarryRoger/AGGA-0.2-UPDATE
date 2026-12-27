import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, CardHeader, ProgressBar } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { ADMIN_PLATFORM_GROWTH } from '../../data/mockData';

export const AdminStatisticsSection: React.FC = () => {
  const { t, localize } = useLanguage();
  const { users, projects } = usePrototypeSession();
  const { assets } = useWorkspaceData();
  const st = t.admin.statistics;

  const growthData = ADMIN_PLATFORM_GROWTH.map((pt) => ({
    month: localize(pt.month),
    users: pt.users,
    projects: pt.projects,
  }));

  const accountBreakdown = [
    {
      label: t.statuses.active,
      count: users.filter((u) => u.status === 'active').length,
      tone: 'success' as const,
    },
    {
      label: t.statuses.pending_verification,
      count: users.filter((u) => u.status === 'pending_verification').length,
      tone: 'warning' as const,
    },
    {
      label: t.statuses.suspended,
      count: users.filter((u) => u.status === 'suspended').length,
      tone: 'danger' as const,
    },
  ];

  const projectBreakdown = [
    {
      label: t.statuses.active,
      count: projects.filter((p) => p.status === 'active').length,
      tone: 'success' as const,
    },
    {
      label: t.statuses.under_review,
      count: projects.filter((p) => p.status === 'under_review').length,
      tone: 'brand' as const,
    },
    {
      label: t.statuses.suspended,
      count: projects.filter((p) => p.status === 'suspended').length,
      tone: 'danger' as const,
    },
    {
      label: t.statuses.completed,
      count: projects.filter((p) => p.status === 'completed').length,
      tone: 'success' as const,
    },
  ];

  const assetFormatBreakdown = [
    { type: '3d_model' as const, count: assets.filter((a) => a.fileType === '3d_model').length },
    { type: 'code' as const, count: assets.filter((a) => a.fileType === 'code').length },
    { type: 'image' as const, count: assets.filter((a) => a.fileType === 'image').length },
    { type: 'audio' as const, count: assets.filter((a) => a.fileType === 'audio').length },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{st.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{st.subtitle}</p>
      </div>

      {/* Monthly Growth Bar Chart */}
      <Card>
        <CardHeader title={st.growthTitle} />
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={growthData}>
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
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="users" name={st.usersSeries} fill="#1d4ed8" radius={[6, 6, 0, 0]} />
              <Bar dataKey="projects" name={st.projectsSeries} fill="#0891b2" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Account & Project Status Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title={st.accountsDistTitle} />
          <div className="space-y-4">
            {accountBreakdown.map((item) => {
              const pct = Math.round((item.count / Math.max(1, users.length)) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                    <span className="text-[var(--text-muted)]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <ProgressBar value={pct} showValue={false} size="sm" tone={item.tone} />
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title={st.projectsDistTitle} />
          <div className="space-y-4">
            {projectBreakdown.map((item) => {
              const pct = Math.round((item.count / Math.max(1, projects.length)) * 100);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{item.label}</span>
                    <span className="text-[var(--text-muted)]">
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <ProgressBar value={pct} showValue={false} size="sm" tone={item.tone} />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Platform-Wide Asset Types Summary (Aggregated Stats Only) */}
      <Card>
        <CardHeader title={st.assetsTypesTitle} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {assetFormatBreakdown.map((item) => (
            <div
              key={item.type}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-center space-y-1.5"
            >
              <Badge variant="cyan">{t.assetTypes[item.type]}</Badge>
              <p className="text-2xl font-bold text-[var(--text-primary)]">{item.count}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

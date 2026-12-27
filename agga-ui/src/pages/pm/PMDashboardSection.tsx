import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  Clock,
  FolderKanban,
  Layers,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Avatar, Badge, Button, Card, CardHeader, ProgressBar, StatCard } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import type { Project } from '../../types/agga';

interface PMDashboardSectionProps {
  project: Project;
  onNavigateSection: (sectionId: string) => void;
}

export const PMDashboardSection: React.FC<PMDashboardSectionProps> = ({
  project,
  onNavigateSection,
}) => {
  const { t, localize } = useLanguage();
  const { teamMembers, getUserById } = usePrototypeSession();
  const { phases, tasks, assets, reviews, activities } = useWorkspaceData();
  const ov = t.pm.overview;

  const pPhases = phases.filter((p) => p.projectId === project.id);
  const pTasks = tasks.filter((tk) => tk.projectId === project.id);
  const pAssets = assets.filter((a) => a.projectId === project.id);
  const pReviews = reviews.filter((r) => r.projectId === project.id && r.status === 'pending');
  const pActivities = activities.filter((ac) => ac.projectId === project.id).slice(0, 5);
  const pMembers = teamMembers.filter((tm) => tm.teamId === project.teamId);

  const completedTasks = pTasks.filter((tk) => tk.status === 'completed').length;
  const overdueTasks = pTasks.filter((tk) => tk.isOverdue);
  const computedProgress =
    pPhases.length > 0
      ? Math.round(pPhases.reduce((acc, ph) => acc + ph.progress, 0) / pPhases.length)
      : project.progress;

  const phaseChartData = pPhases.map((ph, i) => ({
    name: `P${i + 1}`,
    fullName: localize(ph.name),
    progress: ph.progress,
  }));

  const statusCounts = [
    { key: 'todo', label: t.statuses.todo, count: pTasks.filter((x) => x.status === 'todo').length, tone: 'neutral' as const },
    { key: 'in_progress', label: t.statuses.in_progress, count: pTasks.filter((x) => x.status === 'in_progress').length, tone: 'brand' as const },
    { key: 'in_review', label: t.statuses.in_review, count: pTasks.filter((x) => x.status === 'in_review').length, tone: 'cyan' as const },
    { key: 'completed', label: t.statuses.completed, count: completedTasks, tone: 'success' as const },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Section Header */}
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ov.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{ov.subtitle}</p>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label={ov.kpiProgress}
          value={`${computedProgress}%`}
          helper={`${pPhases.length} ${t.pm.projectTeams.phasesTitle}`}
          icon={<FolderKanban className="h-5 w-5" />}
          tone="brand"
        />
        <StatCard
          label={ov.kpiTasks}
          value={pTasks.length}
          helper={`${completedTasks} ${t.statuses.completed} • ${overdueTasks.length} ${t.statuses.overdue}`}
          icon={<CheckSquare className="h-5 w-5" />}
          tone={overdueTasks.length > 0 ? 'warning' : 'teal'}
        />
        <StatCard
          label={ov.kpiTeam}
          value={pMembers.length}
          helper={t.roles.project_manager}
          icon={<Users className="h-5 w-5" />}
          tone="cyan"
        />
        <StatCard
          label={ov.kpiAssets}
          value={pAssets.length}
          helper={`${pReviews.length} ${ov.kpiPendingReviews}`}
          icon={<Layers className="h-5 w-5" />}
          tone="teal"
        />
      </div>

      {/* Progress Chart & Task Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader
            title={ov.progressChartTitle}
            action={
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onNavigateSection('project-teams')}
              >
                {ov.viewAll}
              </Button>
            }
          />
          {phaseChartData.length > 0 ? (
            <div className="h-56 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={phaseChartData} barSize={38}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="progress" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ProgressBar label={localize(project.name)} value={computedProgress} />
          )}
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between gap-4">
          <CardHeader
            title={ov.tasksBreakdownTitle}
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigateSection('tasks')}>
                {ov.viewAll}
              </Button>
            }
          />
          <div className="space-y-3.5">
            {statusCounts.map((row) => {
              const pct = pTasks.length > 0 ? Math.round((row.count / pTasks.length) * 100) : 0;
              return (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <Badge variant={row.tone} dot>
                      {row.label}
                    </Badge>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={pct}
                    showValue={false}
                    size="sm"
                    tone={row.key === 'completed' ? 'success' : 'brand'}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Overdue Tasks, Pending Reviews, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Overdue + Pending Reviews */}
        <div className="lg:col-span-6 space-y-5">
          <Card>
            <CardHeader
              title={ov.overdueTitle}
              action={
                <Button size="sm" variant="ghost" onClick={() => onNavigateSection('tasks')}>
                  {ov.viewAll}
                </Button>
              }
            />
            {overdueTasks.length === 0 ? (
              <div className="flex items-center gap-2 text-xs text-[var(--status-success)] py-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>{ov.noOverdue}</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {overdueTasks.map((tk) => {
                  const assignee = getUserById(tk.assigneeId);
                  return (
                    <div
                      key={tk.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/40 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                          {localize(tk.title)}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          {assignee ? localize(assignee.fullName) : '—'} • {tk.dueDate}
                        </p>
                      </div>
                      <Badge variant="danger">
                        <AlertTriangle className="h-3 w-3" /> {t.statuses.overdue}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title={ov.pendingReviewsTitle}
              action={
                <Button size="sm" variant="ghost" onClick={() => onNavigateSection('assets-hub')}>
                  {ov.reviewNow}
                </Button>
              }
            />
            {pReviews.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-2">{t.common.noResults}</p>
            ) : (
              <div className="space-y-2.5">
                {pReviews.map((rev) => {
                  const asset = pAssets.find((a) => a.id === rev.assetId);
                  const submitter = getUserById(rev.submittedBy);
                  return (
                    <div
                      key={rev.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                          {asset?.name ?? rev.assetId} ({rev.versionNumber})
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                          {submitter ? localize(submitter.fullName) : '—'} • {rev.reviewDate}
                        </p>
                      </div>
                      <Badge variant="info" dot>
                        {t.statuses.pending}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Recent Activities */}
        <Card className="lg:col-span-6">
          <CardHeader
            title={ov.recentActivityTitle}
            action={
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onNavigateSection('discussions-activity')}
              >
                {ov.viewAll}
              </Button>
            }
          />
          <div className="space-y-3">
            {pActivities.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{t.common.noResults}</p>
            ) : (
              pActivities.map((act) => {
                const actor = getUserById(act.actorId);
                return (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 pb-3 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                  >
                    {actor && (
                      <Avatar initials={actor.initials} color={actor.avatarColor} size="sm" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-snug">
                        <span className="font-semibold">
                          {actor ? localize(actor.fullName) : '—'}
                        </span>{' '}
                        {localize(act.description)}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{act.createdAt}</span>
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

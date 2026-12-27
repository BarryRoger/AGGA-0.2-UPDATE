import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  ClipboardCheck,
  Clock,
  FolderKanban,
  Lock,
  MessageSquare,
} from 'lucide-react';
import { Avatar, Badge, Button, Card, CardHeader, StatCard } from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import type { MemberPermissions, Project } from '../../types/agga';

interface MemberDashboardSectionProps {
  project: Project;
  permissions: MemberPermissions;
  onNavigateSection: (sectionId: string) => void;
}

export const MemberDashboardSection: React.FC<MemberDashboardSectionProps> = ({
  project,
  permissions,
  onNavigateSection,
}) => {
  const { t, localize } = useLanguage();
  const { currentUser, userProjects, selectProject, getUserById } = usePrototypeSession();
  const { tasks, assets, reviews, comments, activities } = useWorkspaceData();
  const navigate = useNavigate();
  const ov = t.member.overview;

  const myTasks = tasks.filter(
    (tk) => tk.projectId === project.id && tk.assigneeId === currentUser.id
  );
  const myOverdueTasks = myTasks.filter((tk) => tk.isOverdue);
  const myCompletedCount = myTasks.filter((tk) => tk.status === 'completed').length;

  const pAssets = assets.filter((a) => a.projectId === project.id);
  const pReviews = reviews.filter((r) => r.projectId === project.id).slice(0, 3);
  const pComments = comments.filter((c) => c.projectId === project.id).slice(0, 2);
  const pActivities = activities.filter((ac) => ac.projectId === project.id).slice(0, 5);

  const permissionPills: { key: keyof MemberPermissions; label: string }[] = [
    { key: 'canUploadAssets', label: t.pm.projectTeams.permUpload },
    { key: 'canCreateVersions', label: t.pm.projectTeams.permVersions },
    { key: 'canEditTaskStatus', label: t.pm.projectTeams.permTasks },
    { key: 'canComment', label: t.pm.projectTeams.permComment },
    { key: 'canViewProgress', label: t.pm.projectTeams.permProgress },
    { key: 'canDeleteAssets', label: t.pm.projectTeams.permDelete },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ov.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{ov.subtitle}</p>
      </div>

      {/* Live Granted Permissions Strip */}
      <Card padding="sm" className="bg-[var(--bg-surface)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            {t.member.permissionsBannerTitle}
          </p>
          <Badge variant="cyan" dot>
            {localize(project.name)}
          </Badge>
        </div>
        <div className="flex flex-wrap gap-2">
          {permissionPills.map((p) => {
            const allowed = permissions[p.key];
            return (
              <Badge key={p.key} variant={allowed ? 'success' : 'neutral'}>
                {allowed ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                <span>{p.label}</span>
              </Badge>
            );
          })}
        </div>
      </Card>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label={ov.kpiProjects}
          value={userProjects.length}
          helper={localize(project.name)}
          icon={<FolderKanban className="h-5 w-5" />}
          tone="cyan"
        />
        <StatCard
          label={ov.kpiMyTasks}
          value={myTasks.length}
          helper={`${myCompletedCount} ${t.statuses.completed}`}
          icon={<CheckSquare className="h-5 w-5" />}
          tone="brand"
        />
        <StatCard
          label={ov.kpiOverdue}
          value={myOverdueTasks.length}
          helper={myOverdueTasks.length > 0 ? t.statuses.overdue : t.statuses.healthy}
          icon={<AlertTriangle className="h-5 w-5" />}
          tone={myOverdueTasks.length > 0 ? 'danger' : 'teal'}
        />
        <StatCard
          label={ov.kpiReviews}
          value={pReviews.length}
          helper={`${pAssets.length} ${t.pm.overview.kpiAssets}`}
          icon={<ClipboardCheck className="h-5 w-5" />}
          tone="teal"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: My Assigned Tasks + Accessible Projects */}
        <div className="lg:col-span-6 space-y-5">
          <Card>
            <CardHeader
              title={ov.myTasksTitle}
              action={
                <Button size="sm" variant="ghost" onClick={() => onNavigateSection('my-tasks')}>
                  {t.pm.overview.viewAll}
                </Button>
              }
            />
            {myTasks.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-2">{ov.noAssignedTasks}</p>
            ) : (
              <div className="space-y-2.5">
                {myTasks.slice(0, 4).map((tk) => (
                  <div
                    key={tk.id}
                    onClick={() => onNavigateSection('my-tasks')}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 cursor-pointer transition-colors hover:border-[var(--brand-primary)] ${
                      tk.isOverdue
                        ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/35'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate">
                        {localize(tk.title)}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                        {t.common.dueDate}: {tk.dueDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {tk.isOverdue && <Badge variant="danger">{t.statuses.overdue}</Badge>}
                      <Badge variant={tk.status === 'completed' ? 'success' : 'brand'} dot>
                        {t.statuses[tk.status]}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader
              title={ov.myProjectsTitle}
              action={
                <Button size="sm" variant="ghost" onClick={() => navigate('/projects')}>
                  {t.common.switchProject}
                </Button>
              }
            />
            <div className="space-y-2.5">
              {userProjects.map(({ project: proj, role }) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    selectProject(proj.id);
                    navigate(
                      role === 'project_manager'
                        ? `/pm/${proj.id}`
                        : `/member/${proj.id}`
                    );
                  }}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                    proj.id === project.id
                      ? 'border-[var(--brand-cyan)] bg-[var(--brand-cyan-soft)]/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--brand-primary)]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {localize(proj.name)}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {localize(proj.description)}
                    </p>
                  </div>
                  <Badge variant={role === 'project_manager' ? 'brand' : 'cyan'} dot>
                    {t.roles[role]}
                  </Badge>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Latest Reviews & Comments + Latest Activities */}
        <div className="lg:col-span-6 space-y-5">
          <Card>
            <CardHeader
              title={ov.latestReviewsTitle}
              action={
                <Button size="sm" variant="ghost" onClick={() => onNavigateSection('assets-hub')}>
                  {t.pm.overview.viewAll}
                </Button>
              }
            />
            <div className="space-y-3">
              {pReviews.map((rev) => {
                const asset = pAssets.find((a) => a.id === rev.assetId);
                return (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-[var(--text-primary)] truncate">
                        {asset?.name ?? rev.assetId} ({rev.versionNumber})
                      </span>
                      <Badge
                        variant={
                          rev.status === 'approved'
                            ? 'success'
                            : rev.status === 'changes_requested'
                            ? 'warning'
                            : 'info'
                        }
                        dot
                      >
                        {t.statuses[rev.status]}
                      </Badge>
                    </div>
                    <p className="text-[var(--text-secondary)] line-clamp-2">
                      {localize(rev.comments)}
                    </p>
                  </div>
                );
              })}

              {pComments.map((cmt) => {
                const author = getUserById(cmt.authorId);
                return (
                  <div
                    key={cmt.id}
                    className="rounded-xl bg-[var(--bg-subtle)]/60 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                        <MessageSquare className="h-3.5 w-3.5 text-[var(--brand-cyan)]" />
                        {author ? localize(author.fullName) : '—'}
                      </span>
                      <span>{cmt.createdAt}</span>
                    </div>
                    <p className="text-[var(--text-secondary)] line-clamp-2">
                      {localize(cmt.content)}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader
              title={ov.latestActivityTitle}
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onNavigateSection('discussions-activity')}
                >
                  {t.pm.overview.viewAll}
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
                      className="flex items-start gap-2.5 pb-2.5 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                    >
                      {actor && (
                        <Avatar initials={actor.initials} color={actor.avatarColor} size="sm" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-[var(--text-primary)] leading-snug">
                          <span className="font-semibold">
                            {actor ? localize(actor.fullName) : '—'}
                          </span>{' '}
                          {localize(act.description)}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5 inline-flex items-center gap-1">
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
    </div>
  );
};

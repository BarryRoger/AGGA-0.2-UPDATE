import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckSquare,
  Eye,
  Kanban,
  Layers,
  Lock,
  MessageSquare,
  Search,
  Table2,
} from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  DataTable,
  Drawer,
  EmptyState,
  Input,
  Select,
  Switch,
} from '../../components/ui';
import { AssetPreviewModal } from '../../components/domain/AssetPreviewModal';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type {
  Asset,
  MemberPermissions,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
} from '../../types/agga';

interface MemberTasksSectionProps {
  project: Project;
  permissions: MemberPermissions;
}

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'completed'];

export const MemberTasksSection: React.FC<MemberTasksSectionProps> = ({
  project,
  permissions,
}) => {
  const { t, localize } = useLanguage();
  const { currentUser, getUserById } = usePrototypeSession();
  const { tasks, assets, comments, updateTaskStatus, addComment } = useWorkspaceData();
  const { showToast } = useToast();
  const mt = t.member.tasks;
  const pmt = t.pm.tasks;

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null);

  const projectAssets = assets.filter((a) => a.projectId === project.id);

  /* Strictly scoped to tasks assigned to the current Project Member */
  const myTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((item) => {
      if (item.projectId !== project.id) return false;
      if (item.assigneeId !== currentUser.id) return false;
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) return false;
      if (overdueOnly && !item.isOverdue) return false;
      if (!q) return true;
      return (
        localize(item.title).toLowerCase().includes(q) ||
        localize(item.description).toLowerCase().includes(q)
      );
    });
  }, [tasks, project.id, currentUser.id, priorityFilter, overdueOnly, search, localize]);

  const selectedTask = tasks.find((item) => item.id === selectedTaskId) ?? null;
  const selectedTaskComments = selectedTask
    ? comments.filter((c) => c.taskId === selectedTask.id)
    : [];

  const priorityVariant = (p: TaskPriority) => {
    if (p === 'urgent') return 'danger' as const;
    if (p === 'high') return 'warning' as const;
    if (p === 'medium') return 'info' as const;
    return 'neutral' as const;
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissions.canComment || !selectedTask || !commentText.trim()) return;
    addComment({
      projectId: project.id,
      taskId: selectedTask.id,
      topic: localize(selectedTask.title),
      content: commentText.trim(),
    });
    setCommentText('');
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{mt.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{mt.subtitle}</p>
        </div>
        {!permissions.canEditTaskStatus && (
          <Badge variant="warning">
            <Lock className="h-3 w-3" /> {t.common.readOnlyPermission}
          </Badge>
        )}
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="sm:w-64">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pmt.searchPlaceholder}
              startIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="sm:w-44">
            <Select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
              options={[
                { value: 'all', label: `${t.common.priority}: ${t.common.all}` },
                { value: 'urgent', label: t.priorities.urgent },
                { value: 'high', label: t.priorities.high },
                { value: 'medium', label: t.priorities.medium },
                { value: 'low', label: t.priorities.low },
              ]}
            />
          </div>
          <Switch checked={overdueOnly} onChange={setOverdueOnly} label={pmt.overdueOnly} />
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
              viewMode === 'kanban'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Kanban className="h-3.5 w-3.5" />
            <span>{pmt.kanbanView}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Table2 className="h-3.5 w-3.5" />
            <span>{pmt.tableView}</span>
          </button>
        </div>
      </div>

      {myTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title={t.common.noResults}
          description={mt.noTasksDesc}
        />
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((colStatus) => {
            const colTasks = myTasks.filter((item) => item.status === colStatus);
            return (
              <div
                key={colStatus}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3.5 flex flex-col gap-3 min-h-[260px]"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {t.statuses[colStatus]}
                  </span>
                  <Badge variant="neutral">{colTasks.length}</Badge>
                </div>

                <div className="space-y-3 flex-1">
                  {colTasks.map((item) => (
                    <Card
                      key={item.id}
                      padding="sm"
                      hoverable
                      onClick={() => setSelectedTaskId(item.id)}
                      className="cursor-pointer space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={priorityVariant(item.priority)}>
                          {t.priorities[item.priority]}
                        </Badge>
                        {item.isOverdue && (
                          <Badge variant="danger">
                            <AlertTriangle className="h-3 w-3" /> {t.statuses.overdue}
                          </Badge>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                        {localize(item.title)}
                      </p>

                      {item.linkedAssetIds.length > 0 && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--brand-cyan)] bg-[var(--brand-cyan-soft)] px-2 py-0.5 rounded-md">
                          <Layers className="h-3 w-3" />
                          <span>
                            {item.linkedAssetIds.length} {t.pm.overview.kpiAssets}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {item.dueDate}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <DataTable<Task>
          data={myTasks}
          rowKey={(r) => r.id}
          emptyMessage={t.common.noResults}
          onRowClick={(r) => setSelectedTaskId(r.id)}
          columns={[
            {
              key: 'title',
              header: pmt.taskTitleLabel,
              render: (row) => (
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">{localize(row.title)}</p>
                  <p className="text-xs text-[var(--text-muted)] truncate max-w-xs">
                    {localize(row.description)}
                  </p>
                </div>
              ),
            },
            {
              key: 'priority',
              header: t.common.priority,
              render: (row) => (
                <Badge variant={priorityVariant(row.priority)}>{t.priorities[row.priority]}</Badge>
              ),
            },
            {
              key: 'status',
              header: t.common.status,
              render: (row) => (
                <Badge variant={row.status === 'completed' ? 'success' : 'brand'} dot>
                  {t.statuses[row.status]}
                </Badge>
              ),
            },
            {
              key: 'due',
              header: t.common.dueDate,
              render: (row) => (
                <span className={`text-xs ${row.isOverdue ? 'text-[var(--status-danger)] font-semibold' : ''}`}>
                  {row.dueDate}
                </span>
              ),
            },
          ]}
        />
      )}

      {/* Task Details Drawer (Strictly Permission-Gated — NO delete / reopen / reassign) */}
      <Drawer
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTaskId(null)}
        title={selectedTask ? localize(selectedTask.title) : ''}
        subtitle={selectedTask ? `${t.common.dueDate}: ${selectedTask.dueDate}` : ''}
        footer={
          <Button variant="outline" onClick={() => setSelectedTaskId(null)}>
            {t.common.close}
          </Button>
        }
      >
        {selectedTask && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant={priorityVariant(selectedTask.priority)}>
                {t.priorities[selectedTask.priority]}
              </Badge>
              <Badge variant={selectedTask.status === 'completed' ? 'success' : 'brand'} dot>
                {t.statuses[selectedTask.status]}
              </Badge>
              {selectedTask.isOverdue && <Badge variant="danger">{t.statuses.overdue}</Badge>}
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {localize(selectedTask.description)}
            </p>

            {/* Permission-gated Status Update */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
              {permissions.canEditTaskStatus ? (
                <Select
                  label={pmt.moveStatusLabel}
                  value={selectedTask.status}
                  disabled={selectedTask.status === 'completed'}
                  onChange={(e) => {
                    updateTaskStatus(selectedTask.id, e.target.value as TaskStatus);
                    showToast(pmt.updatedToast, 'success');
                  }}
                  options={COLUMNS.map((st) => ({ value: st, label: t.statuses[st] }))}
                />
              ) : (
                <AlertBanner tone="warning">{mt.statusReadOnlyNote}</AlertBanner>
              )}
            </div>

            {/* Linked Assets */}
            <div>
              <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                {pmt.linkedAssetsLabel}
              </p>
              {selectedTask.linkedAssetIds.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">{pmt.noLinkedAssets}</p>
              ) : (
                <div className="space-y-2">
                  {selectedTask.linkedAssetIds.map((aid) => {
                    const asset = projectAssets.find((a) => a.id === aid);
                    if (!asset) return null;
                    return (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                            {asset.name}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {asset.currentVersion} • {t.statuses[asset.status]}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                          onClick={() => setPreviewAsset(asset)}
                        >
                          {t.common.preview}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Comments (Gated by permissions.canComment) */}
            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <MessageSquare className="h-3.5 w-3.5 text-[var(--brand-cyan)]" />
                <span>{pmt.commentsTitle}</span>
              </div>
              <div className="space-y-2">
                {selectedTaskComments.map((c) => {
                  const author = getUserById(c.authorId);
                  return (
                    <div
                      key={c.id}
                      className="rounded-xl bg-[var(--bg-subtle)]/70 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          {author ? localize(author.fullName) : '—'}
                        </span>
                        <span>{c.createdAt}</span>
                      </div>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        {localize(c.content)}
                      </p>
                    </div>
                  );
                })}
              </div>

              {permissions.canComment ? (
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <Input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={pmt.addCommentPlaceholder}
                  />
                  <Button type="submit" variant="primary">
                    {pmt.addCommentBtn}
                  </Button>
                </form>
              ) : (
                <AlertBanner tone="warning">{mt.commentReadOnlyNote}</AlertBanner>
              )}
            </div>
          </div>
        )}
      </Drawer>

      <AssetPreviewModal
        asset={previewAsset}
        open={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
      />
    </div>
  );
};

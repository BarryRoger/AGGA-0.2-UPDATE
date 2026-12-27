import React, { useMemo, useState } from 'react';
import { Clock, History, MessageSquare, Plus, Trash2 } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Tabs,
  Textarea,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type { ActivityLogItem, Project } from '../../types/agga';

interface PMDiscussionsActivitySectionProps {
  project: Project;
}

export const PMDiscussionsActivitySection: React.FC<PMDiscussionsActivitySectionProps> = ({
  project,
}) => {
  const { t, localize } = useLanguage();
  const { getUserById } = usePrototypeSession();
  const { comments, activities, tasks, assets, addComment, deleteComment } = useWorkspaceData();
  const { showToast } = useToast();
  const disc = t.pm.discussions;

  const [activeTab, setActiveTab] = useState('comments');
  const [actionFilter, setActionFilter] = useState<'all' | ActivityLogItem['actionType']>('all');

  /* New Topic Modal */
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [topicTitle, setTopicTitle] = useState('');
  const [topicContent, setTopicContent] = useState('');
  const [linkedTaskId, setLinkedTaskId] = useState('');
  const [linkedAssetId, setLinkedAssetId] = useState('');

  const projectComments = useMemo(
    () => comments.filter((c) => c.projectId === project.id),
    [comments, project.id]
  );

  const projectActivities = useMemo(
    () =>
      activities.filter(
        (a) =>
          a.projectId === project.id &&
          (actionFilter === 'all' || a.actionType === actionFilter)
      ),
    [activities, project.id, actionFilter]
  );

  const projectTasks = tasks.filter((tk) => tk.projectId === project.id);
  const projectAssets = assets.filter((a) => a.projectId === project.id);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim() || !topicContent.trim()) return;
    addComment({
      projectId: project.id,
      topic: topicTitle.trim(),
      content: topicContent.trim(),
      taskId: linkedTaskId || undefined,
      assetId: linkedAssetId || undefined,
    });
    setTopicTitle('');
    setTopicContent('');
    setLinkedTaskId('');
    setLinkedAssetId('');
    setTopicModalOpen(false);
    showToast(disc.topicPublishedToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{disc.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{disc.subtitle}</p>
        </div>
        {activeTab === 'comments' && (
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setTopicModalOpen(true)}
          >
            {disc.newTopicBtn}
          </Button>
        )}
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'comments',
            label: disc.tabComments,
            icon: <MessageSquare className="h-4 w-4" />,
            badge: projectComments.length,
          },
          {
            id: 'activity',
            label: disc.tabActivity,
            icon: <History className="h-4 w-4" />,
            badge: projectActivities.length,
          },
        ]}
      />

      {activeTab === 'comments' ? (
        <div className="space-y-4">
          {projectComments.length === 0 ? (
            <Card className="text-center py-10 text-sm text-[var(--text-muted)]">
              {t.common.noResults}
            </Card>
          ) : (
            projectComments.map((cmt) => {
              const author = getUserById(cmt.authorId);
              const linkedTask = cmt.taskId
                ? projectTasks.find((tk) => tk.id === cmt.taskId)
                : null;
              const linkedAsset = cmt.assetId
                ? projectAssets.find((a) => a.id === cmt.assetId)
                : null;
              return (
                <Card key={cmt.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {author && (
                        <Avatar initials={author.initials} color={author.avatarColor} />
                      )}
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
                          {localize(cmt.topic)}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          {author ? localize(author.fullName) : '—'} • {cmt.createdAt}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        deleteComment(cmt.id);
                        showToast(disc.topicDeletedToast, 'info');
                      }}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      aria-label={t.common.delete}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {localize(cmt.content)}
                  </p>

                  {(linkedTask || linkedAsset) && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
                      {linkedTask && (
                        <Badge variant="brand">{localize(linkedTask.title)}</Badge>
                      )}
                      {linkedAsset && (
                        <Badge variant="cyan">{linkedAsset.name}</Badge>
                      )}
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="max-w-xs">
            <Select
              label={disc.filterActionLabel}
              value={actionFilter}
              onChange={(e) =>
                setActionFilter(e.target.value as 'all' | ActivityLogItem['actionType'])
              }
              options={[
                { value: 'all', label: disc.actionTypes.all },
                { value: 'asset_uploaded', label: disc.actionTypes.asset_uploaded },
                { value: 'version_restored', label: disc.actionTypes.version_restored },
                { value: 'task_updated', label: disc.actionTypes.task_updated },
                { value: 'review_approved', label: disc.actionTypes.review_approved },
                { value: 'review_requested', label: disc.actionTypes.review_requested },
                { value: 'dependency_linked', label: disc.actionTypes.dependency_linked },
                { value: 'project_updated', label: disc.actionTypes.project_updated },
              ]}
            />
          </div>

          <Card>
            <div className="divide-y divide-[var(--border-subtle)]">
              {projectActivities.length === 0 ? (
                <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                  {t.common.noResults}
                </p>
              ) : (
                projectActivities.map((act) => {
                  const actor = getUserById(act.actorId);
                  return (
                    <div key={act.id} className="py-3.5 flex items-start gap-3">
                      {actor && (
                        <Avatar initials={actor.initials} color={actor.avatarColor} size="sm" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {actor ? localize(actor.fullName) : '—'}
                          </span>
                          <Badge variant="neutral">{disc.actionTypes[act.actionType]}</Badge>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] mt-1">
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
      )}

      {/* Publish New Discussion Topic Modal */}
      <Modal
        open={topicModalOpen}
        onClose={() => setTopicModalOpen(false)}
        title={disc.newTopicBtn}
        footer={
          <>
            <Button variant="ghost" onClick={() => setTopicModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handlePublish}>
              {disc.publishBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <Input
            label={disc.topicTitleLabel}
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
          />
          <Textarea
            rows={4}
            label={disc.topicContentLabel}
            value={topicContent}
            onChange={(e) => setTopicContent(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label={disc.linkTaskLabel}
              value={linkedTaskId}
              onChange={(e) => setLinkedTaskId(e.target.value)}
              options={[
                { value: '', label: '—' },
                ...projectTasks.map((tk) => ({ value: tk.id, label: localize(tk.title) })),
              ]}
            />
            <Select
              label={disc.linkAssetLabel}
              value={linkedAssetId}
              onChange={(e) => setLinkedAssetId(e.target.value)}
              options={[
                { value: '', label: '—' },
                ...projectAssets.map((a) => ({ value: a.id, label: a.name })),
              ]}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

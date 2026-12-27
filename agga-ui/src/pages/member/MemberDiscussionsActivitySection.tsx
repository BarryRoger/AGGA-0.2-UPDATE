import React, { useMemo, useState } from 'react';
import { Clock, History, Lock, MessageSquare, Plus } from 'lucide-react';
import {
  AlertBanner,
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
import type { ActivityLogItem, MemberPermissions, Project } from '../../types/agga';

interface MemberDiscussionsActivitySectionProps {
  project: Project;
  permissions: MemberPermissions;
}

export const MemberDiscussionsActivitySection: React.FC<
  MemberDiscussionsActivitySectionProps
> = ({ project, permissions }) => {
  const { t, localize } = useLanguage();
  const { currentUser, getUserById } = usePrototypeSession();
  const { comments, activities, tasks, assets, addComment } = useWorkspaceData();
  const { showToast } = useToast();
  const md = t.member.discussions;
  const pmd = t.pm.discussions;

  const [activeTab, setActiveTab] = useState('comments');
  const [actionFilter, setActionFilter] = useState<'all' | ActivityLogItem['actionType']>('all');

  const [modalOpen, setModalOpen] = useState(false);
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

  const myTasks = tasks.filter(
    (tk) => tk.projectId === project.id && tk.assigneeId === currentUser.id
  );
  const projectAssets = assets.filter((a) => a.projectId === project.id);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permissions.canComment || !topicTitle.trim() || !topicContent.trim()) return;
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
    setModalOpen(false);
    showToast(pmd.topicPublishedToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{md.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{md.subtitle}</p>
        </div>

        {activeTab === 'comments' && (
          permissions.canComment ? (
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => setModalOpen(true)}
            >
              {md.addNoteBtn}
            </Button>
          ) : (
            <Badge variant="warning">
              <Lock className="h-3 w-3" /> {t.common.readOnlyPermission}
            </Badge>
          )
        )}
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'comments',
            label: pmd.tabComments,
            icon: <MessageSquare className="h-4 w-4" />,
            badge: projectComments.length,
          },
          {
            id: 'activity',
            label: pmd.tabActivity,
            icon: <History className="h-4 w-4" />,
            badge: projectActivities.length,
          },
        ]}
      />

      {activeTab === 'comments' ? (
        <div className="space-y-4">
          {!permissions.canComment && (
            <AlertBanner tone="warning">{md.commentDisabledNote}</AlertBanner>
          )}

          {projectComments.length === 0 ? (
            <Card className="text-center py-10 text-sm text-[var(--text-muted)]">
              {t.common.noResults}
            </Card>
          ) : (
            projectComments.map((cmt) => {
              const author = getUserById(cmt.authorId);
              const linkedTask = cmt.taskId
                ? tasks.find((tk) => tk.id === cmt.taskId)
                : null;
              const linkedAsset = cmt.assetId
                ? projectAssets.find((a) => a.id === cmt.assetId)
                : null;
              return (
                <Card key={cmt.id} className="space-y-3">
                  <div className="flex items-center gap-3">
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

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {localize(cmt.content)}
                  </p>

                  {(linkedTask || linkedAsset) && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-subtle)]">
                      {linkedTask && (
                        <Badge variant="brand">{localize(linkedTask.title)}</Badge>
                      )}
                      {linkedAsset && <Badge variant="cyan">{linkedAsset.name}</Badge>}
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
              label={pmd.filterActionLabel}
              value={actionFilter}
              onChange={(e) =>
                setActionFilter(e.target.value as 'all' | ActivityLogItem['actionType'])
              }
              options={[
                { value: 'all', label: pmd.actionTypes.all },
                { value: 'asset_uploaded', label: pmd.actionTypes.asset_uploaded },
                { value: 'version_restored', label: pmd.actionTypes.version_restored },
                { value: 'task_updated', label: pmd.actionTypes.task_updated },
                { value: 'review_approved', label: pmd.actionTypes.review_approved },
                { value: 'review_requested', label: pmd.actionTypes.review_requested },
                { value: 'dependency_linked', label: pmd.actionTypes.dependency_linked },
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
                          <Badge variant="neutral">{pmd.actionTypes[act.actionType]}</Badge>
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

      {/* Add Comment / Note Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={md.noteModalTitle}
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleAddNote}>
              {pmd.publishBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddNote} className="space-y-4">
          <Input
            label={pmd.topicTitleLabel}
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
          />
          <Textarea
            rows={4}
            label={pmd.topicContentLabel}
            value={topicContent}
            onChange={(e) => setTopicContent(e.target.value)}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label={pmd.linkTaskLabel}
              value={linkedTaskId}
              onChange={(e) => setLinkedTaskId(e.target.value)}
              options={[
                { value: '', label: '—' },
                ...myTasks.map((tk) => ({ value: tk.id, label: localize(tk.title) })),
              ]}
            />
            <Select
              label={pmd.linkAssetLabel}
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

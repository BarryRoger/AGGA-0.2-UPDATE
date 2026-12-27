import React, { useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  GitBranch,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  Music,
  Search,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Drawer,
  Input,
  Modal,
  Select,
  Tabs,
  Textarea,
} from '../../components/ui';
import { AssetPreviewModal } from '../../components/domain/AssetPreviewModal';
import { DependencyGraph } from '../../components/domain/DependencyGraph';
import { DeleteRiskModal } from '../../components/domain/DeleteRiskModal';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type {
  Asset,
  AssetFileType,
  AssetStatus,
  MemberPermissions,
  Project,
} from '../../types/agga';

interface MemberAssetsHubSectionProps {
  project: Project;
  permissions: MemberPermissions;
}

export const MemberAssetsHubSection: React.FC<MemberAssetsHubSectionProps> = ({
  project,
  permissions,
}) => {
  const { t, localize } = useLanguage();
  const { getUserById } = usePrototypeSession();
  const {
    assets,
    versions,
    dependencies,
    reviews,
    uploadNewAsset,
    uploadAssetVersion,
    deleteAsset,
    getDependentAssets,
    submitAssetForReview,
  } = useWorkspaceData();
  const { showToast } = useToast();
  const mah = t.member.assetsHub;
  const pmah = t.pm.assetsHub;

  const [activeTab, setActiveTab] = useState('library');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | AssetFileType>('all');

  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null);
  const [versionsAssetId, setVersionsAssetId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);

  /* Upload Modal (strictly gated by canUploadAssets / canCreateVersions) */
  const canUploadAny = permissions.canUploadAssets || permissions.canCreateVersions;
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<'new' | 'version'>(
    permissions.canUploadAssets ? 'new' : 'version'
  );
  const [targetAssetId, setTargetAssetId] = useState('');
  const [fileName, setFileName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [fileType, setFileType] = useState<AssetFileType>('3d_model');
  const [versionNum, setVersionNum] = useState('v2.1');
  const [versionNotes, setVersionNotes] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [assetDesc, setAssetDesc] = useState('');
  const [simulatedDuplicate, setSimulatedDuplicate] = useState(false);

  /* Submit for Review Modal */
  const [submitReviewOpen, setSubmitReviewOpen] = useState(false);
  const [reviewAssetId, setReviewAssetId] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');

  const projectAssets = useMemo(
    () => assets.filter((a) => a.projectId === project.id),
    [assets, project.id]
  );

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projectAssets.filter((a) => {
      if (typeFilter !== 'all' && a.fileType !== typeFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        localize(a.displayName).toLowerCase().includes(q) ||
        a.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [projectAssets, typeFilter, search, localize]);

  const projectDeps = useMemo(
    () => dependencies.filter((d) => d.projectId === project.id),
    [dependencies, project.id]
  );

  const projectReviews = useMemo(
    () => reviews.filter((r) => r.projectId === project.id),
    [reviews, project.id]
  );

  const matchedExistingDuplicate = useMemo(() => {
    if (uploadMode !== 'new') return null;
    if (simulatedDuplicate && projectAssets[0]) return projectAssets[0];
    const trimmed = fileName.trim().toLowerCase();
    if (!trimmed) return null;
    return projectAssets.find((a) => a.name.toLowerCase() === trimmed) ?? null;
  }, [uploadMode, simulatedDuplicate, fileName, projectAssets]);

  const versionsAsset = projectAssets.find((a) => a.id === versionsAssetId) ?? null;
  const assetVersionHistory = versions
    .filter((v) => v.assetId === versionsAssetId)
    .slice()
    .reverse();

  const fileIcon = (type: AssetFileType) => {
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

  const statusBadge = (status: AssetStatus) => {
    if (status === 'approved') return 'success' as const;
    if (status === 'in_review') return 'info' as const;
    if (status === 'changes_requested') return 'warning' as const;
    return 'neutral' as const;
  };

  const formatSize = (kb: number) =>
    kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

  const handleSuggestTags = () => {
    const suggestions: Record<AssetFileType, string[]> = {
      '3d_model': ['3d-mesh', 'pbr', 'game-asset'],
      code: ['shader', 'script', 'gameplay'],
      audio: ['sfx', 'audio-clip'],
      image: ['texture', 'albedo'],
    };
    setTagsInput(suggestions[fileType].join(', '));
    showToast(pmah.aiTagsSuggestedToast, 'info');
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadMode === 'version') {
      if (!permissions.canCreateVersions) return;
      const targetId = targetAssetId || projectAssets[0]?.id;
      if (!targetId || !versionNum.trim()) return;
      uploadAssetVersion(targetId, versionNum.trim(), versionNotes.trim());
      setUploadOpen(false);
      setVersionNotes('');
      showToast(pmah.versionSuccessToast, 'success');
      return;
    }

    if (!permissions.canUploadAssets || !fileName.trim()) return;
    const parsedTags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    uploadNewAsset({
      projectId: project.id,
      name: fileName.trim(),
      displayName: displayName.trim() || fileName.trim(),
      fileType,
      tags: parsedTags,
      description: assetDesc.trim(),
      notes: versionNotes.trim(),
    });
    setUploadOpen(false);
    setFileName('');
    setDisplayName('');
    setTagsInput('');
    setAssetDesc('');
    setSimulatedDuplicate(false);
    showToast(pmah.uploadSuccessToast, 'success');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = reviewAssetId || projectAssets[0]?.id;
    if (!targetId) return;
    submitAssetForReview(project.id, targetId, reviewNotes.trim());
    setReviewNotes('');
    setSubmitReviewOpen(false);
    showToast(mah.submitReviewSuccessToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{mah.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{mah.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeTab === 'reviews' && (
            <Button
              variant="primary"
              leftIcon={<Send className="h-4 w-4" />}
              disabled={projectAssets.length === 0}
              onClick={() => {
                setReviewAssetId(projectAssets[0]?.id ?? '');
                setSubmitReviewOpen(true);
              }}
            >
              {mah.submitReviewBtn}
            </Button>
          )}
          {activeTab === 'library' && (
            canUploadAny ? (
              <Button
                variant="primary"
                leftIcon={<Upload className="h-4 w-4" />}
                onClick={() => {
                  setUploadMode(permissions.canUploadAssets ? 'new' : 'version');
                  setTargetAssetId(projectAssets[0]?.id ?? '');
                  setSimulatedDuplicate(false);
                  setUploadOpen(true);
                }}
              >
                {pmah.uploadBtn}
              </Button>
            ) : (
              <Badge variant="warning">
                <Lock className="h-3 w-3" /> {t.common.readOnlyPermission}
              </Badge>
            )
          )}
        </div>
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'library',
            label: pmah.tabLibrary,
            icon: <Layers className="h-4 w-4" />,
            badge: projectAssets.length,
          },
          {
            id: 'dependencies',
            label: pmah.tabDependencies,
            icon: <GitBranch className="h-4 w-4" />,
            badge: projectDeps.length,
          },
          {
            id: 'reviews',
            label: pmah.tabReviews,
            icon: <ClipboardCheck className="h-4 w-4" />,
            badge: projectReviews.length,
          },
        ]}
      />

      {/* TAB 1: Assets Library (Permission-Gated Upload / Delete) */}
      {activeTab === 'library' && (
        <div className="space-y-4">
          {!canUploadAny && (
            <AlertBanner tone="warning">{mah.uploadDisabledHint}</AlertBanner>
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="sm:w-72">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={pmah.smartSearchPlaceholder}
                startIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <div className="sm:w-48">
              <Select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | AssetFileType)}
                options={[
                  { value: 'all', label: `${t.common.filter}: ${t.common.all}` },
                  { value: '3d_model', label: t.assetTypes['3d_model'] },
                  { value: 'code', label: t.assetTypes.code },
                  { value: 'audio', label: t.assetTypes.audio },
                  { value: 'image', label: t.assetTypes.image },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredAssets.map((asset) => {
              const locker = asset.lockedByUserId ? getUserById(asset.lockedByUserId) : null;
              return (
                <Card key={asset.id} hoverable className="flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-10 w-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
                          {fileIcon(asset.fileType)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                            {localize(asset.displayName)}
                          </p>
                          <p className="text-xs font-mono text-[var(--text-muted)] truncate">
                            {asset.name}
                          </p>
                        </div>
                      </div>
                      <Badge variant={statusBadge(asset.status)} dot>
                        {t.statuses[asset.status]}
                      </Badge>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                      {localize(asset.description)}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--brand-cyan-soft)] text-[var(--brand-cyan)] font-semibold">
                        {asset.currentVersion}
                      </code>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {formatSize(asset.fileSizeKb)}
                      </span>
                      {locker && (
                        <Badge variant="warning">
                          <Lock className="h-3 w-3" /> {localize(locker.fullName)}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {asset.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] rounded-md bg-[var(--bg-subtle)] text-[var(--text-secondary)] px-2 py-0.5"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setPreviewAsset(asset)}
                      >
                        {pmah.previewBtn}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<History className="h-3.5 w-3.5" />}
                        onClick={() => setVersionsAssetId(asset.id)}
                      >
                        {pmah.versionsBtn}
                      </Button>
                    </div>

                    {/* Delete ONLY available if PM explicitly granted canDeleteAssets */}
                    {permissions.canDeleteAssets && (
                      <button
                        type="button"
                        title={t.common.delete}
                        onClick={() => setDeleteTarget(asset)}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: Dependencies (View-Only for Project Member) */}
      {activeTab === 'dependencies' && (
        <div className="space-y-4">
          <AlertBanner tone="info">{mah.dependenciesHint}</AlertBanner>
          <DependencyGraph
            assets={projectAssets}
            dependencies={projectDeps}
            canManage={false}
          />
        </div>
      )}

      {/* TAB 3: Asset Reviews (Submit for Review + Track Status & Feedback — NO Approve/Reject) */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {projectReviews.length === 0 ? (
            <Card className="text-center py-10 text-sm text-[var(--text-muted)]">
              {mah.noReviews}
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {projectReviews.map((rev) => {
                const asset = projectAssets.find((a) => a.id === rev.assetId);
                if (!asset) return null;
                return (
                  <Card key={rev.id} className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-10 w-10 rounded-xl bg-[var(--bg-subtle)] flex items-center justify-center shrink-0">
                          {fileIcon(asset.fileType)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                            {localize(asset.displayName)}
                          </p>
                          <p className="text-xs font-mono text-[var(--text-muted)]">
                            {asset.name} • {rev.versionNumber}
                          </p>
                        </div>
                      </div>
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

                    <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 text-xs space-y-1">
                      <p className="font-semibold text-[var(--text-primary)]">
                        {mah.reviewFeedbackLabel}
                      </p>
                      <p className="text-[var(--text-secondary)] leading-relaxed">
                        {localize(rev.comments)}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] pt-1">{rev.reviewDate}</p>
                    </div>

                    <div className="flex items-center justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => setPreviewAsset(asset)}
                      >
                        {pmah.previewBtn}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Upload Asset / Version Modal (Strictly respects canUploadAssets & canCreateVersions) */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title={pmah.uploadModalTitle}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleUploadSubmit}>
              {pmah.uploadBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          {permissions.canUploadAssets && permissions.canCreateVersions && (
            <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setUploadMode('new')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  uploadMode === 'new'
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {pmah.uploadModeNew}
              </button>
              <button
                type="button"
                onClick={() => setUploadMode('version')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                  uploadMode === 'version'
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {pmah.uploadModeVersion}
              </button>
            </div>
          )}

          {uploadMode === 'new' && permissions.canUploadAssets ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={pmah.fileNameLabel}
                  placeholder={pmah.fileNamePlaceholder}
                  value={fileName}
                  onChange={(e) => {
                    setFileName(e.target.value);
                    setSimulatedDuplicate(false);
                  }}
                />
                <Input
                  label={pmah.displayNameLabel}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <Select
                label={pmah.fileTypeLabel}
                value={fileType}
                onChange={(e) => setFileType(e.target.value as AssetFileType)}
                options={[
                  { value: '3d_model', label: t.assetTypes['3d_model'] },
                  { value: 'code', label: t.assetTypes.code },
                  { value: 'audio', label: t.assetTypes.audio },
                  { value: 'image', label: t.assetTypes.image },
                ]}
              />
              <div className="flex items-end gap-2">
                <Input
                  label={pmah.tagsLabel}
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="spaceship, pbr, 3d"
                />
                <Button
                  type="button"
                  variant="outline"
                  leftIcon={<Sparkles className="h-4 w-4 text-[var(--brand-cyan)]" />}
                  onClick={handleSuggestTags}
                  className="shrink-0"
                >
                  {pmah.aiSuggestTagsBtn}
                </Button>
              </div>
              <Textarea
                rows={2}
                label={t.common.description}
                value={assetDesc}
                onChange={(e) => setAssetDesc(e.target.value)}
              />
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {pmah.duplicateCheckTitle}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setSimulatedDuplicate((s) => !s)}
                  >
                    {pmah.simulateDupBtn}
                  </Button>
                </div>
                {matchedExistingDuplicate ? (
                  <AlertBanner tone="warning" title={pmah.duplicateFoundTitle}>
                    {pmah.duplicateFoundBody} ({matchedExistingDuplicate.name})
                  </AlertBanner>
                ) : (
                  <p className="text-xs text-[var(--status-success)] flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{pmah.duplicateClean}</span>
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <Select
                label={pmah.selectAssetLabel}
                value={targetAssetId}
                onChange={(e) => setTargetAssetId(e.target.value)}
                options={projectAssets.map((a) => ({
                  value: a.id,
                  label: `${a.name} (${a.currentVersion})`,
                }))}
              />
              <Input
                label={pmah.versionNumLabel}
                value={versionNum}
                onChange={(e) => setVersionNum(e.target.value)}
              />
              <Textarea
                rows={3}
                label={pmah.versionNotesLabel}
                value={versionNotes}
                onChange={(e) => setVersionNotes(e.target.value)}
              />
            </>
          )}
        </form>
      </Modal>

      {/* Submit Asset for Review Modal */}
      <Modal
        open={submitReviewOpen}
        onClose={() => setSubmitReviewOpen(false)}
        title={mah.submitReviewTitle}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSubmitReviewOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleSubmitReview}>
              {t.common.submit}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <Select
            label={mah.submitReviewAssetLabel}
            value={reviewAssetId}
            onChange={(e) => setReviewAssetId(e.target.value)}
            options={projectAssets.map((a) => ({
              value: a.id,
              label: `${a.name} (${a.currentVersion})`,
            }))}
          />
          <Textarea
            rows={3}
            label={mah.submitReviewNotesLabel}
            placeholder={mah.submitReviewPlaceholder}
            value={reviewNotes}
            onChange={(e) => setReviewNotes(e.target.value)}
          />
        </form>
      </Modal>

      {/* Read-only Version History Drawer (NO Restore button for Project Member) */}
      <Drawer
        open={Boolean(versionsAsset)}
        onClose={() => setVersionsAssetId(null)}
        title={pmah.versionsDrawerTitle}
        subtitle={versionsAsset ? `${versionsAsset.name} • ${versionsAsset.currentVersion}` : ''}
      >
        {versionsAsset && (
          <div className="space-y-3">
            <AlertBanner tone="info">{mah.versionsReadOnlyHint}</AlertBanner>
            {assetVersionHistory.length === 0 ? (
              <div className="rounded-xl border border-[var(--border-subtle)] p-4 text-xs text-[var(--text-secondary)]">
                <Badge variant="brand">{versionsAsset.currentVersion}</Badge>
                <p className="mt-2">{localize(versionsAsset.description)}</p>
              </div>
            ) : (
              assetVersionHistory.map((ver) => {
                const uploader = getUserById(ver.uploadedBy);
                return (
                  <div
                    key={ver.id}
                    className={`rounded-xl border p-4 space-y-2 ${
                      ver.isCurrent
                        ? 'border-[var(--brand-cyan)] bg-[var(--brand-cyan-soft)]/30'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-xs font-mono font-bold text-[var(--text-primary)]">
                        {ver.versionNumber}
                      </code>
                      {ver.isCurrent && (
                        <Badge variant="cyan" dot>
                          {pmah.currentVersionBadge}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {localize(ver.notes)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {uploader ? localize(uploader.fullName) : '—'} • {ver.uploadDate} •{' '}
                      {formatSize(ver.fileSizeKb)}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}
      </Drawer>

      <AssetPreviewModal
        asset={previewAsset}
        open={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
      />

      <DeleteRiskModal
        asset={deleteTarget}
        dependentAssets={deleteTarget ? getDependentAssets(deleteTarget.id) : []}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirmDelete={(assetId) => {
          deleteAsset(assetId);
          showToast(pmah.dependencies.assetDeletedToast, 'info');
        }}
      />
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Eye,
  GitBranch,
  History,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Lock,
  Music,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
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
  DependencyType,
  Project,
} from '../../types/agga';

interface PMAssetsHubSectionProps {
  project: Project;
}

export const PMAssetsHubSection: React.FC<PMAssetsHubSectionProps> = ({ project }) => {
  const { t, localize } = useLanguage();
  const { getUserById } = usePrototypeSession();
  const {
    assets,
    versions,
    dependencies,
    reviews,
    uploadNewAsset,
    uploadAssetVersion,
    restoreAssetVersion,
    toggleAssetLock,
    deleteAsset,
    addDependency,
    deleteDependency,
    getDependentAssets,
    decideReview,
  } = useWorkspaceData();
  const { showToast } = useToast();
  const ah = t.pm.assetsHub;

  const [activeTab, setActiveTab] = useState('library');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | AssetFileType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AssetStatus>('all');

  /* Preview, Versions Drawer, Delete Risk Modal */
  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null);
  const [versionsAssetId, setVersionsAssetId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);

  /* Upload Modal (New Asset or New Version + Duplicate Detection Simulation + AI Tags) */
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<'new' | 'version'>('new');
  const [targetAssetId, setTargetAssetId] = useState('');
  const [fileName, setFileName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [fileType, setFileType] = useState<AssetFileType>('3d_model');
  const [versionNum, setVersionNum] = useState('v2.2');
  const [versionNotes, setVersionNotes] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [assetDesc, setAssetDesc] = useState('');
  const [simulatedDuplicate, setSimulatedDuplicate] = useState(false);

  /* Add Dependency Modal */
  const [depModalOpen, setDepModalOpen] = useState(false);
  const [depSource, setDepSource] = useState('');
  const [depTarget, setDepTarget] = useState('');
  const [depType, setDepType] = useState<DependencyType>('uses_texture');
  const [depDesc, setDepDesc] = useState('');
  const [depError, setDepError] = useState('');

  /* Reviews tab feedback map */
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const projectAssets = useMemo(
    () => assets.filter((a) => a.projectId === project.id),
    [assets, project.id]
  );

  const filteredAssets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projectAssets.filter((a) => {
      if (typeFilter !== 'all' && a.fileType !== typeFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        localize(a.displayName).toLowerCase().includes(q) ||
        localize(a.description).toLowerCase().includes(q) ||
        a.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [projectAssets, typeFilter, statusFilter, search, localize]);

  const projectDeps = useMemo(
    () => dependencies.filter((d) => d.projectId === project.id),
    [dependencies, project.id]
  );

  const projectReviews = useMemo(
    () => reviews.filter((r) => r.projectId === project.id),
    [reviews, project.id]
  );

  const pendingReviewsCount = projectReviews.filter((r) => r.status === 'pending').length;

  /* Duplicate detection simulation (generic match check without assuming a specific hash algorithm) */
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
      '3d_model': ['3d-mesh', 'rigged', 'pbr', 'game-ready'],
      code: ['gameplay', 'script', 'engine', 'controller'],
      audio: ['sfx', 'stereo', 'combat-audio'],
      image: ['texture', '4k', 'albedo-map'],
    };
    const next = suggestions[fileType].join(', ');
    setTagsInput(next);
    showToast(ah.aiTagsSuggestedToast, 'info');
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadMode === 'version') {
      const targetId = targetAssetId || projectAssets[0]?.id;
      if (!targetId || !versionNum.trim()) return;
      uploadAssetVersion(targetId, versionNum.trim(), versionNotes.trim());
      setUploadOpen(false);
      setVersionNotes('');
      showToast(ah.versionSuccessToast, 'success');
      return;
    }

    if (!fileName.trim()) return;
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
    setVersionNotes('');
    setSimulatedDuplicate(false);
    showToast(ah.uploadSuccessToast, 'success');
  };

  const handleAddDependency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depSource || !depTarget) return;
    if (depSource === depTarget) {
      setDepError(ah.dependencies.depSameError);
      return;
    }
    addDependency({
      projectId: project.id,
      sourceAssetId: depSource,
      targetAssetId: depTarget,
      type: depType,
      description: depDesc.trim() || ah.dependencies.types[depType],
    });
    setDepError('');
    setDepDesc('');
    setDepModalOpen(false);
    showToast(ah.dependencies.depAddedToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ah.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{ah.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeTab === 'dependencies' && (
            <Button
              variant="outline"
              leftIcon={<Plus className="h-4 w-4" />}
              disabled={projectAssets.length < 2}
              onClick={() => {
                setDepSource(projectAssets[0]?.id ?? '');
                setDepTarget(projectAssets[1]?.id ?? '');
                setDepError('');
                setDepModalOpen(true);
              }}
            >
              {ah.dependencies.addDepBtn}
            </Button>
          )}
          <Button
            variant="primary"
            leftIcon={<Upload className="h-4 w-4" />}
            onClick={() => {
              setUploadMode('new');
              setTargetAssetId(projectAssets[0]?.id ?? '');
              setSimulatedDuplicate(false);
              setUploadOpen(true);
            }}
          >
            {ah.uploadBtn}
          </Button>
        </div>
      </div>

      {/* 3 Cohesive Hub Tabs */}
      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          {
            id: 'library',
            label: ah.tabLibrary,
            icon: <Layers className="h-4 w-4" />,
            badge: projectAssets.length,
          },
          {
            id: 'dependencies',
            label: ah.tabDependencies,
            icon: <GitBranch className="h-4 w-4" />,
            badge: projectDeps.length,
          },
          {
            id: 'reviews',
            label: ah.tabReviews,
            icon: <ClipboardCheck className="h-4 w-4" />,
            badge: pendingReviewsCount,
          },
        ]}
      />

      {/* TAB 1: Asset Library, Smart Search, Preview, Lock & Versions */}
      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
              <div className="sm:w-72">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={ah.smartSearchPlaceholder}
                  startIcon={<Search className="h-4 w-4" />}
                />
              </div>
              <div className="sm:w-44">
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
              <div className="sm:w-44">
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'all' | AssetStatus)}
                  options={[
                    { value: 'all', label: `${t.common.status}: ${t.common.all}` },
                    { value: 'approved', label: t.statuses.approved },
                    { value: 'in_review', label: t.statuses.in_review },
                    { value: 'changes_requested', label: t.statuses.changes_requested },
                    { value: 'draft', label: t.statuses.draft },
                  ]}
                />
              </div>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] p-1 self-start">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>{ah.gridView}</span>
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
                <span>{ah.tableView}</span>
              </button>
            </div>
          </div>

          {viewMode === 'grid' ? (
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
                        <code className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--brand-primary-soft)] text-[var(--brand-primary)] font-semibold">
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
                          {ah.previewBtn}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<History className="h-3.5 w-3.5" />}
                          onClick={() => setVersionsAssetId(asset.id)}
                        >
                          {ah.versionsBtn}
                        </Button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          title={asset.lockedByUserId ? ah.unlockBtn : ah.lockBtn}
                          onClick={() => {
                            toggleAssetLock(asset.id);
                            showToast(ah.lockToggledToast, 'info');
                          }}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-warning)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          {asset.lockedByUserId ? (
                            <Unlock className="h-4 w-4 text-[var(--status-warning)]" />
                          ) : (
                            <Lock className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          title={t.common.delete}
                          onClick={() => setDeleteTarget(asset)}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <DataTable<Asset>
              data={filteredAssets}
              rowKey={(a) => a.id}
              emptyMessage={t.common.noResults}
              columns={[
                {
                  key: 'name',
                  header: ah.fileNameLabel,
                  render: (row) => (
                    <div className="flex items-center gap-2.5">
                      {fileIcon(row.fileType)}
                      <div>
                        <p className="font-semibold text-[var(--text-primary)]">
                          {localize(row.displayName)}
                        </p>
                        <p className="text-xs font-mono text-[var(--text-muted)]">{row.name}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'version',
                  header: t.common.version,
                  render: (row) => (
                    <code className="text-xs font-mono bg-[var(--bg-subtle)] px-2 py-0.5 rounded">
                      {row.currentVersion}
                    </code>
                  ),
                },
                {
                  key: 'size',
                  header: t.common.size,
                  render: (row) => <span className="text-xs">{formatSize(row.fileSizeKb)}</span>,
                },
                {
                  key: 'status',
                  header: t.common.status,
                  render: (row) => (
                    <Badge variant={statusBadge(row.status)} dot>
                      {t.statuses[row.status]}
                    </Badge>
                  ),
                },
                {
                  key: 'actions',
                  header: t.common.actions,
                  render: (row) => (
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setPreviewAsset(row)}>
                        {ah.previewBtn}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setVersionsAssetId(row.id)}>
                        {ah.versionsBtn}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setDeleteTarget(row)}>
                        <Trash2 className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </div>
      )}

      {/* TAB 2: Interactive Dependencies Graph */}
      {activeTab === 'dependencies' && (
        <DependencyGraph
          assets={projectAssets}
          dependencies={projectDeps}
          canManage
          onRequestDeleteAsset={(asset) => setDeleteTarget(asset)}
          onDeleteDependency={(depId) => {
            deleteDependency(depId);
            showToast(ah.dependencies.depDeletedToast, 'info');
          }}
        />
      )}

      {/* TAB 3: Asset Review & Approval */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <CardHeader title={ah.reviews.title} subtitle={ah.reviews.subtitle} className="mb-0" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {projectReviews.map((rev) => {
              const asset = projectAssets.find((a) => a.id === rev.assetId);
              const submitter = getUserById(rev.submittedBy);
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
                    <p className="text-[var(--text-muted)]">
                      {ah.reviews.submittedBy}{' '}
                      <span className="font-semibold text-[var(--text-primary)]">
                        {submitter ? localize(submitter.fullName) : '—'}
                      </span>{' '}
                      • {rev.reviewDate}
                    </p>
                    <p className="text-[var(--text-secondary)] leading-relaxed">
                      {localize(rev.comments)}
                    </p>
                  </div>

                  <Textarea
                    rows={2}
                    placeholder={ah.reviews.notesPlaceholder}
                    value={reviewNotes[rev.id] ?? ''}
                    onChange={(e) =>
                      setReviewNotes((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => setPreviewAsset(asset)}
                    >
                      {ah.previewBtn}
                    </Button>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          decideReview(rev.id, 'changes_requested', reviewNotes[rev.id] ?? '');
                          showToast(ah.reviews.changesToast, 'warning');
                        }}
                      >
                        {ah.reviews.requestChangesBtn}
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        onClick={() => {
                          decideReview(rev.id, 'approved', reviewNotes[rev.id] ?? '');
                          showToast(ah.reviews.approvedToast, 'success');
                        }}
                      >
                        {ah.reviews.approveBtn}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Upload Asset / New Version Modal (with Duplicate Check Simulation & AI Tag Suggestions) */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title={ah.uploadModalTitle}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setUploadOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleUploadSubmit}>
              {ah.uploadBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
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
              {ah.uploadModeNew}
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
              {ah.uploadModeVersion}
            </button>
          </div>

          {uploadMode === 'new' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={ah.fileNameLabel}
                  placeholder={ah.fileNamePlaceholder}
                  value={fileName}
                  onChange={(e) => {
                    setFileName(e.target.value);
                    setSimulatedDuplicate(false);
                  }}
                />
                <Input
                  label={ah.displayNameLabel}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>

              <Select
                label={ah.fileTypeLabel}
                value={fileType}
                onChange={(e) => setFileType(e.target.value as AssetFileType)}
                options={[
                  { value: '3d_model', label: t.assetTypes['3d_model'] },
                  { value: 'code', label: t.assetTypes.code },
                  { value: 'audio', label: t.assetTypes.audio },
                  { value: 'image', label: t.assetTypes.image },
                ]}
              />

              {/* Tags + AI Suggestion Helper */}
              <div className="space-y-2">
                <div className="flex items-end gap-2">
                  <Input
                    label={ah.tagsLabel}
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="character, pbr, 3d"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    leftIcon={<Sparkles className="h-4 w-4 text-[var(--brand-cyan)]" />}
                    onClick={handleSuggestTags}
                    className="shrink-0"
                  >
                    {ah.aiSuggestTagsBtn}
                  </Button>
                </div>
              </div>

              <Textarea
                rows={2}
                label={t.common.description}
                value={assetDesc}
                onChange={(e) => setAssetDesc(e.target.value)}
              />

              {/* Duplicate Detection Simulation Panel (Algorithm-agnostic) */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {ah.duplicateCheckTitle}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setSimulatedDuplicate((s) => !s)}
                  >
                    {ah.simulateDupBtn}
                  </Button>
                </div>

                {matchedExistingDuplicate ? (
                  <AlertBanner tone="warning" title={ah.duplicateFoundTitle}>
                    <p>{ah.duplicateFoundBody}</p>
                    <p className="mt-1 font-mono font-semibold text-[var(--text-primary)]">
                      {matchedExistingDuplicate.name} ({matchedExistingDuplicate.currentVersion})
                    </p>
                  </AlertBanner>
                ) : (
                  <p className="text-xs text-[var(--status-success)] flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{ah.duplicateClean}</span>
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <Select
                label={ah.selectAssetLabel}
                value={targetAssetId}
                onChange={(e) => setTargetAssetId(e.target.value)}
                options={projectAssets.map((a) => ({
                  value: a.id,
                  label: `${a.name} (${a.currentVersion})`,
                }))}
              />
              <Input
                label={ah.versionNumLabel}
                value={versionNum}
                onChange={(e) => setVersionNum(e.target.value)}
                placeholder="v2.2"
              />
              <Textarea
                rows={3}
                label={ah.versionNotesLabel}
                value={versionNotes}
                onChange={(e) => setVersionNotes(e.target.value)}
              />
            </>
          )}
        </form>
      </Modal>

      {/* Linear Version History Drawer */}
      <Drawer
        open={Boolean(versionsAsset)}
        onClose={() => setVersionsAssetId(null)}
        title={ah.versionsDrawerTitle}
        subtitle={versionsAsset ? `${versionsAsset.name} • ${versionsAsset.currentVersion}` : ''}
      >
        {versionsAsset && (
          <div className="space-y-3">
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
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary-soft)]/40'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <code className="text-xs font-mono font-bold text-[var(--text-primary)]">
                        {ver.versionNumber}
                      </code>
                      {ver.isCurrent ? (
                        <Badge variant="brand" dot>
                          {ah.currentVersionBadge}
                        </Badge>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                          onClick={() => {
                            restoreAssetVersion(versionsAsset.id, ver.id);
                            showToast(ah.versionRestoredToast, 'success');
                          }}
                        >
                          {ah.restoreVersionBtn}
                        </Button>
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

      {/* Link Dependency Modal */}
      <Modal
        open={depModalOpen}
        onClose={() => setDepModalOpen(false)}
        title={ah.dependencies.addDepBtn}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDepModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleAddDependency}>
              {t.common.confirm}
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddDependency} className="space-y-4">
          {depError && (
            <AlertBanner tone="danger">
              <span className="inline-flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {depError}
              </span>
            </AlertBanner>
          )}
          <Select
            label={ah.dependencies.sourceLabel}
            value={depSource}
            onChange={(e) => {
              setDepSource(e.target.value);
              setDepError('');
            }}
            options={projectAssets.map((a) => ({ value: a.id, label: a.name }))}
          />
          <Select
            label={ah.dependencies.targetLabel}
            value={depTarget}
            onChange={(e) => {
              setDepTarget(e.target.value);
              setDepError('');
            }}
            options={projectAssets.map((a) => ({ value: a.id, label: a.name }))}
          />
          <Select
            label={ah.dependencies.typeLabel}
            value={depType}
            onChange={(e) => setDepType(e.target.value as DependencyType)}
            options={[
              { value: 'uses_texture', label: ah.dependencies.types.uses_texture },
              { value: 'references_model', label: ah.dependencies.types.references_model },
              { value: 'triggers_audio', label: ah.dependencies.types.triggers_audio },
              { value: 'imports_script', label: ah.dependencies.types.imports_script },
            ]}
          />
          <Textarea
            rows={2}
            label={ah.dependencies.descLabel}
            value={depDesc}
            onChange={(e) => setDepDesc(e.target.value)}
          />
        </form>
      </Modal>

      {/* In-Browser Asset Preview Modal */}
      <AssetPreviewModal
        asset={previewAsset}
        open={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
      />

      {/* Delete Risk Alert Modal */}
      <DeleteRiskModal
        asset={deleteTarget}
        dependentAssets={deleteTarget ? getDependentAssets(deleteTarget.id) : []}
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirmDelete={(assetId) => {
          deleteAsset(assetId);
          showToast(ah.dependencies.assetDeletedToast, 'info');
        }}
      />
    </div>
  );
};

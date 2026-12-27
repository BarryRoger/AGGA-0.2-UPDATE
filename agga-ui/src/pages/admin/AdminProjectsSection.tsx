import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  Search,
  Users,
} from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  DataTable,
  Drawer,
  Input,
  Modal,
  Select,
  Textarea,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type { Project, ProjectStatus } from '../../types/agga';

export const AdminProjectsSection: React.FC = () => {
  const { t, localize } = useLanguage();
  const { projects, teamMembers, updateProject, getUserById } = usePrototypeSession();
  const { assets } = useWorkspaceData();
  const { showToast } = useToast();
  const ap = t.admin.projects;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  /* Temporary Suspension Confirmation Modal */
  const [suspendModalOpen, setSuspendModalOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [suspendError, setSuspendError] = useState('');

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      const mgr = getUserById(p.managerId);
      return (
        localize(p.name).toLowerCase().includes(q) ||
        localize(p.description).toLowerCase().includes(q) ||
        (mgr ? localize(mgr.fullName).toLowerCase().includes(q) : false)
      );
    });
  }, [projects, statusFilter, search, localize, getUserById]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;

  const statusVariant = (status: ProjectStatus) => {
    if (status === 'active' || status === 'completed') return 'success' as const;
    if (status === 'suspended') return 'danger' as const;
    return 'info' as const;
  };

  const handleConfirmSuspend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;
    if (!suspendReason.trim()) {
      setSuspendError(ap.suspendReasonRequired);
      return;
    }
    updateProject(selectedProject.id, {
      status: 'suspended',
      suspensionReason: { ar: suspendReason.trim(), en: suspendReason.trim() },
    });
    setSuspendModalOpen(false);
    setSuspendReason('');
    setSuspendError('');
    showToast(ap.suspendedToast, 'warning');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{ap.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{ap.subtitle}</p>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ap.searchPlaceholder}
            startIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="sm:w-52">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ProjectStatus)}
            options={[
              { value: 'all', label: `${t.common.status}: ${t.common.all}` },
              { value: 'active', label: t.statuses.active },
              { value: 'under_review', label: t.statuses.under_review },
              { value: 'suspended', label: t.statuses.suspended },
              { value: 'completed', label: t.statuses.completed },
            ]}
          />
        </div>
      </div>

      {/* Registered Projects Table */}
      <DataTable<Project>
        data={filteredProjects}
        rowKey={(p) => p.id}
        emptyMessage={t.common.noResults}
        onRowClick={(p) => setSelectedProjectId(p.id)}
        columns={[
          {
            key: 'name',
            header: ap.colProject,
            render: (row) => (
              <div>
                <p className="font-semibold text-[var(--text-primary)]">{localize(row.name)}</p>
                <p className="text-xs text-[var(--text-muted)] truncate max-w-xs">
                  {localize(row.description)}
                </p>
              </div>
            ),
          },
          {
            key: 'manager',
            header: ap.colManager,
            render: (row) => {
              const mgr = getUserById(row.managerId);
              return (
                <span className="text-xs text-[var(--text-primary)]">
                  {mgr ? localize(mgr.fullName) : '—'}
                </span>
              );
            },
          },
          {
            key: 'dates',
            header: ap.colDates,
            render: (row) => (
              <span className="text-xs text-[var(--text-muted)]">
                {row.startDate} → {row.endDate}
              </span>
            ),
          },
          {
            key: 'status',
            header: ap.colStatus,
            render: (row) => (
              <Badge variant={statusVariant(row.status)} dot>
                {t.statuses[row.status]}
              </Badge>
            ),
          },
          {
            key: 'actions',
            header: t.common.actions,
            render: (row) => (
              <Button
                size="sm"
                variant="outline"
                leftIcon={<Eye className="h-3.5 w-3.5" />}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedProjectId(row.id);
                }}
              >
                {ap.reviewDetailsBtn}
              </Button>
            ),
          },
        ]}
      />

      {/* Project Review Oversight Drawer (Strictly NO task/team/asset management controls) */}
      <Drawer
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProjectId(null)}
        title={ap.drawerTitle}
        subtitle={selectedProject ? localize(selectedProject.name) : ''}
        footer={
          <Button variant="outline" onClick={() => setSelectedProjectId(null)}>
            {t.common.close}
          </Button>
        }
      >
        {selectedProject && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {localize(selectedProject.name)}
              </h3>
              <Badge variant={statusVariant(selectedProject.status)} dot>
                {t.statuses[selectedProject.status]}
              </Badge>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {localize(selectedProject.description)}
            </p>

            {/* High-level Oversight Metadata Only */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-[var(--text-muted)]">{ap.managerLabel}</p>
                <p className="font-semibold text-[var(--text-primary)] mt-1">
                  {(() => {
                    const mgr = getUserById(selectedProject.managerId);
                    return mgr ? localize(mgr.fullName) : '—';
                  })()}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-[var(--text-muted)] flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> {ap.colDates}
                </p>
                <p className="font-semibold text-[var(--text-primary)] mt-1">
                  {selectedProject.startDate}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-[var(--text-muted)] flex items-center gap-1">
                  <Users className="h-3 w-3" /> {ap.teamMembersSummary}
                </p>
                <p className="font-bold text-base text-[var(--text-primary)] mt-1">
                  {teamMembers.filter((tm) => tm.teamId === selectedProject.teamId).length}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-[var(--text-muted)] flex items-center gap-1">
                  <Layers className="h-3 w-3" /> {ap.assetsSummary}
                </p>
                <p className="font-bold text-base text-[var(--text-primary)] mt-1">
                  {assets.filter((a) => a.projectId === selectedProject.id).length}
                </p>
              </div>
            </div>

            {selectedProject.status === 'suspended' && selectedProject.suspensionReason && (
              <AlertBanner tone="danger" title={ap.suspensionReasonLabel}>
                {localize(selectedProject.suspensionReason)}
              </AlertBanner>
            )}

            {/* Administrative Oversight Actions */}
            <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
              {selectedProject.status === 'suspended' ? (
                <Button
                  variant="primary"
                  fullWidth
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => {
                    updateProject(selectedProject.id, {
                      status: 'active',
                      suspensionReason: undefined,
                    });
                    showToast(ap.reactivatedToast, 'success');
                  }}
                >
                  {ap.reactivateActionBtn}
                </Button>
              ) : (
                <>
                  <Button
                    variant="danger"
                    fullWidth
                    leftIcon={<Ban className="h-4 w-4" />}
                    onClick={() => {
                      setSuspendReason('');
                      setSuspendError('');
                      setSuspendModalOpen(true);
                    }}
                  >
                    {ap.suspendActionBtn}
                  </Button>
                  {selectedProject.status !== 'under_review' && (
                    <Button
                      variant="outline"
                      fullWidth
                      leftIcon={<Clock className="h-4 w-4" />}
                      onClick={() => {
                        updateProject(selectedProject.id, { status: 'under_review' });
                        showToast(ap.underReviewToast, 'info');
                      }}
                    >
                      {ap.underReviewActionBtn}
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Temporary Suspension Confirmation Modal */}
      <Modal
        open={suspendModalOpen}
        onClose={() => setSuspendModalOpen(false)}
        title={ap.suspendModalTitle}
        subtitle={selectedProject ? localize(selectedProject.name) : ''}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSuspendModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="danger" onClick={handleConfirmSuspend}>
              {ap.suspendActionBtn}
            </Button>
          </>
        }
      >
        <form onSubmit={handleConfirmSuspend} className="space-y-4">
          <AlertBanner tone="warning">
            <span className="inline-flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {t.admin.scopeNotice}
            </span>
          </AlertBanner>
          <Textarea
            rows={3}
            label={ap.suspensionReasonLabel}
            placeholder={ap.suspendReasonPlaceholder}
            value={suspendReason}
            onChange={(e) => {
              setSuspendReason(e.target.value);
              setSuspendError('');
            }}
            error={suspendError}
          />
        </form>
      </Modal>
    </div>
  );
};

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
  ProgressBar,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type { Asset, Project } from '../../types/agga';

interface PMReportsAISectionProps {
  project: Project;
}

export const PMReportsAISection: React.FC<PMReportsAISectionProps> = ({ project }) => {
  const { t, localize } = useLanguage();
  const { phases, tasks, assets, releaseNotes, generateReleaseSummary } = useWorkspaceData();
  const { showToast } = useToast();
  const r = t.pm.reportsAi;

  const pPhases = phases.filter((p) => p.projectId === project.id);
  const pTasks = tasks.filter((tk) => tk.projectId === project.id);
  const pAssets = assets.filter((a) => a.projectId === project.id);
  const pNotes = releaseNotes.filter((rn) => rn.projectId === project.id);

  const completedTasks = pTasks.filter((tk) => tk.status === 'completed').length;
  const overdueTasks = pTasks.filter((tk) => tk.isOverdue).length;
  const approvedAssets = pAssets.filter((a) => a.status === 'approved').length;
  const overallProgress =
    pPhases.length > 0
      ? Math.round(pPhases.reduce((acc, ph) => acc + ph.progress, 0) / pPhases.length)
      : project.progress;

  const handleGenerate = () => {
    generateReleaseSummary(project.id, localize(project.name));
    showToast(r.summaryGeneratedToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{r.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{r.subtitle}</p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Sparkles className="h-4 w-4" />}
          onClick={handleGenerate}
        >
          {r.generateSummaryBtn}
        </Button>
      </div>

      {/* Status Report Snapshot */}
      <Card>
        <CardHeader title={r.statusReportTitle} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-muted)]">{t.pm.overview.kpiProgress}</p>
            <p className="text-2xl font-bold text-[var(--brand-primary)] mt-1">
              {overallProgress}%
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-muted)]">{t.pm.overview.kpiCompletedOverdue}</p>
            <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">
              {completedTasks} / {overdueTasks}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-xs text-[var(--text-muted)]">{t.statuses.approved}</p>
            <p className="text-2xl font-bold text-[var(--status-success)] mt-1">
              {approvedAssets} / {pAssets.length}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {pPhases.map((ph) => (
            <ProgressBar
              key={ph.id}
              label={localize(ph.name)}
              value={ph.progress}
              tone={ph.status === 'completed' ? 'success' : 'brand'}
            />
          ))}
        </div>
      </Card>

      {/* AI Assistant Release Notes & Tips */}
      <Card>
        <CardHeader
          title={r.aiPanelTitle}
          subtitle={r.aiPanelSubtitle}
          action={<Badge variant="cyan" dot>AGGA AI</Badge>}
        />
        <div className="space-y-4">
          {pNotes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-default)] p-6 text-center space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">{r.aiPanelSubtitle}</p>
              <Button
                variant="outline"
                leftIcon={<Sparkles className="h-4 w-4" />}
                onClick={handleGenerate}
              >
                {r.generateSummaryBtn}
              </Button>
            </div>
          ) : (
            pNotes.map((note) => (
              <div
                key={note.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {localize(note.title)}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {localize(note.period)}
                    </p>
                  </div>
                  <Badge variant="brand">{note.generatedAt}</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                      <span>{r.highlightsTitle}</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {note.highlights.map((h, i) => (
                        <li key={i}>• {localize(h)}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warning)]" />
                      <span>{r.tipsTitle}</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {note.tips.map((tip, i) => (
                        <li key={i}>• {localize(tip)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* File Health Check Table */}
      <Card>
        <CardHeader title={r.healthTitle} subtitle={r.healthSubtitle} />
        <DataTable<Asset>
          data={pAssets}
          rowKey={(a) => a.id}
          emptyMessage={t.common.noResults}
          columns={[
            {
              key: 'name',
              header: t.pm.assetsHub.fileNameLabel,
              render: (row) => (
                <div>
                  <p className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                    {row.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {localize(row.displayName)}
                  </p>
                </div>
              ),
            },
            {
              key: 'version',
              header: t.common.version,
              render: (row) => <code className="text-xs font-mono">{row.currentVersion}</code>,
            },
            {
              key: 'status',
              header: t.common.status,
              render: (row) => (
                <Badge
                  variant={
                    row.status === 'approved'
                      ? 'success'
                      : row.status === 'changes_requested'
                      ? 'warning'
                      : 'info'
                  }
                  dot
                >
                  {t.statuses[row.status]}
                </Badge>
              ),
            },
            {
              key: 'health',
              header: r.healthTitle,
              render: (row) =>
                row.healthStatus === 'healthy' ? (
                  <Badge variant="success">
                    <ShieldCheck className="h-3 w-3" /> {t.statuses.healthy}
                  </Badge>
                ) : (
                  <Badge variant="warning">
                    <AlertTriangle className="h-3 w-3" /> {t.statuses.warning}
                  </Badge>
                ),
            },
          ]}
        />
      </Card>
    </div>
  );
};

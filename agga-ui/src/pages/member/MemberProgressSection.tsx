import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Lock,
} from 'lucide-react';
import {
  Badge,
  Card,
  CardHeader,
  EmptyState,
  ProgressBar,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import type { MemberPermissions, Project } from '../../types/agga';

interface MemberProgressSectionProps {
  project: Project;
  permissions: MemberPermissions;
}

export const MemberProgressSection: React.FC<MemberProgressSectionProps> = ({
  project,
  permissions,
}) => {
  const { t, localize } = useLanguage();
  const { currentUser } = usePrototypeSession();
  const { phases, tasks, releaseNotes } = useWorkspaceData();
  const mp = t.member.progress;

  /* Strictly enforce canViewProgress permission */
  if (!permissions.canViewProgress) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{mp.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">{mp.subtitle}</p>
        </div>
        <EmptyState
          icon={<Lock className="h-7 w-7" />}
          title={mp.restrictedTitle}
          description={mp.restrictedDesc}
        />
      </div>
    );
  }

  const pPhases = phases.filter((ph) => ph.projectId === project.id);
  const myOverdueTasks = tasks.filter(
    (tk) =>
      tk.projectId === project.id &&
      tk.assigneeId === currentUser.id &&
      tk.isOverdue
  );
  const pNotes = releaseNotes.filter((rn) => rn.projectId === project.id);

  const overallProgress =
    pPhases.length > 0
      ? Math.round(pPhases.reduce((acc, ph) => acc + ph.progress, 0) / pPhases.length)
      : project.progress;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{mp.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{mp.subtitle}</p>
      </div>

      {/* Overall & Timeline Phases Progress (Read-only) */}
      <Card>
        <CardHeader
          title={mp.phasesTitle}
          action={<Badge variant="cyan">{overallProgress}%</Badge>}
        />
        <div className="space-y-4">
          {pPhases.length === 0 ? (
            <ProgressBar label={localize(project.name)} value={overallProgress} />
          ) : (
            pPhases.map((ph) => (
              <div
                key={ph.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    {localize(ph.name)}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--text-muted)]">
                      {ph.startDate} → {ph.endDate}
                    </span>
                    <Badge variant={ph.status === 'completed' ? 'success' : 'brand'} dot>
                      {t.statuses[ph.status]}
                    </Badge>
                  </div>
                </div>
                <ProgressBar
                  value={ph.progress}
                  tone={ph.status === 'completed' ? 'success' : 'brand'}
                  size="sm"
                />
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Personal Overdue Tasks */}
      <Card>
        <CardHeader title={mp.myOverdueTitle} />
        {myOverdueTasks.length === 0 ? (
          <div className="flex items-center gap-2 text-xs text-[var(--status-success)]">
            <CheckCircle2 className="h-4 w-4" />
            <span>{t.pm.overview.noOverdue}</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {myOverdueTasks.map((tk) => (
              <div
                key={tk.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]/40 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {localize(tk.title)}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {t.common.dueDate}: {tk.dueDate}
                  </p>
                </div>
                <Badge variant="danger">
                  <AlertTriangle className="h-3 w-3" /> {t.statuses.overdue}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Published Release Notes (Read-only for Member) */}
      <Card>
        <CardHeader title={mp.releaseNotesTitle} />
        {pNotes.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">{mp.noReleaseNotes}</p>
        ) : (
          <div className="space-y-4">
            {pNotes.map((note) => (
              <div
                key={note.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      {localize(note.title)}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">{localize(note.period)}</p>
                  </div>
                  <Badge variant="cyan">{note.generatedAt}</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                      <span>{t.pm.reportsAi.highlightsTitle}</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {note.highlights.map((h, idx) => (
                        <li key={idx}>• {localize(h)}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-[var(--status-warning)]" />
                      <span>{t.pm.reportsAi.tipsTitle}</span>
                    </p>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {note.tips.map((tip, idx) => (
                        <li key={idx}>• {localize(tip)}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Copy,
  FolderKanban,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  Modal,
  ProgressBar,
  Select,
  Switch,
  Tabs,
  Textarea,
} from '../../components/ui';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type { MemberPermissions, PhaseStatus, Project } from '../../types/agga';

interface PMProjectTeamsSectionProps {
  project: Project;
}

export const PMProjectTeamsSection: React.FC<PMProjectTeamsSectionProps> = ({ project }) => {
  const { t, lang, localize } = useLanguage();
  const {
    users,
    teams,
    teamMembers,
    updateProject,
    deleteProject,
    updateTeamInvite,
    addTeamMember,
    removeTeamMember,
    updateMemberPermissions,
    getUserById,
  } = usePrototypeSession();
  const { phases, addPhase, updatePhaseStatus, deletePhase } = useWorkspaceData();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const pt = t.pm.projectTeams;
  const [activeTab, setActiveTab] = useState('project');

  /* Project edit form state */
  const [projName, setProjName] = useState(localize(project.name));
  const [projDesc, setProjDesc] = useState(localize(project.description));
  const [projStart, setProjStart] = useState(project.startDate);
  const [projEnd, setProjEnd] = useState(project.endDate);
  const [projStatus, setProjStatus] = useState<Project['status']>(project.status);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    setProjName(project.name[lang]);
    setProjDesc(project.description[lang]);
    setProjStart(project.startDate);
    setProjEnd(project.endDate);
    setProjStatus(project.status);
  }, [project.id, lang]);

  /* Phase modal state */
  const [phaseModalOpen, setPhaseModalOpen] = useState(false);
  const [phaseName, setPhaseName] = useState('');
  const [phaseStart, setPhaseStart] = useState('2026-12-01');
  const [phaseEnd, setPhaseEnd] = useState('2027-01-15');
  const [phaseProgress, setPhaseProgress] = useState(0);

  /* Add Member modal state */
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [roleInTeam, setRoleInTeam] = useState('');

  const team = teams.find((tm) => tm.id === project.teamId);
  const members = teamMembers.filter((tm) => tm.teamId === project.teamId);
  const pPhases = phases.filter((ph) => ph.projectId === project.id);

  const availableUsersToAdd = users.filter(
    (u) =>
      u.platformRole === 'user' &&
      u.status === 'active' &&
      !members.some((m) => m.userId === u.id)
  );

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName.trim()) return;
    updateProject(project.id, {
      name: { ar: projName.trim(), en: projName.trim() },
      description: { ar: projDesc.trim(), en: projDesc.trim() },
      startDate: projStart,
      endDate: projEnd,
      status: projStatus,
    });
    showToast(pt.projectSavedToast, 'success');
  };

  const handleAddPhase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phaseName.trim()) return;
    addPhase(project.id, phaseName.trim(), phaseStart, phaseEnd, phaseProgress);
    setPhaseName('');
    setPhaseProgress(0);
    setPhaseModalOpen(false);
    showToast(pt.phaseAddedToast, 'success');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!team || !selectedUserId) return;
    addTeamMember(team.id, selectedUserId, roleInTeam.trim());
    setSelectedUserId('');
    setRoleInTeam('');
    setMemberModalOpen(false);
    showToast(pt.memberAddedToast, 'success');
  };

  const permissionDefs: { key: keyof MemberPermissions; label: string }[] = [
    { key: 'canUploadAssets', label: pt.permUpload },
    { key: 'canCreateVersions', label: pt.permVersions },
    { key: 'canEditTaskStatus', label: pt.permTasks },
    { key: 'canComment', label: pt.permComment },
    { key: 'canViewProgress', label: pt.permProgress },
    { key: 'canDeleteAssets', label: pt.permDelete },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{pt.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{pt.subtitle}</p>
      </div>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        items={[
          { id: 'project', label: pt.tabProject, icon: <FolderKanban className="h-4 w-4" /> },
          {
            id: 'team',
            label: pt.tabTeam,
            icon: <Users className="h-4 w-4" />,
            badge: members.length,
          },
          {
            id: 'permissions',
            label: pt.tabPermissions,
            icon: <ShieldCheck className="h-4 w-4" />,
          },
        ]}
      />

      {/* TAB 1: Project Details & Timeline Phases */}
      {activeTab === 'project' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-5">
            <CardHeader title={pt.projectDetailsTitle} />
            <form onSubmit={handleSaveProject} className="space-y-4">
              <Input
                label={pt.projectNameLabel}
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
              />
              <Textarea
                rows={3}
                label={pt.projectDescLabel}
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="date"
                  label={pt.startDateLabel}
                  value={projStart}
                  onChange={(e) => setProjStart(e.target.value)}
                />
                <Input
                  type="date"
                  label={pt.endDateLabel}
                  value={projEnd}
                  onChange={(e) => setProjEnd(e.target.value)}
                />
              </div>
              <Select
                label={pt.statusLabel}
                value={projStatus}
                onChange={(e) => setProjStatus(e.target.value as Project['status'])}
                options={[
                  { value: 'active', label: t.statuses.active },
                  { value: 'completed', label: t.statuses.completed },
                  { value: 'under_review', label: t.statuses.under_review },
                ]}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Button type="submit" variant="primary">
                  {pt.saveProjectBtn}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  {pt.deleteProjectBtn}
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader
              title={pt.phasesTitle}
              action={
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<Plus className="h-4 w-4" />}
                  onClick={() => setPhaseModalOpen(true)}
                >
                  {pt.addPhaseBtn}
                </Button>
              }
            />
            <div className="space-y-3.5">
              {pPhases.map((phase) => (
                <div
                  key={phase.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">
                        {localize(phase.name)}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>
                          {phase.startDate} → {phase.endDate}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={phase.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as PhaseStatus;
                          const nextProgress =
                            nextStatus === 'completed'
                              ? 100
                              : nextStatus === 'upcoming'
                              ? 0
                              : Math.max(25, Math.min(90, phase.progress || 50));
                          updatePhaseStatus(phase.id, nextStatus, nextProgress);
                          showToast(pt.phaseUpdatedToast, 'info');
                        }}
                        className="h-8 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
                      >
                        <option value="upcoming">{t.statuses.upcoming}</option>
                        <option value="in_progress">{t.statuses.in_progress}</option>
                        <option value="completed">{t.statuses.completed}</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          deletePhase(phase.id);
                          showToast(pt.phaseDeletedToast, 'info');
                        }}
                        className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <ProgressBar
                    value={phase.progress}
                    tone={phase.status === 'completed' ? 'success' : 'brand'}
                    size="sm"
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: Team, Invite Code & Members */}
      {activeTab === 'team' && team && (
        <div className="space-y-6">
          <Card>
            <CardHeader
              title={pt.teamCardTitle}
              subtitle={`${localize(team.name)} — ${localize(team.description)}`}
            />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="space-y-1">
                <p className="text-xs text-[var(--text-muted)]">{pt.inviteLinkLabel}</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono font-bold text-[var(--brand-primary)] bg-[var(--brand-primary-soft)] px-3 py-1 rounded-lg">
                    {team.inviteCode}
                  </code>
                  <Badge variant={team.inviteActive ? 'success' : 'neutral'} dot>
                    {team.inviteActive ? t.statuses.active : t.statuses.suspended}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Copy className="h-3.5 w-3.5" />}
                  onClick={() => {
                    navigator.clipboard?.writeText(team.inviteCode).catch(() => {});
                    showToast(pt.inviteCopiedToast, 'success');
                  }}
                >
                  {pt.copyInviteBtn}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                  onClick={() => {
                    updateTeamInvite(team.id, { regenerate: true });
                    showToast(pt.inviteRegeneratedToast, 'info');
                  }}
                >
                  {pt.regenerateBtn}
                </Button>
                <Switch
                  checked={team.inviteActive}
                  onChange={(checked) => updateTeamInvite(team.id, { inviteActive: checked })}
                  label={pt.inviteActiveLabel}
                />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title={pt.membersTitle}
              action={
                <Button
                  size="sm"
                  variant="primary"
                  leftIcon={<UserPlus className="h-4 w-4" />}
                  disabled={availableUsersToAdd.length === 0}
                  onClick={() => {
                    setSelectedUserId(availableUsersToAdd[0]?.id ?? '');
                    setMemberModalOpen(true);
                  }}
                >
                  {pt.addMemberBtn}
                </Button>
              }
            />
            <div className="divide-y divide-[var(--border-subtle)]">
              {members.map((member) => {
                const user = getUserById(member.userId);
                if (!user) return null;
                const isPm = member.projectRole === 'project_manager';
                return (
                  <div
                    key={member.id}
                    className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar initials={user.initials} color={user.avatarColor} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                          {localize(user.fullName)}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] truncate">
                          {localize(member.roleInTeam)} • {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Badge variant={isPm ? 'brand' : 'cyan'} dot>
                        {t.roles[member.projectRole]}
                      </Badge>
                      {!isPm && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="!text-[var(--status-danger)]"
                          onClick={() => {
                            removeTeamMember(member.id);
                            showToast(pt.memberRemovedToast, 'info');
                          }}
                        >
                          {pt.removeMemberBtn}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: Member RBAC Permissions */}
      {activeTab === 'permissions' && (
        <Card>
          <CardHeader title={pt.permissionsTitle} subtitle={pt.permissionsSubtitle} />
          <div className="space-y-4">
            {members.map((member) => {
              const user = getUserById(member.userId);
              if (!user) return null;
              const isPm = member.projectRole === 'project_manager';
              return (
                <div
                  key={member.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={user.initials} color={user.avatarColor} size="sm" />
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {localize(user.fullName)}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {localize(member.roleInTeam)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={isPm ? 'brand' : 'cyan'} dot>
                      {t.roles[member.projectRole]}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)]">
                    {permissionDefs.map((perm) => (
                      <div
                        key={perm.key}
                        className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
                      >
                        <span className="text-xs font-medium text-[var(--text-primary)]">
                          {perm.label}
                        </span>
                        <Switch
                          checked={member.permissions[perm.key]}
                          disabled={isPm}
                          onChange={(checked) => {
                            updateMemberPermissions(member.id, { [perm.key]: checked });
                            showToast(pt.permUpdatedToast, 'success');
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Add Phase Modal */}
      <Modal
        open={phaseModalOpen}
        onClose={() => setPhaseModalOpen(false)}
        title={pt.addPhaseBtn}
        footer={
          <>
            <Button variant="ghost" onClick={() => setPhaseModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleAddPhase}>
              {t.common.create}
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddPhase} className="space-y-4">
          <Input
            label={pt.phaseNameLabel}
            value={phaseName}
            onChange={(e) => setPhaseName(e.target.value)}
            placeholder={pt.phaseNamePlaceholder}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              type="date"
              label={pt.startDateLabel}
              value={phaseStart}
              onChange={(e) => setPhaseStart(e.target.value)}
            />
            <Input
              type="date"
              label={pt.endDateLabel}
              value={phaseEnd}
              onChange={(e) => setPhaseEnd(e.target.value)}
            />
          </div>
          <Input
            type="number"
            min={0}
            max={100}
            label={pt.phaseProgressLabel}
            value={phaseProgress}
            onChange={(e) => setPhaseProgress(Number(e.target.value))}
          />
        </form>
      </Modal>

      {/* Add Member Modal */}
      <Modal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title={pt.addMemberBtn}
        footer={
          <>
            <Button variant="ghost" onClick={() => setMemberModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button variant="primary" onClick={handleAddMember}>
              {t.common.confirm}
            </Button>
          </>
        }
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <Select
            label={pt.memberNameLabel}
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            options={availableUsersToAdd.map((u) => ({
              value: u.id,
              label: `${localize(u.fullName)} (${u.email})`,
            }))}
          />
          <Input
            label={pt.roleInTeamLabel}
            value={roleInTeam}
            onChange={(e) => setRoleInTeam(e.target.value)}
            placeholder={pt.roleInTeamPlaceholder}
          />
        </form>
      </Modal>

      {/* Delete Project Confirmation Modal */}
      <Modal
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        title={pt.deleteProjectConfirmTitle}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteProject(project.id);
                setDeleteConfirmOpen(false);
                navigate('/projects');
              }}
            >
              {pt.deleteProjectBtn}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {pt.deleteProjectConfirmBody}
        </p>
      </Modal>
    </div>
  );
};

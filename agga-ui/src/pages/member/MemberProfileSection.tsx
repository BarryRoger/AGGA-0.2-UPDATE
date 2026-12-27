import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, FolderKanban, Lock } from 'lucide-react';
import { Avatar, Badge, Button, Card, CardHeader, Input } from '../../components/ui';
import { LanguageToggle } from '../../components/layout/LanguageToggle';
import { ThemeToggle } from '../../components/layout/ThemeToggle';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useToast } from '../../context/ToastContext';
import type { MemberPermissions, Project } from '../../types/agga';

interface MemberProfileSectionProps {
  project: Project;
  permissions: MemberPermissions;
}

export const MemberProfileSection: React.FC<MemberProfileSectionProps> = ({
  project,
  permissions,
}) => {
  const { t, lang, localize } = useLanguage();
  const { currentUser, userProjects, updateUserProfile, selectProject } =
    usePrototypeSession();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const pf = t.pm.profile;

  const [fullName, setFullName] = useState(localize(currentUser.fullName));
  const [email, setEmail] = useState(currentUser.email);
  const [specialty, setSpecialty] = useState(localize(currentUser.specialty));

  useEffect(() => {
    setFullName(currentUser.fullName[lang]);
    setEmail(currentUser.email);
    setSpecialty(currentUser.specialty[lang]);
  }, [currentUser.id, lang]);

  const permissionDefs: { key: keyof MemberPermissions; label: string }[] = [
    { key: 'canUploadAssets', label: t.pm.projectTeams.permUpload },
    { key: 'canCreateVersions', label: t.pm.projectTeams.permVersions },
    { key: 'canEditTaskStatus', label: t.pm.projectTeams.permTasks },
    { key: 'canComment', label: t.pm.projectTeams.permComment },
    { key: 'canViewProgress', label: t.pm.projectTeams.permProgress },
    { key: 'canDeleteAssets', label: t.pm.projectTeams.permDelete },
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    updateUserProfile(currentUser.id, {
      fullName: fullName.trim(),
      email: email.trim(),
      specialty: specialty.trim(),
    });
    showToast(pf.savedToast, 'success');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.member.profile.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{t.member.profile.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <div className="flex items-center gap-4 mb-6">
            <Avatar
              initials={currentUser.initials}
              color={currentUser.avatarColor}
              size="lg"
            />
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {localize(currentUser.fullName)}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{currentUser.email}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <Input
              label={pf.fullNameLabel}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <Input
              type="email"
              label={pf.emailLabel}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label={pf.specialtyLabel}
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
            />
            <Button type="submit" variant="primary">
              {pf.saveProfileBtn}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          {/* Read-only Permissions Summary */}
          <Card>
            <CardHeader
              title={t.member.profile.currentPermissionsTitle}
              subtitle={localize(project.name)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {permissionDefs.map((p) => {
                const granted = permissions[p.key];
                return (
                  <div
                    key={p.key}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                  >
                    <span className="text-[var(--text-primary)]">{p.label}</span>
                    {granted ? (
                      <CheckCircle2 className="h-4 w-4 text-[var(--status-success)] shrink-0" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader title={pf.displayPrefsTitle} />
            <div className="flex flex-wrap gap-3">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </Card>

          <Card>
            <CardHeader
              title={pf.myRolesTitle}
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<FolderKanban className="h-3.5 w-3.5" />}
                  onClick={() => navigate('/projects')}
                >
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
                  className="w-full flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 hover:border-[var(--brand-primary)] transition-colors cursor-pointer text-start"
                >
                  <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                    {localize(proj.name)}
                  </span>
                  <Badge variant={role === 'project_manager' ? 'brand' : 'cyan'} dot>
                    {t.roles[role]}
                  </Badge>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

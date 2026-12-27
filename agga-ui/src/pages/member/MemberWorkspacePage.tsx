import React, { useEffect, useMemo } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { WorkspaceShell } from '../../components/layout/WorkspaceShell';
import { getMemberNavItems } from '../../components/layout/navigationConfig';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import type { MemberPermissions } from '../../types/agga';
import { MemberDashboardSection } from './MemberDashboardSection';
import { MemberTasksSection } from './MemberTasksSection';
import { MemberAssetsHubSection } from './MemberAssetsHubSection';
import { MemberDiscussionsActivitySection } from './MemberDiscussionsActivitySection';
import { MemberProgressSection } from './MemberProgressSection';
import { MemberProfileSection } from './MemberProfileSection';

const VALID_SECTIONS = [
  'dashboard',
  'my-tasks',
  'assets-hub',
  'discussions-activity',
  'progress',
  'profile',
] as const;

const DEFAULT_MEMBER_PERMISSIONS: MemberPermissions = {
  canUploadAssets: false,
  canCreateVersions: false,
  canEditTaskStatus: false,
  canComment: false,
  canViewProgress: true,
  canDeleteAssets: false,
};

export const MemberWorkspacePage: React.FC = () => {
  const { t, localize } = useLanguage();
  const { projects, currentUser, selectProject, getMembership, logout } =
    usePrototypeSession();
  const { tasks } = useWorkspaceData();
  const { showToast } = useToast();
  const { projectId, section } = useParams();
  const navigate = useNavigate();

  const project = projects.find((p) => p.id === projectId);

  const activeNavId =
    section && (VALID_SECTIONS as readonly string[]).includes(section)
      ? section
      : 'dashboard';

  /* Resolve LIVE member permissions from teamMembers so any PM RBAC change reflects immediately */
  const membership = project ? getMembership(currentUser.id, project.id) : undefined;
  const permissions: MemberPermissions =
    membership?.permissions ?? DEFAULT_MEMBER_PERMISSIONS;

  useEffect(() => {
    if (project && project.status !== 'suspended' && membership?.projectRole === 'project_member') {
      selectProject(project.id);
    }
  }, [project?.id, project?.status, membership?.projectRole]);

  const navItems = useMemo(() => {
    const base = getMemberNavItems(t.nav.member);
    if (!project) return base;
    const myTaskCount = tasks.filter(
      (tk) => tk.projectId === project.id && tk.assigneeId === currentUser.id
    ).length;
    return base.map((item) =>
      item.id === 'my-tasks' ? { ...item, badge: myTaskCount } : item
    );
  }, [t.nav.member, project, tasks, currentUser.id]);

  if (!project || project.status === 'suspended' || !membership) {
    return <Navigate to="/projects" replace />;
  }

  if (membership.projectRole === 'project_manager') {
    return <Navigate to={`/pm/${project.id}`} replace />;
  }

  const handleSelectNav = (nextId: string) => {
    navigate(
      nextId === 'dashboard'
        ? `/member/${project.id}`
        : `/member/${project.id}/${nextId}`
    );
  };

  const handleLogout = () => {
    logout();
    showToast(t.common.signedOutToast, 'info');
    navigate('/login', { replace: true });
  };

  return (
    <WorkspaceShell
      navItems={navItems}
      activeNavId={activeNavId}
      onSelectNav={handleSelectNav}
      roleLabel={t.roles.project_member}
      roleVariant="cyan"
      contextTitle={localize(project.name)}
      contextSubtitle={localize(project.description)}
      onSwitchProject={() => navigate('/projects')}
      onLogout={handleLogout}
      user={currentUser}
    >
      {activeNavId === 'dashboard' && (
        <MemberDashboardSection
          project={project}
          permissions={permissions}
          onNavigateSection={handleSelectNav}
        />
      )}
      {activeNavId === 'my-tasks' && (
        <MemberTasksSection project={project} permissions={permissions} />
      )}
      {activeNavId === 'assets-hub' && (
        <MemberAssetsHubSection project={project} permissions={permissions} />
      )}
      {activeNavId === 'discussions-activity' && (
        <MemberDiscussionsActivitySection project={project} permissions={permissions} />
      )}
      {activeNavId === 'progress' && (
        <MemberProgressSection project={project} permissions={permissions} />
      )}
      {activeNavId === 'profile' && (
        <MemberProfileSection project={project} permissions={permissions} />
      )}
    </WorkspaceShell>
  );
};

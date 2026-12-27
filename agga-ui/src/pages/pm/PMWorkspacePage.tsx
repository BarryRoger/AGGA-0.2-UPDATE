import React, { useEffect, useMemo } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { WorkspaceShell } from '../../components/layout/WorkspaceShell';
import { getPMNavItems } from '../../components/layout/navigationConfig';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useWorkspaceData } from '../../context/WorkspaceDataContext';
import { useToast } from '../../context/ToastContext';
import { PMDashboardSection } from './PMDashboardSection';
import { PMProjectTeamsSection } from './PMProjectTeamsSection';
import { PMTasksSection } from './PMTasksSection';
import { PMAssetsHubSection } from './PMAssetsHubSection';
import { PMDiscussionsActivitySection } from './PMDiscussionsActivitySection';
import { PMReportsAISection } from './PMReportsAISection';
import { PMProfileSection } from './PMProfileSection';

const VALID_SECTIONS = [
  'dashboard',
  'project-teams',
  'tasks',
  'assets-hub',
  'discussions-activity',
  'reports-ai',
  'profile',
] as const;

export const PMWorkspacePage: React.FC = () => {
  const { t, localize } = useLanguage();
  const { projects, currentUser, selectProject, getMembership, logout } = usePrototypeSession();
  const { tasks, assets } = useWorkspaceData();
  const { showToast } = useToast();
  const { projectId, section } = useParams();
  const navigate = useNavigate();

  const project = projects.find((p) => p.id === projectId);
  const membership = project ? getMembership(currentUser.id, project.id) : undefined;

  const activeNavId =
    section && (VALID_SECTIONS as readonly string[]).includes(section)
      ? section
      : 'dashboard';

  useEffect(() => {
    if (project && project.status !== 'suspended' && membership?.projectRole === 'project_manager') {
      selectProject(project.id);
    }
  }, [project?.id, project?.status, membership?.projectRole]);

  const navItems = useMemo(() => {
    const base = getPMNavItems(t.nav.pm);
    if (!project) return base;
    const taskCount = tasks.filter((tk) => tk.projectId === project.id).length;
    const assetCount = assets.filter((a) => a.projectId === project.id).length;
    return base.map((item) => {
      if (item.id === 'tasks') return { ...item, badge: taskCount };
      if (item.id === 'assets-hub') return { ...item, badge: assetCount };
      return item;
    });
  }, [t.nav.pm, project, tasks, assets]);

  if (!project || project.status === 'suspended' || !membership) {
    return <Navigate to="/projects" replace />;
  }

  if (membership.projectRole !== 'project_manager') {
    return <Navigate to={`/member/${project.id}`} replace />;
  }

  const handleSelectNav = (nextId: string) => {
    navigate(
      nextId === 'dashboard'
        ? `/pm/${project.id}`
        : `/pm/${project.id}/${nextId}`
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
      roleLabel={t.roles.project_manager}
      roleVariant="brand"
      contextTitle={localize(project.name)}
      contextSubtitle={localize(project.description)}
      onSwitchProject={() => navigate('/projects')}
      onLogout={handleLogout}
      user={currentUser}
    >
      {activeNavId === 'dashboard' && (
        <PMDashboardSection project={project} onNavigateSection={handleSelectNav} />
      )}
      {activeNavId === 'project-teams' && <PMProjectTeamsSection project={project} />}
      {activeNavId === 'tasks' && <PMTasksSection project={project} />}
      {activeNavId === 'assets-hub' && <PMAssetsHubSection project={project} />}
      {activeNavId === 'discussions-activity' && (
        <PMDiscussionsActivitySection project={project} />
      )}
      {activeNavId === 'reports-ai' && <PMReportsAISection project={project} />}
      {activeNavId === 'profile' && <PMProfileSection />}
    </WorkspaceShell>
  );
};

import React, { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { WorkspaceShell } from '../../components/layout/WorkspaceShell';
import { getAdminNavItems } from '../../components/layout/navigationConfig';
import { useLanguage } from '../../context/LanguageContext';
import { usePrototypeSession } from '../../context/PrototypeSessionContext';
import { useToast } from '../../context/ToastContext';
import { AdminDashboardSection } from './AdminDashboardSection';
import { AdminUsersSection } from './AdminUsersSection';
import { AdminRolesSection } from './AdminRolesSection';
import { AdminProjectsSection } from './AdminProjectsSection';
import { AdminStatisticsSection } from './AdminStatisticsSection';

/* Strictly limited to the 5 approved System Administrator sections */
const VALID_SECTIONS = ['dashboard', 'users', 'roles', 'projects', 'statistics'] as const;

export const AdminWorkspacePage: React.FC = () => {
  const { t } = useLanguage();
  const { users, projects, currentUser, logout } = usePrototypeSession();
  const { showToast } = useToast();
  const { section } = useParams();
  const navigate = useNavigate();

  const activeNavId =
    section && (VALID_SECTIONS as readonly string[]).includes(section)
      ? section
      : 'dashboard';

  const adminUser =
    currentUser.platformRole === 'system_admin'
      ? currentUser
      : users.find((u) => u.platformRole === 'system_admin') ?? currentUser;

  const navItems = useMemo(() => {
    const base = getAdminNavItems(t.nav.admin);
    return base.map((item) => {
      if (item.id === 'users') return { ...item, badge: users.length };
      if (item.id === 'projects') return { ...item, badge: projects.length };
      return item;
    });
  }, [t.nav.admin, users.length, projects.length]);

  const handleSelectNav = (nextId: string) => {
    navigate(nextId === 'dashboard' ? '/admin' : `/admin/${nextId}`);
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
      roleLabel={t.roles.system_admin}
      roleVariant="neutral"
      contextTitle={t.admin.platformContextTitle}
      contextSubtitle={t.admin.platformContextSubtitle}
      onLogout={handleLogout}
      user={adminUser}
    >
      {activeNavId === 'dashboard' && (
        <AdminDashboardSection onNavigateSection={handleSelectNav} />
      )}
      {activeNavId === 'users' && <AdminUsersSection />}
      {activeNavId === 'roles' && <AdminRolesSection />}
      {activeNavId === 'projects' && <AdminProjectsSection />}
      {activeNavId === 'statistics' && <AdminStatisticsSection />}
    </WorkspaceShell>
  );
};

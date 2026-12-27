import {
  BarChart3,
  CheckSquare,
  FolderKanban,
  Layers,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UserCircle,
  Users,
} from 'lucide-react';
import type { WorkspaceNavItem } from './WorkspaceShell';
import type { TranslationDictionary } from '../../i18n/ar';

type NavTranslations = TranslationDictionary['nav'] | {
  pm: Record<keyof TranslationDictionary['nav']['pm'], string>;
  member: Record<keyof TranslationDictionary['nav']['member'], string>;
  admin: Record<keyof TranslationDictionary['nav']['admin'], string>;
};

export function getPMNavItems(nav: NavTranslations['pm']): WorkspaceNavItem[] {
  return [
    { id: 'dashboard', label: nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'project-teams', label: nav.projectTeams, icon: <FolderKanban className="h-4 w-4" /> },
    { id: 'tasks', label: nav.tasks, icon: <CheckSquare className="h-4 w-4" />, badge: 4 },
    { id: 'assets-hub', label: nav.assetsHub, icon: <Layers className="h-4 w-4" />, badge: 4 },
    { id: 'discussions-activity', label: nav.discussionsActivity, icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'reports-ai', label: nav.reportsAi, icon: <Sparkles className="h-4 w-4" /> },
    { id: 'profile', label: nav.profile, icon: <UserCircle className="h-4 w-4" /> },
  ];
}

export function getMemberNavItems(nav: NavTranslations['member']): WorkspaceNavItem[] {
  return [
    { id: 'dashboard', label: nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'my-tasks', label: nav.myTasks, icon: <CheckSquare className="h-4 w-4" />, badge: 2 },
    { id: 'assets-hub', label: nav.assetsHub, icon: <Layers className="h-4 w-4" /> },
    { id: 'discussions-activity', label: nav.discussionsActivity, icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'progress', label: nav.progress, icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'profile', label: nav.profile, icon: <UserCircle className="h-4 w-4" /> },
  ];
}

/* Strictly limited to Overview, Users, Roles & Permissions, Projects Review, Platform Statistics */
export function getAdminNavItems(nav: NavTranslations['admin']): WorkspaceNavItem[] {
  return [
    { id: 'dashboard', label: nav.dashboard, icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'users', label: nav.users, icon: <Users className="h-4 w-4" />, badge: 7 },
    { id: 'roles', label: nav.roles, icon: <ShieldCheck className="h-4 w-4" /> },
    { id: 'projects', label: nav.projects, icon: <FolderKanban className="h-4 w-4" />, badge: 3 },
    { id: 'statistics', label: nav.statistics, icon: <BarChart3 className="h-4 w-4" /> },
  ];
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  AccountStatus,
  MemberPermissions,
  Project,
  ProjectRole,
  RoleDefinition,
  Team,
  TeamMember,
  User,
} from '../types/agga';
import {
  DEMO_PLATFORM_ROLES,
  DEMO_PROJECTS,
  DEMO_TEAM_MEMBERS,
  DEMO_TEAMS,
  DEMO_USERS,
} from '../data/mockData';
import { authService } from '../services/authService';
import { projectService } from '../services/projectService';
import { adminService } from '../services/adminService';
import { ApiError } from '../services/apiClient';

export interface CreateProjectInput {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  iconKey: Project['iconKey'];
  accentColor: string;
}

interface PrototypeSessionValue {
  authReady: boolean;
  users: User[];
  isAuthenticated: boolean;
  currentUser: User;
  projects: Project[];
  teams: Team[];
  teamMembers: TeamMember[];
  platformRoles: RoleDefinition[];
  activeProjectId: string;
  activeProject: Project | undefined;
  activeProjectRole: ProjectRole | null;
  activeMemberPermissions: MemberPermissions | null;
  userProjects: { project: Project; role: ProjectRole }[];
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: true; user: User } | { ok: false; code?: string; message: string }>;
  loginAsUser: (userId: string) => void;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  selectProject: (projectId: string) => void;
  createProject: (input: CreateProjectInput) => Promise<Project>;
  updateProject: (projectId: string, patch: Partial<Project>) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  updateTeamInvite: (
    teamId: string,
    patch: { inviteActive?: boolean; regenerate?: boolean }
  ) => Promise<void>;
  addTeamMember: (teamId: string, userId: string, roleInTeam: string) => Promise<void>;
  removeTeamMember: (teamMemberId: string) => Promise<void>;
  updateMemberPermissions: (
    teamMemberId: string,
    patch: Partial<MemberPermissions>
  ) => Promise<void>;
  updateUserProfile: (
    userId: string,
    patch: { fullName?: string; email?: string; specialty?: string }
  ) => Promise<void>;
  updateUserStatus: (userId: string, status: AccountStatus) => Promise<void>;
  toggleRolePermission: (roleId: string, permissionId: string) => Promise<void>;
  joinProjectByInvite: (
    rawCode: string
  ) => Promise<{ ok: true; project: Project } | { ok: false; reason: 'invalid' | 'already_joined' }>;
  getUserById: (userId: string) => User | undefined;
  getMembership: (userId: string, projectId: string) => TeamMember | undefined;
}

const PrototypeSessionContext = createContext<PrototypeSessionValue | null>(null);

export const PrototypeSessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [users, setUsers] = useState<User[]>(DEMO_USERS);
  const [authenticatedUser, setAuthenticatedUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>(DEMO_PROJECTS);
  const [teams, setTeams] = useState<Team[]>(DEMO_TEAMS);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(DEMO_TEAM_MEMBERS);
  const [platformRoles, setPlatformRoles] = useState<RoleDefinition[]>(DEMO_PLATFORM_ROLES);
  const [activeProjectId, setActiveProjectId] = useState<string>('proj-game-assets');

  const isAuthenticated = Boolean(authenticatedUser);
  const currentUser = authenticatedUser ?? users[0];

  const loadSessionData = useCallback(async (user: User) => {
    try {
      if (user.platformRole === 'system_admin') {
        const overview = await adminService.getOverview();
        setUsers(overview.users);
        setProjects(overview.projects);
        setPlatformRoles(overview.roles);
      } else {
        const [projPayload, directoryUsers] = await Promise.all([
          projectService.listProjects(),
          authService.getDirectoryUsers(),
        ]);
        setProjects(projPayload.projects);
        setTeams(projPayload.teams);
        setTeamMembers(projPayload.teamMembers);
        // Ensure current user is included in users directory
        const mergedUsers = directoryUsers.some((u) => u.id === user.id)
          ? directoryUsers
          : [user, ...directoryUsers];
        setUsers(mergedUsers);
        if (projPayload.projects.length > 0) {
          setActiveProjectId((prev) =>
            projPayload.projects.some((p) => p.id === prev) ? prev : projPayload.projects[0].id
          );
        }
      }
    } catch {
      // Keep existing state if backend is temporarily unreachable
    }
  }, []);

  /* Restore session silently on mount via HttpOnly Refresh Cookie */
  useEffect(() => {
    let active = true;
    (async () => {
      const refreshed = await authService.refreshSession();
      if (!active) return;
      if (refreshed?.user) {
        setAuthenticatedUser(refreshed.user);
        await loadSessionData(refreshed.user);
      }
      if (active) setAuthReady(true);
    })();
    return () => {
      active = false;
    };
  }, [loadSessionData]);

  const getUserById = useCallback(
    (userId: string) => users.find((u) => u.id === userId),
    [users]
  );

  const getMembership = useCallback(
    (userId: string, projectId: string) => {
      const project = projects.find((p) => p.id === projectId);
      if (!project) return undefined;
      return teamMembers.find((tm) => tm.teamId === project.teamId && tm.userId === userId);
    },
    [projects, teamMembers]
  );

  const userProjects = useMemo(() => {
    if (currentUser.platformRole === 'system_admin') return [];
    const result: { project: Project; role: ProjectRole }[] = [];
    for (const project of projects) {
      const membership = teamMembers.find(
        (tm) => tm.teamId === project.teamId && tm.userId === currentUser.id
      );
      if (membership) {
        result.push({ project, role: membership.projectRole });
      }
    }
    return result;
  }, [currentUser, projects, teamMembers]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId),
    [projects, activeProjectId]
  );

  const activeMembership = useMemo(
    () => getMembership(currentUser.id, activeProjectId),
    [currentUser.id, activeProjectId, getMembership]
  );

  const loginWithCredentials: PrototypeSessionValue['loginWithCredentials'] = async (
    email,
    password
  ) => {
    try {
      const res = await authService.login(email, password);
      setAuthenticatedUser(res.user);
      await loadSessionData(res.user);
      return { ok: true, user: res.user };
    } catch (err) {
      if (err instanceof ApiError) {
        return { ok: false, code: err.code, message: err.message };
      }
      return { ok: false, message: 'Unable to connect to AGGA server.' };
    }
  };

  const loginAsUser = (userId: string) => {
    const found = users.find((u) => u.id === userId);
    if (found) setAuthenticatedUser(found);
  };

  const logout = async () => {
    await authService.logout();
    setAuthenticatedUser(null);
  };

  const refreshData = async () => {
    if (authenticatedUser) {
      await loadSessionData(authenticatedUser);
    }
  };

  const selectProject = (projectId: string) => setActiveProjectId(projectId);

  const createProject = async (input: CreateProjectInput): Promise<Project> => {
    const res = await projectService.createProject(input);
    setTeams((prev) => [res.team, ...prev]);
    setProjects((prev) => [res.project, ...prev]);
    setTeamMembers((prev) => [res.membership, ...prev]);
    setActiveProjectId(res.project.id);
    return res.project;
  };

  const updateProject = async (projectId: string, patch: Partial<Project>) => {
    if (currentUser.platformRole === 'system_admin' && patch.status) {
      const reason =
        typeof patch.suspensionReason === 'object' && patch.suspensionReason
          ? patch.suspensionReason.ar || patch.suspensionReason.en
          : undefined;
      const updated = await adminService.updateProjectStatus(projectId, patch.status, reason);
      setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
      return;
    }
    const updated = await projectService.updateProject(projectId, patch);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
  };

  const deleteProject = async (projectId: string) => {
    await projectService.deleteProject(projectId);
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  const updateTeamInvite = async (
    teamId: string,
    patch: { inviteActive?: boolean; regenerate?: boolean }
  ) => {
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;
    const updated = await projectService.updateTeamInvite(team.projectId, patch);
    setTeams((prev) => prev.map((t) => (t.id === teamId ? updated : t)));
  };

  const addTeamMember = async (teamId: string, userId: string, roleInTeam: string) => {
    const team = teams.find((t) => t.id === teamId);
    if (!team) return;
    const created = await projectService.addTeamMember(team.projectId, userId, roleInTeam);
    setTeamMembers((prev) => [...prev, created]);
  };

  const removeTeamMember = async (teamMemberId: string) => {
    const member = teamMembers.find((tm) => tm.id === teamMemberId);
    const team = member ? teams.find((t) => t.id === member.teamId) : undefined;
    if (!team) return;
    await projectService.removeTeamMember(team.projectId, teamMemberId);
    setTeamMembers((prev) => prev.filter((tm) => tm.id !== teamMemberId));
  };

  const updateMemberPermissions = async (
    teamMemberId: string,
    patch: Partial<MemberPermissions>
  ) => {
    const member = teamMembers.find((tm) => tm.id === teamMemberId);
    const team = member ? teams.find((t) => t.id === member.teamId) : undefined;
    if (!team) return;
    const updated = await projectService.updateMemberPermissions(
      team.projectId,
      teamMemberId,
      patch
    );
    setTeamMembers((prev) => prev.map((tm) => (tm.id === teamMemberId ? updated : tm)));
  };

  const updateUserProfile = async (
    userId: string,
    patch: { fullName?: string; email?: string; specialty?: string }
  ) => {
    const updated = await authService.updateProfile(patch);
    setAuthenticatedUser(updated);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  };

  const updateUserStatus = async (userId: string, status: AccountStatus) => {
    const updated = await adminService.updateUserStatus(userId, status);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  };

  const toggleRolePermission = async (roleId: string, permissionId: string) => {
    const updated = await adminService.toggleRolePermission(roleId, permissionId);
    setPlatformRoles((prev) => prev.map((r) => (r.id === roleId ? updated : r)));
  };

  const joinProjectByInvite = async (
    rawCode: string
  ): Promise<
    { ok: true; project: Project } | { ok: false; reason: 'invalid' | 'already_joined' }
  > => {
    try {
      const res = await projectService.joinByInvite(rawCode);
      setTeams((prev) => (prev.some((t) => t.id === res.team.id) ? prev : [...prev, res.team]));
      setProjects((prev) =>
        prev.some((p) => p.id === res.project.id) ? prev : [...prev, res.project]
      );
      setTeamMembers((prev) => [...prev, res.membership]);
      return { ok: true, project: res.project };
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        return { ok: false, reason: 'already_joined' };
      }
      return { ok: false, reason: 'invalid' };
    }
  };

  return (
    <PrototypeSessionContext.Provider
      value={{
        authReady,
        users,
        isAuthenticated,
        currentUser,
        projects,
        teams,
        teamMembers,
        platformRoles,
        activeProjectId,
        activeProject,
        activeProjectRole: activeMembership?.projectRole ?? null,
        activeMemberPermissions: activeMembership?.permissions ?? null,
        userProjects,
        loginWithCredentials,
        loginAsUser,
        logout,
        refreshData,
        selectProject,
        createProject,
        updateProject,
        deleteProject,
        updateTeamInvite,
        addTeamMember,
        removeTeamMember,
        updateMemberPermissions,
        updateUserProfile,
        updateUserStatus,
        toggleRolePermission,
        joinProjectByInvite,
        getUserById,
        getMembership,
      }}
    >
      {children}
    </PrototypeSessionContext.Provider>
  );
};

export function usePrototypeSession() {
  const ctx = useContext(PrototypeSessionContext);
  if (!ctx) throw new Error('usePrototypeSession must be used within PrototypeSessionProvider');
  return ctx;
}

import type { AccountStatus, Project, ProjectStatus, RoleDefinition, User } from '../types/agga';
import { apiRequest } from './apiClient';

export interface AdminOverviewPayload {
  stats: {
    totalUsers: number;
    activeUsers: number;
    suspendedUsers: number;
    pendingUsers: number;
    totalProjects: number;
    activeProjects: number;
    suspendedProjects: number;
    underReviewProjects: number;
    totalAssets: number;
    totalTasks: number;
  };
  users: User[];
  projects: Project[];
  roles: RoleDefinition[];
}

export const adminService = {
  async getOverview(): Promise<AdminOverviewPayload> {
    return apiRequest<AdminOverviewPayload>('/api/v1/admin/overview/');
  },

  async updateUserStatus(userId: string, status: AccountStatus): Promise<User> {
    return apiRequest<User>(`/api/v1/admin/users/${userId}/status/`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async toggleRolePermission(roleId: string, permissionId: string): Promise<RoleDefinition> {
    return apiRequest<RoleDefinition>(
      `/api/v1/admin/roles/${roleId}/permissions/${permissionId}/`,
      { method: 'PATCH' }
    );
  },

  async updateProjectStatus(
    projectId: string,
    status: ProjectStatus,
    suspensionReason?: string
  ): Promise<Project> {
    return apiRequest<Project>(`/api/v1/admin/projects/${projectId}/status/`, {
      method: 'PATCH',
      body: JSON.stringify({ status, suspensionReason }),
    });
  },
};

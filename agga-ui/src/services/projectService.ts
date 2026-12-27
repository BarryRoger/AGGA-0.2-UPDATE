import type {
  MemberPermissions,
  PhaseStatus,
  Project,
  ProjectPhase,
  Team,
  TeamMember,
} from '../types/agga';
import { apiRequest } from './apiClient';

export interface ProjectsPayload {
  projects: Project[];
  teams: Team[];
  teamMembers: TeamMember[];
}

export const projectService = {
  async listProjects(): Promise<ProjectsPayload> {
    return apiRequest<ProjectsPayload>('/api/v1/projects/');
  },

  async createProject(input: {
    name: string;
    description: string;
    startDate: string;
    endDate: string;
    iconKey: Project['iconKey'];
    accentColor: string;
  }): Promise<{ project: Project; team: Team; membership: TeamMember }> {
    return apiRequest('/api/v1/projects/', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async joinByInvite(
    inviteCode: string
  ): Promise<{ project: Project; team: Team; membership: TeamMember }> {
    return apiRequest('/api/v1/projects/join/', {
      method: 'POST',
      body: JSON.stringify({ inviteCode }),
    });
  },

  async updateProject(projectId: string, patch: Partial<Project>): Promise<Project> {
    return apiRequest<Project>(`/api/v1/projects/${projectId}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async deleteProject(projectId: string): Promise<void> {
    return apiRequest(`/api/v1/projects/${projectId}/`, { method: 'DELETE' });
  },

  async updateTeamInvite(
    projectId: string,
    patch: { inviteActive?: boolean; regenerate?: boolean }
  ): Promise<Team> {
    return apiRequest<Team>(`/api/v1/projects/${projectId}/team/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async addTeamMember(
    projectId: string,
    userId: string,
    roleInTeam: string
  ): Promise<TeamMember> {
    return apiRequest<TeamMember>(`/api/v1/projects/${projectId}/members/`, {
      method: 'POST',
      body: JSON.stringify({ userId, roleInTeam }),
    });
  },

  async updateMemberPermissions(
    projectId: string,
    memberId: string,
    permissions: Partial<MemberPermissions>
  ): Promise<TeamMember> {
    return apiRequest<TeamMember>(`/api/v1/projects/${projectId}/members/${memberId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ permissions }),
    });
  },

  async removeTeamMember(projectId: string, memberId: string): Promise<void> {
    return apiRequest(`/api/v1/projects/${projectId}/members/${memberId}/`, {
      method: 'DELETE',
    });
  },

  async listPhases(projectId: string): Promise<ProjectPhase[]> {
    return apiRequest<ProjectPhase[]>(`/api/v1/projects/${projectId}/phases/`);
  },

  async createPhase(
    projectId: string,
    input: { name: string; startDate: string; endDate: string; progress: number }
  ): Promise<ProjectPhase> {
    return apiRequest<ProjectPhase>(`/api/v1/projects/${projectId}/phases/`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updatePhase(
    projectId: string,
    phaseId: string,
    patch: { status?: PhaseStatus; progress?: number }
  ): Promise<ProjectPhase> {
    return apiRequest<ProjectPhase>(`/api/v1/projects/${projectId}/phases/${phaseId}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async deletePhase(projectId: string, phaseId: string): Promise<void> {
    return apiRequest(`/api/v1/projects/${projectId}/phases/${phaseId}/`, {
      method: 'DELETE',
    });
  },
};

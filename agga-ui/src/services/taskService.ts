import type { Task, TaskPriority, TaskStatus } from '../types/agga';
import { apiRequest } from './apiClient';

export const taskService = {
  async listTasks(projectId: string): Promise<Task[]> {
    return apiRequest<Task[]>(`/api/v1/projects/${projectId}/tasks/`);
  },

  async createTask(
    projectId: string,
    input: {
      title: string;
      description: string;
      assigneeId: string;
      priority: TaskPriority;
      dueDate: string;
      linkedAssetIds: string[];
    }
  ): Promise<Task> {
    return apiRequest<Task>(`/api/v1/projects/${projectId}/tasks/`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateTask(projectId: string, taskId: string, patch: Partial<Task>): Promise<Task> {
    return apiRequest<Task>(`/api/v1/projects/${projectId}/tasks/${taskId}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async updateTaskStatus(projectId: string, taskId: string, status: TaskStatus): Promise<Task> {
    return apiRequest<Task>(`/api/v1/projects/${projectId}/tasks/${taskId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async deleteTask(projectId: string, taskId: string): Promise<void> {
    return apiRequest(`/api/v1/projects/${projectId}/tasks/${taskId}/`, {
      method: 'DELETE',
    });
  },
};

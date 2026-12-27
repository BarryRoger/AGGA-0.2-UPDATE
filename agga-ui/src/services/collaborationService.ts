import type {
  ActivityLogItem,
  AssetReview,
  CommentItem,
  ReleaseNoteSummary,
  ReviewStatus,
} from '../types/agga';
import { apiRequest } from './apiClient';

export const collaborationService = {
  async getOverview(projectId: string): Promise<{
    reviews: AssetReview[];
    comments: CommentItem[];
    activities: ActivityLogItem[];
  }> {
    return apiRequest(`/api/v1/projects/${projectId}/collaboration/overview/`);
  },

  async submitForReview(
    projectId: string,
    assetId: string,
    notes: string
  ): Promise<AssetReview> {
    return apiRequest<AssetReview>(`/api/v1/projects/${projectId}/collaboration/reviews/`, {
      method: 'POST',
      body: JSON.stringify({ assetId, notes }),
    });
  },

  async decideReview(
    projectId: string,
    reviewId: string,
    status: ReviewStatus,
    comments: string
  ): Promise<AssetReview> {
    return apiRequest<AssetReview>(
      `/api/v1/projects/${projectId}/collaboration/reviews/${reviewId}/`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, comments }),
      }
    );
  },

  async addComment(
    projectId: string,
    input: { topic: string; content: string; taskId?: string; assetId?: string }
  ): Promise<CommentItem> {
    return apiRequest<CommentItem>(`/api/v1/projects/${projectId}/collaboration/comments/`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async deleteComment(projectId: string, commentId: string): Promise<void> {
    return apiRequest(`/api/v1/projects/${projectId}/collaboration/comments/${commentId}/`, {
      method: 'DELETE',
    });
  },

  async listReleaseNotes(projectId: string): Promise<ReleaseNoteSummary[]> {
    return apiRequest<ReleaseNoteSummary[]>(`/api/v1/projects/${projectId}/ai/release-notes/`);
  },

  async generateReleaseSummary(projectId: string): Promise<ReleaseNoteSummary> {
    return apiRequest<ReleaseNoteSummary>(`/api/v1/projects/${projectId}/ai/release-notes/`, {
      method: 'POST',
    });
  },
};

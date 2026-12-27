import type {
  Asset,
  AssetDependency,
  AssetVersion,
  DependencyType,
} from '../types/agga';
import { apiRequest, computeFileSha256, getAccessToken } from './apiClient';

export interface AssetsOverviewPayload {
  assets: Asset[];
  versions: AssetVersion[];
  dependencies: AssetDependency[];
}

export interface PresignResponse {
  assetId: string;
  versionId: string;
  storageKey: string;
  uploadTarget: {
    mode: 's3' | 'local';
    method: 'PUT';
    url: string;
    expiresInSeconds: number;
  };
}

export const assetService = {
  async listAssets(projectId: string): Promise<AssetsOverviewPayload> {
    return apiRequest<AssetsOverviewPayload>(`/api/v1/projects/${projectId}/assets/`);
  },

  async createAssetMetadata(
    projectId: string,
    input: {
      name: string;
      displayName: string;
      fileType: Asset['fileType'];
      tags: string[];
      description: string;
      notes: string;
    }
  ): Promise<{ asset: Asset; version: AssetVersion }> {
    return apiRequest(`/api/v1/projects/${projectId}/assets/`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async uploadFileWithPresign(
    projectId: string,
    file: File,
    meta: {
      displayName?: string;
      fileType: Asset['fileType'];
      tags?: string[];
      description?: string;
      notes?: string;
      assetId?: string;
      versionNumber?: string;
      allowDuplicate?: boolean;
    }
  ): Promise<{ asset: Asset; version: AssetVersion }> {
    const sha256Hash = await computeFileSha256(file);
    const presign = await apiRequest<PresignResponse>(
      `/api/v1/projects/${projectId}/assets/presign/`,
      {
        method: 'POST',
        body: JSON.stringify({
          name: file.name,
          fileSizeBytes: file.size,
          contentType: file.type || 'application/octet-stream',
          sha256Hash,
          ...meta,
        }),
      }
    );

    const putHeaders: Record<string, string> = {
      'Content-Type': file.type || 'application/octet-stream',
    };
    if (presign.uploadTarget.mode === 'local' && getAccessToken()) {
      putHeaders['Authorization'] = `Bearer ${getAccessToken()}`;
    }

    const putRes = await fetch(presign.uploadTarget.url, {
      method: 'PUT',
      headers: putHeaders,
      body: file,
      credentials: presign.uploadTarget.mode === 'local' ? 'include' : 'omit',
    });
    if (!putRes.ok) {
      throw new Error(`Binary upload failed (${putRes.status})`);
    }

    return apiRequest<{ asset: Asset; version: AssetVersion }>(
      `/api/v1/projects/${projectId}/assets/confirm/`,
      {
        method: 'POST',
        body: JSON.stringify({ versionId: presign.versionId }),
      }
    );
  },

  async createVersionMetadata(
    projectId: string,
    assetId: string,
    versionNumber: string,
    notes: string
  ): Promise<{ asset: Asset; version: AssetVersion }> {
    return apiRequest(`/api/v1/projects/${projectId}/assets/${assetId}/versions/`, {
      method: 'POST',
      body: JSON.stringify({ versionNumber, notes }),
    });
  },

  async restoreVersion(
    projectId: string,
    assetId: string,
    versionId: string
  ): Promise<{ asset: Asset; version: AssetVersion }> {
    return apiRequest(
      `/api/v1/projects/${projectId}/assets/${assetId}/versions/${versionId}/restore/`,
      { method: 'POST' }
    );
  },

  async toggleLock(projectId: string, assetId: string): Promise<Asset> {
    return apiRequest<Asset>(`/api/v1/projects/${projectId}/assets/${assetId}/lock/`, {
      method: 'POST',
    });
  },

  async getDownloadUrl(
    projectId: string,
    assetId: string
  ): Promise<{ url: string | null; hasBinary: boolean }> {
    return apiRequest(`/api/v1/projects/${projectId}/assets/${assetId}/download-url/`);
  },

  async deleteAsset(projectId: string, assetId: string, force = false): Promise<void> {
    const query = force ? '?force=true' : '';
    return apiRequest(`/api/v1/projects/${projectId}/assets/${assetId}/${query}`, {
      method: 'DELETE',
    });
  },

  async addDependency(
    projectId: string,
    input: {
      sourceAssetId: string;
      targetAssetId: string;
      type: DependencyType;
      description: string;
    }
  ): Promise<AssetDependency> {
    return apiRequest<AssetDependency>(`/api/v1/projects/${projectId}/assets/dependencies/`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async deleteDependency(projectId: string, depId: string): Promise<void> {
    return apiRequest(`/api/v1/projects/${projectId}/assets/dependencies/${depId}/`, {
      method: 'DELETE',
    });
  },
};

import type { User } from '../types/agga';
import { apiRequest, setAccessToken } from './apiClient';

export interface LoginResponse {
  access: string;
  user: User;
}

export interface RegisterResponse {
  user: User;
  detail: string;
  devVerificationToken?: string;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const data = await apiRequest<LoginResponse>('/api/v1/auth/login/', {
      method: 'POST',
      skipAuth: true,
      skipRefresh: true,
      body: JSON.stringify({ email, password }),
    });
    setAccessToken(data.access);
    return data;
  },

  async register(input: {
    fullName: string;
    email: string;
    password: string;
    specialty?: string;
  }): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>('/api/v1/auth/register/', {
      method: 'POST',
      skipAuth: true,
      skipRefresh: true,
      body: JSON.stringify(input),
    });
  },

  async verifyEmail(token: string): Promise<{ detail: string; user: User }> {
    return apiRequest('/api/v1/auth/verify-email/', {
      method: 'POST',
      skipAuth: true,
      skipRefresh: true,
      body: JSON.stringify({ token }),
    });
  },

  async forgotPassword(email: string): Promise<{ detail: string; devResetToken?: string }> {
    return apiRequest('/api/v1/auth/forgot-password/', {
      method: 'POST',
      skipAuth: true,
      skipRefresh: true,
      body: JSON.stringify({ email }),
    });
  },

  async resetPassword(token: string, password: string): Promise<{ detail: string }> {
    return apiRequest('/api/v1/auth/reset-password/', {
      method: 'POST',
      skipAuth: true,
      skipRefresh: true,
      body: JSON.stringify({ token, password }),
    });
  },

  async refreshSession(): Promise<LoginResponse | null> {
    try {
      const data = await apiRequest<LoginResponse>('/api/v1/auth/refresh/', {
        method: 'POST',
        skipAuth: true,
        skipRefresh: true,
      });
      setAccessToken(data.access);
      return data;
    } catch {
      setAccessToken(null);
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/api/v1/auth/logout/', {
        method: 'POST',
        skipRefresh: true,
      });
    } finally {
      setAccessToken(null);
    }
  },

  async getMe(): Promise<User> {
    return apiRequest<User>('/api/v1/auth/me/');
  },

  async updateProfile(patch: {
    fullName?: string;
    email?: string;
    specialty?: string;
  }): Promise<User> {
    return apiRequest<User>('/api/v1/auth/me/', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async getDirectoryUsers(): Promise<User[]> {
    return apiRequest<User[]>('/api/v1/auth/directory/');
  },
};

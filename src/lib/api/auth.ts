import { ApiResponse, AuthResponse, User } from '../../types/auth';
import { request, requestFormData } from './client';

export const authApi = {
  async register(payload: {
    role: 'player' | 'scout' | 'staff' | 'advertiser';
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    organizationName?: string;
  }): Promise<ApiResponse<AuthResponse>> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async login(payload: { email: string; password: string }): Promise<ApiResponse<AuthResponse>> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async forgotPassword(payload: { email: string }): Promise<ApiResponse<{ tokenSent?: string }>> {
    return request<{ tokenSent?: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async resetPassword(payload: {
    token: string;
    password: string;
  }): Promise<ApiResponse<void>> {
    return request<void>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMe(): Promise<ApiResponse<User>> {
    return request<User>('/auth/me', {
      method: 'GET',
    });
  },

  async switchProfileMode(role: 'player' | 'staff'): Promise<ApiResponse<AuthResponse>> {
    return request<AuthResponse>('/auth/switch-profile-mode', {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  async uploadAvatar(file: File): Promise<ApiResponse<User>> {
    const formData = new FormData();
    formData.append('avatar', file);
    return requestFormData<User>('/auth/avatar', formData);
  },

  async deleteAvatar(): Promise<ApiResponse<User>> {
    return request<User>('/auth/avatar', {
      method: 'DELETE',
    });
  },

  async logout(): Promise<ApiResponse<void>> {
    return request<void>('/auth/logout', {
      method: 'POST',
    });
  },
};

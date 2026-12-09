import { ApiResponse } from '../../types/auth';
import {
  CompletePlayerProfile,
  DirectoryPlayerItem,
  PlayerDirectoryFilters,
  PlayerExperience,
  VideoLink,
} from '../../types/player';
import { request } from './client';

export const playerApi = {
  async getMyProfile(): Promise<ApiResponse<CompletePlayerProfile | null>> {
    return request<CompletePlayerProfile | null>('/players/me', {
      method: 'GET',
    });
  },

  async saveProfile(payload: any): Promise<ApiResponse<CompletePlayerProfile>> {
    return request<CompletePlayerProfile>('/players/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async addExperience(payload: any): Promise<ApiResponse<PlayerExperience>> {
    return request<PlayerExperience>('/players/me/experiences', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateExperience(id: string, payload: any): Promise<ApiResponse<PlayerExperience>> {
    return request<PlayerExperience>(`/players/me/experiences/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteExperience(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/players/me/experiences/${id}`, {
      method: 'DELETE',
    });
  },

  async addVideoLink(payload: any): Promise<ApiResponse<VideoLink>> {
    return request<VideoLink>('/players/me/videos', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async deleteVideoLink(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/players/me/videos/${id}`, {
      method: 'DELETE',
    });
  },

  async setFeaturedVideo(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/players/me/videos/${id}/featured`, {
      method: 'PATCH',
    });
  },

  async getPublicProfile(id: string): Promise<ApiResponse<CompletePlayerProfile>> {
    return request<CompletePlayerProfile>(`/players/profile/${id}`, {
      method: 'GET',
    });
  },

  async exploreDirectory(
    filters: PlayerDirectoryFilters = {}
  ): Promise<ApiResponse<DirectoryPlayerItem[]>> {
    const params = new URLSearchParams();
    for (const [key, val] of Object.entries(filters)) {
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, String(val));
      }
    }
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<DirectoryPlayerItem[]>(`/players/directory${qs}`, {
      method: 'GET',
    });
  },

  async getWhatsAppLink(
    id: string,
    options: { jobTitle?: string; scoutClubName?: string } = {}
  ): Promise<ApiResponse<{ whatsappUrl: string; phone: string }>> {
    const params = new URLSearchParams();
    if (options.jobTitle) params.append('jobTitle', options.jobTitle);
    if (options.scoutClubName) params.append('scoutClubName', options.scoutClubName);
    const qs = params.toString() ? `?${params.toString()}` : '';

    return request<{ whatsappUrl: string; phone: string }>(`/players/profile/${id}/whatsapp${qs}`, {
      method: 'GET',
    });
  },

  async exportMyData(): Promise<ApiResponse<any>> {
    return request<any>('/players/me/export-data', {
      method: 'GET',
    });
  },

  async updateMyConsents(payload: {
    consentDirectoryVisibility?: boolean;
    consentClubNotifications?: boolean;
    consentImageRights?: boolean;
    consentDirectWhatsapp?: boolean;
  }): Promise<
    ApiResponse<{
      consent_directory_visibility: boolean;
      consent_club_notifications: boolean;
      consent_image_rights: boolean;
      consent_direct_whatsapp: boolean;
      consent_updated_at: string;
    }>
  > {
    return request('/players/me/consents', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  async getMyStats(): Promise<
    ApiResponse<{
      totalViews: number;
      weeklyViews: number;
      recentScoutViews: Array<{
        viewed_at: string;
        scout_id: string;
        club_name: string;
        scout_name: string;
        is_verified: boolean;
      }>;
    }>
  > {
    return request('/players/me/stats', {
      method: 'GET',
    });
  },

  async deleteMyAccount(): Promise<ApiResponse<{ deletedAt: string; referenceCode: string }>> {
    return request<{ deletedAt: string; referenceCode: string }>('/players/me/account', {
      method: 'DELETE',
    });
  },
};

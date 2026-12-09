import { ApiResponse } from '../../types/auth';
import { request } from './client';

export interface NotificationItemDTO {
  id: string;
  user_id: string;
  type: 'application_received' | 'application_status_changed' | 'club_invitation' | 'system_alert';
  title: string;
  message: string;
  link?: string | null;
  is_read: boolean;
  created_at: string;
}

export const notificationApi = {
  async list(): Promise<ApiResponse<{ items: NotificationItemDTO[]; unreadCount: number }>> {
    return request<{ items: NotificationItemDTO[]; unreadCount: number }>('/notifications', {
      method: 'GET',
    });
  },

  async markAsRead(id: string): Promise<ApiResponse<NotificationItemDTO>> {
    return request<NotificationItemDTO>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  async markAllAsRead(): Promise<ApiResponse<{ updatedCount: number }>> {
    return request<{ updatedCount: number }>('/notifications/read-all', {
      method: 'PATCH',
    });
  },
};

export const adminApi = {
  async getOverview(filters?: {
    reportStatus?: string;
    reportQuery?: string;
    scoutVerified?: string;
    scoutType?: string;
    scoutQuery?: string;
    jobStatus?: string;
    jobQuery?: string;
    playerQuery?: string;
    staffQuery?: string;
    staffDepartment?: string;
  }): Promise<
    ApiResponse<{
      stats: {
        totalUsers: number;
        totalPlayers: number;
        totalStaff: number;
        totalScouts: number;
        totalActiveJobs: number;
        pendingReports: number;
      };
      scouts: any[];
      jobs: any[];
      reports: any[];
      players: any[];
      staff: any[];
    }>
  > {
    const params = new URLSearchParams();
    if (filters) {
      for (const [k, v] of Object.entries(filters)) {
        if (v !== undefined && v !== null && v !== '') {
          params.append(k, String(v));
        }
      }
    }
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request(`/admin/overview${qs}`, {
      method: 'GET',
    });
  },

  async toggleScoutVerification(id: string, isVerified: boolean): Promise<ApiResponse<any>> {
    return request(`/admin/scouts/${id}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified }),
    });
  },

  async moderateJobStatus(
    id: string,
    status: 'active' | 'paused' | 'closed'
  ): Promise<ApiResponse<any>> {
    return request(`/admin/jobs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async resolveReport(
    id: string,
    status: 'resolved' | 'dismissed',
    pauseJob?: boolean
  ): Promise<ApiResponse<any>> {
    return request(`/admin/reports/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ status, pauseJob }),
    });
  },

  async reportJobOffer(jobId: string, reason: string): Promise<ApiResponse<any>> {
    return request(`/admin/jobs/${jobId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  },
};

export interface JobAlertItem {
  id: string;
  user_id: string;
  title: string;
  target_position?: string;
  category?: string;
  city?: string;
  state?: string;
  country?: string;
  notification_channel: 'push' | 'whatsapp' | 'email';
  whatsapp_phone?: string;
  push_subscription?: any;
  is_active: boolean;
  created_at: string;
}

export const alertApi = {
  async getMyAlerts(): Promise<ApiResponse<JobAlertItem[]>> {
    return request<JobAlertItem[]>('/alerts/my', {
      method: 'GET',
    });
  },

  async create(payload: {
    title?: string;
    target_position?: string;
    category?: string;
    city?: string;
    state?: string;
    country?: string;
    notification_channel?: 'push' | 'whatsapp' | 'email';
    whatsapp_phone?: string;
    push_subscription?: any;
  }): Promise<ApiResponse<JobAlertItem>> {
    return request<JobAlertItem>('/alerts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/alerts/${id}`, {
      method: 'DELETE',
    });
  },

  async getMatches(id: string): Promise<ApiResponse<any[]>> {
    return request<any[]>(`/alerts/${id}/matches`, {
      method: 'GET',
    });
  },
};

export const contactApi = {
  async sendMessage(payload: {
    name: string;
    email: string;
    reason: string;
    message: string;
    website?: string;
  }): Promise<ApiResponse<void>> {
    return request<void>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

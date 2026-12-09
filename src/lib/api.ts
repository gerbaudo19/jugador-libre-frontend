import { ApiResponse, AuthResponse, User } from '../types/auth';

function getApiBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location.hostname.includes('jugadorlibre.com')) {
    return 'https://api.jugadorlibre.com/api';
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
}

export const API_BASE_URL = getApiBaseUrl();

// DT-04: Almacenamiento seguro en memoria RAM + Cookie HttpOnly (sin exponer JWT en localStorage a XSS)
let inMemoryToken: string | null = null;

export function getStoredToken(): string | null {
  return inMemoryToken;
}

export function setStoredToken(token: string): void {
  inMemoryToken = token;
  if (typeof window !== 'undefined') {
    // Limpiar cualquier token heredado en localStorage por seguridad (DT-04)
    try {
      localStorage.removeItem('jl_token');
    } catch {
      // Ignorar si localStorage está restringido
    }
  }
}

export function removeStoredToken(): void {
  inMemoryToken = null;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('jl_token');
    } catch {
      // Ignorar si localStorage está restringido
    }
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: 'Error de comunicación con el servidor',
  }));

  if (!response.ok) {
    throw new Error(data.message || `Error ${response.status}`);
  }

  return data;
}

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
    const token = getStoredToken();
    const formData = new FormData();
    formData.append('avatar', file);

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/auth/avatar`, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: formData,
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: 'Error al procesar la respuesta del servidor',
    }));

    if (!response.ok) {
      throw new Error(data.message || `Error ${response.status}`);
    }

    return data;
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

export const playerApi = {
  async getMyProfile(): Promise<ApiResponse<import('../types/player').CompletePlayerProfile | null>> {
    return request<import('../types/player').CompletePlayerProfile | null>('/players/me', {
      method: 'GET',
    });
  },

  async saveProfile(payload: any): Promise<ApiResponse<import('../types/player').CompletePlayerProfile>> {
    return request<import('../types/player').CompletePlayerProfile>('/players/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async addExperience(payload: any): Promise<ApiResponse<import('../types/player').PlayerExperience>> {
    return request<import('../types/player').PlayerExperience>('/players/me/experiences', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async updateExperience(id: string, payload: any): Promise<ApiResponse<import('../types/player').PlayerExperience>> {
    return request<import('../types/player').PlayerExperience>(`/players/me/experiences/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async deleteExperience(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/players/me/experiences/${id}`, {
      method: 'DELETE',
    });
  },

  async addVideoLink(payload: any): Promise<ApiResponse<import('../types/player').VideoLink>> {
    return request<import('../types/player').VideoLink>('/players/me/videos', {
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

  async getPublicProfile(id: string): Promise<ApiResponse<import('../types/player').CompletePlayerProfile>> {
    return request<import('../types/player').CompletePlayerProfile>(`/players/profile/${id}`, {
      method: 'GET',
    });
  },

  async exploreDirectory(
    filters: import('../types/player').PlayerDirectoryFilters = {}
  ): Promise<ApiResponse<import('../types/player').DirectoryPlayerItem[]>> {
    const params = new URLSearchParams();
    if (filters.q) params.append('q', filters.q);
    if (filters.primaryPosition) params.append('primaryPosition', filters.primaryPosition);
    if (filters.preferredFoot) params.append('preferredFoot', filters.preferredFoot);
    if (filters.staffDepartment) params.append('staffDepartment', filters.staffDepartment);
    if (filters.isStaff !== undefined) params.append('isStaff', String(filters.isStaff));
    if (filters.minAge !== undefined) params.append('minAge', String(filters.minAge));
    if (filters.maxAge !== undefined) params.append('maxAge', String(filters.maxAge));
    if (filters.minHeight !== undefined) params.append('minHeight', String(filters.minHeight));
    if (filters.maxHeight !== undefined) params.append('maxHeight', String(filters.maxHeight));
    if (filters.minWeight !== undefined) params.append('minWeight', String(filters.minWeight));
    if (filters.maxWeight !== undefined) params.append('maxWeight', String(filters.maxWeight));
    if (filters.nationality) params.append('nationality', filters.nationality);
    if (filters.country) params.append('country', filters.country);
    if (filters.state) params.append('state', filters.state);
    if (filters.city) params.append('city', filters.city);
    if (filters.hasEuPassport !== undefined) params.append('hasEuPassport', String(filters.hasEuPassport));
    if (filters.canRelocate !== undefined) params.append('canRelocate', String(filters.canRelocate));
    if (filters.hasVideo !== undefined) params.append('hasVideo', String(filters.hasVideo));
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.limit !== undefined) params.append('limit', String(filters.limit));
    if (filters.offset !== undefined) params.append('offset', String(filters.offset));

    const qs = params.toString() ? `?${params.toString()}` : '';
    return request<import('../types/player').DirectoryPlayerItem[]>(`/players/directory${qs}`, {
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

  async getMyStats(): Promise<ApiResponse<{
    totalViews: number;
    weeklyViews: number;
    recentScoutViews: Array<{
      viewed_at: string;
      scout_id: string;
      club_name: string;
      scout_name: string;
      is_verified: boolean;
    }>;
  }>> {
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

export const scoutApi = {
  async getMyProfile(): Promise<ApiResponse<import('../types/scout').ScoutProfile | null>> {
    return request<import('../types/scout').ScoutProfile | null>('/scouts/me', {
      method: 'GET',
    });
  },

  async saveProfile(
    payload: import('../types/scout').SaveScoutProfileDTO
  ): Promise<ApiResponse<import('../types/scout').ScoutProfile>> {
    return request<import('../types/scout').ScoutProfile>('/scouts/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async getPublicProfile(id: string): Promise<ApiResponse<import('../types/scout').ScoutProfile>> {
    return request<import('../types/scout').ScoutProfile>(`/scouts/profile/${id}`, {
      method: 'GET',
    });
  },

  async verifyWithGooglePay(payload: {
    paymentToken: string;
    amount?: number;
    currency?: string;
  }): Promise<ApiResponse<import('../types/scout').ScoutProfile>> {
    return request<import('../types/scout').ScoutProfile>('/scouts/verify-google-pay', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const jobApi = {
  async listActive(params?: {
    q?: string;
    position?: string;
    compensationType?: string;
    offerType?: string;
    staffDepartment?: string;
    city?: string;
    state?: string;
    country?: string;
    playerAge?: number;
    scoutType?: string;
    onlyVerified?: boolean;
    closingSoon?: boolean;
    sortBy?: 'recent' | 'closing_soon';
    limit?: number;
    offset?: number;
  }): Promise<ApiResponse<import('../types/job').JobOffer[]>> {
    const cleanedParams: Record<string, string> = {};
    if (params) {
      for (const [key, val] of Object.entries(params)) {
        if (val !== undefined && val !== null && val !== '') {
          cleanedParams[key] = String(val);
        }
      }
    }
    const query = new URLSearchParams(cleanedParams).toString();
    const endpoint = query ? `/jobs?${query}` : '/jobs';
    return request<import('../types/job').JobOffer[]>(endpoint, {
      method: 'GET',
    });
  },

  async getById(id: string): Promise<ApiResponse<import('../types/job').JobOffer>> {
    return request<import('../types/job').JobOffer>(`/jobs/${id}`, {
      method: 'GET',
    });
  },

  async create(
    payload: import('../types/job').CreateJobOfferDTO
  ): Promise<ApiResponse<import('../types/job').JobOffer>> {
    return request<import('../types/job').JobOffer>('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(
    id: string,
    payload: Partial<import('../types/job').CreateJobOfferDTO> & { status?: 'active' | 'paused' | 'closed' }
  ): Promise<ApiResponse<import('../types/job').JobOffer>> {
    return request<import('../types/job').JobOffer>(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async uploadFlyer(
    file: File
  ): Promise<ApiResponse<{ key: string; url: string; size: number }>> {
    const formData = new FormData();
    formData.append('flyer', file);
    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}/jobs/flyer`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.message || 'Error al subir el flyer oficial');
    }
    return json;
  },

  async extractFromFlyer(payload: {
    file?: File | null;
    caption?: string;
    sourceUrl?: string;
  }): Promise<
    ApiResponse<{
      extracted: {
        title: string;
        clubName: string;
        offerType: 'prueba' | 'oferta_club' | 'staff';
        staffDepartment?: string;
        positionSought: string;
        minAge: number;
        maxAge: number;
        preferredFoot: 'Derecha' | 'Izquierda' | 'Ambidiestro' | 'Cualquiera';
        compensationType: 'sueldo' | 'hospedaje' | 'viaticos' | 'amateur';
        applicationType?: 'in_app' | 'whatsapp' | 'email' | 'google_form' | 'in_person';
        locationCity: string;
        locationState: string;
        locationCountry: string;
        locationAddress: string;
        deadline: string;
        description: string;
        contactPhone: string;
        contactEmail: string;
        applicationUrl: string;
        extractionMode: 'gemini-vision' | 'deterministic';
      };
      flyerUrl: string | null;
    }>
  > {
    const formData = new FormData();
    if (payload.file) formData.append('flyer', payload.file);
    if (payload.caption) formData.append('caption', payload.caption);
    if (payload.sourceUrl) formData.append('sourceUrl', payload.sourceUrl);

    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}/jobs/extract-from-flyer`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.message || 'Error al extraer datos del flyer');
    }
    return json;
  },

  async getMyJobs(status?: string): Promise<ApiResponse<import('../types/job').JobOffer[]>> {
    const endpoint = status ? `/jobs/my/offers?status=${status}` : '/jobs/my/offers';
    return request<import('../types/job').JobOffer[]>(endpoint, {
      method: 'GET',
    });
  },

  async updateStatus(
    id: string,
    status: 'active' | 'paused' | 'closed'
  ): Promise<ApiResponse<import('../types/job').JobOffer>> {
    return request<import('../types/job').JobOffer>(`/jobs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

export const applicationApi = {
  // Postularse a una convocatoria (1-Click Apply)
  async apply(payload: {
    jobOfferId: string;
    coverMessage?: string;
  }): Promise<ApiResponse<import('../types/application').Application>> {
    return request<import('../types/application').Application>('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Verificar si el jugador ya se postuló a esta oferta
  async checkStatus(
    jobOfferId: string
  ): Promise<ApiResponse<{ hasApplied: boolean; application: import('../types/application').Application | null }>> {
    return request<{ hasApplied: boolean; application: import('../types/application').Application | null }>(
      `/applications/check/${jobOfferId}`,
      {
        method: 'GET',
      }
    );
  },

  // Mis Solicitudes (para el jugador)
  async getMyApplications(): Promise<ApiResponse<import('../types/application').PlayerApplicationItem[]>> {
    return request<import('../types/application').PlayerApplicationItem[]>('/applications/my', {
      method: 'GET',
    });
  },

  // Listar candidatos de una oferta (para el club / agente)
  async getCandidates(
    jobOfferId: string,
    filters?: {
      preferredFoot?: string;
      minHeight?: number;
      status?: string;
    }
  ): Promise<ApiResponse<import('../types/application').CandidateItem[]>> {
    const cleanedParams: Record<string, string> = {};
    if (filters) {
      for (const [key, val] of Object.entries(filters)) {
        if (val !== undefined && val !== null && val !== '') {
          cleanedParams[key] = String(val);
        }
      }
    }
    const query = new URLSearchParams(cleanedParams).toString();
    const endpoint = query
      ? `/applications/job/${jobOfferId}/candidates?${query}`
      : `/applications/job/${jobOfferId}/candidates`;

    return request<import('../types/application').CandidateItem[]>(endpoint, {
      method: 'GET',
    });
  },

  // Actualizar estado de un candidato (ATS)
  async updateCandidateStatus(
    applicationId: string,
    status: import('../types/application').ApplicationStatus
  ): Promise<ApiResponse<import('../types/application').Application>> {
    return request<import('../types/application').Application>(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // DT-11: Invitación directa de Club -> Jugador
  async invitePlayer(payload: {
    playerId: string;
    jobOfferId: string;
    message?: string;
  }): Promise<ApiResponse<import('../types/application').Application>> {
    return request<import('../types/application').Application>('/applications/invite', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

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

export type AdPlacementTier = 'banner_premium' | 'feed_native';
export type AdTargetSection = 'all' | 'empleos' | 'jugadores' | 'profesionales' | 'articulos';
export type AdPlanDurationId = '30d' | '90d' | '180d' | '365d';

export interface DirectAdCampaignItem {
  id: string;
  userId?: string | null;
  accessCode: string;
  advertiserEmail: string;
  advertiserName: string;
  placementTier: AdPlacementTier;
  targetSection: AdTargetSection;
  planId: AdPlanDurationId;
  durationDays: 30 | 90 | 180 | 365;
  amountArs: number;
  paymentStatus: 'pending' | 'approved' | 'rejected' | 'refunded' | 'manual';
  adTitle: string | null;
  adDescription: string | null;
  adCtaLabel: string | null;
  adTargetUrl: string | null;
  adImageDesktopUrl: string | null;
  adImageMobileUrl: string | null;
  status: 'pending_payment' | 'awaiting_creative' | 'pending_approval' | 'active' | 'paused' | 'rejected' | 'expired';
  moderationNote: string | null;
  startsAt: string | null;
  expiresAt: string | null;
  impressionsCount: number;
  clicksCount: number;
  createdAt: string;
}

export interface PublicServeAdItem {
  id: string;
  advertiserName: string;
  placementTier: AdPlacementTier;
  targetSection?: AdTargetSection;
  adTitle: string | null;
  adDescription: string | null;
  adCtaLabel: string;
  adTargetUrl: string | null;
  adImageDesktopUrl: string | null;
  adImageMobileUrl: string | null;
}

export interface SectionSlotAvailability {
  maxSlots: number;
  occupiedSlots: number;
  availableSlots: number;
  nextAvailableAt: string | null;
}

export const adsApi = {
  async getPlans(): Promise<
    ApiResponse<{
      isCheckoutEnabled: boolean;
      plans: Array<{
        planId: AdPlanDurationId;
        durationDays: 30 | 90 | 180 | 365;
        label: string;
        discountBadge?: string;
        pricesArs: {
          feed_native: number;
          feed_native_all: number;
          banner_premium: number;
        };
      }>;
      imageSpecs: Record<
        'banner_desktop' | 'banner_mobile' | 'feed_native',
        { allowedSizes: Array<{ width: number; height: number }>; label: string }
      >;
      sections: Record<
        AdTargetSection,
        { id: AdTargetSection; label: string; shortLabel: string; audienceHint: string }
      >;
      placements: {
        banner_premium: {
          id: 'banner_premium';
          title: string;
          description: string;
          maxSlots: number;
          occupiedSlots: number;
          availableSlots: number;
          nextAvailableAt: string | null;
        };
        feed_native: {
          id: 'feed_native';
          title: string;
          description: string;
          maxSlots: number;
          occupiedSlots: number;
          availableSlots: number;
          nextAvailableAt: string | null;
          bySection?: Record<AdTargetSection, SectionSlotAvailability>;
        };
      };
      audienceStats: {
        totalUsers?: number;
        totalPlayers: number;
        totalClubsAndScouts: number;
        activeOpportunities: number;
        totalApplications?: number;
        totalProfileViews: number;
        totalAdImpressions?: number;
        activeSponsorCampaigns?: number;
      };
      ga4Stats?: {
        propertyId: string;
        periodLabel: string;
        activeUsers30d: number;
        sessions30d: number;
        pageViews30d: number;
        sectionViews30d: {
          empleos: number;
          jugadores: number;
          profesionales: number;
          articulos: number;
        };
        dailySeries14d?: Array<{
          date: string;
          label: string;
          activeUsers: number;
          pageViews: number;
        }>;
        updatedAt: string;
      } | null;
    }>
  > {
    return request('/ads/plans', { method: 'GET' });
  },

  async createCheckout(payload: {
    advertiserName: string;
    placementTier: AdPlacementTier;
    targetSection?: AdTargetSection;
    planId: AdPlanDurationId;
  }): Promise<
    ApiResponse<{
      campaignId: string;
      accessCode: string;
      amountArs: number;
      init_point: string;
      sandbox_init_point?: string;
    }>
  > {
    return request('/ads/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getMyCampaigns(params?: {
    paymentId?: string;
    campaignId?: string;
  }): Promise<
    ApiResponse<{
      campaigns: DirectAdCampaignItem[];
      summary: {
        totalImpressions: number;
        totalClicks: number;
        ctr: number;
        activeCount: number;
        totalCampaigns: number;
      };
      imageSpecs: Record<
        'banner_desktop' | 'banner_mobile' | 'feed_native',
        { allowedSizes: Array<{ width: number; height: number }>; label: string }
      >;
    }>
  > {
    const qs = new URLSearchParams();
    if (params?.paymentId) qs.set('payment_id', params.paymentId);
    if (params?.campaignId) qs.set('campaign_id', params.campaignId);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/ads/my-campaigns${suffix}`, { method: 'GET' });
  },

  async uploadMyCreative(
    campaignId: string,
    formData: FormData
  ): Promise<ApiResponse<DirectAdCampaignItem>> {
    const token = getStoredToken();
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/ads/my-campaigns/${campaignId}/creative`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.message || 'Error al guardar el anuncio');
    }
    return json;
  },

  async verifyPayment(params: {
    code: string;
    email?: string;
    paymentId?: string;
  }): Promise<ApiResponse<DirectAdCampaignItem>> {
    const qs = new URLSearchParams({ code: params.code });
    if (params.email) qs.set('email', params.email);
    if (params.paymentId) qs.set('payment_id', params.paymentId);
    return request(`/ads/verify-payment?${qs.toString()}`, { method: 'GET' });
  },

  async getPortal(
    code: string,
    email: string
  ): Promise<
    ApiResponse<{
      campaign: DirectAdCampaignItem;
      imageSpecs: Record<
        'banner_desktop' | 'banner_mobile' | 'feed_native',
        { allowedSizes: Array<{ width: number; height: number }>; label: string }
      >;
    }>
  > {
    const qs = new URLSearchParams({ code, email });
    return request(`/ads/portal?${qs.toString()}`, { method: 'GET' });
  },

  async uploadCreative(formData: FormData): Promise<ApiResponse<DirectAdCampaignItem>> {
    const res = await fetch(`${API_BASE_URL}/ads/portal/creative`, {
      method: 'POST',
      body: formData,
    });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.message || 'Error al guardar el anuncio');
    }
    return json;
  },

  async getActiveServe(section?: AdTargetSection): Promise<
    ApiResponse<{
      banner_premium: PublicServeAdItem[];
      feed_native: PublicServeAdItem[];
    }>
  > {
    const suffix = section ? `?section=${encodeURIComponent(section)}` : '';
    return request(`/ads/serve${suffix}`, { method: 'GET' });
  },

  async adminList(): Promise<
    ApiResponse<{ campaigns: DirectAdCampaignItem[]; totalRevenueArs: number }>
  > {
    return request('/ads/admin/list', { method: 'GET' });
  },

  async adminModerate(
    id: string,
    action: 'approve' | 'reject' | 'pause' | 'resume',
    note?: string
  ): Promise<ApiResponse<DirectAdCampaignItem>> {
    return request(`/ads/admin/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ action, note }),
    });
  },

  async adminCreateManual(payload: {
    advertiserEmail: string;
    advertiserName: string;
    placementTier: AdPlacementTier;
    targetSection?: AdTargetSection;
    planId: AdPlanDurationId;
  }): Promise<ApiResponse<DirectAdCampaignItem>> {
    return request('/ads/admin/manual', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};


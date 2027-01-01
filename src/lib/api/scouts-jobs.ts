import { ApiResponse } from '../../types/auth';
import {
  Application,
  ApplicationStatus,
  CandidateItem,
  PlayerApplicationItem,
} from '../../types/application';
import { CreateJobOfferDTO, JobOffer } from '../../types/job';
import { SaveScoutProfileDTO, ScoutProfile } from '../../types/scout';
import { request, requestFormData } from './client';

export const scoutApi = {
  async getMyProfile(): Promise<ApiResponse<ScoutProfile | null>> {
    return request<ScoutProfile | null>('/scouts/me', {
      method: 'GET',
    });
  },

  async saveProfile(payload: SaveScoutProfileDTO): Promise<ApiResponse<ScoutProfile>> {
    return request<ScoutProfile>('/scouts/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async getPublicProfile(id: string): Promise<ApiResponse<ScoutProfile>> {
    return request<ScoutProfile>(`/scouts/profile/${id}`, {
      method: 'GET',
    });
  },

  async verifyWithGooglePay(payload: {
    paymentToken: string;
    amount?: number;
    currency?: string;
  }): Promise<ApiResponse<ScoutProfile>> {
    return request<ScoutProfile>('/scouts/verify-google-pay', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async listPublicDirectory(params?: {
    q?: string;
    country?: string;
    scoutType?: string;
    onlyVerified?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<
    ApiResponse<
      Array<
        ScoutProfile & {
          activeJobsCount?: number;
        }
      >
    >
  > {
    const cleaned: Record<string, string> = {};
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') {
          cleaned[k] = String(v);
        }
      }
    }
    const qs = new URLSearchParams(cleaned).toString();
    return request(qs ? `/scouts/directory?${qs}` : '/scouts/directory', { method: 'GET' });
  },

  async getB2bStats(): Promise<
    ApiResponse<{
      playersCount: number;
      womenPlayersCount: number;
      staffCount: number;
      clubsCount: number;
      activeJobsCount: number;
    }>
  > {
    return request('/scouts/b2b-stats', { method: 'GET' });
  },
};

export const jobApi = {
  async listActive(params?: {
    q?: string;
    position?: string;
    compensationType?: string;
    offerType?: string;
    staffDepartment?: string;
    targetGender?: string;
    city?: string;
    state?: string;
    country?: string;
    region?: string;
    playerAge?: number;
    birthYear?: number;
    scoutType?: string;
    onlyVerified?: boolean;
    closingSoon?: boolean;
    sortBy?: 'recent' | 'closing_soon';
    limit?: number;
    offset?: number;
  }): Promise<ApiResponse<JobOffer[]>> {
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
    return request<JobOffer[]>(endpoint, {
      method: 'GET',
    });
  },

  async getById(id: string): Promise<ApiResponse<JobOffer>> {
    return request<JobOffer>(`/jobs/${id}`, {
      method: 'GET',
    });
  },

  async create(payload: CreateJobOfferDTO): Promise<ApiResponse<JobOffer>> {
    return request<JobOffer>('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(
    id: string,
    payload: Partial<CreateJobOfferDTO> & { status?: 'active' | 'paused' | 'closed' }
  ): Promise<ApiResponse<JobOffer>> {
    return request<JobOffer>(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async uploadFlyer(
    file: File
  ): Promise<ApiResponse<{ key: string; url: string; size: number }>> {
    const formData = new FormData();
    formData.append('flyer', file);
    return requestFormData<{ key: string; url: string; size: number }>('/jobs/flyer', formData, {
      fallbackError: 'Error al subir el flyer oficial',
    });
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
        targetGender?: 'masculino' | 'femenino' | 'mixto';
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
        ocrText?: string;
        extractionMode: 'gemini-vision' | 'deterministic';
      };
      flyerUrl: string | null;
    }>
  > {
    const formData = new FormData();
    if (payload.file) formData.append('flyer', payload.file);
    if (payload.caption) formData.append('caption', payload.caption);
    if (payload.sourceUrl) formData.append('sourceUrl', payload.sourceUrl);
    return requestFormData('/jobs/extract-from-flyer', formData, {
      fallbackError: 'Error al extraer datos del flyer',
    });
  },

  async getMyJobs(status?: string): Promise<ApiResponse<JobOffer[]>> {
    const endpoint = status ? `/jobs/my/offers?status=${status}` : '/jobs/my/offers';
    return request<JobOffer[]>(endpoint, {
      method: 'GET',
    });
  },

  async updateStatus(
    id: string,
    status: 'active' | 'paused' | 'closed'
  ): Promise<ApiResponse<JobOffer>> {
    return request<JobOffer>(`/jobs/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async getGlobalCoverage(): Promise<
    ApiResponse<{
      totalActive: number;
      totalExpiredActive: number;
      byCountry: Array<{ country: string; count: number }>;
      byBranch: { masculino: number; femenino: number; staff: number };
      sourcesCount: number;
    }>
  > {
    return request('/jobs/admin/coverage', { method: 'GET' });
  },

  async runMaintenance(verifyLinks = true): Promise<
    ApiResponse<{
      checkedActive: number;
      closedExpired: number;
      closedBrokenLinks: number;
      closedIds: string[];
    }>
  > {
    return request('/jobs/admin/maintenance', {
      method: 'POST',
      body: JSON.stringify({ verifyLinks }),
    });
  },

  async runHarvest(payload?: {
    region?: 'latam' | 'europe' | 'north_america' | 'brazil' | 'all';
    dryRun?: boolean;
  }): Promise<
    ApiResponse<{
      region: string;
      sourcesChecked: number;
      candidatesEvaluated: number;
      createdCount: number;
      skippedDuplicate: number;
      skippedInvalidUrl: number;
      skippedIrrelevant: number;
      createdTitles: string[];
      errors: Array<{ sourceId: string; message: string }>;
    }>
  > {
    return request('/jobs/admin/harvest', {
      method: 'POST',
      body: JSON.stringify(payload || { region: 'all' }),
    });
  },
};

export const applicationApi = {
  async apply(payload: {
    jobOfferId: string;
    coverMessage?: string;
  }): Promise<ApiResponse<Application>> {
    return request<Application>('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async checkStatus(
    jobOfferId: string
  ): Promise<ApiResponse<{ hasApplied: boolean; application: Application | null }>> {
    return request<{ hasApplied: boolean; application: Application | null }>(
      `/applications/check/${jobOfferId}`,
      {
        method: 'GET',
      }
    );
  },

  async getMyApplications(): Promise<ApiResponse<PlayerApplicationItem[]>> {
    return request<PlayerApplicationItem[]>('/applications/my', {
      method: 'GET',
    });
  },

  async getCandidates(
    jobOfferId: string,
    filters?: {
      preferredFoot?: string;
      minHeight?: number;
      status?: string;
    }
  ): Promise<ApiResponse<CandidateItem[]>> {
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

    return request<CandidateItem[]>(endpoint, {
      method: 'GET',
    });
  },

  async updateCandidateStatus(
    applicationId: string,
    status: ApplicationStatus
  ): Promise<ApiResponse<Application>> {
    return request<Application>(`/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async invitePlayer(payload: {
    playerId: string;
    jobOfferId: string;
    message?: string;
  }): Promise<ApiResponse<Application>> {
    return request<Application>('/applications/invite', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

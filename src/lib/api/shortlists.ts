import { ApiResponse } from '../../types/auth';
import { CompletePlayerProfile } from '../../types/player';
import { request } from './client';

export interface ScoutShortlistMeta {
  id: string;
  userId: string | null;
  slug: string;
  title: string;
  clubName: string | null;
  notes: string | null;
  playerIds: string[];
  playersCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface HydratedShortlistPayload {
  shortlist: ScoutShortlistMeta;
  players: CompletePlayerProfile[];
}

export const shortlistApi = {
  async create(payload: {
    title?: string;
    clubName?: string;
    notes?: string;
    playerIds: string[];
  }): Promise<ApiResponse<ScoutShortlistMeta>> {
    return request<ScoutShortlistMeta>('/shortlists', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async listMine(): Promise<ApiResponse<ScoutShortlistMeta[]>> {
    return request<ScoutShortlistMeta[]>('/shortlists/mine', {
      method: 'GET',
    });
  },

  async getBySlug(slug: string): Promise<ApiResponse<HydratedShortlistPayload>> {
    return request<HydratedShortlistPayload>(`/shortlists/${encodeURIComponent(slug)}`, {
      method: 'GET',
    });
  },

  async remove(id: string): Promise<ApiResponse<void>> {
    return request<void>(`/shortlists/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};

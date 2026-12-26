import { ApiResponse } from '../../types/auth';
import { request, requestFormData } from './client';

export type AdPlacementTier = 'banner_premium' | 'feed_native';
export type AdTargetSection = 'all' | 'empleos' | 'jugadores' | 'profesionales' | 'articulos';
export type AdPlanDurationId = '30d' | '90d' | '180d' | '365d';

export interface AdBuyerUserSummary {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface DirectAdCampaignItem {
  id: string;
  userId?: string | null;
  buyerUser?: AdBuyerUserSummary | null;
  accessCode: string;
  advertiserEmail: string;
  advertiserName: string;
  placementTier: AdPlacementTier;
  targetSection: AdTargetSection;
  planId: AdPlanDurationId;
  durationDays: 30 | 90 | 180 | 365;
  amountArs: number;
  paymentStatus: 'pending' | 'approved' | 'rejected' | 'refunded' | 'manual';
  mpPreferenceId?: string | null;
  mpPaymentId?: string | null;
  paidAt?: string | null;
  adTitle: string | null;
  adDescription: string | null;
  adCtaLabel: string | null;
  adTargetUrl: string | null;
  adImageDesktopUrl: string | null;
  adImageMobileUrl: string | null;
  status:
    | 'pending_payment'
    | 'awaiting_creative'
    | 'pending_approval'
    | 'active'
    | 'paused'
    | 'rejected'
    | 'expired';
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
    return requestFormData<DirectAdCampaignItem>(
      `/ads/my-campaigns/${campaignId}/creative`,
      formData,
      { fallbackError: 'Error al guardar el anuncio' }
    );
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
    return requestFormData<DirectAdCampaignItem>('/ads/portal/creative', formData, {
      withCredentials: false,
      fallbackError: 'Error al guardar el anuncio',
    });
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

  async adminGetById(id: string): Promise<ApiResponse<DirectAdCampaignItem>> {
    return request(`/ads/admin/${id}`, { method: 'GET' });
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

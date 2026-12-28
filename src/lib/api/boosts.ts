import { ApiResponse } from '../../types/auth';
import { request } from './client';

export type BoostDirectoryType = 'empleos' | 'jugadores' | 'jugadoras' | 'profesionales';
export type BoostPlanId = '14d' | '30d';

export interface BoostPlanOption {
  planId: BoostPlanId;
  durationDays: 14 | 30;
  label: string;
  amountArs: number;
  badge?: string;
}

export interface BoostDirectorySlotStatus {
  directoryType: BoostDirectoryType;
  maxSlots: number;
  occupiedSlots: number;
  availableSlots: number;
  nextAvailableAt: string | null;
}

export interface FeaturedBoostOrderItem {
  id: string;
  accessCode: string;
  userId: string;
  buyerUser?: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  } | null;
  targetType: 'player' | 'job';
  playerId: string | null;
  jobId: string | null;
  directoryType: BoostDirectoryType;
  targetLabel: string;
  buyerEmail: string;
  buyerName: string;
  planId: BoostPlanId;
  durationDays: 14 | 30;
  amountArs: number;
  paymentStatus: 'pending' | 'approved' | 'rejected' | 'refunded' | 'manual';
  mpPreferenceId: string | null;
  mpPaymentId: string | null;
  paidAt: string | null;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BoostMyContext {
  mode: 'player' | 'job';
  directoryType: BoostDirectoryType;
  hasEligibleTarget: boolean;
  hasScoutProfile?: boolean;
  organizationName?: string | null;
  scoutJobs?: Array<{
    id: string;
    title: string;
    positionSought: string;
    locationCity: string;
    locationCountry: string;
    isFeatured: boolean;
    featuredUntil: string | null;
  }>;
  profile?: {
    id: string;
    userId: string;
    fullName: string;
    primaryPosition: string;
    city: string;
    country: string;
    avatarUrl: string | null;
    isActiveSearch: boolean;
    isFeatured: boolean;
    featuredUntil: string | null;
  } | null;
}

export const boostsApi = {
  async getPlans(): Promise<
    ApiResponse<{
      isCheckoutEnabled: boolean;
      maxSlotsPerDirectory: number;
      plans: BoostPlanOption[];
      directoryMeta: Record<
        BoostDirectoryType,
        {
          id: BoostDirectoryType;
          label: string;
          shortLabel: string;
          path: string;
          targetType: 'player' | 'job';
          description: string;
        }
      >;
      directories: Record<BoostDirectoryType, BoostDirectorySlotStatus>;
      myContext: BoostMyContext | null;
      myOrders: FeaturedBoostOrderItem[];
    }>
  > {
    return request('/boosts/plans', { method: 'GET' });
  },

  async createCheckout(payload: {
    planId: BoostPlanId;
    jobId?: string;
  }): Promise<
    ApiResponse<{
      orderId: string;
      accessCode: string;
      amountArs: number;
      directoryType: BoostDirectoryType;
      init_point: string;
      sandbox_init_point?: string;
    }>
  > {
    return request('/boosts/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async verifyOrder(params: {
    boostId: string;
    paymentId?: string;
  }): Promise<ApiResponse<FeaturedBoostOrderItem>> {
    const qs = new URLSearchParams({ boost_id: params.boostId });
    if (params.paymentId) qs.set('payment_id', params.paymentId);
    return request(`/boosts/verify?${qs.toString()}`, { method: 'GET' });
  },

  async adminList(): Promise<
    ApiResponse<{
      orders: FeaturedBoostOrderItem[];
      directories: Record<BoostDirectoryType, BoostDirectorySlotStatus>;
      totalRevenueArs: number;
    }>
  > {
    return request('/boosts/admin/list', { method: 'GET' });
  },

  async adminCreateManual(payload: {
    userEmail?: string;
    jobId?: string;
    planId: BoostPlanId;
  }): Promise<ApiResponse<FeaturedBoostOrderItem>> {
    return request('/boosts/admin/manual', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

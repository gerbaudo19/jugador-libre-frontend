// Barrel modularizado del cliente API por dominio (auth, players, scouts/jobs, notificaciones/admin, ads)
export { API_BASE_URL, getStoredToken, setStoredToken, removeStoredToken } from './api/client';
export { authApi } from './api/auth';
export { playerApi } from './api/players';
export { scoutApi, jobApi, applicationApi } from './api/scouts-jobs';
export {
  type NotificationItemDTO,
  notificationApi,
  adminApi,
  type JobAlertItem,
  alertApi,
  contactApi,
} from './api/notifications-alerts-admin';
export {
  type AdPlacementTier,
  type AdTargetSection,
  type AdPlanDurationId,
  type DirectAdCampaignItem,
  type PublicServeAdItem,
  type SectionSlotAvailability,
  adsApi,
} from './api/ads';
export {
  type BoostDirectoryType,
  type BoostPlanId,
  type BoostPlanOption,
  type BoostDirectorySlotStatus,
  type FeaturedBoostOrderItem,
  type BoostMyContext,
  boostsApi,
} from './api/boosts';
export {
  type ScoutShortlistMeta,
  type HydratedShortlistPayload,
  shortlistApi,
} from './api/shortlists';

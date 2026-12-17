import type {
  AnalyticsRange,
  DemographicsResponse,
  DwellResponse,
  FootfallResponse,
  OccupancyResponse,
} from '@/types/analytics'
import { postValidated } from './axiosInstance'
import { demographicsSchema, dwellSchema, footfallSchema, occupancySchema } from './schemas'

export const analyticsApi = {
  footfall: (range: AnalyticsRange, signal?: AbortSignal): Promise<FootfallResponse> =>
    postValidated('/api/analytics/footfall', range, footfallSchema, { signal }),

  dwell: (range: AnalyticsRange, signal?: AbortSignal): Promise<DwellResponse> =>
    postValidated('/api/analytics/dwell', range, dwellSchema, { signal }),

  occupancy: (range: AnalyticsRange, signal?: AbortSignal): Promise<OccupancyResponse> =>
    postValidated('/api/analytics/occupancy', range, occupancySchema, { signal, timeout: 45_000 }),

  demographics: (range: AnalyticsRange, signal?: AbortSignal): Promise<DemographicsResponse> =>
    postValidated('/api/analytics/demographics', range, demographicsSchema, { signal, timeout: 45_000 }),
}

/** Body shared by every analytics endpoint. Times are UTC epoch millis. */
export interface AnalyticsRange {
  siteId: string
  fromUtc: number
  toUtc: number
}

/** POST /api/analytics/footfall */
export interface FootfallResponse extends AnalyticsRange {
  /** Count of entry events in the period (not unique visitors). */
  footfall: number
}

/** POST /api/analytics/dwell */
export interface DwellResponse extends AnalyticsRange {
  avgDwellMinutes: number
  dwellRecords: number
}

/** POST /api/analytics/occupancy — hourly buckets */
export interface OccupancyBucket {
  utc: number
  local: string
  /** Average number of people present during the hour. */
  avg: number
}
export interface OccupancyResponse extends AnalyticsRange {
  timezone: string
  buckets: OccupancyBucket[]
}

/** POST /api/analytics/demographics — hourly male/female buckets */
export interface DemographicsBucket {
  utc: number
  local: string
  male: number
  female: number
}
export interface DemographicsResponse extends AnalyticsRange {
  timezone: string
  buckets: DemographicsBucket[]
}

export type RangePreset = 'today' | '7d' | '30d'

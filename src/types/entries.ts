import type { AnalyticsRange } from './analytics'

/** POST /api/analytics/entry-exit request body */
export interface EntriesRequest extends AnalyticsRange {
  pageSize: number
  pageNumber: number
}

export interface EntryRecord {
  personId: string
  personName: string
  /** Present in live responses (not documented in Swagger) — treated as optional. */
  gender?: string | null
  zoneId: string
  zoneName: string
  severity: string
  entryUtc: number
  entryLocal: string
  exitUtc: number | null
  exitLocal: string | null
  dwellMinutes: number | null
}

export interface EntriesResponse {
  siteId: string
  totalRecords: number
  totalPages: number
  pageNumber: number
  pageSize: number
  records: EntryRecord[]
}

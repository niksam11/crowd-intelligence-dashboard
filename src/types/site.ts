export type SecurityLevel = 'high' | 'medium' | 'low'

export interface Zone {
  zoneId: string
  name: string
  securityLevel: SecurityLevel | string
}

/** GET /api/sites item */
export interface Site {
  siteId: string
  name: string
  city?: string
  country?: string
  timezone: string
  zones: Zone[]
}

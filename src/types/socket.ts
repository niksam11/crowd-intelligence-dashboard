export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'disconnected'

/** Payload of the `alert` Socket.IO event (observed on the staging server). */
export interface AlertPayload {
  ts: number
  eventId: string
  /** entry | exit | zone-entry | zone-exit */
  direction: string
  personName?: string
  personId?: string
  severity: string
  zoneName?: string
  zoneId?: string
  siteName?: string
  siteId: string
}

/** Payload of the `live_occupancy` Socket.IO event. */
export interface LiveOccupancyPayload {
  ts: number
  siteId: string
  siteOccupancy: number
  zoneId?: string
  zoneOccupancy?: number
  genderCount?: { male: number; female: number }
}

export interface SocketEventMap {
  alert: AlertPayload
  live_occupancy: LiveOccupancyPayload
}
export type SocketEventName = keyof SocketEventMap

/**
 * Tiny external store for live occupancy pushed over Socket.IO.
 * The server broadcasts `live_occupancy` for every site; we keep the latest
 * state per site so switching sites is instant, and components subscribe via
 * useSyncExternalStore — only the components watching the changed site re-render.
 */
import type { LiveOccupancyPayload } from '@/types/socket'

export interface LivePoint {
  ts: number
  value: number
}

export interface LiveSiteState {
  siteId: string
  siteOccupancy: number
  genderCount: { male: number; female: number } | null
  zones: Record<string, { occupancy: number; ts: number }>
  lastUpdated: number
  /** Rolling history of site occupancy samples (newest last). */
  history: LivePoint[]
  updates: number
}

const HISTORY_LIMIT = 90

let sites: Record<string, LiveSiteState> = {}
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export const liveStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get(siteId: string | null | undefined): LiveSiteState | undefined {
    return siteId ? sites[siteId] : undefined
  },
  ingest(p: LiveOccupancyPayload) {
    if (!p || typeof p.siteId !== 'string' || typeof p.siteOccupancy !== 'number') return
    const prev = sites[p.siteId]
    const ts = typeof p.ts === 'number' ? p.ts : Date.now()
    const zones = { ...(prev?.zones ?? {}) }
    if (p.zoneId && typeof p.zoneOccupancy === 'number') zones[p.zoneId] = { occupancy: p.zoneOccupancy, ts }
    const history = [...(prev?.history ?? []), { ts, value: p.siteOccupancy }]
    if (history.length > HISTORY_LIMIT) history.splice(0, history.length - HISTORY_LIMIT)
    sites = {
      ...sites,
      [p.siteId]: {
        siteId: p.siteId,
        siteOccupancy: p.siteOccupancy,
        genderCount:
          p.genderCount && typeof p.genderCount.male === 'number' && typeof p.genderCount.female === 'number'
            ? { male: p.genderCount.male, female: p.genderCount.female }
            : (prev?.genderCount ?? null),
        zones,
        lastUpdated: ts,
        history,
        updates: (prev?.updates ?? 0) + 1,
      },
    }
    emit()
  },
  reset() {
    sites = {}
    emit()
  },
}

import { useCallback, useSyncExternalStore } from 'react'
import { liveStore, type LiveSiteState } from '@/lib/liveStore'

/** Live occupancy for one site, fed by the `live_occupancy` Socket.IO event. */
export function useLiveOccupancy(siteId: string | null | undefined): LiveSiteState | undefined {
  const getSnapshot = useCallback(() => liveStore.get(siteId), [siteId])
  return useSyncExternalStore(liveStore.subscribe, getSnapshot, getSnapshot)
}

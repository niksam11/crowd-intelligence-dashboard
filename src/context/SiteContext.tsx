import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { sitesApi } from '@/api/sitesApi'
import type { ApiError } from '@/api/errors'
import { useApiQuery } from '@/hooks/useApiQuery'
import { useAuth } from '@/hooks/useAuth'
import type { Site } from '@/types/site'

const KEY = 'ci.selectedSite'

interface SiteContextValue {
  sites: Site[]
  site: Site | null
  selectSite: (siteId: string) => void
  isLoading: boolean
  error: ApiError | null
  retry: () => void
  siteName: (siteId: string) => string | undefined
}

const SiteContext = createContext<SiteContextValue | null>(null)

export function SiteProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const query = useApiQuery(session ? `sites:${session.user.id}` : null, (signal) => sitesApi.list(signal))
  const sites = useMemo(() => query.data ?? [], [query.data])

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  })

  // Fall back to the first site when nothing (or a stale id) is stored.
  useEffect(() => {
    if (sites.length && !sites.some((s) => s.siteId === selectedId)) setSelectedId(sites[0].siteId)
  }, [sites, selectedId])

  const selectSite = useCallback((siteId: string) => {
    setSelectedId(siteId)
    try {
      localStorage.setItem(KEY, siteId)
    } catch {
      /* ignore */
    }
  }, [])

  const value = useMemo<SiteContextValue>(() => {
    const byId = new Map(sites.map((s) => [s.siteId, s]))
    return {
      sites,
      site: (selectedId && byId.get(selectedId)) || null,
      selectSite,
      isLoading: query.isLoading,
      error: query.error,
      retry: query.refetch,
      siteName: (id) => byId.get(id)?.name,
    }
  }, [sites, selectedId, selectSite, query.isLoading, query.error, query.refetch])

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>')
  return ctx
}

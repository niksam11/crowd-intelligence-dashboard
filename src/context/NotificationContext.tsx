import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSite } from '@/context/SiteContext'
import { usePreferences, type ToastLevel } from '@/context/PreferencesContext'
import { useAuth } from '@/hooks/useAuth'
import { useSocketEvent } from '@/hooks/useSocket'
import type { AlertPayload } from '@/types/socket'

export interface StoredAlert extends AlertPayload {
  read: boolean
  receivedAt: number
}

const MAX_ALERTS = 200
const MAX_TOASTS = 3
const TOAST_MIN_GAP_MS = 3_500

export const severityRank = (s: string) => (s === 'high' ? 3 : s === 'medium' ? 2 : s === 'low' ? 1 : 0)
const toastThreshold: Record<ToastLevel, number> = { high: 3, medium: 2, all: 1, off: Infinity }

interface NotificationValue {
  /** Alerts in the current scope (selected site, or all sites), newest first. */
  alerts: StoredAlert[]
  unreadCount: number
  totalReceived: number
  toasts: StoredAlert[]
  panelOpen: boolean
  setPanelOpen: (open: boolean) => void
  markRead: (eventId: string) => void
  markAllRead: () => void
  clear: () => void
  dismissToast: (eventId: string) => void
}

const NotificationContext = createContext<NotificationValue | null>(null)

/** Notification centre — populated exclusively by real `alert` Socket.IO events. */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const { site } = useSite()
  const { prefs } = usePreferences()
  const [all, setAll] = useState<StoredAlert[]>([])
  const [toasts, setToasts] = useState<StoredAlert[]>([])
  const [panelOpen, setPanelOpen] = useState(false)
  const [totalReceived, setTotalReceived] = useState(0)
  const lastToastAt = useRef(0)
  const seen = useRef(new Set<string>())

  const siteId = site?.siteId ?? null
  const ctx = useRef({ siteId, prefs, panelOpen })
  ctx.current = { siteId, prefs, panelOpen }

  useSocketEvent('alert', (payload) => {
    if (!payload || typeof payload.eventId !== 'string' || typeof payload.siteId !== 'string') return
    if (seen.current.has(payload.eventId)) return // de-duplicate redelivered events
    seen.current.add(payload.eventId)
    if (seen.current.size > 2_000) seen.current = new Set(Array.from(seen.current).slice(-1_000))

    const item: StoredAlert = { ...payload, read: false, receivedAt: Date.now() }
    setAll((prev) => [item, ...prev].slice(0, MAX_ALERTS))
    setTotalReceived((n) => n + 1)

    const { siteId: current, prefs: p, panelOpen: open } = ctx.current
    const now = Date.now()
    if (
      !open &&
      payload.siteId === current &&
      severityRank(payload.severity) >= toastThreshold[p.toastLevel] &&
      now - lastToastAt.current >= TOAST_MIN_GAP_MS
    ) {
      lastToastAt.current = now
      setToasts((prev) => [item, ...prev].slice(0, MAX_TOASTS))
    }
  })

  // Clear everything on sign-out.
  useEffect(() => {
    if (!session) {
      setAll([])
      setToasts([])
      setTotalReceived(0)
      setPanelOpen(false)
      seen.current.clear()
    }
  }, [session])

  const alerts = useMemo(
    () => (prefs.notificationScope === 'all' || !siteId ? all : all.filter((a) => a.siteId === siteId)),
    [all, prefs.notificationScope, siteId],
  )
  const unreadCount = useMemo(() => alerts.reduce((n, a) => n + (a.read ? 0 : 1), 0), [alerts])

  const markRead = useCallback(
    (eventId: string) => setAll((prev) => prev.map((a) => (a.eventId === eventId ? { ...a, read: true } : a))),
    [],
  )
  const markAllRead = useCallback(() => setAll((prev) => prev.map((a) => (a.read ? a : { ...a, read: true }))), [])
  const clear = useCallback(() => {
    setAll([])
    setToasts([])
  }, [])
  const dismissToast = useCallback((eventId: string) => setToasts((prev) => prev.filter((t) => t.eventId !== eventId)), [])

  const value = useMemo<NotificationValue>(
    () => ({
      alerts,
      unreadCount,
      totalReceived,
      toasts,
      panelOpen,
      setPanelOpen,
      markRead,
      markAllRead,
      clear,
      dismissToast,
    }),
    [alerts, unreadCount, totalReceived, toasts, panelOpen, markRead, markAllRead, clear, dismissToast],
  )
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used inside <NotificationProvider>')
  return ctx
}

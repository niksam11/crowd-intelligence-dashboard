import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { io, type Socket } from 'socket.io-client'
import { env } from '@/config/env'
import { useAuth } from '@/hooks/useAuth'
import { liveStore } from '@/lib/liveStore'
import type { ConnectionStatus, SocketEventMap, SocketEventName } from '@/types/socket'

type Handler<E extends SocketEventName> = (payload: SocketEventMap[E]) => void

export interface SocketContextValue {
  status: ConnectionStatus
  socketId: string | null
  lastError: string | null
  lastEventAt: number | null
  reconnectAttempt: number
  reconnect: () => void
  /** Subscribe to a server event. Returns an unsubscribe function. */
  subscribe: <E extends SocketEventName>(event: E, handler: Handler<E>) => () => void
}

export const SocketContext = createContext<SocketContextValue | null>(null)

const EVENTS: SocketEventName[] = ['alert', 'live_occupancy']

/**
 * Owns the single Socket.IO connection for the authenticated session.
 * - connects only while a JWT is present, disconnects on logout
 * - one socket listener per event, fanned out to React subscribers, so
 *   components (and StrictMode double-mounts) can never stack duplicate listeners
 * - surfaces CONNECTING / CONNECTED / RECONNECTING / DISCONNECTED from real socket events
 */
export function SocketProvider({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth()
  const token = session?.token ?? null

  const socketRef = useRef<Socket | null>(null)
  const handlers = useRef(new Map<SocketEventName, Set<(p: unknown) => void>>())
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const [socketId, setSocketId] = useState<string | null>(null)
  const [lastError, setLastError] = useState<string | null>(null)
  const [lastEventAt, setLastEventAt] = useState<number | null>(null)
  const [reconnectAttempt, setReconnectAttempt] = useState(0)
  const lastEventRef = useRef(0)

  useEffect(() => {
    if (!token) return
    setStatus('connecting')
    const socket = io(env.socketUrl, {
      transports: ['websocket'],
      auth: { token },
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 10_000,
      timeout: 15_000,
    })
    socketRef.current = socket

    const dispatch = (event: SocketEventName) => (payload: unknown) => {
      const now = Date.now()
      // Throttle the "last event" indicator to avoid re-rendering the tree per message.
      if (now - lastEventRef.current > 1_000) {
        lastEventRef.current = now
        setLastEventAt(now)
      }
      if (event === 'live_occupancy') liveStore.ingest(payload as SocketEventMap['live_occupancy'])
      handlers.current.get(event)?.forEach((h) => {
        try {
          h(payload)
        } catch (err) {
          console.error(`[socket] handler for "${event}" failed`, err)
        }
      })
    }
    EVENTS.forEach((event) => socket.on(event, dispatch(event)))

    socket.on('connect', () => {
      setStatus('connected')
      setSocketId(socket.id ?? null)
      setLastError(null)
      setReconnectAttempt(0)
    })
    socket.on('disconnect', (reason) => {
      setSocketId(null)
      // "io client disconnect" = we closed it; otherwise socket.io retries automatically.
      setStatus(reason === 'io client disconnect' ? 'disconnected' : 'reconnecting')
    })
    socket.on('connect_error', (err) => {
      setLastError(err.message)
      if (/auth/i.test(err.message)) {
        // Handshake rejected by the auth middleware: the token is no longer valid.
        if (session?.expiresAt && session.expiresAt <= Date.now()) {
          logout('Your session expired. Please sign in again.')
          return
        }
      }
      // When the server rejects the handshake, socket.io stops retrying (socket.active === false).
      setStatus(socket.active ? 'reconnecting' : 'disconnected')
    })
    socket.io.on('reconnect_attempt', (attempt) => {
      setReconnectAttempt(attempt)
      setStatus('reconnecting')
    })
    socket.io.on('reconnect_failed', () => setStatus('disconnected'))

    const onOnline = () => {
      if (!socket.connected) socket.connect()
    }
    window.addEventListener('online', onOnline)

    return () => {
      window.removeEventListener('online', onOnline)
      socket.removeAllListeners()
      socket.io.removeAllListeners()
      socket.disconnect()
      socketRef.current = null
      setStatus('disconnected')
      setSocketId(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reconnect only when the token changes
  }, [token])

  // Drop cached live data when the user signs out.
  useEffect(() => {
    if (!token) liveStore.reset()
  }, [token])

  const reconnect = useCallback(() => {
    const s = socketRef.current
    if (!s) return
    setStatus('connecting')
    if (s.connected) s.disconnect()
    s.connect()
  }, [])

  const subscribe = useCallback<SocketContextValue['subscribe']>((event, handler) => {
    let set = handlers.current.get(event)
    if (!set) {
      set = new Set()
      handlers.current.set(event, set)
    }
    const h = handler as (p: unknown) => void
    set.add(h)
    return () => {
      set.delete(h)
    }
  }, [])

  const value = useMemo<SocketContextValue>(
    () => ({ status, socketId, lastError, lastEventAt, reconnectAttempt, reconnect, subscribe }),
    [status, socketId, lastError, lastEventAt, reconnectAttempt, reconnect, subscribe],
  )

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

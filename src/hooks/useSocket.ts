import { useContext, useEffect, useRef } from 'react'
import { SocketContext } from '@/context/SocketContext'
import type { SocketEventMap, SocketEventName } from '@/types/socket'

export function useSocket() {
  const ctx = useContext(SocketContext)
  if (!ctx) throw new Error('useSocket must be used inside <SocketProvider>')
  return ctx
}

/** Subscribe to a socket event for the lifetime of the component.
 *  The latest handler is always called without re-subscribing. */
export function useSocketEvent<E extends SocketEventName>(event: E, handler: (payload: SocketEventMap[E]) => void) {
  const { subscribe } = useSocket()
  const ref = useRef(handler)
  ref.current = handler
  useEffect(() => subscribe(event, (p) => ref.current(p)), [event, subscribe])
}

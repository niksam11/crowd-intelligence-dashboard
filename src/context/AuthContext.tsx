import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { authApi } from '@/api/authApi'
import { onAuthFailure } from '@/api/axiosInstance'
import { decodeJwt, expiryFromClaims, userFromClaims } from '@/lib/jwt'
import { tokenStorage } from '@/lib/tokenStorage'
import type { Session } from '@/types/auth'

export interface AuthContextValue {
  session: Session | null
  isAuthenticated: boolean
  /** One-off message for the login screen (e.g. "session expired"). */
  notice: string | null
  clearNotice: () => void
  login: (email: string, password: string, remember: boolean) => Promise<void>
  logout: (notice?: string) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

function sessionFromToken(token: string, fallbackEmail = ''): Session {
  const claims = decodeJwt(token)
  return { token, user: userFromClaims(claims, fallbackEmail), expiresAt: expiryFromClaims(claims) }
}

function restore(): { session: Session | null; notice: string | null } {
  const token = tokenStorage.get()
  if (!token) return { session: null, notice: null }
  const session = sessionFromToken(token)
  if (session.expiresAt && session.expiresAt <= Date.now()) {
    tokenStorage.clear()
    return { session: null, notice: 'Your session expired. Please sign in again.' }
  }
  return { session, notice: null }
}

const EXPIRED_MSG = 'Your session expired. Please sign in again.'

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = useRef(restore()).current
  const [session, setSession] = useState<Session | null>(initial.session)
  const [notice, setNotice] = useState<string | null>(initial.notice)

  const logout = useCallback((message?: string) => {
    tokenStorage.clear()
    setSession(null)
    setNotice(message ?? null)
  }, [])

  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    const { token } = await authApi.login({ email, password })
    tokenStorage.set(token, remember)
    setNotice(null)
    setSession(sessionFromToken(token, email))
  }, [])

  // Expire the session client-side exactly when the JWT does.
  useEffect(() => {
    if (!session?.expiresAt) return
    const ms = session.expiresAt - Date.now()
    if (ms <= 0) {
      logout(EXPIRED_MSG)
      return
    }
    const id = window.setTimeout(() => logout(EXPIRED_MSG), Math.min(ms, 2_147_000_000))
    return () => window.clearTimeout(id)
  }, [session, logout])

  // Any API call rejected with an invalid/expired token ends the session.
  useEffect(
    () =>
      onAuthFailure((reason) => {
        if (!tokenStorage.get()) return
        logout(reason === 'expired' ? EXPIRED_MSG : 'Please sign in to continue.')
      }),
    [logout],
  )

  // Keep tabs in sync: signing out in one tab signs out the others.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'ci.session.token' && e.newValue === null && session) logout()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [session, logout])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: !!session,
      notice,
      clearNotice: () => setNotice(null),
      login,
      logout,
    }),
    [session, notice, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

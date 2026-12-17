/**
 * Public runtime configuration. Values come from VITE_* variables at build time
 * (see .env.example). They are public by nature — never put secrets here.
 */
const STAGING = 'https://hiring-dev.internal.kloudspot.com'

function clean(url: string | undefined, fallback: string): string {
  const value = (url ?? '').trim() || fallback
  return value.replace(/\/+$/, '')
}

export const env = {
  apiBaseUrl: clean(import.meta.env.VITE_API_BASE_URL, STAGING),
  socketUrl: clean(import.meta.env.VITE_SOCKET_URL, clean(import.meta.env.VITE_API_BASE_URL, STAGING)),
  requestTimeoutMs: 30_000,
} as const

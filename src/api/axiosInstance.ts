import axios, { type AxiosRequestConfig } from 'axios'
import type { ZodType } from 'zod'
import { env } from '@/config/env'
import { tokenStorage } from '@/lib/tokenStorage'
import { createLimiter } from '@/lib/limiter'
import { ApiError, toApiError } from './errors'

/** At most 4 analytics/entries requests in flight; the rest wait their turn (timeouts start when a request is sent). */
const analyticsLimit = createLimiter(4)

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.requestTimeoutMs,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

/** Listeners notified when an authenticated request is rejected (expired/invalid token). */
type AuthFailureListener = (reason: 'expired' | 'unauthorized') => void
const authFailureListeners = new Set<AuthFailureListener>()
export function onAuthFailure(listener: AuthFailureListener) {
  authFailureListeners.add(listener)
  return () => {
    authFailureListeners.delete(listener)
  }
}

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const apiError = toApiError(error)
    const isLogin = typeof error?.config?.url === 'string' && error.config.url.includes('/api/auth/login')
    // The backend answers 401 for a missing token and 403 "Invalid or expired token".
    if (!isLogin && (apiError.kind === 'session_expired' || apiError.kind === 'unauthorized')) {
      const reason = apiError.kind === 'session_expired' ? 'expired' : 'unauthorized'
      authFailureListeners.forEach((l) => l(reason))
    }
    return Promise.reject(apiError)
  },
)

/** POST + runtime-validate the response body. */
export async function postValidated<T>(
  url: string,
  body: unknown,
  schema: ZodType<T>,
  config?: AxiosRequestConfig,
): Promise<T> {
  const send = async () => {
    const { data } = await http.post<unknown>(url, body, config)
    return schema.parse(data)
  }
  try {
    return url.startsWith('/api/analytics/') ? await analyticsLimit(send, config?.signal as AbortSignal | undefined) : await send()
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw new ApiError('cancelled', 'Request cancelled')
    throw toApiError(err)
  }
}

export async function getValidated<T>(url: string, schema: ZodType<T>, config?: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await http.get<unknown>(url, config)
    return schema.parse(data)
  } catch (err) {
    throw toApiError(err)
  }
}

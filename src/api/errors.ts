import axios from 'axios'
import { ZodError } from 'zod'

export type ApiErrorKind =
  | 'unauthorized'
  | 'session_expired'
  | 'validation'
  | 'not_found'
  | 'server'
  | 'network'
  | 'timeout'
  | 'cancelled'
  | 'invalid_response'
  | 'unknown'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }

  get retryable(): boolean {
    return this.kind === 'network' || this.kind === 'timeout' || this.kind === 'server' || this.kind === 'invalid_response'
  }
}

/** Pulls the human readable message out of the backend's error shapes:
 *  `{ errorMessage }`, `{ error }` or `{ message }`. */
function backendMessage(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined
  const d = data as Record<string, unknown>
  for (const key of ['errorMessage', 'error', 'message'] as const) {
    if (typeof d[key] === 'string' && d[key]) return d[key] as string
  }
  return undefined
}

/** Normalises anything thrown by axios / zod into an ApiError. Never includes request bodies. */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err
  if (err instanceof ZodError) {
    return new ApiError('invalid_response', 'The server returned data in an unexpected format.')
  }
  if (axios.isCancel(err)) return new ApiError('cancelled', 'Request cancelled')
  if (axios.isAxiosError(err)) {
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
      return new ApiError('timeout', 'The server took too long to respond. Please try again.')
    }
    if (err.code === 'ERR_CANCELED') return new ApiError('cancelled', 'Request cancelled')
    const status = err.response?.status
    if (!err.response) {
      return new ApiError('network', 'Unable to reach the server. Check your connection and try again.')
    }
    const msg = backendMessage(err.response.data)
    if (status === 401) return new ApiError('unauthorized', msg ?? 'You are not authorised.', status)
    if (status === 403) return new ApiError('session_expired', msg ?? 'Your session has expired.', status)
    if (status === 404) return new ApiError('not_found', msg ?? 'Resource not found.', status)
    if (status && status >= 400 && status < 500) return new ApiError('validation', msg ?? 'The request was rejected.', status)
    if (status && status >= 500) return new ApiError('server', 'The server ran into a problem. Please try again shortly.', status)
  }
  return new ApiError('unknown', 'Something went wrong. Please try again.')
}

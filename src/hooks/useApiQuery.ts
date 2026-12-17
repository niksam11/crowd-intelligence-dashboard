import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, toApiError } from '@/api/errors'

export interface QueryState<T> {
  data: T | undefined
  error: ApiError | null
  /** True only while there is no data yet. */
  isLoading: boolean
  /** True during any in-flight request, including background refetches. */
  isFetching: boolean
  updatedAt: number | null
  refetch: () => void
}

/**
 * Minimal data-fetching hook: keyed requests, AbortController cancellation on
 * key change/unmount, stale-while-revalidate (previous data kept while the next
 * key loads) and a manual refetch. `key = null` disables the query.
 */
export function useApiQuery<T>(key: string | null, fetcher: (signal: AbortSignal) => Promise<T>): QueryState<T> {
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<ApiError | null>(null)
  const [isFetching, setIsFetching] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (key === null) return
    const controller = new AbortController()
    setIsFetching(true)
    setError(null)
    // One automatic retry for transient failures (timeouts, 5xx, network blips).
    const run = () =>
      fetcherRef.current(controller.signal).catch(async (err: unknown) => {
        const apiErr = toApiError(err)
        if (!apiErr.retryable || controller.signal.aborted) throw apiErr
        await new Promise((r) => setTimeout(r, 1_200))
        if (controller.signal.aborted) throw apiErr
        return fetcherRef.current(controller.signal)
      })
    run()
      .then((result) => {
        if (controller.signal.aborted) return
        setData(result)
        setUpdatedAt(Date.now())
      })
      .catch((err: unknown) => {
        const apiErr = toApiError(err)
        if (controller.signal.aborted || apiErr.kind === 'cancelled') return
        setError(apiErr)
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsFetching(false)
      })
    return () => controller.abort()
  }, [key, nonce])

  const refetch = useCallback(() => setNonce((n) => n + 1), [])

  return {
    data,
    error,
    isLoading: data === undefined && (isFetching || (key !== null && !error)),
    isFetching,
    updatedAt,
    refetch,
  }
}

/**
 * Concurrency limiter. The analytics endpoints scan time-series files on the
 * server, so firing ~20 at once (dashboard load) just queues them in the browser
 * and the server; running a few at a time finishes sooner and avoids timeouts.
 */
export function createLimiter(max: number) {
  let active = 0
  const queue: (() => void)[] = []

  const next = () => {
    if (active >= max) return
    const run = queue.shift()
    if (run) run()
  }

  return function limit<T>(task: () => Promise<T>, signal?: AbortSignal): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const start = () => {
        if (signal?.aborted) {
          reject(new DOMException('Aborted', 'AbortError'))
          next()
          return
        }
        active++
        task()
          .then(resolve, reject)
          .finally(() => {
            active--
            next()
          })
      }
      queue.push(start)
      signal?.addEventListener('abort', () => {
        const i = queue.indexOf(start)
        if (i >= 0) {
          queue.splice(i, 1)
          reject(new DOMException('Aborted', 'AbortError'))
        }
      })
      next()
    })
  }
}

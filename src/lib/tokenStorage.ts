/**
 * Token persistence. The backend contract is a bearer JWT (no refresh token,
 * no cookie), so the token must live in web storage:
 *  - "Remember me" → localStorage (survives browser restarts until the JWT expires)
 *  - otherwise     → sessionStorage (cleared when the tab closes)
 * The token is never logged.
 */
const KEY = 'ci.session.token'

let memoryToken: string | null = null

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn()
  } catch {
    return fallback
  }
}

export const tokenStorage = {
  get(): string | null {
    if (memoryToken) return memoryToken
    memoryToken = safe(() => sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY), null)
    return memoryToken
  },
  set(token: string, remember: boolean) {
    memoryToken = token
    safe(() => {
      ;(remember ? localStorage : sessionStorage).setItem(KEY, token)
      ;(remember ? sessionStorage : localStorage).removeItem(KEY)
    }, undefined)
  },
  clear() {
    memoryToken = null
    safe(() => {
      localStorage.removeItem(KEY)
      sessionStorage.removeItem(KEY)
    }, undefined)
  },
}

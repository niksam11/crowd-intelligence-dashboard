import type { AuthUser, JwtClaims } from '@/types/auth'

/** Decodes (does NOT verify) the JWT payload. Verification is the server's job;
 *  the client only needs the display claims and the expiry. */
export function decodeJwt(token: string): JwtClaims | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
        .join(''),
    )
    const claims = JSON.parse(json) as JwtClaims
    return typeof claims === 'object' && claims ? claims : null
  } catch {
    return null
  }
}

export function userFromClaims(claims: JwtClaims | null, fallbackEmail: string): AuthUser {
  const email = claims?.email ?? fallbackEmail
  return {
    id: claims?.sub ?? email,
    email,
    name: claims?.name?.trim() || email.split('@')[0],
    role: claims?.role ?? 'user',
  }
}

export function expiryFromClaims(claims: JwtClaims | null): number | null {
  return claims?.exp ? claims.exp * 1000 : null
}

/** POST /api/auth/login request body (Swagger: Auth). */
export interface LoginRequest {
  email: string
  password: string
}

/** POST /api/auth/login 200 response — the backend returns only a JWT. */
export interface LoginResponse {
  token: string
}

/** Claims carried inside the JWT issued by the backend. */
export interface JwtClaims {
  sub: string
  email: string
  name?: string
  role?: string
  iat?: number
  exp?: number
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
}

export interface Session {
  token: string
  user: AuthUser
  /** Epoch millis at which the token expires (from the `exp` claim), if present. */
  expiresAt: number | null
}

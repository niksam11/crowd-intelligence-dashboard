import type { LoginRequest, LoginResponse } from '@/types/auth'
import { postValidated } from './axiosInstance'
import { ApiError } from './errors'
import { loginResponseSchema } from './schemas'

export const authApi = {
  async login(body: LoginRequest, signal?: AbortSignal): Promise<LoginResponse> {
    try {
      return await postValidated('/api/auth/login', body, loginResponseSchema, { signal })
    } catch (err) {
      if (err instanceof ApiError && (err.kind === 'unauthorized' || err.status === 401)) {
        throw new ApiError('unauthorized', 'Invalid email or password.', 401)
      }
      throw err
    }
  },
}

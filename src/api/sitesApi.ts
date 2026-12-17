import type { Site } from '@/types/site'
import { getValidated } from './axiosInstance'
import { sitesSchema } from './schemas'

export const sitesApi = {
  list: (signal?: AbortSignal): Promise<Site[]> => getValidated('/api/sites', sitesSchema, { signal }),
}

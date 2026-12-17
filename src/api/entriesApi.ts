import type { EntriesRequest, EntriesResponse } from '@/types/entries'
import { postValidated } from './axiosInstance'
import { entriesSchema } from './schemas'

export const entriesApi = {
  list: (body: EntriesRequest, signal?: AbortSignal): Promise<EntriesResponse> =>
    postValidated('/api/analytics/entry-exit', body, entriesSchema, { signal }),
}

/**
 * Runtime validation of backend responses. The shapes mirror Swagger plus what
 * the staging API actually returns — unknown fields are ignored, missing
 * required fields raise an `invalid_response` error instead of rendering garbage.
 */
import { z } from 'zod'

const range = {
  siteId: z.string(),
  fromUtc: z.number(),
  toUtc: z.number(),
}

export const loginResponseSchema = z.object({ token: z.string().min(10) })

export const zoneSchema = z.object({
  zoneId: z.string(),
  name: z.string(),
  securityLevel: z.string(),
})
export const sitesSchema = z.array(
  z.object({
    siteId: z.string(),
    name: z.string(),
    city: z.string().optional(),
    country: z.string().optional(),
    timezone: z.string(),
    zones: z.array(zoneSchema).default([]),
  }),
)

export const footfallSchema = z.object({ ...range, footfall: z.number() })

export const dwellSchema = z.object({
  ...range,
  avgDwellMinutes: z.number(),
  dwellRecords: z.number(),
})

export const occupancySchema = z.object({
  ...range,
  timezone: z.string(),
  buckets: z.array(z.object({ utc: z.number(), local: z.string(), avg: z.number() })),
})

export const demographicsSchema = z.object({
  ...range,
  timezone: z.string(),
  buckets: z.array(
    z.object({ utc: z.number(), local: z.string(), male: z.number(), female: z.number() }),
  ),
})

export const entriesSchema = z.object({
  siteId: z.string(),
  totalRecords: z.number(),
  totalPages: z.number(),
  pageNumber: z.number(),
  pageSize: z.number(),
  records: z.array(
    z.object({
      personId: z.string(),
      personName: z.string(),
      gender: z.string().nullable().optional(),
      zoneId: z.string(),
      zoneName: z.string(),
      severity: z.string(),
      entryUtc: z.number(),
      entryLocal: z.string(),
      exitUtc: z.number().nullable(),
      exitLocal: z.string().nullable(),
      dwellMinutes: z.number().nullable(),
    }),
  ),
})

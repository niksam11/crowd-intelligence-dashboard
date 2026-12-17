import type { RangePreset } from '@/types/analytics'

const HOUR = 3_600_000
const DAY = 24 * HOUR

const partsCache = new Map<string, Intl.DateTimeFormat>()
function partsFormatter(timeZone: string) {
  let f = partsCache.get(timeZone)
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    partsCache.set(timeZone, f)
  }
  return f
}

/** Offset (ms) of `timeZone` from UTC at instant `at`. */
export function tzOffsetMs(timeZone: string, at: number): number {
  try {
    const p = Object.fromEntries(partsFormatter(timeZone).formatToParts(at).map((x) => [x.type, x.value]))
    const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
    return asUtc - Math.floor(at / 1000) * 1000
  } catch {
    return -new Date(at).getTimezoneOffset() * 60_000
  }
}

/** UTC epoch millis of local midnight (in `timeZone`) for the day containing `at`. */
export function startOfDayInZone(timeZone: string, at: number = Date.now()): number {
  const offset = tzOffsetMs(timeZone, at)
  const local = at + offset
  const localMidnight = local - (((local % DAY) + DAY) % DAY)
  // Re-evaluate the offset at midnight to stay correct across DST transitions.
  return localMidnight - tzOffsetMs(timeZone, localMidnight - offset)
}

export interface TimeRange {
  fromUtc: number
  toUtc: number
}

/** Range for a preset, anchored on the site's local calendar. */
export function rangeForPreset(preset: RangePreset, timeZone: string, now: number = Date.now()): TimeRange {
  const today = startOfDayInZone(timeZone, now)
  switch (preset) {
    case 'today':
      return { fromUtc: today, toUtc: now }
    case '7d':
      return { fromUtc: startOfDayInZone(timeZone, today - 6 * DAY + HOUR), toUtc: now }
    case '30d':
      return { fromUtc: startOfDayInZone(timeZone, today - 29 * DAY + HOUR), toUtc: now }
  }
}

/** Same elapsed window, one day earlier — used for honest "vs yesterday" comparisons. */
export function yesterdaySamePeriod(timeZone: string, now: number = Date.now()): TimeRange {
  const todayStart = startOfDayInZone(timeZone, now)
  const yStart = startOfDayInZone(timeZone, todayStart - HOUR)
  return { fromUtc: yStart, toUtc: yStart + (now - todayStart) }
}

/** The last `days` local calendar days (oldest first), the last one being today-so-far. */
export function lastNDays(timeZone: string, days: number, now: number = Date.now()): TimeRange[] {
  const out: TimeRange[] = []
  let end = now
  let start = startOfDayInZone(timeZone, now)
  for (let i = 0; i < days; i++) {
    out.unshift({ fromUtc: start, toUtc: end })
    end = start
    start = startOfDayInZone(timeZone, start - HOUR)
  }
  return out
}

const fmtCache = new Map<string, Intl.DateTimeFormat>()
export function formatInZone(at: number, timeZone: string, opts: Intl.DateTimeFormatOptions): string {
  const key = timeZone + JSON.stringify(opts)
  let f = fmtCache.get(key)
  if (!f) {
    try {
      f = new Intl.DateTimeFormat('en-GB', { timeZone, ...opts })
    } catch {
      f = new Intl.DateTimeFormat('en-GB', opts)
    }
    fmtCache.set(key, f)
  }
  return f.format(at)
}

export const fmt = {
  time: (at: number, tz: string) => formatInZone(at, tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  timeSec: (at: number, tz: string) =>
    formatInZone(at, tz, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }),
  day: (at: number, tz: string) => formatInZone(at, tz, { day: '2-digit', month: 'short' }),
  weekday: (at: number, tz: string) => formatInZone(at, tz, { weekday: 'short', day: '2-digit' }),
  dateTime: (at: number, tz: string) =>
    formatInZone(at, tz, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  fullDate: (at: number, tz: string) =>
    formatInZone(at, tz, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  tzAbbr: (at: number, tz: string) => {
    try {
      return (
        new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
          .formatToParts(at)
          .find((p) => p.type === 'timeZoneName')?.value ?? tz
      )
    } catch {
      return tz
    }
  },
}

/** Compact relative time: "now", "12s", "4m", "2h", "3d". */
export function relativeShort(at: number, now: number = Date.now()): string {
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 5) return 'now'
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

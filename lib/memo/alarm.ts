import { dayKey, formatDay, formatShortDay, timeKey } from "@/lib/memo/dates"

/** A day and time on this device's clock. */
export type AlarmParts = { day: string; time: string }

export const partsOf = (iso: string): AlarmParts => {
  const d = new Date(iso)
  return { day: dayKey(d), time: timeKey(d) }
}

/** The instant a local day and time mean on this device. */
export function alarmAt({ day, time }: AlarmParts) {
  const [y, m, d] = day.split("-").map(Number)
  const [hh, mm] = time.split(":").map(Number)
  return new Date(y, m - 1, d, hh, mm).toISOString()
}

/** `12월 11일 (금) 09:00` */
export function formatAlarm(iso: string) {
  const { day, time } = partsOf(iso)
  return `${formatDay(day)} ${time}`
}

/** `12월 11일 09:00` */
export function formatShortAlarm(iso: string) {
  const { day, time } = partsOf(iso)
  return `${formatShortDay(day)} ${time}`
}

export const isPast = (iso: string, now = new Date()) => new Date(iso).getTime() <= now.getTime()

const plusDays = (now: Date, days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days)

/** What the time picker starts at: tomorrow 09:00. */
export const defaultAlarm = (now = new Date()): AlarmParts => ({ day: dayKey(plusDays(now, 1)), time: "09:00" })

export function quickPicks(now = new Date()): (AlarmParts & { label: string })[] {
  const step = 5 * 60 * 1000
  // Times are picked in 5-minute steps.
  const inAnHour = new Date(Math.ceil((now.getTime() + 60 * 60 * 1000) / step) * step)
  const toSaturday = (6 - now.getDay() + 7) % 7 || 7
  return [
    { label: "1시간 뒤", ...partsOf(inAnHour.toISOString()) },
    { label: "내일 아침 9시", ...defaultAlarm(now) },
    { label: "토요일 오전 10시", day: dayKey(plusDays(now, toSaturday)), time: "10:00" },
  ]
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"]

const pad = (n: number) => String(n).padStart(2, "0")

export function dayKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function timeKey(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function parseDayKey(key: string) {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y, m - 1, d)
}

/** `12월 10일 (목)` */
export function formatDay(key: string) {
  const d = parseDayKey(key)
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]})`
}

/** `12월 10일` */
export function formatShortDay(key: string) {
  const d = parseDayKey(key)
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

/** `2025.3.4` */
export function formatDotDay(key: string) {
  const d = parseDayKey(key)
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`
}

export function firstOfMonth(key: string) {
  return `${key.slice(0, 8)}01`
}

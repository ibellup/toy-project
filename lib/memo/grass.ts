import { dayKey, parseDayKey } from "@/lib/memo/dates"
import type { Memo } from "@/lib/memo/types"

export type GrassCell = { day: string; count: number; level: 0 | 1 | 2 | 3 | 4; future: boolean }
export type GrassWeek = { start: string; monthLabel: string | null; cells: GrassCell[] }

/** Sunday-start weeks ending with the week that holds `today`. */
export function buildGrass(memos: Memo[], today: string, weeks: number): GrassWeek[] {
  const counts = new Map<string, number>()
  for (const m of memos) {
    if (!m.trashedAt) counts.set(m.day, (counts.get(m.day) ?? 0) + 1)
  }
  const t = parseDayKey(today)
  const first = new Date(t.getFullYear(), t.getMonth(), t.getDate() - t.getDay() - (weeks - 1) * 7)

  return Array.from({ length: weeks }, (_, w) => {
    const start = new Date(first.getFullYear(), first.getMonth(), first.getDate() + w * 7)
    const cells = Array.from({ length: 7 }, (_, d) => {
      const day = dayKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + d))
      const count = counts.get(day) ?? 0
      return { day, count, level: Math.min(count, 4) as GrassCell["level"], future: day > today }
    })
    const monthLabel = w > 0 && start.getDate() <= 7 ? `${start.getMonth() + 1}월` : null
    return { start: dayKey(start), monthLabel, cells }
  })
}

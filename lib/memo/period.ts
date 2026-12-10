import type { Memo } from "@/lib/memo/types"

export type PeriodKind = "day" | "month" | "year" | "all" | "range"

export type Period = {
  kind: PeriodKind
  /** Selected day for `day`. */
  day: string
  /** Inclusive bounds for `range`. */
  from: string
  to: string
}

export function inPeriod(memo: Memo, period: Period, today: string): boolean {
  switch (period.kind) {
    case "day":
      return memo.day === period.day
    case "month":
      return memo.day.slice(0, 7) === today.slice(0, 7)
    case "year":
      return memo.day.slice(0, 4) === today.slice(0, 4)
    case "all":
      return true
    case "range":
      return memo.day >= period.from && memo.day <= period.to
  }
}

import { describe, expect, it } from "vitest"

import { inPeriod, type Period } from "@/lib/memo/period"
import type { Memo } from "@/lib/memo/types"

const TODAY = "2026-12-10"
const memo = (day: string): Memo => ({ id: day, day, time: "09:00", typeId: "retro", text: "메모" })
const period = (p: Partial<Period>): Period => ({ kind: "day", day: TODAY, from: "2026-12-01", to: TODAY, ...p })

describe("기간", () => {
  it("하루는 고른 날의 메모만 포함한다", () => {
    const p = period({ kind: "day", day: "2026-12-06" })
    expect(inPeriod(memo("2026-12-06"), p, TODAY)).toBe(true)
    expect(inPeriod(memo("2026-12-07"), p, TODAY)).toBe(false)
  })

  it("이번 달은 달력 기준으로 그달 1일부터 포함한다", () => {
    const p = period({ kind: "month" })
    expect(inPeriod(memo("2026-12-01"), p, TODAY)).toBe(true)
    expect(inPeriod(memo("2026-11-30"), p, TODAY)).toBe(false)
  })

  it("올해는 1월 1일부터 포함하고 지난해는 뺀다", () => {
    const p = period({ kind: "year" })
    expect(inPeriod(memo("2026-01-01"), p, TODAY)).toBe(true)
    expect(inPeriod(memo("2025-12-31"), p, TODAY)).toBe(false)
  })

  it("전체는 모든 메모를 포함한다", () => {
    expect(inPeriod(memo("2020-05-05"), period({ kind: "all" }), TODAY)).toBe(true)
  })

  it("기간은 시작일과 종료일을 모두 포함한다", () => {
    const p = period({ kind: "range", from: "2026-11-03", to: "2026-11-05" })
    expect(inPeriod(memo("2026-11-03"), p, TODAY)).toBe(true)
    expect(inPeriod(memo("2026-11-05"), p, TODAY)).toBe(true)
    expect(inPeriod(memo("2026-11-06"), p, TODAY)).toBe(false)
    expect(inPeriod(memo("2026-11-02"), p, TODAY)).toBe(false)
  })
})

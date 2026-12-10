import { describe, expect, it } from "vitest"

import { buildGrass } from "@/lib/memo/grass"
import type { Memo } from "@/lib/memo/types"

const memo = (day: string, extra: Partial<Memo> = {}): Memo => ({ id: `${day}-${Math.random()}`, day, time: "09:00", typeId: "retro", text: "메모", ...extra })

describe("잔디", () => {
  // 2026-12-10 is a Thursday.
  const today = "2026-12-10"

  it("이번 주를 포함한 15주를 일요일부터 한 주씩 보여 준다", () => {
    const weeks = buildGrass([], today, 15)
    expect(weeks).toHaveLength(15)
    expect(weeks[14].start).toBe("2026-12-06")
    expect(weeks[0].start).toBe("2026-08-30")
    expect(weeks.every((w) => w.cells.length === 7)).toBe(true)
  })

  it("오늘 이후의 칸은 미래로 표시한다", () => {
    const last = buildGrass([], today, 15)[14].cells
    expect(last.map((c) => c.future)).toEqual([false, false, false, false, false, true, true])
  })

  it("메모 개수로 진하기를 정하고 4개 이상은 가장 진하게 한다", () => {
    const memos = [memo("2026-12-07"), memo("2026-12-08"), memo("2026-12-08"), ...Array.from({ length: 6 }, () => memo("2026-12-09"))]
    const cells = buildGrass(memos, today, 15)[14].cells
    expect(cells.map((c) => c.level)).toEqual([0, 1, 2, 4, 0, 0, 0])
    expect(cells[3].count).toBe(6)
  })

  it("휴지통의 메모는 세지 않는다", () => {
    const cells = buildGrass([memo("2026-12-10", { trashedAt: "2026-12-10" })], today, 15)[14].cells
    expect(cells[4].count).toBe(0)
  })

  it("각 달이 시작되는 주에만 달 이름을 붙인다", () => {
    const labels = buildGrass([], today, 15).map((w) => w.monthLabel)
    // weeks starting 9/6, 10/4, 11/1, 12/6 begin inside a new month's first 7 days
    expect(labels.filter(Boolean)).toEqual(["9월", "10월", "11월", "12월"])
    expect(labels[0]).toBeNull()
  })
})

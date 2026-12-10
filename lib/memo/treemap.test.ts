import { describe, expect, it } from "vitest"

import { squarify } from "@/lib/memo/treemap"

describe("트리맵 배치", () => {
  const rect = { x: 0, y: 0, w: 340, h: 220 }
  const items = [6, 3, 1].map((value) => ({ value, data: value }))

  it("각 칸의 넓이는 개수에 비례하고 전체 영역을 채운다", () => {
    const out = squarify(items, rect)
    const area = 340 * 220
    // 6/10, 3/10, 1/10 of the whole area
    expect(out.map((r) => Math.round((r.w * r.h) / area * 100))).toEqual([60, 30, 10])
  })

  it("칸이 영역 밖으로 나가지 않는다", () => {
    for (const r of squarify(items, rect)) {
      expect(r.x).toBeGreaterThanOrEqual(0)
      expect(r.y).toBeGreaterThanOrEqual(0)
      expect(r.x + r.w).toBeLessThanOrEqual(340.0001)
      expect(r.y + r.h).toBeLessThanOrEqual(220.0001)
    }
  })
})

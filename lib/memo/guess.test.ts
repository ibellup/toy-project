import { describe, expect, it } from "vitest"

import { defaultTypes, RETRO_ID } from "@/lib/memo/defaults"
import { guessType } from "@/lib/memo/guess"
import type { MemoType } from "@/lib/memo/types"

describe("종류 추측", () => {
  it("운동 단어가 든 문장은 운동으로 추측한다", () => {
    expect(guessType("헬스 스쿼트 5세트", defaultTypes())).toBe("exercise")
  })

  it("맞는 단어가 없으면 오늘의 한 줄 회고로 추측한다", () => {
    expect(guessType("점심은 회사 앞 국밥", defaultTypes())).toBe(RETRO_ID)
  })

  it("단어가 가장 많이 들어 있는 종류를 고른다", () => {
    // 공부 단어 2개(기출, 문제) vs 할 일 단어 1개(까지)
    expect(guessType("내일까지 기출 문제 풀기", defaultTypes())).toBe("study")
  })

  it("단어 수가 같으면 목록에서 앞에 있는 종류를 고른다", () => {
    const types: MemoType[] = [
      { id: "retro", name: "회고", color: "teal", fixed: true, words: [] },
      { id: "a", name: "가", color: "rose", words: ["사과"] },
      { id: "b", name: "나", color: "blue", words: ["배"] },
    ]
    expect(guessType("사과와 배", types)).toBe("a")
  })

  it("띄어쓰기를 무시하고 단어를 찾는다", () => {
    expect(guessType("헬 스 다녀옴", defaultTypes())).toBe("exercise")
  })
})

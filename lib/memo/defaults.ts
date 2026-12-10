import type { ColorId, MemoState, MemoType } from "@/lib/memo/types"

export const RETRO_ID = "retro"
export const MAX_TYPES = 10
export const MAX_MEMO_LENGTH = 100
export const MAX_TYPE_NAME_LENGTH = 12

/** One color per type, in the order new types take them. */
export const PALETTE: { id: ColorId; label: string; token: string; darkText: boolean }[] = [
  { id: "rose", label: "장미", token: "--chart-1", darkText: true },
  { id: "orange", label: "주황", token: "--chart-2", darkText: true },
  { id: "blue", label: "파랑", token: "--chart-3", darkText: false },
  { id: "amber", label: "호박", token: "--chart-4", darkText: true },
  { id: "violet", label: "보라", token: "--chart-5", darkText: false },
  { id: "teal", label: "청록", token: "--type-6", darkText: true },
  { id: "fuchsia", label: "자홍", token: "--type-7", darkText: false },
  { id: "slate", label: "회청", token: "--type-8", darkText: false },
  { id: "lime", label: "연두", token: "--type-9", darkText: false },
  { id: "brown", label: "갈색", token: "--type-10", darkText: false },
]

export function colorOf(id: ColorId) {
  return PALETTE.find((p) => p.id === id) ?? PALETTE[0]
}

export function colorVar(id: ColorId) {
  return `var(${colorOf(id).token})`
}

export function defaultTypes(): MemoType[] {
  return [
    { id: RETRO_ID, name: "오늘의 한 줄 회고", color: "teal", fixed: true, words: ["오늘은", "하루", "회고"] },
    { id: "anniv", name: "기념일", color: "rose", words: ["기념일", "생일", "생신", "주년", "결혼", "축하", "100일"] },
    { id: "exercise", name: "운동", color: "orange", words: ["운동", "헬스", "스쿼트", "러닝", "달리", "km", "걸었", "수영", "요가", "세트"] },
    { id: "study", name: "공부", color: "blue", words: ["공부", "자격증", "기출", "문제", "챕터", "강의", "시험", "복습", "인강"] },
    { id: "idea", name: "아이디어", color: "amber", words: ["아이디어", "만들면", "어떨까", "떠올", "앱", "서비스"] },
    { id: "todo", name: "할 일", color: "violet", words: ["해야", "하기", "예약", "까지", "제출", "사야", "챙기", "잊지"] },
  ]
}

export function initialState(): MemoState {
  return { types: defaultTypes(), memos: [] }
}

/** Text color that stays readable on the type color in both themes. */
export function inkVar(id: ColorId) {
  return colorOf(id).darkText ? "var(--type-ink-dark)" : "var(--type-ink-light)"
}

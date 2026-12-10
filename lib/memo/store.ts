import { initialState, RETRO_ID } from "@/lib/memo/defaults"
import type { Memo, MemoState } from "@/lib/memo/types"

/** Interim browser-only storage; replaced when login and server storage arrive. */
export const STORAGE_KEY = "memo-app:v1"

export type MemoAction =
  | { type: "add"; memo: Memo }
  | { type: "edit"; id: string; text: string; typeId: string }
  | { type: "trash"; id: string; at: string }
  | { type: "restore"; id: string }
  | { type: "emptyTrash" }

export function memoReducer(state: MemoState, action: MemoAction): MemoState {
  const update = (id: string, change: (m: Memo) => Memo) => ({
    ...state,
    memos: state.memos.map((m) => (m.id === id ? change(m) : m)),
  })
  switch (action.type) {
    case "add":
      return { ...state, memos: [...state.memos, action.memo] }
    case "edit":
      return update(action.id, (m) => ({ ...m, text: action.text, typeId: action.typeId }))
    case "trash":
      return update(action.id, (m) => ({
        ...m,
        trashedAt: action.at,
        trashedTypeName: state.types.find((t) => t.id === m.typeId)?.name,
      }))
    case "restore":
      return update(action.id, (m) => ({
        id: m.id,
        day: m.day,
        time: m.time,
        text: m.text,
        typeId: state.types.some((t) => t.id === m.typeId) ? m.typeId : RETRO_ID,
      }))
    case "emptyTrash":
      return { ...state, memos: state.memos.filter((m) => !m.trashedAt) }
  }
}

export function loadState(): MemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<MemoState>
    if (Array.isArray(parsed.types) && parsed.types.length && Array.isArray(parsed.memos)) {
      return { types: parsed.types, memos: parsed.memos }
    }
  } catch {
    // Unreadable data falls back to a fresh start.
  }
  return initialState()
}

export function saveState(state: MemoState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export const liveMemos = (memos: Memo[]) => memos.filter((m) => !m.trashedAt)
export const trashedMemos = (memos: Memo[]) => memos.filter((m) => m.trashedAt)

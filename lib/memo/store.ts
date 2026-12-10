import { initialState } from "@/lib/memo/defaults"
import type { Memo, MemoState } from "@/lib/memo/types"

/** Interim browser-only storage; replaced when login and server storage arrive. */
export const STORAGE_KEY = "memo-app:v1"

export type MemoAction = { type: "add"; memo: Memo }

export function memoReducer(state: MemoState, action: MemoAction): MemoState {
  switch (action.type) {
    case "add":
      return { ...state, memos: [...state.memos, action.memo] }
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

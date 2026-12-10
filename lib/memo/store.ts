import { initialState, RETRO_ID } from "@/lib/memo/defaults"
import type { Memo, MemoState, MemoType } from "@/lib/memo/types"

/** Interim browser-only storage; replaced when login and server storage arrive. */
export const STORAGE_KEY = "memo-app:v1"

export type MemoAction =
  | { type: "load"; state: MemoState }
  | { type: "add"; memo: Memo }
  | { type: "edit"; id: string; text: string; typeId: string }
  | { type: "trash"; id: string; at: string }
  | { type: "restore"; id: string }
  | { type: "emptyTrash" }
  | { type: "addType"; memoType: MemoType }
  | { type: "updateType"; id: string; patch: Partial<Pick<MemoType, "name" | "color" | "words">> }
  | { type: "deleteType"; id: string; at: string }

export function memoReducer(state: MemoState, action: MemoAction): MemoState {
  const update = (id: string, change: (m: Memo) => Memo) => ({
    ...state,
    memos: state.memos.map((m) => (m.id === id ? change(m) : m)),
  })
  switch (action.type) {
    case "load":
      return action.state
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
    case "addType":
      return { ...state, types: [...state.types, action.memoType] }
    case "updateType":
      return { ...state, types: state.types.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)) }
    case "deleteType": {
      const doomed = state.types.find((t) => t.id === action.id)
      if (!doomed || doomed.fixed) return state
      return {
        types: state.types.filter((t) => t.id !== action.id),
        memos: state.memos.map((m) =>
          m.typeId === action.id && !m.trashedAt ? { ...m, trashedAt: action.at, trashedTypeName: doomed.name } : m
        ),
      }
    }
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
  // A blank type name exists only mid-edit; keep the last named state on disk.
  if (state.types.some((t) => !t.name.trim())) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export const liveMemos = (memos: Memo[]) => memos.filter((m) => !m.trashedAt)
export const trashedMemos = (memos: Memo[]) => memos.filter((m) => m.trashedAt)

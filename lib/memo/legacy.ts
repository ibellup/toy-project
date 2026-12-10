import { MAX_TYPES, RETRO_ID } from "@/lib/memo/defaults"
import type { MemoState } from "@/lib/memo/types"

/** Where memos lived in this browser before accounts; read once to move them. */
export const LEGACY_STORAGE_KEY = "memo-app:v1"

/** Memos this browser kept before accounts, or null when there are none to move (the leftovers are cleared). */
export function readLegacy(): MemoState | null {
  let legacy: MemoState | null = null
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<MemoState>) : null
    if (parsed && Array.isArray(parsed.types) && Array.isArray(parsed.memos) && parsed.memos.length) {
      legacy = { types: parsed.types, memos: parsed.memos }
    }
  } catch {
    // Unreadable data has nothing to move.
  }
  if (!legacy) forgetLegacy()
  return legacy
}

export function forgetLegacy() {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY)
  } catch {
    // Storage unavailable: nothing is kept there either.
  }
}

/**
 * Merge this browser's memos into the account. A type the account already has keeps the account's name
 * and color; a new type joins while there is room and its color is free, otherwise its memos go to 회고.
 */
export function mergeLegacy(account: MemoState, legacy: MemoState): MemoState {
  const types = [...account.types]
  for (const t of legacy.types) {
    if (types.some((a) => a.id === t.id)) continue
    if (types.length >= MAX_TYPES || types.some((a) => a.color === t.color)) continue
    types.push(t)
  }
  const known = new Set(account.memos.map((m) => m.id))
  const moved = legacy.memos
    .filter((m) => !known.has(m.id))
    .map((m) => (types.some((t) => t.id === m.typeId) ? m : { ...m, typeId: RETRO_ID }))
  return { types, memos: [...account.memos, ...moved] }
}

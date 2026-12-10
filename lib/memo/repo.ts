import type { Memo, MemoState, MemoType } from "@/lib/memo/types"

/** Row-level changes that turn one saved state into the next. */
export type MemoChanges = {
  upsertTypes: { type: MemoType; position: number }[]
  deleteTypeIds: string[]
  upsertMemos: Memo[]
  deleteMemoIds: string[]
}

/** Where the signed-in account's memos are kept. */
export interface MemoRepo {
  /** The account's state; cached until `remember` replaces it or `fresh` is asked for. */
  read(options?: { fresh?: boolean }): Promise<MemoState>
  write(changes: MemoChanges): Promise<void>
  /** Keep the latest saved state so another screen opened later starts from it. */
  remember(state: MemoState): void
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export function diffState(prev: MemoState, next: MemoState): MemoChanges {
  const prevTypes = new Map(prev.types.map((t, i) => [t.id, { t, i }]))
  const prevMemos = new Map(prev.memos.map((m) => [m.id, m]))
  const nextTypeIds = new Set(next.types.map((t) => t.id))
  const nextMemoIds = new Set(next.memos.map((m) => m.id))
  return {
    upsertTypes: next.types
      .map((type, position) => ({ type, position }))
      .filter(({ type, position }) => {
        const old = prevTypes.get(type.id)
        return !old || old.i !== position || !same(old.t, type)
      }),
    deleteTypeIds: prev.types.filter((t) => !nextTypeIds.has(t.id)).map((t) => t.id),
    upsertMemos: next.memos.filter((m) => !same(prevMemos.get(m.id), m)),
    deleteMemoIds: prev.memos.filter((m) => !nextMemoIds.has(m.id)).map((m) => m.id),
  }
}

export const hasChanges = (c: MemoChanges) =>
  c.upsertTypes.length + c.deleteTypeIds.length + c.upsertMemos.length + c.deleteMemoIds.length > 0

/** A promise React's `use` reads synchronously, for a state already in hand. */
export function settled<T>(value: T): Promise<T> {
  return Object.assign(Promise.resolve(value), { status: "fulfilled", value })
}

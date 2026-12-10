import { initialState } from "@/lib/memo/defaults"
import { settled, type MemoChanges, type MemoRepo } from "@/lib/memo/repo"
import type { MemoState } from "@/lib/memo/types"

/** An in-memory account, standing in for the server in tests. */
export function createMemoryRepo() {
  let stored: MemoState = initialState()
  let cache: Promise<MemoState> | null = null
  let failNext = false
  let offline = false
  const clone = (s: MemoState): MemoState => JSON.parse(JSON.stringify(s))

  const repo: MemoRepo & {
    stored: () => MemoState
    seed: (state: MemoState) => void
    failNextWrite: () => void
    /** Writes fail and reads never answer, as when the connection drops. */
    goOffline: () => void
    reset: () => void
  } = {
    read({ fresh } = {}) {
      if (offline) return new Promise<MemoState>(() => {})
      if (fresh || !cache) cache = settled(clone(stored))
      return cache
    },
    async write(c: MemoChanges) {
      if (failNext || offline) {
        failNext = false
        throw new Error("offline")
      }
      const types = new Map(stored.types.map((t, i) => [t.id, { t, i }]))
      c.deleteTypeIds.forEach((id) => types.delete(id))
      c.upsertTypes.forEach(({ type, position }) => types.set(type.id, { t: type, i: position }))
      const memos = new Map(stored.memos.map((m) => [m.id, m]))
      c.deleteMemoIds.forEach((id) => memos.delete(id))
      c.upsertMemos.forEach((m) => memos.set(m.id, m))
      stored = clone({
        types: [...types.values()].sort((a, b) => a.i - b.i).map((x) => x.t),
        memos: [...memos.values()],
      })
    },
    remember(state) {
      cache = settled(clone(state))
    },
    stored: () => clone(stored),
    seed(state) {
      stored = clone(state)
      cache = null
    },
    failNextWrite() {
      failNext = true
    },
    goOffline() {
      offline = true
    },
    reset() {
      stored = initialState()
      cache = null
      failNext = false
      offline = false
    },
  }
  return repo
}

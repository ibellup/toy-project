import { defaultTypes } from "@/lib/memo/defaults"
import { settled, type MemoChanges, type MemoRepo } from "@/lib/memo/repo"
import type { ColorId, Memo, MemoState, MemoType } from "@/lib/memo/types"
import { createClient } from "@/lib/supabase/client"

type TypeRow = { id: string; name: string; color: string; words: string[]; fixed: boolean; position: number }
type MemoRow = {
  id: string
  day: string
  time: string
  type_id: string
  text: string
  trashed_at: string | null
  trashed_type_name: string | null
  alarm_at: string | null
}

const PAGE = 1000

const typeRow = (userId: string, type: MemoType, position: number) => ({
  user_id: userId,
  id: type.id,
  name: type.name,
  color: type.color,
  words: type.words,
  fixed: !!type.fixed,
  position,
})

const memoRow = (userId: string, m: Memo) => ({
  user_id: userId,
  id: m.id,
  day: m.day,
  time: m.time,
  type_id: m.typeId,
  text: m.text,
  trashed_at: m.trashedAt ?? null,
  trashed_type_name: m.trashedTypeName ?? null,
  alarm_at: m.alarmAt ?? null,
})

function toType(r: TypeRow): MemoType {
  const t: MemoType = { id: r.id, name: r.name, color: r.color as ColorId, words: r.words }
  if (r.fixed) t.fixed = true
  return t
}

function toMemo(r: MemoRow): Memo {
  const m: Memo = { id: r.id, day: r.day, time: r.time, typeId: r.type_id, text: r.text }
  if (r.trashed_at) {
    m.trashedAt = new Date(r.trashed_at).toISOString()
    if (r.trashed_type_name) m.trashedTypeName = r.trashed_type_name
  }
  if (r.alarm_at) m.alarmAt = new Date(r.alarm_at).toISOString()
  return m
}

function check<T extends { error: unknown }>(result: T) {
  if (result.error) throw result.error
  return result
}

/** The signed-in account's memos, kept in Supabase behind owner-only policies. */
export function createSupabaseRepo(): MemoRepo {
  const supabase = createClient()
  let cache: Promise<MemoState> | null = null
  let userId: string | null = null

  async function uid() {
    if (userId) return userId
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) throw error ?? new Error("Not signed in")
    userId = data.user.id
    return userId
  }

  async function load(): Promise<MemoState> {
    const id = await uid()
    const types = check(await supabase.from("memo_types").select("id, name, color, words, fixed, position").order("position"))
      .data as TypeRow[]
    const memos: MemoRow[] = []
    for (let from = 0; ; from += PAGE) {
      const page = check(
        await supabase
          .from("memos")
          .select("id, day, time, type_id, text, trashed_at, trashed_type_name, alarm_at")
          .order("id")
          .range(from, from + PAGE - 1)
      ).data as MemoRow[]
      memos.push(...page)
      if (page.length < PAGE) break
    }
    if (types.length === 0) {
      // A new account starts with the default types.
      const defaults = defaultTypes()
      check(
        await supabase
          .from("memo_types")
          .upsert(defaults.map((t, i) => typeRow(id, t, i)), { onConflict: "user_id,id", ignoreDuplicates: true })
      )
      return { types: defaults, memos: memos.map(toMemo) }
    }
    return { types: types.map(toType), memos: memos.map(toMemo) }
  }

  return {
    read({ fresh } = {}) {
      if (fresh || !cache) {
        cache = load()
        cache.catch(() => (cache = null))
      }
      return cache
    },
    async write(c: MemoChanges) {
      const id = await uid()
      if (c.deleteMemoIds.length) check(await supabase.from("memos").delete().in("id", c.deleteMemoIds))
      if (c.deleteTypeIds.length) check(await supabase.from("memo_types").delete().in("id", c.deleteTypeIds))
      if (c.upsertTypes.length)
        check(
          await supabase
            .from("memo_types")
            .upsert(c.upsertTypes.map(({ type, position }) => typeRow(id, type, position)), { onConflict: "user_id,id" })
        )
      if (c.upsertMemos.length)
        check(await supabase.from("memos").upsert(c.upsertMemos.map((m) => memoRow(id, m)), { onConflict: "user_id,id" }))
    },
    remember(state) {
      cache = settled(state)
    },
  }
}

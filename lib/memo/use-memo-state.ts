"use client"

import { createContext, use, useCallback, useRef, useState } from "react"
import { browser } from "react-dom"

import { toast } from "@/components/ui/toast"
import { diffState, hasChanges, type MemoRepo } from "@/lib/memo/repo"
import { memoReducer, type MemoAction } from "@/lib/memo/store"
import { createSupabaseRepo } from "@/lib/memo/supabase-repo"

export const MemoRepoContext = createContext<MemoRepo | null>(null)

let accountRepo: MemoRepo | null = null
const defaultRepo = () => (accountRepo ??= createSupabaseRepo())

/** Drop the signed-in account's memos from memory, so the next sign-in starts fresh. */
export function forgetAccount() {
  accountRepo = null
}

/** Resolves to whether the change reached the account. */
export type MemoDispatch = (action: MemoAction) => Promise<boolean>

/** The account's memo state. Changes show at once and are written to the account in order. */
export function useMemoState() {
  use(browser("메모는 로그인한 계정에서 브라우저로 불러옵니다."))
  const repo = use(MemoRepoContext) ?? defaultRepo()
  const initial = use(repo.read())
  const [state, setState] = useState(initial)
  const current = useRef(initial)
  const saved = useRef(initial)
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const dispatch = useCallback<MemoDispatch>(
    (action) => {
      const next = memoReducer(current.current, action)
      current.current = next
      setState(next)
      // A blank type name exists only mid-edit; keep the last named state in the account.
      if (next.types.some((t) => !t.name.trim())) return Promise.resolve(true)
      const run = queue.current.then(async () => {
        const changes = diffState(saved.current, next)
        if (!hasChanges(changes)) return true
        try {
          await repo.write(changes)
          saved.current = next
          repo.remember(next)
          return true
        } catch {
          toast.add({ title: "저장하지 못했어요. 연결을 확인해 주세요" })
          // Go back to what the account holds, then catch up with it once it answers.
          current.current = saved.current
          setState(saved.current)
          repo.read({ fresh: true }).then(
            (fresh) => {
              if (current.current !== saved.current) return
              saved.current = current.current = fresh
              setState(fresh)
            },
            () => {}
          )
          return false
        }
      })
      queue.current = run
      return run
    },
    [repo]
  )

  return [state, dispatch] as const
}

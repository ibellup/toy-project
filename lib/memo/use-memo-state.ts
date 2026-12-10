"use client"

import { use, useEffect, useReducer } from "react"
import { browser } from "react-dom"

import { loadState, memoReducer, saveState, STORAGE_KEY } from "@/lib/memo/store"

/** Memo state read from and written back to this browser's storage. */
export function useMemoState() {
  use(browser("메모는 이 브라우저의 localStorage에만 저장됩니다."))
  const [state, dispatch] = useReducer(memoReducer, undefined, loadState)
  useEffect(() => saveState(state), [state])
  // Another tab saved: take its state so this tab doesn't write over it.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && dispatch({ type: "load", state: loadState() })
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])
  return [state, dispatch] as const
}

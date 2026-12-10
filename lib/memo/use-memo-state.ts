"use client"

import { use, useEffect, useReducer } from "react"
import { browser } from "react-dom"

import { loadState, memoReducer, saveState } from "@/lib/memo/store"

/** Memo state read from and written back to this browser's storage. */
export function useMemoState() {
  use(browser("메모는 이 브라우저의 localStorage에만 저장됩니다."))
  const [state, dispatch] = useReducer(memoReducer, undefined, loadState)
  useEffect(() => saveState(state), [state])
  return [state, dispatch] as const
}

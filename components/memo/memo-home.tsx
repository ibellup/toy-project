"use client"

import { use, useEffect, useReducer, useState } from "react"
import { browser } from "react-dom"

import { GrassGraph } from "@/components/memo/grass-graph"
import { MemoComposer } from "@/components/memo/memo-composer"
import { MemoOverview } from "@/components/memo/memo-overview"
import { toast } from "@/components/ui/toast"
import { dayKey, firstOfMonth, formatDay, timeKey } from "@/lib/memo/dates"
import type { Period } from "@/lib/memo/period"
import { liveMemos, loadState, memoReducer, saveState } from "@/lib/memo/store"

export default function MemoHome() {
  use(browser("메모는 이 브라우저의 localStorage에만 저장됩니다."))

  const [state, dispatch] = useReducer(memoReducer, undefined, loadState)
  useEffect(() => saveState(state), [state])

  const today = dayKey(new Date())
  const [period, setPeriod] = useState<Period>(() => ({ kind: "day", day: today, from: firstOfMonth(today), to: today }))
  const [filter, setFilter] = useState<string[]>([])
  const memos = liveMemos(state.memos)

  function changePeriod(next: Period) {
    setFilter([])
    setPeriod(next)
  }

  function save(text: string, typeId: string) {
    const now = new Date()
    const day = dayKey(now)
    dispatch({ type: "add", memo: { id: crypto.randomUUID(), day, time: timeKey(now), typeId, text } })
    setPeriod((p) => ({ ...p, day }))
    toast.add({ title: "기록했어요" })
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <header className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">내 마음대로 메모장</h1>
          <span className="text-sm text-muted-foreground">
            {today.slice(0, 4)}년 {formatDay(today)}
          </span>
        </div>
      </header>
      <MemoComposer types={state.types} onSave={save} />
      <GrassGraph
        memos={memos}
        today={today}
        selectedDay={period.kind === "day" ? period.day : null}
        onPick={(day) => changePeriod({ ...period, kind: "day", day })}
      />
      <MemoOverview
        memos={memos}
        types={state.types}
        today={today}
        period={period}
        onPeriodChange={changePeriod}
        filter={filter}
        onFilterChange={setFilter}
      />
    </main>
  )
}

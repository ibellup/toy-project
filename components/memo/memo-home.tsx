"use client"

import { TrashIcon } from "@phosphor-icons/react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { useAlarmAccess } from "@/components/memo/alarm-access"
import { AccountMenu, type Account } from "@/components/memo/account-menu"
import { ConfirmDialog, type ConfirmRequest } from "@/components/memo/confirm-dialog"
import { GrassGraph } from "@/components/memo/grass-graph"
import { LegacyMoveDialog } from "@/components/memo/legacy-move-dialog"
import { MemoComposer } from "@/components/memo/memo-composer"
import { MemoEditDialog } from "@/components/memo/memo-edit-dialog"
import { MemoOverview } from "@/components/memo/memo-overview"
import { TypeEditor } from "@/components/memo/type-editor"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { formatAlarm } from "@/lib/memo/alarm"
import { dayKey, firstOfMonth, formatDay, timeKey } from "@/lib/memo/dates"
import type { Period } from "@/lib/memo/period"
import { newId } from "@/lib/memo/id"
import { forgetLegacy, readLegacy } from "@/lib/memo/legacy"
import { liveMemos, trashedMemos } from "@/lib/memo/store"
import type { Memo } from "@/lib/memo/types"
import { useMemoState } from "@/lib/memo/use-memo-state"
import { savePushSubscription } from "@/lib/push"
import { cn } from "@/lib/utils"

export default function MemoHome({ account }: { account?: Account }) {
  const [state, dispatch] = useMemoState()

  const today = dayKey(new Date())
  // A tapped alarm notification opens `/?day=…&memo=…`: show that day and point at the memo.
  const [opened] = useState(openedFromNotification)
  const [period, setPeriod] = useState<Period>(() => ({ kind: "day", day: opened?.day ?? today, from: firstOfMonth(today), to: today }))
  const [filter, setFilter] = useState<string[]>([])
  const [editing, setEditing] = useState<Memo | null>(null)
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null)
  const [editingTypes, setEditingTypes] = useState(false)
  const [legacy, setLegacy] = useState(readLegacy)
  const [moving, setMoving] = useState(false)
  const access = useAlarmAccess()
  const signedIn = account !== undefined

  // Drop the notification's address so a reload shows today again.
  useEffect(() => {
    if (opened) window.history.replaceState(null, "", window.location.pathname)
  }, [opened])

  // Keep this device reachable for the signed-in account while notifications are allowed.
  useEffect(() => {
    if (signedIn && access.status === "on") void savePushSubscription()
  }, [signedIn, access.status])
  const memos = liveMemos(state.memos)
  const trashCount = trashedMemos(state.memos).length

  function changePeriod(next: Period) {
    setFilter([])
    setPeriod(next)
  }

  async function save(text: string, typeId: string, alarmAt?: string) {
    const now = new Date()
    const day = dayKey(now)
    setPeriod((p) => ({ ...p, day }))
    const memo = { id: newId(), day, time: timeKey(now), typeId, text, ...(alarmAt && { alarmAt }) }
    const saved = await dispatch({ type: "add", memo })
    if (saved) toast.add({ title: alarmAt ? `기록했어요 · ${formatAlarm(alarmAt)}에 알려 드려요` : "기록했어요" })
    return saved
  }

  async function moveLegacy() {
    if (!legacy) return
    setMoving(true)
    const moved = await dispatch({ type: "mergeLegacy", legacy })
    setMoving(false)
    if (!moved) return
    forgetLegacy()
    setLegacy(null)
    toast.add({ title: `메모 ${legacy.memos.length}개를 계정으로 옮겼어요` })
  }

  function discardLegacy() {
    forgetLegacy()
    setLegacy(null)
    toast.add({ title: "이 브라우저의 메모를 지웠어요" })
  }

  function askDelete(memo: Memo) {
    setConfirm({
      title: "이 메모를 삭제할까요?",
      description: "휴지통으로 옮겨져요. 휴지통에서 다시 꺼낼 수 있어요.",
      action: "삭제",
      onConfirm: () => {
        dispatch({ type: "trash", id: memo.id, at: new Date().toISOString() })
        toast.add({ title: "휴지통으로 옮겼어요" })
      },
    })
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
        <div className="flex items-center gap-0.5">
        <Link href="/trash" aria-label="휴지통" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "relative")}>
          <TrashIcon />
          {trashCount > 0 && (
            <Badge aria-hidden="true" className="absolute -top-1 -right-1 h-4.5 min-w-4.5 px-1 tabular-nums">
              {trashCount}
            </Badge>
          )}
        </Link>
        {account && <AccountMenu account={account} notifications={{ status: access.status, onAct: () => access.request() }} />}
        </div>
      </header>
      <MemoComposer types={state.types} onSave={save} onEditTypes={() => setEditingTypes(true)} />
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
        onEdit={setEditing}
        onDelete={askDelete}
        highlightId={opened?.memo}
      />
      <MemoEditDialog
        memo={editing}
        types={state.types}
        onClose={() => setEditing(null)}
        onSave={(text, typeId, alarmAt) => {
          dispatch({ type: "edit", id: editing!.id, text, typeId, alarmAt })
          setEditing(null)
          toast.add({ title: "수정했어요" })
        }}
      />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
      {access.dialogs}
      <LegacyMoveDialog count={legacy?.memos.length ?? 0} pending={moving} onMove={moveLegacy} onDiscard={discardLegacy} />
      <TypeEditor
        open={editingTypes}
        onOpenChange={setEditingTypes}
        types={state.types}
        memos={memos}
        dispatch={dispatch}
        onTypeDeleted={(id) =>
          setFilter((f) => {
            const next = f.filter((x) => x !== id)
            return next.length >= state.types.length - 1 ? [] : next
          })
        }
      />
    </main>
  )
}

function openedFromNotification() {
  const params = new URLSearchParams(window.location.search)
  const day = params.get("day")
  const memo = params.get("memo")
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null
  return { day, memo: memo ?? undefined }
}

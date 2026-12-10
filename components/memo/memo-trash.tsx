"use client"

import { ArrowLeftIcon } from "@phosphor-icons/react"
import Link from "next/link"
import { useState } from "react"

import { ConfirmDialog, type ConfirmRequest } from "@/components/memo/confirm-dialog"
import { TypeDot } from "@/components/memo/type-dot"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { toast } from "@/components/ui/toast"
import { formatAlarm, isPast } from "@/lib/memo/alarm"
import { dayKey, formatShortDay } from "@/lib/memo/dates"
import { RETRO_ID } from "@/lib/memo/defaults"
import { trashedMemos } from "@/lib/memo/store"
import type { Memo } from "@/lib/memo/types"
import { useMemoState } from "@/lib/memo/use-memo-state"

const PAGE = 20

export default function MemoTrash() {
  const [state, dispatch] = useMemoState()
  const [shown, setShown] = useState(PAGE)
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null)
  const trashed = trashedMemos(state.memos).sort((a, b) => b.trashedAt!.localeCompare(a.trashedAt!))
  const typeOf = (id: string) => state.types.find((t) => t.id === id)

  function restore(memo: Memo) {
    const kept = typeOf(memo.typeId)
    dispatch({ type: "restore", id: memo.id })
    toast.add({ title: kept ? "복원했어요" : `'${typeOf(RETRO_ID)?.name}'(으)로 복원했어요` })
  }

  function askEmpty() {
    setConfirm({
      title: "휴지통을 비울까요?",
      description: `메모 ${trashed.length}개가 영구히 삭제돼요. 되돌릴 수 없어요.`,
      action: "비우기",
      onConfirm: () => {
        dispatch({ type: "emptyTrash" })
        toast.add({ title: "휴지통을 비웠어요" })
      },
    })
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <header className="flex items-center gap-2">
        <Link href="/" aria-label="뒤로" className={buttonVariants({ variant: "ghost", size: "icon" })}>
          <ArrowLeftIcon />
        </Link>
        <h1 className="flex-1 font-heading text-2xl font-semibold tracking-tight">휴지통</h1>
        <Button variant="destructive" size="sm" disabled={trashed.length === 0} onClick={askEmpty}>
          휴지통 비우기
        </Button>
      </header>
      <p className="text-sm text-muted-foreground">휴지통의 메모는 잔디와 통계에 들어가지 않아요.</p>
      <Card>
        <CardHeader>
          <CardTitle>지운 메모</CardTitle>
          {trashed.length > 0 && <CardAction className="text-sm text-muted-foreground">{trashed.length}개</CardAction>}
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {trashed.length === 0 ? (
            <Empty className="py-6">
              <EmptyHeader>
                <EmptyTitle>휴지통이 비어 있어요</EmptyTitle>
                <EmptyDescription>삭제한 메모가 여기에 모여요</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <>
              <ItemGroup aria-label="휴지통 메모 목록" className="gap-0">
                {trashed.slice(0, shown).map((m) => {
                  const t = typeOf(m.typeId)
                  return (
                    <Item key={m.id} role="listitem" size="sm" className="flex-nowrap px-0">
                      <ItemContent className="min-w-0">
                        <ItemTitle className="break-anywhere">{m.text}</ItemTitle>
                        <ItemDescription className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="secondary">
                            {t ? (
                              <>
                                <TypeDot color={t.color} />
                                {t.name}
                              </>
                            ) : (
                              `${m.trashedTypeName} · 삭제된 종류`
                            )}
                          </Badge>
                          {formatShortDay(m.day)} 작성 · {formatShortDay(dayKey(new Date(m.trashedAt!)))} 삭제
                        </ItemDescription>
                        {m.alarmAt && !isPast(m.alarmAt) && (
                          <ItemDescription>알람 {formatAlarm(m.alarmAt)}은 울리지 않아요. 복원하면 다시 울려요.</ItemDescription>
                        )}
                      </ItemContent>
                      <ItemActions>
                        <Button variant="outline" size="sm" onClick={() => restore(m)}>
                          복원
                        </Button>
                      </ItemActions>
                    </Item>
                  )
                })}
              </ItemGroup>
              {trashed.length > shown && (
                <Button variant="outline" size="sm" className="self-center" onClick={() => setShown((n) => n + PAGE)}>
                  더 보기 ({trashed.length - shown}개 남음)
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </main>
  )
}

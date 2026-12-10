"use client"

import { BellIcon, DotsThreeIcon } from "@phosphor-icons/react"
import { useCallback, useState } from "react"

import { TypeDot } from "@/components/memo/type-dot"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { formatAlarm, formatShortAlarm, isPast } from "@/lib/memo/alarm"
import { RETRO_ID } from "@/lib/memo/defaults"
import { formatShortDay } from "@/lib/memo/dates"
import type { Memo, MemoType } from "@/lib/memo/types"

const PAGE = 20

type Props = {
  memos: Memo[]
  types: MemoType[]
  title: string
  showDate: boolean
  empty: { title: string; description: string }
  onEdit: (memo: Memo) => void
  onDelete: (memo: Memo) => void
  /** The memo a tapped notification points at. */
  highlightId?: string
}

export function MemoList({ memos, types, title, showDate, empty, onEdit, onDelete, highlightId }: Props) {
  const [shown, setShown] = useState(PAGE)
  // One stable callback, so the highlighted memo is scrolled to once rather than on every render.
  const scrollToHighlight = useCallback((el: HTMLElement | null) => el?.scrollIntoView?.({ block: "center" }), [])
  const typeOf = (id: string) => types.find((t) => t.id === id) ?? types.find((t) => t.id === RETRO_ID)!

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-heading font-medium">{title}</h3>
        {memos.length > 0 && <span className="text-sm text-muted-foreground">{memos.length}개</span>}
      </div>
      {memos.length === 0 ? (
        <Empty className="py-6">
          <EmptyHeader>
            <EmptyTitle>{empty.title}</EmptyTitle>
            <EmptyDescription>{empty.description}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <ItemGroup aria-label="메모 목록" className="gap-0">
            {memos.slice(0, shown).map((m) => {
              const t = typeOf(m.typeId)
              return (
                <Item
                  key={m.id}
                  role="listitem"
                  size="sm"
                  data-highlighted={m.id === highlightId || undefined}
                  ref={m.id === highlightId ? scrollToHighlight : undefined}
                  className="flex-nowrap px-0 data-highlighted:animate-[memo-flash_2.4s_ease]"
                >
                  <ItemContent className="min-w-0">
                    <ItemTitle className="break-anywhere">{m.text}</ItemTitle>
                    <ItemDescription className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">
                        <TypeDot color={t.color} />
                        {t.name}
                      </Badge>
                      {showDate ? `${formatShortDay(m.day)} ${m.time}` : m.time}
                      {m.alarmAt && <AlarmBadge at={m.alarmAt} />}
                    </ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="메모 메뉴" />}>
                        <DotsThreeIcon weight="bold" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuItem onClick={() => onEdit(m)}>수정</DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => onDelete(m)}>
                            삭제
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </ItemActions>
                </Item>
              )
            })}
          </ItemGroup>
          {memos.length > shown && (
            <Button variant="outline" size="sm" className="self-center" onClick={() => setShown((n) => n + PAGE)}>
              더 보기 ({memos.length - shown}개 남음)
            </Button>
          )}
        </>
      )}
    </div>
  )
}

function AlarmBadge({ at }: { at: string }) {
  const past = isPast(at)
  return (
    <Badge
      variant="secondary"
      aria-label={`${past ? "지난 알람" : "알람"} ${formatAlarm(at)}`}
      className={past ? "text-muted-foreground line-through" : "bg-primary/12 text-foreground"}
    >
      <BellIcon className={past ? undefined : "text-primary"} />
      {formatShortAlarm(at)}
    </Badge>
  )
}

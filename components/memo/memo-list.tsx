"use client"

import { DotsThreeIcon } from "@phosphor-icons/react"
import { useState } from "react"

import { TypeDot } from "@/components/memo/type-dot"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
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
}

export function MemoList({ memos, types, title, showDate, empty, onEdit, onDelete }: Props) {
  const [shown, setShown] = useState(PAGE)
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
                <Item key={m.id} role="listitem" size="sm" className="flex-nowrap px-0">
                  <ItemContent className="min-w-0">
                    <ItemTitle className="break-anywhere">{m.text}</ItemTitle>
                    <ItemDescription className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary">
                        <TypeDot color={t.color} />
                        {t.name}
                      </Badge>
                      {showDate ? `${formatShortDay(m.day)} ${m.time}` : m.time}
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

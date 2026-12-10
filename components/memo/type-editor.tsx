"use client"

import { TrashIcon } from "@phosphor-icons/react"
import { useState } from "react"

import { ConfirmDialog, type ConfirmRequest } from "@/components/memo/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Field, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import { colorVar, MAX_TYPE_NAME_LENGTH, MAX_TYPES, PALETTE } from "@/lib/memo/defaults"
import { newId } from "@/lib/memo/id"
import type { MemoAction } from "@/lib/memo/store"
import type { Memo, MemoType } from "@/lib/memo/types"
import { cn } from "@/lib/utils"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  types: MemoType[]
  /** Memos outside the trash. */
  memos: Memo[]
  dispatch: (action: MemoAction) => void
  onTypeDeleted: (typeId: string) => void
}

const parseWords = (value: string) =>
  value
    .split(",")
    .map((w) => w.trim())
    .filter(Boolean)

export function TypeEditor({ open, onOpenChange, types, memos, dispatch, onTypeDeleted }: Props) {
  const [swatchFor, setSwatchFor] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<ConfirmRequest | null>(null)
  const hasBlank = types.some((t) => !t.name.trim())
  const full = types.length >= MAX_TYPES
  const countOf = (id: string) => memos.filter((m) => m.typeId === id).length

  function add() {
    const used = new Set(types.map((t) => t.color))
    const color = PALETTE.find((p) => !used.has(p.id))
    if (!color) return
    const id = newId()
    dispatch({ type: "addType", memoType: { id, name: "새 종류", color: color.id, words: [] } })
    setFocusId(id)
  }

  function remove(t: MemoType) {
    const count = countOf(t.id)
    const run = () => {
      dispatch({ type: "deleteType", id: t.id, at: new Date().toISOString() })
      onTypeDeleted(t.id)
      toast.add({ title: count ? `메모 ${count}개를 휴지통으로 옮겼어요` : "종류를 삭제했어요" })
    }
    if (!count) return run()
    setConfirm({
      title: `'${t.name}' 종류를 삭제할까요?`,
      description: `이 종류의 메모 ${count}개는 휴지통으로 옮겨져요.`,
      action: "삭제",
      onConfirm: run,
    })
  }

  function changeOpen(next: boolean) {
    if (!next && hasBlank) return
    if (!next) setSwatchFor(null)
    onOpenChange(next)
  }

  return (
    <Sheet open={open} onOpenChange={changeOpen}>
      <SheetContent side="bottom" showCloseButton={false} className="mx-auto max-h-[88dvh] max-w-md rounded-t-2xl">
        <SheetHeader className="flex-row items-baseline justify-between">
          <SheetTitle>종류 편집</SheetTitle>
          <span className="text-sm text-muted-foreground">
            {types.length}/{MAX_TYPES}개
          </span>
        </SheetHeader>
        <div className="flex flex-col gap-3 overflow-y-auto px-4">
          <ul aria-label="종류 목록" className="flex flex-col">
            {types.map((t) => {
              const blank = !t.name.trim()
              const used = new Set(types.filter((o) => o.id !== t.id).map((o) => o.color))
              return (
                <li key={t.id} className="flex flex-col gap-2 border-t py-3 first:border-t-0 first:pt-0">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="색 바꾸기"
                      aria-expanded={swatchFor === t.id}
                      onClick={() => setSwatchFor(swatchFor === t.id ? null : t.id)}
                      className="size-8 shrink-0 rounded-full border-2 border-card outline outline-border focus-visible:outline-2 focus-visible:outline-ring"
                      style={{ background: colorVar(t.color) }}
                    />
                    <Field data-invalid={blank || undefined} className="flex-1">
                      <Input
                        aria-label="종류 이름"
                        aria-invalid={blank || undefined}
                        value={t.name}
                        maxLength={MAX_TYPE_NAME_LENGTH}
                        autoFocus={t.id === focusId}
                        onFocus={(e) => t.id === focusId && (e.target.select(), setFocusId(null))}
                        onChange={(e) => dispatch({ type: "updateType", id: t.id, patch: { name: e.target.value } })}
                      />
                    </Field>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="종류 삭제"
                      disabled={t.fixed}
                      onClick={() => remove(t)}
                    >
                      <TrashIcon />
                    </Button>
                  </div>
                  {swatchFor === t.id && (
                    <div className="flex flex-wrap gap-2">
                      {PALETTE.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          aria-label={p.label}
                          aria-pressed={p.id === t.color}
                          disabled={used.has(p.id)}
                          onClick={() => {
                            dispatch({ type: "updateType", id: t.id, patch: { color: p.id } })
                            setSwatchFor(null)
                          }}
                          className={cn(
                            "size-7 rounded-full border-2 border-card outline outline-border disabled:opacity-25",
                            "aria-pressed:outline-2 aria-pressed:outline-foreground"
                          )}
                          style={{ background: colorVar(p.id) }}
                        />
                      ))}
                    </div>
                  )}
                  <Input
                    aria-label="추측 단어"
                    placeholder="추측에 쓸 단어 (쉼표로 구분)"
                    defaultValue={t.words.join(", ")}
                    onChange={(e) => dispatch({ type: "updateType", id: t.id, patch: { words: parseWords(e.target.value) } })}
                  />
                  <span className="text-xs text-muted-foreground">
                    {t.fixed && "맞는 단어가 없을 때 골라 두는 기본 종류라 삭제할 수 없어요 · "}메모 {countOf(t.id)}개
                  </span>
                  {blank && <FieldError>이름을 적어 주세요</FieldError>}
                </li>
              )
            })}
          </ul>
          <Button variant="outline" size="sm" className="self-start" disabled={full} onClick={add}>
            + 종류 추가
          </Button>
          {full && <p className="text-xs text-muted-foreground">색이 모두 쓰여서 더 추가할 수 없어요 (최대 {MAX_TYPES}개)</p>}
        </div>
        <SheetFooter>
          <Button disabled={hasBlank} onClick={() => changeOpen(false)}>
            완료
          </Button>
        </SheetFooter>
        <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
      </SheetContent>
    </Sheet>
  )
}

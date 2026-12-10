"use client"

import { BellIcon } from "@phosphor-icons/react"
import { useState } from "react"

import { useAlarmAccess } from "@/components/memo/alarm-access"
import { AlarmDialog } from "@/components/memo/alarm-dialog"
import { TypeDot } from "@/components/memo/type-dot"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { formatAlarm, isPast } from "@/lib/memo/alarm"
import { formatDay } from "@/lib/memo/dates"
import { MAX_MEMO_LENGTH } from "@/lib/memo/defaults"
import type { Memo, MemoType } from "@/lib/memo/types"

type Props = {
  memo: Memo | null
  types: MemoType[]
  onClose: () => void
  onSave: (text: string, typeId: string, alarmAt?: string) => void
}

export function MemoEditDialog({ memo, types, onClose, onSave }: Props) {
  return (
    <Dialog open={memo !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        {memo && <EditForm key={memo.id} memo={memo} types={types} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  )
}

function EditForm({ memo, types, onClose, onSave }: Props & { memo: Memo }) {
  const [text, setText] = useState(memo.text)
  const [typeId, setTypeId] = useState(memo.typeId)
  const [alarm, setAlarm] = useState(memo.alarmAt)
  const [picking, setPicking] = useState(false)
  const access = useAlarmAccess()
  const pickAlarm = () => access.request(() => setPicking(true))
  const past = alarm !== undefined && isPast(alarm)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    onSave(text.trim(), typeId, alarm)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>메모 수정</DialogTitle>
        <DialogDescription>
          {formatDay(memo.day)} {memo.time}에 남김
        </DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel htmlFor="memo-edit-text" className="sr-only">
          메모 내용
        </FieldLabel>
        <Input id="memo-edit-text" value={text} maxLength={MAX_MEMO_LENGTH} onChange={(e) => setText(e.target.value)} />
      </Field>
      <ToggleGroup
        aria-label="종류"
        variant="chip"
        size="sm"
        className="w-full flex-wrap"
        value={[typeId]}
        onValueChange={(value) => value[0] && setTypeId(value[0])}
      >
        {types.map((t) => (
          <ToggleGroupItem key={t.id} value={t.id}>
            <TypeDot color={t.color} />
            {t.name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {alarm ? (
          <>
            <span className={past ? "flex items-center gap-1.5 text-sm text-muted-foreground" : "flex items-center gap-1.5 text-sm"}>
              <BellIcon className={past ? undefined : "text-primary"} />
              {past ? `${formatAlarm(alarm)} · 지남` : formatAlarm(alarm)}
            </span>
            <span className="flex gap-1">
              <Button type="button" variant="ghost" size="sm" onClick={pickAlarm}>
                바꾸기
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setAlarm(undefined)}>
                없애기
              </Button>
            </span>
          </>
        ) : (
          <>
            <span className="text-sm text-muted-foreground">알람 없음</span>
            <Button type="button" variant="outline" size="sm" onClick={pickAlarm}>
              <BellIcon />
              알람 정하기
            </Button>
          </>
        )}
      </div>
      <AlarmDialog
        open={picking}
        current={alarm}
        onClose={() => setPicking(false)}
        onPick={(at) => {
          setAlarm(at)
          setPicking(false)
        }}
      />
      {access.dialogs}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          취소
        </Button>
        <Button type="submit" disabled={!text.trim()}>
          저장
        </Button>
      </DialogFooter>
    </form>
  )
}

"use client"

import { BellIcon, XIcon } from "@phosphor-icons/react"
import { useState } from "react"

import { AlarmDialog } from "@/components/memo/alarm-dialog"
import { useAlarmAccess } from "@/components/memo/alarm-access"
import { TypeDot } from "@/components/memo/type-dot"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { formatAlarm } from "@/lib/memo/alarm"
import { MAX_MEMO_LENGTH, RETRO_ID } from "@/lib/memo/defaults"
import { guessType, hasMatch } from "@/lib/memo/guess"
import type { MemoType } from "@/lib/memo/types"

type Props = {
  types: MemoType[]
  /** Resolves to whether the memo was saved; the line comes back when it wasn't. */
  onSave: (text: string, typeId: string, alarmAt?: string) => Promise<boolean>
  onEditTypes: () => void
}

export function MemoComposer({ types, onSave, onEditTypes }: Props) {
  const [text, setText] = useState("")
  const [manual, setManual] = useState<string | null>(null)
  const [alarm, setAlarm] = useState<string | undefined>()
  const [picking, setPicking] = useState(false)
  const access = useAlarmAccess()

  const has = text.trim().length > 0
  const manualType = types.find((t) => t.id === manual)
  const chosen = !has ? null : manualType ? manualType.id : guessType(text, types)
  const nameOf = (id: string) => types.find((t) => t.id === id)?.name ?? ""

  const hint = !has
    ? "적으면 종류를 골라 둘게요"
    : manualType
      ? `'${manualType.name}'(으)로 저장해요`
      : chosen === RETRO_ID && !hasMatch(text, types)
        ? `맞는 단어가 없어 '${nameOf(RETRO_ID)}'(으)로 골라 뒀어요`
        : `'${nameOf(chosen!)}' 같아요. 다르면 눌러서 바꾸세요`

  function change(value: string) {
    setText(value)
    if (!value.trim()) setManual(null)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!chosen) return
    const [line, picked, ring] = [text, manual, alarm]
    setText("")
    setManual(null)
    setAlarm(undefined)
    if (!(await onSave(line.trim(), chosen, ring))) {
      setText(line)
      setManual(picked)
      setAlarm(ring)
    }
  }

  return (
    <Card>
      <CardContent>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="memo-line">지금 남기고 싶은 한 줄</FieldLabel>
            <Input
              id="memo-line"
              value={text}
              onChange={(e) => change(e.target.value)}
              maxLength={MAX_MEMO_LENGTH}
              autoComplete="off"
              placeholder="예: 퇴근길에 한강 따라 5km 걸었다"
            />
            <div className="flex items-start justify-between gap-2">
              <FieldDescription>{hint}</FieldDescription>
              <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                {text.length}/{MAX_MEMO_LENGTH}
              </span>
            </div>
          </Field>
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup
              aria-label="종류"
              variant="chip"
              size="sm"
              className="flex-wrap"
              value={chosen ? [chosen] : []}
              onValueChange={(value) => setManual(value[0] ?? chosen)}
              disabled={!has}
            >
              {types.map((t) => (
                <ToggleGroupItem key={t.id} value={t.id}>
                  <TypeDot color={t.color} />
                  {t.name}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <Button type="button" variant="ghost" size="sm" aria-label="종류 편집" onClick={onEditTypes}>
              편집
            </Button>
          </div>
          {alarm && (
            <Badge variant="outline" className="h-7 gap-1.5 self-start pr-0.5 pl-2.5 text-sm">
              <BellIcon className="text-primary" />
              {formatAlarm(alarm)} 알림
              <Button type="button" variant="ghost" size="icon-xs" className="rounded-full" aria-label="알람 지우기" onClick={() => setAlarm(undefined)}>
                <XIcon />
              </Button>
            </Badge>
          )}
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="알람 정하기"
              aria-pressed={alarm !== undefined}
              onClick={() => access.request(() => setPicking(true))}
            >
              <BellIcon weight={alarm ? "fill" : "regular"} className={alarm ? "text-primary" : undefined} />
            </Button>
            <Button type="submit" className="flex-1" disabled={!chosen}>
              기록하기
            </Button>
          </div>
        </form>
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
      </CardContent>
    </Card>
  )
}

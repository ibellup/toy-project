"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { alarmAt, defaultAlarm, isPast, partsOf, quickPicks, type AlarmParts } from "@/lib/memo/alarm"
import { dayKey } from "@/lib/memo/dates"

type Props = {
  open: boolean
  /** The alarm being changed; a past or missing one starts at tomorrow 09:00. */
  current?: string
  onPick: (alarmAt: string) => void
  onClose: () => void
}

export function AlarmDialog({ open, current, onPick, onClose }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>{open && <AlarmForm current={current} onPick={onPick} onClose={onClose} />}</DialogContent>
    </Dialog>
  )
}

function AlarmForm({ current, onPick, onClose }: Omit<Props, "open">) {
  const [now] = useState(() => new Date())
  const [value, setValue] = useState<AlarmParts>(() => (current && !isPast(current) ? partsOf(current) : defaultAlarm(now)))
  const picks = quickPicks(now)
  const complete = Boolean(value.day && value.time)
  const past = complete && isPast(alarmAt(value))
  const picked = picks.findIndex((p) => p.day === value.day && p.time === value.time)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    // The edit dialog form wraps this one in the React tree.
    event.stopPropagation()
    if (!complete || past) return
    onPick(alarmAt(value))
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>알람 시각</DialogTitle>
        <DialogDescription>정한 시각에 앱을 닫아 두어도 휴대폰으로 한 번 알려 드려요.</DialogDescription>
      </DialogHeader>
      <ToggleGroup
        aria-label="빠르게 고르기"
        variant="chip"
        size="sm"
        className="flex-wrap"
        value={picked < 0 ? [] : [String(picked)]}
        onValueChange={(next) => {
          const pick = picks[Number(next[0] ?? picked)]
          if (pick) setValue({ day: pick.day, time: pick.time })
        }}
      >
        {picks.map((p, i) => (
          <ToggleGroupItem key={p.label} value={String(i)}>
            {p.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="grid grid-cols-2 gap-3">
        <Field>
          <FieldLabel htmlFor="alarm-day">날짜</FieldLabel>
          <Input
            id="alarm-day"
            type="date"
            min={dayKey(now)}
            value={value.day}
            onChange={(e) => setValue((v) => ({ ...v, day: e.target.value }))}
          />
        </Field>
        <Field data-invalid={past || undefined}>
          <FieldLabel htmlFor="alarm-time">시간</FieldLabel>
          <Input
            id="alarm-time"
            type="time"
            step={300}
            aria-invalid={past || undefined}
            value={value.time}
            onChange={(e) => setValue((v) => ({ ...v, time: e.target.value }))}
          />
        </Field>
      </div>
      {past && <FieldError>지난 시각은 고를 수 없어요</FieldError>}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          취소
        </Button>
        <Button type="submit" disabled={!complete || past}>
          정하기
        </Button>
      </DialogFooter>
    </form>
  )
}

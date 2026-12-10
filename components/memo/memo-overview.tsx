"use client"

import { MemoList } from "@/components/memo/memo-list"
import { TypeDot } from "@/components/memo/type-dot"
import { TypeTreemap } from "@/components/memo/type-treemap"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { formatDay, formatDotDay, formatShortDay, firstOfMonth } from "@/lib/memo/dates"
import { inPeriod, type Period, type PeriodKind } from "@/lib/memo/period"
import type { Memo, MemoType } from "@/lib/memo/types"

const PERIODS: { kind: PeriodKind; label: string }[] = [
  { kind: "day", label: "하루" },
  { kind: "month", label: "이번 달" },
  { kind: "year", label: "올해" },
  { kind: "all", label: "전체" },
  { kind: "range", label: "기간" },
]

const ALL = "__all"

type Props = {
  memos: Memo[]
  types: MemoType[]
  today: string
  period: Period
  onPeriodChange: (period: Period) => void
  filter: string[]
  onFilterChange: (filter: string[]) => void
  onEdit: (memo: Memo) => void
  onDelete: (memo: Memo) => void
  highlightId?: string
}

function caption(period: Period, today: string, memos: Memo[]) {
  switch (period.kind) {
    case "day":
      return formatDay(period.day)
    case "month":
      return `${formatShortDay(firstOfMonth(today))}–${formatShortDay(today)}`
    case "year":
      return `${today.slice(0, 4)}년`
    case "all": {
      if (!memos.length) return ""
      return `${formatDotDay(memos.reduce((a, m) => (m.day < a ? m.day : a), memos[0].day))}부터`
    }
    case "range":
      return `${formatShortDay(period.from)}–${formatShortDay(period.to)}`
  }
}

export function MemoOverview({ memos, types, today, period, onPeriodChange, filter, onFilterChange, onEdit, onDelete, highlightId }: Props) {
  const inRange = memos.filter((m) => inPeriod(m, period, today))
  const countOf = (id: string) => inRange.filter((m) => m.typeId === id).length
  const counts = types
    .map((type) => ({ type, count: countOf(type.id) }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)

  const shown = inRange
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => !filter.length || filter.includes(m.typeId))
    .sort((a, b) => (b.m.day + b.m.time).localeCompare(a.m.day + a.m.time) || b.i - a.i)
    .map(({ m }) => m)

  function setFilter(next: string[]) {
    onFilterChange(next.length === types.length ? [] : next)
  }

  function toggle(id: string) {
    setFilter(filter.includes(id) ? filter.filter((f) => f !== id) : [...filter, id])
  }

  function changeFilter(value: string[]) {
    const clickedAll = value.includes(ALL) && filter.length > 0
    setFilter(clickedAll ? [] : value.filter((v) => v !== ALL))
  }

  function changeFrom(value: string) {
    if (!value) return
    const from = value > today ? today : value
    onPeriodChange({ ...period, from, to: period.to < from ? from : period.to })
  }

  function changeTo(value: string) {
    if (!value) return
    const to = value > today ? today : value
    onPeriodChange({ ...period, to, from: period.from > to ? to : period.from })
  }

  const listTitle = filter.length
    ? `${types.filter((t) => filter.includes(t.id)).map((t) => t.name).join(", ")} 메모`
    : "메모"
  const todayEmpty = period.kind === "day" && period.day === today && !filter.length

  return (
    <Card>
      <CardHeader>
        <CardTitle>무엇을 남겼나</CardTitle>
        <CardAction>
          <CardDescription>{caption(period, today, inRange)}</CardDescription>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ToggleGroup
          aria-label="기간"
          variant="outline"
          spacing={0}
          className="w-full"
          value={[period.kind]}
          onValueChange={(value) => value[0] && onPeriodChange({ ...period, kind: value[0] as PeriodKind })}
        >
          {PERIODS.map((p) => (
            <ToggleGroupItem key={p.kind} value={p.kind} className="flex-1 px-1">
              {p.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {period.kind === "range" && (
          <div className="grid grid-cols-2 gap-2">
            <Field>
              <FieldLabel htmlFor="range-from">시작일</FieldLabel>
              <Input id="range-from" type="date" max={today} value={period.from} onChange={(e) => changeFrom(e.target.value)} />
            </Field>
            <Field>
              <FieldLabel htmlFor="range-to">종료일</FieldLabel>
              <Input id="range-to" type="date" max={today} min={period.from} value={period.to} onChange={(e) => changeTo(e.target.value)} />
            </Field>
          </div>
        )}

        <TypeTreemap
          counts={counts}
          filter={filter}
          emptyText={period.kind === "day" ? "이 날은 기록이 없어요" : "이 기간에 남긴 기록이 없어요"}
          onToggle={toggle}
        />

        <ToggleGroup
          aria-label="종류로 보기"
          variant="chip"
          size="sm"
          multiple
          className="w-full flex-wrap"
          value={filter.length ? filter : [ALL]}
          onValueChange={changeFilter}
        >
          <ToggleGroupItem value={ALL}>
            전체 <span className="text-xs opacity-80">{inRange.length}</span>
          </ToggleGroupItem>
          {types.map((t) => (
            <ToggleGroupItem key={t.id} value={t.id}>
              <TypeDot color={t.color} />
              {t.name} <span className="text-xs opacity-80">{countOf(t.id)}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <MemoList
          key={`${period.kind}|${period.day}|${period.from}|${period.to}|${filter.join()}`}
          memos={shown}
          types={types}
          title={listTitle}
          showDate={period.kind !== "day"}
          onEdit={onEdit}
          onDelete={onDelete}
          highlightId={highlightId}
          empty={
            todayEmpty
              ? { title: "아직 오늘 남긴 메모가 없어요", description: "위에서 한 줄을 적어 보세요" }
              : { title: "보여 줄 메모가 없어요", description: "기간이나 종류를 바꿔 보세요" }
          }
        />
      </CardContent>
    </Card>
  )
}

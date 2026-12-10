import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDay } from "@/lib/memo/dates"
import { buildGrass } from "@/lib/memo/grass"
import type { Memo } from "@/lib/memo/types"
import { cn } from "@/lib/utils"

const WEEKS = 15

const LEVEL_BG = [
  "bg-muted",
  "bg-[color-mix(in_srgb,var(--primary)_30%,var(--muted))]",
  "bg-[color-mix(in_srgb,var(--primary)_55%,var(--muted))]",
  "bg-[color-mix(in_srgb,var(--primary)_80%,var(--muted))]",
  "bg-primary",
]

type Props = {
  memos: Memo[]
  today: string
  selectedDay: string | null
  onPick: (day: string) => void
}

export function GrassGraph({ memos, today, selectedDay, onPick }: Props) {
  const weeks = buildGrass(memos, today, WEEKS)
  const active = weeks.flatMap((w) => w.cells).filter((c) => c.count > 0).length

  return (
    <Card>
      <CardHeader>
        <CardTitle>잔디</CardTitle>
        <CardAction className="text-sm text-muted-foreground">
          최근 {WEEKS}주 중 {active}일 기록
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-1.5">
        <div aria-hidden="true" className="grid grid-flow-col auto-cols-fr gap-1 text-xs text-muted-foreground">
          {weeks.map((w) => (
            <span key={w.start} className="h-4 whitespace-nowrap">
              {w.monthLabel}
            </span>
          ))}
        </div>
        <div role="group" aria-label="잔디" className="grid grid-flow-col auto-cols-fr grid-rows-7 gap-1">
          {weeks.flatMap((w) =>
            w.cells.map((c) =>
              c.future ? (
                <span key={c.day} aria-hidden="true" className="aspect-square" />
              ) : (
                <button
                  key={c.day}
                  type="button"
                  aria-label={`${formatDay(c.day)} 메모 ${c.count}개`}
                  title={`${formatDay(c.day)} · ${c.count}개`}
                  data-level={c.level}
                  aria-current={c.day === selectedDay ? "date" : undefined}
                  onClick={() => onPick(c.day)}
                  className={cn(
                    "aspect-square rounded-sm outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring",
                    LEVEL_BG[c.level],
                    c.day === selectedDay && "outline-2 outline-foreground"
                  )}
                />
              )
            )
          )}
        </div>
        <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
          적음
          {LEVEL_BG.map((bg) => (
            <span key={bg} aria-hidden="true" className={cn("size-3 rounded-sm", bg)} />
          ))}
          많음
        </div>
      </CardContent>
    </Card>
  )
}

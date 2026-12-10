import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { colorVar, inkVar } from "@/lib/memo/defaults"
import { squarify } from "@/lib/memo/treemap"
import type { MemoType } from "@/lib/memo/types"
import { cn } from "@/lib/utils"

// Layout units; the box keeps this aspect ratio and tiles are placed in percent.
const W = 340
const H = 220

type Props = {
  counts: { type: MemoType; count: number }[]
  filter: string[]
  emptyText: string
  onToggle: (typeId: string) => void
}

export function TypeTreemap({ counts, filter, emptyText, onToggle }: Props) {
  const rects = squarify(
    counts.map((c) => ({ value: c.count, data: c.type })),
    { x: 0, y: 0, w: W, h: H }
  )

  return (
    <div
      role="group"
      aria-label="종류별 메모 수"
      className="relative aspect-[340/220] w-full overflow-hidden rounded-lg bg-muted"
    >
      {rects.length === 0 ? (
        <Empty className="h-full">
          <EmptyHeader>
            <EmptyTitle>{emptyText}</EmptyTitle>
            <EmptyDescription>기록하면 종류별 칸이 생겨요</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        rects.map((r) => {
          const tiny = r.w < 44 || r.h < 30
          const small = r.w < 70 || r.h < 46
          const dimmed = filter.length > 0 && !filter.includes(r.data.id)
          return (
            <button
              key={r.data.id}
              type="button"
              aria-label={`${r.data.name} ${r.value}개`}
              title={`${r.data.name} ${r.value}개`}
              data-dimmed={dimmed ? "true" : undefined}
              onClick={() => onToggle(r.data.id)}
              className="absolute flex flex-col items-center justify-center overflow-hidden rounded-md border-2 border-card p-0.5 text-center transition-opacity data-[dimmed=true]:opacity-30"
              style={{
                left: `${(r.x / W) * 100}%`,
                top: `${(r.y / H) * 100}%`,
                width: `${(r.w / W) * 100}%`,
                height: `${(r.h / H) * 100}%`,
                background: colorVar(r.data.color),
                color: inkVar(r.data.color),
              }}
            >
              <span className={cn("text-sm leading-tight font-semibold", tiny && "hidden")}>{r.data.name}</span>
              <span className={cn("text-xs opacity-85", small && "hidden")}>{r.value}개</span>
            </button>
          )
        })
      )}
    </div>
  )
}

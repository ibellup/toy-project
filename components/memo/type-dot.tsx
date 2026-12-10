import { colorVar } from "@/lib/memo/defaults"
import type { ColorId } from "@/lib/memo/types"

export function TypeDot({ color }: { color: ColorId }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-full border border-foreground/15"
      style={{ background: colorVar(color) }}
    />
  )
}

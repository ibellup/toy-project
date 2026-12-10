import { RETRO_ID } from "@/lib/memo/defaults"
import type { MemoType } from "@/lib/memo/types"

const squash = (s: string) => s.replace(/\s+/g, "").toLowerCase()

const hits = (target: string, type: MemoType) => type.words.map(squash).filter((w) => w && target.includes(w)).length

/** Pick the type whose guess words appear most often; ties go to the earlier type. */
export function guessType(text: string, types: MemoType[]): string {
  const target = squash(text)
  let best = RETRO_ID
  let bestHits = 0
  for (const type of types) {
    const n = hits(target, type)
    if (n > bestHits) {
      best = type.id
      bestHits = n
    }
  }
  return best
}

/** Whether any type's guess word appears in the text. */
export function hasMatch(text: string, types: MemoType[]): boolean {
  const target = squash(text)
  return types.some((t) => hits(target, t) > 0)
}

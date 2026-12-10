export type ColorId =
  | "rose"
  | "orange"
  | "blue"
  | "amber"
  | "violet"
  | "teal"
  | "fuchsia"
  | "slate"
  | "lime"
  | "brown"

export type MemoType = {
  id: string
  name: string
  color: ColorId
  words: string[]
  /** The default type that cannot be deleted. */
  fixed?: boolean
}

export type Memo = {
  id: string
  /** Local calendar day, `YYYY-MM-DD`. */
  day: string
  /** Local time, `HH:mm`. */
  time: string
  typeId: string
  text: string
  /** Day the memo moved to the trash, `YYYY-MM-DD`. */
  trashedAt?: string
  /** Type name at the moment the memo moved to the trash. */
  trashedTypeName?: string
  /** When the phone notification rings, as an ISO instant; none by default. */
  alarmAt?: string
}

export type MemoState = {
  types: MemoType[]
  memos: Memo[]
}

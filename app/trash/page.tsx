import type { Metadata } from "next"
import { Suspense } from "react"

import MemoTrash from "@/components/memo/memo-trash"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = { title: "휴지통 · 내 마음대로 메모장" }

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <MemoTrash />
    </Suspense>
  )
}

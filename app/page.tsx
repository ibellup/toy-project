import { Suspense } from "react"

import MemoHome from "@/components/memo/memo-home"
import { Skeleton } from "@/components/ui/skeleton"

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-52 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      }
    >
      <MemoHome />
    </Suspense>
  )
}

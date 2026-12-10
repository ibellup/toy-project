import { Suspense } from "react"

import MemoHome from "@/components/memo/memo-home"
import { Skeleton } from "@/components/ui/skeleton"
import { createClient } from "@/lib/supabase/server"

export default async function Page() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const meta = user?.user_metadata ?? {}
  const account = { name: String(meta.full_name ?? meta.name ?? ""), email: user?.email ?? "" }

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
      <MemoHome account={account} />
    </Suspense>
  )
}

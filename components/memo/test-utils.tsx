import { render } from "@testing-library/react"
import { Suspense, type ReactNode } from "react"
import { vi } from "vitest"

import { Toaster } from "@/components/ui/toast"

export function renderWithShell(ui: ReactNode) {
  return render(
    <Toaster>
      <Suspense fallback={null}>{ui}</Suspense>
    </Toaster>
  )
}

export function at(y: number, m: number, d: number, hh = 21, mm = 40) {
  vi.setSystemTime(new Date(y, m - 1, d, hh, mm))
}

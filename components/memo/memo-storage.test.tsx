import { act, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import { at, renderWithShell } from "@/components/memo/test-utils"
import { STORAGE_KEY } from "@/lib/memo/store"

async function writeMemo(text: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText("지금 남기고 싶은 한 줄"), text)
  await user.click(screen.getByRole("button", { name: "기록하기" }))
}

const listTexts = () =>
  within(screen.getByRole("list", { name: "메모 목록" }))
    .getAllByRole("listitem")
    .map((i) => i.textContent)

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("브라우저 저장", () => {
  it("보안 연결이 아닌 주소(crypto.randomUUID 없음)에서도 저장한다", async () => {
    vi.stubGlobal("crypto", { getRandomValues: crypto.getRandomValues.bind(crypto) })
    renderWithShell(<MemoHome />)
    await writeMemo("랜 주소에서 저장")
    expect(listTexts()[0]).toContain("랜 주소에서 저장")
  })

  it("다른 탭에서 저장한 메모를 덮어쓰지 않는다", async () => {
    renderWithShell(<MemoHome />)
    await writeMemo("이 탭 메모")

    // Another tab adds a memo and saves.
    const other = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
    other.memos.push({ id: "other", day: "2026-12-10", time: "21:41", typeId: "retro", text: "다른 탭 메모" })
    act(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(other))
      window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
    })
    expect(await screen.findByText("다른 탭 메모")).toBeInTheDocument()

    at(2026, 12, 10, 21, 42)
    await writeMemo("이 탭 둘째 메모")
    const saved = localStorage.getItem(STORAGE_KEY)!
    expect(saved).toContain("다른 탭 메모")
    expect(saved).toContain("이 탭 둘째 메모")
  })
})

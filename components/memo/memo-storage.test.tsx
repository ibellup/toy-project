import { act, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import { at, renderWithShell, testRepo } from "@/components/memo/test-utils"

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
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe("계정에 저장", () => {
  it("저장한 메모가 계정에 남아 다른 브라우저에서 새로 열어도 보인다", async () => {
    const first = renderWithShell(<MemoHome />)
    await writeMemo("헬스 스쿼트 5세트")
    await act(async () => {})
    first.unmount()

    expect(testRepo.stored().memos).toEqual([
      { id: expect.any(String), day: "2026-12-10", time: "21:40", typeId: "exercise", text: "헬스 스쿼트 5세트" },
    ])
    await testRepo.read({ fresh: true })
    renderWithShell(<MemoHome />)
    expect(await screen.findByText("헬스 스쿼트 5세트")).toBeInTheDocument()
  })

  it("처음 로그인한 계정은 기본 종류로 시작한다", async () => {
    renderWithShell(<MemoHome />)
    const group = await screen.findByRole("group", { name: "종류" })
    expect(within(group).getAllByRole("button")).toHaveLength(6)
  })

  it("연결이 끊겨 저장하지 못하면 알리고 적던 내용을 입력에 남긴다", async () => {
    renderWithShell(<MemoHome />)
    await screen.findByLabelText("지금 남기고 싶은 한 줄")
    testRepo.goOffline()
    await writeMemo("엄마 생신 선물 사기")

    expect(await screen.findByText("저장하지 못했어요. 연결을 확인해 주세요")).toBeInTheDocument()
    expect(screen.getByLabelText("지금 남기고 싶은 한 줄")).toHaveValue("엄마 생신 선물 사기")
    expect(screen.getByText("아직 오늘 남긴 메모가 없어요")).toBeInTheDocument()
    expect(screen.queryByText("기록했어요")).not.toBeInTheDocument()
  })

  it("다른 기기에서 저장한 메모를 지우지 않는다", async () => {
    renderWithShell(<MemoHome />)
    await writeMemo("이 기기 메모")
    await act(async () => {})

    // Another device adds a memo to the account meanwhile.
    const other = testRepo.stored()
    other.memos.push({ id: "other", day: "2026-12-10", time: "21:41", typeId: "retro", text: "다른 기기 메모" })
    testRepo.seed(other)

    await writeMemo("이 기기 둘째 메모")
    await act(async () => {})
    expect(testRepo.stored().memos.map((m) => m.text).sort()).toEqual(["다른 기기 메모", "이 기기 둘째 메모", "이 기기 메모"].sort())
  })

  it("보안 연결이 아닌 주소(crypto.randomUUID 없음)에서도 저장한다", async () => {
    vi.stubGlobal("crypto", { getRandomValues: crypto.getRandomValues.bind(crypto) })
    renderWithShell(<MemoHome />)
    await writeMemo("랜 주소에서 저장")
    expect(listTexts()[0]).toContain("랜 주소에서 저장")
  })
})

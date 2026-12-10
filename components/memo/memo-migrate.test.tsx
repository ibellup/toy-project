import { act, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import { at, renderWithShell, testRepo } from "@/components/memo/test-utils"
import { defaultTypes, initialState } from "@/lib/memo/defaults"
import type { Memo, MemoState, MemoType } from "@/lib/memo/types"

const KEY = "memo-app:v1"

const browserMemos: Memo[] = [
  { id: "b1", day: "2026-12-03", time: "07:10", typeId: "exercise", text: "아침 러닝 5km" },
  { id: "b2", day: "2026-12-05", time: "22:30", typeId: "todo", text: "보험 서류 제출", trashedAt: "2026-12-06", trashedTypeName: "할 일" },
  { id: "b3", day: "2026-12-08", time: "12:00", typeId: "book", text: "데미안 3장" },
]
const book: MemoType = { id: "book", name: "독서", color: "slate", words: ["책"] }

function keepInBrowser(state: MemoState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

describe("첫 로그인 때 브라우저의 메모 옮기기", () => {
  it("휴지통 메모까지 센 수로 묻고, 옮기면 날짜·시간·종류·휴지통 상태 그대로 계정에 합친다", async () => {
    keepInBrowser({ types: [...defaultTypes(), book], memos: browserMemos })
    renderWithShell(<MemoHome />)

    const dialog = await screen.findByRole("alertdialog", { name: "이 브라우저의 메모 3개를 계정으로 옮길까요?" })
    expect(dialog).toHaveTextContent("옮기면 계정의 기록에 합쳐져 다른 기기에서도 보여요. 옮기지 않으면 이 브라우저에 남은 메모는 지워져요.")
    await userEvent.click(screen.getByRole("button", { name: "옮기기" }))

    expect(await screen.findByText("메모 3개를 계정으로 옮겼어요")).toBeInTheDocument()
    await act(async () => {})
    const stored = testRepo.stored()
    expect(stored.memos).toEqual(browserMemos)
    expect(stored.types.map((t) => t.name)).toEqual([...defaultTypes().map((t) => t.name), "독서"])
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  })

  it("옮기지 않으면 계정은 그대로 두고 브라우저에 남은 것을 지운다", async () => {
    keepInBrowser({ types: defaultTypes(), memos: browserMemos.slice(0, 2) })
    renderWithShell(<MemoHome />)

    await screen.findByRole("alertdialog", { name: "이 브라우저의 메모 2개를 계정으로 옮길까요?" })
    await userEvent.click(screen.getByRole("button", { name: "옮기지 않기" }))

    expect(await screen.findByText("이 브라우저의 메모를 지웠어요")).toBeInTheDocument()
    expect(testRepo.stored()).toEqual(initialState())
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it("바깥을 누르거나 Esc를 눌러도 닫히지 않는다", async () => {
    keepInBrowser({ types: defaultTypes(), memos: browserMemos.slice(0, 1) })
    renderWithShell(<MemoHome />)
    await screen.findByRole("alertdialog")

    await userEvent.keyboard("{Escape}")
    expect(screen.getByRole("alertdialog")).toBeInTheDocument()
    expect(localStorage.getItem(KEY)).not.toBeNull()
  })

  it("브라우저에 메모가 없으면 묻지 않고 남은 것을 지운다", async () => {
    keepInBrowser(initialState())
    renderWithShell(<MemoHome />)
    await screen.findByLabelText("지금 남기고 싶은 한 줄")

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    expect(localStorage.getItem(KEY)).toBeNull()
  })

  it("같은 종류는 계정 쪽 이름과 색을 지키고, 10개를 넘거나 색이 겹치는 종류의 메모는 회고로 옮긴다", async () => {
    const extra = (id: string, color: MemoType["color"]): MemoType => ({ id, name: id, color, words: [] })
    // The account renamed 운동 and already holds 9 types.
    const account = initialState()
    account.types = account.types.map((t) => (t.id === "exercise" ? { ...t, name: "헬스" } : t))
    account.types.push(extra("a7", "fuchsia"), extra("a8", "lime"), extra("a9", "brown"))
    testRepo.seed(account)
    keepInBrowser({
      types: [...defaultTypes(), { ...book, color: "lime" }, extra("trip", "slate"), extra("music", "slate")],
      memos: [
        { id: "m1", day: "2026-12-01", time: "08:00", typeId: "exercise", text: "스쿼트" },
        { id: "m2", day: "2026-12-02", time: "08:00", typeId: "book", text: "책 읽기" },
        { id: "m3", day: "2026-12-03", time: "08:00", typeId: "trip", text: "제주 여행" },
        { id: "m4", day: "2026-12-04", time: "08:00", typeId: "music", text: "기타 연습" },
      ],
    })
    renderWithShell(<MemoHome />)
    await screen.findByRole("alertdialog")
    await userEvent.click(screen.getByRole("button", { name: "옮기기" }))
    await screen.findByText("메모 4개를 계정으로 옮겼어요")
    await act(async () => {})

    const stored = testRepo.stored()
    expect(stored.types).toHaveLength(10)
    expect(stored.types.find((t) => t.id === "exercise")?.name).toBe("헬스")
    // 독서 clashes with a8's lime; 여행 fits as the 10th; 음악 is over the limit.
    expect(stored.types.map((t) => t.id).slice(9)).toEqual(["trip"])
    expect(Object.fromEntries(stored.memos.map((m) => [m.id, m.typeId]))).toEqual({
      m1: "exercise",
      m2: "retro",
      m3: "trip",
      m4: "retro",
    })
  })

  it("옮기다 저장하지 못하면 브라우저의 메모를 남겨 다음에 다시 묻는다", async () => {
    keepInBrowser({ types: defaultTypes(), memos: browserMemos.slice(0, 1) })
    renderWithShell(<MemoHome />)
    await screen.findByRole("alertdialog")
    testRepo.failNextWrite()
    await userEvent.click(screen.getByRole("button", { name: "옮기기" }))

    expect(await screen.findByText("저장하지 못했어요. 연결을 확인해 주세요")).toBeInTheDocument()
    expect(localStorage.getItem(KEY)).not.toBeNull()
    expect(screen.queryByText("메모 1개를 계정으로 옮겼어요")).not.toBeInTheDocument()
  })
})

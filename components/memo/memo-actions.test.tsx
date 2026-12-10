import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import MemoTrash from "@/components/memo/memo-trash"
import { at, renderWithShell, testRepo } from "@/components/memo/test-utils"

async function writeMemo(text: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText("지금 남기고 싶은 한 줄"), text)
  await user.click(screen.getByRole("button", { name: "기록하기" }))
}

const memoList = () => screen.getByRole("list", { name: "메모 목록" })

async function openMenu(itemText: string, action: "수정" | "삭제") {
  const user = userEvent.setup()
  const item = within(memoList()).getAllByRole("listitem").find((li) => li.textContent?.includes(itemText))!
  await user.click(within(item).getByRole("button", { name: "메모 메뉴" }))
  await user.click(await screen.findByRole("menuitem", { name: action }))
}

async function deleteMemo(text: string) {
  await openMenu(text, "삭제")
  const dialog = await screen.findByRole("alertdialog")
  await userEvent.setup().click(within(dialog).getByRole("button", { name: "삭제" }))
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
})

describe("메모 수정", () => {
  it("고친 내용과 종류가 목록과 트리맵에 반영되고 남긴 시각은 그대로다", async () => {
    renderWithShell(<MemoHome />)
    await writeMemo("헬스 스쿼트 5세트")
    at(2026, 12, 10, 22, 5)
    const user = userEvent.setup()

    await openMenu("헬스 스쿼트 5세트", "수정")
    const dialog = await screen.findByRole("dialog", { name: "메모 수정" })
    expect(within(dialog).getByText("12월 10일 (목) 21:40에 남김")).toBeInTheDocument()
    const input = within(dialog).getByLabelText("메모 내용")
    await user.clear(input)
    await user.type(input, "기출 문제 풀기")
    await user.click(within(within(dialog).getByRole("group", { name: "종류" })).getByRole("button", { name: "공부" }))
    await user.click(within(dialog).getByRole("button", { name: "저장" }))

    expect(await screen.findByText("수정했어요")).toBeInTheDocument()
    const item = within(memoList()).getByRole("listitem")
    expect(item).toHaveTextContent("기출 문제 풀기")
    expect(item).toHaveTextContent("공부")
    expect(item).toHaveTextContent("21:40")
    const tiles = within(screen.getByRole("group", { name: "종류별 메모 수" })).getAllByRole("button")
    expect(tiles.map((t) => t.getAttribute("aria-label"))).toEqual(["공부 1개"])
  })

  it("내용을 비우면 저장할 수 없다", async () => {
    renderWithShell(<MemoHome />)
    await writeMemo("요가 40분")
    await openMenu("요가 40분", "수정")
    const dialog = await screen.findByRole("dialog", { name: "메모 수정" })
    await userEvent.setup().clear(within(dialog).getByLabelText("메모 내용"))
    expect(within(dialog).getByRole("button", { name: "저장" })).toBeDisabled()
  })
})

describe("메모 삭제와 휴지통", () => {
  it("확인하면 휴지통으로 옮기고 홈의 보기에서 빠지며 휴지통 개수가 늘어난다", async () => {
    renderWithShell(<MemoHome />)
    await writeMemo("헬스 스쿼트 5세트")
    expect(screen.getByRole("link", { name: "휴지통" })).not.toHaveTextContent(/\d/)

    await openMenu("헬스 스쿼트 5세트", "삭제")
    const dialog = await screen.findByRole("alertdialog")
    expect(within(dialog).getByText("이 메모를 삭제할까요?")).toBeInTheDocument()
    expect(within(dialog).getByText("휴지통으로 옮겨져요. 휴지통에서 다시 꺼낼 수 있어요.")).toBeInTheDocument()
    await userEvent.setup().click(within(dialog).getByRole("button", { name: "삭제" }))

    expect(await screen.findByText("휴지통으로 옮겼어요")).toBeInTheDocument()
    expect(screen.getByText("아직 오늘 남긴 메모가 없어요")).toBeInTheDocument()
    expect(screen.getByText("이 날은 기록이 없어요")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "12월 10일 (목) 메모 0개" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "휴지통" })).toHaveTextContent("1")
  })

  it("복원하면 원래 종류로 돌아온다", async () => {
    const home = renderWithShell(<MemoHome />)
    await writeMemo("헬스 스쿼트 5세트")
    await deleteMemo("헬스 스쿼트 5세트")
    home.unmount()

    const trash = renderWithShell(<MemoTrash />)
    expect(await screen.findByText("휴지통의 메모는 잔디와 통계에 들어가지 않아요.")).toBeInTheDocument()
    const item = within(screen.getByRole("list", { name: "휴지통 메모 목록" })).getByRole("listitem")
    expect(item).toHaveTextContent("헬스 스쿼트 5세트")
    expect(item).toHaveTextContent("운동")
    expect(item).toHaveTextContent("12월 10일 작성 · 12월 10일 삭제")
    await userEvent.setup().click(within(item).getByRole("button", { name: "복원" }))
    expect(await screen.findByText("복원했어요")).toBeInTheDocument()
    expect(screen.getByText("휴지통이 비어 있어요")).toBeInTheDocument()
    trash.unmount()

    renderWithShell(<MemoHome />)
    const restored = within(await screen.findByRole("list", { name: "메모 목록" })).getByRole("listitem")
    expect(restored).toHaveTextContent("헬스 스쿼트 5세트")
    expect(restored).toHaveTextContent("운동")
  })

  it("최근에 지운 메모가 휴지통 위에 온다", async () => {
    const home = renderWithShell(<MemoHome />)
    await writeMemo("먼저 지운 메모")
    await writeMemo("나중에 지운 메모")
    await deleteMemo("먼저 지운 메모")
    at(2026, 12, 10, 22, 0)
    await deleteMemo("나중에 지운 메모")
    home.unmount()

    renderWithShell(<MemoTrash />)
    const items = within(await screen.findByRole("list", { name: "휴지통 메모 목록" })).getAllByRole("listitem")
    expect(items.map((i) => i.textContent?.includes("나중에"))).toEqual([true, false])
  })

  it("휴지통을 비우면 메모가 영구히 사라진다", async () => {
    const home = renderWithShell(<MemoHome />)
    await writeMemo("첫 메모")
    await writeMemo("둘째 메모")
    await deleteMemo("첫 메모")
    await deleteMemo("둘째 메모")
    home.unmount()

    const trash = renderWithShell(<MemoTrash />)
    const user = userEvent.setup()
    await user.click(await screen.findByRole("button", { name: "휴지통 비우기" }))
    const dialog = await screen.findByRole("alertdialog")
    expect(within(dialog).getByText("휴지통을 비울까요?")).toBeInTheDocument()
    expect(within(dialog).getByText("메모 2개가 영구히 삭제돼요. 되돌릴 수 없어요.")).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: "비우기" }))

    expect(await screen.findByText("휴지통을 비웠어요")).toBeInTheDocument()
    expect(screen.getByText("휴지통이 비어 있어요")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "휴지통 비우기" })).toBeDisabled()
    trash.unmount()

    renderWithShell(<MemoTrash />)
    expect(await screen.findByText("휴지통이 비어 있어요")).toBeInTheDocument()
    expect(testRepo.stored().memos.filter((m) => m.trashedAt)).toEqual([])
  })
})

import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import MemoTrash from "@/components/memo/memo-trash"
import { at, renderWithShell } from "@/components/memo/test-utils"

async function writeMemo(text: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText("지금 남기고 싶은 한 줄"), text)
  await user.click(screen.getByRole("button", { name: "기록하기" }))
}

async function openEditor() {
  await userEvent.setup().click(await screen.findByRole("button", { name: "종류 편집" }))
  return screen.findByRole("dialog", { name: "종류 편집" })
}

const rows = (sheet: HTMLElement) => within(within(sheet).getByRole("list", { name: "종류 목록" })).getAllByRole("listitem")
const rowOf = (sheet: HTMLElement, name: string) =>
  rows(sheet).find((r) => (within(r).getByLabelText("종류 이름") as HTMLInputElement).value === name)!
const typeChips = () => within(screen.getByRole("group", { name: "종류" })).getAllByRole("button").map((b) => b.textContent)

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
})

describe("종류 편집", () => {
  it("추가한 종류의 추측 단어로 다음 메모의 종류를 골라 둔다", async () => {
    const first = renderWithShell(<MemoHome />)
    const user = userEvent.setup()
    const sheet = await openEditor()
    expect(within(sheet).getByText("6/10개")).toBeInTheDocument()

    await user.click(within(sheet).getByRole("button", { name: "+ 종류 추가" }))
    const name = within(rows(sheet).at(-1)!).getByLabelText("종류 이름")
    expect(name).toHaveValue("새 종류")
    expect(name).toHaveFocus()
    await user.clear(name)
    await user.type(name, "독서")
    await user.type(within(rowOf(sheet, "독서")).getByLabelText("추측 단어"), "책, 쪽")
    expect(within(sheet).getByText("7/10개")).toBeInTheDocument()
    await user.click(within(sheet).getByRole("button", { name: "완료" }))

    await user.type(screen.getByLabelText("지금 남기고 싶은 한 줄"), "책 20쪽 읽음")
    expect(within(screen.getByRole("group", { name: "종류" })).getByRole("button", { name: "독서" })).toHaveAttribute("aria-pressed", "true")
    first.unmount()

    renderWithShell(<MemoHome />)
    await screen.findByLabelText("지금 남기고 싶은 한 줄")
    expect(typeChips()).toContain("독서")
  })

  it("종류가 10개면 더 추가할 수 없다", async () => {
    renderWithShell(<MemoHome />)
    const user = userEvent.setup()
    const sheet = await openEditor()
    const add = within(sheet).getByRole("button", { name: "+ 종류 추가" })
    for (let i = 0; i < 4; i++) await user.click(add)

    expect(within(sheet).getByText("10/10개")).toBeInTheDocument()
    expect(add).toBeDisabled()
    expect(within(sheet).getByText("색이 모두 쓰여서 더 추가할 수 없어요 (최대 10개)")).toBeInTheDocument()
  })

  it("이름이 비어 있으면 알려 주고 완료할 수 없다", async () => {
    renderWithShell(<MemoHome />)
    const sheet = await openEditor()
    await userEvent.setup().clear(within(rowOf(sheet, "운동")).getByLabelText("종류 이름"))
    expect(within(sheet).getByText("이름을 적어 주세요")).toBeInTheDocument()
    expect(within(sheet).getByRole("button", { name: "완료" })).toBeDisabled()
  })

  it("다른 종류가 쓰는 색은 고를 수 없다", async () => {
    renderWithShell(<MemoHome />)
    const user = userEvent.setup()
    const sheet = await openEditor()
    const row = rowOf(sheet, "운동")
    await user.click(within(row).getByRole("button", { name: "색 바꾸기" }))
    expect(within(row).getByRole("button", { name: "장미" })).toBeDisabled()
    expect(within(row).getByRole("button", { name: "주황" })).toHaveAttribute("aria-pressed", "true")
    await user.click(within(row).getByRole("button", { name: "연두" }))
    await user.click(within(row).getByRole("button", { name: "색 바꾸기" }))
    expect(within(row).getByRole("button", { name: "연두" })).toHaveAttribute("aria-pressed", "true")
  })

  it("오늘의 한 줄 회고는 삭제할 수 없고 이유를 보여 준다", async () => {
    renderWithShell(<MemoHome />)
    const sheet = await openEditor()
    const row = rowOf(sheet, "오늘의 한 줄 회고")
    expect(within(row).getByRole("button", { name: "종류 삭제" })).toBeDisabled()
    expect(row).toHaveTextContent("맞는 단어가 없을 때 골라 두는 기본 종류라 삭제할 수 없어요")
  })

  it("메모가 없는 종류는 확인 없이 삭제한다", async () => {
    renderWithShell(<MemoHome />)
    const sheet = await openEditor()
    await userEvent.setup().click(within(rowOf(sheet, "기념일")).getByRole("button", { name: "종류 삭제" }))
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    expect(await screen.findByText("종류를 삭제했어요")).toBeInTheDocument()
    expect(within(sheet).getByText("5/10개")).toBeInTheDocument()
  })

  it("메모가 있는 종류를 삭제하면 메모를 휴지통으로 옮기고, 복원하면 오늘의 한 줄 회고로 돌아온다", async () => {
    const home = renderWithShell(<MemoHome />)
    const user = userEvent.setup()
    await writeMemo("헬스 스쿼트 5세트")
    await writeMemo("아침 러닝 30분")
    await writeMemo("기출 문제 풀기")
    const sheet = await openEditor()
    expect(rowOf(sheet, "운동")).toHaveTextContent("메모 2개")

    await user.click(within(rowOf(sheet, "운동")).getByRole("button", { name: "종류 삭제" }))
    const confirm = await screen.findByRole("alertdialog")
    expect(within(confirm).getByText("'운동' 종류를 삭제할까요?")).toBeInTheDocument()
    expect(within(confirm).getByText("이 종류의 메모 2개는 휴지통으로 옮겨져요.")).toBeInTheDocument()
    await user.click(within(confirm).getByRole("button", { name: "삭제" }))
    expect(await screen.findByText("메모 2개를 휴지통으로 옮겼어요")).toBeInTheDocument()
    await user.click(within(sheet).getByRole("button", { name: "완료" }))

    expect(typeChips()).not.toContain("운동")
    const tiles = within(screen.getByRole("group", { name: "종류별 메모 수" })).getAllByRole("button")
    expect(tiles.map((t) => t.getAttribute("aria-label"))).toEqual(["공부 1개"])
    expect(within(screen.getByRole("list", { name: "메모 목록" })).getAllByRole("listitem")).toHaveLength(1)
    expect(screen.getByRole("link", { name: "휴지통" })).toHaveTextContent("2")
    home.unmount()

    const trash = renderWithShell(<MemoTrash />)
    const items = within(await screen.findByRole("list", { name: "휴지통 메모 목록" })).getAllByRole("listitem")
    expect(items[0]).toHaveTextContent("운동 · 삭제된 종류")
    await user.click(within(items[0]).getByRole("button", { name: "복원" }))
    expect(await screen.findByText("'오늘의 한 줄 회고'(으)로 복원했어요")).toBeInTheDocument()
    trash.unmount()

    renderWithShell(<MemoHome />)
    const restored = within(await screen.findByRole("list", { name: "메모 목록" }))
      .getAllByRole("listitem")
      .filter((i) => i.textContent?.includes("오늘의 한 줄 회고"))
    expect(restored).toHaveLength(1)
  })
})

describe("종류 편집 중 저장", () => {
  it("이름을 비운 채로는 저장하지 않아 다시 열어도 이름이 남아 있다", async () => {
    renderWithShell(<MemoHome />)
    const sheet = await openEditor()
    await userEvent.setup().clear(within(rowOf(sheet, "운동")).getByLabelText("종류 이름"))
    expect(localStorage.getItem("memo-app:v1") ?? "").not.toContain('"name":""')
  })

  it("종류를 지워 남은 종류를 모두 고른 상태가 되면 전체로 돌아간다", async () => {
    renderWithShell(<MemoHome />)
    const user = userEvent.setup()
    await screen.findByLabelText("지금 남기고 싶은 한 줄")
    const filter = () => within(screen.getByRole("group", { name: "종류로 보기" }))
    for (const name of ["오늘의", "기념일", "운동", "공부", "할 일"]) {
      await user.click(filter().getByRole("button", { name: new RegExp(`^${name}`) }))
    }
    const sheet = await openEditor()
    await user.click(within(rowOf(sheet, "아이디어")).getByRole("button", { name: "종류 삭제" }))
    await user.click(within(sheet).getByRole("button", { name: "완료" }))
    expect(filter().getByRole("button", { name: /^전체/ })).toHaveAttribute("aria-pressed", "true")
  })
})

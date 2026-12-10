import { act, fireEvent, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Suspense } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import { Toaster } from "@/components/ui/toast"

function renderHome() {
  return render(
    <Toaster>
      <Suspense fallback={null}>
        <MemoHome />
      </Suspense>
    </Toaster>
  )
}

function at(y: number, m: number, d: number, hh = 21, mm = 40) {
  vi.setSystemTime(new Date(y, m - 1, d, hh, mm))
}

async function writeMemo(text: string) {
  const user = userEvent.setup()
  const input = await screen.findByLabelText("지금 남기고 싶은 한 줄")
  await user.type(input, text)
  await user.click(screen.getByRole("button", { name: "기록하기" }))
}

/** Write a memo on another day, then come back to today. */
async function writeMemoOn([y, m, d]: [number, number, number], text: string) {
  at(y, m, d, 9, 0)
  const view = renderHome()
  await writeMemo(text)
  view.unmount()
}

const typeGroup = () => screen.getByRole("group", { name: "종류" })
const periodButton = (name: string) => within(screen.getByRole("group", { name: "기간" })).getByRole("button", { name })
const filterGroup = () => screen.getByRole("group", { name: "종류로 보기" })
const treemap = () => screen.getByRole("group", { name: "종류별 메모 수" })
const memoList = () => screen.queryByRole("list", { name: "메모 목록" })
const grassCell = (label: RegExp) => within(screen.getByRole("group", { name: "잔디" })).getByRole("button", { name: label })

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
})

describe("처음 열기", () => {
  it("기본 종류 여섯 개를 순서대로 보여 주고 잔디와 보기는 비어 있다", async () => {
    renderHome()

    expect(await screen.findByRole("heading", { level: 1, name: "내 마음대로 메모장" })).toBeInTheDocument()
    expect(within(typeGroup()).getAllByRole("button").map((b) => b.textContent)).toEqual([
      "오늘의 한 줄 회고",
      "기념일",
      "운동",
      "공부",
      "아이디어",
      "할 일",
    ])
    const cells = within(screen.getByRole("group", { name: "잔디" })).getAllByRole("button")
    expect(cells.length).toBeGreaterThan(0)
    expect(cells.every((c) => /메모 0개$/.test(c.getAttribute("aria-label") ?? ""))).toBe(true)
    expect(screen.getByText("이 날은 기록이 없어요")).toBeInTheDocument()
    expect(screen.getByText("아직 오늘 남긴 메모가 없어요")).toBeInTheDocument()
  })

  it("내용이 비어 있으면 종류와 기록하기를 누를 수 없다", async () => {
    renderHome()
    await screen.findByLabelText("지금 남기고 싶은 한 줄")
    expect(screen.getByRole("button", { name: "기록하기" })).toBeDisabled()
    expect(within(typeGroup()).getByRole("button", { name: "운동" })).toBeDisabled()
  })
})

describe("적고 저장하기", () => {
  it("적는 동안 단어로 종류를 골라 두고 안내한다", async () => {
    renderHome()
    const user = userEvent.setup()
    const input = await screen.findByLabelText("지금 남기고 싶은 한 줄")

    await user.type(input, "헬스 스쿼트 5세트")
    expect(within(typeGroup()).getByRole("button", { name: "운동" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByText("'운동' 같아요. 다르면 눌러서 바꾸세요")).toBeInTheDocument()

    await user.clear(input)
    await user.type(input, "점심은 회사 앞 국밥")
    expect(within(typeGroup()).getByRole("button", { name: "오늘의 한 줄 회고" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByText("맞는 단어가 없어 '오늘의 한 줄 회고'(으)로 골라 뒀어요")).toBeInTheDocument()
  })

  it("직접 고른 종류는 더 적어도 바뀌지 않고 그 종류로 저장된다", async () => {
    renderHome()
    const user = userEvent.setup()
    const input = await screen.findByLabelText("지금 남기고 싶은 한 줄")

    await user.type(input, "헬스")
    await user.click(within(typeGroup()).getByRole("button", { name: "공부" }))
    await user.type(input, " 스쿼트 5세트")
    expect(within(typeGroup()).getByRole("button", { name: "공부" })).toHaveAttribute("aria-pressed", "true")
    expect(screen.getByText("'공부'(으)로 저장해요")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "기록하기" }))
    const item = within(memoList()!).getByRole("listitem")
    expect(item).toHaveTextContent("헬스 스쿼트 5세트")
    expect(item).toHaveTextContent("공부")
  })

  it("저장하면 입력이 비고 오늘 잔디와 하루 보기에 곧바로 나타난다", async () => {
    renderHome()
    await writeMemo("헬스 스쿼트 5세트")

    expect(screen.getByLabelText("지금 남기고 싶은 한 줄")).toHaveValue("")
    expect(await screen.findByText("기록했어요")).toBeInTheDocument()
    const today = grassCell(/^12월 10일 \(목\) 메모/)
    expect(today).toHaveAttribute("aria-label", "12월 10일 (목) 메모 1개")
    expect(today).toHaveAttribute("data-level", "1")
    expect(within(treemap()).getByRole("button", { name: "운동 1개" })).toBeInTheDocument()
    expect(within(memoList()!).getByRole("listitem")).toHaveTextContent("헬스 스쿼트 5세트")
  })

  it("엔터로도 저장한다", async () => {
    renderHome()
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText("지금 남기고 싶은 한 줄"), "요가 40분{Enter}")
    expect(within(memoList()!).getByRole("listitem")).toHaveTextContent("요가 40분")
  })

  it("다시 열어도 저장한 메모가 남아 있다", async () => {
    const first = renderHome()
    await writeMemo("헬스 스쿼트 5세트")
    first.unmount()

    renderHome()
    expect(await screen.findByText("헬스 스쿼트 5세트")).toBeInTheDocument()
    expect(grassCell(/^12월 10일 \(목\) 메모/)).toHaveAttribute("aria-label", "12월 10일 (목) 메모 1개")
  })
})

describe("잔디", () => {
  it("지난 날 칸을 누르면 하루 보기로 그날 메모만 보여 준다", async () => {
    await writeMemoOn([2026, 12, 6], "아침 러닝 30분")
    at(2026, 12, 10)
    renderHome()
    await writeMemo("오늘은 일찍 잤다")
    await act(async () => {
      fireEvent.click(periodButton("전체"))
    })

    await userEvent.setup().click(grassCell(/^12월 6일 \(일\) 메모/))

    expect(periodButton("하루")).toHaveAttribute("aria-pressed", "true")
    const items = within(memoList()!).getAllByRole("listitem")
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent("아침 러닝 30분")
    expect(screen.getByText("12월 6일 (일)")).toBeInTheDocument()
  })
})

describe("무엇을 남겼나", () => {
  async function seed() {
    await writeMemoOn([2025, 12, 31], "올해 마지막 회고")
    await writeMemoOn([2026, 11, 20], "헬스 하체")
    await writeMemoOn([2026, 12, 1], "기출 문제 풀기")
    at(2026, 12, 10)
    renderHome()
    await writeMemo("오늘은 평온했다")
  }
  const total = () => within(filterGroup()).getByRole("button", { name: /^전체/ }).textContent

  it("기간마다 그 범위에 쓴 메모만 센다", async () => {
    await seed()
    const user = userEvent.setup()

    await user.click(periodButton("이번 달"))
    expect(total()).toBe("전체 2")
    await user.click(periodButton("올해"))
    expect(total()).toBe("전체 3")
    await user.click(periodButton("전체"))
    expect(total()).toBe("전체 4")
    await user.click(periodButton("기간"))
    expect(screen.getByLabelText("시작일")).toHaveValue("2026-12-01")
    expect(screen.getByLabelText("종료일")).toHaveValue("2026-12-10")
    fireEvent.change(screen.getByLabelText("시작일"), { target: { value: "2026-11-01" } })
    expect(total()).toBe("전체 3")
  })

  it("시작일을 종료일보다 뒤로 고르면 종료일을 맞춘다", async () => {
    renderHome()
    await screen.findByLabelText("지금 남기고 싶은 한 줄")
    await userEvent.setup().click(periodButton("기간"))
    fireEvent.change(screen.getByLabelText("종료일"), { target: { value: "2026-11-25" } })
    fireEvent.change(screen.getByLabelText("시작일"), { target: { value: "2026-12-05" } })
    expect(screen.getByLabelText("종료일")).toHaveValue("2026-12-05")
  })

  it("종류를 여러 개 골라 그 메모만 보고, 전체로 되돌린다", async () => {
    renderHome()
    await writeMemo("헬스 스쿼트 5세트")
    await writeMemo("아침 러닝 30분")
    await writeMemo("기출 문제 풀기")
    await writeMemo("점심은 국밥")
    const user = userEvent.setup()

    await user.click(within(filterGroup()).getByRole("button", { name: /^운동/ }))
    await user.click(within(filterGroup()).getByRole("button", { name: /^공부/ }))

    expect(within(memoList()!).getAllByRole("listitem")).toHaveLength(3)
    expect(within(treemap()).getByRole("button", { name: "오늘의 한 줄 회고 1개" })).toHaveAttribute("data-dimmed", "true")
    expect(within(treemap()).getByRole("button", { name: "운동 2개" })).not.toHaveAttribute("data-dimmed", "true")

    await user.click(within(filterGroup()).getByRole("button", { name: /^전체/ }))
    expect(within(memoList()!).getAllByRole("listitem")).toHaveLength(4)
  })
})

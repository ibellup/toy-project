import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import MemoHome from "@/components/memo/memo-home"
import MemoTrash from "@/components/memo/memo-trash"
import { at, renderWithShell, testRepo } from "@/components/memo/test-utils"
import { initialState } from "@/lib/memo/defaults"
import type { Memo } from "@/lib/memo/types"

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }))

const local = (y: number, m: number, d: number, hh: number, mm = 0) => new Date(y, m - 1, d, hh, mm).toISOString()

/** This device's notification permission, and what the browser answers when asked. */
function device(permission: NotificationPermission, answer: NotificationPermission = permission) {
  const fake = { permission, requestPermission: vi.fn(async () => (fake.permission = answer)) }
  vi.stubGlobal("Notification", fake)
  const requestPermission = fake.requestPermission
  return requestPermission
}

function iphoneSafari() {
  vi.stubGlobal("Notification", undefined)
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"
  )
}

function seed(...memos: Memo[]) {
  testRepo.seed({ ...initialState(), memos })
}

const memoList = () => screen.getByRole("list", { name: "메모 목록" })
const itemOf = (text: string) => within(memoList()).getAllByRole("listitem").find((li) => li.textContent?.includes(text))!

async function openEdit(text: string) {
  const user = userEvent.setup()
  await screen.findByRole("list", { name: "메모 목록" })
  await user.click(within(itemOf(text)).getByRole("button", { name: "메모 메뉴" }))
  await user.click(await screen.findByRole("menuitem", { name: "수정" }))
  return screen.findByRole("dialog", { name: "메모 수정" })
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  at(2026, 12, 10)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  window.history.replaceState(null, "", "/")
})

describe("알람 정하기", () => {
  it("종 버튼으로 내일 09:00을 정해 저장하면 알리고, 목록에 알람 배지가 보인다", async () => {
    device("granted")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.type(await screen.findByLabelText("지금 남기고 싶은 한 줄"), "팀 회의 자료 출력하기")
    await user.click(screen.getByRole("button", { name: "알람 정하기" }))

    const dialog = await screen.findByRole("dialog", { name: "알람 시각" })
    expect(within(dialog).getByLabelText("날짜")).toHaveValue("2026-12-11")
    expect(within(dialog).getByLabelText("시간")).toHaveValue("09:00")
    await user.click(within(dialog).getByRole("button", { name: "정하기" }))

    expect(screen.getByText("12월 11일 (금) 09:00 알림")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "알람 정하기" })).toHaveAttribute("aria-pressed", "true")
    await user.click(screen.getByRole("button", { name: "기록하기" }))

    expect(await screen.findByText("기록했어요 · 12월 11일 (금) 09:00에 알려 드려요")).toBeInTheDocument()
    expect(screen.queryByText("12월 11일 (금) 09:00 알림")).not.toBeInTheDocument()
    expect(within(itemOf("팀 회의 자료 출력하기")).getByLabelText("알람 12월 11일 (금) 09:00")).toHaveTextContent("12월 11일 09:00")
    expect(testRepo.stored().memos[0].alarmAt).toBe(local(2026, 12, 11, 9))
  })

  it("지난 시각은 고를 수 없다", async () => {
    device("granted")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))
    const dialog = await screen.findByRole("dialog", { name: "알람 시각" })

    const day = within(dialog).getByLabelText("날짜")
    await user.clear(day)
    await user.type(day, "2026-12-10")
    const time = within(dialog).getByLabelText("시간")
    await user.clear(time)
    await user.type(time, "21:00")

    expect(within(dialog).getByText("지난 시각은 고를 수 없어요")).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "정하기" })).toBeDisabled()
  })

  it("빠르게 고르기는 1시간 뒤, 내일 아침 9시, 토요일 오전 10시를 채운다", async () => {
    device("granted")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))
    const dialog = await screen.findByRole("dialog", { name: "알람 시각" })
    const value = () => [within(dialog).getByLabelText<HTMLInputElement>("날짜").value, within(dialog).getByLabelText<HTMLInputElement>("시간").value]

    await user.click(within(dialog).getByRole("button", { name: "1시간 뒤" }))
    expect(value()).toEqual(["2026-12-10", "22:40"])
    await user.click(within(dialog).getByRole("button", { name: "토요일 오전 10시" }))
    expect(value()).toEqual(["2026-12-12", "10:00"])
    await user.click(within(dialog).getByRole("button", { name: "내일 아침 9시" }))
    expect(value()).toEqual(["2026-12-11", "09:00"])
  })

  it("칩의 ✕로 정한 알람을 지운다", async () => {
    device("granted")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))
    await user.click(within(await screen.findByRole("dialog", { name: "알람 시각" })).getByRole("button", { name: "정하기" }))
    await user.click(screen.getByRole("button", { name: "알람 지우기" }))

    expect(screen.queryByText("12월 11일 (금) 09:00 알림")).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: "알람 정하기" })).toHaveAttribute("aria-pressed", "false")
  })
})

describe("알림 권한과 기기 안내", () => {
  it("권한을 아직 정하지 않았으면 안내, 권한 창 순서로 묻고, 허용하면 알람 시각을 연다", async () => {
    const ask = device("default", "granted")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))

    const explain = await screen.findByRole("alertdialog", { name: "알림을 허용해 주세요" })
    expect(explain).toHaveTextContent("알람 시각이 되면 휴대폰 알림으로 알려 드려요. 다음 창에서 '허용'을 눌러 주세요.")
    expect(ask).not.toHaveBeenCalled()
    await user.click(within(explain).getByRole("button", { name: "계속" }))

    expect(ask).toHaveBeenCalledOnce()
    expect(await screen.findByRole("dialog", { name: "알람 시각" })).toBeInTheDocument()
  })

  it("안내에서 나중에를 누르면 아무것도 묻지 않고 닫는다", async () => {
    const ask = device("default", "granted")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "나중에" }))

    expect(ask).not.toHaveBeenCalled()
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    expect(screen.queryByRole("dialog", { name: "알람 시각" })).not.toBeInTheDocument()
  })

  it("권한 창에서 차단하거나 이미 차단되어 있으면 차단 안내를 보이고 알람을 정할 수 없다", async () => {
    device("default", "denied")
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))
    await user.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "계속" }))

    const blocked = await screen.findByRole("alertdialog", { name: "알림이 꺼져 있어요" })
    expect(blocked).toHaveTextContent("브라우저 주소창 왼쪽의 사이트 설정에서 알림을 '허용'으로 바꾼 뒤 다시 정해 주세요.")
    await user.click(within(blocked).getByRole("button", { name: "확인" }))

    await user.click(screen.getByRole("button", { name: "알람 정하기" }))
    expect(await screen.findByRole("alertdialog", { name: "알림이 꺼져 있어요" })).toBeInTheDocument()
    expect(screen.queryByRole("dialog", { name: "알람 시각" })).not.toBeInTheDocument()
  })

  it("홈 화면에 추가하지 않은 아이폰에서는 추가 방법을 안내하고 알람을 정할 수 없다", async () => {
    iphoneSafari()
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    await user.click(await screen.findByRole("button", { name: "알람 정하기" }))

    const sheet = await screen.findByRole("dialog", { name: "홈 화면에 추가해야 알림을 받을 수 있어요" })
    expect(sheet).toHaveTextContent("'홈 화면에 추가'를 골라요.")
    expect(screen.queryByRole("dialog", { name: "알람 시각" })).not.toBeInTheDocument()
  })

  it("계정 메뉴에 이 기기의 알림 상태를 보여 준다", async () => {
    device("default")
    const user = userEvent.setup()
    renderWithShell(<MemoHome account={{ name: "테스트 에이", email: "a@example.test" }} />)
    await user.click(await screen.findByRole("button", { name: "계정" }))

    expect(await screen.findByText("알림 아직 안 켬")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "켜기" })).toBeInTheDocument()
  })
})

describe("알람 보기와 바꾸기", () => {
  it("지난 알람은 목록에서 지난 알람으로 보이고, 수정 대화상자에 · 지남이 붙는다", async () => {
    device("granted")
    seed({ id: "p", day: "2026-12-10", time: "11:05", typeId: "todo", text: "약국 들르기", alarmAt: local(2026, 12, 10, 12, 20) })
    renderWithShell(<MemoHome />)

    expect(within(itemOf("약국 들르기")).getByLabelText("지난 알람 12월 10일 (목) 12:20")).toBeInTheDocument()
    const dialog = await openEdit("약국 들르기")
    expect(within(dialog).getByText("12월 10일 (목) 12:20 · 지남")).toBeInTheDocument()
  })

  it("수정 대화상자에서 알람을 없애고 저장하면 알람이 사라진다", async () => {
    device("granted")
    seed({ id: "f", day: "2026-12-10", time: "21:15", typeId: "todo", text: "회의 자료", alarmAt: local(2026, 12, 11, 8, 30) })
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    const dialog = await openEdit("회의 자료")

    expect(within(dialog).getByText("12월 11일 (금) 08:30")).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: "없애기" }))
    expect(within(dialog).getByText("알람 없음")).toBeInTheDocument()
    await user.click(within(dialog).getByRole("button", { name: "저장" }))

    expect(testRepo.stored().memos[0].alarmAt).toBeUndefined()
  })

  it("수정 대화상자에서 알람을 바꾸면 저장할 때 새 시각이 된다", async () => {
    device("granted")
    seed({ id: "n", day: "2026-12-10", time: "21:15", typeId: "todo", text: "장보기" })
    const user = userEvent.setup()
    renderWithShell(<MemoHome />)
    const dialog = await openEdit("장보기")
    await user.click(within(dialog).getByRole("button", { name: "알람 정하기" }))
    const picker = await screen.findByRole("dialog", { name: "알람 시각" })
    await user.click(within(picker).getByRole("button", { name: "토요일 오전 10시" }))
    await user.click(within(picker).getByRole("button", { name: "정하기" }))

    expect(within(dialog).getByText("12월 12일 (토) 10:00")).toBeInTheDocument()
    expect(testRepo.stored().memos[0].alarmAt).toBeUndefined()
    await user.click(within(dialog).getByRole("button", { name: "저장" }))
    expect(testRepo.stored().memos[0].alarmAt).toBe(local(2026, 12, 12, 10))
  })
})

describe("휴지통의 알람", () => {
  const trashed: Memo = {
    id: "t",
    day: "2026-12-08",
    time: "08:30",
    typeId: "todo",
    text: "택배 반품 접수",
    trashedAt: "2026-12-09T10:00:00.000Z",
    trashedTypeName: "할 일",
    alarmAt: local(2026, 12, 12, 10),
  }

  it("아직 오지 않은 알람은 울리지 않는다고 알리고, 복원하면 알람이 그대로 남는다", async () => {
    seed(trashed)
    const user = userEvent.setup()
    renderWithShell(<MemoTrash />)

    expect(await screen.findByText("알람 12월 12일 (토) 10:00은 울리지 않아요. 복원하면 다시 울려요.")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "복원" }))
    expect(testRepo.stored().memos[0]).toMatchObject({ alarmAt: trashed.alarmAt })
    expect(testRepo.stored().memos[0].trashedAt).toBeUndefined()
  })
})

describe("알림을 눌러 연 앱", () => {
  it("그 메모를 작성한 날의 하루 보기를 열고 그 메모를 강조한다", async () => {
    seed(
      { id: "old", day: "2026-12-03", time: "07:10", typeId: "exercise", text: "아침 러닝 5km" },
      { id: "now", day: "2026-12-10", time: "09:00", typeId: "retro", text: "오늘 메모" }
    )
    window.history.replaceState(null, "", "/?day=2026-12-03&memo=old")
    renderWithShell(<MemoHome />)

    expect(await screen.findByText("아침 러닝 5km")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "하루" })).toHaveAttribute("aria-pressed", "true")
    expect(itemOf("아침 러닝 5km")).toHaveAttribute("data-highlighted", "true")
    expect(screen.queryByText("오늘 메모")).not.toBeInTheDocument()
  })
})

"use client"

import { ExportIcon } from "@phosphor-icons/react"
import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import { askPermission, usePushStatus } from "@/lib/push"

type Step = "explain" | "blocked" | "install" | null

/**
 * Checks this device before an alarm is set: explains and asks for permission,
 * or explains why alarms can't be set here. Render `dialogs` next to whatever calls `request`.
 */
export function useAlarmAccess() {
  const status = usePushStatus()
  const [step, setStep] = useState<Step>(null)
  const [then, setThen] = useState<(() => void) | null>(null)

  function request(onAllowed?: () => void) {
    setThen(() => onAllowed ?? null)
    if (status === "install") setStep("install")
    else if (status === "blocked") setStep("blocked")
    else if (status === "ask") setStep("explain")
    else onAllowed?.()
  }

  async function allow() {
    setStep(null)
    const next = await askPermission()
    if (next === "blocked") setStep("blocked")
    if (next !== "on") return
    if (then) then()
    else toast.add({ title: "알림을 켰어요" })
  }

  const dialogs = (
    <>
      <AlertDialog open={step === "explain"} onOpenChange={(open) => !open && setStep(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림을 허용해 주세요</AlertDialogTitle>
            <AlertDialogDescription>
              알람 시각이 되면 휴대폰 알림으로 알려 드려요. 다음 창에서 &apos;허용&apos;을 눌러 주세요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>나중에</AlertDialogCancel>
            <AlertDialogAction onClick={allow}>계속</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={step === "blocked"} onOpenChange={(open) => !open && setStep(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림이 꺼져 있어요</AlertDialogTitle>
            <AlertDialogDescription>
              이 사이트의 알림이 차단되어 알람을 받을 수 없어요. 브라우저 주소창 왼쪽의 사이트 설정에서 알림을
              &apos;허용&apos;으로 바꾼 뒤 다시 정해 주세요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setStep(null)}>확인</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Sheet open={step === "install"} onOpenChange={(open) => !open && setStep(null)}>
        <SheetContent side="bottom" showCloseButton={false}>
          <SheetHeader>
            <SheetTitle>홈 화면에 추가해야 알림을 받을 수 있어요</SheetTitle>
            <SheetDescription>아이폰에서는 홈 화면에 추가한 앱으로 열어야 알람이 와요.</SheetDescription>
          </SheetHeader>
          <ol className="flex list-decimal flex-col gap-1.5 pr-4 pl-9 text-sm">
            <li>
              Safari 아래쪽의 공유 버튼 <ExportIcon aria-label="공유" className="inline size-4 align-text-bottom" />을
              눌러요.
            </li>
            <li>&apos;홈 화면에 추가&apos;를 골라요.</li>
            <li>
              홈 화면의 <b>내 마음대로 메모장</b>으로 열고 다시 알람을 정해요.
            </li>
          </ol>
          <SheetFooter>
            <Button onClick={() => setStep(null)}>알겠어요</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )

  return { status, request, dialogs }
}

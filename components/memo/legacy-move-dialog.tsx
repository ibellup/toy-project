"use client"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

type Props = {
  /** How many memos this browser holds, trashed ones included; 0 keeps the dialog closed. */
  count: number
  pending: boolean
  onMove: () => void
  onDiscard: () => void
}

/** Asked once on sign-in; only its two buttons close it. */
export function LegacyMoveDialog({ count, pending, onMove, onDiscard }: Props) {
  return (
    <AlertDialog open={count > 0}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>이 브라우저의 메모 {count}개를 계정으로 옮길까요?</AlertDialogTitle>
          <AlertDialogDescription>
            옮기면 계정의 기록에 합쳐져 다른 기기에서도 보여요. 옮기지 않으면 이 브라우저에 남은 메모는 지워져요.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction
            variant="outline"
            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
            disabled={pending}
            onClick={onDiscard}
          >
            옮기지 않기
          </AlertDialogAction>
          <AlertDialogAction disabled={pending} onClick={onMove}>
            옮기기
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { forgetAccount } from "@/lib/memo/use-memo-state"
import { forgetPushSubscription, type PushStatus } from "@/lib/push"
import { createClient } from "@/lib/supabase/client"

export type Account = { name: string; email: string }

const STATUS: Record<Exclude<PushStatus, "unsupported">, { text: string; action?: string; dot: string }> = {
  on: { text: "알림 켜짐", dot: "bg-primary" },
  ask: { text: "알림 아직 안 켬", action: "켜기", dot: "bg-muted-foreground" },
  blocked: { text: "알림 차단됨", action: "켜는 방법", dot: "bg-destructive" },
  install: { text: "홈 화면에 추가하면 받을 수 있어요", action: "방법 보기", dot: "bg-muted-foreground" },
}

type Props = {
  account: Account
  /** This device's notification status, and what its button does. */
  notifications?: { status: PushStatus; onAct: () => void }
}

export function AccountMenu({ account, notifications }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const status = notifications && notifications.status !== "unsupported" ? STATUS[notifications.status] : null

  async function logout() {
    await forgetPushSubscription()
    await createClient().auth.signOut()
    forgetAccount()
    router.replace("/login")
    router.refresh()
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="계정" />}>
        <Avatar size="sm">
          <AvatarFallback className="bg-chart-3 text-xs font-semibold text-white">
            {(account.name || account.email).slice(0, 1)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 text-sm">
            <span className="font-semibold text-foreground">{account.name}</span>
            <span className="truncate font-normal">{account.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        {status && (
          <>
            <DropdownMenuSeparator />
            <div className="flex items-center justify-between gap-2 py-1 pr-1 pl-1.5 text-sm">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${status.dot}`} />
                {status.text}
              </span>
              {status.action && (
                <Button
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => {
                    setOpen(false)
                    notifications!.onAct()
                  }}
                >
                  {status.action}
                </Button>
              )}
            </div>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={logout}>로그아웃</DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

"use client"

import { useRouter } from "next/navigation"
import type { ReactNode } from "react"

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
import { createClient } from "@/lib/supabase/client"

export type Account = { name: string; email: string }

type Props = {
  account: Account
  /** This device's notification status, shown between the account and logout. */
  status?: ReactNode
}

export function AccountMenu({ account, status }: Props) {
  const router = useRouter()

  async function logout() {
    await createClient().auth.signOut()
    forgetAccount()
    router.replace("/login")
    router.refresh()
  }

  return (
    <DropdownMenu>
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
            {status}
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

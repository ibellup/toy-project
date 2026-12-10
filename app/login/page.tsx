import type { Metadata } from "next"

import { LoginPanel } from "@/components/auth/login-panel"

export const metadata: Metadata = { title: "로그인 · 내 마음대로 메모장" }

export default async function Page({ searchParams }: PageProps<"/login">) {
  const { error } = await searchParams
  return <LoginPanel failed={error !== undefined} />
}

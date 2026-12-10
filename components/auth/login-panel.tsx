"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

// A small patch of grass as the app's mark: levels 0–4, two rows of seven days.
const MARK = [1, 0, 2, 3, 0, 1, 4, 2, 3, 0, 4, 2, 3, 1]

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}

export function LoginPanel({ failed }: { failed: boolean }) {
  const [error, setError] = useState(failed)
  const [pending, setPending] = useState(false)

  async function signIn() {
    setPending(true)
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      setError(true)
      setPending(false)
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-7 px-6 py-10">
      <div aria-hidden="true" className="grid w-fit grid-cols-7 gap-1">
        {MARK.map((level, i) => (
          <span
            key={i}
            className="size-3.5 rounded-[3px]"
            style={{
              background: level === 0 ? "var(--muted)" : `color-mix(in srgb, var(--primary) ${[0, 30, 55, 80, 100][level]}%, var(--muted))`,
            }}
          />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">내 마음대로 메모장</h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          한 줄씩 남기면 종류별로 모아 잔디와 트리맵으로 돌아볼 수 있어요.
        </p>
      </div>
      <div className="flex flex-col gap-2.5">
        <Button variant="outline" size="lg" className="w-full" disabled={pending} onClick={signIn}>
          <GoogleLogo />
          Google로 계속하기
        </Button>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            로그인하지 못했어요. 잠시 뒤 다시 시도해 주세요.
          </p>
        )}
        <p className="text-sm text-muted-foreground">기록은 로그인한 나만 볼 수 있어요.</p>
      </div>
    </main>
  )
}

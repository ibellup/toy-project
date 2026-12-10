import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"

/** Google sends the user back here; trade the code for a session, or show the login error. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host")
      const base = process.env.NODE_ENV !== "development" && forwardedHost ? `https://${forwardedHost}` : origin
      return NextResponse.redirect(`${base}/`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=1`)
}

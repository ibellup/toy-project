// Sends the alarms that just came due as web push notifications.
// pg_cron calls this every minute with the shared secret in `x-alarm-secret`.
import { createClient } from "npm:@supabase/supabase-js@2"
import webpush from "npm:web-push@3.6.7"

type Due = { memo_user: string; memo_id: string; memo_day: string; memo_text: string; type_name: string }
type Subscription = { user_id: string; endpoint: string; p256dh: string; auth: string }

const env = (name: string) => {
  const value = Deno.env.get(name)
  if (!value) throw new Error(`${name} is not set`)
  return value
}

webpush.setVapidDetails(env("VAPID_SUBJECT"), env("VAPID_PUBLIC_KEY"), env("VAPID_PRIVATE_KEY"))

const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
})

Deno.serve(async (req) => {
  if (req.headers.get("x-alarm-secret") !== env("ALARM_CRON_SECRET")) {
    return new Response("forbidden", { status: 403 })
  }

  const { data: due, error } = await admin.rpc("claim_due_alarms").returns<Due[]>()
  if (error) return Response.json({ error: error.message }, { status: 500 })
  if (!due?.length) return Response.json({ due: 0, sent: 0, removed: 0 })

  const users = [...new Set(due.map((d) => d.memo_user))]
  const { data: subscriptions, error: subError } = await admin
    .from("push_subscriptions")
    .select("user_id, endpoint, p256dh, auth")
    .in("user_id", users)
    .returns<Subscription[]>()
  if (subError) return Response.json({ error: subError.message }, { status: 500 })

  let sent = 0
  const gone: Subscription[] = []
  await Promise.all(
    due.flatMap((alarm) =>
      (subscriptions ?? [])
        .filter((s) => s.user_id === alarm.memo_user)
        .map(async (s) => {
          const payload = JSON.stringify({
            title: `${alarm.type_name} · 알람`,
            body: alarm.memo_text,
            tag: alarm.memo_id,
            url: `/?day=${alarm.memo_day}&memo=${encodeURIComponent(alarm.memo_id)}`,
          })
          try {
            await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, {
              TTL: 60 * 60,
              urgency: "high",
            })
            sent++
          } catch (e) {
            // The browser dropped this subscription; stop sending to it.
            const status = (e as { statusCode?: number }).statusCode
            if (status === 404 || status === 410) gone.push(s)
            else console.error("push failed", status)
          }
        })
    )
  )

  for (const s of gone) {
    await admin.from("push_subscriptions").delete().eq("user_id", s.user_id).eq("endpoint", s.endpoint)
  }

  return Response.json({ due: due.length, sent, removed: gone.length })
})

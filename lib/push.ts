"use client"

import { useSyncExternalStore } from "react"

import { createClient } from "@/lib/supabase/client"

/**
 * Whether this device can get alarm notifications:
 * on, not asked yet, blocked, an iPhone that must be added to the home screen first,
 * or a browser without notifications at all.
 */
export type PushStatus = "on" | "ask" | "blocked" | "install" | "unsupported"

function isIPhoneBrowser() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    (typeof matchMedia === "function" && matchMedia("(display-mode: standalone)").matches)
  return ios && !standalone
}

function readStatus(): PushStatus {
  if (isIPhoneBrowser()) return "install"
  if (typeof Notification === "undefined") return "unsupported"
  return Notification.permission === "granted" ? "on" : Notification.permission === "denied" ? "blocked" : "ask"
}

const listeners = new Set<() => void>()
const update = () => listeners.forEach((l) => l())

export function usePushStatus() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    readStatus,
    () => "unsupported" as const
  )
}

function toKey(base64: string) {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/")
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
}

const canSubscribe = () => typeof navigator !== "undefined" && "serviceWorker" in navigator && typeof PushManager !== "undefined"

/** Make sure the signed-in account will reach this device. Safe to call on every visit. */
export async function savePushSubscription() {
  if (!canSubscribe() || typeof Notification === "undefined" || Notification.permission !== "granted") return
  try {
    const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
    await navigator.serviceWorker.ready
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toKey(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      }))
    const { endpoint, keys } = subscription.toJSON()
    if (!endpoint || !keys) return
    await createClient()
      .from("push_subscriptions")
      .upsert({ endpoint, p256dh: keys.p256dh, auth: keys.auth }, { onConflict: "user_id,endpoint" })
  } catch {
    // The device stays without alarms; the next visit tries again.
  }
}

/** Ask the browser for notification permission; must run inside the user's tap. */
export async function askPermission(): Promise<PushStatus> {
  await Notification.requestPermission()
  update()
  const next = readStatus()
  if (next === "on") void savePushSubscription()
  return next
}

/** Stop this device's alarms for the account that is signing out. */
export async function forgetPushSubscription() {
  if (!canSubscribe()) return
  try {
    const registration = await navigator.serviceWorker.getRegistration("/")
    const subscription = await registration?.pushManager.getSubscription()
    if (!subscription) return
    await createClient().from("push_subscriptions").delete().eq("endpoint", subscription.endpoint)
    await subscription.unsubscribe()
  } catch {
    // Signing out goes ahead; the server drops subscriptions that stop answering.
  }
}

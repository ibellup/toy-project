// Shows alarm notifications and opens the app at the memo's day when one is tapped.

// Take over open tabs right away, so a tapped notification can steer them.
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()))

self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {}
  event.waitUntil(
    self.registration.showNotification(data.title || "내 마음대로 메모장", {
      body: data.body || "",
      tag: data.tag,
      icon: "/icon/192",
      badge: "/icon/96",
      data: { url: data.url || "/" },
    })
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => new URL(w.url).origin === self.location.origin)
      if (!open) return self.clients.openWindow(url)
      // navigate() only works on tabs this worker controls; otherwise open a fresh one.
      return open
        .navigate(url)
        .then((w) => (w || open).focus())
        .catch(() => self.clients.openWindow(url))
    })
  )
})

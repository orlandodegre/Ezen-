// Notifications EZEN
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));

self.addEventListener("push", (e) => {
  let data = {};
  try { data = e.data.json(); } catch {}
  e.waitUntil((async () => {
    const open = await clients.matchAll({ type: "window", includeUncontrolled: true });
    // iPhone exige une notification à chaque envoi ; ailleurs, rien si EZEN est à l'écran
    const apple = /iPhone|iPad|Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent);
    if (!apple && open.some(w => w.visibilityState === "visible")) return;
    await self.registration.showNotification(data.title || "EZEN", {
      body: data.body || "Tu as du nouveau",
      tag: data.tag, renotify: !!data.tag,
      icon: "icon-192.png", badge: "icon-192.png"
    });
  })());
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const open = await clients.matchAll({ type: "window", includeUncontrolled: true });
    const mine = open.find(w => w.url.startsWith(self.registration.scope));
    return mine ? mine.focus() : clients.openWindow(self.registration.scope);
  })());
});

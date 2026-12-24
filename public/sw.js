self.addEventListener("push", (event) => {
  const { title, body, path, tag } = event.data.json();
  event.waitUntil(self.registration.showNotification(title, { body, tag, icon: "/icon-192.png", badge: "/icon-192.png", data: { path } }));
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.path || "/", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window" }).then(async (list) => {
    if (!list.length) return self.clients.openWindow(url);
    await list[0].focus();
    return list[0].navigate(url).catch(() => self.clients.openWindow(url));
  }));
});

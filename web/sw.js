// The web version is at https://vobuddy.app/ now: this takes the worker of the old address away.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith(`voquiz-web ${self.registration.scope} `)) await caches.delete(name);
  await self.registration.unregister();
})()));

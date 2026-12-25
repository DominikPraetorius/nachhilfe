// Sorgt dafür, dass Änderungen sofort ankommen: GitHub Pages lässt den Browser jede Datei
// 10 Minuten aufbewahren. Deshalb wird bei jedem Laden nachgefragt, ob es eine neue Fassung gibt
// (unveränderte Dateien werden dabei nicht erneut übertragen). Es wird nichts gespeichert.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const { url, method } = e.request;
  if (method !== "GET" || new URL(url).origin !== location.origin) return;
  e.respondWith(fetch(url, { cache: "no-cache" }));
});

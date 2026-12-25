// Aktualität: Service Worker anmelden und die Übungsliste bei Bedarf neu laden
navigator.serviceWorker?.register("sw.js").catch(() => {});   // ohne ihn gilt die 10-Minuten-Frist
window.ladeSeiten = () => new Promise(fertig => {
  const skript = document.createElement("script");
  skript.src = "seiten.js?t=" + Date.now();
  skript.onload = skript.onerror = () => { skript.remove(); fertig(); };
  document.head.append(skript);
});

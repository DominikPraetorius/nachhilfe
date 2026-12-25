// Kopfzeile. In index.html und lehrer.html eingebettete Seiten zeigen sie nicht doppelt.
if (window.self === window.top) {
  const kopf = document.createElement("header");
  kopf.textContent = "Dominik Praetorius | MJ Lernförderung";
  document.body.prepend(kopf);
}

// Jeder angeklickte Button leuchtet kurz auf, auch in der Ansicht des Gegenübers.
// index.html und lehrer.html setzen window.klickMelden, um den Klick zu übertragen.
(() => {
  const DAUER = 600;
  const aktiv = new Map();                        // Schlüssel des Buttons -> Beginn des Leuchtens
  const stil = document.createElement("style");
  stil.textContent = "button.klick { animation: klick " + DAUER + "ms ease-out; }" +
    "@keyframes klick { 0%, 55% { box-shadow: 0 0 0 3px #facc15, 0 0 14px 5px rgba(250, 204, 21, .65); }" +
    " 100% { box-shadow: 0 0 0 3px transparent, 0 0 14px 5px transparent; } }";
  document.head.append(stil);

  // Buttons werden beim Neuzeichnen ersetzt, deshalb Wiedererkennen an Beschriftung und Reihenfolge
  const name = b => (b.getAttribute("aria-label") || b.textContent).trim() + "|" + (b.dataset.a || "");
  const alle = () => {
    const zaehler = {};
    return [...document.querySelectorAll("button")].map(b => {
      const n = name(b);
      zaehler[n] = (zaehler[n] || 0) + 1;
      return [n + "|" + zaehler[n], b];
    });
  };
  const faerbe = (b, seit) => {
    b.style.animationDelay = -(Date.now() - seit) + "ms";   // nach dem Neuzeichnen weiterlaufen
    b.classList.add("klick");
  };
  window.leuchte = schluessel => {
    const seit = Date.now();
    aktiv.set(schluessel, seit);
    alle().forEach(([k, b]) => {
      if (k !== schluessel) return;
      b.classList.remove("klick");
      void b.offsetWidth;                                   // Animation neu starten
      faerbe(b, seit);
    });
    setTimeout(() => {
      if (aktiv.get(schluessel) !== seit) return;
      aktiv.delete(schluessel);
      alle().forEach(([k, b]) => { if (k === schluessel) b.classList.remove("klick"); });
    }, DAUER);
  };
  new MutationObserver(() => {
    if (aktiv.size) alle().forEach(([k, b]) => { if (aktiv.has(k) && !b.classList.contains("klick")) faerbe(b, aktiv.get(k)); });
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("click", e => {
    const b = e.isTrusted && e.target.closest("button");
    if (!b) return;
    const schluessel = alle().find(([, x]) => x === b)?.[0];
    if (!schluessel) return;
    window.leuchte(schluessel);
    window.klickMelden?.(schluessel);
  }, true);                                       // vor dem Klick-Handler, solange der Button noch da ist
})();

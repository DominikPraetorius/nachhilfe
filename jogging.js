// Gemeinsames für die 60-Sekunden-Übungen: Rechenaufgaben und Uhr.
(() => {
  const DAUER = 60;
  const zz = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  // [Aufgabe, Ergebnis]; Zahlenbereiche hier anpassen
  const ARTEN = [
    () => { const a = zz(2, 30), b = zz(2, 20); return [a + " + " + b, a + b]; },
    () => { const a = zz(5, 40), b = zz(1, a); return [a + " − " + b, a - b]; },
    () => { const a = zz(2, 10), b = zz(2, 10); return [a + " · " + b, a * b]; },
    () => { const a = zz(2, 10), b = zz(2, 10); return [(a * b) + " : " + a, b]; }
  ];
  const aufgabe = vorher => {
    let neu;
    do neu = ARTEN[zz(0, ARTEN.length - 1)](); while (neu[0] === vorher);
    return neu;
  };

  // Die Uhr läuft auf jedem Gerät selbst; übertragen wird nur die Restzeit.
  let gesehen = null, bis = 0;
  function uhr(spiel) {
    const s = spiel.stand;
    if (s !== gesehen) { gesehen = s; bis = Date.now() + s.rest * 1000; }
    return Spiel.el("p", { class: "uhr" }, "⏱️ " + Math.ceil(s.rest) + " s · Richtig: " + s.richtig);
  }
  function starteUhr(spiel) {
    bis = Date.now() + DAUER * 1000;
    spiel.stand.laeuft = true;
  }
  function takt(spiel) {
    setInterval(() => {
      const s = spiel.stand;
      if (!s.laeuft) return;
      s.rest = Math.max(0, (bis - Date.now()) / 1000);
      if (!s.rest) { s.laeuft = false; s.vorbei = true; spiel.zeichne(); return; }
      const anzeige = document.querySelector(".uhr");
      if (anzeige) anzeige.textContent = "⏱️ " + Math.ceil(s.rest) + " s · Richtig: " + s.richtig;
    }, 200);
  }
  const ergebnis = s => Spiel.el("div", { class: "kachel" },
    Spiel.el("div", { class: "gross" }, "🏁 " + s.richtig + " richtig"),
    Spiel.el("div", {}, "von " + s.gesamt + " beantworteten Aufgaben. Tippe auf „Neue Runde“ für den nächsten Versuch."));

  window.Jogging = { DAUER, aufgabe, uhr, starteUhr, takt, ergebnis };
})();

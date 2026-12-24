// Gemeinsames für die 60-Sekunden-Übungen: Rechenaufgaben und Uhr.
(() => {
  const DAUER = 60;
  const zz = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  const plus = (a, b) => [a + " + " + b, a + b];
  const minus = (a, b) => [a + " − " + b, a - b];
  const mal = (a, b) => [a + " · " + b, a * b];
  const geteilt = (a, b) => [(a * b) + " : " + a, b];
  const eins = liste => liste[zz(0, liste.length - 1)];

  // Schwierigkeitsgrade, je Eintrag eine Rechenart als [Aufgabe, Ergebnis]; Zahlenbereiche hier anpassen
  const STUFEN = {
    "Leicht": [                                     // Ergebnisse bis 20, Einmaleins mit 2, 5 und 10
      () => { const a = zz(1, 10), b = zz(1, 10); return plus(a, b); },
      () => { const a = zz(3, 20), b = zz(1, Math.min(a, 10)); return minus(a, b); },
      () => mal(eins([2, 5, 10]), zz(1, 5))
    ],
    "Mittel": [                                     // Zahlen bis 70, kleines Einmaleins bis 5 und mit 10
      () => plus(zz(10, 40), zz(2, 30)),
      () => { const a = zz(10, 50), b = zz(2, Math.min(a, 20)); return minus(a, b); },
      () => mal(eins([2, 3, 4, 5, 10]), zz(2, 10)),
      () => geteilt(eins([2, 3, 4, 5, 10]), zz(2, 5))
    ],
    "Schwer": [
      () => plus(zz(2, 30), zz(2, 20)),
      () => { const a = zz(5, 40), b = zz(1, a); return minus(a, b); },
      () => mal(zz(2, 10), zz(2, 10)),
      () => geteilt(zz(2, 10), zz(2, 10))
    ]
  };
  const aufgabe = (stufe, vorher) => {
    let neu;
    do neu = eins(STUFEN[stufe])(); while (neu[0] === vorher);
    return neu;
  };
  const wahl = start => Spiel.el("div", {},
    Spiel.el("p", {}, "Wähle eine Stufe. Die Zeit läuft sofort los."),
    Spiel.el("div", { class: "karten" }, ...Object.keys(STUFEN).map(stufe =>
      Spiel.el("button", { class: "karte", onclick: () => start(stufe) }, "▶️ " + stufe))));

  // Die Uhr läuft auf jedem Gerät selbst; übertragen wird nur die Restzeit.
  let gesehen = null, bis = 0;
  function uhr(spiel) {
    const s = spiel.stand;
    if (s !== gesehen) { gesehen = s; bis = Date.now() + s.rest * 1000; }
    return Spiel.el("p", { class: "uhr" }, "⏱️ " + Math.ceil(s.rest) + " s · Richtig: " + s.richtig + " · " + s.stufe);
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
      if (anzeige) anzeige.textContent = "⏱️ " + Math.ceil(s.rest) + " s · Richtig: " + s.richtig + " · " + s.stufe;
    }, 200);
  }
  const ergebnis = s => Spiel.el("div", { class: "kachel" },
    Spiel.el("div", { class: "gross" }, "🏁 " + s.richtig + " richtig"),
    Spiel.el("div", {}, "Stufe: " + s.stufe),
    Spiel.el("div", {}, "von " + s.gesamt + " beantworteten Aufgaben. Tippe auf „Neue Runde“ für den nächsten Versuch."));

  window.Jogging = { DAUER, aufgabe, wahl, uhr, starteUhr, takt, ergebnis };
})();

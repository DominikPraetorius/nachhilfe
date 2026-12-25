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
    "Leicht": [                                     // Plus und Minus bis 10, dazu nur Mal 2 und Mal 10
      () => { const a = zz(1, 9), b = zz(1, Math.min(5, 10 - a)); return plus(a, b); },
      () => { const a = zz(3, 10), b = zz(1, Math.min(a, 5)); return minus(a, b); },
      () => mal(eins([2, 10]), zz(1, 5))
    ],
    "Mittel": [                                     // Zahlen bis 60, Einmaleins mit 2, 3, 5 und 10
      () => plus(zz(5, 20), zz(2, 10)),
      () => { const a = zz(8, 30), b = zz(2, Math.min(a, 10)); return minus(a, b); },
      () => mal(eins([2, 3, 5, 10]), zz(2, 6)),
      () => geteilt(eins([2, 5, 10]), zz(2, 5))
    ],
    "Schwer": [                                     // Einmaleins bis 10 · 5
      () => plus(zz(2, 25), zz(2, 15)),
      () => { const a = zz(5, 30), b = zz(1, a); return minus(a, b); },
      () => mal(zz(2, 10), zz(2, 5)),
      () => geteilt(zz(2, 5), zz(2, 10))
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
    bis = Date.now() + spiel.stand.rest * 1000;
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
  const herzen = (leben, max = 3) => Spiel.el("p", { class: "uhr", "aria-label": leben + " von " + max + " Leben" },
    "❤️".repeat(leben) + "🖤".repeat(max - leben));
  const ergebnis = s => Spiel.el("div", { class: "kachel" },
    s.leben === 0 && Spiel.el("div", {}, "💔 Alle Leben verbraucht."),
    Spiel.el("div", { class: "gross" }, "🏁 " + s.richtig + " richtig"),
    Spiel.el("div", {}, "Stufe: " + s.stufe),
    Spiel.el("div", {}, "von " + s.gesamt + " beantworteten Aufgaben. Tippe auf „Neue Runde“ für den nächsten Versuch."));

  window.Jogging = { DAUER, aufgabe, wahl, uhr, starteUhr, takt, ergebnis, herzen };
})();

// ---------- Gerüst für die Übungen ohne Rechnen ----------
(() => {
  const { el, meldung, starte } = Spiel;
  const STUFEN = ["Leicht", "Mittel", "Schwer"];
  const zz = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const eins = liste => liste[zz(0, liste.length - 1)];
  const mische = liste => {
    const a = [...liste];
    for (let i = a.length - 1; i > 0; i--) { const j = zz(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  // Nach zeitgesteuerten Änderungen die Übertragung an die Lehreransicht anstoßen
  const melden = () => document.dispatchEvent(new Event("change"));
  const stufenwahl = (text, start) => el("div", {}, el("p", {}, text),
    el("div", { class: "karten" }, ...STUFEN.map((s, i) =>
      el("button", { class: "karte", onclick: () => start(i) }, "▶️ " + s))));

  // def.neu(stufe, vorher, nr) -> Aufgabe mit .loesung
  // def.zeige(a, knopf, neuZeichnen) -> Elemente; knopf(wert, inhalt, attribute) erzeugt eine Antworttaste
  // def.hinweis(a) -> Text nach falscher Antwort
  // def.anzahl: feste Zahl an Aufgaben ohne Zeitlimit; sonst def.dauer Sekunden (Standard 60)
  // def.leben: so viele Fehler beenden die Runde vorzeitig
  function uebung(def) {
    const zeit = !def.anzahl;
    const spiel = starte({ laeuft: false, vorbei: false, rest: def.dauer || Jogging.DAUER, richtig: 0, gesamt: 0, a: null, stufe: "", nr: 0, text: "", art: "", gewaehlt: null, leben: def.leben || null }, s => {
      if (s.vorbei) return [Jogging.ergebnis(s)];
      if (!s.laeuft && !s.a) return [stufenwahl(zeit ? "Wähle eine Stufe. Die Zeit läuft sofort los." : "Wähle eine Stufe. Du hast so viel Zeit, wie du brauchst.", start)];
      const fest = s.gewaehlt !== null;          // ohne Zeitlimit: Lösung ansehen, dann „Weiter“
      const knopf = (wert, inhalt, attribute = {}) => el("button", {
        ...attribute, "data-a": String(wert), disabled: fest,
        class: (attribute.class || "") + (fest && wert === s.a.loesung ? " loesung" : fest && wert === s.gewaehlt ? " daneben" : ""),
        onclick: () => antworte(wert)
      }, inhalt);
      return [
        zeit ? Jogging.uhr(spiel) : el("p", { class: "uhr" }, "Aufgabe " + (s.nr + 1) + " von " + def.anzahl + " · Richtig: " + s.richtig + " · " + s.stufe),
        def.leben && Jogging.herzen(s.leben, def.leben),
        ...def.zeige(s.a, knopf, () => spiel.zeichne(), fest),
        meldung(s.text, s.art),
        fest && el("div", { class: "mitte-knopf" }, el("button", { onclick: weiter }, "Weiter"))
      ];
    });
    let stufe = 0;
    if (zeit) Jogging.takt(spiel);

    function start(i) {
      stufe = i;
      const s = spiel.stand;
      s.stufe = STUFEN[i];
      if (zeit) Jogging.starteUhr(spiel);
      s.a = def.neu(stufe, null, 0);
      spiel.zeichne();
    }
    function antworte(wert) {
      const s = spiel.stand;
      if (zeit ? !s.laeuft : s.gewaehlt !== null) return;
      const ok = wert === s.a.loesung;
      s.gesamt++;
      if (ok) s.richtig++;
      else if (def.leben && --s.leben === 0) Object.assign(s, { laeuft: false, vorbei: true });
      s.text = ok ? "✅ Richtig!" : "❌ " + def.hinweis(s.a);
      s.art = ok ? "richtig" : "falsch";
      if (zeit) s.a = def.neu(stufe, s.a, s.gesamt);
      else s.gewaehlt = wert;
      spiel.zeichne();
    }
    function weiter() {
      const s = spiel.stand;
      s.nr++;
      if (s.nr >= def.anzahl) s.vorbei = true;
      else { s.a = def.neu(stufe, s.a, s.nr); Object.assign(s, { gewaehlt: null, text: "", art: "" }); }
      spiel.zeichne();
    }
    // Pfeiltasten am Computer
    if (def.tasten) document.addEventListener("keydown", e => {
      const s = spiel.stand;
      if (document.body.inert || !s.laeuft || e.repeat || !(e.key in def.tasten)) return;
      e.preventDefault();
      antworte(def.tasten[e.key]);
    });
    return spiel;
  }
  Object.assign(window.Jogging, { uebung, stufenwahl, zz, eins, mische, melden });
})();

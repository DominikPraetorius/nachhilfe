// Gemeinsame Logik für Lernspiele.
// Regel: Alles Sichtbare entsteht aus spiel.stand. Dadurch kann die Lehreransicht
// denselben Bildschirm zeichnen (spielstand / zeigeStand).
(() => {
  let start = Number(new URLSearchParams(location.search).get("s"));
  if (!start) {
    start = 1 + Math.floor(Math.random() * 2147483646);
    history.replaceState(null, "", "?s=" + start);
  }
  let z = start % 2147483647;
  const zufall = () => (z = z * 48271 % 2147483647) / 2147483647;

  const mische = liste => {                       // Fisher-Yates
    const a = [...liste];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(zufall() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // el("button", { class: "karte", onclick }, "Text", kindElement)
  const el = (name, attribute = {}, ...kinder) => {
    const e = document.createElement(name);
    Object.entries(attribute).forEach(([k, v]) => {
      if (k.startsWith("on")) e[k] = v;
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    });
    e.append(...kinder.filter(k => k != null && k !== false));
    return e;
  };

  const meldung = (text = "", art = "") =>
    el("div", { class: "rueckmeldung " + art, "aria-live": "polite" }, text);

  function starte(anfang, zeichne) {
    const feld = document.getElementById("spiel");
    const spiel = { stand: anfang };
    spiel.zeichne = () => {
      const knoten = zeichne(spiel.stand).filter(Boolean);
      feld.replaceChildren(...knoten);
    };
    window.spielstand = () => spiel.stand;
    window.zeigeStand = stand => {                // nur Lehreransicht
      spiel.stand = stand;
      document.body.inert = true;
      spiel.zeichne();
    };
    document.body.append(el("button", {
      class: "neu",
      onclick: () => { if (confirm("Neue Runde starten?")) location.search = ""; }
    }, "Neue Runde"));
    spiel.zeichne();
    return spiel;
  }

  window.Spiel = { starte, mische, el, meldung };
})();

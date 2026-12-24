// Zufallsauswahl mit Gedächtnis für die laufende Sitzung.
// Gespeichert werden nur Aufgabennummern (sessionStorage): Schließt man den Tab, ist alles vergessen.
// Die gezogenen Nummern stehen in der Adresse, damit die Lehreransicht dieselben Aufgaben lädt.
(() => {
  const adresse = new URLSearchParams(location.search);
  if (!Number(adresse.get("s"))) adresse.set("s", 1 + Math.floor(Math.random() * 2147483646));
  const merkeAdresse = () => history.replaceState(null, "", "?" + adresse);
  merkeAdresse();

  const lies = name => {
    try { return JSON.parse(sessionStorage.getItem("verlauf:" + name)) || { gesehen: [], erledigt: [] }; }
    catch { return { gesehen: [], erledigt: [] }; }
  };
  const schreibe = (name, v) => { try { sessionStorage.setItem("verlauf:" + name, JSON.stringify(v)); } catch {} };
  const wuerfle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Reihenfolge: nie gezeigt, dann gezeigt aber ungelöst, erst zuletzt schon Gelöstes.
  // "gleich" verhindert z. B. denselben Gegenstand zweimal in einer Runde.
  function ziehe(name, anzahl, n, gleich = i => i) {
    let v = lies(name);
    const stufen = [[], [], []];
    for (let i = 0; i < anzahl; i++)
      stufen[v.erledigt.includes(i) ? 2 : v.gesehen.includes(i) ? 1 : 0].push(i);
    const gewaehlt = [], belegt = new Set();
    for (const i of stufen.flatMap(wuerfle)) {
      if (gewaehlt.length === n) break;
      if (!belegt.has(gleich(i))) { gewaehlt.push(i); belegt.add(gleich(i)); }
    }
    if (gewaehlt.some(i => stufen[2].includes(i))) v = { gesehen: [], erledigt: [] };  // alles durch
    v.gesehen = [...new Set([...v.gesehen, ...gewaehlt])];
    schreibe(name, v);
    return gewaehlt;
  }

  window.Auswahl = {
    start: Number(adresse.get("s")),
    ziehe,
    // Aufgaben einer Runde: aus der Adresse übernehmen oder neu ziehen
    runde(name, anzahl, n, gleich) {
      let ids = (adresse.get(name) || "").split(".").filter(Boolean).map(Number);
      if (!ids.length || ids.some(i => !(i < anzahl))) {
        ids = ziehe(name, anzahl, n, gleich);
        adresse.set(name, ids.join("."));
        merkeAdresse();
      }
      return ids;
    },
    erledigt(name, id) {
      const v = lies(name);
      if (v.erledigt.includes(id)) return;
      v.erledigt.push(id);
      schreibe(name, v);
    }
  };
})();

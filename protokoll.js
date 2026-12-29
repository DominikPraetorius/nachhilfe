// Übungsprotokoll der Lehreransicht.
// Gezählt wird die Zeit, in der vom Schüler Lebenszeichen zur gewählten Übung kommen (alle 4 s).
// Gespeichert wird nur in diesem Browser-Tab (sessionStorage): Übung, Beginn und Dauer.
(() => {
  const MINDESTENS = 3 * 60 * 1000;
  const PAUSE = 15000;                       // längere Lücken zählen nicht …
  const HINTERGRUND = 30 * 60 * 1000;        // … außer die Lehreransicht lag so lange im Hintergrund
  let stand = { an: false, eintraege: {} };
  try { stand = JSON.parse(sessionStorage.getItem("protokoll")) || stand; } catch {}
  const merke = () => { try { sessionStorage.setItem("protokoll", JSON.stringify(stand)); } catch {} };

  const haken = document.getElementById("protokollieren");
  const feld = document.getElementById("protokoll");
  const titel = document.getElementById("protokoll-titel");
  const liste = document.getElementById("protokoll-liste");
  const laeuft = document.getElementById("protokoll-laeuft");
  let letzte = null, verdeckt = false;
  document.addEventListener("visibilitychange", () => { if (document.hidden) verdeckt = true; });

  const uhrzeit = t => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const dauer = ms => Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0");

  function zeichne() {
    haken.checked = stand.an;
    const fertig = Object.values(stand.eintraege).filter(e => e.ms >= MINDESTENS).sort((a, b) => a.start - b.start);
    feld.hidden = !stand.an && !fertig.length;
    titel.textContent = "📋 Protokoll: " + fertig.length + (fertig.length === 1 ? " Übung" : " Übungen");
    liste.replaceChildren(...fertig.map(e => Object.assign(document.createElement("li"),
      { textContent: uhrzeit(e.start) + " Uhr · " + e.titel + " · " + dauer(e.ms) + " Min." })));
    const jetzt = letzte && stand.eintraege[letzte.datei];
    laeuft.textContent = !stand.an ? "Protokoll angehalten."
      : jetzt ? "Gerade: " + jetzt.titel + " · " + dauer(jetzt.ms) + " Min." + (jetzt.ms < MINDESTENS ? " (kommt ab 3:00 in die Liste)" : "")
      : "Wartet auf eine Übung des Schülers …";
  }

  haken.addEventListener("change", () => { stand.an = haken.checked; letzte = null; merke(); zeichne(); });

  window.Protokoll = {
    pause() { letzte = null; },
    melde(datei, name) {                     // bei jedem Lebenszeichen des Schülers
      if (!stand.an) return;
      const jetzt = Date.now();
      const eintrag = stand.eintraege[datei] ||= { titel: name, start: jetzt, ms: 0 };
      if (letzte?.datei === datei) {
        const luecke = jetzt - letzte.zeit;
        if (luecke <= PAUSE || (verdeckt && luecke <= HINTERGRUND)) eintrag.ms += luecke;
      }
      letzte = { datei, zeit: jetzt };
      verdeckt = document.hidden;
      merke();
      zeichne();
    }
  };
  zeichne();
})();

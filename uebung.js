// Gemeinsame Logik für Lückentexte. Jede Seite liefert nur window.AUFGABEN.
// Die Nummern in der Adresse legen die Auswahl fest.
// So sehen Lehrer- und Schüleransicht dieselben Aufgaben.
const ids = Auswahl.runde("possessiv", AUFGABEN.length, 10, i => AUFGABEN[i].satz);
ids.forEach((id, nr) => {
  const a = AUFGABEN[id];
  const block = document.createElement("div");
  block.className = "aufgabe";
  const [vor, nach] = a.satz.split("___");
  const feld = document.createElement("input");
  feld.size = 10;
  feld.autocomplete = "off";
  feld.spellcheck = false;
  feld.setAttribute("aria-label", "Lücke " + (nr + 1));
  const pruefen = document.createElement("button");
  pruefen.textContent = "Prüfen";
  const tipp = document.createElement("button");
  tipp.textContent = "Tipp";
  const meldung = document.createElement("div");
  meldung.className = "rueckmeldung";
  let stufe = 0;

  const zeige = (text, art) => {
    meldung.textContent = text;
    meldung.className = "rueckmeldung " + art;
  };
  pruefen.onclick = () => {
    const eingabe = feld.value.trim().toLowerCase();
    if (!eingabe) return zeige("Schreibe zuerst etwas in die Lücke.", "");
    if (a.loesungen.includes(eingabe)) { Auswahl.erledigt("possessiv", id); return zeige("Richtig!", "richtig"); }
    zeige(a.fehler?.[eingabe] ?? a.hinweis?.(eingabe) ?? "Noch nicht richtig. Hol dir einen Tipp.", "falsch");
  };
  tipp.onclick = () => {
    zeige(a.tipps[Math.min(stufe, a.tipps.length - 1)], "");
    stufe++;
  };
  feld.addEventListener("keydown", e => { if (e.key === "Enter") pruefen.click(); });

  block.append((nr + 1) + ". " + vor, feld, nach + " ", pruefen, " ", tipp, meldung);
  document.getElementById("aufgaben").append(block);
});

const neu = document.createElement("button");
neu.textContent = "Neue Aufgaben";
neu.onclick = () => { if (confirm("10 neue Aufgaben laden?")) location.search = ""; };
document.getElementById("aufgaben").append(neu);

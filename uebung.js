// Gemeinsame Logik für Lückentexte. Jede Seite liefert nur window.AUFGABEN.
AUFGABEN.forEach((a, nr) => {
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
    if (a.loesungen.includes(eingabe)) return zeige("Richtig!", "richtig");
    zeige(a.fehler?.[eingabe] ?? "Noch nicht richtig. Hol dir einen Tipp.", "falsch");
  };
  tipp.onclick = () => {
    zeige(a.tipps[Math.min(stufe, a.tipps.length - 1)], "");
    stufe++;
  };
  feld.addEventListener("keydown", e => { if (e.key === "Enter") pruefen.click(); });

  block.append((nr + 1) + ". " + vor, feld, nach + " ", pruefen, " ", tipp, meldung);
  document.getElementById("aufgaben").append(block);
});

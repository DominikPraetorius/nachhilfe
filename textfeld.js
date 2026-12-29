// Großes Freitextfeld: gut sichtbarer Cursor, Pfeiltasten zum Zurückgehen,
// und die Lehreransicht zeigt, wo die Schreibmarke gerade steht.
// Der Text steht in stand.text, die Cursorposition in stand.cursor.
(() => {
  const stil = document.createElement("style");
  stil.textContent = `
    .textfeld textarea, .textspiegel { font-size: 20px; line-height: 1.7; caret-color: #f97316; }
    .textfeld textarea:focus { outline: 3px solid #f97316; }
    .pfeile { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 6px 0 10px; }
    .pfeile button { min-height: 48px; padding: 4px; touch-action: manipulation; }
    .textspiegel { white-space: pre-wrap; overflow-wrap: anywhere; border: 2px solid var(--rand); border-radius: 10px; background: var(--flaeche); padding: 6px 12px; margin-bottom: 10px; }
    .marke { display: inline-block; width: 3px; margin: 0 -1.5px; height: 1.2em; vertical-align: text-bottom; background: #f97316; animation: marke 1s steps(1) infinite; }
    @keyframes marke { 50% { opacity: .15; } }`;
  document.head.append(stil);
  const { el } = Spiel;

  window.Textfeld = (stand, attribute, beiEingabe) => {
    const zeilen = attribute.rows || 5;
    if (document.body.inert) {                              // Lehreransicht: Text mit Schreibmarke
      const i = Math.min(stand.cursor ?? stand.text.length, stand.text.length);
      return el("div", { class: "textspiegel", style: "min-height:" + zeilen * 1.7 + "em" },
        stand.text.slice(0, i), el("span", { class: "marke" }), stand.text.slice(i));
    }
    const feld = el("textarea", attribute);
    feld.value = stand.text;
    const merke = () => { stand.cursor = feld.selectionStart; };
    feld.oninput = () => { stand.text = feld.value; merke(); beiEingabe?.(); };
    ["keyup", "click", "select", "selectionchange"].forEach(e => feld.addEventListener(e, merke));

    const gehe = wohin => () => {
      const t = feld.value;
      let i = document.activeElement === feld ? feld.selectionStart : (stand.cursor ?? t.length);
      i = wohin(t, i);
      feld.focus();
      feld.setSelectionRange(i, i);
      merke();
    };
    const taste = (zeichen, name, wohin) => el("button", { type: "button", "aria-label": name,
      onpointerdown: e => e.preventDefault(),               // Tastatur bleibt offen
      onclick: gehe(wohin) }, zeichen);
    return el("div", { class: "textfeld" }, feld, el("div", { class: "pfeile" },
      taste("⏪ Wort", "Ein Wort zurück", (t, i) => t.slice(0, i).replace(/\S+\s*$/, "").length),
      taste("◀", "Ein Zeichen zurück", (t, i) => Math.max(0, i - 1)),
      taste("▶", "Ein Zeichen vor", (t, i) => Math.min(t.length, i + 1)),
      taste("Wort ⏩", "Ein Wort vor", (t, i) => i + t.slice(i).match(/^\s*\S*/)[0].length)));
  };
})();

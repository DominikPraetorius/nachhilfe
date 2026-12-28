// Gemeinsame Wörter und Formen der Deutsch-Übungen zu Artikeln und Possessivpronomen
(() => {
  const teile = s => s.split(" ");
  const personen = { der: teile("Bruder Onkel Freund Vater Cousin Opa"), die: teile("Schwester Tante Freundin Oma Mutter Cousine") };
  const nomen = {
    der: [...personen.der, ...teile("Stift Ranzen Ball Füller Schal Rucksack Hund Hamster")],
    die: [...personen.die, ...teile("Puppe Tasche Schere Brille Mütze Katze Jacke Flöte")],
    das: teile("Heft Buch Fahrrad Lineal Etui Pony Kaninchen Kuscheltier Handtuch Bild Spiel Skateboard Geschenk Zimmer")
  };
  const stamm = { Tom: "sein", Lena: "ihr" };
  // Wer-Fall und Wen-Fall
  const form = (wer, artikel, wen) => stamm[wer] + (artikel === "die" ? "e" : artikel === "der" && wen ? "en" : "");
  const formen = wer => [stamm[wer], stamm[wer] + "e", stamm[wer] + "en"];
  // n Nomen mit den gewünschten Artikeln, in der Sitzung möglichst ohne Wiederholung
  const ziehe = (name, verteilung) => Spiel.mische(Object.entries(verteilung).flatMap(([a, n]) =>
    Auswahl.ziehe(name + "-" + a, nomen[a].length, n).map(i => ({ a, wort: nomen[a][i] }))));
  window.Deutsch = { nomen, stamm, form, formen, ziehe };
})();

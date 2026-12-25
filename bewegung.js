// Gemeinsames für die Bewegungsspiele: Countdown auf dem Gerät der Schülerin / des Schülers.
(() => {
  let lauf = 0;                                    // ein neuer Countdown beendet den vorherigen
  function countdown(spiel, sekunden, fertig) {
    const meiner = ++lauf;
    const ende = Date.now() + sekunden * 1000;
    spiel.stand.rest = sekunden;
    spiel.zeichne(); Jogging.melden();
    const takt = setInterval(() => {
      if (meiner !== lauf) return clearInterval(takt);
      const rest = Math.max(0, Math.ceil((ende - Date.now()) / 1000));
      if (rest === spiel.stand.rest) return;
      spiel.stand.rest = rest;
      if (!rest) { clearInterval(takt); fertig(); }
      spiel.zeichne(); Jogging.melden();
    }, 200);
  }
  window.Bewegung = { countdown, halt: () => { lauf++; } };
})();

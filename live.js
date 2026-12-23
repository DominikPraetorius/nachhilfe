// Verbindung über Supabase Realtime Broadcast (ohne Datenbank)
window.verbinde = function (raum, handler, beiStatus) {
  const client = supabase.createClient(CONFIG.url, CONFIG.key);
  const kanal = client.channel("raum-" + raum);
  let bereit = false;
  const senden = (event, payload = {}) => {
    if (bereit) kanal.send({ type: "broadcast", event, payload });
  };
  Object.keys(handler).forEach(event =>
    kanal.on("broadcast", { event }, nachricht => handler[event](nachricht.payload, senden)));
  kanal.subscribe(status => {
    bereit = status === "SUBSCRIBED";
    beiStatus(bereit, senden);
  });
  return senden;
};

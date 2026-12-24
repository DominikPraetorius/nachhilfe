// Kopfzeile. In index.html und lehrer.html eingebettete Seiten zeigen sie nicht doppelt.
if (window.self === window.top) {
  const kopf = document.createElement("header");
  kopf.textContent = "Dominik Praetorius | MJ Lernförderung";
  document.body.prepend(kopf);
}

// Offline-Hilfe für die Spielseite: Online wird immer zuerst die frische Version aus dem Netz geholt
// und nebenbei gemerkt. Nur ohne Netz kommt die gemerkte Fassung, so ist die Seite nie veraltet.
const SPEICHER = "colorgraphy-v1";
const VORAB = ["spiel.html", "spiel.css", "spiel.js", "lauf.js", "lauf-welt.js", "lauf-ton.js", "ton/spieler.js", "ton/plan.js", "lauf-flug.js", "lauf-turm.js", "lauf-wolken.js", "lauf-wind.js", "lauf-knaeuel.js", "lauf-enten.js", "lauf-burg.js", "farbenwind/kern.js", "farbenwind/ablauf.js", "farbenwind/welt.js", "farbenwind/figur.js", "farbenwind/dinge.js", "farbenwind/effekte.js", "lauf-effekte.js", "rennt/kern.js", "rennt/malen.js", "stil-pelz.js", "rennt/bilder.js", "rennt/welt.js", "rennt/welt-formen.js", "rennt/effekte.js", "rennt/gabelung.js", "rennt/spur.js", "rennt/flug.js", "rennt/ski.js", "stil-deko-tag.js", "stil-farben.js", "stil-figuren.js", "stil-freunde.js", "stil-froebelinchen.js", "stil-flug.js", "stil-hindernisse.js", "stil-kern.js", "stil-landschaft.js", "stil-licht.js", "lauf-zaehlung.js", "stil-luft.js", "stil-saison.js", "stil-sonder.js", "stil-wildnis.js", "style.css", "tools.css", "seite.js", "ziehen.js",
  "vendor/three/three.module.min.js", "spiel/froebel-logo.png", "favicon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(VORAB)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(alle => Promise.all(alle.filter(k => k !== SPEICHER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;   // Bestenliste und Zählung laufen immer übers Netz
  e.respondWith(
    fetch(r).then(antwort => {
      if (antwort.ok) { const kopie = antwort.clone(); caches.open(SPEICHER).then(c => c.put(r, kopie)); }
      return antwort;
    }).catch(() => caches.match(r).then(t => t || caches.match(r, { ignoreSearch: true })))
  );
});

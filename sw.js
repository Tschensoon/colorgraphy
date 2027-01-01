// Offline-Hilfe für die Spielseite. Dateien mit Nummer (?v=) ändern sich unter ihrer Adresse nie: sie kommen aus dem Speicher, das spart am Handy bei jedem Besuch die Rückfragen.
// Alles andere (Seiten, Musikplan, Dateien ohne Nummer) kommt zuerst frisch aus dem Netz und nur ohne Netz aus dem Speicher.
const SPEICHER = "colorgraphy-v2";
// Gleich beim Einrichten nur die Hülle. VORRAT schreibt studio/pruef/20-liste.mjs --schreiben; er wird erst geholt, wenn das Spiel läuft (Nachricht „vorrat“ aus spiel.js), eine Datei nach der anderen
const HUELLE = ["spiel.html", "favicon.svg"];
const VORRAT = ["abenteuer-insel.js?v=1", "abenteuer.css?v=1", "farbenwind/ablauf.js?v=1", "farbenwind/dinge.js?v=1", "farbenwind/effekte.js?v=1", "farbenwind/figur.js?v=1", "farbenwind/kern.js?v=1", "farbenwind/welt.js?v=2", "fonts/figtree-latin-ext-wght-normal.woff2", "fonts/figtree-latin-wght-normal.woff2", "fonts/jetbrains-mono-latin-wght-normal.woff2", "klang/plan.js?v=1", "klang/spieler.js?v=3", "laden-extras.js?v=1", "lauf-abenteuer.js?v=4", "lauf-buero.js?v=5", "lauf-burg.js?v=6", "lauf-chat.js?v=8", "lauf-dorf-bau.js?v=1", "lauf-dorf-form.js?v=1", "lauf-dorf-mehr.js?v=4", "lauf-dorf.js?v=12", "lauf-effekte.js?v=6", "lauf-enten-park.js?v=1", "lauf-enten.js?v=5", "lauf-flug.js?v=23", "lauf-knaeuel-zimmer.js?v=1", "lauf-knaeuel.js?v=5", "lauf-konto.js?v=12", "lauf-pfeile.js?v=7", "lauf-pulli.js?v=5", "lauf-rennen.js?v=9", "lauf-rutschauto.js?v=2", "lauf-talente.js?v=1", "lauf-ton.js?v=20", "lauf-turm.js?v=5", "lauf-welt.js?v=81", "lauf-wind.js?v=6", "lauf-wolken.js?v=4", "lauf-zaehlung.js?v=1", "lauf.js?v=162", "licht/buero.json?v=2", "licht/pulli.json?v=2", "modelle/abenteuer.bin?v=1", "modelle/ententeich.bin?v=1", "modelle/fahrten.bin?v=1", "modelle/halle.bin?v=1", "modelle/hoehe.bin?v=1", "modelle/raeume.bin?v=1", "modelle/spielzimmer.bin?v=1", "modelle/strecke.bin?v=1", "modelle/strecke2.bin?v=1", "modelle/wegrand.bin?v=1", "modelle/welt0.bin?v=1", "modelle/welt1.bin?v=1", "modelle/welt2.bin?v=1", "modelle/welt3.bin?v=1", "modelle/welt4.bin?v=1", "modelle/welt5.bin?v=1", "modelle/welt6.bin?v=1", "modelle/welt7.bin?v=1", "modelle/wolken.webp?v=1", "nav-mehr.js?v=5", "rennt/bild/bau.avif?v=2", "rennt/bild/ferne.avif?v=2", "rennt/bild/gipfel.jpg?v=2", "rennt/bild/grund.jpg?v=2", "rennt/bild/laub.avif?v=2", "rennt/bild/laubkachel.avif?v=2", "rennt/bild/weg0.webp?v=1", "rennt/bild/weg1.webp?v=1", "rennt/bild/weg2.webp?v=1", "rennt/bild/weg3.webp?v=1", "rennt/bild/weg4.webp?v=1", "rennt/bild/weg5.webp?v=1", "rennt/bild/weg6.webp?v=1", "rennt/bild/weg7.webp?v=1", "rennt/bild/wolken.avif?v=2", "rennt/bilder.js?v=1", "rennt/blender-form.js?v=1", "rennt/effekte.js?v=1", "rennt/flug.js?v=3", "rennt/gabelung.js?v=1", "rennt/kern.js?v=1", "rennt/kulisse.js?v=1", "rennt/malen.js?v=1", "rennt/ski.js?v=3", "rennt/spur.js?v=3", "rennt/welt-a.js?v=1", "rennt/welt-b.js?v=1", "rennt/welt-formen.js?v=1", "rennt/welt.js?v=3", "seite.js?v=12", "spiel.css?v=69", "spiel.js?v=12", "spiel/froebel-logo.png", "stil-deko-tag.js?v=1", "stil-farben.js?v=5", "stil-figuren.js?v=9", "stil-flug.js?v=4", "stil-freunde.js?v=5", "stil-froebelinchen.js?v=5", "stil-haare.js?v=1", "stil-halle.js?v=1", "stil-hindernisse.js?v=7", "stil-kern.js?v=4", "stil-landschaft.js?v=2", "stil-licht.js?v=2", "stil-luft.js?v=2", "stil-pelz.js?v=1", "stil-raeume.js?v=1", "stil-saison.js?v=2", "stil-sonder.js?v=11", "studio-baukasten.js?v=1", "studio-bewegung.js?v=2", "studio-dramaturgie.js?v=1", "studio-fahrt.js?v=1", "studio-funken.js?v=2", "studio-modell.js?v=1", "studio-schild.js?v=1", "studio-strecke.js?v=1", "studio-torte.js?v=1", "studio-uebergang.css?v=1", "studio-uebergang.js?v=1", "studio-wolken.js?v=1", "style.css?v=17", "symbole/figuren.webp?v=1", "symbole/symbole.css?v=1", "symbole/symbole.js?v=1", "symbole/symbole.webp?v=1", "symbole/symbole2.webp?v=1", "tools.css?v=9", "uebergang/buero.webp?v=1", "uebergang/burg.webp?v=1", "uebergang/duell.webp?v=1", "uebergang/enten.webp?v=1", "uebergang/folie.webp?v=1", "uebergang/knaeuel.webp?v=1", "uebergang/laden.webp?v=1", "uebergang/luft.webp?v=1", "uebergang/pfeile.webp?v=1", "uebergang/pulli.webp?v=1", "uebergang/schlitten.webp?v=1", "uebergang/turm.webp?v=1", "uebergang/walze.webp?v=1", "uebergang/wasser.webp?v=1", "uebergang/wind.webp?v=1", "uebergang/wolken.webp?v=1", "vendor/three/three.module.min.js", "ziehen.js?v=2"];

const merken = async (r, antwort) => {
  if (antwort.status !== 200) return;
  const c = await caches.open(SPEICHER), u = new URL(r.url), adr = r.mode === "navigate" ? u.origin + u.pathname : r.url;
  await c.put(adr, antwort);
  for (const k of await c.keys(adr, { ignoreSearch: true })) if (k.url !== adr) await c.delete(k);   // ältere Nummern derselben Datei
};
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SPEICHER).then(c => c.addAll(HUELLE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(alle => Promise.all(alle.filter(k => k.startsWith("colorgraphy-") && k !== SPEICHER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
let laeuft = false;
self.addEventListener("message", (e) => {
  if (e.data !== "vorrat" || laeuft) return; laeuft = true;
  e.waitUntil((async () => {                              // fragt auch Vorhandenes nach (304, kaum Daten): ein falsch gemerkter Stand heilt sich so beim nächsten Besuch
    let fehler = 0;
    for (const n of VORRAT) {
      try { const r = new Request(n, { cache: "no-cache" }), a = await fetch(r); await merken(new Request(n), a); } catch (x) { if (++fehler > 3) break; }   // offline: später wieder
      await new Promise(ok => setTimeout(ok, 60));
    }
    laeuft = false;
  })());
});
self.addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;   // Bestenliste und Zählung laufen immer übers Netz
  const netz = () => fetch(r).then(antwort => { if (antwort.ok) e.waitUntil(merken(r, antwort.clone()).catch(() => {})); return antwort; });
  if (r.mode === "navigate" && url.searchParams.has("neu")) { e.respondWith(caches.delete(SPEICHER).then(netz)); return; }   // ?neu=1 leert den Speicher
  if (/[?&]v=/.test(url.search) && !["reload", "no-cache", "no-store"].includes(r.cache)) { e.respondWith(caches.open(SPEICHER).then(c => c.match(r)).then(t => t || netz().catch(() => caches.match(r, { ignoreSearch: true }).then(a => a || Response.error())))); return; }
  e.respondWith(netz().catch(() => caches.match(r).then(t => t || caches.match(r, { ignoreSearch: true })).then(a => a || Response.error())));
});

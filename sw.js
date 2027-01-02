// Offline-Hilfe für die Spielseite. Dateien mit Nummer (?v=) ändern sich unter ihrer Adresse nie: sie kommen aus dem Speicher, das spart am Handy bei jedem Besuch die Rückfragen.
// Alles andere (Seiten, Musikplan, Dateien ohne Nummer) kommt zuerst frisch aus dem Netz und nur ohne Netz aus dem Speicher.
// Kein Mischstand: spiel.html im Speicher gehört immer zu einer Fassung, die vollständig da ist. Eine neue Fassung ersetzt sie erst, wenn der ganze Vorrat geholt ist, alte Nummern gehen danach.
const SPEICHER = "colorgraphy-v2";
// Gleich beim Einrichten nur die Hülle. VORRAT schreibt studio/pruef/20-liste.mjs --schreiben; er wird erst geholt, wenn das Spiel läuft (Nachricht „vorrat“ aus spiel.js), eine Datei nach der anderen
const HUELLE = ["spiel.html", "favicon.svg"];
const VORRAT = ["abenteuer-insel.js?v=2", "abenteuer.css?v=2", "farbenwind/ablauf.js?v=1", "farbenwind/dinge.js?v=1", "farbenwind/effekte.js?v=1", "farbenwind/figur.js?v=1", "farbenwind/kern.js?v=1", "farbenwind/welt.js?v=2", "fonts/figtree-latin-ext-wght-normal.woff2", "fonts/figtree-latin-wght-normal.woff2", "fonts/jetbrains-mono-latin-wght-normal.woff2", "fonts/paytone-one.woff2", "klang/plan.js?v=2", "klang/spieler.js?v=4", "laden-extras.js?v=1", "lauf-abenteuer.js?v=5", "lauf-buero.js?v=6", "lauf-burg.js?v=6", "lauf-chat.js?v=8", "lauf-dorf-bau.js?v=1", "lauf-dorf-form.js?v=1", "lauf-dorf-mehr.js?v=4", "lauf-dorf.js?v=13", "lauf-effekte.js?v=6", "lauf-enten-park.js?v=2", "lauf-enten.js?v=6", "lauf-flug.js?v=24", "lauf-knaeuel-zimmer.js?v=2", "lauf-knaeuel.js?v=6", "lauf-konto.js?v=13", "lauf-pfeile.js?v=8", "lauf-pulli.js?v=6", "lauf-regenbogenbrunnen.js?v=1", "lauf-rennen.js?v=9", "lauf-rutschauto.js?v=2", "lauf-talente.js?v=1", "lauf-ton.js?v=21", "lauf-turm.js?v=6", "lauf-welt.js?v=82", "lauf-wind.js?v=6", "lauf-wolken.js?v=5", "lauf-zaehlung.js?v=1", "lauf.js?v=165", "licht/buero.json?v=2", "licht/pulli.json?v=2", "modelle/abenteuer.bin?v=1", "modelle/brunnen.bin?v=1", "modelle/ententeich.bin?v=1", "modelle/fahrten.bin?v=1", "modelle/halle.bin?v=1", "modelle/hoehe.bin?v=1", "modelle/raeume.bin?v=1", "modelle/spielzimmer.bin?v=1", "modelle/strecke.bin?v=1", "modelle/strecke2.bin?v=1", "modelle/wegrand.bin?v=1", "modelle/welt0.bin?v=1", "modelle/welt1.bin?v=1", "modelle/welt2.bin?v=1", "modelle/welt3.bin?v=1", "modelle/welt4.bin?v=1", "modelle/welt5.bin?v=1", "modelle/welt6.bin?v=1", "modelle/welt7.bin?v=1", "modelle/wolken.webp?v=1", "nav-mehr.js?v=5", "rennt/bild/bau.avif?v=2", "rennt/bild/ferne.avif?v=2", "rennt/bild/gipfel.jpg?v=2", "rennt/bild/grund.jpg?v=2", "rennt/bild/laub.avif?v=2", "rennt/bild/laubkachel.avif?v=2", "rennt/bild/weg0.webp?v=1", "rennt/bild/weg1.webp?v=1", "rennt/bild/weg2.webp?v=1", "rennt/bild/weg3.webp?v=1", "rennt/bild/weg4.webp?v=1", "rennt/bild/weg5.webp?v=1", "rennt/bild/weg6.webp?v=1", "rennt/bild/weg7.webp?v=1", "rennt/bild/wolken.avif?v=2", "rennt/bilder.js?v=2", "rennt/blender-form.js?v=1", "rennt/effekte.js?v=1", "rennt/flug.js?v=4", "rennt/gabelung.js?v=2", "rennt/kern.js?v=1", "rennt/kulisse.js?v=2", "rennt/malen.js?v=1", "rennt/ski.js?v=4", "rennt/spur.js?v=3", "rennt/welt-a.js?v=1", "rennt/welt-b.js?v=1", "rennt/welt-formen.js?v=1", "rennt/welt.js?v=4", "seite.js?v=12", "spiel.css?v=72", "spiel.js?v=13", "spiel/froebel-logo.png", "stil-deko-tag.js?v=1", "stil-farben.js?v=5", "stil-figuren.js?v=9", "stil-flug.js?v=4", "stil-freunde.js?v=5", "stil-froebelinchen.js?v=5", "stil-haare.js?v=1", "stil-halle.js?v=2", "stil-hindernisse.js?v=8", "stil-kern.js?v=4", "stil-landschaft.js?v=2", "stil-licht.js?v=2", "stil-luft.js?v=2", "stil-pelz.js?v=1", "stil-raeume.js?v=2", "stil-saison.js?v=2", "stil-sonder.js?v=12", "studio-baukasten.js?v=1", "studio-bewegung.js?v=2", "studio-dramaturgie.js?v=2", "studio-fahrt.js?v=2", "studio-funken.js?v=2", "studio-modell.js?v=2", "studio-schild.js?v=1", "studio-strecke.js?v=1", "studio-torte.js?v=2", "studio-uebergang.css?v=1", "studio-uebergang.js?v=1", "studio-wolken.js?v=1", "style.css?v=17", "symbole/figuren.webp?v=1", "symbole/menue-logo.webp?v=1", "symbole/symbole.css?v=1", "symbole/symbole.js?v=1", "symbole/symbole.webp?v=1", "symbole/symbole2.webp?v=1", "tools.css?v=9", "uebergang/buero.webp?v=1", "uebergang/burg.webp?v=1", "uebergang/duell.webp?v=1", "uebergang/enten.webp?v=1", "uebergang/folie.webp?v=1", "uebergang/knaeuel.webp?v=1", "uebergang/laden.webp?v=1", "uebergang/luft.webp?v=1", "uebergang/pfeile.webp?v=1", "uebergang/pulli.webp?v=1", "uebergang/schlitten.webp?v=1", "uebergang/turm.webp?v=1", "uebergang/walze.webp?v=1", "uebergang/wasser.webp?v=1", "uebergang/wind.webp?v=1", "uebergang/wolken.webp?v=1", "vendor/three/three.module.min.js", "ziehen.js?v=2"];
// Abenteuerwelten: merkt sich der Speicher beim ersten Betreten. Der Vorrat erneuert nur Welten, die schon da sind (Liste ebenfalls von 20-liste.mjs)
const SPAETER = ["abenteuer-w2-bild.js?v=1", "abenteuer-w2.js?v=1", "abenteuer-w3-bild.js?v=1", "abenteuer-w3.js?v=1", "abenteuer-w4-bild.js?v=1", "abenteuer-w4.js?v=1", "abenteuer-w5-bild.js?v=1", "abenteuer-w5.js?v=1", "abenteuer-w6-bild.js?v=1", "abenteuer-w6.js?v=1", "abenteuer-w7-bild.js?v=1", "abenteuer-w7.js?v=1", "abenteuer-w8-bild.js?v=1", "abenteuer-w8.js?v=1", "modelle/abenteuer-w2.bin?v=1", "modelle/abenteuer-w3.bin?v=1", "modelle/abenteuer-w4.bin?v=1", "modelle/abenteuer-w5.bin?v=1", "modelle/abenteuer-w6.bin?v=1", "modelle/abenteuer-w7.bin?v=1", "modelle/abenteuer-w8.bin?v=1"];

const adresse = (n) => { const u = new URL(n, location.href), v = u.searchParams.get("v"); return u.origin + u.pathname + (v ? "?v=" + v : ""); };   // „&neu=1“ nach einem Fehlversuch meint dieselbe Datei
const nummer = (a) => +new URL(a, location.href).searchParams.get("v") || 0, pfad = (a) => new URL(a, location.href).pathname, SOLL = new Map([...VORRAT, ...SPAETER].map((n) => [pfad(n), nummer(n)]));
const veraltet = (a) => nummer(a) > 0 && nummer(a) < (SOLL.get(pfad(a)) || 0), SPIEL = adresse("spiel.html");
const merken = async (adr, antwort) => { if (antwort.status === 200) await (await caches.open(SPEICHER)).put(adr, antwort); };
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SPEICHER).then(c => Promise.all(HUELLE.map(async n => (await c.match(n)) || c.add(n)))).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then(alle => Promise.all(alle.filter(k => k.startsWith("colorgraphy-") && k !== SPEICHER).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Die Spielseite aus dem Netz, falls sie zu dieser Liste gehört, sonst null
const seiteVomNetz = async () => { const a = await fetch("spiel.html", { cache: "no-cache" }); return a.ok && (await a.clone().text()).includes(`lauf.js?v=${SOLL.get(pfad("lauf.js"))}"`) ? a : null; };
// Vorrat vollständig: die Seite dazu merken. Alte Nummern gehen nur, wenn die fragende Seite selbst neu und die einzige offene ist
async function umstellen(c, neu) {
  const a = await seiteVomNetz(); if (!a) return;
  await c.put(SPIEL, a); if (!neu || (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).length > 1) return;
  const hoch = new Map(), alle = (await c.keys()).map(k => k.url); for (const u of alle) hoch.set(pfad(u), Math.max(hoch.get(pfad(u)) || SOLL.get(pfad(u)) || 0, nummer(u)));
  for (const u of alle) if (nummer(u) < hoch.get(pfad(u))) await c.delete(u);
}
let laeuft = false;
self.addEventListener("message", (e) => {
  const [was, seite] = String(e.data).split(":"); if (was !== "vorrat" || laeuft) return; laeuft = true;   // „vorrat:162“, die Zahl ist die lauf.js der Seite
  e.waitUntil((async () => {                              // fragt auch Vorhandenes nach (304, kaum Daten): ein falsch gemerkter Stand heilt sich so beim nächsten Besuch
    if (!await seiteVomNetz()) return self.registration.update();   // online ist schon eine andere Fassung: unter den Nummern dieser Liste kämen deren Dateien
    const c = await caches.open(SPEICHER), welt = (a) => (pfad(a).match(/abenteuer-w\d+/) || [])[0], da = new Set((await c.keys()).map(k => welt(k.url))); let fehler = 0;
    for (const n of [...VORRAT, ...SPAETER.filter(n => da.has(welt(n)))]) {
      try { const a = await fetch(n, { cache: "no-cache" }); if (!a.ok) throw 0; await merken(adresse(n), a); } catch (x) { if (++fehler > 3) break; }   // offline: später wieder
      await new Promise(ok => setTimeout(ok, 60));
    }
    if (!fehler) await umstellen(c, +seite === SOLL.get(pfad("lauf.js")));
  })().catch(() => {}).then(() => { laeuft = false; }));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== location.origin) return;   // Bestenliste und Zählung laufen immer übers Netz
  const seite = r.mode === "navigate", adr = seite ? url.origin + url.pathname : url.searchParams.has("v") ? adresse(r.url) : r.url, lager = () => caches.open(SPEICHER).then(c => c.match(adr));
  const netz = () => fetch(r).then(antwort => { if (antwort.ok) { const k = antwort.clone(); e.waitUntil((async () => { if (adr !== SPIEL || !(await lager())) await merken(adr, k); })().catch(() => {})); } return antwort; });
  const irgendeine = () => caches.match(adr, { ignoreSearch: true }).then(a => a || Response.error());
  if (seite && url.searchParams.has("neu")) { e.respondWith(caches.delete(SPEICHER).then(netz)); return; }   // ?neu=1 leert den Speicher
  // Code und Modelle nie in einer anderen Nummer: lieber lädt ein Teil gerade nicht. Unter einer alten Nummer läge im Netz schon die neue Datei
  if (nummer(r.url) && !["reload", "no-cache", "no-store"].includes(r.cache)) { e.respondWith(lager().then(t => t || (veraltet(adr) ? Response.error() : netz().catch(() => /\.(js|bin)$/.test(url.pathname) ? Response.error() : irgendeine())))); return; }
  e.respondWith(netz().catch(() => lager().then(t => t || irgendeine())));
});

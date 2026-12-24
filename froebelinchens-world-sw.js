// Offline-Hilfe nur für „Fröbelinchens World“. Anmelden immer mit { scope: "/froebelinchens-world" }, sonst verdrängt sie sw.js von „Fröbelinchen rennt“.
// Online kommt alles frisch aus dem Netz und wird nebenbei gemerkt. Liste und Version schreibt froebelinchens-world/sw-liste.mjs.
// FASSUNG steht auch in der Seite und in jeder Moduladresse (?v=…). Aus dem Speicher kommt nur, was zur Fassung der Seite gehört.
const PRAEFIX = "froebelinchens-world-", FASSUNG = "b1ea42699b", SPEICHER = PRAEFIX + "2-" + FASSUNG;
const KERN = ["/fonts/figtree-latin-ext-wght-normal.woff2","/fonts/figtree-latin-wght-normal.woff2","/froebelinchens-world.html","/froebelinchens-world.webmanifest","/froebelinchens-world/bau.js","/froebelinchens-world/berufe.js","/froebelinchens-world/bewegung.js","/froebelinchens-world/bosse.js","/froebelinchens-world/bus.js","/froebelinchens-world/dinge-bild.js","/froebelinchens-world/dinge2.js","/froebelinchens-world/effekte.js","/froebelinchens-world/eingabe.js","/froebelinchens-world/fassung.js","/froebelinchens-world/fell.js","/froebelinchens-world/figur-freunde.js","/froebelinchens-world/figur-giraffe.js","/froebelinchens-world/figuren/affe.bin","/froebelinchens-world/figuren/anja.bin","/froebelinchens-world/figuren/anke.bin","/froebelinchens-world/figuren/aylin.bin","/froebelinchens-world/figuren/baer.bin","/froebelinchens-world/figuren/elefant.bin","/froebelinchens-world/figuren/fuchs.bin","/froebelinchens-world/figuren/giraffe.bin","/froebelinchens-world/figuren/hase.bin","/froebelinchens-world/figuren/igel.bin","/froebelinchens-world/figuren/katze.bin","/froebelinchens-world/figuren/koala.bin","/froebelinchens-world/figuren/leo.bin","/froebelinchens-world/figuren/marlena.bin","/froebelinchens-world/figuren/mops.bin","/froebelinchens-world/figuren/mueller.bin","/froebelinchens-world/figuren/panda.bin","/froebelinchens-world/figuren/pinguin.bin","/froebelinchens-world/figuren/pip.bin","/froebelinchens-world/gebiet.js","/froebelinchens-world/gegner.js","/froebelinchens-world/held.js","/froebelinchens-world/instanz.js","/froebelinchens-world/kamera.js","/froebelinchens-world/kampf.js","/froebelinchens-world/karte.js","/froebelinchens-world/karte2.js","/froebelinchens-world/kartenbild.js","/froebelinchens-world/kern.js","/froebelinchens-world/leib.js","/froebelinchens-world/leute.js","/froebelinchens-world/netze.js","/froebelinchens-world/oberflaeche.js","/froebelinchens-world/orte-daten.js","/froebelinchens-world/orte-daten2.js","/froebelinchens-world/orte-dorf.js","/froebelinchens-world/orte-hoehen.js","/froebelinchens-world/orte-muehle.js","/froebelinchens-world/orte-see.js","/froebelinchens-world/orte-wald.js","/froebelinchens-world/orte.js","/froebelinchens-world/personen.js","/froebelinchens-world/personen2.js","/froebelinchens-world/proben.js","/froebelinchens-world/questlauf.js","/froebelinchens-world/quests.js","/froebelinchens-world/quests2.js","/froebelinchens-world/regeln.js","/froebelinchens-world/regie.js","/froebelinchens-world/reittier.js","/froebelinchens-world/sachen-liste.js","/froebelinchens-world/sachen.js","/froebelinchens-world/sachen2.js","/froebelinchens-world/spiel.js","/froebelinchens-world/stand.js","/froebelinchens-world/stil.css","/froebelinchens-world/symbol-180.png","/froebelinchens-world/symbol-192.png","/froebelinchens-world/symbol-512.png","/froebelinchens-world/symbole.js","/froebelinchens-world/szenen.js","/froebelinchens-world/szenen2.js","/froebelinchens-world/tagewerk.js","/froebelinchens-world/tagewerk2.js","/froebelinchens-world/ton.js","/froebelinchens-world/ton/plan.js","/froebelinchens-world/welt.js","/froebelinchens-world/welt2.js","/froebelinchens-world/werte.js","/froebelinchens-world/werte2.js","/froebelinchens-world/zauber.js","/froebelinchens-world/zeug.js","/ton/plan.js","/ton/spieler.js","/vendor/goatcounter/count.js","/vendor/three/three.module.min.js"];
const MUSIK = ["/froebelinchens-world/ton/boss.m4a","/froebelinchens-world/ton/fest.m4a","/froebelinchens-world/ton/kampf.m4a","/froebelinchens-world/ton/klaenge.m4a","/froebelinchens-world/ton/muehle.m4a","/ton/fw-lagune-bunt.m4a","/ton/fw-lagune-ruhig.m4a","/ton/fw-lavendel-bunt.m4a","/ton/fw-lavendel-ruhig.m4a","/ton/fw-nacht-bunt.m4a","/ton/fw-nacht-ruhig.m4a","/ton/fw-wiese-bunt.m4a","/ton/fw-wiese-ruhig.m4a"];
const SPAET = ["/froebelinchens-world/bosse2.js","/froebelinchens-world/figuren/dachs.bin","/froebelinchens-world/figuren/murmel.bin","/froebelinchens-world/figuren/otter.bin","/froebelinchens-world/figuren/schildkroete.bin","/froebelinchens-world/figuren/vorrat.bin","/froebelinchens-world/gegner2.js","/froebelinchens-world/messung.js","/froebelinchens-world/orte-alm.js","/froebelinchens-world/orte-dorf2.js","/froebelinchens-world/orte-glas.js","/froebelinchens-world/orte-keller.js","/froebelinchens-world/orte-kueste.js","/froebelinchens-world/ton/alm.m4a","/froebelinchens-world/ton/keller.m4a","/froebelinchens-world/ton/klaenge2.m4a","/ton/dschungel.m4a","/ton/herbst.m4a","/ton/riff.m4a"];                                                                // Töne von Überberg: erst merken, wenn das Spiel sie holt
const ALLE = [...KERN, ...MUSIK], SEITE = "/froebelinchens-world.html", GEDULD = 6000;
const schluessel = (u) => new URL(u, location.origin).pathname;                  // ohne ?v=, damit jede Datei nur einmal liegt

async function hole(c, p) { const a = await fetch(p, { cache: "no-cache" }); if (a.status === 200 && !a.redirected) await c.put(p, a); }
// Fehlendes nachladen, eins nach dem anderen. Hilft auch, wenn das andere Spiel den Speicher geleert hat
let laeuft = null;
const auffuellen = () => laeuft ||= (async () => {
  const c = await caches.open(SPEICHER), da = new Set((await c.keys()).map((r) => schluessel(r.url)));
  for (const p of ALLE) if (!da.has(p)) await hole(c, p).catch(() => {});
})().finally(() => { laeuft = null; });

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const c = await caches.open(SPEICHER); await Promise.allSettled(KERN.map((p) => hole(c, p))); await self.skipWaiting();
})()));
// Überberg: Orte, Figuren und Töne auf Zuruf der Seite nach und nach merken
self.addEventListener("message", (e) => { if (e.data?.hole === "ueberberg" && e.data.v === FASSUNG) e.waitUntil((async () => { const c = await caches.open(SPEICHER); for (const p of SPAET) if (!(await c.match(p))) await hole(c, p).catch(() => {}); })()); });
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  const c = await caches.open(SPEICHER);
  for (const k of await caches.keys()) if (k.startsWith(PRAEFIX) && k !== SPEICHER) {   // Musik aus der alten Fassung übernehmen, dann nur eigene Speicher löschen
    const alt = await caches.open(k); for (const p of [...MUSIK, ...SPAET]) if (!(await c.match(p))) { const a = await alt.match(p); if (a) await c.put(p, a); }
    await caches.delete(k);
  }
  await self.clients.claim();
})()));
const ALTSEITEN = new Set();                                                    // Fenster, deren Seite aus dem Speicher kam: auch alle Module von dort
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin || r.headers.has("range")) return;
  const seite = r.mode === "navigate", p = seite ? SEITE : u.pathname, code = !seite && /^\/froebelinchens-world\/.*\.(js|css)$/.test(p);
  const gemerkt = () => caches.open(SPEICHER).then((c) => c.match(p));
  if (code && u.searchParams.get("v") !== FASSUNG) return;                         // andere Fassung: nur aus dem Netz, nie merken
  if (code && ALTSEITEN.has(e.clientId)) { e.respondWith(gemerkt().then((a) => a || fetch(r))); return; }
  const netz = fetch(r).then((a) => {
    if (a.status !== 200 || a.redirected) return a;
    if (!seite) { const k = a.clone(); e.waitUntil(caches.open(SPEICHER).then((c) => c.put(p, k)).catch(() => {})); }
    else if (u.pathname === SEITE) { const k = a.clone(), t = a.clone(); e.waitUntil(t.text().then(async (h) => { if (!h.includes(`name="fassung" content="${FASSUNG}"`)) return; await (await caches.open(SPEICHER)).put(p, k); await auffuellen(); }).catch(() => {})); }
    return a;
  });
  const alt = (a) => { if (seite && a && e.resultingClientId) ALTSEITEN.add(e.resultingClientId); return a; };
  e.respondWith(new Promise((ok, nein) => {
    let da = false; const uhr = setTimeout(() => gemerkt().then((a) => { if (a && !da) { da = true; ok(alt(a)); } }).catch(() => {}), GEDULD);                  // zähes Netz: nach 6 s die gemerkte Fassung
    netz.then((a) => { clearTimeout(uhr); da = true; ok(a); }, (f) => { clearTimeout(uhr); gemerkt().then((a) => (a ? ok(alt(a)) : nein(f)), nein); });
  }));
});

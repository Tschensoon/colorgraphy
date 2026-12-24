// Musik und Geräusche, alles aus eingespielten Instrumenten. Neue Lieder und Klänge: ton/ (Bauskripte froebelinchens-world/musik neben website/),
// die Lieder der Gegenden kommen aus ../ton/ von Farbenwind.
import { bus } from "./bus.js";
import { kahl, steg, hoehe, gegend, gegendName, WASSER, BACH } from "./karte.js";
import { ZWEI } from "./gebiet.js";
import { LAENGE as ALT } from "../ton/plan.js?v=1";
import { vorladen } from "../ton/spieler.js?v=1";
import { LAENGE as NEU, KLAENGE, KLAENGE2 } from "./ton/plan.js?v=2";

const { min, max, abs, hypot, floor, random } = Math, klemme = (v, a, b) => min(b, max(a, v));
const STIMMEN = 14, GANZ = 36, MERK = "froebelinchens-world-ton";               // GANZ: ab so vielen erledigten Quests spielt die Musik voll
// Je Lied Dateien, Pegel und Abstand der Tonart zu F-Dur, in dem die Klänge stehen
const LIEDER = {
  wiesen: { d: ["fw-wiese-ruhig", "fw-wiese-bunt"], l: ALT["fw-wiese"], ton: 2 }, see: { d: ["fw-lagune-ruhig", "fw-lagune-bunt"], l: ALT["fw-lagune"], ton: 0 },
  hoehen: { d: ["fw-lavendel-ruhig", "fw-lavendel-bunt"], l: ALT["fw-lavendel"], ton: -3 }, wald: { d: ["fw-nacht-ruhig", "fw-nacht-bunt"], l: ALT["fw-nacht"], ton: -1 },
  kampf: { d: ["kampf"], l: NEU.kampf, ton: 0, neu: 1 }, boss: { d: ["boss"], l: NEU.boss, ton: 2, neu: 1 }, muehle: { d: ["muehle"], l: NEU.muehle, ton: 0, neu: 1 }, fest: { d: ["fest"], l: NEU.fest, ton: 2, neu: 1 },
  // Überberg
  laub: { d: ["herbst"], l: ALT.herbst, ton: 0 }, glas: { d: ["dschungel"], l: ALT.dschungel, ton: 0 }, kueste: { d: ["riff"], l: ALT.riff, ton: -3 }, alm: { d: ["alm"], l: NEU.alm, ton: 0, neu: 1 }, keller: { d: ["keller"], l: NEU.keller, ton: 0, neu: 1 },
};
const DAHEIM = ZWEI ? "laub" : "wiesen";                                         // Lied im Menü und im Dorf
const STIMMBAR = /^(z-(klecks|gelb|welle|bogen|panzer|fels|haken|recht)|befreit|zurueck|heil|an|bereit|fort|lichterwelle|aufstieg|fund\d|fang|reise|schnecke|tot|alphorn\d|leuchtturm)$/;
const FAEHIGKEIT = { klecks: "z-klecks", gelb: "z-gelb", welle: "z-welle", bogen: "z-bogen", sternregen: "z-klecks", gong: "glocke0", doppelsprung: "z-haken", deckel: "z-deckel", panzer: "z-panzer", stampfer: "z-stampfer", fels: "z-fels", moehre: "z-moehre", haken: "z-haken", wirbel: "z-wirbel", recht: "z-recht" };
// Sprechlaute: Instrument, Tempo der Aufnahme (Tonlage), Sekunden je Silbe
const SPRACHE = {
  anke: ["kl", 1.02, .13], anja: ["fl", .84, .14], paula: ["ho", 1.22, .15], panda: ["ho", 1.22, .15], baylin: ["ce", .8, .19], baer: ["ce", .8, .19], aylin: ["ge", 1.12, .11], momo: ["kl", 1.38, .09], affe: ["kl", 1.38, .09],
  fips: ["br", 1.32, .1], mops: ["br", 1.32, .1], kalle: ["ho", .84, .24], koala: ["ho", .84, .24], mimi: ["ge", .88, .15], katze: ["ge", .88, .15], pingo: ["zu", .82, .2], pinguin: ["zu", .82, .2], jensfant: ["ho", .68, .2], elefant: ["ho", .68, .2],
  marlena: ["fl", 1., .16], schnaeuzchen: ["fl", 1.34, .1], igel: ["fl", 1.34, .1], ferdi: ["br", .94, .12], fuchs: ["br", .94, .12], froebelix: ["ha", 1., .18], pip: ["ha", 1., .18], mueller: ["kl", .7, .21], fahl: ["kl", .7, .21],
  grummel: ["fa", .96, .17], dachs: ["fa", .96, .17], resi: ["fl", 1.5, .075], murmel: ["fl", 1.5, .075], theo: ["ce", .66, .34], schildkroete: ["ce", .66, .34], onda: ["kl", 1.12, .1], otter: ["kl", 1.12, .1],
  vorrat: ["br", .82, .16], tilda: ["ob", 1., .13], olga: ["ho", .78, .19], piet: ["gs", 1.1, .1],
  giraffe: ["fl", 1.14, .12], leo: ["ce", 1.12, .15], hase: ["zu", 1.18, .09],
};
const DING = { hagebutte: "pfluecken", pigment: "pfluecken", lavendel: "pfluecken", salat: "pfluecken", mehlspur: "pfluecken", knopf: "knoepfe", quelle: "bereit", kiste: "tuer", schatz: "tuer", hohlbaum: "tuer", tor: "tuer", flasche: "ruehren", kueche: "ruehren", laterne: "fort", puppe: "treffer", stoff: "anlegen", schluessel: "fund1", ente: "bemerkt", entenmutter: "bemerkt", bienenstock: "fort", herzbaum: "zurueck", feuerwerk: "feuerwerk", ballon: "reise", reiseschild: "auf",
  waermflasche: "anlegen", obst: "pfluecken", roter_apfel: "pfluecken", scheuche: "treffer", leuchtturm: "bereit", wagenspur: "fort", strandkiste: "tuer", kurbel: "kurbel", murmeltier: "murmel", bildglas: "glas", scheibe: "scheibe", gedeck: "gedeck", rutsche: "rutsche" };
if (ZWEI) { DING.kueche = "topf"; delete DING.ballon; }
// Klänge zu den Bildern der Szenen: [Klang, Sekunden danach, Pegel]
const SZENE = {
  "deckel-springt": [["deckel", .2]], "abendrot-steigt": [["lichterwelle", 0, .8]], "gondel-ruckt": [["kurbel", .1]], "gondel-faehrt": [["gondel", 0]], "etiketten-flattern": [["anlegen", .2], ["glas", 1.2, .6]], "glas-pulst": [["glas", .3], ["glas", 1.8, .7]],
  "schober-setzt-sich": [["z-stampfer", .8]], "bildglas-schuerze": [["glas", .2]], "bildglas-gelaechter": [["glas", .2], ["gedeck", 1.4]], "dampf-lichtet-sich": [["dampf", .1]], "etikett-hagebuttental": [["glas", .4]], "seerose-zwei-hupt": [["alphorn0", .4], ["alphorn0", 1.7, .8]],
  "leuchtturm-an": [["leuchtturm", .3]], "keller-klirrt": [["gedeck", .2], ["glas", .8], ["gedeck", 1.5, .7]], "alle-deckel-springen": [["deckel", 0], ["deckelab", .5], ["deckelab", .8, .8], ["deckel", 1.1, .8], ["deckelab", 1.6, .7]], "altes-glas-offen": [["deckel", .3]], "tafel-leuchtet": [["gedeck", .3], ["bereit", 1.2]], "leeres-glas": [["glas", .5, .7]], "ballon-landet": [["reise", 0]], "kellertuer-leuchtet": [["bereit", .5]],
};

let ctx = null, W = null, will = false, pausiert = false, blatt = null, blatt2 = null, versatz = 0, versatz2 = 0, wahl = { musik: true, klang: true }, REGELN = null;
try { wahl = { ...wahl, ...JSON.parse(localStorage.getItem(MERK) || "{}") }; } catch { /* gesperrter Speicher */ }
const jetzt = () => ctx.currentTime, laeuft = () => !!ctx && ctx.state === "running" && will;

// ---------- Dateien ----------
const eigene = new Map(), fertig = new Map();                                    // geladene Bytes, entpackte Lieder
function hole(name, neu = 1) {
  if (!neu) return vorladen(name);
  if (!eigene.has(name)) eigene.set(name, fetch(new URL(`./ton/${name}.m4a?v=1`, import.meta.url)).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).catch((e) => { eigene.delete(name); throw e; }));
  return eigene.get(name);
}
const entpacke = (b) => new Promise((ok, nein) => ctx.decodeAudioData(b.slice(0), ok, nein));   // Rückruf-Form: läuft auch auf älteren iPhones
async function puffer(id) {                                                      // höchstens zwei Lieder entpackt halten, das spart rund 40 MB je Lied
  if (fertig.has(id)) { const p = fertig.get(id); fertig.delete(id); fertig.set(id, p); return p; }
  const L = LIEDER[id], p = await Promise.all(L.d.map((d) => hole(d, L.neu || 0).then(entpacke)));
  fertig.set(id, p); for (const k of fertig.keys()) { if (fertig.size <= 2) break; if (k !== id && k !== lauf?.id) fertig.delete(k); } return p;
}
function klaengeLaden() {
  const messe = (p) => { const d = p.getChannelData(0), n = p.sampleRate * .3; let i = 0; while (i < n && abs(d[i]) < .3) i++; return i < n ? i / p.sampleRate - .1 : 0; };   // Prüfimpuls bei 0,1 s
  if (!blatt) hole("klaenge").then(entpacke).then((p) => { versatz = messe(p); blatt = p; }).catch(() => {});
  if (ZWEI && !blatt2) hole("klaenge2").then(entpacke).then((p) => { versatz2 = messe(p); blatt2 = p; }).catch(() => {});
}

// ---------- Wege ----------
function aufbauen() {
  const g = (v, ziel) => { const k = ctx.createGain(); k.gain.value = v; k.connect(ziel); return k; };
  const grenze = ctx.createDynamicsCompressor(); grenze.threshold.value = -8; grenze.knee.value = 6; grenze.ratio.value = 10; grenze.attack.value = .003; grenze.release.value = .2;
  const haupt = g(0, grenze); grenze.connect(ctx.destination);
  const tief = ctx.createBiquadFilter(); tief.type = "lowpass"; tief.frequency.value = 18000; tief.Q.value = .4; tief.connect(haupt);
  const musik = g(wahl.musik ? .62 : 0, tief), duck = g(1, musik), klang = g(wahl.klang ? .95 : 0, haupt), umgebung = g(1, klang);
  W = { haupt, tief, musik, duck, klang, umgebung, luft: null }; stimmen.length = 0; lauf = null; gehend.length = 0; auftrag++; wunsch = null;
}

// ---------- Lieder ----------
let lauf = null, wunsch = null, auftrag = 0, fuelle = .5; const stelle = {}, gehend = [];
const jetztFuelle = () => klemme(fuelle, 0, 1);
function ausblenden(l, zeit) {
  stelle[l.id] = max(0, jetzt() - l.t0) % LIEDER[l.id].l; gehend.push(l); let offen = l.q.length;
  for (const [q, g] of l.q) { const t = jetzt(); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, zeit / 4); q.onended = () => { q.disconnect(); g.disconnect(); if (!--offen) { const i = gehend.indexOf(l); if (i >= 0) gehend.splice(i, 1); } }; q.stop(t + zeit * 1.4); }
}
async function lied(id, zeit) {                                                  // Das alte Lied spielt weiter, bis das neue da ist
  if (wunsch === id) return; wunsch = id; const nr = ++auftrag, c = ctx; let p;
  try { p = await puffer(id); } catch { if (nr === auftrag) setTimeout(() => { if (nr === auftrag) wunsch = null; }, 4000); return; }
  if (nr !== auftrag || c !== ctx) return;
  while (gehend.length > 0) { const l = gehend.shift(); for (const [q, g] of l.q) { g.gain.cancelScheduledValues(jetzt()); g.gain.setTargetAtTime(0, jetzt(), .03); q.stop(jetzt() + .15); } }   // nie mehr als zwei Lieder zugleich
  if (lauf) ausblenden(lauf, zeit);
  const L = LIEDER[id], kampf = id === "kampf" || id === "boss", ab = kampf ? 0 : stelle[id] || 0, t = jetzt() + .06;
  lauf = { id, t0: t - ab, q: p.map((b, i) => {
    const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = b; q.loop = true; q.loopStart = 4; q.loopEnd = min(b.duration, 4 + L.l);
    g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(i ? jetztFuelle() : 1, t, kampf ? .06 : zeit / 4); q.connect(g); g.connect(W.duck); q.start(t, ab); return [q, g];
  }) };
}
function ducke(wert, dauer, ab = .12, auf = .7) { const g = W.duck.gain, t = jetzt(); g.cancelScheduledValues(t); g.setTargetAtTime(wert, t, ab); g.setTargetAtTime(1, t + dauer, auf); }

// ---------- Stimmen ----------
const stimmen = [], zuletzt = {};
const belegt = () => stimmen.length + (lauf ? lauf.q.length : 0) + gehend.reduce((s, l) => s + l.q.length, 0) + (W.luft ? 2 : 0);
function klang(name, { laut = 1, tempo = 1, pan = 0, wann = 0, rang = 1, sperre = .045 } = {}) {
  const l = KLAENGE[name] || KLAENGE2[name], quelle = KLAENGE[name] ? blatt : blatt2; if (!l || !quelle || !laeuft() || !wahl.klang || laut < .015) return null;
  const t = jetzt(), start = max(t, wann); if (start - (zuletzt[name] ?? -9) < sperre && start >= zuletzt[name]) return null;
  if (belegt() >= STIMMEN) {                                                     // voll: die unwichtigste, älteste Stimme weicht
    let i = -1; for (let k = 0; k < stimmen.length; k++) if (stimmen[k].rang < rang && (i < 0 || stimmen[k].rang < stimmen[i].rang)) i = k;
    if (i < 0) return null; const s = stimmen.splice(i, 1)[0]; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, .008); s.q.stop(t + .04);
  }
  zuletzt[name] = start; if (STIMMBAR.test(name)) tempo *= 2 ** ((lauf ? LIEDER[lauf.id].ton : 0) / 12);
  const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = quelle; q.playbackRate.value = tempo; g.gain.value = laut; q.connect(g);
  let aus = g; if (abs(pan) > .05 && ctx.createStereoPanner) { aus = ctx.createStereoPanner(); aus.pan.value = klemme(pan, -1, 1); g.connect(aus); }
  aus.connect(W.klang); q.start(start, max(0, l[0] + (quelle === blatt ? versatz : versatz2)), l[1] + .03); const s = { q, g, rang, name }; stimmen.push(s);
  q.onended = () => { const i = stimmen.indexOf(s); if (i >= 0) stimmen.splice(i, 1); q.disconnect(); g.disconnect(); if (aus !== g) aus.disconnect(); }; return q;
}
const eins = (name, n) => name + floor(random() * n), leicht = (s = .06) => 1 + (random() - .5) * 2 * s;
function umgebung() {                                                            // Wind und Wasser als leise Schleifen
  const mach = (name) => { const l = KLAENGE[name], q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = blatt; q.loop = true; q.loopStart = l[0] + versatz; q.loopEnd = l[0] + l[1] + versatz; g.gain.value = 0; q.connect(g); g.connect(W.umgebung); q.start(0, q.loopStart + random() * 3); return g; };
  W.luft = { wind: mach("wind"), wasser: mach("wasser") };
}

// ---------- Wo klingt es? ----------
const wesen = (w) => (w && typeof w === "object" ? w : w != null && REGELN?.kampf?.wesen?.find((x) => x.id === w)) || null;
const istHeld = (w) => !!w && (w === REGELN?.held || w === "held" || w.id === "held");
const ort = { laut: 1, pan: 0 };
function von(o) {                                                                // leiser mit der Entfernung, seitlich nach x (Kamera blickt nach Norden)
  const h = REGELN?.held; if (!o || !h || o.x == null) { ort.laut = 1; ort.pan = 0; return ort; }
  const dx = o.x - h.x, d = hypot(dx, (o.z ?? h.z) - h.z); ort.laut = d > 32 ? 0 : 1 / (1 + (d / 11) ** 2); ort.pan = klemme(dx / 14, -.7, .7); return ort;
}

// ---------- Was im Spiel passiert ----------
let welleBis = -9, sprichZeit = -9, sprichWer = null, festAn = false, reitet = false, angelt = null;
function lichterwelle(laut = 1) { if (!laeuft() || jetzt() < welleBis) return; welleBis = jetzt() + 4.6; if (klang("lichterwelle", { laut, rang: 9 })) ducke(.14, 4.1, .1, .9); }
const HOERT = {
  treffer({ von: a, an, krit, art, wert }) {
    const w = wesen(an), o = von(w), held = istHeld(w) || istHeld(an);
    if (art === "abwehr" || wert === 0 || w?.schild > 0) klang("abwehr", { laut: .6 * o.laut, pan: o.pan, tempo: leicht(), rang: 3, sperre: .12 });
    else if (held) klang("autsch", { laut: .75, tempo: leicht(), rang: 3, sperre: .12 });
    else if (w?.seite === "freund") klang("autsch", { laut: .35 * o.laut, pan: o.pan, tempo: 1.2, rang: 1, sperre: .15 });
    else { const eigen = istHeld(wesen(a)) || istHeld(a) ? 1 : .5; klang(krit ? "krit" : eins("treffer", 3), { laut: (krit ? .85 : .7) * eigen * o.laut, pan: o.pan, tempo: leicht(.08), rang: krit ? 4 : 2 }); }
  },
  heilung({ an }) { const o = von(wesen(an)); klang("heil", { laut: .55 * o.laut, pan: o.pan, rang: 2, sperre: .7 }); },
  wirken({ von: a, id, x, z }) {
    const w = wesen(a), eigen = istHeld(w) || istHeld(a), o = von(w || { x, z }), n = FAEHIGKEIT[id];
    if (n) klang(n, { laut: (eigen ? .8 : .4) * o.laut, pan: o.pan, rang: eigen ? 5 : 2 }); else if (id !== "schlag" && !eigen) klang("z-wirbel", { laut: .35 * o.laut, pan: o.pan, tempo: .8 * leicht(), rang: 1 });
  },
  geschoss({ von: a, art }) { if (FAEHIGKEIT[art]) return; const w = wesen(a), o = von(w); klang("z-moehre", { laut: .3 * o.laut, pan: o.pan, tempo: 1.25 * leicht(), rang: 1 }); },
  feld({ feld }) { const w = wesen(feld?.von); if (istHeld(w) || istHeld(feld?.von) || w?.seite === "freund") return; const o = von(feld); klang("warnung", { laut: .8 * max(.35, o.laut), pan: o.pan, rang: 6, sperre: .3 }); },
  feldende({ feld, traf }) { const w = wesen(feld?.von); if (istHeld(w) || w?.seite === "freund") return; const o = von(feld); if (/^dampf/.test(feld?.art) && klang("dampf", { laut: .75 * o.laut, pan: o.pan, tempo: leicht(.08), rang: 4, sperre: .2 })) return; klang("z-stampfer", { laut: (traf ? .6 : .35) * o.laut, pan: o.pan, tempo: 1.1 * leicht(), rang: 3, sperre: .1 }); },
  besiegt({ wesen: w }) { w = wesen(w); if (!w || istHeld(w) || w.seite === "freund") return; const o = von(w); klang("befreit", { laut: .8 * max(.3, o.laut), pan: o.pan, rang: 6 }); if (w.boss) { klang("fund3", { laut: .9, wann: jetzt() + .5, rang: 8 }); ducke(.3, 2, .1); } },
  bemerkt({ wesen: w }) { const o = von(wesen(w)); klang("bemerkt", { laut: .45 * o.laut, pan: o.pan, tempo: leicht(.12), rang: 2, sperre: .4 }); },
  tot() { klang("tot", { laut: .9, rang: 8 }); ducke(.25, 2.4); }, auferstanden() { klang("zurueck", { laut: .85, rang: 7 }); },
  aufstieg() { const spaeter = max(jetzt(), welleBis - .5); klang("aufstieg", { laut: .9, wann: spaeter, rang: 9 }); if (spaeter > jetzt()) ducke(.14, spaeter - jetzt() + 1.6, .1, .8); else ducke(.35, 1.7); },
  quest({ was }) { if (was === "fertig") lichterwelle(); else if (was === "an") klang("an", { laut: .85, rang: 6 }); else if (was === "bereit") klang("bereit", { laut: .85, rang: 6 }); else if (was === "fort") klang("fort", { laut: .55, rang: 3 }); },
  farbe() { lichterwelle(.8); },
  beute({ id }) { if (jetzt() < welleBis - 1.5) return; const g = klemme(DINGE?.[id]?.guete ?? 0, 0, 3); klang("fund" + g, { laut: .7 + g * .07, rang: 3 + g, sperre: .15 }); },
  knoepfe({ n = 1 }) { if (n && jetzt() > welleBis - 1.5) klang(eins("knoepfe", 2), { laut: .6, tempo: leicht(), rang: 2, sperre: .12 }); },
  benutzt({ ding }) {
    if (!ding) return; const o = von(ding), d = ding.d || {};
    if (ding.art === "glocke" || ding.art === "klangpilz") { if (ding.art === "klangpilz") return; const alle = (REGELN?.dinge || []).filter((x) => x.art === ding.art), i = d.ton ?? d.nr ?? max(0, alle.indexOf(ding)); ton.spiele("glocke" + ((i % 3) + 3) % 3); return; }
    if (ding.art === "wunschglas") { klang(d.oeffnet ? "deckel" : "glas", { laut: .85, rang: 7 }); if (d.oeffnet) ducke(.4, 1.2); return; }
    const n = DING[ding.art]; if (n) klang(n === "treffer" ? eins(n, 3) : n === "pfluecken" || n === "knoepfe" ? eins(n, 2) : n, { laut: .75 * o.laut, pan: o.pan, tempo: leicht(.05), rang: 4 });
  },
  klang({ id, leise }) {                                                          // Klangpilze, Alphörner und Papageien, auch beim Vorspielen
    const d = REGELN?.dinge?.find((x) => x.id === id); if (!d) return; const i = +String(id).split("-").pop() - 1, o = von(d), n = { klangpilz: "pilz", alphorn: "alphorn", papagei: "papagei" }[d.art];
    if (n && klang(n + (d.art === "alphorn" ? d.d?.ton ?? i : i), { laut: (leise ? .35 : .9) * max(.4, o.laut), pan: o.pan, rang: 7 }) && !leise && d.art !== "papagei") ducke(.35, 1.1);
  },
  deckel({ wesen: w }) { const o = von(wesen(w)); klang("deckelab", { laut: .85 * max(.35, o.laut), pan: o.pan, tempo: leicht(), rang: 6 }); }, wechsel() { klang("glas", { laut: .8, rang: 7 }); klang("warnung", { laut: .4, tempo: 1.3, rang: 5 }); },
  anlegen() { klang("anlegen", { laut: .8, rang: 3 }); },
  angeln({ phase }) { if (phase === angelt) return; angelt = phase; const p = String(phase); const n = /wurf|werf|start/.test(p) ? "auswerfen" : /biss|zieh/.test(p) ? "biss" : /fang|fisch|erfolg|gut/.test(p) ? "fang" : /weg|verpasst|daneben|entwischt|frueh|spaet/.test(p) ? "falsch" : null; if (n) klang(n, { laut: .85, rang: 5 }); },
  gespraech({ person }) { ton.sprich(person); },
  szene({ id }) { if (/fest|feuerwerk/.test(String(id))) festAn = true; },
  bossphase() { klang("phase", { laut: .9, rang: 8 }); ducke(.45, 1.1); }, welle() { klang("phase", { laut: .5, tempo: 1.2, rang: 5 }); },
  reise({ nach }) { klang(ZWEI && /^(kessel|alm|glas|kueste)$/.test(nach) ? "gondel" : nach === "rutsche" ? "rutsche" : "reise", { laut: .9, rang: 6 }); }, reittier({ an }) { reitet = !!an; klang(an ? "schnecke" : "zu", { laut: .8, rang: 4 }); },
};
let DINGE = null; import("./sachen.js").then((m) => { DINGE = m.DINGE; }).catch(() => {});
for (const n in HOERT) bus.hoere(n, (d) => { if (laeuft()) HOERT[n](d || {}); else if (n === "reittier") reitet = !!d?.an; });

// ---------- Je Bild ----------
let kampfZeit = 0, ruheZeit = 9, gegendNeu = null, gegendSeit = 0, gegendIst = null, takt = 0, weg = 0, fuss = 0, hx = null, hz = 0, wacheT = -1, wacheS = 0;
function wache(dt) {                                                             // Safari meldet nach Anrufen manchmal „running“, die Uhr steht aber
  if (ctx.currentTime !== wacheT) { wacheT = ctx.currentTime; wacheS = 0; return; }
  if ((wacheS += dt) > 1.5) { wacheS = -4; const c = ctx; c.suspend().then(() => c.resume()).catch(() => {}); }
}
function musikWaehlen(dt, R) {
  if (!R || !R.held) { lied(DAHEIM, 2.5); return; }
  const K = R.kampf || {}, h = R.held; let boss = false;
  if (K.imKampf) for (const w of K.wesen || []) if (w.boss && w.seite === "grau" && (w.zustand === "kaempft" || w.zustand === "jagt")) { boss = true; break; }
  if (K.imKampf) { kampfZeit += dt; ruheZeit = 0; } else { ruheZeit += dt; if (ruheZeit > 2.5) kampfZeit = 0; }
  const g = gegendName(h.x, h.z); if (g !== gegendNeu) { gegendNeu = g; gegendSeit = 0; } else gegendSeit += dt;
  if (!gegendIst || gegendSeit > 1.5) gegendIst = gegendNeu;                     // am Rand nicht hin und her springen
  const kaempft = lauf && (lauf.id === "kampf" || lauf.id === "boss") || wunsch === "kampf" || wunsch === "boss";
  if (boss && kampfZeit > .4) return lied("boss", 1);
  if (kampfZeit > 1.5 && ruheZeit < 2.5) { if (!(wunsch === "boss" && ruheZeit > 0)) lied("kampf", 1.2); return; }
  if (kaempft && ruheZeit < 2.5) return;
  const q39 = R.stand?.quests?.[ZWEI ? "76" : "39"]?.z, imDorf = hypot(h.x, h.z - 98) < 45; if (!imDorf && festAn) festAn = false;
  lied(imDorf && (festAn || q39 === "an" || q39 === "bereit") ? "fest" : LIEDER[gegendIst] ? gegendIst : DAHEIM, kaempft ? 5 : 3.5);
}
function schritte(dt, h) {
  if (hx === null) { hx = h.x; hz = h.z; } const d = hypot(h.x - hx, h.z - hz); hx = h.x; hz = h.z;
  if (d > 3 || d < .0005 || h.zustand === "tot") { if (d > 3) weg = 0; return; }
  weg += d; const v = d / max(dt, .001); if (weg < (reitet ? 2.2 : v > 3 ? 1.15 : .75)) return; weg = 0; fuss++;
  const x = h.x, z = h.z, s = steg(x, z) > -50 ? "holz" : hoehe(x, z) < WASSER - .02 ? "wasser" : hoehe(x, z) < WASSER + .9 || (ZWEI ? gegendIst === "kueste" && kahl(x, z) > .3 : hypot(x + 100, z - 92) < 16) ? "sand" : gegendIst === "muehle" || gegendIst === "keller" || kahl(x, z) > .5 ? "weg" : "gras";
  klang(reitet ? "s-sand" + fuss % 3 : "s-" + s + floor(random() * 3), { laut: (reitet ? .25 : .34) * klemme(.6 + v / 14, .6, 1), tempo: leicht(.09) * (reitet ? .6 : fuss % 2 ? 1 : .95), pan: fuss % 2 ? .08 : -.08, rang: 0 });
}
const bachAbstand = (x, z) => { let d = 99; for (const p of BACH) d = min(d, hypot(p[0] - x, p[1] - z)); return d; };
function langsam(R) {                                                            // viermal je Sekunde: Fülle der Musik, Wind und Wasser
  const S = R?.stand; let n = 0; if (S?.quests) for (const k in S.quests) if (S.quests[k].z === "fertig") n++;
  fuelle = S ? .5 + .5 * min(1, n / GANZ) : .7; const t = jetzt(); if (lauf?.q[1] && t > lauf.t0) lauf.q[1][1].gain.setTargetAtTime(jetztFuelle(), t, .8);
  W.tief.frequency.setTargetAtTime(pausiert ? 900 : R?.held?.zustand === "tot" ? 700 : 18000, t, .25);
  if (blatt && !W.luft && belegt() < STIMMEN - 2) umgebung();
  if (W.luft) { let wi = .05, wa = 0; const h = R?.held; if (h) { const g = gegend(h.x, h.z); wi = .05 + .13 * g[0] + .03 * g[3]; wa = ZWEI ? max(.22 * g[2] * klemme((-52 - h.z) / 40, 0, 1), .14 * klemme(1 - bachAbstand(h.x, h.z) / 16, 0, 1)) : klemme(1 - (hypot(h.x + 138, h.z - 12) - 38) / 34, 0, 1) * .22; if (hypot(h.x, h.z - 98) < 14) wa = max(wa, .12 * (1 - hypot(h.x, h.z - 98) / 14)); } if (pausiert) wi = wa = 0; W.luft.wind.gain.setTargetAtTime(wi, t, .6); W.luft.wasser.gain.setTargetAtTime(wa, t, .6); }
}

// ---------- Aufwachen und Schlafen ----------
let schlaf = 0;
function wecke() {
  if (!will || !ctx || document.hidden) return; clearTimeout(schlaf);
  if (ctx.state !== "running") ctx.resume().catch(() => {});                     // auch „interrupted“ nach Anruf oder Sperre
  W.haupt.gain.cancelScheduledValues(jetzt()); W.haupt.gain.setTargetAtTime(.9, jetzt(), .06);
}
function starten() {
  const Kontext = globalThis.AudioContext || globalThis.webkitAudioContext; if (!Kontext) return;
  if (!ctx || ctx.state === "closed") { try { ctx = new Kontext({ latencyHint: "interactive" }); aufbauen(); klaengeLaden(); } catch { ctx = null; return; } }
  wecke();
}
export const ton = {
  // muss direkt in einer Berührung gerufen werden
  an() { will = true; starten(); },
  aus() { will = false; if (!ctx) return; W.haupt.gain.setTargetAtTime(0, jetzt(), .05); clearTimeout(schlaf); schlaf = setTimeout(() => { if (!will) ctx.suspend().catch(() => {}); }, 350); },
  musik(an) { wahl.musik = !!an; merke(); if (W) W.musik.gain.setTargetAtTime(an ? .62 : 0, jetzt(), .12); },
  klang(an) { wahl.klang = !!an; merke(); if (W) W.klang.gain.setTargetAtTime(an ? .95 : 0, jetzt(), .05); },
  get wahl() { return { ...wahl }; },
  pause(an) { pausiert = !!an; if (W && laeuft()) { W.musik.gain.setTargetAtTime(!wahl.musik ? 0 : an ? .3 : .62, jetzt(), .2); langsam(REGELN); } },
  update(dt, R) {
    REGELN = R || null; if (!ctx || !will) return; if (ctx.state !== "running") return; wache(dt);
    if (!pausiert) { musikWaehlen(dt, R); if (R?.held) schritte(dt, R.held); } takt -= dt; if (takt <= 0) { takt = .25; langsam(R); }
  },
  // Klang nach Name (ton/plan.js), z. B. tipp, auf, zu, nein, falsch, pilz0 bis pilz3, glocke0 bis glocke2
  spiele(name, werte) { return !!klang(name, { rang: 5, laut: .8, ...werte }); },
  // Ein paar Silben, wenn eine Person spricht. text bestimmt nur die Länge
  sprich(id, text = "") {
    if (!laeuft()) return; if (id && typeof id === "object") id = id.id; const t = jetzt(); if (id === sprichWer && t - sprichZeit < .35) return; sprichWer = id; sprichZeit = t;
    for (const s of [...stimmen]) if (s.silbe) { s.g.gain.setTargetAtTime(0, t, .01); s.q.stop(t + .05); }
    const k = String(id), h = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), [ins, tempo, dt] = SPRACHE[k] || [["fl", "kl", "ge", "br", "ce", "ho"][h % 6], .85 + h % 40 / 100, .14];
    const n = klemme(Math.round(String(text).length / 14) + 2, 3, 7), frage = /\?\s*$/.test(text); let w = t + .02, davor = -1;
    for (let i = 0; i < n; i++) { let j = i === n - 1 ? (frage ? 5 : 4) : floor(random() * 4); if (j === davor) j = (j + 1) % 4; davor = j; if (klang(ins + j, { laut: .34, tempo: tempo * leicht(.025), wann: w, rang: 4, sperre: 0 })) stimmen.at(-1).silbe = 1; w += dt * (.85 + random() * .4) + (random() < .15 ? dt * .7 : 0); }
    ducke(.7, n * dt + .2, .08, .4);
  },
  fest(an = true) { festAn = !!an; },
  // Klang zu einem Bild einer Szene (Stichwort "was" aus szenen.js)
  szene(was) { if (laeuft()) for (const [n, t = 0, laut = 1] of SZENE[was] || []) klang(n, { laut: .85 * laut, wann: jetzt() + t, rang: 7, sperre: 0 }); },
  vorladen(...ids) { for (const id of ids) for (const d of LIEDER[id]?.d || []) hole(d, LIEDER[id].neu || 0).catch(() => {}); },
  get zustand() { return ctx ? ctx.state : "keiner"; }, get stimmen() { return W ? belegt() : 0; }, get lied() { return lauf ? lauf.id : null; }, get bereit() { return !!blatt; },
};
function merke() { try { localStorage.setItem(MERK, JSON.stringify(wahl)); } catch { /* gesperrter Speicher */ } }
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else wecke(); });
  addEventListener("pageshow", () => wecke()); addEventListener("focus", () => wecke());
  for (const e of ["pointerup", "touchend", "keydown"]) document.addEventListener(e, () => { if (will && (!ctx || ctx.state !== "running")) starten(); }, { passive: true, capture: true });
  // Klänge und das erste Lied nach den Figuren holen, der Rest folgt nach dem ersten Ton
  ton.vorrat = () => { ton.vorrat = () => {}; if (!navigator.connection?.saveData) { hole("klaenge").catch(() => {}); if (ZWEI) hole("klaenge2").catch(() => {}); ton.vorladen(DAHEIM); setTimeout(() => ton.vorladen("kampf"), 9000); } };   // ruft spiel.js, sobald die Dorfbewohner da sind
}

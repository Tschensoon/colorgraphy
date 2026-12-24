// Einstieg: Bild, Schleife, Eingabe, Szenen, Qualität. Die Regeln stehen in regeln.js, alles Sichtbare in den Bildmodulen.
import { T, U, bus, farbe, Farbmaske, stimmung, klemme } from "./kern.js";
import { boden, gegend, begehbar, schiebe, weg } from "./karte.js";
import "./fassung.js";
import { GEBIET, ZWEI, FERTIG2, merke } from "./gebiet.js";
import { baueOrte } from "./orte.js";
import { baueWelt } from "./welt.js";
import { baueEffekte } from "./effekte.js";
import { Kamera } from "./kamera.js";
import { Eingabe } from "./eingabe.js";
import { Regeln } from "./regeln.js";
import * as Stand from "./stand.js";
import { SZENEN } from "./szenen.js";
import { PERSONEN } from "./personen.js";
import { baueHeld, vorschau } from "./held.js";
import { baueLeute } from "./leute.js";
import { baueGegner } from "./gegner.js";
import { arbeite } from "./leib.js";
import { bestelleBoss } from "./bosse.js";
import { baueDingeBild } from "./dinge-bild.js";
import { baueZauber } from "./zauber.js";
import { baueProben } from "./proben.js";
import { reittier } from "./reittier.js";
import { lade } from "./netze.js";
import { ton } from "./ton.js";
import { baueOberflaeche } from "./oberflaeche.js";

const { hypot, min, max, abs } = Math, wahlen = new URLSearchParams(location.search), TEST = wahlen.has("test"), VOR = "froebelinchens-world-";
const lies = (n) => { try { return localStorage.getItem(VOR + n); } catch { return null; } }, schreib = (n, w) => { try { localStorage.setItem(VOR + n, w); } catch { /* gesperrter Speicher */ } };
const kurz = { hol(n) { try { const w = sessionStorage.getItem(VOR + n); sessionStorage.removeItem(VOR + n); return w; } catch { return null; } }, leg(n, w) { try { sessionStorage.setItem(VOR + n, w); return true; } catch { return false; } } };
const BUEHNE = { x: 6.5, z: 101 };
const atem = () => new Promise((f) => setTimeout(f, 0));

// ---------- Aufbau ----------
const leinwand = document.getElementById("bild");
const renderer = new T.WebGLRenderer({ canvas: leinwand, antialias: false, alpha: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: TEST });
renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false; renderer.debug.checkShaderErrors = TEST;
const szene = new T.Scene(), kamera = new T.PerspectiveCamera(56, 1, .3, 700), q = { deko: 1, handy: true }; szene.add(kamera);
const maske = new Farbmaske(), sp = { zustand: "spiel", pos: new T.Vector3(0, boden(0, 98), 98), vel: new T.Vector3(), rausch: 0, tempo: 0 }, kam = new Kamera(kamera);
let orte = null, welt = null, effekte = null, ui = null, R = null, platz = -1, held = null, leute = null, gegner = null, dinge = null, zauber = null, menueR = null;

// ---------- Qualität ----------
// Stufen der Reihe nach: erst Bildpunkte, dann Pflanzen, dann Leuchten.
const PR = min(devicePixelRatio || 1, 2.25);
const STUFEN = [[PR, 1, true], [min(PR, 2), 1, true], [min(PR, 1.75), 1, true], [min(PR, 1.5), 1, true], [min(PR, 1.25), .85, true], [min(PR, 1.25), .6, true], [min(PR, 1.15), .4, true], [min(PR, 1.15), .35, false], [1, .2, false]];
const startStufe = max(0, (parseInt(lies("bildstufe3"), 10) || 0) - 1);
let stufe = 0, guete = "auto", breite = 0, hoch = 0, pr = PR, sparen = 1;
function setzeDeko() { const d = STUFEN[stufe][1]; q.deko = d; welt?.setDeko(d); orte?.deko(d); zauber?.deko(max(.25, d)); }
function setzeStufe(i) { stufe = klemme(i, 0, STUFEN.length - 1); const [p, , b] = STUFEN[stufe]; setzeDeko(); effekte.setBloom(b); if (p !== pr) { pr = p; groesse(true); } }
// Budget: Wird ein Bild zu schwer, wächst die Wiese ein wenig lichter, bis es wieder passt. Über 172.000 Dreiecken sofort, sonst in Ruhe. Szenen beginnen schon ausgedünnt, weil jeder Schnitt ein ganz neues Bild bringt
let budgetUhr = 0, imFilm = false;
function setzeDichte(s) { if (s === sparen) return; sparen = s; welt.setDichte(s); leute.knapp(s < .8); }
function budget(dt) {
  if (!!film !== imFilm) { imFilm = !!film; if (imFilm) setzeDichte(min(sparen, .6)); }
  budgetUhr += dt; const n = renderer.info.render.triangles; if (budgetUhr < (n > 172000 ? .03 : .3)) return; budgetUhr = 0;
  setzeDichte(n > 168000 ? max(film ? .3 : .45, sparen - max(.1, (n - 162000) / 45000)) : n < 146000 ? min(film ? .6 : 1, sparen + .05) : sparen);
}
function groesse(erzwingen) {
  const b = leinwand.clientWidth || innerWidth, h = leinwand.clientHeight || innerHeight; if (!erzwingen && b === breite && h === hoch) return;
  breite = b; hoch = h; renderer.setPixelRatio(pr); renderer.setSize(b, h, false); effekte?.groesse(b, h, pr); welt?.groesse(h * pr); kamera.aspect = b / h; kamera.updateProjectionMatrix();
}
// Schaut auf je 30 Bilder und zählt die langsamen; ein einzelner Ladehänger zählt nicht. Gleichmäßige 30 Bilder je Sekunde heißen entweder Stromsparmodus oder zu viel Arbeit:
// kurz nichts zeichnen (das letzte Bild bleibt stehen) und schauen, ob der Bildschirm dann schneller taktet.
const ZIEL = 11, mess = { n: 0, summe: 0, takt: 0, schonung: 3, still: 0, leer: [], spar: false, lang: 0, ruhig: 0, beste: 0, hoch: 2 };
function messen(dt) {
  if (mess.still) { if (--mess.still < 6) mess.leer.push(dt); if (mess.still) return true; const m = mess.leer.sort((a, b) => a - b)[2]; mess.leer.length = 0; mess.schonung = .3; if (m > .026) mess.spar = true; else runter(2); return false; }
  if (guete !== "auto" || (mess.schonung -= dt) > 0) return false; mess.n++; mess.summe += dt; if (dt > .0195) mess.lang++; if (abs(dt - 1 / 30) < .0035) mess.takt++; if (mess.n < 30) return false;
  const m = mess.summe / mess.n, takt30 = mess.takt >= 25, lang = mess.lang; mess.lang = mess.n = mess.summe = mess.takt = 0;
  if (takt30) { if (!mess.spar && stufe < STUFEN.length - 1) mess.still = 10; return false; }
  mess.spar = false; if (lang >= 10) { runter(lang > 20 && m > .026 ? 2 : 1); return false; }
  // Eine halbe Minute ruhig: wieder eine Stufe schöner, höchstens zweimal
  mess.ruhig = lang > 2 ? 0 : mess.ruhig + 1; if (mess.ruhig > 60 && mess.hoch > 0 && stufe > mess.beste) { mess.hoch--; mess.ruhig = 0; setzeStufe(stufe - 1); mess.schonung = 1; } return false;
}
function runter(n) { if (stufe >= STUFEN.length - 1) return; setzeStufe(stufe + n); schreib("bildstufe3", stufe); mess.schonung = .4; mess.ruhig = 0; }
// Hinter der Blende: Stufen der Reihe nach zeichnen und auf die Grafikkarte warten, bis eine schnell genug ist
function eichen() {
  if (guete !== "auto") return; const gl = renderer.getContext(), p = new Uint8Array(4), ende = performance.now() + 1500;
  const bild = () => { effekte.zeichne(0, sp); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); };
  for (let s = startStufe; s < STUFEN.length; s++) { setzeStufe(s); schritt(.001); mess.beste = s; bild(); bild(); const t = performance.now(); for (let i = 0; i < 4; i++) bild(); if ((performance.now() - t) / 4 <= ZIEL || performance.now() > ende) return; }
}
function setzeGuete(w) { guete = w === "schoen" || w === "sparsam" ? w : "auto"; schreib("qualitaet", guete); mess.n = mess.summe = mess.takt = mess.still = mess.leer.length = 0; mess.schonung = 2; mess.spar = false; setzeStufe(guete === "sparsam" ? 6 : guete === "auto" ? startStufe : 0); }

// ---------- Szenen, Gespräche, Ballonfahrt ----------
const STELLEN = [[1, .75, 0], [1, .2, .5], [1, 1.6, .6], [-1, .75, .8], [-1, .2, 1], [-1, 1.6, 1.1], [1, -.5, 1.4], [-1, -.5, 1.6]], PROBE = { x: 0, z: 0 };   // Seite, Stück nach hinten, Abschlag
const reihe = []; let film = null, rede = null, fahrt = null, pausiert = false;
const HIN = { hoehen: "hoehen", dorf: "dorf", stegheim: "stegheim" };
function naechsterSchnitt() {
  film.i++; const s = film.sz.schnitte[film.i]; if (!s) return filmAus(); film.t = 0; film.s = s;
  if (film.i) { kam.k.position.set(s.kamera.x, s.kamera.y, s.kamera.z); } kam.schau(s.kamera, s.blick, film.i ? .01 : .9);
  if (s.was === "feuerwerk") zauber.feuerwerk(0, 88, 7); if (/blumen-auf|funken-regnen|funken-steigen|herzbaum-funkelt/.test(s.was)) bus.sende("farbe", { x: s.blick.x, z: s.blick.z, r: 16 });
  if (s.was === "sack-glitzert") { const d = R.dinge.find((d) => d.id === "mehlsack"); if (d) { d.da = true; d.benutzt = false; } }
  filmRede(s.blase?.wer, s.kamera); leute.fest(s.was === "feuerwerk"); ui.szene(true, s.blase || null); ton.szene?.(s.was); bus.sende("szenenbild", { was: s.was, szene: film.sz.id }); if (s.blase) ton.sprich(s.blase.wer, s.blase.text);
}
// Wer in der Szene spricht, blickt zur Kamera
let sprecher = null; function filmRede(id, ort) { if (sprecher) leute.rede(sprecher, false); sprecher = id && leute.personen.has(id) ? id : null; if (sprecher) leute.rede(sprecher, true, ort); }
function filmAus() { film = null; bus.sende("szenenbild", { was: null, szene: null }); held.puppe.gruppe.visible = true; filmRede(null); leute.fest(false); R.quests.frisch(); ui.szene(false); kam.frei(); }
// Funken, die in Szenen fliegen: [von, nach], Höhen über dem Dorfplatz
const FLUG = { "funke-in-quelle": [[5, 8.5, 90], [0, 2.1, 98], 1], "funke-fliegt-fort": [[0, 3, 95], [7, 17, 66], 1.3], "funke-ueber-berge": [[24, 27, -136], [44, 47, -196], 1.6] };
function filmFunken() {
  const s = film.s, t = film.t / s.dauer, f = FLUG[s.was], y = boden(0, 92), b = s.blick;
  if (f) { const [v, n, gr] = f, k = min(1, t * 1.15), e = k * k * (3 - 2 * k), w = Math.sin(film.t * 5) * .5 * gr * (1 - k); zauber.funke(v[0] + (n[0] - v[0]) * e + w, y + v[1] + (n[1] - v[1]) * e + w * .6, v[2] + (n[2] - v[2]) * e, gr); }
  else if (s.was === "funken-steigen") zauber.funken(2, b.x, boden(b.x, b.z) + 6, b.z, 9, 6, .9, 2.4); else if (s.was === "funken-regnen-aufs-dorf") zauber.funken(3, 0, y + 15, 88, 18, -3.4, .8, 3.2); else if (s.was === "sack-glitzert") { if (film.t % .2 < .03) zauber.funken(1, b.x, b.y, b.z, .7, .9, .4, 1.2); }
}
// Steht der Held zwischen Kamera und Geschehen, macht er kurz Platz
function imWeg() { const { kamera: k, blick: b } = film.s, h = R.held, dx = b.x - k.x, dz = b.z - k.z, t = klemme(((h.x - k.x) * dx + (h.z - k.z) * dz) / (dx * dx + dz * dz || 1), 0, 1); return hypot(k.x + dx * t - h.x, k.z + dz * t - h.z) < (h.reitet ? 2.2 : 1.3); }
// Das Fest der Lichter ist abends: Solange es läuft, wird es rund ums Dorf dunkel
let abend = 0; const ABEND = [.34, 0, 0, .66], MISCH = [0, 0, 0, 0];
function abendlich(dt, g) {
  const q = R?.quests.status(39), nach = film?.sz.id === "ueber-die-berge" || reihe.includes("ueber-die-berge"), an = q === "an" || q === "bereit" || nach; if (R) R.quests.nachfest = nach; abend = klemme(abend + (an ? dt : -dt) / 5, 0, 1);
  const k = abend * klemme((100 - hypot(sp.pos.x, sp.pos.z - 98)) / 45, 0, 1); if (k <= 0) return g; for (let i = 0; i < 4; i++) MISCH[i] = g[i] + (ABEND[i] - g[i]) * k; return MISCH;
}
function filmAn(id) { const sz = SZENEN.find((s) => s.id === id); if (!sz) return; film = { sz, i: -1, t: 0 }; daumen.los(); naechsterSchnitt(); }
function redeAn(id) {
  rede = id; leute.rede(id, true); let p = leute.kopf(id); const h = R.held; daumen.los(); if (!p) return;
  if (hypot(p.x - h.x, p.z - h.z) > 14) { let b = null; for (const q of R.dinge) if (q.art === "ballon" && hypot(q.x - h.x, q.z - h.z) < 8) b = q; p = b ? { x: b.x, y: boden(b.x, b.z) + 1.5, z: b.z } : { x: h.x, y: boden(h.x, h.z) + 1.5, z: h.z - .1 }; }   // spricht aus der Ferne (Jensfant am Ballon)
  // seitlich zur Linie zwischen beiden, möglichst von Süden: so zeigen beide ihr Gesicht im Profil
  const dx = p.x - h.x, dz = p.z - h.z, d = hypot(dx, dz) || 1; let nx = -dz / d, nz = dx / d; if (nz < -.12 || abs(nz) <= .12 && nx < 0) { nx = -nx; nz = -nz; }
  // dazu ein Stück hinter die eigene Figur: im Hochformat passen beide sonst nicht ins Bild
  // steht dort etwas im Weg (Brunnen, Haus), nimmt sie die freieste andere Seite
  const w = 5.6 + min(3, d) * .55 + (h.reitet ? 1.1 : 0), mx = (p.x + h.x) / 2, mz = (p.z + h.z) / 2, y = max(boden(h.x, h.z), p.y - 1.5); let kx = 0, kz = 0, best = 1e9;
  for (const [s, r, g] of STELLEN) {
    const vx = nx * s - dx / d * r, vz = nz * s - dz / d * r + .2, l = hypot(vx, vz) || 1; let zu = g; for (let t = 1; t > .3; t -= .1) { PROBE.x = mx + vx / l * w * t; PROBE.z = mz + vz / l * w * t; if (schiebe(PROBE, .45)) zu += t > .85 ? 2 : 1; }
    if (zu < best) { best = zu; kx = mx + vx / l * w; kz = mz + vz / l * w; }
  }
  kam.schau({ x: kx, y: max(y + 2.1, boden(kx, kz) + 1.2), z: kz }, { x: mx, y: y + .55, z: mz }, .55); document.getElementById("ui").classList.toggle("vonrechts", (p.z - mz) * (mx - kx) - (p.x - mx) * (mz - kz) > 0);   // Zipfel der Blase zeigt zur sprechenden Person
}
function redeAus() { if (!rede) return; leute.rede(rede, false); rede = null; kam.frei(); }
// Fahrzeuge der Ortsmodule: { sitz, reise(nach, dauer) → Sekunden oder 0 }. Das erste, das die Strecke kennt, fährt.
function fahrzeug(nach, dauer) { if (!ZWEI) { const b = orte.hoehen?.ballon, s = b?.reise(HIN[nach] || nach, dauer); return s ? { b, t: 0, dauer: s } : null; } for (const o of Object.values(orte)) for (const n of ["ballon", "gondel"]) { const b = o?.[n], s = b?.reise?.(nach, dauer); if (s) return { b, t: 0, dauer: s }; } return null; }
function reiseAn(nach, gebiet) {
  if (gebiet && gebiet !== GEBIET) { if (gebiet === 2 && !FERTIG2 || fahrt) return; if (!ZWEI && orte.hoehen?.ballon) orte.hoehen.ballon.STATIONEN.ueberberg = { x: 128, z: -36 }; }   // hinter dem Bergkamm
  const f = fahrzeug(nach, gebiet ? 8 : 7); if (!f) { if (gebiet) angekommen(gebiet); return; } f.gebiet = gebiet !== GEBIET && gebiet; fahrt = f; daumen.los(); ui.szene(true, null);
}

// ---------- Gebietswechsel ----------
const ANKUNFT = { 1: { x: 112, z: 13 }, 2: { x: 18, z: 119 } }, KEIN_PLATZ = "Der Browser lässt nichts speichern. So geht die Reise leider nicht.";
const angekommen = (g) => { if (g === 2) R.quests.melde("reise", "ueberberg"); wechsle(g); };
/** Sichert den Stand im anderen Gebiet und lädt neu. Lässt sich nichts ablegen, bleibt man hier. */
function wechsle(g) {
  if (!R || platz < 0 || g === GEBIET || g === 2 && !FERTIG2) return false; const s = JSON.parse(JSON.stringify(R.stand)), tage = s.merk.tage ||= {};
  tage[GEBIET] = s.tag; s.tag = tage[g] || {}; delete tage[g]; s.gebiet = g; s.pos = { ...ANKUNFT[g] };   // Tagesaufträge hat jedes Gebiet für sich
  if (!Stand.speichere(platz, s) || !merke(g)) { Stand.speichere(platz, R.stand); bus.sende("meldung", { text: KEIN_PLATZ, symbol: "ballon" }); return false; }
  neuLaden(platz); return true;
}
function neuLaden(nr) { kurz.leg("start", String(nr)); platz = -1; ui.schwarz?.(true); setTimeout(() => location.reload(), 380); }
const ruht = () => !!(film || rede || fahrt || pausiert || spiegel || ui?.offen || !R);

// ---------- Eingabe ----------
const lauf = { x: 0, z: 0 }, still = { x: 0, z: 0 }, P = new T.Vector3();
const daumen = new Eingabe(leinwand, { an: () => !!R && !rede && !fahrt && !pausiert && !spiegel && !ui.offen, tipp });
function aufBild(x, y, z, aus) { P.set(x, y, z).project(kamera); aus.x = (P.x * .5 + .5) * breite; aus.y = (.5 - P.y * .5) * hoch; aus.vorn = P.z < 1 && P.z > -1; return aus; }
const A = {}, B = {};
function getroffen(px, py) {
  let best = null, wert = 1; const pruefe = (o, x, z, h, vorrang = 0) => {
    if (hypot(x - R.held.x, z - R.held.z) > 32) return; const y = boden(x, z); aufBild(x, y, z, A); if (!A.vorn) return; aufBild(x, y + h, z, B); if (!B.vorn) return;
    const g = max(1, A.y - B.y), t = klemme((A.y - py) / g, 0, 1), d = hypot(px - (A.x + (B.x - A.x) * t), py - (A.y + (B.y - A.y) * t)) / max(30, g * .38) - vorrang; if (d < wert) { wert = d; best = o; }
  };
  for (const w of R.kampf.wesen) if (w.seite === "grau" && w.zustand !== "weg" && w.zustand !== "bunt") pruefe(w, w.x, w.z, w.hoehe || 1.4, R.kampf.imKampf ? .3 : 0);
  for (const p of R.quests.personen()) if (p.da) pruefe(p, p.x, p.z, 1.9, .1);
  for (const d of R.dinge) if (R.benutzbar(d)) pruefe(d, d.x, d.z, 1, .15);
  return best;
}
const strahl = new T.Raycaster(), zeiger = new T.Vector2();
function amBoden(px, py) { zeiger.set(px / breite * 2 - 1, 1 - py / hoch * 2); strahl.setFromCamera(zeiger, kamera); const o = strahl.ray.origin, d = strahl.ray.direction; if (d.y > -.02) return null; for (let t = 2; t < 40; t += .35) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y <= boden(x, z)) return { x, z }; } return null; }
function tipp(px, py) {
  if (film) { if (film.t > .5 || film.i) naechsterSchnitt(); return; } if (!R || ruht()) return;
  if (R.berufe.angeln.aktiv) { R.berufe.angeln.tipp(); return; }
  const w = getroffen(px, py); if (w) { if (w.art && R.dinge.includes(w)) zauber.markiere(w); if (R.tippe(w) !== false) ton.spiele("tipp"); return; }
  if (R.kampf.imKampf) return; const o = amBoden(px, py); if (o && begehbar(o.x, o.z) && hypot(o.x - R.held.x, o.z - R.held.z) < 24) { R.kampf.laufe(o, .3); zauber.tipp(o.x, o.z); }
}

// ---------- Was die Oberfläche auslösen darf ----------
let auswahl = null, spiegel = false, spurZeit = 0, spurTakt = 0, spurWeg = null; const GOLD = farbe("#ffd860"), schau = new Map();
const tun = {
  start(nr, id) { if (startet) return startet; ton.an(); if (id) { Stand.loesche(nr); Stand.speichere(nr, Stand.neu(id)); } return starte(nr); },
  waehleHeld(id) { for (const v of schau.values()) v.gruppe.visible = false; auswahl = id || null; if (!id) return; let v = schau.get(id); if (!v) { v = vorschau(id); schau.set(id, v); szene.add(v.gruppe); v.gruppe.position.set(BUEHNE.x, boden(BUEHNE.x, BUEHNE.z), BUEHNE.z); v.gruppe.rotation.y = Math.PI; } v.gruppe.visible = true; Promise.resolve(v.bereit).then(() => { if (auswahl === id) v.spiele("jubeln"); }); },
  pause() { pausiert = !spiegel; daumen.los(); ton.pause(true); sichere(); }, weiter() { pausiert = false; ton.pause(false); vorher = 0; },
  figur(an) {
    if (!R || R.kampf.imKampf && an) return false; if (an === spiegel) return true; spiegel = an; if (!an) { kam.frei(); return true; } pausiert = false;
    const h = R.held, y = boden(h.x, h.z); h.w = h.tw = h.pw = h.aw = Math.PI; kam.schau({ x: h.x + .5, y: y + 1.5, z: h.z + 5.4 }, { x: h.x, y: y - .55, z: h.z }, .5); return true;
  },
  zumTitel() { sichere(); location.reload(); },
  faehigkeit: (id) => (R && !ruht() ? R.wirke(id) : false), trank: (id) => (R && !ruht() ? R.sachen.trinke(id) : false), reiten: () => (R && !ruht() ? R.reite() : false),
  ziehen(e) { if (e.type === "pointerdown") { if (daumen.an() && daumen.finger === null) daumen.runter(e); } else if (e.type === "pointermove") daumen.bewege(e); else daumen.hoch(e, false); },
  spur() { const z = R?.quests.ziel(), h = R?.held; spurWeg = z && weg(h.x, h.z, z.x, z.z); spurZeit = spurWeg?.length ? 3 : 0; }, qualitaet: setzeGuete, ton(w) { ton.musik(w.musik); ton.klang(w.klang); }, haende() {}, zahlen() {},
  reise() {}, gespraech(p) { if (!p) redeAus(); else if (rede !== p) { redeAus(); redeAn(p); } },
  blase(wer, text) { ton.sprich(wer, text); }, szeneWeiter() { if (film) naechsterSchnitt(); },
  klang(n) { ton.spiele(n === "kauf" ? "knoepfe0" : n === "anlegen" ? "auf" : n); }, beruehrt() { ton.an(); },
};
// Goldene Funken zeigen drei Sekunden lang den Weg zum Ziel
function spurSchritt(dt) { if (spurZeit <= 0) return; spurZeit -= dt; if ((spurTakt -= dt) > 0) return; spurTakt = .28; const w = spurWeg, h = R.held; let l = 0, x = h.x, y = h.z; const soll = 2 + (3 - spurZeit) * 5; for (const p of w) { const a = p.x ?? p[0], b = p.z ?? p[1], d = hypot(a - x, b - y); if (l + d >= soll) { const t = (soll - l) / d; zauber.tipp(x + (a - x) * t, y + (b - y) * t, GOLD); return; } l += d; x = a; y = b; } }

// ---------- Start ----------
const uebersetze = () => Promise.race([renderer.compileAsync(szene, kamera).catch(() => {}), new Promise((f) => setTimeout(f, 9000))]);
// Zeichnet jede Mischung aus Shader und Zustand und jedes Netz einmal hinter der Blende: Metal baut seine Zeichenvorgaben erst beim ersten Aufruf, und die Netze ferner Orte liegen dann schon auf der Grafikkarte
function vorzeichnen() {
  const da = new Map(), alt = [], setz = (o, k, w) => { if (o[k] === w) return; alt.push([o, k, o[k]]); o[k] = w; };
  szene.traverse((o) => { const m = o.material, p = m && o.geometry && renderer.properties.get(m).currentProgram; if (p) da.set([p.id, m.blending, m.blendSrc, m.blendDst, m.side, m.depthWrite, m.depthTest, m.colorWrite].join(), o).set(o.geometry, o); });
  for (const o of new Set(da.values())) { for (let q = o; q; q = q.parent) setz(q, "visible", true); setz(o, "frustumCulled", false); if (o.geometry.isInstancedBufferGeometry && !(o.geometry.instanceCount > 0)) setz(o.geometry, "instanceCount", 1); }
  renderer.info.reset(); effekte.zeichne(0, sp); for (const [o, k, w] of alt.reverse()) o[k] = w;
}
// Im Menü schon die Figuren des Dorfs holen, danach erst Klänge und Musik
async function vorrat() { const f = GEBIET === 1 ? ["giraffe", "anke", "anja", "panda", "baer", "koala", "leo", "hase"] : []; await Promise.all([0, 1, 2].map(async () => { while (f.length) await lade(f.shift()).catch(() => {}); })); ton.vorrat?.(); }
// Ein Start zur Zeit. Geht er schief oder hängt das Netz, kommt statt der schwarzen Blende eine Meldung mit „Noch mal“
let startet = null;
function starte(nr) {
  if (startet) return startet; const nochmal = () => { if (kurz.hol("fehlstart") !== String(nr)) { kurz.leg("fehlstart", String(nr)); kurz.leg("start", String(nr)); } location.reload(); };   // beim zweiten Fehler geht es zum Titel
  const uhr = setTimeout(() => window.ladefehler?.("Die Verbindung ist gerade langsam. Es geht gleich weiter.", nochmal), 12000);
  return startet = beginne(nr).then((ok) => { if (R) kurz.hol("fehlstart"); window.ladefehler?.weg(); return ok; }, (e) => { console.error(e); R = null; window.ladefehler?.("Der Start hat nicht geklappt. Dein Spielstand ist sicher.", nochmal); return false; }).finally(() => { clearTimeout(uhr); startet = null; });
}
async function beginne(nr) {
  const s = Stand.lade(nr); if (!s) return false;
  if (s.gebiet !== GEBIET) {                                                       // der Stand spielt im anderen Gebiet: einmal neu laden
    if (R) sichere(); if (kurz.hol("wechsel") !== String(s.gebiet) && merke(s.gebiet)) { kurz.leg("wechsel", String(s.gebiet)); neuLaden(nr); return true; }
    bus.sende("meldung", { text: KEIN_PLATZ, symbol: "ballon" }); ui.titel?.(); return false;
  }
  kurz.hol("wechsel");
  if (R) { if (nr === platz) platz = -1; else sichere(); if (kurz.leg("start", String(nr))) location.reload(); return true; }
  await ui?.schwarz?.(true); await atem(); platz = nr; menueR?.ende(); menueR = null; schreib("zuletzt", nr); wache();
  const neu = new Regeln(s); held = baueHeld(szene, neu); leute = baueLeute(szene, neu); gegner = baueGegner(szene, neu); dinge = baueDingeBild(szene, neu); zauber = baueZauber(szene, neu, kamera); setzeDeko();
  maske.leeren(); for (const [x, z, r] of neu.quests.flaechen()) maske.male(x, z, r); kam.setze(neu.held.x, neu.held.z);
  await Promise.all([held.bereit, leute.bereit(26).catch((e) => console.error(e)), baueProben(szene, s.held, s.reittiere)]); await held.vorab?.(neu); await atem(); R = neu; bossVoraus(); arbeite(200); if (ZWEI && !s.merk.ankunft) { s.merk.ankunft = true; reihe.push("ankunft"); }
  held.update(.016, R); kam.update(.016, R.held, null, false, still); sp.pos.set(R.held.x, boden(R.held.x, R.held.z), R.held.z); orte.update(.016, R, kamera);
  await uebersetze(); vorzeichnen(); eichen(); weg(0, 90, 90, -146); schritt(.016); mess.schonung = 3; vorher = 0;
  tun.waehleHeld(null); if (ui.sicht !== "spiel") ui.spiel(nr); ui.schwarz?.(false); setTimeout(merkeZwei, 8000);
  if (wahlen.has("messen") && !messung) import("./messung.js").then((m) => { messung = m.baueMessung({ renderer, effekte, szene, hand, schritt, setzeStufe, stand: () => ({ stufe }), zeichne: () => { renderer.info.reset(); effekte.zeichne(0, sp); } }); });
  return true;
}
// Netze der Bosse rechnen nebenbei, sobald ihre Quest läuft
const BOSSQUEST = [];
function bossVoraus() { for (const w of R.kampf.wesen) if (w.boss && w.zustand !== "weg" && !BOSSQUEST.includes(w.art)) { BOSSQUEST.push(w.art); bestelleBoss(w.art); } }
bus.hoere("quest", () => { if (!R) return; bossVoraus(); setTimeout(() => { for (const t of R.stand.reittiere) reittier(t); }, 900); }); bus.hoere("welle", () => { if (R) bossVoraus(); });
bus.hoere("farbe", ({ x, z, r }) => maske.welle(x, z, r));
bus.hoere("szene", ({ id }) => reihe.push(id));
bus.hoere("reise", ({ nach, gebiet }) => reiseAn(nach, gebiet));
bus.hoere("speichern", () => { if (R && platz >= 0) Stand.merke(platz, R.stand); });
bus.hoere("tot", () => { redeAus(); daumen.los(); });
// Ort, Leben und Erfahrung gleicht regeln.js nur alle 20 s ab, darum hier noch einmal
const sichere = () => { if (R && platz >= 0) { const s = R.stand, h = R.held; s.stufe = h.stufe; s.ep = R.kampf.ep; s.leben = Math.round(h.leben); s.pos = { x: Math.round(h.x * 100) / 100, z: Math.round(h.z * 100) / 100 }; Stand.merke(platz, R.stand); Stand.sofort(); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) { sichere(); daumen.los(); } else if (verloren) warteAufBild(); vorher = 0; });
// Seitliches Zurückwischen: Der erste Wisch sichert nur und bleibt hier, ein zweiter gleich danach verlässt das Spiel
let wachtAb = 0; const wache = () => { try { if (!history.state?.fw) history.pushState({ fw: 1 }, ""); } catch { /* egal */ } };
addEventListener("popstate", () => { if (history.state?.fw) return; if (!R) return; sichere(); daumen.los(); wachtAb = performance.now() + 3000; bus.sende("meldung", { text: "Gesichert. Noch mal zurück verlässt das Spiel.", symbol: "funke" }); });
addEventListener("pointerup", () => { if (R && performance.now() > wachtAb) wache(); }, { capture: true, passive: true });   // neu setzen nur bei Berührung, sonst überspringt Safari den Eintrag
// Überberg im Hintergrund für unterwegs merken, sobald es gebraucht wird
const merkeZwei = () => { if (ZWEI || FERTIG2 && R?.quests.status(40) === "fertig") navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ hole: "ueberberg", v: document.querySelector('meta[name="fassung"]')?.content })).catch(() => {}); };
bus.hoere("quest", ({ nr }) => { if (+nr === 40) merkeZwei(); });
addEventListener("pagehide", sichere); addEventListener("pageshow", () => { vorher = 0; });

let verloren = false, notfall = 0;
leinwand.addEventListener("webglcontextlost", (e) => { e.preventDefault(); verloren = true; sichere(); warteAufBild(); });
// Kommt das Bild nicht von selbst zurück, die Seite einmal neu laden; im Hintergrund erst nach der Rückkehr
function warteAufBild() { clearTimeout(notfall); notfall = setTimeout(() => { if (!verloren || document.hidden) return; try { if (sessionStorage.getItem(VOR + "neu") === "1") return; sessionStorage.setItem(VOR + "neu", "1"); if (platz >= 0) sessionStorage.setItem(VOR + "start", platz); } catch { return; } location.reload(); }, 4000); }
leinwand.addEventListener("webglcontextrestored", () => { clearTimeout(notfall); verloren = false; vorher = 0; maske.tex.needsUpdate = true; mess.schonung = 3; groesse(true); });

// ---------- Schleife ----------
let stopp = 0, uhr = 0, zog = false; const tempo = { x: 0, z: 0 }, davor = { x: 0, z: 0 };
function schritt(dt) {
  uhr += dt; U.uZeit.value = uhr % 5400;
  if (!R) { // Menü: die Kamera zieht langsam über den Dorfplatz
    const w = Math.sin(uhr * .06) * .5; sp.pos.set(0, boden(0, 92), 92); kamera.position.set(Math.sin(w) * 13, boden(0, 98) + 5.2 + .4 * Math.sin(uhr * .17), 92 + Math.cos(w) * 15); kamera.lookAt(0, boden(0, 92) + 2.6, 86);
    if (auswahl) { const y = boden(BUEHNE.x, BUEHNE.z); schau.get(auswahl).update(dt); kamera.position.set(BUEHNE.x + .5, y + 1.7, BUEHNE.z + 5.6); kamera.lookAt(BUEHNE.x, y + .55, BUEHNE.z); } kamera.updateMatrixWorld();
  } else {
    if (!film && !fahrt && reihe.length && !ruht()) filmAn(reihe.shift());
    if (film) { film.t += dt; if (film.t >= film.s.dauer) naechsterSchnitt(); }
    const steht = ruht(), h = R.held; stopp = max(stopp - dt, zauber.halt());
    daumen.richtung(kam.dreh, lauf); if (!steht && R.berufe.angeln.aktiv && hypot(lauf.x, lauf.z) > .3) R.berufe.angeln.abbruch();
    if (!steht && stopp <= 0) R.schritt(dt, lauf); else if (steht) h.tempoIst = 0;
    if (pausiert) { sp.zustand = "pause"; } else sp.zustand = "spiel";
    held.update(dt, R); if (film) { filmFunken(); held.puppe.gruppe.visible = !imWeg(); }
    if (fahrt) { const s = fahrt.b.sitz; fahrt.t += dt; held.puppe.G?.gruppe.position.copy(s); sp.pos.copy(s); if (fahrt.t >= fahrt.dauer) { const g = fahrt.gebiet; fahrt = null; ui.szene(false); if (g) angekommen(g); else kam.setze(h.x, h.z); } }
    else if (film) sp.pos.set(film.s.blick.x, boden(film.s.blick.x, film.s.blick.z), film.s.blick.z);   // Licht und Bäume richten sich nach dem Schauplatz
    else sp.pos.set(h.x, boden(h.x, h.z), h.z);
    const wx = (h.x - davor.x) / dt, wz = (h.z - davor.z) / dt; davor.x = h.x; davor.z = h.z; const sprung = hypot(wx, wz) > 40; tempo.x = sprung ? 0 : wx; tempo.z = sprung ? 0 : wz; if (sprung && !fahrt) kam.setze(h.x, h.z);
    if (fahrt) { const s = sp.pos; kamera.position.set(s.x + 5, s.y + 4.5, s.z + 15); kam.blick.set(s.x, s.y + 2.2, s.z); kamera.lookAt(kam.blick); kamera.updateMatrixWorld(); }
    else { kam.update(dt, h, R.kampf.ziel, R.kampf.imKampf, tempo); const r = zauber.wackeln(); if (r && !film && !rede) { kamera.position.x += r.x; kamera.position.y += r.y; kamera.position.z += r.z; kamera.rotateZ(r.r); kamera.updateMatrixWorld(); } }
    if (daumen.zieht !== zog || zog) { zog = daumen.zieht; ui.ring?.(daumen.anker, daumen.ort, zog); } spurSchritt(dt);
    leute.update(dt, R, kamera); gegner.update(dt, R, kamera); dinge.update(dt, R, kamera); zauber.update(dt);
  }
  const g = gegend(sp.pos.x, sp.pos.z); stimmung(abendlich(dt, g)); maske.update(dt); U.uKraft.value = 1; welt.update(dt, sp.pos, kamera, g); orte.update(dt, R || menueR, kamera); if (fahrt) held.puppe.G?.gruppe.position.copy(fahrt.b.sitz);
  ui?.update(dt, R, kamera); ton.update(dt, R);
  if (!verloren) { renderer.info.reset(); effekte.zeichne(dt, sp); if (R) budget(dt); }
}
let messung = null, vorher = 0, pauseBild = 0, takt = 1 / 60; const hand = { halt: false };
function bild(jetzt) {
  requestAnimationFrame(bild); if (hand.halt) { vorher = 0; return; } const roh = vorher ? (jetzt - vorher) / 1000 : 1 / 60; vorher = jetzt; if (document.hidden) return;
  if (pausiert && (pauseBild = (pauseBild + 1) % 3)) return; if (!pausiert && roh < .25 && messen(roh)) return; const an = messung && performance.now();
  if (abs(roh - takt) < .003) takt += (roh - takt) * .1; else takt = roh;                // Zeitstempel schwanken: glätten, echte Aussetzer übernehmen
  schritt(min(pausiert ? takt * 3 : takt, .05)); messung?.bild(performance.now() - an);
}

// ---------- Los ----------
const fortschritt = (v) => { const e = document.getElementById("ladebalken"); if (e) e.style.transform = `scaleX(${v})`; };
async function los() {
  groesse(true); fortschritt(.08); const nachher = ZWEI && Promise.all([import("./gegner2.js"), import("./bosse2.js")]); if (nachher) nachher.catch(() => {}); await atem(); let n = 0; orte = await baueOrte(szene, q, async () => { fortschritt(.08 + .11 * ++n); await atem(); });
  await nachher; welt = baueWelt(szene, q); for (const id in PERSONEN) { const p = PERSONEN[id]; if (p.x !== undefined) welt.raeume(p.x, p.z + .8, 3.6); } fortschritt(.8); await atem(); effekte = baueEffekte(renderer, szene, kamera); groesse(true);
  const alle = Stand.plaetze(), zuletzt = alle.findIndex(Boolean); menueR = new Regeln((zuletzt >= 0 && Stand.lade(zuletzt)) || Stand.neu("giraffe")); maske.male(0, 92, 26);
  setzeGuete(lies("qualitaet") || "auto"); ui = baueOberflaeche(null, tun); await uebersetze(); fortschritt(1); schritt(.016);
  document.documentElement.classList.add("bereit"); requestAnimationFrame(bild); vorrat(); try { sessionStorage.removeItem(VOR + "neu"); } catch { /* egal */ }
  const nr = parseInt(kurz.hol("start"), 10); if (nr >= 0 && Stand.lade(nr)) { ton.an(); await starte(nr); }
  else if (TEST && ZWEI && wahlen.get("gebiet") === "2") await window.FW.zuGebiet2({ held: wahlen.get("held") || undefined, bis: +wahlen.get("bis") || undefined });
}
new ResizeObserver(() => groesse()).observe(leinwand); addEventListener("orientationchange", () => setTimeout(groesse, 250));
if (TEST) window.FW = { get R() { return R; }, get ui() { return ui; }, get welt() { return welt; }, get orte() { return orte; }, get gegner() { return gegner; }, get leute() { return leute; }, get held() { return held; }, get zauber() { return zauber; }, get dinge() { return dinge; }, get effekte() { return effekte; }, get film() { return film; }, get rede() { return rede; }, bus, kam, kamera, szene, renderer, U, maske, daumen, schritt, starte, tun, Stand, hand, setzeStufe, tipp, get stufe() { return stufe; }, aufBild };
// Nur zum Testen: Stand mit fertigen Quests bis Nummer bis, passender Stufe und Ausrüstung, dann nach Überberg. { held, bis, platz, stufe }
if (TEST) window.FW.zuGebiet2 = async ({ held: id = "giraffe", bis = 42, platz: nr, stufe } = {}) => {
  if (!FERTIG2) throw new Error("Überberg braucht ?g2=1"); const { DINGE, PLAETZE_AN } = await import("./sachen-liste.js"), { QUESTS } = await import("./quests.js"), { HOECHSTSTUFE } = await import("./werte.js");
  if (nr === undefined) { const alle = Stand.plaetze(); nr = [2, 1, 0].find((i) => !alle[i] || alle[i].gebiet === 2); if (nr === undefined) throw new Error("kein freier Platz, bitte { platz } angeben"); }
  const s = Stand.neu(id), L = min(HOECHSTSTUFE, stufe || max(10, QUESTS[bis]?.stufe || 10)), r = new Regeln(s);
  for (let i = 1; i <= bis; i++) { const q = QUESTS[i]; if (!q) continue; s.quests[i] = { z: "fertig", n: q.ziele.map((z) => z.n), d: {} }; for (const f of [...(q.beiAnnahme || []), ...(q.lohn.frei || [])]) r.quests.frei(f); }
  r.ende(); if (bis === 42) s.quests[43] = { z: "bereit", n: [1], d: {} }; s.merk.ueberberg = true;
  const wert = (d) => Object.values(d.werte || {}).reduce((a, w) => a + (w < 1 ? w * 200 : w), 0);
  for (const pl of PLAETZE_AN) { let b = null; for (const k in DINGE) { const d = DINGE[k]; if (d.platz === pl && (d.stufe || 1) <= L && (!d.held || d.held === id) && (!b || wert(d) > wert(DINGE[b]))) b = k; } if (b) s.an[pl] = b; }
  s.gebiet = 2; s.stufe = L; s.ep = 0; s.leben = 9999; s.knoepfe = 1500; s.talente = { 5: 0, 8: 0, 10: 0 }; s.verfolgt = 0; s.pos = { ...ANKUNFT[2] };
  Stand.loesche(nr); Stand.speichere(nr, s); return starte(nr);
};
los().catch((e) => { console.error(e); document.documentElement.classList.add("fehler"); window.ladefehler?.("Das Spiel ließ sich nicht ganz laden. Prüf deine Verbindung und versuch es noch einmal."); });

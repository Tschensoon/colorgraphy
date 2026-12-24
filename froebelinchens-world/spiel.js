// Einstieg: Bild, Schleife, Eingabe, Szenen, Qualität. Die Regeln stehen in regeln.js, alles Sichtbare in den Bildmodulen.
import { T, U, bus, farbe, Farbmaske, stimmung, klemme } from "./kern.js";
import { boden, gegend, begehbar, weg } from "./karte.js";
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
import { bestelleBoss } from "./bosse.js";
import { baueDingeBild } from "./dinge-bild.js";
import { baueZauber } from "./zauber.js";
import { ton } from "./ton.js";
import { baueOberflaeche } from "./oberflaeche.js";

const { hypot, min, max, abs } = Math, wahlen = new URLSearchParams(location.search), TEST = wahlen.has("test"), VOR = "froebelinchens-world-";
const lies = (n) => { try { return localStorage.getItem(VOR + n); } catch { return null; } }, schreib = (n, w) => { try { localStorage.setItem(VOR + n, w); } catch { /* gesperrter Speicher */ } };
const kurz = { hol(n) { try { const w = sessionStorage.getItem(VOR + n); sessionStorage.removeItem(VOR + n); return w; } catch { return null; } }, leg(n, w) { try { sessionStorage.setItem(VOR + n, w); return true; } catch { return false; } } };
const BUEHNE = { x: 6.5, z: 101 };
const atem = () => new Promise((f) => setTimeout(f, 0));

// ---------- Aufbau ----------
const leinwand = document.getElementById("bild");
const renderer = new T.WebGLRenderer({ canvas: leinwand, antialias: true, alpha: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: TEST });
renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false; renderer.debug.checkShaderErrors = TEST;
const szene = new T.Scene(), kamera = new T.PerspectiveCamera(56, 1, .3, 700), q = { deko: 1, handy: true }; szene.add(kamera);
const maske = new Farbmaske(), sp = { zustand: "spiel", pos: new T.Vector3(0, boden(0, 98), 98), vel: new T.Vector3(), rausch: 0, tempo: 0 }, kam = new Kamera(kamera);
let orte = null, welt = null, effekte = null, ui = null, R = null, platz = -1, held = null, leute = null, gegner = null, dinge = null, zauber = null, menueR = null;

// ---------- Qualität ----------
// Stufen der Reihe nach: erst Bildpunkte, dann Pflanzen, dann Leuchten.
const PR = min(devicePixelRatio || 1, 1.75);
const STUFEN = [[PR, 1, true], [min(PR, 1.5), 1, true], [min(PR, 1.25), .85, true], [min(PR, 1.25), .6, true], [min(PR, 1.15), .4, true], [min(PR, 1.15), .35, false], [1, .2, false]];
const startStufe = max(0, (parseInt(lies("bildstufe"), 10) || 0) - 1);
let stufe = 0, guete = "auto", breite = 0, hoch = 0, pr = PR, sparen = 1;
function setzeDeko() { const d = STUFEN[stufe][1] * sparen; q.deko = d; welt?.setDeko(d); orte?.deko(d); zauber?.deko(max(.25, d)); }
function setzeStufe(i) { stufe = klemme(i, 0, STUFEN.length - 1); const [p, , b] = STUFEN[stufe]; setzeDeko(); effekte.setBloom(b); if (p !== pr) { pr = p; groesse(true); } }
function groesse(erzwingen) {
  const b = leinwand.clientWidth || innerWidth, h = leinwand.clientHeight || innerHeight; if (!erzwingen && b === breite && h === hoch) return;
  breite = b; hoch = h; renderer.setPixelRatio(pr); renderer.setSize(b, h, false); effekte?.groesse(b, h, pr); welt?.groesse(h * pr); kamera.aspect = b / h; kamera.updateProjectionMatrix();
}
// Mittelwert über 60 Bilder. Gleichmäßige 30 Bilder je Sekunde sind meist der Stromsparmodus: einmal sparsam probieren, bleibt es bei 30, zurück zur schönen Stufe.
const mess = { n: 0, summe: 0, takt: 0, schonung: 3, probe: -1, spar: false };
function messen(dt) {
  if (guete !== "auto" || (mess.schonung -= dt) > 0) return; mess.n++; mess.summe += dt; if (abs(dt - 1 / 30) < .0035) mess.takt++; if (mess.n < 60) return;
  const m = mess.summe / mess.n, takt30 = mess.takt >= 52; mess.n = mess.summe = mess.takt = 0;
  if (mess.probe >= 0) { if (takt30) { mess.spar = true; setzeStufe(mess.probe); } else schreib("bildstufe", stufe); mess.probe = -1; mess.schonung = .5; return; }
  if (takt30) { if (!mess.spar && stufe < 4) { mess.probe = stufe; setzeStufe(4); mess.schonung = .5; } return; }
  mess.spar = false; if (m > .0195 && stufe < STUFEN.length - 1) { setzeStufe(stufe + (m > .026 ? 2 : 1)); schreib("bildstufe", stufe); mess.schonung = .5; }
}
function setzeGuete(w) { guete = w === "schoen" || w === "sparsam" ? w : "auto"; schreib("qualitaet", guete); mess.n = mess.summe = mess.takt = 0; mess.schonung = 2; mess.probe = -1; mess.spar = false; setzeStufe(guete === "sparsam" ? 4 : guete === "auto" ? startStufe : 0); }

// ---------- Szenen, Gespräche, Ballonfahrt ----------
const reihe = []; let film = null, rede = null, fahrt = null, pausiert = false;
const HIN = { hoehen: "hoehen", dorf: "dorf", stegheim: "stegheim" };
function naechsterSchnitt() {
  film.i++; const s = film.sz.schnitte[film.i]; if (!s) return filmAus(); film.t = 0; film.s = s;
  if (film.i) { kam.k.position.set(s.kamera.x, s.kamera.y, s.kamera.z); } kam.schau(s.kamera, s.blick, film.i ? .01 : .9);
  if (s.was === "feuerwerk") zauber.feuerwerk(0, 88, 7); if (/blumen-auf|funken-regnen|funken-steigen|herzbaum-funkelt/.test(s.was)) bus.sende("farbe", { x: s.blick.x, z: s.blick.z, r: 16 });
  ui.szene(true, s.blase || null); if (s.blase) ton.sprich(s.blase.wer, s.blase.text);
}
function filmAus() { film = null; ui.szene(false); kam.frei(); }
function filmAn(id) { const sz = SZENEN.find((s) => s.id === id); if (!sz) return; film = { sz, i: -1, t: 0 }; daumen.los(); naechsterSchnitt(); }
function redeAn(id) {
  rede = id; const p = leute.kopf(id), h = R.held; daumen.los(); if (!p) return; leute.rede(id, true);
  // seitlich zur Linie zwischen beiden, möglichst von Süden: so zeigen beide ihr Gesicht im Profil
  const dx = p.x - h.x, dz = p.z - h.z, d = hypot(dx, dz) || 1; let nx = -dz / d, nz = dx / d; if (nz < -.12 || abs(nz) <= .12 && nx < 0) { nx = -nx; nz = -nz; }
  // dazu ein Stück hinter die eigene Figur: im Hochformat passen beide sonst nicht ins Bild
  const vx = nx - dx / d * .75, vz = nz - dz / d * .75 + .2, l = hypot(vx, vz), w = 5.6 + min(3, d) * .55, mx = (p.x + h.x) / 2, mz = (p.z + h.z) / 2, y = max(boden(h.x, h.z), p.y - 1.5), kx = mx + vx / l * w, kz = mz + vz / l * w;
  kam.schau({ x: kx, y: max(y + 2.1, boden(kx, kz) + 1.2), z: kz }, { x: mx, y: y + .55, z: mz }, .55);
}
function redeAus() { if (!rede) return; leute.rede(rede, false); rede = null; kam.frei(); }
function reiseAn(nach) { const b = orte.hoehen?.ballon, s = b?.reise(HIN[nach] || nach, 7); if (!s) return; fahrt = { b, t: 0, dauer: s }; daumen.los(); ui.szene(true, null); }
const ruht = () => !!(film || rede || fahrt || pausiert || spiegel || ui?.offen || !R);

// ---------- Eingabe ----------
const lauf = { x: 0, z: 0 }, still = { x: 0, z: 0 }, P = new T.Vector3();
const daumen = new Eingabe(leinwand, { an: () => !!R && !rede && !fahrt && !pausiert && !spiegel && !ui.offen, tipp });
function aufBild(x, y, z, aus) { P.set(x, y, z).project(kamera); aus.x = (P.x * .5 + .5) * breite; aus.y = (.5 - P.y * .5) * hoch; aus.vorn = P.z < 1; return aus; }
const A = {}, B = {};
function getroffen(px, py) {
  let best = null, wert = 1; const pruefe = (o, x, z, h, vorrang = 0) => {
    if (hypot(x - R.held.x, z - R.held.z) > 32) return; const y = boden(x, z); aufBild(x, y, z, A); if (!A.vorn) return; aufBild(x, y + h, z, B);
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
  start(nr, id) { ton.an(); if (id) { Stand.loesche(nr); Stand.speichere(nr, Stand.neu(id)); } return starte(nr); },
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
async function starte(nr) {
  const s = Stand.lade(nr); if (!s) return false;
  if (R) { Stand.sofort(); if (kurz.leg("start", String(nr))) location.reload(); return true; }
  await ui?.schwarz?.(true); await atem(); platz = nr; menueR?.ende(); menueR = null; schreib("zuletzt", nr);
  const neu = new Regeln(s); held = baueHeld(szene, neu); leute = baueLeute(szene, neu); gegner = baueGegner(szene, neu); dinge = baueDingeBild(szene, neu); zauber = baueZauber(szene, neu, kamera); setzeDeko();
  maske.leeren(); for (const [x, z, r] of neu.quests.flaechen()) maske.male(x, z, r); kam.setze(neu.held.x, neu.held.z);
  await Promise.all([held.bereit, leute.bereit(26)]); await atem(); R = neu; bossVoraus();
  held.update(.016, R); kam.update(.016, R.held, null, false, still); sp.pos.set(R.held.x, boden(R.held.x, R.held.z), R.held.z); orte.update(.016, R, kamera);
  try { await renderer.compileAsync(szene, kamera); } catch { renderer.compile(szene, kamera); } schritt(.016); mess.schonung = 3; vorher = 0;
  tun.waehleHeld(null); if (ui.sicht !== "spiel") ui.spiel(nr); ui.schwarz?.(false); return true;
}
// Netze der Bosse rechnen nebenbei, sobald ihre Quest läuft
const BOSSQUEST = [];
function bossVoraus() { for (const w of R.kampf.wesen) if (w.boss && w.zustand !== "weg" && !BOSSQUEST.includes(w.art)) { BOSSQUEST.push(w.art); bestelleBoss(w.art); } }
bus.hoere("quest", () => { if (R) bossVoraus(); }); bus.hoere("welle", () => { if (R) bossVoraus(); });
bus.hoere("farbe", ({ x, z, r }) => maske.welle(x, z, r));
bus.hoere("szene", ({ id }) => reihe.push(id));
bus.hoere("reise", ({ nach }) => reiseAn(nach));
bus.hoere("speichern", () => { if (R && platz >= 0) Stand.merke(platz, R.stand); });
bus.hoere("tot", () => { redeAus(); daumen.los(); });
const sichere = () => { if (R && platz >= 0) { Stand.merke(platz, R.stand); Stand.sofort(); } };
document.addEventListener("visibilitychange", () => { if (document.hidden) { sichere(); daumen.los(); } vorher = 0; });
addEventListener("pagehide", sichere); addEventListener("pageshow", () => { vorher = 0; });

let verloren = false, notfall = 0;
leinwand.addEventListener("webglcontextlost", (e) => { e.preventDefault(); verloren = true; sichere(); notfall = setTimeout(() => { try { if (sessionStorage.getItem(VOR + "neu") === "1") return; sessionStorage.setItem(VOR + "neu", "1"); if (platz >= 0) sessionStorage.setItem(VOR + "start", platz); } catch { return; } if (!document.hidden) location.reload(); }, 5000); });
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
    held.update(dt, R);
    if (fahrt) { const s = fahrt.b.sitz; fahrt.t += dt; held.puppe.G?.gruppe.position.copy(s); sp.pos.copy(s); if (fahrt.t >= fahrt.dauer) { fahrt = null; ui.szene(false); kam.setze(h.x, h.z); } }
    else if (film) sp.pos.set(film.s.blick.x, boden(film.s.blick.x, film.s.blick.z), film.s.blick.z);   // Licht und Bäume richten sich nach dem Schauplatz
    else sp.pos.set(h.x, boden(h.x, h.z), h.z);
    const wx = (h.x - davor.x) / dt, wz = (h.z - davor.z) / dt; davor.x = h.x; davor.z = h.z; const sprung = hypot(wx, wz) > 40; tempo.x = sprung ? 0 : wx; tempo.z = sprung ? 0 : wz; if (sprung && !fahrt) kam.setze(h.x, h.z);
    if (fahrt) { const s = sp.pos; kamera.position.set(s.x + 5, s.y + 4.5, s.z + 15); kam.blick.set(s.x, s.y + 2.2, s.z); kamera.lookAt(kam.blick); kamera.updateMatrixWorld(); }
    else { kam.update(dt, h, R.kampf.ziel, R.kampf.imKampf, tempo); const r = zauber.wackeln(); if (r && !film && !rede) { kamera.position.x += r.x; kamera.position.y += r.y; kamera.position.z += r.z; kamera.rotateZ(r.r); kamera.updateMatrixWorld(); } }
    if (daumen.zieht !== zog || zog) { zog = daumen.zieht; ui.ring?.(daumen.anker, daumen.ort, zog); } spurSchritt(dt);
    leute.update(dt, R, kamera); gegner.update(dt, R, kamera); dinge.update(dt, R, kamera); zauber.update(dt);
  }
  const g = gegend(sp.pos.x, sp.pos.z); stimmung(g); maske.update(dt); U.uKraft.value = 1; welt.update(dt, sp.pos, kamera, g); orte.update(dt, R || menueR, kamera);
  ui?.update(dt, R, kamera); ton.update(dt, R);
  if (!verloren) { renderer.info.reset(); effekte.zeichne(dt, sp); }
}
let vorher = 0, pauseBild = 0, takt = 1 / 60; const hand = { halt: false };
function bild(jetzt) {
  requestAnimationFrame(bild); if (hand.halt) { vorher = 0; return; } const roh = vorher ? (jetzt - vorher) / 1000 : 1 / 60; vorher = jetzt; if (document.hidden) return;
  if (pausiert && (pauseBild = (pauseBild + 1) % 3)) return; if (!pausiert && roh < .25) messen(roh);
  if (abs(roh - takt) < .003) takt += (roh - takt) * .1; else takt = roh;                // Zeitstempel schwanken: glätten, echte Aussetzer übernehmen
  schritt(min(pausiert ? takt * 3 : takt, .05));
}

// ---------- Los ----------
const fortschritt = (v) => { const e = document.getElementById("ladebalken"); if (e) e.style.transform = `scaleX(${v})`; };
async function los() {
  groesse(true); fortschritt(.08); await atem(); let n = 0; orte = await baueOrte(szene, q, async () => { fortschritt(.08 + .11 * ++n); await atem(); });
  welt = baueWelt(szene, q); for (const id in PERSONEN) { const p = PERSONEN[id]; if (p.x !== undefined) welt.raeume(p.x, p.z + .8, 3.6); } fortschritt(.8); await atem(); effekte = baueEffekte(renderer, szene, kamera); groesse(true);
  const alle = Stand.plaetze(), zuletzt = alle.findIndex(Boolean); menueR = new Regeln((zuletzt >= 0 && Stand.lade(zuletzt)) || Stand.neu("giraffe")); maske.male(0, 92, 26);
  setzeGuete(lies("qualitaet") || "auto"); ui = baueOberflaeche(null, tun); try { await renderer.compileAsync(szene, kamera); } catch { /* übersetzt beim Zeichnen */ } fortschritt(1); schritt(.016);
  document.documentElement.classList.add("bereit"); requestAnimationFrame(bild); try { sessionStorage.removeItem(VOR + "neu"); } catch { /* egal */ }
  const nr = parseInt(kurz.hol("start"), 10); if (nr >= 0 && Stand.lade(nr)) { ton.an(); await starte(nr); }
}
new ResizeObserver(() => groesse()).observe(leinwand); addEventListener("orientationchange", () => setTimeout(groesse, 250));
if (TEST) window.FW = { get R() { return R; }, get ui() { return ui; }, get welt() { return welt; }, get orte() { return orte; }, get gegner() { return gegner; }, get leute() { return leute; }, get held() { return held; }, get zauber() { return zauber; }, get film() { return film; }, get rede() { return rede; }, bus, kam, kamera, szene, renderer, U, maske, daumen, schritt, starte, tun, Stand, hand, setzeStufe, tipp, get stufe() { return stufe; }, aufBild };
los().catch((e) => { console.error(e); document.documentElement.classList.add("fehler"); });

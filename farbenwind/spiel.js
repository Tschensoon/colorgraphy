// Farbenwind – Einstieg: Renderer, Eingabe, Kamera, Qualität, Schleife. Regeln und Physik stehen in ablauf.js.
import { T, U, bus, klemme, mitte, hoehe, setzeLandschaft, Farbmaske, LANDSCHAFTEN } from "./kern.js";
import { Ablauf, Daumen, HEBEL, steigung } from "./ablauf.js";
import { baueWelt } from "./welt.js";
import { baueFigur } from "./figur.js";
import { baueDinge } from "./dinge.js";
import * as effektModul from "./effekte.js";
import { baueOberflaeche } from "./oberflaeche.js";
import { ton } from "./ton.js";

const TEST = new URLSearchParams(location.search).get("test") === "1";
const lies = (k) => { try { return localStorage.getItem("farbenwind-" + k); } catch { return null; } };
const handy = matchMedia("(pointer:coarse)").matches || Math.min(innerWidth, innerHeight) < 600;
const ruhig = matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---------- Aufbau ----------
let leinwand = document.getElementById("bild");
if (!leinwand) { leinwand = document.createElement("canvas"); leinwand.id = "bild"; leinwand.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1"; document.body.prepend(leinwand); }
leinwand.style.touchAction = "none";
const renderer = new T.WebGLRenderer({ canvas: leinwand, antialias: !!effektModul.BRAUCHT_AA, alpha: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: TEST });
renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false;
renderer.debug.checkShaderErrors = TEST;
const szene = new T.Scene(), kamera = new T.PerspectiveCamera(62, 1, .3, 700);
szene.add(kamera);

const maske = new Farbmaske(), ablauf = new Ablauf(maske), sp = ablauf.sp, q = { deko: 1, handy };
ablauf.istRekord = (p) => p > (+lies("rekord") || 0);              // gespeichert wird in oberflaeche.js
setzeLandschaft(0); maske.leeren(0);
const welt = baueWelt(szene, q), figur = baueFigur(szene, q), dinge = baueDinge(szene, q), effekte = effektModul.baueEffekte(renderer, szene, kamera);

// ---------- Qualität ----------
// Stufen der Reihe nach: erst Bildpunkte, dann Pflanzen, dann Leuchten.
const PR = Math.min(devicePixelRatio || 1, 1.75);
const STUFEN = [[PR, 1, true], [Math.min(PR, 1.5), 1, true], [Math.min(PR, 1.25), 1, true], [Math.min(PR, 1.25), .65, true], [Math.min(PR, 1.25), .4, true], [Math.min(PR, 1.25), .4, false], [1, .3, false]];
// Beim nächsten Besuch gleich mit der gefundenen Stufe beginnen, eine Stufe besser wird dabei neu probiert
const startStufe = Math.max(0, (parseInt(lies("stufe"), 10) || 0) - 1);
let stufe = 0, wahl = "auto", breite = 0, hoch = 0, pr = PR;
function setzeStufe(i) { stufe = klemme(i, 0, STUFEN.length - 1); const [p, d, b] = STUFEN[stufe]; q.deko = d; welt.setDeko(d); effekte.setBloom(b); if (p !== pr) { pr = p; groesse(true); } }
function groesse(erzwingen) {
  const b = leinwand.clientWidth || innerWidth, h = leinwand.clientHeight || innerHeight;
  if (!erzwingen && b === breite && h === hoch) return;
  breite = b; hoch = h; renderer.setPixelRatio(pr); renderer.setSize(b, h, false); effekte.groesse(b, h, pr); welt.groesse?.(h * pr);
  kamera.aspect = b / h; kamera.updateProjectionMatrix();
}
// Mittelwert über 60 Bilder. Gleichmäßige 30 Bilder je Sekunde sind der Stromsparmodus und keine Überlast.
// Safari fällt aber auch bei Überlast auf genau 30. Darum einmal kurz sparsam probieren: Bleibt es bei 30, ist es der Stromsparmodus.
const mess = { n: 0, summe: 0, takt: 0, schonung: 2, probe: -1, spar: false };
const merkeStufe = () => { try { localStorage.setItem("farbenwind-stufe", stufe); } catch { /* privat */ } };
function messen(dt) {
  if (wahl !== "auto" || (mess.schonung -= dt) > 0) return;
  mess.n++; mess.summe += dt; if (Math.abs(dt - 1 / 30) < .0035) mess.takt++;
  if (mess.n < 60) return;
  const m = mess.summe / mess.n, takt30 = mess.takt >= 52;
  mess.n = mess.summe = mess.takt = 0;
  if (mess.probe >= 0) {                                          // Ergebnis der Probe
    if (takt30) { mess.spar = true; setzeStufe(mess.probe); } else merkeStufe();
    mess.probe = -1; mess.schonung = .5; return;
  }
  if (takt30) { if (!mess.spar && stufe < 4) { mess.probe = stufe; setzeStufe(4); mess.schonung = .5; } return; }
  mess.spar = false;
  if (m > .0195 && stufe < STUFEN.length - 1) { setzeStufe(stufe + (m > .026 ? 2 : 1)); merkeStufe(); mess.schonung = .5; }
}
function setQualitaet(w) {
  wahl = w === "schoen" || w === "sparsam" ? w : "auto"; mess.n = mess.summe = mess.takt = 0; mess.schonung = 1; mess.probe = -1; mess.spar = false;
  setzeStufe(wahl === "sparsam" ? 4 : wahl === "auto" ? startStufe : 0);
}

// ---------- Eingabe ----------
const daumen = new Daumen(), tasten = { links: false, rechts: false, sinken: false };
let fingerId = null, lenkTempo = 0, sprung = false, sinkKnopf = false;
const LENKUNG = { sanft: 7.5, normal: 10, flink: 13.5 }; let lenkKraft = LENKUNG[lies("lenkung")] || LENKUNG.normal;   // Meter je Sekunde bei vollem Ausschlag
const imFlug = () => sp.zustand === "spiel" || sp.zustand === "verblasst";
// Gedrehte Darstellung: Wer das Handy hochkant hat (oder die Drehsperre an), bekommt das Spiel um 90 Grad gedreht.
// Safari auf dem iPhone kann eine Seite nicht ins Querformat zwingen.
let gedreht = false;
const spielX = (e) => gedreht ? e.clientY : e.clientX, spielY = (e) => gedreht ? innerWidth - e.clientX : e.clientY;
const beruehrt = matchMedia("(pointer:coarse)").matches;
function lageSetzen() {
  const hochkant = innerHeight > innerWidth, w = document.documentElement; gedreht = beruehrt && hochkant && sp.zustand !== "menue";
  w.style.setProperty("--lang", innerHeight + "px"); w.style.setProperty("--kurz", innerWidth + "px"); w.classList.toggle("gedreht", gedreht);
  document.getElementById("ui")?.classList.toggle("liegt", gedreht || (!hochkant && innerHeight <= 560)); groesse();
}
addEventListener("resize", lageSetzen);
leinwand.addEventListener("pointerdown", (e) => {
  if (!imFlug() || fingerId !== null || e.button > 0) return;
  fingerId = e.pointerId; try { leinwand.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ }
  daumen.runter(spielX(e), spielY(e)); e.preventDefault();
});
leinwand.addEventListener("pointermove", (e) => { if (e.pointerId === fingerId) daumen.bewege(spielX(e)); });
const los = (e) => { if (e.pointerId === fingerId) { fingerId = null; daumen.hoch(); } };
for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) leinwand.addEventListener(n, los);
leinwand.addEventListener("contextmenu", (e) => e.preventDefault());
for (const n of ["touchstart", "touchmove"]) leinwand.addEventListener(n, (e) => e.preventDefault(), { passive: false });   // iOS: kein Scrollen, keine Lupe
document.addEventListener("gesturestart", (e) => e.preventDefault());
const TASTE = { ArrowLeft: "links", KeyA: "links", ArrowRight: "rechts", KeyD: "rechts", Space: "sprung", ArrowUp: "sprung", KeyW: "sprung", ArrowDown: "sinken", KeyS: "sinken" };
addEventListener("keydown", (e) => {
  if (sp.zustand === "menue" || sp.zustand === "ende" || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input,select,textarea")) return;
  if (e.code === "Escape" || e.code === "KeyP") { if (!e.repeat) sp.zustand === "pause" ? tun.weiter() : tun.pause(); return; }
  if (sp.zustand === "pause" || e.target.closest?.("button")) return;
  const t = TASTE[e.code]; if (t) { if (t !== "sprung") tasten[t] = true; else if (!e.repeat) sprung = true; e.preventDefault(); }
});
addEventListener("keyup", (e) => { const t = TASTE[e.code]; if (t && t !== "sprung") tasten[t] = false; });
function loslassen() { fingerId = null; daumen.hoch(); sprung = sinkKnopf = tasten.links = tasten.rechts = tasten.sinken = false; lenkTempo = 0; }
addEventListener("blur", loslassen);

// ---------- Ablaufsteuerung ----------
let vorPause = "spiel", anlauf = 1;
const tun = {
  start() { loslassen(); ton.an(); anlauf = 1; if (sp.zustand !== "menue") zumEingang(); maske.ziel.fill(0); ablauf.start(); },   // alte Farbe läuft weich aus
  neu() { loslassen(); ton.an(); anlauf = 1; zumEingang(); ablauf.start(); },
  pause() { if (!imFlug()) return; vorPause = sp.zustand; sp.zustand = "pause"; loslassen(); bus.sende("pause"); },
  weiter() { if (sp.zustand !== "pause") return; ton.an(); sp.zustand = vorPause; anlauf = 0; bus.sende("weiter"); },
  menue() { loslassen(); zumEingang(); ablauf.menue(); menueFaerben(); landA = landB = 0; },
  setSegel(i) { figur.setSegel(i); },
  setQualitaet,
  springen() { if (imFlug()) sprung = true; }, sinken(an) { sinkKnopf = an; },
  setLenkung(w) { lenkKraft = LENKUNG[w] || LENKUNG.normal; },
  tonAn() { ton.an(); }, hochkant: () => beruehrt && innerHeight > innerWidth, daumen, HEBEL,
};
// Zurück an den Taleingang, damit Runde und Menü immer in der ersten Landschaft beginnen. Die Endkarte verdeckt den Schnitt.
function zumEingang() { ablauf.eingang(); kameraSetzen(); landA = landB = 0; landT = -1; }
function menueFaerben() { for (let z = 24; z > -110; z -= 8) maske.male(mitte(sp.pos.z + z), sp.pos.z + z, 30); maske.update(2, sp.pos.z); }
const wegDamit = () => tun.pause();
document.addEventListener("visibilitychange", () => { if (document.hidden) wegDamit(); vorher = 0; });
addEventListener("pagehide", wegDamit);
addEventListener("pageshow", () => { vorher = 0; });

// Kontextverlust: anhalten und auf Wiederherstellung warten, sonst einmal neu laden
let verloren = false, notfall = 0;
leinwand.addEventListener("webglcontextlost", (e) => {
  e.preventDefault(); verloren = true; tun.pause();
  notfall = setTimeout(() => {
    try { if (sessionStorage.getItem("farbenwind-neu") === "1") return; sessionStorage.setItem("farbenwind-neu", "1"); } catch { return; }
    if (!document.hidden) location.reload();
  }, 5000);
});
leinwand.addEventListener("webglcontextrestored", () => {
  clearTimeout(notfall); verloren = false; vorher = 0; maske.tex.needsUpdate = true;
  mess.schonung = 3; groesse(true);
});

// ---------- Kamera ----------
// phi: Winkel um die Figur, 0 = dahinter, π = davor (Menü). So wird der Übergang ein Schwenk ohne Schnitt.
const kam = { phi: Math.PI + .5, phiV: 0, u: 0, y: 0, yv: 0, blickY: 0, fov: 62, rolle: 0, wackel: 0, uhr: 0, steil: 0, quer: 0 };
const blick = new T.Vector3();
function kameraSetzen() { kam.y = sp.pos.y; kam.yv = 0; kam.u = ablauf.o.u; kam.blickY = sp.pos.y; }
function kameraFuehren(dt) {
  const o = ablauf.o, menue = sp.zustand === "menue"; kam.uhr += dt;
  // Winkel mit Feder (kritisch gedämpft); im Menü pendelt er langsam vor der Figur
  const zielPhi = menue ? Math.PI + .55 * Math.sin(kam.uhr * .16 + 1) : 0, w = menue ? 1.6 : 4.6;
  kam.phiV += ((zielPhi - kam.phi) * w * w - 2 * w * kam.phiV) * dt; kam.phi += kam.phiV * dt;
  const vorn = (1 - Math.cos(kam.phi)) / 2, fest = Math.min(1, vorn * 8);   // fest: im Schwenk bleibt der Blick an der Figur
  // Höhe folgt gefedert: Der Flug bleibt als Höhenunterschied sichtbar
  const wy = 7; kam.yv += ((sp.pos.y - kam.y) * wy * wy - 2 * wy * (kam.yv - sp.vel.y * .72)) * dt; kam.y += kam.yv * dt;
  kam.y = klemme(kam.y, sp.pos.y - 2.2, sp.pos.y + 2.2);
  kam.u += (o.u - kam.u) * (1 - Math.exp(-dt * 7));
  kam.quer += (sp.vel.x - kam.quer) * (1 - Math.exp(-dt * 9));
  const eile = klemme((sp.tempo - 14) / 24, 0, 1), rausch = sp.rausch > 0 ? 1 : 0;
  const abstand = 7.9 + eile * .5 + vorn * 1.7, sinus = Math.sin(kam.phi), cosinus = Math.cos(kam.phi);
  const kz = sp.pos.z + cosinus * abstand, vz = sp.pos.z - 13;
  let kx = mitte(kz) + kam.u * .92 + sinus * abstand, vx = mitte(vz) + kam.u * .95 + kam.quer * .04;
  // Das Hochformat ist schmal: Kamera und Blick so nachziehen, dass die Figur nie weiter als gut 1 m aus der Bildmitte rutscht
  const luecke = sp.pos.x - (kx + (vx - kx) * abstand / (abstand + 13)), rand = .65 * Math.max(1, kamera.aspect * 1.6), schub = (luecke - rand * Math.tanh(luecke / rand)) * (1 - fest);   // weich, ohne Anschlag
  kx += schub; vx += schub;
  kam.steil += (klemme(steigung(o.u, sp.pos.z - 4), 0, .3) - kam.steil) * (1 - Math.exp(-dt * 3));
  const unten = hoehe(kx, kz);
  let ky = kam.y + 3.9 - vorn * 2 + kam.steil * 5 * (1 - vorn) + klemme(sp.pos.y - hoehe(sp.pos.x, sp.pos.z), 0, 8) * .08 * (1 - vorn);
  ky = Math.max(ky, unten + 1.5);
  // Bodenprobe zwischen Kamera und Figur, damit keine Kuppe die Sicht verdeckt
  const zm = (kz + sp.pos.z) / 2, xm = (kx + sp.pos.x) / 2; ky = Math.max(ky, 2 * (hoehe(xm, zm) + .5) - sp.pos.y - 1.2);
  // Blick: voraus ins Tal, in der Luft etwas nach unten zur Landestelle
  const vy = hoehe(vx, vz) * .55 + (sp.pos.y - 1.7) * .45 + 3.1;
  kam.blickY += (vy - kam.blickY) * (1 - Math.exp(-dt * 6));
  blick.set(vx + (sp.pos.x - vx) * fest, kam.blickY + (sp.pos.y + .35 - kam.blickY) * fest, vz + (sp.pos.z - vz) * fest);
  kamera.position.set(kx, ky, kz);
  if (ablauf.anstoss > 0) { kam.wackel = 1; ablauf.anstoss = 0; }
  if (kam.wackel > .01 && !ruhig) {                               // kurzer Ruck am Fels
    const k = kam.wackel * kam.wackel * .34; kamera.position.x += Math.sin(kam.uhr * 71) * k; kamera.position.y += Math.sin(kam.uhr * 57 + 1) * k * .8;
    kam.wackel *= Math.exp(-dt * 6);
  }
  kamera.lookAt(blick);
  kam.rolle += ((ruhig ? 0 : -sp.lenkung * .075) * (1 - vorn) - kam.rolle) * (1 - Math.exp(-dt * 6)); kamera.rotateZ(kam.rolle);
  const fov = 62 - vorn * 6 + (ruhig ? 0 : eile * 9 + rausch * 3); kam.fov += (fov - kam.fov) * (1 - Math.exp(-dt * 3.5));
  if (Math.abs(kamera.fov - kam.fov) > .01) { kamera.fov = kam.fov; kamera.updateProjectionMatrix(); }
  kamera.updateMatrixWorld();
}

// ---------- Schleife ----------
let lageFuer = "", landA = 0, landB = 0, landT = -1, himmelKraft = 1;
bus.hoere("landschaft", (e) => { landA = landB; landB = e.index; });
function schritt(dt) {
  const echt = dt; if (sp.zustand !== lageFuer) { lageFuer = sp.zustand; lageSetzen(); } anlauf = Math.min(1, anlauf + echt / .7);      // nach der Pause sanft anlaufen
  const ruht = sp.zustand === "pause", d = ruht ? 0 : dt * anlauf;
  if (!ruht) {
    const richtung = klemme((tasten.rechts ? 1 : 0) - (tasten.links ? 1 : 0) + daumen.wert(), -1, 1);
    lenkTempo += (richtung * lenkKraft - lenkTempo) * (1 - Math.exp(-echt * 14));
    ablauf.schritt(d, Math.abs(lenkTempo) > .02 ? lenkTempo * d : 0, sprung, sinkKnopf || tasten.sinken); sprung = false;
    U.uZeit.value += d;
    // Himmel und Ferne folgen der Farbkraft
    const ziel = sp.zustand === "verblasst" || sp.zustand === "ende" ? .04 : sp.rausch > 0 ? 1 : sp.zustand === "menue" ? .92 : .15 + .85 * Math.min(1, sp.kraft / 75);
    himmelKraft += (ziel - himmelKraft) * (1 - Math.exp(-d * 1.8)); U.uKraft.value = himmelKraft;
    const t = ablauf.mischung(), g = t * t * (3 - 2 * t);
    if (g !== landT || t < 1) { landT = g; setzeLandschaft(landA, landB, g); }
    maske.update(d, sp.pos.z);
    kameraFuehren(d);
  }
  welt.update(d, sp, kamera); figur.update(d, sp); dinge.update(d, sp);
  oberflaeche.update(echt, sp); ton.update(echt, sp);
  if (!verloren) { renderer.info.reset(); effekte.zeichne(d, sp); }
}
let vorher = 0, pauseBild = 0, takt = 1 / 60;
function bild(jetzt) {
  requestAnimationFrame(bild);
  if (TEST && window.FW.halt) { vorher = 0; return; }
  const roh = vorher ? (jetzt - vorher) / 1000 : 1 / 60; vorher = jetzt;
  if (document.hidden) return;
  if (sp.zustand === "pause" && (pauseBild = (pauseBild + 1) % 3)) return;   // Akku schonen
  if (sp.zustand !== "pause" && roh < .25) messen(roh);
  // Die Zeitstempel schwanken (Safari rundet auf ganze Millisekunden): kleine Abweichungen glätten, echte Aussetzer übernehmen
  if (Math.abs(roh - takt) < .003) takt += (roh - takt) * .1; else takt = roh;
  schritt(Math.min(takt, .05));
}

const oberflaeche = baueOberflaeche(sp, tun, figur.SEGEL);
groesse(true); setQualitaet(lies("qualitaet") || "auto");
const aktiv = parseInt(lies("segel-aktiv"), 10); if (aktiv >= 0 && aktiv < figur.SEGEL.length) figur.setSegel(aktiv);
new ResizeObserver(() => groesse()).observe(leinwand); addEventListener("orientationchange", () => setTimeout(groesse, 250));

// Vorwärmen: jedes Ding einmal sichtbar zeichnen, damit im Spiel kein Shader mehr übersetzt wird
function vorwaermen() {
  // Menübild vorbereiten: ein Stück fahren, damit das Tal um die Figur schon blüht
  for (let i = 0; i < 90; i++) ablauf.schritt(.05, 0, false, false);
  maske.update(2, sp.pos.z); kameraSetzen(); for (let i = 0; i < 40; i++) kameraFuehren(.05);
  const probe = {}; for (const d of sp.dinge) if (!probe[d.art]) { probe[d.art] = d; d.an = true; d.r = 1; d.x = sp.pos.x + 1; d.z = sp.pos.z + 2; d.y = sp.pos.y + 1; }
  welt.update(.016, sp, kamera); figur.update(.016, sp); dinge.update(.016, sp);
  renderer.compile(szene, kamera); effekte.zeichne(.016, sp);
  for (const a in probe) { probe[a].an = false; probe[a].y = -999; }
  dinge.update(0, sp);
}
vorwaermen();
if (TEST) window.FW = { sp, schritt, messen, kamera, renderer, szene, ablauf, maske, tun, daumen, U, kam, LANDSCHAFTEN, halt: false, setzeStufe, get stufe() { return stufe; }, effekte, welt, figur, dinge };
requestAnimationFrame(bild);

// Fröbelinchens World – alles, was man aufheben, läuten, öffnen oder anzünden kann, samt Entenküken als Haustier.
// Zwei Aufrufe für alles: ein gemeinsames Netz (Lage je Teil aus einer Textur) und ein Satz Lichtblättchen (Schatten, Funkeln, Lichthöfe, Ringe).
import { VORAB, T, U, farbe, bus } from "./kern.js";
import { mat } from "./welt.js";
import { Bau, ART, FRAG, LICHT, HOLZ, HOLZ2, CREME } from "./bau.js";
import { boden, klemme, glatt } from "./karte.js";
import { FERTIG2, ZWEI } from "./gebiet.js";
import { DINGPLAETZE } from "./orte-daten.js";
import { dinge2, lebe2, form2, farbe2, PFLUECK2, AUF_TISCH, BLATT2_V, BLATT2_F } from "./dinge2.js";
const PI = Math.PI, { sin, cos, abs, min, max, hypot, exp, atan2 } = Math;

const TEILE = 192, PUNKTE = 26000, DREIECKE = 14500, BLAETTER = ZWEI ? 420 : 300, FUNKEN = ZWEI ? 96 : 64;
const TON = "#fe01ff", TON2 = "#fe0199";                                          // Platzhalter: hier kommt die Farbe des einzelnen Dings hin
const GOLD = "#ffcb45", EISEN = "#5b6488", GRUEN = "#3f9d55", GRUEN2 = "#93d45f";
export const PIGMENTE = ["#ff4a63", "#2fa8e8", "#9a62ee", "#2fd6b0"];
const BUNT = ["#ff5f7a", "#ffc436", "#3fb8a8", "#8b6cf0", "#ff914d", "#4aa8ee"];
const c3 = (h) => { const c = farbe(h); return [c.r, c.g, c.b]; };
const FARBEN = BUNT.map(c3), WEISS = [1, .97, .88], GLANZ = c3("#ffc83d"), GLAS_AUS = c3("#6a7fe0"), GLAS_AN = c3("#ffc95c");

// ---------- Bauhilfen ----------
let samen = 71; const zu = () => (samen = (samen * 16807) % 2147483647) / 2147483647;
const brett = (B, b, h, t, f, o = {}) => B.dazu(new T.BoxGeometry(b, h, t), f, { art: ART.holz, ...o, y: (o.y || 0) + (o.mitte ? 0 : h / 2) });
// Blatt: wächst aus dem Ursprung nach oben und neigt sich nach +z; a0/a1 Neigung am Fuß und an der Spitze
const blatt = (B, L, b, a0, a1, f, o = {}) => B.flaeche((u, v) => { const q = u * 2 - 1, a = a0 + (a1 - a0) * v * .5, w = b * (o.rund ? Math.sqrt(max(0, 1 - ((v - .53) / .55) ** 2)) : sin(PI * min(1, .1 + .9 * v) ** .8)), k = (o.mulde ?? .3) * b * q * q + (o.kraus || 0) * sin(v * 17 + q * 6) * abs(q); return [q * w, L * v * cos(a) + k * sin(a), L * v * sin(a) - k * cos(a)]; }, o.nu || 2, o.nv || 4, f, { unten: false, ...o });
// Laubballen aus einzelnen Blättchen, Licht wie auf einer Kugel
function laub(B, n, r, gr, f, f2, o = {}) {
  const p = [], N = [], uv = [], ix = [], d = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Vector3();
  for (let i = 0; i < n; i++) {
    const y = 1 - 1.75 * (i + .5) / n, w = i * 2.39996, s = Math.sqrt(max(0, 1 - y * y)); d.set(cos(w) * s, y, sin(w) * s); const k = .84 + .3 * zu();
    a.set(zu() - .5, zu() - .2, zu() - .5).cross(d).normalize(); b.crossVectors(d, a); a.addScaledVector(d, .55).normalize(); const g = gr * (.75 + .5 * zu()), m = p.length / 3;
    for (const [x, z] of [[-1, 0], [0, .52], [1, 0], [0, -.52]]) { q.set(d.x * r[0], d.y * r[1], d.z * r[2]).multiplyScalar(k).addScaledVector(a, x * g).addScaledVector(b, z * g); p.push(q.x, q.y, q.z); q.copy(d).addScaledVector(a, .35 * x).addScaledVector(b, z * .5); q.y += .25; q.normalize(); N.push(q.x, q.y, q.z); uv.push(x, z); }
    ix.push(m, m + 1, m + 2, m, m + 2, m + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return B.dazu(g, f, { f2, art: ART.laub, wind: .5, ...o });
}
function truhe(f = "#b9794a", f2 = HOLZ2) {                                         // Unterteil, Deckel mit Scharnier hinten
  return [(B) => { B.box(1.06, .56, .72, f, { art: ART.holz, rund: .07 }); for (const x of [-.4, .4]) brett(B, .11, .58, .77, GOLD, { x, art: 0 }); brett(B, 1.1, .08, .76, f2, {}); B.dazu(new T.PlaneGeometry(.92, .58), "#ffe08a", { y: .575, rx: -PI / 2, art: ART.licht, glut: 1, unten: false }); for (let i = 0; i < 6; i++) B.kugel(.09, BUNT[i], { x: -.3 + .12 * i, y: .58, z: .12 * ((i * 2) % 3 - 1), n: 6, sy: .6, unten: false }); },
    (B) => { B.flaeche((u, v) => [(u - .5) * 1.1, sin(v * PI) * .34, .37 - cos(v * PI) * .39], 1, 9, f, { art: ART.holz, unten: false });
      for (const s of [-1, 1]) B.flaeche((u, v) => [s * .54, sin(u * PI) * .33 * v, .37 - cos(u * PI) * .38 * v], 9, 1, f2, { art: ART.holz, unten: false });
      for (const x of [-.4, .4]) B.rohr(Array.from({ length: 7 }, (_, i) => [x, sin(i / 6 * PI) * .35, .37 - cos(i / 6 * PI) * .4]), .045, GOLD, { n: 4, l: 9, unten: false });
      B.box(.2, .24, .08, GOLD, { y: -.12, z: .77, rund: .03, unten: false }).kugel(.035, "#5b3b2a", { y: -.01, z: .82, n: 6, unten: false }); }];
}
const pilz = [(B) => { B.dreh([[0, 0], [.2, 0], [.25, .1], [.17, .35], [.14, .7], [.18, .95], [0, .98]], "#ffeedb", { n: 12, art: ART.putz }); B.dreh([[.17, .62], [.3, .55], [.27, .6], [.15, .7]], CREME, { n: 12 }); for (const [x, z, s] of [[.38, .12, .4], [-.34, .2, .3]]) { B.rad(.07 * s * 2, .05 * s * 2, .5 * s, "#ffeedb", { x, z, n: 7 }); B.dreh([[.28 * s * 1.6, 0], [.24 * s * 1.6, .1 * s], [.12 * s, .26 * s], [0, .3 * s]], TON, { x, y: .45 * s, z, n: 9, glut: .55 }); } },
  (B) => { B.dreh([[0, .02], [.3, .0], [.66, -.09], [.72, -.03], [.68, .13], [.52, .34], [.28, .47], [0, .52]], TON, { n: 26, glut: .5, unten: false }); B.dreh([[.12, -.02], [.4, -.05], [.62, -.1]], "#fff3d8", { n: 26, glut: .7, unten: false });
    for (let i = 0; i < 9; i++) { const w = i * 2.4, r = .16 + .052 * i, y = .5 - r * r * .86; B.kugel(.055 + .02 * (i % 3), "#fff6e2", { x: cos(w) * r, y, z: sin(w) * r, sy: .5, n: 9, glut: .8, unten: false }); } }];
function ente(gross, k, f2, sch = "#ff9a3c") {                                      // Körper, Kopf, zwei Füße; blickt nach −z
  return [(B) => { B.dreh([[0, -.2], [.16, -.18], [.25, -.05], [.26, .06], [.2, .17], [.08, .24], [0, .25]], k, { n: 14, sz: 1.32, unten: false }); B.dreh([[.13, 0], [.09, .13], [0, .24]], k, { n: 12, y: .04, z: .26, rx: .85, unten: false });
    for (const s of [-1, 1]) { B.kugel(.17, f2, { x: s * .235, y: .04, z: .05, sx: .32, sy: .72, sz: 1.2, rz: s * .18, n: 10, unten: false }); if (gross) B.kugel(.09, "#4a7be0", { x: s * .28, y: .03, z: .12, sx: .22, sy: .55, sz: 1.2, n: 8, unten: false }); } if (gross) B.ring(.125, .03, "#fff5e2", { y: .24, z: -.17, rx: PI / 2 - .3, n: 12, unten: false }); },
  (B) => { B.kugel(.19, gross ? "#3fae88" : k, { y: .14, n: 14, unten: false }); B.dazu(new T.SphereGeometry(.1, 10, 7), sch, { y: .1, z: -.2, sx: .95, sy: .42, sz: 1.15, unten: false });
    for (const s of [-1, 1]) { B.kugel(.036, "#2b2030", { x: s * .105, y: .185, z: -.145, n: 8, unten: false }).kugel(.013, "#ffffff", { x: s * .1, y: .2, z: -.177, n: 6, art: ART.licht, glut: 1, unten: false }); if (!gross) B.kugel(.034, "#ff9d8a", { x: s * .145, y: .115, z: -.115, n: 6, sx: .5, unten: false }); }
    if (!gross) for (const s of [-1, 0, 1]) blatt(B, .13, .016, s * .4, .9, k, { y: .31, ry: s * .7 + PI, nv: 2, nu: 1 }); },
  ...[0, 1].map(() => (B) => { B.rad(.018, .018, .12, sch, { y: -.11, n: 5, unten: false }); B.dazu(new T.ConeGeometry(.09, .13, 3), sch, { y: -.115, z: -.03, rx: PI / 2, sz: .3, unten: false }); })];
}
// Lavendel: Stängel k mit Neigung, dieselben Plätze für Knospen und Blüten
const LAV = Array.from({ length: 27 }, (_, i) => { const w = i * 2.4, r = .09 + .085 * Math.sqrt(i), n = .12 + r * .85, h = .62 + .22 * ((i * 7) % 11) / 11; return { ry: PI / 2 - w, n, h, x: cos(w) * r * .55, z: sin(w) * r * .55, X: cos(w) * (r * .55 + sin(n) * h), Z: sin(w) * (r * .55 + sin(n) * h), Y: .08 + cos(n) * h }; });

// ---------- Die Arten ----------
// teile: Baufunktionen; an: Drehpunkte; nah: Sichtweite; sch: Schattenhalbmesser; hoch: Mitte des Funkelns; flug: Teile, die man mitnimmt; ton: Farbe beim Zerstieben
const A = {
  hagebutte: { an: [[0, 0, 0], [0, 0, 0]], nah: 50, sch: 1.1, hoch: .9, flug: [1], ton: "#ff4d4d", teile: [
    (B) => { B.kugel(.5, "#2a7a4a", { y: .5, sx: 1.25, sy: .95, n: 9, art: ART.laub }); B.hin(0, .55, 0, 0, 1, (B) => laub(B, 210, [.78, .62, .66], .125, "#1f8048", "#62c453")); B.hin(.55, .32, .2, 1, 1, (B) => laub(B, 70, [.38, .34, .36], .115, "#1f8048", "#58ba50")); B.hin(-.56, .34, .12, 2, 1, (B) => laub(B, 70, [.4, .36, .36], .115, "#1f8048", "#58ba50"));
      for (const [x, y, z] of [[-.3, .98, .42], [.42, .82, .5], [-.7, .5, .4]]) for (let i = 0; i < 5; i++) blatt(B, .11, .05, 1, 1.4, "#ff9fbd", { x, y, z, ry: i * 1.257, nu: 1, nv: 2 }); },
    (B) => { for (const [x, y, z] of [[.02, .72, .7], [-.4, .7, .6], [.34, .5, .72], [-.16, .42, .74], [.62, .62, .5], [-.72, .66, .38], [.18, 1.02, .5], [-.2, 1.1, .34], [.5, .98, .3], [-.55, .96, .3], [.72, .34, .5]]) { B.kugel(.085, "#ff3b3f", { x, y, z, sy: 1.25, n: 8, unten: false, glut: .15 }).kugel(.034, "#4a2c25", { x, y: y - .1, z, n: 5, unten: false }); } }] },
  knopf: { an: [[0, 0, 0]], nah: 42, sch: .4, hoch: .8, schwebt: .85, flug: [0], teile: [
    (B) => { B.dreh([[0, -.045], [.24, -.045], [.33, -.06], [.36, 0], [.33, .06], [.26, .045], [.23, .02], [0, .02]], TON, { n: 22, rx: PI / 2, unten: false }); for (const s of [-1, 1]) { for (const [x, y] of [[-.075, -.075], [.075, -.075], [-.075, .075], [.075, .075]]) B.rad(.034, .034, .012, "#4b3350", { x, y, z: s > 0 ? .024 : -.049, rx: PI / 2, n: 8, mitte: 1, unten: false }); for (const r of [-1, 1]) B.rohr([[-.075, -.075 * r, s > 0 ? .026 : -.05], [0, 0, s > 0 ? .06 : -.085], [.075, .075 * r, s > 0 ? .026 : -.05]], .017, "#fff3d6", { n: 4, l: 5, unten: false }); } }] },
  pigment: { an: [[0, 0, 0], [0, .72, .05]], nah: 46, sch: .45, hoch: .95, flug: [1], teile: [
    (B) => { B.rohr([[0, -.1, 0], [.03, .3, -.02], [0, .74, .05]], .032, GRUEN, { n: 6, l: 6, wind: .4 }); for (let i = 0; i < 5; i++) blatt(B, .5 + .1 * (i % 2), .085, .35, 1.9, GRUEN, { f2: GRUEN2, ry: i * 1.257 + .4, art: ART.laub, wind: .3 }); },
    (B) => { for (let i = 0; i < 6; i++) blatt(B, .46, .2, .3, 2.1, TON, { ry: i * PI / 3, glut: .35, nu: 4, nv: 6, mulde: .8, rund: 1 }); for (let i = 0; i < 5; i++) blatt(B, .34, .15, .05, .9, TON2, { ry: i * 1.257 + .3, glut: .5, nu: 4, nv: 5, mulde: .8, rund: 1 }); B.kugel(.085, "#fff0a8", { y: .13, n: 9, glut: .9, unten: false }); for (let i = 0; i < 6; i++) B.kugel(.026, "#fff7cf", { x: cos(i) * .1, y: .25 + .03 * (i % 2), z: sin(i) * .1, n: 5, glut: 1, unten: false }); }] },
  glocke: { an: [[0, 0, 0], [0, 2.2, 0], [0, 2.12, 0]], nah: 75, sch: 1, hoch: 1.5, y: .3, ton: GOLD, teile: [
    (B) => { for (const s of [-1, 1]) { B.box(.17, 2.35, .17, HOLZ, { x: s * .64, art: ART.holz, rund: .05 }); brett(B, .1, .55, .1, HOLZ2, { x: s * .47, y: 1.74, rz: s * -.75 }); B.box(.3, .16, .3, "#c8553d", { x: s * .64, art: ART.holz, rund: .05 }); B.kugel(.09, GOLD, { x: s * .64, y: 2.46, n: 8, unten: false }); }
      B.rohr([[-.74, 2.24, 0], [-.3, 2.32, 0], [.3, 2.32, 0], [.74, 2.24, 0]], .095, HOLZ2, { n: 7, l: 8, art: ART.holz, unten: false }); for (let i = 0; i < 7; i++) { const q = i / 6 - .5; B.dazu(new T.ConeGeometry(.075, .17, 3), BUNT[i % 6], { x: q * 1.12, y: 2.12 - .16 * (1 - 4 * q * q), z: .13, rx: PI, sz: .3, unten: false }); } },
    (B) => { B.dreh([[0, -.06], [.1, -.07], [.2, -.16], [.27, -.38], [.31, -.62], [.42, -.8], [.44, -.86], [.38, -.86], [.28, -.66], [0, -.2]], GOLD, { n: 20, unten: false, glut: .14 }); B.ring(.3, .025, "#ff7a5c", { y: -.56, rx: PI / 2, n: 20, unten: false }).ring(.075, .03, "#e0a030", { y: -.03, n: 10, unten: false }); },
    (B) => { B.rad(.025, .025, .72, EISEN, { y: -.8, n: 5, unten: false }).kugel(.11, "#a8743a", { y: -.82, n: 9, unten: false }); B.rad(.02, .02, .55, "#ffe0a4", { y: -1.42, n: 5, art: ART.stoff, unten: false }).kugel(.07, "#ff6b5e", { y: -1.46, n: 7, sy: 1.5, unten: false }); }] },
  puppe: { an: [[0, 0, 0], [0, .35, 0]], nah: 60, sch: .8, hoch: 1.4, ton: "#ffd56a", teile: [
    (B) => { B.rad(.09, .08, .7, HOLZ2, { n: 7, art: ART.holz }); for (let i = 0; i < 4; i++) brett(B, .1, .09, .85, HOLZ2, { ry: i * PI / 4, y: .02 }); },
    (B) => { const S = "#f0c25a", S2 = "#ffe49a"; B.dreh([[0, 0], [.26, .02], [.36, .3], [.34, .62], [.24, .9], [0, .98]], S, { n: 12, f2: S2, art: ART.stoff, unten: false });
      for (let i = 0; i < 16; i++) blatt(B, .34, .035, 2.6, 2.1, i % 2 ? S : S2, { y: .1, ry: i * .393, nu: 1, nv: 2 });
      for (const s of [-1, 1]) { B.rad(.12, .1, .62, S, { mitte: 1, x: s * .5, y: .78, rz: s * -1.45, n: 8, art: ART.stoff, unten: false }); for (let i = 0; i < 6; i++) blatt(B, .28, .035, .35, .7, S2, { x: s * .84, y: .8, rz: s * -1.45, ry: i * 1.05, nu: 1, nv: 2 }); B.ring(.115, .03, "#ff5f5a", { x: s * .8, y: .79, rz: s * .1, ry: PI / 2, n: 9, unten: false }); }
      B.ring(.23, .05, "#ff5f5a", { y: .92, rx: PI / 2, n: 12, unten: false }); B.kugel(.3, "#f7dca8", { y: 1.2, n: 14, sy: 1.02, art: ART.stoff, unten: false });
      for (const s of [-1, 1]) B.rad(.06, .06, .03, s > 0 ? "#3f7fe0" : "#4b3350", { x: s * .11, y: 1.24, z: .275, rx: PI / 2, n: 9, mitte: 1, unten: false }); B.rohr([[-.13, 1.1, .27], [0, 1.045, .285], [.13, 1.1, .27]], .017, "#7a4334", { n: 4, l: 5, unten: false });
      B.dreh([[.46, 0], [.48, .03], [.27, .07], [.2, .32], [.08, .5], [0, .52]], "#3fae9a", { y: 1.38, n: 14, rz: .12, art: ART.stoff, unten: false }).ring(.255, .035, "#ffc436", { y: 1.47, rx: PI / 2, n: 14, unten: false });
      for (const [r, f, z] of [[.24, "#fff4dc", .325], [.17, "#ff6250", .345], [.1, "#fff4dc", .365], [.045, "#ff6250", .385]]) B.rad(r, r, .03, f, { y: .48, z, rx: PI / 2 - .05, n: 14, mitte: 1, unten: false }); }] },
  kiste: { an: [[0, 0, 0], [0, .56, -.37]], nah: 60, sch: .85, hoch: .7, ton: GOLD, teile: truhe("#c07a45", "#2f9c94") },
  flasche: { an: [[0, .16, 0]], nah: 44, sch: .5, hoch: .5, flug: [0], ton: "#6fe0c8", teile: [
    (B) => { const o = { rz: -1.15, unten: false }; B.dreh([[0, 0], [.17, 0], [.19, .06], [.19, .44], [.15, .56], [.07, .66], [.065, .84], [.085, .85], [.085, .9], [0, .9]], "#2fc9a4", { n: 14, ...o, x: -.38, y: .05, glut: .25 }); B.dreh([[.193, 0], [.193, .24]], "#fff1cf", { n: 14, ...o, x: -.264, y: .102, art: ART.stoff }); B.dreh([[.2, 0], [.2, .05]], "#ff6250", { n: 14, ...o, x: -.18, y: .139 }); B.rad(.07, .08, .15, "#d9a060", { x: .5, y: .443, rz: -1.15, n: 8, mitte: 1, art: ART.holz, unten: false }); }] },
  lavendel: { an: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], nah: 46, sch: .7, hoch: .9, ton: "#a77bff", teile: [
    (B) => { laub(B, 46, [.42, .26, .42], .16, "#3f9a68", "#a6e08a", { y: .2 }); for (const s of LAV) B.rad(.015, .011, s.h, "#5cc46a", { mitte: 1, x: (s.x + s.X) / 2, z: (s.z + s.Z) / 2, y: (.08 + s.Y) / 2, n: 3, ry: s.ry, rx: s.n, wind: .7 }); },
    (B) => { for (const s of LAV) B.dreh([[.02, 0], [.045, .05], [.03, .13], [0, .19]], "#4fc05e", { f2: "#b27cff", x: s.X, y: s.Y, z: s.Z, ry: s.ry, rx: s.n * .8, n: 4, wind: .7, glut: .3 }); },
    (B) => { for (const s of LAV) B.dreh([[.03, 0], [.085, .07], [.05, .13], [.078, .19], [.035, .28], [0, .37]], "#7a45e0", { f2: "#d3a8ff", x: s.X, y: s.Y - .02, z: s.Z, ry: s.ry, rx: s.n * .8, n: 5, wind: .7, glut: .4 }); }] },
  stoff: { an: [[0, 0, 0], [0, 1.5, 0]], nah: 60, sch: .7, hoch: 1.1, flug: [1], ton: "#ff8fa8", teile: [
    (B) => { B.rohr([[.02, -.1, 0], [-.03, .8, 0], [.05, 1.62, 0]], .05, HOLZ2, { n: 6, l: 6, art: ART.holz }); B.rohr([[-.55, 1.42, 0], [0, 1.5, .02], [.6, 1.56, 0]], .035, HOLZ2, { n: 5, l: 5, art: ART.holz }); },
    (B) => { for (let i = 0; i < 5; i++) B.flaeche((u, v) => { const q = (i + u) / 5; return [(q - .5) * 1.12 * (1 - .1 * v), -.02 + (q - .5) * .12 - v * (1.02 + .1 * sin(q * 9)), .07 + .1 * sin(q * 13 + v * 2.5) * v + .06 * sin(v * 5 + q * 4)]; }, 3, 8, i % 2 ? "#fff1d4" : ["#ff5f7a", 0, "#ffb93c", 0, "#3fb8a8"][i], { art: ART.stoff, uu: .1, unten: false }); B.flaeche((u, v) => [(u - .5) * 1.12, .04 + (u - .5) * .12 - v * .32, -.06 - .04 * v], 5, 2, "#ff8f6b", { art: ART.stoff, unten: false }); }] },
  mehlspur: { an: [[0, 0, 0], [0, 0, 0]], nah: 46, sch: 0, hoch: .5, ton: "#c08bff", teile: [
    (B) => { for (const [x, z, r, h, f] of [[0, 0, .72, .16, 0], [.62, -.55, .46, .12, 1], [-.45, -.75, .36, .1, 0], [.3, -1.2, .3, .08, 1], [-.62, .4, .28, .08, 0]]) B.dreh([[r, -.12], [r * .8, h * .35], [r * .45, h * .85], [0, h]], "#8b4fe0", { x, z, n: 14, y: .05, sz: .8, f2: f ? "#ffc845" : "#e0a0ff", glut: .22, unten: false }); for (const [x, z] of [[.1, .2], [.42, -.28], [.16, -.7], [.5, -1.02]]) B.dazu(new T.SphereGeometry(.11, 8, 5), "#7a48c8", { x, z, y: .19, sy: .16, sz: 1.4, unten: false }); },
    (B) => { B.dreh([[0, 0], [.24, .02], [.31, .2], [.27, .44], [.12, .56], [.17, .68], [.1, .66], [0, .55]], "#e8c48a", { x: -.72, z: -.18, y: .02, rz: 1.05, ry: -.4, n: 12, art: ART.stoff }); B.dreh([[.13, .53], [.145, .56], [.13, .59]], "#8b4fd8", { x: -.72, z: -.18, y: .02, rz: 1.05, ry: -.4, n: 12 }); }] },
  sack: { an: [[0, 0, 0]], nah: 60, sch: .6, hoch: .8, flug: [0], ton: "#c08bff", teile: [
    (B) => { B.dreh([[0, 0], [.32, .02], [.42, .22], [.4, .48], [.26, .7], [.13, .78], [.24, .96], [.17, .94], [0, .8]], "#f0cd92", { n: 16, art: ART.stoff }); B.ring(.14, .035, "#8b4fd8", { y: .78, rx: PI / 2, n: 14, unten: false }); for (const s of [-1, 1]) B.kugel(.07, "#8b4fd8", { x: s * .1, y: .77, z: .15, sx: 1.4, sz: .5, n: 7, unten: false });
      for (let i = 0; i < 4; i++) B.box(.07, .2, .02, "#7a45d0", { mitte: 1, x: cos(i * PI / 2 + .4) * .12, y: .36 + sin(i * PI / 2 + .4) * .12, z: .42, rz: i * PI / 2 + .4 - PI / 2, rx: -.05, rund: .01, unten: false }); B.kugel(.045, GOLD, { y: .36, z: .43, n: 8, unten: false }); B.kugel(.13, "#ffd76a", { y: .88, n: 8, sy: .5, glut: .6, unten: false }); }] },
  hohlbaum: { an: [[0, 0, 0]], nah: 48, sch: 0, hoch: 1.2, y: 1.25, vor: -1.4, ton: "#ffd45c", teile: [
    (B) => { for (const s of [-1, 1]) B.kugel(.145, "#ffe27a", { x: s * .2, sz: .4, sy: 1.1, n: 12, art: ART.licht, glut: 1, unten: false }).kugel(.065, "#241a30", { x: s * .19, z: .045, sz: .4, sy: 1.35, n: 8, unten: false }).kugel(.026, "#ffffff", { x: s * .19 + .03, y: .05, z: .075, n: 5, art: ART.licht, glut: 1, unten: false }); }] },
  laterne: { an: [[0, 0, 0], [.62, 2.42, 0]], nah: 85, sch: .6, hoch: 1.9, ton: "#ffcf6a", teile: [
    (B) => { const P = "#2f8f94"; B.rohr([[0, -.2, 0], [.05, 1.3, 0], [-.02, 2.3, 0], [.18, 2.72, 0], [.5, 2.72, 0], [.62, 2.5, 0]], .065, P, { n: 7, l: 18 }); B.dreh([[.26, 0], [.22, .14], [.1, .24], [.07, .4]], "#c8553d", { n: 10 }); for (const y of [.42, 1.6]) B.ring(.075, .03, GOLD, { x: y > 1 ? .035 : .02, y, rx: PI / 2, n: 10, unten: false }); B.kugel(.055, GOLD, { x: .62, y: 2.47, n: 7, unten: false }); B.rohr([[-.02, 2.1, 0], [.25, 2.25, 0], [.32, 2.68, 0]], .025, GOLD, { n: 4, l: 6, unten: false }); },
    (B) => { const P = "#c8553d"; B.dreh([[.32, -.18], [.3, -.14], [.14, -.03], [.05, .03], [0, .05]], P, { n: 8, unten: false }); B.dreh([[0, -.66], [.15, -.66], [.23, -.42], [.2, -.17], [0, -.16]], TON, { n: 8, art: ART.licht, glut: 1, unten: false }); B.dreh([[0, -.75], [.1, -.74], [.19, -.65], [0, -.64]], P, { n: 8, unten: false }); for (let i = 0; i < 4; i++) { const w = i * PI / 2 + PI / 4; B.rohr([[cos(w) * .16, -.66, sin(w) * .16], [cos(w) * .245, -.42, sin(w) * .245], [cos(w) * .22, -.16, sin(w) * .22]], .018, GOLD, { n: 4, l: 4, unten: false }); } }] },
  klangpilz: { an: [[0, 0, 0], [0, .93, 0]], nah: 60, sch: .8, hoch: 1.2, teile: pilz },
  schluessel: { an: [[0, 0, 0]], nah: 42, sch: .4, hoch: .8, schwebt: .9, flug: [0], ton: "#ffe07a", teile: [
    (B) => { const G = "#f7bf3a"; B.ring(.19, .05, G, { y: .28, n: 18, unten: false, glut: .15 }).kugel(.07, "#8a5cf0", { y: .28, n: 9, glut: .5, unten: false }); for (let i = 0; i < 3; i++) B.kugel(.055, G, { x: cos(i * 1.57) * .25, y: .28 + sin(i * 1.57) * .25, n: 7, unten: false }); B.rad(.05, .05, .5, G, { y: -.4, n: 9, unten: false, glut: .15 }).ring(.07, .03, "#e09a2c", { y: .04, rx: PI / 2, n: 10, unten: false }); B.box(.2, .07, .06, G, { x: .12, y: -.34, rund: .02, unten: false }).box(.14, .07, .06, G, { x: .1, y: -.2, rund: .02, unten: false }); }] },
  salat: { an: [[0, 0, 0]], nah: 42, sch: .6, hoch: .6, gr: 1.35, flug: [0], ton: "#b6f06a", teile: [
    (B) => { for (const [n, L, b, a, e, f, y] of [[7, .46, .2, .9, 1.9, "#17803a", .1], [6, .4, .18, .5, 1.3, "#36a03a", .12], [5, .34, .15, .1, .7, "#6cc23f", .14]]) for (let i = 0; i < n; i++) blatt(B, L, b, a, e, f, { f2: a > .8 ? "#4fb545" : a > .3 ? "#86d24a" : "#c4ec70", y, ry: i / n * 2 * PI + a * 3, nu: 4, nv: 6, kraus: .035, mulde: .6, rund: 1, glut: .12 }); B.kugel(.16, "#d4f590", { y: .26, n: 10, unten: false, glut: .15 }); }] },
  ente: { an: [[0, .26, 0], [0, .42, -.16], [-.1, .13, .02], [.1, .13, .02]], nah: 46, sch: .36, hoch: .5, ton: "#ffe27a", lauf: 1, teile: ente(0, TON, TON2) },
  entenmutter: { an: [[0, .26, 0], [0, .45, -.18], [-.1, .13, .02], [.1, .13, .02]], nah: 55, sch: .62, hoch: 1, gr: 1.85, ton: "#ffe27a", lauf: 1, teile: ente(1, "#d08a5a", "#f5cf9a", "#ffa640") },
  angelplatz: { an: [[0, 0, 0], [0, 0, 0]], nah: 60, sch: 0, hoch: .4, ton: "#aef2ff", teile: [
    (B) => { B.kugel(.16, "#ff5a4d", { n: 12, y: .07, unten: false }).dreh([[.165, 0], [.13, -.1], [0, -.16]], "#fff6e6", { n: 12, y: .06, unten: false }).ring(.16, .018, "#fff6e6", { y: .07, rx: PI / 2, n: 14, unten: false }).rad(.02, .012, .3, "#fff6e6", { y: .2, n: 5, unten: false }).kugel(.035, GOLD, { y: .52, n: 6, unten: false }); },
    (B) => { B.dazu(new T.SphereGeometry(.2, 12, 8), "#ffb04d", { sx: .42, sy: .72, sz: 1.5, f2: "#ff6f5a", unten: false }); for (const s of [-1, 1]) { blatt(B, .26, .1, s > 0 ? .9 : 2.2, s > 0 ? .9 : 2.2, "#ffd45c", { z: .25, nu: 1, nv: 2 }); B.kugel(.03, "#241a30", { x: s * .07, y: .04, z: -.2, n: 5, unten: false }); } blatt(B, .16, .1, .5, .9, "#ffd45c", { y: .1, nu: 1, nv: 2 }); }] },
  tor: { an: [[-2.2, 0, 0], [2.2, 0, 0]], nah: 100, sch: 0, hoch: 1.8, weite: 1.8, ton: "#c08bff", teile: [1, -1].map((s) => (B) => {
    for (let i = 0; i < 5; i++) { const x = s * (.23 + i * .43), h = 2.75 + .85 * sin((i + 1) / 5.6 * PI / 2); B.box(.41, h, .15, i % 2 ? "#7a4fb8" : "#8c5fcb", { x, y: .06, art: ART.holz, rund: .035 }); } for (const y of [.55, 2.2]) { brett(B, 2.1, .16, .22, GOLD, { x: s * 1.08, y, art: 0 }); for (let i = 0; i < 5; i++) B.kugel(.05, "#fff0b0", { x: s * (.23 + i * .43), y: y + .08, z: .12, n: 6, unten: false }); }
    brett(B, 2.3, .13, .19, "#4f3490", { x: s * 1.08, y: 1.36, rz: s * .66 }); B.ring(.14, .032, GOLD, { x: s * 1.84, y: 1.42, z: .16, n: 12, unten: false }); for (let i = 0; i < 5; i++) blatt(B, .2, .07, 0, 0, "#ffe08a", { x: s * 1.08, y: 2.72, z: .1, rz: i * 1.257, glut: .8, nu: 2, nv: 2 }); }) },
  feuerwerk: { an: [[0, 0, 0], [0, .5, 0]], nah: 60, sch: 1, hoch: 1.2, ton: "#ff8fd0", teile: [
    (B) => { B.box(1.5, .5, .8, "#3f9fc8", { art: ART.holz, rund: .05 }); for (const y of [.04, .36]) brett(B, 1.56, .09, .86, "#ffc436", { y }); for (let i = 0; i < 5; i++) B.kugel(.07, BUNT[i], { x: -.5 + i * .25, y: .27, z: .41, sz: .3, n: 7, unten: false }); B.rohr([[.76, .3, .1], [1, .2, .2], [1.05, .06, .4], [1.3, .06, .5]], .025, "#fff0c8", { n: 4, l: 10 }); },
    (B) => { for (let i = 0; i < 7; i++) { const x = -.54 + i * .18, z = i % 2 ? .16 : -.14, h = .62 + .2 * ((i * 3) % 4) / 3, f = BUNT[i % 6], o = { x, z, rz: -x * .22, n: 9, unten: false }; B.rad(.095, .095, h, f, { ...o, y: -.02 }); B.ring(.097, .018, "#fff4dc", { x: x + x * .22 * h * .5, y: h * .5, z, rx: PI / 2, n: 9, unten: false }); B.dreh([[.14, 0], [.06, .17], [0, .3]], BUNT[(i + 2) % 6], { ...o, x: x + x * .22 * h, y: h - .03 }); } }] },
  kueche: { an: [[0, 0, 0], [0, .92, 0], [0, .1, 0]], nah: 60, sch: 1.1, hoch: 1.4, ton: "#ffb04d", teile: [
    (B) => { for (let i = 0; i < 9; i++) { const w = i * .698; B.kugel(.14 + .03 * (i % 3), i % 2 ? "#b8a4c8" : "#e0c4b0", { x: cos(w) * .62, z: sin(w) * .62, y: .06, n: 7, sy: .8, art: ART.stein }); } for (let i = 0; i < 4; i++) B.rad(.06, .06, .9, HOLZ2, { y: .1, ry: i * .8, rx: PI / 2 - .15, n: 6, mitte: 1, art: ART.holz });
      const K = "#4a6fb8"; B.dreh([[0, .3], [.3, .32], [.5, .48], [.56, .7], [.5, .9], [.45, .98], [.53, 1.04], [.47, 1.06], [.42, .97], [.4, .95]], K, { n: 20 }); B.dreh([[.565, .66], [.578, .7], [.56, .74]], GOLD, { n: 20 }); B.dreh([[.43, .97], [.2, .985], [0, .97]], "#ff7a4a", { n: 16, glut: .4, unten: false }); for (const s of [-1, 1]) B.ring(.1, .025, GOLD, { x: s * .58, y: .84, ry: PI / 2, n: 10, unten: false }); for (let i = 0; i < 3; i++) B.rad(.045, .035, .52, K, { x: cos(i * 2.09 + .5) * .42, z: sin(i * 2.09 + .5) * .42, n: 6 }); for (let i = 0; i < 4; i++) B.kugel(.07, ["#fff0b8", "#8fce62"][i % 2], { x: cos(i * 1.6) * .22, y: .985, z: sin(i * 1.6) * .22, sy: .5, n: 6, unten: false }); },
    (B) => { B.rad(.03, .035, 1, HOLZ, { x: .14, y: -.02, rz: -.32, n: 6, art: ART.holz, unten: false }).kugel(.1, HOLZ, { x: .13, y: .02, sz: .5, n: 8, art: ART.holz, unten: false }); },
    (B) => { for (const [x, z, h, f, r] of [[0, .3, .46, "#ff8a2b", .16], [-.22, .22, .36, "#ff6a2b", .13], [.22, .24, .38, "#ff6a2b", .13], [0, .36, .28, "#ffe27a", .09], [.1, -.2, .3, "#ff8a2b", .14]]) B.dreh([[0, 0], [r, .06], [r * .8, h * .4], [0, h]], f, { x, z, n: 7, art: ART.licht, glut: 1, unten: false }); }] },
  reiseschild: { an: [[0, 0, 0], [0, 1.95, .1]], nah: 70, sch: .7, hoch: 1.7, ton: "#ff8f6b", teile: [
    (B) => { B.rad(.1, .08, 2.55, HOLZ, { n: 8, art: ART.holz }).kugel(.12, GOLD, { y: 2.6, n: 9, unten: false }); B.box(1.15, .12, .12, HOLZ2, { y: 2.1, z: .04, art: ART.holz, rund: .04 }); for (const [x, z, s] of [[.24, .1, .2], [-.2, .16, .17], [.02, -.2, .2]]) B.kugel(s, "#c8b0c8", { x, z, y: .05, n: 7, sy: .7, art: ART.stein }); },
    (B) => { for (const s of [-1, 1]) B.rad(.015, .015, .2, EISEN, { x: s * .38, y: -.05, n: 4, unten: false }); B.box(1.05, .95, .1, "#fff0cf", { y: -1, glut: .3, rund: .06, unten: false }); for (const y of [-1.02, -.12]) brett(B, 1.12, .07, .13, "#2f9c94", { y, unten: false });
      for (let i = 0; i < 5; i++) B.flaeche((u, v) => { const q = ((i + u) / 5 - .5) * 2, h = v * 2 - 1, r = .27 * Math.sqrt(max(0, 1 - h * h * (h < 0 ? .86 : 1))); return [q * r, -.42 + h * .3, .06 + .05 * (1 - q * q) * (1 - h * h)]; }, 2, 7, i % 2 ? "#ffc436" : "#ff5f7a", { unten: false }); for (const s of [-1, 1]) B.rad(.008, .008, .13, HOLZ2, { x: s * .07, y: -.83, z: .07, n: 3, unten: false }); B.box(.2, .13, .05, "#a8703f", { y: -.94, z: .075, rund: .02, unten: false }); }] },
  schatz: { an: [[0, -.16, 0], [0, .4, -.37], [0, 0, 0]], nah: 55, sch: .95, hoch: .7, ton: GOLD, teile: [...truhe("#8a5fd0", "#ff7aa0"), (B) => { for (let i = 0; i < 9; i++) { const w = i * .698 + .2; B.kugel(.24 + .05 * (i % 3), i % 2 ? "#c08a54" : "#d8a468", { x: cos(w) * .78, z: sin(w) * .62, y: .02, sy: .55, n: 7, art: ART.stein }); } brett(B, .06, .95, .06, HOLZ, { x: .92, z: -.2, rz: -.25 }); B.box(.24, .32, .05, EISEN, { x: .9, y: -.12, z: -.2, rz: -.25, rund: .02 }); }] },
  // Die Form dieser Dinge kommt aus den Ortsmodulen, hier nur Funkeln und Licht
  quelle: { hoch: 1.4, weite: 1.7, nah: 60, ton: "#7fd8ff" }, bienenstock: { hoch: 1.2, nah: 50, ton: "#ffd257" }, herzbaum: { hoch: 2.2, weite: 2.2, nah: 70, ton: "#8affc8" }, ballon: { hoch: 1.6, weite: 1.6, nah: 70, ton: "#ff9a7a" },
};
if (FERTIG2) { const N = dinge2({ brett, blatt, truhe, TON, GOLD, GRUEN, GRUEN2, BUNT }); if (ZWEI) Object.assign(A, N); else A.waermflasche = N.waermflasche; }   // Überberg; im Tal liegen nur die Wärmflaschen
const EINFACH = { hoch: 1, nah: 50, ton: "#ffe08a" };
const PFLUECK = { hagebutte: 1, pigment: 1, knopf: 1, salat: 1, schluessel: 1, stoff: 1, flasche: 1, sack: 1, ...PFLUECK2 };
const IMMER = { quelle: 1, kueche: 1, reiseschild: 1, ballon: 1, pigment: 1, angelplatz: 1, schatz: 1, gondel: 1, rutsche: 1, obst: 1 };   // immer benutzbar: funkelt nur schwach, außer die Quest führt hin
const artVon = (d) => d.art === "kiste" && d.d?.mehl ? "sack" : ZWEI ? form2(d) : d.art;

// Baut jede Art einmal: Punkte, Flächen und Teilnummer hintereinander
function backe(a) {
  samen = 71; const G = a.teile.map((f) => { const B = new Bau(); f(B); return B.geo(); }), nP = G.reduce((s, g) => s + g.attributes.position.count, 0), nI = G.reduce((s, g) => s + g.index.count, 0);
  const o = { nP, nI, pos: new Float32Array(nP * 3), nor: new Float32Array(nP * 3), farb: new Float32Array(nP * 3), dat: new Float32Array(nP * 4), fl: new Float32Array(nP * 2), teil: new Float32Array(nP), ix: new Uint16Array(nI) }; let p = 0, i = 0;
  G.forEach((g, t) => { const n = g.attributes.position.count, q = g.attributes; o.pos.set(q.position.array, p * 3); o.nor.set(q.normal.array, p * 3); o.farb.set(q.farb.array, p * 3); o.dat.set(q.daten.array, p * 4); o.fl.set(q.fl.array, p * 2); o.teil.fill(t, p, p + n); for (let k = 0; k < g.index.count; k++) o.ix[i + k] = g.index.array[k] + p; p += n; i += g.index.count; g.dispose(); });
  for (let k = 0; k < nP; k++) if (o.farb[k * 3] > .994 && o.farb[k * 3] < .998 && o.farb[k * 3 + 1] < .006) { o.farb[k * 3 + 1] = o.farb[k * 3 + 2] > .9 ? 1 : .8; o.farb[k * 3] = 2; }
  return o;
}

// ---------- Shader ----------
const V_DING = /* glsl */`attribute vec3 farb;attribute vec4 daten;attribute vec2 fl;attribute float teil;uniform highp sampler2D uTeile;varying vec3 w,n,o,fa;varying vec4 v;varying vec2 uf;varying float vBlitz,vDurch;
void main(){int r=int(teil+.5);vec4 a=texelFetch(uTeile,ivec2(0,r),0),b=texelFetch(uTeile,ivec2(1,r),0),c=texelFetch(uTeile,ivec2(2,r),0),e=texelFetch(uTeile,ivec2(3,r),0);vec2 g=texelFetch(uTeile,ivec2(4,r),0).rg;vDurch=g.y;
 vec4 q=vec4(position,1.);vec3 z=vec3(dot(a,q),dot(b,q),dot(c,q));z.xz+=vec2(.09,.045)*wind(z.xz,.3)*daten.w;w=z;n=vec3(dot(a.xyz,normal),dot(b.xyz,normal),dot(c.xyz,normal));o=position;
 fa=farb.x>1.5?mix(vec3(1.),e.rgb,farb.y):farb;v=daten;v.z=min(v.z*g.x,1.);uf=fl;vBlitz=e.a;gl_Position=projectionMatrix*viewMatrix*vec4(z,1.);}`;
const F_DING = LICHT + FRAG.replace("uniform float uBlitz,uBunt;", "varying float vBlitz,vDurch;uniform float uBunt;\n#define uBlitz vBlitz\n").replace("if(q<.9){", "if(vDurch>.5&&q<.9){");
// Blättchen: 0 Schatten, 1 Lichtfleck am Boden, 2 Stern, 3 Lichthof, 4 Ring am Boden, 5 Staub. Farbe vorvervielfacht, darum gehen Schatten und Leuchten in einem Aufruf. Lichthöfe rücken in der Tiefe vor, damit sie nicht in den Boden schneiden.
const V_BLATT = /* glsl */`attribute vec4 ort;attribute vec3 wie,ton;varying vec2 u;varying vec3 k,f;
void main(){u=position.xy;k=wie;f=ton;vec3 P=ort.xyz,w;float s=ort.w;
 if(wie.x<1.5||(wie.x>3.5&&wie.x<4.5)){vec2 p=u*s;if(wie.x<.5){vec2 q=-normalize(uSun.xz);p=vec2(-q.y,q.x)*u.x*s+q*(u.y*s*1.25+s*.4);}w=P+vec3(p.x,0.,p.y);w.y=max(P.y,hoehe(w.xz))+.07;}
 else{vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),h=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w=P+(r*u.x+h*u.y)*s;}
 k.y*=1.-smoothstep(45.,85.,length(w-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(wie.x<1.5||wie.x>3.5)gl_Position.z-=.0008*gl_Position.w;
 if(wie.x>2.5&&wie.x<3.5){vec4 q=projectionMatrix*viewMatrix*vec4(w+normalize(cameraPosition-P)*s*1.1,1.);gl_Position.z=q.z/q.w*gl_Position.w;}${ZWEI ? BLATT2_V : ""}}`;
const F_BLATT = /* glsl */`varying vec2 u;varying vec3 k,f;
void main(){float r=length(u);vec4 c=vec4(0.);
 if(k.x<.5){float a=(1.-smoothstep(.1,1.,r))*.5*k.y*(1.-.35*uNacht);c=vec4(uDunkel*.8*a,a);}
 else if(k.x<1.5){float a=max(0.,exp(-r*r*3.2)-.04)*k.y;c=vec4(f*a,a*.25);}
 else if(k.x<2.5){vec2 q=abs(u);float a=max(0.,1.-r)*exp(-q.x*q.y*46.)*smoothstep(1.,.2,max(q.x,q.y))+exp(-r*r*26.);a=min(a,1.)*k.y;c=vec4(mix(f,vec3(1.),smoothstep(.35,.02,r)*.9)*a,a*.85);}
 else if(k.x<3.5){float a=(max(0.,exp(-r*r*4.5)-.012)*.55+exp(-r*r*30.)*.35)*k.y*(.45+.55*uNacht);c=vec4(f*a,0.);}
 else if(k.x<4.5){float d=abs(r-k.z)/(.05+.05*k.z);float a=exp(-d*d)*(1.-k.z)*k.y*smoothstep(1.,.95,r);c=vec4(f*a,a*.8);}
 else if(k.x<5.5){float a=max(0.,exp(-r*r*3.)-.05)*k.y;c=vec4(f*a,a);}
 ${ZWEI ? BLATT2_F : ""}if(c.a+c.r+c.g+c.b<.004)discard;gl_FragColor=c;}`;

export function baueDingeBild(szene, R) {
  // Gebacken wird, was es in diesem Gebiet gibt; alles andere erst, wenn es auftaucht
  const vorrat = {}, form = (n) => vorrat[n] ||= A[n]?.teile ? backe(A[n]) : null, hier = ZWEI ? new Set(["ente", ...DINGPLAETZE.map(artVon)]) : null; for (const n in A) if (!hier || hier.has(n)) form(n);
  const gruppe = new T.Group(); gruppe.name = "dinge"; szene.add(gruppe);
  // ---------- Gemeinsames Netz ----------
  const geo = new T.BufferGeometry(), F = {}; for (const [n, k, q] of [["position", 3, "pos"], ["normal", 3, "nor"], ["farb", 3, "farb"], ["daten", 4, "dat"], ["fl", 2, "fl"], ["teil", 1, "teil"]]) { const at = F[q] = new T.BufferAttribute(new Float32Array(PUNKTE * k), k); at.setUsage(T.DynamicDrawUsage); geo.setAttribute(n, at); }
  const index = new T.BufferAttribute(new Uint16Array(DREIECKE * 3), 1); index.setUsage(T.DynamicDrawUsage); geo.setIndex(index); geo.setDrawRange(0, 0);
  const lage = new Float32Array(TEILE * 5 * 4), tex = new T.DataTexture(lage, 5, TEILE, T.RGBAFormat, T.FloatType); tex.needsUpdate = true; VORAB.add(tex);
  const netz = new T.Mesh(geo, mat(V_DING, F_DING, { uTeile: { value: tex }, uBlitz: { value: 0 }, uBunt: { value: 1 } }, { side: T.DoubleSide })); netz.frustumCulled = false; netz.renderOrder = 3; gruppe.add(netz);
  // ---------- Lichtblättchen ----------
  const bg = new T.InstancedBufferGeometry(); bg.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); bg.setIndex([0, 1, 2, 0, 2, 3]);
  const [iO, iW, iT] = [["ort", 4], ["wie", 3], ["ton", 3]].map(([n, k]) => { const a = new T.InstancedBufferAttribute(new Float32Array(BLAETTER * k), k); a.setUsage(T.DynamicDrawUsage); bg.setAttribute(n, a); return a; }); bg.instanceCount = 0;
  const licht = new T.Mesh(bg, mat(V_BLATT, F_BLATT, {}, { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); licht.frustumCulled = false; licht.renderOrder = 23; gruppe.add(licht);
  let nB = 0;
  function blaettchen(art, x, y, z, gr, ton, st, ph = 0) { if (nB >= BLAETTER || st <= .004) return; const i = nB++, a = i * 4, b = i * 3, O = iO.array, W = iW.array, F = iT.array; O[a] = x; O[a + 1] = y; O[a + 2] = z; O[a + 3] = gr; W[b] = art; W[b + 1] = st; W[b + 2] = ph; F[b] = ton[0]; F[b + 1] = ton[1]; F[b + 2] = ton[2]; }
  // Kurzlebige Funken aus einem festen Vorrat
  const funken = Array.from({ length: FUNKEN }, () => ({ t: 9, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, art: 2, ton: WEISS })); let fNr = 0;
  function funke(x, y, z, vx, vy, vz, g, d, ton, art = 2) { const f = funken[fNr++ % FUNKEN]; f.x = x; f.y = y; f.z = z; f.vx = vx; f.vy = vy; f.vz = vz; f.g = g; f.d = d; f.t = 0; f.ton = ton; f.art = art; }
  function puff(z, n = 12, kraft = 1) { if (z.idx < 0) return; for (let i = 0; i < n; i++) { const w = i / n * 2 * PI + zu(), k = (.8 + zu()) * kraft; funke(z.x, z.y + z.a.hoch * .8, z.z + (z.a.vor || 0), cos(w) * k, 1.2 + 1.8 * zu() * kraft, sin(w) * k, .16 + .12 * zu(), .6 + .4 * zu(), i % 3 === 0 ? WEISS : i % 3 === 1 ? GLANZ : z.ton); } }

  // ---------- Zustand je Ding ----------
  const alle = new Map(); let zeit = 0, takt = 0, ziel = null, liste = [], neuPacken = true, marke = 0;
  const pl = () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, sy: 1, blitz: 0, glut: 1 });
  const hash = (s) => { let h = 7; s = String(s); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; };
  function neu(d) {
    const art = artVon(d), a = A[art] || EINFACH, h = hash(d.id), v = form(art), nr = d.d?.farbe ?? (typeof d.farbe === "number" ? d.farbe : null);
    const f = ZWEI && farbe2(d, PIGMENTE) || (typeof d.farbe === "string" && d.farbe[0] === "#" ? d.farbe : d.art === "pigment" || d.art === "klangpilz" ? PIGMENTE[(nr ?? h) % 4] : d.art === "knopf" ? BUNT[h % 6] : d.art === "ente" ? ["#ffe066", "#ffd23f", "#ffec8a"][h % 3] : a.ton);
    const w = d.d?.w ?? ({ hagebutte: h % 7 * .12 - .36, pigment: h, lavendel: h, salat: h, flasche: h % 3 * .3 - .3, entenmutter: PI * .8 }[d.art] ?? 0);
    return { d, art, a, v, h, ph: h % 100 / 16, farbe: c3(f), ton: c3(a.ton || f), x: d.x, z: d.z, y: 0, w, s: a.gr || 1, P: v ? a.teile.map(pl) : [], voll: d.da === false && d.art !== "hagebutte" ? 0 : 1, laut: 1, reif: 1, an: d.benutzt ? 1 : 0, war: !!d.benutzt, da: d.art === "hagebutte" ? !d.benutzt : d.da !== false, aus: 0, flug: 9, stoss: 9, klang: 9, tempo: 0, gang: 0, brauch: 0, soll: 0, basis: 0, marke: 0, d2: 0, idx: -1 };
  }
  function bedarf(d) {
    if (d.d?.brauch !== undefined) return !d.d.brauch ? 0 : !IMMER[d.art] || ziel && hypot(ziel.x - d.x, ziel.z - d.z) < 2.5 ? 1 : .4; if (d.da === false || d.benutzt) return 0;
    if (d.quest) return R.quests?.status?.(d.quest) === "an" ? 1 : 0;
    if (ziel && !PFLUECK[d.art] && !d.quest && hypot(ziel.x - d.x, ziel.z - d.z) < 2.5) return 1;
    return PFLUECK[d.art] || d.art === "angelplatz" || d.art === "schatz" ? .4 : 0;
  }
  // Haustier: ein Küken, das dem Held nachläuft
  const tier = neu({ id: "haustier", art: "ente", x: 0, z: 0, da: true, benutzt: false, farbe: "#ffd23f", d: { brauch: false } }); tier.voll = 0; tier.s = .78; let tierAn = null, tierSteht = 0;
  const haustier = (an) => { tierAn = !!an; };
  const hoch = (z, d) => d.art === "angelplatz" ? max(.03, d.d?.y ?? 0) : max(boden(z.x, z.z), z.a.lauf ? -.13 : d.art === "flasche" ? -.12 : -9) + (d.d?.y ?? z.a.y ?? AUF_TISCH[d.id] ?? 0);
  function leuchte(id, leise) { const z = alle.get(id); if (!z) return; z.klang = 0; z.laut = leise ? .45 : 1; if (leise) return; for (let i = 0; i < 6; i++) funke(z.x + (zu() - .5) * .8, z.y + 1.3, z.z + .3, (zu() - .5) * 1.2, 1 + zu(), .3, .16, 1, z.ton); }
  const ab = [
    bus.hoere("benutzt", ({ ding }) => { const z = ding && alle.get(ding.id); if (z && z.stoss > (z.art === "wunschglas" ? 6 : .5)) { z.stoss = 0; if (!PFLUECK[z.art]) puff(z, 10, 1.1); } }),
    bus.hoere("treffer", ({ an }) => { if (!an) return; for (const z of alle.values()) if (z.d.art === "puppe" && (an.id === z.d.id || hypot(an.x - z.x, an.z - z.z) < .8)) z.stoss = 0; }),
    bus.hoere("klang", ({ id, leise }) => leuchte(id, leise)),
    ...(ZWEI ? [bus.hoere("szenenbild", ({ was }) => szenenbild(was))] : []),
  ];

  // Szenen von Überberg: Der Deckel springt erst, wenn die Kamera hinsieht. Schon eingesteckte Gläser stehen für die Szene noch einmal da.
  const BUEHNE = { "glas-pulst": "u-glas-abend", "blaetter-tanzen": "u-glas-abend", "etikett-hagebuttental": "u-glas-hagebutte" };
  function szenenbild(was) {
    const G = alle.get("u-altes-glas"), H = alle.get("u-glas-oeffnen"), los = (z) => { if (z && (z.halt || z.stoss > .3)) { z.stoss = 0; z.phase = 0; } if (z) z.halt = 0; };
    if (was === "tafel-leuchtet" && G) G.halt = 1; else if (was === "altes-glas-offen") los(G); else if (was === "deckel-springt") los(H); else if (!was) for (const z of [G, H]) if (z) z.halt = 0;
    if (was?.startsWith("bildglas-")) for (const nr of was === "bildglas-schuerze" ? [2] : [1, 3]) { const z = alle.get("u-bildglas-" + nr); if (z) z.stoss = 0; }
    for (const id of ["u-glas-abend", "u-glas-hagebutte"]) { const z = alle.get(id); if (!z) continue; z.buehne = BUEHNE[was] === id; if (z.buehne) { z.voll = 1; z.klang = 0; z.laut = 1; takt = 0; } }
  }

  // ---------- Auswahl: was nah ist und vor der Kamera liegt ----------
  const blick = new T.Vector3(), nahListe = [];
  function waehle(kamera) {
    marke++; ziel = R.quests?.ziel?.() || null; for (const d of R.dinge || []) { let z = alle.get(d.id); if (!z || z.art !== artVon(d)) alle.set(d.id, z = neu(d)); z.d = d; z.marke = marke; z.soll = bedarf(d); }
    for (const [id, z] of alle) if (z.marke !== marke && (z.idx < 0 || z.voll < .01)) alle.delete(id);
    kamera.getWorldDirection(blick); const l = hypot(blick.x, blick.z) || 1, bx = blick.x / l, bz = blick.z / l, q = Math.tan(kamera.fov * PI / 360) * kamera.aspect * 1.3, kx = kamera.position.x, kz = kamera.position.z;
    nahListe.length = 0; const nimm = (z) => { const dx = z.d.x - kx, dz = z.d.z - kz, vor = dx * bx + dz * bz, quer = abs(dx * bz - dz * bx); if (vor < -2 || quer > max(0, vor) * q + 5 || vor > z.a.nah + 4 || z.voll < .01 && z.d.da === false && !z.buehne) return; z.d2 = dx * dx + dz * dz; nahListe.push(z); };
    for (const z of alle.values()) nimm(z); if (tier.voll > .01) { tier.d2 = 0; nahListe.push(tier); }
    nahListe.sort((a, b) => a.d2 - b.d2);
    let i = 0, p = 0, t = 0, n = 0; for (const z of nahListe) { if (z.v) { if (p + z.v.nP > PUNKTE || i + z.v.nI > DREIECKE * 3 || t + z.P.length > TEILE) continue; p += z.v.nP; i += z.v.nI; t += z.P.length; } nahListe[n++] = z; } nahListe.length = n;
    if (n !== liste.length || nahListe.some((z) => z.idx < 0)) { for (const z of liste) z.idx = -1; liste = nahListe.slice(); neuPacken = true; }
  }
  function packe() {
    let p = 0, i = 0, t = 0; const ix = index.array, T0 = F.teil.array;
    for (const z of liste) { z.idx = t; const v = z.v; if (!v) continue; F.pos.array.set(v.pos, p * 3); F.nor.array.set(v.nor, p * 3); F.farb.array.set(v.farb, p * 3); F.dat.array.set(v.dat, p * 4); F.fl.array.set(v.fl, p * 2); for (let k = 0; k < v.nP; k++) T0[p + k] = v.teil[k] + t; for (let k = 0; k < v.nI; k++) ix[i + k] = v.ix[k] + p; p += v.nP; i += v.nI; t += z.P.length; }
    for (const q in F) { const a = F[q]; a.clearUpdateRanges?.(); a.addUpdateRange?.(0, p * a.itemSize); a.needsUpdate = true; } index.clearUpdateRanges?.(); index.addUpdateRange?.(0, i); index.needsUpdate = true; geo.setDrawRange(0, i); netz.visible = i > 0; neuPacken = false;
  }

  // ---------- Bewegung je Art: z Zustand, P Teile, hd Abstand zum Held ----------
  const lebe = {
    hagebutte(z, P, hd) { const r = hd < 1.5 ? sin(zeit * 17) * .035 * (1.5 - hd) : 0; P[0].rz = r; P[1].rz = r; P[0].rx = z.stoss < 1 ? sin(z.stoss * 22) * .09 * (1 - z.stoss) : 0; },
    knopf(z, P) { P[0].y = z.a.schwebt + .09 * sin(zeit * 2 + z.ph); P[0].ry = .9 * sin(zeit * 1.1 + z.ph); P[0].rz = .16 + zeit * .6; P[0].blitz = .28 * max(0, sin(zeit * 1.5 + z.ph)) ** 7 + .04; },
    schluessel(z, P) { lebe.knopf(z, P); P[0].rz = .3 + .1 * sin(zeit * 1.3); },
    pigment(z, P) { const a = .06 * sin(zeit * 1.4 + z.ph); P[1].rz = a; P[1].rx = .22 + a * .5; P[1].s = 1 + .04 * sin(zeit * 2.2 + z.ph); P[1].glut = 1.1 + .4 * sin(zeit * 2.2 + z.ph); P[1].x = a * -.3; },
    glocke(z, P) { const t = z.stoss, k = t < 7 ? exp(-t * .55) : 0; P[1].rx = k * .85 * sin(t * 5.2) + .012 * sin(zeit * 1.1 + z.ph); P[2].rx = k * 1.05 * sin(t * 5.2 - .7) + .02 * sin(zeit * 1.1 + z.ph); P[1].blitz = t < .4 ? (.4 - t) * .7 : 0;
      if (t < 2.4) for (let i = 0; i < 3; i++) { const f = t * .9 - i * .32; if (f > 0 && f < 1) blaettchen(3, z.x, z.y + 1.7, z.z, 1.2 + f * 2.6, z.ton, (1 - f) * .5); } },
    puppe(z, P) { const t = z.stoss, k = t < 3 ? exp(-t * 1.7) : 0; P[1].rx = -k * .62 * cos(t * 10) * min(1, t * 14) + .015 * sin(zeit * 1.3); P[1].rz = k * .22 * sin(t * 7.3) + .02 * sin(zeit * .9 + z.ph); P[1].ry = k * .5 * sin(t * 5); P[1].blitz = t < .16 ? .35 : 0; },
    kiste(z, P) { const o = z.an, e = o <= 0 ? 0 : 1 - exp(-o * 5) * cos(o * 9); P[1].rx = -1.75 * e + (z.brauch > .5 ? -.05 * max(0, sin(zeit * 6)) * (sin(zeit * .9 + z.ph) > .6 ? 1 : 0) : 0); if (o > .02) blaettchen(3, z.x, z.y + .8, z.z, 1.5, z.ton, .7 * o * (.85 + .15 * sin(zeit * 3))); if (z.war && z.stoss < 1.4 && zu() < .25) funke(z.x + (zu() - .5) * .7, z.y + .6, z.z, (zu() - .5) * .6, 1.4 + zu(), (zu() - .5) * .4, .15, .9, zu() < .5 ? z.ton : WEISS); },
    schatz(z, P) { lebe.kiste(z, P); },
    flasche(z, P) { P[0].rz = .05 * sin(zeit * .8 + z.ph); P[0].blitz = .12 * max(0, sin(zeit * 1.7 + z.ph)) ** 8; },
    lavendel(z, P) { const t = z.stoss, o = z.an, e = o >= 1 ? 1 : o <= 0 ? 0 : 1 - exp(-o * 6) * cos(o * 11), k = t < 1.4 ? exp(-t * 2.6) * sin(t * 11) : 0; P[1].s = o > .35 ? 0 : 1; P[2].s = o < .02 ? 0 : .82 + .18 * e; P[2].sy = .75 + .25 * e; for (const p of P) { p.s *= 1 + .14 * k; p.sy *= 1 + .16 * k; } P[2].blitz = t < .5 ? (.5 - t) * .5 : 0; if (o > .9 && zu() < .01) funke(z.x + (zu() - .5) * .8, z.y + 1, z.z, .2, .7, 0, .1, 1.2, z.ton); },
    stoff(z, P) { const b = sin(zeit * 1.9 + z.ph) + .4 * sin(zeit * 4.3); P[1].rx = -.1 - .1 * b; P[1].ry = .05 * sin(zeit * 1.3 + z.ph); P[1].rz = .03 * sin(zeit * 2.7); P[1].sy = 1 + .02 * b; },
    mehlspur(z) { for (let i = 0; i < 7; i++) { const f = (zeit * (.22 + .02 * i) + i * .37 + z.ph) % 1, w = i * 2.4 + z.ph; blaettchen(2, z.x + cos(w) * .75, z.y + .15 + f * .9, z.z - .4 + sin(w) * .8, .16 * sin(f * PI), i % 2 ? z.ton : GLANZ, .9); } blaettchen(1, z.x, z.y, z.z - .3, 1.5, z.ton, .1); },
    hohlbaum(z, P, hd) { const t = (zeit * .37 + z.ph) % 1, zw = abs(t - .5) < .022 || abs(t - .57) < .018 ? .08 : 1; P[0].sy = zw; P[0].x = .06 * sin(zeit * .7 + z.ph); P[0].y = .03 * sin(zeit * 1.1 + z.ph); P[0].z = z.a.vor; P[0].s = (1 - z.an) * (hd < 4 ? 1.12 : 1); blaettchen(3, z.x, z.y, z.z + z.a.vor + .1, .9, z.ton, .4 * (1 - z.an) * zw); },
    laterne(z, P) { const o = z.an, f = o * (.92 + .08 * sin(zeit * 9 + z.ph) * sin(zeit * 5.3)), t = z.stoss; P[1].rz = .05 * sin(zeit * 1.2 + z.ph) + (t < 3 ? .35 * exp(-t * 1.4) * sin(t * 6) : 0); P[1].rx = .03 * sin(zeit * .9 + z.ph); P[1].glut = .12 + .88 * f; for (let i = 0; i < 3; i++) z.farbe[i] = GLAS_AUS[i] + (GLAS_AN[i] - GLAS_AUS[i]) * o; P[1].blitz = t < .5 && z.war ? (.5 - t) * .8 : 0;
      if (f > .01) { const x = z.x + cos(z.w) * .62, y = z.z - sin(z.w) * .62; blaettchen(3, x, z.y + 2, y, 1.6 + .1 * f, z.ton, (.8 - .3 * U.uNacht.value) * f); blaettchen(1, x, z.y, y, 3.4, z.ton, (.16 + .04 * U.uNacht.value) * f); if (zu() < .012) funke(x, z.y + 1.9, y, (zu() - .5) * .3, .5, 0, .09, 1.4, z.ton); } },
    klangpilz(z, P) { const t = z.klang, k = t < 1.3 ? sin(min(1, t / .16) * PI / 2) * exp(-max(0, t - .2) * 2.8) * z.laut : 0, a = sin(zeit * 1.3 + z.ph) * .015; P[1].s = 1 + a + .2 * k; P[1].sy = 1 - .16 * k + (t < 1.3 ? .1 * exp(-t * 3) * sin(t * 16) : 0); P[1].y = -.05 * k; P[1].rz = a * 2; P[0].sy = 1 - .05 * k; P[1].glut = .5 + 1.5 * k; P[0].glut = .5 + 1.2 * k; P[1].blitz = .1 * k;
      blaettchen(3, z.x, z.y + 1.15, z.z + .2, 1.5 + 1.1 * k, z.ton, .22 + .42 * k); blaettchen(1, z.x, z.y, z.z, 2 + 1 * k, z.ton, .08 + .14 * k); if (t < 1.4) for (let i = 0; i < 2; i++) { const f = t / 1.1 - i * .25; if (f > 0 && f < 1) blaettchen(4, z.x, z.y, z.z, 3, z.ton, .7, f); } },
    sack(z, P) { P[0].sy = 1 + .02 * sin(zeit * 2.3); for (let i = 0; i < 4; i++) { const f = (zeit * .4 + i * .25) % 1; blaettchen(2, z.x + .2 * sin(i * 2.2 + f * 3), z.y + .9 + f * .8, z.z, .15 * sin(f * PI), i % 2 ? z.ton : GLANZ, .9); } },
    salat(z, P, hd) { P[0].s = 1 + .025 * sin(zeit * 1.6 + z.ph); P[0].rz = hd < 1.2 ? .05 * sin(zeit * 15) : 0; },
    ente(z, P) {
      const g = z.gang, v = min(1, z.tempo / 1.6), W = z.a.gr ? .75 : 1, nass = z.y < -.1; P[0].rz = sin(g) * .17 * v * W; P[0].y = abs(cos(g)) * .035 * v + (nass ? .02 * sin(zeit * 2.2 + z.ph) : 0) + (v < .1 ? .008 * sin(zeit * 2.6 + z.ph) : 0); P[0].rx = -.06 * v; P[1].y = P[0].y + .02 * abs(sin(g)) * v; P[1].x = -sin(g) * .05 * v; P[1].rz = -sin(g) * .08 * v; P[1].z = -.035 * sin(g * 2) * v;
      const u = sin(zeit * .5 + z.ph * 3), r = v < .1 ? glatt(.5, .75, u) - glatt(.5, .75, -u) : 0, pi = v < .1 && sin(zeit * .31 + z.ph * 5) > .82 ? max(0, sin(zeit * 9)) : 0; P[1].ry = r * .75; P[1].rx = pi * -.55; P[1].z -= pi * .04;
      for (let i = 2; i < 4; i++) { const s = i === 2 ? 1 : -1, h = max(0, -s * sin(g)); P[i].z = nass ? .05 : s * cos(g) * .085 * v; P[i].y = nass ? .02 : h * .06 * v; P[i].rx = nass ? 1 : h * .5 * v; }
      if (z.d.d?.wartet) { const h = abs(sin(zeit * 7 + z.ph)); P[0].y += h * .07; P[1].y += h * .1; P[1].rx = -.35 - .15 * sin(zeit * 14); }                 // piepst und hüpft auf der Stelle
      if (nass && v > .1) blaettchen(4, z.x, .02, z.z, .9 * z.s, WEISS, .5, (zeit * .8 + z.ph) % 1);
    },
    entenmutter(z, P) { lebe.ente(z, P); },
    angelplatz(z, P) {
      for (let i = 0; i < 3; i++) blaettchen(4, z.x + .5 * sin(i * 2.4 + z.ph), .03, z.z + .4 * cos(i * 2.4 + z.ph), 1.1 + .25 * i, WEISS, .5 + .3 * z.brauch, (zeit * .33 + i / 3) % 1);
      const L = R.berufe?.angeln?.lage, ph = L?.phase, dran = !!ph && !/^(aus|ruhe|fertig|weg|ende)$/.test(ph) && (L.ding ? L.ding.id === z.d.id : !R.held || hypot(R.held.x - z.x, R.held.z - z.z) < 9), biss = dran && (L.zupft || /biss|drill|zug|jetzt/.test(ph)); z.an += ((dran ? 1 : 0) - z.an) * .15;
      P[0].s = z.an; P[0].y = .02 + .035 * sin(zeit * 2.4) - (biss ? .16 + .06 * sin(zeit * 21) : 0); P[0].rz = .16 * sin(zeit * 1.7) + (biss ? .3 * sin(zeit * 17) : 0); P[0].x = .15; P[0].z = .3; if (biss) blaettchen(4, z.x + .15, .04, z.z + .3, 1.6, WEISS, 1, (zeit * 2.2) % 1);
      const f = ((zeit + z.ph * 3) % 7.3) / 1.05; if (f < 1 && !dran) { P[1].s = .95; P[1].y = 1.05 * sin(f * PI) - .12; P[1].x = (f - .5) * 1.5; P[1].z = -.3; P[1].ry = -PI / 2; P[1].rx = (.5 - f) * 2.2; if (f < .07 || f > .93) blaettchen(4, z.x + P[1].x, .04, z.z - .3, .9, WEISS, .9, .4); } else P[1].s = 0;
    },
    herzbaum(z) { const l = z.d.d?.leben ?? 1; if (l >= 1) return; const p = .5 + .5 * sin(zeit * (3 + 6 * (1 - l))); blaettchen(3, z.x, z.y + 2, z.z, 2.4 + p * .5, l > .4 ? z.ton : FARBEN[0], (.35 + .5 * p) * (1.2 - l)); blaettchen(4, z.x, z.y, z.z, 4, l > .4 ? z.ton : FARBEN[0], .8, (zeit * .7) % 1); },
    tor(z, P) { const o = z.an, e = o * o * (3 - 2 * o); P[0].ry = 1.75 * e; P[1].ry = -1.75 * e; if (z.stoss < 1.8 && zu() < .35) funke(z.x + (zu() - .5) * 4, z.y + 3 * zu(), z.z, zu() - .5, .8, .4, .2, .9, zu() < .5 ? z.ton : GLANZ); },
    feuerwerk(z, P) { const t = z.stoss, k = t < 6 ? 1 : 0; P[1].rz = k * .03 * sin(zeit * 40); P[1].sy = 1 + k * .03 * sin(zeit * 33); if (k && zu() < .6) funke(z.x + (zu() - .5) * 1.1, z.y + 1.2, z.z, (zu() - .5) * 1.2, 2.5 + 2 * zu(), (zu() - .5) * .6, .2, .7, FARBEN[(zu() * 6) | 0]); },
    kueche(z, P) { P[1].ry = zeit * 1.1; P[1].x = .1 * cos(zeit * 1.1); P[1].z = .1 * sin(zeit * 1.1); P[2].sy = 1 + .2 * sin(zeit * 11) * sin(zeit * 7.1); P[2].s = 1 + .06 * sin(zeit * 9); blaettchen(3, z.x, z.y + .3, z.z + .4, 1.3, z.ton, .55 + .08 * sin(zeit * 10)); for (let i = 0; i < 3; i++) { const f = (zeit * .28 + i / 3) % 1; blaettchen(5, z.x + .15 * sin(f * 5 + i * 2), z.y + 1.1 + f * 1.3, z.z, .22 + .4 * f, WEISS, .28 * sin(f * PI)); } },
    reiseschild(z, P) { P[1].rx = .06 * sin(zeit * 1.3 + z.ph) + (z.stoss < 3 ? .5 * exp(-z.stoss * 1.6) * sin(z.stoss * 7) : 0); },
  };

  if (FERTIG2) { Object.assign(lebe, lebe2({ zeit: () => zeit, blaettchen, funke, zu, WEISS, GLANZ })); lebe.strandkiste = lebe.kiste; }

  // ---------- Lage der Teile in die Textur ----------
  const M = new T.Matrix4(), N = new T.Matrix4(), vp = new T.Vector3(), vs = new T.Vector3(), qu = new T.Quaternion(), eu = new T.Euler(0, 0, 0, "YXZ");
  function schreibe(z, gr) {
    M.makeRotationY(z.w); vs.setScalar(max(gr, .0001)); M.scale(vs); M.setPosition(z.x, z.y, z.z);
    for (let i = 0; i < z.P.length; i++) {
      const p = z.P[i], a = z.a.an[i], o = (z.idx + i) * 20, s = max(p.s, .0001); eu.set(p.rx, p.ry, p.rz, "YXZ"); N.compose(vp.set(a[0] + p.x, a[1] + p.y, a[2] + p.z), qu.setFromEuler(eu), vs.set(s, s * p.sy, s)); N.premultiply(M); const e = N.elements;
      for (let r = 0; r < 3; r++) { lage[o + r * 4] = e[r]; lage[o + r * 4 + 1] = e[r + 4]; lage[o + r * 4 + 2] = e[r + 8]; lage[o + r * 4 + 3] = e[r + 12]; }
      lage[o + 12] = z.farbe[0]; lage[o + 13] = z.farbe[1]; lage[o + 14] = z.farbe[2]; lage[o + 15] = p.blitz; lage[o + 16] = p.glut; lage[o + 17] = z.a.nah > 69 ? 1 : 0;
    }
  }
  const dreheZu = (z, dx, dz, k) => { let q = atan2(-dx, -dz) - z.w; q = atan2(sin(q), cos(q)); z.w += q * min(1, k); };
  function laufen(z, zx, zz, dt) {                                                   // Enten: weich zum Sollplatz, Blick in Laufrichtung
    const ax = z.x, az = z.z, f = hypot(zx - ax, zz - az) > 8 ? 1 : 1 - exp(-dt * 9); z.x += (zx - z.x) * f; z.z += (zz - z.z) * f; const dx = z.x - ax, dz = z.z - az, l = f === 1 ? 0 : hypot(dx, dz), v = l / max(dt, .001); z.tempo += (v - z.tempo) * min(1, dt * 8);
    if (v > .15) dreheZu(z, dx, dz, dt * 9); z.gang += min(l * 9 / z.s, dt * 26);
  }
  function tierSchritt(dt) {
    const h = R.held, da = (tierAn ?? !!R.stand?.tier) && h && h.zustand !== "tot"; tier.voll = klemme(tier.voll + (da ? dt * 3 : -dt * 3), 0, 1); if (!h || tier.voll <= 0) return;
    let dx = tier.x - h.x, dz = tier.z - h.z, d = hypot(dx, dz); if (d > 16 || tier.voll < .02) { const w = h.w || 0; tier.x = h.x + sin(w) * 1.3 + .4; tier.z = h.z + cos(w) * 1.3; tier.tempo = 0; tier.y = hoch(tier, tier.d); dx = tier.x - h.x; dz = tier.z - h.z; d = hypot(dx, dz); }
    // Hält Abstand und holt mit eiligen Schritten auf
    const soll = tierSteht > .4 ? 1.9 : 1.25; if (d > soll) { const s = min(d - soll, klemme((d - soll) * 4.2, .5, 11) * dt); tierSteht = 0; tier.x -= dx / d * s; tier.z -= dz / d * s; const t = s / max(dt, .001); tier.tempo += (min(t, 4) - tier.tempo) * min(1, dt * 8); if (t > .2) dreheZu(tier, -dx, -dz, dt * 10); tier.gang += min(s * 9, dt * 24); }
    else { tierSteht += dt; tier.tempo *= exp(-dt * 7); }
    tier.y += (hoch(tier, tier.d) - tier.y) * min(1, dt * 12);
  }

  function update(dt, _R, kamera) {
    if (_R) R = _R; dt = min(dt, .1); zeit += dt; nB = 0; takt -= dt; tierSchritt(dt);
    if (takt <= 0) { takt = .2; waehle(kamera); } if (neuPacken) packe();
    const h = R.held, hx = h ? h.x : 1e4, hz = h ? h.z : 1e4, kx = kamera.position.x, kz = kamera.position.z;
    for (const z of liste) {
      const d = z.d, a = z.a, P = z.P, pf = PFLUECK[z.art];
      if (z !== tier) {
        if (a.lauf) laufen(z, d.x, d.z, dt); else { z.x = d.x; z.z = d.z; } const y = hoch(z, d); z.y = a.lauf && z.basis ? z.y + (y - z.y) * min(1, dt * 12) : y; z.basis = 1;
        const da = z.buehne || z.marke === marke && (d.da !== false || d.art === "hagebutte") && !(pf && d.benutzt);
        if (z.da && !da) { z.flug = pf && (d.benutzt || z.marke !== marke) ? 0 : 9; z.aus = z.marke !== marke ? .7 : pf ? d.benutzt ? 2.5 : 0 : z.art === "wunschglas" ? 6 : z.war || d.benutzt ? 2.5 : .3; if (!z.flug) puff(z); } if (da && !z.da) z.reif = 0; z.da = da; z.reif = min(1, z.reif + dt * 1.2);
        if (d.benutzt && !z.war && z.stoss > (z.art === "wunschglas" ? 6 : .5)) { z.stoss = 0; if (!pf) puff(z, 10, 1.1); } z.war = !!d.benutzt;
        if (d.art !== "angelplatz") z.an = klemme(z.an + (d.benutzt ? 1 : -1) * dt * (d.art === "tor" ? .45 : 1.6), 0, 1);
        if (da) z.voll = min(1, z.voll + dt * 2.2); else if (z.aus > 0) z.aus -= dt; else if (d.art === "hagebutte" && z.marke === marke) z.voll = min(1, z.voll + dt * 2.2); else z.voll = max(0, z.voll - dt * 2.5);
        z.brauch += (z.soll * (da && !d.benutzt ? 1 : 0) - z.brauch) * min(1, dt * 4);
      }
      z.flug += dt; z.stoss += dt; z.klang += dt; const q = z.brauch, ab = hypot(z.x - kx, z.z - kz), rand = klemme((a.nah - ab) / 4, 0, 1), hd = hypot(z.x - hx, z.z - hz), vo = z.voll, gr = z.s * rand * vo * (1 + .5 * sin(vo * PI) * (1 - vo));
      if (!P.length) lebe[z.art]?.(z, P, hd); else {
        const bl = q > .6 ? .04 + .04 * sin(zeit * 3 + z.ph) : 0; for (const p of P) { p.x = p.y = p.z = p.rx = p.ry = p.rz = 0; p.s = p.sy = p.glut = 1; p.blitz = bl; } if (z.reif < 1 && a.flug) for (const i of a.flug) P[i].s = z.reif;
        lebe[z.art]?.(z, P, hd);
        // Während des Benutzens ruckelt es immer stärker und wirft Funken
        if (R.tut?.ding === d && d.art !== "puppe") { const k = min(1, R.tut.t / (R.tut.dauer || 1)); for (const p of P) { p.rz += sin(zeit * 26) * .035 * k; p.sy *= 1 + .03 * k * sin(zeit * 21); } if (zu() < .12 + .2 * k) funke(z.x + (zu() - .5) * .9, z.y + a.hoch * zu(), z.z + .3, (zu() - .5) * .6, 1 + zu(), .2, .14, .7, zu() < .5 ? GLANZ : z.ton); }
        // Mitgenommenes springt hoch und fliegt dem Held in die Tasche
        if (a.flug && !z.da && (z.flug < 3 || d.benutzt)) { const f = z.flug / .62; for (const i of a.flug) { const p = P[i]; if (f >= 1) { p.s = 0; continue; } const e = f * f, c = cos(z.w), s = sin(z.w), k = hd < 6 ? e / z.s : 0, dx = (hx - z.x) * k, dz = (hz - z.z) * k; p.x = p.x * (1 - e) + dx * c - dz * s; p.z = p.z * (1 - e) + dx * s + dz * c; p.y += sin(f * PI * .8) * 1.1 + e * .3; p.ry += f * 7; p.s *= f < .2 ? 1 + f * 1.4 : 1.28 * (1 - ((f - .2) / .8) ** 2 * .9); p.blitz = .2 * (1 - f); } if (f >= 1 && a.flug.length === P.length) z.voll = 0; }
        schreibe(z, gr);
      }
      if (a.sch && ab < 45 && !(a.lauf && z.y < -.1)) blaettchen(0, z.x, z.y - (a.y || 0), z.z, a.sch * (.6 + .4 * vo), WEISS, vo * rand * (a.schwebt ? .6 : .9));
      if (q > .03) {                                                                 // Goldenes Funkeln: wird gerade gebraucht
        const st = q > .5 ? 1 : .55, n = q > .5 ? 6 : 3, W = a.weite || .55 + a.hoch * .25, vz = z.z + (a.vor || 0), by = z.y - (a.y || 0); blaettchen(1, z.x, by, vz, W * 1.9, GLANZ, q * (.3 + .14 * sin(zeit * 2.6 + z.ph)) * rand); if (q > .5) blaettchen(4, z.x, by, vz, W * 2.3, GLANZ, .75 * q * rand, (zeit * .42 + z.ph) % 1);
        for (let i = 0; i < n; i++) { const f = (zeit * (.3 + .05 * i) + i * .371 + z.ph) % 1, w = i * 2.4 + z.ph + f * 1.6, r = W * (.75 + .25 * sin(i * 5)); blaettchen(2, z.x + cos(w) * r, by + .15 + a.hoch * (.25 + 1.15 * f), vz + sin(w) * r * .7 + .15, (.15 + .07 * (i % 3)) * sin(f * PI) * (.8 + .2 * sin(zeit * 13 + i)), i % 3 === 1 ? WEISS : GLANZ, st * q * rand); }
      }
    }
    for (const f of funken) if (f.t < f.d) { f.t += dt; f.vy -= (f.art === 2 ? 3.2 : -.2) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; const k = f.t / f.d; if (k < 1) blaettchen(f.art, f.x, f.y, f.z, f.g * (1 - k * k), f.ton, 1); }
    tex.needsUpdate = true; bg.instanceCount = nB; licht.visible = nB > 0; iO.needsUpdate = iW.needsUpdate = iT.needsUpdate = true;
  }
  const weg = () => { ab.forEach((f) => f()); szene.remove(gruppe); geo.dispose(); bg.dispose(); VORAB.delete(tex); tex.dispose(); netz.material.dispose(); licht.material.dispose(); };
  return { update, leuchte, haustier, weg, gruppe, dreiecke: () => Object.fromEntries(Object.entries(vorrat).filter((e) => e[1]).map(([k, v]) => [k, v.nI / 3])) };
}

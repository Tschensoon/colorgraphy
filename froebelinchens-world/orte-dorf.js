// Fröbelinchens World – der Hagebuttenhof: Wunschquelle, Häuser, Tor, Scheune, Kürbisfeld und der Festschmuck.
// Drei starre Netze (Dorf, Scheune, Feld) mit je einer Fernfassung, dazu Boden, Schmuck, Wasser, Windrad und Funken.
import { T, farbe } from "./kern.js";
import { mat } from "./welt.js";
import { hoehe, hindernis, rasterNeu, zufall, STEGE } from "./karte.js";
import { Bau, FRAG, LICHT, dach, fenster, tuer, haus, zaun, fass, kiste, laterne, fels, roden, Bodenbild, HOLZ, HOLZ2, STEIN } from "./bau.js";
const PI = Math.PI, { sin, cos } = Math, H = 3.2;
const BUNT = ["#ff5a6e", "#ffc93c", "#3fb8c9", "#9b6cff", "#ff9a4a", "#6fcf6a"], ZAUN = "#f0c08a";

// Plätze, die Aufbau, Hindernisse und Boden gemeinsam brauchen: x, z, Drehung
const O = { gast: [-17, 84.2, .16], schmied: [20.4, 83, -.16], faerb: [20.4, 102.2, -.1], stall: [-20.6, 104, .1], wache: [-10.2, 74.4, 0], scheune: [-47, 116.5, .05] };
const LATERNEN = [[-7.4, 92.2, 1], [7.4, 92.6, -1], [-8.6, 100.4, 1], [8.4, 101.6, -1], [-3.4, 78.4, 1], [3.4, 78.4, -1], [-22.4, 90.8, 1], [22.2, 91.8, -1], [11.6, 108.6, -1], [-14.6, 112.4, 1], [-34, 118.6, 1], [30.4, 113.6, 1]];
const GLOCKEN = [[-26, 84], [28, 80], [4, 126]], TISCHE = [[-21, 95.2, .3], [-17.6, 97.6, 1.7]];
const KUEBEL = [[-5.4, 104.6], [5.6, 104.4], [-3.6, 88.6], [3.6, 88.2]], BOTTICHE = [[13.2, 100.2, "#ff4f66", 1], [15, 99.2, "#ffc42e", 1.1], [16.2, 101, "#28a9d6", .9]];
const MASTEN = [[-62, 8.9], [-118, 8.9], [178, 9.4], [2, 9.4], [62, 9.2], [108, 9]].map(([w, r]) => [cos(w * PI / 180) * r, 98 + sin(w * PI / 180) * r]);
const HECKEN = [[-26.8, 91.6, -27.2, 98.6], [-19, 118.4, -9, 123.2], [9.4, 123.3, 16.4, 119.6], [26.9, 94.6, 27.4, 99.4]];
const KOPPEL = [[-24.6, 101.8], [-24.4, 108.4], [-26.2, 110.6], [-28.4, 109.4], [-28.7, 103.8], [-27.2, 101.2], [-24.6, 101.8]];
const MAUER = [[-3.5, 74.5, -8.4, 74.2], [-12, 74.4, -17.8, 76], [3.5, 74.5, 11, 74.4], [11, 74.4, 17.8, 76]];
const LEINEN = [[10.9, 102.2, 16.2, 104.4, 4, 3], [24.8, 106.8, 28.4, 109.4, 3, 0]], RAD = [27.6, 97];

// ---------- Kleinteile ----------
const ballen = (B, x, y, z, ry = 0, s = 1) => { B.box(1.15 * s, .72 * s, .74 * s, "#e8bd57", { x, y, z, ry, art: 5, rund: .13, f2: "#f6d77c" }); for (const k of [-.28, .28]) B.box(.05, .75 * s, .77 * s, "#a9713c", { x: x + cos(ry) * k * s, y, z: z - sin(ry) * k * s, ry, rund: 0 }); };
const busch = (B, x, y, z, r, f = "#4fa35a", bl = null, saat = 1, n = 8) => { B.kugel(r, f, { x, y: y + r * .62, z, sy: .88, n, art: 6, ry: saat, f2: "#6fc24c" }); if (bl) for (let i = 0; i < 6; i++) { const a = i * 2.4 + saat, h = .25 + .6 * ((i * .37 + saat) % 1), q = Math.sqrt(1 - (h - .2) ** 2) * r * .98; B.kugel(.085 + .03 * (i % 2), bl, { x: x + cos(a) * q, y: y + r * .62 + (h - .2) * r * .9, z: z + sin(a) * q, n: n > 8 ? 5 : 4, unten: false }); } };
const kuebel = (B, x, y, z, f) => { B.dreh([[.34, 0], [.42, .1], [.5, .55], [.56, .6], [.5, .66], [0, .6]], f, { x, y, z, n: 12 }).rohr([[x, y + .5, z], [x + .05, y + 1.2, z], [x - .02, y + 1.9, z]], .08, HOLZ2, { art: 1, n: 5 }); for (const [a, b, c, r] of [[0, 2.3, 0, .62], [.38, 1.95, .1, .42], [-.36, 2, -.05, .44]]) B.kugel(r, "#4fae62", { x: x + a, y: y + b, z: z + c, n: 9, art: 6, f2: "#b4e673", unten: false }); for (let i = 0; i < 7; i++) B.kugel(.09, "#ff5a4e", { x: x + .56 * cos(i * 2.4), y: y + 1.95 + .11 * i, z: z + .35 + .22 * sin(i * 1.9), n: 5, unten: false }); };
const giebelbau = (B, b, len, y0, h, dh, wand, f, f2) => B.hin(0, 0, 0, PI / 2, 1, (B) => { B.box(len, h, b, wand, { y: y0, art: 2, unten: false }); B.flaeche((u, v) => { const q = u * 2 - 1; return [-len / 2 - .01, y0 + h + v * dh * .93 * (1 - Math.abs(q) ** 1.12), q * b / 2]; }, 8, 2, wand, { art: 2, unten: false }); dach(B, len, dh, b, y0 + h - .1, f, { f2 }); });
const wimpel = (B, x, y, z, f, s = 1) => { B.rohr([[x, y, z], [x, y + 1.9 * s, z]], .035, "#fff0d2", { n: 5, l: 1 }).hin(x, y + 1.5 * s, z, 0, s, (B) => B.flaeche((u, v) => [u * .75, (v - .5) * .5 * (1 - u), .05 * sin(u * 5)], 4, 1, f, { art: 5, unten: false, wind: (a) => a * 3 })); };
const schild = (B, x, y, z, ry, f, fn) => B.hin(x, y, z, ry, 1, (B) => { B.box(.14, 3.1, .14, HOLZ2, { art: 1 }).box(1.35, .11, .11, HOLZ2, { x: .55, y: 2.85, art: 1, unten: false }).rohr([[.05, 2.3, 0], [.25, 2.7, 0], [.6, 2.85, 0]], .035, "#4a4256", { n: 5, l: 6 }); for (const k of [.25, .95]) B.box(.03, .22, .03, "#4a4256", { x: k, y: 2.66, rund: 0, unten: false }); B.hin(.6, 2.2, 0, 0, 1, (B) => { B.box(1.1, .95, .12, HOLZ2, { mitte: 1, art: 1, rund: .1, unten: false }).box(.94, .79, .13, f, { mitte: 1, z: .02, rund: .08, unten: false }); fn(B); }); });
const schnecke = (B, x, y, z, r, f = "#ff9a5a", f2 = "#ffd98a") => B.hin(x, y, z, 0, 1, (B) => { B.rohr(Array.from({ length: 15 }, (_, i) => { const a = i * .92, q = r * (1 - i / 15.5); return [cos(a) * q, sin(a) * q, .012 * i * r]; }), r * .3, f, { n: 8, l: 34, f2, unten: false }); B.kugel(r * .34, f2, { z: .16 * r, n: 9, unten: false }); });

// ---------- Häuser: alle stehen im örtlichen Raum, Schauseite nach +z ----------
function gasthaus(B) {
  B.krumm((v) => { v.x += .035 * v.y + .02 * v.y * sin(v.y * .8); v.z += .012 * v.y * v.y * .3; }, (B) => {
    haus(B, { b: 7.4, t: 4.6, h: 3.9, dh: 2.9, wand: "#ffe9c4", dachf: "#e2503f", dach2: "#ff9a5e", laden: "#2f9c8f", tuerf: "#2f8f86", streben: false, durch: .34 });
    for (const x of [1, 2.75]) fenster(B, x, 3.12, 2.36, 0, { laden: "#2f9c8f", h: .75 });
    B.hin(-2.05, 0, 1.75, 0, 1, (B) => { giebelbau(B, 2.5, 2.1, 2.5, 1.9, 1.7, "#ffdca8", "#e2503f", "#ff9a5e"); fenster(B, 0, 3.4, 1.08, 0, { laden: "#ffb43c", b: .85, h: .95 }); for (const s of [-1, 1]) B.box(.18, .8, .18, HOLZ2, { x: s, y: 1.85, z: .85, rx: -.55, art: 1, unten: false }); B.kugel(.2, "#ffd36a", { y: 5.1, z: 1.12, n: 8, glut: .8, unten: false }); });
    B.rohr([[-.95, 2.35, 2.55], [0, 2.75, 2.95], [.95, 2.35, 2.55]], .07, HOLZ2, { n: 5 }).flaeche((u, v) => [(u - .5) * 2.1, 2.72 - .3 * v - .12 * Math.abs(u - .5), 2.4 + .8 * v], 6, 2, "#ffc93c", { art: 5, unten: false, f2: "#ff7a5a" });
  });
  schild(B, 4.6, 0, 2.5, -.1, "#fff0cf", (B) => { B.dreh([[0, -.24], [.2, -.2], [.32, .02], [.34, .06]], "#e2503f", { z: .13, sz: .4, n: 12, unten: false }).kugel(.28, "#ffb43c", { y: .05, z: .12, sy: .28, sz: .4, n: 9, unten: false }); for (const k of [-.12, .1]) B.rohr([[k, .16, .12], [k + .06, .24, .12], [k, .32, .12]], .025, "#c98a5a", { n: 4, unten: false }); });
  fass(B, -3.2, 0, 2.95); fass(B, -3.95, 0, 2.6, .8); kiste(B, 2.6, 0, 2.85, .55, .3); B.kugel(.16, "#e2503f", { x: 2.5, y: .62, z: 2.85, n: 7 }).kugel(.16, "#ffb43c", { x: 2.72, y: .62, z: 2.8, n: 7 });
}
function tisch(B, x, z, ry) { B.hin(x, H, z, ry, 1, (B) => {
  B.rad(.9, .9, .1, "#c68b57", { y: .82, art: 1, n: 16 }).rad(.2, .12, .82, HOLZ2, { art: 1, n: 8 }).rad(.45, .3, .1, HOLZ2, { art: 1, n: 10 }).rad(.62, .62, .03, "#ff7a6a", { y: .92, n: 14, art: 5, unten: false });
  for (const [a, b] of [[1.35, 0], [-1.3, .3], [.2, -1.35]]) B.rad(.28, .34, .12, "#d79a62", { x: a, y: .46, z: b, art: 1, n: 10 }).rad(.2, .14, .48, HOLZ2, { x: a, z: b, art: 1, n: 6 });
  B.rad(.12, .15, .26, "#ffc93c", { x: .3, y: .95, z: .22, n: 8, unten: false }).kugel(.15, "#fff7e6", { x: .3, y: 1.22, z: .22, sy: .6, n: 7, unten: false }).kugel(.24, "#d98a45", { x: -.25, y: .99, z: .1, sy: .6, sx: 1.3, n: 8, unten: false }).dreh([[0, 0], [.07, 0], [.09, .16], [0, .2]], "#ffd98a", { x: .02, y: .95, z: -.3, art: 7, glut: 1, n: 7, unten: false });
}); }
function schmiede(B) {
  B.krumm((v) => { v.x -= .03 * v.y; }, (B) => haus(B, { b: 4.8, t: 4.4, h: 2.7, dh: 2.5, wand: "#d9b9a4", wandArt: 4, dachf: "#3f6f9a", dach2: "#6fb0cf", laden: "#e2503f", tuerf: "#7a4a8c", stein: 1, schlot: false, streben: false }));
  // Vordach mit Esse, Amboss und Schornstein
  B.hin(-4.5, 0, .3, 0, 1, (B) => {
    for (const [x, z, h] of [[-1.9, 2, 2.5], [1.8, 2, 2.5], [-1.9, -1.7, 3.1]]) B.box(.24, h, .24, HOLZ2, { x, z, art: 1, rz: .02 });
    B.box(4.2, .2, .22, HOLZ2, { y: 2.45, z: 2, art: 1, unten: false });
    B.flaeche((u, v) => [(u - .5) * 4.7, 3.3 - .95 * v - .12 * sin(u * PI) + .05 * sin(v * 9), -2.1 + 4.7 * v], 8, 6, "#3f6f9a", { art: 3, uu: 9, vv: 12, f2: "#6fb0cf", unten: false });
    B.box(2.1, 1, 1.3, "#b58a7c", { x: -.5, z: -1.1, art: 4, rund: .12 }).box(1.35, .16, .8, "#ff7a2a", { x: -.5, y: .96, z: -.95, art: 7, glut: 1, unten: false, rund: .05 });
    for (let i = 0; i < 7; i++) B.kugel(.14, i % 2 ? "#ffc13a" : "#ff5a2a", { x: -1 + .17 * i, y: 1.12, z: -.95 + .2 * sin(i * 2), n: 6, art: 7, glut: 1, unten: false });
    B.dreh([[1.15, 0], [1.05, .35], [.62, 1.1], [.5, 1.7], [.46, 3.3], [.62, 3.4], [.62, 3.7], [.4, 3.75]], "#c79683", { x: -.5, y: 1.75, z: -1.3, n: 12, art: 4, sz: .8, unten: false });
    B.rad(.42, .36, .55, HOLZ, { x: .8, z: 1.15, art: 1, n: 10 }).box(.5, .22, .34, "#59606e", { x: .8, y: .55, z: 1.15 }).box(.95, .2, .36, "#7b8494", { x: .8, y: .76, z: 1.15, rund: .07, unten: false }).dreh([[.13, 0], [.02, .42]], "#7b8494", { x: 1.25, y: .87, z: 1.15, rz: -PI / 2, n: 8, unten: false }).box(.07, .07, .62, HOLZ, { x: .6, y: .98, z: 1.25, ry: .7, art: 1, unten: false }).box(.3, .16, .16, "#59606e", { x: .42, y: .96, z: 1.05, ry: .7, unten: false });
    fass(B, 1.45, 0, -.2, .9); B.rad(.32, .32, .02, "#5fc7e0", { x: 1.45, y: .84, z: -.2, n: 10, unten: false });
    for (let i = 0; i < 4; i++) B.box(.05, .7, .05, HOLZ, { x: -1.3 + i * .5, y: 1.75, z: 2.02, art: 1, unten: false }).box([.26, .1, .2, .3][i], .16, .08, ["#7b8494", "#ffc93c", "#7b8494", "#e2503f"][i], { x: -1.3 + i * .5, y: 1.62, z: 2.02, unten: false });
  });
  schild(B, 2.9, 0, 2.6, .05, "#cfe9f2", (B) => B.box(.5, .13, .1, "#4a5468", { y: .1, z: .12, unten: false }).box(.24, .2, .1, "#4a5468", { y: -.12, z: .12, unten: false }).box(.38, .1, .1, "#4a5468", { y: -.24, z: .12, unten: false }));
}
function faerberei(B) {
  B.krumm((v) => { v.x += .04 * v.y * sin(v.y * .5 + .6); }, (B) => {
    haus(B, { b: 5, t: 3.8, h: 2.7, dh: 3.3, wand: "#ffe3ee", dachf: "#7a52d6", dach2: "#c58bff", laden: "#ffc93c", tuerf: "#ff6b8a", streben: false, durch: .1 });
    B.hin(3.1, 0, .5, 0, 1, (B) => { B.dreh([[1.45, 0], [1.42, .7], [1.28, .75], [1.2, 3], [1.35, 4.3], [1.45, 4.4]], "#fff0d6", { n: 14, art: 2 }).dreh([[.02, 3.1], [.35, 2.2], [.95, .95], [1.75, .1], [1.85, 0], [1.4, .02]], "#1fa7a0", { y: 4.35, n: 14, art: 3, uu: 14, vv: 9, f2: "#7be0c8", unten: false }).kugel(.17, "#ffd36a", { y: 7.5, n: 8, glut: .7, unten: false }); fenster(B, 0, 3.55, 1.3, 0, { laden: "#ff6b8a", b: .6, h: .8 }); B.rad(1.47, 1.45, .7, "#cbb0a4", { n: 14, art: 4 });
      for (let i = 0; i < 5; i++) B.kugel(.26, BUNT[i], { x: -.75 + .38 * i, y: 1.75 + .1 * sin(i * 2), z: 1.22 - .1 * Math.abs(i - 2), sz: .25, sy: 1.25, n: 8, unten: false }); });
    for (const [x, f] of [[-2.1, "#ff5a6e"], [-1.45, "#ffc93c"], [1.35, "#3fb8c9"]]) B.box(.34, .9, .06, f, { x, y: .72, z: 1.98, art: 5, rund: .02, unten: false });
  });
}
const bottich = (B, x, z, f, s) => B.hin(x, H, z, 0, s, (B) => { B.dreh([[.62, 0], [.78, .2], [.82, .7], [.74, .95], [.66, .95], [.64, .78]], "#b9814f", { art: 1, n: 14 }).rad(.69, .69, .05, f, { y: .78, n: 14, unten: false }); for (const h of [.25, .72]) B.ring(.81, .035, "#ffd36a", { y: h, rx: PI / 2, n: 14, nr: 4 }); for (let i = 0; i < 5; i++) B.kugel(.1 + .04 * (i % 3), f, { x: .8 * cos(i * 1.4 + x), y: .82 - .12 * (i % 3), z: .8 * sin(i * 1.4 + x), sy: 1.8, n: 6, unten: false }); B.kugel(.12, "#ffffff", { x: .2, y: .85, z: .1, sy: .4, n: 6, unten: false }).rohr([[-.2, .7, 0], [-.45, 1.5, .1], [-.55, 1.9, .1]], .045, HOLZ2, { art: 1, n: 5, l: 3 }); });
function tuecher(B, x0, z0, x1, z1, n, k0) {                                      // Leine zwischen zwei Pfosten, die Tücher wehen im Shader
  const l = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), s = (x) => 2.95 - .34 * sin(x / l * PI); B.hin(x0, H, z0, ry, 1, (B) => {
    for (const x of [0, l]) B.box(.16, 3.05, .16, HOLZ2, { x, art: 1, rz: x ? -.05 : .05 }).kugel(.13, "#ffd36a", { x: x ? l + .15 : -.15, y: 3.08, n: 7, unten: false });
    B.rohr(Array.from({ length: 6 }, (_, i) => [i / 5 * l, s(i / 5 * l), 0]), .025, "#fff0d2", { n: 4, l: 8 });
    for (let i = 0; i < n; i++) { const b = (l - .5) / n - .12, a = .3 + i * (b + .12), h = 1.3 + .35 * ((i * 5 + k0) % 3) / 2, f = BUNT[(i + k0) % 6]; B.flaeche((u, v) => { const x = a + u * b; return [x, s(x) - v * h, .09 * sin(u * 7 + i) * v]; }, 5, 3, f, { art: 5, unten: false, f2: ["#ffb0b8", "#fff0a8", "#b8f0ee", "#dcc4ff", "#ffd9a8", "#d3f5b8"][(i + k0) % 6], wind: (px, py) => Math.max(0, s(px) - py) * 2.3 }); }
  }); }
function stall(B) {
  B.krumm((v) => { v.y += .05 * sin(v.x * .5) * v.y * .3; v.x += .02 * v.y; }, (B) => {
    haus(B, { b: 8, t: 3.6, h: 2.1, dh: 2.5, wand: "#ffcf9a", dachf: "#d9942f", dach2: "#ffd873", dicht: 2.4, tueran: false, fensteran: false, schlot: false, streben: false, durch: .42 });
    [-2.6, 0, 2.6].forEach((x, i) => { B.box(1.7, 1.95, .1, HOLZ2, { x, z: 1.84, art: 1, rund: .3 }).box(1.42, 1.75, .1, "#5a3527", { x, z: 1.89, rund: .3 }).box(1.42, .85, .12, ["#ff6b8a", "#3fb8c9", "#8fd05a"][i], { x, z: 1.96, art: 1 }).kugel(.62, "#ffe08a", { x, y: .82, z: 1.7, sy: .32, sz: .4, n: 8, art: 5, unten: false }).kugel(.13, "#ffd36a", { x: x + .5, y: .7, z: 2.04, n: 6, unten: false }); });
    schnecke(B, 0, 3.55, 1.5, .85);
  });
  ballen(B, 4.9, 0, 1.2, .2); ballen(B, 5.1, 0, .2, -.1); ballen(B, 5, .72, .7, .5, .9); B.dreh([[.3, 0], [.4, .3], [.36, .3], [.28, .06]], "#7b8494", { x: 3.95, z: 2.6, n: 10 }).kugel(.3, "#7fd05a", { x: 3.95, y: .32, z: 2.6, sy: .7, n: 8, art: 6 });
}
function wachturm(B) {
  B.krumm((v) => { v.x += .02 * v.y * sin(v.y * .6); }, (B) => {
    B.dreh([[1.75, 0], [1.68, .9], [1.5, 1], [1.38, 3.2], [1.5, 3.7], [1.95, 3.95], [1.98, 4.15], [1.4, 4.15]], "#f3dcc0", { n: 16, art: 4 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; B.box(.14, .75, .14, HOLZ2, { x: 1.82 * cos(a), y: 4.1, z: 1.82 * sin(a), ry: -a, art: 1, unten: false }); } B.ring(1.84, .08, HOLZ, { y: 4.85, rx: PI / 2, n: 18, nr: 5 });
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; B.box(.2, 1.9, .2, HOLZ2, { x: 1.3 * cos(a), y: 4.1, z: 1.3 * sin(a), art: 1, unten: false }); }
    B.dreh([[.02, 3], [.3, 2.05], [1, .8], [2.05, .12], [2.2, 0], [1.6, .05]], "#2f9fc0", { y: 5.75, n: 16, art: 3, uu: 16, vv: 9, f2: "#8fe0dc", unten: false }); tuer(B, 0, 1.62, 0, "#e2503f"); fenster(B, 0, 2.75, 1.44, 0, { b: .5, h: .6, laden: "#ffc93c" });
    B.dreh([[.06, .55], [.2, .4], [.3, 0], [.36, -.05]], "#ffd36a", { y: 5.0, n: 10, glut: .35, unten: false });
  }); wimpel(B, 0, 8.6, 0, "#ff5a6e", .9);
}
function tor(B) {
  for (const s of [-1, 1]) { B.box(1.15, 3.5, 1.15, "#e3c4ac", { x: s * 2.75, art: 4, rund: .14, rz: s * -.025 }).box(1.4, .22, 1.4, STEIN, { x: s * 2.72, y: 3.45, art: 4, rund: .08, unten: false }); B.hin(s * 2.2, 0, -.35, s > 0 ? -PI * .56 : PI * .56, 1, (B) => { B.box(1.85, 2.7, .14, "#c8683f", { x: s * -.95, art: 1, rund: .04 }); for (const y of [.5, 1.9]) B.box(1.8, .16, .2, "#4a4256", { x: s * -.95, y }); }); }
  B.box(6.9, .3, .34, HOLZ2, { y: 3.75, art: 1, unten: false }).box(5.8, .24, .3, HOLZ2, { y: 4.55, art: 1, unten: false }); for (const x of [-2.6, -1.3, 1.3, 2.6]) B.box(.2, .9, .2, HOLZ2, { x, y: 3.8, art: 1, unten: false });
  dach(B, 6.6, 1.35, 1.3, 4.75, "#ff7a4a", { f2: "#ffb85c" }); B.box(1.9, 1, .16, "#fff0cf", { y: 3.75, z: .3, art: 1, rund: .12, unten: false }).kugel(.3, "#f0403f", { y: 4.22, z: .42, sy: 1.2, sz: .5, n: 10, unten: false }).box(.22, .1, .1, "#4fa35a", { y: 4.58, z: .42, unten: false }); for (const s of [-1, 1]) B.kugel(.24, "#4fa35a", { x: s * .5, y: 4.2, z: .4, sx: 1.4, sz: .3, rz: s * .5, n: 7, art: 6, unten: false });
}
function mauer(B, ax, az, bx, bz) { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 1.9), ry = Math.atan2(-(bz - az), bx - ax); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, y = hoehe(x, z) - .25, h = 1.45 + .12 * ((i * 7) % 3); B.box(l / n + .04, h, .62, "#e3c4ac", { x, y, z, ry, art: 4, rund: .1 }).box(l / n + .1, .16, .8, "#ff8a5a", { x, y: y + h - .02, z, ry, rund: .06, unten: false }); if (i % 2) busch(B, x, y + .2, z + .55, .42, "#4fa35a", "#ff6b8a", i); } }
function brunnen(B) {
  B.dreh([[2.75, 0], [2.8, .18], [2.45, .24], [2.4, .62], [2.62, .74], [2.6, .9], [2.3, .92], [2.22, .5], [0, .45]], "#ffe2c0", { n: 28, art: 4 }); B.dreh([[.62, .4], [.42, .6], [.3, 1.2], [.4, 1.55], [1.2, 1.85], [1.38, 2.05], [1.3, 2.12], [1.1, 1.98], [0, 1.9]], "#ffe9cf", { n: 20 }); B.dreh([[.16, 1.85], [.12, 2.3], [.3, 2.55], [.42, 2.72], [.34, 2.74], [0, 2.62]], "#ffd36a", { n: 12, glut: .15, unten: false });
  for (let i = 0; i < 8; i++) { const a = (i + .5) * PI / 4; B.kugel(.19, "#ffd36a", { x: 2.52 * cos(a), y: .98, z: 2.52 * sin(a), n: 10, unten: false }).kugel(.24, BUNT[i % 6], { x: 2.62 * cos(a + .39), y: .5, z: 2.62 * sin(a + .39), sy: 1.25, n: 8, unten: false }); }
  for (let i = 0; i < 20; i++) { const a = i * PI / 10; busch(B, 3.15 * cos(a), -.05, 3.15 * sin(a), .32 + .06 * (i % 3), "#348a48", i % 2 ? "#ff8fb0" : "#ffd84a", i, 9); }
}
function glockenturm(B) { B.box(2.6, .3, 2.6, STEIN, { art: 4, rund: .08 }); for (const x of [-.95, .95]) for (const z of [-.95, .95]) B.box(.2, 3, .2, "#c8683f", { x, z, y: .2, art: 1, rz: -x * .03 }); for (const k of [-1, 1]) B.box(2.2, .16, .16, HOLZ2, { y: 3, z: k * .95, art: 1, unten: false }).box(.16, .16, 2.2, HOLZ2, { y: 3, x: k * .95, art: 1, unten: false }); B.dreh([[.02, 1.95], [.35, 1.25], [1.1, .35], [1.85, 0], [1.4, .02]], "#ffb02e", { y: 3.1, n: 12, art: 3, uu: 12, vv: 7, f2: "#ffe07a", unten: false }).kugel(.14, "#ff5a6e", { y: 5.1, n: 7, unten: false }); }
function strohplatz(B) {                                                          // rund um Herbert bei (9, 90), die Puppe selbst zeichnet dinge-bild.js
  ballen(B, 12.1, H, 90.6, 1.3); ballen(B, 12.3, H, 89.6, 1.5); ballen(B, 12.2, H + .72, 90.1, 1.1, .85);
  B.hin(11.8, H, 87.8, -.45, 1, (B) => { for (const s of [-1, 1]) B.box(.1, 1.9, .1, HOLZ2, { x: s * .45, rz: s * -.14, art: 1 }); [[.72, "#fff4dc"], [.54, "#ff5a6e"], [.36, "#fff4dc"], [.18, "#ffc93c"]].forEach(([r, f], i) => B.rad(r, r, .08, f, { y: 1.3, z: .1 + i * .035, rx: PI / 2 - .12, n: 16, mitte: 1, unten: false })); B.kugel(.12, "#3fb8c9", { x: .3, y: 1.5, z: .26, sz: .3, n: 6, unten: false }).kugel(.09, "#9b6cff", { x: -.22, y: 1.05, z: .28, sz: .3, n: 6, unten: false }); });
}
function podest(B) {                                                              // Bürgermeisterin: zwei Stufen, Listenbrett daneben
  B.box(3.4, .16, 2.6, "#e0a066", { art: 1, rund: .05 }).box(3, .32, 2.2, "#f0b678", { art: 1, rund: .06 }).box(3.04, .1, .06, "#e2503f", { y: .17, z: 1.1, unten: false });
  B.hin(-2.35, 0, -.3, .3, 1, (B) => { for (const s of [-1, 1]) B.box(.14, 2.5, .14, HOLZ2, { x: s * .85, art: 1 }); B.box(1.75, 1.35, .1, "#c98a52", { y: .9, art: 1, unten: false }); dach(B, 1.5, .42, .3, 2.35, "#e2503f", { f2: "#ff9a5e" }); for (let i = 0; i < 6; i++) { const x = -.55 + .55 * (i % 3), y = i < 3 ? 1.68 : 1.04, l = .5 - .08 * (i % 2); B.box(.42, l, .03, ["#fffaf0", "#fff0b8", "#ffe0e6"][i % 3], { x, y, z: .07, rz: .06 * ((i % 3) - 1), unten: false }).kugel(.04, "#e2503f", { x, y: y + l - .05, z: .1, n: 5, unten: false }); for (let k = 0; k < 3; k++) B.box(.26, .03, .01, "#6f5a78", { x, y: y + .1 + k * .1, z: .095, rund: 0, unten: false }); } });
}
function wegweiser(B) { B.box(.18, 2.7, .18, HOLZ2, { art: 1, rz: .03 }).kugel(.16, "#ffd36a", { x: -.06, y: 2.75, n: 7, unten: false }); [[2.2, .1, "#ff8a6a", 1], [1.78, -.2, "#5fc7c0", -1], [1.36, .28, "#b28bff", 1]].forEach(([y, ry, f, s]) => B.hin(0, y, .1, ry, 1, (B) => B.box(1.25, .32, .08, f, { x: s * .5, art: 1, rund: .05, unten: false }).box(.23, .23, .08, f, { x: s * 1.13, y: .16, rz: PI / 4, mitte: 1, art: 1, unten: false }))); }

// Das Dorf in sechs Stücken, damit nur gezeichnet wird, was im Bild ist
const setz = (B, o, f) => B.hin(o[0], H, o[1], o[2], 1, f);
const lampen = (B, ...k) => { for (const i of k) { const [x, z, s] = LATERNEN[i]; B.hin(x, hoehe(x, z), z, s > 0 ? 0 : PI, 1, (B) => laterne(B, 0, 0, 0, 2.7)); } };
const turm = (B, i) => B.hin(GLOCKEN[i][0], hoehe(...GLOCKEN[i]), GLOCKEN[i][1], 0, 1, glockenturm);
const hecke = (B, k) => { const [ax, az, bx, bz] = HECKEN[k], n = Math.round(Math.hypot(bx - ax, bz - az) / 1.15); for (let i = 0; i <= n; i++) { const t = i / n, x = ax + (bx - ax) * t + .25 * sin(i * 2.1), z = az + (bz - az) * t + .25 * cos(i * 1.7); busch(B, x, hoehe(x, z) - .1, z, .72 + .2 * ((i * 5 + k) % 3) / 2, "#26753f", i % 2 ? "#ff5a4e" : null, i + k); } };
const stein = (B, x, z, s) => fels(B, x, hoehe(x, z) + .15, z, s, "#e0bfae", x);
const baeumchen = (B, ...k) => { for (const i of k) kuebel(B, KUEBEL[i][0], H, KUEBEL[i][1], ["#3fb8c9", "#ff8a6a", "#9b6cff", "#ffc93c"][i]); };
function mitteBau(B) { B.hin(0, H, 98, 0, 1, brunnen); lampen(B, 2, 3); turm(B, 2); hecke(B, 1); hecke(B, 2); baeumchen(B, 0, 1); }
function torBau(B) { B.hin(0, H, 74.5, 0, 1, tor); B.hin(0, H, 82, 0, 1, podest); B.hin(4.7, H, 92.3, 0, 1, wegweiser); lampen(B, 0, 1, 4, 5); baeumchen(B, 2, 3); }
function nordwestBau(B) { setz(B, O.gast, gasthaus); setz(B, O.wache, wachturm); mauer(B, ...MAUER[0]); mauer(B, ...MAUER[1]); for (const t of TISCHE) tisch(B, ...t); lampen(B, 6); turm(B, 0); hecke(B, 0); fass(B, -11.6, H, 89.2); stein(B, -24, 96.6, .5); }
function nordostBau(B) {
  setz(B, O.schmied, schmiede); mauer(B, ...MAUER[2]); mauer(B, ...MAUER[3]); strohplatz(B); lampen(B, 7); turm(B, 1); hecke(B, 3); stein(B, 29.6, 87.6, .55); stein(B, 11.6, 78.6, .7);
  B.rohr([[RAD[0], H, RAD[1] - .4], [RAD[0] + .05, H + 2.6, RAD[1] - .4], [RAD[0], H + 5.05, RAD[1] - .4]], .13, HOLZ2, { art: 1, n: 6 }).box(.2, .2, .5, HOLZ2, { x: RAD[0], y: H + 4.95, z: RAD[1] - .25, art: 1, unten: false });
}
function suedostBau(B) { setz(B, O.faerb, faerberei); for (const b of BOTTICHE) bottich(B, ...b); tuecher(B, ...LEINEN[0]); lampen(B, 8, 11); kiste(B, 25.2, H, 104.4, .7, .3); kiste(B, 25.9, H, 104.9, .55, -.2); }
function suedwestBau(B) { setz(B, O.stall, stall); zaun(B, KOPPEL.map(([x, z]) => [x, hoehe(x, z), z]), ZAUN); B.hin(-26.9, hoehe(-26.9, 105), 105, .3, 1, (B) => B.box(1.3, .45, .55, HOLZ, { art: 1 }).box(1.1, .06, .38, "#5fc7e0", { y: .42, unten: false })); lampen(B, 9, 10); stein(B, -13.3, 109.6, .45); }

// ---------- Alte Scheune mit offenem Platz ----------
function scheuneBau(B) { const [X, Z, w] = O.scheune, y = hoehe; B.hin(X, hoehe(X, Z + 3), Z, w, 1, (B) => {
  const b = 10, t = 6.2, h = 2.8, rot = "#d4553f", weis = "#fff0d6", D = [[0, 6.4], [.42, 5.7], [.86, 3.9], [1.1, 2.95]], prof = (q, dick) => { const a = Math.abs(q) * 3, i = Math.min(2, a | 0), f = a - i, s = Math.sign(q) || 1; return [s * (D[i][0] + (D[i + 1][0] - D[i][0]) * f) * t / 2, D[i][1] + (D[i + 1][1] - D[i][1]) * f - dick]; };
  B.krumm((v) => { v.x += .05 * v.y; v.y -= .035 * v.y * sin((v.x + 5) * .5); }, (B) => {
    B.box(b + .3, .5, t + .3, "#d9b9a8", { art: 4, rund: .1 }).box(b, h, .2, rot, { z: -t / 2, art: 1 }).box(b - .3, .1, t - .3, "#8a5636", { y: .42, unten: false }); for (const s of [-1, 1]) B.box(.2, h, t, rot, { x: s * b / 2, art: 1 }).box(3.1, h, .2, rot, { x: s * 3.45, z: t / 2, art: 1 }); B.box(3.9, .9, .2, rot, { y: h - .9, z: t / 2, art: 1, unten: false });
    for (const s of [-1, 1]) B.flaeche((u, v) => { const [z, y] = prof(u * 2 - 1, .12); return [s * (b / 2 - .02), h - .15 + (y - h + .15) * v, z]; }, 12, 2, rot, { art: 1, unten: false });
    for (const [d, f, f2, art] of [[0, "#8a4fc4", "#ff9a6a", 3], [.2, HOLZ2, null, 1]]) B.flaeche((u, v) => { const [z, y] = prof(v * 2 - 1, d), x = (u - .5) * (b + 1.2); return [x, y - .32 * sin(u * PI) + .1 * sin(u * 9), z]; }, 12, 12, f, { art, uu: 20, vv: 26, f2, unten: false });
    // Tor steht offen, drinnen leuchtet Heu
    for (const s of [-1, 1]) B.hin(s * 1.95, 0, t / 2 + .1, s * -.95, 1, (B) => { B.box(1.9, 2.35, .12, "#e8704a", { x: s * .95, y: .1, art: 1 }).box(2.6, .16, .16, weis, { x: s * .95, y: 1.2, rz: s * .82, art: 1, unten: false }); for (const y of [.15, 2.2]) B.box(1.9, .18, .16, weis, { x: s * .95, y, art: 1, unten: false }); });
    B.box(4.2, .2, .28, weis, { y: 2.25, z: t / 2 + .05, art: 1, unten: false }); for (const s of [-1, 1]) B.box(.2, 2.4, .28, weis, { x: s * 2, z: t / 2 + .05, art: 1 }).box(.24, h, .26, weis, { x: s * 4.98, z: t / 2, art: 1 }); for (const s of [-1, 1]) fenster(B, s * 3.6, 1.75, t / 2 + .12, 0, { laden: "#3fb8c9", b: .8, h: .8 });
    B.box(3.8, 2.3, .1, "#ffb84a", { y: .5, z: -1.6, art: 7, glut: .55, unten: false }); for (const [x, y, z] of [[-1.2, .5, -.6], [0, .5, -.8], [1.2, .5, -.5], [-.6, 1.2, -.7], [.7, 1.2, -.7]]) ballen(B, x, y, z, x);
    // Dachgaube und Laternchen mit Wetterschnecke
    B.hin(0, 0, 2.2, 0, 1, (B) => { giebelbau(B, 2.2, 1.7, 3.5, 1.1, 1.2, "#ffcf9a", "#8a4fc4", "#ff9a6a"); fenster(B, 0, 4.1, .9, 0, { b: .8, h: .8, laden: "#ffc93c", blumen: false }); }); B.box(1, 1, 1, weis, { y: 5.9, art: 1, unten: false }).dreh([[.02, 1], [.9, 0]], "#3fb8c9", { y: 6.9, n: 8, art: 3, uu: 8, vv: 4, unten: false }).box(.06, .8, .06, "#4a4256", { y: 7.8, unten: false }); schnecke(B, 0, 8.7, 0, .32, "#ffd36a", "#fff0b0");
  });
  ballen(B, 5.9, 0, 3.4, .4); ballen(B, 6.5, 0, 2.3, 1.3); ballen(B, 6, .72, 2.9, .9, .9); fass(B, -5.8, 0, 3); kiste(B, -6.6, 0, 2.7, .7, .4);
  B.ring(.72, .07, HOLZ2, { x: -4.4, y: .78, z: 3.55, rx: -.2, art: 1, n: 16 }); for (let i = 0; i < 4; i++) B.box(1.4, .07, .06, HOLZ, { x: -4.4, y: .78, z: 3.55, rx: -.2, rz: i * PI / 4, mitte: 1, art: 1, unten: false });
});
  for (const q of SCHEUNENZAUN) zaun(B, q.map(([x, z]) => [x, y(x, z), z]), ZAUN);
  for (const [x, z, r] of BALLEN) { ballen(B, x, y(x, z), z, r); ballen(B, x + 1.1, y(x, z), z + .5, r + .6); }
  for (const [x, z] of [[-41, 119.6], [-53.6, 119.2]]) B.hin(x, y(x, z), z, x > -47 ? PI : 0, 1, (B) => laterne(B, 0, 0, 0, 2.7));
}
const SCHEUNENZAUN = [[[-58.5, 121], [-60.5, 128], [-57.5, 135.5]], [[-52, 140], [-46, 141.6], [-39.5, 139.6]]], BALLEN = [[-57, 123, .2], [-36.4, 134.5, 1], [-55, 137.8, .7]];
const FELDZAUN = [[[28.4, 126], [30.6, 132], [36.5, 135.4]], [[41, 135.4], [47, 132], [49.6, 125], [49.4, 120.6]]];
// ---------- Kürbisfeld ----------
function kuerbis(B, x, y, z, s, f, saat) {
  const g = new T.SphereGeometry(1, B.fern ? 6 : 21, B.fern ? 4 : 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), r = B.fern ? 1 : 1 - .09 * (.5 + .5 * cos(Math.atan2(c, a) * 7)); p.setXYZ(i, a * r, b * .76 - .1 * Math.exp(-3 * (a * a + c * c)) * Math.sign(b), c * r); } { const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = B.fern ? 0 : .55 * sin(a * 7) * Math.hypot(p.getX(i), p.getZ(i)); n.setXYZ(i, p.getX(i) - sin(a) * q, p.getY(i) * 1.6, p.getZ(i) + cos(a) * q); } }
  B.dazu(g, f, { x, y: y + s * .68, z, s, ry: saat, f2: "#ffc04a" }).rohr([[x, y + s * 1.3, z], [x + .04, y + s * 1.55, z], [x + .16 * s, y + s * 1.72, z]], .07 * s, "#5d8a3f", { n: 5, l: 3, unten: false });
  for (const k of [0, 1]) B.kugel(.42 * s, "#4fa35a", { x: x + cos(saat + k * 2.4) * s, y: y + .2 * s, z: z + sin(saat + k * 2.4) * s, sy: .22, n: 6, art: 6, f2: "#9be06a", rz: .3 });
}
function feldBau(B) { const rnd = zufall(99), y = hoehe;
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = 30.6 + i * 2.7 + (j % 2) * 1.1 + rnd() * .7, z = 117.4 + j * 2.5 + rnd() * .4, s = .34 + .34 * rnd(), w = rnd() * 6; if (Math.hypot(x - 38, z - 124) > 10.4 || Math.hypot(x - 40, z - 119.6) < 1.5) continue; kuerbis(B, x, y(x, z) - .05, z, s, ["#ff8a2a", "#ff7424", "#ffa63a"][(i + j) % 3], w); }
  B.hin(40, y(40, 119.6), 119.6, .1, 1, (B) => {                                  // Vogelscheuche
    B.box(.14, 3, .14, HOLZ2, { art: 1, rz: .04 }).box(2.3, .12, .12, HOLZ2, { y: 2.05, art: 1, rz: -.05, unten: false }).kugel(.38, "#f6d59a", { x: -.1, y: 2.85, sy: 1.08, n: 12, art: 5, unten: false }).dreh([[.02, .75], [.16, .5], [.34, .1], [.68, 0], [.3, .02]], "#7a52d6", { x: -.12, y: 3.1, rz: .16, n: 12, art: 5, unten: false }).ring(.33, .05, "#ffc93c", { x: -.12, y: 3.18, rx: PI / 2, n: 12, unten: false });
    B.flaeche((u, v) => { const a = u * PI * 2, r = .32 + .34 * v; return [cos(a) * r, 2.4 - 1.35 * v, sin(a) * r * .7]; }, 14, 3, "#ff6b5a", { art: 5, unten: false, f2: "#ffb04a", wind: (a, q) => (2.4 - q) * 1.4 }); for (const s of [-1, 1]) B.rad(.17, .24, .95, "#ff6b5a", { x: s * .72, y: 2.05 - s * .04, rz: s * PI / 2, mitte: 1, n: 9, art: 5, unten: false }).kugel(.2, "#ffe08a", { x: s * 1.26, y: 2.05 - s * .06, n: 7, art: 5, unten: false }).kugel(.055, "#4a3040", { x: -.1 + s * .14, y: 2.9, z: .35, n: 6, unten: false });
    B.box(.3, .3, .05, "#ffe08a", { x: .16, y: 1.5, z: .42, art: 5, rz: .2, unten: false }).rohr([[-.26, 2.74, .33], [-.1, 2.68, .38], [.06, 2.75, .34]], .022, "#4a3040", { n: 4, l: 5, unten: false }).dreh([[.07, 0], [.01, .3]], "#ff8a2a", { x: -.1, y: 2.83, z: .35, rx: PI / 2, n: 6, unten: false });
  });
  B.hin(46.6, y(46.6, 118), 118, -.5, 1, (B) => { B.box(2.3, .16, 1.3, HOLZ, { y: .62, art: 1 }); for (const s of [-1, 1]) B.box(2.3, .4, .1, "#3fb8c9", { y: .75, z: s * .62, art: 1 }).ring(.48, .07, "#ffc93c", { x: -.3, y: .48, z: s * .78, n: 14 }).box(1.5, .08, .08, HOLZ2, { x: 1.7, y: .55, z: s * .45, rz: -.18, art: 1 }); kuerbis(B, -.6, .74, 0, .42, "#ff8a2a", 1); kuerbis(B, .3, .74, .1, .5, "#ffa63a", 2); kuerbis(B, -.1, 1.2, -.05, .36, "#ff7424", 3); });
  for (const q of FELDZAUN) zaun(B, q.map(([x, z]) => [x, y(x, z), z]), ZAUN);
  for (let i = 0; i < 5; i++) { const x = 47.6 - i * 1.5, z = 114.6 - i * .35, h = 2 + .25 * (i % 2); B.rohr([[x, y(x, z), z], [x + .06, y(x, z) + h, z]], .05, "#5d9a4a", { n: 5, l: 2 }).rad(.42, .42, .06, "#ffc42e", { x, y: y(x, z) + h, z: z + .1, rx: 1.25, n: 12, mitte: 1, unten: false }).kugel(.2, "#7a4a2a", { x, y: y(x, z) + h, z: z + .14, sz: .5, n: 8, unten: false }).kugel(.24, "#5fb05a", { x: x + .2, y: y(x, z) + h * .5, z, sy: .3, n: 6, art: 6, unten: false }); }
}

// ---------- Schmuck: wächst mit den Quests. Jede Ecke kennt ihren Anker und die Nummer der Quest, nach der sie erscheint ----------
class Schmuck extends Bau {
  constructor() { super(); this.a = []; }
  ab(x, y, z, wann, fn) { const n = this.p.length / 3; fn(this); for (let i = n; i < this.p.length / 3; i++) this.a.push(x, y, z, wann); return this; }
  geo() { const g = super.geo(); g.setAttribute("anker", new T.Float32BufferAttribute(this.a, 4)); return g; }
}
// Verteilt den Schmuck auf sechs Netze nach Lage, damit nur der sichtbare gezeichnet wird
class Schmuckkiste { constructor() { this.k = Array.from({ length: 6 }, () => new Schmuck()); } ab(x, y, z, wann, fn) { this.k[x < -32 ? 0 : x < -10.5 ? 1 : x < 10.5 ? (z < 93 ? 5 : 2) : x < 30 ? 3 : 4].ab(x, y, z, wann, fn); return this; } }
const FEST = 39;                                                                  // Platz 39 gehört dem Fest, es beginnt nach Quest 38
function schmuckBau(S, funke) {
  const leine = (a, b, durch, wann, bunt) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(4, Math.round(l / .85)), q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - durch * sin(t * PI), a[2] + (b[2] - a[2]) * t]; S.ab(...q(.5), wann, (S) => S.rohr(Array.from({ length: 6 }, (_, i) => q(i / 5)), .022, "#fff0d2", { n: 3, l: 8, unten: false }));
    for (let i = 1; i < n; i++) { const p = q(i / n), w = wann; if (bunt) S.ab(...p, w, (S) => S.hin(...p, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 1, (S) => S.flaeche((u, v) => [(u - .5) * .5 * (1 - v), -v * .55, 0], 1, 1, BUNT[i % 6], { art: 5, unten: false, wind: (x, y) => -y * 3 }))); else { S.ab(...p, w, (S) => S.kugel(.075, "#ffdf8a", { x: p[0], y: p[1] - .08, z: p[2], n: 4, art: 7, glut: 1, unten: false })); funke(p[0], p[1] - .08, p[2], .55, ["#ffc65a", "#ffb04a", "#ff9a7a"][i % 3], w); } } };
  const lampion = (x, y, z, f, wann, s = 1) => { S.ab(x, y + .3, z, wann, (S) => S.dreh([[.12, -.3], [.3, -.16], [.36, 0], [.3, .16], [.12, .3]], f, { x, y, z, s, n: 9, art: 7, glut: .5, unten: false, wind: () => 1.2 }).rad(.13, .13, .07, "#ffd36a", { x, y: y + .3 * s, z, n: 6, unten: false, wind: () => 1.2 })); funke(x, y, z, 1.7 * s, f, wann); };
  const am = (o, x, y, z) => [o[0] + cos(o[2]) * x + sin(o[2]) * z, H + y, o[1] - sin(o[2]) * x + cos(o[2]) * z];
  // Lichterketten an Häusern, Tor und Schmiede, dazu Lampions an den Laternen
  leine(am(O.gast, -4, 3.75, 3.1), am(O.gast, 4.3, 3.8, 3.05), .25, 3); leine(am(O.gast, 4.6, 3.05, 2.5), [-7.4, H + 2.95, 92.2], .7, 11); leine(am(O.schmied, -6.6, 2.55, 2.55), am(O.schmied, 2.9, 2.6, 2.75), .22, 5); leine([-3.3, H + 3.7, 75.2], [3.3, H + 3.7, 75.2], .35, 6); leine(am(O.faerb, -3, 2.6, 2.55), am(O.faerb, 1.9, 2.7, 2.5), .2, 9); leine(am(O.stall, -4.5, 2.05, 2.45), am(O.stall, 4.5, 2.1, 2.45), .2, 19);
  LATERNEN.forEach(([x, z, s], i) => lampion(x - s * .45, hoehe(x, z) + 1.95, z, BUNT[i % 6], i < 4 ? 4 : 6, .8)); lampion(...am(O.gast, -2.05, 2, 3.3), "#ff7a5a", 3); lampion(...am(O.faerb, 3.1, 2.75, 2.1), "#9b6cff", 9);
  // 3 und 25: volle Körbe und Honigbrote vor dem Gasthaus
  [[1.75, 2.9, 3], [3.4, 2.95, 3], [-2.1, 3.1, 25]].forEach(([a, b, w], j) => { const p = am(O.gast, a, 0, b); S.ab(...p, w, (S) => S.hin(...p, .2, 1, (S) => { S.dreh([[.28, 0], [.42, .34], [.38, .34], [0, .28]], "#c98a4a", { n: 10, art: 5 }).ring(.36, .035, HOLZ2, { y: .34, n: 12, nr: 4, bogen: PI }); for (let i = 0; i < 6; i++) S.kugel(.13, j === 2 ? "#ffb02e" : ["#f0403f", "#ff9a3a", "#8fd05a"][(i + j) % 3], { x: .2 * cos(i * 1.05), y: .38 + .05 * (i % 2), z: .2 * sin(i * 1.05), n: 6, unten: false }); })); });
  // 5: Knöpfe am Schmiedeschild
  for (let i = 0; i < 6; i++) { const p = am(O.schmied, 3.02 + .19 * i, 2.76 + .05 * (i % 2), 2.72); S.ab(...p, 5, (S) => S.rad(.1, .1, .05, BUNT[i], { x: p[0], y: p[1], z: p[2], rx: PI / 2, n: 8, mitte: 1, unten: false })); funke(...p, .28, BUNT[i], 5); }
  for (const [x, z] of GLOCKEN) funke(x, hoehe(x, z) + 2, z + .3, 1.5, "#ffd36a", 6);
  // 7: Kürbislichter auf dem Feld
  for (const [x, z] of [[33.4, 121.6], [42.6, 122.6], [36, 128.2], [44, 128], [39, 125.4], [31.8, 125.6]]) { const y = hoehe(x, z); S.ab(x, y, z, 7, (S) => S.kugel(.5, "#ff9a2e", { x, y: y + .4, z, sy: .8, n: 12, art: 7, glut: .72, unten: false }).kugel(.07, "#5d8a3f", { x, y: y + .84, z, sy: 2.2, n: 5, unten: false }).rohr([[x - .24, y + .32, z + .43], [x, y + .2, z + .5], [x + .24, y + .32, z + .43]], .045, "#7a3a1a", { n: 4, l: 6, unten: false }).kugel(.07, "#7a3a1a", { x: x - .17, y: y + .5, z: z + .44, n: 6, unten: false }).kugel(.07, "#7a3a1a", { x: x + .17, y: y + .5, z: z + .44, n: 6, unten: false })); funke(x, y + .45, z + .2, 1.6, "#ffa03a", 7); }
  // 9: zweite Leine der Färberei
  S.ab(LEINEN[1][0], H, LEINEN[1][1], 9, (S) => tuecher(S, ...LEINEN[1]));
  // 10: Tanzboden vor der Scheune
  { const [x, z] = [-47, 122.4], y = hoehe(x, z); S.ab(x, y, z, 10, (S) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) S.box(1.2, .07, 1.2, BUNT[(i + j * 2) % 6], { x: x + (i - 1.5) * 1.22, y, z: z + (j - 1) * 1.22, rund: 0, art: 1, unten: false }); }); leine([-53.1, y + 2.9, 119.3], [-41.5, y + 2.9, 119.7], .5, 10); leine([-53.1, y + 2.8, 119.3], [-52, y + 2.6, 125.5], .3, 10); leine([-41.5, y + 2.8, 119.7], [-41.6, y + 2.6, 125.5], .3, 10); for (const k of [-52, -41.6]) S.ab(k, y, 125.5, 10, (S) => S.box(.13, 2.75, .13, "#fff0d2", { x: k, y, z: 125.5 })); for (let i = 0; i < 4; i++) lampion(-51 + i * 2.8, y + 2.25 - .2 * (i % 2), 119.9, BUNT[i], 10, 1.05); }
  // 19: Rennbahnfähnchen um die Koppel
  for (let i = 0; i < 6; i++) { const [x, z] = KOPPEL[i], y = hoehe(x, z) + .6; S.ab(x, y, z, 19, (S) => wimpel(S, x, y, z, BUNT[i], .95)); }
  // 40: gerahmte Liste am Tor
  S.ab(3.1, H + 1.7, 75.15, 40, (S) => S.box(.75, .95, .08, "#ffd36a", { x: 2.78, y: H + 1.3, z: 75.14, unten: false }).box(.58, .78, .08, "#fffaf0", { x: 2.78, y: H + 1.38, z: 75.17, unten: false }));
  // Blütenkränze an den Häusern und Blumen am Platz
  for (const [o, x, y, z] of [[O.gast, 0, 2.95, 3.2], [O.schmied, 0, 2.35, 2.45], [O.faerb, 0, 2.35, 2.2], [O.stall, 1.3, 1.75, 2.1], [O.wache, 0, 2.35, 1.75]]) { const p = am(o, x, y, z); S.ab(...p, 8, (S) => { S.ring(.34, .09, "#4fa35a", { x: p[0], y: p[1], z: p[2], n: 12, nr: 5, art: 6, unten: false }); for (let i = 0; i < 8; i++) S.kugel(.1, BUNT[i % 6], { x: p[0] + .34 * cos(i * PI / 4), y: p[1] + .34 * sin(i * PI / 4), z: p[2] + .08, n: 5, unten: false }); }); }
  const rnd = zufall(777); for (let i = 0; i < 54; i++) { const a = rnd() * 6.283, r = 8.4 + rnd() * 2.6, h = .3 + .25 * rnd(), w = [4, 4, 8, 21][i % 4], x = cos(a) * r, z = 98 + sin(a) * r, y = hoehe(x, z), f = BUNT[i % 6]; if ([[-.905, -.425], [.905, -.425], [0, -1], [-.77, .64], [.84, .54]].some(([u, v]) => cos(a) * u + sin(a) * v > .965)) continue; S.ab(x, y, z, w, (S) => { S.rohr([[x, y, z], [x + .03, y + h, z]], .02, "#5fb05a", { n: 3, l: 1, wind: () => .3 }); for (let k = 0; k < 5; k++) S.kugel(.085, f, { x: x + .1 * cos(k * 1.257), y: y + h + .1 * sin(k * 1.257), z: z + .02, sz: .4, n: 4, unten: false, wind: () => .5 }); S.kugel(.06, "#fff0a0", { x, y: y + h, z: z + .05, n: 4, unten: false, wind: () => .5 }); }); }
  // Fähnchenketten über den Platz ab Quest 2, zum Fest dazu Lichter und Lampions
  MASTEN.forEach(([x, z], i) => { const [nx, nz] = MASTEN[RUND[(RUND.indexOf(i) + 1) % 6]]; S.ab(x, H, z, 2, (S) => { S.box(.13, 4.7, .13, "#fff0d2", { x, y: H, z, rund: .03 }).kugel(.17, "#ffd36a", { x, y: H + 4.8, z, n: 7, unten: false }); for (let k = 0; k < 3; k++) S.ring(.09, .05, "#ff5a6e", { x, y: H + 1 + k * 1.2, z, rx: PI / 2, n: 8, nr: 4, unten: false }); }); leine([x, H + 4.6, z], [nx, H + 4.6, nz], .8, 2, true); leine([x, H + 4.75, z], [nx, H + 4.75, nz], 1.35, FEST); lampion((x + nx) / 2, H + 3, (z + nz) / 2, BUNT[(i * 2) % 6], FEST, 1.35); lampion(x * .75 + nx * .25, H + 3.45, z * .75 + nz * .25, BUNT[(i * 2 + 1) % 6], FEST, 1.1); });
  // Festbühne und Buffet
  S.ab(-7, H, 85.8, FEST, (S) => S.hin(-7, H, 85.8, .3, 1, (S) => { S.box(4.8, .5, 2.4, "#e8a566", { art: 1 }).box(4.86, .5, .06, "#e2503f", { z: 1.22, art: 5 }); for (const s of [-1, 1]) S.box(.16, 3.1, .16, "#fff0d2", { x: s * 2.25, z: -1.1 }); S.flaeche((u, v) => [(u - .5) * 4.5, 3.1 - v * 2.55 + .25 * sin(u * PI), -1.05 + .12 * sin(u * 28)], 24, 2, "#9b4fd0", { art: 5, unten: false, f2: "#ff8fb0" }); for (let i = 0; i < 9; i++) S.kugel(.13, "#ffd36a", { x: -2 + i * .5, y: 3.1 + .25 * sin((i + .5) / 9 * PI), z: -.98, n: 6, glut: 1, unten: false }); S.rad(.42, .42, .5, "#3fb8c9", { x: 1.35, y: .5, z: -.2, n: 12 }).rad(.45, .45, .07, "#fff7e6", { x: 1.35, y: 1, z: -.2, n: 12, unten: false }).dreh([[.03, 0], [.05, .25], [.3, .7]], "#ffc93c", { x: -1.3, y: .8, z: .1, rx: 1, n: 9, unten: false }); }));
  S.ab(7.2, H, 107.6, FEST, (S) => S.hin(7.2, H, 107.6, -.25, 1, (S) => { S.box(3.4, .85, 1.1, "#fff4e0", { art: 5, rund: .08 }).box(3.45, .16, 1.15, "#ff6b8a", { y: .72, art: 5, unten: false }); [[.55, "#ff8fb0"], [.4, "#fff7e6"], [.26, "#ffc93c"]].forEach(([r, f], i) => S.rad(r, r * .96, .3, f, { y: .88 + i * .3, n: 14, unten: false })); S.kugel(.1, "#f0403f", { y: 1.86, n: 6, unten: false }); for (const [x, f] of [[-1.3, "#ff9a4a"], [-.9, "#6fcf6a"], [.95, "#9b6cff"], [1.35, "#3fb8c9"]]) S.dreh([[.2, 0], [.26, .2], [0, .32]], f, { x, y: .88, z: .1, n: 8, unten: false }); }));
}
const RUND = [1, 0, 3, 4, 5, 2];                                                  // Masten im Kreis herum
const SCHMUCK_V = /* glsl */`attribute vec3 farb;attribute vec4 daten,anker;attribute vec2 fl;uniform float uDa[41];varying vec3 w,n,o,fa;varying vec4 v;varying vec2 uf;
void main(){float k=uDa[int(anker.w+.5)];k=k*(1.+.5*sin(k*3.1416));vec3 q=mix(anker.xyz,position,k);vec4 z=vec4(q,1.);z.xz+=vec2(.05,.025)*wind(z.xz,.3)*daten.w;w=z.xyz;n=normal;o=position;fa=farb;v=daten;uf=fl;gl_Position=k<.001?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*z;}`;

// ---------- Wasser der Wunschquelle ----------
function wasserNetz(uQ) {
  const p = [], art = [], ix = [], scheibe = (r, y, n) => { const o = p.length / 3; p.push(0, y, 0); art.push(0, 0, 0); for (let i = 0; i <= n; i++) { const w = i / n * PI * 2; p.push(cos(w) * r, y, sin(w) * r); art.push(i / n, 1, 0); if (i) ix.push(o, o + i + 1, o + i); } };
  scheibe(2.3, .74, 32); scheibe(1.24, 2.03, 24); scheibe(.38, 2.71, 12);
  for (const [r0, y0, r1, y1, n] of [[.4, 2.72, .85, 2.03, 20], [1.33, 2.08, 1.85, .74, 36]]) { const o = p.length / 3; for (let j = 0; j <= 5; j++) for (let i = 0; i <= n; i++) { const t = j / 5, w = i / n * PI * 2, r = r0 + (r1 - r0) * Math.sqrt(t) * (1.12 - .12 * t), y = y0 + .12 * sin(t * PI) + (y1 - y0) * t * t; p.push(cos(w) * r, y, sin(w) * r); art.push(i / n, t, 1); if (i && j) { const c = o + j * (n + 1) + i; ix.push(c, c - 1, c - n - 1, c - 1, c - n - 2, c - n - 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("art", new T.Float32BufferAttribute(art, 3)); g.setIndex(ix); g.computeBoundingSphere();
  const m = mat("attribute vec3 art;varying vec3 w,a,o;void main(){a=art;o=position;vec4 z=modelMatrix*vec4(position,1.);w=z.xyz;gl_Position=projectionMatrix*viewMatrix*z;}", /* glsl */`varying vec3 w,a,o;uniform float uQ;
void main(){vec3 V=normalize(cameraPosition-w);vec3 tief=vec3(.06,.55,.72),hell=vec3(.45,.95,.92),gold=vec3(1.,.8,.36);vec3 c;float al;
 if(a.z<.5){float r=length(o.xz),wi=atan(o.z,o.x);float q=texture2D(uRausch,o.xz*.16+vec2(uUhr*.03,-uUhr*.02)).r,k=texture2D(uRausch,o.zx*.3-uUhr*.035).g;float ri=sin(r*9.-uUhr*3.4+k*5.);
  c=mix(tief,hell,smoothstep(.3,.8,q+.12*ri));c+=vec3(1.)*smoothstep(.66,.74,k+.06*ri)*.5;c+=gold*uQ*(.35*smoothstep(.45,.8,q)+.25*smoothstep(.55,.95,sin(wi*3.+r*2.4-uUhr*.8)));c+=uSonne*pow(1.-max(V.y,0.),3.)*.35;al=.94;}
 else{float st=texture2D(uRausch,vec2(a.x*3.,a.y*.28-uUhr*.42)).r,sf=texture2D(uRausch,vec2(a.x*7.,a.y*.5-uUhr*.6)).g;float rand=smoothstep(.72,1.,a.y);al=smoothstep(.36,.58,st+rand*.2)*(.78-.25*a.y)+rand*.3*sf;c=mix(mix(tief,hell,.75),vec3(1.),smoothstep(.5,.75,sf)*.8+rand*.4);c=mix(c,gold*1.15,uQ*.55*smoothstep(.5,.7,sf));}
 gl_FragColor=vec4(nebel(c,w),al);}`, { uQ }, { transparent: true, depthWrite: false, side: T.DoubleSide });
  const n = new T.Mesh(g, m); n.position.set(0, H, 98); n.renderOrder = 4; return n;
}

// ---------- Rauch, Glut, Wunschfunken, Lichthöfe und Glühwürmchen in einem Aufruf ----------
// art: 0 Lichthof, 1 Rauch, 2 Glut, 3 Wunschfunke, 4 Glühwürmchen; wann = Quest, nach der etwas da ist (0 = immer)
function funkenNetz(liste, un) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const n = liste.length, ort = new Float32Array(n * 4), fb = new Float32Array(n * 4), da = new Float32Array(n * 3); liste.forEach((q, i) => { ort.set([q.x, q.y, q.z, q.r], i * 4); const c = farbe(q.f); fb.set([c.r, c.g, c.b, q.wann], i * 4); da.set([q.art, (i * .61803) % 1, q.takt], i * 3); });
  g.setAttribute("ort", new T.InstancedBufferAttribute(ort, 4)); g.setAttribute("fb", new T.InstancedBufferAttribute(fb, 4)); g.setAttribute("da", new T.InstancedBufferAttribute(da, 3)); g.instanceCount = n;
  const m = mat(/* glsl */`attribute vec4 ort,fb;attribute vec3 da;uniform float uDa[41],uFunken;varying vec2 q;varying vec4 c;varying vec3 w;varying float ar;
void main(){float a=da.x,s=da.y,t=fract(uUhr*da.z*.1+s),h=1.;vec3 p=ort.xyz;float r=ort.w;ar=a;c=vec4(fb.rgb,1.);
 h=uDa[int(fb.w+.5)];
 if(a<.5){c.a=(.13+.2*uNacht)*(.88+.12*sin(uUhr*2.3+s*40.));}
 else if(a<1.5){float u=t;p+=vec3(.9*u+.35*sin(u*5.+s*9.),4.2*u,-.3*u);r*=.35+1.25*u;c.a=.95*smoothstep(0.,.12,u)*(1.-u)*(1.-u*.4);}
 else if(a<2.5){float u=fract(t*3.);p+=vec3(.5*sin(s*50.+u*4.),1.7*u,.4*cos(s*31.));c.a=(1.-u)*1.3;r*=1.-.6*u;}
 else if(a<3.5){h=clamp((uFunken-s)*30.,0.,1.);float u=t,wi=s*44.+u*4.5,ra=(.25+.9*fract(s*7.3))*(.5+1.3*u);p+=vec3(cos(wi)*ra,5.6*pow(u,.85),sin(wi)*ra);c.a=smoothstep(0.,.08,u)*smoothstep(1.,.6,u)*(.8+.4*sin(uUhr*9.+s*70.));r*=1.1-.6*u;}
 else{float k=uUhr*.35*da.z+s*20.;p+=vec3(1.6*sin(k)+.6*sin(k*2.3),.5*sin(k*1.7),1.4*cos(k*.8));c.a=.35+.65*pow(.5+.5*sin(uUhr*1.6+s*30.),2.);}
 q=position.xy;c.a*=h;vec4 z=viewMatrix*vec4(p,1.);z.xy+=position.xy*r;w=p;gl_Position=c.a<.004?vec4(2.,2.,2.,1.):projectionMatrix*z;
 if(a<.5){vec4 v=projectionMatrix*(z+vec4(0.,0.,r,0.));gl_Position.z=v.z/v.w*gl_Position.w;}}`, /* glsl */`varying vec2 q;varying vec4 c;varying vec3 w;varying float ar;
void main(){float d=dot(q,q);if(d>1.)discard;vec3 e;float a;
 if(ar>.5&&ar<1.5){float z=sqrt(1.-d);float l=.5+.5*(q.y*.55+z*.3-q.x*.2);vec3 k=mix(vec3(.6,.52,.74),vec3(1.,.97,.95),smoothstep(.2,.85,l));a=c.a*smoothstep(1.,.45,d);e=mix(k,nebel(k,w),.35)*a;}
 else{float k=exp(-d*(ar<.5?4.5:7.))-.011,kern=ar<.5?0.:exp(-d*42.);e=(c.rgb*k+vec3(1.,.95,.8)*kern)*c.a;a=ar<.5?0.:kern*c.a*.6;}
 gl_FragColor=vec4(e,a);}`, un, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 6; return me;
}

function windrad() { const B = new Bau(); B.kugel(.24, "#ffd36a", { z: .12, n: 9, unten: false }); for (let i = 0; i < 6; i++) { const a = i * PI / 3; B.flaeche((u, v) => { const r = .2 + 1.65 * v, q = a + (u - .08) * .62 * sin(v * 2.4); return [cos(q) * r, sin(q) * r, .3 * u * v]; }, 3, 4, BUNT[i], { art: 5, f2: "#fff0c0", unten: false }); } const n = B.netz(); n.position.set(RAD[0], H + 5.05, RAD[1]); return n; }

export function baue(szene) {
  const gruppe = new T.Group(); gruppe.name = "dorf"; szene.add(gruppe);
  const uDa = { value: new Float32Array(41) }, uFunken = { value: 0 }, uQ = { value: 0 };
  // Podest als begehbare Bretter, damit Anke darauf steht
  STEGE.push(Object.assign([-1.5, 1.5, 80.9, 83.1, H + .32], { dorf: true }));
  const teil = (fn, x, z, r) => { const nah = new Bau(), fern = new Bau({ fern: .5 }); fn(nah); fn(fern); const a = nah.netz(), b = fern.netz(); b.visible = false; gruppe.add(a, b); return { a, b, x, z, r }; };
  const teile = [teil(mitteBau, 0, 102, 8), teil(torBau, 0, 82, 7), teil(nordwestBau, -17, 84, 7), teil(nordostBau, 19, 84, 7), teil(suedostBau, 20, 103, 7), teil(suedwestBau, -21, 105, 7), teil(scheuneBau, -47, 122, 12), teil(feldBau, 38, 124, 12)];
  // Boden
  const G = new Bodenbild(-66, 68, 122, 78), mitte = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, Math.hypot(c - a, d - b) / 2, Math.atan2(-(d - b), c - a)];
  G.pflaster(0, 98, 6.9).pflaster(0, 84, 2.1, 9.5, 0).pflaster(-13, 91.9, 9, 1.5, -.44).pflaster(13, 91.9, 9, 1.5, .44).pflaster(11, 105, 7, 1.4, -.57).pflaster(-10, 106.3, 7, 1.4, .69).pflaster(0, 74, 2.4, 2.4, .001).pflaster(-19, 95.8, 3.8, 2.2, .1).pflaster(16, 86.2, 2.6, 2, 0);
  G.acker(38, 124, 10.6).acker(9, 90, 2.3, 2.3, 0, .6).acker(-26.5, 105.6, 1.8, 4, 0, .6).acker(-46, 127, 8.8, 8.8, 0, .6).acker(-47, 121, 4, 2, 0, .6);
  for (const [o, b, t, h] of [[O.gast, 3.8, 2.4, 4], [O.schmied, 2.5, 2.3, 3.4], [O.faerb, 2.7, 2, 3.6], [O.stall, 4.1, 1.9, 2.6], [O.scheune, 5.1, 3.2, 4.4]]) G.schatten(o[0], o[1], b, t, o[2], h);
  G.schatten(16, 83.6, 2.2, 2.2, -.16, 2.6, .7).schatten(23.4, 102.4, 1.4, 1.4, 0, 4).schatten(O.wache[0], O.wache[1], 1.8, 1.8, 0, 4).schatten(0, 98, 2.9, 2.9, 0, 1, .7).schatten(0, 82, 1.7, 1.3, 0, .6).schatten(0, 74.6, 3.4, .5, 0, 3, .6);
  for (const m of MAUER) { const [x, z, l, w] = mitte(m); G.schatten(x, z, l, .35, w, 1.4, .7); } for (const m of HECKEN) { const [x, z, l, w] = mitte(m); G.schatten(x, z, l + .5, .6, w, 1, .7); }
  for (const [x, z] of [...KUEBEL, ...TISCHE, ...BOTTICHE, [40, 119.6], [12.2, 90.1], [46.6, 118]]) G.schatten(x, z, .7, .7, 0, 1, .65); for (const [x, z] of GLOCKEN) G.schatten(x, z, 1.35, 1.35, 0, 2, .7);
  for (const [x, z, s] of LATERNEN) G.licht(x + s * .5, z + .3, 2.9); G.licht(13.8, 85.6, 3.4, 1).licht(-17, 88, 3.4, .8).licht(-47, 121.4, 4, 1).licht(-41.5, 120, 2.8).licht(-53.1, 119.6, 2.8).licht(0, 98, 4.6, .7);
  const boden = G.netz(); gruppe.add(boden);
  roden([[0, 98, 7.4], [O.gast[0], O.gast[1], 4.1, 3, O.gast[2]], [19, 83.4, 5.6, 3, -.16], [21.4, 102.4, 4.6, 2.6, -.1], [O.stall[0], O.stall[1], 4.6, 2.4, .1], [O.wache[0], O.wache[1], 2.3], [0, 78, 2.6, 6, 0], [-19, 96, 3.8, 2.4, 0], [14.8, 100.4, 2.2, 1.6, 0], [9, 90, 2.4], [O.scheune[0], O.scheune[1], 5.8, 4, .05], [-46, 127, 8.6], [38, 124, 10.6], [-26.5, 105.6, 1.6, 3.6, 0], ...GLOCKEN.map(([x, z]) => [x, z, 1.8]), ...MAUER.map((m) => { const [x, z, l, w] = mitte(m); return [x, z, l, .4, w]; })]);
  // Schmuck, Funken, Wasser, Windrad
  const L = [], funke = (x, y, z, r, f, wann, art = 0, takt = 1) => L.push({ x, y, z, r, f, wann, art, takt }), S = new Schmuckkiste(); schmuckBau(S, funke);
  const schmuck = new T.Group(), sm = mat(SCHMUCK_V, LICHT + FRAG, { uBlitz: { value: 0 }, uBunt: { value: 1 }, uDa }, { side: T.DoubleSide }); for (const k of S.k) { const n = new T.Mesh(k.geo(), sm); n.renderOrder = 3; schmuck.add(n); } gruppe.add(schmuck);
  for (const [x, z, s] of [...LATERNEN, [-41, 119.6, -1], [-53.6, 119.2, 1]]) funke(x + s * .5, hoehe(x, z) + 2.45, z, 1.5, "#ffb450", 0);
  for (const [x, y, z] of [[-14.6, 6.6, 83], [15.5, 5.7, 82.5], [21.6, 5.7, 101.3]]) for (let i = 0; i < 6; i++) funke(x, H + y, z, .95, "#ffffff", x > 15 && x < 16 ? 5 : 0, 1, 1.3);
  for (let i = 0; i < 12; i++) funke(15.2 + .1 * (i % 5), H + 1.2, 83, .09, "#ffa83a", 0, 2, 1.8); funke(15.4, H + 1.2, 83.4, 2.3, "#ff7a2a", 0); funke(-47, 5, 119.6, 3, "#ffa040", 0);
  for (let i = 0; i < 70; i++) funke(0, H + .9, 98, .17, i % 5 ? "#ffcf5a" : ["#ff9ab0", "#9be8e0"][i % 2], 0, 3, .9 + .5 * ((i * 7) % 5) / 5); funke(0, H + 2.4, 98, 2.2, "#ffd070", 1);
  const rnd = zufall(31); for (let i = 0; i < 34; i++) { const a = rnd() * 6.283, r = 6 + rnd() * 20; funke(cos(a) * r, H + .8 + 1.6 * rnd(), 98 + sin(a) * r, .16, i % 3 ? "#ffe07a" : "#a8ffb8", 4 + (i % 32), 4, .6 + rnd()); }
  const funken = funkenNetz(L, { uDa, uFunken }), wasser = wasserNetz(uQ), rad = windrad(); gruppe.add(funken, wasser, rad);

  // Hindernisse
  const K = (x, z, r) => hindernis({ x, z, r }), E = (x, z, b, t, w = 0) => hindernis({ x, z, b, t, w }), kette = (q, r) => { for (let i = 1; i < q.length; i++) { const [x, z, l, w] = mitte([...q[i - 1], ...q[i]]); E(x, z, l, r, w); } };
  K(0, 98, 2.85); E(O.gast[0], O.gast[1], 3.8, 2.45, O.gast[2]); E(O.schmied[0], O.schmied[1], 2.5, 2.3, O.schmied[2]); E(O.faerb[0], O.faerb[1], 2.65, 2, O.faerb[2]); K(23.5, 102.4, 1.45); E(O.stall[0], O.stall[1], 4.1, 1.95, O.stall[2]); K(O.wache[0], O.wache[1], 1.75); E(O.scheune[0], O.scheune[1], 5.2, 3.3, O.scheune[2]);
  K(15.6, 81.5, 1.25); K(17.1, 83.7, .5); K(14.4, 84.7, .2); for (const s of [-1, 1]) E(s * 2.95, 74.3, .8, .75); for (const m of MAUER) { const [x, z, l, w] = mitte(m); E(x, z, l, .4, w); }
  for (const [x, z] of TISCHE) K(x, z, 1); for (const [x, z] of BOTTICHE) K(x, z, .85); for (const [x, z] of KUEBEL) K(x, z, .55); for (const [x, z] of [LEINEN[0].slice(0, 2), LEINEN[0].slice(2, 4), RAD, [4.7, 92.3], [40, 119.6], ...LATERNEN]) K(x, z, .22);
  for (const [x, z] of GLOCKEN) E(x, z, 1.25, 1.25); for (const [x, z, r] of [[-2.35, 81.7, .7], [12.2, 90.1, .8], [11.8, 87.8, .5], [-15.6, 103.2, .9], [-11.6, 89.2, .45], [25.5, 104.6, .6], [-41, 119, 1], [-53.2, 119.2, 1], [46.6, 118, 1.2]]) K(x, z, r);
  for (const [x, z] of BALLEN) K(x + .5, z + .25, .95); kette(KOPPEL, .15); for (const [a, b, c, d] of HECKEN) kette([[a, b], [c, d]], .55); for (const q of [...SCHEUNENZAUN, ...FELDZAUN]) kette(q, .15);
  const buehne = [E(-7, 85.8, 2.45, 1.25, .3), E(7.2, 107.6, 1.75, .6, -.25), ...MASTEN.map(([x, z]) => K(x, z, .15))]; const leinen = [LEINEN[1]].flatMap(([a, b, c, d]) => [K(a, b, .22), K(c, d, .22)]), tanz = [K(-52, 125.5, .15), K(-41.6, 125.5, .15)]; for (const o of [...buehne, ...leinen, ...tanz]) o.an = false;

  const D = uDa.value, soll = new Uint8Array(41); D[0] = soll[0] = 1; let ziel = 0, festHand = false, zuletzt = -1, dreh = 0;
  const sperren = () => { buehne.forEach((o, i) => { o.an = !!(i < 2 ? soll[FEST] : soll[2]); }); leinen.forEach((o) => { o.an = !!soll[9]; }); tanz.forEach((o) => { o.an = !!soll[10]; }); rasterNeu(); };
  // Schmuck von Hand stellen: Zahl der fertigen Quests (über 1) oder Anteil 0 bis 1
  function lebendig(n) { const k = Math.round(n > 1 ? n : n * 40); for (let i = 1; i < 41; i++) if (i !== FEST) soll[i] = i <= k ? 1 : 0; ziel = k >= 4 ? .25 + .75 * k / 40 : 0; if (!festHand) soll[FEST] = k >= 38 ? 1 : 0; sperren(); }
  function fest(an) { festHand = true; soll[FEST] = an ? 1 : 0; sperren(); }
  const zu = (u, b, k) => { const v = u + (b - u) * k; return Math.abs(b - v) < .001 ? b : v; };
  function update(dt, R, k) {
    const cx = k.position.x, cz = k.position.z, Q = R?.stand?.quests; gruppe.visible = Math.hypot(cx + 4, cz - 105) < 150; if (!gruppe.visible) return;
    if (Q) { let n = 0; for (const i in Q) if (Q[i].z === "fertig") n++; if (n !== zuletzt) { zuletzt = n; for (let i = 1; i < 41; i++) if (i !== FEST) soll[i] = Q[i]?.z === "fertig" ? 1 : 0; if (!festHand) soll[FEST] = soll[38]; ziel = soll[4] ? .25 + .75 * Math.min(1, n / 40) : 0; sperren(); } }
    const kl = 1 - Math.exp(-dt * 1.3); let an = 0; for (let i = 1; i < 41; i++) { D[i] = zu(D[i], soll[i], kl); an = Math.max(an, D[i]); } uFunken.value = zu(uFunken.value, ziel, kl); uQ.value = Math.min(1, uFunken.value * 1.2);
    for (const t of teile) { const d = Math.hypot(cx - t.x, cz - t.z) - t.r, grob = d > (t.b.visible ? 20 : 23), da = d < 115; t.a.visible = da && !grob; t.b.visible = da && grob; }
    const d = Math.hypot(cx, cz - 98); schmuck.visible = d < 85 && an > .002; wasser.visible = d < 60; rad.visible = d < 90; funken.visible = d < 95; boden.visible = d < 105; dreh += dt * (.85 + .35 * sin(dreh * .23)); rad.rotation.z = -dreh;
  }
  return { gruppe, x: 0, z: 98, r: 60, update, lebendig, fest, deko(v) { funken.geometry.instanceCount = v > .4 ? L.length : Math.round(L.length * .8); }, quelle: { x: 0, y: H + 2.7, z: 98 } };
}

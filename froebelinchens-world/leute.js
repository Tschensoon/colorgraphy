// Fröbelinchens World – die Personen im Tal: Figur, Requisiten, Eigenheiten, goldene Sterne über dem Kopf.
// Requisiten werden in das Figurennetz eingeschmolzen und hängen an dessen Gelenken: eine Person ist ein Zeichenaufruf.
import { T, U, GLSL, bus, klemme } from "./kern.js";
import { boden, steg } from "./karte.js";
import { lade, fertigFern, grob } from "./netze.js";
import { freund } from "./figur-freunde.js";
import { froebelinchen } from "./figur-giraffe.js";
import { fell } from "./fell.js";
import { Bau } from "./bau.js";
import { PERSONEN } from "./personen.js";
import { schnitt } from "./regie.js";
const { sin, cos, abs, min, max, hypot, exp, PI, atan2 } = Math;
const SICHT = 45, NAH = 14, WEIT = 20, LADEN = 75, BEWEGT = 6; let NAHZAHL = 4;
const wickel = (a) => a - PI * 2 * Math.round(a / (PI * 2));
const stufe = (a, b, x) => { x = klemme((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// 0 → 1 → 0 innerhalb eines Takts: auf bei a, zu bei b (Anteile), weich über s
const takt = (t, dauer, a, b, s = .06) => { const q = (t / dauer) % 1; return stufe(a, a + s, q) * (1 - stufe(b, b + s, q)); };

const HOLZ = "#a8744a", DUNKELHOLZ = "#6f4a33", STAHL = "#b9c3d4", GOLD = "#ffc84a", LEDER = "#8a5230", PAPIER = "#fff8e6";
const GL = { unten: false }, LEUCHT = { unten: false, art: 7 }, MATT = { unten: false, art: 1 }, TUCH = { unten: false, art: 5 };

// ---------- Requisiten ----------
// an: Gelenk ("kopf", "koerper", "handR", "handL") oder freier Knochen. Maße in Modelleinheiten der Figur, Blick nach −z,
// Kopfmitte km. An den Händen liegt der Ursprung im Griff, die Achsen sind die der Figur in Grundhaltung.
const kipp = (B, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 }, fn) => { B.stapel.push(B.m.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z))); fn(B); B.stapel.pop(); return B; };
const pinsel = (B, spitze, l = .5) => B.rad(.018, .024, l, "#e8b25c", { ...MATT, n: 7, y: -l * .45 }).rad(.03, .03, .07, STAHL, { ...GL, n: 8, y: l * .55 }).dreh([[0, 0], [.034, .01], [.045, .06], [.022, .13], [0, .17]], spitze, { ...TUCH, n: 8, y: l * .55 + .065 });
const REQ = {
  anke: [
    { an: "handL", bau: (B) => kipp(B, { x: -.1, y: .03, z: -.1, rx: -.95 }, (B) => { B.box(.4, .52, .03, "#9c6237", { ...MATT, mitte: 1, rund: .015 }).box(.34, .43, .012, PAPIER, { ...MATT, mitte: 1, z: .02, y: -.02, rund: .004 }).box(.15, .06, .05, STAHL, { ...GL, mitte: 1, y: .24, z: .012, rund: .015 }); for (let i = 0; i < 5; i++) B.box(.2 - .03 * (i % 2), .016, .008, "#6a7088", { ...MATT, mitte: 1, y: .1 - i * .062, z: .028, x: .03, rund: .002 }).box(.03, .03, .008, i < 3 ? "#e2404f" : "#4cc06a", { ...MATT, mitte: 1, y: .1 - i * .062, z: .028, x: -.12, rund: .004 }); }) },
    { an: "handR", bau: (B) => kipp(B, { rx: .5 }, (B) => B.rad(.02, .02, .28, "#ffb52e", { ...MATT, n: 6, y: -.1 }).rad(.004, .02, .05, "#40302d", { ...MATT, n: 6, y: -.15 }).rad(.022, .022, .04, "#ff6b8a", { ...MATT, n: 6, y: .18 })) },
  ],
  anja: [
    { an: "handL", bau: (B) => kipp(B, { rx: -.6, y: .03 }, (B) => { B.rad(.27, .27, .03, "#e3a866", { ...MATT, n: 22, sx: 1.15, sz: .85, x: -.06, z: -.1 }); ["#ee3f4e", "#ffc93c", "#2f9ee0", "#4cc06a", "#8f5ce0", "#fffaf0"].forEach((f, i) => { const a = -.4 + i * .95; B.kugel(.06, f, { ...GL, n: 9, sy: .5, x: -.06 + sin(a) * .2, y: .035, z: -.1 - cos(a) * .14 }); }); }) },
    { an: "handR", bau: (B) => kipp(B, { rx: -.85, rz: .35 }, (B) => pinsel(B, "#ee3f4e")) },
    { an: "kopf", bau: (B, km) => kipp(B, { x: -.32, y: km + .1, z: -.02, rx: -1.0, rz: .2 }, (B) => pinsel(B, "#2f9ee0", .46)) },
  ],
  panda: [
    { an: "kopf", bau: (B, km) => { B.rad(.25, .27, .17, "#ffffff", { ...TUCH, n: 18, y: km + .29, rz: .06 }); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; B.kugel(.17, "#ffffff", { ...TUCH, n: 9, x: sin(a) * .19 - .03, y: km + .54, z: cos(a) * .19, sy: .85 }); } B.kugel(.23, "#ffffff", { ...TUCH, n: 10, y: km + .6, x: -.03 }).ring(.262, .022, "#ff6b5a", { ...TUCH, n: 18, y: km + .33, rx: PI / 2 }); } },
    { an: "handR", bau: (B) => kipp(B, { rx: -.35 }, (B) => B.rad(.024, .02, .62, HOLZ, { ...MATT, n: 7, y: -.14 }).kugel(.1, HOLZ, { ...MATT, n: 10, y: .54, sz: .45, sy: 1.25 }).kugel(.07, "#d8432f", { ...GL, n: 8, y: .55, z: .025, sz: .4, sy: 1.2 })) },
  ],
  baer: [
    { an: "koerper", bau: (B, km, v) => { schuerze(B, v, LEDER, .3, .42, 1.12, "#5a321c"); for (const s of [-1, 1]) B.rohr([[s * .2, 1.1, v(s * .2, 1.1) - .05], [s * .23, 1.26, v(s * .22, 1.24) - .03], [s * .22, 1.42, -.08]], .026, "#5a321c", { ...MATT, n: 5, l: 8 }); B.box(.2, .13, .04, "#6a3d22", { ...MATT, mitte: 1, y: .68, z: v(0, .68) - .06, rund: .015 }); } },
    { an: "handR", bau: (B) => kipp(B, { rx: -.3 }, (B) => B.rad(.032, .028, .68, HOLZ, { ...MATT, n: 8, y: -.16 }).box(.18, .19, .38, "#7d889c", { ...GL, mitte: 1, y: .52, rund: .035 }).box(.2, .21, .07, "#a6b1c4", { ...GL, mitte: 1, y: .52, z: -.18, rund: .025 })) },
  ],
  aylin: [
    { an: "handR", bau: (B) => { B.dreh([[0, 0], [.1, 0], [.105, .02], [.105, .2], [0, .2]], "#ff4f86", { ...LEUCHT, n: 14, y: -.06 }).dreh([[.108, .2], [.112, .34], [.13, .36], [.112, .365], [.1, .34], [.098, .2]], "#cfeef5", { ...GL, n: 14, y: -.07 }); for (let i = 0; i < 4; i++) B.box(.08 - .03 * (i % 2), .014, .012, "#fffaf0", { ...MATT, mitte: 1, y: -.02 + i * .045, z: -.108, rund: .003 }); } },
    { an: "handL", bau: (B) => kipp(B, { rx: -.5 }, (B) => B.rad(.013, .013, .38, "#dff4f8", { ...GL, n: 6, y: -.1 })) },
    { an: "koerper", bau: (B, km, v) => [["#ff4f86", .14, 1.02, .05], ["#ffc93c", -.15, .9, .055], ["#2fb6a4", .17, .78, .045], ["#7d61cc", -.12, 1.08, .035], ["#ff8a3a", -.18, .74, .04], ["#ff4f86", -.03, .72, .03]].forEach(([f, x, y, r]) => { B.kugel(r, f, { ...GL, n: 9, sz: .35, x, y, z: v(x, y) - .012 }).kugel(r * .4, f, { ...GL, n: 6, sz: .4, x: x + r * 1.1, y: y - r * 1.2, z: v(x + r, y - r) - .008 }); }) },
    { an: "kopf", bau: (B, km) => brille(B, km + .2, .305, "#6b4334", "#8fe0f0", .85) },
  ],
  affe: [
    { an: "gestell", bau: (B) => { for (const s of [-1, 1]) { for (const z of [-1, 1]) B.rohr([[s * 1.12, -.25, z * .62], [s * 1, 3.35, z * .05]], .075, HOLZ, { ...MATT, n: 7, l: 2 }); B.box(.09, .09, .75, DUNKELHOLZ, { ...MATT, mitte: 1, x: s * 1.075, y: 1.35, rund: .03 }); } kipp(B, { y: 3.27, rz: PI / 2 }, (B) => B.rad(.085, .085, 2.5, HOLZ, { ...MATT, n: 8, mitte: 1 })); for (let i = 0; i < 12; i++) B.kugel(.12, ["#5da65a", "#7cc46a"][i % 2], { ...TUCH, n: 7, x: 1.15 - i * .1, y: 3.36 + .07 * sin(i * 2), z: .08 * cos(i * 3), sy: .6 }); for (const [x, f] of [[1.05, "#ff6b8a"], [.55, "#ffc93c"], [.8, "#fffaf0"], [.25, "#ff6b8a"]]) B.kugel(.08, f, { ...TUCH, n: 7, x, y: 3.45, z: -.08 }); } },
    { an: "schaukel", bau: (B, km, v, i) => { const y0 = -i.seil + .5; B.box(.95, .06, .36, "#e2404f", { ...MATT, mitte: 1, y: y0 - .02, z: .02, rund: .02 }); for (const g of [i.gR, i.gL]) B.rohr([[g.x * 1.15, 0, 0], [g.x, g.y - i.seil, g.z], [Math.sign(g.x) * .43, y0, 0]], .024, "#f4dfae", { ...MATT, n: 5, l: 14 }); } },
  ],
  mops: [
    { an: "handR", bau: (B) => kipp(B, { y: .1, rx: -.5 }, (B) => { kipp(B, { rx: PI / 2 }, (B) => B.rad(.15, .15, .05, GOLD, { ...GL, n: 18, mitte: 1 }).rad(.122, .122, .062, PAPIER, { ...MATT, n: 18, mitte: 1 })); for (const z of [-.036, .036]) B.box(.018, .1, .01, "#e2404f", { ...MATT, mitte: 1, y: .035, z, rund: .003 }); B.rad(.03, .03, .06, GOLD, { ...GL, n: 8, y: .14 }); }) },
    { an: "kopf", bau: (B, km) => B.dreh([[.33, 0], [.33, .07], [.27, .17], [.15, .23], [0, .245]], "#e2404f", { ...TUCH, n: 18, y: km + .2 }).dreh([[.338, .0], [.34, .055], [.325, .075]], "#fff4e0", { ...TUCH, n: 18, y: km + .2 }).kugel(.24, "#fff4e0", { ...TUCH, n: 14, y: km + .215, z: -.3, sy: .12, sz: .75 }).kugel(.04, "#fff4e0", { ...GL, n: 7, y: km + .45 }) },
  ],
  koala: [
    { an: "handR", bau: (B) => B.rad(.032, .032, 2.35, HOLZ, { ...MATT, n: 8, y: -.93 }).rad(.05, .03, .1, STAHL, { ...GL, n: 8, y: 1.38 }).rad(.055, .002, .42, STAHL, { ...GL, n: 6, y: 1.46, sz: .45 }).box(.26, .26, .035, STAHL, { ...GL, mitte: 1, x: -.13, y: 1.3, rz: .78, rund: .015 }).box(.2, .06, .04, STAHL, { ...GL, mitte: 1, x: .15, y: 1.3, rz: -.3, rund: .015 }).kugel(.06, "#e2404f", { ...TUCH, n: 8, y: 1.12, sy: 1.3 }) },
    { an: "kopf", bau: (B, km) => kipp(B, { x: .03, y: km + .17, z: -.01, rz: -.16 }, (B) => B.dreh([[.44, -.03], [.45, 0], [.37, .03], [.35, .12], [.27, .25], [.13, .32], [0, .335]], "#c9d2e2", { ...GL, n: 20 }).dreh([[.04, 0], [.05, .06], [.015, .13], [0, .14]], GOLD, { ...GL, n: 8, y: .32 }).ring(.37, .02, GOLD, { ...GL, n: 20, rx: PI / 2, y: .035 })) },
    { an: "blase", bau: (B) => B.kugel(.1, "#bfe6ff", { ...GL, n: 12, y: -.05, z: -.08 }).kugel(.024, "#ffffff", { ...LEUCHT, n: 6, x: -.035, y: 0, z: -.165 }) },
  ],
  katze: [
    { an: "kopf", bau: (B, km) => kipp(B, { y: km + .25, z: -.03, rx: .08 }, (B) => B.rad(.235, .25, .1, "#1f2f5e", { ...TUCH, n: 20 }).dreh([[.25, 0], [.36, .07], [.34, .12], [.2, .16], [0, .17]], "#ffffff", { ...TUCH, n: 20, y: .09 }).ring(.25, .016, GOLD, { ...GL, n: 20, rx: PI / 2, y: .085 }).kugel(.21, "#16203f", { ...GL, n: 14, z: -.19, sy: .13, sz: .75 }).kugel(.055, GOLD, { ...GL, n: 8, y: .13, z: -.31, sz: .5 })) },
    { an: "handR", bau: (B) => kipp(B, { rx: -PI / 2 + .1 }, (B) => { B.rad(.05, .055, .24, "#8a4f2c", { ...MATT, n: 12, y: -.24 }).rad(.063, .068, .22, "#8a4f2c", { ...MATT, n: 12, y: -.01 }).rad(.076, .082, .22, "#a8683a", { ...MATT, n: 12, y: .2 }); for (const [y, r] of [[-.24, .062], [0, .072], [.21, .084], [.42, .09]]) B.rad(r, r, .035, GOLD, { ...GL, n: 12, y }); B.rad(.07, .07, .01, "#bfe9ff", { ...LEUCHT, n: 12, y: .452 }); }) },
  ],
  pinguin: [
    { an: "handR", bau: (B) => { const p = []; for (let i = 0; i < 7; i++) { const t = i / 6; p.push([0, -.12 + 1.25 * t - .16 * t * t, .16 - 1.6 * t * (.75 + .25 * t)]); } B.rohr(p, .022, "#c98f4a", { ...MATT, n: 6, l: 14 }); kipp(B, { y: .02, rz: PI / 2 }, (B) => B.rad(.06, .06, .07, "#e2404f", { ...GL, n: 10, mitte: 1 })); const e = p[6]; B.rohr([e, [0, e[1] - 1, e[2] - .06], [0, e[1] - 2.1, e[2] - .03]], .007, "#f4f6ff", { ...LEUCHT, n: 4, l: 6 }).kugel(.06, "#ee3f4e", { ...GL, n: 8, y: e[1] - 2.1, z: e[2] - .03 }).kugel(.056, "#ffffff", { ...GL, n: 8, y: e[1] - 2.14, z: e[2] - .03 }); } },
    { an: "gestell", bau: (B) => { B.dreh([[0, 0], [.15, 0], [.2, .3], [.215, .31], [.205, .33], [.18, .3], [0, .24]], "#4f9fd8", { ...GL, n: 14, x: .72, z: -.05 }); for (const [a, f] of [[-.3, "#ffb13a"], [.35, "#7fd0f0"]]) B.kugel(.07, f, { ...GL, n: 8, x: .72 - a * .22, y: .36, z: -.05, sy: 2, sz: .45, rz: a }).dreh([[0, 0], [.08, .11], [0, .07]], f, { ...GL, n: 8, x: .72 - a * .42, y: .47, z: -.05, rz: a, sz: .4 }); } },
  ],
  elefant: [
    { an: "kopf", bau: (B, km) => { B.dreh([[.415, -.02], [.425, .0], [.39, .13], [.27, .27], [.12, .325], [0, .335]], "#8a5a34", { ...MATT, n: 18, y: km + .09, sz: .9 }); brille(B, km + .265, .385, "#5a321c", "#9fe4f4", 1.25); } },
    { an: "gestell", bau: (B) => { B.rad(.085, .07, 1.75, HOLZ, { ...MATT, n: 9, x: .7, z: -.3, y: -.2 }).kugel(.11, "#e2404f", { ...GL, n: 10, x: .7, z: -.3, y: 1.6 }); for (let i = 0; i < 4; i++) B.ring(.098, .026, "#f4dfae", { ...MATT, n: 12, rx: PI / 2 + .1, x: .7, z: -.3, y: .5 + i * .047 }); B.rohr([[.78, .5, -.36], [.96, .2, -.46], [1.1, .03, -.25], [.9, .03, 0]], .024, "#f4dfae", { ...MATT, n: 5, l: 12 }); } },
  ],
  marlena: [
    { an: "kopf", bau: (B, km) => kipp(B, { y: km + .2, z: .03, rx: .12 }, (B) => { B.dreh([[.4, -.01], [.55, -.055], [.56, -.035], [.42, .015], [.3, .05], [.25, .19], [.14, .26], [0, .27]], "#f0cf86", { ...MATT, n: 22 }).ring(.302, .032, "#8059b4", { ...TUCH, n: 20, rx: PI / 2, y: .06 });
      for (const k of [0, 1]) B.flaeche((u, v) => { const a = (k ? 1 - u : u) * PI * 1.1 - PI * .05, r = .5 + .05 * v + .018 * sin(u * 50) * v; return [cos(a) * r, -.03 - v * .5, sin(a) * r]; }, 26, 2, "#fffdf4", { ...TUCH });
      for (const [x, f] of [[.2, "#ffc93c"], [.1, "#ff8fb0"], [.27, "#ffffff"]]) B.kugel(.055, f, { ...TUCH, n: 7, x, y: .09, z: -Math.sqrt(.1 - x * x) }); }) },
    { an: "handR", bau: (B) => B.rad(.1, .1, .22, STAHL, { ...GL, n: 14, y: -.05 }).dreh([[.105, 0], [.07, .09], [.035, .16], [.028, .2], [0, .2]], "#e0a552", { ...GL, n: 12, y: .17 }).box(.1, .19, .09, LEDER, { ...MATT, mitte: 1, y: .05, z: .14, rund: .02 }) },
    ...[0, 1, 2, 3, 4].map((i) => ({ an: "biene" + i, bau: (B) => B.kugel(.06, "#ffc526", { ...TUCH, n: 8, sz: 1.35 }).ring(.055, .016, "#3a2620", { ...TUCH, n: 9, z: .01 }).ring(.045, .014, "#3a2620", { ...TUCH, n: 9, z: .05 }).kugel(.043, "#3a2620", { ...GL, n: 7, z: -.074 }).kugel(.055, "#f4fbff", { ...LEUCHT, n: 6, x: .06, y: .06, sy: .2, sz: .6, rz: .5 }).kugel(.055, "#f4fbff", { ...LEUCHT, n: 6, x: -.06, y: .06, sy: .2, sz: .6, rz: -.5 }) })),
  ],
  igel: [
    { an: "handR", bau: (B) => { B.rohr([[0, -.04, .05], [0, .03, -.02], [0, .02, -.16], [0, -.04, -.2]], .02, DUNKELHOLZ, { ...MATT, n: 6, l: 10 }); B.hin(0, -.5, -.2, 0, 1, (B) => { B.rad(.13, .13, .035, "#3f4458", { ...GL, n: 8 }).dreh([[0, .03], [.09, .03], [.115, .14], [.09, .27], [0, .3]], "#ffd05a", { ...LEUCHT, n: 10 }).dreh([[.16, .28], [.13, .31], [.05, .4], [0, .41]], "#3f4458", { ...GL, n: 8 }).ring(.05, .012, "#3f4458", { ...GL, n: 10, y: .44 }); for (let i = 0; i < 4; i++) B.rad(.011, .011, .27, "#3f4458", { ...GL, n: 5, x: sin(i * PI / 2 + .78) * .125, z: cos(i * PI / 2 + .78) * .125, y: .02 }); }); } },
    { an: "kopf", bau: (B, km) => kipp(B, { y: km + .24, z: -.06, rx: .22 }, (B) => B.dreh([[.31, -.02], [.32, .03], [.28, .2], [.17, .33], [.1, .37], [0, .37]], "#3d6ad0", { ...TUCH, n: 16 }).dreh([[.31, -.03], [.345, 0], [.345, .06], [.31, .09]], "#fff4e0", { ...TUCH, n: 16 }).kugel(.085, "#fff4e0", { ...TUCH, n: 9, y: .41 })) },
  ],
  fuchs: [
    { an: "koerper", bau: (B, km, v) => { const y = .78, z = v(0, y) - .2; B.box(.74, .05, .4, DUNKELHOLZ, { ...MATT, x: 0, y, z, rund: .02 }); for (const s of [-1, 1]) B.box(.04, .13, .4, HOLZ, { ...MATT, x: s * .36, y, z, rund: .015 }).rohr([[s * .33, y + .1, z + .1], [s * .29, 1.08, v(.26, 1.06) - .04], [s * .2, 1.36, -.16]], .022, "#c8643c", { ...MATT, n: 5, l: 12 }).box(.74, .1, .035, HOLZ, { ...MATT, x: 0, y, z: z + s * .19, rund: .015 });
      [["#ff4f86", -.26, .02], ["#5cd6c0", -.13, -.06], ["#ffc93c", .25, -.03]].forEach(([f, x, q]) => B.dreh([[0, 0], [.06, 0], [.066, .1], [.025, .15], [.025, .2], [0, .2]], f, { ...GL, n: 9, x, y: y + .04, z: z + q }).rad(.022, .026, .04, "#d9a566", { ...MATT, n: 6, x, y: y + .235, z: z + q })); B.kugel(.075, "#9f8bff", { ...LEUCHT, n: 9, x: .08, y: y + .11, z: z + .02 }).kugel(.05, "#ee545c", { ...GL, n: 9, y: y + .08, z: z - .1 }).kugel(.045, "#29a8a1", { ...GL, n: 9, x: .15, y: y + .08, z: z - .1 }); } },
    { an: "kopf", bau: (B, km) => kipp(B, { x: .02, y: km + .25, z: -.03, rz: -.14, rx: -.06 }, (B) => B.dreh([[.44, .03], [.45, .015], [.42, 0], [.23, -.01], [.215, .02], [.205, .19], [.16, .245], [.06, .22], [0, .215]], "#2f7a68", { ...TUCH, n: 20, sz: .95 }).ring(.218, .028, "#e9b65a", { ...TUCH, n: 18, rx: PI / 2, y: .035 }).rohr([[.2, .04, .03], [.27, .2, .1], [.3, .36, .2]], .024, "#ee545c", { ...TUCH, n: 5, l: 8 })) },
  ],
  pip: [0, 1, 2, 3, 4].map((i) => ({ an: "blatt" + i, bau: (B) => B.kugel(.1, ["#8df0b0", "#ffe98a", "#6fe0c8"][i % 3], { ...LEUCHT, n: 8, sy: .16, sz: 1.7 }).kugel(.03, "#ffffff", { ...LEUCHT, n: 6 }) })),
  mueller: [
    { an: "kopf", bau: (B, km) => { const w = "#fbf7ee", n = "#2c3a8c"; B.dreh([[.335, -.02], [.35, .03], [.335, .08]], GOLD, { ...TUCH, n: 18, y: km + .17 }).kugel(.36, n, { ...TUCH, n: 14, y: km + .29, x: .05, sy: .5 }).kugel(.17, n, { ...TUCH, n: 10, y: km + .28, x: .31, sy: .7 }).kugel(.05, GOLD, { ...GL, n: 8, y: km + .24, x: .46 });
      for (const s of [-1, 1]) B.kugel(.085, w, { ...TUCH, n: 9, x: s * .08, y: km - .1, z: -.3, sy: .5, sx: 1.25, rz: s * -.35 }); for (const [x, y, z, r] of [[0, -.32, -.24, .13], [-.12, -.26, -.22, .12], [.12, -.26, -.22, .12], [-.22, -.17, -.12, .1], [.22, -.17, -.12, .1], [0, -.43, -.25, .11], [.03, -.53, -.24, .07]]) B.kugel(r, w, { ...TUCH, n: 9, x, y: km + y, z }); } },
    { an: "handR", bau: (B) => kipp(B, { rx: -.2 }, (B) => B.rad(.018, .018, .4, HOLZ, { ...MATT, n: 7, y: -.1 }).kugel(.1, GOLD, { ...GL, n: 10, y: .36, sz: .55, sy: 1.2 })) },
  ],
  // Überberg
  dachs: [
    { an: "koerper", bau: (B, km, v) => { const P = (t) => { const x = .235 * cos(t * PI), y = 1.27 - .33 * sin(t * PI) ** .8; return [x, y, v(x, y) - .05]; }; for (let i = 0; i <= 12; i++) { const [x, y, z] = P(i / 12); B.kugel(.036, i % 2 ? "#ffe08a" : GOLD, { ...GL, n: 8, x, y, z, sy: i % 2 ? .7 : 1 }); }
      const z = v(0, .87) - .07; B.hin(0, .86, z, 0, 1, (B) => B.rad(.1, .1, .035, GOLD, { ...GL, n: 16, mitte: 1, rx: PI / 2 }).rad(.075, .075, .045, "#e2404f", { ...GL, n: 14, mitte: 1, rx: PI / 2 }).box(.075, .045, .03, GOLD, { ...GL, mitte: 1, y: -.008, z: -.022, rund: .014 }).box(.12, .014, .02, GOLD, { ...GL, mitte: 1, y: .012, z: -.026, rund: .005 }).kugel(.012, GOLD, { ...GL, n: 6, y: .035, z: -.026 })); } },
    { an: "handR", bau: (B) => B.rad(.024, .03, .98, "#7a3f28", { ...MATT, n: 9, y: -.88 }).rad(.034, .034, .05, GOLD, { ...GL, n: 9, y: -.88 }).rad(.04, .04, .05, GOLD, { ...GL, n: 10, y: .06 }).kugel(.075, "#ffcf5a", { ...GL, n: 12, y: .15, sy: .8 }) },
    { an: "handL", bau: (B) => kipp(B, { x: -.02, y: .02, z: -.08, rx: -.5 }, (B) => { B.box(.32, .46, .012, PAPIER, { ...MATT, mitte: 1, rund: .004 }); for (const y of [-.24, .24]) B.rad(.035, .035, .38, "#ffe6b0", { ...MATT, n: 9, mitte: 1, y, rz: PI / 2 }); for (let i = 0; i < 5; i++) B.box(.22 - .05 * (i % 3), .018, .008, "#7a5a8c", { ...MATT, mitte: 1, y: .14 - i * .06, z: .01, rund: .002 }); B.kugel(.035, "#e2404f", { ...GL, n: 8, x: .1, y: -.16, z: .012, sz: .4 }); }) },
  ],
  murmel: [
    { an: "kopf", bau: (B, km) => kipp(B, { x: .02, y: km + .24, z: -.03, rz: -.1, rx: .05 }, (B) => B.dreh([[.38, .035], [.39, .02], [.36, 0], [.22, -.01], [.215, .03], [.17, .2], [.1, .26], [0, .25]], "#2f9e62", { ...TUCH, n: 20 }).ring(.214, .03, "#ffd34a", { ...TUCH, n: 18, rx: PI / 2, y: .05 }).rohr([[.2, .05, -.02], [.26, .22, .02], [.25, .4, .1]], .026, "#fff6e6", { ...TUCH, n: 5, l: 8 }).kugel(.045, "#e2404f", { ...GL, n: 8, x: .2, y: .06, z: -.08 })) },
    { an: "handR", bau: (B) => kipp(B, { rx: -.25 }, (B) => B.rohr([[-.05, .02, 0], [-.05, -.08, 0], [.05, -.08, 0], [.05, .02, 0]], .02, LEDER, { ...MATT, n: 6, l: 10 }).dreh([[0, -.1], [.07, -.11], [.1, -.17], [.12, -.3], [.155, -.35], [.14, -.36], [.1, -.3], [0, -.2]], GOLD, { ...GL, n: 16 }).ring(.115, .014, "#e2404f", { ...GL, n: 16, rx: PI / 2, y: -.26 }).kugel(.04, "#b9762a", { ...GL, n: 8, y: -.37 })) },
    { an: "koerper", bau: (B, km, v) => { const z = v(.12, .98) - .05; B.kugel(.03, STAHL, { ...GL, n: 7, x: .13, y: 1.06, z }).rohr([[.13, 1.05, z], [.16, .96, z - .02], [.12, .9, z - .01]], .012, STAHL, { ...GL, n: 5, l: 8 }); } },
  ],
  schildkroete: [
    { an: "kopf", bau: (B, km) => { for (const s of [-1, 1]) B.ring(.152, .015, "#c9743a", { ...GL, n: 20, x: s * .163, y: km + .07, z: -.395, ry: s * -.2 }); B.rohr([[-.03, km + .1, -.41], [0, km + .115, -.415], [.03, km + .1, -.41]], .014, "#c9743a", { ...GL, n: 5, l: 6 });
      B.rohr([[0, km + .32, 0], [.02, km + .43, .01], [-.01, km + .54, 0]], .022, "#58b03c", { ...TUCH, n: 6, l: 8 }); for (const [a, f] of [[.4, "#6fd04a"], [3.5, "#8fe05a"], [1.9, "#58b83f"]]) B.kugel(.13, f, { ...TUCH, n: 9, x: cos(a) * .13, y: km + .45, z: -sin(a) * .13, sy: .22, sz: .6, ry: a, rz: .3 }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; B.kugel(.045, "#ff7ab0", { ...TUCH, n: 7, x: -.01 + cos(a) * .055, y: km + .56, z: sin(a) * .055, sy: .6 }); } B.kugel(.034, "#ffd23f", { ...GL, n: 7, x: -.01, y: km + .585 }); } },
    { an: "handR", bau: (B) => kipp(B, { rx: -.1 }, (B) => { B.rohr([[0, -.12, .13], [0, .01, .09], [0, .02, -.08], [0, -.12, -.13]], .022, "#1f9fb4", { ...GL, n: 6, l: 12 }).dreh([[0, -.42], [.15, -.42], [.155, -.4], [.135, -.12], [.12, -.11], [0, -.13]], "#26bccf", { ...GL, n: 16 }).ring(.15, .014, "#fff3c0", { ...GL, n: 16, rx: PI / 2, y: -.34 }).rohr([[0, -.36, -.12], [0, -.26, -.3], [0, -.1, -.42]], .032, "#1f9fb4", { ...GL, n: 7, l: 8 }); kipp(B, { y: -.08, z: -.45, rx: -.75 }, (B) => B.dreh([[.03, 0], [.085, .05], [.08, .07], [0, .085]], "#ffd34a", { ...GL, n: 12 })); }) },
  ],
  otter: [
    { an: "handR", bau: (B) => { B.rohr([[0, -.04, .05], [0, .03, -.02], [0, .02, -.16], [0, -.04, -.2]], .02, "#2f5fa8", { ...MATT, n: 6, l: 10 }); B.hin(0, -.56, -.2, 0, 1.1, (B) => { B.rad(.14, .14, .04, "#2f5fa8", { ...GL, n: 10 }).dreh([[0, .04], [.1, .04], [.125, .15], [.1, .28], [0, .31]], "#ffe27a", { ...LEUCHT, n: 12 }).dreh([[.17, .29], [.14, .32], [.05, .41], [0, .42]], "#ef3e5b", { ...GL, n: 10 }).ring(.05, .012, "#2f5fa8", { ...GL, n: 10, y: .45 }); for (let i = 0; i < 4; i++) B.rad(.011, .011, .27, "#2f5fa8", { ...GL, n: 5, x: sin(i * PI / 2 + .78) * .135, z: cos(i * PI / 2 + .78) * .135, y: .03 }); }); } },
    { an: "koerper", bau: (B, km, v) => { const z = v(0, .96) - .07; for (const s of [-1, 1]) B.rad(.055, .068, .15, "#7a3f28", { ...MATT, n: 12, mitte: 1, x: s * .07, y: .95, z }).rad(.07, .07, .025, GOLD, { ...GL, n: 12, mitte: 1, x: s * .07, y: .88, z }).rad(.05, .05, .02, GOLD, { ...GL, n: 12, mitte: 1, x: s * .07, y: 1.03, z }).rohr([[s * .07, 1.02, z], [s * .16, 1.16, v(.16, 1.14) - .04], [s * .2, 1.27, v(.2, 1.24) - .02]], .013, LEDER, { ...MATT, n: 5, l: 8 }); B.box(.07, .05, .05, "#5a321c", { ...MATT, mitte: 1, y: .97, z, rund: .015 }); } },
  ],
  vorrat: [
    { an: "kopf", bau: (B, km) => { kipp(B, { x: .1, y: km + .4, z: -.2, rx: -PI / 2 + .1, rz: -.35 }, (B) => { B.dreh([[0, .035], [.1, .035], [.125, .02], [.13, -.03], [.115, -.04]], "#ffcf4a", { ...GL, n: 20 }).rad(.085, .085, .01, "#e63946", { ...GL, n: 16, mitte: 1, y: .038 }).kugel(.03, "#fff6dc", { ...GL, n: 8, y: .042, sy: .5 }); });
      for (const s of [-1, 1]) B.ring(.098, .009, GOLD, { ...GL, n: 20, x: s * .118, y: km + .03, z: -.292, ry: s * -.22 }); B.rohr([[-.024, km + .045, -.302], [0, km + .055, -.306], [.024, km + .045, -.302]], .009, GOLD, { ...GL, n: 5, l: 5 }); } },
    { an: "handL", bau: (B) => { B.dreh([[0, -.1], [.09, -.1], [.105, -.08], [.105, .1], [.085, .13], [0, .13]], "#ff7a4a", { ...LEUCHT, n: 14 }).dreh([[.108, -.09], [.112, .1], [.092, .14]], "#ffd9b0", { ...GL, n: 14 }).rad(.1, .1, .05, "#ffcf4a", { ...GL, n: 14, y: .135 }).box(.11, .08, .012, PAPIER, { ...MATT, mitte: 1, z: -.112, y: .01, rund: .004 }).box(.06, .012, .006, "#7a5a8c", { ...MATT, mitte: 1, z: -.12, y: .02, rund: .002 }); } },
    { an: "handR", bau: (B) => kipp(B, { rx: -.35 }, (B) => B.rad(.019, .022, .62, HOLZ, { ...MATT, n: 7, y: -.14 }).kugel(.085, "#c98a4a", { ...MATT, n: 11, y: .53, sz: .45, sy: 1.3 }).kugel(.06, "#e63946", { ...GL, n: 8, y: .54, z: .022, sz: .4, sy: 1.2 })) },
  ],
  tilda: [
    { an: "kopf", bau: (B, km) => kipp(B, { y: km + .24, z: -.03, rx: .42 }, (B) => { B.ring(.3, .045, "#ffd05a", { ...TUCH, n: 22, rx: PI / 2, sz: 1.5 }); for (const s of [-1, 1]) B.kugel(.1, "#ffd05a", { ...TUCH, n: 9, x: s * .1, y: .1, z: -.31, sy: .75, sz: .5, rz: s * .5 }); B.kugel(.05, "#ff8a3a", { ...TUCH, n: 8, y: .07, z: -.35 }); }) },
    { an: "handR", bau: (B) => kipp(B, { rx: -.4 }, (B) => B.rad(.02, .02, .6, "#ffb45a", { ...MATT, n: 7, y: -.14 }).dreh([[0, 0], [.07, .015], [.1, .07], [.092, .07], [.06, .025], [0, .012]], STAHL, { ...GL, n: 14, y: .44, z: -.09 })) },
    { an: "handL", bau: (B) => B.dreh([[0, 0], [.1, .0], [.17, .1], [.18, .13], [.165, .13], [.15, .1], [0, .09]], "#2fb6c4", { ...GL, n: 16, x: -.05, y: 0, z: -.1 }).kugel(.14, "#ff9a3a", { ...GL, n: 10, x: -.05, y: .1, z: -.1, sy: .3 }) },
  ],
  olga: [
    { an: "kopf", bau: (B, km) => kipp(B, { y: km + .25, z: .02, rx: .1 }, (B) => { B.dreh([[.36, .0], [.6, -.04], [.61, -.02], [.4, .035], [.33, .06], [.29, .2], [.16, .27], [0, .28]], "#ffd98a", { ...MATT, n: 22 }).ring(.34, .035, "#e2404f", { ...TUCH, n: 20, rx: PI / 2, y: .07 }); for (const [x, f] of [[.12, "#e8303c"], [.24, "#ffb52e"], [.02, "#e8303c"]]) B.kugel(.065, f, { ...GL, n: 9, x, y: .11, z: -Math.sqrt(.13 - x * x) }).kugel(.035, "#4fb046", { ...TUCH, n: 6, x: x + .03, y: .18, z: -Math.sqrt(.13 - x * x), sy: .35 }); }) },
    { an: "handR", bau: (B) => { B.rad(.028, .028, 1.9, HOLZ, { ...MATT, n: 7, y: -.8 }).box(.56, .05, .06, "#c23a3a", { ...MATT, mitte: 1, y: 1.1, rund: .02 }); for (let i = 0; i < 7; i++) B.rohr([[-.24 + i * .08, 1.1, 0], [-.25 + i * .083, 1.2, -.03], [-.26 + i * .086, 1.27, -.09]], .012, "#c23a3a", { ...MATT, n: 5, l: 4 }); for (const [x, y, f] of [[.1, 1.17, "#ffb52e"], [-.14, 1.2, "#e8662e"]]) B.kugel(.07, f, { ...TUCH, n: 7, x, y, z: -.05, sz: .3, sy: .7, rz: .5 }); } },
    { an: "koerper", bau: (B, km, v) => schuerze(B, v, "#fff0cc", .3, .42, 1.17, "#e2563c") },
  ],
  piet: [
    { an: "kopf", bau: (B, km) => { B.dreh([[.335, 0], [.335, .06], [.27, .17], [.15, .23], [0, .245]], "#ffd23f", { ...TUCH, n: 18, y: km + .2 }).kugel(.24, "#2f8fe0", { ...TUCH, n: 14, y: km + .215, z: -.3, sy: .12, sz: .75 }).ring(.334, .025, "#2f8fe0", { ...TUCH, n: 18, rx: PI / 2, y: km + .22 }).rad(.015, .015, .12, STAHL, { ...GL, n: 6, y: km + .43 }); for (const s of [-1, 1]) B.kugel(.13, s > 0 ? "#e2404f" : "#4cc06a", { ...GL, n: 9, x: s * .12, y: km + .54, sy: .14, sz: .4, rx: s * .4 }); B.kugel(.03, GOLD, { ...GL, n: 7, y: km + .56 }); } },
    { an: "koerper", bau: (B, km, v) => { const x = -.16, y = 1.0, z = v(x, y) - .06; B.box(.07, .1, .015, "#e2404f", { ...TUCH, mitte: 1, x, y: y + .08, z, rund: .004 }).rad(.085, .085, .04, "#ffd84a", { ...GL, n: 14, mitte: 1, x, y, z: z - .015, rx: PI / 2 }); for (const [a, b, r] of [[-.025, .02, .02], [.03, -.02, .016], [-.01, -.04, .012]]) B.kugel(r, "#e8a020", { ...MATT, n: 7, x: x + a, y: y + b, z: z - .036, sz: .3 }); } },
    { an: "handR", bau: (B) => { B.rad(.018, .018, .62, HOLZ, { ...MATT, n: 6, y: -.12 }); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .3; B.kugel(.11, ["#ff5a7a", "#ffd23f", "#3fc4d8", "#7fd35c"][i], { ...GL, n: 8, x: cos(a) * .12, y: .52 + sin(a) * .12, z: -.03, sy: .5, sz: .25, rz: a + .4 }); } B.kugel(.035, "#ffffff", { ...GL, n: 7, y: .52, z: -.06 }); } },
  ],
};
// Gleiche Figur, andere Person: Farben im Netz tauschen (alt → neu), Größe, eigene Requisiten (REQ) und Haltung (ART) unter der Kennung
const PERSON = {
  tilda: { farben: { "#3f8f4e": "#e8504a", "#66b36a": "#ffd05a", "#a87a52": "#b8683a", "#54331e": "#7a3524", "#6b4124": "#8c3f28", "#f6cf90": "#ffbe72" } },
  olga: { farben: { "#9aa2b4": "#b79be6", "#ffb3c2": "#ffb8d8", "#5a6072": "#7a5ab0", "#ffcf33": "#58b84a", "#2f62c8": "#e2563c", "#f4ede0": "#fff0dc" } },
  piet: { mass: .72, farben: { "#3c7f5c": "#2f8fe0", "#1f4a3a": "#1f4fa8", "#eec58c": "#f6cf96" } },
};
const BUNT = new Map();
function umgefaerbt(g, id) {                                                     // teilt alle Felder außer den beiden Farben
  const F = PERSON[id]?.farben; if (!F || !g) return g; const da = BUNT.get(id) || new Map(); BUNT.set(id, da); if (da.has(g)) return da.get(g);
  const zahl = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), l = Object.entries(F).map(([a, b]) => [zahl(a), zahl(b)]), n = new T.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(g.index); n.boundingSphere = g.boundingSphere; n.boundingBox = g.boundingBox; n.userData = { geteilt: true };
  for (const k of ["aFa", "aFb"]) { const a = g.attributes[k], d = a.array.slice(); for (let i = 0; i < d.length; i += 3) for (const [v, w] of l) if (abs(d[i] - v[0]) < 3 && abs(d[i + 1] - v[1]) < 3 && abs(d[i + 2] - v[2]) < 3) { d[i] = w[0]; d[i + 1] = w[1]; d[i + 2] = w[2]; break; } n.setAttribute(k, new T.BufferAttribute(d, 3, a.normalized)); }
  da.set(g, n); return n;
}
function schuerze(B, v, f, b, y0, y1, saum) {                                    // liegt auf der Vorderseite des Rumpfs auf
  const fl = (u, w, d) => { const y = y0 + (y1 - y0) * w, x = (u * 2 - 1) * b * (w > .62 ? 1 - (w - .62) * .95 : 1); return [x, y, v(x, y) - d]; };
  B.flaeche((u, w) => fl(u, w, .035), 10, 12, f, { ...MATT });
  for (const s of [0, 1]) B.rohr(Array.from({ length: 9 }, (_, i) => fl(s, i / 8, .03)), .014, saum, { ...MATT, n: 5, l: 16 }).rohr(Array.from({ length: 7 }, (_, i) => fl(i / 6, s, .03)), .014, saum, { ...MATT, n: 5, l: 12 });
  B.rohr(Array.from({ length: 9 }, (_, i) => { const x = (i / 4 - 1) * (b + .04); return [x, .82, v(x, .82) - .045]; }), .022, saum, { ...MATT, n: 5, l: 16 });
}
function brille(B, y, r, band, glas, s) {                                        // Schutzbrille, auf die Stirn geschoben
  B.ring(r + .008, .024, band, { ...MATT, n: 22, rx: PI / 2 + .12, y, sy: .93 });
  for (const m of [-1, 1]) kipp(B, { x: m * .105 * s, y: y + .02, z: -r * .95, rx: -PI / 2 + .35, rz: m * .2 }, (B) => B.rad(.092 * s, .08 * s, .06, GOLD, { ...GL, n: 14, mitte: 1 }).kugel(.068 * s, glas, { ...LEUCHT, n: 10, y: .025, sy: .4 }));
}

// ---------- Eigenheiten ----------
// arme: Grundhaltung [vor R, ab R, Ellbogen R, vor L, ab L, Ellbogen L]; R ist im Bild rechts, wenn die Person zu uns schaut.
// leer(z, t, p) verändert je Bild die Zielhaltung z. fest: hängt an etwas (1 dreht nur den Kopf, sonst höchster Drehwinkel). hut: Zuschlag für den Stern.
const ART = {
  anke: { arme: [.75, -.1, 1.35, .7, -.1, 1.25], leer(z, t) { const s = takt(t, 7, .05, .62); z.kx -= .34 * s; z.ky += .16 * s; z.rh += s * .07 * sin(t * 15); z.raz += s * .05 * sin(t * 9); const n = takt(t, 7, .68, .9); z.rax += n * .75; z.rh -= n * .3; z.ky -= n * .3; z.kz += .05 * sin(t * .9); } },
  anja: { arme: [.9, .5, .7, .65, .05, 1.05], leer(z, t) { const s = takt(t, 6.5, .08, .66); z.rax += s * (.45 + .28 * sin(t * 2.6)); z.raz += s * .35 * cos(t * 2.6); z.kz += .11 * sin(t * 1.3); z.rz += .035 * sin(t * 1.3); const e = takt(t, 6.5, .72, .92); z.kx -= e * .3; z.ky += e * .3; z.rax -= e * .3; z.zopf = .25 * sin(t * 1.3 - .7); } },
  panda: { hut: .42, arme: [.7, 0, 1.2, .5, -.25, 1.25], leer(z, t) { const k = takt(t, 8, .55, .78); z.rax += k * .75; z.rh += k * .75; z.raz -= k * .25; z.kx -= k * .12; z.froh += k * .6; z.lid -= takt(t, 8, .62, .8) * .8; const r = 1 - k; z.raz += r * .24 * cos(t * 3.2); z.rax += r * .14 * sin(t * 3.2); z.rz += .045 * sin(t * 1.6); z.lh += .16 * sin(t * 2.2); z.kz += .07 * sin(t * 1.6 + .4); } },
  baer: { arme: [.65, .05, 1.25, .55, -.15, 1.35], leer(z, t) { const q = (t / 1.15) % 1, h = q < .55 ? stufe(0, .55, q) : 1 - stufe(.55, .72, q), s = takt(t, 9, .1, .6); z.rh += s * (h - .3) * .75; z.rax += s * (h - .3) * .35; z.y -= s * (1 - h) * .015; z.kx -= .1 + s * .12; const n = takt(t, 9, .68, .92); z.rax += n * .7; z.rh += n * .6; z.raz -= n * .1; z.ky += n * .4; z.rx += .02 * sin(t * 1.1); z.froh = 0; } },
  aylin: { arme: [1.05, .05, 1.0, .5, .05, 1.0], leer(z, t) { const s = takt(t, 7.5, .1, .55); z.rax += s * .5; z.rh += s * .12; z.kx += s * .08; z.kz += s * .2; z.ky -= s * .22; const r = takt(t, 7.5, .62, .85); z.raz += r * .12 * sin(t * 17); z.kx -= r * .18; z.lax += r * .3; z.rz += .02 * sin(t * 1.2); } },
  affe: { hut: 1.05, fest: 1, dreh: 1.05, arme: [1.45, .22, .75, 1.45, .22, .75], beine: [1.45, -1.25], leer(z, t, p) { const a = sin(t * 1.75); p.schwung = a * (p.rede ? .1 : .34); z.bR += a * .3; z.bL += a * .3; z.kR -= a * .55; z.kL -= a * .55; z.kx += -.2 * a; z.kz += .12 * sin(t * .8); z.schw = .4 * sin(t * 1.75 - .8); z.froh += .5; } },
  mops: { hut: .16, arme: [.85, .05, 1.3, .3, -.35, 1.0], leer(z, t) { const s = takt(t, 5, .05, .6); z.kx -= .3 * s; z.ky += .22 * s; z.rh += .15 * s; z.kR = s * -.28 * abs(sin(t * 7)); z.bR = s * .28 * abs(sin(t * 7)); const j = takt(t, 5, .66, .92, .03); z.y += j * .13 * abs(sin(t * 8.5)); z.rax += j * 1.2; z.rh -= j * .5; z.schw = .55 * sin(t * 13); z.froh += j * .7; } },
  koala: { hut: .3, arme: [.62, .2, .9, .1, .02, .3], leer(z, t, p) {
    if (p.wach) { z.ky += .5 * takt(t, 8, .1, .35) - .5 * takt(t, 8, .5, .75); z.lax += .15; z.rx += .02; z.y += .008 * sin(t * 2); const g = takt(t, 11, .84, .95); z.lid -= g * .75; z.kx += g * .18; z.lax += g * 1.5; z.lh += g * 1.5; return; }
    const a = sin(t * 1.25), n = (t / 6.5) % 1, fall = n < .82 ? stufe(0, .82, n) : 1 - stufe(.82, .87, n); z.kx -= .12 + .48 * fall; z.kz += .2; z.rz += .09 + .03 * a; z.rx -= .08 * fall; z.y += .012 * a; z.lid = .12; z.froh = 0; p.blase = .8 + .6 * a; } },
  katze: { hut: .22, arme: [1.55, -.22, 1.35, .25, -.5, 1.35], leer(z, t) { const s = takt(t, 9, .06, .6); z.rax -= (1 - s) * .75; z.rh -= (1 - s) * .2; z.raz += (1 - s) * .3; z.ry += s * .42 * sin(t * .7); z.kx += .08 + s * .05; z.lid -= s * .25; z.schw = .5 * sin(t * 1.5); z.rx += .05; z.kz += (1 - s) * .07 * sin(t * 1.1); } },
  pinguin: { fest: .5, arme: [.95, .1, .75, .8, -.3, .85], leer(z, t) { const zug = takt(t, 12, .8, .87, .03); z.rax += zug * .55 + .03 * sin(t * 1.6); z.rx += zug * .13; z.lax += zug * .4; z.kx -= .16 * (1 - zug); z.lid = .62 + zug * .5; z.rz += .035 * sin(t); z.froh = 0; } },
  elefant: { fest: 1, hut: .1, dreh: .9, arme: [.7, -.25, 1.5, .85, .28, .85], leer(z, t) { const zi = sin(t * 31) * .012; z.rz += -.1 + zi; z.kR = -.12 + zi * 4; z.kL = -.12 - zi * 4; z.bR = .1; z.bL = .1; z.y -= .02; const g = takt(t, 7, .1, .42); z.kx -= g * .38; z.ky -= g * .3; const w = takt(t, 7, .46, .9); z.ky += w * .5; z.kx += w * .2; z.lid = 1.2 - w; z.ohr = .22 * sin(t * 2.2) + w * .25; z.froh = 0; } },
  marlena: { hut: .2, arme: [.55, .12, 1.1, .85, .3, .85], leer(z, t) { const s = takt(t, 8, .1, .55); z.lax += s * .55; z.lh += s * .25; z.ky += .35 * s; z.kx += .1 * s; z.kz += .1 * sin(t * 1.1); z.rz += .03 * sin(t * 1.1); z.froh += .35; } },
  igel: { hut: .3, arme: [1.35, .15, .45, .7, -.35, 1.6], leer(z, t) { const zi = sin(t * 34) * .011, l = takt(t, 5.5, .08, .32, .03), r = takt(t, 5.5, .5, .76, .03); z.rz += zi; z.ky += l * .95 - r * .95; z.ry += l * .25 - r * .25; z.rax += .12 * sin(t * 1.7) + (l + r) * .15; z.raz += l * -.2 + r * .3; z.lid = 1 + (l + r) * .2; z.y -= .03 * (l + r); z.kR = z.kL = -.12 * (l + r) - zi * 3; z.bR = z.bL = .1 * (l + r); z.froh = 0; } },
  fuchs: { hut: .22, arme: [.75, .2, .85, .75, .2, .85], leer(z, t) { const a = takt(t, 8, .05, .22, .04), b = takt(t, 8, .28, .45, .04), h = takt(t, 8, .52, .86); z.ky += a * .8 - b * .8; z.rx -= .05 + h * .09; z.rax += h * (.35 + .12 * sin(t * 5)); z.raz += h * .35; z.lax += .1 * sin(t * 6) * (1 - h); z.kz += h * .16; z.lid -= .22 + takt(t, 8, .62, .66, .015) * .7; z.froh = .4 + h * .5; z.schw = .35 * sin(t * 1.9); } },
  pip: { hut: .3, geist: 1, arme: [.35, .75, .35, .35, .75, .35], beine: [.25, -.65], leer(z, t) { z.raz += .28 * sin(t * 1.4); z.laz += .28 * sin(t * 1.4); z.kz += .14 * sin(t * .9); z.rz += .07 * sin(t * .7); z.bR += .14 * sin(t * 1.2); z.bL += .14 * sin(t * 1.2 + 1); z.y += .42 + .13 * sin(t * 1.15); z.lid -= .1; z.froh += .4; } },
  mueller: { hut: .28, arme: [.35, .1, .9, .2, .05, .5], leer(z, t, p) { const g = p.muede, s = takt(t, 9, .3, .62); z.kx -= .3 * g; z.rx -= .1 * g; z.y -= .02 * g; z.lid -= .45 * g; z.rax += (1 - g) * (.4 + .2 * sin(t * 1.7)); z.kz += .06 * sin(t * .8); z.lax += s * .7 * g; z.lh += s * .8 * g; z.lax += (1 - g) * s * 1.7; z.laz += (1 - g) * s * (.3 + .25 * sin(t * 9)); z.y += (1 - g) * .02 * abs(sin(t * 2.2)); z.froh = .75 * (1 - g); } },
  // Überberg
  dachs: { arme: [.5, .12, 1.0, .75, -.1, 1.2], leer(z, t) { const s = takt(t, 8, .05, .5), k = takt(t, 8, .6, .85); z.kx -= .3 * s; z.ky += .18 * s; z.lh += .08 * s; z.kz += .05 * sin(t * .9); z.ky += k * .22 * sin(t * 6.5); z.rax += k * .22 * abs(sin(t * 5)); z.lid -= s * .25; z.rx += .03; z.froh = .1 + .3 * takt(t, 16, .55, .75); } },
  murmel: { hut: .22, arme: [1.1, .3, .8, .8, .35, .9], leer(z, t) { const r = takt(t, 6, .02, .72); z.rax += r * .35 * sin(t * 4.1); z.raz += r * .3 * cos(t * 3.3); z.lax += r * .45 * sin(t * 3.7 + 1); z.laz += r * .25 * cos(t * 4.5); z.kx += .07 * sin(t * 8.3) * r; z.ky += .3 * sin(t * 1.7) * r; z.kz += .1 * sin(t * 2.3); const g = takt(t, 6, .78, .96, .03); z.rax += g * .9; z.raz += g * .25 * sin(t * 22); z.y += .035 * abs(sin(t * 5)) * r + g * .06 * abs(sin(t * 11)); z.froh += .4; z.schw = .35 * sin(t * 6); } },
  schildkroete: { hut: .3, arme: [.75, .1, .85, .35, .05, .8], leer(z, t) { const g = takt(t, 12, .15, .6, .12); z.rax += g * .3; z.rh -= g * .15; z.raz += g * .15; z.rz += g * .06; z.kx -= .1 + g * .2; z.ky += .3 * sin(t * .35); z.kz += .07 * sin(t * .5); z.lid = .74 - takt(t, 12, .7, .8, .08) * .45; z.y += .01 * sin(t * .8); z.froh += .15; } },
  otter: { arme: [1.55, .15, .6, .35, -.45, 1.4], leer(z, t) { const s = takt(t, 8, .08, .6); z.raz += .1 * sin(t * 1.3); z.rax += s * .35; z.ky += s * .6 * sin(t * .9); z.rx += .05; z.kx += .06; const w = takt(t, 8, .66, .9); z.lax += w * 1.9; z.laz += w * (.75 + .3 * sin(t * 10)); z.lh -= w * .9; z.froh += .25 + w * .4; z.schw = .4 * sin(t * 1.8); } },
  vorrat: { hut: .32, arme: [.7, .12, 1.1, .8, -.05, 1.15], leer(z, t) { const r = takt(t, 9, .05, .5), g = takt(t, 9, .58, .9); z.raz += r * .2 * cos(t * 3); z.rax += r * .14 * sin(t * 3); z.kx -= .14 * r; z.lax += g * .4; z.lh -= g * .3; z.kz += g * .16 + .04 * sin(t * 1.2); z.ky -= g * .15; z.kx += g * .08; z.rz += .025 * sin(t * 1.2); z.froh += .25 + g * .45; } },
  tilda: { hut: .1, arme: [.7, .05, 1.15, .7, -.2, 1.25], leer(z, t) { const k = takt(t, 7, .5, .75); z.rax += k * .65; z.rh += k * .5; z.kx -= k * .1; const r = 1 - k; z.raz += r * .2 * cos(t * 3.4); z.rax += r * .12 * sin(t * 3.4); z.kz += .08 * sin(t * 1.5); z.rz += .03 * sin(t * 1.5); z.lid -= takt(t, 7, .58, .74) * .7; z.froh += .3 + k * .3; } },
  olga: { hut: .28, dreh: .9, arme: [.75, .15, 1.05, .25, .1, .6], leer(z, t) { const h = takt(t, 8, .05, .55); z.rax += h * .25 * sin(t * 2.4); z.rz += h * .04 * sin(t * 2.4); z.ry += h * .12 * sin(t * 2.4 + 1); const w = takt(t, 8, .62, .92); z.kx += w * .25; z.lax += w * 1.6; z.lh += w * .6; z.ohr = .2 * sin(t * 2) + w * .2; z.froh += .25; } },
  piet: { hut: .3, arme: [1.3, .2, .7, .5, .4, .8], leer(z, t) { const j = takt(t, 4.2, .1, .7, .03); z.y += j * .16 * abs(sin(t * 7.5)); z.rax += .35 * sin(t * 5.1); z.raz += .25 * sin(t * 6.3); z.lax += j * .9 * abs(sin(t * 7.5)); z.ky += .4 * sin(t * 1.9); z.kz += .14 * sin(t * 3.7); z.schw = .6 * sin(t * 15); z.kR = -.3 * j * abs(sin(t * 7.5)); z.kL = z.kR; z.froh += .55; } },
  // Die Helden, wenn sie als Personen im Dorf stehen
  giraffe: { arme: [.2, .1, .5, .2, .1, .5], leer(z, t) { z.kz += .1 * sin(t * 1.2); z.rz += .035 * sin(t * 1.2); const s = takt(t, 7, .5, .75); z.rax += s * 1.9; z.raz += s * (.2 + .25 * sin(t * 9)); z.schw = .3 * sin(t * 2); z.froh += .3; } },
  leo: { arme: [.35, -.2, 1.5, .35, -.2, 1.5], leer(z, t) { z.rx += .05; z.y += .012 * sin(t * 1.5); z.ky += .5 * takt(t, 9, .2, .4) - .5 * takt(t, 9, .6, .8); } },
  hase: { arme: [.5, .05, 1.5, .5, .05, 1.5], leer(z, t) { z.y += .06 * abs(sin(t * 5)); z.rax += .35 * sin(t * 5); z.lax -= .35 * sin(t * 5); z.ohr = .2 * sin(t * 5); z.ky += .3 * sin(t * .9); } },
};
const SONST = { arme: [.2, .1, .5, .2, .1, .5], leer(z, t) { z.kz += .08 * sin(t * 1.1); z.rz += .03 * sin(t * 1.1); } };
// Haltungen in Szenen: a Auslenkung 0…1 (weich ein), t Uhr der Person, f Sekunden seit dem Schnitt, ph eigener Versatz. Rückgabe: wie weit der Mund offen steht.
const zu = (z, k, w, a) => { z[k] += (w - z[k]) * a; };
const klatscht = (z, t, a) => { const c = abs(sin(t)); zu(z, "rax", 1.25, a); zu(z, "lax", 1.25, a); zu(z, "rh", .75, a); zu(z, "lh", .75, a); zu(z, "raz", -.42 + .5 * c, a); zu(z, "laz", -.42 + .5 * c, a); };
const oben = (z, t, a) => { zu(z, "rax", 2.5, a); zu(z, "lax", 2.5, a); zu(z, "rh", .2, a); zu(z, "lh", .2, a); zu(z, "raz", .25 + .25 * sin(t), a); zu(z, "laz", .25 - .25 * sin(t), a); };
const SPIEL = {
  tanzt(z, t, a, f, p) {                                                          // vier Tänze, jeder in seinem Takt
    const w = t * (4.3 + (p.nr % 5) * .32) + p.ph * 2.3, s = abs(sin(w)), c = sin(w); z.froh += a * .8; z.lid += (1 - z.lid) * a; z.kx += .12 * a; const steht = p.art.beine && !p.fort ? 0 : a;
    if (p.nr % 4 === 0) { z.y += .24 * s * steht; oben(z, w * 2, a * .85); z.kR = z.kL -= .5 * (1 - s) * steht; z.bR = z.bL += .4 * (1 - s) * steht; }
    else if (p.nr % 4 === 1) { klatscht(z, w, a); z.rz += .1 * sin(w * .5) * a; z.kz -= .16 * sin(w * .5) * a; z.y += .07 * s * steht; }
    else if (p.nr % 4 === 2) { z.rz += .15 * c * a; z.ry += .5 * sin(w * .5) * a; z.kz += .14 * c * a; zu(z, "rax", 1.5 + 1.0 * c, a); zu(z, "lax", 1.5 - 1.0 * c, a); zu(z, "raz", .3, a); zu(z, "laz", .3, a); z.bR += .45 * max(0, c) * steht; z.bL += .45 * max(0, -c) * steht; z.kR -= .8 * max(0, c) * steht; z.kL -= .8 * max(0, -c) * steht; z.y += .05 * abs(cos(w)) * steht; }
    else { z.rz += .11 * c * a; zu(z, "raz", 1.15 + .2 * c, a); zu(z, "laz", 1.15 - .2 * c, a); zu(z, "rax", .35, a); zu(z, "lax", .35, a); z.ry += .75 * sin(w * .5) * a; z.y += .12 * s * steht; z.kz -= .12 * c * a; }
    z.schw += .5 * c * a; z.ohr += .2 * s * a; return .35 + .25 * s;
  },
  staunt(z, t, a, f, p) { const o = stufe(p.nr % 5 * .12, .5 + p.nr % 5 * .12, f); z.kx += (.3 + .03 * sin(t * 1.3)) * a * o; z.lid += .22 * a * o; z.rx += .07 * a * o; z.froh += .4 * a; if (!p.art.fest && p.figur !== "anja") { zu(z, "lax", 1.75, a * o * .9); zu(z, "lh", 1.35, a * o * .9); zu(z, "laz", -.22, a * o * .9); } z.y += .05 * a * max(0, sin(klemme(f * 5 - p.nr % 5 * .6, 0, PI))); return .55 * o; },
  winkt(z, t, a, f, p) { const r = p.figur === "anja"; zu(z, r ? "rax" : "lax", 2.7, a); zu(z, r ? "rh" : "lh", .2, a); zu(z, r ? "raz" : "laz", .3 + .36 * sin(t * 8.5 + p.ph), a); z.froh += .7 * a; z.lid += (1.05 - z.lid) * a; z.kx += (.1 - z.kx) * a; z.kz += .07 * sin(t * 4.2 + p.ph) * a; if (p.art.fest !== 1) z.y += .05 * abs(sin(t * 4.2 + p.ph)) * a; return .3; },
  klatscht(z, t, a, f, p) { klatscht(z, t * (7 + p.nr % 4 * .6) + p.ph, a); z.froh += .8 * a; z.kx += .12 * a; z.kz += .08 * sin(t * 3.1 + p.ph) * a; if (p.art.fest !== 1) z.y += .09 * abs(sin(t * 4.6 + p.ph)) * a; return .35; },
  lacht(z, t, a, f, p) { const s = sin(t * 12 + p.ph); z.froh += .9 * a; z.kx += (.2 + .06 * s) * a; z.rx += .06 * a; z.y += .025 * abs(s) * a; z.lid -= .55 * a; zu(z, "lax", 1.0, a); zu(z, "lh", 1.5, a); zu(z, "laz", -.3, a); return .55 + .35 * s; },
  zeigt(z, t, a, f, p) { zu(z, "lax", 1.65 + .06 * sin(t * 6), a); zu(z, "lh", .05, a); zu(z, "laz", .1, a); z.froh += .5 * a; z.y += .1 * abs(sin(t * 6)) * a * (1 - stufe(.6, 1.2, f)); return .2; },
  gaehnt(z, t, a, f) { const g = stufe(0, .35, f) * (1 - stufe(1.0, 1.35, f)); z.kx += (.38 * g) * a; z.lid += (.12 - z.lid) * g * a; zu(z, "lax", 2.6, g * a); zu(z, "laz", .35, g * a); zu(z, "lh", .5, g * a); z.rx += .1 * g * a; z.y += .03 * g * a; return g; },
};
// Mundmitte in Modelleinheiten der Figur; ohne Eintrag: Tiere KM − .255, Menschen 1.40. 0: Schnabel und Rüssel bleiben, wie sie sind
const MUND = { baer: 1.55, panda: 1.55, koala: 1.525, katze: 1.56, affe: 1.54, igel: 1.535, dachs: 1.51, otter: 1.555, pinguin: -1, elefant: -2, pip: 0 };   // −1: Schnabel klappt, −2: Rüssel hebt sich
const KANAL = ["y", "rx", "ry", "rz", "kx", "ky", "kz", "rax", "raz", "rh", "lax", "laz", "lh", "bR", "bL", "kR", "kL", "ohr", "schw", "zopf", "lid", "froh"], STEHT = [0, 0];
const haltung = () => Object.fromEntries(KANAL.map((k) => [k, 0]));
function grund(z, a) { for (const k of KANAL) z[k] = 0; const q = a.arme, b = a.beine || STEHT; z.rax = q[0]; z.raz = q[1]; z.rh = q[2]; z.lax = q[3]; z.laz = q[4]; z.lh = q[5]; z.bR = z.bL = b[0]; z.kR = z.kL = b[1]; z.lid = 1; z.froh = .2; }
function stelle(G, z) {
  const K = G.koerper, H = G.hals || G.kopf; K.position.y = z.y; K.rotation.set(z.rx, z.ry, z.rz); H.rotation.set(z.kx, z.ky, z.kz);
  G.armR.rotation.set(z.rax, 0, -z.raz); G.armL.rotation.set(z.lax, 0, z.laz); G.handR.rotation.x = z.rh; G.handL.rotation.x = z.lh;
  G.beinR.rotation.x = z.bR; G.beinL.rotation.x = z.bL; G.knieR.rotation.x = z.kR; G.knieL.rotation.x = z.kL;
  if (G.ohrR) { G.ohrR.rotation.y = -z.ohr; G.ohrL.rotation.y = z.ohr; } if (G.schwanz) G.schwanz.rotation.y = z.schw; if (G.zopf) G.zopf.rotation.z = z.zopf;
}

// ---------- Einschmelzen ----------
const M1 = new T.Matrix4(), M2 = new T.Matrix4(), v3 = new T.Vector3();
function dazu(g, teile) {                                                        // Requisiten an das Figurennetz hängen
  let nv = 0, ni = 0; for (const t of teile) { nv += t.b.p.length / 3; ni += t.b.i.length; }
  const n0 = g.attributes.position.count, aus = new T.BufferGeometry(), N = n0 + nv;
  for (const [name, a] of Object.entries(g.attributes)) {
    const z = a.itemSize, d = new a.array.constructor(N * z), voll = a.normalized ? a.array instanceof Int8Array ? 127 : 255 : 1; d.set(a.array.subarray(0, n0 * z)); let o = n0;
    for (const t of teile) { const b = t.b, n = b.p.length / 3, nm = new T.Matrix3().getNormalMatrix(t.m);
      for (let i = 0; i < n; i++, o++) {
        if (name === "position" || name === "aOrt") { v3.fromArray(b.p, i * 3).applyMatrix4(t.m); d[o * z] = v3.x; d[o * z + 1] = v3.y; d[o * z + 2] = v3.z; }
        else if (name === "normal") { v3.fromArray(b.n, i * 3).applyMatrix3(nm).normalize(); d[o * z] = v3.x * voll; d[o * z + 1] = v3.y * voll; d[o * z + 2] = v3.z * voll; }
        else if (name === "aStoff") { const art = b.d[i * 4 + 1]; d[o * z] = art === 7 ? 20 : art === 5 ? 10 : art === 1 ? 4 : 2; d[o * z + 1] = .95; d[o * z + 2] = -1; }
        else if (name === "aFa" || name === "aFb") for (let k = 0; k < 3; k++) d[o * z + k] = klemme(b.f[i * 3 + k], 0, 1) * voll;
        else if (name === "skinIndex") d[o * z] = t.k; else if (name === "skinWeight") d[o * z] = voll;
      } }
    aus.setAttribute(name, new T.BufferAttribute(d, z, a.normalized));
  }
  const ix = new (N > 65535 ? Uint32Array : Uint16Array)(g.index.count + ni); ix.set(g.index.array); let o = g.index.count, v = n0;
  for (const t of teile) { for (const i of t.b.i) ix[o++] = v + i; v += t.b.p.length / 3; }
  aus.setIndex(new T.BufferAttribute(ix, 1)); aus.boundingSphere = new T.Sphere(new T.Vector3(0, 1.2, 0), 3.4); aus.boundingBox = new T.Box3(new T.Vector3(-1.5, -.5, -2), new T.Vector3(1.5, 3.5, 1.5)); return aus;
}
// Vorderste Stelle des Rumpfs bei (x, y), aus den Netzpunkten; Maße in Modelleinheiten
function vorderseite(g, M) {
  const p = g.attributes.position.array, q = []; for (let i = 0; i < p.length; i += 3) if (p[i + 2] < 0 && abs(p[i]) < .62 * M && p[i + 1] < 1.45 * M) q.push(p[i] / M, p[i + 1] / M, p[i + 2] / M);
  return (x, y) => { let s = 0, w = 0, z = 0; for (let i = 0; i < q.length; i += 3) { const d = (q[i] - x) ** 2 + (q[i + 1] - y) ** 2; if (d < .0081 && q[i + 2] < z) z = q[i + 2]; } if (!z) return -.3; for (let i = 0; i < q.length; i += 3) { const d = (q[i] - x) ** 2 + (q[i + 1] - y) ** 2; if (d < .0081 && q[i + 2] < z + .07) { const e = .0082 - d; s += q[i + 2] * e; w += e; } } return s / w; };
}
const FREI = { affe: ["gestell", "schaukel"], koala: ["blase"], pinguin: ["gestell"], elefant: ["gestell"], marlena: ["biene0", "biene1", "biene2", "biene3", "biene4"], pip: ["blatt0", "blatt1", "blatt2", "blatt3", "blatt4"] };
const SEIL = 3.27;                                                               // Höhe des Schaukelbalkens in Modelleinheiten
// Gibt einer Figur ihre Requisiten. Rückgabe: { nah, fern, frei: { Name: Knochen }, wurzel }
export function ausstatten(G, figur, id = figur) {
  if (!PERSON[id]) id = figur; const a = ART[id] || SONST, wurzel = new T.Group(), frei = {}, mensch = !G.hals, M = mensch ? G.kopf.position.y / 1.545 : G.hals.position.y / 1.3, km = mensch ? 1.545 : 1.755, netz = G.netz, z = haltung();
  wurzel.add(G.gruppe); const nah = umgefaerbt(netz.geometry, id), fern = umgefaerbt(fertigFern(figur), id); G.mass = M; G.kopfhoehe = (km + .05) * M; G.scheitel = (km + .36 + (a.hut || 0)) * M;
  if (!REQ[id]) return { nah, fern: fern || nah, frei, wurzel };
  grund(z, a); stelle(G, z); wurzel.updateMatrixWorld(true);
  const kn = [...netz.skeleton.bones], inv = netz.skeleton.boneInverses.map((m) => m.clone());
  for (const n of FREI[id] || []) { const b = frei[n] = new T.Bone(); kn.push(b); inv.push(new T.Matrix4()); (n === "gestell" || n === "schaukel" ? wurzel : n === "blase" ? G.hals : G.gruppe).add(b); }
  const griff = (h) => new T.Vector3(0, -(mensch ? .24 : .2) * M, 0).applyMatrix4(G[h].matrixWorld), info = {};
  if (figur === "affe") { info.gR = griff("handR").divideScalar(M); info.gL = griff("handL").divideScalar(M); info.seil = SEIL; const pendel = frei.pendel = new T.Group(); pendel.position.y = SEIL * M; pendel.add(G.gruppe, frei.schaukel); wurzel.add(pendel); G.gruppe.position.y = -SEIL * M; }
  const v = vorderseite(fern || nah, M), schmelze = (g, grob) => dazu(g, REQ[id].map((r) => {
    const b = new Bau({ fern: grob }), bone = frei[r.an] || (r.an === "kopf" ? G.hals || G.kopf : G[r.an]), k = kn.indexOf(bone), m = new T.Matrix4(); b.stapel[0].makeScale(M, M, M); r.bau(b, km, v, info);
    if (r.an.startsWith("hand")) { const g = griffe[r.an]; m.copy(inv[k]).invert().multiply(M1.copy(welt[r.an]).invert()).multiply(M2.makeTranslation(g.x, g.y, g.z)); }
    return { b, m, k };
  })), griffe = { handR: griff("handR"), handL: griff("handL") }, welt = { handR: G.handR.matrixWorld.clone(), handL: G.handL.matrixWorld.clone() };
  if (frei.blase) frei.blase.position.set(.02, (km - .1) * M - G.hals.position.y, -.42 * M);
  const n1 = schmelze(nah, 0), f1 = fern ? schmelze(fern, .05) : n1; netz.bind(new T.Skeleton(kn, inv), new T.Matrix4());
  return { nah: n1, fern: f1, frei, wurzel };
}

// ---------- Material: das der Figuren, dazu Leuchtendes, der Waldgeist und der Mantel des Müllers ----------
// Giraffe: Das Maul ist schon modelliert, beim Reden klappt nur der Unterkiefer
function kiefer(m, eigen) {
  const alt = m.onBeforeCompile, uMund = eigen.uMund = { value: new T.Vector2() };
  m.onBeforeCompile = (sh, r) => { alt(sh, r); sh.uniforms.uMund = uMund; sh.vertexShader = "uniform vec2 uMund;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n      transformed.y-=uMund.x*.07*smoothstep(1.76,1.68,aOrt.y-1.05*aOrt.x*aOrt.x)*step(1.5,aOrt.y)*smoothstep(.2,.42,aOrt.z)*step(abs(aOrt.x),.32);"); };
  m.customProgramCacheKey = () => "leute-kiefer";
}
export function stoffDazu(m, eigen, geist, tracht, mund = 0) {
  const alt = m.onBeforeCompile, uGeist = eigen.uGeist = { value: geist ? 1 : 0 }, uTracht = eigen.uTracht = { value: tracht ? 1 : 0 }, uGold = eigen.uGold = { value: 0 }, uMund = eigen.uMund = { value: new T.Vector2(0, mund) };
  m.onBeforeCompile = (sh, r) => {
    alt(sh, r); Object.assign(sh.uniforms, { uGeist, uTracht, uGold, uMund });
    sh.vertexShader = "uniform vec2 uMund;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      if(uMund.y<-1.5)transformed.y+=uMund.x*.15*smoothstep(.36,.82,aOrt.z)*step(abs(aOrt.x),.2)*step(1.1,aOrt.y);
      else if(uMund.y<-.5)transformed.y-=uMund.x*.075*smoothstep(1.632,1.6,aOrt.y)*step(1.5,aOrt.y)*smoothstep(.27,.42,aOrt.z)*step(abs(aOrt.x),.16);
      else if(uMund.x>0.&&aStoff.x<18.)transformed.y-=uMund.x*.055*smoothstep(uMund.y+.02,uMund.y-.07,aOrt.y)*smoothstep(uMund.y-.24,uMund.y-.1,aOrt.y)*smoothstep(.08,.24,aOrt.z)*smoothstep(.26,.1,abs(aOrt.x));   // Kinn geht mit`);
    sh.fragmentShader = sh.fragmentShader.replace("vec3 fC=figurFarbe()*.95;", `vec3 fC;float rG=1.-abs(dot(normalize(vN),normalize(vV))),gM=0.;
      if(uTracht>.5&&vS.x>4.4&&vS.x<5.6&&vR.y>.5){                                     // Nachtblau, nach Quest 38 mit goldenen Sternen
       bool ar=abs(vR.x)>.3&&vR.y>.95;vec2 q=(ar?vec2(abs(vR.x),vR.z*.8+vR.y*.4):vec2(atan(vR.x,-vR.z)*.25,vR.y))/.15;vec2 z=floor(q);q=fract(q)-.5+.22*sin(z.yx*vec2(5.1,7.7));
       float a=atan(q.y,q.x)+z.x*2.+z.y,l=length(q)*(1.-.3*cos(a*5.));gM=(1.-smoothstep(.13,.17,l))*uGold;gM=max(gM,smoothstep(-.012,.0,vS.z)*(1.-smoothstep(.014,.026,vS.z))*step(.5,vS.y)*(.35+.65*uGold));}
      fC=figurFarbe()*.95;
      if(uTracht>.5&&vS.x>4.4&&vS.x<5.6&&vR.y>.5){float h=dot(fC,vec3(.3,.59,.11));fC=mix(vec3(.10,.13,.40),vec3(.34,.42,.92),smoothstep(.25,.95,h))*(.55+.6*h);fC=mix(fC,vec3(1.,.80,.33)*(.55+.6*h),gM);}
      if(uMund.y<-.5){if(uMund.y>-1.5&&uMund.x>.01&&vR.z>.36&&abs(vR.x)<.13)fC=mix(fC,vec3(.45,.1,.14),smoothstep(.022,.012,abs(vR.y-1.616))*smoothstep(0.,.25,uMund.x));}
      else if(uMund.x>.01&&vR.z>.12&&(vS.x<4.6||abs(vS.x-7.)<.5||abs(vS.x-8.)<.5)){vec2 q=(vR.xy-vec2(0.,uMund.y-.012*uMund.x))/vec2(.05+.022*uMund.x,.004+.062*uMund.x);float e=dot(q,q),w=fwidth(e)+.02;fC=mix(fC,mix(vec3(.34,.07,.12),vec3(.93,.42,.46),smoothstep(-.15,-.6,q.y)),1.-smoothstep(1.-w,1.+w,e));}
      if(vS.x>19.5)fC=vA*(1.04+.06*sin(uZeit*4.+vR.x*5.));
      if(uGeist>0.){float pu=.5+.5*sin(uZeit*1.6+vR.y*3.);fC=mix(fC*1.08,vec3(.55,1.,.78),.3+.12*pu)+vec3(.55,1.,.7)*rG*rG*.75;}`)
      .replace("cameraPosition-vV);", "cameraPosition-vV);if(uGeist>0.)gl_FragColor.a=.7+.3*rG*rG;")
      .replace("uniform highp sampler3D uFell;", "uniform float uGeist,uTracht,uGold;uniform vec2 uMund;uniform highp sampler3D uFell;");
  };
  m.customProgramCacheKey = () => "leute";
  if (geist) { m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; }
}

// ---------- Sterne über dem Kopf und Lichtschein: ein Aufruf für alle ----------
const PLATZ = 40;
function schilder(szene) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const ort = new T.InstancedBufferAttribute(new Float32Array(PLATZ * 4), 4), was = new T.InstancedBufferAttribute(new Float32Array(PLATZ * 2), 2); ort.setUsage(T.DynamicDrawUsage); was.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("was", was); g.instanceCount = 0;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uZeit: U.uZeit },
    vertexShader: "attribute vec4 ort;attribute vec2 was;varying vec2 p;varying vec2 a;void main(){p=position.xy;a=was;vec4 v=viewMatrix*vec4(ort.xyz,1.);float s=ort.w;if(was.x<2.5)s*=max(1.,-v.z/15.);v.xy+=position.xy*s;v.z+=.25;gl_Position=projectionMatrix*v;}",
    fragmentShader: /* glsl */`uniform float uZeit;varying vec2 p;varying vec2 a;
     // Weicher fünfzackiger Stern, Ecken gerundet
     float stern(vec2 q,float r,float rf){const vec2 k1=vec2(.809016994,-.587785252),k2=vec2(-.809016994,-.587785252);q.x=abs(q.x);q-=2.*max(dot(k1,q),0.)*k1;q-=2.*max(dot(k2,q),0.)*k2;q.x=abs(q.x);q.y-=r;vec2 ba=rf*vec2(-k1.y,k1.x)-vec2(0.,1.);float h=clamp(dot(q,ba)/dot(ba,ba),0.,r);return length(q-ba*h)*sign(q.y*ba.x-q.x*ba.y);}
     void main(){
      if(a.x>2.5){float l=length(p);float f=pow(max(1.-l,0.),2.4);vec3 c=a.x>3.5?vec3(.45,1.,.72):vec3(1.,.72,.3);gl_FragColor=vec4(c*f*(.5+.06*sin(uZeit*5.+a.y)),0.);return;}
      float sw=.14*sin(uZeit*1.7+a.y*3.);vec2 q=mat2(cos(sw),sin(sw),-sin(sw),cos(sw))*p*1.12;
      float d=stern(q,.60,.52)-.12,w=fwidth(d)*1.1;float innen=1.-smoothstep(-w,w,d),rand=1.-smoothstep(-w,w,d-.075);
      float h=clamp((q.y+.6)/1.3,0.,1.);vec3 c;float al=1.;vec3 tief=vec3(.45,.20,.05);
      float ecke=abs(fract(atan(q.x,q.y)*5./6.2832)-.5)*2.;                             // Facetten von Zacke zu Zacke
      float glanz=1.-smoothstep(.07,.11,length((q-vec2(-.16,.2))*vec2(1.,.75)));float kante=smoothstep(-.2,0.,d);
      if(a.x<.5){c=mix(vec3(1.,.60,.08),vec3(1.,.90,.38),h);c=mix(c,vec3(1.,.97,.68),smoothstep(.1,.45,-d)*.5);c+=(ecke-.5)*.12;c-=kante*vec3(.03,.15,.1);c=mix(c,vec3(1.),glanz*.9);}
      else if(a.x<1.5){float t=q.x*.9+q.y*1.1-uZeit*.55+.25*sin(q.y*4.+uZeit*1.7);c=.64+.42*cos(6.2832*(t*.62+vec3(0.,.33,.67)));c=mix(c,vec3(1.),.12+.75*glanz);c+=.25*smoothstep(.75,1.,sin(q.x*3.-q.y*3.+uZeit*3.2))+(ecke-.5)*.12;tief=vec3(.28,.14,.50);}
      else{float ring=smoothstep(-.15-w,-.15+w,d);c=mix(vec3(1.,.96,.84),vec3(1.,.82,.36),ring);al=mix(.14,1.,ring);tief=vec3(.45,.24,.10);}
      vec3 f=mix(tief,c,innen);float A=rand*mix(.9,al,innen);
      float strahl=.75+.25*cos(atan(p.y,p.x)*8.+uZeit);
      float hof=a.x<1.5?pow(max(1.-length(p),0.),1.4)*strahl*(a.x>.5?.85+.25*sin(uZeit*4.):.6):0.;vec3 hf=a.x<.5?vec3(1.,.78,.3):mix(vec3(1.,.8,1.),.6+.4*cos(6.2832*(atan(p.y,p.x)/6.2832+uZeit*.2+vec3(0.,.33,.67))),.7);
      gl_FragColor=vec4(f*A+hf*hof*(1.-A)*.7,A);if(A+hof<.004)discard;}` });
  const n = new T.Mesh(g, m); n.frustumCulled = false; n.renderOrder = 60; szene.add(n); let k = 0;
  return { netz: n, los() { k = 0; }, setze(x, y, z, s, art, ph) { if (k >= PLATZ) return; ort.setXYZW(k, x, y, z, s); was.setXY(k, art, ph); k++; }, fertig() { g.instanceCount = k; n.visible = k > 0; if (k) { ort.needsUpdate = true; was.needsUpdate = true; } } };
}
// Weiche Schatten unter den Füßen: ein Aufruf für alle
function schatten(szene) {
  const n = 4, PL = 24, p = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(i / n * 2 - 1, 0, j / n * 2 - 1); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); const ort = new T.InstancedBufferAttribute(new Float32Array(PL * 4), 4), kr = new T.InstancedBufferAttribute(new Float32Array(PL * 2), 2); ort.setUsage(T.DynamicDrawUsage); kr.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("kr", kr); g.instanceCount = 0;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U },
    vertexShader: GLSL + "attribute vec4 ort;attribute vec2 kr;varying vec2 p;varying float k;void main(){p=position.xz;k=kr.x;vec3 w=vec3(ort.x+p.x*ort.w,0.,ort.z+p.y*ort.w);w.y=ort.y+.045+(kr.y>.5?0.:hoehe(w.xz)-hoehe(ort.xz));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
    fragmentShader: GLSL + "varying vec2 p;varying float k;void main(){float f=smoothstep(1.,.15,length(p));if(f<.01)discard;gl_FragColor=vec4(uDunkel*.45,f*k);}" });
  const q = new T.Mesh(g, m); q.frustumCulled = false; q.renderOrder = 4; szene.add(q); let k = 0;
  return { netz: q, los() { k = 0; }, setze(x, y, z, r, st, brett) { if (k >= PL) return; ort.setXYZW(k, x, y, z, r); kr.setXY(k, st, brett ? 1 : 0); k++; }, fertig() { g.instanceCount = k; q.visible = k > 0; if (k) { ort.needsUpdate = true; kr.needsUpdate = true; } } };
}
const ZEICHEN = { neu: 0, "neu-klein": 0, bereit: 1, laeuft: 2 };

export function baueLeute(szene, R) {
  let blickZu = null; const alle = new Map(), reihe = [], sterne = schilder(szene), schatt = schatten(szene), Z = haltung(), kopfOrt = new T.Vector3(), START = { x: 0, z: 98 };
  let zeit = 0, frage = 0, feiern = false, F = null; const held = () => R.held || START;
  bus.hoere("quest", () => { frage = 0; });
  // Szenen: Rollen aus regie.js verteilen. Wer in einem späteren Schnitt vorkommt, wird schon jetzt geladen
  bus.hoere("szenenbild", (d) => {
    F = schnitt(d); if (F) { F.t = 0; F.voraus = F.alleSchnitte.map((s) => s.blick); } const wo = F?.regie.platz || {};
    for (const p of reihe) { const o = wo[p.id]; if (o && p.da) { p.weg = { id: p.id, x: F.erster ? p.x : o[0], z: F.erster ? p.z : o[1], nx: o[0], nz: o[1], w: p.w, tempo: 0, still: true, heim: false }; if (!F.erster) p.wIst = atan2(o[0] - F.kamera.x, o[1] - F.kamera.z); } else if (p.weg) p.weg.heim = true; }
  });
  function gang(p, dt) {                                                         // zum Platz der Szene und danach wieder heim
    const g = p.weg; if (g.heim) { const l = (R.quests?.personen?.() || []).find((d) => d.id === p.id); if (!l || F || l.da === false) { p.weg = null; frage = 0; return; } g.nx = l.x; g.nz = l.z; }
    const dx = g.nx - g.x, dz = g.nz - g.z, d = hypot(dx, dz), v = min(d / max(dt, .001), 2.6); if (d < .03) { g.tempo = 0; g.x = g.nx; g.z = g.nz; if (g.heim) { p.weg = null; p.x = g.x; p.z = g.z; p.gr = 1; frage = 0; } return; }
    g.tempo = v; g.x += dx / d * v * dt; g.z += dz / d * v * dt; g.w = atan2(-dx, -dz);
  }
  const ort = new T.Vector3();
  function hin(p) {                                                              // wohin sieht p in dieser Szene?
    if (p.rede) return F.kamera; const s = F.wer && alle.get(F.wer); if (s && s.da && s !== p && F.t > (F.regie.wer?.[p.id] || F.regie.alle ? .9 : .2) && F.t < F.sek + .4 && hypot(s.x - p.x, s.z - p.z) < 25) return ort.set(s.x, 0, s.z);
    return p.spiel === "tanzt" || p.spiel === "winkt" && F.was === "jensfant-winkt" || hypot(F.blick.x - p.x, F.blick.z - p.z) < 1.5 ? F.kamera : F.blick;
  }
  function neu(d) {
    const n = alle.size, w = d.w ?? PI, p = { id: d.id, figur: d.figur, art: ART[PERSON[d.id] ? d.id : d.figur] || SONST, mass: PERSON[d.id]?.mass || 1, x: d.x, z: d.z, y: boden(d.x, d.z), w, wIst: w, da: false, ab: 999, zeichen: null, wach: false, muede: 1, rede: false, schwung: 0, blase: 0, t: n * 3.7, ph: n * .9, gr: 0, zu: 0, lidt: 2 + n % 4, G: null, h: null, laedt: null, gestellt: false, geht: null, lauf: 0, schritt: 0, nr: n, spiel: null, sp: 0, mund: 0, offen: 0, weg: null };
    alle.set(p.id, p); reihe.push(p); return p;
  }
  function personen() {                                                          // Stand vom Questlauf holen, zweimal je Sekunde
    const l = R.quests?.personen?.() || []; for (const p of reihe) p.gesehen = false;
    for (const d of l) { if (!d.figur) continue;
      const p = alle.get(d.id) || neu(d), w = d.w ?? PI; p.gesehen = true;
      if (p.rede && p.da && !blickZu) { const h = held(); if (hypot(d.x - h.x, d.z - h.z) > hypot(p.x - h.x, p.z - h.z) + 4) continue; }   // mitten im Gespräch geht niemand fort
      if (p.geht) { p.da = true; p.fort = true; p.zeichen = R.quests.zeichen?.(d.id) || null; continue; }   // unterwegs: Ort kommt je Bild aus begleiter()
      p.da = d.da !== false; if (p.x !== d.x || p.z !== d.z) { if (hypot(p.x - d.x, p.z - d.z) > 1.5) { p.gr = 0; p.wIst = w; } p.x = d.x; p.z = d.z; p.y = boden(p.x, p.z); } p.w = w; const hier = PERSONEN[p.id]; p.fort = !!hier && hypot(hier.x - p.x, hier.z - p.z) > 1; p.zeichen = R.quests.zeichen?.(d.id) || null;
      if (p.figur === "koala") { const s = R.quests.status?.(6); p.wach = s === "fertig" || s === "bereit"; } if (p.figur === "mueller") p.froh = R.quests.status?.(38) === "fertig";
    }
    for (const p of reihe) if (!p.gesehen) p.da = false;
  }
  const baue = (p) => p.laedt ||= (async () => {
    await lade(p.figur); const G = p.figur === "giraffe" ? froebelinchen(null, null, fell()) : freund(p.figur, null, fell()), n = G.netz, a = ausstatten(G, p.figur, p.id); G.kopfhoehe *= p.mass; G.scheitel *= p.mass;
    if (p.figur === "giraffe") kiefer(n.material, G.eigen); else stoffDazu(n.material, G.eigen, p.art.geist, p.figur === "mueller", MUND[p.figur] ?? (G.hals ? 1.5 : 1.4));
    n.geometry = a.nah; n.boundingSphere = new T.Sphere(new T.Vector3(0, 1.2, 0), 3.4); n.frustumCulled = true; n.castShadow = false; n.raycast = () => {}; p.nahNetz = a.nah; p.fernNetz = a.fern; p.frei = a.frei; p.wurzel = a.wurzel; p.h = haltung(); grund(p.h, p.art);
    if (p.art.geist) {                                                           // erst nur Tiefe, dann durchscheinend: man sieht keine inneren Teile
      const tiefe = n.material.clone(); tiefe.colorWrite = false; const v = p.vor = new T.SkinnedMesh(a.nah, tiefe); v.bind(n.skeleton, new T.Matrix4()); v.boundingSphere = n.boundingSphere; v.renderOrder = 39; n.renderOrder = 40; n.material.depthWrite = false; G.gruppe.add(v);
    }
    if (p.figur === "marlena") p.bienen = [0, 1, 2, 3, 4].map((i) => p.frei["biene" + i]); if (p.figur === "pip") p.blaetter = [0, 1, 2, 3, 4].map((i) => p.frei["blatt" + i]);
    p.wurzel.visible = false; szene.add(p.wurzel); p.G = G;
  })();
  function bewege(p, dt, he) {
    const a = p.fort && p.art.fest ? SONST : p.art, z = Z, h = p.h, G = p.G, t = p.t; if (p.figur === "mueller") { p.muede += klemme((p.froh ? 0 : 1) - p.muede, -dt * .5, dt * .5); G.eigen.uGold.value = 1 - p.muede; } grund(z, a); a.leer(z, t, p);
    const blickt = (p.ab < 5.5 || p.rede || F && p.imBild) && (F || !feiern) && (p.figur !== "koala" || p.wach || p.rede), zum = atan2(p.x - he.x, p.z - he.z);
    // Der Körper dreht sich zum Helden; wer an etwas festhängt, dreht nur den Kopf
    const g = p.geht && !(p.weg && p.geht.tempo < .05) ? p.geht : null; if (g) {                                                    // begleitet den Helden: laufen, oder warten und winken
      p.lauf += (min(1, g.tempo / 2.5) - p.lauf) * min(1, dt * 8); p.schritt += dt * (3 + g.tempo * 1.7) * (g.tempo > .05 ? 1 : 0); const s = sin(p.schritt), l = p.lauf; z.bR = .75 * s * l; z.bL = -z.bR; z.kR = -.8 * max(0, -cos(p.schritt)) * l; z.kL = -.8 * max(0, cos(p.schritt)) * l; z.rax += (-.7 * s - z.rax) * l; z.lax += (.7 * s - z.lax) * l; z.rx -= .08 * l; z.y += .07 * abs(cos(p.schritt)) * l; z.rz += .05 * s * l;
      if (g.wartet) { z.rax = 2.7; z.raz = .25 + .35 * sin(t * 9); z.rh = .25; z.y += .05 * abs(sin(t * 4.5)); z.froh = .8; }
    }
    let ziel = g && !g.wartet ? g.w : p.w; if ((g ? g.wartet : blickt) && a.fest !== 1) ziel = a.fest ? p.w + klemme(wickel(zum - p.w), -a.fest, a.fest) : zum; if (F && p.imBild && !g && a.fest !== 1) { const kam = atan2(p.x - F.kamera.x, p.z - F.kamera.z); ziel = kam + klemme(wickel(ziel - kam), -1.1, 1.1); }   // wie auf der Bühne: nie ganz mit dem Rücken zur Kamera
    const dw = wickel(ziel - p.wIst); p.wIst += klemme(dw * min(1, dt * 5), -dt * 4.5, dt * 4.5);
    p.zu += (((g ? g.wartet : blickt) ? 1 : 0) - p.zu) * (1 - exp(-dt * 5));
    if (p.zu > .01) { const kw = klemme(wickel(zum - p.wIst), -(a.dreh || .8), a.dreh || .8); z.ky += (kw - z.ky) * p.zu; z.ry *= 1 - p.zu; z.kx += (.04 - z.kx) * p.zu * .7; }
    if (p.rede) {                                                                // Reden: Kopf wippt, die Hände erzählen mit
      const s = sin(t * 7.3) * .5 + sin(t * 4.1) * .5; z.kx += .075 * s; z.kz += .07 * sin(t * 2.9); z.y += .012 * abs(sin(t * 7.3)); if (!a.fest) { z.lax += .22 + .3 * sin(t * 3.3); z.lh += .2 * sin(t * 4.7 + 1); z.rax += .12 * sin(t * 3.7 + 2); } z.froh += .15 + .2 * s; if (p.figur === "koala" && !p.wach) z.lid = .4;
    }
    const tut = F && p.imBild ? F.regie.wer?.[p.id] || F.regie.alle || null : null; if (tut) p.spiel = SPIEL[tut] ? tut : null; p.sp += ((tut && !(p.geht && p.geht.tempo > .05) ? 1 : 0) - p.sp) * (1 - exp(-dt * 7)); let auf = 0;
    if (p.sp > .02 && p.spiel) { const red = p.rede && F && F.t < F.sek && (p.spiel === "tanzt" || p.spiel === "staunt" || p.spiel === "klatscht") ? .45 : 1; auf = SPIEL[p.spiel](z, t, p.sp * red, F ? F.t : 9, p) * p.sp; }
    // Beim Sprechen geht der Mund in Silben, mit kleinen Atempausen; in Szenen, bis die Blase gelesen ist
    if (p.rede && !(F && F.t > F.sek) && !(p.spiel === "gaehnt" && F?.t < 1.4)) auf = stufe(-.75, -.35, sin(t * 2.1 + p.ph)) * (.18 + .82 * abs(sin(t * 8.7) * .6 + sin(t * 13.3 + 1) * .4)); p.offen += (auf - p.offen) * (1 - exp(-dt * 22));
    if (G.eigen.uMund) G.eigen.uMund.value.x = MUND[p.figur] === 0 || p.offen < .02 ? 0 : min(1, p.offen);
    if (feiern && !F) {
      const s = abs(sin(t * 5.2 + p.ph)); z.kx = .16; z.froh = 1; z.lid = 1;
      if (a.fest !== 1) { z.y += .26 * s; z.rax += (2.5 - z.rax) * .85; z.lax += (2.5 - z.lax) * .85; z.rh *= .3; z.lh *= .3; z.raz = .25 + .25 * sin(t * 10.4); z.laz = .25 - .25 * sin(t * 10.4); if (!a.beine) { z.kR = z.kL = -.5 * (1 - s); z.bR = z.bL = .4 * (1 - s); } }
    }
    p.lidt -= dt; if (p.lidt < 0) p.lidt = 2.2 + 2.6 * abs(sin(t * 7.7)); if (p.lidt < .14) z.lid = .12;
    const k = 1 - exp(-dt * 13); for (const n of KANAL) h[n] += (z[n] - h[n]) * (n === "lid" ? min(1, k * 2) : k); stelle(G, h);
    G.augen[0].scale.y = klemme(h.lid, .12, 1.25); if (G.eigen.uFroh) G.eigen.uFroh.value = klemme(h.froh, 0, 1);
    const f = p.frei; if (f.pendel) { f.pendel.rotation.x = p.fort ? 0 : p.schwung; f.schaukel.scale.setScalar(p.fort ? .001 : 1); } if (f.gestell) f.gestell.scale.setScalar(p.fort ? .001 : 1); if (f.blase) f.blase.scale.setScalar(p.wach || p.rede || feiern ? .001 : max(.05, p.blase));
    if (p.bienen) for (let i = 0; i < 5; i++) { const b = p.bienen[i], w = t * (1.1 + i * .17) + i * 1.9, r = .68 + .2 * sin(t * .7 + i * 2); b.position.set(cos(w) * r, 1.35 + .38 * sin(t * 1.3 + i * 1.7) + .03 * sin(t * 17 + i), sin(w) * r); b.rotation.set(0, PI - w, .3 * sin(t * 23 + i)); }
    if (p.blaetter) for (let i = 0; i < 5; i++) { const b = p.blaetter[i], w = -t * .8 + i * 1.257; b.position.set(cos(w) * .85, 1.35 + .35 * sin(t * .9 + i * 1.3), sin(w) * .85); b.rotation.set(.5 * sin(t + i), -w, t * 1.3 + i); }
  }
  const nachAb = (a, b) => a.ab - b.ab;
  function update(dt) {
    zeit += dt; frage -= dt; if (frage <= 0) { frage = .5; personen(); }
    const he = held(), beg = R.quests?.begleiter?.() || null; for (const p of reihe) p.geht = null; if (F) F.t += dt;
    if (beg) { const p = alle.get(beg.id); if (p) { p.geht = beg; p.da = p.fort = true; p.x = beg.x; p.z = beg.z; const y = boden(p.x, p.z); p.y = abs(y - p.y) > 1.5 ? y : p.y + (y - p.y) * min(1, dt * 14); } }
    for (const p of reihe) if (p.weg && !(beg && p.geht === beg)) gang(p, dt); for (const p of reihe) if (p.weg && p.geht === null) { const g = p.weg; p.geht = g; p.fort = true; p.x = g.x; p.z = g.z; p.y = boden(p.x, p.z); }
    if (F && F.t > .1) for (const o of F.voraus) for (const p of reihe) if (p.da && !p.laedt && hypot(o.x - p.x, o.z - p.z) < 16 && !reihe.some((q) => q.laedt && !q.G)) baue(p);
    for (const p of reihe) { p.ab = p.da ? hypot(he.x - p.x, he.z - p.z) : 999; p.imBild = false; if (F && p.da) { const n = min(hypot(F.blick.x - p.x, F.blick.z - p.z), hypot(F.kamera.x - p.x, F.kamera.z - p.z)); p.imBild = n < 28 || p.id === F.wer; p.ab = min(p.ab, n); if (n < 45) continue; } if (p.ab < LADEN && !p.laedt) baue(p); } reihe.sort(nachAb);
    sterne.los(); schatt.los();
    for (let i = 0; i < reihe.length; i++) {
      const p = reihe[i]; if (!p.G) continue; const sicht = p.ab < SICHT; p.wurzel.visible = sicht; if (!sicht) { p.gr = p.da ? 1 : 0; continue; }
      p.gr = min(1, p.gr + dt * 2.5); p.t += dt; if (i < BEWEGT || feiern || p.imBild || p.sp > .02 || !p.gestellt || p.rede || p.geht) { bewege(p, p.gestellt ? dt : 1, F && p.imBild ? hin(p) : p.rede && blickZu || he); p.gestellt = true; }
      const n = p.G.netz, g = p.rede || (p.ab < NAH && i < (F ? NAHZAHL >> 1 : feiern ? 1 : NAHZAHL)) ? p.nahNetz : p.ab < (NAHZAHL < 4 ? NAH : WEIT) || p.rede ? p.fernNetz : grob(p.fernNetz, .08); if (n.geometry !== g) { n.geometry = g; if (p.vor) p.vor.geometry = g; }
      const s = max(.001, stufe(0, 1, p.gr) * (1 + .12 * sin(p.gr * PI)) * stufe(SICHT, SICHT - 3, p.ab)), geist = p.art.geist, hebt = geist ? p.h.y : 0; p.wurzel.position.set(p.x, p.y, p.z); p.wurzel.rotation.y = p.wIst; p.wurzel.scale.setScalar(s * p.mass);
      schatt.setze(p.x, p.y, p.z, (p.figur === "affe" && !p.fort ? 1.3 : .85) * p.G.mass * p.mass, (geist ? .22 : .5) * s, steg(p.x, p.z) > -90);
      if (geist) sterne.setze(p.x, p.y + 1.1 + hebt, p.z - .2, 1.9 * s, 4, 0); if ((p.figur === "igel" && p.id !== "tilda") || p.figur === "otter") { v3.set(0, -.42 * p.G.mass, -.1).applyMatrix4(p.G.handR.matrixWorld); sterne.setze(v3.x, v3.y - .12, v3.z, 1.05 * s, 3, 2); }
      const art = ZEICHEN[p.zeichen], gr = p.zeichen === "neu-klein" ? .27 * stufe(22, 17, p.ab) : .42; if (art !== undefined && !p.rede && gr > .01) sterne.setze(p.x, p.y + p.G.scheitel - (.42 - gr) - (p.fort && p.figur === "affe" ? 1.05 * p.G.mass : 0) + .5 + hebt + .07 * sin(zeit * 2.4 + p.ph), p.z, gr * s, art, p.ph);
    }
    sterne.fertig(); schatt.fertig();
  }
  personen();
  return {
    update,
    // zu = {x,z}: spricht dorthin statt zum Helden (Szenen blicken zur Kamera)
    rede(id, an, zu = null) { blickZu = an ? zu : null; const p = alle.get(id); if (!p) return; p.rede = !!an; personen(); if (!F) { const h = held(); bus.sende("zuhoeren", { an: !!an && hypot(p.x - h.x, p.z - h.z) < 14, x: p.x, z: p.z }); } },
    fest(an) { feiern = !!an; },
    // Punkt zwischen den Augen, ruhig, ohne Wippen; derselbe Vektor wird wiederverwendet
    kopf(id) { const p = alle.get(id); return p ? kopfOrt.set(p.x, p.y + (p.G ? p.G.kopfhoehe : 1.5) + (p.art.geist ? .42 : 0), p.z) : null; },
    // Lädt und baut, was um den Helden steht; vor dem Start abwarten, dann ruckelt das Dorf nicht
    knapp(an) { NAHZAHL = an ? 2 : 4; },                                          // volles Bild: nur die zwei Nächsten in voller Feinheit
    bereit(r = LADEN) { const h = held(); personen(); return Promise.all(reihe.filter((p) => p.da && hypot(h.x - p.x, h.z - p.z) < r).map(baue)); },
    personen: alle,
  };
}

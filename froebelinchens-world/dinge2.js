// Die Dinge von Überberg für dinge-bild.js: Formen (dinge2) und Bewegungen (lebe2). Bekommt die Helfer von dort.
import { T, farbe } from "./kern.js";
import { ART, HOLZ, HOLZ2 } from "./bau.js";
const PI = Math.PI, { sin, cos, abs, min, max, exp } = Math;
const c3 = (h) => { const c = farbe(h); return [c.r, c.g, c.b]; };
const ROT = c3("#ff5a6e"), GOLDEN = c3("#ffc83d"), HELL = [1, .97, .88], VIOLETT = c3("#a98bff"), HIMMEL = c3("#7fdcff"), ROSA = c3("#ff8fd0"), GRUENLICHT = c3("#8df08a");
const FUNKELFARBEN = [ROT, GOLDEN, HIMMEL, ROSA, GRUENLICHT, VIOLETT];
/** Alles, was wie eine Blume mitgenommen wird und dem Held in die Tasche fliegt */
export const PFLUECK2 = { obst: 1, roter_apfel: 1, waermflasche: 1, glas_abend: 1, glas_leer: 1 };
/** Dinge auf Tischen: Höhe über dem Boden */
export const AUF_TISCH = { "u-glas-oeffnen": .85, "u-altes-glas": .85, "u-glas-hagebutte": .85, "u-gedeck-1": .85, "u-gedeck-2": .85, "u-gedeck-3": .85, "u-gedeck-4": .85, "u-gedeck-5": .85, "u-gedeck-6": .85 };
/** Welche Form ein Ding aus den Daten bekommt */
export const form2 = (d) => d.art === "wunschglas" ? d.d?.oeffnet ? "wunschglas" : d.was === "glas_hagebutte" ? "glas_leer" : "glas_abend" : d.art === "bildglas" ? "bildglas" + (d.d?.bild || 1) : d.art;
/** Farbe des Inhalts und der Funken; Alphörner nach Ton, Papageien nach Nummer */
export const farbe2 = (d, PIGMENTE) => d.d?.oeffnet === "himmel" ? "#59c8ff" : d.d?.oeffnet ? "#ff8a4a" : d.art === "alphorn" ? PIGMENTE[(d.d?.ton ?? 0) % 4] : d.art === "papagei" ? ["#ff4a4a", "#2f9cf0", "#38c060"][((d.d?.nr ?? 1) - 1) % 3] : null;

export function dinge2({ brett, blatt, truhe, TON, GOLD, GRUEN, GRUEN2, BUNT }) {
  const LEUCHT = { art: ART.licht, glut: 1, unten: false }, BILD = { art: ART.stoff, glut: .45, unten: false };
  // ---------- Einmachglas: Höhe .8, Halbmesser .3. Den Glasmantel zeichnet ein Lichtblättchen (Art 6) ----------
  const LINIE = "#d8f4ff";
  const sockel = (B) => { B.dreh([[0, 0], [.24, 0], [.285, .02], [.3, .06], [.28, .075], [0, .06]], LINIE, { n: 24, glut: .12, unten: false }); B.dreh([[.215, .62], [.245, .635], [.25, .66], [.22, .68], [.2, .67]], LINIE, { n: 24, glut: .15, unten: false }); };
  const etikett = (B, f) => {
    const bogen = (b, y0, y1, r, f, o) => B.flaeche((u, v) => { const w = (u - .5) * b; return [sin(w) * r, y0 + (y1 - y0) * v, cos(w) * r]; }, 6, 1, f, { unten: false, ...o });
    bogen(1.5, .2, .46, .309, f, { art: ART.stoff }); bogen(1.36, .222, .438, .313, "#fff6df", { art: ART.stoff }); for (const [y, b] of [[.36, .9], [.29, .6]]) bogen(b, y, y + .024, .317, "#8a5bd0", {});
  };
  const deckel = (f, f2) => (B) => {                                                // Ursprung in der Mitte der Unterkante
    B.dreh([[0, 0], [.235, 0], [.262, .012], [.262, .1], [.245, .122], [.2, .13], [0, .125]], f, { n: 26, unten: false }); for (const y of [.03, .085]) B.ring(.263, .012, f2, { y, rx: PI / 2, n: 24, nr: 4, unten: false });
    B.dreh([[.17, .131], [.175, .139], [0, .142]], f2, { n: 20, unten: false }); for (const s of [-1, 1]) B.kugel(.052, f, { x: s * .035, y: .145, z: -.02, sy: .3, n: 8, unten: false }); B.dreh([[.072, 0], [0, .1]], f, { y: .15, z: .012, rx: PI / 2, sz: .14, n: 8, unten: false });
  };
  const fuellung = (h, oben) => (B) => { const o = { n: 22, glut: .3, unten: false }, q = [[0, 0], [.24, 0], [.268, .04], [.268, h * .5]]; B.dreh(q, TON, o); B.dreh([[.268, h * .5], [.268, h * .72]], "#ff6f9a", { ...o, f2: oben }); B.dreh([[.268, h * .72], [.268, h - .03], [.25, h], [.12, h + .012], [0, h + .006]], oben, o); };   // Schichten wie ein Abendhimmel
  function stern(B, r, f, o = {}) {
    const p = [], ix = []; for (const s of [1, -1]) { const m = p.length / 3; p.push(0, 0, s * r * .3); for (let i = 0; i < 10; i++) { const w = i / 10 * PI * 2, q = i % 2 ? r * .48 : r; p.push(sin(w) * q, cos(w) * q, 0); } for (let i = 0; i < 10; i++) ix.push(m, m + 1 + (s > 0 ? (i + 1) % 10 : i), m + 1 + (s > 0 ? i : (i + 1) % 10)); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return B.dazu(g, f, { ...LEUCHT, ...o });
  }
  const wunsch = (B) => { stern(B, .15, "#fff0a0"); for (let i = 0; i < 5; i++) { const w = i * 1.257; stern(B, .05, BUNT[i], { x: cos(w) * .2, y: sin(w * 2) * .05, z: sin(w) * .2 }); } };
  const glas = (inhalt, f, f2, ton, { ohne, ...o } = {}) => ({ an: [[0, 0, 0], [0, .06, 0], [0, .68, 0], [0, .36, 0]].slice(0, ohne ? 3 : 4), nah: 60, sch: .5, hoch: .75, weite: .8, ton, teile: [(B) => { sockel(B); etikett(B, f); }, inhalt, deckel(f, f2), ...(ohne ? [] : [wunsch])], ...o });
  // ---------- Bilderglas auf Steinsockel, darin leuchtende Figürchen ----------
  const podest = (B) => {
    B.dreh([[.62, -.35], [.6, .08], [.5, .14], [.44, .2], [.4, .72], [.5, .82], [.52, .92], [.46, .95], [0, .95]], "#e8b98a", { n: 14, art: ART.stein }); B.ring(.43, .035, GOLD, { y: .3, rx: PI / 2, n: 18, nr: 4, unten: false });
    for (let i = 0; i < 7; i++) blatt(B, .22, .06, .5, 1.6, GRUEN, { f2: GRUEN2, x: cos(i * .9) * .55, z: sin(i * .9) * .55, ry: PI / 2 - i * .9, art: ART.laub, nu: 1, nv: 2 }); for (let i = 0; i < 4; i++) B.kugel(.05, BUNT[i], { x: cos(i * 1.5 + .6) * .6, y: .12, z: sin(i * 1.5 + .6) * .6, n: 6, unten: false });
  };
  const leutchen = (B, x, y, s, f, z = 0) => { B.dreh([[0, 0], [.055, 0], [.045, .06], [.025, .12], [0, .13]], f, { ...BILD, x, y, z, s, n: 7 }); B.kugel(.034 * s, "#ffe0c0", { ...BILD, x, z, y: y + .15 * s, n: 7 }); };
  const BILDER = [
    (B) => { for (const y of [.12, .17, .22]) B.box(.36, .03, .03, "#ffb060", { ...BILD, y, z: -.03, rund: .01 }); B.box(.36, .025, .13, "#ff9a4a", { ...BILD, y: .1, z: .03, rund: .01 }); for (const s of [-1, 1]) B.box(.03, .11, .1, "#c86a3a", { ...BILD, x: s * .14, z: .02, rund: .01 }); B.kugel(.07, "#ff7a90", { ...BILD, x: .1, y: .38, z: -.08, n: 9 }); },
    (B) => { leutchen(B, 0, .02, 1.5, "#ff7090"); B.kugel(.04, "#f4f0ff", { ...BILD, y: .3, z: -.02, n: 7 }); for (const s of [-1, 1]) { B.rad(.028, .028, .06, "#ffe070", { ...BILD, x: s * .1, y: .1, n: 7 }); B.box(.09, .08, .08, "#ffb060", { ...BILD, x: s * .19, y: .02, z: -.06, rund: .01 }); B.dreh([[.08, 0], [0, .08]], "#ff7a5a", { ...BILD, x: s * .19, y: .1, z: -.06, n: 4 }); } },
    (B) => { for (let i = 0; i < 4; i++) leutchen(B, -.17 + i * .085, .06 + .025 * (i % 2), .95, BUNT[i], -.02); leutchen(B, .19, .02, 1.05, "#c0a0ff", .05); for (let i = 0; i < 5; i++) B.kugel(.02, BUNT[(i + 2) % 6], { ...BILD, x: -.17 + i * .085, y: .34 + .03 * abs(i - 2), n: 6 }); B.rad(.02, .02, .045, "#8adcff", { ...BILD, x: .13, y: .02, z: .1, n: 6 }); }];
  const bildglas = (i) => ({ an: [[0, 0, 0], [0, 1.02, 0], [0, 1.63, 0], [0, 1.03, 0]], nah: 48, sch: .8, hoch: 1.5, weite: .9, glasY: .95, ton: "#ffc46a", teile: [
    (B) => { podest(B); B.hin(0, .95, 0, 0, 1, sockel); B.box(.34, .15, .03, "#fff6df", { y: .5, z: .42, rx: -.05, rund: .02, unten: false }); B.box(.18, .02, .01, "#8a5bd0", { y: .575, z: .44, rund: .004, unten: false }); },
    (B) => B.dreh([[0, 0], [.24, 0], [.26, .03], [.24, .05], [0, .055]], "#ffb84a", { ...LEUCHT, n: 20, glut: .7 }), deckel("#8a6cf0", "#ffd76a"), BILDER[i]] });

  const apfel = (B, r, f, o = {}) => B.dreh([[0, -.8], [.35, -.92], [.75, -.55], [1, .05], [.88, .55], [.45, .8], [.12, .68], [0, .55]].map(([a, b]) => [a * r, b * r]), f, { n: 14, unten: false, ...o });
  const zahnrad = (B, r) => { for (let i = 0; i < 10; i++) brett(B, r * .34, r * .3, .06, GOLD, { x: sin(i * .628) * r, y: cos(i * .628) * r, mitte: 1, rz: -i * .628, art: 0, unten: false }); };
  const FELL = "#c98a52", BAUCH = "#ffe2b8", STROH = "#f4c855", STROH2 = "#ffe49a", JACKE = "#3f7fe0";
  return {
    wunschglas: glas(fuellung(.4, "#ffcf5a"), "#ef4a5e", "#ffe6b0", "#ffb45c"),
    glas_abend: glas(fuellung(.44, "#8a5cf0"), "#7a50d8", "#ffd76a", "#ff9a5c", { flug: [0, 1, 2, 3] }),
    glas_leer: glas((B) => { for (let i = 0; i < 3; i++) B.kugel(.022, "#ff5a5a", { x: .1 * cos(i * 2.1), y: .025, z: .1 * sin(i * 2.1), n: 6, unten: false }); }, "#ef4a4a", "#ffe6b0", "#ff8a8a", { flug: [0, 1, 2], ohne: 1 }),
    bildglas1: bildglas(0), bildglas2: bildglas(1), bildglas3: bildglas(2),
    waermflasche: { an: [[0, .34, 0]], nah: 48, sch: .6, hoch: .8, gr: 1.15, flug: [0], ton: "#ff6a5a", teile: [(B) => {
      const c = cos(.5), s5 = sin(.5), P = (y, z) => [y * c + z * s5, z * c - y * s5], o = { unten: false };
      B.flaeche((u, h) => { const w = u * PI * 2, k = max(0, min(1, (h - .72) / .16)), b = (.3 - .235 * (1 - cos(PI * k)) / 2) * min(1, .55 + h * 5), t = h < .72 ? .13 * (.25 + .75 * sin(PI * min(1, .1 + h * 1.05))) : .06; const [y, z] = P((h - .42) * 1.08, -sin(w) * t); return [cos(w) * b, y, z]; }, 16, 12, "#ff4438", { ...o, glut: .12, f2: "#ff7a5a" });
      let [y, z] = P(.6, 0); B.rad(.1, .1, .1, "#ffe0a0", { ...o, y, z, rx: -.5, mitte: 1, n: 12 }); [y, z] = P(.47, 0); B.ring(.085, .035, "#ffc436", { ...o, y, z, rx: PI / 2 - .5, n: 14 });
      [y, z] = P(0, .125); for (const s of [-1, 1]) B.kugel(.075, "#ffe6c0", { ...o, x: s * .045, y, z, sz: .3, n: 9 }); [y, z] = P(-.025, .125); B.dreh([[.105, 0], [.06, -.09], [0, -.15]], "#ffe6c0", { ...o, y, z, rx: -.5, sz: .25, n: 9 });
      for (const s of [-1, 1]) B.rohr([-.3, -.1, .1, .24].map((a) => [s * .2, ...P(a, .085)]), .012, "#ffd0a0", { ...o, n: 4, l: 6 }); }] },
    obst: { an: [[0, 0, 0], [0, 0, 0]], nah: 46, sch: .6, hoch: .5, flug: [1], ton: "#ff6a4a", teile: [
      (B) => { for (let i = 0; i < 9; i++) blatt(B, .22 + .08 * (i % 3), .08, .8, 1.7, ["#ffb93c", "#ff7a3a", "#e8d04a"][i % 3], { ry: i * .7, y: .02, nu: 2, nv: 3, art: ART.laub }); },
      (B) => { for (const [x, z, f, ry, rz] of [[-.2, .02, "#ff3f3f", 1.5, .3], [.2, .1, "#ffb02e", -1.2, -.6], [.03, -.22, "#e83a4a", .6, 1]]) B.hin(x, .2, z, ry, 1, (B) => { apfel(B, .2, f, { rz, f2: "#ff7a3a" }); B.rad(.014, .012, .12, HOLZ2, { x: -sin(rz) * .12, y: cos(rz) * .12, rz, n: 4, unten: false }); blatt(B, .15, .05, .9, 1.3, "#6cc23f", { x: -sin(rz) * .16, y: cos(rz) * .16, nu: 1, nv: 2 }); }); }] },
    // Hängt am Ast über dem Platz
    roter_apfel: { an: [[0, 2.12, .6]], nah: 60, sch: .4, hoch: 1.9, vor: .6, weite: .8, flug: [0], ton: "#ff5a4a", teile: [(B) => { B.rohr([[0, .02, 0], [.02, -.08, 0], [0, -.16, 0]], .018, HOLZ2, { n: 5, l: 4, unten: false }); apfel(B, .27, "#ff2f3a", { y: -.34, f2: "#ff5a3a", glut: .3, n: 20 }); blatt(B, .26, .085, 1.1, 1.7, "#7ed04a", { y: -.1, ry: 1 }); blatt(B, .2, .07, 1.1, 1.8, "#5fb83a", { y: -.09, ry: -1.7, nv: 3 }); B.kugel(.05, "#ffe0d8", { ...LEUCHT, x: -.13, y: -.24, z: .19, sz: .3, sy: 1.5, rz: -.3, ry: -.6, n: 8 }); }] },
    scheuche: { an: [[0, 0, 0], [0, .75, 0], [0, 1.72, 0], [-.3, 1.5, 0], [.3, 1.5, 0]], nah: 75, sch: 1.1, hoch: 1.7, weite: 1.1, ton: "#ffd56a", teile: [
      (B) => { B.rad(.1, .085, 1.5, HOLZ2, { y: -.25, n: 8, art: ART.holz }); for (let i = 0; i < 12; i++) blatt(B, .42, .04, .5, 1.5, i % 2 ? STROH : STROH2, { ry: i * .524, nu: 1, nv: 3 }); for (const [x, z, r] of [[.62, .3, .26], [-.6, .42, .2]]) { for (let i = 0; i < 7; i++) B.kugel(r * .62, i % 2 ? "#ff9a2e" : "#ff8420", { x: x + cos(i * .898) * r * .5, z: z + sin(i * .898) * r * .5, y: r * .68, sy: 1.15, n: 8, unten: false }); B.rad(.035, .025, .14, "#5a9a3a", { x, z, y: r * 1.25, rz: .3, n: 5, unten: false }); } },
      (B) => { B.dreh([[0, 0], [.42, -.08], [.4, .12], [.33, .5], [.3, .82], [.14, .96], [0, .98]], JACKE, { n: 14, sz: .8, art: ART.stoff, unten: false }); for (let i = 0; i < 14; i++) blatt(B, .3, .035, 2.7, 2.2, i % 2 ? STROH : STROH2, { x: cos(i * .449) * .3, z: sin(i * .449) * .24, ry: PI / 2 - i * .449, nu: 1, nv: 2 }); for (const y of [.25, .45, .65]) B.kugel(.04, GOLD, { y, z: .33 - y * .1, sz: .5, n: 8, unten: false });
        for (const [x, y, f, w] of [[-.2, .28, "#ff8a4a", .2], [-.17, .58, "#ff6f90", -.3], [.2, .16, "#ffd04a", .1]]) B.box(.17, .17, .02, f, { mitte: 1, x, y, z: .285 - y * .08, ry: x * 1.3, rz: w, rund: .008, art: ART.stoff, unten: false }); B.ring(.2, .075, "#ff4f5e", { y: .93, rx: PI / 2, n: 14, art: ART.stoff, unten: false }); B.box(.13, .42, .04, "#ff4f5e", { x: .13, y: .5, z: .28, rz: -.1, rund: .02, art: ART.stoff, unten: false }); },
      (B) => { B.kugel(.34, "#f9dfa6", { y: .26, sy: .98, n: 16, art: ART.stoff, unten: false }); for (const s of [-1, 1]) { B.kugel(.06, "#2b2240", { x: s * .13, y: .3, z: .3, sz: .45, n: 9, unten: false }).kugel(.02, "#ffffff", { ...LEUCHT, x: s * .13 + .02, y: .325, z: .33, n: 5 }); B.kugel(.06, "#ff9a7a", { x: s * .22, y: .18, z: .24, sz: .4, n: 8, unten: false }); for (let i = 0; i < 5; i++) blatt(B, .26, .03, 1.6 + .2 * i, 2.2, i % 2 ? STROH : STROH2, { x: s * .22, y: .42, ry: s * (.6 + i * .35), nu: 1, nv: 2 }); }
        B.dreh([[.055, 0], [0, .24]], "#ff8420", { y: .235, z: .32, rx: PI / 2, n: 8, unten: false }); B.rohr([[-.16, .13, .285], [-.06, .075, .325], [.06, .075, .325], [.16, .13, .285]], .016, "#a8442e", { n: 4, l: 7, unten: false }); for (let i = 0; i < 4; i++) B.box(.012, .05, .012, "#a8442e", { mitte: 1, x: -.1 + i * .066, y: .09, z: .322, rund: .003, unten: false });
        B.dreh([[.6, 0], [.62, .03], [.34, .09], [.29, .3], [.2, .5], [.06, .6], [0, .6]], "#c8642e", { y: .44, rz: -.1, n: 16, art: ART.stoff, f2: "#e08a3a", unten: false }).ring(.325, .045, "#ffc436", { y: .55, x: .01, rz: -.1, rx: PI / 2, n: 16, unten: false }); for (let i = 0; i < 5; i++) blatt(B, .2, .09, .1, .5, "#ff5f8a", { x: .2, y: .6, z: .3, rz: i * 1.257, nv: 2 }); },
      ...[-1, 1].map((s) => (B) => { B.rad(.12, .15, .56, JACKE, { mitte: 1, x: s * .27, rz: s * -PI / 2, n: 9, art: ART.stoff, unten: false }); B.ring(.15, .04, "#ffc436", { x: s * .54, ry: PI / 2, n: 10, unten: false }); for (let i = 0; i < 8; i++) blatt(B, .3, .04, .25, .6, i % 2 ? STROH : STROH2, { x: s * .52, rz: s * -PI / 2, ry: i * .785, nu: 1, nv: 2 });
        if (s > 0) B.hin(.3, .13, 0, -.4, 1, (B) => { B.kugel(.1, "#4a3f8a", { y: .06, sx: .85, sz: 1.3, n: 9, unten: false }).kugel(.075, "#4a3f8a", { y: .17, z: .09, n: 8, unten: false }); B.dreh([[.03, 0], [0, .1]], "#ffb02e", { y: .165, z: .15, rx: PI / 2, n: 5, unten: false }); for (const q of [-1, 1]) B.kugel(.018, "#fff6c0", { ...LEUCHT, x: q * .045, y: .195, z: .145, n: 5 }); }); })] },
    wagenspur: { an: [[0, 0, 0]], nah: 46, sch: 0, hoch: .5, weite: 1.1, ton: "#ff6a9a", teile: [(B) => {
      for (const s of [-1, 1]) { const x = (t) => s * .42 + .5 * t * t; B.flaeche((u, v) => { const t = v - .5, q = u * 2 - 1, e = Math.sqrt(max(0, 1 - (t * 2) ** 6)); return [x(t) + q * .17 * e, .05 + .035 * abs(q) ** 3 * e - .06 * (1 - e), t * 2.8]; }, 6, 14, "#a8623a", { f2: "#8a4a30", unten: false }); for (let i = 0; i < 13; i++) { const t = (i + .5) / 13 - .5; for (const k of [-1, 1]) B.dazu(new T.PlaneGeometry(.13, .05).rotateX(-PI / 2), "#d8905a", { x: x(t) + k * .05, y: .066, z: t * 2.6, ry: k * .6, unten: false }); } }
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, z = 1.05 - i * .42; B.kugel(.1, "#8a4f34", { x: s * .12, y: .06, z, sy: .3, sz: 1.35, n: 8, unten: false }).kugel(.07, "#8a4f34", { x: s * .12, y: .06, z: z + .17, sy: .35, n: 7, unten: false }); }
      B.dreh([[.26, 0], [.22, .06], [.1, .085], [0, .09]], "#ff3f78", { x: .78, y: .03, z: .35, n: 14, sz: .8, glut: .2, unten: false }); for (const [x, z, r] of [[1.02, .6, .07], [.6, .68, .05], [.98, .12, .045]]) B.kugel(r, "#ff3f78", { x, y: .05, z, sy: .5, n: 7, unten: false });
      B.hin(-.85, .1, -.35, .5, 1.05, (B) => B.dreh([[0, .1], [.24, .1], [.25, .08], [.25, 0], [.22, 0]], "#ffd04a", { n: 18, rx: .35, unten: false }).ring(.18, .015, "#ef4a5e", { y: .1, z: .035, rx: PI / 2 + .35, n: 16, nr: 4, unten: false })); }] },
    kurbel: { an: [[0, 0, 0], [0, 1.18, .3], [.42, 1.45, 0], [-.33, 1.36, .27]], nah: 65, sch: .7, hoch: 1.3, ton: "#ffc84a", teile: [
      (B) => { B.rad(.13, .11, 1, HOLZ2, { y: -.15, n: 8, art: ART.holz }); B.box(.6, .16, .5, "#c8916a", { y: -.04, rund: .05, art: ART.stein }); B.box(1.02, .82, .44, "#e8484f", { y: .76, rund: .08, art: ART.holz }); for (const y of [.75, 1.5]) brett(B, 1.1, .08, .52, "#ffd76a", { y, art: 0, unten: false }); B.rad(.31, .31, .04, "#fff3dc", { y: 1.18, z: .235, rx: PI / 2, mitte: 1, n: 22, unten: false }); for (let i = 0; i < 3; i++) B.kugel(.045, ["#ffc436", "#3fb8a8", "#8b6cf0"][i], { x: .43, y: .95 + i * .13, z: .225, sz: .5, n: 7, unten: false }); B.rohr([[0, 1.55, 0], [-.05, 1.95, -.05], [.1, 2.3, -.1]], .035, "#4f5fa8", { n: 5, l: 6, unten: false }); B.kugel(.09, GOLD, { x: .1, y: 2.33, z: -.1, n: 9, unten: false }); },
      (B) => { B.rad(.2, .2, .07, GOLD, { rx: PI / 2, mitte: 1, n: 18, unten: false }); zahnrad(B, .215); B.box(.09, .5, .06, "#4f5fa8", { y: -.02, z: .07, rund: .03, unten: false }); B.kugel(.07, "#4f5fa8", { z: .08, n: 9, unten: false }); B.rad(.055, .055, .28, "#ff8a3a", { y: .44, z: .22, rx: PI / 2, mitte: 1, n: 9, unten: false }).kugel(.075, "#ffc070", { y: .44, z: .36, n: 9, unten: false }); },
      (B) => { B.rad(.02, .02, .62, "#fff3dc", { n: 5, unten: false }); B.flaeche((u, v) => [u * .42, .6 - v * .26 * (1 - u * .85) - .13 * u, .03 * sin(u * 5)], 5, 1, "#4fc46a", { art: ART.stoff, unten: false }); B.kugel(.04, GOLD, { y: .64, n: 7, unten: false }); },
      (B) => { B.rad(.115, .115, .05, "#fff3dc", { rx: PI / 2, mitte: 1, n: 14, unten: false }); zahnrad(B, .125); }] },
    murmeltier: { an: [[0, 0, 0], [0, .3, 0], [0, .72, .16], [0, .72, .16], [0, .72, .16], [-.2, .52, .14], [.2, .52, .14]], nah: 46, sch: .7, hoch: 1, gr: 1.25, ton: "#c9a8ff", teile: [
      (B) => { B.dreh([[0, -.1], [.62, -.12], [.6, .08], [.44, .15], [.3, .1], [0, .05]], "#c2824e", { n: 14 }); for (let i = 0; i < 10; i++) blatt(B, .3, .05, .4, 1.3, GRUEN, { f2: GRUEN2, x: cos(i * .628) * .52, y: .05, z: sin(i * .628) * .52, ry: PI / 2 - i * .628, nu: 1, nv: 3, art: ART.laub, wind: .3 }); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) blatt(B, .09, .04, .8, 1.3, ["#ff9fd0", "#ffd84a", "#b58cff", "#ff8a6a"][i], { x: cos(i * 1.7 + .3) * .58, y: .16, z: sin(i * 1.7 + .3) * .58, ry: k * 1.257, nu: 1, nv: 2 }); },
      (B) => { B.dreh([[0, -.25], [.27, -.22], [.36, -.05], [.33, .18], [.22, .38], [0, .44]], FELL, { n: 16, art: ART.stoff, unten: false }); B.kugel(.27, BAUCH, { z: .14, sy: 1.15, sz: .85, n: 12, art: ART.stoff, unten: false }); for (const s of [-1, 1]) B.kugel(.1, "#8a5230", { x: s * .17, y: -.2, z: .3, sy: .6, sz: 1.4, n: 8, unten: false }); B.kugel(.14, "#a86a3a", { y: -.12, z: -.36, sz: 1.5, sy: .7, n: 9, art: ART.stoff, unten: false }); },
      (B) => { B.kugel(.3, FELL, { y: .12, sx: 1.08, n: 16, art: ART.stoff, unten: false }); for (const s of [-1, 1]) { B.kugel(.085, FELL, { x: s * .25, y: .34, n: 9, unten: false }).kugel(.05, "#ffb0a0", { x: s * .25, y: .345, z: .055, n: 7, unten: false }); B.kugel(.13, BAUCH, { x: s * .09, y: .03, z: .24, sz: .85, n: 10, art: ART.stoff, unten: false }); B.kugel(.055, "#ff9a86", { x: s * .23, y: .04, z: .19, sz: .5, n: 7, unten: false }); } B.kugel(.048, "#4a2a30", { y: .1, z: .35, sy: .75, n: 8, unten: false }); B.box(.085, .09, .03, "#fffaf0", { y: -.115, z: .3, rund: .012, unten: false }); },
      (B) => { for (const s of [-1, 1]) B.rohr([[s * .06, .19, .295], [s * .115, .16, .3], [s * .17, .19, .27]], .014, "#4a2a30", { n: 4, l: 5, unten: false }); },
      (B) => { for (const s of [-1, 1]) B.kugel(.075, "#ffffff", { x: s * .115, y: .2, z: .24, sz: .6, n: 10, unten: false }).kugel(.048, "#3a2230", { x: s * .108, y: .2, z: .275, sz: .5, n: 8, unten: false }).kugel(.017, "#ffffff", { ...LEUCHT, x: s * .108 + .018, y: .22, z: .297, n: 5 }); },
      ...[-1, 1].map((s) => (B) => { B.rohr([[0, 0, 0], [s * .06, -.09, .1], [s * -.02, -.12, .19]], .055, FELL, { n: 6, l: 5, unten: false }).kugel(.07, "#8a5230", { x: s * -.03, y: -.12, z: .2, n: 8, unten: false }); })] },
    alphorn: { an: [[0, 0, 0], [0, .78, 0]], nah: 70, sch: .9, hoch: 1.1, gr: 1.1, teile: [
      (B) => { for (const s of [-1, 1]) B.rohr([[s * .34, -.15, -.12], [s * .1, .62, 0], [s * -.1, .86, 0]], .05, HOLZ2, { n: 6, l: 5, art: ART.holz, unten: false }); B.ring(.09, .035, GOLD, { y: .68, rx: .3, n: 10, unten: false }); for (let i = 0; i < 6; i++) blatt(B, .26, .06, .5, 1.4, GRUEN, { f2: GRUEN2, x: cos(i * 1.05) * .3, z: sin(i * 1.05) * .22, ry: PI / 2 - i * 1.05, nu: 1, nv: 2, art: ART.laub }); },
      (B) => {
        const K = new T.CatmullRomCurve3([[.62, -1.35], [.38, -.8], [.08, -.15], [-.2, .45], [-.36, .82], [-.3, 1.12], [-.08, 1.34]].map(([y, z]) => new T.Vector3(0, y, z))), r = (t) => .042 + .05 * t + .2 * max(0, (t - .72) / .28) ** 2;
        B.flaeche((u, v) => { const p = K.getPointAt(v), t = K.getTangentAt(v), a = u * 2 * PI, R = r(v); return [p.x + cos(a) * R, p.y + sin(a) * R * t.z, p.z - sin(a) * R * t.y]; }, 10, 18, "#d8955a", { f2: "#f0bb78", art: ART.holz, unten: false });
        for (const [v, b] of [[.16, .024], [.4, .03], [.62, .034]]) { const p = K.getPointAt(v), t = K.getTangentAt(v); B.ring(r(v) + .012, b, TON, { y: p.y, z: p.z, rx: Math.atan2(-t.y, t.z), n: 12, unten: false }); }
        const e = K.getPointAt(1), t = K.getTangentAt(1), rx = Math.atan2(-t.y, t.z); B.ring(.292, .035, TON, { y: e.y, z: e.z, rx, n: 20, glut: .3, unten: false }); B.dazu(new T.CircleGeometry(.28, 18), "#6a2f3a", { y: e.y - .03 * t.y, z: e.z - .03 * t.z, rx, unten: false }); B.dazu(new T.CircleGeometry(.17, 16), TON, { y: e.y - .02 * t.y, z: e.z - .02 * t.z, rx, art: ART.licht, glut: .9, unten: false }); B.rad(.045, .06, .1, GOLD, { y: .64, z: -1.4, rx: -PI / 2 + .4, mitte: 1, n: 9, unten: false });
        for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) blatt(B, .1, .045, .2, .8, k ? "#ffffff" : "#ffd84a", { x: .13, y: -.02 - .2 * k, z: .2 + .3 * k, ry: PI / 2, rz: i * 1.257, nu: 1, nv: 2 }); }] },
    // Frei stehendes Dachfenster: Rahmen, saubere Scheibe, trübe Schicht mit Moos (jemand hat ein Gesicht hineingemalt)
    scheibe: { an: [[0, 0, 0], [0, .42, .03], [0, .42, .05]], nah: 70, sch: .9, hoch: 1.4, weite: 1.1, ton: "#9fe8ff", teile: [
      (B) => { const R = "#37a878"; for (const s of [-1, 1]) { B.box(.13, 2.05, .13, R, { x: s * .92, y: -.05, rund: .03 }); B.rohr([[s * .92, 1.3, 0], [s * .92, .5, -.35], [s * .92, -.1, -.6]], .05, R, { n: 5, l: 4 }); B.kugel(.09, GOLD, { x: s * .92, y: 2.05, n: 8, unten: false }); } for (const [y, h] of [[.3, .13], [1.15, .07], [1.95, .13]]) B.box(1.9, h, .12, R, { y, z: y === 1.15 ? .05 : 0, rund: .03, unten: false }); B.box(.07, 1.65, .12, R, { y: .35, z: .05, rund: .02, unten: false }); B.rohr([[-.92, 2, 0], [-.4, 2.28, 0], [0, 2.36, 0], [.4, 2.28, 0], [.92, 2, 0]], .06, R, { n: 6, l: 12, unten: false });
        for (let i = 0; i < 5; i++) blatt(B, .2, .075, .1, .5, "#ff7fb8", { y: 2.2, z: .06, rz: i * 1.257, nv: 2 }); B.kugel(.05, "#ffe27a", { y: 2.2, z: .1, n: 7, unten: false }); for (let i = 0; i < 7; i++) blatt(B, .2, .07, .3, 1, GRUEN, { f2: GRUEN2, x: -.92 + .1 * (i % 2), y: .1 + i * .24, z: .07, ry: i * 1.9, rz: i % 2 ? -1 : 1, nu: 1, nv: 2, art: ART.laub }); },
      (B) => { B.flaeche((u, v) => [(u - .5) * 1.74, v * 1.54, 0], 1, 6, "#4ac0f0", { f2: "#c4f4ff", art: ART.licht, glut: .55, unten: false }); for (const [x, b] of [[-.62, .12], [-.42, .05], [.3, .1], [.48, .045]]) B.flaeche((u, v) => [x + u * b + v * .3, .12 + v * 1.3, .008], 1, 1, "#f4feff", { art: ART.licht, glut: .9, unten: false }); },
      (B) => { B.flaeche((u, v) => [(u - .5) * 1.76, v * 1.55, 0], 1, 6, "#a8c88a", { f2: "#d8e6b0", art: ART.putz, unten: false }); for (const [x, y, r, f] of [[-.5, .4, .19, "#8ab05a"], [-.62, 1.2, .16, "#94ba62"], [.45, .32, .22, "#8ab05a"], [.35, 1.2, .16, "#b08a5a"], [.62, .85, .14, "#94ba62"], [-.7, .85, .1, "#b08a5a"]]) for (let k = 0; k < 3; k++) B.dazu(new T.CircleGeometry(r * (1 - .2 * k), 10), f, { x: x + .13 * k * (k % 2 ? 1 : -1), y: y - .12 * k, z: .006 + .002 * k, unten: false }); for (const x of [-.34, -.14]) B.kugel(.032, "#4a7a48", { x, y: 1.12, z: .02, sz: .4, n: 6, unten: false }); B.rohr([[-.4, .96, .015], [-.24, .87, .015], [-.08, .96, .015]], .018, "#4a7a48", { n: 4, l: 6, unten: false }); }] },
    papagei: { an: [[0, 0, 0], [0, 1.42, .02], [0, 1.78, .06], [-.2, 1.6, .02], [.2, 1.6, .02]], nah: 65, sch: .6, hoch: 1.6, gr: 1.15, teile: [
      (B) => { B.rohr([[0, -.15, 0], [.05, .6, 0], [-.02, 1.3, -.05], [-.12, 1.75, -.25]], .07, HOLZ, { n: 7, l: 10, art: ART.holz }); B.rohr([[-.6, 1.25, .05], [0, 1.31, .02], [.62, 1.36, .05]], .05, HOLZ, { n: 6, l: 6, art: ART.holz, unten: false }); for (let i = 0; i < 9; i++) blatt(B, .42, .11, .6, 1.8, "#2fa860", { f2: "#8ae06a", ry: i * .7, art: ART.laub }); for (const [x, y] of [[-.6, 1.25], [.62, 1.36], [-.12, 1.75]]) for (let i = 0; i < 3; i++) blatt(B, .26, .08, .6, 1.3, "#3fbf6a", { x, y, z: x === -.12 ? -.25 : .05, ry: i * 2.1, nu: 1, nv: 3, art: ART.laub }); },
      (B) => { B.dreh([[0, -.18], [.13, -.15], [.22, .02], [.23, .2], [.16, .36], [0, .4]], TON, { n: 14, art: ART.stoff, unten: false }); B.kugel(.17, "#ffd84a", { y: .08, z: .1, sy: 1.15, sz: .85, n: 10, art: ART.stoff, unten: false }); for (let i = 0; i < 4; i++) blatt(B, .62 - .06 * i, .06, PI - .25, PI - .1, ["#ffc436", "#2f9cf0", "#38c060", "#ff5f5a"][i], { x: (i - 1.5) * .05, y: -.05, z: -.1, ry: PI }); for (const s of [-1, 1]) for (const k of [-1, 0, 1]) B.kugel(.028, "#ff9a3c", { x: s * .09 + k * .03, y: -.1, z: .08, sz: 1.6, n: 5, unten: false }); },
      (B) => { B.kugel(.19, TON, { y: .1, n: 14, art: ART.stoff, unten: false }); for (const s of [-1, 1]) B.kugel(.09, "#fff8e8", { x: s * .1, y: .12, z: .1, n: 9, unten: false }).kugel(.05, "#2b2240", { x: s * .125, y: .13, z: .165, n: 8, sz: .6, unten: false }).kugel(.017, "#ffffff", { ...LEUCHT, x: s * .125 + .015, y: .15, z: .19, n: 5 }); B.dreh([[.085, 0], [.08, .06], [.045, .15], [0, .19]], "#ffb02e", { y: .06, z: .15, rx: PI / 2 + .75, n: 9, unten: false }); for (let i = 0; i < 3; i++) blatt(B, .24 - .04 * i, .05, -.2 + .4 * i, .6 + .5 * i, i === 1 ? "#ff8a4a" : "#ffc436", { y: .24, z: .02 - .05 * i, ry: PI, nu: 1, nv: 3 }); },
      ...[-1, 1].map((s) => (B) => { for (const [L, b, f, x] of [[.46, .13, "#2f9cf0", .0], [.36, .12, "#ffc436", .025], [.24, .11, TON, .05]]) blatt(B, L, b, PI, PI, f, { x: s * x, y: .04, ry: s * PI / 2, mulde: .2 }); })] },
    strandkiste: { an: [[0, -.1, 0], [0, .46, -.37], [0, 0, 0]], nah: 60, sch: .95, hoch: .7, ton: GOLD, teile: [...truhe("#3fa8c8", "#ff8a6a"), (B) => { B.dreh([[1.05, -.12], [.9, .06], [.62, .1], [.5, .04]], "#ffe2a4", { n: 16, sz: .85, unten: false }); for (const [x, z, f, s] of [[-.72, .42, "#ff9ac0", 1], [.78, .3, "#fff0d8", .8], [.3, .62, "#b59cff", .7]]) for (let i = 0; i < 5; i++) blatt(B, .2 * s, .05 * s, .9, 1.1, f, { x, y: .1, z, ry: (i - 2) * .4, nu: 1, nv: 2 }); for (let i = 0; i < 5; i++) blatt(B, .17, .06, 1.35, 1.5, "#ff7a4a", { x: -.3, y: .1, z: .62, ry: i * 1.257, nv: 2 }); for (let i = 0; i < 4; i++) blatt(B, .5, .05, .3, .9, "#3fc08a", { x: .62, y: .02, z: -.35, ry: i * 1.5, nu: 1, wind: .4, kraus: .02 }); }] },
    gedeck: { an: [[0, 0, 0], [0, .02, 0], [.3, .02, -.1]], nah: 50, sch: 0, hoch: .5, weite: .55, ton: "#ffd76a", teile: [
      (B) => { B.rad(.36, .36, .012, "#ff8a9a", { n: 24, art: ART.stoff, unten: false }).rad(.31, .31, .012, "#fff3dc", { y: .004, n: 24, art: ART.stoff, unten: false }); for (const x of [-.33, .31]) { B.box(.025, .012, .3, "#ffd070", { x, y: .016, z: .04, rund: .005, unten: false }); B.kugel(.045, "#ffd070", { x, y: .024, z: -.14, sy: .35, sz: 1.4, n: 7, unten: false }); } },
      (B) => { B.dreh([[0, 0], [.14, 0], [.25, .035], [.27, .05], [.24, .045], [.13, .018], [0, .018]], "#ffffff", { n: 26, unten: false }); B.ring(.245, .01, "#4aa8ee", { y: .048, rx: PI / 2, n: 24, nr: 4, unten: false }); B.dreh([[.15, .02], [.13, .1], [.06, .15], [0, .16]], "#ffb04a", { n: 14, f2: "#ffd88a", unten: false }); B.dreh([[.16, 0], [.1, .035], [0, .045]], "#ff5a6a", { y: .115, n: 12, sx: .8, sz: .8, unten: false }); B.kugel(.03, "#ff2f4a", { y: .18, n: 8, unten: false }); for (let i = 0; i < 3; i++) blatt(B, .08, .03, .9, 1.3, "#5fc04a", { y: .15, ry: i * 2.1, nu: 1, nv: 2 }); },
      (B) => { B.dreh([[0, 0], [.06, 0], [.085, .04], [.095, .15], [.08, .15], [.07, .05]], "#7a5cf0", { n: 14, unten: false }).dreh([[.08, .125], [0, .13]], "#ff8a4a", { n: 12, glut: .4, unten: false }); B.ring(.045, .014, "#7a5cf0", { x: .1, y: .08, n: 10, nr: 4, unten: false }); }] },
    // Die Form dieser Dinge steht in den Ortsmodulen
    gondel: { hoch: 1.4, weite: 1.4, nah: 70, ton: "#ffd257" }, rutsche: { hoch: 1.3, weite: 1.3, nah: 70, ton: "#ffd257" }, leuchtturm: { hoch: 1.6, weite: 1.6, nah: 80, ton: "#ffe08a" },
  };
}

/** Bewegungen je Art, wie lebe in dinge-bild.js. zeit() liefert die laufende Zeit */
export function lebe2({ zeit, blaettchen, funke, zu, WEISS, GLANZ }) {
  const mantel = (z, y, st = 1) => blaettchen(6, z.x, z.y + y + .37, z.z, .4, HELL, st);
  // Was im geschlossenen Glas lebt: kreisende Fünkchen und ein warmer Schein
  function drinnen(z, P, st = 1) {
    const t = zeit(); if (z.klang < 6) st *= 1.25 + .6 * sin(z.klang * 3.2); P[3].y = .05 * sin(t * 1.9 + z.ph); P[3].ry = t * 1.3 + z.ph; P[3].s = .85 + .08 * sin(t * 3.1); blaettchen(3, z.x, z.y + .36, z.z, .85 + .08 * sin(t * 2.3 + z.ph), z.farbe, .32 * st);
    for (let i = 0; i < 5; i++) { const w = t * (1 + .13 * i) + i * 1.257, h = .2 + .36 * (.5 + .5 * sin(t * .8 + i * 1.9)); blaettchen(2, z.x + cos(w) * .17, z.y + h, z.z + sin(w) * .17 + .1, .07 + .025 * sin(t * 6 + i * 2), i % 2 ? HELL : GLANZ, .95 * st); }
  }
  // Wird gerade verteidigt: Schein pulsiert, Ring läuft
  function wacht(z, l, y) { const p = .5 + .5 * sin(zeit() * (3 + 6 * (1 - l))), f = l > .4 ? z.ton : ROT; blaettchen(3, z.x, z.y + y, z.z, 2.2 + p * .5, f, (.35 + .5 * p) * (1.2 - l)); blaettchen(4, z.x, z.y, z.z, 4, f, .8, (zeit() * .7) % 1); }
  const lebe = {
    // Nach dem Öffnen: .0–.35 Deckel klappert, .35 Knall, bis 2.45 steigt der Wunsch, dann platzt er in Konfetti
    wunschglas(z, P) {
      const T0 = zeit(), t = z.stoss; mantel(z, 0);
      if (z.halt || !z.war && !z.d.benutzt) { z.phase = 0; const r = z.brauch > .5 && sin(T0 * .8 + z.ph) > .55 ? 1 : 0; P[2].rz = r * .05 * sin(T0 * 31); P[2].y = r * .012 * abs(sin(T0 * 31)); drinnen(z, P); return; }
      const q = t - .35, leer = max(0, min(1, q / 1.6)); P[1].sy = 1 - .72 * leer; P[1].glut = 1 - .55 * leer;
      if (q < 0) { const k = t / .35; P[2].rz = .12 * k * sin(t * 70); P[2].y = .05 * k * abs(sin(t * 48)); P[0].rz = .02 * k * sin(t * 60); drinnen(z, P, 1 + k); z.phase = 1; return; }
      // Deckel: Wurfbahn mit zwei Aufschlägen, lehnt danach am Glas
      const D = -.62, a = 6.2, v = 4.4, t1 = (v + Math.sqrt(v * v - 2 * a * D)) / a, w = min(1, q / t1);
      if (q < t1) { P[2].y = v * q - a / 2 * q * q; P[2].rx = w * PI * 6; P[2].rz = -1.12 * w * w; } else { const b = q - t1, d = .38; P[2].y = D + (b < d ? .28 * sin(b / d * PI) : b < d * 1.6 ? .08 * sin((b - d) / (d * .6) * PI) : 0); P[2].rz = -1.12 - (b < .9 ? .25 * exp(-b * 4) * sin(b * 24) : 0); }
      P[2].x = .47 * w; P[2].z = .16 * w;
      if (z.phase === 1) { z.phase = 2; for (let i = 0; i < 16; i++) { const w = i * .393; funke(z.x + cos(w) * .15, z.y + .75, z.z + sin(w) * .15, cos(w) * (1 + zu()), 2.6 + 1.6 * zu(), sin(w) * (1 + zu()), .15 + .1 * zu(), .8 + .4 * zu(), FUNKELFARBEN[i % 6]); } }
      if (q > 4.6) { P[3].s = 0; blaettchen(3, z.x, z.y + .3, z.z, .7, z.farbe, .22); if (zu() < .02) funke(z.x + (zu() - .5) * .3, z.y + .6, z.z, 0, .5, 0, .07, 1.2, GLANZ, 5); return; }
      if (q < 2.1) {                                                                 // der Wunsch steigt in einer Schraube
        const st = q / 2.1, e = st * st * (3 - 2 * st), wx = cos(q * 4.6) * .34 * sin(st * PI), wz = sin(q * 4.6) * .34 * sin(st * PI), wy = e * 2.35, ox = z.x + wx, oy = z.y + .36 + wy, oz = z.z + wz, s = sin(min(1, q * 3) * PI / 2) * (1 - .5 * st);
        P[3].x = wx; P[3].y = wy; P[3].z = wz; P[3].ry = q * 6; P[3].s = 1 + 1.7 * e + (q > 1.75 ? .5 * sin((q - 1.75) * 40) * (q - 1.75) : 0); P[3].glut = 1.3;
        blaettchen(3, ox, oy, oz, 1.2 + 1.7 * e, z.farbe, .8); blaettchen(2, ox, oy, oz - .15, .8 + .7 * e, GOLDEN, .55); blaettchen(1, z.x, z.y, z.z, 2.6, z.farbe, .28 * s);
        for (let i = 0; i < 5; i++) blaettchen(3, z.x, z.y + .7 + i * .48, z.z, .75 + .12 * i, i % 2 ? z.farbe : ROSA, .55 * s * (1 - i * .14));
        if (wy > .1) for (let i = 0; i < 18; i++) { const f = i / 18, b = q * 5.5 - f * 9 + (i % 3) * 2.094, r = .16 + .4 * sin(f * PI); blaettchen(2, z.x + cos(b) * r, z.y + .62 + wy * f, z.z + sin(b) * r, (.1 + .1 * f) * (.75 + .25 * sin(T0 * 17 + i)), FUNKELFARBEN[i % 6], .95 * min(1, q * 3)); }
      } else {
        P[3].s = 0; const b = q - 2.1, by = z.y + 2.71;
        if (z.phase === 2) { z.phase = 3; for (let i = 0; i < 44; i++) { const w = i * 2.4, h = 1 - 2 * (i + .5) / 44, r = Math.sqrt(1 - h * h), k = 2.1 + 1.4 * zu(); funke(z.x, by, z.z, cos(w) * r * k, h * k + 1.4, sin(w) * r * k, (i % 2 ? .1 : .16) + .1 * zu(), 1.1 + .8 * zu(), FUNKELFARBEN[i % 6], i % 2 ? 5 : 2); } }
        if (b < .5) { blaettchen(3, z.x, by, z.z, 1.6 + b * 4, HELL, (.5 - b) * 1.3); blaettchen(3, z.x, by, z.z, 3 + b * 6, z.farbe, (.5 - b) * 1.9); } for (let i = 0; i < 3; i++) { const f = b / 1.3 - i * .18; if (f > 0 && f < 1) blaettchen(4, z.x, z.y, z.z, 4.4, FUNKELFARBEN[(i * 2 + 1) % 6], .9, f); }
        const f = b / 2.5; if (f < 1) for (let i = 0; i < 10; i++) { const w = i * 2.4 + b * .7, r = .5 + 1.1 * f + .3 * sin(i * 7); blaettchen(5, z.x + cos(w) * r, by - .2 - 2 * f * (.7 + .3 * sin(i * 3)), z.z + sin(w) * r, .07, FUNKELFARBEN[i % 6], .95 * (1 - f)); }
      }
    },
    glas_abend(z, P) { drinnen(z, P, z.da ? z.reif * z.voll : max(0, 1 - z.flug * 3)); if (z.da) mantel(z, 0, z.reif * z.voll); },
    glas_leer(z) { if (z.da) mantel(z, 0, z.reif * z.voll); },
    // Beim Ansehen steigt das Bild groß über das Glas und sinkt nach einer Weile zurück
    bildglas(z, P) {
      const T0 = zeit(), t = z.stoss, k = t < 7 ? max(0, min(1, t / .8)) * (1 - max(0, min(1, (t - 5.5) / 1.2))) : 0, e = k * k * (3 - 2 * k), y = z.a.glasY; P[3].y = .06 + .02 * sin(T0 * 1.7 + z.ph) + e * .95; P[3].s = .9 + e * 1.5; P[3].ry = .28 * sin(T0 * .7 + z.ph) * (1 - .5 * e); P[3].glut = .85 + .4 * e;
      P[2].x = e * .42; P[2].y = .5 * sin(k * PI) - e * .54; P[2].z = e * .08; P[2].rz = -e * 1.05; mantel(z, y); blaettchen(3, z.x, z.y + y + .3, z.z, .8 + .1 * sin(T0 * 2 + z.ph), z.ton, .45);
      if (e > .02) { blaettchen(3, z.x, z.y + y + 1.25, z.z - .1, 1.7, z.ton, .55 * e); for (let i = 0; i < 8; i++) { const w = T0 * .9 + i * .785, r = .62 + .06 * sin(T0 * 3 + i); blaettchen(2, z.x + cos(w) * r, z.y + y + 1.2 + sin(w) * r * .8, z.z + .1, .13, FUNKELFARBEN[i % 6], .9 * e); } }
    },
    waermflasche(z, P) { const t = zeit(); P[0].rz = .1 * sin(t * 1.4 + z.ph); P[0].sy = 1 + .035 * sin(t * 2.6 + z.ph); P[0].glut = 1 + .5 * sin(t * 2.6 + z.ph); if (!z.da) return; blaettchen(3, z.x, z.y + .4, z.z, .9, z.ton, .25); for (let i = 0; i < 3; i++) { const f = (t * .35 + i / 3 + z.ph) % 1; blaettchen(5, z.x + .12 * sin(f * 6 + i * 2 + z.ph), z.y + .8 + f * .8, z.z, .1 + .2 * f, HELL, .4 * sin(f * PI)); } },
    obst(z, P, hd) { if (hd < 1.3) P[1].rz = .03 * sin(zeit() * 15); P[1].blitz += .1 * max(0, sin(zeit() * 1.3 + z.ph)) ** 9; },
    roter_apfel(z, P) { const t = zeit(); P[0].rz = .13 * sin(t * 1.5) + .04 * sin(t * 3.7); P[0].rx = .07 * sin(t * 1.1 + 1); P[0].blitz += .14 * max(0, sin(t * 1.2)) ** 8; if (z.da) blaettchen(3, z.x, z.y + 1.8, z.z + .6, .9, z.ton, .4); },
    scheuche(z, P) {                                                                 // winkt nach getaner Arbeit
      const t = zeit(), l = z.d.d?.leben ?? 1, k = z.stoss < 3 ? exp(-z.stoss * 1.2) : 0, u = sin(t * 1.1 + z.ph), h = z.an * max(0, sin(t * .55)), zit = l < 1 ? .03 * sin(t * 24) * (1 - l) : 0; for (let i = 1; i < 5; i++) P[i].rz = .035 * u + zit;
      P[1].ry = .5 * k * sin(z.stoss * 6); P[2].ry = .3 * sin(t * .7) + .8 * k * sin(z.stoss * 6 - .6); P[2].rz += .07 * sin(t * .9 + 1); P[2].x = -.03 * u; P[3].rz += -.12 + .06 * sin(t * 1.6) - h * (.75 + .3 * sin(t * 9)); P[4].rz += .12 - .06 * sin(t * 1.6 + .6) + k * .5; if (l < 1) wacht(z, l, 1.6);
    },
    leuchtturm(z) { const l = z.d.d?.leben ?? 1; if (l < 1) wacht(z, l, 2); if (z.stoss < 4) { const k = 1 - z.stoss / 4; blaettchen(3, z.x, z.y + 2, z.z, 3.4, z.ton, k * .9); if (zu() < .4 * k) funke(z.x + (zu() - .5) * 2, z.y + 1 + zu() * 2, z.z, zu() - .5, 1.8, .3, .2, 1, zu() < .5 ? z.ton : WEISS); } },
    wagenspur(z) { const t = zeit(); if (z.brauch > .1) for (let i = 0; i < 4; i++) { const f = (t * .4 + i / 4) % 1; blaettchen(2, z.x + .78 + .1 * sin(i * 2.2 + f * 3), z.y + .15 + f * .7, z.z + .35, .13 * sin(f * PI), z.ton, .9 * z.brauch); } },
    kurbel(z, P) {
      const t = zeit(), k = z.war ? .8 + (z.stoss < 6 ? 14 * exp(-z.stoss * .7) : 0) : z.brauch > .5 ? .25 * sin(t * 3) : 0, f = z.an, e = f <= 0 ? 0 : 1 - exp(-f * 6) * cos(f * 11); z.dreh = (z.dreh || 0) + k * min(.1, t - (z.letzt ?? t)); z.letzt = t; P[1].rz = -z.dreh; P[3].rz = z.dreh * 1.8; P[2].rz = -1.6 * (1 - e) + .06 * sin(t * 2.2) * f; P[2].s = min(1, f * 4);
      if (z.war && z.stoss < 1.5 && zu() < .3) funke(z.x + (zu() - .5) * .5, z.y + 1.2, z.z + .35, (zu() - .5) * 2, 1 + zu(), .8, .13, .6, GLANZ); if (f > .9) blaettchen(3, z.x + .1, z.y + 2.33, z.z - .1, .5, GRUENLICHT, .5 + .2 * sin(t * 3));
    },
    // Schläft zusammengesunken, wacht auf, streckt sich, schaut sich um und winkt
    murmeltier(z, P) {
      const t = zeit(), o = z.an, e = o <= 0 ? 0 : o >= 1 ? 1 : 1 - exp(-o * 5) * cos(o * 8), s = 1 - e, a = sin(t * 1.5 + z.ph), str = z.war && z.stoss < 1.6 ? sin(z.stoss / 1.6 * PI) : 0, y = -.3 * s + .015 * a + .07 * str, wach = e > .5 && (t * .33 + z.ph) % 1 > .03 && str < .5, winkt = e > .9 && sin(t * .5 + z.ph) > .7;
      P[1].sy = .72 + .28 * e + .035 * a * s + .12 * str; P[1].s = 1 + .03 * a * s; for (let i = 2; i < 5; i++) { const p = P[i]; p.y = y; p.z = .06 * s; p.rx = .5 * s + .03 * a * s - .3 * str; p.rz = .28 * s + .04 * a * s + e * .1 * sin(t * .8 + z.ph); p.ry = e * .55 * sin(t * .6 + z.ph * 3); } P[3].s = wach ? 0 : 1; P[4].s = wach ? 1 : 0;
      for (let i = 5; i < 7; i++) { P[i].y = -.16 * s + .05 * str; P[i].rx = -.1 - 2.1 * str; P[i].rz = (i === 5 ? -1 : 1) * (.1 + .5 * str); } if (winkt) { P[6].rx -= 1.3; P[6].rz += .5 + .3 * sin(t * 12); }
      if (e < .2 && z.voll > .5) for (let i = 0; i < 3; i++) { const f = (t * .3 + i / 3 + z.ph) % 1; blaettchen(7, z.x + .3 + .25 * f + .06 * sin(f * 8), z.y + 1 + f * .9, z.z + .2, (.09 + .12 * f) * min(1, (1 - f) * 4), z.ton, .95 * min(1, f * 6)); }
    },
    alphorn(z, P) {
      const t = zeit(), K = z.klang, k = K < 1.6 ? sin(min(1, K / .14) * PI / 2) * exp(-max(0, K - .25) * 2) * z.laut : 0, x = z.x + sin(z.w) * 1.45, zz = z.z + cos(z.w) * 1.45, y = z.y + .8; P[1].rx = .012 * sin(t * 1.1 + z.ph) - .09 * k + .03 * k * sin(t * 38); P[1].rz = .012 * sin(t * .9 + z.ph); P[1].s = 1 + .07 * k; P[1].sy = 1 + .06 * k * sin(t * 30); P[1].glut = .55 + 1.4 * k; P[1].blitz += .1 * k;
      blaettchen(3, x, y, zz, .6 + 1.1 * k, z.farbe, .22 + .65 * k); if (K < 1.7) { for (let i = 0; i < 4; i++) { const f = K / 1.3 - i * .15; if (f > 0 && f < 1) blaettchen(8, x + .1 * i * sin(i * 3), y + f, zz + f * .8, .35 + f, z.farbe, .9 * (1 - f) * z.laut); } blaettchen(4, z.x, z.y, z.z, 3, z.farbe, .8 * z.laut, min(1, K / 1.2)); }
    },
    // Wischen: die trübe Schicht zieht sich nach unten zurück, davor Seifenschaum und Blasen
    scheibe(z, P) {
      const t = z.stoss, o = z.war ? z.an : 0, e = o * o * (3 - 2 * o), T0 = zeit(); P[2].sy = max(.001, 1 - e); P[2].s = e > .995 ? 0 : 1; P[1].glut = .8 + .15 * sin(T0 * 1.2 + z.ph) + (t < 1.6 && z.war ? .5 * (1 - t / 1.6) : 0);
      if (z.war && e < .99) { const y = z.y + .42 + 1.55 * (1 - e); for (let i = 0; i < 9; i++) blaettchen(9, z.x + (i / 8 - .5) * 1.7, y + .06 * sin(i * 5 + T0 * 9), z.z + .15, .1 + .05 * (i % 3), HELL, .9); } if (z.war && t < 4) for (let i = 0; i < 7; i++) { const f = (t * .3 + i * .143) % 1; blaettchen(9, z.x + sin(i * 4 + f * 3) * .8, z.y + .8 + f * 1.9, z.z + .3, .07 + .05 * (i % 3), FUNKELFARBEN[i % 6], .8 * (1 - f) * (1 - t / 4)); }
      if (o >= 1) { const s = (T0 * .35 + z.ph) % 1; if (s < .3) blaettchen(2, z.x - .5 + s * 3, z.y + 1.7 - s, z.z + .12, .32 * sin(s / .3 * PI), HELL, .95); }
    },
    papagei(z, P) {
      const t = zeit(), k = max(z.klang < 1.6 ? exp(-z.klang * 1.6) * z.laut : 0, z.stoss < 2 ? exp(-z.stoss * 1.4) : 0), f = sin(t * 27) * k, u = sin(t * .7 + z.ph * 3), h = abs(sin(t * 9)) * k * .16; for (let i = 1; i < 5; i++) { P[i].y = h + .012 * sin(t * 2.4 + z.ph); P[i].rz = .06 * sin(t * 1.2 + z.ph) * (1 - k); }
      P[2].ry = .75 * max(-1, min(1, u / .3)) * (1 - k); P[2].rz = .3 * sin(t * .9 + z.ph) * (1 - k); P[2].rx = -.35 * k + (sin(t * .43 + z.ph) > .75 ? .22 * sin(t * 11) : 0); P[3].rz = -.1 - 1.7 * k - .55 * f; P[4].rz = .1 + 1.7 * k + .55 * f;
      if (k > .08) for (let i = 0; i < 3; i++) { const g = min(z.klang, z.stoss) / 1.2 - i * .2; if (g > 0 && g < 1) blaettchen(8, z.x, z.y + 2.2 + g * .5, z.z + .3, .4 + .9 * g, z.farbe, .85 * (1 - g)); } if (z.stoss < .5 && zu() < .3) funke(z.x, z.y + 1.8, z.z, (zu() - .5) * 2, 1, .5, .1, 1, z.farbe, 5);
    },
    gedeck(z, P) {                                                                   // vor dem Auftischen nichts, dann ein Platzdeckchen, dann Teller und Becher
      const o = z.an, e = o <= 0 ? 0 : 1 - exp(-o * 7) * cos(o * 12), q = max(0, (o - .25) / .75), g = q <= 0 ? 0 : 1 - exp(-q * 6) * cos(q * 11), m = z.war || z.d.d?.brauch ? 1 : 0; z.matte = (z.matte ?? m) + (m - (z.matte ?? m)) * .1; P[0].s = z.matte; P[1].s = e; P[1].y = .5 * max(0, 1 - o * 3); P[2].s = g; P[2].y = .4 * max(0, 1 - q * 3);
      if (o > .9) { const t = zeit(); for (let i = 0; i < 2; i++) { const f = (t * .4 + i * .5 + z.ph) % 1; blaettchen(5, z.x + .05 * sin(f * 6), z.y + .2 + f * .5, z.z, .08 + .12 * f, HELL, .3 * sin(f * PI)); } }
    },
  };
  for (const i of [1, 2, 3]) lebe["bildglas" + i] = lebe.bildglas;
  return lebe;
}
/** Zusätzliche Lichtblättchen: 6 Glasmantel, 7 Schnarch-Z, 8 Tonwelle, 9 Seifenblase. Das Glas steht aufrecht und dreht sich nur um die Hochachse. */
export const BLATT2_V = /* glsl */`if(wie.x>5.5&&wie.x<6.5){vec3 zk=cameraPosition-P;zk.y=0.;zk=normalize(zk);w=P+(vec3(zk.z,0.,-zk.x)*u.x+vec3(0.,1.,0.)*u.y)*s;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);vec4 q=projectionMatrix*viewMatrix*vec4(w+zk*.34,1.);gl_Position.z=q.z/q.w*gl_Position.w;}`;
export const BLATT2_F = /* glsl */`else if(k.x>5.5&&k.x<6.5){float hals=smoothstep(.5,.78,u.y),br=mix(.77,.56,hals);vec2 g=abs(vec2(u.x,u.y+.08))-vec2(br-.2,.7);float d=length(max(g,0.))+min(max(g.x,g.y),0.)-.2;if(d>.02)discard;
  float x=clamp(u.x/br,-1.,1.),fr=pow(abs(x),5.)*.75+smoothstep(-.12,0.,d)*.5,st=smoothstep(.1,.03,abs(x+.6))*smoothstep(-.72,-.5,u.y)*smoothstep(.5,.3,u.y)+.7*smoothstep(.05,.015,abs(x+.4))*smoothstep(-.1,.05,u.y)*smoothstep(.5,.35,u.y)+.55*smoothstep(.07,.02,abs(x-.68))*smoothstep(-.6,-.3,u.y)*smoothstep(.2,-.1,u.y);
  float a=(.07+.42*fr)*smoothstep(.02,-.01,d);vec3 t=mix(vec3(.62,.9,1.),vec3(1.),.35+.3*u.y);c=vec4((t*a+vec3(1.,.98,.92)*st*.85)*k.y,(a+st*.6)*k.y);}
 else if(k.x>6.5&&k.x<7.5){vec2 q=u*1.25;float s=min(min(max(abs(q.y-.75)-.17,abs(q.x)-.75),max(abs(q.y+.75)-.17,abs(q.x)-.75)),max(abs(q.x-q.y*.85)-.23,abs(q.y)-.75)),a=smoothstep(.05,-.03,s)*k.y;c=vec4(f*1.1*a,a);}
 else if(k.x>7.5&&k.x<8.5){float d=abs(r-.8)/.07,a=exp(-d*d)*k.y*smoothstep(-.9,.1,u.y);c=vec4(f*a,a*.7);}
 else if(k.x>8.5){float a=(smoothstep(.62,.95,r)*.75+.1)*smoothstep(1.,.93,r)*k.y,s=smoothstep(.24,.1,length(u-vec2(-.4,.42)))*k.y;c=vec4(mix(f,vec3(1.),.45)*a+s,a*.75+s*.8);}
`;

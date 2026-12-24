// Fröbelinchens World – die Karte als Daten und reine Rechnung (ohne three.js, läuft auch in Node).
// x nach Osten, z nach Süden, Mitte bei (0, 0). Höhe wird einmal gerechnet; Spiel und Shader lesen dieselben Stützwerte.
import { ZWEI } from "./gebiet.js";
import * as K2 from "./karte2.js";
export const HALB = 200, N = 401, WASSER = 0;
const { sin, cos, abs, min, max, hypot, exp } = Math;
export const klemme = (v, a, b) => min(b, max(a, v));
export const glatt = (a, b, x) => { x = klemme((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export function zufall(saat) { let s = saat; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

export const GEGENDEN = ZWEI ? K2.GEGENDEN : ["hoehen", "wiesen", "see", "wald"];                 // Reihenfolge der Paletten aus Farbenwind
export const NAMEN = ZWEI ? K2.NAMEN : { hoehen: "Lavendelhöhen", wiesen: "Hagebuttenhof", see: "Perlmuttsee", wald: "Leuchtwald", muehle: "Wundermühle" };

// ---------- Wege ----------
export const WEGE = ZWEI ? K2.WEGE : [
  [[0, 98], [-30, 84], [-62, 62], [-88, 40], [-96, 30]],
  [[0, 98], [30, 84], [62, 62], [90, 38], [112, 14]],
  [[0, 98], [0, 72], [-8, 40], [-14, 0], [-16, -40], [-20, -75], [-20, -100]],
  [[-20, -100], [10, -118], [36, -122], [60, -119], [62, -134]],
  [[-88, 40], [-70, 0], [-50, -30], [-16, -45]],
  [[112, 14], [84, -28], [44, -58], [-18, -62]],
  [[0, 98], [-24, 118], [-44, 126]], [[0, 98], [22, 112], [36, 122]],
  [[112, 14], [132, 30], [140, 48]], [[112, 14], [134, -6], [146, -28]],
  [[-88, 40], [-84, 66], [-98, 86]], [[-20, -100], [-46, -112], [-62, -108]], [[-20, -100], [-14, -128], [-22, -146]],
];
// Bachlauf auf den Lavendelhöhen (das Wasserband zeichnet orte-hoehen.js)
export const BACH = ZWEI ? K2.BACH : [[89, 3], [92, -5], [94, -13], [96, -19], [100, -27], [97, -36], [92, -42], [88, -46]];
// Ebene Plätze: x, z, Halbmesser, Höhe, kahl (0..1), Übergang
export const PLAETZE = ZWEI ? K2.PLAETZE : [
  { x: 0, z: 98, r: 24, h: 3.2, kahl: .0, rand: 16 }, { x: 0, z: 98, r: 7.5, h: 3.2, kahl: 1, rand: 3 },
  { x: -46, z: 128, r: 13, h: 3.4, kahl: .55, rand: 12 }, { x: 38, z: 124, r: 12, h: 3.2, kahl: .35, rand: 10 },
  { x: -97, z: 32, r: 11, h: 1.5, kahl: .75, rand: 12 }, { x: -100, z: 92, r: 13, h: .7, kahl: 1, rand: 14 },
  { x: 112, z: 14, r: 13, h: 12.4, kahl: .5, rand: 12 }, { x: 142, z: 52, r: 14, h: 12.6, kahl: .3, rand: 12 }, { x: 146, z: -30, r: 12, h: 13.6, kahl: .5, rand: 12 },
  { x: -20, z: -98, r: 9, h: 3, kahl: .6, rand: 10 }, { x: -64, z: -108, r: 14, h: 3, kahl: .3, rand: 12 }, { x: -22, z: -150, r: 15, h: 3.4, kahl: .45, rand: 12 },
  { x: 62, z: -132, r: 13, h: 15, kahl: 1, rand: 5 }, { x: 90, z: -146, r: 13, h: 15, kahl: 1, rand: 5 }, { x: 66, z: -161, r: 14, h: 15, kahl: 1, rand: 5 }, { x: 72, z: -146, r: 33, h: 15, kahl: .5, rand: 7 },
];
const RAMPE = [[10, -118, 3], [36, -122, 9], [59, -119, 15]];
// Stege: begehbare Bretter über dem Wasser
export const STEGE = ZWEI ? K2.STEGE : [[-128, -98, 28.6, 31.4, 1.5], [-128, -125, 14, 31.4, 1.5], [-141, -128, 14, 17, 1.5], [-116, -113, 31.4, 46, 1.5]];

function strecke(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = klemme(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return [hypot(x - a[0] - dx * t, z - a[1] - dz * t), t]; }
export function wegAbstand(x, z) { let d = 99; for (const w of WEGE) for (let i = 1; i < w.length; i++) { const a = w[i - 1], b = w[i]; if (min(a[0], b[0]) - 14 > x || max(a[0], b[0]) + 14 < x || min(a[1], b[1]) - 14 > z || max(a[1], b[1]) + 14 < z) continue; d = min(d, strecke(x, z, a, b)[0]); } return d; }

const seeForm = (x, z) => hypot((x + 138) / 1.12, z - 12) + 5 * sin(x * .09 + z * .05) + 4 * sin(z * .11 + 1);   // < 44: Wasser
// Gewichte der vier Gegenden an einem Ort
export function gegend(x, z) {
  if (ZWEI) return K2.gegend(x, z);
  const u = x + 9 * sin(z * .06 + 1) + 4 * sin(z * .17), v = z + 9 * sin(x * .055 + 2) + 4 * sin(x * .15);
  const h = glatt(44, 74, u) * glatt(-72, -46, v) * (1 - glatt(82, 106, v)), n = glatt(-34, -58, v) * (1 - h), s = (1 - glatt(50, 84, hypot(x + 138, (z - 22) * .8) + 4 * sin(z * .1))) * (1 - n);
  const w = max(0, 1 - h - n - s), g = h + n + s + w; return [h / g, w / g, s / g, n / g];
}
export const gegendName = (x, z) => { if (ZWEI) return K2.gegendName(x, z); if (hypot(x - 72, z + 146) < 42) return "muehle"; const g = gegend(x, z); return GEGENDEN[g.indexOf(max(...g))]; };

function hoeheRoh(x, z) {
  if (ZWEI) return K2.hoeheRoh(x, z);
  let h = 3.3 + 1.5 * sin(x * .041 + .7 * sin(z * .03)) * cos(z * .036 + .4) + .8 * sin(x * .09 + 1.3) * sin(z * .083) + .25 * sin(x * .21 + z * .13);
  const [ho, , , wa] = gegend(x, z);
  h += ho * (8.4 + .9 * sin(x * .12 + z * .05)) + wa * (.7 * sin(x * .13) * cos(z * .12) - .2);
  h = h + (-2.4 - h) * (1 - glatt(30, 62, seeForm(x, z)));                      // Seebecken, sanftes Ufer
  const west = 1 - glatt(-64, -30, z) + glatt(62, 92, z);                        // im Westen offen zum Meer
  const rand = max(abs(z) - 172, x - 172, (-x - 172) * min(1, west), 0); h += rand * rand * .02 + rand * .42;
  const berg = 1 - glatt(30, 48, hypot((x - 72) * .95, z + 146)); h += (15 - h) * berg;
  for (let i = 1; i < 3; i++) { const a = RAMPE[i - 1], b = RAMPE[i], [d, t] = strecke(x, z, a, b), w = 1 - glatt(3.6, 9, d); if (w > 0) h += (a[2] + (b[2] - a[2]) * t - h) * w; }
  for (const p of PLAETZE) { const w = 1 - glatt(p.r, p.r + p.rand, hypot(x - p.x, z - p.z)); if (w > 0) h += (p.h - h) * w; }
  return h;
}
function kahlRoh(x, z) {
  if (ZWEI) return K2.kahlRoh(x, z);
  const r = .5 * sin(x * .9 + z * .4) + .4 * sin(z * 1.1 - x * .5); let k = 1 - glatt(1.5, 2.9, wegAbstand(x, z) + r * .45);
  if (x > 82 && x < 107 && z > -53 && z < 10) for (let i = 1; i < BACH.length; i++) k = max(k, 1 - glatt(1.3, 2.4, strecke(x, z, BACH[i - 1], BACH[i])[0]));
  for (const p of PLAETZE) if (p.kahl) k = max(k, p.kahl * (1 - glatt(p.r - 2, p.r + 1.5, hypot(x - p.x, z - p.z) + r)));
  return k;
}
export const HOEHE = new Float32Array(N * N), KAHL = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i - HALB, z = j - HALB; HOEHE[j * N + i] = hoeheRoh(x, z); KAHL[j * N + i] = kahlRoh(x, z); }
const lese = (F, x, z) => { const u = klemme(x + HALB, 0, N - 1.001), v = klemme(z + HALB, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + N] * (1 - a) + F[k + N + 1] * a) * b; };
export const hoehe = (x, z) => lese(HOEHE, x, z);
export const kahl = (x, z) => lese(KAHL, x, z);
export const steg = (x, z) => { for (const [a, b, c, d, h] of STEGE) if (x >= a && x <= b && z >= c && z <= d) return h; return -99; };
export const boden = (x, z) => max(hoehe(x, z), steg(x, z));

// ---------- Hindernisse: Kreise [x, z, r] und gedrehte Rechtecke { x, z, b, t, w } im Raster ----------
const ZELLE = 8, raster = new Map(), schl = (i, j) => i * 1000 + j;
export function hindernis(o) {
  const r = o.r ?? hypot(o.b, o.t); o.c = cos(o.w || 0); o.s = sin(o.w || 0); o.an = true;
  for (let i = Math.floor((o.x - r - 1) / ZELLE); i <= Math.floor((o.x + r + 1) / ZELLE); i++) for (let j = Math.floor((o.z - r - 1) / ZELLE); j <= Math.floor((o.z + r + 1) / ZELLE); j++) { const k = schl(i, j); (raster.get(k) || raster.set(k, []).get(k)).push(o); }
  return o;
}
// Schiebt einen Kreis aus Hindernissen heraus; gibt true zurück, wenn etwas im Weg war
export function schiebe(p, r = .42) {
  let hit = false; const nah = raster.get(schl(Math.floor(p.x / ZELLE), Math.floor(p.z / ZELLE)));
  if (nah) for (let n = 0; n < 2; n++) for (const o of nah) {
    if (!o.an) continue; const dx = p.x - o.x, dz = p.z - o.z;
    if (o.r !== undefined) { const d = hypot(dx, dz), m = o.r + r; if (d < m) { const f = m / (d || .001); p.x = o.x + (d ? dx : .001) * f; p.z = o.z + dz * f; hit = true; } }
    else { const u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c, cu = klemme(u, -o.b, o.b), cv = klemme(v, -o.t, o.t); let a = u - cu, b = v - cv, d = hypot(a, b);
      if (d >= r) continue; hit = true; let nu = u, nv = v;
      if (d > 1e-5) { nu = cu + a / d * r; nv = cv + b / d * r; } else if (o.b - abs(u) < o.t - abs(v)) nu = (u < 0 ? -1 : 1) * (o.b + r); else nv = (v < 0 ? -1 : 1) * (o.t + r);
      p.x = o.x + nu * o.c + nv * o.s; p.z = o.z - nu * o.s + nv * o.c; }
  }
  return hit;
}
export const TIEF = -1.0;                                                        // so tief darf man waten
// Ein Rand von .4 m gehört dazu, damit zwischen flachem Wasser und Steg kein Spalt bleibt, in dem man hängen bleibt
function amSteg(x, z) { for (const [a, b, c, d] of STEGE) if (x > a - .4 && x < b + .4 && z > c - .4 && z < d + .4) return true; return false; }
export function begehbar(x, z) {
  if (amSteg(x, z)) return true; const h = hoehe(x, z); if (h < TIEF || abs(x) > 186 || abs(z) > 186) return false;
  const e = 1, gx = hoehe(x + e, z) - hoehe(x - e, z), gz = hoehe(x, z + e) - hoehe(x, z - e); return hypot(gx, gz) < 2.3;
}
// Ein Schritt mit Gleiten an Hang, Wasser und Hindernis
export function gehe(p, dx, dz, r) {
  const n = Math.max(1, Math.ceil(hypot(dx, dz) / .3)); let zu = false;
  // Steht jemand, wo man gar nicht stehen kann (Stoß vom Steg ins tiefe Wasser), geht es zuerst zum nächsten festen Fleck
  if (!begehbar(p.x, p.z)) { for (let q = .3; q < 9; q += .3) for (let i = 0; i < 16; i++) { const w = i * Math.PI / 8, x = p.x + sin(w) * q, z = p.z + cos(w) * q; if (!begehbar(x, z)) continue; const k = min(1, max(.12, hypot(dx, dz)) / q); p.x += (x - p.x) * k; p.z += (z - p.z) * k; if (k === 1) schiebe(p, r); return false; } }
  for (let i = 0; i < n; i++) { const x = p.x, z = p.z, a = dx / n, b = dz / n;
    if (begehbar(x + a, z + b)) { p.x += a; p.z += b; } else if (begehbar(x + a, z)) { p.x += a; zu = true; } else if (begehbar(x, z + b)) { p.z += b; zu = true; } else zu = true;
    if (schiebe(p, r)) { zu = true; if (!begehbar(p.x, p.z)) { p.x = x; p.z = z; } } }
  return zu;
}
// ---------- Wegsuche auf 2-m-Raster (A*) ----------
const G = 200, frei = new Int8Array(G * G).fill(-1), kanten = new Int8Array(G * G * 9).fill(-1), kosten = new Float32Array(G * G), her = new Int32Array(G * G), zu = new Uint8Array(G * G);
export const rasterNeu = () => { frei.fill(-1); kanten.fill(-1); };
function offen(i, j) { if (i < 0 || j < 0 || i >= G || j >= G) return false; const k = j * G + i; if (frei[k] < 0) { const p = { x: i * 2 - 199, z: j * 2 - 199 }; let ok = begehbar(p.x, p.z); if (ok) { const q = { ...p }; schiebe(q, .5); ok = hypot(q.x - p.x, q.z - p.z) < .5; } frei[k] = ok ? 1 : 0; } return frei[k] === 1; }
// Steht zwischen zwei Rasterpunkten etwas Dünnes (Mauer, Zaun, Netz)?
const KP = { x: 0, z: 0 };
function kante(i, j, a, b) { const k = (j * G + i) * 9 + a * 3 + b + 4; if (kanten[k] < 0) kanten[k] = kanteRoh(i, j, a, b) ? 1 : 0; return kanten[k] === 1; }
function kanteRoh(i, j, a, b) { for (let t = .125; t < .9; t += .125) if (!begehbar((i + a * t) * 2 - 199, (j + b * t) * 2 - 199)) return false; for (let t = .125; t < .9; t += .125) { const x = KP.x = (i + a * t) * 2 - 199, z = KP.z = (j + b * t) * 2 - 199; schiebe(KP, .42); if (hypot(KP.x - x, KP.z - z) > .35) return false; } return true; }
// Kommt man geradeaus hin? Der nächste Rasterpunkt liegt sonst manchmal jenseits eines Zauns oder des tiefen Wassers
function hin(ax, az, bx, bz) { const n = Math.ceil(hypot(bx - ax, bz - az) / .25); for (let i = 1; i <= n; i++) { const x = KP.x = ax + (bx - ax) * i / n, z = KP.z = az + (bz - az) * i / n; if (!begehbar(x, z)) return false; schiebe(KP, .42); if (hypot(KP.x - x, KP.z - z) > .3) return false; } return true; }
export function weg(ax, az, bx, bz, grenze = 40000) {
  const zi = (v) => klemme(Math.round((v + 199) / 2), 0, G - 1); let si = zi(ax), sj = zi(az), ei = zi(bx), ej = zi(bz);
  const nah = (i, j, von) => { if (offen(i, j) && (!von || hin(ax, az, i * 2 - 199, j * 2 - 199))) return [i, j]; for (let r = 1; r < 5; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (max(abs(a), abs(b)) === r && offen(i + a, j + b) && (!von || hin(ax, az, (i + a) * 2 - 199, (j + b) * 2 - 199))) return [i + a, j + b]; return von ? nah(i, j) : null; };
  const s = nah(si, sj, true), e = nah(ei, ej); if (!s || !e) return null; [si, sj] = s; [ei, ej] = e;
  const start = sj * G + si, ziel = ej * G + ei, H = []; kosten.fill(1e9); her.fill(-1); zu.fill(0); kosten[start] = 0;
  const rein = (k, f) => { H.push([f, k]); let i = H.length - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p; } };
  const raus = () => { const o = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break; [H[c], H[i]] = [H[i], H[c]]; i = c; } } return o[1]; };
  const est = (k) => hypot(k % G - ei, ((k / G) | 0) - ej); rein(start, est(start));
  while (H.length && grenze-- > 0) {
    const k = raus(); if (k === ziel) { const w = []; let q = k; while (q >= 0) { w.push([(q % G) * 2 - 199, ((q / G) | 0) * 2 - 199]); q = her[q]; } w.reverse(); w[w.length - 1] = [bx, bz]; w.shift(); return w; }
    if (zu[k]) continue; zu[k] = 1; const i = k % G, j = (k / G) | 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b || !offen(i + a, j + b) || zu[(j + b) * G + i + a] || a && b && !(offen(i + a, j) && offen(i, j + b)) || !kante(i, j, a, b)) continue; const n = (j + b) * G + i + a, c = kosten[k] + (a && b ? Math.SQRT2 : 1); if (c < kosten[n] - 1e-4) { kosten[n] = c; her[n] = k; rein(n, c + est(n)); } }
  }
  return null;
}

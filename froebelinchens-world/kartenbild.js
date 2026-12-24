// Fröbelinchens World – die gemalte Karte: Aquarell aus Höhe, Gegenden und Wegen, dazu goldene Funken an erledigten Orten.
import { HALB, hoehe, kahl, gegend, WEGE, STEGE, zufall, glatt, klemme } from "./karte.js";
import { ZWEI } from "./gebiet.js";
import { KARTENORTE as ORTE2, DORF, BURG, SEE, RAMPE, BACH } from "./karte2.js";
import { GONDELN2 } from "./orte-daten2.js";

export const KARTE_PX = 1200, M = KARTE_PX / (HALB * 2);                          // Bildpunkte je Meter
export const aufKarte = (x, z) => [(x + HALB) * M, (z + HALB) * M];
// Orte mit Namen auf der Karte; art bestimmt die Größe der Schrift
export const KARTENORTE = ZWEI ? ORTE2 : [
  { id: "dorf", name: "Hagebuttenhof", x: 0, z: 106, gross: true }, { id: "stegheim", name: "Stegheim", x: -108, z: 40, gross: true }, { id: "hoehen", name: "Lavendelhöhen", x: 112, z: 20, gross: true },
  { id: "wald", name: "Leuchtwald", x: -24, z: -92, gross: true }, { id: "muehle", name: "Wundermühle", x: 74, z: -128, gross: true, nach: 26 },
  { id: "scheune", name: "Alte Scheune", x: -50, z: 135 }, { id: "bucht", name: "Muschelbucht", x: -104, z: 97 }, { id: "distel", name: "Distelfeld", x: 146, z: 58 }, { id: "kante", name: "Felskante", x: 148, z: -26 }, { id: "herz", name: "Herzbaum", x: -30, z: -148 },
];
const FARBEN = ZWEI ? [[186, 214, 104], [250, 200, 84], [252, 224, 160], [132, 216, 98]] : [[178, 146, 232], [168, 214, 104], [246, 214, 146], [66, 168, 152]];   // Höhen, Wiesen, See, Wald. In Überberg Alm, Goldlaub, Küste, Glashaus
const TIEFER = ZWEI ? [[240, 146, 150], [232, 126, 58], [244, 186, 130], [24, 152, 120]] : [[126, 96, 204], [92, 178, 88], [232, 166, 110], [40, 92, 142]];
// Bäume je Gegend: Anteil, Größe, Farbpaare. Dazu drei Farben der Blumentupfer
const WALD = ZWEI ? [[.1, 9, [["#7cc86a", "#3a8f6a"], ["#ffb0c8", "#e878a8"]]], [.2, 11, [["#ffc23c", "#e0862a"], ["#ff7a4a", "#c9402e"], ["#ffe07a", "#e8a832"]]], [.05, 9, [["#7cd6a0", "#2f9f80"]]], [.36, 12, [["#6fd65a", "#1f8f5c"], ["#3fbf90", "#157a68"]]]] : null;
const TUPFER = ZWEI ? [["#ff6f91", "#fff", "#c48af8"], ["#ef402e", "#ffd23c", "#ff8a2e"], ["#ff5a6e", "#12b5a8", "#b06cf0"], ["#ff4fa0", "#ffb02e", "#3fe0c0"]] : [["#8f5fe0", "#b48af4", "#7a4fd0"], ["#ff6b8a", "#ffc93c", "#fff"], ["#ff8a5a", "#fff", "#1fa596"], ["#7cffe4", "#ff9adf", "#ffe66b"]];
const FELS = ZWEI ? [BURG.x, BURG.z, 236, 150, 150] : [72, -146, 150, 112, 226];      // Mitte und Farbe von Kellerklippe oder Mühlenfelsen
let grund = null;

function rausch(x, y) { return Math.sin(x * .131 + Math.sin(y * .093) * 1.7) * .5 + Math.sin(y * .171 + Math.sin(x * .077 + 2) * 1.9) * .5; }
function* aquarell() {
  const n = KARTE_PX / 2, l = document.createElement("canvas"); l.width = l.height = n; const g = l.getContext("2d"), b = g.createImageData(n, n), d = b.data, schritt = HALB * 2 / n;
  const G = 101, gew = new Float32Array(G * G * 4); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) gew.set(gegend(i * 4 - HALB, j * 4 - HALB), (j * G + i) * 4);
  let s = 12345; const korn = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff - .5; };
  for (let j = 0; j < n; j++) { if (j % 4 === 0) yield; for (let i = 0; i < n; i++) {
    const w1 = rausch(i, j), x = klemme(i * schritt - HALB + w1 * 1.1, -199, 199), z = klemme(j * schritt - HALB + rausch(j + 90, i) * 1.1, -199, 199), h = hoehe(x, z);
    const u = klemme((x + HALB) / 4, 0, G - 1.01), v = klemme((z + HALB) / 4, 0, G - 1.01), a = u | 0, c = v | 0, fu = u - a, fv = v - c, q = (c * G + a) * 4; let r = 0, gr = 0, bl = 0;
    const nass = klemme(.5 + rausch(i * .45 + 40, j * .45) * .42 + rausch(i * 1.9, j * 1.7) * .13, 0, 1);
    for (let k = 0; k < 4; k++) { const m = (gew[q + k] * (1 - fu) + gew[q + 4 + k] * fu) * (1 - fv) + (gew[q + G * 4 + k] * (1 - fu) + gew[q + G * 4 + 4 + k] * fu) * fv, A = FARBEN[k], B = TIEFER[k]; r += m * (A[0] + (B[0] - A[0]) * nass); gr += m * (A[1] + (B[1] - A[1]) * nass); bl += m * (A[2] + (B[2] - A[2]) * nass); }
    const licht = klemme((hoehe(x - 2, z - 2) - hoehe(x + 2, z + 2)) * -.11 * glatt(178, 160, Math.max(Math.abs(x), Math.abs(z))) + 1, .74, 1.2), kh = kahl(x, z) * .5; r = (r + (250 - r) * kh) * licht; gr = (gr + (226 - gr) * kh) * licht; bl = (bl + (176 - bl) * kh) * licht;
    const fe = Math.hypot(x - FELS[0], z - FELS[1]); if (fe < 46) { const m = 1 - glatt(28, 46, fe + w1 * 4); r += (FELS[2] - r) * m * .7; gr += (FELS[3] - gr) * m * .7; bl += (FELS[4] - bl) * m * .7; }
    if (h < .35) { const t = glatt(.35, -2.1, h), ufer = Math.exp(-((h - .02) ** 2) * 60); r += ((74 - 40 * t) - r) * glatt(.35, -.1, h); gr += ((196 - 58 * t) - gr) * glatt(.35, -.1, h); bl += ((214 - 6 * t) - bl) * glatt(.35, -.1, h); r += ufer * 60; gr += ufer * 34; bl += ufer * 26; const we = Math.max(0, Math.sin(j * .62 + Math.sin(i * .16) * 1.6) - .86) * 220 * t; r += we; gr += we; bl += we; }
    const rand = Math.min(i, j, n - 1 - i, n - 1 - j) + w1 * 4 + nass * 3, pa = glatt(4, 17, rand), kante = Math.exp(-((rand - 16) ** 2) * .05) * .16, ko = korn() * 9, o = (j * n + i) * 4;
    d[o] = 255 + (r * (1 - kante) + ko - 255) * pa; d[o + 1] = 246 + (gr * (1 - kante) + ko - 246) * pa; d[o + 2] = 230 + (bl * (1 - kante) + ko - 230) * pa; d[o + 3] = 255;
  } }
  g.putImageData(b, 0, 0); return l;
}
function weich(g, punkte) { g.beginPath(); punkte.forEach(([x, z], i) => { const [a, b] = aufKarte(x, z); if (!i) g.moveTo(a, b); else if (i < punkte.length - 1) { const [c, d] = aufKarte(...punkte[i + 1]); g.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2); } else g.lineTo(a, b); }); }
const fleck = (g, x, y, r, f, a = 1, q = 1) => { g.globalAlpha = a; g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, r * q, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
function baum(g, x, y, s, f, f2) { fleck(g, x + s * .3, y + s * .9, s * .9, "#2a2448", .13, .4); g.fillStyle = "#8a5a34"; g.fillRect(x - s * .13, y, s * .26, s); fleck(g, x, y - s * .3, s * .82, f2); fleck(g, x - s * .16, y - s * .48, s * .6, f); }
function haus(g, x, y, s, dach, hoch = 1) { fleck(g, x + s * .3, y + s * .5, s * 1.1, "#2a2448", .15, .35); g.fillStyle = "#fff0d8"; g.fillRect(x - s * .7, y - s * .5 * hoch, s * 1.4, s * hoch); g.fillStyle = dach; g.beginPath(); g.moveTo(x - s, y - s * .4 * hoch); g.lineTo(x, y - s * (.7 + .6 * hoch)); g.lineTo(x + s, y - s * .4 * hoch); g.closePath(); g.fill(); g.fillStyle = "#ffc02e"; g.fillRect(x - s * .42, y - s * .15, s * .3, s * .32); g.fillRect(x + s * .12, y - s * .15, s * .3, s * .32); }
function funke(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .26 : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(w) * q, y + Math.sin(w) * q); } g.closePath(); g.fill(); }

// ---------- Wahrzeichen im Hagebuttental ----------
function tal(g, dinge, h) {
  h(-16, 90, 19, "#ef5a5a"); h(18, 88, 16, "#4a78d8"); h(19, 105, 16, "#8f5fe0"); h(-19, 108, 15, "#e8952c"); h(-47, 122, 19, "#c9503c"); h(-122, 27, 13, "#1fa596"); h(-106, 25, 13, "#ff8a5a"); h(-138, 11, 13, "#4a78d8"); h(130, 24, 12, "#ffb52e");
  dinge.push([98, () => { const [x, y] = aufKarte(0, 98); fleck(g, x, y, 14, "#c9a0e8", 1, .62); fleck(g, x, y - 1, 10.500, "#4ab6e8", 1, .6); g.fillStyle = "#ffc02e"; funke(g, x, y - 14, 10); }]);
  dinge.push([60, () => { const [x, y] = aufKarte(-120, 60); g.save(); g.translate(x, y); g.rotate(-.2); g.fillStyle = "#a8602c"; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, 20, 22, 0); g.closePath(); g.fill(); g.strokeStyle = "#7c4a22"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -32); g.stroke(); g.fillStyle = "#fff3d6"; g.beginPath(); g.moveTo(3, -30); g.quadraticCurveTo(20, -18, 18, -5); g.lineTo(3, -5); g.fill(); g.restore(); }]);
  dinge.push([14, () => { const [x, y] = aufKarte(112, 6); fleck(g, x, y - 26, 18, "#ff6a5c", 1, 1.12); fleck(g, x, y - 26, 7, "#ffd08a", 1, 2.800); g.fillStyle = "#a8703c"; g.fillRect(x - 5, y + 1, 10, 8); }]);
  dinge.push([-157, () => { const [x, y] = aufKarte(-22, -157); baum(g, x, y, 30, "#ff8fb4", "#e8508a"); g.fillStyle = "#ffe08a"; for (const [a, b] of [[-14, -20], [10, -26], [2, -6], [17, -8]]) funke(g, x + a, y + b, 5); }]);
  dinge.push([-150, () => { const [x, y] = aufKarte(76, -146); fleck(g, x + 8, y + 26, 44, "#2a2448", .2, .3); g.fillStyle = "#7c5ce0"; g.beginPath(); g.moveTo(x - 21, y + 28); g.lineTo(x - 14, y - 26); g.lineTo(x + 14, y - 26); g.lineTo(x + 21, y + 28); g.fill(); g.fillStyle = "#4b2f9a"; g.beginPath(); g.moveTo(x - 21, y - 22); g.lineTo(x, y - 50); g.lineTo(x + 21, y - 22); g.fill(); g.fillStyle = "#ffd23c"; g.fillRect(x - 5, y + 10, 10, 18); g.fillRect(x - 4, y - 12, 8, 9); g.save(); g.translate(x, y - 24); g.rotate(.4); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = "#ffe6b0"; g.fillRect(1, -46, 11, 38); g.fillStyle = "#c98a2c"; g.fillRect(-1.5, -48, 3, 48); } g.restore(); fleck(g, x, y - 24, 4.500, "#ffc02e"); }]);
}
// ---------- Wahrzeichen in Überberg ----------
const form = (g, f, ...p) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); g.fill(); };
const kasten = (g, f, x, y, b, h, r = 3) => { g.fillStyle = f; g.beginPath(); g.roundRect ? g.roundRect(x, y, b, h, r) : g.rect(x, y, b, h); g.fill(); };
const linie = (g, f, d, ...p) => { g.strokeStyle = f; g.lineWidth = d; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); };
function glas(g, x, y, s, inhalt) { kasten(g, inhalt, x - s * .5, y - s * .62, s, s * 1.2, s * .24); g.globalAlpha = .5; kasten(g, "#fff", x - s * .36, y - s * .45, s * .16, s * .8, s * .08); g.globalAlpha = 1; kasten(g, "#ef3e5b", x - s * .46, y - s * .88, s * .92, s * .3, s * .08); }
function treibhaus(g, x, y, s) {
  fleck(g, x + s * .3, y + s * .6, s * 1.2, "#2a2448", .15, .35); g.fillStyle = "#bff3e4"; g.beginPath(); g.moveTo(x - s, y + s * .6); g.lineTo(x - s, y - s * .1); g.quadraticCurveTo(x, y - s * 1.3, x + s, y - s * .1); g.lineTo(x + s, y + s * .6); g.closePath(); g.fill(); g.strokeStyle = "#1f8f7e"; g.lineWidth = 2.6; g.stroke();
  linie(g, "#1f8f7e", 1.8, [x, y - s * .7], [x, y + s * .6]); linie(g, "#1f8f7e", 1.8, [x - s, y], [x + s, y]); fleck(g, x - s * .45, y + s * .3, s * .22, "#ff4fa0"); fleck(g, x + s * .45, y + s * .32, s * .24, "#ffb02e");
}
function ueberberg(g, { h, male }) {
  const K = DORF, S = SEE, G = BURG;
  male(K.x, -199, () => { const [x, y] = aufKarte(K.x, K.z); fleck(g, x, y, 62, "#fff0c4", .75, .8); });      // heller Dorfgrund
  for (const [x, z, s, f, k] of [[0, -21, 20, "#c9503c", 1.2], [-14, -4, 18, "#ef8a2e"], [17, -11, 14, "#4a78d8"], [20, 5, 15, "#8f5fe0"], [-19, 9, 14, "#1fa596"], [12, 17, 14, "#ef5a5a"], [-9, 20, 13, "#ffb52e"]]) h(K.x + x, K.z + z, s, f, k);
  male(K.x, K.z, (x, y) => { fleck(g, x, y, 13, "#e8b06a", 1, .62); fleck(g, x, y - 1, 9.5, "#4ab6e8", 1, .6); });
  // Kochtopfbrücke: dort, wo der Weg zur Alm den Mostbach kreuzt
  let q = BACH[0], weit = 1e9; for (const p of BACH) for (const w of WEGE[0]) { const d = Math.hypot(p[0] - w[0], p[1] - w[1]); if (d < weit) { weit = d; q = [(p[0] + w[0]) / 2, (p[1] + w[1]) / 2]; } }
  male(q[0], q[1], (x, y) => { fleck(g, x, y + 10, 24, "#2a2448", .2, .35); g.strokeStyle = "#8a4322"; g.lineWidth = 5; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 21, y - 2, 6, 0, 7); g.stroke(); } kasten(g, "#d9743a", x - 20, y - 13, 40, 24, 9); kasten(g, "#f6a262", x - 22, y - 15, 44, 7, 3.5); g.globalAlpha = .55; kasten(g, "#ffd9a8", x - 14, y - 5, 5, 12, 2.5); g.globalAlpha = 1; });
  for (const [x, z] of [[48, 74], [62, 82], [54, 92], [66, 96], [44, 88]]) male(x, z, (a, c) => { baum(g, a, c, 14, "#ffc23c", "#e0862a"); for (const [i, j] of [[-6, -8], [4, -4], [6, -12]]) fleck(g, a + i, c + j, 2.4, "#ef3e5b"); });
  male(70, 66, (a, c) => { baum(g, a, c, 22, "#ffb52e", "#d9642a"); fleck(g, a + 4, c - 12, 5, "#ef2e4a"); });
  male(38, 124, (x, y) => { for (const [i, j] of [[-24, 8], [20, 12], [-14, 20], [26, -4], [6, 22]]) { fleck(g, x + i, y + j, 6, "#ff8a2e", 1, .8); fleck(g, x + i, y + j - 4, 1.8, "#3fa857"); } linie(g, "#8a5a34", 3.5, [x, y + 12], [x, y - 14]); linie(g, "#8a5a34", 3.5, [x - 13, y - 6], [x + 13, y - 6]); kasten(g, "#4a78d8", x - 7, y - 9, 14, 13, 3); fleck(g, x, y - 16, 6, "#ffe0a0"); form(g, "#c9503c", [x - 10, y - 19], [x, y - 32], [x + 10, y - 19]); });
  male(-46, 126, (x, y) => { kasten(g, "#a8703c", x - 20, y - 4, 40, 8, 2); g.strokeStyle = "#a8602c"; g.lineWidth = 4; g.beginPath(); g.arc(x - 24, y - 4, 13, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = Math.cos(i * .785) * 13, b = Math.sin(i * .785) * 13; linie(g, "#a8602c", 2.5, [x - 24 + a, y - 4 + b], [x - 24 - a, y - 4 - b]); } });
  // Alm
  h(-112, 7, 18, "#ef5a5a"); h(-98, 34, 13, "#ff8f5a"); h(-128, 12, 13, "#8f5fe0");
  male(-138, 60, (x, y) => { fleck(g, x + 6, y + 12, 24, "#2a2448", .16, .35); g.fillStyle = "#f2c24a"; g.beginPath(); g.moveTo(x - 20, y + 13); g.quadraticCurveTo(x - 20, y - 22, x, y - 27); g.quadraticCurveTo(x + 20, y - 22, x + 20, y + 13); g.closePath(); g.fill(); kasten(g, "#b86a2c", x - 7, y - 4, 14, 17, 6); });
  male(-156, 24, (x, y) => { form(g, "#8a78d8", [x - 27, y + 14], [x - 3, y - 32], [x + 25, y + 14]); form(g, "#ffb0c8", [x - 12, y - 14], [x - 3, y - 32], [x + 9, y - 12], [x + 1, y - 17]); g.strokeStyle = "#c98a4a"; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x - 4, y + 2); g.quadraticCurveTo(x + 16, y + 18, x + 26, y + 6); g.stroke(); });
  male(S.x, S.z, (x, y) => { fleck(g, x, y, S.r * M + 4, "#fff3d6", .9, .8); fleck(g, x, y, S.r * M, "#ff9fb4", 1, .8); fleck(g, x, y - 3, S.r * M * .72, "#7fb4f6", 1, .7); g.fillStyle = "#fff6cf"; funke(g, x + 8, y - 6, 6); });
  male(-120, -46, (x, y) => { fleck(g, x, y + 8, 24, "#4a3f8c", .9, .5); for (const [i, k, f] of [[-15, 22, "#5fe0d0"], [-4, 34, "#c48af8"], [8, 27, "#ff8fb4"], [18, 17, "#7fb4f6"]]) form(g, f, [x + i - 6, y + 10], [x + i - 4, y + 10 - k * .7], [x + i, y + 10 - k], [x + i + 5, y + 10 - k * .65], [x + i + 6, y + 10]); });
  // Seilbahn über alle Stationen
  male(0, -198, () => { const p = GONDELN2.map((o) => aufKarte(o.x, o.z)); g.globalAlpha = .75; linie(g, "#7c4a22", 2.2, p[1], p[0], p[2]); linie(g, "#7c4a22", 2.2, p[0], p[3]); g.globalAlpha = 1; });
  for (const o of GONDELN2) male(o.x, o.z, (x, y) => { linie(g, "#7c4a22", 2.2, [x, y - 21], [x, y - 12]); kasten(g, "#ef3e5b", x - 9, y - 13, 18, 14, 4); kasten(g, "#fff3d6", x - 6, y - 10, 12, 5, 1.5); });
  // Glashauswald
  male(104, 10, (x, y) => treibhaus(g, x, y, 24)); male(122, 6, (x, y) => treibhaus(g, x, y, 15)); male(94, 28, (x, y) => treibhaus(g, x, y, 14));
  male(138, 46, (x, y) => { fleck(g, x, y, 30, "#e9c98a", 1, .62); fleck(g, x, y, 25, "#3fd0c0", 1, .58); for (const [i, j, r] of [[-9, -12, 7], [2, -20, 9], [11, -9, 6]]) fleck(g, x + i, y + j, r, "#fff", .75); fleck(g, x - 11, y + 5, 5, "#ff9ac0", 1, .6); });
  male(150, -18, (x, y) => { haus(g, x, y, 18, "#8f5fe0", 1.2); glas(g, x + 24, y + 8, 14, "#ffd23c"); });
  // Scherbenküste
  h(-52, -72, 13, "#4a78d8"); h(-68, -70, 12, "#ff8a5a");
  male(-76, -104, (x, y) => { form(g, "#3f6fd0", [x - 24, y - 2], [x + 24, y - 2], [x + 15, y + 13], [x - 15, y + 13]); linie(g, "#7c4a22", 3, [x, y], [x, y - 34]); form(g, "#fff3d6", [x + 3, y - 32], [x + 21, y - 7], [x + 3, y - 7]); form(g, "#ff8a9a", [x - 3, y - 27], [x - 16, y - 7], [x - 3, y - 7]); });
  male(44, -90, (x, y) => { fleck(g, x + 8, y + 16, 18, "#2a2448", .2, .35); g.globalAlpha = .5; form(g, "#fff0a0", [x, y - 36], [x + 128, y - 92], [x + 132, y - 52]); g.globalAlpha = 1; form(g, "#fff6e6", [x - 11, y + 17], [x - 7, y - 28], [x + 7, y - 28], [x + 11, y + 17]); form(g, "#ef3e5b", [x - 10, y + 4], [x - 9, y - 7], [x + 9, y - 7], [x + 10, y + 4]); form(g, "#ef3e5b", [x - 8, y - 18], [x - 7, y - 28], [x + 7, y - 28], [x + 8, y - 18]); kasten(g, "#ffd23c", x - 7, y - 40, 14, 12, 3); form(g, "#4b2f9a", [x - 10, y - 39], [x, y - 51], [x + 10, y - 39]); });
  male(112, -88, (x, y) => { for (const [i, j, f] of [[-20, 6, "#ff5a6e"], [-6, -8, "#ff9a4a"], [10, 4, "#c06cf0"], [23, -5, "#ff5a9e"]]) { linie(g, f, 5, [x + i, y + j + 11], [x + i, y + j - 7]); linie(g, f, 4, [x + i, y + j + 3], [x + i - 7, y + j - 6]); linie(g, f, 4, [x + i, y + j + 1], [x + i + 7, y + j - 9]); } });
  male(-118, -88, (x, y) => { fleck(g, x, y, 32, "#ffe6ae", 1, .55); for (const [i, j] of [[-15, 1], [3, -7], [14, 5]]) { kasten(g, "#a8602c", x + i - 6, y + j - 5, 13, 10, 2); g.fillStyle = "#ffc02e"; g.fillRect(x + i - 1, y + j - 2, 3, 4); } });
  // Der Große Keller: Klippe mit Tür und Gläsern
  male(G.x, G.z + 20, (x, y) => {
    fleck(g, x, y + 16, 74, "#2a2448", .16, .3); for (const [i, j, s, f] of [[-46, -48, 27, "#ffb02e"], [-15, -62, 33, "#ff6f91"], [20, -58, 30, "#5fd0a0"], [51, -43, 25, "#a77bff"]]) glas(g, x + i, y + j + 12, s, f);
    g.fillStyle = "#b8587a"; g.beginPath(); g.moveTo(x - 78, y + 18); g.quadraticCurveTo(x - 74, y - 28, x - 30, y - 33); g.quadraticCurveTo(x, y - 42, x + 34, y - 32); g.quadraticCurveTo(x + 76, y - 27, x + 80, y + 18); g.closePath(); g.fill(); g.globalAlpha = .5; linie(g, "#ff9a9a", 6, [x - 60, y - 12], [x - 24, y - 21], [x + 26, y - 20], [x + 62, y - 9]); g.globalAlpha = 1;
    const t = aufKarte(RAMPE.at(-1)[0], 0)[0]; fleck(g, t, y, 25, "#ffd86a", .45); kasten(g, "#7c3f22", t - 13, y - 14, 26, 32, 12); kasten(g, "#ffd23c", t - 8.5, y - 9, 17, 27, 8); fleck(g, t + 4, y + 6, 2, "#7c3f22");
  });
}

function* malen() {
  const blatt = yield* aquarell(); yield;
  const l = document.createElement("canvas"); l.width = l.height = KARTE_PX; const g = l.getContext("2d"), z = zufall(77); g.imageSmoothingQuality = "high"; g.drawImage(blatt, 0, 0, KARTE_PX, KARTE_PX); g.lineCap = g.lineJoin = "round";
  if (ZWEI) for (const [w, f, a] of [[17, "#fff3d6", .75], [12, "#a8431c", 1], [7, "#e8702a", 1], [2.5, "#ffe08a", .9]]) { g.lineWidth = w; g.strokeStyle = f; g.globalAlpha = a; weich(g, BACH); g.stroke(); }   // Mostbach
  for (const [w, f, a, strich] of [[17, "#fff3d6", .55, []], [9, "#fbe0a8", .95, []], [2.4, "#c98a4a", .55, [7, 10]]]) { g.lineWidth = w; g.strokeStyle = f; g.globalAlpha = a; g.setLineDash(strich); for (const p of WEGE) { weich(g, p); g.stroke(); } }
  g.setLineDash([]); g.globalAlpha = 1; g.strokeStyle = "#a8703c"; for (const [a, b, c, d] of STEGE.filter((s) => !s.dorf)) { const q = b - a > d - c; g.lineWidth = Math.min(b - a, d - c) * M + 2; g.beginPath(); g.moveTo(...(q ? aufKarte(a, (c + d) / 2) : aufKarte((a + b) / 2, c))); g.lineTo(...(q ? aufKarte(b, (c + d) / 2) : aufKarte((a + b) / 2, d))); g.stroke(); }
  yield;
  // Bewuchs, von Norden nach Süden gemalt
  const pf = []; for (let i = 0; i < 2600; i++) { const x = z() * 372 - 186, y = z() * 372 - 186, t = z(); if (hoehe(x, y) < .7 || kahl(x, y) > .12 || Math.hypot(x - FELS[0], y - FELS[1]) < 38 || ZWEI && (Math.hypot(x - SEE.x, y - SEE.z) < SEE.r + 3 || Math.hypot(x - DORF.x, y - DORF.z) < 26)) continue; const w = gegend(x, y), k = w.indexOf(Math.max(...w)); if (t < (WALD ? WALD[k][0] : [.12, .11, .05, .42][k])) pf.push([x, y, k, z()]); else if (t > [.62, .86, .96, .94][k]) pf.push([x, y, k + 4, z()]); }
  yield;
  const dinge = pf.map((p) => [p[1], () => { const [x, y] = aufKarte(p[0], p[1]), v = p[3];
    if (WALD && p[2] < 4) { const [, s, f] = WALD[p[2]], c = f[v * 97 % f.length | 0]; baum(g, x, y, s + v * 5, c[0], c[1]); } else if (p[2] === 0) baum(g, x, y, 9 + v * 4, v < .5 ? "#ffb0c8" : "#c9a4f4", v < .5 ? "#e878a8" : "#8f68d8"); else if (p[2] === 1) baum(g, x, y, 9 + v * 5, v < .3 ? "#ffd0dc" : "#a8dc6a", v < .3 ? "#ff94b0" : "#57b05a"); else if (p[2] === 2) baum(g, x, y, 8 + v * 3, "#7cd6b4", "#2f9f90"); else if (p[2] === 3) { baum(g, x, y, 11 + v * 6, v < .5 ? "#3fbfa8" : "#4a86d8", v < .5 ? "#1f7f86" : "#2c4fa0"); if (v > .7) fleck(g, x + 9, y + 9, 2.6, "#b8fff0", .95); }
    else { const f = TUPFER[p[2] - 4]; for (let i = 0; i < 4; i++) fleck(g, x + Math.sin(i * 2.2 + v * 6) * 5, y + Math.cos(i * 1.7 + v * 9) * 4, 1.7 + v, f[i % 3], .95); } }]);
  const h = (x, y, s, f, k) => dinge.push([y, () => haus(g, ...aufKarte(x, y), s, f, k)]);
  const bilder = { h, male: (x, y, fn) => dinge.push([y, () => { const [a, b] = aufKarte(x, y); fn(a, b); }]) };
  if (ZWEI) ueberberg(g, bilder); else tal(g, dinge, h);
  dinge.sort((a, b) => a[0] - b[0]); for (let i = 0; i < dinge.length; i++) { if (i % 60 === 0) yield; dinge[i][1](); }
  return l;
}
// Vorab in kleinen Scheiben malen, damit weder das Spiel stockt noch das erste Öffnen wartet
let arbeit = null;
const mal = (ms) => { if (grund) return; arbeit ||= malen(); const t = performance.now(); do { const r = arbeit.next(); if (r.done) { grund = r.value; arbeit = null; return; } } while (performance.now() - t < ms); };
export function karteVorbereiten() { if (grund) return; mal(3); if (!grund) setTimeout(karteVorbereiten, 30); }
export function maleKarte(leinwand, R) {
  mal(Infinity); if (leinwand.width !== KARTE_PX) leinwand.width = leinwand.height = KARTE_PX; const g = leinwand.getContext("2d"); g.globalCompositeOperation = "source-over"; g.drawImage(grund, 0, 0);
  const z = zufall(5), fl = R?.quests?.flaechen?.() || []; g.globalCompositeOperation = "soft-light";
  for (const [x, y, r] of fl) { const [a, b] = aufKarte(x, y), q = Math.min(r, 60) * M, v = g.createRadialGradient(a, b, 0, a, b, q); v.addColorStop(0, "rgba(255,226,120,.75)"); v.addColorStop(1, "rgba(255,226,120,0)"); g.fillStyle = v; g.fillRect(a - q, b - q, q * 2, q * 2); }
  g.globalCompositeOperation = "source-over";
  for (const [x, y, r] of fl) { const n = Math.min(16, 5 + r / 4 | 0); for (let i = 0; i < n; i++) { const w = i * 2.4 + z(), q = Math.sqrt((i + .5) / n) * Math.min(r, 60) * .85, [a, b] = aufKarte(x + Math.cos(w) * q, y + Math.sin(w) * q), s = 5 + z() * 6; if (a < 24 || b < 24 || a > KARTE_PX - 24 || b > KARTE_PX - 24) continue; g.fillStyle = "rgba(255,186,40,.34)"; g.beginPath(); g.arc(a, b, s * 1.25, 0, 7); g.fill(); g.fillStyle = "#ffb01e"; funke(g, a, b, s * 1.25); g.fillStyle = "#fff6cf"; funke(g, a, b, s * .62); } }
}

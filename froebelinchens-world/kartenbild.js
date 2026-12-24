// Fröbelinchens World – die gemalte Karte: Aquarell aus Höhe, Gegenden und Wegen, dazu goldene Funken an erledigten Orten.
import { HALB, hoehe, kahl, gegend, WEGE, STEGE, zufall, glatt, klemme } from "./karte.js";

export const KARTE_PX = 1200, M = KARTE_PX / (HALB * 2);                          // Bildpunkte je Meter
export const aufKarte = (x, z) => [(x + HALB) * M, (z + HALB) * M];
// Orte mit Namen auf der Karte; art bestimmt die Größe der Schrift
export const KARTENORTE = [
  { id: "dorf", name: "Hagebuttenhof", x: 0, z: 106, gross: true }, { id: "stegheim", name: "Stegheim", x: -108, z: 40, gross: true }, { id: "hoehen", name: "Lavendelhöhen", x: 112, z: 20, gross: true },
  { id: "wald", name: "Leuchtwald", x: -24, z: -92, gross: true }, { id: "muehle", name: "Wundermühle", x: 74, z: -128, gross: true, nach: 26 },
  { id: "scheune", name: "Alte Scheune", x: -50, z: 135 }, { id: "bucht", name: "Muschelbucht", x: -104, z: 97 }, { id: "distel", name: "Distelfeld", x: 146, z: 58 }, { id: "kante", name: "Felskante", x: 148, z: -26 }, { id: "herz", name: "Herzbaum", x: -30, z: -148 },
];
const FARBEN = [[178, 146, 232], [168, 214, 104], [246, 214, 146], [66, 168, 152]];   // Höhen, Wiesen, See, Wald
const TIEFER = [[126, 96, 204], [92, 178, 88], [232, 166, 110], [40, 92, 142]];
let grund = null;

function rausch(x, y) { return Math.sin(x * .131 + Math.sin(y * .093) * 1.7) * .5 + Math.sin(y * .171 + Math.sin(x * .077 + 2) * 1.9) * .5; }
function aquarell() {
  const n = KARTE_PX / 2, l = document.createElement("canvas"); l.width = l.height = n; const g = l.getContext("2d"), b = g.createImageData(n, n), d = b.data, schritt = HALB * 2 / n;
  const G = 101, gew = new Float32Array(G * G * 4); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) gew.set(gegend(i * 4 - HALB, j * 4 - HALB), (j * G + i) * 4);
  let s = 12345; const korn = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff - .5; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const w1 = rausch(i, j), x = klemme(i * schritt - HALB + w1 * 1.1, -199, 199), z = klemme(j * schritt - HALB + rausch(j + 90, i) * 1.1, -199, 199), h = hoehe(x, z);
    const u = klemme((x + HALB) / 4, 0, G - 1.01), v = klemme((z + HALB) / 4, 0, G - 1.01), a = u | 0, c = v | 0, fu = u - a, fv = v - c, q = (c * G + a) * 4; let r = 0, gr = 0, bl = 0;
    const nass = klemme(.5 + rausch(i * .45 + 40, j * .45) * .42 + rausch(i * 1.9, j * 1.7) * .13, 0, 1);
    for (let k = 0; k < 4; k++) { const m = (gew[q + k] * (1 - fu) + gew[q + 4 + k] * fu) * (1 - fv) + (gew[q + G * 4 + k] * (1 - fu) + gew[q + G * 4 + 4 + k] * fu) * fv, A = FARBEN[k], B = TIEFER[k]; r += m * (A[0] + (B[0] - A[0]) * nass); gr += m * (A[1] + (B[1] - A[1]) * nass); bl += m * (A[2] + (B[2] - A[2]) * nass); }
    const licht = klemme((hoehe(x - 2, z - 2) - hoehe(x + 2, z + 2)) * -.11 * glatt(178, 160, Math.max(Math.abs(x), Math.abs(z))) + 1, .74, 1.2), kh = kahl(x, z) * .5; r = (r + (250 - r) * kh) * licht; gr = (gr + (226 - gr) * kh) * licht; bl = (bl + (176 - bl) * kh) * licht;
    if (Math.hypot(x - 72, z + 146) < 46) { const m = 1 - glatt(28, 46, Math.hypot(x - 72, z + 146) + w1 * 4); r += (150 - r) * m * .7; gr += (112 - gr) * m * .7; bl += (226 - bl) * m * .7; }
    if (h < .35) { const t = glatt(.35, -2.1, h), ufer = Math.exp(-((h - .02) ** 2) * 60); r += ((74 - 40 * t) - r) * glatt(.35, -.1, h); gr += ((196 - 58 * t) - gr) * glatt(.35, -.1, h); bl += ((214 - 6 * t) - bl) * glatt(.35, -.1, h); r += ufer * 60; gr += ufer * 34; bl += ufer * 26; const we = Math.max(0, Math.sin(j * .62 + Math.sin(i * .16) * 1.6) - .86) * 220 * t; r += we; gr += we; bl += we; }
    const rand = Math.min(i, j, n - 1 - i, n - 1 - j) + w1 * 4 + nass * 3, pa = glatt(4, 17, rand), kante = Math.exp(-((rand - 16) ** 2) * .05) * .16, ko = korn() * 9, o = (j * n + i) * 4;
    d[o] = 255 + (r * (1 - kante) + ko - 255) * pa; d[o + 1] = 246 + (gr * (1 - kante) + ko - 246) * pa; d[o + 2] = 230 + (bl * (1 - kante) + ko - 230) * pa; d[o + 3] = 255;
  }
  g.putImageData(b, 0, 0); return l;
}
function weich(g, punkte) { g.beginPath(); punkte.forEach(([x, z], i) => { const [a, b] = aufKarte(x, z); if (!i) g.moveTo(a, b); else if (i < punkte.length - 1) { const [c, d] = aufKarte(...punkte[i + 1]); g.quadraticCurveTo(a, b, (a + c) / 2, (b + d) / 2); } else g.lineTo(a, b); }); }
const fleck = (g, x, y, r, f, a = 1, q = 1) => { g.globalAlpha = a; g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, r * q, 0, 0, 7); g.fill(); g.globalAlpha = 1; };
function baum(g, x, y, s, f, f2) { fleck(g, x + s * .3, y + s * .9, s * .9, "#2a2448", .13, .4); g.fillStyle = "#8a5a34"; g.fillRect(x - s * .13, y, s * .26, s); fleck(g, x, y - s * .3, s * .82, f2); fleck(g, x - s * .16, y - s * .48, s * .6, f); }
function haus(g, x, y, s, dach, hoch = 1) { fleck(g, x + s * .3, y + s * .5, s * 1.1, "#2a2448", .15, .35); g.fillStyle = "#fff0d8"; g.fillRect(x - s * .7, y - s * .5 * hoch, s * 1.4, s * hoch); g.fillStyle = dach; g.beginPath(); g.moveTo(x - s, y - s * .4 * hoch); g.lineTo(x, y - s * (.7 + .6 * hoch)); g.lineTo(x + s, y - s * .4 * hoch); g.closePath(); g.fill(); g.fillStyle = "#ffc02e"; g.fillRect(x - s * .42, y - s * .15, s * .3, s * .32); g.fillRect(x + s * .12, y - s * .15, s * .3, s * .32); }
function funke(g, x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * .26 : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(w) * q, y + Math.sin(w) * q); } g.closePath(); g.fill(); }

function malen() {
  const l = document.createElement("canvas"); l.width = l.height = KARTE_PX; const g = l.getContext("2d"), z = zufall(77); g.imageSmoothingQuality = "high"; g.drawImage(aquarell(), 0, 0, KARTE_PX, KARTE_PX); g.lineCap = g.lineJoin = "round";
  for (const [w, f, a, strich] of [[17, "#fff3d6", .55, []], [9, "#fbe0a8", .95, []], [2.4, "#c98a4a", .55, [7, 10]]]) { g.lineWidth = w; g.strokeStyle = f; g.globalAlpha = a; g.setLineDash(strich); for (const p of WEGE) { weich(g, p); g.stroke(); } }
  g.setLineDash([]); g.globalAlpha = 1; g.strokeStyle = "#a8703c"; for (const [a, b, c, d] of STEGE.filter((s) => !s.dorf)) { const q = b - a > d - c; g.lineWidth = Math.min(b - a, d - c) * M + 2; g.beginPath(); g.moveTo(...(q ? aufKarte(a, (c + d) / 2) : aufKarte((a + b) / 2, c))); g.lineTo(...(q ? aufKarte(b, (c + d) / 2) : aufKarte((a + b) / 2, d))); g.stroke(); }
  // Bewuchs, von Norden nach Süden gemalt
  const pf = []; for (let i = 0; i < 2600; i++) { const x = z() * 372 - 186, y = z() * 372 - 186, t = z(); if (hoehe(x, y) < .7 || kahl(x, y) > .12 || Math.hypot(x - 72, y + 146) < 38) continue; const w = gegend(x, y), k = w.indexOf(Math.max(...w)); if (t < [.12, .11, .05, .42][k]) pf.push([x, y, k, z()]); else if (t > [.62, .86, .96, .94][k]) pf.push([x, y, k + 4, z()]); }
  const dinge = pf.map((p) => [p[1], () => { const [x, y] = aufKarte(p[0], p[1]), v = p[3];
    if (p[2] === 0) baum(g, x, y, 9 + v * 4, v < .5 ? "#ffb0c8" : "#c9a4f4", v < .5 ? "#e878a8" : "#8f68d8"); else if (p[2] === 1) baum(g, x, y, 9 + v * 5, v < .3 ? "#ffd0dc" : "#a8dc6a", v < .3 ? "#ff94b0" : "#57b05a"); else if (p[2] === 2) baum(g, x, y, 8 + v * 3, "#7cd6b4", "#2f9f90"); else if (p[2] === 3) { baum(g, x, y, 11 + v * 6, v < .5 ? "#3fbfa8" : "#4a86d8", v < .5 ? "#1f7f86" : "#2c4fa0"); if (v > .7) fleck(g, x + 9, y + 9, 2.6, "#b8fff0", .95); }
    else { const f = [["#8f5fe0", "#b48af4", "#7a4fd0"], ["#ff6b8a", "#ffc93c", "#fff"], ["#ff8a5a", "#fff", "#1fa596"], ["#7cffe4", "#ff9adf", "#ffe66b"]][p[2] - 4]; for (let i = 0; i < 4; i++) fleck(g, x + Math.sin(i * 2.2 + v * 6) * 5, y + Math.cos(i * 1.7 + v * 9) * 4, 1.7 + v, f[i % 3], .95); } }]);
  const h = (x, y, s, f, k) => dinge.push([y, () => haus(g, ...aufKarte(x, y), s, f, k)]);
  h(-16, 90, 19, "#ef5a5a"); h(18, 88, 16, "#4a78d8"); h(19, 105, 16, "#8f5fe0"); h(-19, 108, 15, "#e8952c"); h(-47, 122, 19, "#c9503c"); h(-122, 27, 13, "#1fa596"); h(-106, 25, 13, "#ff8a5a"); h(-138, 11, 13, "#4a78d8"); h(130, 24, 12, "#ffb52e");
  dinge.push([98, () => { const [x, y] = aufKarte(0, 98); fleck(g, x, y, 14, "#c9a0e8", 1, .62); fleck(g, x, y - 1, 10.500, "#4ab6e8", 1, .6); g.fillStyle = "#ffc02e"; funke(g, x, y - 14, 10); }]);
  dinge.push([60, () => { const [x, y] = aufKarte(-120, 60); g.save(); g.translate(x, y); g.rotate(-.2); g.fillStyle = "#a8602c"; g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(0, 20, 22, 0); g.closePath(); g.fill(); g.strokeStyle = "#7c4a22"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -32); g.stroke(); g.fillStyle = "#fff3d6"; g.beginPath(); g.moveTo(3, -30); g.quadraticCurveTo(20, -18, 18, -5); g.lineTo(3, -5); g.fill(); g.restore(); }]);
  dinge.push([14, () => { const [x, y] = aufKarte(112, 6); fleck(g, x, y - 26, 18, "#ff6a5c", 1, 1.12); fleck(g, x, y - 26, 7, "#ffd08a", 1, 2.800); g.fillStyle = "#a8703c"; g.fillRect(x - 5, y + 1, 10, 8); }]);
  dinge.push([-157, () => { const [x, y] = aufKarte(-22, -157); baum(g, x, y, 30, "#ff8fb4", "#e8508a"); g.fillStyle = "#ffe08a"; for (const [a, b] of [[-14, -20], [10, -26], [2, -6], [17, -8]]) funke(g, x + a, y + b, 5); }]);
  dinge.push([-150, () => { const [x, y] = aufKarte(76, -146); fleck(g, x + 8, y + 26, 44, "#2a2448", .2, .3); g.fillStyle = "#7c5ce0"; g.beginPath(); g.moveTo(x - 21, y + 28); g.lineTo(x - 14, y - 26); g.lineTo(x + 14, y - 26); g.lineTo(x + 21, y + 28); g.fill(); g.fillStyle = "#4b2f9a"; g.beginPath(); g.moveTo(x - 21, y - 22); g.lineTo(x, y - 50); g.lineTo(x + 21, y - 22); g.fill(); g.fillStyle = "#ffd23c"; g.fillRect(x - 5, y + 10, 10, 18); g.fillRect(x - 4, y - 12, 8, 9); g.save(); g.translate(x, y - 24); g.rotate(.4); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.fillStyle = "#ffe6b0"; g.fillRect(1, -46, 11, 38); g.fillStyle = "#c98a2c"; g.fillRect(-1.5, -48, 3, 48); } g.restore(); fleck(g, x, y - 24, 4.500, "#ffc02e"); }]);
  dinge.sort((a, b) => a[0] - b[0]).forEach((d) => d[1]());
  return l;
}
// Vorab malen, damit das erste Öffnen nicht wartet
export function karteVorbereiten() { grund ||= malen(); }
export function maleKarte(leinwand, R) {
  karteVorbereiten(); if (leinwand.width !== KARTE_PX) leinwand.width = leinwand.height = KARTE_PX; const g = leinwand.getContext("2d"); g.globalCompositeOperation = "source-over"; g.drawImage(grund, 0, 0);
  const z = zufall(5), fl = R?.quests?.flaechen?.() || []; g.globalCompositeOperation = "soft-light";
  for (const [x, y, r] of fl) { const [a, b] = aufKarte(x, y), q = Math.min(r, 60) * M, v = g.createRadialGradient(a, b, 0, a, b, q); v.addColorStop(0, "rgba(255,226,120,.75)"); v.addColorStop(1, "rgba(255,226,120,0)"); g.fillStyle = v; g.fillRect(a - q, b - q, q * 2, q * 2); }
  g.globalCompositeOperation = "source-over";
  for (const [x, y, r] of fl) { const n = Math.min(16, 5 + r / 4 | 0); for (let i = 0; i < n; i++) { const w = i * 2.4 + z(), q = Math.sqrt((i + .5) / n) * Math.min(r, 60) * .85, [a, b] = aufKarte(x + Math.cos(w) * q, y + Math.sin(w) * q), s = 5 + z() * 6; if (a < 24 || b < 24 || a > KARTE_PX - 24 || b > KARTE_PX - 24) continue; g.fillStyle = "rgba(255,186,40,.34)"; g.beginPath(); g.arc(a, b, s * 1.25, 0, 7); g.fill(); g.fillStyle = "#ffb01e"; funke(g, a, b, s * 1.25); g.fillStyle = "#fff6cf"; funke(g, a, b, s * .62); } }
}

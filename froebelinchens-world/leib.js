// Leib: Bausatz für Gegner und Bosse. Ein SkinnedMesh, ein Material, ein Zeichenaufruf je Exemplar.
//
// Modellraum = Spielraum: Meter, Füße bei y 0, Blick nach −z (Gesicht bei z < 0), +x ist die rechte Seite des Wesens.
// const L = leib(PLAN) → { gruppe, G, ruhe, netz, eigen, hoehe }         Netz je PLAN.id nur einmal, Skelett je Exemplar.
//   PLAN = { id, hoehe, huelle?: Radius der Hüllkugel, gelenke: { name: [eltern|null, x, y, z], … }, teile: () => [Teil, …] }
//     Gelenkorte in Modellmaßen vom Ursprung aus (NICHT relativ zum Elternteil), Eltern zuerst nennen, Bindehaltung ohne Drehung.
//   G[name] = Gelenk (T.Group): rotation, scale und position frei bewegen. ruhe[name] = Ausgangsort relativ zum Elternteil.
//   eigen: uFarbe 0 Unfug … 1 befreit (alles ist immer bunt; nur dazwischen läuft ein goldener Saum über das Wesen), uBlitz Treffer 0..1, uLid 0 offen … 1 zu, uFroh 0..1 (lachende Augen),
//     uGrimm 0..1 (zornige Lider), uBlick Vector2 (rechts, oben; ±.4), uGlut Stärke von LICHT und Glutstellen (1), uWirr 0..1 (Spiralaugen),
//     uHauch Vector4 (Farbe rgb, Anteil) z. B. Eis, uWeg 0..1 löst das Wesen auf.
// Teil aus Abstandsfunktion: { f, lo:[x,y,z], hi:[x,y,z], h: Zellgröße (.05 grob … .03 fein), … }   (Dreiecke: rund 3·Fläche/h²)
// Teil als fertiges Netz:    rohr([[x,y,z,r],…], ecken, glätte) · kugel(mitte, radien, seg) · flaeche((u,v)=>[x,y,z], nu, nv, dicke) · linie(punkte, dick)
//   liefern { roh }, dazu gehört mit { ...rohr(…), an, st, a } dasselbe wie unten. Diese Teile sind billig (Hörner, Stacheln, Beine, Flügel, Zähne).
// Gemeinsam: an = Gelenkname oder (x,y,z) => [[name, gewicht],…] · st = STOFF.… · a, b = "#rrggbb" oder (x,y,z) => "#rrggbb" ·
//   d = Zahl oder (x,y,z) => Zahl, über 0 gilt b statt a (Rand ausgefranst) · x = Zahl oder (x,y,z) => Zahl:
//   bei FELL Flausch 0..1 (ausgefranster Umriss), sonst Leuchten der b-Flächen · weg = (x,y,z) => true: Punkt liegt verborgen, wird weggelassen ·
//   leicht: true = wirft keinen weichen Schatten auf Nachbarteile.
// haut([[gelenk, f, weich],…], { lo, hi, h, st, a, b, d, x }) baut ein durchgehendes Teil, das jedem Gelenk nach Nähe folgt.
// augen({ an, mitte:[x,y,z], r:[rx,ry,rz], dreh (nach außen, rad), neig (nach oben), iris, lid, eins }) → [Teil, …] (gespiegelt, eins: nur eins)
// spiegeln(teil, an) → [rechts, links]: Teil bei x > 0 bauen, Gelenknamen enden auf R, das Gegenstück auf L.
// Vorrechnen: bestelle(PLAN) reiht ein, arbeite(ms) rechnet Stück für Stück, istFertig(PLAN) fragt nach. leib() rechnet sonst sofort.
import { T, U, GLSL, farbe as hex, klemme } from "./kern.js";
import { ell, kap, weichMin, weichMax, glatt, LICHT, LICHTWERTE } from "./figur-giraffe.js";
import { fell } from "./fell.js";
export { ell, kap, weichMin, weichMax, glatt, klemme };
export const LEIB_FERTIG = 1;
const { sin, cos, abs, min, max, sqrt, hypot, PI, ceil } = Math;
export const STOFF = { FELL: 0, GLATT: 1, METALL: 2, FLUEGEL: 3, LICHT: 4, LEUCHT: 4, AUGE: 5, HORN: 6, STEIN: 7, HOLZ: 8, TUCH: 9, PERLMUTT: 10, BLATT: 11, STRICH: 12 };

// ---------- Formen ----------
export const V = (k, ...p) => (x, y, z) => { let d = p[0](x, y, z); for (let i = 1; i < p.length; i++) d = weichMin(d, p[i](x, y, z), k); return d; };
export const ohne = (a, b, k = .02) => (x, y, z) => weichMax(a(x, y, z), -b(x, y, z), k);
export const schnitt = (a, b, k = .02) => (x, y, z) => weichMax(a(x, y, z), b(x, y, z), k);
export const spiegel = (f) => (x, y, z) => f(abs(x), y, z);
export const kette = (k, ...q) => V(k, ...q.slice(1).map((b, i) => kap(q[i][0], q[i][1], q[i][2], b[0], b[1], b[2], q[i][3], b[3])));
export const quader = (cx, cy, cz, a, b, c, r = .05) => (x, y, z) => { const p = abs(x - cx) - a + r, q = abs(y - cy) - b + r, s = abs(z - cz) - c + r; return hypot(max(p, 0), max(q, 0), max(s, 0)) + min(max(p, q, s), 0) - r; };
export const ring = (cx, cy, cz, R, r, achse = "y") => (x, y, z) => { x -= cx; y -= cy; z -= cz; return achse === "y" ? hypot(hypot(x, z) - R, y) - r : achse === "z" ? hypot(hypot(x, y) - R, z) - r : hypot(hypot(y, z) - R, x) - r; };
export const scheibe = (cx, cy, cz, R, dick, achse = "z", r = .04) => (x, y, z) => { x -= cx; y -= cy; z -= cz; const [a, b, c] = achse === "z" ? [x, y, z] : achse === "x" ? [y, z, x] : [x, z, y], p = hypot(a, b) - R + r, q = abs(c) - dick + r; return hypot(max(p, 0), max(q, 0)) + min(max(p, q), 0) - r; };
export const wuchs = (f, hoch, dicht) => (x, y, z) => f(x, y, z) - hoch * sin(x * dicht + 1) * sin(y * dicht * 1.1) * sin(z * dicht * .93 + 2);   // Beulen
export const naehe = (liste) => (x, y, z) => { const je = {}; for (const [n, f] of liste) je[n] = max(je[n] || 0, 1 / (max(f(x, y, z), 0) + .035) ** 4); return Object.entries(je); };
export function haut(liste, rest) {
  const f = (x, y, z) => { let d = liste[0][1](x, y, z); for (let i = 1; i < liste.length; i++) d = weichMin(d, liste[i][1](x, y, z), liste[i][2] ?? .08); return d; };
  return { f, an: naehe(liste), ...rest };
}
const N3 = (v) => { const l = hypot(...v) || 1; return v.map((a) => a / l); }, X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], D3 = [0, 1, 2];
// Schlauch durch Punkte mit Halbmesser, Enden rund geschlossen
export function rohr(q, ecken = 7, glaette = 1) {
  let p = q; if (glaette > 1) { p = []; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < glaette; j++) { const t = j / glaette, a = q[max(i - 1, 0)], b = q[i], c = q[i + 1], e = q[min(i + 2, q.length - 1)]; p.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t * t * t))); } p.push(q[q.length - 1]); }
  const P = [], N = [], I = [], n = p.length, kappen = []; let u = null;
  for (let i = 0; i < n; i++) {
    const v = p[max(i - 1, 0)], w0 = p[min(i + 1, n - 1)], ab = D3.map((k) => w0[k] - v[k]), t = N3(ab), nei = (v[3] - w0[3]) / (hypot(...ab) || 1), r = max(p[i][3], .0005);
    if (!u) u = N3(X3(t, abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); const s0 = u[0] * t[0] + u[1] * t[1] + u[2] * t[2]; u = N3(u.map((a, k) => a - t[k] * s0)); const w = X3(t, u);
    for (let j = 0; j < ecken; j++) { const a = j / ecken * PI * 2, c = cos(a), s = sin(a), m = N3(D3.map((k) => u[k] * c + w[k] * s + t[k] * nei)); for (const k of D3) { P.push(p[i][k] + (u[k] * c + w[k] * s) * r); N.push(m[k]); } }
    if (i) for (let j = 0; j < ecken; j++) { const a = (i - 1) * ecken + j, b = (i - 1) * ecken + (j + 1) % ecken; I.push(a, b, a + ecken, b, b + ecken, a + ecken); }
    if (!i || i === n - 1) kappen.push([D3.map((k) => p[i][k] + (i ? 1 : -1) * t[k] * r * .6), t.map((a) => (i ? a : -a)), i * ecken]);
  }
  for (const [o, m, s] of kappen) { const z = P.length / 3; P.push(...o); N.push(...m); for (let j = 0; j < ecken; j++) I.push(z, s + j, s + (j + 1) % ecken); }
  return { roh: { P, N, I } };
}
export const linie = (p, dick, ecken = 5, glaette = 3) => ({ ...rohr(p.map((q, i) => [q[0], q[1], q[2], dick * (.3 + .7 * sqrt(sin(PI * (.08 + .84 * i / (p.length - 1)))))]), ecken, glaette), st: STOFF.STRICH, leicht: true });
export function kugel(c, r, seg = 12) {
  const R = Array.isArray(r) ? r : [r, r, r], P = [], N = [], I = [], hs = max(4, ceil(seg * .65));
  for (let j = 0; j <= hs; j++) for (let i = 0; i <= seg; i++) { const a = i / seg * PI * 2, b = j / hs * PI, q = [sin(b) * cos(a), cos(b), sin(b) * sin(a)]; P.push(...q.map((v, k) => c[k] + v * R[k])); N.push(...N3(q.map((v, k) => v / R[k]))); if (i < seg && j < hs) { const k = j * (seg + 1) + i; if (j) I.push(k, k + 1, k + seg + 1); if (j < hs - 1) I.push(k + 1, k + seg + 2, k + seg + 1); } }
  return { roh: { P, N, I } };
}
// Dünnes Blatt mit zwei Seiten aus einer Funktion (u,v) → Ort. dicke in der Mitte, am Rand null
export function flaeche(fn, nu = 8, nv = 6, dicke = .02) {
  const P = [], N = [], I = [], m = (nu + 1) * (nv + 1);
  for (const s of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, a = klemme(u, .04, .96), b = klemme(v, .04, .96), e = .02, p = fn(u, v), A = fn(a + e, b), B = fn(a - e, b), C = fn(a, b + e), D = fn(a, b - e), n = N3(X3(D3.map((k) => A[k] - B[k]), D3.map((k) => C[k] - D[k])));
    const w = dicke * .5 * sqrt(max(0, 16 * u * (1 - u) * v * (1 - v))); P.push(...p.map((x, k) => x + n[k] * w * s)); N.push(...n.map((x) => x * s));
    if (i < nu && j < nv) { const k = (s < 0 ? m : 0) + j * (nu + 1) + i; I.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
  }
  return { roh: { P, N, I }, st: STOFF.FLUEGEL, leicht: true };
}
export function augen({ an, mitte, r, dreh = 0, neig = 0, iris = "#ffb020", lid = "#777777", eins = false, seg = 16 }) {
  const R = Array.isArray(r) ? r : [r, r, r], k = kugel([0, 0, 0], 1, seg).roh;
  return (eins ? [1] : [1, -1]).map((s) => {
    const w = dreh * s, F0 = [sin(w) * cos(neig), sin(neig), -cos(w) * cos(neig)], re = [cos(w), 0, sin(w)], ob = X3(re, F0), X = re.map((v) => v * s), C = [mitte[0] * s, mitte[1], mitte[2]], P = [], N = [], O = [], tot = [];
    for (let i = 0; i < k.P.length; i += 3) { const q = [k.P[i], k.P[i + 2], k.P[i + 1]]; O.push(...q); tot.push(q[2] < -.6); for (const a of D3) P.push(C[a] + X[a] * q[0] * R[0] + ob[a] * q[1] * R[1] + F0[a] * q[2] * R[2]); N.push(...N3(D3.map((a) => X[a] * q[0] / R[0] + ob[a] * q[1] / R[1] + F0[a] * q[2] / R[2]))); }
    return { roh: { P, N, O, I: k.I, tot }, st: STOFF.AUGE, an: Array.isArray(an) ? an[s > 0 ? 0 : 1] : an, a: iris, b: lid, x: -s, leicht: true };
  });
}
export function spiegeln(t, an = t.an) {
  const L = (n) => n.replace(/R$/, "L"), um = (f) => (typeof f === "function" ? (x, y, z) => f(-x, y, z) : f), l = { ...t, an: typeof an === "function" ? (x, y, z) => an(-x, y, z).map(([n, w]) => [L(n), w]) : L(an) };
  for (const k of ["a", "b", "d", "x", "weg", "f"]) if (t[k] !== undefined) l[k] = um(t[k]);
  if (t.roh) { const q = (A) => A.map((v, i) => (i % 3 ? v : -v)); l.roh = { ...t.roh, P: q(t.roh.P), N: q(t.roh.N) }; } else { l.lo = [-t.hi[0], t.lo[1], t.lo[2]]; l.hi = [-t.lo[0], t.hi[1], t.hi[2]]; }
  return [{ ...t, an }, l];
}

// ---------- Kleinteile für Gegner ----------
// Vorderster Punkt der Fläche f bei x, y (Gesicht bei −z)
export const vorn = (f, x, y, z0 = -1.6) => { let z = z0; for (let i = 0; i < 90; i++) { const d = f(x, y, z); if (d < .001) break; z += max(d * .7, .002); } return z; };
export const mund = (f, an, punkte, dick, farbe = "#4a1530") => ({ ...linie(punkte.map(([x, y]) => [x, y, vorn(f, x, y) - dick * .25]), dick, 5, 4), an, a: farbe });
export const beide = (t, an) => spiegeln(t, an);
export const zahn = (x, y, z, l, r = .035, hoch = -1, farbe = "#fffdf2") => ({ ...rohr([[x, y, z, r], [x, y + hoch * l * .6, z - .01, r * .7], [x, y + hoch * l, z - .015, .006]], 5), st: STOFF.HORN, a: farbe, b: farbe, leicht: true });
export const zufall = (i) => abs(sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
// Laubblatt ab p in Richtung d: Länge l, halbe Breite b, biegt sich von der Oberseite o weg
export function blatt(p, d, l, b, bieg = .25, o = [0, 1, 0]) {
  d = N3(d); let s = X3(d, o); s = hypot(...s) < .05 ? N3(X3(d, [1, .3, .2])) : N3(s); const n = X3(s, d);
  return { ...flaeche((u, v) => { const q = (u - .5) * 2, br = b * sin(PI * (.06 + .94 * v ** .8)) * (1 + .22 * abs(sin(v * PI * 3))) * q; return D3.map((k) => p[k] + d[k] * l * v + s[k] * br + n[k] * (-bieg * l * v * v + abs(q) * b * .25)); }, 4, 5, .03), st: STOFF.BLATT };
}

// ---------- Netz aus der Abstandsfunktion: rechnet nur Blöcke nahe der Oberfläche ----------
function* netzGen(f, lo, hi, h) {
  const B = 4, bx = ceil((hi[0] - lo[0]) / h / B), by = ceil((hi[1] - lo[1]) / h / B), bz = ceil((hi[2] - lo[2]) / h / B), nx = bx * B + 1, ny = by * B + 1, nz = bz * B + 1, w = new Float32Array(nx * ny * nz).fill(NaN), id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [], blk = [], K = (i, j, k) => i + nx * (j + ny * k);
  const weit = h * B * .87 * 1.35 + h * .5;
  for (let c = 0; c < bz; c++) { if (c % 4 === 3) yield; for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) if (abs(f(lo[0] + (a + .5) * B * h, lo[1] + (b + .5) * B * h, lo[2] + (c + .5) * B * h)) < weit) blk.push(a * B, b * B, c * B); }
  let sx, sy, sz, n, zahl = 0;
  const kante = (o, p, a, b, c, d, e, g) => { const u = w[o], v = w[p]; if (u < 0 === v < 0) return; const t = u / (u - v); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c + (g - c) * t; n++; };
  for (let q = 0; q < blk.length; q += 3) {
    const A = blk[q], C = blk[q + 1], D = blk[q + 2];
    for (let k = D; k <= D + B; k++) for (let j = C; j <= C + B; j++) for (let i = A; i <= A + B; i++) { const o = K(i, j, k); if (w[o] !== w[o]) w[o] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
    for (let k = D; k < D + B; k++) for (let j = C; j < C + B; j++) for (let i = A; i < A + B; i++) {
      sx = sy = sz = n = 0;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { kante(K(i, j + a, k + b), K(i + 1, j + a, k + b), 0, a, b, 1, a, b); kante(K(i + a, j, k + b), K(i + a, j + 1, k + b), a, 0, b, a, 1, b); kante(K(i + a, j + b, k), K(i + a, j + b, k + 1), a, b, 0, a, b, 1); }
      if (!n) continue;
      let x = lo[0] + (i + sx / n) * h, y = lo[1] + (j + sy / n) * h, z = lo[2] + (k + sz / n) * h; const e = .005;
      for (let r = 0; r < 2; r++) { const d = f(x, y, z), gx = f(x + e, y, z) - d, gy = f(x, y + e, z) - d, gz = f(x, y, z + e) - d, s = d * e / max(gx * gx + gy * gy + gz * gz, 1e-9); x -= klemme(gx * s, -h * .6, h * .6); y -= klemme(gy * s, -h * .6, h * .6); z -= klemme(gz * s, -h * .6, h * .6); }
      id[K(i, j, k)] = P.length / 3; P.push(x, y, z); const g = max(.008, h * .3), a = f(x + g, y, z) - f(x - g, y, z), b = f(x, y + g, z) - f(x, y - g, z), c = f(x, y, z + g) - f(x, y, z - g), l = hypot(a, b, c) || 1; N.push(a / l, b / l, c / l);
    }
    if (++zahl % 8 === 0) yield;
  }
  const v4 = (a, b, c, d, um) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (um) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let q = 0; q < blk.length; q += 3) for (let k = blk[q + 2]; k < blk[q + 2] + B; k++) for (let j = blk[q + 1]; j < blk[q + 1] + B; j++) for (let i = blk[q]; i < blk[q] + B; i++) {
    const o = w[K(i, j, k)] < 0;
    if (j && k && o !== w[K(i + 1, j, k)] < 0) v4(id[K(i, j - 1, k - 1)], id[K(i, j, k - 1)], id[K(i, j, k)], id[K(i, j - 1, k)], !o);
    if (i && k && o !== w[K(i, j + 1, k)] < 0) v4(id[K(i - 1, j, k - 1)], id[K(i - 1, j, k)], id[K(i, j, k)], id[K(i, j, k - 1)], !o);
    if (i && j && o !== w[K(i, j, k + 1)] < 0) v4(id[K(i - 1, j - 1, k)], id[K(i, j - 1, k)], id[K(i, j, k)], id[K(i - 1, j, k)], !o);
  }
  return { P, N, I };
}
const fc = {}, FF = (h) => fc[h] ||= hex(h).toArray().map((v) => v * 255);
const wert = (v, x, y, z, sonst) => (typeof v === "function" ? v(x, y, z) : v ?? sonst);
function* bauGen(plan) {
  const kn = Object.keys(plan.gelenke), nr = Object.fromEntries(kn.map((k, i) => [k, i])), teile = plan.teile().flat(9), huellen = teile.filter((t) => t.f && !t.leicht), pos = [], nor = [], ort = [], sto = [], fa = [], fb = [], si = [], sw = [], idx = [];
  const alles = (x, y, z, r) => { let d = r; for (const t of huellen) { if (x < t.lo[0] - r || x > t.hi[0] + r || y < t.lo[1] - r || y > t.hi[1] + r || z < t.lo[2] - r || z > t.hi[2] + r) continue; d = min(d, t.f(x, y, z)); if (d <= 0) return 0; } return d; };
  for (const t of teile) {
    const { P, N, I, O, tot: tt } = t.roh || (yield* netzGen(t.f, t.lo, t.hi, t.h || .05)), m = P.length / 3, tot = tt || new Uint8Array(m), neu = new Int32Array(m).fill(-1);
    if (t.weg) for (let i = 0; i < m; i++) tot[i] = t.weg(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) ? 1 : 0;
    for (let i = 0; i < I.length; i += 3) {
      if (i % 180 === 177) yield;                                                   // kleine Schritte: die Verschattung je Punkt ist teuer
      let a = I[i], b = I[i + 1], c = I[i + 2]; if (tot[a] && tot[b] && tot[c]) continue;
      if (t.roh) { // Drehsinn nach den Normalen richten
        const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
        const s = (uy * vz - uz * vy) * (N[a * 3] + N[b * 3] + N[c * 3]) + (uz * vx - ux * vz) * (N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1]) + (ux * vy - uy * vx) * (N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]); if (s < 0) { const q = b; b = c; c = q; }
      }
      for (const k of [a, b, c]) {
        if (neu[k] < 0) {
          neu[k] = pos.length / 3; const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], nx = N[k * 3], ny = N[k * 3 + 1], nz = N[k * 3 + 2]; pos.push(x, y, z); nor.push(nx, ny, nz); if (O) ort.push(O[k * 3], O[k * 3 + 1], O[k * 3 + 2]); else ort.push(x, y, z);
          let ao = 0; for (const [r, g] of [[.05, .4], [.12, .35], [.25, .25]]) ao += g * alles(x + nx * r, y + ny * r, z + nz * r, r) / r;
          sto.push(t.st ?? 0, ao, wert(t.d, x, y, z, -1), wert(t.x, x, y, z, 0)); fa.push(...FF(wert(t.a, x, y, z, "#ffffff"))); fb.push(...FF(wert(t.b, x, y, z, "#ffffff")));
          const g = (typeof t.an === "function" ? t.an(x, y, z) : [[t.an, 1]]).sort((p, q) => q[1] - p[1]).slice(0, 4), s = g.reduce((p, q) => p + q[1], 0); for (let q = 0; q < 4; q++) { si.push(g[q] ? nr[g[q][0]] : 0); sw.push(g[q] ? g[q][1] / s : 0); }
        }
        idx.push(neu[k]);
      }
    }
    yield;
  }
  const g = new T.BufferGeometry(), dran = (n, a, z) => g.setAttribute(n, new T.Float32BufferAttribute(a, z)); dran("position", pos, 3); dran("normal", nor, 3); dran("aOrt", ort, 3); dran("aStoff", sto, 4); dran("skinWeight", sw, 4);
  g.setAttribute("aFa", new T.Uint8BufferAttribute(fa, 3, true)); g.setAttribute("aFb", new T.Uint8BufferAttribute(fb, 3, true)); g.setAttribute("skinIndex", new T.Uint8BufferAttribute(si, 4)); g.setIndex(idx); g.computeBoundingSphere(); g.computeBoundingBox(); g.boundingSphere.radius = plan.huelle || g.boundingSphere.radius * 1.3;
  return { g, kn, dreiecke: idx.length / 3 };
}
const lager = new Map(), reihe = [];
const auftrag = (plan) => { let a = lager.get(plan.id); if (!a) { a = { gen: bauGen(plan), ms: 0, da: null }; lager.set(plan.id, a); } return a; };
const weiter = (a) => { const t = performance.now(), r = a.gen.next(); a.ms += performance.now() - t; if (r.done) { a.da = r.value; a.gen = null; } };
export function bestelle(plan) { const a = auftrag(plan); if (!a.da && !reihe.includes(a)) reihe.push(a); }
export function arbeite(ms = 3) { const t = performance.now(); while (reihe.length && performance.now() - t < ms) { if (!reihe[0].da) weiter(reihe[0]); if (reihe[0].da) reihe.shift(); } return reihe.length; }
export const istFertig = (plan) => !!lager.get(plan.id)?.da;
export const messwerte = () => [...lager].map(([id, a]) => ({ id, ms: Math.round(a.ms * 10) / 10, dreiecke: a.da?.dreiecke }));

// ---------- Material ----------
const FRAG = LICHT + /* glsl */`
uniform highp sampler3D uFell;uniform float uFarbe,uBlitz,uLid,uFroh,uGrimm,uGlut,uWirr,uWeg,uHoch;uniform vec2 uBlick;uniform vec4 uHauch;
varying vec3 vR,vN,vV,vA,vB,vP;varying vec4 vS;
vec3 leibFarbe(){
 vec3 N=normalize(vN),V=normalize(vV),R=vP,c;float st=vS.x+.5,ao=vS.y,d=vS.z,fl=.3,glanz=0.,scharf=60.,gl=0.,fertig=0.;
 float n1=texture(uFell,R*vec3(3.1,2.2,3.1)).g,fein=n1*.6+texture(uFell,R.zxy*6.3).g*.4,rand=max(dot(N,V),0.);
 float grob=texture(uFell,R*.55+.3).g;
 if(uWeg>0.){if(fein*.6+grob*.4<uWeg*1.02)discard;}
 if(st<1.){ // Fell
  if(vS.w>0.){float s=texture(uFell,R*vec3(5.2,4.1,5.2)+.37).g;if(rand<(s-.25)*.55*vS.w)discard;}
  c=mix(vA,vB,smoothstep(-.012,.012,d+(fein-.5)*.035))*(.80+.40*fein);fl=1.;
 }else if(st<2.){c=mix(vA,vB,smoothstep(-.01,.01,d+(grob-.5)*.02))*(.95+.10*fein);fl=.35;glanz=1.1;scharf=38.; // glatt, feucht
 }else if(st<3.){ // Metall mit Rost
  float rost=smoothstep(.45,.75,grob*.5+fein*.5+d*2.);c=mix(vA,vB,clamp(rost,0.,1.));vec3 r=reflect(-V,N);float h=smoothstep(-.1,.35,r.y)*smoothstep(1.1,.4,r.y);
  c*=.72+.62*h*(1.-rost*.7)+.12*fein;glanz=1.3*(1.-rost*.8);scharf=26.;fl=.15;
 }else if(st<4.){ // Flügel, Gegenlicht scheint durch
  c=mix(vA,vB,smoothstep(-.015,.015,d+(fein-.5)*.03))*(.88+.24*fein);fl=.8;c+=c*fSonne*(.25+.6*pow(max(dot(-V,fSun),0.),3.));ao=mix(ao,1.,.5);N=normalize(N+V*.8); // dünn: kein weißer Rand
 }else if(st<5.){c=mix(vB,vA,rand);c=mix(c*.55,c*1.15+.08*vA,min(uGlut,1.6));c+=c*max(uGlut-1.,0.)*.4;fertig=1.; // Licht
 }else if(st<6.){ // Auge, vR auf der Einheitskugel: x nach außen, z nach vorn
  vec3 q=normalize(vR),g=normalize(vec3(-.13-uBlick.x*vS.w,-.02+uBlick.y,1.));
  float a=acos(clamp(dot(q,g),-1.,1.)),w=fwidth(a)+1e-4;
  c=mix(vec3(.80,.80,.88),vec3(1.),1.-smoothstep(.9,2.,a));
  vec3 iris=mix(vA*1.1,vA*.5,smoothstep(.45,.74,a));iris=mix(iris,min(vA*1.5+.08,vec3(1.)),smoothstep(-.05,-.5,q.y-g.y)*.7);
  float pu=mix(.42,.34,uGrimm)+.05*uFroh;c=mix(iris,c,smoothstep(.74-w,.74+w,a));c=mix(vec3(.05,.03,.05),c,smoothstep(pu-w,pu+w,a));
  vec3 e=q-g;e.x*=vS.w;float g1=length(e.xy-vec2(-.17,.24)),g2=length(e.xy-vec2(.19,-.19));
  c=mix(vec3(1.),c,smoothstep(.15-w,.15+w,g1));c=mix(vec3(1.),c,.25+.75*smoothstep(.07-w,.07+w,g2));
  if(uWirr>.01){float s=sin(a*13.-atan(q.y,q.x*vS.w)-fZeit*7.);vec3 k=mix(vec3(.16,.12,.18),vec3(1.),smoothstep(-.35,.35,s));c=mix(c,k,uWirr);}
  float o=q.y+.22*q.z*(1.-uLid)-q.x*.75*uGrimm*(1.-uLid),lid=mix(mix(1.25,.56,uGrimm),-.55,uLid),u=mix(-1.3,-.35,uFroh)-.25*q.x*q.x,lw=fwidth(q.y)+1e-4;
  float zo=smoothstep(lid-lw,lid+lw,o),zu=max(zo,1.-smoothstep(u-lw,u+lw,q.y));
  c=mix(c,vec3(.10,.05,.07),smoothstep(lid-.13-lw,lid-.13+lw,o)*step(.02,uLid+uGrimm));c=mix(c,vB*(.85+.3*fein),zu);glanz=1.-zu;fl=zu;ao=mix(ao,1.,.7);
 }else if(st<7.){c=mix(vA,vB,smoothstep(-.03,.03,d+(fein-.5)*.03))*(.9+.2*fein);fl=.25;glanz=.45;scharf=24.; // Horn
 }else if(st<8.){c=mix(vA,vB,smoothstep(-.02,.02,d+(fein-.5)*.05))*(.66+.42*fein+.3*(grob-.3));N=normalize(N+(vec3(n1,grob,fein)-.5)*.45);fl=.12; // Stein
 }else if(st<9.){float s=texture(uFell,vec3(R.x*4.2,R.y*.45,R.z*4.2)).g;c=mix(vA,vB,smoothstep(-.02,.02,d))*(.68+.5*s);fl=.2; // Holz
 }else if(st<10.){vec2 m=vec2(atan(R.x,R.z)*60.,R.y*90.);float w=clamp(fwidth(m.y)*.7,0.,1.);c=mix(vA,vB,smoothstep(-.006,.006,d+(fein-.5)*.01))*(.92+.1*fein+.09*sin(m.x)*sin(m.y)*(1.-w));fl=.5; // Tuch
 }else if(st<11.){float f=1.-rand;vec3 p=.5+.5*cos(6.283*(f*1.1+R.y*.7+vec3(0.,.33,.67)+grob*.5));c=mix(vA,vB,smoothstep(-.02,.02,d))*(.86+.18*fein);c=mix(c,c*(.75+.5*p),.55)+p*f*.16;fl=.4;glanz=1.;scharf=34.; // Perlmutt
 }else if(st<12.){c=mix(vA,vB,smoothstep(-.015,.015,d+(fein-.5)*.02))*(.82+.34*fein);fl=.6;c+=c*fSonne*.35*pow(max(dot(-V,fSun),0.),3.); // Blatt
 }else{c=vA;fl=.1;}
 if(vS.x>.5&&(vS.x<4.5||vS.x>5.5)&&vS.w>0.)gl=vS.w*smoothstep(-.02,.03,d);
 N=normalize(N+(fein-.5)*.16*fl);
 vec3 roh=c;c=mix(licht(c,N,V,ao,fl*(.55+.9*fein)),c,fertig);
 if(glanz>0.){vec3 h=normalize(V+normalize(vec3(-.4,.9,.35)));c+=glanz*.35*pow(max(dot(N,h),0.),scharf);}
 if(gl>0.)c=mix(c,roh*1.25,min(gl*uGlut,1.));
 return c;}
vec3 leibBild(){
 vec3 c=leibFarbe()*.95;{vec3 h=max(c-.72,0.);c=min(c,vec3(.72))+.25*(1.-exp(-h/.25));}
 c=mix(c,uHauch.rgb*(.45+.7*dot(c,vec3(.33))),uHauch.a);
 float n=texture(uFell,vP*1.1).g*.6+texture(uFell,vP*2.7).g*.4,m=uFarbe*1.3-.1-.5*clamp(vP.y/uHoch,0.,1.)-.5*n;
 c+=vec3(1.,.86,.5)*.6*(1.-smoothstep(0.,.09,abs(m)))*step(.001,uFarbe)*step(uFarbe,.999);
 return mix(c,vec3(1.,.97,.90),uBlitz*.75);}`;
function stoff(hoch) {
  const eigen = { uFarbe: { value: 0 }, uBlitz: { value: 0 }, uLid: { value: 0 }, uFroh: { value: 0 }, uGrimm: { value: .6 }, uGlut: { value: 1 }, uWirr: { value: 0 }, uWeg: { value: 0 }, uBlick: { value: new T.Vector2() }, uHauch: { value: new T.Vector4(.55, .8, 1, 0) }, uHoch: { value: hoch } }, m = new T.MeshBasicMaterial();
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, LICHTWERTE, eigen, { uFell: fell() });
    sh.vertexShader = "attribute vec3 aOrt,aFa,aFb;attribute vec4 aStoff;varying vec3 vR,vN,vV,vA,vB,vP;varying vec4 vS;\n" + sh.vertexShader.replace("#include <fog_vertex>", `#include <fog_vertex>
      vR=aOrt;vP=position;vS=aStoff;vA=aFa;vB=aFb;vN=inverseTransformDirection(transformedNormal,viewMatrix);vV=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", GLSL + FRAG + "\nvoid main() {\nvec3 fC=leibBild();")
      .replace("#include <opaque_fragment>", "outgoingLight=pow(max(fC,0.),vec3(2.2))*1.25;\n#include <opaque_fragment>").replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\ngl_FragColor.rgb=nebel(fC,cameraPosition-vV);");
  };
  m.customProgramCacheKey = () => "leib"; return { m, eigen };
}
export function leib(plan) {
  const a = auftrag(plan); while (!a.da) weiter(a);
  const G = {}, ruhe = {}, gruppe = new T.Group();
  for (const [n, [e, x, y, z]] of Object.entries(plan.gelenke)) { const g = G[n] = new T.Group(), v = e ? plan.gelenke[e] : [0, 0, 0, 0]; g.name = n; g.position.set(x - v[1], y - v[2], z - v[3]); ruhe[n] = g.position.clone(); (e ? G[e] : gruppe).add(g); }
  a.inv ||= a.da.kn.map((k) => { const [, x, y, z] = plan.gelenke[k]; return new T.Matrix4().makeTranslation(-x, -y, -z); });
  const hoehe = plan.hoehe || 1, { m, eigen } = stoff(hoehe), netz = new T.SkinnedMesh(a.da.g, m); netz.bind(new T.Skeleton(a.da.kn.map((k) => G[k]), a.inv), new T.Matrix4());
  netz.boundingBox = a.da.g.boundingBox; netz.boundingSphere = a.da.g.boundingSphere; netz.frustumCulled = false; netz.raycast = () => {}; netz.renderOrder = 3; gruppe.add(netz);
  return { gruppe, G, ruhe, netz, eigen, hoehe, dreiecke: a.da.dreiecke };
}

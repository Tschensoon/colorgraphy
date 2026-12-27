// „Fröbelinchen rennt“ – alle Pflanzen, Tiere und Bauten der acht Welten. Jede Form entsteht einmal beim Laden (nah und fern),
// danach werden nur Instanzen gesetzt. Farben stehen als Ausgabewerte in den Ecken, das Licht rechnet dingMat in welt.js.
import { T } from "./kern.js?v=1";

const PI = Math.PI, { sin, cos, hypot, max, min, floor, abs } = Math;
let samen = 4242;
export const zf = () => { samen = (samen * 16807) % 2147483647; return samen / 2147483647; };
const C = (h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
const misch = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// Art der Ecke (daten.x): 0 fest, 1 Laub (Farbe mal Farbton der Instanz, Tupfen), 2 Blatt (wie 1, durchleuchtet), 3 leuchtet,
// 4 Birkenrinde, 5 Windrad (dreht sich um die Höhe in daten.w), 6 fallendes Wasser, 7 Lichterkette (Takt in daten.w), 8 leuchtet im Farbton der Instanz
export class Form {
  constructor() { this.p = []; this.n = []; this.d = []; this.f = []; this.i = []; }
  v(p, n, f, typ = 0, ao = 1, wind = 0, extra = 0) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.d.push(typ, ao, wind, extra); this.f.push(f[0], f[1], f[2]); return this.p.length / 3 - 1; }
  // Rohr entlang einer weichen Kurve, Farbe von c0 (Fuß) nach c1 (Spitze)
  rohr(punkte, r0, r1, seiten, teile, c0, c1 = c0, { typ = 0, fuss = 0, wind = .03, ao = .65, extra = 0 } = {}) {
    const k = new T.CatmullRomCurve3(punkte.map((q) => new T.Vector3(...q))), basis = this.p.length / 3, P = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
    for (let i = 0; i <= teile; i++) {
      const u = i / teile; k.getPoint(u, P); k.getTangent(u, t); a.set(1, 0, .01).addScaledVector(t, -t.x).normalize(); b.crossVectors(t, a).normalize();
      const r = r0 + (r1 - r0) * u + fuss * Math.exp(-u * teile * 1.1), f = misch(c0, c1, u);
      for (let j = 0; j < seiten; j++) { const w = j / seiten * 2 * PI, c = cos(w), s = sin(w), n = [a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s]; this.v([P.x + n[0] * r, P.y + n[1] * r, P.z + n[2] * r], n, f, typ, ao + (1 - ao) * u, max(0, P.y) * wind, extra); }
      if (i) for (let j = 0; j < seiten; j++) { const q = basis + (i - 1) * seiten, x = q + j, y = q + (j + 1) % seiten; this.i.push(x, x + seiten, y, y, x + seiten, y + seiten); }
    }
    return this;
  }
  // Krone aus mehreren Ballen: eine geschlossene, weich verschmolzene Haut mit Blättchen am Rand
  krone(baelle, fein, { typ = 1, streck = 1, blaetter = 0, blattGr = .5, wind = 1, zelle = 0, dicht = 1, kgr = 1, unten = [.74, .74, .92], oben = [1.06, 1.04, .98], blattFarbe = null } = {}) {
    let sx = 0, sy = 0, sz = 0, sr = 0, R = 0, y0 = 1e9, y1 = -1e9;
    for (const [x, y, z, r] of baelle) { const g = r ** 3; sx += x * g; sy += y * g; sz += z * g; sr += g; y0 = min(y0, y - r); y1 = max(y1, y + r); }
    const c = [sx / sr, sy / sr, sz / sr], ton = (y) => misch(unten, oben, min(1, max(0, (y - y0) / (y1 - y0))));
    for (const [x, y, z, r] of baelle) R = max(R, hypot(x - c[0], y - c[1], z - c[2]) + r);
    const feld = (x, y, z, g) => {
      let f = 0; if (g) g[0] = g[1] = g[2] = 0;
      for (const q of baelle) { const dx = x - q[0], dy = y - q[1], dz = z - q[2], d2 = dx * dx + dy * dy + dz * dz + 1e-6, v = q[3] * q[3] / d2, e = v * v * v; f += e; if (g) { const h = 6 * e / d2; g[0] += dx * h; g[1] += dy * h; g[2] += dz * h; } }
      return f;
    };
    const nahF = fein > 2, gitter = typ === 1; if (gitter) fein = nahF ? 3 : 1;   // Laub: dunkler Kern, davor Karten mit Blattbüscheln
    const orte = [], ab = this.i.length, roh = new T.IcosahedronGeometry(1, fein).attributes.position, karte = new Map(), erste = this.p.length / 3, G = [0, 0, 0];
    for (let i = 0; i < roh.count; i++) {
      const x = roh.getX(i), y = roh.getY(i), z = roh.getZ(i), key = Math.round(x * 4e3) + "," + Math.round(y * 4e3) + "," + Math.round(z * 4e3);
      let id = karte.get(key);
      if (id === undefined) {
        const l = hypot(x, y * streck, z), d = [x / l, y * streck / l, z / l]; let t = R * 1.35; const st = R * .04;
        while (t > .05 * R && feld(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t) < 1) t -= st;
        let a = t, b = t + st; for (let k = 0; k < 7; k++) { const h = (a + b) / 2; feld(c[0] + d[0] * h, c[1] + d[1] * h, c[2] + d[2] * h) < 1 ? b = h : a = h; }
        const p = [c[0] + d[0] * a, c[1] + d[1] * a, c[2] + d[2] * a]; feld(...p, G); const gl = hypot(...G) || 1, n = [G[0] / gl, G[1] / gl, G[2] / gl], q = R * .16;
        const eng = feld(p[0] + n[0] * q, p[1] + n[1] * q, p[2] + n[2] * q), ao = min(1, max(0, 1.28 - eng * 1.25));
        if (gitter) { orte.push([p, n, ao]); const z = min(q * 1.75, a * .5); id = this.v([p[0] - n[0] * z, p[1] - n[1] * z, p[2] - n[2] * z], n, ton(p[1]).map((v) => v * .62), 1, ao * .5, wind); } else id = this.v(p, n, ton(p[1]), typ, ao, wind);
        karte.set(key, id);
      }
      this.i.push(id);
    }
    if (gitter) {
      // Ansatzpunkte nach Fläche verteilen, sonst bleiben gestreckte Kronen oben und unten kahl
      const fl = []; let su = 0; for (let q = ab; q < this.i.length; q += 3) { const [A, B, D] = [0, 1, 2].map((k) => orte[this.i[q + k] - erste]), a = [0, 1, 2].map((k) => B[0][k] - A[0][k]), b = [0, 1, 2].map((k) => D[0][k] - A[0][k]); su += hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) / 2; fl.push([su, A, B, D]); }
      const ziehe = (u) => { const z = u * su; let lo = 0, hi = fl.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; fl[m][0] < z ? lo = m + 1 : hi = m; } const [, A, B, D] = fl[lo]; let r = zf(), s = zf(); if (r + s > 1) { r = 1 - r; s = 1 - s; } const m3 = (k) => [0, 1, 2].map((i) => A[k][i] + (B[k][i] - A[k][i]) * r + (D[k][i] - A[k][i]) * s); return [m3(0), m3(1), A[2]]; };
      const g0 = min(1.75, max(.7, R * .5)) * kgr * (nahF ? 1 : 1.35), n0 = Math.round((nahF ? 1.9 : 1.25) * dicht * su / (g0 * g0 * .5)), V = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3();
      for (let b = 0; b < n0; b++) {
        const [P, N, ao] = ziehe((b + zf()) / n0), g = g0 * (.8 + .45 * zf()) * .5, w = zf() * 6.283, tiefe = (.36 * zf() - .2) * g0, fa = ton(P[1]).map((v) => v * (.9 + .22 * zf()));
        V.set(N[0] + (zf() - .5) * 1.1, N[1] + (zf() - .5) * 1.1, N[2] + (zf() - .5) * 1.1).normalize(); X.set(cos(w), sin(w), .01).cross(V).normalize(); Y.crossVectors(V, X);
        const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v], k) => { const q = [0, 1, 2].map((i) => (X.getComponent(i) * u + Y.getComponent(i) * v)), nn = [0, 1, 2].map((i) => N[i] + q[i] * .32), l = hypot(...nn); return this.v([0, 1, 2].map((i) => P[i] - N[i] * tiefe + q[i] * g), nn.map((x) => x / l), fa, 9, min(1, ao * .75 + .3), wind * 1.2, zelle * 4 + k); });
        this.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
      }
      return this;
    }
    const zahl = this.p.length / 3 - erste;
    for (let b = 0; b < blaetter; b++) {
      const q = erste + floor(zf() * zahl), P = this.p.slice(q * 3, q * 3 + 3), N = this.n.slice(q * 3, q * 3 + 3), ao = this.d[q * 4 + 1];
      const r = [zf() - .5, zf() - .5, zf() - .5], dt = r[0] * N[0] + r[1] * N[1] + r[2] * N[2]; let t = r.map((v, k) => v - N[k] * dt); const tl = hypot(...t) || 1; t = t.map((v) => v / tl);
      const s = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]], g = blattGr * (.6 + .8 * zf()), hin = .25 + zf() * .7, fa = blattFarbe || ton(P[1]).map((v) => v * (.95 + .25 * zf()));
      const pt = (u, v, h) => this.v([0, 1, 2].map((k) => P[k] + (t[k] * u + s[k] * v + N[k] * h) * g), N, fa, typ ? 2 : 0, min(1, ao + .25), wind * 1.3);
      const A = pt(0, 0, -.05), B = pt(.5, .3, hin * .5), D = pt(.5, -.3, hin * .5), E = pt(1, 0, hin * .8); this.i.push(A, B, D, B, E, D);
    }
    return this;
  }
  // Drehkörper aus [Radius, Höhe, Farbe?, Art?]-Punkten; achse kippt ihn, sx/sz stauchen, rippen zieht jede zweite Spalte ein
  dreh(prof, seiten, ort, f, { typ = 0, ao = 1, achse = null, wind = 0, extra = 0, sx = 1, sz = 1, rippen = 0 } = {}) {
    const basis = this.p.length / 3, A = achse ? new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...achse).normalize()) : null, V = new T.Vector3();
    prof.forEach(([r, h, f2, t2], i) => {
      const [ra, ha] = prof[max(0, i - 1)], [rb, hb] = prof[min(prof.length - 1, i + 1)], l = hypot(hb - ha, rb - ra) || 1, nr = (hb - ha) / l, nh = -(rb - ra) / l;
      for (let j = 0; j < seiten; j++) {
        const w = j / seiten * 2 * PI, c = cos(w), s = sin(w), k = rippen ? 1 - rippen * (j % 2) : 1; V.set(c * r * sx * k, h, s * r * sz * k); if (A) V.applyQuaternion(A); const p = [V.x + ort[0], V.y + ort[1], V.z + ort[2]];
        V.set(c * nr / sx, nh, s * nr / sz).normalize(); if (A) V.applyQuaternion(A); this.v(p, [V.x, V.y, V.z], f2 || f, t2 ?? typ, ao * (rippen && j % 2 ? .6 : 1), wind, extra);
      }
      if (i) for (let j = 0; j < seiten; j++) { const q = basis + (i - 1) * seiten, x = q + j, y = q + (j + 1) % seiten; this.i.push(x, x + seiten, y, y, x + seiten, y + seiten); }
    });
    return this;
  }
  kugel(ort, r, f, n = 8, o = {}) { const m = max(3, n >> 1), pr = []; for (let i = 0; i <= m; i++) { const w = -PI / 2 + i / m * PI; pr.push([max(.001, cos(w)) * r, sin(w) * r * (o.sy ?? 1)]); } return this.dreh(pr, n, ort, f, o); }
  // Vieleck in x/y, von z0 bis z1 gezogen, harte Kanten (Häuser, Dächer, Bretter); w dreht um die Hochachse
  prisma(ecken, z0, z1, f, { typ = 0, ao = 1, w = 0, ort = [0, 0, 0], extra = 0, wind = 0 } = {}) {
    const c = cos(w), s = sin(w), P = (x, y, z) => [ort[0] + x * c + z * s, ort[1] + y, ort[2] - x * s + z * c], N = (x, y, z) => [x * c + z * s, y, -x * s + z * c], n = ecken.length;
    let fl = 0; for (let i = 0; i < n; i++) { const a = ecken[i], b = ecken[(i + 1) % n]; fl += a[0] * b[1] - b[0] * a[1]; } const vz = fl > 0 ? 1 : -1, g = (y) => ao * (typ ? 1 : .72 + .28 * min(1, max(0, y) / 2.5));
    for (let i = 0; i < n; i++) {
      const a = ecken[i], b = ecken[(i + 1) % n], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nn = N((b[1] - a[1]) / l * vz, -(b[0] - a[0]) / l * vz, 0);
      const q = [P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z1), P(a[0], a[1], z1)].map((p, j) => this.v(p, nn, f, typ, g(j === 1 || j === 2 ? b[1] : a[1]), wind, extra)); this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    for (const [z, d] of [[z0, -1], [z1, 1]]) { const q = ecken.map((e) => this.v(P(e[0], e[1], z), N(0, 0, d), f, typ, g(e[1]), wind, extra)); for (let i = 1; i < n - 1; i++) this.i.push(q[0], q[i], q[i + 1]); }
    return this;
  }
  kasten(x, y, z, b, h, t, f, o = {}) { return this.prisma([[-b / 2, 0], [b / 2, 0], [b / 2, h], [-b / 2, h]], -t / 2, t / 2, f, { extra: o.typ ? 0 : 1, ...o, ort: [x, y, z] }); }
  // geschwungenes Dach über einem Haus der Breite 2b (First in z-Richtung)
  dach(b, y0, h, z0, z1, f, dick = .16, ort = [0, 0, 0]) {
    const y = (t) => y0 + h * (1 - t) ** 1.35;   // je Stück ein Viereck, damit der geschwungene Umriss sauber gefüllt ist
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = i / 4, e = (i + 1) / 4; this.prisma([[s * b * a, y(a)], [s * b * e, y(e)], [s * b * e, y(e) - dick], [s * b * a, y(a) - dick]], z0, z1, f, { ort, extra: 2 }); }
    return this;
  }
  // gebogenes Blattband mit Mittelrippe: Richtung w, Länge l, Breite b, Steigung hoch, Durchhang fall
  blatt(ort, w, l, b, hoch, fall, teile, c0, c1, { typ = 2, wind = 1.4, spitz = .8, falte = .22 } = {}) {
    const c = cos(w), s = sin(w), basis = this.p.length / 3;
    for (let i = 0; i <= teile; i++) {
      const t = i / teile, r = l * (t - .18 * t * t), y = hoch * t - fall * t * t, br = b * sin(PI * min(1, t * .94 + .06) ** spitz), f = misch(c0, c1, t), dy = (hoch - 2 * fall * t) / l, L = hypot(1, dy);
      for (const x of [-1, 0, 1]) this.v([ort[0] + c * r - s * x * br, ort[1] + y + (x ? 0 : -falte * br), ort[2] + s * r + c * x * br], [-c * dy / L - s * x * .35, 1 / L, -s * dy / L + c * x * .35], x ? f : f.map((v) => v * .8), typ, .55 + .45 * t, wind * t);
      if (i) { const a = basis + i * 3; this.i.push(a - 3, a - 2, a, a, a - 2, a + 1, a - 2, a - 1, a + 1, a + 1, a - 1, a + 2); }
    }
    return this;
  }
  // Palmwedel: gebogene Rippe mit Fiederblättchen
  wedel(ort, w, lang, hoch, n, c0, c1) {
    const c = cos(w), s = sin(w), P = (t) => [ort[0] + c * lang * (t - .12 * t * t), ort[1] + hoch * t * 1.9 - lang * .78 * t * t, ort[2] + s * lang * (t - .12 * t * t)];
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
      const t = .1 + .9 * i / n, a = P(t), b = P(min(1.05, t + 1.25 / n)), l = lang * .33 * sin(PI * (.16 + .8 * t)) + .08, v = P(min(1.1, t + .2)), f = misch(c0, c1, t);
      const sp = [v[0] - s * q * l, v[1] - l * .42, v[2] + c * q * l], mi = [0, 1, 2].map((k) => (a[k] + b[k]) / 2 * .4 + sp[k] * .6 + (k === 1 ? l * .16 : 0));
      const N = [-s * q * .35, .93, c * q * .35], ao = .62 + .38 * t, A = this.v(a, N, f, 2, ao * .8, t * 1.6), B = this.v(b, N, f, 2, ao, t * 1.6), M = this.v(mi, N, f, 2, ao, t * 2), S = this.v(sp, N, f, 2, 1, t * 2.4);
      this.i.push(A, B, M, M, B, S);
    }
    return this;
  }
  // Blume mit runden Blättern, Blick nach achse
  blume(ort, r, f, mitte, achse = [0, .5, .85], n = 8, typ = 0) {
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...achse).normalize()), V = new T.Vector3(), N = new T.Vector3(0, 1, 0).applyQuaternion(q).toArray(), P = (x, y, z) => { V.set(x, y, z).applyQuaternion(q); return [V.x + ort[0], V.y + ort[1], V.z + ort[2]]; };
    for (let i = 0; i < n; i++) { const w = i / n * 2 * PI, a = PI / n * (n < 6 ? .66 : 1.05), k = (rr, ww, h, hell) => this.v(P(cos(ww) * rr, h, sin(ww) * rr), N, f.map((v) => v * hell), typ, 1, .3), A = k(r * .2, w, 0, .75), B = k(r * .72, w - a, r * .1, .95), D = k(r * .72, w + a, r * .1, 1), E = k(r * 1.05, w, r * .02, 1.1); this.i.push(A, B, D, B, E, D); }
    return this.dreh([[r * .3, r * .06], [r * .24, r * .18], [.01, r * .24]], 7, ort, mitte, { achse, wind: .3 });
  }
  fertig() {
    const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute("daten", new T.Float32BufferAttribute(this.d, 4)); g.setAttribute("farb", new T.Float32BufferAttribute(this.f, 3)); g.setIndex(this.i); return g;
  }
}
const kranz = (n, y, R, r, dy = .3, w0 = 0) => Array.from({ length: n }, (_, i) => { const w = w0 + i / n * 2 * PI; return [cos(w) * R, y + (zf() - .5) * dy * 2, sin(w) * R, r * (.85 + .3 * zf())]; });
const kreis = (n, fn) => { for (let i = 0; i < n; i++) fn(i / n * 2 * PI, i); };
const WEISS = [1, 1, 1], HOLZ0 = C("5A3340"), HOLZ1 = C("A8704E"), GOLD = C("FFD978");

// ---------- Bausteine ----------
const rundbaum = (n, { stamm0 = HOLZ0, stamm1 = HOLZ1, blaetter = 90, gr = .55 } = {}) => {
  const f = new Form().rohr([[0, -.6, 0], [.15, 2, 0], [0, 5, .1], [0, 7, 0]], .42, .25, n ? 8 : 5, n ? 5 : 2, stamm0, stamm1, { fuss: .35, typ: 10 });
  if (n) f.rohr([[.05, 3.4, 0], [1, 4.8, .3], [1.8, 6, .5]], .18, .1, 5, 3, stamm1).rohr([[.05, 3.8, 0], [-.9, 5, -.2], [-1.7, 6, -.4]], .16, .1, 5, 3, stamm1);
  return f.krone([[0, 7.8, 0, 2.5], ...kranz(5, 6.7, 2.05, 1.5), ...kranz(4, 8.7, 1.45, 1.35, .3, .5), [.2, 9.9, 0, 1.15]], n ? 6 : 2, { blaetter: n ? blaetter : 10, blattGr: n ? gr : gr * 1.6 });
};
const schirmbaum = (n, zelle = 0) => {
  const f = new Form().rohr([[0, -.6, 0], [.35, 1.4, .1], [-.1, 3, 0], [.2, 4.8, 0]], .45, .24, n ? 8 : 5, n ? 6 : 3, HOLZ0, HOLZ1, { fuss: .3, typ: 10 });
  for (let i = 0; i < 4; i++) { const w = i * PI / 2 + .4, c = cos(w), s = sin(w); f.rohr([[0, 2.8, 0], [c * 1.2, 4, s * 1.2], [c * 2.6, 5.2, s * 2.6]], .2, .09, n ? 5 : 3, n ? 3 : 1, HOLZ1, HOLZ1, { typ: 10 }); }
  return f.krone([[0, 6.6, 0, 2.1], ...kranz(6, 5.8, 2.75, 1.3, .35), ...kranz(4, 7.2, 1.6, 1.25, .2, .6)], n ? 6 : 2, { streck: .6, zelle });
};
const saeule = (n) => new Form().rohr([[0, -.5, 0], [0, .8, 0], [0, 2, 0]], .28, .22, n ? 7 : 4, 2, HOLZ0, HOLZ1, { fuss: .15, typ: 10 })
  .krone([[0, 2.2, 0, .95], [.1, 3.8, .1, 1.2], [-.1, 5.5, 0, 1.22], [.1, 7.2, -.05, 1.08], [0, 8.8, .05, .85], [.04, 10.2, 0, .62], [0, 11.4, 0, .4], [0, 12.3, 0, .22], [.5, 4.6, .4, .8], [-.55, 3.1, -.3, .75], [.4, 6.4, -.4, .7]], n ? 6 : 2, { streck: 3.6, zelle: 2, kgr: .55, dicht: .8, wind: .7 });
const birke = (n) => {
  const f = new Form().rohr([[0, -.5, 0], [.1, 3, 0], [-.15, 7, 0], [0, 10.5, 0]], .23, .07, n ? 7 : 4, n ? 6 : 3, C("D9CFC8"), C("FFFAF2"), { typ: 4, fuss: .12, ao: .85 });
  if (n) for (let i = 0; i < 5; i++) { const w = i * 2.4, y = 4.2 + i * .9; f.rohr([[0, y, 0], [cos(w) * .9, y + 1, sin(w) * .9], [cos(w) * 1.5, y + 1.5, sin(w) * 1.5]], .07, .03, 4, 2, C("E9E0D8")); }
  return f.krone([[0, 10, 0, 1.4], [.9, 8.4, .4, 1.15], [-.95, 8, -.2, 1.15], [.1, 7.7, .9, 1.05], [.8, 6.5, -.5, .85], [-.7, 6.1, .5, .8], [0, 7.2, -.8, 1.1], [.1, 11.4, 0, .8]], n ? 6 : 2, { streck: 1.6, zelle: 2, kgr: .75, dicht: .85, wind: 1.5 });
};
const busch = (n, bl, farben) => {
  const f = new Form().krone([[0, .7, 0, .85], [.85, .5, .1, .62], [-.8, .48, -.1, .6], [.2, .55, .7, .6], [-.1, 1.15, -.1, .55]], n ? 4 : 2, { blaetter: n ? 50 : 6, blattGr: n ? .26 : .5, wind: .5 });
  for (let i = 0; i < (n ? bl : bl >> 2); i++) { const w = i * 2.4, h = .25 + .75 * ((i * .618) % 1), r = 1.32 * Math.sqrt(max(.1, 1 - (h - .2) ** 2 * .9)), a = [cos(w) * r * .8, h * .9, sin(w) * r * .8]; f.blume([cos(w) * r * .92, h * 1.25 + .1, sin(w) * r * .82], n ? .17 : .3, farben[i % farben.length], GOLD, a, n ? 5 : 4); }
  return f;
};
const stein = (f, x, y, z, r, c, n) => f.krone([[x, y, z, r], [x + r * .6, y - r * .2, z + r * .2, r * .7], [x - r * .5, y - r * .25, z - r * .2, r * .75]], n ? 3 : 1, { typ: 0, wind: 0, streck: .8, unten: misch(c, [.1, .1, .25], .55), oben: c });
// Tanne: hängende, gewellte Stockwerke; schnee legt weiße Hauben und Säume auf
const tannenbaum = (n, stufen, schnee) => {
  const f = new Form().rohr([[0, -.5, 0], [0, .6, 0], [0, 1.6, 0]], .3, .22, n ? 7 : 4, 1, HOLZ0, HOLZ1), S = n ? 10 : 6, dk = [.5, .56, .74], he = [1.05, 1.02, .96], sn = C("F6FAFF");
  const zweige = (t, y, r, h, i) => { const zahl = Math.round((n ? 11 : 6) - (n ? 5 : 2) * t); for (let reihe = 0; reihe < 2; reihe++) for (let j = 0; j < zahl; j++) {
    const w = (j + reihe * .5 + zf() * .3) / zahl * 2 * PI + i, c = cos(w), s = sin(w), R1 = r * (reihe ? .78 : 1.14) * (.92 + .16 * zf()), y0 = y + h * (reihe ? .98 : .52), y1 = y - (reihe ? -.25 : .32), b = (r * 2.9 / Math.sqrt(zahl) + .25) * .62, N = [c * .72, .66, s * .72];
    const e = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([u, v], k) => { const R2 = v ? R1 : r * .08, br = b * (v ? 1 : .8); return f.v([c * R2 - s * u * br, (v ? y1 : y0) - (v ? .12 * abs(u) : 0), s * R2 + c * u * br], [N[0] - s * u * .3, N[1], N[2] + c * u * .3], misch(dk, he, .35 + .6 * v), 9, reihe ? .8 : .7 + .3 * v, .35 + .5 * t, 12 + k); }); f.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
  } };
  for (let i = 0; i < stufen; i++) {
    const t = i / (stufen - 1), y = 1.1 + 7.2 * t, r9 = 2.45 * (1 - t) ** .85 + .42, h9 = 2.6 - .7 * t; zweige(t, y, r9, h9, i); if (!n && i % 2) continue; const r = r9 * .72, h = h9 * .9, b = f.p.length / 3;
    // Reihen: Spitze, Mitte, Schulter, Saum, Unterseite
    const pr = [[.02, h, 0], [r * .42, h * .5, .35], [r * .82, h * .16, .8], [r, -.12, 1], [r * .3, .28, -1]];
    pr.forEach(([rr, hh, k], a) => { for (let j = 0; j < S; j++) {
      const w = j / S * 2 * PI + i * .5, z = j % 2, q = a === 3 ? rr * (z ? .8 : 1.06) : rr, yy = y + hh + (a === 3 ? (z ? .26 : -.1) : a === 2 ? (z ? .08 : -.05) : 0), o = [cos(w) * q, yy, sin(w) * q];
      if (a === 4) f.v(o, [cos(w) * .3, -.95, sin(w) * .3], dk.map((v) => v * .8), 1, .4, .35 + .5 * t);
      else f.v(o, [cos(w) * .75, .62, sin(w) * .75], dk.map((v) => v * .8), 1, .5, .35 + .5 * t);
    } });
    for (let a = 1; a < 5; a++) for (let j = 0; j < S; j++) { const q = b + (a - 1) * S, x = q + j, y2 = q + (j + 1) % S; f.i.push(x, y2, x + S, y2, y2 + S, x + S); }
    if (schnee < 0) f.dreh([[r * (.5 + .4 * schnee), h * .13], [r * .62, h * .38], [r * .3, h * .7], [.02, h * 1.03]], n ? 14 : 6, [0, y + .07, 0], sn, { wind: .35 + .5 * t, rippen: .22 });
  }
  return f;
};
const haus = (f, b, h, t, wand, dachF, dh, ueber = .5) => f.prisma([[-b, -.6], [b, -.6], [b, h], [0, h + dh], [-b, h]], -t, t, wand).dach(b + ueber, h - ueber * .6, dh + ueber * .6 + .22, -t - ueber, t + ueber, dachF, .2);
const fenster = (f, x, y, z, b, h, licht, rahmen = WEISS) => f.kasten(x, y, z, b + .24, h + .24, .1, rahmen).kasten(x, y + .12, z + .05, b, h, .1, licht, { typ: 3 });
const laterneKoerper = (f, x, y, z, r, c, n) => f.dreh([[r * .35, -r * 1.15, HOLZ0, 0], [r * .5, -r * 1.02, HOLZ0, 0], [r * .55, -r, c], [r, -r * .35, misch(c, GOLD, .35)], [r, r * .3, misch(c, GOLD, .45)], [r * .6, r * .92, c], [r * .5, r * .98, HOLZ0, 0], [r * .02, r * 1.15, HOLZ0, 0]], n ? 10 : 6, [x, y, z], c, { typ: 3, wind: 1.1 });
const bogen = (n, c0, c1, moos) => {
  const f = new Form(), S = n ? 13 : 8, K = n ? 28 : 20;
  for (let i = 0; i <= K; i++) {
    const w = PI * (1 - i / K), c = cos(w), s = max(0, sin(w)), bein = 1 - s, cx = c * (17.5 + 1.2 * bein), cy = Math.pow(s, .8) * 18.5 - 4 * (1 - Math.pow(s, .35)), dick = 2.3 + 2.2 * bein ** 2 + .45 * sin(i * 1.3) + .3 * sin(i * 2.9);
    for (let j = 0; j < S; j++) { const v = j / S * 2 * PI, cv = cos(v), sv = sin(v), r = dick * (1 + .1 * sin(v * 3 + i * .5) + .05 * sin(v * 5 - i)), ny = s * cv; f.v([cx + c * cv * r, cy + ny * r, sv * r * 1.05], [c * cv, ny, sv], ny > .35 + .3 * sin(i * 1.7 + j) ? moos : misch(c0, c1, .5 + .5 * sin(cy * .8 + sin(i))), 0, .72 + .28 * (cv * .5 + .5)); }
    if (i) for (let j = 0; j < S; j++) { const q = (i - 1) * S, x = q + j, y = q + (j + 1) % S; f.i.push(x, y, x + S, y, y + S, x + S); }
  }
  return f;
};
const rosette = (f, x, z, zahl, l, b, hoch, fall, teile, c0, c1, o) => { for (let i = 0; i < zahl; i++) f.blatt([x, -.05, z], i * 2.4 + x, l * (.75 + .5 * zf()), b, hoch * (.8 + .4 * zf()), fall, teile, c0, c1, o); return f; };

// ---------- Arten: r Halbmesser, h Höhe, m Mitte, nah = Abstand für die feine Form, toene = Farbtöne der Instanzen ----------
// laengs: liegt in Wegrichtung, zumWeg: +x zeigt zum Weg, wasser: schwimmt, schwebt: hängt in der Luft, steg: am Ufer, tor: überspannt den Weg
const t = (...h) => h.map(C);
const BLAU = C("4C6FE0"), ROT = C("F0453E"), GELB = C("FFC62E"), ROSA = C("FF7FA6"), TUERKIS = C("2FC4B8"), LILA = C("8A5CE6");
export const ARTEN = {
  // Garten
  bluete: { r: 4.2, h: 9, m: 6, toene: t("FF7F96", "FF9DB4", "FFE3EA", "F56A86", "FFC2D0"), bau: (n) => schirmbaum(n, 1) },
  linde: { r: 3.6, h: 11, m: 7, toene: t("7CCB4A", "9ADB55", "5FB85C", "B5DE5A"), bau: (n) => rundbaum(n) },
  gartenbusch: { r: 1.6, h: 2, m: .8, nah: 16, toene: t("6CC24E", "58B06A", "8FD050"), bau: (n) => busch(n, 16, [C("FF6F92"), WEISS, GELB, C("9A78F0")]) },
  tulpen: { r: 1.2, h: 1, m: .5, nah: 16, toene: t("5DB85A"), bau: (n) => {
    const f = new Form(), F = [ROT, GELB, ROSA, LILA, C("FF8A3C")];
    for (let i = 0; i < (n ? 13 : 7); i++) {
      const w = i * 2.4, r = .28 * Math.sqrt(i) * (n ? 1 : 1.35), x = cos(w) * r, z = sin(w) * r, h = .62 + .3 * zf(), c = F[i % 5];
      f.blatt([x, 0, z], w, .4, .07, .5, .2, 2, WEISS, WEISS).rohr([[x, 0, z], [x, h * .5, z], [x, h, z]], .02, .02, 3, 1, C("4FA050"));
      f.dreh([[.03, 0], [.13, .06], [.15, .16], [.11, .29, misch(c, WEISS, .3)]], n ? 7 : 5, [x, h, z], c, { wind: .5 });
    }
    return f; } },
  rutsche: { r: 4, h: 6, m: 2.5, nah: 40, bau: (n) => {
    const f = new Form(), S = n ? 8 : 5;
    for (const [x, z] of [[-1.9, -.8], [-.4, -.8], [-1.9, .8], [-.4, .8]]) f.rohr([[x, -.6, z], [x, 2, z], [x, 4.3, z]], .1, .09, S, 1, C("C98A4E"), C("F0C078"));
    f.kasten(-1.15, 2.2, 0, 1.9, .16, 1.9, GELB).dach(1.5, 4.1, 1.25, -1.25, 1.25, ROT, .14, [-1.15, 0, 0]);
    for (const z of [-.8, .8]) f.kasten(-1.15, 2.4, z, 1.6, .55, .08, TUERKIS);
    for (let i = 0; i < 5; i++) f.kasten(-2.2 - .07 * (4 - i), .35 + i * .42, 0, .12, .08, 1.1, C("F0C078"));
    const B = [[-.2, 2.3], [.5, 2.05], [1.6, 1.2], [2.7, .45], [3.6, .3]];
    for (let i = 0; i < 4; i++) { const [a, b] = [B[i], B[i + 1]], st = (o, u, z0, z1, c) => f.prisma([[a[0], a[1] + o], [b[0], b[1] + o], [b[0], b[1] - u], [a[0], a[1] - u]], z0, z1, c); st(0, .12, -.55, .55, C("4FA8F0")); for (const z of [-.6, .6]) st(.28, .16, z - .06, z + .06, C("2F6FD8")); }
    return f; } },
  ballons: { r: 2.4, h: 8, m: 4.5, nah: 45, bau: (n) => {
    const f = new Form(), F = [ROT, GELB, TUERKIS, ROSA, LILA, BLAU, C("FF8A3C")];
    for (let i = 0; i < 7; i++) {
      const w = i * 2.4, r = i ? 1.15 + .25 * (i % 2) : 0, x = cos(w) * r, z = sin(w) * r, y = 5.4 + (i % 3) * .75, c = F[i];
      f.rohr([[0, 0, 0], [x * .25, 2.6, z * .25], [x, y - .95, z]], .018, .018, 3, n ? 4 : 2, WEISS, WEISS, { wind: .1 });
      f.dreh([[.05, -.98], [.12, -.9], [.42, -.55], [.72, -.05], [.7, .4], [.42, .76], [.01, .88]].map(([a, b], k) => [a, b, misch(misch(c, [.2, .1, .4], .3), misch(c, WEISS, .3), k / 6)]), n ? 11 : 7, [x, y, z], c, { wind: 1 });
    }
    return f; } },
  kita: { r: 6, h: 8, m: 3.4, nah: 60, bau: () => {
    const f = haus(new Form(), 3.4, 3.3, 2.6, C("FFE2A8"), C("E8604C"), 2.5);
    f.kasten(0, -.4, 2.66, 1.2, 2.5, .12, C("3FA8C8")).kugel([.38, 1, 2.76], .08, GELB, 6);
    for (const x of [-2.1, 2.1]) fenster(f, x, 1.2, 2.63, 1, 1.1, C("FFF2B8")); f.kugel([0, 4.2, 2.62], .5, WEISS, 10, { sz: .2 }).kugel([0, 4.2, 2.72], .38, C("FFF2B8"), 10, { sz: .2, typ: 3 });
    f.kasten(1.9, 4.1, -.6, .6, 2, .6, C("C9705A")); for (let i = 0; i < 9; i++) f.kasten(-4.6 + i * 1.15, -.3, 4, .2, 1.1, .1, [ROT, GELB, TUERKIS, LILA][i % 4]);
    return f.kasten(0, .4, 4, 9.6, .1, .06, WEISS); } },
  // Bauernhof
  pappel: { r: 1.5, h: 13, m: 6.5, toene: t("6FAE3E", "8CBF48", "5A9A4A"), bau: saeule },
  hofbaum: { r: 3.6, h: 11, m: 7, toene: t("6DB043", "8DC24A", "A9C84C"), bau: (n) => { const f = rundbaum(n); if (n) kreis(14, (w, i) => f.kugel([cos(w) * 3, 6.4 + (i % 4) * .8, sin(w) * 3], .24, ROT, 6, { wind: 1 })); return f; } },
  heuballen: { r: 1.5, h: 2.2, m: 1, nah: 26, bau: (n) => {
    const f = new Form(), g = C("F2C552"), d = C("C98A34"), h = C("F8D878");
    f.dreh([[.02, -.85, d], [.4, -.86, g], [.75, -.84, d], [1.1, -.8, g], [1.22, -.6, h], [1.25, 0, g], [1.22, .6, h], [1.1, .8, g], [.75, .84, d], [.4, .86, g], [.02, .85, d]], n ? 18 : 10, [0, 1.12, 0], g, { achse: [.35, 0, 1], rippen: n ? .035 : 0 });
    if (n) kreis(16, (w) => f.blatt([cos(w) * 1.1, 0, sin(w) * .9], w, .5, .03, .35, .3, 2, d, g, { typ: 0 })); return f; } },
  kuh: { r: 1.6, h: 2.4, m: 1.1, nah: 40, bau: (n) => {
    const w = C("FFFAF2"), s = C("4A3440"), r = C("F7A8A8"), f = new Form(), N = n ? 10 : 6;
    f.krone([[0, 1.35, 0, .62], [.6, 1.4, 0, .58], [-.65, 1.35, 0, .6]], n ? 4 : 2, { typ: 0, wind: 0, unten: misch(w, [.5, .4, .6], .35), oben: w });
    for (const [x, y, z, q] of [[.3, 1.72, .38, .36], [-.7, 1.5, .5, .33], [-.2, 1.8, -.35, .4], [.8, 1.35, -.45, .3], [-1.02, 1.5, -.25, .28]]) f.kugel([x, y, z], q, s, N, { sy: .8, sz: .5 });
    for (const [x, z] of [[.75, .3], [.75, -.3], [-.8, .3], [-.8, -.3]]) f.rohr([[x, -.1, z], [x, .5, z], [x, 1, z]], .13, .17, n ? 6 : 4, 1, s, w);
    f.kugel([1.45, 1.75, 0], .36, w, N, { sy: 1.05 }).kugel([1.75, 1.6, 0], .24, r, N).kugel([1.42, 1.98, .22], .1, s, 5).kugel([1.42, 1.98, -.22], .1, s, 5);
    for (const z of [-1, 1]) f.kugel([1.3, 1.9, z * .44], .2, s, 6, { sy: .5, sx: .6 }).rohr([[1.35, 2, z * .18], [1.36, 2.2, z * .28], [1.4, 2.32, z * .24]], .06, .02, 4, 2, GOLD).kugel([1.66, 1.86, z * .2], .045, [.1, .05, .1], 5);
    return f.kugel([-.35, .82, 0], .24, r, 6).rohr([[-1.2, 1.6, 0], [-1.42, 1.3, .05], [-1.4, .75, 0]], .04, .03, 4, 3, w).kugel([-1.4, .66, 0], .1, s, 5); } },
  zaun: { r: 2.4, h: 1.3, m: .5, nah: 30, laengs: 1, bau: (n) => {
    const f = new Form(), a = C("8A5A44"), b = C("E0A872"); for (const z of [-2, 0, 2]) f.rohr([[0, -.8, z], [.02, .5, z], [0, 1.15, z]], .1, .08, n ? 6 : 4, 1, a, b);
    for (const y of [.45, .85]) f.rohr([[.1, y, -2.4], [.12, y + .05, 0], [.1, y - .02, 2.4]], .055, .055, n ? 5 : 3, 3, a, b); return f; } },
  sonnenblumen: { r: 1.3, h: 2.6, m: 1.2, nah: 20, toene: t("6FB040"), bau: (n) => {
    const f = new Form(); for (let i = 0; i < (n ? 5 : 3); i++) {
      const w = i * 2.4, r = i ? .55 + .1 * i : 0, x = cos(w) * r, z = sin(w) * r, h = 1.7 + .7 * zf();
      f.rohr([[x, -.1, z], [x + .06, h * .5, z], [x, h, z]], .045, .035, n ? 5 : 3, 2, C("4C8A3C"), C("7AB848"), { wind: .15 }); for (let k = 0; k < (n ? 4 : 2); k++) f.blatt([x, h * (.25 + k * .16), z], k * 2.4 + i, .55, .17, .25, .35, 3, WEISS, WEISS);
      f.blume([x, h + .05, z + .06], .42, GELB, C("6A3A2C"), [sin(i) * .3, .35, .9], n ? 12 : 7);
    } return f; } },
  scheune: { r: 8, h: 10, m: 4, nah: 60, bau: () => {
    const f = haus(new Form(), 4.2, 3.6, 5.4, C("D9483E"), C("6E4A5C"), 3.4, .6);
    f.kasten(0, -.5, 5.44, 3.2, 3.6, .1, WEISS).kasten(0, -.5, 5.5, 2.9, 3.42, .1, C("B83A38")); for (const s of [-1, 1]) f.prisma([[-1.4, 0], [-1.2, 0], [1.4, 2.8], [1.2, 2.8]].map(([x, y]) => [x * s, y]), 5.52, 5.6, WEISS);
    f.kasten(0, 4.3, 5.44, 1.5, 1.5, .1, WEISS).kasten(0, 4.42, 5.5, 1.2, 1.25, .1, C("7A3440"));
    return f.dreh([[1.7, -.6], [1.7, 7.2], [1.75, 7.3, WEISS], [1.5, 8.3, WEISS], [.8, 9, WEISS], [.01, 9.2, WEISS]], 14, [-6.6, 0, -1.5], C("C9D3DC")); } },
  muehle: { r: 6, h: 13, m: 6, nah: 70, bau: () => {
    const f = new Form().dreh([[2.7, -.6], [2.5, 1], [2.05, 4.5], [1.7, 8], [1.85, 8.05, C("B85444")], [1.55, 8.9, C("D9685A")], [.8, 9.8, C("E87C6A")], [.01, 10.1, C("E87C6A")]], 16, [0, 0, 0], C("FFF3DC"));
    f.kasten(0, -.4, 2.45, 1.1, 2.3, .4, C("8A4A44")); for (const y of [3.6, 6.1]) fenster(f, 0, y, 2.32 - y * .06, .7, .9, C("FFE9A0"), C("8A4A44"));
    f.dreh([[.3, 0], [.32, .5], [.02, .7]], 8, [0, 8.7, 1.7], C("8A4A44"), { achse: [0, 0, 1], typ: 5, extra: 8.7 });
    for (let i = 0; i < 4; i++) {
      const w = i * PI / 2, c = cos(w), s = sin(w), P = (x, y) => [x * c - y * s, 8.7 + x * s + y * c], o = { typ: 5, extra: 8.7 };
      f.prisma([P(-.08, .2), P(.08, .2), P(.08, 5.2), P(-.08, 5.2)], 2.1, 2.22, C("8A4A44"), o).prisma([P(.1, 1.1), P(1.15, 1.2), P(1.15, 5.1), P(.1, 5.1)], 2.13, 2.18, C("FFF6E0"), o);
      for (let k = 0; k < 4; k++) f.prisma([P(.1, 1.7 + k * .9), P(1.18, 1.7 + k * .9), P(1.18, 1.8 + k * .9), P(.1, 1.8 + k * .9)], 2.1, 2.22, C("B8705A"), o);
    }
    return f; } },
  // See
  weide: { r: 4.4, h: 9.5, m: 5, toene: t("8CCB62", "6DBB74", "A9D66A"), bau: (n) => {
    const f = new Form().rohr([[0, -.6, 0], [.4, 1.6, 0], [.1, 3.6, .2], [0, 5.6, 0]], .55, .3, n ? 8 : 5, n ? 5 : 2, HOLZ0, HOLZ1, { fuss: .4 }).krone([[0, 7, 0, 2.1], ...kranz(5, 6.5, 1.9, 1.25, .25)], n ? 5 : 2, { streck: .7, blaetter: n ? 50 : 0, blattGr: .45 });
    const zahl = n ? 34 : 15; for (let i = 0; i < zahl; i++) {
      const w = i / zahl * 2 * PI + zf() * .2, r = 2.1 + 1.3 * ((i * .618) % 1), y = 7.4 - (r - 2) * .7, l = 3.4 + 2.2 * zf(), b = n ? .2 : .42, c = cos(w), s = sin(w), ba = f.p.length / 3;
      for (let k = 0; k <= 4; k++) { const u = k / 4, rr = r + .85 * sin(u * 1.7), yy = y - l * u ** 1.25, hell = 1.08 - .3 * u; for (const q of [-1, 1]) f.v([c * rr - s * q * b * (1 - .8 * u), yy, s * rr + c * q * b * (1 - .8 * u)], [c, .3, s], [hell, hell, hell * .92], 2, 1 - .35 * u, .4 + u * 3.2); if (k) f.i.push(ba + k * 2 - 2, ba + k * 2 - 1, ba + k * 2, ba + k * 2, ba + k * 2 - 1, ba + k * 2 + 1); }
    }
    return f; } },
  birkeGruen: { r: 2.2, h: 12.5, m: 7.5, toene: t("9BD65A", "7CC65E", "C2E06A"), bau: birke },
  schilf: { r: 1.2, h: 2.6, m: 1, nah: 18, toene: t("7DBE58", "9CCB5E", "64AE66"), bau: (n) => {
    const f = new Form(); for (let i = 0; i < (n ? 16 : 8); i++) { const w = i * 2.4, r = .2 * Math.sqrt(i); f.blatt([cos(w) * r, -.4, sin(w) * r], w, .9 + .5 * zf(), n ? .05 : .09, 2.4 + .7 * zf(), .7 * zf() + .3, n ? 4 : 2, [.6, .72, .72], [1.1, 1.08, .8], { wind: 2 }); }
    for (let i = 0; i < (n ? 6 : 3); i++) { const w = i * 2.4 + 1, r = .22 * i, x = cos(w) * r * .6, z = sin(w) * r * .6, h = 1.9 + .6 * zf(); f.rohr([[x, -.4, z], [x + .05, h * .5, z], [x + .1, h, z]], .025, .02, 3, 2, C("5E9A50"), C("A8C468"), { wind: .3 }).dreh([[.02, 0], [.08, .06], [.085, .42], [.02, .5]], n ? 6 : 4, [x + .1, h, z], C("8A5236"), { wind: h * .3 }); }
    return f; } },
  seerosen: { r: 1.8, h: .5, m: .1, nah: 24, wasser: 1, bau: (n) => {
    const f = new Form(); [[0, 0, .62], [1.1, .3, .5], [-.9, .6, .55], [.3, -1, .46], [-.7, -.8, .4], [1.3, -.7, .36]].forEach(([x, z, r], i) => { f.dreh([[r, .05], [r * .5, .09], [.01, .05]], n ? 12 : 7, [x, 0, z], misch(C("2F9A62"), C("8AD070"), (i % 3) / 2)); if (i % 2 === 0) f.blume([x + .1, .14, z], .3, WEISS, GELB, [0, 1, .1], 8).blume([x + .1, .2, z], .2, ROSA, GELB, [0, 1, .1], 6); }); return f; } },
  segelboot: { r: 3, h: 7, m: 3, nah: 60, wasser: 1, bau: () => {
    const f = new Form(); f.prisma([[-2.2, .75], [-1.7, -.2], [1.6, -.2], [2.6, .95]], -.7, .7, C("E8503F")).prisma([[-2.25, .75], [2.66, .95], [2.7, 1.08], [-2.28, .88]], -.78, .78, WEISS).rohr([[.3, .8, 0], [.3, 3.6, 0], [.3, 6.6, 0]], .08, .05, 6, 1, HOLZ1);
    return f.prisma([[.18, 1.4], [.18, 6.3], [-1.1, 3.4], [-2, 1.4]], -.03, .03, C("FFF6E0")).prisma([[.44, 1.5], [.44, 5.6], [1.6, 3.2], [2.4, 1.5]], -.03, .03, C("FFB84A")).prisma([[.3, 6.4], [.3, 6.8], [-.6, 6.6]], -.02, .02, ROT); } },
  steg: { r: 6, h: 3, m: 0, nah: 60, steg: 1, bau: () => { // ragt nach +x ins Wasser
    const f = new Form(); for (let i = 0; i < 15; i++) f.kasten(-3.5 + i * .72, 0, .04 * sin(i * 3), .62, .1, 1.9, misch(C("C98A5A"), C("F0C890"), (i * .618) % 1)); for (let i = 0; i < 4; i++) for (const z of [-.95, .95]) f.rohr([[-2.5 + i * 2.9, -4, z], [-2.5 + i * 2.9, -1, z], [-2.5 + i * 2.9, .75, z]], .12, .1, 6, 1, HOLZ0, C("D9A070"));
    return f.prisma([[4.2, -.25], [4.5, -.75], [6.6, -.75], [7.1, -.1]], 1.5, 2.7, C("3FA8C8")).prisma([[4.2, -.25], [7.1, -.1], [7.15, 0], [4.15, -.15]], 1.42, 2.78, WEISS); } },
  fels: { r: 1.6, h: 1.5, m: .5, nah: 20, bau: (n) => stein(new Form(), 0, .3, 0, .85, C("A9A6BE"), n) },
  // Herbst
  ahorn: { r: 3.6, h: 11, m: 7, toene: t("E8442E", "F0702C", "FF9A2E", "D9343C", "FFBE3A"), bau: (n) => rundbaum(n, { blaetter: 170, gr: .6 }) },
  goldbirke: { r: 2.2, h: 12.5, m: 7.5, toene: t("FFC93A", "FFB02E", "F2D455"), bau: birke },
  eiche: { r: 4.2, h: 9, m: 6, toene: t("B8482E", "C96A2E", "9A3A4A"), bau: (n) => schirmbaum(n) },
  herbstbusch: { r: 1.6, h: 2, m: .8, nah: 16, toene: t("E0602E", "D98A2E", "B03A4A"), bau: (n) => busch(n, 10, [ROT, C("FFB03A")]) },
  kuerbis: { r: 1.5, h: 1.3, m: .5, nah: 22, bau: (n) => {
    const f = new Form(); for (const [x, z, r, c] of [[0, 0, .62, "F5832A"], [.95, .35, .42, "FFA23A"], [-.8, .45, .36, "F0E0C0"]]) f.dreh([[.1 * r, .1 * r], [.7 * r, .02 * r], [1.05 * r, .45 * r], [1 * r, .95 * r], [.62 * r, 1.32 * r], [.12 * r, 1.22 * r]], n ? 20 : 10, [x, 0, z], C(c), { rippen: .1 }).rohr([[x, 1.15 * r, z], [x + .05, 1.5 * r, z], [x + .2 * r, 1.75 * r, z]], .13 * r, .08 * r, 5, 2, C("5E7A3A"), C("9AB050"));
    for (let i = 0; i < (n ? 14 : 5); i++) { const w = i * 2.4, r = .9 + .6 * zf(); f.blatt([cos(w) * r, .03, sin(w) * r], w * 3, .34, .13, .12, .1, 2, C("D9482E"), GELB, { typ: 0, wind: 0 }); } return f; } },
  fliegenpilz: { r: 1, h: 1.3, m: .5, nah: 18, bau: (n) => {
    const f = new Form(); for (const [x, z, g] of [[0, 0, 1], [.6, .25, .62], [-.45, .4, .45]]) {
      f.dreh([[.17 * g, -.1], [.12 * g, .3 * g], [.11 * g, .75 * g]], n ? 8 : 5, [x, 0, z], C("FFF3E0")).dreh([[.1 * g, .72 * g, C("F2D9C8")], [.5 * g, .66 * g, C("F2D9C8")], [.52 * g, .74 * g], [.4 * g, .96 * g], [.2 * g, 1.1 * g], [.01, 1.14 * g]], n ? 12 : 7, [x, 0, z], C("E83A34"));
      if (n) kreis(6, (w) => f.kugel([x + cos(w) * .36 * g, .98 * g, z + sin(w) * .36 * g], .06 * g, WEISS, 5));
    } return f; } },
  huette: { r: 6, h: 8, m: 3, nah: 60, bau: (n) => {
    const f = new Form(), h0 = C("8A5440"), h1 = C("C98A5C"); f.prisma([[-2.9, -.6], [2.9, -.6], [2.9, 2.7], [0, 5.1], [-2.9, 2.7]], -2.3, 2.3, h0);
    for (let i = 0; i < 6; i++) { const y = -.2 + i * .52; f.rohr([[-3.2, y, 2.38], [0, y, 2.38], [3.2, y, 2.38]], .26, .26, n ? 7 : 4, 1, h1, h0, { ao: 1 }); }
    f.dach(3.7, 2.35, 3.2, -2.9, 2.95, C("7A3A4A"), .24).kasten(0, -.4, 2.62, 1.1, 2.2, .14, C("5A3040")); for (const x of [-1.8, 1.8]) fenster(f, x, 1, 2.62, .8, .8, C("FFD070"), h1);
    return f.kasten(1.6, 3.6, -.8, .7, 2.3, .7, C("A89AA8")).kugel([1.7, 6.6, -.8], .4, C("FFF0E0"), 7).kugel([2.1, 7.3, -.8], .55, C("FFF0E0"), 7); } },
  // Laternenfest
  nachtbaum: { r: 3.6, h: 11, m: 7, toene: t("3E6FC8", "4A58C0", "3A8CB8", "6A56C8"), bau: (n) => rundbaum(n, { stamm0: C("241A4A"), stamm1: C("5A4A9A") }) },
  laternenbaum: { r: 4, h: 11, m: 6, nah: 34, toene: t("3F78C0", "5A5CC8", "3A94B0"), bau: (n) => {
    const s0 = C("2A1C4C"), s1 = C("5E4A98"), f = new Form().rohr([[0, -.6, 0], [.5, 2, .2], [-.35, 4.4, 0], [.2, 7, 0], [0, 8.6, 0]], .5, .16, n ? 8 : 5, n ? 7 : 4, s0, s1, { fuss: .45 });
    for (let i = 0; i < 6; i++) {
      const w = i * PI / 3 + .3, c = cos(w), s = sin(w), y = 4.6 + (i % 3) * 1.1, L = 2.7 + (i % 2) * .7, e = [c * L, y + .5, s * L], q = e[1] - 1.1 - (i % 3) * .35;
      f.rohr([[0, y, 0], [c * L * .5, y + 1.25, s * L * .5], e], .16, .06, n ? 5 : 3, n ? 4 : 2, s1).rohr([e, [e[0], q + .4, e[2]]], .025, .025, 3, 1, s1); laterneKoerper(f, e[0], q, e[2], .44, [C("FFB03A"), C("FF7A9A"), C("FFD860")][i % 3], n);
      if (n || i % 2) f.krone([[c * L * .78, y + 1.25, s * L * .78, .95], [c * L * .4, y + 1.6, s * L * .4, .75], [c * L * 1.02, y + .95, s * L * 1.02, .6]], n ? 2 : 1, { streck: .7, blaetter: n ? 14 : 0, blattGr: .45 });
    }
    return f.krone([[0, 9, 0, 1.3], [.9, 8.6, .3, .9], [-.8, 8.7, -.4, .9]], n ? 4 : 2, { streck: .8, blaetter: n ? 25 : 0, blattGr: .45 }); } },
  laterne: { r: 1.2, h: 3.4, m: 1.7, nah: 26, zumWeg: 1, bau: (n) => { // Bogen neigt sich nach +x
    const s = C("4A3A80"), f = new Form().rohr([[0, -.6, 0], [0, 1.4, 0], [.1, 2.7, 0], [.55, 3.2, 0], [.95, 3, 0]], .08, .05, n ? 6 : 4, n ? 9 : 5, C("2C2054"), s).rohr([[.95, 3, 0], [.95, 2.75, 0]], .015, .015, 3, 1, s); return laterneKoerper(f, .95, 2.4, 0, .38, C("FFA83A"), n); } },
  gluehpilz: { r: 1, h: 1.4, m: .5, nah: 18, toene: t("49E0D0", "FF7AD0", "7AA8FF"), bau: (n) => {
    const f = new Form(); for (const [x, z, g] of [[0, 0, 1], [.65, .3, .6], [-.5, .35, .7], [.15, .75, .42]]) f.rohr([[x, -.1, z], [x + .05, .4 * g, z], [x, .85 * g, z]], .1 * g, .07 * g, n ? 6 : 4, 2, C("8FA0E8"), C("E0F0FF")).dreh([[.05 * g, .84 * g, [1.1, 1.1, 1.1]], [.42 * g, .72 * g, [1.2, 1.2, 1.2]], [.44 * g, .8 * g], [.32 * g, 1.02 * g], [.01, 1.16 * g]], n ? 11 : 6, [x, 0, z], [.8, .8, .9], { typ: 8, wind: .1 }); return f; } },
  himmelslaterne: { r: 1.2, h: 2, m: 0, nah: 40, schwebt: 1, bau: (n) => new Form().dreh([[.42, -.75, C("FFF0B0")], [.6, -.3, C("FFC860")], [.72, .25, C("FF9A48")], [.6, .68, C("F0705A")], [.01, .86, C("E0586A")]], n ? 10 : 7, [0, 0, 0], GOLD, { typ: 3 }) },
  pavillon: { r: 5, h: 8, m: 3.5, nah: 60, bau: (n) => {
    const f = new Form(), s = C("7A5AB8"); f.dreh([[4, -.8], [4, .3], [.01, .32]], 8, [0, 0, 0], C("5A4A98")); kreis(8, (w, i) => { f.rohr([[cos(w) * 3.5, .2, sin(w) * 3.5], [cos(w) * 3.5, 2, sin(w) * 3.5], [cos(w) * 3.5, 3.7, sin(w) * 3.5]], .13, .11, 6, 1, s, C("B898F0")); laterneKoerper(f, cos(w + PI / 8) * 3.3, 3.05, sin(w + PI / 8) * 3.3, .3, i % 2 ? C("FF7AA0") : C("FFB840"), n); });
    return f.dreh([[4.5, 3.55, C("FFB84A")], [4.6, 3.75, C("E05A8A")], [3, 4.7, C("C04A98")], [1.4, 5.9, C("8A44B0")], [.3, 7, C("7A40B8")], [.01, 7.5, GOLD]], 8, [0, 0, 0], s).kugel([0, 7.6, 0], .28, GOLD, 8, { typ: 3 }).kugel([0, 2.5, 0], .7, C("FFD070"), 10, { typ: 3 }); } },
  // Winter
  tanne: { r: 2.9, h: 11, m: 5, nah: 26, toene: t("3F7F94", "4A8C8A", "3A6E9C"), bau: (n) => tannenbaum(n, 5, 1) },
  frostbirke: { r: 2.2, h: 12.5, m: 7.5, toene: t("BFDCF8", "D9E8FF", "A8C8F0"), bau: birke },
  schneebusch: { r: 1.6, h: 2, m: .8, nah: 16, toene: t("B8D0F0", "DCE8FA"), bau: (n) => busch(n, 9, [ROT, C("FF7A88")]) },
  schneemann: { r: 1.1, h: 2.8, m: 1.2, nah: 40, zumWeg: 1, bau: (n) => {
    const w = C("F8FBFF"), S = n ? 14 : 8, K = C("2A2440"), f = new Form().kugel([0, .6, 0], .8, w, S, { sy: .92 }).kugel([0, 1.62, 0], .58, w, S).kugel([0, 2.38, 0], .42, w, S);
    for (const z of [-.15, .15]) f.kugel([.37, 2.48, z], .055, K, 5); for (const y of [1.4, 1.65, 1.9]) f.kugel([.56 - (y - 1.62) ** 2, y, 0], .06, K, 5);
    f.dreh([[.08, 0], [.01, .5]], 6, [.38, 2.36, 0], C("FF8A2E"), { achse: [1, -.05, 0] }).dreh([[.4, -.08], [.47, 0], [.4, .1]], S, [0, 2.03, 0], ROT).prisma([[-.1, 0], [.1, 0], [.12, .75], [-.08, .75]], -.05, .05, ROT, { ort: [.45, 1.3, .22] });
    f.dreh([[.55, 0], [.56, .06], [.34, .08], [.32, .5, C("4A3A7A")], [.01, .52]], S, [0, 2.7, 0], C("3A2C66")).dreh([[.345, .1], [.34, .2]], S, [0, 2.7, 0], ROT);
    for (const s of [-1, 1]) f.rohr([[0, 1.75, s * .5], [.2, 1.95, s * .95], [.3, 2.3, s * 1.25]], .04, .025, 4, 3, HOLZ0); return f; } },
  kristall: { r: 1.2, h: 2.4, m: 1, nah: 26, bau: () => { const f = new Form(); for (const [x, z, h, r, a, b] of [[0, 0, 2.2, .32, .05, 0], [.45, .1, 1.4, .24, .4, .1], [-.42, .15, 1.6, .26, -.35, .1], [.1, .5, 1, .2, .1, .5], [-.1, -.45, 1.2, .2, 0, -.4]]) f.dreh([[r * .8, -.3, C("4C8CD8")], [r, h * .55, C("8CD0F8")], [.01, h, C("F0FCFF")]], 6, [x, 0, z], WEISS, { achse: [a, 1, b], rippen: .12 }); return f; } },
  iglu: { r: 3.4, h: 3.4, m: 1.2, nah: 50, zumWeg: 1, bau: (n) => {
    const f = new Form(), a = C("F6FAFF"), b = C("BFD4F2"), pr = []; for (let i = 0; i <= 12; i++) { const w = i / 12 * PI / 2; pr.push([max(.01, cos(w) * 2.9), sin(w) * 2.9 - .1, i % 3 === 0 ? b : a]); } f.dreh(pr, n ? 20 : 12, [0, 0, 0], a);
    const B = []; for (let i = 0; i <= 8; i++) { const w = i / 8 * PI; B.push([cos(w) * 1.15, sin(w) * 1.55 - .1]); } return f.prisma(B, 0, 3.6, a, { w: PI / 2 }).prisma(B.map(([x, y]) => [x * .72, y * .78]), 0, 3.64, C("FFC870"), { w: PI / 2, typ: 3 }); } },
  // Dschungel
  urwald: { r: 5, h: 15, m: 9, nah: 30, toene: t("2F9A50", "48AE4C", "1F8560"), bau: (n) => {
    const s0 = C("4A3038"), s1 = C("9A6E50"), f = new Form().rohr([[0, -.6, 0], [.3, 3, .1], [-.2, 7, 0], [.2, 11, 0]], .75, .4, n ? 9 : 5, n ? 6 : 3, s0, s1, { fuss: .5 });
    kreis(n ? 5 : 3, (w) => f.rohr([[cos(w) * 2.2, -.4, sin(w) * 2.2], [cos(w) * 1.1, .7, sin(w) * 1.1], [cos(w) * .3, 2.8, sin(w) * .3]], .16, .3, n ? 5 : 3, 3, s0, s1)); kreis(4, (w) => f.rohr([[0, 7.6, 0], [cos(w) * 1.6, 9.4, sin(w) * 1.6], [cos(w) * 3, 10.8, sin(w) * 3]], .26, .12, n ? 5 : 3, 2, s1));
    f.krone([[0, 12.6, 0, 2.3], ...kranz(6, 11.5, 3.1, 1.6, .4), ...kranz(3, 13.4, 1.6, 1.3, .2, .5)], n ? 6 : 2, { streck: .55, blaetter: n ? 130 : 12, blattGr: n ? .7 : 1.2 });
    for (let i = 0; i < (n ? 11 : 5); i++) { const w = i * 2.4, r = 2 + 2.3 * ((i * .618) % 1), l = 4 + 3.5 * zf(), x = cos(w) * r, z = sin(w) * r; f.rohr([[x, 11.2, z], [x + .15, 11.2 - l * .5, z + .1], [x - .1, 11.2 - l, z]], .045, .03, 3, 3, C("2F7A44"), C("8CC850"), { wind: .1 }); if (n) for (let k = 1; k < 5; k++) f.blatt([x, 11.2 - l * k / 5, z], k * 2.4, .5, .16, .05, .35, 2, WEISS, WEISS); if (i % 2) f.blume([x - .1, 11.1 - l, z], .32, i % 4 === 1 ? C("FF5C8C") : C("FFB03A"), GELB, [0, -.4, 1], 5); }
    return f; } },
  palme: { r: 4.2, h: 11, m: 8, toene: t("5CBE48", "8CCB44", "3FA858"), bau: (n) => {
    const f = new Form().rohr([[0, -.6, 0], [.5, 2.5, 0], [1.5, 5.8, .1], [1.7, 9, .1]], .34, .2, n ? 8 : 5, n ? 9 : 4, C("6A4440"), C("C08A5A"), { fuss: .28 }); for (let i = 0; i < (n ? 11 : 8); i++) f.wedel([1.7, 9, .1], i * 2.4, 3.7 + .8 * zf(), 1.1 + 1.5 * (i / 11), n ? 12 : 5, [.62, .7, .72], [1.1, 1.08, .8]);
    for (let i = 0; i < 3; i++) f.kugel([1.7 + cos(i * 2.1) * .3, 8.75, .1 + sin(i * 2.1) * .3], .24, C("7A4A34"), n ? 7 : 4); return f; } },
  banane: { r: 2.6, h: 4.4, m: 2, nah: 22, toene: t("4CB848", "79CB44", "2FA060"), bau: (n) => rosette(new Form().rohr([[0, -.3, 0], [0, .5, 0], [.05, 1.3, 0]], .24, .14, n ? 7 : 4, 2, C("5A7A3C"), C("9ABF58")), 0, 0, n ? 10 : 7, 3, .52, 4.4, 3.4, n ? 7 : 4, [.5, .62, .7], [1.1, 1.06, .78], { spitz: .75 }) },
  farn: { r: 1.5, h: 1.3, m: .5, nah: 16, toene: t("58B84A", "2F9A5C", "8CCB48"), bau: (n) => { const f = new Form(); for (let i = 0; i < (n ? 9 : 6); i++) f.wedel([0, -.05, 0], i * 2.4, 1.5, .75, n ? 7 : 4, [.55, .68, .7], [1.1, 1.05, .8]); return f; } },
  riesenbluete: { r: 1.5, h: 1.9, m: .7, nah: 22, toene: t("3FAA54"), bau: (n) => {
    const f = rosette(new Form(), 0, 0, n ? 7 : 5, 1.5, .24, 1, .9, n ? 4 : 2, [.6, .7, .7], WEISS); [[0, 0, 1.5, "FF4F78"], [.55, .4, 1.05, "FFA02E"], [-.5, .35, 1.2, "B060F0"]].forEach(([x, z, h, c]) => f.rohr([[x * .3, 0, z * .3], [x * .8, h * .6, z * .8], [x, h, z]], .05, .04, 4, 2, C("2F8A48"), C("7AC058"), { wind: .2 }).blume([x, h, z], .52, C(c), GELB, [x * .5, .5, .75], n ? 7 : 5)); return f; } },
  wasserfall: { r: 11, h: 17, m: 7, nah: 60, zumWeg: 1, bau: (n) => { // Wand schaut nach +x
    const f = new Form(); f.krone([[-3, 5, 0, 5], [-3, 5, 7, 4.2], [-3, 5, -7, 4.4], [-3.5, 11, 3, 3.6], [-3.5, 11, -4, 3.8], [-2, 1, 3.5, 3.4], [-2, 1, -4, 3.4]], n ? 7 : 4, { typ: 0, wind: 0, unten: C("3A4A58"), oben: C("6E7A78") });
    f.krone([[-3.5, 14.6, 3.4, 2.1], [-3.5, 14.6, -3.8, 2.3], [-3, 9, 8.6, 1.7], [-3, 9, -9, 1.7]], 4, { blaetter: 60, blattGr: .8, wind: .4, unten: C("1F7A4A"), oben: C("7AC850"), typ: 0 });
    const S = 6, ba = f.p.length / 3; for (let i = 0; i <= S; i++) { const u = i / S, y = 13.6 - 14 * u, x = u < .16 ? -1.6 + u * 18 : 1.4 + 1.6 * u; for (const q of [-1, 0, 1]) f.v([x + (q ? 0 : .5), y, q * 1.7 * (1 + .35 * u)], [.9, .3, q * .3], C("D9F6FF"), 6, 1, 0, u); if (i) { const a = ba + i * 3; f.i.push(a - 3, a - 2, a, a, a - 2, a + 1, a - 2, a - 1, a + 1, a + 1, a - 1, a + 2); } }
    f.dreh([[4.6, -.1, C("2FA8A8")], [3.4, .12, C("7FE0DC")], [.01, .14, C("F0FFFF")]], n ? 18 : 10, [4, 0, 0], WEISS, { sz: 1.2 }); kreis(7, (w) => f.kugel([3 + cos(w) * .8, .4, sin(w) * 1.9], .6, C("F0FFFF"), 7)); kreis(9, (w) => { if (w < 1 || w > 5.3) stein(f, 4 + cos(w) * 5, .2, sin(w) * 5.6, .8, C("8A948E"), 0); }); return f; } },
  moosbogen: { r: 21, h: 24, m: 9, nah: 90, tor: 1, bau: (n) => bogen(n, C("5A5A5E"), C("8A8470"), C("5FAE4A")) },
  // Riff
  faecher: { r: 2, h: 3.6, m: 1.7, nah: 24, toene: t("FF6F7E", "B06CFF", "FF9A4A", "F05CB0"), bau: (n) => {
    const f = new Form(), D = [.55, .5, .75], ast = (x, y, w, l, r, k) => { const x2 = x + sin(w) * l, y2 = y + cos(w) * l; f.rohr([[x, y, .1 * sin(x * 3)], [(x + x2) / 2 + .04, (y + y2) / 2, .05], [x2, y2, .1 * sin(x2 * 3)]], r, r * .72, n ? 5 : 3, n ? 2 : 1, misch(D, WEISS, max(0, y) / 3.4), misch(D, [1.12, 1.08, 1], y2 / 3.4), { typ: 1, wind: .28 }); if (k) for (const d of k > 2 ? [-.55, 0, .55] : [-.36, .34]) ast(x2, y2, w + d, l * .78, r * .7, k - 1); };
    ast(0, -.2, 0, .9, .16, n ? 4 : 3); return f; } },
  astkoralle: { r: 1.8, h: 2.4, m: 1, nah: 22, toene: t("FFB03A", "FF7A6A", "4AD0C8", "F2F0DC"), bau: (n) => {
    const f = new Form(), o = { typ: 1, wind: .03 }, sp = [1.25, 1.22, 1.15]; kreis(n ? 9 : 6, (w, i) => {
      const r = i ? 1 : .2, h = 1.3 + .9 * zf(), x = cos(w) * r, z = sin(w) * r; f.rohr([[x * .2, -.1, z * .2], [x * .7, h * .45, z * .7], [x, h, z]], .19, .1, n ? 6 : 4, 3, [.6, .55, .8], [1.12, 1.08, 1.02], o).kugel([x, h, z], .13, sp, n ? 6 : 4, { typ: 1 });
      if (n) f.rohr([[x * .75, h * .5, z * .75], [x * 1.2, h * .72, z * 1.1], [x * 1.35, h * .95, z * 1.3]], .11, .07, 5, 2, [.8, .75, .9], [1.15, 1.1, 1.05], o).kugel([x * 1.35, h * .95, z * 1.3], .09, sp, 5, { typ: 1 });
    }); return f; } },
  roehren: { r: 1.2, h: 2.4, m: 1, nah: 22, toene: t("8A6CF0", "FFC24A", "FF6F8A", "3FC0D8"), bau: (n) => { const f = new Form(); [[0, 0, 2.1, .3], [.55, .2, 1.5, .26], [-.5, .25, 1.7, .27], [.15, .6, 1, .22], [-.2, -.5, 1.3, .24]].forEach(([x, z, h, r]) => f.dreh([[r * .7, -.2, [.55, .5, .75]], [r * .8, h * .5, [.85, .82, .95]], [r * 1.12, h * .93, [1.1, 1.08, 1.05]], [r * 1.05, h, [1.3, 1.26, 1.2]], [r * .72, h * .98, [.6, .5, .7]], [r * .5, h * .7, [.25, .2, .4]]], n ? 10 : 6, [x, 0, z], WEISS, { typ: 1, achse: [x * .25, 1, z * .25] })); return f; } },
  hirnkoralle: { r: 1.5, h: 1.3, m: .4, nah: 20, toene: t("F08AA8", "6CC8A0", "F0A868"), bau: (n) => { const f = new Form(); for (const [x, z, r] of [[0, 0, 1], [1.05, .35, .55], [-.9, .5, .45]]) f.dreh([[1 * r, -.15], [1.05 * r, .25 * r], [.85 * r, .65 * r], [.45 * r, .9 * r], [.01, .98 * r]], n ? 22 : 10, [x, 0, z], WEISS, { typ: 1, rippen: .07 }); return f; } },
  kelp: { r: 2, h: 11, m: 5, nah: 24, toene: t("3FA86A", "7AB848", "2F9A8A"), bau: (n) => {
    const f = new Form(); for (let i = 0; i < (n ? 6 : 4); i++) {
      const w = i * 2.4, r = .25 + .16 * i, x = cos(w) * r, z = sin(w) * r, h = 7 + 4 * zf(), K = n ? 12 : 6, b = f.p.length / 3;
      for (let k = 0; k <= K; k++) { const u = k / K, q = sin(u * 8 + i) * .4 * u, br = (n ? .26 : .38) * (1 - .75 * u) + .03; for (const s of [-1, 1]) f.v([x + q + cos(w) * s * br, h * u - .3, z + cos(u * 6 + i) * .3 * u + sin(w) * s * br], [-sin(w) * .8, .4, cos(w) * .8], misch([.4, .55, .65], [1.15, 1.1, .85], u), 2, .5 + .5 * u, u * 5); if (k) f.i.push(b + k * 2 - 2, b + k * 2 - 1, b + k * 2, b + k * 2, b + k * 2 - 1, b + k * 2 + 1); }
      if (n) for (let k = 1; k < 9; k++) { const u = k / 10; f.blatt([x + sin(u * 8 + i) * .4 * u, h * u - .3, z + cos(u * 6 + i) * .3 * u], k * 2.4, .9, .13, .55, .4, 2, [.7, .8, .8], [1.1, 1.05, .8], { wind: 5 * u }); }
    } return f; } },
  seestern: { r: .8, h: .3, m: .1, nah: 14, toene: t("FF6A5A", "FFB03A", "D05CE0"), bau: () => { const f = new Form(), P = [], m = f.v([0, .2, 0], [0, 1, 0], [1.15, 1.15, 1.15], 1); for (let i = 0; i < 10; i++) { const w = i * PI / 5, r = i % 2 ? .24 : .66; P.push(f.v([cos(w) * r, i % 2 ? .1 : .04, sin(w) * r], [cos(w) * .5, .85, sin(w) * .5], [.85, .8, .9], 1)); } P.forEach((a, i) => f.i.push(m, P[(i + 1) % 10], a)); return f; } },
  riffels: { r: 3, h: 4.6, m: 1.8, nah: 34, bau: (n) => {
    const f = stein(new Form(), 0, 1, 0, 2, C("8A7FC8"), 1); [[1, 2.6, .5, "FF7A8A"], [-1, 2.3, .6, "FFC04A"], [0, 3, -.3, "B070FF"], [1.9, 1.4, .8, "4AD0C0"], [-1.9, 1.2, .3, "FF8A5A"], [.3, 1.8, 1.7, "F070C0"]].forEach(([x, y, z, h], i) => { const c = C(h); if (i % 2) kreis(5, (w) => f.rohr([[x, y - .4, z], [x + cos(w) * .3, y + .3, z + sin(w) * .3], [x + cos(w) * .5, y + 1, z + sin(w) * .5]], .12, .08, n ? 5 : 3, 2, misch(c, [.2, .1, .4], .4), misch(c, WEISS, .25))); else f.kugel([x, y, z], .62, c, n ? 10 : 6, { sy: .7 }); });
    return f; } },
  riffbogen: { r: 21, h: 24, m: 9, nah: 90, tor: 1, bau: (n) => bogen(n, C("3A5AA0"), C("6A8AC8"), C("FF9A8A")) },
  truhe: { r: 1.6, h: 1.8, m: .6, nah: 40, zumWeg: 1, bau: () => { // Deckel offen, Blick nach +x
    const f = new Form(), g = C("FFCB4A"); f.kasten(0, -.15, 0, 1.1, .95, 1.7, C("9A5A3C")).kugel([0, .82, 0], .55, g, 8, { typ: 3, sy: .45, sz: 1.4 }); const D = []; for (let i = 0; i <= 6; i++) { const w = i / 6 * PI; D.push([-.62 + sin(w) * -.35, .8 + (i / 6) * 1.05]); }
    f.prisma(D, -.85, .85, C("B8704A")); for (const z of [-.6, .6]) f.kasten(0, -.15, z, 1.16, .97, .14, g); return f.kugel([.75, .1, .5], .14, g, 6, { typ: 3 }).kugel([.9, .06, -.2], .12, g, 6, { typ: 3 }); } },
  // Weihnachten
  christbaum: { r: 2.9, h: 11.5, m: 5, nah: 34, toene: t("2F8A5C", "3A9A60"), bau: (n) => {
    const f = tannenbaum(n, 5, .3), F = [C("FF4A4A"), C("FFC83A"), C("5AB8FF"), C("FF7AC0")]; for (let i = 0; i < 5; i++) { const u = i / 4, y = 1.1 + 7.2 * u - .02, r = 2.45 * (1 - u) ** .85 + .42, zahl = max(4, Math.round((n ? 9 : 5) * (1 - .5 * u))); kreis(zahl, (w, k) => f.kugel([cos(w + i) * r * 1.02, y + .05, sin(w + i) * r * 1.02], n ? .17 : .24, F[(k + i) % 4], n ? 6 : 4, { typ: k % 2 ? 7 : 0, extra: (k * .37 + i * .21) % 1, wind: .35 + .5 * u })); }
    return f.blume([0, 11.2, 0], .75, GOLD, WEISS, [0, 0, 1], 5, 3).blume([0, 11.2, 0], .75, GOLD, WEISS, [0, 0, -1], 5, 3); } },
  zuckerstange: { r: .7, h: 2.3, m: 1.1, nah: 22, zumWeg: 1, bau: (n) => {
    const f = new Form(), K = n ? 22 : 12, S = n ? 8 : 5, W = (u) => (u - .62) / .38 * PI * 1.08, P = (u) => u < .62 ? [0, -.3 + u / .62 * 2, 0] : [.36 - cos(W(u)) * .36, 1.7 + sin(W(u)) * .36, 0];
    for (let i = 0; i <= K; i++) {
      const p = P(i / K), q = P(min(1, i / K + .01)), o = P(max(0, i / K - .01)), l = hypot(q[0] - o[0], q[1] - o[1]), tx = (q[0] - o[0]) / l, ty = (q[1] - o[1]) / l;
      for (let j = 0; j < S; j++) { const w = j / S * 2 * PI, c = cos(w), s = sin(w), N = [ty * c, -tx * c, s]; f.v([p[0] + N[0] * .1, p[1] + N[1] * .1, s * .1], N, floor(i / 2 + j / S * 2) % 2 ? C("F03A48") : C("FFFAF6"), 0, .8 + .2 * i / K); }
      if (i) for (let j = 0; j < S; j++) { const x = (i - 1) * S + j, y = (i - 1) * S + (j + 1) % S; f.i.push(x, x + S, y, y, x + S, y + S); }
    }
    return f.blume([0, 1.35, .12], .22, C("2FA860"), GELB, [0, 0, 1], 4).kugel([0, 1.35, .16], .08, ROT, 6); } },
  lichterkette: { r: 4.4, h: 3, m: 1.8, nah: 24, laengs: 1, bau: (n) => {
    const f = new Form(), F = [C("FFD060"), C("FF6A6A"), C("6AC8FF"), C("8AE08A")], P = (u) => [0, 2.68 - (1 - (2 * u - 1) ** 2), -4 + 8 * u], Z = 11; f.rohr([[0, -.8, -4], [.03, 1.2, -4], [0, 2.75, -4]], .08, .06, n ? 6 : 4, 1, HOLZ0, HOLZ1).kugel([0, 2.82, -4], .13, GOLD, 6, { typ: 3 });
    f.rohr([0, .25, .5, .75, 1].map(P), .018, .018, 3, n ? 10 : 6, C("3A4A5A")); for (let i = 0; i < Z; i++) f.dreh([[.03, .02], [.11, -.1], [.1, -.2], [.01, -.31]], n ? 6 : 4, P((i + .5) / Z), F[i % 4], { typ: 7, extra: (i * .29) % 1 }); return f; } },
  geschenke: { r: 1.2, h: 1.3, m: .5, nah: 22, bau: () => { const f = new Form(); for (const [x, y, z, b, h, a, c, w] of [[0, 0, 0, .85, .7, ROT, GELB, .3], [.8, 0, .35, .6, .5, C("3A9AE0"), WEISS, -.4], [-.7, 0, .4, .55, .85, C("2FA868"), ROT, .8], [.05, .7, 0, .5, .42, GELB, LILA, .9]]) { f.kasten(x, y, z, b, h, b, a, { w }).kasten(x, y, z, b * .2, h + .02, b + .03, c, { w }).kasten(x, y, z, b + .03, h + .02, b * .2, c, { w }); for (const s of [-1, 1]) f.kugel([x + s * .1 * cos(w), y + h + .08, z - s * .1 * sin(w)], .1, c, 6, { sy: .6 }); } return f; } },
};

// ---------- Welche Welt was zeigt: [Art, Gewicht, Größe von, bis] ----------
// baum steht ab gut 7 m neben dem Weg, busch dicht am Rand, gross selten und weit außen, weg in gleichem Abstand am Wegrand, wasser nur auf dem See
export const BESATZ = [
  { baum: [["bluete", 5, .8, 1.25], ["linde", 3, .8, 1.2]], busch: [["gartenbusch", 3, .8, 1.3], ["tulpen", 4, 1, 1.5]], gross: [["rutsche", 1, 1.2, 1.2], ["ballons", 1, 1.3, 1.5], ["kita", 1, 1.15, 1.15]] },
  { baum: [["pappel", 3, .8, 1.15], ["hofbaum", 3, .75, 1.1], ["kuh", 3, 1.3, 1.5], ["heuballen", 4, 1.1, 1.5]], busch: [["sonnenblumen", 4, .9, 1.2], ["zaun", 4, 1, 1.1], ["heuballen", 1, .8, 1]], gross: [["scheune", 1, 1, 1.15], ["muehle", 1, 1.1, 1.3]] },
  { baum: [["weide", 5, .8, 1.15], ["birkeGruen", 4, .75, 1.1]], busch: [["schilf", 5, .8, 1.2], ["fels", 2, .6, 1.2], ["gartenbusch", 1, .8, 1]], gross: [["steg", 1, 1.1, 1.1]], wasser: [["seerosen", 5, 1.2, 2], ["segelboot", 1.3, 1, 1.3]] },
  { baum: [["ahorn", 5, .8, 1.3], ["goldbirke", 4, .75, 1.1], ["eiche", 2, .8, 1.15]], busch: [["kuerbis", 4, .9, 1.5], ["fliegenpilz", 3, .9, 1.4], ["herbstbusch", 3, .8, 1.2]], gross: [["huette", 1, 1.05, 1.2]] },
  { baum: [["nachtbaum", 4, .75, 1.15], ["laternenbaum", 4, .75, 1.1]], busch: [["gluehpilz", 4, .8, 1.5], ["fels", 1, .6, 1]], gross: [["pavillon", 1, 1.1, 1.2]], weg: [["laterne", 1, 1, 1.1]], schwebt: [["himmelslaterne", 1, .8, 1.5]] },
  { baum: [["tanne", 7, .65, 1.35], ["frostbirke", 1.5, .75, 1]], busch: [["schneebusch", 3, .7, 1.2], ["kristall", 2, .6, 1.1], ["schneemann", 1.2, .9, 1.15]], gross: [["iglu", 1, 1.1, 1.3], ["huette", 1, 1.05, 1.15]] },
  { baum: [["urwald", 4, .75, 1.1], ["palme", 4, .75, 1.15], ["banane", 4, 1.1, 1.7]], busch: [["banane", 2, .5, .75], ["farn", 4, .9, 1.5], ["riesenbluete", 3, .8, 1.3]], gross: [["wasserfall", 1, .9, 1]], tor: "moosbogen" },
  { baum: [["kelp", 5, .7, 1.2], ["faecher", 5, 1.3, 2.4], ["astkoralle", 3, 1.3, 2], ["roehren", 2, 1.4, 2.2], ["riffels", 3, .9, 1.5]], busch: [["astkoralle", 3, .6, 1.1], ["roehren", 3, .6, 1.1], ["hirnkoralle", 3, .6, 1.1], ["faecher", 2, .5, .8], ["seestern", 2, .7, 1.1]], gross: [["truhe", 1, 1.5, 1.8]], tor: "riffbogen" },
];
// Weihnachten: dazu geschmückte Tannen, Zuckerstangen und Lichterketten (im Riff nur Zuckerstangen)
export function festlich(i) {
  const b = BESATZ[i]; if (i === 7) { b.weg = [["zuckerstange", 1, .9, 1]]; return; }
  if (!b.baum || b.fest) return; b.fest = true;
  b.baum.push(["christbaum", i === 5 ? 3 : 2, .6, .95]); b.busch.push(["geschenke", 1.6, .8, 1.1]);
  b.weg = i === 4 ? [["laterne", 2, 1, 1.1], ["zuckerstange", 1, 1, 1.1]] : [["zuckerstange", 2, 1, 1.15], ["lichterkette", 1, 1, 1]];
}

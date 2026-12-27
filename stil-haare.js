// Frisuren der Menschen aus geformten Strähnen: jede Strähne ist ein sich verjüngender Strang mit eigenem Verlauf (Stoff HAAR in stil-freunde.js),
// darunter liegt eine dunklere Kappe. ort = (quer −1…1, Lage 0…1, Zufallszahl der Strähne).
import { T, klemme } from "./rennt/kern.js?v=1";
import { ell, kap, weichMin, weichMax, glatt } from "./stil-froebelinchen.js?v=5";
const { sin, cos, sqrt, hypot, max, abs, PI } = Math, GR = PI / 180;

// punkte: [x, y, z], breit und dick in m, aussen(p) → Richtung, in der die Strähne vom Kopf weg zeigt
export function straehne(punkte, breit, dick, aussen, { an = "kopf", saat = .5, rund = false, ringe = 9, spitz = .5, fuss = .55 } = {}) {
  const kurve = new T.CatmullRomCurve3(punkte.map((p) => new T.Vector3(...p))), P = [], N = [], O = [], I = [], c = new T.Vector3(), t = new T.Vector3(), n = new T.Vector3(), b = new T.Vector3();
  const m = rund ? 7 : 5;
  for (let i = 0; i <= ringe; i++) {
    const s = i / ringe; kurve.getPoint(s, c); kurve.getTangent(s, t); n.set(...aussen(c)); n.addScaledVector(t, -n.dot(t)); if (n.lengthSq() < 1e-6) n.set(0, 1, 0); n.normalize(); b.crossVectors(t, n).normalize();
    const form = (fuss + (1 - fuss) * glatt(0, .3, s)) * (1 - klemme((s - spitz) / (1 - spitz), 0, 1) ** 1.8 * .95), w = breit * form, h = dick * (.35 + .65 * form);
    for (let j = 0; j < m; j++) {
      const a = rund ? j / m * PI * 2 : (-22 + 224 * j / (m - 1)) * GR, x = cos(a), y = sin(a), l = hypot(x / w, y / h) || 1;
      P.push(c.x + b.x * x * w + n.x * y * h, c.y + b.y * x * w + n.y * y * h, c.z + b.z * x * w + n.z * y * h);
      N.push((b.x * x / w + n.x * y / h) / l, (b.y * x / w + n.y * y / h) / l, (b.z * x / w + n.z * y / h) / l); O.push(x, s, saat);
    }
  }
  const k = rund ? m : m - 1; for (let i = 0; i < ringe; i++) for (let j = 0; j < k; j++) { const a = i * m + j, d = i * m + (j + 1) % m; I.push(a, a + m, d, d, a + m, d + m); }
  // Umlauf nach außen drehen
  const q = (i) => new T.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), e = I.slice(k * 6 * 3 + 6, k * 6 * 3 + 9), f = q(e[1]).sub(q(e[0])).cross(q(e[2]).sub(q(e[0])));
  if (f.dot(new T.Vector3(N[e[0] * 3], N[e[0] * 3 + 1], N[e[0] * 3 + 2])) < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  return { roh: { P, N, O, I }, an };
}

// Alle Frisuren. K = Kopfmitte, haar = Stoffnummer. Winkel in Grad: az 0 Gesicht, 90 Seite, 180 Hinterkopf; el 90 Scheitel.
export function frisur(P, K, haar, schaedel) {
  const teile = [], C = [0, K + .03, -.012], R = [.29, .30, .278];
  let nr = 0; const zufall = (k = 0) => { const v = sin((nr * 7 + k) * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const ort = (az, el, h = 0) => [C[0] + sin(az * GR) * cos(el * GR) * (R[0] + h), C[1] + sin(el * GR) * (R[1] + h), C[2] + cos(az * GR) * cos(el * GR) * (R[2] + h)];
  const vomKopf = (p) => [p.x / R[0], (p.y - C[1]) / R[1] * (p.y < K - .1 ? .1 : 1), (p.z - C[2]) / R[2]];
  const dazu = (p, b, d, o = {}) => { nr++; teile.push({ ...straehne(p, b, d, o.aussen || vomKopf, { saat: zufall(), ...o }), st: haar, a: o.a || P.haar, b: P.haar2 }); };
  const bogen = (von, nach, n, h0, h1, wolbung = 0) => { const p = ort(...von), q = ort(...nach), u = [0, 1, 2].map((i) => (p[i] - C[i]) / R[i]), v = [0, 1, 2].map((i) => (q[i] - C[i]) / R[i]), w = Math.acos(klemme(u[0] * v[0] + u[1] * v[1] + u[2] * v[2], -1, 1)) || 1e-3;
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = sin((1 - t) * w) / sin(w), b = sin(t * w) / sin(w), h = h0 + (h1 - h0) * t + sin(t * PI) * wolbung; return [0, 1, 2].map((k) => C[k] + (u[k] * a + v[k] * b) * (R[k] + h)); }); };
  // Kappe unter den Strähnen
  const gesicht = (x, y, z) => weichMin(ell(0, K - .07, .25, .238, .285, .24)(x, y, z), ell(0, K - .3, .02, .4, .16, .4)(x, y, z), .06);
  teile.push({ f: (x, y, z) => P.zopf ? weichMax(weichMax(ell(0, K + .03, -.015, .296, .302, .283)(x, y, z), -gesicht(x, y, z), .03), 0 - (y - K + .27), .02) : weichMax(ell(0, K + .03, -.02, .302, .306, .29)(x, y, z), -gesicht(x, y, z), .03),
    lo: [-.36, K - .3, -.36], hi: [.36, K + .4, .32], h: .052, st: haar, an: "kopf", a: P.haar, b: P.haar, ort: (x, y, z) => [sin(Math.atan2(x, -z) * 5) * .6, .24, .3], weg: (x, y, z) => schaedel(x, y, z) < -.03 });

  // Langes Haar: von Scheitel über den Hinterkopf herab. reihe: { n, von, bis (az), laenge(t), welle, weit, breit }
  const mantel = ({ n, von, bis, unten, welle = 0, weit = .05, breit = .085, dick = .05, a, ende = 0, spitz, rund, scheitel = 0 }) => {
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : .5, az = von + (bis - von) * t, s = Math.sign(180 - az) || 1, k = zufall(3), y1 = K - unten(t, k), w1 = weit + (i % 2 ? .014 : -.006) + (k - .5) * .012, o = ort(az, 78, .02), p0 = [scheitel + sin(az * GR) * .035, C[1] + sqrt(1 - (cos(az * GR) * .55) ** 2) * R[1] + .012, C[2] + cos(az * GR) * .55 * R[2]], p = [cos(az * GR) < -.8 ? ort(180 + (az - 180) * .6 + scheitel * 60, 52 + k * 10, .012) : p0, ort(az + (k - .5) * 8, 36, w1 * .85), ort(az, 8, w1)], q = ort(az, 0, w1), r0 = hypot(q[0], q[2] - C[2]);
      const m = 5; for (let j = 1; j <= m; j++) {
        const u = j / m, y = q[1] - .06 + (y1 - q[1] + .06) * u, r = r0 * (1 - .20 * glatt(0, .55, u) + .10 * glatt(.6, 1, u) * (ende || 1)), aw = az + s * ende * 10 * u * u, w = welle * sin(u * 8.4 + k * 1.2 + (i % 2) * 1.6) * (.45 + u * .55);
        p.push([sin(aw * GR) * r + cos(aw * GR) * w, y, C[2] + cos(aw * GR) * r * .96 - sin(aw * GR) * w * .8 - (cos(aw * GR) < -.3 ? .012 : 0)]);
      }
      dazu(p, breit * (.80 + zufall(5) * .42), dick, { rund, ringe: welle > .02 ? 13 : 11, spitz: spitz ?? .62, a });
    }
  };
  const dunkler = "#" + new T.Color("" + P.haar).multiplyScalar(.62).getHexString();

  if (P.zopf) {                                                    // Anja: straff nach hinten, hoher Pferdeschwanz, frecher Pony
    const Z = [180, 42]; 
    for (const [az, el, b] of [[-14, 62, .07], [14, 62, .07], [-42, 52, .075], [42, 52, .075], [-68, 34, .075], [68, 34, .075], [-90, 14, .075], [90, 14, .075], [-108, -8, .075], [108, -8, .075], [-130, -26, .075], [130, -26, .075], [-157, -34, .075], [157, -34, .075], [180, -36, .075]]) dazu(bogen([az, el], Z, 4, .0, .02, .018), b, .034, { ringe: 7, spitz: .75, fuss: .7 });
    // Pony vom Seitenscheitel
    dazu([ort(-28, 66, .01), ort(-8, 60, .052), ort(22, 40, .058), ort(47, 20, .045), ort(64, 4, .03)], .082, .05, { spitz: .5 });
    dazu([ort(-26, 72, .01), ort(6, 68, .055), ort(40, 50, .055), ort(66, 26, .045), ort(76, 2, .035)], .08, .05, { spitz: .55 });
    dazu([ort(-28, 64, .01), ort(-20, 54, .055), ort(-2, 38, .06), ort(18, 24, .045)], .06, .04, { spitz: .4 });
    dazu([ort(-26, 66, .01), ort(-46, 54, .06), ort(-64, 32, .05), ort(-73, 6, .035)], .072, .045, { spitz: .5 });
    dazu([ort(-30, 72, .02), ort(-22, 80, .065), ort(4, 74, .09), ort(16, 65, .095)], .04, .028, { spitz: .3 });   // Wirbel, steht keck ab
    for (const s of [1, -1]) dazu([ort(s * 74, 24, .012), ort(s * 77, -2, .032), ort(s * 73, -28, .035), ort(s * 68, -46, .05), ort(s * 74, -56, .075)], .036, .026, { spitz: .45 });
    // Pferdeschwanz, hängt am Gelenk „zopf“
    const mitte = [[0, K + .215, -.235], [0, K + .335, -.35], [0, K + .29, -.52], [.01, K + .06, -.62], [.03, K - .19, -.59], [.07, K - .40, -.47]], weite = [.02, .05, .085, .095, .075, .05];
    for (const [w, L, b] of [[0, 1, .085], [55, 1.03, .078], [110, .92, .078], [165, 1, .078], [215, .88, .078], [265, 1.02, .078], [310, .94, .078]]) {
      const cw = cos(w * GR), sw = sin(w * GR), p = mitte.map(([x, y, z], i) => { const e = weite[i], q = i === 5 ? L : 1; return [x * 1 + sw * e + (i === 5 ? sw * .05 : 0), K + (y - K) * q + cw * e * (i > 2 ? .25 : .8), z - cw * e * (i > 2 ? 1 : .35) + (i === 5 ? .03 * cw : 0)]; });
      dazu(p, b, .062, { an: "zopf", rund: true, ringe: 11, spitz: .58, aussen: (c) => [sw * .9 + c.x, .1 + cw * (c.y > K + .2 ? 1 : .2), -cw * (c.y > K + .2 ? .3 : 1) - .1], fuss: .4 });
    }
  } else if (P.bob) {                                              // Anke: runder Bob, Spitzen nach innen
    mantel({ n: 13, von: 62, bis: 298, unten: (t, k) => .235 + k * .03, weit: .055, breit: .088, dick: .05, ende: -1, spitz: .74, scheitel: .05 });
    for (const [a, b] of [[164, 140], [-168, 205], [150, 118], [-150, 236]]) dazu([ort(a, 80, .02), ort((a + 360) % 360 * .5 + b * .5, 50, .082), ort(b, 20, .088), ort(b + 4, -8, .082), ort(b + 6, -32, .055)], .092, .052, { spitz: .66, ringe: 10 });
    for (const [a, b, e] of [[-6, -52, 16], [-2, -28, 24], [4, 0, 27], [8, 28, 24], [12, 52, 16]]) dazu([ort(6, 80, .012), ort(a * 1.4 + b * .3, 62, .055), ort(b * .8, 42, .06), ort(b, e, .035)], .072, .045, { spitz: .72 });
    for (const s of [1, -1]) dazu([ort(s * 20, 78, .012), ort(s * 58, 46, .06), ort(s * 72, 12, .06), ort(s * 74, -18, .055), ort(s * 62, -42, .03)], .085, .05, { spitz: .7 });
  } else if (P.dutt) {                                             // Passantin: unordentlicher Dutt, einzelne Strähnen lösen sich
    const Z = [180, 66];
    for (const [az, el] of [[0, 60], [-32, 54], [32, 54], [-60, 36], [60, 36], [-86, 12], [86, 12], [-108, -10], [108, -10], [-132, -26], [132, -26], [-158, -33], [158, -33], [180, -35]]) dazu(bogen([az, el], Z, 4, .0, .02, .03), .08, .038, { ringe: 7, spitz: .75, fuss: .7 });
    const D = [0, K + .385, -.12]; for (let i = 0; i < 7; i++) { const w0 = i / 7 * 360, h = (i % 2) * .035 - .015, p = Array.from({ length: 6 }, (_, j) => { const w = (w0 + j * 34) * GR, r = .098 + .012 * sin(j * 2 + i); return [D[0] + sin(w) * r, D[1] + h + sin(j * 1.1 + i) * .028, D[2] + cos(w) * r]; }); dazu(p, .058, .05, { rund: true, ringe: 9, spitz: .7, aussen: (c) => [c.x - D[0], (c.y - D[1]) * .8, c.z - D[2]] }); }
    dazu([[D[0] - .1, D[1] + .02, D[2]], [D[0] - .05, D[1] + .1, D[2]], [D[0] + .05, D[1] + .1, D[2]], [D[0] + .1, D[1] + .02, D[2]]], .075, .04, { rund: true, spitz: .7, aussen: (c) => [0, 1, 0] });
    dazu([[D[0] + .03, D[1] + .07, D[2]], [D[0] + .08, D[1] + .15, D[2] - .02], [D[0] + .16, D[1] + .17, D[2] - .01]], .025, .02, { spitz: .2 });
    for (const s of [1, -1]) dazu([ort(s * 10, 66, .012), ort(s * 44, 46, .055), ort(s * 70, 14, .045), ort(s * 75, -20, .045), ort(s * 70, -50, .07)], .05, .035, { spitz: .4 });
  } else {                                                         // langes Haar: Aylin gewellt mit Seitenscheitel, Marlena glatter mit Haarreif
    const W = P.welle ? .052 : .014;
    mantel({ n: 9, von: 96, bis: 264, unten: (t, k) => (P.welle ? .60 : .66) - abs(t - .5) * .16 + k * .05, welle: W, weit: .03, breit: .098, dick: .05, a: dunkler, rund: true });
    mantel({ n: 10, von: 84, bis: 276, unten: (t, k) => (P.welle ? .30 : .42) + sin(t * PI) * .10 + k * .10, welle: W, weit: .075, breit: .094, dick: .06, ende: P.welle ? 1 : 0, scheitel: P.welle ? -.07 : 0 });
    const s0 = P.welle ? -24 : 0;
    for (const [a, b, l] of P.welle ? [[150, 128, .22], [-160, 196, .30], [172, 158, .36]] : [[160, 140, .30], [-160, 220, .30]]) { const w = P.welle ? .045 : .01, q = [ort(a, 78, .02), ort((a + 360) % 360 * .5 + b * .5, 46, .10), ort(b, 14, .115)]; for (let j = 1; j < 5; j++) { const h = ort(b + sin(j * 1.7) * w * 260, 0, .105 - j * .012); q.push([h[0], K + .02 - j * (l + .04) / 4, h[2]]); } dazu(q, .098, .058, { spitz: .6, ringe: 13 }); }
    if (P.welle) {
      dazu([ort(s0, 74, .012), ort(s0 + 26, 66, .09), ort(48, 46, .095), ort(72, 18, .07), ort(80, -14, .075), ort(74, -44, .07), ort(66, -62, .16)], .092, .06, { spitz: .6, ringe: 12 });
      dazu([ort(s0, 66, .012), ort(s0 + 22, 56, .07), ort(40, 36, .065), ort(66, 10, .05), ort(73, -24, .06), ort(62, -52, .09)], .07, .048, { spitz: .5, ringe: 11 });
      dazu([ort(s0, 74, .012), ort(s0 - 22, 62, .07), ort(-62, 40, .075), ort(-78, 10, .065), ort(-80, -20, .075), ort(-72, -46, .07), ort(-66, -62, .15)], .092, .058, { spitz: .6, ringe: 12 });
      dazu([ort(s0 + 4, 82, .012), ort(20, 84, .085), ort(70, 62, .09), ort(92, 24, .08), ort(94, -14, .09), ort(86, -44, .10), ort(84, -58, .2)], .092, .058, { spitz: .6, ringe: 12 });
      dazu([ort(s0, 82, .012), ort(-60, 72, .06), ort(-92, 36, .07), ort(-95, -8, .08), ort(-88, -42, .09), ort(-84, -58, .2)], .09, .056, { spitz: .6, ringe: 12 });
    } else {
      for (const [b, e] of [[-46, 24], [-24, 29], [0, 31], [24, 29], [46, 24]]) dazu([ort(b * .4, 72, .012), ort(b * .75, 56, .05), ort(b, e, .03)], .072, .04, { spitz: .74 });
      for (const s of [1, -1]) { dazu([ort(s * 34, 72, .012), ort(s * 62, 46, .055), ort(s * 73, 12, .055), ort(s * 76, -22, .06), ort(s * 70, -50, .10), ort(s * 62, -63, .22), ort(s * 60, -68, .33)], .085, .052, { spitz: .6, ringe: 12 }); dazu([ort(s * 60, 76, .012), ort(s * 86, 44, .055), ort(s * 92, 6, .065), ort(s * 90, -34, .09), ort(s * 84, -58, .22), ort(s * 82, -66, .34)], .09, .055, { spitz: .62, ringe: 12 }); }
    }
  }
  if (P.reif) teile.push({ reif: Array.from({ length: 11 }, (_, i) => { const w = (i / 10 * 200 - 100) * GR, r = .058; return [sin(w) * (R[0] + r), C[1] + cos(w) * (R[1] + r - .012), C[2] + .055 - .03 * cos(w)]; }) });
  return teile;
}

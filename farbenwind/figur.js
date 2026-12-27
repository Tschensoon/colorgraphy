// Farbenwind – Fröbelinchen mit Segel.
// Der Körper entsteht beim Laden aus weichen Abstandsformen (ein Netz, ein Zeichenaufruf) und wird über
// eigene Gelenkmatrizen bewegt. Modellraum: Blick nach +z, Füße bei y = 0. Im Spiel zeigt sie nach -z.
import { T, U, GLSL, farbe, hoehe, normale, bus, klemme } from "./kern.js?v=1";

export const SEGEL = [
  { name: "Sonnenaufgang", preis: 0, farben: ["#FF5F6D", "#FFA63D", "#FFE27A", "#8E5BE0"] },
  { name: "Meeresbrise", preis: 150, farben: ["#0FA3B1", "#5FE0D0", "#F4FFF4", "#2467C9"] },
  { name: "Beerenwiese", preis: 300, farben: ["#D6337C", "#FF8FB8", "#FFF1D6", "#6BBF59"] },
  { name: "Polarlicht", preis: 500, farben: ["#3B3FC4", "#29D9A7", "#B9FF9E", "#A64DF0"] },
  { name: "Regenbogen", preis: 800, farben: ["#FF4F6B", "#FFC23C", "#2FCB8B", "#4B7BFF"] },
  { name: "Goldstern", preis: 1200, farben: ["#2B2F77", "#FFC94A", "#FFF3C4", "#5A46C2"] },
];
// Schalfarben passend zum Segel
const SCHAL = [["EF3E5B", "FFD27A"], ["FF7A59", "FFF1D6"], ["F2B33D", "FFF4E0"], ["8B5CF0", "7FF5D0"], ["3F6FF0", "FFD35A"], ["F5B12E", "FFF6DA"]].map((p) => p.map(farbe));

const { sin, cos, abs, min, max, sqrt, exp, hypot, PI } = Math;

// ---------- Formen als Abstandsfunktionen ----------
const ell = (cx, cy, cz, rx, ry, rz) => (x, y, z) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = sqrt(d * d + e * e + f * f);
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
};
const kap = (ax, ay, az, bx, by, bz, r1, r2 = r1) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az, q = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const t = klemme(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / q, 0, 1), a = x - ax - dx * t, b = y - ay - dy * t, c = z - az - dz * t;
    return sqrt(a * a + b * b + c * c) - (r1 + (r2 - r1) * t);
  };
};
const weichMin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
const weichMax = (a, b, k) => -weichMin(-a, -b, k);
const glatt = (a, b, x) => { x = klemme((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Gelenke: Elternteil und Drehpunkt
const GELENKE = {
  huefte: [null, 0, .6, 0], brust: ["huefte", 0, .84, 0], hals: ["brust", 0, 1.3, 0], kopf: ["hals", 0, 1.6, 0],
  ohrL: ["kopf", .3, 2.08, -.02], ohrR: ["kopf", -.3, 2.08, -.02],
  armL: ["brust", .32, 1.17, 0], handL: ["armL", .56, 1.15, 0], armR: ["brust", -.32, 1.17, 0], handR: ["armR", -.56, 1.15, 0],
  beinL: ["huefte", .18, .52, 0], knieL: ["beinL", .18, .32, 0], fussL: ["knieL", .18, .13, 0],
  beinR: ["huefte", -.18, .52, 0], knieR: ["beinR", -.18, .32, 0], fussR: ["knieR", -.18, .13, 0],
  schwanz: ["huefte", 0, .7, -.33], quaste: ["schwanz", 0, .62, -.5], hornL: ["kopf", .13, 2.26, 0], hornR: ["kopf", -.13, 2.26, 0],
};
const NAMEN = Object.keys(GELENKE), NR = Object.fromEntries(NAMEN.map((n, i) => [n, i]));

// Einzelteile des Körpers, jedes hängt an einem Gelenk
const TEILE = [
  ["huefte", ell(0, .62, 0, .345, .22, .31), .1],
  ["brust", ell(0, .87, .03, .43, .4, .4), .1],
  ["brust", kap(0, 1, 0, 0, 1.16, 0, .31, .27), .12],
  ["hals", kap(0, 1.2, 0, 0, 1.68, .01, .2, .225), .1],
  ["kopf", ell(0, 1.96, .01, .345, .33, .335), .14],
  ["schwanz", kap(0, .7, -.27, 0, .62, -.5, .042, .034), .06],
  ["quaste", ell(0, .575, -.55, .07, .095, .07), .04],
];
for (const [s, m] of [["L", 1], ["R", -1]]) TEILE.push(
  ["bein" + s, kap(.175 * m, .52, 0, .18 * m, .32, 0, .15, .13), .1],
  ["knie" + s, kap(.18 * m, .32, 0, .18 * m, .14, 0, .128, .12), .05],
  ["fuss" + s, ell(.185 * m, .105, .055, .148, .105, .205), .04],
  ["arm" + s, kap(.26 * m, 1.17, 0, .56 * m, 1.15, 0, .12, .095), .09],
  ["hand" + s, kap(.56 * m, 1.15, 0, .78 * m, 1.14, 0, .092, .09), .05],
  ["hand" + s, ell(.84 * m, 1.135, 0, .13, .12, .125), .04],
  ["hand" + s, ell(.785 * m, 1.215, .055, .055, .062, .055), .08]);
const koerperForm = (x, y, z) => { let d = 9; for (const t of TEILE) { const e = t[1](x, y, z); d = d > 8 ? e : weichMin(d, e, t[2]); } return d; };
const rumpf = (x, y, z) => weichMin(weichMin(TEILE[0][1](x, y, z), TEILE[1][1](x, y, z), .1), TEILE[2][1](x, y, z), .14);
const armKap = kap(.2, 1.17, 0, .56, 1.15, 0, .135, .112);
const pulli = (x, y, z) => {
  const r = rumpf(x, y, z) - .035, ar = armKap(abs(x), y, z) - .012;
  let d = weichMax(r, .64 - y, .05); d = weichMin(d, weichMax(ar, abs(x) - .535, .03), .09);
  d = weichMin(d, hypot(r + .012, y - .665) - .046, .02);
  return weichMin(d, hypot(max(ar, -.1) + .008, abs(x) - .525) - .034, .02);
};
const halsForm = TEILE[3][1], knoten = ell(-.13, 1.36, -.29, .085, .09, .075);
const schal = (x, y, z) => {
  const n = halsForm(x, y, z);
  const a = hypot((n - .055) * .9, y - 1.315 - x * .16 + z * .1) - .078, b = hypot((n - .04) * .9, y - 1.425 + x * .13 + z * .12) - .066;
  return weichMin(weichMin(a, b, .03), knoten(x, y, z), .03);
};
const nase = ell(0, 1.875, .44, .325, .18, .265), kiefer = ell(0, 1.632, .35, .225, .085, .205), zunge = ell(0, 1.695, .37, .225, .05, .225);
const loch = (x, y, z) => hypot(abs(x) - .088, (y - 2.0) * .9, z - .628) - .03;
const maul = (x, y, z) => { const yb = y - 1.05 * x * x; return weichMax(weichMin(nase(x, y, z), kiefer(x, yb, z), .025), -loch(x, y, z), .035); };
const mund = (x, y, z) => zunge(x, y - 1.05 * x * x, z);
const ohrA = ell(0, 0, 0, .19, .112, .05), ohrB = ell(.02, 0, .07, .145, .078, .075), OC = cos(.3), OS = sin(.3);
const ohr = (x, y, z) => {
  const X = abs(x) - .45, Y = y - 2.13, a = X * OC + Y * OS, b = -X * OS + Y * OC;
  return weichMax(ohrA(a, b, z + .02), -ohrB(a, b, z + .02), .025);
};
const hornA = kap(.128, 2.2, -.01, .15, 2.42, -.02, .052, .042), hornB = ell(.155, 2.475, -.02, .092, .09, .09);
const horn = (x, y, z) => weichMin(hornA(abs(x), y, z), hornB(abs(x), y, z), .035);
const auge = ell(.142, 2.145, .27, .14, .155, .125);
const alles = (x, y, z) => min(koerperForm(x, y, z), pulli(x, y, z), maul(x, y, z), schal(x, y, z), auge(abs(x), y, z));

// ---------- Netz aus Abstandsfunktion (Surface Nets), Punkte danach auf die Fläche gezogen ----------
function netz(f, lo, hi, h) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const w = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], N = [];
  const K = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) w[K(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  let sx, sy, sz, n;
  const kante = (i, j, k, a, b, c, d, e, g) => {
    const u = w[K(i + a, j + b, k + c)], v = w[K(i + d, j + e, k + g)];
    if (u < 0 === v < 0) return;
    const t = u / (u - v); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c + (g - c) * t; n++;
  };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    sx = sy = sz = n = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { kante(i, j, k, 0, a, b, 1, a, b); kante(i, j, k, a, 0, b, a, 1, b); kante(i, j, k, a, b, 0, a, b, 1); }
    if (!n) continue;
    let x = lo[0] + (i + sx / n) * h, y = lo[1] + (j + sy / n) * h, z = lo[2] + (k + sz / n) * h;
    for (let r = 0; r < 3; r++) {
      const e = .004, d = f(x, y, z), gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), q = max(gx * gx + gy * gy + gz * gz, 1e-9);
      const s = d * 2 * e / q; x -= klemme(gx * s, -h, h); y -= klemme(gy * s, -h, h); z -= klemme(gz * s, -h, h);
    }
    id[K(i, j, k)] = P.length / 3; P.push(x, y, z);
    const e = .006, a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1;
    N.push(a / l, b / l, c / l);
  }
  const viereck = (a, b, c, d, um) => { if (um) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = w[K(i, j, k)] < 0;
    if (o !== w[K(i + 1, j, k)] < 0) viereck(id[K(i, j - 1, k - 1)], id[K(i, j, k - 1)], id[K(i, j, k)], id[K(i, j - 1, k)], !o);
    if (o !== w[K(i, j + 1, k)] < 0) viereck(id[K(i - 1, j, k - 1)], id[K(i - 1, j, k)], id[K(i, j, k)], id[K(i, j, k - 1)], !o);
    if (o !== w[K(i, j, k + 1)] < 0) viereck(id[K(i - 1, j - 1, k)], id[K(i, j - 1, k)], id[K(i, j, k)], id[K(i - 1, j, k)], !o);
  }
  return { P, N, I };
}

function baueNetz() {
  const pos = [], nor = [], extra = [], gi = [], gw = [], index = [];
  // weg = Punkte, die unter einem anderen Teil verschwinden, werden gar nicht erst gezeichnet
  const dazu = ({ P, N, I }, stoff, gewicht, weg) => {
    const m = P.length / 3, start = pos.length / 3, tot = new Uint8Array(m), benutzt = new Uint8Array(m), neu = new Uint32Array(m), rest = [];
    if (weg) for (let i = 0; i < m; i++) tot[i] = weg(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    for (let i = 0; i < I.length; i += 3) if (!(tot[I[i]] && tot[I[i + 1]] && tot[I[i + 2]])) { rest.push(I[i], I[i + 1], I[i + 2]); benutzt[I[i]] = benutzt[I[i + 1]] = benutzt[I[i + 2]] = 1; }
    let n = 0;
    for (let i = 0; i < m; i++) {
      if (!benutzt[i]) continue;
      neu[i] = start + n++;
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2];
      pos.push(x, y, z); nor.push(a, b, c);
      let ao = 0; for (const [r, g] of [[.05, .4], [.12, .35], [.25, .25]]) ao += g * klemme(alles(x + a * r, y + b * r, z + c * r) / r, 0, 1);
      extra.push(stoff, ao);
      const w = gewicht(x, y, z).sort((p, q) => q[1] - p[1]).slice(0, 4); while (w.length < 4) w.push([0, 0]);
      const su = w[0][1] + w[1][1] + w[2][1] + w[3][1];
      for (const e of w) { gi.push(e[0]); gw.push(e[1] / su); }
    }
    for (const i of rest) index.push(neu[i]);
  };
  const haut = (x, y, z) => {
    const je = {};
    for (const [g, f] of TEILE) je[g] = max(je[g] || 0, 1 / (max(f(x, y, z), 0) + .035) ** 4);
    return Object.entries(je).map(([g, w]) => [NR[g], w]);
  };
  const kopf = () => [[NR.kopf, 1]];
  dazu(netz(koerperForm, [-1.02, -.05, -.7], [1.02, 2.36, .46], .05), 0, haut, (x, y, z) => pulli(x, y, z) < -.02 || schal(x, y, z) < -.02 || maul(x, y, z) < -.03);
  dazu(netz(pulli, [-.64, .54, -.54], [.64, 1.52, .56], .047), 1, haut, (x, y, z) => schal(x, y, z) < -.02);
  dazu(netz(schal, [-.46, 1.12, -.48], [.46, 1.6, .44], .037), 6, haut, (x, y, z) => koerperForm(x, y, z) < -.02);
  dazu(netz(maul, [-.4, 1.46, .08], [.4, 2.14, .78], .036), 2, kopf, (x, y, z) => koerperForm(x, y, z) < -.03);
  dazu(netz(mund, [-.32, 1.56, .08], [.32, 1.88, .7], .034), 7, kopf, (x, y, z) => maul(x, y, z) < -.02);
  for (const [s, m] of [["L", 1], ["R", -1]]) {
    dazu(netz(ohr, [m > 0 ? .2 : -.72, 1.92, -.14], [m > 0 ? .72 : -.2, 2.36, .12], .027), 4, (x) => { const w = glatt(.27, .36, abs(x)); return [[NR["ohr" + s], w + 1e-4], [NR.kopf, 1 - w]]; }, (x, y, z) => koerperForm(x, y, z) < -.02);
    dazu(netz(horn, [m > 0 ? .03 : -.31, 2.14, -.18], [m > 0 ? .31 : -.03, 2.64, .15], .032), 5, (x, y) => { const w = glatt(2.2, 2.4, y); return [[NR["horn" + s], w + 1e-4], [NR.kopf, 1 - w]]; }, (x, y, z) => koerperForm(x, y, z) < -.02);
    // Auge
    const k = new T.SphereGeometry(1, 22, 14), P = [...k.attributes.position.array], N = [], C = [.142 * m, 2.145, .27], R = [.14, .155, .125];
    for (let i = 0; i < P.length; i += 3) { const v = [0, 1, 2].map((a) => P[i + a] / R[a]), l = hypot(...v); for (let a = 0; a < 3; a++) { N.push(v[a] / l); P[i + a] = C[a] + P[i + a] * R[a]; } }
    dazu({ P, N, I: [...k.index.array] }, 3, kopf, (x, y, z) => koerperForm(x, y, z) < -.02);
    // Lidstrich mit zwei Wimpern
    const strich = (punkte, dick, n) => {
      const kurve = new T.CatmullRomCurve3(punkte), r = new T.TubeGeometry(kurve, n, 1, 6), p = r.attributes.position.array, q = r.attributes.normal.array, c = new T.Vector3();
      for (let i = 0; i <= n; i++) { kurve.getPointAt(i / n, c); const d = dick * (.25 + .75 * sqrt(sin(PI * (.06 + .88 * i / n)))); for (let j = 0; j < 7; j++) { const o = (i * 7 + j) * 3; p[o] = c.x + q[o] * d; p[o + 1] = c.y + q[o + 1] * d; p[o + 2] = c.z + q[o + 2] * d; } }
      dazu({ P: [...p], N: [...q], I: [...r.index.array] }, 8, kopf);
    };
    const aufAuge = (w, b) => new T.Vector3(C[0] + m * cos(w) * R[0] * 1.05 * cos(b), C[1] + sin(w) * R[1] * 1.05 * cos(b), C[2] + sin(b) * R[2] * 1.1);
    strich([.06, .25, .5, .75, .93].map((t) => aufAuge(t * PI, .42)), .0145, 12);
    for (const w of [.12, .34]) { const a = aufAuge(w, .42), b = a.clone().add(new T.Vector3(m * cos(w + .25) * .062, sin(w + .25) * .062 + .012, .01)); strich([a, a.clone().lerp(b, .5).add(new T.Vector3(0, -.006, 0)), b], .011, 4); }
  }
  const g = new T.BufferGeometry(), dran = (name, a, n) => g.setAttribute(name, new T.Float32BufferAttribute(a, n));
  dran("position", pos, 3); dran("normal", nor, 3); dran("aStoff", extra, 2); dran("aGelenk", gi, 4); dran("aGewicht", gw, 4);
  g.setIndex(index);
  return g;
}

// ---------- Fellmuster: Abstand zur Fleckengrenze (R) und Faserrauschen (G) als 3D-Textur ----------
function fellTextur() {
  const n = 64, z = 8, saat = new Float32Array(z * z * z * 3), d = new Uint8Array(n * n * n * 2);
  let s = 7; const zufall = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < saat.length; i++) saat[i] = .14 + .72 * zufall();
  let o = 0;
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n * z, y = j / n * z, w = k / n * z, X = x | 0, Y = y | 0, W = w | 0;
    let a = 9, b = 9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
    for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) {
      const q = (((X + f) & 7) + z * (((Y + e) & 7) + z * ((W + c) & 7))) * 3, px = X + f + saat[q] - x, py = Y + e + saat[q + 1] - y, pz = W + c + saat[q + 2] - w, l = px * px + py * py + pz * pz;
      if (l < a) { b = a; bx = ax; by = ay; bz = az; a = l; ax = px; ay = py; az = pz; } else if (l < b) { b = l; bx = px; by = py; bz = pz; }
    }
    d[o++] = min(255, (b - a) / (2 * hypot(ax - bx, ay - by, az - bz) + 1e-6) * 510); d[o++] = zufall() * 255;
  }
  const t = new T.Data3DTexture(d, n, n, n);
  t.format = T.RGFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

// ---------- Shader ----------
const LICHT = /* glsl */`
uniform float uRausch,uSchutz,uPuls;
// Tageslicht der Landschaft, aber so gemischt, dass die Figur immer farbig und gut lesbar bleibt
vec3 licht(vec3 alb,vec3 N,vec3 V,float ao,float flaum){
 vec3 himmel=mix(vec3(1.),mix(uHor,uOben,.35)*1.25,.38),boden=mix(vec3(.62,.56,.66),uDunkel*1.3,.35);
 vec3 l=mix(boden,himmel,N.y*.5+.5)*mix(.66,.64,uNacht);
 vec3 F=normalize(V+vec3(-.45,.75,0.));
 l+=mix(vec3(1.,.96,.9),vec3(.72,.82,1.),uNacht)*.5*pow(max(dot(N,F)*.5+.5,0.),2.2);
 float s=dot(N,uSun);l+=uSonne*.42*smoothstep(-.35,1.,s);
 l*=mix(vec3(.50,.40,.50),vec3(1.),ao);
 vec3 c=alb*l;float r=1.-max(dot(N,V),0.);
 float gegen=smoothstep(-.7,.3,s);
 c+=(alb*.55+.12)*pow(r,1.7)*flaum*.55*ao;
 c+=uSonne*gegen*(pow(r,2.6)*1.15+pow(r,1.3)*.14)*mix(.75,1.,flaum)*(.35+.65*ao);
 vec3 bunt=.5+.5*cos(6.283*(uZeit*.35+N.y*.3)+vec3(0.,2.1,4.2));
 c+=bunt*pow(r,2.)*uRausch*.7;
 c+=vec3(1.,.97,.85)*pow(r,1.5)*(uPuls*.55+uSchutz*(.35+.35*sin(uZeit*14.)));
 return c;}
`;
const KOERPER_V = /* glsl */`
attribute vec2 aStoff;attribute vec4 aGelenk,aGewicht;uniform mat4 uG[${NAMEN.length}];
varying vec3 vR,vN,vV,vRN;varying vec2 vS;
void main(){mat4 m=uG[int(aGelenk.x)]*aGewicht.x+uG[int(aGelenk.y)]*aGewicht.y+uG[int(aGelenk.z)]*aGewicht.z+uG[int(aGelenk.w)]*aGewicht.w;
 vec4 p=m*vec4(position,1.);vR=position;vRN=normal;vS=aStoff;
 vN=mat3(modelMatrix)*(mat3(m)*normal);vV=(modelMatrix[3].xyz-cameraPosition)+mat3(modelMatrix)*p.xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p.xyz,1.);}`;
const KOERPER_F = LICHT + /* glsl */`
uniform highp sampler3D uFell;uniform float uLid,uFroh;uniform vec2 uBlick;uniform vec3 uSchal,uSchal2;
varying vec3 vR,vN,vV,vRN;varying vec2 vS;
float kante(float a,float x){float w=fwidth(x)*.8+1e-4;return smoothstep(a-w,a+w,x);}
// Maschen: kleine V-Formen, verschwinden in der Ferne
float maschen(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));float x=fract(p.x)-.5;float y=fract(p.y+abs(x)*1.1);
 float m=smoothstep(0.,.35,y)*smoothstep(1.,.65,y)*smoothstep(.02,.16,abs(x))*smoothstep(.5,.36,abs(x));return mix(m,.42,smoothstep(.22,.6,w));}
void main(){
 vec3 N=normalize(vN),V=-normalize(vV),R=vR,c;float ao=vS.y,fl=1.,st=vS.x+.5,ax=abs(R.x),glanz=0.;
 float fein=texture(uFell,R*vec3(3.1,2.2,3.1)).g*.6+texture(uFell,R.zxy*6.3).g*.4;
 const vec3 BRAUN=vec3(.60,.27,.105),DUNKEL=vec3(.44,.17,.06),CREME=vec3(.985,.92,.80),SAND=vec3(.87,.63,.33);
 if(st<1.){ // Fell
  float d=texture(uFell,(R+vec3(.03,.11,.07))*vec3(.9,.86,.9)).r*.5;
  float f=smoothstep(.052,.088,d+(fein-.5)*.012);
  c=mix(CREME,mix(BRAUN*1.12,DUNKEL,smoothstep(.1,.42,d)),f);
  float voll=max(max(1.-kante(.185,R.y),kante(.745,ax)),kante(.40,-R.z)*(1.-kante(.75,R.y)));
  c=mix(c,mix(DUNKEL,BRAUN*1.06,.65),voll);
  c*=.86+.28*fein;
 }else if(st<2.){ // Strickpulli
  bool arm=ax>.41&&R.y>1.;float h=arm?ax:R.y;
  vec2 m=arm?vec2(atan(R.z,R.y-1.16)*4.5,ax*30.):vec2(atan(R.x,R.z)*16.,R.y*30.);
  float k=maschen(m);c=vec3(.985,.945,.86);
  const vec3 r1=vec3(.93,.33,.36),r2=vec3(1.,.70,.22),r3=vec3(.16,.66,.63),r4=vec3(.49,.38,.80);
  if(arm){c=mix(c,r3,kante(.435,h)*(1.-kante(.462,h)));c=mix(c,r2,kante(.468,h)*(1.-kante(.492,h)));c=mix(c,r1,kante(.497,h));}
  else{
   float z=abs(fract(m.x*.5)-.5)*.045;
   c=mix(c,r1,1.-kante(.712,h));
   c=mix(c,r2,kante(.742,h)*(1.-kante(.775,h)));
   c=mix(c,r3,kante(.80+z,h)*(1.-kante(.842+z,h)));
   c=mix(c,r4,kante(.882,h)*(1.-kante(.922,h)));
   vec2 q=vec2(fract(m.x*.25+.5)-.5,(h-.985)*7.);float t=length(q)-.17; // Tropfenreihe
   t=min(t,max(abs(q.x)*1.5+q.y-.42,-q.y));c=mix(c,mix(r1,r2,step(.5,fract(m.x*.125+.25))),1.-smoothstep(-.02,.05,t));
   c=mix(c,r4,kante(1.062,h)*(1.-kante(1.085,h)));
   c=mix(c,r3,kante(1.105+z,h)*(1.-kante(1.14+z,h)));
   c=mix(c,r2,kante(1.178,h)*(1.-kante(1.206,h)));
  }
  float rip=(!arm&&h<.712)||(arm&&h>.497)?.5+.5*sin(m.x*6.283):k*1.2;
  c*=.80+.25*rip+.05*fein;fl=.75;
 }else if(st<3.){ // Schnauze
  c=vec3(.99,.955,.90);float o=R.y+.16*ax*ax+(fein-.5)*.006;
  c=mix(c,vec3(.90,.68,.40),smoothstep(1.945,1.965,o));
  float l=length(vec3(ax-.088,(R.y-2.)*.9,R.z-.635));c=mix(vec3(.36,.15,.07),c,smoothstep(.030,.042,l));
  c=mix(c,vec3(1.,.60,.55),.55*(1.-smoothstep(.02,.1,length(vec3(ax-.262,R.y-1.875,(R.z-.53)*.6)))));
  c*=.93+.13*fein;
 }else if(st<4.){ // Augen; q ist auf beiden Seiten gespiegelt gleich (x nach außen)
  vec3 q=normalize(vec3((ax-.142)/.14,(R.y-2.145)/.155,(R.z-.27)/.125));
  float sx=sign(R.x);vec3 g=normalize(vec3(uBlick.x*sx-.13,uBlick.y-.02,1.));
  float a=acos(clamp(dot(q,g),-1.,1.)),w=fwidth(a);
  c=mix(vec3(.80,.80,.88),vec3(1.),1.-smoothstep(.9,2.,a));
  vec3 iris=mix(vec3(.78,.42,.14),vec3(.36,.14,.05),smoothstep(.45,.70,a));iris=mix(iris,vec3(.93,.60,.24),smoothstep(-.05,-.5,q.y-g.y)*.7);
  c=mix(iris,c,smoothstep(.70-w,.70+w,a));c=mix(vec3(.05,.03,.05),c,smoothstep(.46-w,.46+w,a));
  vec3 e=q-g;e.x*=sx;float g1=length(e.xy-vec2(-.17,.24)),g2=length(e.xy-vec2(.19,-.19));
  c=mix(vec3(1.),c,smoothstep(.135-w,.135+w,g1));c=mix(vec3(1.),c,.25+.75*smoothstep(.065-w,.065+w,g2));
  float lid=mix(1.25,-.55,uLid),o=q.y+.22*q.z*(1.-uLid),u=mix(-1.3,-.35,uFroh)-.25*q.x*q.x;
  vec3 haut=mix(BRAUN,SAND,.45)*(.9+.2*fein);
  float zu=max(kante(lid,o),1.-kante(u,q.y));
  c=mix(c,vec3(.10,.05,.05),kante(lid-.09,o)*smoothstep(0.,.1,uLid));c=mix(c,haut,zu);glanz=1.-zu;fl=zu;ao=mix(ao,1.,.65);
 }else if(st<5.){ // Ohren
  vec2 p=vec2(ax-.45,R.y-2.13);p=vec2(p.x*.955+p.y*.296,-p.x*.296+p.y*.955)-vec2(.015,0.);
  float d=length(p/vec2(.148,.080));c=mix(BRAUN,SAND,.8);
  if(vRN.z>.0)c=mix(mix(vec3(1.,.80,.74),vec3(.99,.93,.86),smoothstep(.2,.85,d)),c,smoothstep(.90,1.0,d));c*=.88+.24*fein;
 }else if(st<6.){c=mix(SAND,mix(DUNKEL,BRAUN,.6),smoothstep(2.385,2.40,R.y))*(.86+.28*fein);
 }else if(st<7.){ // Schal am Hals
  float a=atan(R.x,R.z);float k=maschen(vec2(R.y*26.,a*9.));c=mix(uSchal,uSchal2,smoothstep(.42,.46,abs(fract(a*1.6)-.5)))*(.78+.34*k);fl=.8;
 }else if(st<8.){c=mix(vec3(.86,.36,.44),vec3(1.,.62,.66),smoothstep(1.70,1.77,R.y));fl=.2;glanz=.15;ao=mix(ao,1.,.6);
 }else{c=vec3(.09,.05,.06);fl=.1;}
 N=normalize(N+(fein-.5)*.16*fl);
 c=licht(c,N,V,ao,fl*(.55+.9*fein));
 if(glanz>0.){vec3 h=normalize(V+normalize(vec3(-.4,.9,.35)));c+=glanz*.35*pow(max(dot(N,h),0.),60.);}
 gl_FragColor=vec4(c,1.);}`;

const SEGEL_FORM = /* glsl */`
uniform float uAuf,uWind,uTakt,uSchlag;
vec3 segel(vec2 p){float u=p.x,v=p.y,a=uAuf;
 float A=mix(.95,1.2,a),R=mix(1.0,2.35,a)/A,w=u*A;vec3 rad=vec3(sin(w),cos(w),0.);
 float ch=mix(.95,1.95,a)*(1.-.30*u*u-.38*u*u*u*u);
 float bahn=abs(sin(3.1416*(u*3.5+.5)));
 vec3 r=vec3(rad.x*R,(rad.y-1.)*R,0.);
 float m=v-.5+.055*bahn*bahn*(1.-v); // Bogenkante unten
 r+=(rad*.74+vec3(0.,0.,-.67))*m*ch;
 vec3 n=rad*.67+vec3(0.,0.,.74);
 float bauch=pow(max(sin(3.1416*clamp(v*.92+.04,0.,1.)),0.),.7);
 r+=n*(bauch*mix(.16,.42,a)*(1.-.45*u*u)+sqrt(bahn+.002)*.085*bauch*(.4+.6*a));
 float f=mix(.13,.045,a)*uWind*(1.15-v)+.10*uSchlag*(1.2-v);
 r+=n*f*(sin(uTakt*9.+u*5.-v*5.)+.5*sin(uTakt*14.3-u*8.+v*7.));
 r.y+=.03*uWind*sin(uTakt*3.+u*2.);
 return r;}
`;
const SEGEL_V = SEGEL_FORM + /* glsl */`
varying vec2 vP;varying vec3 vN,vV;
void main(){vP=position.xy;vec2 e=vec2(.012,0.);vec3 p=segel(vP);vec3 n=cross(segel(vP+e.xy)-segel(vP-e.xy),segel(vP+e.yx)-segel(vP-e.yx));
 vN=mat3(modelMatrix)*normalize(n);vV=(modelMatrix[3].xyz-cameraPosition)+mat3(modelMatrix)*p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SEGEL_F = /* glsl */`
uniform vec3 uF[4];uniform float uMuster,uRausch,uPuls;varying vec2 vP;varying vec3 vN,vV;
vec3 bogen(float t){t=clamp(t,0.,.999)*5.;vec3 b=mix(uF[0],uF[1],.55),f=mix(uF[3],vec3(.62,.32,.95),.75);
 float i=floor(t),k=smoothstep(.44,.56,fract(t));vec3 x=i<1.?uF[0]:i<2.?b:i<3.?uF[1]:i<4.?uF[2]:uF[3],y=i<1.?b:i<2.?uF[1]:i<3.?uF[2]:i<4.?uF[3]:f;return mix(x,y,k);}
float stern(vec2 p,float r){float a=atan(p.x,p.y),k=6.2832/5.;a=abs(mod(a+k*.5,k)-k*.5);return length(p)*(cos(a)*.384+sin(a)*.923)-r*.384;}
void main(){
 float u=vP.x,v=vP.y,b=(u*.5+.5)*7.,i=floor(min(b,6.99)),f=fract(b),m=abs(i-3.),w=fwidth(b),wv=fwidth(v);vec3 c;
 vec2 q=vec2(u*1.75,v-.5); // annähernd unverzerrt
 if(uMuster<.5){c=mod(m,2.)<.5?uF[1]:uF[0];float k=.30+.055*m;c=mix(uF[3],c,smoothstep(k-wv,k+wv,v));c=mix(c,uF[2],smoothstep(.70-wv,.70+wv,v-.05*m)*(1.-smoothstep(.80-wv,.80+wv,v-.05*m)));}
 else if(uMuster<1.5){float h=v+.045*sin(u*14.);c=mix(uF[3],uF[0],smoothstep(.24-wv,.24+wv,h));c=mix(c,uF[1],smoothstep(.46-wv,.46+wv,h));c=mix(c,uF[2],smoothstep(.68-wv,.68+wv,h));c=mix(c,uF[0],smoothstep(.80-wv,.80+wv,h));}
 else if(uMuster<2.5){bool ger=mod(i,2.)<.5;c=ger?uF[0]:mix(uF[0],uF[1],.75);vec2 g=vec2(f-.5,(v-.5)*2.6+(ger?0.:.5));g.y=fract(g.y+.5)-.5;g.x*=.8;
  float a=atan(g.x,g.y),r=length(g),bl=r-.24*(.72+.28*cos(a*5.));c=mix(uF[2],c,smoothstep(-w*.5,w*.7,bl));c=mix(vec3(1.,.77,.25),c,smoothstep(.075-w*.4,.075+w*.4,r));c=mix(uF[3],c,smoothstep(.13-wv,.13+wv,v));}
 else if(uMuster<3.5){float h=v+.14*sin(u*4.+uZeit*.5)+.05*sin(u*11.-uZeit*.8);c=mix(uF[0],uF[3],smoothstep(.05,.42,h));c=mix(c,uF[1],smoothstep(.38,.62,h));c=mix(c,uF[2],.85*smoothstep(.62,.74,h)*(1.-smoothstep(.78,.95,h)));}
 else if(uMuster<4.5){c=bogen(1.03-length(vec2(u*.55,v+.12))*.93);}
 else{c=mix(uF[0],uF[3],smoothstep(.1,1.,v)*.8);float s=stern(q,.42),z=fwidth(length(q));c=mix(uF[1],c,smoothstep(-z,z,s));c=mix(uF[2],c,smoothstep(-z,z,s+.055));
  vec2 g=vec2(f-.5,fract(v*3.2+.5*mod(i,2.))-.5);float d=stern(g*vec2(.75,.9),.13);if(length(vec2(((i+.5)/7.-.5)*3.5,(v-g.y/3.2-.5)*1.2))>.55)c=mix(uF[2],c,smoothstep(-w*.5,w*.5,d));}
 // Nähte, Steppstiche, Saum
 float naht=min(f,1.-f);if(b<.5||b>6.5)naht=1.;
 float rand=min(min(v,1.-v),(1.-abs(u))*1.2);
 float st=smoothstep(.45,.55,abs(fract(v*26.)-.5)*2.);
 c*=1.-.32*(1.-smoothstep(.012,.03+w,naht));c=mix(c,vec3(1.,.97,.9),.55*st*(1.-smoothstep(.0,.014+w,abs(naht-.065)))*(1.-smoothstep(.02,.09,w)));
 c=mix(c,vec3(1.,.965,.89),1.-smoothstep(.042-wv,.042+wv,rand));
 c*=1.-.18*(1.-smoothstep(.0,.012+wv,abs(rand-.044)));
 // Licht: Stoff leuchtet im Gegenlicht durch
 vec3 V=-normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 float durch=pow(max(dot(-V,uSun),0.),3.),s=dot(N,uSun);
 vec3 himmel=mix(vec3(1.),mix(uHor,uOben,.4)*1.2,.25);
 float r=1.-max(dot(N,V),0.);
 vec3 l=himmel*mix(.60,.86,N.y*.5+.5)*mix(1.,.86,uNacht)+uSonne*(.26*max(s,0.)+.34*durch)+.12*pow(max(dot(N,normalize(V+vec3(-.4,.9,0.))),0.),3.);
 vec3 o=c*l;o=mix(o,c*c*1.25+c*.1,.22*durch);
 o+=uSonne*pow(r,3.)*.35;o+=c*uNacht*.18*(.8+.2*sin(uZeit*2.+u*3.));
 float zug=fract(uZeit*.55-u*.35-v*.25);o+=vec3(1.,.95,.8)*uRausch*.55*smoothstep(.0,.08,zug)*(1.-smoothstep(.08,.22,zug));
 o+=c*(uRausch*.18+uPuls*.25);
 gl_FragColor=vec4(o,1.);}`;
const LEINEN_V = SEGEL_FORM + /* glsl */`
uniform vec3 uHand[2],uSegelP;uniform mat3 uSegelR;attribute vec4 aL;varying float vT;
void main(){float t=position.x;vec3 h=uHand[int(aL.z)];vec3 o=uSegelP+uSegelR*segel(aL.xy);vec3 p=mix(h,o,t);
 p.y-=.10*sin(3.1416*t)*(1.-uAuf*.8);p.x+=.02*uWind*sin(uTakt*11.+t*7.+aL.x*9.)*sin(3.1416*t);
 vec4 a=modelViewMatrix*vec4(p,1.),b=modelViewMatrix*vec4(p+(o-h)*.05,1.);
 vec2 d=normalize(b.xy/-b.z-a.xy/-a.z+1e-6);a.xy+=vec2(-d.y,d.x)*position.y*max(.0055,-a.z*.0011);vT=t;gl_Position=projectionMatrix*a;}`;
const LEINEN_F = `varying float vT;void main(){vec3 c=mix(vec3(.99,.93,.82),uSonne,.35);gl_FragColor=vec4(c*mix(.82,1.05,vT),1.);}`;

const N_SCHAL = 9;
const SCHAL_V = /* glsl */`
uniform vec3 uKette[${N_SCHAL * 2}];varying vec2 vP;varying vec3 vN,vV;
void main(){float s=position.x*float(${N_SCHAL - 2}),i=min(floor(s),float(${N_SCHAL - 3})),f=s-i;int k=int(i)+int(position.z)*${N_SCHAL};
 vec3 a=uKette[k],b=uKette[k+1],c=uKette[k+2],m0=(a+b)*.5,m1=(b+c)*.5;
 vec3 p=mix(mix(m0,b,f),mix(b,m1,f),f),t=normalize(mix(b-m0,m1-b,f)+1e-5);
 float dreh=.75+position.z*.5+.9*sin(position.x*3.2-uZeit*5.+position.z*2.)*position.x;
 vec3 q=normalize(cross(t,vec3(sin(dreh),cos(dreh),.15)));vec3 n=cross(q,t);
 float br=mix(.062,.105,smoothstep(0.,.35,position.x));p+=q*position.y*br+n*.02*(1.-position.y*position.y);
 vP=position.xy;vN=n+q*position.y*.45;vV=(modelMatrix[3].xyz-cameraPosition)+p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const SCHAL_F = LICHT + /* glsl */`
uniform vec3 uSchal,uSchal2;varying vec2 vP;varying vec3 vN,vV;
void main(){float s=vP.x;if(s>.92&&abs(fract(vP.y*3.5)-.5)>.34)discard;
 float w=fwidth(s*9.);float b=smoothstep(.30-w,.30+w,abs(fract(s*5.)-.5));vec3 c=mix(uSchal,uSchal2,b);
 float x=fract(vP.y*4.)-.5,y=fract(s*42.+abs(x));c*=mix(.82+.28*smoothstep(0.,.4,y)*smoothstep(1.,.6,y),.93,smoothstep(.1,.5,w));
 vec3 V=-normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 c=licht(c,N,V,1.,.7)+c*uSonne*.22*pow(max(dot(-V,uSun),0.),3.);gl_FragColor=vec4(c,1.);}`;
const FLECK_V = `uniform vec3 uOrt;uniform vec2 uFleck;varying vec2 vP;void main(){vP=position.xy;vec2 w=uOrt.xz+position.xy*uFleck.x;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*uFleck.x,hoehe(w)-uOrt.y+.09,position.y*uFleck.x,1.);}`;
const FLECK_F = `uniform vec2 uFleck;varying vec2 vP;void main(){float a=1.-smoothstep(.15,1.,length(vP));gl_FragColor=vec4(mix(vec3(.16,.12,.30),uDunkel*.45,.5*uKraft),a*a*uFleck.y);}`;

// ---------- Federn ----------
const feder = (k, d, x = 0) => ({ x, v: 0, k, d });
const ziehe = (f, ziel, dt) => { f.v += (ziel - f.x) * f.k * dt; f.v *= exp(-f.d * dt); f.x += f.v * dt; return f.x; };

export function baueFigur(szene, q = {}) {
  const gruppe = new T.Group(), neigung = new T.Group(), innen = new T.Group(); // Ort → Neigung und Richtung → Modell (gedreht)
  gruppe.name = "froebelinchen"; szene.add(gruppe); gruppe.add(neigung); neigung.add(innen);
  innen.rotation.y = PI; const MASS = .96; innen.scale.setScalar(MASS);

  const E = { uRausch: { value: 0 }, uSchutz: { value: 0 }, uPuls: { value: 0 }, uSchal: { value: new T.Color() }, uSchal2: { value: new T.Color() } };
  const S = { uAuf: { value: .4 }, uWind: { value: 1 }, uTakt: { value: 0 }, uSchlag: { value: 0 } };
  const mat = (v, f, extra, opt = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...extra }, vertexShader: GLSL + v, fragmentShader: GLSL + f, ...opt });
  const lege = (eltern, geo, m, reihe = 0) => { const n = new T.Mesh(geo, m); n.frustumCulled = false; n.renderOrder = reihe; eltern.add(n); return n; };

  // Gelenke, losgelöst von der Szene: ergeben direkt Matrizen im Modellraum
  const G = {}, ruhe = [], matrizen = NAMEN.map(() => new T.Matrix4());
  for (const n of NAMEN) {
    const [e, x, y, z] = GELENKE[n], o = G[n] = new T.Object3D(), p = e ? GELENKE[e] : [0, 0, 0, 0];
    o.position.set(x - p[1], y - p[2], z - p[3]); if (e) G[e].add(o); ruhe.push(new T.Matrix4().makeTranslation(-x, -y, -z));
  }
  G.armL.rotation.order = G.armR.rotation.order = "YZX";
  const K = { ...E, uG: { value: matrizen }, uFell: { value: fellTextur() }, uLid: { value: 0 }, uFroh: { value: 0 }, uBlick: { value: new T.Vector2() } };
  const kamera = new T.Vector3(0, 4, 8);
  const koerper = lege(innen, baueNetz(), mat(KOERPER_V, KOERPER_F, K));
  koerper.onBeforeRender = (r, s, k) => { kamera.setFromMatrixPosition(k.matrixWorld); };

  // Segeltuch
  const tuchGeo = new T.PlaneGeometry(2, 1, 56, 11); tuchGeo.translate(0, .5, 0);
  const F4 = [0, 1, 2, 3].map(() => new T.Color());
  const Se = { ...S, uRausch: E.uRausch, uPuls: E.uPuls, uF: { value: F4 }, uMuster: { value: 0 } };
  const tuch = lege(neigung, tuchGeo, mat(SEGEL_V, SEGEL_F, Se, { side: T.DoubleSide }));

  // Leinen: Bänder von der Hand zur Tuchkante
  const lp = [], la = [], li = [], STK = 8, hand = [new T.Vector3(), new T.Vector3()];
  for (const m of [1, -1]) for (const [u, v] of [[.18, .03], [.45, .03], [.72, .03], [.97, .3], [.5, .97]]) {
    const o = lp.length / 3;
    for (let i = 0; i <= STK; i++) for (const s of [-1, 1]) { lp.push(i / STK, s, 0); la.push(u * m, v, m > 0 ? 0 : 1, 0); }
    for (let i = 0; i < STK; i++) { const a = o + i * 2; li.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const leinenGeo = new T.BufferGeometry(); leinenGeo.setAttribute("position", new T.Float32BufferAttribute(lp, 3)); leinenGeo.setAttribute("aL", new T.Float32BufferAttribute(la, 4)); leinenGeo.setIndex(li);
  const segelR = new T.Matrix3();
  lege(neigung, leinenGeo, mat(LEINEN_V, LEINEN_F, { ...S, uHand: { value: hand }, uSegelP: { value: tuch.position }, uSegelR: { value: segelR } }, { side: T.DoubleSide }));

  // Schalenden: zwei Ketten, Punkte relativ zu den Füßen (ohne Drehung)
  const kette = Array.from({ length: N_SCHAL * 2 }, () => new T.Vector3()), alt = kette.map(() => new T.Vector3());
  const sg = new T.PlaneGeometry(1, 2, 24, 4); sg.translate(.5, 0, 0); const sg2 = sg.clone().translate(0, 0, 1), sGeo = new T.BufferGeometry();
  sGeo.setAttribute("position", new T.Float32BufferAttribute([...sg.attributes.position.array, ...sg2.attributes.position.array], 3));
  sGeo.setIndex([...sg.index.array, ...[...sg.index.array].map((i) => i + sg.attributes.position.count)]);
  lege(gruppe, sGeo, mat(SCHAL_V, SCHAL_F, { ...E, uKette: { value: kette } }, { side: T.DoubleSide }));

  // Bodenfleck
  const FL = { uOrt: { value: new T.Vector3() }, uFleck: { value: new T.Vector2(1, .4) } };
  const fleck = lege(gruppe, new T.RingGeometry(0, 1, 28, 5), mat(FLECK_V, FLECK_F, FL, { transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30 }), 1);

  // ---------- Bewegung ----------
  const f = {
    nx: feder(90, 12), nz: feder(90, 12), gier: feder(70, 13), nick: feder(80, 11), roll: feder(75, 9.5), knie: feder(150, 13, .4), stauch: feder(260, 11),
    armL: feder(80, 9), armR: feder(80, 9), vorL: feder(70, 9), vorR: feder(70, 9), ellL: feder(90, 9), ellR: feder(90, 9),
    kopfN: feder(70, 8.5), kopfR: feder(60, 7), kopfG: feder(60, 9), rueck: feder(80, 11), ohrH: feder(130, 6.5), ohrV: feder(110, 7), schwH: feder(90, 5), schwS: feder(80, 5), quH: feder(110, 5), quS: feder(100, 5), horn: feder(300, 9),
    beinV: feder(60, 7), schritt: feder(50, 8), auf: feder(60, 9.5, .4), sx: feder(38, 6), sy: feder(48, 8, 2.8), sz: feder(40, 8, .8), sroll: feder(34, 6.5), snick: feder(40, 8), lid: feder(900, 42), froh: feder(70, 14), bx: feder(120, 18), by: feder(120, 18),
  };
  const n = new T.Vector3(), oben = new T.Vector3(), HOCH = new T.Vector3(0, 1, 0), qa = new T.Quaternion(), qb = new T.Quaternion(), eu = new T.Euler(), v = new T.Vector3(), anker = new T.Vector3(), w2 = new T.Vector3();
  let zeit = 0, vyAlt = 0, stolper = 0, jubel = 0, streck = 0, schlag = 0, puls = 0, blinzel = 2, erst = true;
  bus.hoere("start", () => { stolper = jubel = 0; f.stauch.v -= 1.5; });
  bus.hoere("absprung", () => { streck = .38; f.stauch.v += 2.6; schlag = 1; });
  bus.hoere("landung", (e) => { const s = klemme(.5 + (e.luft || 0) * .5, .5, 1.5); f.knie.v += 9 * s; f.stauch.v -= 3.2 * s; f.kopfN.v += 4 * s; f.ohrH.v += 9 * s; if (e.gut) { puls = 1; jubel = max(jubel, .7); } });
  bus.hoere("fels", () => { stolper = 1; f.nick.v += 7; f.roll.v += (f.roll.x > 0 ? -1 : 1) * 6; f.stauch.v -= 3; f.kopfN.v -= 7; schlag = 1; });
  bus.hoere("rausch", (e) => { if (e.an) { jubel = 1.8; puls = 1; } });
  bus.hoere("ring", () => { puls = 1; jubel = max(jubel, .6); });
  bus.hoere("tropfen", () => { puls = max(puls, .45); });
  bus.hoere("bonus", () => { puls = 1; jubel = max(jubel, 1); });
  bus.hoere("kette", () => { jubel = max(jubel, .8); });

  function setSegel(i) {
    i = klemme(i | 0, 0, SEGEL.length - 1); Se.uMuster.value = i;
    SEGEL[i].farben.forEach((h, k) => F4[k].copy(farbe(h.slice(1))));
    E.uSchal.value.copy(SCHAL[i][0]); E.uSchal2.value.copy(SCHAL[i][1]);
  }
  setSegel(0);

  function schritt(dt, sp) {
    zeit += dt;
    const h = max(0, sp.pos.y - hoehe(sp.pos.x, sp.pos.z)), menue = sp.zustand === "menue", ende = sp.zustand === "ende" || sp.zustand === "verblasst";
    const luft = !menue && !sp.amBoden, halten = !menue && !ende && !!sp.halten, sturz = luft && halten, len = menue ? 0 : klemme(sp.lenkung || 0, -1, 1), tw = menue ? 0 : klemme((sp.tempo || 0) / 24, 0, 1.3);
    const vy = menue ? 0 : sp.vel.y, ay = klemme((vy - vyAlt) / max(dt, .004), -60, 60); vyAlt = vy;
    stolper = max(0, stolper - dt * 1.1); jubel = max(0, jubel - dt); streck = max(0, streck - dt); schlag *= exp(-dt * 3.5); puls *= exp(-dt * 4);
    const froh = !ende && !menue && (jubel > 0 || sp.rausch > 0), wank = stolper * stolper;

    // Ausrichtung: am Boden an den Hang, in der Luft nach der Flugbahn
    if (luft) n.set(0, 1, 0); else normale(sp.pos.x, sp.pos.z, n).lerp(HOCH, menue ? .75 : .12).normalize();
    oben.set(ziehe(f.nx, n.x / max(n.y, .3), dt), 1, ziehe(f.nz, n.z / max(n.y, .3), dt)).normalize();
    let gz = menue ? Math.atan2(kamera.x - sp.pos.x, kamera.z - sp.pos.z) - PI : Math.atan2(-sp.vel.x, -min(sp.vel.z, -4)) * .8;
    while (gz - f.gier.x > PI) gz -= 2 * PI; while (gz - f.gier.x < -PI) gz += 2 * PI;
    ziehe(f.gier, gz, dt);
    const gierV = klemme(f.gier.v, -6, 6);
    ziehe(f.nick, menue ? 0 : ende ? .12 : sturz ? .85 : luft ? klemme(.22 - vy * .025, .02, .5) : halten ? .34 : .13 + tw * .06, dt); // + = nach vorn
    ziehe(f.roll, -len * (luft ? .4 : .25) + wank * .35 * sin(zeit * 17), dt);
    qa.setFromUnitVectors(HOCH, oben); qb.setFromAxisAngle(HOCH, f.gier.x + (menue ? 0 : sp.drehung || 0)); neigung.quaternion.copy(qa).multiply(qb);
    eu.set(-f.nick.x, 0, f.roll.x, "ZXY"); qa.setFromEuler(eu); neigung.quaternion.multiply(qa);

    // Beine und Rumpf
    const huepf = froh && !luft ? abs(sin(zeit * 9)) : 0;
    const knie = klemme(ziehe(f.knie, menue ? .22 + .05 * sin(zeit * 2.2) : ende ? .75 : sturz ? 1.15 : luft ? .32 : halten ? 1.28 : .52 + .05 * sin(zeit * 9) * tw + .3 * huepf, dt), .02, 1.3);
    const st = klemme(ziehe(f.stauch, streck > 0 ? .14 : halten ? -.05 : 0, dt), -.3, .3), atem = .008 * sin(zeit * (menue ? 2.4 : 4));
    G.huefte.scale.set(1 - st * .5, 1 + st + atem, 1 - st * .5);
    G.huefte.position.set(0, .6 - .39 * (1 - cos(knie)) + (luft ? 0 : st * .3) + huepf * .05, 0);
    const bv = ziehe(f.beinV, luft ? klemme(-vy * .03, -.35, .35) + (sturz ? .3 : 0) : 0, dt), ab = ziehe(f.schritt, menue || ende ? 0 : luft ? .1 : .2, dt);
    for (let i = 0; i < 2; i++) {
      const m = i ? -1 : 1, zappel = luft && !sturz ? .10 * sin(zeit * 5 + m) : 0;
      (i ? G.beinR : G.beinL).rotation.set(-knie * .95 + bv - m * ab + zappel, 0, m * (.06 + .10 * knie));
      (i ? G.knieR : G.knieL).rotation.x = knie * 1.75 + (luft ? .25 : 0) + zappel;
      (i ? G.fussR : G.fussL).rotation.set(-knie * .8 + m * ab * .9 + (luft ? .35 : 0), 0, -m * (.06 + .10 * knie));
    }
    const rk = ziehe(f.rueck, menue ? 0 : sturz ? .1 : halten ? .48 : luft ? -.08 : .1, dt);
    G.brust.rotation.set(rk, gierV * .05, -f.roll.x * .3 + (menue ? .03 * sin(zeit * 2.2) : 0));

    // Arme: Winkel nach oben, nach vorn, Ellbogen
    let aL = .30 + .06 * sin(zeit * 3), aR = .30 - .06 * sin(zeit * 3), bL = -.15, bR = -.15, eL = .45, eR = .45;
    if (menue) { aL = -.75; bL = .25; eL = -.2; aR = .95; bR = .25; eR = .55 + .5 * sin(zeit * 7.5); }
    else if (ende) { aL = aR = -.85; bL = bR = .2; eL = eR = -.25; }
    else if (sturz) { aL = aR = -.25; bL = bR = -.75; eL = eR = .1; }
    else if (luft) { aL = aR = 1.02; bL = bR = .1; eL = eR = .38; }
    else if (halten) { aL = aR = .02; bL = bR = -.55; eL = eR = .25; }
    if (froh && !sturz) { aL = 1.1 + .22 * sin(zeit * 11); aR = 1.1 - .22 * sin(zeit * 11); eL = eR = .35; bL = bR = .1; }
    aL += len * (luft ? .3 : .45); aR -= len * (luft ? .3 : .45);
    if (wank > .02) { aL += wank * .8 * sin(zeit * 23); aR += wank * .8 * sin(zeit * 21 + 2); eL += wank * .4; eR += wank * .4; }
    G.armL.rotation.set(0, -ziehe(f.vorL, bL, dt), ziehe(f.armL, aL, dt)); G.armR.rotation.set(0, ziehe(f.vorR, bR, dt), -ziehe(f.armR, aR, dt));
    G.handL.rotation.set(0, -f.vorL.x * .3, ziehe(f.ellL, eL, dt)); G.handR.rotation.set(0, f.vorR.x * .3, -ziehe(f.ellR, eR, dt));

    // Kopf, Ohren, Schwanz schwingen nach
    ziehe(f.kopfN, menue ? -.02 + .03 * sin(zeit * 2.2) : ende ? .42 : -f.nick.x * .72 - rk * .6 + klemme(ay * .004, -.2, .2) + (froh ? -.18 : 0), dt);
    ziehe(f.kopfR, menue ? .10 * sin(zeit * 1.5) : -f.roll.x * .55 + wank * .3 * sin(zeit * 19), dt);
    ziehe(f.kopfG, menue ? .06 * sin(zeit * .9) : -len * .32 - gierV * .05, dt);
    G.hals.rotation.set(-rk * .4 + f.kopfN.x * .4, f.kopfG.x * .4, f.kopfR.x * .4);
    G.kopf.rotation.set(f.kopfN.x * .7, f.kopfG.x, f.kopfR.x);
    const oh = klemme(ziehe(f.ohrH, menue ? .04 * sin(zeit * 2.2 + 1) : ende ? -.5 : klemme(-vy * .035, -.25, .5) - ay * .008, dt), -.8, .9), ov = klemme(ziehe(f.ohrV, tw * .42 + (sturz ? .25 : 0), dt), -.3, 1), fl = tw * .05 * sin(zeit * 21);
    const zuck = menue ? max(0, sin(zeit * 1.1) - .93) * 5 * sin(zeit * 26) : 0;
    G.ohrL.rotation.set(0, ov + zuck * .5, oh + fl); G.ohrR.rotation.set(0, -ov, -oh + fl);
    const ho = klemme(ziehe(f.horn, -ay * .002 - gierV * .02, dt), -.25, .25); G.hornL.rotation.set(ho, 0, ho * .3); G.hornR.rotation.set(ho, 0, -ho * .3);
    const wedel = menue || froh ? .5 * sin(zeit * 9) : .12 * sin(zeit * 4);
    G.schwanz.rotation.set(klemme(ziehe(f.schwH, .25 + tw * .35 - vy * .03, dt), -.7, 1.2), klemme(ziehe(f.schwS, wedel + gierV * .25 + len * .3, dt), -1, 1), 0);
    G.quaste.rotation.set(klemme(ziehe(f.quH, f.schwH.x * .4, dt), -.8, 1), klemme(ziehe(f.quS, f.schwS.x, dt), -1, 1), 0);

    // Gesicht
    blinzel -= dt; if (blinzel < 0) blinzel = 1.6 + 2.8 * abs(sin(zeit * 7.7));
    K.uLid.value = klemme(ziehe(f.lid, blinzel < .13 ? 1 : ende ? .5 : wank > .3 ? 0 : .13, dt), 0, 1);
    K.uFroh.value = klemme(ziehe(f.froh, froh ? .75 : menue ? .28 : 0, dt), 0, 1);
    K.uBlick.value.set(ziehe(f.bx, menue ? .10 * sin(zeit * .7) : -len * .25, dt), ziehe(f.by, ende ? -.2 : luft ? -.08 : .02, dt));

    G.huefte.updateMatrixWorld(true);
    for (let i = 0; i < NAMEN.length; i++) matrizen[i].multiplyMatrices(G[NAMEN[i]].matrixWorld, ruhe[i]);
    // Hand 0 gehört zur Tuchseite +x; das Modell ist gegenüber dem Tuch um 180° gedreht
    for (let i = 0; i < 2; i++) { v.set(i ? .86 : -.86, 1.2, 0).applyMatrix4(matrizen[i ? NR.handL : NR.handR]).multiplyScalar(MASS); hand[i].set(-v.x, v.y, -v.z); }

    // Segel: am Boden klein und hinten, in der Luft offen über ihr
    S.uAuf.value = klemme(ziehe(f.auf, menue ? .74 : ende ? .12 : sturz ? .16 : luft ? 1 : froh ? .66 : halten ? .22 : .36, dt), .05, 1.12);
    ziehe(f.sx, len * (luft ? .1 : -.3) + (menue ? .05 * sin(zeit) : 0), dt);
    ziehe(f.sy, menue ? 3.25 : ende ? 2.25 : sturz ? 2.75 : luft ? 3.85 + klemme(-vy * .02, -.15, .3) : halten ? 3.2 : froh ? 3.75 : 3.6, dt);
    ziehe(f.sz, menue ? .75 : ende ? .9 : sturz ? 1.05 : luft ? -.1 : halten ? 1.1 : .55, dt);
    ziehe(f.sroll, len * (luft ? -.1 : .1) + .035 * sin(zeit * 1.7), dt); ziehe(f.snick, menue ? .25 : luft ? 0 : .22 + (halten ? .25 : 0), dt);
    tuch.position.set(f.sx.x, f.sy.x + .04 * sin(zeit * 2.3), f.sz.x); tuch.rotation.set(f.snick.x, 0, f.sroll.x);
    tuch.updateMatrix(); segelR.setFromMatrix4(tuch.matrix);
    S.uWind.value = menue ? .55 : ende ? .3 : .6 + tw * .7; S.uTakt.value += dt * (menue ? .45 : .5 + tw * .7); S.uSchlag.value = schlag + wank * .8;

    // Lichtwerte und Fleck
    E.uRausch.value += ((sp.rausch > 0 && !menue ? klemme(sp.rausch, 0, 1) : 0) - E.uRausch.value) * min(1, dt * 6);
    E.uSchutz.value += ((sp.schutz > 0 && !menue ? 1 : 0) - E.uSchutz.value) * min(1, dt * 12); E.uPuls.value = puls;
    FL.uOrt.value.copy(sp.pos); FL.uFleck.value.set(1.15 / (1 + h * .16), .52 / (1 + h * .13)); fleck.visible = h < 40;

    // Schalenden: Verlet, Fahrtwind nach hinten, vom Körper weggedrückt
    anker.set(-.13, 1.36, -.33).applyMatrix4(matrizen[NR.hals]).multiplyScalar(MASS); anker.set(-anker.x, anker.y, -anker.z).applyQuaternion(neigung.quaternion);
    if (erst) for (let i = 0; i < kette.length; i++) { const j = i % N_SCHAL; alt[i].copy(kette[i].copy(anker).add(w2.set(j * .02, -j * .06, j * .08))); }
    erst = false;
    const wx = menue ? .5 * sin(zeit * .8) + .9 : -sp.vel.x * .9 + sin(zeit * 1.3) * 3 * tw, wz = menue ? -.6 : -min(sp.vel.z, 0) * .9, wy = menue ? 0 : -vy * .7, zug = 1 - exp(-dt * 3.2), glied = .135;
    v.set(0, 1.05, 0).applyQuaternion(neigung.quaternion);
    for (let c = 0; c < 2; c++) for (let i = 0; i < N_SCHAL; i++) {
      const k = c * N_SCHAL + i, p = kette[k], a = alt[k];
      if (!i) { p.copy(anker); p.x += c * .05; a.copy(p); continue; }
      const t = zeit * (5 + tw * 5) - i * .85 + c * 1.7, bo = .35 + tw * 1.3;
      let ux = (p.x - a.x) / dt, uy = (p.y - a.y) / dt, uz = (p.z - a.z) / dt; a.copy(p);
      ux += (wx + bo * sin(t) - ux) * zug; uy += (wy + bo * .8 * cos(t * .83) + 2.6 * tw - uy) * zug - 6.5 * dt; uz += (wz - uz) * zug;
      const l = hypot(ux, uy, uz), g = l > 16 ? 16 / l : 1; p.x += ux * g * dt; p.y += uy * g * dt; p.z += uz * g * dt;
      const dx = p.x - v.x, dy = (p.y - v.y) * .62, dz = p.z - v.z, r = hypot(dx, dy, dz); if (r < .52) { const s = (.52 - r) / (r || 1); p.x += dx * s; p.y += dy * s; p.z += dz * s; }
      const o = kette[k - 1], ex = p.x - o.x, ey = p.y - o.y, ez = p.z - o.z, e = glied / (hypot(ex, ey, ez) || 1); p.set(o.x + ex * e, o.y + ey * e, o.z + ez * e);
    }
  }

  function update(dt, sp) {
    gruppe.position.copy(sp.pos);
    if (sp.zustand === "pause" || dt <= 0) return;
    dt = min(dt, .1); const k = Math.ceil(dt / .0125); for (let i = 0; i < k; i++) schritt(dt / k, sp);
  }
  return { gruppe, update, setSegel, SEGEL };
}

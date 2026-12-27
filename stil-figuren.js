// Alle Figuren von „Fröbelinchen rennt“ im Farbenwind-Look: Plüsch aus weichen Abstandsformen, je Gelenk ein Netz,
// alle Figuren teilen sich ein einziges Material (Muster, Augen, Strick und Verschattung stecken in Attributen je Punkt).
// Maße in Metern, Figuren schauen nach -z. Gelenke und Rückgabewerte wie bisher (siehe lauf.js).
import { bewegung, falterBauen, falterSchritt } from "./studio-bewegung.js?v=2";
import { froebelinchen, netzVorab } from "./stil-froebelinchen.js?v=5";
import { T } from "./rennt/kern.js?v=1";
import { freund, formVorab, formHappen, STOFFE } from "./stil-freunde.js?v=5";
let FU = null; const fellU = () => FU ||= { value: fellTextur() };
function fellTextur() {                                        // R: Abstand zur Fleckengrenze, G: Faserrauschen
  const { min, hypot } = Math;
  const n = 64, z = 8, saat = new Float32Array(z * z * z * 3), d = new Uint8Array(n * n * n * 2);
  let s = 7, o = 0; const zu = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < saat.length; i++) saat[i] = .14 + .72 * zu();
  for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n * z, y = j / n * z, w = k / n * z, X = x | 0, Y = y | 0, W = w | 0; let a = 9, b = 9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
    for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) {
      const q = (((X + f) & 7) + z * (((Y + e) & 7) + z * ((W + c) & 7))) * 3, px = X + f + saat[q] - x, py = Y + e + saat[q + 1] - y, pz = W + c + saat[q + 2] - w, l = px * px + py * py + pz * pz;
      if (l < a) { b = a; bx = ax; by = ay; bz = az; a = l; ax = px; ay = py; az = pz; } else if (l < b) { b = l; bx = px; by = py; bz = pz; }
    }
    d[o++] = min(255, (b - a) / (2 * hypot(ax - bx, ay - by, az - bz) + 1e-6) * 510); d[o++] = zu() * 255;
  }
  const t = new T.Data3DTexture(d, n, n, n); t.format = T.RGFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// Was für Spielerfigur und Verfolgerin zu rechnen ist, in drei Schritten: läuft in den Pausen, während noch Dateien laden
export async function figurenVorab(figur, verfolger) {
  for (const f of [fellU, () => figur === "giraffe" ? netzVorab() : formVorab(figur), () => formVorab(verfolger)]) { await new Promise((ok) => setTimeout(ok, 0)); f(); }
}

export function figuren(T, { STIL, handy, weihnachten, leinwand, geteilt }) {
  const { sin, cos, abs, min, max, sqrt, hypot, PI } = Math;
  const klemme = (v, a = 0, b = 1) => min(b, max(a, v)), glatt = (a, b, x) => { x = klemme((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const farben = new Map(), F = (h) => { if (typeof h !== "string") return h; let c = farben.get(h); if (!c) { const k = new T.Color(h); farben.set(h, c = [k.r, k.g, k.b]); } return c; };
  const mix = (a, b, t) => { a = F(a); b = F(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };

  // ---------- Formen: { f(x,y,z) = Abstand, lo, hi = Kasten } ----------
  const weichMin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
  const E = (cx, cy, cz, rx, ry = rx, rz = rx, dz = 0) => {        // Ellipsoid, dz = Drehung um z
    const c = cos(dz), s = sin(dz), r = dz ? max(rx, ry) : 0, m = min(rx, ry, rz);
    return { kugel: !dz && max(rx, ry, rz) < .1 && [[cx, cy, cz], [rx, ry, rz]], lo: [cx - (r || rx), cy - (r || ry), cz - rz], hi: [cx + (r || rx), cy + (r || ry), cz + rz], f: (x, y, z) => {
      let X = x - cx, Y = y - cy; if (dz) { const t = X * c + Y * s; Y = -X * s + Y * c; X = t; }
      const a = X / rx, b = Y / ry, e = (z - cz) / rz, k0 = sqrt(a * a + b * b + e * e), g = a / rx, h = b / ry, i = e / rz, k1 = sqrt(g * g + h * h + i * i);
      return k1 < 1e-6 ? -m : k0 * (k0 - 1) / k1; } };
  };
  const S = (a, b, ra, rb = ra) => {                              // Kapsel
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz || 1e-9;
    return { lo: [0, 1, 2].map((i) => min(a[i] - ra, b[i] - rb)), hi: [0, 1, 2].map((i) => max(a[i] + ra, b[i] + rb)), f: (x, y, z) => {
      const X = x - a[0], Y = y - a[1], Z = z - a[2], t = klemme((X * dx + Y * dy + Z * dz) / q), u = X - dx * t, v = Y - dy * t, w = Z - dz * t;
      return sqrt(u * u + v * v + w * w) - ra - (rb - ra) * t; } };
  };
  const V = (k, ...p) => ({ lo: [0, 1, 2].map((i) => min(...p.map((q) => q.lo[i]))), hi: [0, 1, 2].map((i) => max(...p.map((q) => q.hi[i]))),
    f: (x, y, z) => { let d = p[0].f(x, y, z); for (let i = 1; i < p.length; i++) d = weichMin(d, p[i].f(x, y, z), k); return d; } });
  const kette = (k, ...q) => { const p = []; for (let i = 0; i < q.length - 1; i++) for (let t = 0; t < 1; t += 1 / 3) { const a = q[max(i - 1, 0)], b = q[i], c = q[i + 1], d = q[min(i + 2, q.length - 1)]; p.push(b.map((v, n) => .5 * (2 * v + (c[n] - a[n]) * t + (2 * a[n] - 5 * v + 4 * c[n] - d[n]) * t * t + (3 * v - a[n] - 3 * c[n] + d[n]) * t * t * t))); } p.push(q[q.length - 1]); return strang(k, ...p); };
  const strang = (k, ...p) => V(k, ...p.slice(1).map((q, i) => S(p[i], q, p[i][3], q[3])));   // Punkte [x, y, z, Radius]
  const ohne = (a, b, k) => ({ lo: a.lo, hi: a.hi, f: (x, y, z) => -weichMin(-a.f(x, y, z), b.f(x, y, z), k) });
  const form = (lo, hi, f) => ({ lo, hi, f });
  const dick = (a, d) => form(a.lo.map((v) => v - d), a.hi.map((v) => v + d), (x, y, z) => a.f(x, y, z) - d);
  const ring = (cx, cy, cz, R, r, kipp = 0, sx = 1) => {            // Reifen um die Hochachse, vorn um „kipp“ angehoben
    const c = cos(kipp), s = sin(kipp), w = R + r;
    return form([cx - w * max(sx, 1), cy - r - R * abs(s), cz - w], [cx + w * max(sx, 1), cy + r + R * abs(s), cz + w], (x, y, z) => {
      const X = (x - cx) / sx, Y = (y - cy) * c + (z - cz) * s, Z = -(y - cy) * s + (z - cz) * c; return hypot(hypot(X, Z) - R, Y) - r; });
  };
  const kasten = (cx, cy, cz, a, b, c, r) => form([cx - a, cy - b, cz - c], [cx + a, cy + b, cz + c], (x, y, z) => {
    const X = abs(x - cx) - a + r, Y = abs(y - cy) - b + r, Z = abs(z - cz) - c + r; return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; });
  const scheibe = (cx, cy, cz, R, h, r, sz = 1) => form([cx - R, cy - h, cz - R], [cx + R, cy + h, cz + R], (x, y, z) => {
    const X = hypot(x - cx, (z - cz) / sz) - R + r, Y = abs(y - cy) - h + r; return hypot(max(X, 0), max(Y, 0)) + min(max(X, Y), 0) - r; });
  const vorn = (p, x, y) => { let z = -1; for (let i = 0; i < 60; i++) { const d = p.f(x, y, z); if (d < .001) break; z += max(d * .7, .001); if (z > .5) break; } return z; };   // Oberfläche von vorn gesehen

  // ---------- Netz aus einer Form (Surface Nets), Punkte danach auf die Fläche gezogen ----------
  function netz({ f, lo, hi }, h) {
    lo = lo.map((v) => v - h * 1.6);
    const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((hi[i] + h * 1.6 - lo[i]) / h) + 1), w = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], I = [];
    const K = (i, j, k) => i + nx * (j + ny * k), B = 4, weit = B * h * .87 * 1.5;
    for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {   // Blöcke weit weg von der Fläche überspringen
      const m = f(lo[0] + (a + 1.5) * h, lo[1] + (b + 1.5) * h, lo[2] + (c + 1.5) * h), fern = abs(m) > weit;
      for (let k = c; k < min(c + B, nz); k++) for (let j = b; j < min(b + B, ny); j++) for (let i = a; i < min(a + B, nx); i++) w[K(i, j, k)] = fern ? m : f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
    }
    const e = h * .12, g = [0, 0, 0];
    const steigung = (x, y, z) => { g[0] = f(x + e, y, z) - f(x - e, y, z); g[1] = f(x, y + e, z) - f(x, y - e, z); g[2] = f(x, y, z + e) - f(x, y, z - e); return g[0] * g[0] + g[1] * g[1] + g[2] * g[2]; };
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = K(i, j, k), q = [w[o], w[o + 1], w[o + nx], w[o + nx + 1], w[o + nx * ny], w[o + nx * ny + 1], w[o + nx * ny + nx], w[o + nx * ny + nx + 1]];
      let innen = 0; for (let n = 0; n < 8; n++) if (q[n] < 0) innen++;
      if (!innen || innen === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (let a = 0; a < 8; a++) for (const t of [1, 2, 4]) { if (a & t) continue; const b = a | t; if (q[a] < 0 === q[b] < 0) continue; const u = q[a] / (q[a] - q[b]); sx += (a & 1) + (t === 1 ? u : 0); sy += (a >> 1 & 1) + (t === 2 ? u : 0); sz += (a >> 2) + (t === 4 ? u : 0); n++; }
      let x = lo[0] + (i + sx / n) * h, y = lo[1] + (j + sy / n) * h, z = lo[2] + (k + sz / n) * h;
      for (let r = 0; r < 2; r++) { const l = max(steigung(x, y, z), 1e-12), s = f(x, y, z) * 2 * e / l; x -= klemme(g[0] * s, -h, h); y -= klemme(g[1] * s, -h, h); z -= klemme(g[2] * s, -h, h); }
      const l = sqrt(steigung(x, y, z)) || 1; id[o] = P.length / 3; P.push(x, y, z); N.push(g[0] / l, g[1] / l, g[2] / l);
    }
    const V4 = (a, b, c, d, um) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (um) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = w[K(i, j, k)] < 0;
      if (o !== w[K(i + 1, j, k)] < 0) V4(id[K(i, j - 1, k - 1)], id[K(i, j, k - 1)], id[K(i, j, k)], id[K(i, j - 1, k)], !o);
      if (o !== w[K(i, j + 1, k)] < 0) V4(id[K(i - 1, j, k - 1)], id[K(i - 1, j, k)], id[K(i, j, k)], id[K(i, j, k - 1)], !o);
      if (o !== w[K(i, j, k + 1)] < 0) V4(id[K(i - 1, j - 1, k)], id[K(i, j - 1, k)], id[K(i, j, k)], id[K(i - 1, j, k)], !o);
    }
    return { P, N, I };
  }
  // Farbkanten: Dreiecke nur dort teilen, wo die Farbe wechselt (bleibt ohne Lücken, weil jede Kante für beide Nachbarn gilt)
  function verfeinert(r, f, farbe, grenze = .016) {
    if (typeof farbe !== "function") return r;
    const { P, N } = r, C = [], fb = (i) => C[i] ||= F(farbe(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2])), e = .002;
    for (let runde = 0; runde < (grenze < .01 ? 3 : 2); runde++) {
      const neu = new Map(), I = [];
      const teile = (a, b) => {
        const k = a < b ? a * 1e6 + b : b * 1e6 + a; if (neu.has(k)) return neu.get(k);
        const p = fb(a), q = fb(b), d = abs(p[0] - q[0]) + abs(p[1] - q[1]) + abs(p[2] - q[2]), l = hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]); let id = -1;
        if (d > .26 && l > grenze) {
          let x = (P[a * 3] + P[b * 3]) / 2, y = (P[a * 3 + 1] + P[b * 3 + 1]) / 2, z = (P[a * 3 + 2] + P[b * 3 + 2]) / 2, gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const g = max(hypot(gx, gy, gz), 1e-9), s = klemme(f(x, y, z) * 2 * e / g, -l * .3, l * .3);
          gx /= g; gy /= g; gz /= g; id = P.length / 3; P.push(x - gx * s, y - gy * s, z - gz * s); N.push(gx, gy, gz);
        }
        neu.set(k, id); return id;
      };
      for (let i = 0; i < r.I.length; i += 3) {
        const t = [r.I[i], r.I[i + 1], r.I[i + 2]], m = [teile(t[0], t[1]), teile(t[1], t[2]), teile(t[2], t[0])], n = m.filter((v) => v >= 0).length;
        if (!n) I.push(...t);
        else if (n === 3) I.push(t[0], m[0], m[2], m[0], t[1], m[1], m[2], m[1], t[2], m[0], m[1], m[2]);
        else { const j = n === 1 ? m.findIndex((v) => v >= 0) : (m.findIndex((v) => v < 0) + 1) % 3, a = t[j], b = t[(j + 1) % 3], c = t[(j + 2) % 3], u = m[j], v = m[(j + 1) % 3]; if (n === 1) I.push(a, u, c, u, b, c); else I.push(u, b, v, a, u, v, a, v, c); }
      }
      r.I = I;
    }
    return r;
  }
  // Fertige Netze: dünner Faden (Mund, Wimpern, Brauen), Augapfel, Lidkappe
  function faden(punkte, r, n = 10, spitz = .3) {
    const kurve = new T.CatmullRomCurve3(punkte.map((p) => new T.Vector3(...p))), g = new T.TubeGeometry(kurve, n, 1, 6), p = [...g.attributes.position.array], q = [...g.attributes.normal.array], c = new T.Vector3();
    for (let i = 0; i <= n; i++) { kurve.getPointAt(i / n, c); const d = r * (spitz + (1 - spitz) * sqrt(max(sin(PI * i / n), 0))); for (let j = 0; j < 7; j++) { const o = (i * 7 + j) * 3; p[o] = c.x + q[o] * d; p[o + 1] = c.y + q[o + 1] * d; p[o + 2] = c.z + q[o + 2] * d; } }
    return { P: p, N: q, I: [...g.index.array] };
  }
  function kugelNetz(c, r, spiegel = 0, theta = PI, seg = handy ? 18 : 24) {
    const g = new T.SphereGeometry(1, seg, Math.round(seg * .7 * (theta < PI ? .6 : 1)), 0, PI * 2, 0, theta), p = g.attributes.position.array, P = [], N = [], O = [];
    for (let i = 0; i < p.length; i += 3) { const v = [p[i], p[i + 1], p[i + 2]], a = v.map((t, k) => t / r[k]), l = hypot(...a); P.push(...v.map((t, k) => c[k] + t * r[k])); N.push(...a.map((t) => t / l)); O.push(v[0] * (spiegel || 1), v[1], -v[2]); }
    return { P, N, I: [...g.index.array], O };
  }

  // ---------- Gemeinsames Material ----------
  // Weihnachtspulli im Pixelstrick: rote Borten, Schneeflocken, Tannen mit Stern
  function pulliBild() {
    const FLOCKE = ["....r....", ".r..r..r.", "..r.r.r..", "...rrr...", "rrrrrrrrr", "...rrr...", "..r.r.r..", ".r..r..r.", "....r...."];
    const TANNE = ["....y....", "...yyy...", "....g....", "...ggg...", "..ggggg..", "...ggg...", "..ggggg..", ".ggggggg.", "ggggggggg", "....b....", "....b...."];
    return leinwand(512, 256, (g, w, h) => {
      g.fillStyle = "#fbf4e6"; g.fillRect(0, 0, w, h);
      const masche = (x, y, f) => { g.fillStyle = f; g.fillRect((x % 64) * 8, y * 8, 8, 8); }, ROT = "#d8303a", GRUEN = "#2a8a52";
      const bild = (x0, y0, m, f) => m.forEach((z, y) => [...z].forEach((c, x) => { if (f[c]) masche(x0 + x, y0 + y, f[c]); }));
      for (let x = 0; x < 64; x++) { masche(x, 3 + (x % 4 < 2 ? 0 : 1), GRUEN); masche(x, 28 + (x % 4 < 2 ? 1 : 0), GRUEN); }
      for (let i = 0; i < 6; i++) { const u = Math.round(i * 64 / 6); bild(u + 1, 6, FLOCKE, { r: ROT }); bild(u + 6, 16, TANNE, { g: GRUEN, y: "#f2b92c", b: "#8a5528" }); }
    });
  }
  const ART = { glatt: 0, giraffe: 1, auge: 2, pulli: 3, panzer: 4, strick: 5, tiger: 6, haar: 7, glanz: 8 };
  let PL = null;
  function pluesch() {
    if (PL) return PL;
    const sFell = fellU(), sPulli = { value: pulliBild() };
    PL = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
    const ur = PL.clone;
    PL.onBeforeCompile = (sh) => {
      STIL.haken(sh); sh.uniforms.sFell = sFell; sh.uniforms.sPulli = sPulli;
      sh.vertexShader = "attribute vec3 ort, art;\nvarying vec3 vOrt, vArt;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvOrt = ort; vArt = art;");
      sh.fragmentShader = `varying vec3 vOrt, vArt;
      uniform highp sampler3D sFell; uniform sampler2D sPulli; float fRau = -1., fFlaum = 0.;
      // Maschen: kleine V-Formen, verschwinden in der Ferne
      float maschen(vec2 p) { float w = max(fwidth(p.x), fwidth(p.y)), x = fract(p.x) - .5, y = fract(p.y + abs(x) * 1.1);
        float m = smoothstep(0., .35, y) * (1. - smoothstep(.65, 1., y)) * smoothstep(.02, .16, abs(x)) * (1. - smoothstep(.36, .5, abs(x))); return mix(m, .42, smoothstep(.22, .6, w)); }
      ` + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 c = diffuseColor.rgb; float st = vArt.x + .5, ao = vArt.y; fFlaum = vArt.z;
        float fein = texture(sFell, vOrt * vec3(3.8, 2.7, 3.8)).g * .6 + texture(sFell, vOrt.zxy * 7.7).g * .4;
        if (st < 1.) {}
        else if (st < 2.) { float d = texture(sFell, vOrt * vec3(1.12, 1.06, 1.12) + vec3(.03, .11, .07)).r * .5;
          c = mix(vec3(.95, .82, .60), c * mix(1.25, .72, smoothstep(.1, .42, d)), smoothstep(.052, .088, d + (fein - .5) * .012)); }
        else if (st < 3.) { vec3 q = normalize(vOrt), g = normalize(vec3(-.13, -.02, 1.)); float a = acos(clamp(dot(q, g), -1., 1.)), w = fwidth(a);
          vec3 iris = mix(mix(c * 1.25, c * .35, smoothstep(.45, .72, a)), c * 2. + .05, (1. - smoothstep(-.5, -.05, q.y - g.y)) * .6);
          c = mix(iris, mix(vec3(1.), vec3(.62, .62, .74), smoothstep(.9, 2., a)), smoothstep(.72 - w, .72 + w, a)); c = mix(vec3(.006, .003, .006), c, smoothstep(.47 - w, .47 + w, a));
          float s = vArt.z; vec2 e = (q - g).xy * vec2(s, 1.); c = mix(vec3(1.), c, smoothstep(.145 - w, .145 + w, length(e - vec2(.17, .24)))); c = mix(vec3(1.), c, .3 + .7 * smoothstep(.07 - w, .07 + w, length(e - vec2(-.19, -.2))));
          fFlaum = 0.; fRau = .22; }
        else if (st < 4.) { float u = atan(vOrt.x, -vOrt.z) / 6.2832 + .5, u2 = fract(u + .5) - .5, y = vOrt.y; float uc = fwidth(u) < fwidth(u2) + 1e-3 ? u : u2; vec2 t = vec2(uc, (y - .545) / .53);
          c = textureGrad(sPulli, t, dFdx(vec2(uc, t.y)), dFdy(vec2(uc, t.y))).rgb * (.80 + .42 * maschen(vec2(uc * 64., t.y * 32.))); }
        else if (st < 5.) { float d = texture(sFell, vOrt * vec3(.66, .55, .66) + vec3(.62, .45, .37)).r * .5; c = mix(c, mix(vec3(.55, .74, .20), c * mix(1.35, .8, smoothstep(.08, .4, d)), smoothstep(.045, .085, d)), step(.5, vArt.z)); fFlaum = .5; }
        else if (st < 6.) { c *= .78 + .30 * (.5 + .5 * sin(atan(vOrt.x, -vOrt.z) * 34.)) * (1. - smoothstep(.2, .7, fwidth(atan(abs(vOrt.x), -vOrt.z) * 5.4))) + .06; }
        else if (st < 7.) { float w = vOrt.z * 11. + sin(vOrt.y * 13.) * .55 + abs(vOrt.x) * 2.5, t = smoothstep(.38, .62, abs(fract(w) - .5) * 2. * smoothstep(.0, .3, vOrt.y - .42)); c *= mix(vec3(1.), vec3(.52, .36, .26), t * smoothstep(.62, .75, abs(fract(w) - .5) * 2.)); }
        else if (st < 8.) { float a = atan(vOrt.x, vOrt.z) * 9. + vOrt.y * 3.; c *= .84 + .13 * sin(a * 2.3 + sin(a) * 2.) + .10 * sin(a * 5.1) * (1. - smoothstep(.3, 1.2, fwidth(a * 5.1))); fRau = .55; }
        else { fRau = .28; }
        if (st < 2. || st > 3.) c *= 1. + (fein - .5) * .30 * clamp(fFlaum, 0., 1.);
        diffuseColor.rgb = c * mix(vec3(.42, .32, .46), vec3(1.), ao); }`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nif (fRau >= 0.) roughnessFactor = fRau;")
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        { float r = 1. - max(dot(normalize(normal), normalize(vViewPosition)), 0.); totalEmissiveRadiance += (diffuseColor.rgb * .75 + .03) * pow(r, 1.8) * clamp(fFlaum, 0., 1.) * mix(.34, .16, sNacht); }`);
    };
    PL.customProgramCacheKey = () => "figur-pluesch";
    PL.clone = function () { const n = ur.call(this); n.onBeforeCompile = this.onBeforeCompile; n.customProgramCacheKey = this.customProgramCacheKey; return n; };   // Geist im Wettrennen: Muster behalten
    return PL;
  }

  // ---------- Bauplan → Netze je Gelenk ----------
  // gelenke: { name: [eltern, x, y, z, drehungZ] } · teile: [gelenk, Form oder fertiges Netz, { farbe, art, flaum, fein, weg }]
  const lager = {};
  function netzeBauen({ gelenke, teile }) {
    const welt = {}, zurueck = {}, bau = {}, q = new T.Vector3();
    for (const [n, [e, x, y, z, rz = 0]] of Object.entries(gelenke)) { const m = new T.Matrix4().makeRotationZ(rz).setPosition(x, y, z); welt[n] = e ? welt[e].clone().multiply(m) : m; zurueck[n] = welt[n].clone().invert(); }
    const huellen = teile.filter((t) => t[1].f && !(t[2] || {}).ohneSchatten).map(([n, p]) => {
      const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < 8; i++) { q.set(i & 1 ? p.lo[0] : p.hi[0], i & 2 ? p.lo[1] : p.hi[1], i & 4 ? p.lo[2] : p.hi[2]).applyMatrix4(welt[n]); q.toArray().forEach((v, k) => { lo[k] = min(lo[k], v); hi[k] = max(hi[k], v); }); }
      return { f: p.f, m: zurueck[n].elements, lo, hi };
    });
    const alles = (x, y, z, r) => {
      let d = r; for (const h of huellen) { if (x < h.lo[0] - r || x > h.hi[0] + r || y < h.lo[1] - r || y > h.hi[1] + r || z < h.lo[2] - r || z > h.hi[2] + r) continue; const m = h.m;
        d = min(d, h.f(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14])); if (d <= 0) return 0; } return d; };
    const p = new T.Vector3(), nn = new T.Vector3();
    for (const [n, was, o = {}] of teile) {
      const b = bau[n] ||= { pos: [], nor: [], col: [], ort: [], art: [], idx: [] }, r = was.kugel && !o.weg ? kugelNetz(...was.kugel, 0, PI, max(...was.kugel[1]) < .04 ? 12 : 16) : was.f ? verfeinert(netz(was, (handy ? .04 : .03) * (o.fein || 1)), was.f, o.farbe, o.scharf) : was, m = r.P.length / 3, tot = new Uint8Array(m), neu = new Int32Array(m).fill(-1), art = ART[o.art || "glatt"];
      if (o.weg) for (let i = 0; i < m; i++) tot[i] = o.weg.some((w) => w.f(r.P[i * 3], r.P[i * 3 + 1], r.P[i * 3 + 2]) < -.012);
      for (let i = 0; i < r.I.length; i += 3) {
        if (tot[r.I[i]] && tot[r.I[i + 1]] && tot[r.I[i + 2]]) continue;
        for (let j = 0; j < 3; j++) { const k = r.I[i + j]; if (neu[k] < 0) {
          neu[k] = b.pos.length / 3; const x = r.P[k * 3], y = r.P[k * 3 + 1], z = r.P[k * 3 + 2], a = r.N[k * 3], c = r.N[k * 3 + 1], d = r.N[k * 3 + 2];
          b.pos.push(x, y, z); b.nor.push(a, c, d); p.set(x, y, z).applyMatrix4(welt[n]); nn.set(a, c, d).transformDirection(welt[n]);
          const fb = F(typeof o.farbe === "function" ? o.farbe(x, y, z, a, c, d) : r.C ? [r.C[k * 3], r.C[k * 3 + 1], r.C[k * 3 + 2]] : o.farbe || "#ffffff");
          b.col.push(fb[0], fb[1], fb[2]);
          if (r.O && art === 2) b.ort.push(r.O[k * 3], r.O[k * 3 + 1], r.O[k * 3 + 2]); else b.ort.push(p.x, p.y, p.z);
          let ao = 1; if (art !== 2 && !o.ohneSchatten) { ao = 0; for (const [s, g] of [[.045, .4], [.11, .35], [.22, .25]]) ao += g * alles(p.x + nn.x * s, p.y + nn.y * s, p.z + nn.z * s, s) / s; if (o.licht) ao += (1 - ao) * o.licht; }
          b.art.push(art, ao, typeof o.flaum === "function" ? o.flaum(x, y, z) : o.flaum ?? 1);
        } b.idx.push(neu[k]); }
      }
    }
    const fertig = {};
    for (const [n, b] of Object.entries(bau)) {
      const g = fertig[n] = new T.BufferGeometry(); for (const [k, a] of [["position", b.pos], ["normal", b.nor], ["color", b.col], ["ort", b.ort], ["art", b.art]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
      g.setIndex(b.idx); g.computeBoundingSphere(); g.computeBoundingBox(); geteilt(g);
    }
    return fertig;
  }
  const OHNE_SCHATTEN = /^(lid|ohr|zopf)/;
  function aufstellen(id, plan) {
    const L = lager[id] ||= (() => { const p = plan(); return { gelenke: p.gelenke, netze: netzeBauen(p), lid: p.lid }; })(), G = { gruppe: new T.Group() };
    for (const [n, [e, x, y, z, rz = 0]] of Object.entries(L.gelenke)) {
      const g = G[n] = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz; (e ? G[e] : G.gruppe).add(g);
      if (L.netze[n]) { const k = new T.Mesh(L.netze[n], pluesch()); k.castShadow = !OHNE_SCHATTEN.test(n); k.receiveShadow = true; g.add(k); }
    }
    // lauf.js blinzelt über scale.y (1 offen, .12 zu, 1.25 erschrocken): daraus wird die Drehung der Lider
    G.augen = []; if (G.lid) { let wert = 1; const setze = (v) => { wert = v; G.lid.rotation.x = v < 1 ? -1.15 + (v - .12) / .88 * (L.lid + 1.15) : L.lid + (v - 1) * 1.4; }; setze(1); G.augen.push({ userData: { y: 1 }, scale: { get y() { return wert; }, set y(v) { setze(v); } } }); }
    return G;
  }
  // Augenpaar samt Lidern: Ort relativ zum Kopfgelenk, r = Radius, iris, haut = Lidfarbe
  function augen(gelenk, x, y, z, r, iris, haut, { hoch = 1.08, wimpern = false, strich = "#2a1610" } = {}) {
    const teile = [];
    for (const s of [-1, 1]) {
      teile.push([gelenk, kugelNetz([s * x, y, z], [r, r * hoch, r], s), { art: "auge", farbe: iris, flaum: s }]);
      teile.push(["lid", kugelNetz([s * x, 0, 0], [r * 1.07, r * hoch * 1.05, r * hoch * 1.05], 0, PI * .5), { ohneSchatten: true, flaum: .7, farbe: (X, Y) => mix(strich, haut, glatt(.10, .2, Y / r)) }]);
      if (wimpern) { const a = (w, l) => [s * (x + cos(w) * r * l), y + sin(w) * r * hoch * l, z - r * .5];
        for (const w of [.18, .5]) teile.push([gelenk, faden([a(w, 1), a(w + .08, 1.22), a(w + .22, 1.45)], r * .09, 4), { farbe: "#1c0f0c", flaum: 0, ohneSchatten: true }]); }
    }
    return teile;
  }
  const laecheln = (gelenk, p, y, b, hoch, farbe = "#5a2a20", r = .0075) => [gelenk, faden([-1, -.55, 0, .55, 1].map((t) => { const X = t * b, Y = y + hoch * t * t; return [X, Y, vorn(p, X, Y) - .001]; }), r, 12, .45), { farbe, flaum: 0, ohneSchatten: true }];
  const punkt = (gelenk, p, x, y, r, farbe) => [gelenk, kugelNetz([x, y, vorn(p, x, y)], [r, r * .8, r * .5], 0, PI, 10), { farbe, flaum: 0, ohneSchatten: true }];

  // ---------- Fröbelinchen ----------
  const m = .82, W3 = (a) => a.map((v) => v * m);
  const zweiBeiner = (G) => ({ gruppe: G.gruppe, beine: [{ oben: G.beinR, unten: G.knieR }, { oben: G.beinL, unten: G.knieL }], arme: [{ oben: G.armR, unten: G.handR }, { oben: G.armL, unten: G.handL }], schau: G.blick, froh: G.froh, mund: G.mund, mimik: G.mimik });
  const beweglich = (f) => { f.bw = bewegung(f); return f; };   // Bewegungen auf der Strecke und im Menü (studio-bewegung.js)
  const ohrenVon = (G, basis = 0, extra = {}) => [[G.ohrR, -1], [G.ohrL, 1]].map(([o, s]) => { Object.assign(o.userData, { s, basis: s * basis }, extra); return o; });
  function giraffeBauen() {
    const G = froebelinchen(T, STIL, fellU());                     // Figur aus Farbenwind (stil-froebelinchen.js)
    return { ...zweiBeiner(G), koerper: G.koerper, hals: G.hals, halsAnker: G.halsAnker, kopf: G.kopf, gesichtAnker: G.gesicht, schwanz: G.schwanz, augen: G.augen, ohren: ohrenVon(G), schal: G.schal, zweibeiner: true, ...FIGUR_INFO.giraffe };
  }

  // ---------- Alle übrigen Tiere und Menschen (stil-freunde.js) ----------
  const k01 = (v) => klemme(v);
  function tierBauen(id) {
    const G = freund(id, STIL, fellU()), g = G.gross, I = FIGUR_INFO[id], [ax, ay, az] = I.rueckenAnker;   // Shop-Teile wachsen mit der Figur
    return { ...zweiBeiner(G), koerper: G.koerper, hals: G.hals, halsAnker: G.halsAnker, kopf: G.kopf, gesichtAnker: G.gesicht, schwanz: G.schwanz, augen: G.augen, ohren: ohrenVon(G), schal: G.schal, zweibeiner: true, ...I, kopfSkala: I.kopfSkala * g * G.kopfS, halsSkala: I.halsSkala * g, rueckenS: I.rueckenS * g, rueckenAnker: [ax * g, ay * g, (az + (G.tief - 1) * .3 + .02) * g] };
  }
  function personBauen(wer) { const G = freund(wer, STIL, fellU()); return { ...zweiBeiner(G), k: G.koerper, zopf: G.zopf, kopf: G.kopf, gesicht: G.gesicht, augen: G.augen, G }; }
  // Person mit Halsgelenk am Kopf, für die Sonderlevel. Arme und Beine: erst +x, dann -x. zone(treffer) sagt, was ein Wurf getroffen hat.
  function person(wer) {
    const p = personBauen(wer), G = p.G, kopf = new T.Group(), brust = new T.Group(); kopf.position.set(0, p.kopf.position.y - .15, 0); brust.position.y = .95; p.k.add(kopf, brust); kopf.add(p.kopf); p.kopf.position.set(0, .15, 0);
    const [beinR, beinL] = p.beine, [armR, armL] = p.arme; armL.oben.rotation.z = .07; armR.oben.rotation.z = -.07;
    const zone = (h) => {
      const a = h.object.geometry.attributes, i = h.face.a, st = a.aStoff.getX(i); let b = 0; for (let k = 1; k < 4; k++) if (a.skinWeight.getComponent(i, k) > a.skinWeight.getComponent(i, b)) b = k;
      const g = h.object.skeleton.bones[a.skinIndex.getComponent(i, b)], amKopf = g === G.kopf || g === G.zopf;
      return { zone: st === STOFFE.HAAR ? "haar" : st === STOFFE.STRICK ? "pulli" : st === STOFFE.JEANS ? "hose" : amKopf && st !== STOFFE.GLATT ? "gesicht" : "haut", knochen: amKopf ? kopf : g === p.k ? brust : g };
    };
    return { gruppe: p.gruppe, k: p.k, koerper: p.k, brust, kopf, zopf: p.zopf, schwanz: p.zopf, beine: [beinL, beinR], arme: [armL, armR], mensch: true, scheitel: .44, zone };
  }
  const mitMuetze = (p) => { if (weihnachten) { const h = teil("weihnacht", WEIHNACHTSHUT); h.scale.setScalar(1.75); h.position.set(0, -.05, 0); h.rotation.set(-.12, 0, .08); p.kopf.add(h); } return p; };
  // kopf liegt bei Verfolgerin und Passantin nur über zopf.parent offen (wie bisher)
  const nurPerson = ({ gruppe, k, beine, arme, zopf, augen, schau, froh, mund, mimik }) => beweglich({ gruppe, k, beine, arme, zopf, augen, schau, froh, mund, mimik });
  const anjaBauen = () => nurPerson(mitMuetze(personBauen("anja"))), frauBauen = () => nurPerson(personBauen("frau")), marlenaBauen = () => nurPerson(mitMuetze(personBauen("marlena")));
  function anjaFigur() {                                         // Anja als spielbare Figur (ab Stufe 150)
    const p = personBauen("anja"), hals = new T.Group(), halsAnker = new T.Group(), y = p.kopf.position.y - .22; hals.position.set(0, y, 0); p.k.add(hals); hals.add(p.kopf); p.kopf.position.y -= y;
    halsAnker.position.set(0, -.2, .02); hals.add(halsAnker); p.gesicht.position.set(0, -.05, -.065);
    return { gruppe: p.gruppe, koerper: p.k, hals, halsAnker, kopf: p.kopf, gesichtAnker: p.gesicht, beine: p.beine, arme: p.arme, schwanz: p.zopf, augen: p.augen, schau: p.schau, froh: p.froh, mund: p.mund, mimik: p.mimik, ohren: [], mensch: true, ...FIGUR_INFO.anja };
  }

  // Maße je Figur für Kamera, Ausstattung, Schutzblase und Cockpit
  const INFO = (name, blick, rueckenY, blaseY, blaseS, cockpit, kopfSkala, halsSkala, ganz, ruecken, mehr = {}) => ({ name, blick, rueckenY, blaseY, blaseS, cockpit, kopfSkala, halsSkala, fotoGanz: ganz, fotoRuecken: ruecken, ...mehr });
  const AUFRECHT = (name, { z = .33, kopf = 1.65 } = {}) => INFO(name, 1.3, -.3, .95, .92, [0, .4, 1], kopf, 1.35, [[0, 1.05, -.1], [2.6, 1.75, -3.7]], [[0, 1.0, .1], [1.8, 2.1, 2.3]], { rueckenS: .85, rueckenAnker: [0, .91, z], handY: -.2 });   // gleicher Körper wie Fröbelinchen
  const FIGUR_INFO = {
    giraffe: INFO("Fröbelinchen", 1.3, -.3, .95, .92, [0, .4, 1], 1.5, 1.35, [[0, 1.05, -.1], [2.6, 1.75, -3.7]], [[0, 1.0, .1], [1.8, 2.1, 2.3]], { rueckenS: .85, rueckenAnker: [0, .97, .33], handY: -.2 }),
    leo: AUFRECHT("Leo", { z: .6 }),
    hase: AUFRECHT("Rambo Rabbit"),
    baer: AUFRECHT("Baylin"),
    elefant: AUFRECHT("Jensfant"),
    affe: AUFRECHT("Momo"),
    pinguin: AUFRECHT("Pingo"),
    koala: AUFRECHT("Kalle"),
    anja: INFO("Anja", 1.2, -.3, .95, .9, [0, .3, 1], 1.92, .95, [[0, 1.0, 0], [2.4, 1.7, -3.6]], [[0, 1.0, .1], [1.6, 2.1, 2.1]], { rueckenS: .68, rueckenAnker: [0, .95, .27], gesichtSkala: 1.6 }),
    katze: AUFRECHT("Mimi"),
    fuchs: AUFRECHT("Ferdi"),
    panda: AUFRECHT("Paula"),
    pip: AUFRECHT("Fröbelix"),
    igel: AUFRECHT("Schnäuzchen"),
    mops: AUFRECHT("Fips"),
  };
  const FIGUREN = {};
  for (const id of Object.keys(FIGUR_INFO)) FIGUREN[id] = { name: FIGUR_INFO[id].name, bauen: id === "giraffe" ? giraffeBauen : id === "anja" ? anjaFigur : () => tierBauen(id) };
  const figurBauen = (id) => beweglich((FIGUREN[id] || FIGUREN.giraffe).bauen());
  let falter = null; const menueFalter = (f, zeit, an) => { if (!an) { if (falter) falter.visible = false; return; } falterSchritt(f, falter ||= falterBauen(T), f.nase || [0, f.gesichtAnker.position.y + (f.gesichtAnker.parent === f.hals ? 0 : f.kopf.position.y) - .06, -.5], zeit); };

  // ---------- Ausstattung aus dem Sterne-Shop ----------
  // Jedes Teil ist ein Netz mit demselben Plüschmaterial; Gold, Silber und Leuchtendes bekommen ein eigenes. Maße gelten für kopfSkala 1.
  let METALL = null, LEUCHT = null, FEDER = null;
  const metall = () => METALL ||= new T.MeshStandardMaterial({ vertexColors: true, metalness: .45, roughness: .28, emissive: "#6a4300", emissiveIntensity: .35 });
  const leucht = () => LEUCHT ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: "#ff7a10", emissiveIntensity: 1.1 });
  const feder = () => FEDER ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: "#8a60ff", emissiveIntensity: .12, transparent: true, opacity: .8, side: T.DoubleSide });
  const teilNetze = {};
  // gemaltes Licht: satte Grundfarbe, unten tiefer und kühler, dazu Schatten an abgewandten Flächen
  function bemalen(geo, tief) {
    const C = geo.attributes.color, P = geo.attributes.position, N = geo.attributes.normal; geo.computeBoundingBox(); const { min: a, max: b } = geo.boundingBox, h = max(b.y - a.y, .05);
    for (let i = 0; i < C.count; i++) { const k = glatt(-.1, .85, (P.getY(i) - a.y) / h) * .7 + glatt(-.8, .8, N.getY(i)) * .3, f = [tief * .96, tief * .88, tief * 1.12];
      C.setXYZ(i, ...[C.getX(i), C.getY(i), C.getZ(i)].map((v, j) => klemme(v ** 1.18 * (f[j] + (1.04 - f[j]) * k)))); }
    C.needsUpdate = true;
  }
  function teil(id, liste) {                                      // liste() → { stoff: [[Form, Angaben], …] }
    const n = teilNetze[id] ||= Object.entries(liste()).map(([stoff, t]) => [stoff, netzeBauen({ gelenke: { a: [null, 0, 0, 0] }, teile: t.map(([p, o]) => ["a", p, { fein: .62, flaum: .4, ...o }]) }).a]);
    if (!n.bemalt) { n.bemalt = true; for (const [stoff, geo] of n) if (stoff !== "leucht") bemalen(geo, stoff === "metall" ? .42 : stoff === "feder" ? .8 : .56); }
    const g = new T.Group();
    for (const [stoff, geo] of n) { const k = new T.Mesh(geo, stoff === "metall" ? metall() : stoff === "leucht" ? leucht() : stoff === "feder" ? feder() : pluesch()); k.castShadow = stoff !== "feder"; g.add(k); }
    return g;
  }
  const ROT = "#e8323e", WEISS = "#fffaf2", GOLD = "#ffc73a", kreis = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n * PI * 2, i));
  const abUnten = (p, y, k = .02) => form(p.lo, p.hi, (X, Y, Z) => -weichMin(-p.f(X, Y, Z), Y - y, k));
  const kegel = (x, y, z, r, h, r2 = .012) => S([x, y + r * .15, z], [x, y + h, z], r, r2);
  const herz = (x, y, z, g) => form([x - g * 1.3, y - g * 1.3, z - .02], [x + g * 1.3, y + g * 1.2, z + .02], (X, Y, Z) => { const a = abs(X - x) / g, b = (Y - y) / g + .1, q = b - .62 * sqrt(a + .02); return max((sqrt(a * a + q * q) - .82) * g * .62, 0) + max(abs(Z - z) - .006, 0) - .008 + min(max((sqrt(a * a + q * q) - .82) * g * .62, abs(Z - z) - .006), 0); });
  const sternForm = (x, y, z, R, d) => form([x - R, y - R, z - d * 1.5], [x + R, y + R, z + d * 1.5], (X, Y, Z) => { const px = X - x, py = Y - y; let a = Math.atan2(px, py); const k = PI * 2 / 5; a = abs(((a + k * 40.5) % k) - k / 2); const q = hypot(px, py), s = q * (cos(a) * .43 + sin(a) * .903) - R * .43; return -weichMin(-(s + max(abs(Z - z) - d * (1 - q / R * .8), 0)), -(abs(Z - z) - d), .005) * .7; });
  const WEIHNACHTSHUT = () => ({ stoff: [[abUnten(kette(.05, [0, .1, .02, .15], [0, .24, .03, .118], [.06, .36, .045, .078], [.15, .41, .05, .045], [.22, .36, .05, .03]), .13), { farbe: ROT, flaum: .7, fein: .8 }], [ring(0, .14, .02, .152, .046), { farbe: WEISS, flaum: 1, fein: .8 }], [E(.235, .325, .05, .06), { farbe: WEISS, flaum: 1 }]] });
  const spange = (g) => [ring(0, .06, 0, .172, .011), { farbe: g, flaum: .1, fein: .55 }];
  // Flügel als gewölbte Fläche mit Farbverlauf und Adern; q = Seite
  function fluegelNetz(umriss, fa, fb, fc, q, zacken = 0, fein = 14) {
    const f = new T.Shape(); f.moveTo(0, 0); for (const b of umriss) f.bezierCurveTo(...b);
    const g = new T.ShapeGeometry(f, fein), roh = g.attributes.position.array, idx = [...g.index.array], P = [...roh], N = [], C = [];
    const punkte = []; for (let i = 0; i < roh.length; i += 3) punkte.push([roh[i], roh[i + 1]]);
    for (let runde = 0; runde < 3; runde++) { const neu = [], kanten = new Map(), mitte = (a, b) => { const k = a < b ? a + "," + b : b + "," + a; if (!kanten.has(k)) { kanten.set(k, punkte.length); punkte.push([(punkte[a][0] + punkte[b][0]) / 2, (punkte[a][1] + punkte[b][1]) / 2]); } return kanten.get(k); };
      for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], x = mitte(a, b), y = mitte(b, c), z = mitte(c, a); neu.push(a, x, z, x, b, y, z, y, c, x, y, z); } idx.length = 0; idx.push(...neu); if (punkte.length > 500 || fein < 14) break; }
    P.length = 0; for (const [x, y] of punkte) { const r = hypot(x, y), w = Math.atan2(y, x + .02), ader = sin(w * 9) * .5 + .5; P.push(x * q, y, .1 * x * x + .025 * ader * min(r * 2, 1) * (zacken || .5)); const n = [-.2 * x * q, 0, 1], l = hypot(...n); N.push(n[0] / l, 0, 1 / l); C.push(...mix(mix(fa, fb, klemme(r / .85)), fc, .55 * glatt(.82, 1, ader) * klemme(r * 2))); }
    if (q < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    return { P, N, I: idx, C };
  }
  const versetzt = (n, [x, y, z], s, [rx, ry]) => { const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0)), new T.Vector3(s, s, s)), v = new T.Vector3(); for (let i = 0; i < n.P.length; i += 3) { v.set(n.P[i], n.P[i + 1], n.P[i + 2]).applyMatrix4(m).toArray(n.P, i); v.set(n.N[i], n.N[i + 1], n.N[i + 2]).transformDirection(m).toArray(n.N, i); } return n; };
  const FEE = [[.18, .42, .72, .62, .82, .36], [.86, .2, .62, .1, .5, .03], [.72, -.02, .72, -.3, .5, -.32], [.3, -.34, .1, -.16, 0, 0]], DRACHE = [[.2, .42, .6, .56, .92, .34], [.78, .26, .74, .14, .76, .02], [.62, .08, .56, .0, .55, -.14], [.42, -.04, .34, -.1, .3, -.22], [.2, -.1, .1, -.06, 0, 0]];

  // Schwinge aus zwei Reihen Federn und Deckfedern (Engels- und Phönixflügel): je Feder ein gewölbtes Blatt, vorn und hinten
  function blattNetz([x, y, z], lang, breit, w, a, b, q) {
    const P = [], N = [], C = [], I = [], n = 5, c = cos(w), s = sin(w), nx = -.22 * q, nl = hypot(nx, 1);
    for (const v of [1, -1]) for (let j = 0; j <= n; j++) for (let i = -1; i <= 1; i++) { const t = j / n, br = breit * (.35 + .65 * sin(min(1, t * 1.5) * PI / 2)) * (t > .75 ? sqrt(max(1 - ((t - .75) / .25) ** 2, 0)) : 1), u = i * br, l = t * lang; P.push(x + (l * c - u * s) * q, y + l * s + u * c, z + .05 * t * t + (i ? 0 : .014) * (1 - t * .5) + (v < 0 ? -.006 : 0)); N.push(nx / nl * v + s * i * -.25 * q, c * i * .25, v / nl); C.push(...mix(i ? mix(a, b, t ** 1.3) : mix(a, "#ffffff", .25), b, i ? 0 : t * .6)); }
    const m = (n + 1) * 3; for (let k = 0; k < 2; k++) for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) { const o = k * m + j * 3 + i, d = [o, o + 3, o + 1, o + 1, o + 3, o + 4]; if ((q < 0) !== !k) d.reverse(); I.push(...d); }
    return { P, N, C, I };
  }
  const schwinge = (a, b, c, g = 1) => [-1, 1].flatMap((q) => { const aus = [], o = { flaum: .5, ohneSchatten: true }, arm = (u) => [.08 + .66 * u * g, 1.62 + .34 * sin(u * 2.1) * g, .02];
    for (let i = 0; i < 9; i++) { const u = i / 8, [x, y, z] = arm(u); aus.push([blattNetz([x * q, y, z], (.46 + .14 * sin(u * 2.6)) * g, .072 * g, -1.62 + 1.28 * u ** 1.4, a, b, q), o]); }
    for (let i = 0; i < 8; i++) { const u = (i + .4) / 8, [x, y, z] = arm(u); aus.push([blattNetz([x * q, y + .01, z + .03], .27 * g, .06 * g, -1.5 + 1.2 * u ** 1.4, c, a, q), o]); }
    aus.push([faden([0, .25, .5, .75, 1].map((u) => { const [x, y, z] = arm(u); return [x * q, y + .015, z + .03]; }), .045 * g, 12, .45), { farbe: c, flaum: .6 }]); return aus; });
  // Bausteine der Begleiter: große Augen wie bei den Figuren, Mund, Bäckchen, Fühler, Flügelpaar
  const blick = (x, y, z, r, iris) => [-1, 1].map((s) => [kugelNetz([s * x, y, z], [r, r * 1.1, r * .8], s, PI, 14), { art: "auge", farbe: iris, flaum: s, ohneSchatten: true }]);
  const mund = (y, z, b, farbe = "#5a2a20") => [faden([-1, -.5, 0, .5, 1].map((t) => [t * b, y + b * .5 * t * t, z + abs(t) * b * .25]), .0075, 8, .5), { farbe, flaum: 0, ohneSchatten: true }];
  const wangen = (x, y, z, farbe) => [-1, 1].map((s) => [kugelNetz([s * x, y, z], [.026, .019, .012], 0, PI, 10), { farbe, flaum: .3, ohneSchatten: true }]);
  const fuehler = (y, z, farbe, g = 1) => [-1, 1].flatMap((s) => [[faden([[s * .035, y, z], [s * .06 * g, y + .08 * g, z - .02], [s * .09 * g, y + .12 * g, z - .05]], .008, 5, .9), { farbe, flaum: 0 }], [E(s * .09 * g, y + .125 * g, z - .05, .019), { farbe, flaum: .4 }]]);
  const fluegelPaar = (a, b, c, g, y, z) => [-1, 1].map((s) => [versetzt(fluegelNetz(FEE, a, b, c, s, 0, 5), [s * .05, y, z], g, [-.5, s * -.35]), { flaum: 0, ohneSchatten: true }]);
  const beidseitig = (n) => [[n, { flaum: .3, ohneSchatten: true }], [{ ...n, N: n.N.map((v) => -v), P: n.P.map((v, i) => v - n.N[i] * .003), I: n.I.flatMap((v, i, a) => i % 3 ? [] : [a[i], a[i + 2], a[i + 1]]) }, { flaum: .3, ohneSchatten: true }]];
  // Gewölbte Fläche ort(u, v) mit Vorder- und Rückseite, d = Dicke
  function flaeche(n, l, ort, d) {
    const P = [], N = [], I = [], e = .01; for (const s of [1, -1]) for (let j = 0; j <= l; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / l, w = max(v, .02), p = ort(u, v), a = ort(u + e, w), b = ort(u - e, w), c = ort(u, w + e), f = ort(u, w - e), x = a.map((q, k) => q - b[k]), y = c.map((q, k) => q - f[k]), m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], g = hypot(...m) || 1; P.push(...p.map((q, k) => q + m[k] / g * s * d / 2)); N.push(...m.map((q) => q / g * s)); }
    const m = (n + 1) * (l + 1); for (let s = 0; s < 2; s++) for (let j = 0; j < l; j++) for (let i = 0; i < n; i++) { const a = s * m + j * (n + 1) + i, b = a + 1, c = a + n + 1, q = c + 1; if (s) I.push(a, c, b, b, c, q); else I.push(a, b, c, b, q, c); }
    return { P, N, I };
  }

  // Preise in Sternen. platz: pro Platz trägt die Figur nur ein Teil; kopf/gesicht/ohr sitzen am Kopf, hals am Hals, ruecken am Körper.
  const A = (name, preis, platz, liste, liegend) => ({ name, preis, platz, liegend, liste });
  // Begleiter und Laufspuren sitzen nicht an der Figur: „frei“, bewegt von laden-extras.js. starr: Flügelteil schlägt nicht (Ufokuppel)
  const B = (name, preis, liste, fluegel, starr) => ({ name, preis, platz: "begleiter", frei: true, liste, fluegel, starr });
  const L = (name, preis, spur) => ({ name, preis, platz: "spur", frei: true, spur });
  const AUSSTATTUNG = {
    blume: A("Blume am Ohr", 150, "ohr", () => ({ stoff: [...kreis(6, (w) => [E(.2 + cos(w) * .056, .17 + sin(w) * .056, .02, .042, .034, .02, w), { farbe: "#ff6b9a" }]), [E(.2, .17, .005, .033, .033, .024), { farbe: "#ffd23f" }]] })),
    schleife: A("Haarschleife", 200, "ohr", () => ({ stoff: [...[-1, 1].map((s) => [V(.02, S([-.13, .21, .01], [-.13 + s * .1, .212, .01], .016, .05), E(-.13 + s * .1, .212, .01, .04, .062, .036)), { farbe: "#ff6fae" }]), [E(-.13, .212, .002, .032, .036, .03), { farbe: "#ff9cc8" }]] })),
    muetze: A("Bommelmütze", 250, "kopf", () => ({ stoff: [[abUnten(E(0, .13, .02, .178, .25, .178), .13), { farbe: (x, y) => mix(ROT, WEISS, glatt(.012, .006, abs(y - .245) - .012)), scharf: .007, art: "strick", flaum: .7, fein: .85 }], [ring(0, .145, .02, .165, .043), { farbe: WEISS, flaum: 1, fein: .85 }], [E(0, .42, .02, .072), { farbe: WEISS, flaum: 1, fein: .8 }]] })),
    fliege: A("Fliege", 300, "hals", () => ({ stoff: [...[-1, 1].map((s) => [V(.03, S([0, .14, -.27], [s * .1, .175, -.27], .022, .034), S([0, .14, -.27], [s * .1, .105, -.27], .022, .034)), { farbe: ROT }]), [E(0, .14, -.285, .03, .034, .026), { farbe: "#ff7078" }]] })),
    brille: A("Sonnenbrille", 300, "gesicht", () => ({ stoff: [...[-1, 1].map((s) => [E(s * .098, .055, -.155, .080, .064, .028), { farbe: (x, y) => mix("#ff7a3a", "#2b2140", glatt(-.01, .085, y)), art: "glanz", flaum: 0 }]), ...[-1, 1].map((s) => [faden(Array.from({ length: 13 }, (_, i) => [s * .098 + cos(i / 12 * PI * 2) * .083, .055 + sin(i / 12 * PI * 2) * .067, -.156]), .0125, 24, 1), { farbe: "#1c1830", flaum: 0 }]), ...[-1, 1].map((s) => [faden([[s * .17, .08, -.14], [s * .19, .08, -.03], [s * .185, .06, .06]], .009, 6, .9), { farbe: "#1c1830", flaum: 0 }]), [faden([[-.05, .075, -.17], [0, .088, -.178], [.05, .075, -.17]], .011, 5, .9), { farbe: "#1c1830", flaum: 0 }]] })),
    kappe: A("Basecap", 350, "kopf", () => ({ stoff: [[abUnten(E(0, .1, .02, .182, .19, .185), .1), { farbe: (x, y, z) => mix("#2f7fe8", WEISS, glatt(.0, -.03, z + .06) * glatt(.075, .06, hypot(x, y - .19))), fein: .85 }], [form([-.17, .07, -.37], [.17, .24, -.05], (x, y, z) => { const q = E(0, 0, -.14, .145, .5, .2).f(x, 0, z); return hypot(max(q, 0), max(abs(y - .15 + x * x * 1.3 + (z + .16) * .25) - .006, 0)) - .012 + min(max(q, abs(y - .15 + x * x * 1.3 + (z + .16) * .25) - .006), 0); }), { farbe: "#1b5cc0", fein: .45 }], [E(0, .29, .02, .024, .016, .024), { farbe: WEISS }]] })),
    schal: A("Ringelschal", 400, "hals", () => { const S1 = (x, y, z) => mix(WEISS, ROT, glatt(-.15, .15, sin(Math.atan2(x, -z - .1) * 10))); return { stoff: [[ring(0, .12, -.1, .195, .062, .25), { farbe: S1, scharf: .008, art: "strick", flaum: .8, fein: .9 }], [kette(.03, [.08, .1, -.3, .05], [.1, -.03, -.33, .05], [.12, -.17, -.315, .055]), { farbe: (x, y) => mix(WEISS, ROT, glatt(-.15, .15, sin(y * 55))), scharf: .008, flaum: .8, fein: .85 }]] }; }),
    partyhut: A("Partyhut", 500, "kopf", () => ({ stoff: [[form([-.12, .1, -.12], [.2, .52, .16], (x, y, z) => S([0, .13, .02], [.075, .45, .02], .125, .012).f(x, y, z)), { farbe: (x, y, z) => { const t = (y * 11 - x * 1.4 + 8) % 4, f = ["#ff5f8f", "#ffd23f", "#43c2f5", "#6fd36b"]; return f[Math.floor(t) % 4]; }, scharf: .006, fein: .6, flaum: .2 }], [ring(0, .125, .02, .125, .022), { farbe: "#fff0a8", flaum: 1 }], [E(.082, .475, .02, .05), { farbe: "#ffd23f", flaum: 1 }]] })),
    herzbrille: A("Herzbrille", 600, "gesicht", () => ({ stoff: [...[-1, 1].map((s) => [herz(s * .098, .058, -.165, .085), { farbe: (x, y) => mix("#ff3f7f", "#ffa8cc", glatt(.0, .12, y)), art: "glanz", flaum: 0, fein: .5 }]), ...[-1, 1].map((s) => [faden([[s * .17, .08, -.155], [s * .19, .08, -.03], [s * .185, .06, .06]], .009, 6, .9), { farbe: "#ff3f7f", flaum: 0 }]), [faden([[-.04, .07, -.17], [0, .08, -.175], [.04, .07, -.17]], .011, 5, .9), { farbe: "#ff3f7f", flaum: 0 }]] })),
    kopfhoerer: A("Kopfhörer", 650, "ohr", () => ({ stoff: [[faden(Array.from({ length: 9 }, (_, i) => { const w = i / 8 * PI; return [cos(w) * .2, .07 + sin(w) * .2, .02]; }), .02, 24, 1), { farbe: "#343a5c", flaum: 0 }], ...[-1, 1].map((s) => [E(s * .2, .05, .02, .036, .075, .075), { farbe: ROT, art: "glanz", flaum: 0 }]), ...[-1, 1].map((s) => [E(s * .178, .05, .02, .036, .08, .08), { farbe: "#343a5c", flaum: .6 }])] })),
    rucksack: A("Rucksack", 700, "ruecken", () => ({ stoff: [[V(.06, kasten(0, 1.62, .18, .2, .16, .24, .1), E(0, 1.7, .16, .19, .1, .2)), { farbe: "#ff9430" }], [kasten(0, 1.76, .23, .14, .06, .12, .05), { farbe: "#2f7fe8" }], [kasten(0, 1.8, -.03, .16, .035, .05, .03), { farbe: "#e2741a" }], [E(0, 1.825, .23, .022), { farbe: GOLD }], ...[-1, 1].map((s) => [faden([[s * .16, 1.6, -.05], [s * .27, 1.42, -.1], [s * .3, 1.2, 0], [s * .27, 1.35, .2], [s * .17, 1.55, .35]], .028, 12, .9), { farbe: "#2f7fe8" }])] }), true),
    medaille: A("Goldmedaille", 800, "hals", () => ({ stoff: [[ring(0, .1, -.12, .165, .02, .3), { farbe: "#2f7fe8", flaum: .2, fein: .5 }], [S([.05, .07, -.32], [.02, .02, -.365], .02), { farbe: "#2f7fe8", flaum: .2 }], [S([-.05, .07, -.32], [-.02, .02, -.365], .02), { farbe: ROT, flaum: .2 }]], metall: [[E(0, -.03, -.375, .085, .085, .02), { farbe: GOLD }], [sternForm(0, -.03, -.396, .062, .016), { farbe: "#fff0b0", fein: .45 }]] })),
    zauberhut: A("Zauberhut", 900, "kopf", () => ({ stoff: [[scheibe(0, .148, .02, .285, .016, .014), { farbe: "#5a35b0" }], [abUnten(kette(.05, [0, .13, .02, .165], [0, .32, .03, .105], [.02, .5, .05, .06], [.09, .63, .07, .022]), .14), { farbe: (x, y) => mix("#6a3fd0", "#a06cf0", glatt(.15, .6, y)), fein: .85 }], [ring(0, .172, .02, .163, .02), { farbe: "#ffb52e", flaum: .2 }]], metall: [[sternForm(.06, .29, -.105, .055, .02), { farbe: GOLD, fein: .45 }], [sternForm(-.04, .41, -.055, .045, .02), { farbe: GOLD, fein: .45 }], [E(.09, .64, .07, .032), { farbe: GOLD }]] })),
    umhang: A("Heldenumhang", 1200, "ruecken", () => {     // weit ausgestelltes Tuch über dem Rücken, am Saum gewellt
      const n = 26, l = 11, P = [], N = [], I = [], C = [], ort = (u, v) => { const weit = .30 + .30 * v ** .8, w = u * (1.25 + .15 * v), f = cos(u * 14.5) * (.012 + .05 * v) , R = weit + f; return [sin(w) * R, 1.545 - .33 + cos(w) * R * .62 + .10 * v * v, -.33 + v * 1.10 - .05 * abs(u) * v]; };
      for (const s of [1, -1]) for (let j = 0; j <= l; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / l, p = ort(u, v), a = ort(u + .01, v), b = ort(u, v + .01), x = [0, 1, 2].map((k) => a[k] - p[k]), y = [0, 1, 2].map((k) => b[k] - p[k]), c = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], g = hypot(...c) || 1, o = (c[1] > 0 ? 1 : -1) * s / g, falte = .5 + .5 * cos(u * 14.5);
        P.push(...p.map((q, k) => q - (s < 0 ? c[k] * (c[1] > 0 ? 1 : -1) / g * .014 : 0))); N.push(...c.map((q) => q * o)); C.push(...(j === l || j === l - 1 && s > 0 ? mix("#f2a21e", "#ffd45a", falte) : mix(s > 0 ? mix("#8a1030", "#ef3040", falte) : "#ffb52e", s > 0 ? mix("#64102e", "#cf2038", falte) : "#c85a1a", v))); }
      const m = (n + 1) * (l + 1); for (let s = 0; s < 2; s++) for (let j = 0; j < l; j++) for (let i = 0; i < n; i++) { const a = s * m + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (s) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
      return { stoff: [[{ P, N, I, C }, { flaum: 0, ohneSchatten: true }], [faden([[-.29, 1.33, -.31], [-.2, 1.47, -.335], [0, 1.53, -.34], [.2, 1.47, -.335], [.29, 1.33, -.31]], .042, 14, .8), { farbe: "#ffcf4a", flaum: .3 }]], metall: [[E(0, 1.55, -.34, .05, .05, .03), { farbe: GOLD }]] }; }, true),
    fluegel: A("Feenflügel", 1500, "ruecken", () => ({ feder: [-1, 1].map((s) => [versetzt(fluegelNetz(FEE, "#ff86d2", "#5f8cff", "#ffe0ff", s), [s * .1, 1.6, -.02], 1.45, [-.2, s * -.5]), { flaum: 0, ohneSchatten: true }]) })),
    krone: A("Goldkrone", 2000, "kopf", () => ({ metall: [[form([-.17, .13, -.15], [.17, .36, .19], (x, y, z) => { const w = Math.atan2(x, z - .02), h = .235 + .085 * abs(cos(w * 3)) ** 1.6; return hypot(max(abs(hypot(x, z - .02) - .145 - (y - .16) * .12) - .008, 0), max(abs(y - (h + .15) / 2) - (h - .15) / 2, 0)) - .012; }), { farbe: GOLD, fein: .45 }], ...kreis(6, (w) => [E(sin(w) * .17, .325, .02 + cos(w) * .17, .022), { farbe: "#fff0b0" }])], stoff: kreis(6, (w, i) => [E(sin(w) * .158, .195, .02 + cos(w) * .158, .022, .026, .022), { farbe: ["#ff3f6a", "#3fb0ff", "#4fd68a"][i % 3], art: "glanz", flaum: 0 }]) })),
    sternspange: A("Sternspange", 520, "ohr", () => ({ metall: [[sternForm(-.17, .2, .0, .095, .03), { farbe: GOLD, fein: .55 }]] })),
    krawatte: A("Krawatte", 650, "hals", () => ({ stoff: [[E(0, .13, -.285, .042, .034, .026), { farbe: "#a06cf0" }], [form([-.08, -.2, -.36], [.08, .12, -.26], (x, y, z) => { const t = klemme((.1 - y) / .24), b = .022 + .04 * t; return (hypot(max(abs(x) - b * (y < -.12 ? max(1 + (y + .12) * 11, 0) : 1), 0), max(abs(z + .295 + .03 * t) - .008, 0), max(y - .1, -.205 - y, 0)) - .01) * .8; }), { farbe: (x, y) => mix("#6a3fd0", "#ffcf4a", glatt(-.1, .2, sin((x + y) * 95) - .55)), scharf: .006 }]] })),
    perlenkette: A("Perlenkette", 780, "hals", () => ({ stoff: kreis(20, (w) => [E(cos(w) * .18, .11 - sin(w) * .18 * .247, -.1 + sin(w) * .18 * .969, .032), { farbe: "#fff4ea", art: "glanz", flaum: .5, fein: .9 }]) })),
    heldenmaske: A("Heldenmaske", 850, "gesicht", () => ({ stoff: [[ohne(V(.03, E(.092, .062, -.15, .118, .082, .045, .2), E(-.092, .062, -.15, .118, .082, .045, -.2)), form([-1, -1, -1], [1, 1, 1], (x, y) => hypot((abs(x) - .092) / 1.25, y - .058) - .046), .014), { farbe: (x, y) => mix("#b8182e", "#ff4a48", glatt(.0, .12, y)), fein: .42 }], spange(ROT)] })),
    taucherbrille: A("Taucherbrille", 910, "gesicht", () => ({ stoff: [[kasten(0, .06, -.145, .16, .078, .04, .04), { farbe: "#ff9430" }], [kasten(0, .06, -.168, .132, .054, .03, .026), { farbe: (x, y) => mix("#0f9fc0", "#aef4ff", k01(x * 2.5 + y * 6)), art: "glanz", flaum: 0 }], spange("#343a5c")] })),
    blumenkranz: A("Blumenkranz", 1040, "kopf", () => ({ stoff: [[ring(0, .16, .02, .165, .02), { farbe: "#4fae4a" }], ...kreis(9, (w, i) => [V(.012, ...kreis(5, (a) => E(cos(w) * .172 + cos(a) * .027 * -sin(w), .18 + sin(a) * .027, .02 + sin(w) * .172 + cos(a) * .027 * cos(w), .023))), { farbe: ["#ff6b9a", "#ffd23f", WEISS, "#a06cf0"][i % 4] }]), ...kreis(9, (w, i) => [E(cos(w) * .196, .18, .02 + sin(w) * .196, .016), { farbe: i % 4 === 1 ? "#ff8a3d" : "#ffd23f" }])] })),
    cowboyhut: A("Cowboyhut", 1170, "kopf", () => ({ stoff: [[form([-.36, .1, -.3], [.36, .3, .34], (x, y, z) => { const q = E(0, 0, .02, .33, .5, .29).f(x, 0, z), Y = y - .15 - .95 * max(abs(x) - .14, 0) ** 1.35 - .35 * max(-z - .12, 0); return (hypot(max(q, 0), max(abs(Y) - .008, 0)) - .014 + min(max(q, abs(Y) - .008), 0)) * .7; }), { farbe: "#a8703c", fein: .55 }], [ohne(abUnten(V(.04, E(0, .2, .02, .165, .16, .16), E(0, .3, .02, .12, .07, .125)), .14), S([0, .385, -.1], [0, .385, .14], .045), .03), { farbe: "#b87c44", fein: .8 }], [ring(0, .205, .02, .162, .02), { farbe: "#5a3018", flaum: .2 }]], metall: [[sternForm(0, .2, -.178, .046, .016), { farbe: GOLD, fein: .45 }]] })),
    wikingerhelm: A("Wikingerhelm", 1560, "kopf", () => ({ metall: [[abUnten(E(0, .12, .02, .182, .195, .185), .12), { farbe: "#c6d2e2", fein: .85 }], ...kreis(8, (w) => [E(cos(w) * .192, .145, .02 + sin(w) * .192, .015), { farbe: GOLD }])], stoff: [[ring(0, .14, .02, .176, .026), { farbe: "#a8703c", flaum: .2 }], ...[-1, 1].map((s) => [kette(.03, [s * .165, .19, .02, .05], [s * .25, .22, .02, .042], [s * .3, .31, .02, .028], [s * .295, .4, .02, .01]), { farbe: (x, y) => mix("#e8cf9a", "#fffdf2", glatt(.2, .38, y)), flaum: .3 }])] })),
    jetpack: A("Jetpack", 1950, "ruecken", () => ({ metall: [-1, 1].map((s) => [S([s * .115, 1.66, .02], [s * .115, 1.66, .34], .1, .096), { farbe: "#d2dcea", fein: .8 }]), stoff: [[kasten(0, 1.62, .18, .07, .07, .15, .03), { farbe: ROT }], ...[-1, 1].map((s) => [E(s * .115, 1.66, -.03, .1, .1, .1), { farbe: ROT, art: "glanz", flaum: 0 }]), ...[-1, 1].map((s) => [S([s * .115, 1.66, .4], [s * .115, 1.66, .45], .05, .075), { farbe: "#343a5c", flaum: 0 }])], leucht: [-1, 1].map((s) => [S([s * .115, 1.66, .49], [s * .115, 1.66, .74], .062, .008), { farbe: (x, y, z) => mix("#fff2a0", "#ff7a1a", glatt(.5, .7, z)), ohneSchatten: true }]) }), true),
    drachenfluegel: A("Drachenflügel", 2600, "ruecken", () => ({ stoff: [-1, 1].flatMap((s) => { const n = versetzt(fluegelNetz(DRACHE, "#1f9a5a", "#7fe06a", "#d8ff8a", s, 1.4), [s * .12, 1.62, .0], 1.75, [-.15, s * -.45]), h = { ...n, N: n.N.map((v) => -v), P: n.P.map((v, i) => v - n.N[i] * .006), I: n.I.flatMap((v, i, a) => i % 3 ? [] : [a[i], a[i + 2], a[i + 1]]) }; return [[n, { flaum: .3, ohneSchatten: true }], [h, { flaum: .3, ohneSchatten: true }], [versetzt(faden([[0, 0, 0], [s * .3, .33, .02], [s * .62, .42, .05], [s * .92, .34, .09]], .026, 12, .4), [s * .12, 1.62, .0], 1.75, [-.15, s * -.45]), { farbe: "#157a48" }]]; }) })),
    // ---------- Zweite Lieferung (27.12.2026) ----------
    halstuch: A("Halstuch", 350, "hals", () => { const f = (x, y, z) => { const a = ((x + 2) * 15) % 1 - .5, b = ((y + 2) * 15 + (Math.floor((x + 2) * 15) % 2) * .5) % 1 - .5; return hypot(a, b) < .2 ? WEISS : "#1fa39a"; }; return { stoff: [[ring(0, .12, -.1, .188, .042, .25), { farbe: "#178a84", flaum: .5 }], [form([-.2, -.16, -.4], [.2, .18, -.24], (x, y, z) => { const t = klemme((.155 - y) / .29), b = .17 * (1 - t) + .012, tief = -.296 - .055 * (1 - (x / .19) ** 2) * (1 - t * .4); return (hypot(max(abs(x) - b, 0), max(abs(z - tief) - .008, 0), max(y - .155, -.13 - y, 0)) - .013) * .75; }), { farbe: f, scharf: .006, flaum: .4, fein: .55 }]] }; }),
    glocke: A("Bimmelglocke", 450, "hals", () => ({ stoff: [[ring(0, .1, -.1, .186, .03, .28), { farbe: "#e2403a", flaum: .3 }], [S([0, .145, -.285], [0, .05, -.345], .024, .02), { farbe: "#e2403a", flaum: .3 }], [E(0, -.115, -.345, .026, .026, .026), { farbe: "#5a3018", art: "glanz", flaum: 0 }]], metall: [[form([-.09, -.12, -.44], [.09, .06, -.25], (x, y, z) => { const r = hypot(x, z + .345), t = klemme((.03 - y) / .13), R = .042 + .036 * t * t; return max(r - R, y - .03 - .03 * (1 - (r / .05) ** 2), -.1 - y) * .8 - .006; }), { farbe: GOLD, fein: .5 }], [ring(0, -.092, -.345, .074, .012), { farbe: "#fff0b0", fein: .5 }]] })),
    blumenkette: A("Blumenkette", 560, "hals", () => { const ort = (w, r = .19) => [cos(w) * r, .1 - sin(w) * r * .3, -.1 + sin(w) * r * .96]; return { stoff: kreis(13, (w, i) => { const [x, y, z] = ort(w), c = ["#ff5f8f", "#ffd23f", WEISS, "#ff8a3d"][i % 4]; return [[V(.012, ...kreis(5, (a) => E(x + cos(a) * .03 * -sin(w), y + sin(a) * .03, z + cos(a) * .03 * cos(w), .027))), { farbe: c }], [E(...ort(w, .216), .017), { farbe: c === "#ffd23f" ? "#ff8a3d" : "#ffd23f" }]]; }).flat() }; }),
    sternbrille: A("Sternenbrille", 750, "gesicht", () => ({ stoff: [...[-1, 1].flatMap((s) => [[sternForm(s * .1, .058, -.158, .108, .02), { farbe: "#ffc51f", fein: .5, flaum: 0, art: "glanz" }], [sternForm(s * .1, .058, -.178, .074, .016), { farbe: (x, y) => mix("#ff4f9a", "#7a5cff", glatt(.0, .11, y)), fein: .45, flaum: 0, art: "glanz" }]]), ...[-1, 1].map((s) => [faden([[s * .18, .08, -.15], [s * .195, .08, -.03], [s * .185, .06, .06]], .009, 6, .9), { farbe: "#ffc51f", flaum: 0 }])] })),
    falter: A("Schmetterling", 880, "ohr", () => ({ stoff: [...[-1, 1].flatMap((s) => beidseitig(versetzt(fluegelNetz(FEE, "#ffd23f", "#ff4f8a", "#8f4bff", s, 0, 5), [-.175 + s * .008, .2, -.1], .25, [-.3, s * -.5]))), [S([-.175, .15, -.105], [-.175, .26, -.095], .012, .017), { farbe: "#3a2450", flaum: 0 }], ...[-1, 1].map((s) => [faden([[-.175, .26, -.1], [-.175 + s * .02, .3, -.11], [-.175 + s * .045, .32, -.105]], .006, 5, .6), { farbe: "#3a2450", flaum: 0 }])] })),
    piratenhut: A("Piratenhut", 1400, "kopf", () => { const ort = (s, w, v) => { const x = .36 * cos(w) * v; return [x, .135 + .26 * sin(w) * v, .02 + s * (.18 - .3 * x * x + .03 * sin(w) * v)]; };
      return { stoff: [[abUnten(E(0, .16, .02, .172, .19, .172), .125), { farbe: "#2b2850", flaum: .3, fein: 1 }], ...[-1, 1].flatMap((s) => [[flaeche(14, 4, (u, v) => ort(s, u * PI, v), .012), { farbe: "#35315f", flaum: .3, ohneSchatten: true }], [faden(Array.from({ length: 15 }, (_, i) => ort(s, i / 14 * PI, 1)), .024, 26, .8), { farbe: GOLD, flaum: .3, ohneSchatten: true }]]), [faden([ort(-1, 0, 1), ort(-1, 0, .5), ort(-1, 0, .1), ort(-1, PI, .5), ort(-1, PI, 1)], .02, 14, .8), { farbe: GOLD, flaum: .3, ohneSchatten: true }], [kugelNetz([0, .278, -.18], [.058, .05, .026], 0, PI, 14), { farbe: WEISS, flaum: .2, ohneSchatten: true }], [kugelNetz([0, .234, -.18], [.034, .03, .02], 0, PI, 10), { farbe: WEISS, flaum: .2, ohneSchatten: true }], ...[-1, 1].map((s) => [kugelNetz([s * .022, .274, -.2], [.014, .017, .009], 0, PI, 8), { farbe: "#35315f", flaum: 0, ohneSchatten: true }])] }; }),
    einhorn: A("Einhorn-Reif", 2400, "kopf", () => ({ stoff: [[faden(Array.from({ length: 9 }, (_, i) => { const w = i / 8 * PI; return [cos(w) * .19, .06 + sin(w) * .185, .0]; }), .018, 24, 1), { farbe: "#ff8ec6", flaum: .2 }], ...[["#ff7ab8", -.1, .2, .05], ["#8f7bff", .1, .2, .05], ["#54cfc0", -.055, .235, .046], ["#ffd23f", .055, .235, .046]].map(([f, x, y, r]) => [V(.012, ...kreis(5, (a) => E(x + cos(a) * r * .66, y + sin(a) * r * .66, -.03 - abs(x) * -.2, r * .56, r * .56, r * .4))), { farbe: f }]), ...[[-.1, .2], [.1, .2], [-.055, .235], [.055, .235]].map(([x, y]) => [kugelNetz([x, y, -.056 + abs(x) * .2], [.017, .017, .012], 0, PI, 8), { farbe: "#fff3c4", flaum: .3, ohneSchatten: true }])], metall: [[form([-.06, .22, -.16], [.06, .58, .06], (x, y, z) => { const t = klemme((y - .23) / .33), a = Math.atan2(z + .01 + t * .1, x); return (hypot(x, z + .01 + t * .1) - .05 * (1 - t) - .006 - .006 * (1 - t) * sin(a + t * 26)) * .75 + max(y - .56, .23 - y, 0); }), { farbe: (x, y) => mix("#ffd36a", "#fff6da", glatt(.24, .5, y)), fein: .4 }]] })),
    ballons: A("Luftballons", 1000, "ruecken", () => { const B = [[-.27, 2.06, .2, "#ff4f6e"], [.27, 2.0, .22, "#2f9bf0"], [0, 2.18, .3, "#ffc62e"]]; return { stoff: B.flatMap(([x, y, z, f]) => [[V(.03, E(x, y, z, .135, .155, .135), E(x, y - .15, z, .03, .04, .03)), { farbe: f, art: "glanz", flaum: .5, fein: 1 }], [faden([[x, y - .17, z], [x * .7, y - .33, z - .02], [x * .1, 1.5, .14]], .007, 8, 1), { farbe: WEISS, flaum: 0, ohneSchatten: true }]]).concat([[V(.02, ...[-1, 1].map((s) => S([0, 1.5, .14], [s * .07, 1.52, .15], .015, .035))), { farbe: "#ff4f6e" }]]) }; }),
    gitarre: A("Gitarre", 1500, "ruecken", () => { const w = -.6, c = cos(w), s = sin(w), D = (x, y) => [x * c - y * s, 1.42 + x * s + y * c], K = (x, y, z, r, d) => { const [a, b] = D(x, y); return form([a - r - .02, b - r - .02, z - d - .02], [a + r + .02, b + r + .02, z + d + .02], (X, Y, Z) => { const q = hypot(X - a, Y - b) - r + .02, t = abs(Z - z) - d + .02; return hypot(max(q, 0), max(t, 0)) + min(max(q, t), 0) - .02; }); }, stab = (y0, y1, r, z, x = 0) => S([...D(x, y0), z], [...D(x, y1), z], r); return { stoff: [[V(.05, K(0, -.16, .2, .2, .055), K(0, .1, .2, .15, .055)), { farbe: (x, y, z) => { const u = (x) * c + (y - 1.42) * s, v = -(x) * s + (y - 1.42) * c; return z < .235 ? "#9a4a1c" : hypot(u, v + .02) < .062 ? "#3a1c10" : mix("#ffb648", "#d9691e", glatt(.09, .22, hypot(u, (v + .05) * .72))); }, scharf: .01, art: "glanz", flaum: .1, fein: .75 }], [stab(.2, .56, .03, .23), { farbe: "#5a3018", flaum: 0 }], [stab(.57, .68, .045, .23), { farbe: "#3a1c10", flaum: 0 }], [S([...D(-.06, -.2), .262], [...D(.06, -.2), .262], .013), { farbe: "#3a1c10", flaum: 0 }], ...[-.018, 0, .018].map((x) => [faden([[...D(x, -.2), .275], [...D(x, .2), .27], [...D(x, .6), .275]], .004, 2, 1), { farbe: "#fff4d8", flaum: 0, ohneSchatten: true }]), ...[-1, 1].flatMap((q) => [.6, .66].map((y) => [E(...D(q * .062, y), .23, .016), { farbe: GOLD, art: "glanz", flaum: 0 }]))] }; }),
    engelsfluegel: A("Engelsflügel", 1800, "ruecken", () => ({ stoff: schwinge("#ffffff", "#cfe0ff", "#fff2c8") })),
    phoenix: A("Phönixflügel", 6000, "ruecken", () => ({ stoff: schwinge("#ffb21e", "#d0120c", "#ff6410", 1.18), leucht: [-1, 1].flatMap((s) => [.0, .33, .66, 1].map((u) => [E(s * (.2 + .62 * u), 1.72 + .3 * sin(u * 2.2), .05 + .03 * u, .03 - .008 * u), { farbe: "#ffe27a", ohneSchatten: true }])) })),
    // Begleiter schweben neben der Figur (bewegt in laden-extras.js), Mitte im Ursprung, Blick nach -z. fluegel schlagen
    b_kueken: B("Küken Pieps", 900, () => ({ stoff: [[V(.07, E(0, -.05, .01, .185, .165, .185), E(0, .11, -.02, .145, .14, .14)), { farbe: (x, y, z) => mix("#ffb91e", "#ffe36a", glatt(-.18, .14, y)), flaum: 1 }], [V(.012, S([-.035, .1, -.15], [0, .095, -.215], .022, .01), S([.035, .1, -.15], [0, .095, -.215], .022, .01)), { farbe: "#ff7f1e", flaum: .1, fein: .5 }], ...[-1, 1].map((s) => [E(s * .18, -.03, .02, .04, .09, .08, s * .5), { farbe: "#ffc02a", flaum: 1, fein: .7 }]), ...[-1, 1].map((s) => [S([s * .06, -.2, 0], [s * .065, -.225, -.05], .02, .026), { farbe: "#ff7f1e", flaum: .1 }]), ...[-1, 0, 1].map((s) => [faden([[s * .008, .235, -.02], [s * .03, .29, -.01], [s * .06, .315 - abs(s) * .02, .01]], .016, 5, .5), { farbe: "#ffd03a", flaum: .6 }]), ...blick(.062, .135, -.128, .046, "#4a2a14")] })),
    b_hummel: B("Hummel Brumm", 1200, () => ({ stoff: [[E(0, -.01, .04, .185, .17, .22), { farbe: (x, y, z) => sin((z - .02) * 34) > .15 ? "#4a2c1c" : "#ffc52a", scharf: .016, flaum: 1, fein: 1 }], [E(0, .03, -.15, .135, .13, .11), { farbe: "#ffd65a", flaum: 1 }], ...blick(.062, .06, -.225, .048, "#5a3216"), ...fuehler(.13, -.17, "#4a2c1c"), mund(-.012, -.262, .03), ...wangen(.1, .0, -.225, "#ff9a7a")] }), () => ({ feder: fluegelPaar("#dff4ff", "#9fd4ff", "#ffffff", .36, .13, .02) })),
    b_wolke: B("Wölkchen", 1500, () => ({ stoff: [[V(.07, E(0, -.02, 0, .2, .15, .15), E(-.17, -.05, .01, .12, .1, .11), E(.18, -.05, .01, .11, .095, .1), E(-.07, .09, .01, .13, .12, .12), E(.09, .07, .02, .11, .1, .1)), { farbe: (x, y) => mix("#b4cdf5", "#ffffff", glatt(-.15, .06, y)), flaum: .8, fein: 1 }], ...blick(.07, .02, -.148, .046, "#2f5fb0"), mund(-.055, -.16, .035), ...wangen(.13, -.035, -.142, "#ff9ab8")] })),
    b_kaefer: B("Käfer Punkt", 1700, () => ({ stoff: [[E(0, .0, .05, .19, .165, .2), { farbe: (x, y) => mix("#8a1630", "#f2323a", glatt(-.12, -.02, y)), art: "glanz", flaum: .5, fein: 1 }], ...[[.5, .95], [1.05, .75], [.75, 1.75], [.35, 2.35], [1.15, 2.3]].flatMap(([a, b]) => [-1, 1].map((s) => { const n = [s * sin(a), cos(a) * sin(b), -cos(b) * cos(a)], l = hypot(...n); return [kugelNetz([.18 * n[0] / l, .155 * n[1] / l, .05 + .19 * n[2] / l], [.034, .03, .034], 0, PI, 10), { farbe: "#33203a", flaum: 0, art: "glanz", ohneSchatten: true }]; })), [faden([[0, .1, -.1], [0, .158, 0], [0, .166, .06], [0, .13, .18], [0, .05, .245]], .009, 10, .8), { farbe: "#33203a", flaum: 0, ohneSchatten: true }], [E(0, .02, -.14, .125, .12, .1), { farbe: "#43294e", flaum: .5, fein: 1 }], ...blick(.058, .05, -.208, .05, "#7a4a1e"), ...fuehler(.12, -.16, "#43294e"), mund(-.025, -.244, .03, "#ffb0a0")] }), () => ({ feder: fluegelPaar("#ffe0e6", "#ff9ab0", "#ffffff", .34, .14, .06) })),
    b_geist: B("Gespenst Huhu", 2000, () => ({ stoff: [[form([-.25, -.34, -.25], [.25, .27, .25], (x, y, z) => { const w = Math.atan2(z, x), R = .165 + .05 * glatt(-.02, -.26, y) + .014 * sin(w * 6) * glatt(-.02, -.24, y), oben = hypot(x, max(y - .06, 0), z) - R; return max(oben, -.225 - .03 * sin(w * 6 + 1) * glatt(.02, .12, hypot(x, z)) - y) * .7 - .012; }), { farbe: (x, y) => mix("#bba6f5", "#ffffff", glatt(-.26, .08, y)), flaum: .9, fein: .9 }], ...[-1, 1].map((s) => [E(s * .19, -.02, -.05, .05, .036, .04, s * .6), { farbe: "#f4efff", flaum: .9 }]), ...blick(.066, .075, -.158, .052, "#6a48c8"), [E(0, -.03, -.172, .026, .032, .016), { farbe: "#7a3a68", flaum: 0 }], ...wangen(.115, .01, -.145, "#ffa0c4")] })),
    b_ufo: B("Ufo Blip", 2800, () => ({ metall: [[scheibe(0, -.07, 0, .27, .045, .04), { farbe: "#cfdaf0", fein: 1 }], [ring(0, -.022, 0, .15, .026), { farbe: GOLD, fein: .8 }]], stoff: [[V(.04, E(0, .07, 0, .115, .11, .105), E(0, -.02, 0, .08, .05, .08)), { farbe: "#86df5a", flaum: .5 }], ...blick(.05, .095, -.088, .042, "#3a2a6a"), mund(.035, -.106, .026), ...wangen(.082, .055, -.082, "#ff9a7a"), ...fuehler(.16, 0, "#4fb030", .9), ...kreis(8, (w) => [kugelNetz([cos(w) * .262, -.07, sin(w) * .262], [.022, .022, .022], 0, PI, 8), { farbe: ["#ff5f8f", "#ffd23f"][Math.round(w / PI * 4) % 2], art: "glanz", flaum: 1, ohneSchatten: true }])] })),
    b_drache: B("Drache Funki", 4000, () => ({ stoff: [[V(.06, E(0, -.07, .04, .13, .14, .13), E(0, .12, -.04, .13, .12, .12), E(0, .075, -.15, .075, .058, .07)), { farbe: (x, y, z) => mix("#ff7a4a", "#ffe0a0", glatt(-.02, -.08, z + abs(x) * .9) * glatt(.03, -.02, y)), flaum: .7, fein: .85 }], [kette(.03, [0, -.13, .12, .07], [0, -.17, .24, .045], [.04, -.12, .34, .026], [.06, -.05, .37, .01]), { farbe: "#ff6a3e", flaum: .7 }], [sternForm(.065, -.02, .375, .05, .016), { farbe: "#ffd23f", fein: .5 }], ...[-1, 1].map((s) => [faden([[s * .06, .19, -.01], [s * .085, .26, .0], [s * .1, .32, .04]], .028, 6, .35), { farbe: "#ffe9b8", flaum: .1 }]), ...[[.26, .0], [.16, .1], [.02, .16]].map(([y, z]) => [faden([[0, y - .03, z], [0, y + .01, z + .01], [0, y + .05, z + .035]], .034, 5, .3), { farbe: "#ffd23f" }]), ...[-1, 1].flatMap((s) => [[S([s * .1, -.05, -.06], [s * .13, -.09, -.13], .03, .034), { farbe: "#ff6a3e" }], [S([s * .075, -.18, .02], [s * .08, -.2, -.05], .045, .04), { farbe: "#ff6a3e" }], [E(s * .028, .1, -.218, .009), { farbe: "#a03a24", flaum: 0 }]]), ...blick(.066, .15, -.132, .048, "#2c9a5a"), ...wangen(.1, .08, -.14, "#ff4f5a")] }), () => ({ stoff: [-1, 1].flatMap((s) => beidseitig(versetzt(fluegelNetz(DRACHE, "#ff9a3a", "#ffd86a", "#fff0b0", s, 1.4, 5), [s * .08, .0, .1], .4, [-.1, s * -.3]))) })),
    b_stern: B("Glücksstern", 7500, () => ({ metall: [[sternForm(0, 0, 0, .3, .1), { farbe: (x, y) => mix("#ffb01e", "#ffe88a", glatt(-.25, .2, y)), fein: .6 }]], stoff: [...blick(.062, .035, -.098, .046, "#7a4a10"), mund(-.035, -.105, .036), ...wangen(.115, -.015, -.078, "#ff8a5a")], leucht: kreis(3, (w, i) => [sternForm(cos(w + .6) * .37, sin(w + .6) * .31, .05, .058, .026), { farbe: "#ffe27a", fein: .38, ohneSchatten: true }]) })),
    // Laufspuren: Teilchen aus studio-funken.js hinter den Füßen, dazu die Farben des Bandes (rennt/spur.js)
    s_glitzer: L("Glitzerspur", 600, { art: "glitzer", farben: ["#ffffff", "#bfe9ff", "#ffe9a8"], gross: 1.1, band: ["#dff6ff", "#a8d8ff", "#ffffff"] }),
    s_blueten: L("Blütenspur", 800, { art: "blatt", farben: ["#ff9ac4", "#ffc4dc", "#ff6fa8"], gross: 1.15, band: ["#ffb0d0", "#ff7fb0", "#ffe0ec"] }),
    s_blasen: L("Seifenblasen", 900, { art: "blase", farben: ["#bff0ff", "#ffd0f0", "#d8ffd8"], gross: 1.5, band: ["#a8f0ff", "#d0c0ff", "#c8ffe8"] }),
    s_herzen: L("Herzenspur", 1200, { art: "herz", farben: ["#ff4f7a", "#ff8fb0", "#ff2f5a"], gross: 1, band: ["#ff5f8a", "#ff9ab8", "#ffd0dc"] }),
    s_flocken: L("Schneespur", 1400, { art: "flocke", farben: ["#ffffff", "#cfeaff"], gross: 1.6, band: ["#ffffff", "#a8d4ff", "#e8f6ff"] }),
    s_konfetti: L("Konfettispur", 1700, { art: "konfetti", farben: ["#ffc93c", "#ff6f8d", "#54cfc0", "#8f7bff", "#ff9548"], gross: .75, band: ["#ff6f8d", "#ffc93c", "#54cfc0"] }),
    s_regenbogen: L("Regenbogenspur", 4000, { art: "stern", farben: ["#ff5a5a", "#ffb02e", "#ffe84a", "#4fd66a", "#4aa8ff", "#a86aff"], gross: .8, bogen: true, band: ["#ff5a5a", "#ffe84a", "#4aa8ff"] }),
    s_gold: L("Goldspur", 10000, { art: "stern", farben: ["#ffd23c", "#fff0a8", "#ffb01e"], gross: 1.15, dazu: "glitzer", band: ["#ffb01e", "#ffd84a", "#fff4c0"] }),
  };
  for (const [id, a] of Object.entries(AUSSTATTUNG)) a.bauen = () => teil(id, a.liste);
  function begleiterBauen(id) {                                   // schwebt neben der Figur, ohne eigenen Schatten in der Schattenkarte
    const a = AUSSTATTUNG[id], g = new T.Group(), leib = a.bauen(); g.add(leib); g.userData.starr = !!a.starr;
    if (a.fluegel) { const f = teil(id + "-f", a.fluegel); g.add(f); g.userData.fluegel = f; }
    g.traverse((k) => { k.castShadow = false; }); return g;
  }

  function ausstattungSetzen(sp, ids) {
    for (const ort of [sp.kopf, sp.hals, sp.halsAnker, sp.gesichtAnker, sp.koerper]) if (ort) for (const k of [...ort.children]) if (k.userData.ausstattung) ort.remove(k);
    if (sp.schal) sp.schal(!ids.some((id) => AUSSTATTUNG[id] && AUSSTATTUNG[id].platz === "hals"));   // eigener Schal weicht Halsteilen aus dem Shop
    for (const id of ids) {
      const a = AUSSTATTUNG[id]; if (!a || a.frei) continue;
      const teilG = a.bauen(); teilG.userData.ausstattung = true;
      if (a.platz === "ruecken" && sp.rueckenAnker) {    // aufrechte Figur: Rückenteile an den Rücken setzen, liegende Teile (Rucksack, Umhang, Jetpack) aufrichten
        const halter = new T.Group(); halter.userData.ausstattung = true; teilG.userData.ausstattung = false;
        teilG.position.set(0, -1.5, -.15); if (a.liegend) halter.rotation.x = PI / 2 - .14;
        halter.position.set(...sp.rueckenAnker); halter.scale.setScalar(sp.rueckenS || 1); halter.add(teilG); sp.koerper.add(halter); continue;
      }
      if (a.platz === "ruecken") { teilG.position.y += sp.rueckenY || 0; if (sp.rueckenS) teilG.scale.setScalar(sp.rueckenS); }   // Anja: Rückenteile kleiner
      else teilG.scale.setScalar((a.platz === "hals" ? sp.halsSkala : a.platz === "gesicht" && sp.gesichtSkala || sp.kopfSkala) || 1);   // große Köpfe bekommen große Mützen
      (a.platz === "hals" ? (sp.halsAnker || sp.hals) : a.platz === "ruecken" ? sp.koerper : a.platz === "gesicht" && sp.gesichtAnker || sp.kopf).add(teilG);
    }
    // Weihnachtsmütze für jede Figur, solange keine andere Kopfbedeckung gewählt ist
    if (weihnachten && !ids.some((id) => AUSSTATTUNG[id] && AUSSTATTUNG[id].platz === "kopf")) { const h = teil("weihnacht", WEIHNACHTSHUT); h.userData.ausstattung = true; h.scale.setScalar(sp.kopfSkala || 1); sp.kopf.add(h); }
  }
  return { formHappen, menueFalter, FIGUREN, FIGUR_INFO, figurBauen, giraffeBauen, leoBauen: FIGUREN.leo.bauen, anjaBauen, frauBauen, marlenaBauen, person, AUSSTATTUNG, ausstattungSetzen, begleiterBauen };
}

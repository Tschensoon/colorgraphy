// Alle Figuren von „Fröbelinchen rennt“ im Farbenwind-Look: Plüsch aus weichen Abstandsformen, je Gelenk ein Netz,
// alle Figuren teilen sich ein einziges Material (Muster, Augen, Strick und Verschattung stecken in Attributen je Punkt).
// Maße in Metern, Figuren schauen nach -z. Gelenke und Rückgabewerte wie bisher (siehe lauf.js).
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
  function fellTextur() {                                        // R: Abstand zur Fleckengrenze, G: Faserrauschen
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
    const sFell = { value: fellTextur() }, sPulli = { value: pulliBild() };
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
  function giraffePlan() {
    const e = (x, y, z, a, b, c, d) => E(x * m, y * m, -z * m, a * m, b * m, c * m, d), s = (a, b, r, q) => S([a[0] * m, a[1] * m, -a[2] * m], [b[0] * m, b[1] * m, -b[2] * m], r * m, q * m);
    const HY = 1.35 * m, EY = 2.145 * m - HY, BRAUN = "#a24a1c", PFOTE = "#8f431b", SAND = "#dfa35a", ROT = "#d42f3b";
    const kern = V(.09, e(0, .62, 0, .345, .22, .31), e(0, .87, .03, .43, .4, .4), s([0, 1, 0], [0, 1.16, 0], .31, .27));
    const rumpf = V(.08, kern, s([.175, .56, 0], [.18, .46, 0], .15, .14), s([-.175, .56, 0], [-.18, .46, 0], .15, .14));
    const pulli = form([-.42, .5, -.42], [.42, 1.12, .4], (x, y, z) => -weichMin(-(kern.f(x, y, z) - .03), y - .525, .04));
    const saum = form([-.43, .48, -.43], [.43, .62, .41], (x, y, z) => hypot(kern.f(x, y, z) - .018, y - .548) - .04);
    const halsS = S([0, .98, 0], [0, 1.38, -.01], .164, .185), kragen = form([-.3, .98, -.32], [.3, 1.2, .3], (x, y, z) => { const n = halsS.f(x, y, z); return weichMin(hypot(n - .045, y - 1.065 + z * .06) - .06, hypot(n - .03, y - 1.14 + z * .06) - .046, .025); });
    // Kopf im Hals-Gelenk: gleiche Formen wie in Farbenwind, um die Halshöhe versetzt
    const k = (p) => form([p.lo[0], p.lo[1] - HY, p.lo[2]], [p.hi[0], p.hi[1] - HY, p.hi[2]], (x, y, z) => p.f(x, y + HY, z));
    const kopf = k(V(.115, s([0, 1.2, 0], [0, 1.68, .01], .2, .225), e(0, 1.96, .01, .345, .33, .335)));
    const bogen = (p, b) => form([p.lo[0], p.lo[1], p.lo[2]], [p.hi[0], p.hi[1] + .06, p.hi[2]], (x, y, z) => p.f(x, y - b * x * x, z));
    const nase = e(0, 1.875, .44, .325, .18, .265), kiefer = bogen(e(0, 1.632, .35, .225, .085, .205), 1.9);
    const loecher = form([-1, 0, -1], [1, 3, 1], (x, y, z) => hypot(abs(x) - .072, (y - 1.64) * .9, z + .515) - .025);
    const maul = k(ohne(V(.02, nase, kiefer), loecher, .028)), zunge = k(bogen(e(0, 1.695, .37, .225, .05, .225), 1.9));
    const teile = [
      ["koerper", rumpf, { art: "giraffe", farbe: BRAUN, weg: [pulli] }], ["koerper", pulli, { art: "pulli", flaum: .6, weg: [kragen] }],
      ["koerper", saum, { art: "strick", farbe: ROT, flaum: .6 }], ["koerper", kragen, { art: "strick", farbe: ROT, flaum: .6 }],
      ["hals", kopf, { art: "giraffe", farbe: BRAUN, fein: 1.1, weg: [maul] }],
      ["hals", maul, { fein: .95, flaum: .8, weg: [kopf], farbe: (x, y, z) => { const o = (y + HY) / m + .13 * abs(x) * abs(x), l = hypot(abs(x) - .072, (y + HY - 1.64) * .9, z + .52);
        const c = mix(mix("#fdf3e2", "#ff9d8e", .6 * (1 - glatt(.02, .085, hypot(abs(x) - .215, y + HY - 1.537, (z + .434) * .6)))), "#e8b066", glatt(1.935, 1.975, o)); return mix("#5b2610", c, glatt(.024, .036, l)); } }],
      ["hals", zunge, { farbe: (x, y) => mix("#cf4a66", "#ff9cab", glatt(1.70 * m - HY, 1.77 * m - HY, y)), flaum: .1, weg: [maul] }],
      ...augen("hals", .142 * m, EY, -.262 * m, .118, "#b0561c", "#c4763a", { wimpern: true }),
      ["schwanz", V(.03, S([0, 0, 0], [0, -.10, .12], .036, .028), E(0, -.135, .155, .058, .078, .058)), { farbe: (x, y, z) => mix(BRAUN, PFOTE, glatt(.09, .11, z)) }],
    ];
    const g = { koerper: [null, 0, 0, 0], hals: ["koerper", 0, HY, 0], halsAnker: ["hals", 0, -.14, -.02], kopf: ["hals", 0, 1.625 - HY, .01], gesicht: ["hals", 0, EY - .08, -.09], lid: ["hals", 0, EY, -.262 * m], schwanz: ["koerper", 0, .57, .25] };
    for (const q of [-1, 1]) {
      const n = q < 0 ? "R" : "L";
      teile.push(["hals", k(V(.03, s([.128 * q, 2.2, -.01], [.15 * q, 2.42, -.02], .052, .042), e(.155 * q, 2.475, -.02, .092, .09, .09))), { fein: .95, farbe: (x, y) => mix(SAND, PFOTE, glatt(1.945, 1.975, y + HY)), weg: [kopf] }]);
      g["ohr" + n] = ["hals", q * .25, 2.08 * m - HY, .015];
      const aussen = E(q * .118, .04, 0, .156, .092, .04, q * .3), mulde = E(q * .134, .042, -.058, .12, .066, .06, q * .3);
      teile.push(["ohr" + n, ohne(aussen, mulde, .02), { fein: .6, farbe: (x, y, z) => mix(SAND, mix("#ff9f98", "#fff0e2", glatt(.03, .1, hypot(x - q * .13, (y - .04) * 1.5))), glatt(.008, -.006, z) * glatt(.008, -.004, mulde.f(x, y, z))) }]);
      g["arm" + n] = ["koerper", q * .275, .965, 0]; g["neig" + n] = ["arm" + n, 0, 0, 0, q * .5]; g["hand" + n] = ["neig" + n, 0, -.2, 0];
      teile.push(["neig" + n, S([0, .02, 0], [0, -.13, 0], .112, .096), { farbe: (x, y) => mix("#fbf4e6", "#2a8a52", .0), art: "strick", flaum: .6 }],
        ["neig" + n, form([-.14, -.2, -.14], [.14, -.11, .14], (x, y, z) => hypot(hypot(x, z) - .085, y + .155) - .03), { art: "strick", farbe: ROT, flaum: .6 }],
        ["neig" + n, S([0, -.05, 0], [0, -.2, 0], .078, .076), { art: "giraffe", farbe: BRAUN }],
        ["hand" + n, S([0, 0, 0], [0, -.13, 0], .076, .075), { art: "giraffe", farbe: BRAUN }],
        ["hand" + n, V(.05, E(0, -.18, -.008, .106, .106, .102), E(-q * .07, -.135, -.05, .042, .05, .042)), { farbe: PFOTE }]);
      g["bein" + n] = ["koerper", q * .148, .43, 0]; g["knie" + n] = ["bein" + n, 0, -.165, 0];
      teile.push(["bein" + n, S([0, .01, 0], [0, -.165, 0], .125, .106), { art: "giraffe", farbe: BRAUN }], ["knie" + n, S([0, 0, 0], [0, -.14, 0], .106, .1), { art: "giraffe", farbe: BRAUN }],
        ["knie" + n, E(q * .004, -.18, -.045, .124, .086, .17), { farbe: PFOTE }]);
    }
    return { gelenke: g, teile, lid: 1.0 };
  }
  const zweiBeiner = (G) => ({ gruppe: G.gruppe, beine: [{ oben: G.beinR, unten: G.knieR }, { oben: G.beinL, unten: G.knieL }], arme: [{ oben: G.armR, unten: G.handR }, { oben: G.armL, unten: G.handL }] });
  const ohrenVon = (G, basis = 0, extra = {}) => [[G.ohrR, -1], [G.ohrL, 1]].map(([o, s]) => { Object.assign(o.userData, { s, basis: s * basis }, extra); return o; });
  function giraffeBauen() {
    const G = aufstellen("giraffe", giraffePlan);
    return { ...zweiBeiner(G), koerper: G.koerper, hals: G.hals, halsAnker: G.halsAnker, kopf: G.kopf, gesichtAnker: G.gesicht, schwanz: G.schwanz, augen: G.augen, ohren: ohrenVon(G), zweibeiner: true, ...FIGUR_INFO.giraffe };
  }

  // ---------- Vierbeiner: gemeinsames Gerüst ----------
  // P: skala, hals, K (Kopfmitte im Hals), rumpf/kopf (Formen), farbe…, augen [x, y, z, r, iris], ansaetze, oben/unten [ro, ru, l], pfote, ohr(q) → Teile im Ohr-Gelenk, mehr
  function tierPlan(P) {
    const K = P.K, g = { koerper: [null, 0, 0, 0], hals: ["koerper", ...P.hals], kopf: ["hals", ...K], schwanz: ["koerper", ...P.schwanz] }, teile = [];
    teile.push(["koerper", P.rumpf, { fein: P.fein, farbe: P.rumpfFarbe, art: P.art, flaum: P.flaum }], ["hals", P.kopf, { farbe: P.kopfFarbe, art: P.kopfArt, fein: .9 * (P.fein || 1) }]);
    if (P.augen) { const [x, y, z, r, iris] = P.augen; g.lid = ["hals", 0, K[1] + y, K[2] + z]; teile.push(...augen("hals", x, K[1] + y, K[2] + z, r, iris, P.lid || P.farbe, P.blick)); }
    if (P.ansaetze) P.ansaetze.forEach(([x, y, z], i) => {
      const o = P.oben[i] || P.oben[0], u = P.unten[i] || P.unten[0], p = P.pfote[i] || P.pfote[0], L = o[2], l = u[2];
      g["bein" + i] = ["koerper", x, y, z]; g["knie" + i] = ["bein" + i, 0, -L, 0];
      teile.push(["bein" + i, S([0, P.kappe ?? .02, 0], [0, -L, 0], o[0] * 1.12, o[1] * 1.08), { fein: P.fein, farbe: P.beinFarbe || P.farbe }],
        ["knie" + i, V(.03, S([0, 0, 0], [0, -l + u[1] * .4, 0], u[0] * 1.08, u[1] * 1.08), E(0, -l - p[1] * .1, -p[2] * .25, p[0] * 1.12, p[1] * 1.25, p[2] * 1.08)), { fein: P.fein, farbe: (X, Y, Z) => mix(P.beinFarbe || P.farbe, P.pfoteFarbe || P.farbe, glatt(-l + p[1] * 1.5, -l + p[1] * .7, Y)) }]);
    });
    if (P.ohr) for (const q of [-1, 1]) { const n = q < 0 ? "ohrR" : "ohrL"; g[n] = [P.ohrAn || "kopf", q * P.ohrOrt[0], P.ohrOrt[1], P.ohrOrt[2]]; for (const t of P.ohr(q)) teile.push([n, ...t]); }
    if (P.mehr) P.mehr(teile, g);
    return { gelenke: g, teile, lid: P.lidOffen ?? 1 };
  }
  function tierBauen(id, plan) {
    const G = aufstellen(id, () => { const P = plan(); P.farbe = P.farbe || "#ffffff"; const t = tierPlan(P); t.daten = P; return t; }), P = TIER[id];
    G.koerper.scale.setScalar(P.skala || 1);
    return { gruppe: G.gruppe, koerper: G.koerper, hals: G.hals, kopf: G.kopf, beine: [0, 1, 2, 3].map((i) => ({ oben: G["bein" + i], unten: G["knie" + i] })), schwanz: G.schwanz, augen: G.augen,
      ohren: G.ohrL ? ohrenVon(G, P.basis || 0, P.flattern ? { flattern: true } : {}) : [], gesichtAnker: G.gesicht, ...FIGUR_INFO[id] };
  }
  const TIER = { leo: { skala: 1.2 }, hase: { skala: 1.15, basis: -.15 }, baer: { skala: 1.1 }, elefant: { flattern: true }, affe: { skala: 1.15 }, pinguin: { skala: 1.1 }, koala: { skala: 1.1 },
    katze: { skala: 1.15 }, fuchs: { skala: 1.15 }, panda: { skala: 1.12 }, mops: { skala: 1.1, basis: 0 }, pip: { skala: 1.05, basis: 0 }, igel: { skala: 1.12 } };
  const k01 = (v) => klemme(v);
  // Kopf aus Halsstab, Schädel und Schnauze; Ohrmuschel mit heller Innenseite
  const muschel = (q, x, y, rx, ry, rz, aussen, innen, dreh = 0) => { const a = E(x, y, 0, rx, ry, rz, dreh), b = E(x, y - ry * .06, -rz * 1.25, rx * .72, ry * .74, rz * 1.25, dreh); return [[ohne(a, b, .015), { fein: .6, farbe: (X, Y, Z) => mix(aussen, innen, glatt(.008, -.004, b.f(X, Y, Z))) }]]; };
  const spitzohr = (q, h, r, aussen, innen, spitze) => { const a = form([-r * 1.3, -.04, -r], [r * 1.3, h + .03, r], (X, Y, Z) => { const t = klemme(Y / h), R = r * (1 - t * .74) * (1 + .25 * sin(t * PI)); return (hypot(X, Z * 1.9, Y > h ? Y - h : Y < 0 ? Y : 0) - R) * .6; }), b = E(0, h * .38, -r * .52, r * .62, h * .4, r * .42);
    return [[ohne(a, b, .015), { fein: .5, farbe: (X, Y, Z) => mix(mix(aussen, spitze || aussen, glatt(h * .55, h * .7, Y)), innen, glatt(.008, -.004, b.f(X, Y, Z))) }]]; };

  const PLAENE = {
    leo: () => {
      const HAUT = "#86cf5e", HELL = "#c9ee9a", K = [0, .34, -.3];
      const panzer = V(.06, form([-.62, .34, -.7], [.62, 1.08, .8], (x, y, z) => -weichMin(-E(0, .62, .05, .6, .45, .72).f(x, y, z), y - .37, .05)), E(0, .4, .05, .67, .12, .79)), bauch = E(0, .33, .05, .53, .14, .65);
      const kopf = V(.07, S([0, -.05, .14], [0, .24, -.18], .145, .13), E(0, K[1], K[2], .2, .18, .2), E(0, K[1] - .055, K[2] - .12, .145, .1, .11));
      return { fein: 1.3, kappe: -.09, farbe: HAUT, lid: "#6fbb4a", hals: [0, .58, -.6], K, schwanz: [0, .42, .78], art: "panzer", flaum: (x, y) => glatt(.44, .47, y), rumpf: panzer, rumpfFarbe: (x, y) => mix("#a9d24e", "#2f9a4c", glatt(.43, .5, y)),
        kopf, kopfFarbe: (x, y, z) => mix(HAUT, HELL, glatt(-.32, -.4, z) * glatt(K[1] + .02, K[1] - .04, y)), augen: [.098, .075, -.105, .072, "#4a7a2a"],
        ansaetze: [[-.36, .37, -.42], [.36, .37, -.42], [-.36, .37, .44], [.36, .37, .44]], oben: [[.12, .115, .16]], unten: [[.115, .12, .15]], pfote: [[.12, .06, .14]], pfoteFarbe: "#d9f0a8",
        mehr: (t) => { t.push(["koerper", bauch, { farbe: "#f6dc94", weg: [panzer] }], laecheln("hals", kopf, K[1] - .085, .075, .03), punkt("hals", kopf, .028, K[1] - .015, .01, "#3f7030"), punkt("hals", kopf, -.028, K[1] - .015, .01, "#3f7030"),
          ["schwanz", S([0, 0, -.03], [0, -.09, .17], .07, .02), { farbe: HAUT }]); for (const q of [-1, 1]) t.push(punkt("hals", kopf, q * .125, K[1] - .05, .026, "#ff9db2")); } };
    },
    hase: () => {
      const FELL = "#cdb49c", HELL = "#fff6ec", K = [0, .3, -.12];
      const kopf = V(.05, S([0, -.05, .05], [0, .18, -.08], .14, .13), E(0, K[1], K[2], .205, .195, .2), E(.062, K[1] - .075, K[2] - .15, .082, .068, .07), E(-.062, K[1] - .075, K[2] - .15, .082, .068, .07));
      return { farbe: FELL, hals: [0, .82, -.36], K, schwanz: [0, .66, .5], rumpf: V(.09, E(0, .62, .06, .33, .32, .45), E(0, .68, -.24, .27, .28, .24), E(.19, .5, .28, .16, .2, .24), E(-.19, .5, .28, .16, .2, .24)),
        rumpfFarbe: (x, y, z) => mix(FELL, HELL, max(k01((.5 - y) / .12), k01((-.38 - z) / .08) * k01((.78 - y) / .08))), kopf, kopfFarbe: (x, y, z) => mix(FELL, HELL, glatt(K[2] - .1, K[2] - .15, z) * glatt(K[1] + .03, K[1] - .03, y)),
        augen: [.092, .05, -.128, .068, "#6a4a9a"], blick: { wimpern: true }, ansaetze: [[-.15, .5, -.3], [.15, .5, -.3], [-.2, .45, .3], [.2, .45, .3]], oben: [[.075, .065, .22], [.075, .065, .22], [.1, .085, .2], [.1, .085, .2]],
        unten: [[.065, .06, .24], [.065, .06, .24], [.08, .06, .2], [.08, .06, .2]], pfote: [[.075, .045, .11], [.075, .045, .11], [.08, .05, .16], [.08, .05, .16]], pfoteFarbe: HELL,
        ohrOrt: [.075, .15, .02], ohr: (q) => { const a = V(.04, S([0, 0, 0], [q * .015, .36, .02], .055, .075), E(q * .018, .42, .02, .062, .085, .04)), b = E(q * .01, .27, -.052, .038, .2, .045); return [[ohne(a, b, .015), { fein: .9, farbe: (X, Y, Z) => mix(FELL, "#ff9fb0", glatt(.008, -.004, b.f(X, Y, Z))) }]]; },
        mehr: (t) => { const ROT = "#e0303a", band = form([-.24, K[1] - .1, K[2] - .26], [.24, K[1] + .26, K[2] + .26], (x, y, z) => { const n = kopf.f(x, y, z); const b = abs(y - K[1] - .125 + (z - K[2]) * .28) - .026; return hypot(max(n - .01, 0), max(b, 0)) - .008 + min(max(n - .01, b), 0); });
          t.push(["hals", band, { farbe: ROT, art: "strick", flaum: .4, fein: .7 }], ["hals", V(.02, E(0, K[1] + .075, K[2] + .215, .035), S([.02, K[1] + .06, K[2] + .22], [.09, K[1] - .1, K[2] + .3], .028, .018), S([-.02, K[1] + .06, K[2] + .22], [-.07, K[1] - .13, K[2] + .27], .028, .018)), { farbe: ROT, flaum: .4, fein: .7 }],
            ["hals", E(0, K[1] - .035, vorn(kopf, 0, K[1] - .035) + .004, .03, .022, .018), { farbe: "#ff7f95", art: "glanz", flaum: 0, fein: .5 }], laecheln("hals", kopf, K[1] - .1, .05, .025), ["schwanz", E(0, 0, .05, .12), { farbe: HELL }]); } };
    },
    baer: () => {
      const FELL = "#a2683a", HELL = "#f0cfa0", K = [0, .3, -.16];
      const kopf = V(.06, S([0, -.1, .08], [0, .16, -.08], .21, .2), E(0, K[1], K[2], .265, .25, .245), E(0, K[1] - .08, K[2] - .19, .145, .11, .12));
      return { fein: 1.15, farbe: FELL, hals: [0, .98, -.48], K, schwanz: [0, .8, .6], rumpf: V(.12, E(0, .72, .05, .42, .4, .55), E(0, .78, -.3, .36, .36, .3)), rumpfFarbe: (x, y, z) => mix(FELL, HELL, max(k01((.56 - y) / .14), k01((-.5 - z) / .06) * k01((.86 - y) / .1))),
        kopf, kopfFarbe: (x, y, z) => mix(FELL, HELL, glatt(K[2] - .2, K[2] - .26, z) * glatt(K[1] + .03, K[1] - .01, y)), augen: [.108, .07, -.168, .076, "#7a3f18"],
        ansaetze: [[-.22, .58, -.32], [.22, .58, -.32], [-.24, .58, .36], [.24, .58, .36]], oben: [[.14, .13, .28]], unten: [[.13, .13, .24]], pfote: [[.13, .06, .15]], pfoteFarbe: HELL,
        ohrOrt: [.17, .19, 0], ohr: (q) => muschel(q, q * .02, .025, .1, .1, .055, FELL, HELL),
        mehr: (t) => t.push(["hals", E(0, K[1] - .035, vorn(kopf, 0, K[1] - .035) + .008, .056, .04, .034), { farbe: "#3a2016", art: "glanz", flaum: 0, fein: .6 }], laecheln("hals", kopf, K[1] - .125, .075, .035), ["schwanz", E(0, 0, .02, .09), { farbe: FELL }]) };
    },
    elefant: () => {
      const HAUT = "#9db0cc", HELL = "#d6e2f2", K = [0, .22, -.2];
      const kopf = V(.09, S([0, -.12, .12], [0, .12, -.06], .3, .28), E(0, K[1], K[2], .36, .34, .32), kette(.06, [0, K[1] - .06, K[2] - .25, .13], [0, K[1] - .24, K[2] - .38, .108], [0, K[1] - .45, K[2] - .43, .088], [0, K[1] - .61, K[2] - .39, .074], [0, K[1] - .67, K[2] - .29, .068]));
      return { fein: 1.4, farbe: HAUT, hals: [0, 1.18, -.62], K, schwanz: [0, 1.05, .72], rumpf: V(.14, E(0, .98, .05, .55, .5, .7), E(0, 1.02, -.38, .46, .46, .36)), rumpfFarbe: (x, y) => mix(HAUT, HELL, k01((.7 - y) / .16)),
        kopf, kopfFarbe: (x, y, z) => mix(mix(HAUT, HELL, .5 * glatt(K[1] - .2, K[1] - .6, y)), "#ffa6b4", .5 * (1 - glatt(.03, .1, hypot(abs(x) - .24, y - K[1] + .06, (z - K[2] + .24) * .7)))), augen: [.155, .1, -.215, .085, "#3f6fb0"], blick: { wimpern: true },
        ansaetze: [[-.3, .78, -.42], [.3, .78, -.42], [-.3, .78, .45], [.3, .78, .45]], oben: [[.18, .17, .4]], unten: [[.17, .18, .33]], pfote: [[.18, .06, .19]], pfoteFarbe: "#f4ede0",
        ohrOrt: [.3, .08, .02], ohr: (q) => { const a = V(.06, E(q * .2, .03, .03, .26, .24, .05), E(q * .17, -.13, .03, .17, .2, .045)), b = E(q * .2, -.02, -.045, .2, .22, .065); return [[ohne(a, b, .02), { fein: .62, farbe: (X, Y, Z) => mix(HAUT, "#ffb3c2", glatt(.01, -.006, b.f(X, Y, Z))) }]]; },
        mehr: (t) => t.push(laecheln("hals", V(.05, E(0, K[1], K[2], .36, .34, .32)), K[1] - .2, .14, .05, "#5f7090", .009), ["schwanz", V(.03, S([0, 0, 0], [0, -.3, .12], .034, .022), E(0, -.35, .14, .045, .07, .045)), { farbe: (x, y) => mix("#5a6480", HAUT, glatt(-.33, -.28, y)) }]) };
    },
    affe: () => {
      const FELL = "#8a5230", HELL = "#f6d3a6", K = [0, .3, -.06];
      const kopf = V(.05, S([0, -.08, .04], [0, .18, -.02], .13, .12), E(0, K[1], K[2], .215, .205, .195), E(0, K[1] - .07, K[2] - .13, .14, .095, .085));
      const maske = (x, y) => max(glatt(1.05, .85, hypot((abs(x) - .072) / .085, (y - K[1] - .045) / .1)), glatt(1.05, .9, hypot(x / .15, (y - K[1] + .07) / .105)));
      return { farbe: FELL, lid: "#c98d5c", hals: [0, .92, -.28], K, schwanz: [0, .62, .36], rumpf: V(.1, E(0, .66, .04, .3, .34, .36), E(0, .74, -.2, .26, .28, .22)), rumpfFarbe: (x, y, z) => mix(FELL, HELL, k01((-.2 - z) / .08) * k01((.88 - y) / .1)),
        kopf, kopfFarbe: (x, y, z) => mix(FELL, HELL, maske(x, y) * glatt(K[2] - .06, K[2] - .1, z)), augen: [.075, .05, -.128, .064, "#7a3f18"],
        ansaetze: [[-.16, .55, -.22], [.16, .55, -.22], [-.17, .52, .22], [.17, .52, .22]], oben: [[.075, .065, .28]], unten: [[.065, .06, .24]], pfote: [[.07, .05, .1]], pfoteFarbe: HELL,
        ohrOrt: [.2, .03, 0], ohr: (q) => muschel(q, q * .035, .01, .075, .085, .04, FELL, HELL),
        mehr: (t) => t.push(punkt("hals", kopf, .025, K[1] - .045, .011, "#5a2f1a"), punkt("hals", kopf, -.025, K[1] - .045, .011, "#5a2f1a"), laecheln("hals", kopf, K[1] - .105, .085, .035), ["schwanz", kette(.03, [0, 0, 0, .045], [0, .12, .2, .042], [0, .38, .3, .038], [0, .6, .22, .034], [0, .6, .08, .03], [0, .48, .05, .026]), { farbe: FELL }],
          ["kopf", V(.02, S([0, .18, -.02], [.02, .26, -.05], .035, .012), S([.03, .17, 0], [.07, .23, -.01], .03, .01), S([-.03, .17, 0], [-.05, .235, -.02], .03, .01)), { farbe: FELL, fein: .4 }]) };
    },
    pinguin: () => {
      const FELL = "#2c3450", HELL = "#ffffff", OR = "#ff9a2a", K = [0, .18, -.02];
      const kopf = V(.06, E(0, K[1], K[2], .225, .21, .215), S([0, -.12, 0], [0, .05, 0], .2, .19));
      const bauch = (x, y, z) => glatt(-.04, -.12, z) * glatt(1.0, .9, hypot(x / .27, (y - .58) / .44));
      return { farbe: FELL, lid: "#3d476a", hals: [0, 1.02, -.02], K, schwanz: [0, .25, .3], rumpf: V(.05, E(0, .62, 0, .35, .5, .33), E(0, .5, -.02, .36, .36, .34)), rumpfFarbe: (x, y, z) => mix(FELL, HELL, bauch(x, y, z)),
        kopf, kopfFarbe: (x, y, z) => mix(mix(FELL, HELL, max(glatt(1.05, .9, hypot((abs(x) - .075) / .1, (y - K[1] - .03) / .12)), glatt(1.05, .9, hypot(x / .14, (y - K[1] + .09) / .1))) * glatt(-.06, -.1, z)), "#ffb0a0", .7 * (1 - glatt(.015, .05, hypot(abs(x) - .15, y - K[1] + .045))) * glatt(-.05, -.09, z)),
        augen: [.078, .045, -.16, .06, "#27406e"], mehr: (t, g) => {
          for (const [i, q] of [[0, -1], [1, 1]]) { g["bein" + i] = ["koerper", q * .33, .87, -.02, q * .25]; g["knie" + i] = ["bein" + i, 0, -.34, 0]; t.push(["bein" + i, form([-.1, -.45, -.12], [.1, .08, .12], (x, y, z) => { const u = klemme(-y / .36); return (hypot(x * 2, z, y > 0 ? y : y < -.36 ? y + .36 : 0) - .085 * (1 - u * .35) - .012 * sin(u * PI)) * .55; }), { farbe: (x) => mix(FELL, HELL, glatt(-.005, -.02, x * q) * .8), fein: .9 }]); }
          for (const [i, q] of [[2, -1], [3, 1]]) { g["bein" + i] = ["koerper", q * .13, .17, .02]; g["knie" + i] = ["bein" + i, 0, -.08, 0]; t.push(["bein" + i, S([0, 0, 0], [0, -.08, 0], .065, .06), { farbe: OR }], ["knie" + i, V(.03, E(0, -.055, -.03, .085, .035, .12), E(.045, -.06, -.13, .035, .026, .045), E(0, -.06, -.145, .035, .026, .045), E(-.045, -.06, -.13, .035, .026, .045)), { farbe: OR, fein: .85 }]); }
          t.push(["hals", V(.015, E(0, K[1] - .025, K[2] - .235, .058, .03, .075), E(0, K[1] - .05, K[2] - .22, .045, .02, .055)), { farbe: (x, y) => mix("#e87314", "#ffb13a", glatt(K[1] - .05, K[1] - .03, y)), flaum: .2, fein: .6 }], ["schwanz", S([0, .02, -.03], [0, -.06, .1], .07, .025), { farbe: FELL }],
            ["kopf", V(.015, S([0, .19, 0], [.03, .27, .02], .028, .009), S([-.01, .19, .01], [-.04, .255, .03], .025, .008)), { farbe: FELL, fein: .35 }]); } };
    },
    pip: () => {
      const GELB = "#ffd02e", HELL = "#ffe98a", K = [0, .12, -.02], kopf = E(0, K[1], K[2], .37, .345, .35);
      return { farbe: GELB, lid: "#f5b91e", hals: [0, .98, 0], K, schwanz: [0, .58, .3], rumpf: E(0, .7, 0, .41, .46, .37), rumpfFarbe: (x, y, z) => mix(GELB, HELL, glatt(-.18, -.28, z) * glatt(1, .8, hypot(x / .27, (y - .62) / .3))),
        kopf, kopfFarbe: (x, y, z) => mix(GELB, "#ff9a5a", .75 * (1 - glatt(.02, .07, hypot(abs(x) - .2, y - K[1] + .09))) * glatt(-.1, -.16, z)), augen: [.115, .055, -.262, .088, "#6a4a1c"], lidOffen: .85,
        ohrAn: "stiel", ohrOrt: [0, .01, 0], ohr: (q) => { const c = cos(.45), s = sin(.45) * q; return [[form([-.32, -.16, -.12], [.32, .18, .12], (X, Y, Z) => { const x = X * c + Y * s, y = -X * s + Y * c, u = klemme(x * q / .29); const b = .095 * sin(PI * u ** .75) + .006; return (hypot(max(abs(x * q - .145) - .145, 0), (y - .05 * sin(u * PI)) * 4, Z * .9) - b) * .28; }), { fein: .5, farbe: (X) => mix("#4fae34", "#a5e45a", glatt(.02, .26, X * q)) }]]; },
        mehr: (t, g) => {
          g.stiel = ["kopf", 0, .47, 0]; const stiel = g.stiel; delete g.stiel; const neu = {}; for (const n of Object.keys(g)) { neu[n] = g[n]; if (n === "kopf") neu.stiel = stiel; delete g[n]; } Object.assign(g, neu);   // der Stiel muss vor den Blättern kommen
          for (const [i, q] of [[0, -1], [1, 1]]) { g["bein" + i] = ["koerper", q * .3, .7, 0]; g["knie" + i] = ["bein" + i, 0, -.17, 0]; }
          for (const [i, q] of [[2, -1], [3, 1]]) { g["bein" + i] = ["koerper", q * .2, .36, 0]; g["knie" + i] = ["bein" + i, 0, -.25, 0]; t.push(["bein" + i, S([0, -.02, 0], [0, -.2, 0], .19, .165), { farbe: GELB }], ["knie" + i, E(0, -.035, -.025, .185, .078, .21), { farbe: "#ffb52a" }]); }
          // Skibrille sitzt auf der Stirn, damit die Augen frei bleiben
          const band = form([-.42, K[1] - .1, -.44], [.42, K[1] + .34, .4], (x, y, z) => { const n = kopf.f(x, y, z); const b = abs(y - K[1] - .185 + (z - K[2]) * .2) - .03; return hypot(max(n - .01, 0), max(b, 0)) - .01 + min(max(n - .01, b), 0); });
          const by = K[1] + .235, bz = vorn(kopf, 0, by), rahmen = kasten(0, by, bz + .025, .2, .068, .055, .05), glas = kasten(0, by, bz - .012, .172, .044, .04, .036);
          t.push(["hals", band, { farbe: "#22b3c9", art: "strick", flaum: .3, fein: .8 }], ["hals", rahmen, { farbe: "#313a55", flaum: 0, fein: .7 }], ["hals", glas, { farbe: (x, y) => mix("#ff5f7a", "#ffc14a", k01((x + .17) / .34 * .6 + (y - by + .04) * 5)), art: "glanz", flaum: 0, fein: .7 }],
            ["stiel", kette(.01, [0, -.02, 0, .03], [0, .02, 0, .022]), { farbe: "#5aa83a", fein: .6 }], ["kopf", S([0, .32, 0], [0, .49, 0], .03, .022), { farbe: "#5aa83a", fein: .7 }], laecheln("hals", kopf, K[1] - .09, .08, .035, "#7a3a1c", .01)); } };
    },
    igel: () => {
      const FELL = "#8a6244", HELL = "#ffe9cb", K = [0, .18, -.1], KR = [.21, .19, .2], C = [0, .47, .08], R = [.4, .35, .47];
      const kopf = V(.05, S([0, -.08, .08], [0, .1, -.06], .15, .14), E(0, K[1], K[2], ...KR), S([0, K[1] - .04, K[2] - .12], [0, K[1] - .075, K[2] - .31], .1, .042));
      const stacheln = (c, rad, n, wo, l, r) => {              // dicke, weiche Stacheln: dunkler Fuß, helle Spitze, nach hinten gekämmt
        const P = [], N = [], I = [], O = [], Cc = [], gold = PI * (3 - sqrt(5)), d = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), o = new T.Vector3(), q = new T.Vector3(), seg = 6;
        for (let i = 0; i < n; i++) {
          const y = 1 - 2 * (i + .5) / n, rr = sqrt(1 - y * y), w = i * gold, dx = cos(w) * rr, dz = sin(w) * rr; if (!wo(dx, y, dz)) continue;
          const z = abs(sin(i * 12.9898) * 43758.5453) % 1; d.set(dx / rad[0], y / rad[1], dz / rad[2]).normalize(); o.set(c[0] + dx * rad[0], c[1] + y * rad[1], c[2] + dz * rad[2]).addScaledVector(d, -.03);
          d.add(q.set(0, .1, .6)).normalize(); u.set(d.y, -d.x, 0).normalize(); v.crossVectors(d, u); const L = l * (.85 + z * .35), s0 = P.length / 3;
          for (const [t, b] of [[0, 1], [.45, .8], [.8, .42], [.97, .12]]) for (let j = 0; j < seg; j++) { const a = j / seg * PI * 2; q.set(0, 0, 0).addScaledVector(u, cos(a)).addScaledVector(v, sin(a)); N.push(q.x + d.x * .25, q.y + d.y * .25, q.z + d.z * .25); P.push(o.x + d.x * L * t + q.x * r * b, o.y + d.y * L * t + q.y * r * b, o.z + d.z * L * t + q.z * r * b); Cc.push(...mix("#3a2015", mix("#94602f", "#f6cf90", glatt(.7, 1, t)), glatt(.05, .8, t))); }
          for (let k = 0; k < 3; k++) for (let j = 0; j < seg; j++) { const a = s0 + k * seg + j, b = s0 + k * seg + (j + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); }
          I.push(s0 + 18, s0 + 20, s0 + 22, s0 + 18, s0 + 19, s0 + 20, s0 + 18, s0 + 22, s0 + 23, s0 + 20, s0 + 21, s0 + 22);
        }
        return { P, N, I, C: Cc };
      };
      return { farbe: FELL, lid: "#a87c58", hals: [0, .59, -.42], K, schwanz: [0, .38, .52], rumpf: V(.1, E(...C, ...R), E(0, .44, -.24, .28, .27, .24)), rumpfFarbe: (x, y, z) => mix("#5a3a26", HELL, max(k01((.3 - y) / .1), k01((-.3 - z) / .1) * k01((.62 - y) / .08))),
        kopf, kopfFarbe: (x, y, z) => mix(mix(FELL, HELL, max(k01((.1 - y) / .08), glatt(K[2] - .05, K[2] - .12, z) * glatt(K[1] + .13, K[1] + .06, y))), "#ff9f90", .6 * (1 - glatt(.02, .055, hypot(abs(x) - .13, y - K[1] + .05))) * glatt(K[2] - .05, K[2] - .1, z)), augen: [.082, .045, -.14, .058, "#5a3216"],
        ansaetze: [[-.17, .3, -.24], [.17, .3, -.24], [-.18, .3, .3], [.18, .3, .3]], oben: [[.085, .08, .13]], unten: [[.08, .075, .1]], pfote: [[.085, .04, .11]], beinFarbe: "#a87c58", pfoteFarbe: HELL,
        ohrOrt: [.17, .06, .03], ohr: (q) => muschel(q, q * .01, 0, .05, .058, .032, "#a87c58", "#ffa9b2"),
        mehr: (t) => { const ny = K[1] - .07, ROT = "#e0303f", c = cos(.22), s = sin(.22), hut = (p) => form([-.32, .2, -.42], [.32, .72, .36], (x, y, z) => { const Y = y - K[1] - .11, Z = z - K[2] - .02; return p.f(x, Y * c + Z * s, -Y * s + Z * c); });
          t.push(["koerper", stacheln(C, R, handy ? 230 : 320, (x, y, z) => y > -.4 && !(z < -.55 && y < .5), .2, .06), { flaum: .3, ohneSchatten: true }], ["hals", stacheln(K, KR, handy ? 90 : 120, (x, y, z) => y < .42 && y > -.45 && (z > .05 || (z > -.3 && abs(x) > .75)), .13, .036), { flaum: .3, ohneSchatten: true }],
            ["hals", E(0, ny, vorn(kopf, 0, ny) + .006, .042, .034, .032), { farbe: "#2c1c1c", art: "glanz", flaum: 0, fein: .55 }], laecheln("hals", kopf, K[1] - .125, .05, .025),
            ["hals", hut(form([-.24, -.03, -.24], [.24, .27, .24], (x, y, z) => -weichMin(-E(0, 0, 0, .205, .24, .205).f(x, y, z), y + .02, .03))), { farbe: ROT, art: "strick", flaum: .6 }], ["hals", hut(ring(0, .012, 0, .198, .046)), { farbe: "#fff8ee", fein: .9 }], ["hals", hut(E(0, .28, 0, .08)), { farbe: "#fff8ee", fein: .8 }],
            ["schwanz", E(0, 0, .01, .05, .04, .06), { farbe: FELL }]); } };
    },
    koala: () => {
      const FELL = "#a3adbd", HELL = "#ffffff", K = [0, .3, -.12], kopf = V(.06, S([0, -.08, .06], [0, .16, -.06], .17, .16), E(0, K[1], K[2], .255, .225, .21));
      return { farbe: FELL, hals: [0, .88, -.36], K, schwanz: [0, .66, .45], rumpf: V(.1, E(0, .62, .05, .36, .36, .42), E(0, .68, -.22, .3, .32, .26)), rumpfFarbe: (x, y, z) => mix(FELL, HELL, max(k01((.48 - y) / .12), k01((-.38 - z) / .06) * k01((.78 - y) / .1))),
        kopf, kopfFarbe: (x, y, z) => mix(mix(FELL, HELL, glatt(K[1] - .08, K[1] - .15, y) * glatt(K[2] - .04, K[2] - .1, z)), "#ffa8b4", .6 * (1 - glatt(.02, .065, hypot(abs(x) - .16, y - K[1] + .06))) * glatt(K[2], K[2] - .06, z)), augen: [.115, .055, -.14, .064, "#5a3a24"],
        ansaetze: [[-.18, .5, -.25], [.18, .5, -.25], [-.2, .46, .3], [.2, .46, .3]], oben: [[.1, .09, .24]], unten: [[.09, .09, .2]], pfote: [[.09, .05, .11]], pfoteFarbe: "#4c5264",
        ohrOrt: [.24, .12, 0], ohr: (q) => { const a = V(.05, E(q * .02, .02, 0, .135, .13, .06), E(q * .08, -.05, 0, .07, .07, .05), E(q * .1, .06, 0, .06, .06, .045)), b = E(q * .02, .01, -.075, .1, .095, .072); return [[ohne(a, b, .02), { fein: .75, farbe: (X, Y, Z) => mix(FELL, "#fff2f0", glatt(.01, -.004, b.f(X, Y, Z))) }]]; },
        mehr: (t) => t.push(["hals", E(0, K[1] - .025, vorn(kopf, 0, K[1] - .025) + .012, .062, .088, .046), { farbe: "#2f3140", art: "glanz", flaum: 0, fein: .7 }], laecheln("hals", kopf, K[1] - .135, .055, .025), ["schwanz", E(0, 0, .01, .075), { farbe: FELL }]) };
    },
    katze: () => {
      const FELL = "#f09a45", HELL = "#fff6ea", K = [0, .25, -.12];
      const kopf = V(.045, S([0, -.08, .06], [0, .14, -.06], .13, .12), E(0, K[1], K[2], .2, .175, .175), E(.045, K[1] - .055, K[2] - .13, .065, .052, .06), E(-.045, K[1] - .055, K[2] - .13, .065, .052, .06));
      return { farbe: FELL, art: "tiger", hals: [0, .78, -.38], K, schwanz: [0, .66, .5], rumpf: V(.1, E(0, .6, .08, .28, .27, .46), E(0, .64, -.22, .24, .26, .22)), rumpfFarbe: (x, y, z) => mix(FELL, HELL, max(k01((.45 - y) / .1), k01((-.34 - z) / .05) * k01((.72 - y) / .08))),
        kopf, kopfFarbe: (x, y, z) => mix(mix(FELL, HELL, glatt(K[2] - .1, K[2] - .15, z) * glatt(K[1], K[1] - .04, y)), "#b85a20", .8 * glatt(.013, .006, min(abs(x), abs(abs(x) - .045))) * glatt(K[1] + .09, K[1] + .12, y) * glatt(K[2] + .06, K[2] - .02, z)), augen: [.083, .038, -.115, .064, "#4f9a3a"], blick: { wimpern: true },
        ansaetze: [[-.14, .48, -.26], [.14, .48, -.26], [-.15, .48, .32], [.15, .48, .32]], oben: [[.07, .06, .24]], unten: [[.06, .055, .22]], pfote: [[.065, .045, .09]], pfoteFarbe: HELL,
        ohrOrt: [.11, .12, 0], ohr: (q) => spitzohr(q, .16, .078, FELL, "#ffa9a6"),
        mehr: (t) => { t.push(["hals", E(0, K[1] - .022, vorn(kopf, 0, K[1] - .022), .024, .017, .016), { farbe: "#ff7f8e", art: "glanz", flaum: 0, fein: .5 }], laecheln("hals", kopf, K[1] - .075, .05, .022), ["schwanz", kette(.03, [0, 0, 0, .055], [0, .1, .2, .052], [0, .35, .33, .048], [0, .58, .34, .045], [0, .72, .25, .04]), { farbe: (x, y) => mix(FELL, HELL, glatt(.6, .66, y)), art: "tiger" }]);
          for (const q of [-1, 1]) for (const d of [-.018, .012]) t.push(["hals", faden([[q * .085, K[1] - .055 + d * .4, K[2] - .165], [q * .16, K[1] - .05 + d, K[2] - .17], [q * .24, K[1] - .06 + d * 2.4, K[2] - .14]], .0045, 5), { farbe: HELL, flaum: 0, ohneSchatten: true }]); } };
    },
    fuchs: () => {
      const FELL = "#ee7428", HELL = "#fff4e4", DUNKEL = "#5a3024", K = [0, .25, -.12];
      const kopf = V(.045, S([0, -.08, .06], [0, .14, -.06], .12, .11), E(0, K[1], K[2], .19, .165, .17), S([0, K[1] - .045, K[2] - .12], [0, K[1] - .06, K[2] - .27], .078, .036), E(.12, K[1] - .06, K[2] - .03, .075, .06, .07), E(-.12, K[1] - .06, K[2] - .03, .075, .06, .07));
      return { farbe: FELL, hals: [0, .8, -.38], K, schwanz: [0, .64, .48], rumpf: V(.1, E(0, .6, .08, .27, .26, .46), E(0, .64, -.22, .24, .26, .22)), rumpfFarbe: (x, y, z) => mix(FELL, HELL, k01((.62 - y - max(z + .2, 0) * .35) / .08) * k01((.1 - z) / .15)),
        kopf, kopfFarbe: (x, y, z) => mix(FELL, HELL, glatt(K[2] - .0, K[2] - .07, z) * glatt(K[1] - .012, K[1] - .05, y - abs(x) * .22)), augen: [.08, .045, -.11, .06, "#a85a18"],
        ansaetze: [[-.14, .48, -.26], [.14, .48, -.26], [-.15, .48, .32], [.15, .48, .32]], oben: [[.068, .058, .24]], unten: [[.058, .053, .22]], pfote: [[.062, .042, .09]], beinFarbe: DUNKEL, pfoteFarbe: DUNKEL,
        ohrOrt: [.108, .115, 0], ohr: (q) => spitzohr(q, .215, .088, FELL, "#fff0de", DUNKEL),
        mehr: (t) => t.push(["hals", E(0, K[1] - .045, K[2] - .3, .028, .023, .022), { farbe: "#2a1614", art: "glanz", flaum: 0, fein: .5 }], laecheln("hals", kopf, K[1] - .085, .05, .025), ["schwanz", kette(.06, [0, 0, 0, .055], [0, .05, .18, .1], [0, .15, .36, .13], [0, .27, .52, .1], [0, .38, .62, .035]), { fein: 1.15, farbe: (x, y, z) => mix(FELL, HELL, glatt(.45, .52, z + sin(x * 40) * .012)) }]) };
    },
    panda: () => {
      const HELL = "#fffaf2", DUNKEL = "#2e2e3c", K = [0, .3, -.12], kopf = V(.055, S([0, -.08, .06], [0, .16, -.06], .17, .16), E(0, K[1], K[2], .265, .235, .22), E(0, K[1] - .075, K[2] - .17, .11, .08, .08));
      return { farbe: HELL, lid: "#454556", hals: [0, .9, -.36], K, schwanz: [0, .66, .45], rumpf: V(.1, E(0, .62, .05, .37, .37, .43), E(0, .68, -.22, .32, .33, .27)), rumpfFarbe: (x, y, z) => mix(HELL, DUNKEL, k01((1 - abs(z + .16) / .2) * 2.5) * k01((y - .42) / .1)),
        kopf, kopfFarbe: (x, y, z) => { const X = abs(x) - .108, Y = y - K[1] - .035; return mix(mix(HELL, DUNKEL, glatt(1.08, .92, hypot((X * .8 + Y * .55) / .085, (Y * .8 - X * .55) / .108)) * glatt(K[2] - .05, K[2] - .1, z)), "#ffaab4", .6 * (1 - glatt(.02, .06, hypot(abs(x) - .175, y - K[1] + .075))) * glatt(K[2] - .02, K[2] - .08, z)); }, augen: [.1, .05, -.158, .062, "#5a3a24"],
        ansaetze: [[-.19, .5, -.25], [.19, .5, -.25], [-.2, .46, .3], [.2, .46, .3]], oben: [[.11, .1, .24]], unten: [[.1, .095, .2]], pfote: [[.1, .055, .12]], beinFarbe: DUNKEL, pfoteFarbe: DUNKEL,
        ohrOrt: [.2, .19, 0], ohr: (q) => muschel(q, 0, .01, .095, .092, .055, DUNKEL, "#565668"),
        mehr: (t) => t.push(["hals", E(0, K[1] - .045, vorn(kopf, 0, K[1] - .045) + .006, .042, .03, .026), { farbe: "#20202a", art: "glanz", flaum: 0, fein: .55 }], laecheln("hals", kopf, K[1] - .1, .06, .028), ["schwanz", E(0, 0, .01, .075), { farbe: DUNKEL }]) };
    },
    mops: () => {
      const FELL = "#e6bd84", DUNKEL = "#3a2c2a", K = [0, .27, -.1], kopf = V(.045, S([0, -.08, .06], [0, .15, -.04], .15, .14), E(0, K[1], K[2], .235, .21, .205), E(.05, K[1] - .075, K[2] - .15, .085, .08, .075), E(-.05, K[1] - .075, K[2] - .15, .085, .08, .075));
      return { farbe: FELL, lid: "#c79a64", hals: [0, .82, -.34], K, schwanz: [0, .74, .42], rumpf: V(.1, E(0, .6, .06, .31, .29, .42), E(0, .64, -.2, .3, .3, .25)), rumpfFarbe: (x, y) => mix(FELL, "#fbe2b8", k01((.46 - y) / .1)),
        kopf, kopfFarbe: (x, y, z) => mix(FELL, DUNKEL, max(glatt(K[2] - .13, K[2] - .18, z) * glatt(K[1] + .03, K[1] - .02, y), .8 * glatt(K[1] + .13, K[1] + .145, y) * glatt(K[1] + .165, K[1] + .15, y) * glatt(.09, .06, abs(x)) * glatt(K[2], K[2] - .06, z))), augen: [.105, .05, -.138, .074, "#5a3216"], lidOffen: .85,
        ansaetze: [[-.16, .46, -.22], [.16, .46, -.22], [-.17, .46, .3], [.17, .46, .3]], oben: [[.08, .07, .2]], unten: [[.07, .065, .18]], pfote: [[.075, .048, .1]],
        ohrOrt: [.165, .14, -.02], ohr: (q) => [[V(.04, E(q * .03, .005, 0, .06, .04, .045, -q * .5), E(q * .07, -.05, -.03, .05, .072, .024, q * .35)), { farbe: DUNKEL, fein: .8 }]],
        mehr: (t) => t.push(["hals", E(0, K[1] - .03, vorn(kopf, 0, K[1] - .03) - .002, .046, .03, .028), { farbe: "#171013", art: "glanz", flaum: 0, fein: .55 }], ["hals", E(0, K[1] - .148, K[2] - .185, .034, .036, .02), { farbe: "#ff7f8c", flaum: 0, art: "glanz", fein: .55 }],
          ["schwanz", kette(.02, [0, -.02, -.02, .05], [0, .1, .05, .047], [.03, .18, .01, .043], [.05, .16, -.08, .038], [.03, .07, -.08, .032], [0, .06, -.02, .026]), { farbe: FELL, fein: .9 }]) };
    },
  };

  // ---------- Personen: Anja (blond, Pferdeschwanz), Marlena (blond, lang), die Frau mit den Autoschlüsseln (schwarz, lang) ----------
  const PERSONEN = {
    anja: { shirt: "#ff4f7d", streif: "#ffd0dc", haar: "#f2c25e", haar2: "#ffe29a", iris: "#3f8fd0", schuh: "#fff7ee", sohle: "#ff7a9a", hose: "#3f6fb8", lang: false },
    marlena: { shirt: "#9a63e0", streif: "#e2ccff", haar: "#efbf62", haar2: "#ffe39e", iris: "#4aa36a", schuh: "#fff7ee", sohle: "#9a63e0", hose: "#4a5fa8", lang: true },
    frau: { shirt: "#18a898", streif: "#b8f2e6", haar: "#2a1a20", haar2: "#5a3a44", iris: "#6a3f22", schuh: "#ffe9c9", sohle: "#18a898", hose: "#465a8c", lang: true },
    // Sonderlevel: Büro (Anke), Pfeil-Duell (Anja, Aylin), Pulli-Werkstatt (Aylin im hellen Pulli)
    anjaBuero: { shirt: "#3b4f96", streif: "#fff6ea", haar: "#e9b95a", haar2: "#ffe29a", iris: "#4f8fc0", schuh: "#3a3f63", sohle: "#23263f", hose: "#33406f", lang: true, blazer: true },
    anke: { shirt: "#5a4596", streif: "#fff6ea", haar: "#dba85a", haar2: "#ffe0a0", iris: "#7a5a34", schuh: "#3a3f63", sohle: "#23263f", hose: "#3a3568", lang: true, kurz: true, blazer: true },
    aylin: { shirt: "#18a898", streif: "#b8f2e6", haar: "#33201f", haar2: "#6b4238", iris: "#6a3f22", schuh: "#ffe9c9", sohle: "#18a898", hose: "#4a4d78", lang: true, haut: "#e9b088" },
    aylinPulli: { shirt: "#fff3e0", streif: "#fff3e0", haar: "#33201f", haar2: "#6b4238", iris: "#6a3f22", schuh: "#ffe9c9", sohle: "#18a898", hose: "#4a4d78", lang: true, haut: "#e9b088", pulli: true },
  };
  function personPlan(wer) {
    const P = PERSONEN[wer], HAUT = P.haut || "#ffd2b0", LANGARM = P.blazer || P.pulli, ROSIG = "#ff9a8a", g = { koerper: [null, 0, 0, 0], kopf: ["koerper", 0, 1.7, -.01], zopf: ["kopf", 0, .05, .13], gesicht: ["kopf", 0, -.045, 0] }, teile = [];
    const rumpf = V(.08, E(0, .98, 0, .165, .13, .125), form([-.2, .95, -.15], [.2, 1.4, .15], (x, y, z) => S([0, 1.04, 0], [0, 1.26, 0], .135, .15).f(x, y, z / .78) * .8), E(0, 1.35, -.01, .18, .13, .128), S([-.15, 1.44, 0], [.15, 1.44, 0], .066));
    const shirt = form([-.26, .98, -.18], [.26, 1.56, .18], (x, y, z) => { let d = rumpf.f(x, y, z) - .018; d = -weichMin(-d, y - 1.0, .02); return -weichMin(-d, hypot(x * 1.05, (y - 1.545) * 1.0, z + .012) - .092, .015); });
    teile.push(["koerper", rumpf, { farbe: (x, y) => mix(P.hose, HAUT, glatt(1.2, 1.25, y)), flaum: .15, weg: [shirt] }], ["koerper", shirt, { flaum: .3, art: P.pulli ? "strick" : "glatt", scharf: P.blazer ? .009 : .016, farbe: (x, y, z) => P.blazer ? mix(P.shirt, mix("#26305c", P.streif, glatt(.0, -.012, abs(x) - (y - 1.2) * .3)), z < 0 && y > 1.14 ? glatt(.016, .008, abs(x) - (y - 1.2) * .3) : 0) : mix(P.shirt, P.streif, P.pulli ? 0 : glatt(.034, .028, abs(y - 1.275))) }],
      ["koerper", S([0, 1.42, 0], [0, 1.62, -.008], .058, .054), { farbe: HAUT, flaum: .15, weg: [shirt] }], ["koerper", form([-.22, .97, -.17], [.22, 1.05, .17], (x, y, z) => hypot(rumpf.f(x, y, z) - .012, y - 1.008) - .015), { farbe: P.streif, flaum: .3, fein: .5 }], ["koerper", ring(0, 1.492, -.004, .083, .016, .12), { farbe: P.streif, flaum: .3, fein: .4 }]);
    // Kopf: runder, freundlicher, mit großen Augen
    const schaedel = V(.05, E(0, .02, 0, .137, .15, .135), E(0, -.05, -.018, .108, .09, .105)), kopf = V(.018, schaedel, E(0, -.022, -.136, .017, .017, .02), E(.135, -.01, .012, .018, .03, .02), E(-.135, -.01, .012, .018, .03, .02));
    teile.push(["kopf", kopf, { fein: .75, flaum: .2, licht: .6, farbe: (x, y, z) => mix(HAUT, ROSIG, .55 * (1 - glatt(.012, .046, hypot(abs(x) - .078, y + .045))) * glatt(-.04, -.08, z) + .25 * (1 - glatt(.01, .03, hypot(x, y + .022, z + .15)))) }]);
    for (const s of [-1, 1]) {
      const X = .054, Y = .006, Z = vorn(schaedel, X, Y) + .016; teile.push(["kopf", kugelNetz([s * X, Y, Z], [.032, .041, .024], s, PI, 16), { art: "auge", farbe: P.iris, flaum: s }]);
      const b = (t) => { const w = PI * t; return [s * (X + cos(w) * .035), Y + sin(w) * .044, Z - .012 - .008 * sin(w)]; };
      teile.push(["kopf", faden([b(-.02), b(.2), b(.5), b(.8), b(.98)], .0062, 10), { farbe: "#2a1614", flaum: 0, ohneSchatten: true }], ["kopf", faden([b(.1), [s * (X + .046), Y + .024, Z - .016], [s * (X + .055), Y + .036, Z - .014]], .004, 4), { farbe: "#2a1614", flaum: 0, ohneSchatten: true }],
        ["kopf", faden([-.6, 0, .7].map((t) => { const x = X + t * .034, y = .068 + (.7 - abs(t)) * .008; return [s * x, y, vorn(schaedel, x, y) - .002]; }), .0065, 6), { farbe: mix(P.haar, "#6a4020", .55), flaum: 0, ohneSchatten: true }]);
    }
    teile.push(laecheln("kopf", schaedel, -.088, .044, .02, "#c23f54", .0075));
    const kappe = V(.03, ohne(E(0, .04, .016, .156, .16, .156), form([-1, -1, -1], [1, 1, 1], (x, y, z) => V(.05, E(0, -.06, -.14, .118, .13, .12), E(0, -.16, 0, .2, .11, .3)).f(x, y, z)), .02), S([-.02, .165, -.075], [.115, .075, -.095], .034, .02), S([-.03, .16, -.08], [-.12, .06, -.085], .03, .018), S([.0, .17, -.07], [.06, .115, -.125], .03, .014));
    const haarFarbe = (x, y, z) => mix(P.haar, P.haar2, .75 * glatt(-.05, .19, y - z * .25));
    teile.push(["kopf", kappe, { art: "haar", farbe: haarFarbe, flaum: .35, fein: .8 }]);
    if (P.lang) teile.push(["zopf", V(.05, E(0, -.1, -.045, .15, .2, .075), P.kurz ? E(0, -.16, -.03, .15, .1, .09) : kette(.04, [0, -.12, -.03, .12], [0, -.29, -.02, .085], [0, -.37, .0, .04]), ...[-1, 1].map((s) => kette(.03, [s * .125, .0, -.14, .036], [s * .142, P.kurz ? -.1 : -.14, -.155, .038], [s * .13, P.kurz ? -.2 : -.27, -.15, P.kurz ? .032 : .024]))), { art: "haar", farbe: (x, y) => mix(P.haar, P.haar2, .6 * glatt(-.05, -.32, y) + .15), flaum: .35, fein: .9 }]);
    else teile.push(["zopf", ring(0, .012, .028, .03, .017, 1.1), { farbe: P.shirt, flaum: .3, fein: .55 }], ["zopf", kette(.04, [0, .0, .03, .036], [0, -.03, .1, .056], [0, -.13, .14, .062], [0, -.24, .125, .045], [.01, -.33, .09, .012]), { art: "haar", farbe: (x, y) => mix(P.haar, P.haar2, .3 + .6 * glatt(-.1, -.3, y)), flaum: .35, fein: .85 }]);
    for (const s of [-1, 1]) {
      const n = s < 0 ? "R" : "L"; g["bein" + n] = ["koerper", s * .088, .92, 0]; g["knie" + n] = ["bein" + n, 0, -.44, 0]; g["arm" + n] = ["koerper", s * .2, 1.445, 0]; g["hand" + n] = ["arm" + n, 0, -.27, 0];
      teile.push(["bein" + n, S([0, .02, 0], [0, -.44, 0], .092, .067), { farbe: P.hose, flaum: .3 }], ["knie" + n, S([0, 0, 0], [0, -.33, 0], .067, .056), { farbe: (x, y) => mix(P.hose, HAUT, 0), flaum: .3 }], ["knie" + n, form([-.09, -.38, -.09], [.09, -.3, .09], (x, y, z) => hypot(hypot(x, z) - .052, (y + .345) * .7) - .017), { farbe: mix(P.hose, "#cfe0ff", .45), flaum: .3, fein: .8 }],
        ["knie" + n, S([0, -.33, 0], [0, -.41, 0], .042, .04), { farbe: "#ffffff", flaum: .3, fein: .8 }],
        ["knie" + n, V(.03, E(0, -.435, -.05, .06, .048, .118), E(0, -.40, .012, .053, .052, .058)), { farbe: (x, y, z) => mix(P.schuh, P.streif, glatt(.008, .003, abs(abs(z + .055) - .02) - .002) * glatt(-.42, -.41, y)), flaum: .2, fein: .8 }], ["knie" + n, form([-.075, -.5, -.18], [.075, -.45, .085], (x, y, z) => { const q = E(0, 0, -.045, .066, .5, .125).f(x, 0, z); return hypot(max(q, 0), max(abs(y + .474) - .012, 0)) - .008 + min(max(q, abs(y + .474) - .012), 0); }), { farbe: P.sohle, flaum: 0, fein: .8 }]);
      const aermel = S([0, .005, 0], [s * .008, LANGARM ? -.27 : -.1, 0], .068, LANGARM ? .058 : .064);
      if (LANGARM) teile.push(["hand" + n, form([-.08, -.26, -.08], [.08, .08, .08], (x, y, z) => -weichMin(-S([0, 0, 0], [0, -.23, 0], .058, .05).f(x, y, z), y + .225, .015)), { farbe: P.shirt, art: P.pulli ? "strick" : "glatt", flaum: .3, fein: .85 }]);
      teile.push(["arm" + n, S([0, 0, 0], [0, -.27, 0], .05, .042), { farbe: HAUT, flaum: .15, weg: [form(aermel.lo, aermel.hi, (x, y, z) => max(aermel.f(x, y, z), (LANGARM ? -.3 : -.1) - y))] }], ["arm" + n, form(aermel.lo, aermel.hi, (x, y, z) => -weichMin(-aermel.f(x, y, z), y + (LANGARM ? .34 : .125), .02)), { farbe: (x, y) => mix(P.shirt, P.streif, LANGARM ? 0 : glatt(-.1, -.107, y)), flaum: .3, fein: .85 }],
        ["hand" + n, V(.02, S([0, 0, 0], [0, -.23, 0], .042, .034), E(0, -.29, -.005, .042, .056, .048), S([0, -.26, -.03], [-s * .008, -.29, -.07], .018, .015)), { farbe: HAUT, flaum: .15, fein: .85 }]);
    }
    return { gelenke: g, teile };
  }
  function personBauen(wer) {
    const G = aufstellen("person-" + wer, () => personPlan(wer));
    G.kopf.scale.setScalar(1.2);
    return { ...zweiBeiner(G), k: G.koerper, zopf: G.zopf, kopf: G.kopf, gesicht: G.gesicht };
  }
  // Person mit Halsgelenk am Kopf, für die Sonderlevel. Arme und Beine: erst +x, dann -x. zone(treffer) sagt, was ein Wurf getroffen hat.
  function person(wer) {
    const p = personBauen(wer), kopf = new T.Group(), v = new T.Vector3(); kopf.position.set(0, 1.525, -.01); const brust = new T.Group(); brust.position.y = 1.2; p.k.add(kopf, brust); kopf.add(p.kopf); p.kopf.position.set(0, .175, 0);
    const [beinR, beinL] = p.beine, [armR, armL] = p.arme;
    armL.oben.rotation.z = .07; armR.oben.rotation.z = -.07;
    const zone = (h) => {
      const g = h.object.parent, l = g.worldToLocal(v.copy(h.point)), lang = PERSONEN[wer].blazer || PERSONEN[wer].pulli;
      if (g === p.kopf) return { zone: l.z < -.05 && l.y < .085 ? "gesicht" : "haar", knochen: kopf };
      if (g === p.zopf) return { zone: "haar", knochen: kopf };
      if (g === p.k) return { zone: l.y < 1.01 ? "hose" : l.y > 1.51 ? "haut" : "pulli", knochen: brust };
      for (const a of p.arme) if (g === a.oben || g === a.unten) return { zone: (g === a.oben ? lang || l.y > -.1 : lang && l.y > -.23) ? "pulli" : "haut", knochen: g };
      return { zone: "hose", knochen: g };
    };
    return { gruppe: p.gruppe, k: p.k, koerper: p.k, brust, kopf, zopf: p.zopf, schwanz: p.zopf, beine: [beinL, beinR], arme: [armL, armR], mensch: true, scheitel: .37, zone };
  }
  const mitMuetze = (p) => { if (weihnachten) { const h = teil("weihnacht", WEIHNACHTSHUT); h.scale.setScalar(.98); h.position.set(0, .0, 0); h.rotation.set(-.12, 0, .08); p.kopf.add(h); } return p; };
  // kopf liegt bei Verfolgerin und Passantin nur über zopf.parent offen (wie bisher)
  const nurPerson = ({ gruppe, k, beine, arme, zopf }) => ({ gruppe, k, beine, arme, zopf });
  const anjaBauen = () => nurPerson(mitMuetze(personBauen("anja"))), frauBauen = () => nurPerson(personBauen("frau")), marlenaBauen = () => nurPerson(mitMuetze(personBauen("marlena")));
  function anjaFigur() {                                         // Anja als spielbare Figur (ab Stufe 150)
    const p = personBauen("anja"), hals = new T.Group(); hals.position.set(0, 1.52, 0); p.k.add(hals); hals.add(p.kopf); p.kopf.position.y -= 1.52;
    const halsAnker = new T.Group(); halsAnker.position.set(0, -.12, .05); hals.add(halsAnker);
    return { gruppe: p.gruppe, koerper: p.k, hals, halsAnker, kopf: p.kopf, gesichtAnker: p.gesicht, beine: p.beine, arme: p.arme, schwanz: p.zopf, augen: [], ohren: [], mensch: true, ...FIGUR_INFO.anja };
  }

  // Maße je Figur für Kamera, Ausstattung, Schutzblase und Cockpit
  const INFO = (name, blick, rueckenY, blaseY, blaseS, cockpit, kopfSkala, halsSkala, ganz, ruecken, mehr = {}) => ({ name, blick, rueckenY, blaseY, blaseS, cockpit, kopfSkala, halsSkala, fotoGanz: ganz, fotoRuecken: ruecken, ...mehr });
  const FIGUR_INFO = {
    giraffe: INFO("Fröbelinchen", 1.3, -.3, .95, .92, [0, .4, 1], 1.5, 1.35, [[0, 1.05, -.1], [2.6, 1.75, -3.7]], [[0, 1.0, .1], [1.8, 2.1, 2.3]], { rueckenS: .85, rueckenAnker: [0, .97, .33], handY: -.2 }),
    leo: INFO("Leo", .85, -.5, .72, 1, [.12, .4, .55], 1.12, 1, [[0, .75, -.1], [2.3, 1.6, -3.3]], [[0, 1.2, .1], [1.7, 2.3, 2.2]]),
    hase: INFO("Rambo Rabbit", .95, -.61, .75, 1, [.05, .4, .6], 1.15, .9, [[0, .85, -.1], [2.3, 1.6, -3.2]], [[0, 1.1, .1], [1.6, 2.1, 2.0]]),
    baer: INFO("Baylin", 1.05, -.43, .85, 1.15, [-.05, .35, .48], 1.5, 1.35, [[0, .95, -.1], [2.7, 1.8, -3.7]], [[0, 1.25, .1], [1.9, 2.4, 2.3]]),
    elefant: INFO("Jensfant", 1.3, -.07, 1.05, 1.4, [-.15, .35, .38], 2, 1.8, [[0, 1.2, -.2], [3.4, 2.2, -4.6]], [[0, 1.55, .1], [2.4, 3, 2.8]]),
    affe: INFO("Momo", .95, -.55, .75, 1, [0, .4, .6], 1.2, .9, [[0, .85, -.1], [2.3, 1.6, -3.2]], [[0, 1.1, .1], [1.6, 2.1, 2.0]]),
    pinguin: INFO("Pingo", .95, -.43, .7, 1.05, [-.1, .38, .6], 1.3, 1.2, [[0, .75, -.1], [2.3, 1.5, -3.2]], [[0, 1.0, .1], [1.6, 2, 2.0]]),
    koala: INFO("Kalle", .9, -.57, .7, 1, [.05, .4, .58], 1.45, 1.1, [[0, .8, -.1], [2.3, 1.6, -3.2]], [[0, 1.05, .1], [1.6, 2.1, 2.0]]),
    anja: INFO("Anja", 1.2, .33, .95, .9, [-.75, .25, 1], .95, .6, [[0, 1.0, 0], [2.4, 1.7, -3.6]], [[0, 1.35, .1], [1.5, 2.1, 1.9]], { rueckenS: .62, rueckenAnker: [0, 1.36, .19] }),
    katze: INFO("Mimi", .85, -.67, .7, .95, [.1, .4, .62], 1.12, .85, [[0, .75, -.1], [2.2, 1.5, -3.1]], [[0, .95, .1], [1.5, 2, 1.9]]),
    fuchs: INFO("Ferdi", .85, -.67, .7, .95, [.1, .4, .62], 1.08, .85, [[0, .75, -.1], [2.2, 1.5, -3.1]], [[0, .95, .1], [1.5, 2, 1.9]]),
    panda: INFO("Paula", .95, -.52, .72, 1.05, [.05, .4, .58], 1.5, 1.15, [[0, .82, -.1], [2.4, 1.6, -3.3]], [[0, 1.08, .1], [1.7, 2.2, 2.1]]),
    pip: INFO("Fröbelix", 1.1, -.35, .85, 1.15, [-.05, .38, .55], 1.9, 1.4, [[0, .85, -.1], [2.4, 1.7, -3.4]], [[0, 1.15, .1], [1.7, 2.2, 2.1]]),
    igel: INFO("Schnäuzchen", .8, -.6, .72, 1.05, [.05, .4, .6], 1.45, 1.1, [[0, .8, -.1], [2.3, 1.6, -3.2]], [[0, 1.05, .1], [1.6, 2.1, 2.0]]),
    mops: INFO("Fips", .9, -.6, .7, 1, [.05, .4, .6], 1.35, 1.05, [[0, .8, -.1], [2.3, 1.55, -3.2]], [[0, 1.02, .1], [1.6, 2.1, 2.0]]),
  };
  const FIGUREN = {};
  for (const id of Object.keys(FIGUR_INFO)) FIGUREN[id] = { name: FIGUR_INFO[id].name, bauen: id === "giraffe" ? giraffeBauen : id === "anja" ? anjaFigur : () => tierBauen(id, PLAENE[id]) };
  const figurBauen = (id) => (FIGUREN[id] || FIGUREN.giraffe).bauen();

  // ---------- Ausstattung aus dem Sterne-Shop ----------
  // Jedes Teil ist ein Netz mit demselben Plüschmaterial; Gold, Silber und Leuchtendes bekommen ein eigenes. Maße gelten für kopfSkala 1.
  let METALL = null, LEUCHT = null, FEDER = null;
  const metall = () => METALL ||= new T.MeshStandardMaterial({ vertexColors: true, metalness: .45, roughness: .28, emissive: "#6a4300", emissiveIntensity: .35 });
  const leucht = () => LEUCHT ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: "#ff7a10", emissiveIntensity: 1.1 });
  const feder = () => FEDER ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: "#8a60ff", emissiveIntensity: .12, transparent: true, opacity: .8, side: T.DoubleSide });
  const teilNetze = {};
  function teil(id, liste) {                                      // liste() → { stoff: [[Form, Angaben], …] }
    const n = teilNetze[id] ||= Object.entries(liste()).map(([stoff, t]) => [stoff, netzeBauen({ gelenke: { a: [null, 0, 0, 0] }, teile: t.map(([p, o]) => ["a", p, { fein: .62, flaum: .4, ...o }]) }).a]);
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
  function fluegelNetz(umriss, fa, fb, fc, q, zacken = 0) {
    const f = new T.Shape(); f.moveTo(0, 0); for (const b of umriss) f.bezierCurveTo(...b);
    const g = new T.ShapeGeometry(f, 14), roh = g.attributes.position.array, idx = [...g.index.array], P = [...roh], N = [], C = [];
    const punkte = []; for (let i = 0; i < roh.length; i += 3) punkte.push([roh[i], roh[i + 1]]);
    for (let runde = 0; runde < 3; runde++) { const neu = [], kanten = new Map(), mitte = (a, b) => { const k = a < b ? a + "," + b : b + "," + a; if (!kanten.has(k)) { kanten.set(k, punkte.length); punkte.push([(punkte[a][0] + punkte[b][0]) / 2, (punkte[a][1] + punkte[b][1]) / 2]); } return kanten.get(k); };
      for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], x = mitte(a, b), y = mitte(b, c), z = mitte(c, a); neu.push(a, x, z, x, b, y, z, y, c, x, y, z); } idx.length = 0; idx.push(...neu); if (punkte.length > 500) break; }
    P.length = 0; for (const [x, y] of punkte) { const r = hypot(x, y), w = Math.atan2(y, x + .02), ader = sin(w * 9) * .5 + .5; P.push(x * q, y, .1 * x * x + .025 * ader * min(r * 2, 1) * (zacken || .5)); const n = [-.2 * x * q, 0, 1], l = hypot(...n); N.push(n[0] / l, 0, 1 / l); C.push(...mix(mix(fa, fb, klemme(r / .85)), fc, .55 * glatt(.82, 1, ader) * klemme(r * 2))); }
    if (q < 0) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]];
    return { P, N, I: idx, C };
  }
  const versetzt = (n, [x, y, z], s, [rx, ry]) => { const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0)), new T.Vector3(s, s, s)), v = new T.Vector3(); for (let i = 0; i < n.P.length; i += 3) { v.set(n.P[i], n.P[i + 1], n.P[i + 2]).applyMatrix4(m).toArray(n.P, i); v.set(n.N[i], n.N[i + 1], n.N[i + 2]).transformDirection(m).toArray(n.N, i); } return n; };
  const FEE = [[.18, .42, .72, .62, .82, .36], [.86, .2, .62, .1, .5, .03], [.72, -.02, .72, -.3, .5, -.32], [.3, -.34, .1, -.16, 0, 0]], DRACHE = [[.2, .42, .6, .56, .92, .34], [.78, .26, .74, .14, .76, .02], [.62, .08, .56, .0, .55, -.14], [.42, -.04, .34, -.1, .3, -.22], [.2, -.1, .1, -.06, 0, 0]];

  // Preise in Sternen. platz: pro Platz trägt die Figur nur ein Teil; kopf/gesicht/ohr sitzen am Kopf, hals am Hals, ruecken am Körper.
  const A = (name, preis, platz, liste, liegend) => ({ name, preis, platz, liegend, liste });
  const AUSSTATTUNG = {
    blume: A("Blume am Ohr", 150, "ohr", () => ({ stoff: [...kreis(6, (w) => [E(.2 + cos(w) * .056, .17 + sin(w) * .056, .02, .042, .034, .02, w), { farbe: "#ff6b9a" }]), [E(.2, .17, .005, .033, .033, .024), { farbe: "#ffd23f" }]] })),
    schleife: A("Haarschleife", 200, "ohr", () => ({ stoff: [...[-1, 1].map((s) => [V(.02, S([-.13, .21, .01], [-.13 + s * .1, .212, .01], .016, .05), E(-.13 + s * .1, .212, .01, .04, .062, .036)), { farbe: "#ff6fae" }]), [E(-.13, .212, .002, .032, .036, .03), { farbe: "#ff9cc8" }]] })),
    muetze: A("Bommelmütze", 250, "kopf", () => ({ stoff: [[abUnten(E(0, .13, .02, .178, .25, .178), .13), { farbe: (x, y) => mix(ROT, WEISS, glatt(.012, .006, abs(y - .245) - .012)), scharf: .007, art: "strick", flaum: .7, fein: .85 }], [ring(0, .145, .02, .165, .043), { farbe: WEISS, flaum: 1, fein: .85 }], [E(0, .42, .02, .072), { farbe: WEISS, flaum: 1, fein: .8 }]] })),
    fliege: A("Fliege", 300, "hals", () => ({ stoff: [...[-1, 1].map((s) => [V(.03, S([0, .14, -.27], [s * .1, .175, -.27], .022, .034), S([0, .14, -.27], [s * .1, .105, -.27], .022, .034)), { farbe: ROT }]), [E(0, .14, -.285, .03, .034, .026), { farbe: "#ff7078" }]] })),
    brille: A("Sonnenbrille", 300, "gesicht", () => ({ stoff: [...[-1, 1].map((s) => [E(s * .098, .055, -.155, .082, .064, .024), { farbe: (x, y) => mix("#ff6a3a", "#2b2140", glatt(.0, .1, y)), art: "glanz", flaum: 0 }]), ...[-1, 1].map((s) => [faden([[s * .17, .08, -.14], [s * .19, .08, -.03], [s * .185, .06, .06]], .009, 6, .9), { farbe: "#1c1830", flaum: 0 }]), [faden([[-.05, .075, -.17], [0, .088, -.178], [.05, .075, -.17]], .011, 5, .9), { farbe: "#1c1830", flaum: 0 }]] })),
    kappe: A("Basecap", 350, "kopf", () => ({ stoff: [[abUnten(E(0, .1, .02, .182, .19, .185), .1), { farbe: (x, y, z) => mix("#2f7fe8", WEISS, glatt(.0, -.03, z + .06) * glatt(.075, .06, hypot(x, y - .19))), fein: .85 }], [form([-.17, .07, -.37], [.17, .24, -.05], (x, y, z) => { const q = E(0, 0, -.14, .145, .5, .2).f(x, 0, z); return hypot(max(q, 0), max(abs(y - .15 + x * x * 1.3 + (z + .16) * .25) - .006, 0)) - .012 + min(max(q, abs(y - .15 + x * x * 1.3 + (z + .16) * .25) - .006), 0); }), { farbe: "#1b5cc0", fein: .45 }], [E(0, .29, .02, .024, .016, .024), { farbe: WEISS }]] })),
    schal: A("Ringelschal", 400, "hals", () => { const S1 = (x, y, z) => mix(WEISS, ROT, glatt(-.15, .15, sin(Math.atan2(x, -z - .1) * 10))); return { stoff: [[ring(0, .12, -.1, .195, .062, .25), { farbe: S1, scharf: .008, art: "strick", flaum: .8, fein: .9 }], [kette(.03, [.08, .1, -.3, .05], [.1, -.03, -.33, .05], [.12, -.17, -.315, .055]), { farbe: (x, y) => mix(WEISS, ROT, glatt(-.15, .15, sin(y * 55))), scharf: .008, flaum: .8, fein: .85 }]] }; }),
    partyhut: A("Partyhut", 500, "kopf", () => ({ stoff: [[form([-.12, .1, -.12], [.2, .52, .16], (x, y, z) => S([0, .13, .02], [.075, .45, .02], .125, .012).f(x, y, z)), { farbe: (x, y, z) => { const t = (y * 11 - x * 1.4 + 8) % 4, f = ["#ff5f8f", "#ffd23f", "#43c2f5", "#6fd36b"]; return f[Math.floor(t) % 4]; }, scharf: .006, fein: .6, flaum: .2 }], [ring(0, .125, .02, .125, .022), { farbe: "#fff0a8", flaum: 1 }], [E(.082, .475, .02, .05), { farbe: "#ffd23f", flaum: 1 }]] })),
    herzbrille: A("Herzbrille", 600, "gesicht", () => ({ stoff: [...[-1, 1].map((s) => [herz(s * .098, .058, -.165, .085), { farbe: (x, y) => mix("#ff3f7f", "#ffa8cc", glatt(.0, .12, y)), art: "glanz", flaum: 0, fein: .5 }]), ...[-1, 1].map((s) => [faden([[s * .17, .08, -.155], [s * .19, .08, -.03], [s * .185, .06, .06]], .009, 6, .9), { farbe: "#ff3f7f", flaum: 0 }]), [faden([[-.04, .07, -.17], [0, .08, -.175], [.04, .07, -.17]], .011, 5, .9), { farbe: "#ff3f7f", flaum: 0 }]] })),
    kopfhoerer: A("Kopfhörer", 650, "ohr", () => ({ stoff: [[faden(Array.from({ length: 9 }, (_, i) => { const w = i / 8 * PI; return [cos(w) * .2, .07 + sin(w) * .2, .02]; }), .02, 24, 1), { farbe: "#343a5c", flaum: 0 }], ...[-1, 1].map((s) => [E(s * .2, .05, .02, .036, .075, .075), { farbe: ROT, art: "glanz", flaum: 0 }]), ...[-1, 1].map((s) => [E(s * .178, .05, .02, .036, .08, .08), { farbe: "#343a5c", flaum: .6 }])] })),
    rucksack: A("Rucksack", 700, "ruecken", () => ({ stoff: [[V(.06, kasten(0, 1.62, .18, .2, .16, .24, .1), E(0, 1.7, .16, .19, .1, .2)), { farbe: "#ff9430" }], [kasten(0, 1.76, .23, .14, .06, .12, .05), { farbe: "#2f7fe8" }], [kasten(0, 1.8, -.03, .16, .035, .05, .03), { farbe: "#e2741a" }], [E(0, 1.825, .23, .022), { farbe: GOLD }], ...[-1, 1].map((s) => [faden([[s * .16, 1.6, -.05], [s * .27, 1.42, -.1], [s * .3, 1.2, 0], [s * .27, 1.35, .2], [s * .17, 1.55, .35]], .028, 12, .9), { farbe: "#2f7fe8" }])] }), true),
    medaille: A("Goldmedaille", 800, "hals", () => ({ stoff: [[ring(0, .1, -.12, .165, .02, .3), { farbe: "#2f7fe8", flaum: .2, fein: .5 }], [S([.05, .07, -.32], [.02, .02, -.365], .02), { farbe: "#2f7fe8", flaum: .2 }], [S([-.05, .07, -.32], [-.02, .02, -.365], .02), { farbe: ROT, flaum: .2 }]], metall: [[E(0, -.03, -.375, .085, .085, .02), { farbe: GOLD }], [sternForm(0, -.03, -.396, .062, .016), { farbe: "#fff0b0", fein: .45 }]] })),
    zauberhut: A("Zauberhut", 900, "kopf", () => ({ stoff: [[scheibe(0, .148, .02, .285, .016, .014), { farbe: "#5a35b0" }], [abUnten(kette(.05, [0, .13, .02, .165], [0, .32, .03, .105], [.02, .5, .05, .06], [.09, .63, .07, .022]), .14), { farbe: (x, y) => mix("#6a3fd0", "#a06cf0", glatt(.15, .6, y)), fein: .85 }], [ring(0, .172, .02, .163, .02), { farbe: "#ffb52e", flaum: .2 }]], metall: [[sternForm(.06, .29, -.105, .055, .02), { farbe: GOLD, fein: .45 }], [sternForm(-.04, .41, -.055, .045, .02), { farbe: GOLD, fein: .45 }], [E(.09, .64, .07, .032), { farbe: GOLD }]] })),
    umhang: A("Heldenumhang", 1200, "ruecken", () => {     // weit ausgestelltes Tuch über dem Rücken, am Saum gewellt
      const n = 22, l = 12, P = [], N = [], I = [], C = [];
      for (const s of [1, -1]) for (let j = 0; j <= l; j++) for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, v = j / l, w = u * (1.35 - .25 * v), R = .34 + .16 * v, wel = .03 * v * sin(u * 11), d = s > 0 ? 0 : .012;
        P.push(sin(w) * (R + wel - d), 1.545 - R * .95 + cos(w) * (R + wel - d) * .95, -.33 + v * 1.12 + .04 * cos(u * PI) * v); N.push(s * sin(w), s * cos(w), .1); C.push(...mix(s > 0 ? "#cf2234" : "#ffb52e", s > 0 ? "#9c1630" : "#e07a1a", v * .8)); }
      const m = (n + 1) * (l + 1); for (let s = 0; s < 2; s++) for (let j = 0; j < l; j++) for (let i = 0; i < n; i++) { const a = s * m + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; if (s) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
      return { stoff: [[{ P, N, I, C }, { flaum: 0, ohneSchatten: true }]], metall: [[E(0, 1.55, -.34, .05, .05, .03), { farbe: GOLD }]] }; }, true),
    fluegel: A("Feenflügel", 1500, "ruecken", () => ({ feder: [-1, 1].map((s) => [versetzt(fluegelNetz(FEE, "#ff86d2", "#5f8cff", "#ffe0ff", s), [s * .1, 1.6, -.02], 1.45, [-.2, s * -.5]), { flaum: 0, ohneSchatten: true }]) })),
    krone: A("Goldkrone", 2000, "kopf", () => ({ metall: [[form([-.17, .13, -.15], [.17, .36, .19], (x, y, z) => { const w = Math.atan2(x, z - .02), h = .235 + .085 * abs(cos(w * 3)) ** 1.6; return hypot(max(abs(hypot(x, z - .02) - .145 - (y - .16) * .12) - .008, 0), max(abs(y - (h + .15) / 2) - (h - .15) / 2, 0)) - .012; }), { farbe: GOLD, fein: .45 }], ...kreis(6, (w) => [E(sin(w) * .17, .325, .02 + cos(w) * .17, .022), { farbe: "#fff0b0" }])], stoff: kreis(6, (w, i) => [E(sin(w) * .158, .195, .02 + cos(w) * .158, .022, .026, .022), { farbe: ["#ff3f6a", "#3fb0ff", "#4fd68a"][i % 3], art: "glanz", flaum: 0 }]) })),
    sternspange: A("Sternspange", 520, "ohr", () => ({ metall: [[sternForm(-.17, .2, .0, .095, .03), { farbe: GOLD, fein: .55 }]] })),
    krawatte: A("Krawatte", 650, "hals", () => ({ stoff: [[E(0, .13, -.285, .042, .034, .026), { farbe: "#a06cf0" }], [form([-.08, -.2, -.36], [.08, .12, -.26], (x, y, z) => { const t = klemme((.1 - y) / .24), b = .022 + .04 * t; return (hypot(max(abs(x) - b * (y < -.12 ? max(1 + (y + .12) * 11, 0) : 1), 0), max(abs(z + .295 + .03 * t) - .008, 0), max(y - .1, -.205 - y, 0)) - .01) * .8; }), { farbe: (x, y) => mix("#6a3fd0", "#ffcf4a", glatt(-.1, .2, sin((x + y) * 95) - .55)), scharf: .006 }]] })),
    perlenkette: A("Perlenkette", 780, "hals", () => ({ stoff: kreis(20, (w) => [E(cos(w) * .18, .11 - sin(w) * .18 * .247, -.1 + sin(w) * .18 * .969, .032), { farbe: "#fff4ea", art: "glanz", flaum: .5, fein: .9 }]) })),
    heldenmaske: A("Heldenmaske", 850, "gesicht", () => ({ stoff: [[ohne(V(.03, E(.088, .06, -.15, .1, .066, .032, .2), E(-.088, .06, -.15, .1, .066, .032, -.2)), form([-1, -1, -1], [1, 1, 1], (x, y) => hypot((abs(x) - .092) / 1.25, y - .058) - .04), .008), { farbe: ROT }], spange(ROT)] })),
    taucherbrille: A("Taucherbrille", 910, "gesicht", () => ({ stoff: [[kasten(0, .06, -.145, .16, .078, .04, .04), { farbe: "#ff9430" }], [kasten(0, .06, -.168, .132, .054, .03, .026), { farbe: (x, y) => mix("#0f9fc0", "#aef4ff", k01(x * 2.5 + y * 6)), art: "glanz", flaum: 0 }], spange("#343a5c")] })),
    blumenkranz: A("Blumenkranz", 1040, "kopf", () => ({ stoff: [[ring(0, .16, .02, .165, .02), { farbe: "#4fae4a" }], ...kreis(9, (w, i) => [V(.012, ...kreis(5, (a) => E(cos(w) * .172 + cos(a) * .027 * -sin(w), .18 + sin(a) * .027, .02 + sin(w) * .172 + cos(a) * .027 * cos(w), .023))), { farbe: ["#ff6b9a", "#ffd23f", WEISS, "#a06cf0"][i % 4] }]), ...kreis(9, (w, i) => [E(cos(w) * .196, .18, .02 + sin(w) * .196, .016), { farbe: i % 4 === 1 ? "#ff8a3d" : "#ffd23f" }])] })),
    cowboyhut: A("Cowboyhut", 1170, "kopf", () => ({ stoff: [[form([-.36, .1, -.3], [.36, .3, .34], (x, y, z) => { const q = E(0, 0, .02, .33, .5, .29).f(x, 0, z), Y = y - .15 - .95 * max(abs(x) - .14, 0) ** 1.35 - .35 * max(-z - .12, 0); return (hypot(max(q, 0), max(abs(Y) - .008, 0)) - .014 + min(max(q, abs(Y) - .008), 0)) * .7; }), { farbe: "#a8703c", fein: .55 }], [ohne(abUnten(V(.04, E(0, .2, .02, .165, .16, .16), E(0, .3, .02, .12, .07, .125)), .14), S([0, .385, -.1], [0, .385, .14], .045), .03), { farbe: "#b87c44", fein: .8 }], [ring(0, .205, .02, .162, .02), { farbe: "#5a3018", flaum: .2 }]], metall: [[sternForm(0, .2, -.178, .046, .016), { farbe: GOLD, fein: .45 }]] })),
    wikingerhelm: A("Wikingerhelm", 1560, "kopf", () => ({ metall: [[abUnten(E(0, .12, .02, .182, .195, .185), .12), { farbe: "#c6d2e2", fein: .85 }], ...kreis(8, (w) => [E(cos(w) * .192, .145, .02 + sin(w) * .192, .015), { farbe: GOLD }])], stoff: [[ring(0, .14, .02, .176, .026), { farbe: "#a8703c", flaum: .2 }], ...[-1, 1].map((s) => [kette(.03, [s * .165, .19, .02, .05], [s * .25, .22, .02, .042], [s * .3, .31, .02, .028], [s * .295, .4, .02, .01]), { farbe: (x, y) => mix("#e8cf9a", "#fffdf2", glatt(.2, .38, y)), flaum: .3 }])] })),
    jetpack: A("Jetpack", 1950, "ruecken", () => ({ metall: [-1, 1].map((s) => [S([s * .115, 1.66, .02], [s * .115, 1.66, .34], .1, .096), { farbe: "#d2dcea", fein: .8 }]), stoff: [[kasten(0, 1.62, .18, .07, .07, .15, .03), { farbe: ROT }], ...[-1, 1].map((s) => [E(s * .115, 1.66, -.03, .1, .1, .1), { farbe: ROT, art: "glanz", flaum: 0 }]), ...[-1, 1].map((s) => [S([s * .115, 1.66, .4], [s * .115, 1.66, .45], .05, .075), { farbe: "#343a5c", flaum: 0 }])], leucht: [-1, 1].map((s) => [S([s * .115, 1.66, .49], [s * .115, 1.66, .74], .062, .008), { farbe: (x, y, z) => mix("#fff2a0", "#ff7a1a", glatt(.5, .7, z)), ohneSchatten: true }]) }), true),
    drachenfluegel: A("Drachenflügel", 2600, "ruecken", () => ({ stoff: [-1, 1].flatMap((s) => { const n = versetzt(fluegelNetz(DRACHE, "#1f9a5a", "#7fe06a", "#d8ff8a", s, 1.4), [s * .12, 1.62, .0], 1.75, [-.15, s * -.45]), h = { ...n, N: n.N.map((v) => -v), P: n.P.map((v, i) => v - n.N[i] * .006), I: n.I.flatMap((v, i, a) => i % 3 ? [] : [a[i], a[i + 2], a[i + 1]]) }; return [[n, { flaum: .3, ohneSchatten: true }], [h, { flaum: .3, ohneSchatten: true }], [versetzt(faden([[0, 0, 0], [s * .3, .33, .02], [s * .62, .42, .05], [s * .92, .34, .09]], .026, 12, .4), [s * .12, 1.62, .0], 1.75, [-.15, s * -.45]), { farbe: "#157a48" }]]; }) })),
  };
  for (const [id, a] of Object.entries(AUSSTATTUNG)) a.bauen = () => teil(id, a.liste);

  function ausstattungSetzen(sp, ids) {
    for (const ort of [sp.kopf, sp.hals, sp.halsAnker, sp.gesichtAnker, sp.koerper]) if (ort) for (const k of [...ort.children]) if (k.userData.ausstattung) ort.remove(k);
    for (const id of ids) {
      const a = AUSSTATTUNG[id]; if (!a) continue;
      const teilG = a.bauen(); teilG.userData.ausstattung = true;
      if (a.platz === "ruecken" && sp.rueckenAnker) {    // aufrechte Figur: Rückenteile an den Rücken setzen, liegende Teile (Rucksack, Umhang, Jetpack) aufrichten
        const halter = new T.Group(); halter.userData.ausstattung = true; teilG.userData.ausstattung = false;
        teilG.position.set(0, -1.5, -.15); if (a.liegend) halter.rotation.x = PI / 2 - .14;
        halter.position.set(...sp.rueckenAnker); halter.scale.setScalar(sp.rueckenS || 1); halter.add(teilG); sp.koerper.add(halter); continue;
      }
      if (a.platz === "ruecken") { teilG.position.y += sp.rueckenY || 0; if (sp.rueckenS) teilG.scale.setScalar(sp.rueckenS); }   // Anja: Rückenteile kleiner
      else teilG.scale.setScalar((a.platz === "hals" ? sp.halsSkala : sp.kopfSkala) || 1);   // große Köpfe bekommen große Mützen
      (a.platz === "hals" ? (sp.halsAnker || sp.hals) : a.platz === "ruecken" ? sp.koerper : a.platz === "gesicht" && sp.gesichtAnker || sp.kopf).add(teilG);
    }
    // Weihnachtsmütze für jede Figur, solange keine andere Kopfbedeckung gewählt ist
    if (weihnachten && !ids.some((id) => AUSSTATTUNG[id] && AUSSTATTUNG[id].platz === "kopf")) { const h = teil("weihnacht", WEIHNACHTSHUT); h.userData.ausstattung = true; h.scale.setScalar(sp.kopfSkala || 1); sp.kopf.add(h); }
  }
  return { FIGUREN, FIGUR_INFO, figurBauen, giraffeBauen, leoBauen: FIGUREN.leo.bauen, anjaBauen, frauBauen, marlenaBauen, person, AUSSTATTUNG, ausstattungSetzen };
}

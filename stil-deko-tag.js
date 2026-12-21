// Deko für Kita-Garten, Bauernhof und Am See im Farbenwind-Look.
// Jedes Ding ist ein einziges Netz mit Vertexfarben (Verläufe und Verschattung eingebacken), alle teilen sich ein Material.
// Die Formen entstehen einmal beim Laden und werden danach nur noch gedreht und skaliert.
export function dekoTag(T, H) {
  const { STIL, handy, bewege, schnee } = H, PI = Math.PI;
  const zufall = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  let saat = 7; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, zz = (a, b) => a + zf() * (b - a);   // eigene Folge nur für die Formen
  const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const farbe = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  const misch = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const paar = (dunkel, hell) => [farbe(dunkel), farbe(hell)];

  // ---------- Material ----------
  const wehen = `
    #ifdef USE_INSTANCING
      mat4 dM = modelMatrix * instanceMatrix;
    #else
      mat4 dM = modelMatrix;
    #endif
    vec2 ort = vec2( dM[ 3 ].x, dM[ 3 ].z );
    float boe = .6 + .4 * sin( sZeit * .7 + ort.x * .11 + ort.y * .07 );
    float wd = art.x;
    transformed.x += wd * ( boe * sin( sZeit * 1.35 + ort.x * .5 + position.y * .35 ) * .075 + .022 * sin( sZeit * 3.7 + position.z * 3.1 + position.y * 2.3 ) );
    transformed.z += wd * ( boe * cos( sZeit * 1.1 + ort.y * .5 + position.x * .4 ) * .05 + .02 * sin( sZeit * 3.1 + position.x * 3.3 ) );`;
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    STIL.haken(sh); sh.uniforms.dSchnee = schnee;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 art; varying vec3 dOrt; varying float dGlut; varying float dLaub; varying float dOben; uniform float sZeit;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n" + wehen + "\n dOrt = position; dGlut = art.y; dLaub = min( art.x, 1.0 ); dOben = normalize( mat3( dM ) * normal ).y;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 dOrt; varying float dGlut; varying float dLaub; varying float dOben; uniform float dSchnee;")
      // Pinseltupfer: große, weiche Flecken statt Rauschen
      .replace("#include <color_fragment>", `#include <color_fragment>
        float tupf = sin( dOrt.x * 2.1 + sin( dOrt.y * 1.7 ) * 1.3 ) * sin( dOrt.y * 2.3 + dOrt.z * 1.1 ) + .6 * sin( dOrt.z * 3.7 + dOrt.x * 1.9 + sin( dOrt.y * 3.1 ) );
        diffuseColor.rgb *= 1.0 + .07 * tupf;
        float decke = dSchnee * smoothstep( .2, .62, dOben + .12 * tupf ) * ( 1.0 - abs( dGlut ) );   // Leuchtendes und Tiere (art.y = -1) bleiben schneefrei
        diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .86, .9, 1.0 ), decke );`)
      .replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
        normal = normalize( vNormal );
        // Laub: Lichtflecken wie mit dem Pinsel getupft
        vec3 lp = dOrt * 3.4; vec3 tu = vec3( sin( lp.y * 1.9 + sin( lp.z * 1.3 ) * 1.6 ), sin( lp.x * 1.7 + sin( lp.y * 1.1 + 2.0 ) * 1.7 ), sin( lp.z * 1.8 + sin( lp.x * 1.4 + 1.0 ) * 1.6 ) );
        normal = normalize( normal + tu * .46 * smoothstep( .25, .8, dLaub ) );
        vec3 nV = normalize( vViewPosition ); float nk = dot( normal, nV ); if ( nk < 0.0 ) normal = normalize( normal - 1.9 * nk * nV );   // dünne Flächen von hinten`)
      .replace("#include <opaque_fragment>", `outgoingLight += diffuseColor.rgb * max( dGlut, 0.0 ) * ( .55 + 1.1 * sNacht );
        outgoingLight += diffuseColor.rgb * sLicht * dLaub * .16 * pow( sGegen( - normalize( vViewPosition ) ), 4.0 );
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => "dekoTag1";

  // ---------- Formwerkzeug ----------
  class Form {
    constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.i = []; this.m = null; }
    // Teilform an anderer Stelle: bei(x, y, z, drehY, groesse, () => …)
    bei(x, y, z, ry, s, fn, rx = 0, rz = 0) {
      const alt = this.m, m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
      if (alt) m.premultiply(alt); this.m = m; fn(); this.m = alt; return this;
    }
    v(p, n, c, w = 0, g = 0) {
      if (this.m) {
        const e = this.m.elements, [x, y, z] = p, [a, b, d] = n;
        p = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
        n = [e[0] * a + e[4] * b + e[8] * d, e[1] * a + e[5] * b + e[9] * d, e[2] * a + e[6] * b + e[10] * d];
      }
      const l = Math.hypot(n[0], n[1], n[2]) || 1;
      this.p.push(p[0], p[1], p[2]); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(c[0], c[1], c[2]); this.a.push(w, g); return this.p.length / 3 - 1;
    }
    ring(basis, i, S, zu = true) { for (let j = 0; j < (zu ? S : S - 1); j++) { const q = basis + (i - 1) * S, x = q + j, y = q + (j + 1) % S; this.i.push(x, x + S, y, y, x + S, y + S); } }
    rohr(punkte, r0, r1, S, K, f, { wind = 0, fuss = 0, glut = 0 } = {}) {
      const k = new T.CatmullRomCurve3(punkte.map(q => new T.Vector3(...q))), basis = this.p.length / 3, P = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
      for (let i = 0; i <= K; i++) {
        const u = i / K; k.getPoint(u, P); k.getTangent(u, t); a.set(1, 0, .01).addScaledVector(t, -t.x); if (a.lengthSq() < .01) a.set(0, 1, 0); a.normalize(); b.crossVectors(t, a).normalize();
        const r = r0 + (r1 - r0) * u + fuss * Math.exp(-u * K * 1.1);
        for (let j = 0; j < S; j++) {
          const w = j / S * 2 * PI, c = Math.cos(w), s = Math.sin(w), n = [a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s];
          this.v([P.x + n[0] * r, P.y + n[1] * r, P.z + n[2] * r], n, typeof f === "function" ? f(u, w) : misch(f[0], f[1], klemm(.35 + .4 * u + .35 * n[1])), typeof wind === "function" ? wind(u) : wind, glut);
        }
        if (i) this.ring(basis, i, S);
      }
      return this;
    }
    // weich verschmolzene Ballen, von der Mitte aus abgetastet; f = [dunkel, hell] oder fn(ort, normale, licht)
    ballen(baelle, fein, f, { streck = 1, wind = 0, blaetter = 0, gr = .4, blatt = null, glut = 0, blueten = false } = {}) {
      let sx = 0, sy = 0, sz = 0, sr = 0, R = 0;
      for (const [x, y, z, r] of baelle) { const g = r ** 3; sx += x * g; sy += y * g; sz += z * g; sr += g; }
      const c = [sx / sr, sy / sr, sz / sr]; let y0 = 1e9, y1 = -1e9;
      for (const [x, y, z, r] of baelle) { R = Math.max(R, Math.hypot(x - c[0], y - c[1], z - c[2]) + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
      const feld = (x, y, z, g) => {
        let s = 0; if (g) g[0] = g[1] = g[2] = 0;
        for (const q of baelle) { const dx = x - q[0], dy = y - q[1], dz = z - q[2], d2 = dx * dx + dy * dy + dz * dz + 1e-6, v = q[3] * q[3] / d2, e = v * v * v; s += e; if (g) { const h = 6 * e / d2; g[0] += dx * h; g[1] += dy * h; g[2] += dz * h; } }
        return s;
      };
      const roh = kugelNetz(fein), basis = this.p.length / 3, G = [0, 0, 0], O = [], N = [], L = [];
      const farb = (p, n, ao) => { const licht = klemm(ao * (.5 + .38 * n[1]) + .22 * (p[1] - y0) / (y1 - y0) - .04); return typeof f === "function" ? f(p, n, licht) : misch(f[0], f[1], licht); };
      for (const r of roh.p) {
        const l = Math.hypot(r[0], r[1] * streck, r[2]), d = [r[0] / l, r[1] * streck / l, r[2] / l], st = R * .07; let t = R * 1.3;
        while (t > st && feld(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t) < 1) t -= st;
        let a = t, b = t + st; for (let k = 0; k < 6; k++) { const h = (a + b) / 2; if (feld(c[0] + d[0] * h, c[1] + d[1] * h, c[2] + d[2] * h) < 1) b = h; else a = h; }
        const p = [c[0] + d[0] * a, c[1] + d[1] * a, c[2] + d[2] * a]; feld(p[0], p[1], p[2], G); const gl = Math.hypot(G[0], G[1], G[2]) || 1, n = [G[0] / gl, G[1] / gl, G[2] / gl], q = R * .16;
        const ao = klemm(1.28 - feld(p[0] + n[0] * q, p[1] + n[1] * q, p[2] + n[2] * q) * 1.25);
        this.v(p, n, farb(p, n, ao), wind, glut); O.push(p); N.push(n); L.push(ao);
      }
      for (const i of roh.i) this.i.push(basis + i);
      for (let b = 0; b < blaetter; b++) {               // Blättchen lockern den Umriss auf
        const q = Math.floor(zf() * O.length), P = O[q], n = N[q], r = [zf() - .5, zf() - .5, zf() - .5], dt = r[0] * n[0] + r[1] * n[1] + r[2] * n[2];
        let t = r.map((v, k) => v - n[k] * dt); const tl = Math.hypot(...t) || 1; t = t.map(v => v / tl);
        const s = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]], g = gr * zz(.6, 1.4), hin = zz(.25, .9);
        if (blueten) { const c = blatt[Math.floor(zf() * blatt.length)]; if (n[1] > -.2) this.bluete(P.map((v, k) => v + n[k] * .03), n, g * .62, 5, [c.map(v => v * .8), c], MITTE, wind, .34); continue; }
        const fa = blatt ? misch(farb(P, n, L[q]), blatt[Math.floor(zf() * blatt.length)], .75) : misch(farb(P, n, L[q]), [1, .95, .6], .1);
        const pt = (u, v, h) => this.v([0, 1, 2].map(k => P[k] + (t[k] * u + s[k] * v + n[k] * h) * g), n, fa, wind * 1.4, glut);
        const A = pt(0, 0, -.05), B = pt(.5, .3, hin * .5), C = pt(.5, -.3, hin * .5), D = pt(1, 0, hin * .8); this.i.push(A, B, C, B, D, C);
      }
      return this;
    }
    // Drehkörper aus [Radius, Höhe]
    dreh(prof, S, f, { wind = 0, glut = 0, streifen = 0 } = {}) {
      if (streifen) {                                   // scharf abgesetzte Farbbahnen: jede Bahn hat eigene Punkte
        const n = S / streifen;
        for (let b = 0; b < streifen; b++) { const e = this.p.length / 3; prof.forEach(([r, h], i) => { const [ra, ha] = prof[Math.max(0, i - 1)], [rb, hb] = prof[Math.min(prof.length - 1, i + 1)]; for (let j = 0; j <= n; j++) { const w = (b + j / n) / streifen * 2 * PI, c = Math.cos(w), s = Math.sin(w); this.v([c * r, h, s * r], [c * (hb - ha), ra - rb, s * (hb - ha)], f(i / (prof.length - 1), b, i), wind, glut); } if (i) this.ring(e, i, n + 1, false); }); }
        return this;
      }
      const basis = this.p.length / 3, h0 = prof[0][1], h1 = prof[prof.length - 1][1];
      prof.forEach(([r, h], i) => {
        const [ra, ha] = prof[Math.max(0, i - 1)], [rb, hb] = prof[Math.min(prof.length - 1, i + 1)], nr = hb - ha, nh = -(rb - ra), l = Math.hypot(nr, nh) || 1, u = (h - h0) / ((h1 - h0) || 1);
        for (let j = 0; j < S; j++) { const w = j / S * 2 * PI, c = Math.cos(w), s = Math.sin(w); this.v([c * r, h, s * r], [c * nr, nh, s * nr], typeof f === "function" ? f(u, w, i) : misch(f[0], f[1], klemm(.35 + .3 * u + .35 * nh / l)), wind, glut); }
        if (i) this.ring(basis, i, S);
      });
      return this;
    }
    // Kiste mit runden Kanten; biege(p) verformt sie danach
    kiste(x, y, z, b, h, t, r, f, { biege = null, wind = 0, glut = 0 } = {}) {
      if (r <= .06 && !biege) {                          // schmale Leisten: Kanten nur angedeutet, sechs Flächen
        for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
          const n = [0, 0, 0], e = this.p.length / 3, M = [b / 2, h / 2, t / 2], i1 = (a + 1) % 3, i2 = (a + 2) % 3; n[a] = s;
          for (const [p1, p2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const o = [0, 0, 0]; o[a] = s * M[a]; o[i1] = p1 * M[i1]; o[i2] = p2 * M[i2]; const u = o[1] / h + .5, nn = [n[0] + .25 * o[0] / M[0], n[1] + .25 * o[1] / M[1], n[2] + .25 * o[2] / M[2]]; this.v([o[0] + x, o[1] + y, o[2] + z], nn, typeof f === "function" ? f(u, n, o) : misch(f[0], f[1], klemm(.3 + .4 * u + .3 * n[1])), wind, glut); }
          this.i.push(e, e + 1, e + 2, e, e + 2, e + 3);
        }
        return this;
      }
      const basis = this.p.length / 3, k = kistenNetz(), H = [b / 2, h / 2, t / 2]; r = Math.min(r, H[0], H[1], H[2]);
      for (const q of k.p) {
        const p = q.map((u, a) => Math.sign(u) * (Math.abs(u) > .9 ? H[a] : H[a] - r)), i = p.map((u, a) => klemm(u, r - H[a], H[a] - r)), d = [p[0] - i[0], p[1] - i[1], p[2] - i[2]], l = Math.hypot(...d) || 1, n = d.map(v => v / l);
        let o = [i[0] + n[0] * r, i[1] + n[1] * r, i[2] + n[2] * r]; const u = o[1] / h + .5; if (biege) o = biege(o);
        this.v([o[0] + x, o[1] + y, o[2] + z], n, typeof f === "function" ? f(u, n, o) : misch(f[0], f[1], klemm(.3 + .4 * u + .3 * n[1])), wind, glut);
      }
      for (const i of k.i) this.i.push(basis + i);
      return this;
    }
    // Fläche aus einem Raster fn(u, v) → Ort, mit Dicke; Normalen aus Differenzen
    bahn(U, V, fn, f, dick = 0, { wind = 0, glut = 0 } = {}) {
      const ableit = (u, v) => {
        const e = .004, a = fn(u - e, v), b = fn(u + e, v), c = fn(u, v - e), d = fn(u, v + e), x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], y = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
        const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l);
      };
      const netz = (seite) => {
        const basis = this.p.length / 3;
        for (let i = 0; i <= U; i++) {
          for (let j = 0; j <= V; j++) { const u = i / U, v = j / V, p = fn(u, v), n = ableit(u, v); this.v(p.map((q, k) => q + n[k] * dick * seite / 2), n.map(q => q * (seite || 1)), f(u, v, seite), typeof wind === "function" ? wind(u, v) : wind, glut); }
          if (i) this.ring(basis, i, V + 1, false);
        }
      };
      if (!dick) { netz(0); return this; }
      netz(1); netz(-1);
      const rand = (n, pt) => {
        const basis = this.p.length / 3;
        for (let i = 0; i <= n; i++) { const [u, v, a] = pt(i / n), p = fn(u, v), m = ableit(u, v), q = fn(...a), d = p.map((x, k) => x - q[k]); for (const s of [1, -1]) this.v(p.map((x, k) => x + m[k] * dick * s / 2), d, f(u, v, 0), 0, glut); if (i) this.ring(basis, i, 2, false); }
      };
      rand(U, t => [t, 0, [t, .05]]); rand(U, t => [t, 1, [t, .95]]); rand(V, t => [0, t, [.05, t]]); rand(V, t => [1, t, [.95, t]]);
      return this;
    }
    // spitzes Blatt oder Halm
    halm(x, z, w, lang, breit, neig, f, { y = 0, wind = 1, K = 3 } = {}) {
      const c = Math.cos(w), s = Math.sin(w), basis = this.p.length / 3;
      for (let i = 0; i <= K; i++) {
        const t = i / K, b = i === K ? 0 : breit * Math.sin(PI * Math.min(1, t * .85 + .15) ** .8), aus = neig * lang * t * t, h = lang * (t - .35 * neig * t * t);
        for (const q of [-1, 1]) this.v([x + c * aus - s * q * b, y + h, z + s * aus + c * q * b], [c * .3 - s * q * .3, 1, s * .3 + c * q * .3], misch(f[0], f[1], .1 + .9 * t), wind * t * t * lang);
        if (i) this.ring(basis, i, 2, false);
      }
      return this;
    }
    // Blütenkopf: n Blätter um eine Mitte
    bluete(p, richt, r, n, f, mitte, wind = 0, breit = .42) {
      const N = new T.Vector3(...richt).normalize(), a = new T.Vector3(0, 1, .01).addScaledVector(N, -N.y).normalize(), b = new T.Vector3().crossVectors(N, a), nn = [N.x, N.y, N.z];
      const P = (u, w, h) => { const c = Math.cos(w) * u, s = Math.sin(w) * u; return [p[0] + a.x * c + b.x * s + N.x * h, p[1] + a.y * c + b.y * s + N.y * h, p[2] + a.z * c + b.z * s + N.z * h]; };
      for (let i = 0; i < n; i++) {
        const w = i / n * 2 * PI, d = PI / n * 1.05, h = r * .12 * (i % 2), halb = misch(f[0], f[1], .7);
        const A = this.v(P(r * .15, w, h), nn, f[0], wind), B = this.v(P(r * .65, w - d, h + r * .1), nn, halb, wind), C = this.v(P(r * .65, w + d, h + r * .1), nn, halb, wind), D = this.v(P(r, w, h + r * .02), nn, f[1], wind); this.i.push(A, B, C, B, D, C);
      }
      const m = this.v(P(0, 0, r * .28), nn, mitte[1], wind), S = 7, erste = this.p.length / 3;
      for (let i = 0; i < S; i++) { const q = P(r * breit, i / S * 2 * PI, r * .06); this.v(q, [q[0] - p[0] + N.x * .05, q[1] - p[1] + N.y * .05, q[2] - p[2] + N.z * .05], mitte[0], wind); }
      for (let i = 0; i < S; i++) this.i.push(m, erste + i, erste + (i + 1) % S);
      return this;
    }
    fertig() {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3)); g.setAttribute("art", new T.Float32BufferAttribute(this.a, 2));
      // Drei Fassungen in einer Indexliste, umgeschaltet über drawRange: fein, grob (Ferne), Hülle (Schatten)
      g.computeBoundingSphere(); const R = g.boundingSphere.radius, fern = this.grob(R / 8), huelle = this.grob(R / 4.5), n = this.i.length;
      g.setIndex(this.i.concat(fern, huelle)); g.boundingSphere.radius *= 1.03; g.userData.geteilt = true;
      g.userData.stufen = [[0, n], [n, fern.length], [n + fern.length, huelle.length]]; g.setDrawRange(0, n); return g;
    }
    // Punkte in Würfeln der Kantenlänge w zusammenlegen, dünne Halme und Blättchen fallen dabei weg
    grob(w) {
      const karte = new Map(), neu = [], aus = [], schon = new Set();
      for (let k = 0; k < this.p.length / 3; k++) { const key = Math.round(this.p[k * 3] / w) + "," + Math.round(this.p[k * 3 + 1] / w) + "," + Math.round(this.p[k * 3 + 2] / w); if (!karte.has(key)) karte.set(key, k); neu.push(karte.get(key)); }
      for (let k = 0; k < this.i.length; k += 3) {
        const a = neu[this.i[k]], b = neu[this.i[k + 1]], c = neu[this.i[k + 2]]; if (a === b || b === c || a === c) continue;
        const key = [a, b, c].sort((x, y) => x - y).join(); if (!schon.has(key)) { schon.add(key); aus.push(a, b, c); }
      }
      return aus;
    }
  }
  const stelle = (g, s) => { const r = g.userData.stufen[s]; g.setDrawRange(r[0], r[1]); }, mitte = new T.Vector3(), auge = new T.Vector3();
  // Grobfassung je Bild nach Abstand wählen, im Schatten immer die Hülle
  const sparsam = (m, nah) => {
    m.onBeforeRender = (r, sz, kam) => {
      const b = m.boundingSphere || m.geometry.boundingSphere; mitte.copy(b.center).applyMatrix4(m.matrixWorld); auge.setFromMatrixPosition(kam.matrixWorld);
      stelle(m.geometry, mitte.distanceTo(auge) - b.radius > nah ? 1 : 0);
    };
    m.onBeforeShadow = () => stelle(m.geometry, 2); m.onAfterRender = m.onAfterShadow = () => stelle(m.geometry, 0); return m;
  };
  const netzLager = new Map();
  const zusammen = (g) => {
    const a = g.attributes.position, karte = new Map(), p = [], i = [];
    const holen = (k) => { const q = [a.getX(k), a.getY(k), a.getZ(k)], key = q.map(v => Math.round(v * 4e3)).join(); let id = karte.get(key); if (id === undefined) { id = p.length; p.push(q); karte.set(key, id); } i.push(id); };
    if (g.index) for (let k = 0; k < g.index.count; k++) holen(g.index.getX(k)); else for (let k = 0; k < a.count; k++) holen(k);
    return { p, i };
  };
  const kugelNetz = (n) => { if (!netzLager.has(n)) netzLager.set(n, zusammen(new T.IcosahedronGeometry(1, n))); return netzLager.get(n); };
  const kistenNetz = () => { if (!netzLager.has("k")) netzLager.set("k", zusammen(new T.BoxGeometry(2, 2, 2, 3, 3, 3))); return netzLager.get("k"); };
  const kranz = (n, y, R, r, dy = .2, w0 = 0) => Array.from({ length: n }, (_, i) => { const w = w0 + i / n * 2 * PI; return [Math.cos(w) * R, y + (zf() - .5) * dy * 2, Math.sin(w) * R, r * zz(.85, 1.15)]; });

  // ---------- Farben ----------
  const F = {
    stamm: paar("#5a3a34", "#a9785a"), birke: paar("#a79fb0", "#fffaf0"), holz: paar("#8a5a3c", "#d8a26c"), weiss: paar("#cfc3da", "#fffdf6"), creme: paar("#d9b79c", "#fff2da"),
    laub: paar("#1f7a5c", "#a4dc5a"), laub2: paar("#2a8a6a", "#cfe86a"), blau: paar("#1d6470", "#6fcf8c"), rosa: paar("#c4568e", "#ffc9d8"), birkenlaub: paar("#3f9a5a", "#e2ee7c"), weide: paar("#2f8a6c", "#bfe57a"),
    busch: paar("#1c6f58", "#86cf5c"), halm: paar("#2f8a4a", "#b6e062"), rot: paar("#b22f46", "#ff6a52"), gelb: paar("#e88a1e", "#ffd94a"), tuerkis: paar("#1d8f9c", "#66e0cf"), lila: paar("#6a4bc0", "#b79cff"), pink: paar("#d2447c", "#ff9cbc"),
    stein: paar("#6d6788", "#cfc8d8"), heu: paar("#c98a34", "#ffdf86"), sand: paar("#dca765", "#ffeab4"), dunkel: paar("#2b2036", "#4a3a56"), braun: paar("#5b3226", "#8a5238"), brett: paar("#7d5040", "#c88f60"),
  };
  const GLAS = farbe("#ffd88a"), glas = () => GLAS;
  const BLUETEN = [["#ff6f9c", "#ffb3cb"], ["#ffc22e", "#ffe88a"], ["#ffffff", "#ffffff"], ["#8d6bff", "#c7b2ff"], ["#ff7a4a", "#ffb48a"]].map(([a, b]) => paar(a, b)), MITTE = paar("#e88a1e", "#ffd94a");
  const gras = (f, n, r0, r1, h = .5, art = F.halm) => { for (let i = 0; i < n; i++) { const w = zf() * 2 * PI, r = zz(r0, r1); f.halm(Math.cos(w) * r, Math.sin(w) * r, zf() * 2 * PI, h * zz(.6, 1.3), .045, zz(.2, .8), art); } return f; };
  const blumen = (f, n, r0, r1, h = .45) => {
    for (let i = 0; i < n; i++) { const w = zf() * 2 * PI, r = zz(r0, r1), x = Math.cos(w) * r, z = Math.sin(w) * r, hh = h * zz(.6, 1.3); f.halm(x, z, w, hh, .025, .1, F.halm); f.bluete([x + .02, hh, z], [zz(-.5, .5), 1, zz(-.5, .5)], zz(.1, .16), 5, BLUETEN[Math.floor(zf() * 5)], MITTE, hh, .3); }
    return f;
  };
  const busch = (f, x, z, s, art = F.busch, bl = null, fein = 3) => f.ballen([[x, .42 * s, z, .55 * s], [x + .5 * s, .3 * s, z + .15 * s, .4 * s], [x - .45 * s, .32 * s, z - .1 * s, .42 * s], [x + .05 * s, .3 * s, z - .45 * s, .36 * s]], fein, art, { wind: .35, blaetter: bl ? 15 : 16, gr: bl ? .2 * s : .24 * s, blatt: bl, blueten: !!bl });

  // ---------- Bäume ----------
  const fein = handy ? 4 : 6;
  const rundbaum = (art) => gras(new Form().rohr([[0, -.2, 0], [.08, .9, 0], [0, 2, .05], [0, 3, 0]], .2, .13, 7, 4, F.stamm, { fuss: .16, wind: u => u * .3 })
    .rohr([[.03, 1.5, 0], [.5, 2.1, .15], [.85, 2.7, .25]], .08, .05, 5, 2, F.stamm).rohr([[.03, 1.7, 0], [-.45, 2.3, -.1], [-.8, 2.8, -.2]], .08, .05, 5, 2, F.stamm)
    .ballen([[0, 3.5, 0, .95], ...kranz(5, 2.95, 1.12, .66, .2), ...kranz(4, 3.95, .86, .6, .2, .5), [.12, 4.6, 0, .5]], fein, art, { wind: 1, blaetter: 60, gr: .3 }), 10, .3, .9, .4);
  const bluetenbaum = () => {
    const f = new Form().rohr([[0, -.2, 0], [.18, .7, .05], [-.06, 1.5, 0], [.1, 2.4, 0]], .22, .12, 7, 5, F.stamm, { fuss: .15 });
    for (let i = 0; i < 4; i++) { const w = i * PI / 2 + .4, c = Math.cos(w), s = Math.sin(w); f.rohr([[0, 1.4, 0], [c * .6, 2, s * .6], [c * 1.25, 2.6, s * 1.25]], .1, .045, 5, 2, F.stamm); }
    f.ballen([[0, 3.3, 0, 1], ...kranz(6, 2.9, 1.35, .65, .15), ...kranz(4, 3.6, .8, .6, .1, .6)], fein, F.rosa, { streck: .62, wind: 1, blaetter: 75, gr: .23, blatt: [farbe("#ffffff"), farbe("#ffd9e4"), farbe("#ff9cc0")] });
    for (let i = 0; i < 22; i++) { const w = zf() * 6.3, r = zz(.2, 1.9); f.bluete([Math.cos(w) * r, .05, Math.sin(w) * r], [0, 1, 0], .07, 4, BLUETEN[0], F.pink); }
    return f;
  };
  const pappel = () => gras(new Form().rohr([[0, -.2, 0], [0, .5, 0], [0, 1.2, 0]], .16, .12, 6, 2, F.stamm, { fuss: .1 })
    .ballen([[0, 1.2, 0, .5], [.05, 2, .05, .66], [-.05, 2.9, 0, .68], [.05, 3.8, 0, .6], [0, 4.7, 0, .47], [0, 5.4, 0, .34], [0, 6, 0, .2], [.28, 2.4, .2, .42], [-.3, 1.7, -.15, .42]], fein, F.blau, { streck: 3.4, wind: .8, blaetter: 60, gr: .22 }), 8, .2, .6, .4);
  const birke = () => {
    const f = new Form().rohr([[0, -.2, 0], [.06, 1.6, 0], [-.08, 3.6, 0], [0, 5.2, 0]], .125, .05, 7, 14, (u, w) => misch(F.birke[0], F.birke[1], klemm(.6 + .4 * u)).map(v => v * (Math.sin(u * 61 + w * 1.3) > .82 ? .28 : 1)), { fuss: .06, wind: u => u * .6 });
    for (let i = 0; i < 4; i++) { const w = i * 2.4, y = 2.2 + i * .5; f.rohr([[0, y, 0], [Math.cos(w) * .5, y + .5, Math.sin(w) * .5], [Math.cos(w) * .8, y + .75, Math.sin(w) * .8]], .035, .015, 4, 2, F.birke); }
    f.ballen([[0, 5, 0, .72], [.48, 4.2, .2, .6], [-.5, 4, -.1, .6], [.05, 3.85, .48, .55], [.42, 3.3, -.28, .45], [-.38, 3.1, .26, .42], [0, 3.6, -.42, .56], [.05, 5.7, 0, .42]], fein, F.birkenlaub, { streck: 1.5, wind: 1.4, blaetter: 110, gr: .17 });
    return gras(f, 8, .2, .6, .45);
  };
  const weide = () => {                                  // Trauerweide: Schirmkrone mit hängenden Zweigen
    const f = new Form().rohr([[0, -.2, 0], [.25, .8, 0], [.05, 1.8, 0], [.1, 2.8, 0]], .3, .17, 8, 5, F.stamm, { fuss: .22 }).ballen([[0, 3.4, 0, 1.2], ...kranz(6, 3.05, 1.4, .68), [.3, 4.1, .1, .72], [-.45, 3.95, -.2, .6]], fein, F.weide, { streck: .8, wind: .9, blaetter: 50, gr: .26 });
    for (let i = 0; i < 46; i++) {
      const w = i * 2.399, r = zz(1.25, 2.05), l = zz(1.5, 2.6), y = 3.35 - (r - 1.2) * .5, b = zz(.07, .12), c = Math.cos(w), s = Math.sin(w), t = zf(), basis = f.p.length / 3;
      for (let k = 0; k <= 4; k++) { const u = k / 4, R = r + .28 * Math.sin(u * 2.2), bb = b * Math.sin(PI * Math.min(1, u * .8 + .2)); for (const q of [-1, 1]) f.v([c * R - s * q * bb, y - l * u, s * R + c * q * bb], [c, .35, s], misch(F.weide[0], F.weide[1], klemm(.25 + .5 * u + .25 * t)), .9 + 1.8 * u * u); if (k) f.ring(basis, k, 2, false); }
    }
    return gras(f, 10, .35, 1, .45);
  };

  // ---------- Häuser ----------
  // Dach mit durchhängendem First, geschwungener Traufe und gemalten Ziegelreihen; Giebel in z-Richtung. knick = Mansarddach
  const dachBau = (f, b, t, h, hoch, art, ueber = .4, knick = 0) => {
    for (const s of [-1, 1]) f.bahn(9, 8, (u, v) => {
      const z = (v - .5) * (t + ueber * 2) * s, x = knick ? (b / 2 + ueber) * (u < .5 ? 1 - .55 * u : .725 - 1.45 * (u - .5)) : (b / 2 + ueber) * (1 - u);
      const y = knick ? h - .1 + hoch * (u < .5 ? 1.24 * u : .62 + .76 * (u - .5)) : h - .22 + (hoch + .22) * (u * .82 + .18 * u * u);
      return [x * s, y - .1 * Math.sin(v * PI) * u, z];
    }, (u, v, o) => { const reihe = Math.round(u * 9), stein = Math.sin(reihe * 5.3 + Math.round(v * 8) * 2.9); return misch(art[0], art[1], klemm((o === 0 ? .95 : .3) + .38 * u + .14 * stein + (reihe % 2 ? .1 : 0))); }, .16);
  };
  const giebel = (f, b, t, h, hoch, art, knick) => {
    const pr = knick ? [[-b / 2, 0], [b / 2, 0], [b / 2 * .76, hoch * .55], [0, hoch * .97], [-b / 2 * .76, hoch * .55]] : [[-b / 2, 0], [b / 2, 0], [0, hoch * .97]];
    for (const s of [-1, 1]) { const e = pr.map(([x, y]) => f.v([x, h + y - .05, s * (t / 2 - .02)], [0, .1, s], misch(art[0], art[1], .75 - .3 * y / hoch))); for (let i = 2; i < e.length; i++) f.i.push(e[0], e[i - 1], e[i]); }
  };
  const fenster = (f, x, y, z, ry, b, h, rahmen, kasten) => f.bei(x, y, z, ry, 1, () => {
    f.kiste(0, 0, 0, b + .2, h + .2, .12, .05, rahmen); f.kiste(0, 0, .05, b, h, .06, .03, glas, { glut: 1 }); f.kiste(0, 0, .09, .05, h, .04, .02, rahmen); f.kiste(0, 0, .09, b, .05, .04, .02, rahmen);
    if (kasten) { f.kiste(0, -h / 2 - .16, .16, b + .25, .18, .24, .06, F.holz); for (let i = 0; i < 6; i++) f.bluete([-b / 2 + (i + .5) * b / 6, -h / 2 + zz(-.02, .1), .2 + zz(-.05, .1)], [zz(-.4, .4), .6, 1], .1, 5, kasten, MITTE); }
  });
  const tuer = (f, z, art) => f.bei(0, 0, z, 0, 1, () => { f.kiste(0, 1, 0, 1.15, 2.05, .14, .12, F.weiss); f.kiste(0, .98, .05, .92, 1.85, .12, .2, art); f.kiste(0, 1.4, .1, .42, .42, .06, .2, glas, { glut: 1 }); f.kiste(.3, .92, .13, .09, .09, .08, .04, F.gelb); f.kiste(0, .07, .32, 1.3, .16, .55, .07, F.stein); });
  const haeuschen = (wand, dach, akzent, bl) => {
    const f = new Form(), b = 4.4, t = 3.8, h = 2.5, bauch = (p) => { const u = p[1] / h; return [p[0] * (1.02 - .05 * u), p[1], p[2] * (1.02 - .05 * u)]; };
    f.kiste(0, h / 2 - .05, 0, b, h + .1, t, .25, wand, { biege: bauch }); f.kiste(0, .16, 0, b + .16, .4, t + .16, .14, F.stein);
    giebel(f, b, t, h, 1.9, wand); dachBau(f, b, t, h, 1.9, dach);
    f.kiste(1.05, h + 1.45, -.5, .5, 1.3, .5, .1, F.creme); f.kiste(1.05, h + 2.12, -.5, .64, .16, .64, .06, dach);
    for (const s of [0, PI]) f.bei(0, 0, 0, s, 1, () => { tuer(f, t / 2 + .04, akzent); for (const x of [-1.42, 1.42]) fenster(f, x, 1.45, t / 2 + .03, 0, .72, .8, F.weiss, bl); fenster(f, 0, h + .75, t / 2 + .01, 0, .5, .5, F.weiss, null); });
    for (const s of [-1, 1]) fenster(f, s * (b / 2 + .02), 1.45, 0, s * PI / 2, .9, .85, F.weiss, bl);
    for (const [x, z, s] of [[-b / 2 - .1, t / 2 + .1, .8], [b / 2 + .15, t / 2, .7], [b / 2 + .1, -t / 2 - .1, .85], [-b / 2 - .15, -t / 2, .7]]) busch(f, x, z, s, F.busch, [bl[1], farbe("#ffffff")], 2);
    return blumen(f, 12, 2.9, 3.4);
  };
  const scheuneBau = () => {
    const f = new Form(), b = 4.8, t = 5.6, h = 2.9;
    f.kiste(0, .18, 0, b + .2, .45, t + .2, .14, F.stein);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { f.kiste(-b / 2 + (i + .5) * b / 9, h / 2, s * t / 2, b / 9 + .01, h, .16, .05, F.rot); f.kiste(s * b / 2, h / 2, -t / 2 + (i + .5) * t / 9, .16, h, t / 9 + .01, .05, F.rot); }
    giebel(f, b, t, h, 2.5, F.rot, 1); dachBau(f, b, t, h, 2.5, paar("#4b4478", "#a79bd6"), .45, 1);
    for (const x of [-1, 1]) for (const z of [-1, 1]) f.kiste(x * b / 2, h / 2, z * t / 2, .26, h + .1, .26, .06, F.weiss);
    for (const s of [0, PI]) f.bei(0, 0, t / 2 * (s ? -1 : 1), s, 1, () => {
      for (const q of [-1, 1]) {
        f.kiste(q * .72, 1.1, .1, 1.36, 2.15, .1, .05, F.rot); for (const [x, y, w, hh] of [[0, 2.12, 1.4, .13], [0, .1, 1.4, .13], [-.64, 1.1, .13, 2.1], [.64, 1.1, .13, 2.1]]) f.kiste(q * .72 + x, y, .17, w, hh, .07, .03, F.weiss);
        f.bei(q * .72, 1.1, .16, 0, 1, () => f.kiste(0, 0, 0, .12, 2.3, .06, .03, F.weiss), 0, .56 * q);
      }
      f.kiste(0, 3.65, .06, 1.25, 1.05, .12, .06, F.weiss); f.kiste(0, 3.65, .1, 1, .8, .1, .05, glas, { glut: .8 }); f.ballen([[0, 3.42, .2, .26], [-.3, 3.38, .18, .2], [.3, 3.38, .18, .2]], 2, F.heu, { blaetter: 14, gr: .16 });
    });
    f.bei(b / 2 + 1.35, 0, -.9, 0, 1, () => f.dreh([[1.05, 0], [1.05, .3], [1, .32], [1, 1.5], [1.04, 1.55], [1, 1.6], [1, 3], [1.04, 3.05], [1, 3.1], [1, 4.5], [1.1, 4.52], [1.1, 4.7]], 16, F.weiss).dreh([[1.12, 4.66], [1.02, 5.1], [.72, 5.5], [.36, 5.72], [.02, 5.8]], 16, F.rot));   // Silo
    busch(f, -b / 2 - .4, t / 2 - .3, .9, F.busch, null, 2); busch(f, b / 2 + .7, t / 2 - .6, 1, F.busch, [BLUETEN[1][1]], 2);
    return blumen(gras(f, 16, 3.4, 4, .5), 10, 3.4, 4);
  };

  // ---------- Garten ----------
  const rutscheBau = () => {
    const f = new Form(); for (const x of [-.55, .55]) for (const z of [-.55, .55]) f.rohr([[x * 1.12, -.1, z * 1.12], [x, 1.2, z], [x, 2.55, z]], .085, .075, 8, 2, F.holz);
    f.kiste(0, 1.55, 0, 1.4, .16, 1.4, .07, F.holz); for (const x of [-.56, .56]) for (const y of [1.95, 2.2]) f.rohr([[x, y, -.55], [x, y - .05, 0], [x, y, .55]], .045, .045, 6, 2, F.gelb);
    f.dreh([[1.2, 2.42], [1.22, 2.5], [.98, 2.72], [.6, 3.05], [.28, 3.45], [.1, 3.8], [.02, 3.86]], 16, (u, w, i) => misch(...(w % 2 ? F.rot : F.creme), klemm(.35 + .6 * u - (i ? 0 : .3))), { streifen: 8 });
    f.ballen([[0, 3.95, 0, .13]], 1, F.gelb);
    f.bahn(12, 8, (u, v) => { const w = (v - .5) * 2; return [w * .42, 1.62 - 1.38 * (u * u * (3 - 2 * u)) + .26 * Math.abs(w) ** 3, .62 + u * 2.7]; }, (u, v, o) => misch(F.gelb[0], F.gelb[1], klemm(.35 + .35 * (1 - Math.abs(v - .5) * 1.2) + .3 * (o >= 0))), .07);
    for (const x of [-.32, .32]) f.rohr([[x, -.1, -1.25], [x, 1.65, -.68]], .05, .05, 6, 1, F.tuerkis);
    for (let i = 0; i < 5; i++) { const u = (i + .6) / 5.4; f.rohr([[-.32, 1.7 * u - .05, -1.23 + .56 * u], [.32, 1.7 * u - .05, -1.23 + .56 * u]], .04, .04, 6, 1, F.weiss); }
    busch(f, -1.35, -.4, .7, F.busch, [BLUETEN[0][1]], 2); return blumen(gras(f, 10, 1.4, 1.9), 9, 1.5, 2.2);
  };
  const sandBau = () => {
    const f = new Form(), S = 12;
    for (let i = 0; i < S; i++) {
      const w = i / S * 2 * PI; f.bei(Math.cos(w) * 1.55, .02, Math.sin(w) * 1.55, 0, 1, () => f.dreh([[.24, 0], [.25, .3], [.2, .4], [.02, .42]], 8, (u) => misch(...[F.rot, F.gelb, F.tuerkis, F.lila][i % 4], .35 + .6 * u)));
      for (let k = 1; k < 3; k++) { const q = w + k * 2 * PI / S / 3; f.bei(Math.cos(q) * 1.55, 0, Math.sin(q) * 1.55, 0, 1, () => f.dreh([[.14, 0], [.14, .24], [.1, .3], [.01, .31]], 6, F.holz)); }
    }
    f.dreh([[1.5, .12], [1.1, .16], [.7, .22], [.35, .26], [.01, .27]], 18, F.sand); f.ballen([[-.4, .2, -.3, .42], [-.1, .16, -.5, .3]], 3, F.sand);
    f.bei(-.38, .42, -.3, 0, 1, () => { for (const [x, z, s] of [[0, 0, 1.3], [.32, .1, .85], [-.28, .16, .8]]) f.bei(x, 0, z, 0, s, () => f.dreh([[.17, 0], [.13, .34], [.17, .36], [.17, .44], [.1, .45]], 10, F.sand).dreh([[.13, .44], [.01, .66]], 8, F.rot)); });
    f.bei(.62, .18, .5, .5, 1, () => f.dreh([[.13, 0], [.19, .3], [.21, .32], [.19, .34], [.02, .31]], 12, F.tuerkis).rohr([[-.19, .32, 0], [0, .58, .02], [.19, .32, 0]], .018, .018, 5, 6, F.weiss));
    f.bei(.15, .2, .85, 0, 1, () => f.rohr([[0, 0, 0], [.1, .3, .05], [.2, .62, .1]], .03, .03, 6, 2, F.holz).kiste(.22, .68, .11, .22, .06, .06, .03, F.rot));
    f.rohr([[.85, 0, -.75], [.75, 1.3, -.68], [.65, 2.5, -.6]], .045, .035, 7, 2, F.weiss);   // Sonnenschirm
    f.bei(.65, 2.05, -.6, 0, 1, () => f.dreh([[1.5, 0], [1.52, .05], [1.25, .3], [.8, .52], [.35, .64], [.02, .7]], 24, (u, w) => misch(...(w % 2 ? F.pink : F.weiss), klemm(.4 + .55 * u)), { wind: .25, streifen: 8 }), .06, .1);
    f.bei(-.75, .36, .55, 0, 1, () => f.ballen([[0, 0, 0, .27]], 5, (p, n, l) => misch(...[F.rot, F.weiss, F.tuerkis, F.gelb][Math.floor((Math.atan2(n[2], n[0]) / (2 * PI) + .5) * 7.99) % 4], klemm(l + .3))));
    return blumen(gras(f, 12, 1.9, 2.3, .4), 10, 1.9, 2.4);
  };
  const ballonBau = (n, farben) => {
    const f = new Form(); f.kiste(0, .26, 0, .55, .5, .55, .08, F.lila); f.kiste(0, .5, 0, .62, .14, .62, .06, F.lila);
    for (const r of [0, PI / 2]) f.bei(0, .28, 0, r, 1, () => f.kiste(0, 0, 0, .12, .58, .6, .03, F.gelb)); for (const s of [-1, 1]) f.ballen([[s * .13, .64, 0, .1], [s * .23, .69, 0, .09]], 2, F.gelb);
    for (let i = 0; i < n; i++) {
      const w = i * 2.4, r = i ? .55 : 0, x = Math.cos(w) * r, z = Math.sin(w) * r, y = 3.3 + (i % 3) * .5 - (i ? .1 : -.8), a = farben[i % farben.length]; f.rohr([[0, .6, 0], [x * .3, 1.8, z * .3], [x, y - .5, z]], .012, .012, 3, 5, F.weiss, { wind: u => 2.4 * u * u });
      f.bei(x, y, z, 0, 1.15, () => f.dreh([[.05, -.47], [.02, -.42], [.15, -.33], [.29, -.12], [.33, .08], [.28, .27], [.16, .38], [.01, .42]], 14, (u, q) => { const g = Math.max(0, Math.cos(q - .9)) ** 8 * Math.max(0, 1 - Math.abs(u - .72) * 5); return misch(misch(a[0], a[1], klemm(.15 + .9 * u)), [1, 1, 1], g * .8); }, { wind: 2.4 }));
    }
    return blumen(gras(f, 8, .4, .9, .35), 7, .5, 1);
  };
  const gruppeBau = (art, bl) => {
    const f = new Form(); busch(f, 0, 0, 1.35, art, bl, 4); busch(f, 1.35, .5, .9, F.laub, null, 3); busch(f, -1.2, .35, .8, F.blau, bl, 3); f.ballen([[.7, .2, 1.05, .32], [.95, .15, 1.1, .22]], 2, F.stein);
    return blumen(gras(f, 22, .9, 2.1, .6), 16, 1, 2.2, .55);
  };

  // ---------- Bauernhof ----------
  const rolle = (f, x, z, ry, r = .78) => f.bei(x, r, z, ry, 1, () => {
    f.dreh([[.02, -.66], [r * .35, -.67], [r * .7, -.65], [r * .94, -.6], [r, -.5], [r * 1.01, -.2], [r * .985, 0], [r * 1.01, .2], [r, .5], [r * .94, .6], [r * .7, .65], [r * .35, .67], [.02, .66]], 22,
      (u, w, i) => misch(F.heu[0], F.heu[1], klemm(i < 3 || i > 9 ? .5 + .4 * Math.sin(w + (i < 3 ? i : 12 - i) * 2.2) : .65 + .22 * Math.sin(w * 7 + i))));
    for (let i = 0; i < 26; i++) { const w = zf() * 2 * PI, h = zz(-.6, .6), c = Math.cos(w), s = Math.sin(w), q = zz(.1, .22), n = [c, 0, s]; f.i.push(f.v([c * r, h, s * r], n, F.heu[1]), f.v([c * r, h + .035, s * r], n, F.heu[0]), f.v([c * (r + q * .6) - s * q, h + zz(-.1, .1), s * (r + q * .6) + c * q], n, F.heu[1])); }
  }, 0, PI / 2);
  const heuBau = () => {
    const f = new Form(); rolle(f, -.9, 0, .1); rolle(f, .95, .7, 1.1, .7);
    for (let i = 0; i < 40; i++) { const w = zf() * 6.3, r = zz(.8, 2); f.halm(Math.cos(w) * r, Math.sin(w) * r * .7, zf() * 6.3, zz(.2, .4), .03, 1.6, F.heu, { wind: .3 }); }
    f.rohr([[1.9, 0, -.6], [1.65, .8, -.45], [1.4, 1.6, -.3]], .035, .03, 6, 2, F.holz); for (const q of [-.12, 0, .12]) f.rohr([[1.4 + q, 1.6, -.3], [1.34 + q, 1.8, -.26], [1.26 + q, 2.02, -.22]], .018, .01, 4, 2, F.stein);
    return blumen(gras(f, 14, 1.6, 2.2), 6, 1.6, 2.3);
  };
  const fleck = (F1) => (p, n, l) => { const s = Math.sin(p[0] * 4.1 + 1.2) + Math.sin(p[2] * 3.7 + p[1] * 1.3) + Math.sin(p[1] * 4.3 + p[2] * 1.9 + .6); return misch(misch(...F.weiss, klemm(l + .25)), misch(...F1, l), klemm((s - .15) * 9)); };
  const kuhBau = (F1) => {
    const f = new Form(); f.ballen([[0, 1.12, .5, .5], [0, 1.14, 0, .52], [0, 1.16, -.5, .47], [0, .98, .1, .46], [0, 1.32, -.75, .28]], handy ? 6 : 8, fleck(F1), { streck: .8 });
    for (const [x, z] of [[-.25, -.55], [.25, -.55], [-.25, .55], [.25, .55]]) f.rohr([[x * .95, .95, z], [x, .5, z * 1.02], [x, 0, z]], .15, .1, 7, 5, u => u > .75 ? F.dunkel[0] : misch(F.weiss[1], F.weiss[0], u));
    f.ballen([[0, .66, .38, .18], [.07, .6, .44, .08], [-.07, .6, .44, .08]], 2, F.pink);
    f.rohr([[0, 1.35, .92], [.06, 1.1, 1.12], [.02, .7, 1.1]], .035, .025, 5, 4, F.weiss, { wind: u => u * 1.6 }).ballen([[.02, .64, 1.1, .09]], 1, F1, { wind: 1.6 }); return gras(f, 14, .4, 1.3, .3);
  };
  const kopfBau = (F1) => {                              // schaut nach -z
    const f = new Form(); f.ballen([[0, 0, 0, .29], [0, -.06, -.2, .24], [0, .12, .02, .24]], 4, (p, n, l) => misch(misch(...F1, l), misch(...F.weiss, klemm(l + .25)), klemm((.11 - Math.abs(p[0])) * 14))); f.ballen([[-.08, -.14, -.38, .18], [.08, -.14, -.38, .18]], 3, F.pink);
    for (const s of [-1, 1]) {
      f.ballen([[s * .075, -.1, -.555, .032]], 0, F.dunkel); f.ballen([[s * .175, .1, -.2, .075]], 1, () => [.02, .012, .02]); f.ballen([[s * .185, .13, -.262, .024]], 0, () => [1, 1, 1], { glut: .6 });
      f.rohr([[s * .13, .3, .05], [s * .2, .42, .04], [s * .16, .53, .02]], .05, .012, 6, 3, F.creme); f.bei(s * .27, .17, .06, 0, [1.7, .8, .55], () => f.ballen([[s * .07, 0, 0, .12]], 2, F1));
    }
    f.ballen([[0, .32, -.04, .13], [.05, .28, -.12, .09]], 2, F.creme); return f;
  };
  const muehleBau = () => {
    const f = new Form(); f.dreh([[1.75, -.1], [1.75, .55], [1.62, .6], [1.45, 1.6], [1.28, 3], [1.12, 4.6], [1.02, 5.8], [1.18, 5.85], [1.18, 6.05], [.9, 6.06]], 16, (u, w, i) => i < 2 ? misch(...F.stein, .35 + .3 * Math.sin(w * 5)) : i > 6 ? misch(...F.holz, .7) : misch(...F.weiss, klemm(.35 + .6 * u)));
    f.dreh([[1.16, 6], [1.14, 6.3], [.95, 6.85], [.6, 7.3], [.25, 7.55], [.01, 7.62]], 16, (u, w, i) => misch(...F.rot, klemm(.2 + .7 * u + (i % 2) * .12)));
    for (const s of [0, PI]) f.bei(0, 0, 0, s, 1, () => { tuer(f, 1.55, F.tuerkis); fenster(f, 0, 3.1, 1.26, 0, .5, .6, F.holz, BLUETEN[0]); fenster(f, 0, 4.9, 1.08, 0, .4, .45, F.holz, null); });
    f.dreh([[2.05, 2.25], [2.05, 2.38], [1.3, 2.38]], 16, F.holz); for (let i = 0; i < 16; i++) { const w = i / 16 * 2 * PI; f.rohr([[Math.cos(w) * 1.95, 2.35, Math.sin(w) * 1.95], [Math.cos(w) * 1.95, 2.85, Math.sin(w) * 1.95]], .03, .03, 4, 1, F.weiss); }
    f.rohr(Array.from({ length: 17 }, (_, i) => [Math.cos(i / 16 * 2 * PI) * 1.95, 2.87, Math.sin(i / 16 * 2 * PI) * 1.95]), .045, .045, 5, 16, F.weiss);
    f.rohr([[0, 6.5, 0], [0, 6.5, -1.5]], .13, .1, 8, 1, F.holz); busch(f, 1.8, 1, .9, F.busch, [BLUETEN[1][1]], 2); busch(f, -1.8, -.8, 1, F.busch, null, 2); return blumen(f, 12, 2, 2.6);
  };
  const fluegelBau = () => {
    const f = new Form(); f.ballen([[0, 0, -.05, .24]], 2, F.gelb);
    for (let i = 0; i < 4; i++) f.bei(0, 0, 0, 0, 1, () => {
      f.rohr([[0, 0, 0], [0, 1.7, -.02], [0, 3.5, 0]], .075, .045, 6, 2, F.holz);
      f.bahn(8, 3, (u, v) => [.06 + v * .74, .75 + u * 2.6, .1 * Math.sin(v * PI) - .06 * v], (u) => misch(...(i % 2 ? F.rot : F.weiss), klemm(.55 + .3 * u + .1 * (Math.round(u * 8) % 2))));
      for (let k = 0; k < 6; k++) f.rohr([[0, .8 + k * .5, .03], [.82, .8 + k * .5, 0]], .022, .022, 4, 1, F.holz); f.rohr([[.82, .75, 0], [.82, 3.35, 0]], .028, .028, 4, 1, F.holz);
    }, 0, i * PI / 2);
    return f;
  };
  const sonnenBau = () => {
    const f = new Form(), KERN = paar("#4a2620", "#9a5a2e");
    for (let i = 0; i < 24; i++) {
      const x = (i % 6) * .8 - 2 + zz(-.22, .22), z = Math.floor(i / 6) * .85 - 1.3 + zz(-.22, .22), h = zz(1.3, 2.1), w = zz(-1, 1), sx = Math.sin(w), sz = -Math.cos(w);
      f.rohr([[x, 0, z], [x + .04, h * .6, z], [x + sx * .1, h, z + sz * .1]], .035, .025, 4, 3, F.halm, { wind: u => u * u * h * .8 }); for (const [y, q] of [[.35, w + 1], [.55, w + 3.6], [.72, w + 5.4]]) f.halm(x, z, q, .5, .13, 1.1, F.busch, { y: h * y, wind: .8 });
      const p = [x + sx * .14, h + .03, z + sz * .14], n = [sx, .35, sz], r = zz(.3, .42); f.bluete(p, n, r, 13, paar("#ff9a1e", "#ffe14a"), KERN, h * .8); f.bluete(p.map((v, k) => v - n[k] * .03), n, r * 1.08, 9, paar("#e87a14", "#ffc42e"), KERN, h * .8);
    }
    return blumen(gras(f, 40, .4, 2.6, .6), 10, 1.5, 2.8, .4);
  };
  const zaunBau = () => {
    const f = new Form(), l = 7.6;
    for (let i = 0; i < 13; i++) f.bei(-l / 2 + i * l / 12, 0, 0, 0, 1, () => f.kiste(0, .55, 0, .3, zz(1.05, 1.25), .1, .05, F.weiss, { biege: p => p[1] > .45 ? [p[0] * .45, p[1] + .08, p[2]] : p }), 0, zz(-.05, .05));
    for (const y of [.38, .82]) f.kiste(0, y, .08, l + .3, .13, .08, .04, F.weiss);
    for (let i = 0; i < 26; i++) { const x = zz(-l / 2, l / 2), z = (zf() < .5 ? -1 : 1) * zz(.15, .55), h = zz(.35, .85); f.halm(x, z, zf() * 6.3, h, .05, .5, F.halm); f.halm(x + .08, z, zf() * 6.3, h * .8, .05, .7, F.halm); if (i % 2) f.bluete([x, h, z], [zz(-.4, .4), .8, zz(-.8, .8)], .15, 6, BLUETEN[i % 5], MITTE, h, .3); }
    busch(f, -l / 2 + .5, .7, .75, F.busch, [BLUETEN[0][1], BLUETEN[2][1]], 2); busch(f, l / 2 - .9, -.65, .85, F.busch, null, 2); return f;
  };

  // ---------- Am See ----------
  const uferR = (w, v) => 1 + .09 * Math.sin(w * 2 + v * 2.1) + .055 * Math.sin(w * 3 + 1.3 + v) + .02 * Math.sin(w * 5 + v);
  const wasserMat = new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...STIL.U }, fog: true,
    vertexShader: `attribute float tiefe; varying float vT; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() { vT = tiefe; vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `varying float vT; varying vec3 vW;
      #include <common>
      #include <fog_pars_fragment>
      void main() {
        vec2 p = vW.xz; float t = sZeit;
        vec2 g = vec2( cos( p.x * 1.7 + p.y * .6 + t * 1.1 ) + .7 * cos( p.x * 3.1 - p.y * 2.3 - t * 1.6 ), cos( p.y * 1.9 - p.x * .5 + t * .9 ) + .7 * cos( p.y * 3.7 + p.x * 1.6 + t * 1.4 ) );
        vec3 nW = normalize( vec3( g.x * .055, 1.0, g.y * .055 ) ), N = normalize( mat3( viewMatrix ) * nW );
        vec3 B = normalize( vStil ), R = reflect( B, N ); float f = pow( 1.0 - max( dot( - B, N ), 0.0 ), 3.0 );
        vec3 flach = mix( vec3( .16, .66, .62 ), sMitte, .25 ), tief = mix( vec3( .03, .2, .42 ), sOben, .35 );
        vec3 c = mix( flach, tief, smoothstep( .02, .7, vT ) ) * mix( 1.0, .32, sNacht );
        c = mix( c, sHimmel( R ), .22 + .6 * f );
        float ring = vT * 9.0 - t * .35 + .35 * sin( p.x * 2.0 + p.y * 1.4 );
        c += vec3( .5 ) * ( 1.0 - .7 * sNacht ) * smoothstep( .86, .97, sin( ring * 3.0 ) ) * ( 1.0 - smoothstep( .05, .32, vT ) );
        c = mix( c, vec3( 1.0, .98, .94 ) * ( 1.0 - .6 * sNacht ), 1.0 - smoothstep( .015, .05, vT + .012 * sin( p.x * 5.0 + t ) * sin( p.y * 4.0 ) ) );
        c += sLicht * pow( sGegen( R ), 90.0 ) * 1.6 + sLicht * smoothstep( 1.35, 1.6, g.x * .5 + g.y * .5 ) * .35 * pow( sGegen( R ), 3.0 );
        gl_FragColor = vec4( c, 1.0 );
        #include <fog_fragment>
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const wasserGeo = (r, v) => {
    const S = 40, p = [0, .05, 0], t = [1], i = [];
    [.45, .75, .92, 1].forEach((q, k) => {
      for (let j = 0; j < S; j++) { const w = j / S * 2 * PI, R = r * uferR(w, v) * q; p.push(Math.cos(w) * R, .05, Math.sin(w) * R); t.push(1 - q); }
      for (let j = 0; j < S; j++) { if (!k) i.push(0, 1 + (j + 1) % S, 1 + j); else { const o = 1 + (k - 1) * S, a = o + j, c = o + (j + 1) % S; i.push(a, c, a + S, c, c + S, a + S); } }
    });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("tiefe", new T.Float32BufferAttribute(t, 1)); g.setIndex(i); g.computeBoundingSphere(); g.userData.geteilt = true; return g;
  };
  // Ufer mit Schilf, Steinen, Seerosen und Blumen; frei = Winkel, der offen bleibt (Steg)
  const uferBau = (r, v, frei = null) => {
    const f = new Form(), S = 40, U = (w, d) => { const R = r * uferR(w, v) + d; return [Math.cos(w) * R, Math.sin(w) * R]; };
    [[-.25, 0], [.05, .1], [.35, .13], [.75, .02]].forEach(([d, h], k) => { for (let j = 0; j < S; j++) { const w = j / S * 2 * PI, [x, z] = U(w, d), k1 = k > 1 ? .4 : -.3; f.v([x, h, z], [Math.cos(w) * k1, 1, Math.sin(w) * k1], k > 2 ? farbe("#8fc760") : misch(...F.sand, .3 + .3 * k)); } if (k) f.ring(0, k, S); });
    const offen = (w) => frei === null || Math.cos(w - frei) < .8;
    for (let k = 0; k < 5; k++) for (let i = 0; i < 13; i++) {
      const w = k * 1.3 + v + zz(-.28, .28), [x, z] = U(w, zz(-.45, .3)); if (!offen(w)) continue;
      const h = zz(1, 1.9); f.halm(x, z, zf() * 6.3, h, .05, zz(.1, .4), F.halm, { K: 4 });
      if (i % 3 === 0) { f.rohr([[x, 0, z], [x + .03, h, z]], .015, .012, 3, 1, F.halm, { wind: u => u * h }); f.bei(x + .03, h, z, 0, 1, () => f.dreh([[.01, -.02], [.055, .02], [.06, .28], [.01, .34]], 6, F.braun, { wind: h })); }
    }
    for (let i = 0; i < 9; i++) { const w = i * .7 + .4 + v, [x, z] = U(w, zz(0, .4)); if (offen(w)) f.bei(x, 0, z, 0, zz(.6, 1.2), () => f.ballen([[0, .1, 0, .3], [.26, .04, .1, .2]], 2, F.stein)); }
    for (let i = 0; i < 9; i++) {
      const w = (i % 3) * 2.1 + .9 + v + zz(-.25, .25), [x, z] = U(w, zz(-1.7, -.8)), q = zz(.22, .38), b = f.p.length / 3, o = zf() * 6; if (!offen(w)) continue;
      f.v([x, .085, z], [0, 1, 0], F.busch[0], .4); for (let k = 0; k <= 10; k++) { const a = o + k / 10 * 5.7; f.v([x + Math.cos(a) * q, .095, z + Math.sin(a) * q], [Math.cos(a) * .2, 1, Math.sin(a) * .2], F.laub[1], .4); if (k) f.i.push(b, b + k, b + k + 1); }
      if (i % 2 === 0) { f.bluete([x, .14, z], [0, 1, 0], .2, 8, F.pink, MITTE, .4, .25); f.bluete([x, .2, z], [0, 1, 0], .13, 6, paar("#ffb3cb", "#fff0f4"), MITTE, .4, .3); }
    }
    for (let i = 0; i < 30; i++) { const w = zf() * 6.3, [x, z] = U(w, zz(.45, .9)), h = zz(.3, .55); f.halm(x, z, zf() * 6.3, h, .045, .6, F.halm); if (i % 2) f.bluete([x, h, z], [zz(-.4, .4), 1, zz(-.4, .4)], .13, 5, BLUETEN[i % 5], MITTE, h, .3); }
    return f;
  };
  const bootBau = (a, b) => {
    const f = new Form(), rumpf = (u, v) => { const w = (v - .5) * PI, br = .62 * Math.pow(Math.max(0, Math.sin(PI * Math.min(1, .1 + u * .82))), .7), hoch = .42 + .26 * (2 * u - 1) ** 2; return [Math.sin(w) * br, hoch - Math.cos(w) * (hoch + .12), (u - .5) * 2.9]; };
    f.bahn(12, 10, rumpf, (u, v, o) => { const r = Math.abs(v - .5) * 2; return o < 0 ? misch(...F.holz, klemm(.35 + .5 * r)) : misch(...(r > .72 ? F.weiss : a), klemm(.2 + .7 * r)); }, .07); for (const z of [-.55, .4]) f.kiste(0, .32, z, 1.05, .07, .28, .03, F.holz);
    f.rohr([[0, 0, -.25], [0, 1.6, -.25], [0, 3.1, -.25]], .05, .03, 7, 2, F.holz); f.rohr([[0, .72, -.25], [0, .7, 1.35]], .03, .03, 6, 1, F.holz);
    const segel = (z0, z1, y0, y1, fa) => f.bahn(8, 6, (u, v) => [.28 * Math.sin(v * PI) * Math.sin(PI * (.15 + .7 * u)), y0 + (y1 - y0) * u, z0 + (z1 - z0) * v * (1 - u * .96)], (u) => misch(...(Math.round(u * 8) % 4 === 2 ? fa : F.weiss), klemm(.6 + .4 * u)), 0, { wind: (u, v) => Math.sin(v * PI) * .8 });
    segel(-.2, 1.3, .8, 3, b); segel(-.32, -1.3, .75, 2.5, a); f.bahn(3, 1, (u, v) => [.05 * Math.sin(u * 6), 3.02 + v * .2 * (1 - u), -.25 + u * .45], () => F.gelb[1], 0, { wind: u => u * 2 }); return f;
  };
  const stegBau = () => {
    const f = uferBau(3.9, 1.7, PI / 2); for (let i = 0; i < 17; i++) f.kiste(zz(-.04, .04), .5 + zz(-.012, .012), 4.9 - i * .33, 1.55 + zz(-.08, .08), .1, .3, .035, i % 3 ? F.holz : F.brett);
    for (const x of [-.7, .7]) { for (const z of [4.6, 2.9, 1.2, -.35]) f.bei(x, 0, z, 0, 1, () => f.dreh([[.11, -.1], [.11, .8], [.09, .87], [.01, .88]], 8, F.holz)); f.rohr([[x, .8, 4.6], [x, .66, 3.75], [x, .8, 2.9], [x, .66, 2.05], [x, .8, 1.2], [x, .66, .4], [x, .8, -.35]], .03, .03, 5, 18, F.creme); }
    f.bei(.7, .85, -.35, 0, 1, () => { f.rohr([[0, 0, 0], [0, .8, 0], [-.18, 1.05, 0], [-.4, .98, 0]], .04, .03, 6, 6, F.dunkel); f.bei(-.4, .68, 0, 0, 1, () => f.dreh([[.08, -.02], [.15, .02], [.17, .2], [.1, .28]], 8, glas, { glut: 1 }).dreh([[.2, .26], [.12, .34], [.02, .4]], 8, F.rot)); });
    f.kiste(-.35, .73, 0, .4, .32, .34, .05, F.creme); for (const [x, y, z] of [[-.45, .93, 0], [-.28, .92, .06], [-.34, .94, -.08]]) f.ballen([[x, y, z, .1]], 1, F.rot); busch(f, 1.6, 4.6, .8, F.busch, [BLUETEN[0][1]], 2); return f;
  };
  const enteBau = (a) => {                               // schaut nach -z
    const f = new Form(); f.ballen([[0, .1, .05, .2], [0, .14, .22, .15], [0, .12, -.1, .16]], 3, a).ballen([[0, .4, -.18, .13]], 2, a).rohr([[0, .15, -.12], [0, .3, -.18]], .09, .08, 6, 2, a).ballen([[0, .37, -.32, .045], [0, .365, -.36, .035]], 2, F.gelb);
    for (const s of [-1, 1]) f.ballen([[s * .085, .44, -.26, .022]], 0, () => [.02, .01, .02]); f.rohr([[0, .16, .3], [0, .26, .4]], .06, .01, 5, 2, a); return f;
  };

  // ---------- Formen einmal bauen ----------
  const G = {}, satz = (name, ...liste) => { G[name] = liste.map(f => f.fertig()); };
  satz("rund", rundbaum(F.laub), rundbaum(F.laub2)); satz("bluete", bluetenbaum()); satz("pappel", pappel()); satz("birke", birke()); satz("weide", weide());
  satz("haus", haeuschen(F.creme, paar("#a83a4e", "#ff8a5c"), F.tuerkis, BLUETEN[0]), haeuschen(paar("#9fc4c8", "#eafbef"), paar("#4a55a8", "#8fb0ff"), F.rot, BLUETEN[1]), haeuschen(paar("#e0a3a8", "#ffe6dc"), paar("#1f8a86", "#7fe0b4"), F.lila, BLUETEN[3]));
  satz("scheune", scheuneBau()); satz("rutsche", rutscheBau()); satz("sand", sandBau()); satz("ballons", ballonBau(5, [F.rot, F.gelb, F.tuerkis, F.pink, F.lila]), ballonBau(4, [F.pink, F.lila, F.gelb, F.tuerkis]));
  satz("busch", gruppeBau(F.busch, [farbe("#ff9cc0"), farbe("#ffffff")]), gruppeBau(F.laub2, [farbe("#ffd94a"), farbe("#ffffff")]));
  satz("heu", heuBau()); satz("kuh", kuhBau(F.dunkel), kuhBau(F.braun)); satz("kopf", kopfBau(F.dunkel), kopfBau(F.braun)); satz("muehle", muehleBau()); satz("fluegel", fluegelBau()); satz("sonne", sonnenBau()); satz("zaun", zaunBau());
  satz("ufer", uferBau(5.2, 0), uferBau(5.9, 2.6)); satz("steg", stegBau()); satz("boot", bootBau(F.rot, F.tuerkis), bootBau(F.tuerkis, F.pink)); satz("ente", enteBau(F.weiss), enteBau(F.gelb));
  for (const k of ["kuh", "kopf", "ente"]) for (const g of G[k]) { const a = g.attributes.art; for (let i = 0; i < a.count; i++) if (!a.getY(i)) a.setY(i, -1); }
  G.wasser = [wasserGeo(5.2, 0), wasserGeo(5.9, 2.6), wasserGeo(3.9, 1.7)];

  // ---------- Dinge ----------
  const netz = (g, eltern) => { const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; eltern.add(m); return sparsam(m, 14); };
  const ding = (name, abstand = 0, gr = [1, 1], frei = false) => {
    const g = new T.Group(), k = Math.floor(Math.random() * G[name].length), m = netz(G[name][k], g); m.scale.setScalar(zufall(...gr)); if (frei) m.rotation.y = Math.random() * 6.283;
    if (abstand) g.userData.abstand = abstand; g.userData.sorte = k; return g;
  };
  // Reihe dicht an der Hecke: arten = [[Form, Abstand, Größe von, bis, Gewicht]], ein Instanznetz je Form. Laufrichtung -z.
  const mt = new T.Matrix4(), ort = new T.Vector3(), dr = new T.Quaternion(), gr3 = new T.Vector3(), HOCH = new T.Vector3(0, 1, 0);
  const reihe = (arten, schritt = [3, 5.4]) => (L, H, belegt = []) => {
    const g = new T.Group(), orte = new Map(), summe = arten.reduce((n, a) => n + a[4], 0);
    for (const seite of [-1, 1]) for (let s = 8; s < L - 8; s += zufall(...schritt)) {
      let w = Math.random() * summe, a = arten[0]; for (const b of arten) { if ((w -= b[4]) <= 0) { a = b; break; } }
      if (belegt.some(b => b.seite === seite && Math.abs(b.s - s) < b.r + 1)) continue;
      const form = wahl(G[a[0]]), l = orte.get(form) || []; l.push([seite * (H + a[1] + Math.random() * 1.2), s, zufall(a[2], a[3])]); orte.set(form, l);
    }
    for (const [form, l] of orte) {
      const m = new T.InstancedMesh(form, mat, l.length); m.castShadow = !G.busch.includes(form); m.receiveShadow = true; sparsam(m, 1);
      l.forEach(([x, s, k], i) => m.setMatrixAt(i, mt.compose(ort.set(x, 0, -s), dr.setFromAxisAngle(HOCH, Math.random() * 6.283), gr3.setScalar(k)))); g.add(m);
    }
    return g;
  };
  const wasser = (i, g) => { g.add(new T.Mesh(G.wasser[i], wasserMat)); };
  return {
    reihe, material: mat, wasserMaterial: wasserMat, Form, formen: G,
    baum: () => ding(Math.random() < .72 ? "rund" : "bluete", 0, [.9, 1.25], true), hofbaum: () => ding(Math.random() < .5 ? "pappel" : "rund", 0, [.9, 1.2], true), seebaum: () => ding(Math.random() < .5 ? "weide" : "birke", 0, [.9, 1.15], true),
    buschgruppe: () => ding("busch", 0, [.85, 1.2], true), haus: () => ding("haus", 5), rutsche: () => ding("rutsche", 0, [1.05, 1.2]), sandkasten: () => ding("sand", 0, [1, 1.1]), ballons: () => ding("ballons", 0, [.95, 1.15], true),
    scheune: () => ding("scheune", 6.2), heuballen: () => ding("heu", 0, [.95, 1.1]), sonnenblumen: () => ding("sonne", 4), zaun: () => ding("zaun", 5.3),
    kuh() {
      const g = ding("kuh"), kopf = netz(G.kopf[g.userData.sorte], g); kopf.position.set(0, 1.5, -.98);
      return bewege(g, (o, t) => { const w = Math.max(0, Math.sin(t * .45)); kopf.rotation.x = -.15 - w * .5 + Math.sin(t * 2.1) * .04; kopf.rotation.y = Math.sin(t * .6) * .3; kopf.position.y = 1.5 - w * .25; });
    },
    windrad() { const g = ding("muehle", 5.2), n = netz(G.fluegel[0], g); n.position.set(0, 6.5, -1.5); return bewege(g, (o, t) => { n.rotation.z = t * .8; }); },
    see() {
      const g = new T.Group(), k = Math.floor(Math.random() * 2), r = k ? 5.9 : 5.2; g.userData.abstand = r + 1.8; netz(G.ufer[k], g).castShadow = false; wasser(k, g);
      const boot = netz(wahl(G.boot), g), bx = zufall(-1, 1), bz = zufall(-1, 1), dreh = Math.random() * 6.3, ente = netz(wahl(G.ente), g), w0 = Math.random() * 6; ente.castShadow = false;
      return bewege(g, (o, t) => {
        boot.position.set(bx + Math.sin(t * .2) * .4, .02 + Math.sin(t * 1.6) * .04, bz); boot.rotation.set(Math.sin(t * 1.1) * .04, dreh + Math.sin(t * .23) * .25, Math.sin(t * 1.3) * .08);
        const w = w0 + t * .12; ente.position.set(Math.cos(w) * r * .66, .03 + Math.sin(t * 2.3) * .015, Math.sin(w) * r * .66); ente.rotation.y = PI - w;
      });
    },
    steg() {
      const g = ding("steg", 6), ente = netz(wahl(G.ente), g); wasser(2, g); ente.castShadow = false;
      return bewege(g, (o, t) => { ente.position.set(-1.9 + Math.sin(t * .3) * .7, .03 + Math.sin(t * 2.1) * .015, -1 + Math.cos(t * .3) * .8); ente.rotation.y = t * .3 - PI / 2; });
    },
  };
}

// Dschungel und Unterwasser-Riff im Farbenwind-Stil: Wände am Weg und alle Pflanzen, Korallen und Tiere dazu.
// Jede Form wird einmal gebaut (Vertexfarben, eingebackene Verschattung) und danach nur noch geteilt:
// eine Pflanze = ein Zeichenaufruf, eine Wand = zwei. Wind und Strömung bewegt der Shader.
const PI = Math.PI;

// Lichtnetz auf dem Meeresgrund (p in Metern, t in Sekunden), 0 bis etwa 1. Auch für andere Oberflächen im Riff nutzbar.
export const KAUSTIK = `
  float kaustik( vec2 p, float t ) {
    vec2 q = p * 1.15;
    q += vec2( sin( q.y * 1.3 + t * .8 ), cos( q.x * 1.1 - t * .7 ) ) * .75;
    q += vec2( sin( q.y * 2.1 - t * .6 ), cos( q.x * 1.9 + t * .9 ) ) * .4;
    float a = 1.0 - abs( sin( q.x * 1.5 ) ), b = 1.0 - abs( sin( q.y * 1.5 + q.x * .4 ) );
    return pow( max( a, b ), 7.0 );
  }`;

export function wildnis(T, H) {
  const { STIL, handy, zufall, wahl, bewege, gelenk } = H;
  let samen = 11;                                   // fester Zufall für die Formen: sie sehen bei jedem Start gleich aus
  const zf = () => { samen = (samen * 16807) % 2147483647; return samen / 2147483647; };
  const z2 = (a, b) => a + zf() * (b - a), w1 = (l) => l[Math.floor(zf() * l.length)];
  const F = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const klemm = (x) => Math.min(1, Math.max(0, x));
  const J_SCHATTEN = "#1c2f63", R_SCHATTEN = "#1d2f86", A_SCHATTEN = "#3a2560";

  // ---------- Formen ----------
  class Form {
    constructor(schatten, grob = false) { this.grob = grob; this.p = []; this.n = []; this.c = []; this.a = []; this.i = []; this.schatten = F(schatten); this.wasser = schatten === R_SCHATTEN; }
    get zahl() { return this.p.length / 3; }
    // Punkt mit Normale, Farbe, Verschattung (0 dunkel, 1 frei), Wind und Eigenleuchten
    v(p, n, f, ao = 1, wind = 0, glut = 0) {
      const s = this.schatten, d = 1 - klemm(ao);
      this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]);
      for (let k = 0; k < 3; k++) this.c.push(f[k] * (1 - d) + (f[k] * .3 + s[k] * .5) * d);
      this.a.push(wind, glut); return this.zahl - 1;
    }
    // Rohr entlang einer weichen Kurve, Farbe von fa nach fb
    rohr(punkte, r0, r1, seiten, teile, fa, fb = fa, { ao = [.6, 1], fuss = 0, wind = 0, glut = 0, kappe = false } = {}) {
      if (this.grob) { seiten = Math.max(3, seiten - 2); teile = Math.ceil(teile / 2); }
      const k = new T.CatmullRomCurve3(punkte.map((q) => new T.Vector3(...q))), basis = this.zahl, P = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
      for (let i = 0; i <= teile; i++) {
        const u = i / teile; k.getPoint(u, P); k.getTangent(u, t); a.set(1, 0, .01).addScaledVector(t, -t.x).normalize(); b.crossVectors(t, a).normalize();
        const r = r0 + (r1 - r0) * u + fuss * Math.exp(-u * teile * 1.1), f = mix(fa, fb, u * u);
        for (let j = 0; j < seiten; j++) { const w = j / seiten * 2 * PI, c = Math.cos(w), s = Math.sin(w), n = [a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s]; this.v([P.x + n[0] * r, P.y + n[1] * r, P.z + n[2] * r], n, f, ao[0] + (ao[1] - ao[0]) * u, wind * u, glut * u * u); }
        if (i) for (let j = 0; j < seiten; j++) { const q = basis + (i - 1) * seiten, x = q + j, y = q + (j + 1) % seiten; this.i.push(x, x + seiten, y, y, x + seiten, y + seiten); }
      }
      if (kappe) { const e = this.v([P.x + t.x * r1 * .8, P.y + t.y * r1 * .8, P.z + t.z * r1 * .8], [t.x, t.y, t.z], fb, 1, wind, glut), q = basis + teile * seiten; for (let j = 0; j < seiten; j++) this.i.push(q + j, e, q + (j + 1) % seiten); }
      return this;
    }
    // Ballen, die zu einer weichen Haut verschmelzen. farbe(p, n) gibt die Farbe an jedem Punkt.
    ballen(baelle, fein, farbe, { streck = 1, wind = 0, aoMin = 0 } = {}) {
      let sx = 0, sy = 0, sz = 0, sr = 0, R = 0;
      for (const [x, y, z, r] of baelle) { const g = r ** 3; sx += x * g; sy += y * g; sz += z * g; sr += g; }
      const c = [sx / sr, sy / sr, sz / sr], G = [0, 0, 0];
      for (const [x, y, z, r] of baelle) R = Math.max(R, Math.hypot(x - c[0], y - c[1], z - c[2]) + r);
      const feld = (x, y, z, g) => {
        let f = 0; if (g) g[0] = g[1] = g[2] = 0;
        for (const q of baelle) { const dx = x - q[0], dy = y - q[1], dz = z - q[2], d2 = dx * dx + dy * dy + dz * dz + 1e-6, v = q[3] * q[3] / d2, e = v * v * v; f += e; if (g) { const h = 6 * e / d2; g[0] += dx * h; g[1] += dy * h; g[2] += dz * h; } }
        return f;
      };
      const roh = new T.IcosahedronGeometry(1, fein).attributes.position, karte = new Map(), erste = this.zahl;
      for (let i = 0; i < roh.count; i++) {
        const x = roh.getX(i), y = roh.getY(i), z = roh.getZ(i), key = Math.round(x * 4e3) + "," + Math.round(y * 4e3) + "," + Math.round(z * 4e3);
        let id = karte.get(key);
        if (id === undefined) {
          const l = Math.hypot(x, y * streck, z), d = [x / l, y * streck / l, z / l], st = R * .05; let t = R * 1.35;
          while (t > .05 * R && feld(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t) < 1) t -= st;
          let a = t, b = t + st; for (let k = 0; k < 6; k++) { const h = (a + b) / 2; feld(c[0] + d[0] * h, c[1] + d[1] * h, c[2] + d[2] * h) < 1 ? b = h : a = h; }
          const p = [c[0] + d[0] * a, c[1] + d[1] * a, c[2] + d[2] * a]; feld(...p, G); const gl = Math.hypot(...G) || 1, n = [G[0] / gl, G[1] / gl, G[2] / gl], q = R * .16;
          const ao = Math.max(aoMin, klemm(1.28 - feld(p[0] + n[0] * q, p[1] + n[1] * q, p[2] + n[2] * q) * 1.25) * (.55 + .45 * klemm(n[1] * .6 + .7)));
          id = this.v(p, n, farbe(p, n), ao, wind); karte.set(key, id);
        }
        this.i.push(id);
      }
      this.haut = [erste, this.zahl]; return this;
    }
    // Drehkörper aus [radius, höhe, farbe] um eine Achse
    dreh(prof, seiten, ort, { achse = null, ao = [.7, 1], wind = 0, glut = 0, rillen = 0 } = {}) {
      if (this.grob) { seiten = seiten > 4 ? Math.max(6, Math.round(seiten * .55)) : seiten; if (prof.length > 5) prof = prof.filter((_, i) => i % 2 === 0 || i === prof.length - 1); }
      const basis = this.zahl, A = achse ? new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...achse).normalize()) : null, V = new T.Vector3(), N = prof.length - 1;
      prof.forEach(([r, h, f], i) => {
        const [ra, ha] = prof[Math.max(0, i - 1)], [rb, hb] = prof[Math.min(N, i + 1)], l = Math.hypot(hb - ha, rb - ra) || 1, nr = (hb - ha) / l, nh = -(rb - ra) / l;
        for (let j = 0; j < seiten; j++) {
          const w = j / seiten * 2 * PI, c = Math.cos(w), s = Math.sin(w), rr = r * (1 + (j % 2 ? rillen : -rillen)); V.set(c * rr, h, s * rr); if (A) V.applyQuaternion(A); const p = [V.x + ort[0], V.y + ort[1], V.z + ort[2]];
          V.set(c * nr, nh, s * nr); if (A) V.applyQuaternion(A); this.v(p, [V.x, V.y, V.z], f, ao[0] + (ao[1] - ao[0]) * i / N - (rillen && !(j % 2) ? .18 : 0), wind, glut);
        }
        if (i) for (let j = 0; j < seiten; j++) { const q = basis + (i - 1) * seiten, x = q + j, y = q + (j + 1) % seiten; this.i.push(x, x + seiten, y, y, x + seiten, y + seiten); }
      });
      return this;
    }
    kugel(ort, r, f, { sy = 1, seiten = 8, ringe = 5, ao = [.55, 1], ...rest } = {}) {
      return this.dreh(Array.from({ length: ringe + 1 }, (_, i) => { const w = PI * i / ringe; return [Math.max(.002, Math.sin(w) * r), -Math.cos(w) * r * sy, f]; }), seiten, ort, { ao, ...rest });
    }
    // Gebogenes Blatt: Richtung w, Anstieg hebe, Krümmung haeng, in der Mitte gefaltet, heller Mittelstreifen
    blatt(ort, w, lang, breit, { hebe = .6, haeng = 1.4, seg = 4, unten, oben, rippe = null, falte = .28, form = null, wind = 1, ao = [.3, 1], glut = 0, dreh = 0 } = {}) {
      if (this.grob) seg = seg > 4 ? 3 : 2;
      const c = Math.cos(w), s = Math.sin(w), st = lang / seg, basis = this.zahl, cd = Math.cos(dreh), sd = Math.sin(dreh); let h = 0, y = 0;
      const br = form || ((t) => Math.sin(PI * Math.pow(t * .94 + .05, .75)));
      for (let k = 0; k <= seg; k++) {
        const t = k / seg, el = hebe - haeng * t, ce = Math.cos(el), se = Math.sin(el), b = breit * Math.max(.02, br(t));
        const N = [-se * c, ce, -se * s], Q = [-s * cd + N[0] * sd, N[1] * sd, c * cd + N[2] * sd], M = [N[0] * cd + s * sd, N[1] * cd, N[2] * cd - c * sd], a = ao[0] + (ao[1] - ao[0]) * Math.min(1, t * 1.6);
        const f = mix(unten, oben, t), p = [ort[0] + c * h, ort[1] + y, ort[2] + s * h], wi = wind * t * lang;
        this.v(p, M, rippe ? mix(f, rippe, .55) : f, a, wi, glut);
        for (const q of [-1, 1]) this.v([p[0] + Q[0] * q * b + M[0] * falte * b, p[1] + Q[1] * q * b + M[1] * falte * b, p[2] + Q[2] * q * b + M[2] * falte * b], [M[0] - Q[0] * q * .35, M[1] - Q[1] * q * .35 + .15, M[2] - Q[2] * q * .35], mix(f, oben, .25), a * .92 + .08, wi * 1.1, glut);
        if (k) { const e = basis + k * 3, d = e - 3; this.i.push(d, e, d + 1, d + 1, e, e + 1, d, d + 2, e, e, d + 2, e + 2); }
        h += ce * st; y += se * st;
      }
      return this;
    }
    // Farn- oder Palmwedel: gebogene Rippe mit Fiederblättchen
    wedel(ort, w, lang, hoch, n, unten, oben, { breit = .33, wind = .5, aoBasis = .5 } = {}) {
      if (this.grob) n = Math.ceil(n * .55);
      const c = Math.cos(w), s = Math.sin(w), P = (t) => [ort[0] + c * lang * (t - .12 * t * t), ort[1] + hoch * t * 1.9 - lang * .78 * t * t, ort[2] + s * lang * (t - .12 * t * t)];
      for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
        const t = .08 + .92 * i / n, a = P(t), b = P(Math.min(1.05, t + 1 / n)), l = lang * breit * Math.sin(PI * (.16 + .8 * t)) + .03 * lang, v = P(Math.min(1.1, t + .2));
        const sp = [v[0] - s * q * l, v[1] - l * .42, v[2] + c * q * l], mi = [(a[0] + b[0]) / 2 * .4 + sp[0] * .6, (a[1] + b[1]) / 2 * .4 + sp[1] * .6 + l * .16, (a[2] + b[2]) / 2 * .4 + sp[2] * .6];
        const N = [-s * q * .35, .93, c * q * .35], ao = aoBasis + (1 - aoBasis) * t, f = mix(unten, oben, t * .7), g = mix(unten, oben, .35 + .65 * t), wi = wind * lang;
        const A = this.v(a, N, f, ao * .8, t * wi), B = this.v(b, N, f, ao, t * wi), M = this.v(mi, N, g, ao, t * wi * 1.2), S = this.v(sp, N, oben, 1, t * wi * 1.4);
        this.i.push(A, B, M, M, B, S);
      }
      return this;
    }
    // Blättchen auf der zuletzt gebauten Haut lockern den Umriss auf
    laub(anzahl, gr, farbe, wind = .1) {
      const [e, z] = this.haut;
      for (let b = 0; b < anzahl; b++) {
        const q = e + Math.floor(zf() * (z - e)), P = this.p.slice(q * 3, q * 3 + 3), N = this.n.slice(q * 3, q * 3 + 3); if (N[1] < -.35) continue;
        const r = [zf() - .5, zf() - .5, zf() - .5], dt = r[0] * N[0] + r[1] * N[1] + r[2] * N[2]; let t = r.map((v, k) => v - N[k] * dt); const tl = Math.hypot(...t) || 1; t = t.map((v) => v / tl);
        const s = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]], g = gr * (.6 + .8 * zf()), hin = .25 + zf() * .7, f = farbe(P, N), ao = .5 + .5 * klemm(N[1] + .5);
        const pt = (u, v, h) => this.v([0, 1, 2].map((k) => P[k] + (t[k] * u + s[k] * v + N[k] * h) * g), N, f, ao, wind);
        const A = pt(0, 0, -.05), B = pt(.5, .3, hin * .5), C = pt(.5, -.3, hin * .5), D = pt(1, 0, hin * .8); this.i.push(A, B, C, B, D, C);
      }
      return this;
    }
    // Fertige Form noch einmal einsetzen (verschoben, gedreht, skaliert)
    dazu(g, x, y, z, s = 1, w = 0) {
      const c = Math.cos(w), d = Math.sin(w), basis = this.zahl, { position: P, normal: N, color: C, leben: L } = g.attributes;
      for (let i = 0; i < P.count; i++) {
        const a = P.getX(i) * s, b = P.getZ(i) * s, e = N.getX(i), f = N.getZ(i);
        this.p.push(x + c * a + d * b, y + P.getY(i) * s, z - d * a + c * b); this.n.push(c * e + d * f, N.getY(i), - d * e + c * f); this.c.push(C.getX(i), C.getY(i), C.getZ(i)); this.a.push(L.getX(i), L.getY(i));
      }
      for (const i of g.index.array) this.i.push(basis + i); return this;
    }
    fertig() {
      const g = new T.BufferGeometry(), f = (n, l, k) => g.setAttribute(n, new T.Float32BufferAttribute(l, k));
      f("position", this.p, 3); f("normal", this.n, 3); f("color", this.c, 3); f("leben", this.a, 2); g.setIndex(this.i);
      g.computeBoundingSphere(); g.userData.geteilt = true; return g;
    }
  }

  // ---------- Material ----------
  // H.weihnachten() wird erst beim Übersetzen des Shaders gefragt, da steht der Weihnachtslook fest.
  // Lambert mit Vertexfarben; Blätter behalten ihre weiche Normale auch von hinten und leuchten im Gegenlicht durch.
  function material(name, { wasser = false, schnee = false, durch = .2, kopf = "", ort = "", normale = "" } = {}) {
    const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    m.onBeforeCompile = (sh) => {
      STIL.haken(sh);
      sh.vertexShader = "attribute vec2 leben; varying vec2 vLeben; varying vec3 vWelt; uniform float sZeit;\n" + kopf + sh.vertexShader
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n" + normale)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          vLeben = leben; ${ort}
          #ifdef USE_INSTANCING
            vec4 wOrt = modelMatrix * instanceMatrix * vec4( transformed, 1.0 );
          #else
            vec4 wOrt = modelMatrix * vec4( transformed, 1.0 );
          #endif
          vWelt = wOrt.xyz; vColor.rgb *= .9 + .16 * sin( wOrt.x * 1.9 + sin( wOrt.z * 1.3 ) * 1.7 ) * sin( wOrt.y * 2.3 + wOrt.z * 1.1 );
          ${wasser
        ? "vec2 bo = vec2( sin( sZeit * .9 + wOrt.x * .5 + wOrt.y * .7 ), cos( sZeit * .7 + wOrt.z * .5 + wOrt.y * .6 ) ) * leben.x * .3; transformed.xz += bo;"
        : "float bo = sin( sZeit * 1.5 + wOrt.x * .16 + wOrt.z * .22 ) + .45 * sin( sZeit * 3.3 + wOrt.x * .5 + wOrt.z * .37 ); transformed.xz += vec2( .07, .045 ) * bo * leben.x; transformed.y += .02 * sin( sZeit * 2.6 + wOrt.x * 2.3 + wOrt.z * 1.7 ) * leben.x;"}
          ${schnee && H.weihnachten() ? "vColor.rgb = mix( vColor.rgb, vec3( .86, .91, 1.0 ), smoothstep( .5, .95, objectNormal.y ) * smoothstep( .35, .75, .5 + .5 * sin( wOrt.x * 2.7 + sin( wOrt.z * 3.1 ) * 2.0 ) ) * .8 );" : ""}`);
      sh.fragmentShader = "varying vec2 vLeben; varying vec3 vWelt;\n" + sh.fragmentShader
        .replace("void main() {", (wasser ? KAUSTIK : "") + "\nvoid main() {")
        .replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize( vNormal + vec3( 0.0, 1e-4, 0.0 ) ); vec3 nonPerturbedNormal = normal;")
        .replace("#include <opaque_fragment>", `
          ${wasser ? "outgoingLight += diffuseColor.rgb * sLicht * kaustik( vWelt.xz + vWelt.y * .35, sZeit ) * smoothstep( - .1, .7, dot( normal, sHoch ) ) * .55;" : ""}
          { vec3 vv = normalize( vViewPosition ); float nv = dot( normal, vv ); if ( nv < 0.0 ) normal -= 2.0 * nv * vv; }   // Rückseiten: Lichtkante wie vorn
          { float dl = pow( sGegen( - normalize( vViewPosition ) ), 4.0 ); outgoingLight += diffuseColor.rgb * sLicht * dl * ${durch.toFixed(2)}; }
          #include <opaque_fragment>
          gl_FragColor.rgb = mix( gl_FragColor.rgb, vColor.rgb * 1.15, vLeben.y );`);
    };
    m.customProgramCacheKey = () => "wildnis-" + name; return m;
  }
  const M_BLATT = material("blatt", { schnee: true }), M_FELL = material("fell", { durch: .08 }), M_RIFF = material("riff", { wasser: true, durch: .2 });
  // Fische: jeder Punkt kennt seine Bahn (Winkel, Radius, Höhe, Tempo), der Schwarm schwimmt allein im Shader
  const M_FISCH = material("fisch", { wasser: true, durch: .1,
    kopf: "attribute vec4 bahn; vec2 fd( vec2 p, float w ) { float c = cos( w ), s = sin( w ); return vec2( c * p.x + s * p.y, - s * p.x + c * p.y ); }\n",
    normale: "float fw = bahn.x + sZeit * bahn.w; objectNormal.xz = fd( objectNormal.xz, fw - 1.5708 );",
    ort: "transformed.z += sin( sZeit * 8.0 + bahn.x * 5.0 + position.x * 7.0 ) * .2 * max( .12 - position.x, 0.0 ); transformed.xz = fd( transformed.xz, fw - 1.5708 ) + vec2( cos( fw ), - sin( fw ) ) * bahn.y * ( 1.0 + .12 * sin( sZeit * .5 + bahn.x * 3.0 ) ); transformed.y += bahn.z + .22 * sin( sZeit * .8 + bahn.x * 2.0 );" });

  const netz = (g, m, schatten = true) => { const k = new T.Mesh(g, m); k.castShadow = schatten; k.receiveShadow = true; return k; };

  // ---------- Farben ----------
  const D = { tief: F("#0f4a44"), dunkel: F("#12594a"), gruen: F("#238350"), hell: F("#4faa45"), licht: F("#92c94a"), tuerkis: F("#259a86"), rippe: F("#e6f59a"),
    rinde: F("#7a5140"), rindeHell: F("#c08a5e"), moos: F("#6fae3c"), stein: F("#7d8a92"), steinHell: F("#b9c4b4"), pink: F("#ff4f8b"), koralle: F("#ff7350"), gelb: F("#ffd24a"), lila: F("#a56bff"), weiss: F("#fff4e6") };
  const R = { fels: F("#4b5fa6"), felsHell: F("#7fb6c8"), felsTief: F("#31408c"), algen: F("#49c7a4"), pink: F("#ff5f97"), rosa: F("#ffa9cc"), orange: F("#ff8038"), gelb: F("#ffd046"), lila: F("#9a62f0"), flieder: F("#d3a8ff"),
    rot: F("#f2434f"), tuerkis: F("#2fd6c4"), mint: F("#b6f7df"), creme: F("#f3cfa0"), tang: F("#2f9a6a"), tangHell: F("#a6dc5a"), blau: F("#2f8bff"), auge: F("#1d1424") };
  const PAAR = [[R.pink, R.rosa], [R.orange, R.gelb], [R.lila, R.flieder], [R.rot, R.orange], [R.tuerkis, R.mint], [R.gelb, R.creme]];
  const FORM = {};                                  // fertige Geometrien

  // ---------- Bausteine Dschungel ----------
  const grossBlatt = (f, o, w, l, b, opt = {}) => f.blatt(o, w, l, b, { unten: D.dunkel, oben: w1([D.gruen, D.hell, D.tuerkis]), rippe: D.rippe, ...opt });
  function farnBusch(f, o, gr, n = 7, fieder = 6) { for (let i = 0; i < n; i++) f.wedel(o, i / n * 2 * PI + z2(-.2, .2), gr * z2(.8, 1.1), gr * z2(.42, .62), fieder, D.dunkel, i % 2 ? D.hell : D.licht, { breit: .26, wind: .5, aoBasis: .35 }); }
  function staude(f, o, h, n = 7, gr = 1) {         // Bananenstaude: Scheinstamm mit großen, überhängenden Blättern
    f.rohr([o, [o[0] + .05, o[1] + h * .5, o[2]], [o[0], o[1] + h, o[2]]], .13 * gr, .07 * gr, 6, 2, D.dunkel, D.hell, { ao: [.35, .8], fuss: .06 });
    for (let i = 0; i < n; i++) { const t = i / n; f.blatt([o[0], o[1] + h * (.72 + .28 * t), o[2]], i * 2.4 + z2(-.2, .2), gr * z2(1.2, 1.6), gr * .3, { hebe: .75 + .5 * t, haeng: 1.9, seg: 6, unten: D.gruen, oben: i % 3 ? D.hell : D.licht, rippe: D.rippe, wind: .55, ao: [.45, 1] }); }
  }
  function blume(f, o, r, farbe, neig = [0, 1, 0]) { // Hibiskus mit fünf runden Blütenblättern
    const w0 = zf() * 6, von = f.zahl;
    for (let i = 0; i < 5; i++) f.blatt(o, w0 + i / 5 * 2 * PI, r, r * .52, { hebe: neig[1] === 1 ? .65 : .45, haeng: 1.1, seg: 3, unten: mix(farbe, D.lila, .35), oben: mix(farbe, D.weiss, .25), falte: .1, wind: .2, ao: [.8, 1], glut: .22, form: (t) => Math.sin(PI * Math.min(1, t * .8 + .1)) });
    f.rohr([o, [o[0], o[1] + r * .7, o[2]]], r * .07, r * .05, 4, 1, D.gelb, D.weiss, { glut: .5, kappe: true });
    if (neig[1] === 1) return;                       // Blüte zur Seite drehen
    const A = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...neig).normalize()), V = new T.Vector3();
    for (let k = von; k < f.zahl; k++) { V.set(f.p[k * 3] - o[0], f.p[k * 3 + 1] - o[1], f.p[k * 3 + 2] - o[2]).applyQuaternion(A); f.p[k * 3] = V.x + o[0]; f.p[k * 3 + 1] = V.y + o[1]; f.p[k * 3 + 2] = V.z + o[2]; V.set(f.n[k * 3], f.n[k * 3 + 1], f.n[k * 3 + 2]).applyQuaternion(A); f.n[k * 3] = V.x; f.n[k * 3 + 1] = V.y; f.n[k * 3 + 2] = V.z; }
  }

  // Gewölbter Wandkern entlang z: innen (+x) ruhig, oben rund, an den Enden immer gleich, damit Stücke nahtlos anschließen
  function kern(f, L, hoehe, dicke, nz, ns, farbe, beule, symmetrisch = false) {
    const basis = f.zahl, e = .42, fn = (z, k) => {
      const w = (k / ns - .5) * PI, fenster = Math.pow(Math.max(0, Math.sin(PI * klemm(z / L + .5))), .6);     // w: außen unten … innen unten
      const b = beule * fenster * (.6 * Math.sin(z * 2.3 + w * 2) + .5 * Math.sin(z * 3.9 - w * 3 + 1.3) + .4 * Math.sin(z * 1.1 + 2)), innen = Math.max(0, Math.sin(w));
      const sx = Math.sign(Math.sin(w)) * Math.pow(Math.abs(Math.sin(w)), e), sy = Math.pow(Math.max(0, Math.cos(w)), e);
      return [sx * (dicke / 2 + b * (symmetrisch ? .25 : 1 - innen * .75) * .8), sy * (hoehe + b * .8), z];
    };
    for (let i = 0; i <= nz; i++) for (let k = 0; k <= ns; k++) {
      const z = -L / 2 + L * i / nz, p = fn(z, k), d = .02, a = fn(z, Math.min(ns, k + d)), a0 = fn(z, Math.max(0, k - d)), b = fn(z + d, k), b0 = fn(z - d, k);
      const t = [a[0] - a0[0], a[1] - a0[1]], s = [b[0] - b0[0], b[1] - b0[1], b[2] - b0[2]]; let n = [-t[1] * s[2], t[0] * s[2], -(t[0] * s[1] - t[1] * s[0])]; const l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
      f.v(p, n, farbe(p, n, p[1] / hoehe), .3 + .7 * klemm(p[1] / hoehe * .9 + .05));
      if (i && k) { const x = basis + i * (ns + 1) + k, y = x - ns - 1; f.i.push(y - 1, x - 1, y, y, x - 1, x); }
    }
  }

  const L_WAND = 8, MITTE = 1.2;
  const kernFarbeJ = (p, n, h) => mix(mix(D.tief, D.dunkel, klemm(h * 1.6)), D.gruen, klemm(klemm(n[1]) * .8 + .15 * Math.sin(p[2] * 5 + p[1] * 4)));
  const kernFarbeR = (p, n, h) => mix(mix(R.felsTief, R.fels, klemm(h * 1.4)), mix(R.felsHell, R.algen, .5 + .5 * Math.sin(p[2] * 2.1)), klemm(n[1] * 1.1) * .85);

  function wandDschungel(grob) {
    samen = 77; const k = new Form(J_SCHATTEN); kern(k, L_WAND, 1.72, .84, 18, 9, kernFarbeJ, .16); FORM.dKern = k.fertig();
    const f = new Form(J_SCHATTEN, grob), L = L_WAND;
    // zum Weg hin: kurze, dachziegelartig hängende Blätter, bleiben dicht an der Wand
    const NB = grob ? 9 : 13;
    for (let r = 0; r < 4; r++) for (let i = 0; i < NB; i++) {
      const y = .42 + r * .4 + z2(-.08, .08), z = -L / 2 + (i + .5 + (r % 2) * .5 - .25) * L / NB + z2(-.12, .12); if (Math.abs(z) > L / 2 - .1) continue;
      grossBlatt(f, [.32, y + .12, z], z2(-.75, .75), z2(.5, .68), z2(.17, .23) * (grob ? 1.35 : 1), { hebe: .5, haeng: 2.5, seg: 4, unten: mix(D.tief, D.dunkel, r / 3), oben: mix(D.dunkel, w1([D.gruen, D.hell, D.tuerkis]), .35 + r * .2), wind: .35, ao: [.25, .6 + r * .13] });
    }
    samen = 78;
    // Krone: größere Blätter in alle Richtungen, zum Weg hin kürzer
    for (let i = 0; i < 26; i++) {
      const w = zf() * 2 * PI, l = z2(.8, 1.3) * (1 - Math.max(0, Math.cos(w)) * .5);
      grossBlatt(f, [z2(-.3, .1), 1.62 + z2(-.05, .1), -L / 2 + (i + .5) * L / 26], w, l, l * .24, { hebe: z2(.5, 1.1), haeng: 1.7, seg: 4, oben: w1([D.hell, D.licht, D.gruen, D.tuerkis]), wind: .6 });
    }
    for (const z of [-2.7, .4, 3]) farnBusch(f, [-.12, 1.66, z + z2(-.2, .2)], .82, 7, 5);
    // Rückseite: Stauden und Farne überragen die Wand
    staude(f, [-1.05, 0, -1.6], 2.1, 7, 1.15); staude(f, [-1.35, 0, 2.3], 1.7, 6, 1);
    for (const [x, z] of [[-.9, -3.2], [-1.1, .5], [-.95, 3.3]]) farnBusch(f, [x, .9, z], 1.05, 6, 5);
    // Farbtupfer
    if (!grob) for (const [x, y, z, c] of [[.33, 1.62, -3.3, D.pink], [.4, 1.25, -2.95, D.pink], [.36, 1.7, -.75, D.koralle], [.41, 1.1, 1.35, D.gelb], [.34, 1.66, 1.75, D.gelb], [.4, 1.35, 3.4, D.lila], [.3, 1.76, 3.05, D.lila]]) blume(f, [x + .16, y, z], z2(.17, .22), c, [1, .3, 0]);
    f.dazu(grob ? FORM.palme1Fern : FORM.palme1, -2.5, 0, .9, .95, .5); f.dazu(grob ? FORM.palme2Fern : FORM.palme2, -3.1, 0, -3, .8, 2.4);
    FORM[grob ? "dWandFern" : "dWand"] = f.fertig(); if (grob) return;
    // Querwand am Ende: Mitte bleibt frei für die Tafel, nur die Seite zum Weg (-x) ist bepflanzt
    const q = new Form(J_SCHATTEN); kern(q, 7.8, 1.72, .84, 18, 9, kernFarbeJ, .16, true);
    for (const s of [-1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) {
      const z = -3.8 + (i + .3 + (r % 2) * .5) * 7.8 / 17.5, y = .5 + r * .4 + z2(-.08, .08); if (Math.abs(z) < MITTE) continue;
      grossBlatt(q, [s * .3, y + .12, z], (s > 0 ? 0 : PI) + z2(-.7, .7), z2(.66, .9), z2(.24, .3), { form: (t) => Math.sin(PI * Math.pow(t * .9 + .1, .9)), hebe: .55, haeng: 2.2, seg: 4, unten: mix(D.tief, D.dunkel, r / 3), oben: mix(D.dunkel, w1([D.gruen, D.hell, D.tuerkis]), .35 + r * .2), wind: .35, ao: [.25, .6 + r * .13] });
    }
    for (let i = 0; i < 24; i++) { const w = (zf() < .5 ? 1 : -1) * PI / 2 + z2(-.7, .7), l = z2(.6, 1); grossBlatt(q, [z2(-.1, .1), 1.64, -3.8 + (i + .5) * 7.6 / 24], w, l, l * .24, { hebe: z2(.7, 1.25), haeng: 1.7, oben: w1([D.hell, D.licht, D.gruen, D.tuerkis]), wind: .6 }); }
    for (const z of [-3, -1.7, 1.7, 3]) farnBusch(q, [0, 1.66, z], .85, 8, 5);
    for (const s of [-1]) for (const [y, z, c] of [[1.5, -3.2, D.pink], [1.1, -2.7, D.pink], [1.45, 2.4, D.gelb], [1.05, 3, D.koralle]]) blume(q, [s * .56, y, z], .21, c, [s, .3, 0]);
    FORM.dQuer = q.fertig();
  }

  // ---------- Bausteine Riff ----------
  function ast(f, o, h, r, [a, b], n = 5, neig = .5) { // verzweigte Astkoralle mit hellen Spitzen
    for (let i = 0; i < n; i++) {
      const w = i / n * 2 * PI + z2(-.4, .4), k = i ? neig * z2(.6, 1.1) : .08, l = h * (i ? z2(.65, .95) : 1), c = Math.cos(w) * k, s = Math.sin(w) * k, m = [o[0] + c * l * .55, o[1] + l * .45, o[2] + s * l * .55], e = [o[0] + c * l * .85, o[1] + l, o[2] + s * l * .85];
      f.rohr([o, m, e], r, r * .5, 5, 3, a, b, { ao: [.4, 1], wind: .04, glut: .3, kappe: true });
      for (const q of [-1, 1]) if (zf() < .8) { const u = w + q * 1.1; f.rohr([m, [m[0] + Math.cos(u) * l * .16, m[1] + l * .14, m[2] + Math.sin(u) * l * .16], [m[0] + Math.cos(u) * l * .22, m[1] + l * .36, m[2] + Math.sin(u) * l * .22]], r * .62, r * .4, 4, 2, mix(a, b, .3), b, { ao: [.6, 1], wind: .04, glut: .3, kappe: true }); }
    }
  }
  const hirn = (f, o, r, [a, b], achse = null, seiten = 14) => f.dreh([[r * .8, -.2 * r, a], [r, .1 * r, a], [r * .93, .42 * r, mix(a, b, .35)], [r * .7, .72 * r, mix(a, b, .6)], [r * .38, .9 * r, b], [.01, .95 * r, b]], seiten, o, { achse, rillen: .05, ao: [.45, 1] });
  function roehren(f, o, h, r, [a, b], n = 5) {     // Röhrenschwämme mit hellem Rand und dunklem Inneren
    for (let i = 0; i < n; i++) {
      const w = i * 2.4, q = i ? r * 1.7 * Math.sqrt(i * .7) : 0, l = h * z2(.55, 1), x = o[0] + Math.cos(w) * q, z = o[2] + Math.sin(w) * q, tief = mix(a, [0, 0, 0], .55), neig = i ? .16 : 0;
      f.dreh([[r * .65, 0, a], [r * .9, l * .5, a], [r * 1.12, l * .93, b], [r * 1.1, l, b], [r * .78, l * .97, b], [r * .5, l * .72, tief], [.01, l * .66, tief]], 8, [x, o[1], z], { achse: [Math.cos(w) * neig, 1, Math.sin(w) * neig], ao: [.4, 1], glut: .08 });
    }
  }
  function faecher(f, o, r, w, [a, b]) {            // Fächerkoralle: gewellte, runde Fläche mit Adern
    const c = Math.cos(w), s = Math.sin(w), n = 14, ringe = 4, basis = f.zahl;
    for (let i = 0; i <= n; i++) for (let k = 0; k <= ringe; k++) {
      const u = -.1 + (PI + .2) * i / n, t = k / ringe, rr = r * t * (1 + .1 * Math.sin(i * 2.1)) * (.85 + .25 * Math.sin(u)), x = Math.cos(u) * rr, y = Math.sin(u) * rr + r * .15, d = .1 * r * Math.sin(u * 5) * t;
      f.v([o[0] + c * x - s * d, o[1] + y, o[2] + s * x + c * d], [-s * .8, .5, c * .8], mix(a, b, i % 2 ? .15 + t * .5 : .4 + t * .6), .45 + .55 * t, .1 * t * r, .12);
      if (i && k) { const x1 = basis + i * (ringe + 1) + k, y1 = x1 - ringe - 1; f.i.push(y1 - 1, x1 - 1, y1, y1, x1 - 1, x1); }
    }
    f.rohr([[o[0], o[1] - .1, o[2]], [o[0], o[1] + r * .3, o[2]]], r * .08, r * .05, 5, 1, a, a);
  }
  function anemone(f, o, r, [a, b], n = 12) {
    if (f.grob) n = Math.ceil(n * .6);
    f.dreh([[r * .5, 0, a], [r * .42, r * .5, a], [r * .5, r * .62, a], [.01, r * .6, a]], 8, o, { ao: [.4, .8] });
    for (let i = 0; i < n; i++) { const w = i * 2.4, q = r * .42 * Math.sqrt((i + .5) / n), c = Math.cos(w), s = Math.sin(w), l = r * z2(.7, 1), k = q * 1.4 + .1 * r; f.rohr([[o[0] + c * q, o[1] + r * .58, o[2] + s * q], [o[0] + c * (q + k * .5), o[1] + r * .6 + l * .6, o[2] + s * (q + k * .5)], [o[0] + c * (q + k), o[1] + r * .6 + l, o[2] + s * (q + k)]], r * .09, r * .07, 4, 2, a, b, { wind: .5 * r, ao: [.6, 1], glut: .45, kappe: true }); }
  }
  const teller = (f, o, r, [a, b]) => f.dreh([[r * .14, 0, a], [r * .16, r * .35, a], [r * .7, r * .5, mix(a, b, .2)], [r, r * .62, b], [r * .97, r * .68, b], [r * .5, r * .6, mix(a, b, .6)], [.01, r * .56, mix(a, b, .5)]], 14, o, { ao: [.3, 1], rillen: .025 });
  function halme(f, o, n, h, a = R.tang, b = R.tangHell) { for (let i = 0; i < n; i++) f.blatt([o[0] + z2(-.15, .15), o[1], o[2] + z2(-.15, .15)], zf() * 6.3, h * z2(.7, 1.1), h * .055, { hebe: 1.5, haeng: .7, seg: 4, unten: a, oben: b, falte: .1, wind: .5, ao: [.3, 1], form: (t) => 1 - t * t * .9 }); }

  // Gruppe flacher Polsterkorallen an der Wand (s = Seite)
  const polster = (f, s, y, z, p) => { for (const [a, b, r] of f.grob ? [[0, 0, .25]] : [[0, 0, .23], [.17, .24, .14], [-.16, .2, .1], [.06, -.25, .12]]) hirn(f, [s * .33, Math.max(.08, y + a), z + b], r * z2(.9, 1.15), p, [s, .3, 0], handy ? (r > .2 ? 11 : 6) : r > .2 ? 14 : 8); };
  function wandRiff(grob) {
    samen = 77; const k = new Form(R_SCHATTEN); kern(k, L_WAND, 1.42, .84, 20, 10, kernFarbeR, .22); FORM.rKern = k.fertig();
    const f = new Form(R_SCHATTEN, grob), P = PAAR;
    // Wegseite: flache Polster, kleine Korallen und Anemonen
    const klein = [[.45, -3.5, 0], [.95, -3.05, 3], [.3, -2.3, 4], [1.1, -1.9, 1], [.55, -1.2, 2], [1.0, -.5, 5], [.4, .2, 1], [.85, .85, 0], [1.15, 1.6, 4], [.4, 1.9, 3], [.8, 2.6, 2], [.35, 3.2, 5], [1.05, 3.5, 1]];
    klein.forEach(([y, z, p], i) => i % 4 === 3 && !grob ? anemone(f, [.4, y - .12, z], .2, P[p], 7) : polster(f, 1, y, z, P[p]));
    // Kamm
    ast(f, [-.05, 1.32, -3.2], .95, .075, P[0], 6); hirn(f, [.02, 1.36, -2.2], .36, P[1]); roehren(f, [-.1, 1.3, -1.35], .8, .12, P[2], 5);
    teller(f, [-.12, 1.3, -.35], .55, P[4]); ast(f, [.02, 1.3, .65], .75, .07, P[1], 6); anemone(f, [.05, 1.34, 1.45], .36, P[0], 14);
    hirn(f, [-.1, 1.34, 2.1], .3, P[5]); faecher(f, [-.2, 1.36, 2.9], .72, 1.1, P[3]); roehren(f, [.05, 1.3, 3.6], .5, .09, P[4], 4);
    // Rückseite
    faecher(f, [-.75, .7, -2.4], 1.05, 1.9, P[2]); halme(f, [-.95, 0, -.9], grob ? 5 : 8, 2.5); ast(f, [-.9, .3, .7], 1.5, .1, P[3], 6); halme(f, [-1.1, 0, 2.2], grob ? 5 : 9, 2.9); teller(f, [-.95, .5, 3.4], .8, P[1]);
    f.dazu(grob || handy ? FORM.tangFern : FORM.tang, -2.3, 0, -3.1, .8);
    FORM[grob ? "rWandFern" : "rWand"] = f.fertig(); if (grob) return;
    const q = new Form(R_SCHATTEN); kern(q, 7.8, 1.42, .84, 20, 10, kernFarbeR, .2, true);
    for (const s of [-1]) [[.45, -3.4, 0], [1.0, -2.95, 1], [.35, -2.4, 4], [.95, -1.9, 2], [.45, 1.95, 5], [1.0, 2.5, 0], [.4, 3.05, 3], [1.05, 3.45, 4]].forEach(([y, z, p], i) => i % 4 === 2 ? anemone(q, [s * .4, y - .12, z], .2, P[p], 7) : polster(q, s, y, z, P[p]));
    ast(q, [0, 1.3, -3.1], 1, .08, P[0], 7); roehren(q, [0, 1.28, -2.1], .75, .12, P[1], 5); hirn(q, [0, 1.36, -1.1], .32, P[2]); anemone(q, [0, 1.36, -.2], .34, P[4], 14); hirn(q, [0, 1.35, .7], .3, P[5]);
    ast(q, [0, 1.3, 1.6], .8, .07, P[3], 6); faecher(q, [0, 1.36, 2.6], .75, PI / 2, P[2]); roehren(q, [0, 1.3, 3.4], .6, .1, P[4], 4);
    FORM.rQuer = q.fertig();
  }

  // ---------- Deko Dschungel ----------
  const kroneFarbe = (a, b, c) => (p, n) => mix(mix(a, b, klemm(n[1] * .6 + .45)), c, klemm(n[1] * 1.3 - .45) * .7);
  function bauPalme(neig, hoch, grob) {
    samen = 5; const f = new Form(J_SCHATTEN, grob), k = [neig, hoch, .1];
    f.rohr([[0, -.2, 0], [neig * .25, hoch * .3, 0], [neig * .8, hoch * .7, .1], k], .27, .15, 8, 9, D.rinde, D.rindeHell, { fuss: .2, ao: [.5, 1], wind: .12 });
    for (let i = 0; i < 11; i++) f.wedel(k, i * 2.4, z2(2.3, 2.9), .55 + 1.15 * (i / 11), 13, D.tief, i > 7 ? D.hell : i % 2 ? D.gruen : D.tuerkis, { wind: .35, aoBasis: .55 });
    for (let i = 0; i < 4; i++) f.kugel([k[0] + Math.cos(i * 1.7) * .2, k[1] - .16, k[2] + Math.sin(i * 1.7) * .2], .13, D.rinde, { seiten: 6, ringe: 4 });
    if (!grob) { farnBusch(f, [.35, .05, .3], 1.1, 7, 5); staude(f, [-.8, 0, -.3], .7, 5, .8); } return f.fertig();
  }
  function bauBaum(v, grob) {                              // Urwaldriese mit Brettwurzeln, breiten Kronen und Lianen
    samen = 31 + v; const f = new Form(J_SCHATTEN, grob), h = v ? 4.6 : 5.6;
    f.rohr([[0, -.2, 0], [.15, h * .35, .1], [-.1, h * .7, 0], [.1, h, 0]], .42, .26, 9, 6, D.rinde, D.rindeHell, { fuss: .3, ao: [.45, .8] });
    for (let i = 0; i < 5; i++) { const w = i * 1.26 + .3, c = Math.cos(w), s = Math.sin(w); f.rohr([[c * 1.25, -.1, s * 1.25], [c * .65, .3, s * .65], [c * .25, 1.25, s * .25]], .1, .16, 5, 3, D.rinde, D.rindeHell, { ao: [.4, .7] }); }
    const farbe = v ? kroneFarbe(D.tief, D.gruen, D.hell) : kroneFarbe(D.dunkel, D.gruen, D.licht), orte = v ? [[.2, h + .5, 0, 1.9], [-1.5, h - .5, .5, 1.1], [1.7, h - .3, -.5, 1.15]] : [[.1, h + .6, 0, 2.1], [1.9, h - .7, .3, 1.15], [-1.8, h - 1.1, -.4, 1.05]];
    for (const [x, y, z, r] of orte) {
      f.ballen([[x, y, z, r * .72], ...Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.05) * r * .68, y - .12 * r + z2(-.1, .1), z + Math.sin(i * 1.05) * r * .68, r * z2(.38, .48)]), [x, y + r * .35, z, r * .5]], (r > 1.5 ? 5 : 3) - (grob ? 1 : 0), farbe, { streck: .75, wind: .25 });
      f.laub((r > 1.5 ? 220 : 90) * (grob ? .4 : 1), grob ? .36 : .27, (p, n) => mix(D.gruen, w1([D.hell, D.licht, D.tuerkis]), klemm(n[1] + .3)), .4);
      if (y < h) f.rohr([[0, y - 1.1, 0], [x * .55, y - .5, z * .5], [x, y, z]], .15, .1, 5, 2, D.rinde, D.rindeHell);
    }
    for (let i = 0; i < 6; i++) {
      const w = i * 1.1, r = 1.1 + (i % 3) * .5, l = 1.2 + (i % 4) * .5, x = Math.cos(w) * r, z = Math.sin(w) * r, y = h - .2;
      f.rohr([[x, y, z], [x + .1, y - l * .5, z], [x, y - l, z + .06]], .03, .022, 3, 2, D.moos, D.hell, { wind: .3 });
      f.blatt([x, y - l + .1, z], w, .3, .09, { hebe: -.6, haeng: .6, seg: 2, unten: D.gruen, oben: D.licht, wind: .5 }); if (i % 2) blume(f, [x, y - l * .7, z], .15, w1([D.pink, D.koralle]));
    }
    farnBusch(f, [.9, .05, .5], 1.15, 7, 5); farnBusch(f, [-.8, .05, -.7], .95, 6, 5); return f.fertig();
  }
  function moosStein(f, o, r) {
    const farbe = f.wasser ? (p, n) => mix(mix(R.felsTief, R.fels, klemm(p[1] + .3)), mix(R.felsHell, R.algen, .5 + .5 * Math.sin(p[2] * 2.3)), klemm(n[1] * 1.1)) : (p, n) => mix(mix(D.stein, D.steinHell, klemm(n[0] * .5 + .5)), D.moos, klemm(n[1] * 1.6 - .4));
    f.ballen([[o[0], o[1] + r * .3, o[2], r * .75], [o[0] + r * .6, o[1] + r * .15, o[2] + r * .2, r * .55], [o[0] - r * .55, o[1] + r * .1, o[2] - r * .3, r * .5]], 3, farbe, { streck: .8, aoMin: .3 });
  }
  function bauFarn() {                               // Baumfarn mit Farnen und bemoosten Steinen
    const f = new Form(J_SCHATTEN); f.rohr([[0, -.1, 0], [.08, .8, 0], [0, 1.7, 0]], .17, .12, 7, 5, D.rinde, D.rindeHell, { fuss: .1 });
    for (let i = 0; i < 10; i++) f.wedel([0, 1.68, 0], i * 2.4, z2(1.5, 1.8), .5 + .05 * i, 8, D.dunkel, i > 5 ? D.licht : D.hell, { breit: .27, wind: .4 });
    moosStein(f, [1.2, 0, .5], .6); farnBusch(f, [1, .1, -.7], 1, 7, 6); farnBusch(f, [-1.1, .05, .4], 1.2, 8, 6); return f.fertig();
  }
  function bauBlueten() {
    const f = new Form(J_SCHATTEN);
    for (let i = 0; i < 16; i++) { const w = i * 2.4, r = .15 + .045 * i; grossBlatt(f, [Math.cos(w) * r, .05 + (16 - i) * .035, Math.sin(w) * r], w, z2(.9, 1.3), z2(.22, .3), { hebe: 1.25 - i * .045, haeng: 1.5, seg: 5, oben: w1([D.hell, D.gruen, D.tuerkis, D.licht]), wind: .4 }); }
    const c = [D.pink, D.koralle, D.gelb, D.lila];
    for (let i = 0; i < 8; i++) { const w = i * 2.4, r = .25 + .1 * i, y = 1.35 - i * .06, x = Math.cos(w) * r, z = Math.sin(w) * r; f.rohr([[x * .4, .3, z * .4], [x * .8, y * .6, z * .8], [x, y, z]], .025, .02, 3, 2, D.gruen, D.hell, { wind: .15 }); blume(f, [x, y, z], .24 - i * .008, c[i % 4]); }
    farnBusch(f, [1.1, .02, .8], .9, 6, 5); return f.fertig();
  }
  function bauStauden() { const f = new Form(J_SCHATTEN); staude(f, [0, 0, 0], 2.2, 9, 1.35); staude(f, [1.2, 0, .6], 1.4, 7, 1.05); staude(f, [-.9, 0, .9], 1.1, 6, .9); farnBusch(f, [.3, .05, -1], 1.1, 7, 5); blume(f, [.35, 1.7, .1], .22, D.koralle); blume(f, [-.6, 1, 1], .2, D.pink); return f.fertig(); }

  // ---------- Affe ----------
  const A = { fell: F("#8a4f33"), hell: F("#c07a4a"), bauch: F("#f5cf9f"), auge: F("#1d1424"), glanz: F("#ffffff"), ohr: F("#f0a58a") };
  function bauAffe() {
    const fell = (p, n) => mix(A.fell, A.hell, klemm(n[1] * .7 + .3)), k = new Form(A_SCHATTEN);
    k.ballen([[0, .24, .02, .21], [0, .42, 0, .17], [.1, .12, -.06, .1], [-.1, .12, -.06, .1]], 4, fell, { aoMin: .35 });
    k.kugel([0, .28, -.13], .13, A.bauch, { sy: 1.25, seiten: 10, ringe: 6, ao: [.7, 1] });
    for (const s of [-1, 1]) { k.rohr([[s * .1, .12, -.04], [s * .17, .16, -.24], [s * .14, 0, -.36]], .065, .05, 7, 4, A.fell, A.hell, { kappe: true }); k.kugel([s * .14, -.03, -.39], .065, A.bauch, { sy: .75 }); }
    k.rohr([[-.17, .46, 0], [-.3, .3, -.06], [-.22, .16, -.16]], .052, .045, 7, 4, A.fell, A.hell, { kappe: true });
    k.rohr([[0, .12, .18], [.06, .02, .42], [.22, .2, .56], [.2, .46, .5], [.06, .44, .46], [.1, .32, .48]], .045, .03, 6, 12, A.fell, A.hell, { kappe: true });
    FORM.affeK = k.fertig();
    const f = new Form(A_SCHATTEN);
    f.ballen([[0, .02, 0, .2], [0, -.03, -.06, .15], [0, .12, .02, .12]], 4, fell, { aoMin: .45 });
    f.kugel([0, -.06, -.14], .105, A.bauch, { sy: .78, seiten: 10, ringe: 6, ao: [.75, 1] });
    for (const s of [-1, 1]) {
      f.kugel([s * .062, .045, -.145], .072, A.bauch, { sy: 1.1, ao: [.85, 1] }); f.kugel([s * .2, .02, .01], .075, A.fell, { seiten: 8 }); f.kugel([s * .215, .02, -.03], .05, A.ohr, { seiten: 8 });
      f.kugel([s * .062, .055, -.198], .033, A.auge, { sy: 1.25, ao: [1, 1] }); f.kugel([s * .052, .075, -.226], .011, A.glanz, { seiten: 5, ringe: 3, ao: [1, 1], glut: 1 });
    }
    f.kugel([0, -.025, -.235], .022, A.fell, { sy: .7, seiten: 6, ringe: 4 }); f.rohr([[-.05, -.085, -.228], [0, -.11, -.235], [.05, -.085, -.228]], .008, .008, 4, 4, A.auge);
    f.blatt([0, .2, 0], -PI / 2, .13, .04, { hebe: 1.3, haeng: 1.8, seg: 3, unten: A.fell, oben: A.hell, wind: .3 }); f.blatt([.02, .2, .01], -1, .1, .035, { hebe: 1.3, haeng: 1.8, seg: 3, unten: A.fell, oben: A.hell, wind: .3 });
    FORM.affeF = f.fertig();
    const a = new Form(A_SCHATTEN); a.rohr([[0, 0, 0], [.03, .18, .02], [0, .36, 0]], .055, .045, 7, 4, A.fell, A.hell, { kappe: true }); a.kugel([0, .39, 0], .062, A.bauch); FORM.affeA = a.fertig();
    const s = new Form(J_SCHATTEN);                  // Baumstumpf mit Farn und Blüten
    s.dreh([[.62, -.05, D.rinde], [.46, .3, D.rinde], [.43, .92, D.rindeHell], [.46, 1, D.rindeHell], [.38, 1.02, D.weiss], [.3, 1, D.rindeHell], [.2, 1.01, D.weiss], [.01, 1, D.rindeHell]], 14, [0, 0, 0], { ao: [.4, 1], rillen: .03 });
    farnBusch(s, [.7, .03, .4], 1, 7, 5); farnBusch(s, [-.75, .03, -.3], .85, 7, 5); for (let i = 0; i < 6; i++) grossBlatt(s, [Math.cos(i) * .5, .05, Math.sin(i) * .5], i, 1, .25, { hebe: 1, haeng: 1.6 });
    blume(s, [.5, .75, -.45], .2, D.pink); blume(s, [-.55, .6, .4], .18, D.gelb); FORM.stumpf = s.fertig();
    const b = new Form("#8a5a10"), gelb = F("#ffd83a"), hell = F("#fff09a"), ende = F("#7a5a24");
    b.rohr([[.17, .05, 0], [.13, .05, .12], [0, .05, .175], [-.1, .05, .13], [-.15, .05, .04]], .035, .042, 8, 9, gelb, hell, { ao: [.85, 1], glut: .25, kappe: true }); b.kugel([.17, .05, -.012], .034, ende, { seiten: 6, ringe: 4 }); FORM.banane = b.fertig();
  }
  function wurfAffe() {
    const g = new T.Group(), k = gelenk(g, 0, 0, 0); k.add(netz(FORM.affeK, M_FELL));
    const kopf = gelenk(k, 0, .68, -.02), arm = gelenk(k, .17, .46, 0); kopf.add(netz(FORM.affeF, M_FELL)); arm.add(netz(FORM.affeA, M_FELL, false)); arm.rotation.x = -.6;
    return { gruppe: g, arm, kopf };
  }
  function banane() { const g = new T.Group(); g.add(netz(FORM.banane, M_FELL)); g.scale.setScalar(2.6); return g; }

  // ---------- Deko Riff ----------
  function bauKorallen(grob) {
    samen = 13; const P = PAAR, w = grob ? "Fern" : ""; let f = new Form(R_SCHATTEN, grob);
    moosStein(f, [0, 0, 0], 1); ast(f, [.1, .5, 0], 1.7, .12, P[0], 8, .6); teller(f, [-.9, .2, .5], .75, P[4]); hirn(f, [.95, .15, .45], .45, P[1]); anemone(f, [.35, .55, -.6], .38, P[5], 12); halme(f, [-.7, 0, -.8], 7, 1.6); FORM["koralle1" + w] = f.fertig();
    f = new Form(R_SCHATTEN, grob); moosStein(f, [0, 0, 0], .9); faecher(f, [0, .4, -.1], 1.5, .3, P[2]); faecher(f, [.5, .3, .4], .9, -.6, P[0]); roehren(f, [-.9, 0, .35], 1.35, .17, P[1], 6); ast(f, [1, .1, -.4], .9, .08, P[4], 6); hirn(f, [-.2, .1, .9], .35, P[5]); FORM["koralle2" + w] = f.fertig();
    f = new Form(R_SCHATTEN, grob); hirn(f, [0, .1, 0], 1.05, P[5], null, 22); teller(f, [1.2, 0, .3], .8, P[3]); teller(f, [1.35, .45, .15], .6, P[1]); roehren(f, [-1.15, 0, .3], 1, .13, P[2], 5); anemone(f, [.2, 0, 1.15], .42, P[0], 14); ast(f, [-.5, .1, -1], 1.2, .09, P[4], 6); FORM["koralle3" + w] = f.fertig();
  }
  function bauTang(grob) {                               // Tangwald, der in der Strömung schwingt
    samen = 9; const f = new Form(R_SCHATTEN, grob);
    for (const [x, z, h] of [[0, 0, 5.4], [.8, .4, 4.3], [-.7, .5, 4.8], [.2, -.8, 3.7]]) {
      const w = zf() * 6, k = [[x, -.1, z], [x + .25 * Math.cos(w), h * .35, z + .25 * Math.sin(w)], [x - .2 * Math.cos(w), h * .7, z - .2 * Math.sin(w)], [x + .2, h, z]];
      f.rohr(k, .055, .03, 5, 8, R.tang, R.tangHell, { wind: h * .42, ao: [.4, 1] });
      const c = new T.CatmullRomCurve3(k.map((q) => new T.Vector3(...q))), n = Math.round(h * (grob ? 2 : 3));
      for (let i = 1; i <= n; i++) {
        const u = i / n, p = c.getPoint(u), basis = f.zahl;
        f.blatt([p.x, p.y, p.z], i * 2.2, .75 * (1 - u * .35), .11, { hebe: .7, haeng: 1, seg: 4, unten: R.tang, oben: i % 3 ? R.tangHell : R.gelb, rippe: R.mint, wind: .5, ao: [.5, .75 + .25 * u] });
        for (let q = basis; q < f.zahl; q++) f.a[q * 2] += h * .42 * u;
      }
    }
    halme(f, [.3, 0, .9], 8, 1.4); moosStein(f, [-.6, 0, -.6], .55); FORM[grob ? "tangFern" : "tang"] = f.fertig();
  }
  function bauBoden() {                              // Seesterne, Muscheln und Seegras im Sand
    const f = new Form(R_SCHATTEN), stern = (o, r, a, b) => {
      f.kugel(o, r * .3, a, { sy: .55, seiten: 10, ringe: 4, ao: [.6, 1] });
      for (let k = 0; k < 5; k++) { const w = k / 5 * 2 * PI, c = Math.cos(w), s = Math.sin(w); f.rohr([[o[0], o[1] + .02, o[2]], [o[0] + c * r * .5, o[1] + .05 * r, o[2] + s * r * .5], [o[0] + c * r, o[1] - .02, o[2] + s * r]], r * .22, r * .08, 7, 4, a, b, { ao: [.8, 1], kappe: true }); }
    };
    moosStein(f, [-.2, 0, .1], .8); stern([.9, .1, .3], .5, R.orange, R.gelb); stern([-.8, .1, -.7], .4, R.pink, R.rosa); stern([-.2, .7, .1], .34, R.rot, R.orange);
    for (const [x, z, a] of [[.4, 1.1, R.rosa], [-1.1, .7, R.creme]]) f.dreh([[.03, 0, a], [.2, .06, R.creme], [.3, .2, a], [.27, .24, R.creme], [.12, .14, a], [.01, .1, a]], 14, [x, .02, z], { achse: [.4, 1, .3], rillen: .06 });
    halme(f, [1.2, 0, -.6], 9, 1.1); halme(f, [-1.4, 0, -.1], 7, .9); hirn(f, [.5, .05, -.9], .4, PAAR[2]); FORM.boden = f.fertig();
  }
  function bauFische(farben, n, gr, r0, r1) {
    const f = new Form(R_SCHATTEN), bahn = [], glatt = { falte: 0, wind: 0, ao: [1, 1], dreh: PI / 2, seg: 2 };
    for (let i = 0; i < n; i++) {
      const [a, b, c] = farben[i % farben.length], von = f.zahl, s = gr * z2(.8, 1.15);
      f.dreh([[.005, -.3, a], [.05, -.24, a], [.11, -.1, c], [.14, .02, a], [.125, .12, c], [.08, .22, b], [.005, .3, b]], 8, [0, 0, 0], { achse: [1, 0, 0], ao: [1, 1] });
      for (let k = von; k < f.zahl; k++) { f.p[k * 3 + 1] *= 1.35; f.p[k * 3 + 2] *= .55; }
      for (const h of [.75, -.75]) f.blatt([-.24, 0, 0], PI, .22, .07, { hebe: h, haeng: 0, unten: a, oben: c, ...glatt });
      f.blatt([.06, .15, 0], PI, .22, .07, { hebe: .5, haeng: .8, unten: a, oben: c, ...glatt });
      for (const q of [-1, 1]) { f.kugel([.2, .04, q * .042], .028, R.creme, { seiten: 6, ringe: 3, ao: [1, 1] }); f.kugel([.212, .042, q * .058], .017, R.auge, { seiten: 5, ringe: 3, ao: [1, 1] }); }
      const w = i / n * 2.6 + z2(-.12, .12), r = z2(r0, r1), y = z2(-.7, .7);
      for (let k = von; k < f.zahl; k++) { for (let q = 0; q < 3; q++) f.p[k * 3 + q] *= s; bahn.push(w, r, y, .42); }
    }
    const g = f.fertig(); g.setAttribute("bahn", new T.Float32BufferAttribute(bahn, 4)); g.boundingSphere = new T.Sphere(new T.Vector3(), r1 * 1.2 + .8); return g;
  }
  function bauTruhe() {
    const f = new Form(R_SCHATTEN), h = F("#a8643c"), hh = F("#dc9a5a"), g = F("#ffc93a"), gg = F("#fff0a0");
    // Kasten: vierseitiger Drehkörper, um 45° gedreht und in die Länge gezogen
    f.dreh([[.68, 0, h], [.7, .06, h], [.7, .64, hh], [.68, .7, hh], [.01, .7, hh]], 4, [0, 0, 0], { ao: [.6, 1] });
    for (let k = f.zahl - 20; k < f.zahl; k++) for (const [l, sx, sz] of [[f.p, 1.8, 1.08], [f.n, 1, 1]]) { const x = l[k * 3], z = l[k * 3 + 2], c = Math.SQRT1_2; l[k * 3] = (x - z) * c * sx; l[k * 3 + 2] = (x + z) * c * sz; }
    for (let i = 0, n = 7; i <= n; i++) for (const x of [-.92, .92]) { // gewölbter, halb offener Deckel
      const w = PI * i / n, y = Math.sin(w) * .5, z = Math.cos(w) * .54 + .54, c = Math.cos(-1), s = Math.sin(-1), e = f.v([x, .72 + y * c - z * s, -.56 + y * s + z * c], [0, Math.sin(w) * c - Math.cos(w) * s, Math.sin(w) * s + Math.cos(w) * c], mix(h, hh, Math.sin(w)), .8 + .2 * Math.sin(w));
      if (i && x > 0) f.i.push(e - 3, e - 1, e - 2, e - 2, e - 1, e);
    }
    for (const x of [-.6, .6]) f.rohr([[x, -.02, .56], [x, .35, .57], [x, .7, .56]], .06, .06, 5, 2, g, g, { ao: [.8, 1] });
    f.kugel([0, .55, .58], .11, g, { sy: 1.2 }); f.ballen([[0, .62, 0, .34], [.42, .6, .05, .26], [-.42, .6, -.05, .26], [.1, .72, -.12, .2]], 4, (p, m) => mix(g, gg, klemm(m[1])), { aoMin: .7 });
    for (let k = f.haut[0]; k < f.haut[1]; k++) f.a[k * 2 + 1] = .45;
    for (let i = 0; i < 10; i++) { const w = i * 2.4, r = i < 6 ? .45 : 1.1; f.dreh([[.1, 0, g], [.11, .03, gg], [.01, .035, g]], 10, [Math.cos(w) * r, i < 6 ? .84 : .05, Math.sin(w) * r * (i < 6 ? .4 : 1)], { achse: [z2(-.6, .6), 1, z2(-.6, .6)], glut: .5 }); }
    f.kugel([.3, .9, .1], .09, R.pink, { glut: .5 }); f.kugel([-.25, .88, .15], .08, R.tuerkis, { glut: .5 }); halme(f, [-1.3, 0, .2], 7, 1.2); hirn(f, [1.35, 0, -.3], .4, PAAR[0]); ast(f, [-1.1, 0, -.6], .9, .08, PAAR[2], 6); FORM.truhe = f.fertig();
  }
  function bauBogen(grob) {                              // Felsentor in der Ferne, dicht mit Korallen besetzt
    samen = 21; const f = new Form(R_SCHATTEN, grob), S = grob ? 10 : 14, K = grob ? 26 : 36, D36 = 36 / K;
    for (let i = 0; i <= K; i++) {
      const w = PI * i / K, c = -Math.cos(w), s = Math.max(0, Math.sin(w)), bein = 1 - s, d = .75 + .75 * bein * bein + .18 * Math.sin(i * D36 * .8) + .1 * Math.sin(i * D36 * 1.7), cx = c * 4.2, cy = Math.pow(s, .8) * 5 - .6 * (1 - s);
      for (let j = 0; j < S; j++) { const v = j / S * 2 * PI, cv = Math.cos(v), sv = Math.sin(v), r = d * (1 + .1 * Math.sin(v * 3 + i * D36 * .3)), n = [c * cv, s * cv, sv]; f.v([cx + n[0] * r, cy + n[1] * r, sv * r], n, kernFarbeR([cx, cy, sv * 3 + i * D36 * .2], n, cy / 3), .4 + .6 * klemm(n[1] * .5 + .55)); }
      if (i) for (let j = 0; j < S; j++) { const q = (i - 1) * S, x = q + j, y = q + (j + 1) % S; f.i.push(x, y, x + S, y, y + S, x + S); }
    }
    for (const [w, p, art] of [[.35, 0, 0], [.7, 1, 1], [1.05, 4, 0], [1.4, 2, 2], [1.75, 0, 1], [2.1, 5, 0], [2.5, 3, 2], [2.8, 2, 1]]) { const o = [-Math.cos(w) * 4.7, Math.pow(Math.sin(w), .8) * 5.6 - .4, .15]; art === 0 ? ast(f, o, 1.2, .11, PAAR[p], 6) : art === 1 ? hirn(f, o, .55, PAAR[p]) : roehren(f, o, .9, .14, PAAR[p], 5); }
    teller(f, [-3.6, 0, 1.6], .9, PAAR[3]); halme(f, [4.2, 0, 1.7], 9, 2.4); ast(f, [5.4, 0, .8], 1.4, .12, PAAR[1], 7); FORM[grob ? "bogenFern" : "bogen"] = f.fertig();
  }
  // Lichtbahnen, die schräg durchs Wasser fallen (additiv, unten und an den Seiten weich)
  const M_STRAHL = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: "attribute vec3 lage; varying vec3 vL; varying float vW; void main() { vL = lage; vec4 m = modelViewMatrix * vec4( position, 1.0 ); vW = - m.z; gl_Position = projectionMatrix * m; }",
    fragmentShader: "uniform vec3 sLicht; uniform float sZeit; varying vec3 vL; varying float vW; void main() { float k = smoothstep( 0.0, .5, vL.x ) * smoothstep( 1.0, .5, vL.x ) * smoothstep( 0.0, .5, vL.y ) * smoothstep( 1.0, .8, vL.y ); k *= .6 + .4 * sin( sZeit * .7 + vL.z * 9.0 ); k *= smoothstep( 4.0, 12.0, vW ) * ( 1.0 - smoothstep( 45.0, 75.0, vW ) ); gl_FragColor = vec4( sLicht * k * .2, 1.0 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" });
  function bauStrahlen() {
    const p = [], l = [], ix = [];
    for (let i = 0; i < 5; i++) {
      const x = -3.5 + i * 1.8, z = z2(-2, 2), b = z2(.5, 1.1), w = zf() * PI, c = Math.cos(w), s = Math.sin(w), e = p.length / 3;
      for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const q = (u - .5) * b * (v ? 1 : 2.2); p.push(x + c * q + v * 4, v * 13, z + s * q); l.push(u, v, i / 5); }
      ix.push(e, e + 1, e + 2, e + 2, e + 1, e + 3);
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("lage", new T.Float32BufferAttribute(l, 3)); g.setIndex(ix); g.computeBoundingSphere(); g.userData.geteilt = true; FORM.strahl = g;
  }

  // Dickicht hinter der Querwand (+x): schließt den Blick nach vorn an jeder Ecke ab
  function hinten() {
    let f = new Form(J_SCHATTEN);
    for (const [k, x, z, s, w] of [["baum1Fern", 5.5, -5.5, 1.25, 0], ["baum2Fern", 7.5, 1.2, 1.35, 1], ["baum1Fern", 6, 8.5, 1.1, 2.5], ["palme1Fern", 3.4, -2.2, 1.05, 1.6], ["palme2Fern", 3.2, 4.2, 1.15, 4], ["palme1Fern", 4, -10, 1.1, 5], ["stauden", 2.2, -4.6, 1.1, 0], ["farn", 2.4, 1.2, 1.1, 2], ["stauden", 2.3, 6.6, 1.15, 3]]) f.dazu(FORM[k], x, 0, z, s, w);
    FORM.dHinten = f.fertig(); f = new Form(R_SCHATTEN);
    for (const [k, x, z, s, w] of [["bogenFern", 8, -1, 1.3, PI / 2 + .25], ["tangFern", 3.4, -4.6, 1.1, 0], ["koralle1Fern", 2.6, -1.6, 1.5, 1], ["koralle2Fern", 3, 3.4, 1.6, 2.2], ["tangFern", 4.4, 6.4, 1.25, 2], ["koralle3Fern", 3.6, -8, 1.7, 3], ["koralle1Fern", 3.8, 9.4, 1.7, 5]]) f.dazu(FORM[k], x, 0, z, s, w);
    FORM.rHinten = f.fertig();
  }

  // ---------- Bauen ----------
  const t0 = performance.now();
  FORM.palme1 = bauPalme(1, 5.2); FORM.palme2 = bauPalme(-.6, 4.2); FORM.palme1Fern = bauPalme(1, 5.2, true); FORM.palme2Fern = bauPalme(-.6, 4.2, true); FORM.baum1 = bauBaum(0); FORM.baum2 = bauBaum(1); FORM.baum1Fern = bauBaum(0, true); FORM.baum2Fern = bauBaum(1, true); FORM.farn = bauFarn(); FORM.blueten = bauBlueten(); FORM.stauden = bauStauden(); bauAffe();
  bauKorallen(); bauKorallen(true); bauTang(); bauTang(true); bauBoden(); bauTruhe(); bauBogen(); bauBogen(true); bauStrahlen(); wandDschungel(); wandDschungel(true); wandRiff(); wandRiff(true); hinten();
  FORM.fische1 = bauFische([[R.orange, R.gelb, R.creme], [R.gelb, R.creme, R.blau]], 8, 1.15, 1.6, 2.6); FORM.fische2 = bauFische([[R.blau, R.tuerkis, R.gelb], [R.lila, R.rosa, R.mint]], 11, .85, 1.3, 2.4); FORM.fische3 = bauFische([[R.rosa, R.pink, R.creme]], 7, 1.4, 1.8, 2.8);
  const bauzeit = performance.now() - t0;

  // ---------- Wände ----------
  const m4 = new T.Matrix4(), q4 = new T.Quaternion(), ort = new T.Vector3(), mass = new T.Vector3(), HOCH = new T.Vector3(0, 1, 0), ton = new T.Color(), blickOrt = new T.Vector3(0, 1e4, 0), blickHin = new T.Vector3(0, 0, -1), GRUND = 1.45;
  function wand(kernG, wandG, fernG, querG, hintenG, mat, laenge, hoehe, innen) {
    const g = new T.Group();
    if (!innen) { const k = netz(querG, mat); k.scale.set(1.05, hoehe / GRUND, laenge / 7.8); g.add(k, netz(hintenG, mat, false)); return g; }
    const n = Math.max(1, Math.round(laenge / L_WAND)), sz = laenge / n / L_WAND, a = new T.InstancedMesh(kernG, mat, n), b = new T.InstancedMesh(wandG, mat, n), c = new T.InstancedMesh(fernG, mat, n), lagen = [], toene = [];
    q4.setFromAxisAngle(HOCH, innen > 0 ? 0 : PI);
    for (let i = 0; i < n; i++) {                    // jedes Stück zufällig gespiegelt und leicht anders getönt
      m4.compose(ort.set(0, 0, -laenge / 2 + (i + .5) * laenge / n), q4, mass.set(1, hoehe / GRUND, sz * (Math.random() < .5 ? -1 : 1)));
      const h = zufall(.88, 1.06); ton.setRGB(h * zufall(.94, 1.06), h, h * zufall(.92, 1.08));
      for (const k of [a, b, c]) { k.setMatrixAt(i, m4); k.setColorAt(i, ton); } lagen.push(m4.clone()); toene.push(ton.clone());
    }
    a.castShadow = true; b.castShadow = !handy; a.receiveShadow = b.receiveShadow = c.receiveShadow = true; g.add(a, b, c);
    b.computeBoundingSphere(); c.computeBoundingSphere(); c.visible = false;
    a.onBeforeRender = (r, sz, k) => { if (k.isPerspectiveCamera) { blickOrt.setFromMatrixPosition(k.matrixWorld); k.getWorldDirection(blickHin); } };
    // Nur die Stücke in der Nähe fein zeichnen, weiter weg die sparsame Fassung, weit hinter der Kamera gar nichts
    const art = new Array(n).fill(1), nah = !handy ? 15 : mat === M_RIFF ? 10 : 12, weit = !handy ? 64 : mat === M_RIFF ? 46 : 54;
    return bewege(g, () => {
      let neu = false;
      for (let i = 0; i < n; i++) {
        ort.setFromMatrixPosition(lagen[i]).applyMatrix4(g.matrixWorld).sub(blickOrt); ort.y = 0;
        const d = ort.length(), w = ort.dot(blickHin) < -13 ? 0 : d > weit ? 0 : d < (art[i] === 1 ? nah : nah - 2) ? 1 : 2; if (w !== art[i]) { art[i] = w; neu = true; }
      }
      if (!neu) return;
      [b, c].forEach((k, q) => { let z = 0; for (let i = 0; i < n; i++) if (art[i] === q + 1) { k.setMatrixAt(z, lagen[i]); k.setColorAt(z++, toene[i]); } k.count = z; k.visible = z > 0; k.instanceMatrix.needsUpdate = k.instanceColor.needsUpdate = true; });
    });
  }
  // innen: Seite, die zum Weg zeigt (+1/-1), 0 = Querwand (Mitte frei für die Tafel, -x zeigt zum Weg)
  const dschungelWand = (laenge, hoehe = GRUND, dicke = .8, innen = 0) => wand(FORM.dKern, FORM.dWand, FORM.dWandFern, FORM.dQuer, FORM.dHinten, M_BLATT, laenge, hoehe, innen);
  const riffWand = (laenge, hoehe = GRUND, dicke = .8, innen = 0) => wand(FORM.rKern, FORM.rWand, FORM.rWandFern, FORM.rQuer, FORM.rHinten, M_RIFF, laenge, hoehe, innen);

  // ---------- Deko ----------
  const deko = (formen, mat, von, bis, schatten = true, abstand = 0) => () => {
    const k = netz(FORM[wahl(formen)], mat, schatten); k.scale.setScalar(zufall(von, bis)); if (abstand) k.userData.abstand = abstand; return k;
  };
  const palme = deko(["palme1", "palme2"], M_BLATT, .9, 1.25, !handy), urwaldbaum = deko(["baum1", "baum2"], M_BLATT, .9, 1.2, true, 5.5), farn = deko(["farn", "stauden"], M_BLATT, .9, 1.25, !handy), blueten = deko(["blueten"], M_BLATT, 1, 1.35, !handy);
  const koralle = deko(["koralle1", "koralle2", "koralle3"], M_RIFF, 1, 1.6, !handy), seetang = deko(["tang"], M_RIFF, .85, 1.2, false), seesterne = deko(["boden"], M_RIFF, .9, 1.3, !handy), schatzkiste = deko(["truhe"], M_RIFF, 1, 1.2), riffBogen = deko([handy ? "bogenFern" : "bogen"], M_RIFF, .9, 1.2, true, 10);
  function fischSchwarm() { const g = new T.Group(), k = netz(FORM["fische" + wahl([1, 2, 3])], M_FISCH, false); k.position.y = zufall(2, 3.4); g.add(k); return g; }
  function lichtbahnen() { const g = new T.Group(), k = new T.Mesh(FORM.strahl, M_STRAHL); k.renderOrder = 3; g.add(k); return g; }
  function affeImBaum() {                            // Affe sitzt auf einem Baumstumpf und winkt
    const g = new T.Group(), a = wurfAffe(); g.add(netz(FORM.stumpf, M_BLATT)); a.gruppe.position.y = 1.03; a.gruppe.scale.setScalar(1.35); g.add(a.gruppe);
    return bewege(g, (o, t) => { a.arm.rotation.x = -.35 + Math.sin(t * 5) * .1; a.arm.rotation.z = -.45 + Math.sin(t * 5) * .35; a.kopf.rotation.y = Math.sin(t * .8) * .5; });
  }

  const dreiecke = Object.fromEntries(Object.entries(FORM).map(([k, g]) => [k, g.index.count / 3]));
  return { dschungelWand, riffWand, palme, urwaldbaum, farn, blueten, affeImBaum, wurfAffe, banane, koralle, seetang, seesterne, fischSchwarm, schatzkiste, riffBogen, lichtbahnen, bauzeit, dreiecke, formen: FORM };
}

// Deko für Herbstwald, Laternenfest, Winterland und Weihnachten im Farbenwind-Look.
// Nutzt Formwerkzeug und Material aus stil-deko-tag.js (TAG). Jedes Ding ist ein Netz; Leuchtendes bekommt ein zweites,
// das Lampions, Flammen, Lichthöfe und Lichtflecken am Boden in einem Zug zeichnet.
export function saisonDeko(T, H) {
  const { STIL, TAG } = H, { Form } = TAG, PI = Math.PI;
  let saat = 31; const zf = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; }, zz = (a, b) => a + zf() * (b - a);   // eigene Folge nur für die Formen
  const zufall = (a, b) => a + Math.random() * (b - a), klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const farbe = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, misch = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), paar = (a, b) => [farbe(a), farbe(b)];
  const kranz = (n, y, R, r, dy = .2, w0 = 0) => Array.from({ length: n }, (_, i) => { const w = w0 + i / n * 2 * PI; return [Math.cos(w) * R, y + (zf() - .5) * dy * 2, Math.sin(w) * R, r * zz(.85, 1.15)]; });
  const F = {
    rinde: paar("#4a2c3c", "#a06a50"), schnee: paar("#aab4ec", "#fbfaff"), holz: paar("#33244a", "#8a627a"), dunkel: paar("#2a2140", "#4c3f70"), weiss: paar("#d8d2f0", "#ffffff"),
    rot: paar("#b01c38", "#ff5f5a"), gold: paar("#c9821c", "#ffe08a"), creme: paar("#e2c2a6", "#fff4e2"), gruen: paar("#1d6a4c", "#6fd09a"), stein: paar("#3a3468", "#9a8cc0"),
  };
  const rund = (n) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n - .5) * PI) + 1e-3, Math.sin((i / n - .5) * PI)]), KUGEL = rund(6), GROB = rund(4), WINZIG = rund(3);
  const ei = (f, x, y, z, r, fa, { S = 10, dreh = [0, 0, 0], ...o } = {}) => f.bei(x, y, z, dreh[0], r, () => f.dreh(S > 8 ? KUGEL : S > 5 ? GROB : WINZIG, S, fa, o), dreh[1], dreh[2]);

  // ---------- Leuchtnetz ----------
  // typ 0 Lichthof zur Kamera, 1 Lichtfleck am Boden, 2 Lampion, 3 Flamme; pend = [Höhe der Aufhängung, Ausschlag]
  const leuchtMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 ecke; attribute vec2 pend; attribute vec3 farbe; varying vec4 vE; varying vec3 vF, vN, vV; varying float vD; uniform float sZeit, sNacht;
      void main() {
        vec3 p = position; vec4 o = modelMatrix[3]; float ph = o.x * .7 + o.z * .4 + pend.x * 3. + floor(pend.y * 100.) * .13;
        float s = pend.y * sin(sZeit * 1.6 + ph), k = pend.y * .6 * sin(sZeit * 1.15 + ph * 1.7), t = pend.x - p.y; p.x += s * t; p.z += k * t;
        if (ecke.w > 2.5) { float h = max(p.y - .15, 0.); p.xz += h * .17 * vec2(sin(sZeit * 7. + p.y * 5. + ph), cos(sZeit * 8.3 + p.y * 4. + ph)); p.y += h * .13 * sin(sZeit * 11. + ph + p.x * 9.); }
        vec4 m = modelMatrix * vec4(p, 1.); float gr = length(modelMatrix[0].xyz);
        if (ecke.w > .5 && ecke.w < 1.5) m.xz += ecke.xy * ecke.z * gr;
        vec4 v = viewMatrix * m; if (ecke.w < .5) v.xy += ecke.xy * ecke.z * gr;
        vE = ecke; vN = normalMatrix * normal; vV = -v.xyz; vD = 1. - exp(-pow(length(v.xyz) / 62., 1.8));
        vF = farbe * (ecke.w < 1.5 ? (.42 + .6 * sNacht) * (1. + .07 * sin(sZeit * 5.3 + ph)) : 1. + .25 * sNacht);
        gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `varying vec4 vE; varying vec3 vF, vN, vV; varying float vD; uniform vec3 sHorizont;
      void main() {
        if (vE.w < 1.5) { float r = 1. - length(vE.xy); if (r <= 0.) discard; gl_FragColor = vec4(vF * r * r * (1. - vD), 0.); }
        else { float n = abs(dot(normalize(vN), normalize(vV))); vec3 c = vF * mix(.62, 1.12, n * n) + vF * vF * .35 * n * n * n; gl_FragColor = vec4(mix(c, sHorizont, vD), 1.); }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  class Glut {
    constructor() { this.f = new Form(); this.e = []; this.pe = []; this.hof = []; }
    form(typ, py, aus, fn) { fn(this.f); while (this.e.length / 4 < this.f.p.length / 3) { this.e.push(0, 0, 0, typ); this.pe.push(py, aus); } return this; }
    schein(x, y, z, r, c, kraft, typ = 0, py = 0, aus = 0) { this.hof.push([x, y, z, r, farbe(c).map(v => v * kraft), typ, py, aus]); return this; }
    fertig() {
      const q = this.f, p = [], n = [], c = [], e = [], pe = [], i = [];
      for (const [x, y, z, r, fa, typ, py, aus] of this.hof) { const b = p.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, z); n.push(0, 1, 0); c.push(...fa); e.push(u, typ ? -v : v, r, typ); pe.push(py, aus); } i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const b = p.length / 3, g = new T.BufferGeometry(), a = (name, l1, l2, k) => g.setAttribute(name, new T.Float32BufferAttribute(l1.concat(l2), k));
      a("position", p, q.p, 3); a("normal", n, q.n, 3); a("farbe", c, q.c, 3); a("ecke", e, this.e, 4); a("pend", pe, this.pe, 2); g.setIndex(i.concat(q.i.map(v => v + b)));
      g.computeBoundingSphere(); g.boundingSphere.radius += 2.5; g.userData.geteilt = true; return g;
    }
  }

  // ---------- Vorrat ----------
  const G = {}, satz = (name, ...l) => { G[name] = l.map(([f, g]) => [f.fertig(), g ? g.fertig() : null]); TAG.formen[name] = G[name].map(q => q[0]); };
  const reih = {};                                       // reihum statt zufällig: gleiche Variante nie zweimal hintereinander
  const ding = (name, { gr = [.92, 1.14], frei = true, abstand = 0 } = {}) => {
    if (!G[name]) fest();                                // Weihnachtliches auch ohne Look, falls eine Bühne es doch verlangt
    const l = G[name], k = reih[name] = (reih[name] ?? Math.floor(Math.random() * l.length)) + 1, [f, s] = l[k % l.length], g = new T.Group(), m = new T.Mesh(f, TAG.material);
    m.castShadow = m.receiveShadow = true; m.scale.setScalar(zufall(...gr)); if (frei) m.rotation.y = Math.random() * 2 * PI; g.add(m);
    if (s) { const q = new T.Mesh(s, leuchtMat); q.renderOrder = 3; m.add(q); }
    if (abstand) g.userData.abstand = abstand; return g;
  };

  // ---------- Herbstwald ----------
  const HERBST = [[paar("#a02c2c", "#ff6f3c"), "#ffb25a"], [paar("#c06018", "#ffb838"), "#ffe684"], [paar("#8a2a44", "#ee5a44"), "#ff9a5a"], [paar("#6a3a86", "#d0709a"), "#ff9c86"], [paar("#b87418", "#ffd650"), "#fff2a0"]];
  const haufen = (f, n, R, i) => { for (let k = 0; k < n; k++) { const w = zf() * 6.28, r = R * zz(.3, 1); ei(f, Math.cos(w) * r, .02, Math.sin(w) * r, [zz(.32, .55), zz(.09, .17), zz(.28, .46)], HERBST[(i + k) % 5][0], { S: 8, dreh: [w, 0, 0] }); } };
  const buschlein = (f, x, z, r, L) => f.ballen([[x, r * .6, z, r], [x + r * .9, r * .45, z + r * .3, r * .7], [x - r * .8, r * .42, z - r * .3, r * .68]], 3, L[0], { wind: .6, blaetter: 30, gr: r * .44, blatt: [farbe(L[1])] });
  const ahorn = (i) => {
    const f = new Form(), [L, b] = HERBST[i];
    f.rohr([[0, -.3, 0], [.1, 1, 0], [0, 2.3, .05], [0, 3.4, 0]], .24, .14, 8, 5, F.rinde, { fuss: .22 }).rohr([[0, 1.7, 0], [.6, 2.4, .2], [1, 3, .3]], .1, .06, 5, 3, F.rinde).rohr([[0, 1.9, 0], [-.5, 2.6, -.1], [-.9, 3.1, -.2]], .09, .05, 5, 3, F.rinde);
    f.ballen([[0, 4.1, 0, 1.35], ...kranz(5, 3.5, 1.1, .82), ...kranz(4, 4.6, .8, .74, .2, .5), [.1, 5.3, 0, .64]], 5, L, { wind: 1, blaetter: 170, gr: .3, blatt: [farbe(b)] }); haufen(f, 6, 1.4, i); return [f];
  };
  const eiche = (i) => {
    const f = new Form(), [L, b] = HERBST[i];
    f.rohr([[0, -.3, 0], [.2, .8, .05], [-.05, 1.7, 0], [.1, 2.7, 0]], .3, .17, 8, 6, F.rinde, { fuss: .26 });
    for (let k = 0; k < 4; k++) { const w = k * PI / 2 + .4, c = Math.cos(w), s = Math.sin(w); f.rohr([[0, 1.5, 0], [c * .7, 2.3, s * .7], [c * 1.5, 3, s * 1.5]], .12, .05, 5, 3, F.rinde); }
    f.ballen([[0, 3.8, 0, 1.25], ...kranz(6, 3.3, 1.55, .76, .25), ...kranz(4, 4.2, .9, .74, .2, .6)], 5, L, { streck: .7, wind: 1, blaetter: 180, gr: .3, blatt: [farbe(b)] }); haufen(f, 7, 1.7, i); return [f];
  };
  const goldbirke = (i) => {
    const f = new Form(), [L, b] = HERBST[i], hell = farbe("#fff6ec"), grau = farbe("#cdbfd4"), strich = farbe("#4a3a4e");
    f.rohr([[0, -.3, 0], [.08, 1.5, 0], [-.1, 3.6, 0], [0, 5.4, 0]], .13, .05, 7, 22, (u, w) => Math.sin(u * 47 + Math.sin(w * 2)) > .86 ? strich : misch(grau, hell, .5 + .5 * Math.cos(w)), { fuss: .08 });
    f.ballen([[0, 5.2, 0, .74], [.5, 4.4, .2, .64], [-.52, 4.2, -.1, .64], [.05, 4, .5, .56], [.42, 3.4, -.28, .48], [-.4, 3.2, .28, .45], [0, 3.8, -.46, .6], [.05, 5.9, 0, .42]], 5, L, { streck: 1.6, wind: 1.3, blaetter: 170, gr: .22, blatt: [farbe(b)] }); haufen(f, 4, 1, i); return [f];
  };
  satz("ahorn", ahorn(0), ahorn(1), ahorn(3)); satz("eiche", eiche(2), eiche(4)); satz("goldbirke", goldbirke(4), goldbirke(1));
  satz("herbstbusch", ...[0, 3].map(i => { const f = new Form(); buschlein(f, 0, 0, .62, HERBST[i]); buschlein(f, 1.1, .4, .42, HERBST[(i + 1) % 5]); haufen(f, 5, 1.5, i); return [f]; }));
  satz("pilze", ...[0, 1, 2].map(i => {
    const f = new Form(), kappe = i === 1 ? paar("#b8601c", "#ffb050") : paar("#a81c38", "#ff5e48"), lam = paar("#c89a98", "#ffe6d0");
    for (let k = 0; k < 5; k++) {
      const s = k ? zz(.36, .74) : 1.3, w = k * 1.35 + i, r = k ? zz(.6, 1.05) : 0, x = Math.cos(w) * r, z = Math.sin(w) * r;
      f.bei(x, 0, z, w, s, () => {
        f.rohr([[0, -.1, 0], [.05, .35, 0], [0, .8, 0]], .17, .11, 8, 4, F.creme, { fuss: .06 });
        f.bei(0, .78, 0, 0, 1, () => { f.dreh([[.1, .03], [.4, -.04], [.56, -.1]], 16, () => lam[1]).dreh([[.56, -.1], [.61, -.02], [.55, .16], [.38, .33], [.18, .42], [.005, .45]], 16, kappe); for (let q = 0; q < 8; q++) { const a = q * 2.4, [rr, h] = [[.545, .12], [.42, .29], [.2, .405]][q % 3]; ei(f, Math.cos(a) * rr, h, Math.sin(a) * rr, [.075, .045, .075], F.weiss, { S: 5 }); } });
      });
    }
    haufen(f, 7, 1.5, i); for (let k = 0; k < 7; k++) { const w = zf() * 6.28; f.halm(Math.cos(w) * 1.1, Math.sin(w) * 1.1, w, zz(.3, .6), .05, .5, HERBST[4][0]); } return [f];
  }));
  const kuerbis = (f, x, z, s, fa) => f.bei(x, 0, z, zf() * 6, s, () => {
    const P = 9, S = 30, basis = f.p.length / 3;
    for (let i = 0; i <= P; i++) { const b = (i / P - .5) * PI, sb = Math.sin(b), cb = Math.cos(b); for (let j = 0; j < S; j++) { const w = j / S * 2 * PI, rip = Math.abs(Math.cos(w * 5)) ** 3, q = 1 - .13 * rip * (1 - sb * sb * .5), y = .62 + sb * .66 - (sb > 0 ? .16 * Math.pow(1 - cb, 3) : 0); f.v([Math.cos(w) * cb * q, y, Math.sin(w) * cb * q], [Math.cos(w) * cb, sb, Math.sin(w) * cb], misch(fa[0], fa[1], klemm(.35 + .4 * sb + .3 * (1 - rip)))); } if (i) f.ring(basis, i, S); }
    f.rohr([[0, 1.05, 0], [.03, 1.4, 0], [.22, 1.6, 0]], .13, .08, 6, 4, F.gruen, { fuss: .08 });
  });
  satz("kuerbisse", ...[0, 1, 2].map(i => {
    const f = new Form(), K = [paar("#b8401c", "#ffa032"), paar("#d0987a", "#fff0cc"), paar("#a02c24", "#ff7a3c"), paar("#c06c1c", "#ffc850")], L = paar("#2f6a4a", "#a0d060");
    kuerbis(f, 0, 0, .74, K[i]); kuerbis(f, 1.12, .3, .47, K[i + 1]); kuerbis(f, -.95, .45, .42, K[(i + 2) % 4]); kuerbis(f, .4, 1.05, .32, K[(i + 3) % 4]);
    f.rohr([[-1.5, .04, .1], [-.5, .12, .95], [.1, .06, 1.5], [1, .1, 1.1], [1.75, .04, .6]], .035, .02, 5, 14, L); for (const [x, z] of [[-.5, 1.05], [.85, 1.45], [1.6, .85], [-1.4, .3]]) ei(f, x, .2, z, [.27, .035, .22], L, { S: 7, dreh: [zf() * 6, .4, 0] });
    haufen(f, 5, 1.8, i); return [f];
  }));

  // ---------- Laternenfest ----------
  const PAPIER = [["#ff5a24", "#ffb648"], ["#ff3f74", "#ff90a4"], ["#ffa41e", "#ffe684"], ["#2f9cf0", "#8adcff"], ["#9450f0", "#d49cff"], ["#28c08e", "#9cffc8"]].map(([a, b]) => [farbe(a), farbe(b), b]);
  const sternForm = (f, x, y, z, r, fa, dick = .4) => { for (const s of [1, -1]) { const m = f.v([x, y, z + s * r * dick], [0, 0, s], fa[1]), e = f.p.length / 3; for (let i = 0; i <= 10; i++) { const w = PI / 2 + i * PI / 5, q = i % 2 ? r * .5 : r; f.v([x + Math.cos(w) * q, y + Math.sin(w) * q, z], [Math.cos(w) * .7, Math.sin(w) * .7, s * .7], i % 2 ? misch(fa[0], fa[1], .6) : fa[0]); if (i) s > 0 ? f.i.push(m, e + i - 1, e + i) : f.i.push(m, e + i, e + i - 1); } } };
  const lampion = (g, x, y, z, s, i, aus = .13) => {
    const P = PAPIER[i % 6], dk = farbe("#2a1a3a"); aus += (i % 7) * .003;
    g.form(2, y, aus, (f) => {
      f.rohr([[x, y, z], [x, y - .24 * s, z]], .012, .012, 4, 1, () => dk);
      if (i % 5 === 4) sternForm(f, x, y - .62 * s, z, .42 * s, P);
      else f.bei(x, y, z, 0, s, () => { f.dreh(Array.from({ length: 13 }, (_, k) => { const u = k / 12, b = (u - .5) * PI; return [(.11 + .27 * Math.cos(b)) * (k % 2 ? 1.05 : .97), -.62 + .37 * Math.sin(b)]; }), 14, (u) => misch(P[0], P[1], .35 + .65 * Math.sin(u * PI))); f.dreh([[.12, -.27], [.13, -.22], [.01, -.2]], 8, () => dk).dreh([[.01, -1.06], [.13, -1.04], [.12, -.97]], 8, () => dk); });
    });
    g.schein(x, y - .62 * s, z, 1.35 * s, P[2], .5, 0, y, aus);
  };
  const NACHTBUSCH = [paar("#14305e", "#2c8c94"), "#5cd6bc"];
  satz("pfahl", ...[0, 1, 2, 3, 4, 5].map(i => {
    const f = new Form(), g = new Glut(), h = 2.9;
    f.rohr([[0, -.2, 0], [.06, 1, 0], [-.04, 2.1, 0], [.12, h, 0], [.55, h + .3, 0], [.98, h + .14, 0]], .1, .05, 7, 14, F.holz, { fuss: .08 }); lampion(g, .95, h + .12, 0, 1.3, i);
    if (i % 2) { f.rohr([[-.02, 2.2, 0], [-.4, 2.62, 0], [-.82, 2.5, 0]], .055, .035, 6, 5, F.holz); lampion(g, -.8, 2.48, 0, 1, i + 2); }
    g.schein(.6, .06, 0, 2.6, PAPIER[i][2], .42, 1); buschlein(f, -.15, .35, .36, NACHTBUSCH); return [f, g];
  }));
  satz("beet", ...[0, 1, 2].map(i => {
    const f = new Form(), g = new Glut();
    for (let k = 0; k < 5; k++) { const x = (k - 2) * .8, z = Math.sin(k * 2.3 + i) * .5, h = zz(1.35, 1.95), n = zz(-.2, .2); f.rohr([[x, -.1, z], [x + n * .4, h * .6, z], [x + n, h, z], [x + n + .24, h + .05, z]], .032, .02, 5, 6, F.holz); lampion(g, x + n + .22, h + .04, z, .8, k + i * 2); }
    g.schein(0, .06, .2, 2.9, "#ffae5c", .42, 1); buschlein(f, -1.9, .2, .3, NACHTBUSCH); buschlein(f, 1.8, -.1, .34, NACHTBUSCH); return [f, g];
  }));
  satz("feuer", (() => {
    const f = new Form(), g = new Glut(), glut = paar("#4a1c30", "#ff7a2e");
    for (let i = 0; i < 11; i++) { const w = i / 11 * 2 * PI; f.bei(Math.cos(w) * 1.15, .1, Math.sin(w) * 1.15, -w, 1, () => f.kiste(0, 0, 0, zz(.36, .48), zz(.32, .46), zz(.42, .54), .15, F.stein)); }
    for (let i = 0; i < 7; i++) { const w = i / 7 * 2 * PI, c = Math.cos(w), s = Math.sin(w); f.rohr([[c * .82, .02, s * .82], [c * .35, .55, s * .35], [-c * .1, 1.15, -s * .1]], .1, .08, 6, 3, glut); }
    for (const [w, r] of [[.8, 2.3], [3, 2.4], [5, 2.3]]) f.bei(Math.cos(w) * r, .2, Math.sin(w) * r, -w, 1, () => f.rohr([[0, 0, -.65], [0, .02, 0], [0, 0, .65]], .22, .22, 9, 2, F.holz).dreh([[.001, 0], [.001, .001]], 3, F.holz));
    for (const [x, z, r, h, a, b] of [[0, 0, .48, 1.95, "#ff3c10", "#ff9a28"], [.26, .12, .32, 1.35, "#ff5a14", "#ffb038"], [-.24, .16, .3, 1.2, "#ff4c10", "#ffa834"], [.02, .06, .27, 1.2, "#ffb030", "#fff0a0"]])
      g.form(3, 0, 0, (q) => q.bei(x, .08, z, 0, 1, () => q.dreh([[r * .5, 0], [r, .22 * h], [r * .86, .42 * h], [r * .52, .66 * h], [r * .2, .86 * h], [.005, h]], 10, (u) => misch(farbe(b), farbe(a), u))));
    g.schein(0, .9, 0, 2.8, "#ff8434", .8).schein(0, .06, 0, 4.4, "#ff7a30", .7, 1); return [f, g];
  })());
  // Nachtbaum: blaugrüne Krone mit kleinen Lampions in den Zweigen (nahe Deko) und ohne (Reihe an der Hecke)
  const nachtbaum = (i, lampen) => {
    const f = new Form(), g = lampen ? new Glut() : null, L = [paar("#16285e", "#2f86a0"), paar("#2a2468", "#6a62c0")][i % 2];
    f.rohr([[0, -.3, 0], [.12, 1, 0], [-.05, 2.2, 0], [0, 3.3, 0]], .24, .13, 8, 5, F.holz, { fuss: .22 }).ballen([[0, 4, 0, 1.3], ...kranz(5, 3.45, 1.15, .8), ...kranz(4, 4.5, .8, .74, .2, .5)], 5, L, { wind: 1, blaetter: 140, gr: .3, blatt: [farbe(["#5ad0c0", "#b08aff"][i % 2])] });
    if (g) { for (let k = 0; k < 5; k++) { const w = k / 5 * 2 * PI + i, r = 1.35 + .25 * (k % 2); lampion(g, Math.cos(w) * r, 3 + .25 * (k % 3), Math.sin(w) * r, .72, k + i); } g.schein(0, .06, 0, 2.8, "#ffb060", .3, 1); } return [f, g];
  };
  satz("lampionbaum", nachtbaum(0, true), nachtbaum(1, true)); satz("nachtbaum", nachtbaum(0), nachtbaum(1)); satz("nachtbusch", (() => { const f = new Form(); buschlein(f, 0, 0, .6, NACHTBUSCH); buschlein(f, 1.1, .3, .42, NACHTBUSCH); return [f]; })());

  // ---------- Winter ----------
  const huegel = (f, R) => ei(f, 0, -.06, 0, [R, .24, R * .9], F.schnee, { S: 16 });
  // ein Stockwerk Tannenzweige: hängender, gewellter Saum; schnee 0..1 legt eine Haube darauf
  const zweige = (f, y0, r, h, zacken, L, schnee, phase, wind) => {
    const S = zacken * 4, RI = [[.04, 1], [.3, .66], [.62, .33], [.88, .09], [1, -.06], [.8, -.02], [.15, .12]], basis = f.p.length / 3;
    RI.forEach(([q, hh], i) => {
      for (let j = 0; j < S; j++) {
        const w = j / S * 2 * PI, z = Math.cos(w * zacken + phase), unten = i > 4, rr = r * q * (1 + (i > 1 && !unten ? .1 * z * q : 0)), y = y0 + h * hh - (i > 1 && !unten ? .1 * r * (z * .5 + .5) * q : 0);
        const weiss = schnee * (unten ? 0 : i === 4 ? .1 : i === 3 ? klemm(.45 + .75 * z) : i === 2 ? .85 + .15 * z : 1), licht = unten ? 0 : .25 + .75 * q * q;
        f.v([Math.cos(w) * rr, y, Math.sin(w) * rr], unten ? [Math.cos(w) * .3, -.95, Math.sin(w) * .3] : schnee < .5 ? [Math.cos(w) * .9, .32, Math.sin(w) * .9] : [Math.cos(w) * .75, .62, Math.sin(w) * .75], misch(misch(...L, licht), misch(...F.schnee, .35 + .65 * licht), weiss), wind);
      }
      if (i) f.ring(basis, i, S);
    });
  };
  const tannenbaum = (f, h, r, n, schnee, L) => { f.rohr([[0, -.2, 0], [0, .5, 0], [0, h * .3, 0]], .17, .12, 7, 3, F.rinde, { fuss: .1 }); for (let i = 0; i < n; i++) { const t = i / n; zweige(f, .55 + (h - .9) * t * .97, r * (1 - t * .8), h * .34 * (1 - t * .35), 9 - i, L, schnee, i * 1.3, .2); } };
  const TANNE = [paar("#123f5e", "#339a8c"), paar("#1c3c78", "#4a90b8"), paar("#164a56", "#52aa86")];
  satz("tanne", ...[4.6, 3.7, 5.3].map((h, i) => { const f = new Form(); tannenbaum(f, h, h * .33, 5, 1, TANNE[i]); f.bei(1.35, 0, .6, 1, .42, () => tannenbaum(f, h, h * .36, 4, 1, TANNE[(i + 1) % 3])); huegel(f, 1.3); return [f]; }));
  satz("tannenreihe", ...[4.8, 4].map((h, i) => { const f = new Form(); tannenbaum(f, h, h * .33, 5, 1, TANNE[i * 2]); return [f]; }));
  satz("winterbusch", (() => { const f = new Form(), s = (p, n, l) => misch(misch(...TANNE[1], l), misch(...F.schnee, l), klemm((n[1] - .05) * 3)); f.ballen([[0, .4, 0, .62], [.8, .3, .3, .44], [-.7, .28, -.2, .42]], 4, s, { wind: .1 }); return [f]; })());
  const ringel = (n, r, y, z = 0, kipp = 0) => Array.from({ length: n + 1 }, (_, i) => { const w = i / n * 2 * PI; return [Math.cos(w) * r, y + kipp * Math.sin(w), z + Math.sin(w) * r]; });
  const streif = (n) => (u) => Math.sin(u * n) > 0 ? F.rot[1] : F.weiss[1];
  const muetze = (f, x, y, z, s, stoff = F.rot) => f.bei(x, y, z, 0, s, () => { f.rohr([[0, 0, 0], [.03, .2, 0], [.16, .38, 0], [.36, .36, 0]], .25, .05, 10, 7, stoff).rohr(ringel(10, .23, .02), .07, .07, 6, 14, F.weiss); ei(f, .4, .34, 0, .095, F.weiss, { S: 8 }); });
  satz("schneemann", ...[0, 1].map(i => {
    const f = new Form(), S = F.schnee; huegel(f, 1.05); ei(f, 0, .55, 0, [.7, .63, .68], S, { S: 18 }); ei(f, 0, 1.36, 0, [.5, .47, .48], S, { S: 16 }); ei(f, 0, 2, 0, [.37, .35, .36], S, { S: 16 });
    f.rohr([[0, 1.98, -.3], [.01, 1.97, -.52], [0, 1.94, -.76]], .07, .012, 7, 4, paar("#e8541c", "#ffb04a"));
    for (const s of [-1, 1]) { ei(f, s * .13, 2.09, -.32, [.045, .058, .03], F.dunkel, { S: 7 }); ei(f, s * .225, 1.95, -.28, [.065, .038, .025], paar("#ff8a9c", "#ffb0b8"), { S: 6 }); f.rohr([[s * .4, 1.44, 0], [s * .75, 1.62, -.08], [s, 1.97, -.1]], .036, .02, 5, 5, F.rinde).rohr([[s * .82, 1.7, -.09], [s * .95, 1.72, -.2], [s * 1.06, 1.8, -.25]], .02, .012, 4, 3, F.rinde); }
    for (let k = -2; k <= 2; k++) ei(f, k * .055, 1.85 + k * k * .012, -.335 + Math.abs(k) * .008, .02, F.dunkel, { S: 5 }); for (const y of [1.2, 1.44]) ei(f, 0, y, -.47, [.045, .045, .03], F.dunkel, { S: 6 });
    f.rohr(ringel(14, .32, 1.7), .09, .09, 7, 30, streif(38)).rohr([[.14, 1.7, -.32], [.2, 1.5, -.46], [.25, 1.16, -.52]], .075, .085, 6, 9, streif(22));
    if (i) muetze(f, 0, 2.22, 0, 1.2, paar("#1f7fb0", "#5fd0dc")); else f.bei(.02, 2.24, 0, 0, 1, () => f.dreh([[.01, -.01], [.45, 0], [.47, .035], [.31, .06], [.28, .1]], 16, F.dunkel).dreh([[.285, .1], [.28, .19]], 16, F.rot).dreh([[.27, .19], [.265, .42], [.24, .48], [.01, .5]], 16, F.dunkel), 0, -.1); return [f];
  }));

  // ---------- Weihnachten (nur gebaut, solange der Look gilt) ----------
  const LICHT = ["#ffcf5a", "#ff5468", "#58b8ff", "#74f090", "#ff9ae8"].map(farbe), KUGELN = [F.rot, F.gold, paar("#2a48b8", "#86bcff"), paar("#a83a8a", "#ffa0d8")];
  const PAKET = [[F.rot, F.creme], [paar("#1f5aa8", "#62b8f4"), F.gold], [F.gruen, F.rot], [F.gold, F.rot], [paar("#6a34a0", "#c890f4"), F.creme]];
  const paket = (f, x, z, b, h, i, y = 0) => f.bei(x, y, z, zf() * 1.6, 1, () => {
    const [P, B] = PAKET[i % 5], r = Math.min(b, h) * .14 + .061; f.kiste(0, h / 2, 0, b, h, b, r, P).kiste(0, h / 2, 0, b * 1.025, h * 1.02, b * .18, .02, B).kiste(0, h / 2, 0, b * .18, h * 1.02, b * 1.025, .02, B);
    for (const s of [-1, 1]) f.rohr([[0, h, 0], [s * b * .2, h + b * .24, .02], [s * b * .36, h + b * .16, 0], [s * b * .2, h + b * .03, -.02], [0, h, 0]], b * .055, b * .055, 6, 10, B); ei(f, 0, h + b * .05, 0, b * .08, B, { S: 7 });
  });
  const rentierForm = (f, x, y, z, { lauf = 0, schal = true } = {}) => f.bei(x, y, z, 0, 1, () => {
    const FELL = paar("#6e3c38", "#cc9062"), HELL = paar("#d8ae96", "#fff0dc"), HORN = paar("#a8805c", "#f8dfae");
    f.ballen([[0, 1, .34, .3], [0, 1.02, 0, .3], [0, 1.05, -.32, .31]], 4, FELL); ei(f, 0, .97, -.48, [.18, .23, .15], HELL, { S: 9 }); ei(f, 0, 1.18, .66, [.09, .11, .1], HELL, { S: 7 });
    for (const [a, b] of [[-.17, -.36], [.17, -.36], [-.17, .36], [.17, .36]]) { const q = lauf * (b < 0 ? -.35 : .35); f.rohr([[a, .92, b], [a, .5, b + q * .5 + .02], [a, .08, b + q]], .1, .06, 7, 4, FELL); ei(f, a, .06, b + q - .01, [.075, .08, .09], F.dunkel, { S: 7 }); }
    f.rohr([[0, 1.1, -.42], [0, 1.42, -.6], [0, 1.72, -.68]], .19, .13, 9, 4, FELL); ei(f, 0, 1.8, -.78, [.18, .18, .25], FELL, { S: 11 }); ei(f, 0, 1.73, -.99, [.13, .11, .14], HELL, { S: 9 }); ei(f, 0, 1.8, -1.12, [.07, .06, .055], F.dunkel, { S: 7 });
    for (const s of [-1, 1]) {
      ei(f, s * .16, 1.86, -.92, [.035, .05, .035], F.dunkel, { S: 6 }); ei(f, s * .25, 1.9, -.68, [.13, .055, .075], FELL, { S: 7, dreh: [0, 0, s * .35] });
      f.rohr([[s * .08, 1.94, -.7], [s * .2, 2.2, -.62], [s * .42, 2.4, -.6], [s * .42, 2.74, -.66]], .042, .022, 6, 7, HORN).rohr([[s * .2, 2.18, -.62], [s * .2, 2.36, -.76], [s * .16, 2.48, -.82]], .03, .016, 5, 3, HORN).rohr([[s * .4, 2.38, -.6], [s * .58, 2.5, -.58], [s * .62, 2.66, -.6]], .03, .016, 5, 3, HORN);
    }
    if (schal) f.rohr(ringel(12, .18, 1.34, -.55, -.06), .065, .065, 6, 26, streif(38));
  });
  let kette = null, stange = null, ketteFern = null, stangeFern = null;
  function fest() {
    if (kette) return;
    satz("christbaum", ...[0, 1, 2].map(i => {
      const f = new Form(), g = new Glut(), h = [4.2, 4.8, 3.8][i], r = h * .35, S = 5; tannenbaum(f, h, r, S, .3, paar("#0f4a48", "#35a874"));
      for (let s = 0; s < S; s++) {
        const t = s / S, q = r * (1 - t * .8), y = .55 + (h - .9) * t * .97, n = 8 - s, H1 = h * .34 * (1 - t * .35);
        for (let k = 0; k < n; k++) { const w = k / n * 2 * PI + s * .8 + i; ei(f, Math.cos(w) * q * .97, y - .1, Math.sin(w) * q * .97, .125 - s * .009, KUGELN[(k + s) % 4], { S: 7 }); }
        for (let k = 0; k < n + 3; k++) { const w = k / (n + 3) * 2 * PI + s, c = LICHT[(k + s) % 5]; ei(f, Math.cos(w) * q * .6, y + H1 * .4, Math.sin(w) * q * .6, [.06, .07, .06], () => c, { S: 4, glut: 1 }); }
      }
      g.form(2, 0, 0, (q) => sternForm(q, 0, h + .24, 0, .38, paar("#ffa41e", "#fff0a0"))).schein(0, h + .24, 0, 1.3, "#ffc060", .6).schein(0, h * .45, 0, h * .6, "#ffa850", .2).schein(0, .08, 0, 2.6, "#ffb060", .34, 1);
      huegel(f, 1.3); paket(f, 1.05, .6, .5, .44, i); paket(f, -.65, 1.05, .42, .5, i + 2); return [f, g];
    }));
    satz("geschenke", ...[0, 1, 2, 3].map(i => { const f = new Form(); huegel(f, 1.4); paket(f, -.45, 0, .85, .68, i); paket(f, .52, .15, .66, .54, i + 1); paket(f, .05, .8, .5, .42, i + 2); if (i % 2) paket(f, -.42, 0, .5, .4, i + 3, .68); return [f]; }));
    satz("rentier", ...[0, .25].map(l => { const f = new Form(); rentierForm(f, 0, 0, 0, { lauf: l }); huegel(f, 1.1); return [f]; }));
    { const f = new Form(), dk = farbe("#1c3a44"); f.rohr([[0, 0, -1], [.04, -.1, -.5], [0, -.14, 0], [-.04, -.1, .5], [0, 0, 1]], .014, .014, 3, 4, () => dk); for (let i = 0; i < 5; i++) { const z = (i + .5) / 2.5 - 1; ei(f, Math.sin(i * 1.7) * .04, -.2 + .13 * z * z, z, [.06, .09, .06], () => LICHT[i], { S: 3, glut: 1 }); } kette = f.fertig(); }
    { const f = new Form(), dk = farbe("#1c3a44"); f.rohr([[0, 0, -1], [0, -.14, 0], [0, 0, 1]], .016, .016, 3, 2, () => dk); for (let i = 0; i < 3; i++) { const z = (i - 1) * .66; ei(f, 0, -.2 + .13 * z * z, z, [.08, .11, .08], () => LICHT[i], { S: 3, glut: 1 }); } ketteFern = f.fertig(); }
    { const f = new Form(); f.rohr([[0, -.05, 0], [0, .8, 0], [.18, 1.06, 0], [.33, .84, 0]], .065, .065, 3, 11, (u) => misch(...(Math.sin(u * 26) > 0 ? F.rot : F.weiss), .75)); stangeFern = f.fertig(); }
    { const f = new Form(); f.rohr([[0, -.05, 0], [0, .4, 0], [0, .8, 0], [.05, .99, 0], [.18, 1.06, 0], [.3, .98, 0], [.33, .84, 0]], .06, .06, 4, 16, (u, w) => misch(...(Math.sin(w + u * 26) > 0 ? F.rot : F.weiss), .5 + .5 * Math.cos(w)));
      for (const s of [-1, 1]) f.rohr([[0, .68, .05], [s * .12, .78, .06], [s * .15, .68, .06], [0, .68, .05]], .025, .025, 3, 5, F.gruen); ei(f, 0, -.02, 0, [.22, .1, .22], F.schnee, { S: 5 }); stange = f.fertig(); }
  }
  const mt = new T.Matrix4(), ort = new T.Vector3(), dr = new T.Quaternion(), gr = new T.Vector3(), HOCH = new T.Vector3(0, 1, 0);
  // Ab 15 m Abstand zum nächsten Punkt des Wegstücks zeichnet die grobe Form (wirkt ab dem Folgebild)
  const zurKamera = new T.Vector3(), laengs = new T.Vector3();
  const kopien = (geo, fern, laenge, n, fn) => { const k = new T.InstancedMesh(fern, TAG.material, n); for (let i = 0; i < n; i++) { fn(i); k.setMatrixAt(i, mt.compose(ort, dr, gr)); } k.castShadow = false; k.name = "saison-klein";
    k.onBeforeRender = (_r, _s, kam) => {
      zurKamera.setFromMatrixPosition(kam.matrixWorld).sub(ort.setFromMatrixPosition(k.matrixWorld)); laengs.setFromMatrixColumn(k.matrixWorld, 2).normalize();
      const t = Math.max(-laenge / 2, Math.min(laenge / 2, zurKamera.dot(laengs))); k.geometry = zurKamera.addScaledVector(laengs, -t).lengthSq() > 225 ? fern : geo;
    }; return k; };
  // Lichterkette oben über Hecke oder Pflanzenwand, in Bögen von rund zwei Metern
  const lichterkette = (laenge, oben, dicke) => { const n = Math.max(1, Math.round(laenge / 2)), l = laenge / n; dr.identity(); return kopien(kette, ketteFern, laenge, n, i => { ort.set((i % 2 ? .1 : -.1) * dicke, oben + .12, -laenge / 2 + (i + .5) * l); gr.set(1.25, 1.25, l / 2); }); };
  // Zuckerstangen am Wegrand, alle paar Meter an der Innenseite der Hecke
  const zuckerstangen = (laenge, x, dicht) => { const n = Math.max(1, Math.floor(laenge / (dicht ? 3.4 : 4.4))); gr.setScalar(1.05); return kopien(stange, stangeFern, laenge, n, i => { ort.set(x, 0, -laenge / 2 + (i + .5) * laenge / n); dr.setFromAxisAngle(HOCH, i % 2 ? PI : 0); }); };
  // Weihnachtsmann im Schlitten mit vier Rentieren, Fahrtrichtung -x
  function gespann() {
    const f = new Form(), g = new Glut(), haut = paar("#e09a88", "#ffdcc4");
    f.ballen([[0, .55, .2, .42], [0, .5, .75, .42], [0, .7, 1.15, .36]], 4, F.rot); for (const s of [-1, 1]) f.rohr([[s * .34, .1, 1.3], [s * .34, .04, .6], [s * .34, .04, -.1], [s * .34, .2, -.4], [s * .34, .42, -.35]], .04, .04, 5, 10, F.gold);
    f.ballen([[0, 1.1, .5, .36], [0, 1.35, .5, .28]], 3, F.rot); ei(f, 0, 1.68, .48, .2, haut, { S: 9 }); ei(f, 0, 1.52, .36, [.21, .21, .15], F.weiss, { S: 9 }); muetze(f, 0, 1.82, .5, .85); f.ballen([[0, 1.05, 1.15, .38], [0, 1.4, 1.2, .2]], 3, paar("#6a4434", "#dcae70")); paket(f, .1, .8, .4, .34, 2, .95);
    for (let i = 0; i < 4; i++) rentierForm(f, i % 2 ? .4 : -.4, .1 + (i >> 1) * .15, -1.5 - (i >> 1) * 1.7, { lauf: i % 2 ? 1 : -1, schal: false });
    f.rohr([[0, .7, -.2], [0, .95, -1.6], [0, 1.2, -3.2]], .025, .025, 4, 6, F.gold); g.schein(0, 1, .4, 2.2, "#ffc870", .4);
    const o = new T.Group(), m = new T.Mesh(f.fertig(), TAG.material); m.rotation.y = PI / 2; m.add(new T.Mesh(g.fertig(), leuchtMat)); o.add(m); return o;
  }
  return {
    fest, gespann, lichterkette, zuckerstangen, Glut, leuchtMat, lampion,
    herbstbaum: () => ding(["ahorn", "eiche", "goldbirke"][Math.floor(Math.random() * 3)]), herbstbusch: () => ding("herbstbusch"), pilze: () => ding("pilze", { gr: [1, 1.3] }), kuerbisse: () => ding("kuerbisse", { gr: [1, 1.25] }),
    laternenPfahl: () => ding("pfahl", { gr: [1, 1.15] }), laternenBeet: () => ding("beet", { gr: [1, 1.15], frei: false }), martinsfeuer: () => ding("feuer", { gr: [1, 1.1], abstand: 4.5 }), lampionbaum: () => ding("lampionbaum", { abstand: 3.4 }),
    tanne: () => ding("tanne"), schneemann: () => ding("schneemann", { gr: [1, 1.1], frei: false }), weihnachtsbaum: () => ding("christbaum", { gr: [.95, 1.1] }), geschenke: () => ding("geschenke"), rentier: () => ding("rentier", { gr: [1, 1.15] }),
  };
}

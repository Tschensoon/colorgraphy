// Abenteuer, Welt 8: Karteninsel, Filme und Endgegner. Aufbau in studio/ab-AUFTRAG.md, Modelle aus studio/quellen/ab8/w8.py
import { modelle } from "./studio-modell.js?v=2";
import * as SPIEL from "./abenteuer-w8.js?v=1";
const ORTE = [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.3, -5.6], [1.55, -8.3]], BAD = [3.1, -11.6];
const BUNTES = ["#ff8a3a", "#ffd23c", "#ff6a9a", "#5ad8ff", "#b46cf4", "#7ae08a"];
// Luftblasen als Schwarm: ein Aufruf, jede mit eigener Lage
const blasenStoff = (T, U) => new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { zeit: U.sZeit }, vertexShader: "varying vec3 n, v; uniform float zeit; void main() { mat4 m0 = modelMatrix * instanceMatrix; vec3 q = position * ( 1. + .04 * sin( position.y * 3. + zeit * 4. + m0[3].x * 5. ) ); vec4 m = viewMatrix * m0 * vec4( q, 1. ); n = mat3( viewMatrix ) * mat3( m0 ) * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }",
  fragmentShader: `varying vec3 n, v; void main() { float k = 1. - max( dot( normalize( n ), normalize( v ) ), 0. ); float g = smoothstep( .93, .98, dot( normalize( n ), normalize( vec3( -.45, .6, .66 ) ) ) ); gl_FragColor = vec4( mix( vec3( .7, .95, 1. ), vec3( 1. ), g ), .12 + .6 * k * k + g * .8 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
export const PLAN = {
  orte: ORTE, start: [0, 12.4], bad: BAD, becken: false, bach: null, hinaus: [[2.3, -10.4], [2.9, -11.2], [3.1, -11.6]],
  huegel: [[-5.8, -11.6, 4, 1.3], [7.6, 9.4, 3.2, .9], [-7.6, 11.4, 3.2, 1], [7.9, -6.9, 3, 1.3], [-7.9, -2.9, 2.6, 1.2], [7.2, -16, 3, 1.2], [-7.4, 3.9, 2.2, .6], [7.4, .8, 2.4, .6], [-3, -15.4, 3.2, 1], [7.4, 15, 3, .7]],
  lage: [[], [2.8, -.9], [-2.5, -.7], [2.6, -.7], [-2.7, -1], [1.7, -4.6]],
  himmel: { oben: "#1478c8", mitte: "#2fb4d8", horizont: "#b4f4e4", sonne: "#eafff0", nah: "#1f7ab8", fern: "#6fd0dc", ort: [.16, .55], gross: .02, wolken: 0 },
  stimmung: { farbe: "#f4fffa", saett: 1.06, kontrast: 1.03, glanz: .3, licht: 1.85, himmel: .95 }, ton: [1.22, 1.22, 1.2],
  meer: ["#0f5fa8", "#2f9cd0", "#8adfe4", "#7fd6e0"], bausch: ["#6a4cc8", "#a88cf0", "#ecd8ff", "#8a78e0", "#fbf0ff"],
  klippe: ["#38a898", "#2a8a98", "#3a78a0", "#f0c890", "#d8a088", "#a87ab0", "#c8a0d0", "#6a70c0", "#7a90dc", "#4a80cc", "#4aa0dc"], gras: { unten: "#1a8088", oben: "#a4f0b0" },
  boden: { grund: "#3aa89c", flecken: ["#74d8b0", "#2f94a8", "#9ae4a4", "#4a9cc8"], huegel: "#b8f0b0", halme: ["rgba(168,244,176,.4)", "rgba(16,88,120,.32)", "rgba(110,220,170,.4)", "rgba(255,210,230,.28)"], weg: ["#1f5f88", "#b0806a", "#eebc84", "#ffdfa8", "#fff2cc"], platten: ["#ffc8b0", "#ffb0b8", "#fff0d0", "#e8b8d8"], blueten: ["#ff8ab0", "#ffd05a", "#fff0e0", "#c890ff"], schatten: "#3a5a98" },
  // Lichtnetz der Wellen auf dem Meeresgrund
  malen(g, { m, GX, GZ, z01 }) {
    g.save(); g.globalCompositeOperation = "soft-light"; g.lineCap = "round"; const q = 1.25 * m, nx = Math.ceil(GX / q) + 2, nz = Math.ceil(GZ / q) + 2, P = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) P.push([(i - .5 + z01() * .8) * q, (j - .5 + z01() * .8) * q]);
    for (const [b, a] of [[.2, .22], [.07, .55]]) { g.strokeStyle = `rgba(255,255,240,${a})`; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = P[j * nx + i]; for (const r of [P[j * nx + i + 1], P[(j + 1) * nx + i], ...((i * 7 + j * 3) % 3 ? [] : [P[(j + 1) * nx + i + 1]])]) { g.lineWidth = m * b * (.6 + .8 * ((i * 5 + j * 11) % 7) / 7); g.beginPath(); g.moveTo(...p); g.quadraticCurveTo((p[0] + r[0]) / 2 + Math.sin(i * 3 + j) * q * .18, (p[1] + r[1]) / 2 + Math.cos(i + j * 4) * q * .18, ...r); g.stroke(); } } } g.restore();
  },
  fern: [{ n: "ferneA", x: -6.4, y: -2.6, z: -25, s: 1.25, ry: .5, rx: 0 }, { n: "ferneB", x: 6.2, y: -2.8, z: -26, s: 1.25, ry: -.5, rx: 0 }],
  pflanzen({ setze, umriss, wegAn, MITTE, z01, dinge, handy }) {
    const { sin, cos, PI, hypot } = Math;
    setze("i_muschel", -4.6, 7.1, 1, .5, { r: 1.5 }); setze("i_karussell", 4.9, 3.7, 1, 0, { r: 1.4 }); setze("i_blasen", -4.9, .9, 1.05, .2, { r: 1.2 }); setze("i_tinte", 4.8, -3.3, 1, -.3, { r: 1.2 }); setze("i_disco", -4.9, -6.7, 1, .1, { r: 1.5 }); setze("i_palast", 3.3, -14.6, 1.12, -.08, { r: 2, y: 0 });
    for (const [n, x, z, s, r = 0] of [["tang", -7.2, 9.6, 1.1], ["tang", -7.6, 9, .8, 2], ["tang", 7.2, 7.2, 1.1, 1], ["facher", 6.6, 9.6, 1.1, .2], ["facher", -7.4, 4.2, 1.1, .5], ["tang", 7.9, -.4, 1.1, 3], ["tang", 7.4, -.9, .8, 1], ["facher", 7.6, -5.9, 1.2, -.4], ["tang", -7.9, -3.2, 1.2, 2], ["tang", -7.5, -3.9, .9, 4], ["facher", -6.4, -10.8, 1.3, .3], ["tang", -3.6, -13.8, 1.15, 1], ["tang", -3, -14.3, .85, 2], ["facher", 7, -12.6, 1.15, -.3], ["tang", -7.3, 14, 1.2, 5], ["facher", 6.9, 14.2, 1.2, -.2], ["tang", -5.5, 18.2, 1, 1], ["tang", 5.9, 18.4, 1, 3], ["rohrkoralle", -6.9, .9, .9, 1], ["knolle", -3.9, 4.4, .75, 2], ["rohrkoralle", 4.8, 6.9, .85, 2], ["knolle", 5.3, 1.2, .8, 4], ["anemone", -3.9, -1.1, 1, 1], ["rohrkoralle", -3.4, -2.6, .8, 3], ["anemone", 5, -5.6, 1.1, 2], ["knolle", -.3, -7.6, .6, 1], ["rohrkoralle", -3.2, -9.3, .95, 2], ["anemone", .1, 5.6, 1, 3], ["anemone", -.2, -4.2, 1, 4], ["knolle", .2, -12.6, .8, 3], ["facher", .6, -15.6, .9, .4], ["anemone", .4, 1.2, .9, 2], ["fels", 1.7, 1.9, .5, 1], ["fels", -4.3, -4.3, .7, 2]]) setze(n, x, z, s, r, { tief: .06, r: (n === "tang" ? .5 : .8) * s });
    for (let i = 0; i < 38; i++) { const w = i / 38 * PI * 2 + .05, r = umriss(w) * (.93 + .03 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || z > 17 && Math.abs(x) < 5 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .4) + .45)) continue; setze(["fels", "knolle", "rohrkoralle", "anemone", "knolle"][i % 5], x, z, .8 + .35 * z01(), i * 1.9, { tief: .1, r: .8 }); }
    for (let i = 0; i < (handy ? 30 : 40); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13.5; z = -13.5 + z01() * 26; } while (v++ < 30 && (wegAn(x, z) < .25 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .35))); setze("blumen", x, z, .85 + z01() * .5, z01() * 6, { r: .3 }); }
  },
  // Fischschwärme, aufsteigende Luftblasen, Lichtstrahlen von oben
  dazu({ B, T, W, MO, M, U, handy }) {
    const { sin, cos, PI, atan2 } = Math, o = new T.Object3D(), fischForm = M.fisch || new T.ConeGeometry(.1, .4, 6).rotateX(-PI / 2), nF = handy ? 26 : 40, fische = new T.InstancedMesh(fischForm, W.dingFarbe, nF), c = new T.Color(); fische.frustumCulled = false; for (let i = 0; i < nF; i++) fische.setColorAt(i, c.set(BUNTES[(i * 5 >> 2) % 6])); B.add(fische);
    const SCHWARM = [[-4.5, 4.4, 2.6, 2.4, .32, 9], [4.6, .6, 3.4, 2.6, -.28, 8], [0, -9, 3.6, 4.2, .22, 9], [0, 12, 3, 5.5, -.16, 14]];
    const nB = handy ? 46 : 70, blasen = new T.InstancedMesh(new T.SphereGeometry(1, 9, 7), blasenStoff(T, U), nB); blasen.frustumCulled = false; blasen.renderOrder = 4; B.add(blasen);
    const QUELLEN = [[-5.2, .9, 2.2], [-4.9, 7.1, 1], [5.3, 3.7, 3.2], [-5.2, -6.7, 3.2], [3.3, -14.6, 4], [-7.5, 9.2, 1], [7.4, -5.8, 1], [6.8, 14, .8], [-7, 13.8, .8]];
    // Strahlen: fünf schräge Bahnen in einem Netz, oben hell, unten verlaufend
    const P = [], Q = [], I = []; [[-6, -9, 2.2], [-1.5, -12, 1.5], [4.5, -7, 2.6], [-3.5, 1, 1.8], [6.5, 3, 1.7]].forEach(([x, z, b], i) => { const a = i * 4; P.push(x + 3.2, 13, z, x + 3.2 + b * .55, 13, z, x - b * .5, -.2, z + 1, x + b * .9, -.2, z + 1); Q.push(0, 1, 1, 1, 0, 0, 1, 0); I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); });
    const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(P, 3)); sg.setAttribute("uv", new T.Float32BufferAttribute(Q, 2)); sg.setIndex(I);
    const strahlen = new T.Mesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { zeit: U.sZeit, kraft: { value: .2 } }, vertexShader: "varying vec2 u; varying float x; void main() { u = uv; x = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }", fragmentShader: "varying vec2 u; varying float x; uniform float zeit, kraft; void main() { float s = smoothstep( 0., .3, u.x ) * smoothstep( 1., .7, u.x ) * ( .6 + .4 * sin( u.x * 17. + zeit * .6 + x ) ) * ( .7 + .3 * sin( zeit * .5 + x * 2. ) ); gl_FragColor = vec4( vec3( .75, 1., .92 ) * s * kraft * smoothstep( 0., .5, u.y ), 1. ); }" })); strahlen.renderOrder = 5; strahlen.frustumCulled = false; B.add(strahlen);
    const A = { fische, blasen, strahlen, unten: 1, ohne: -1, schritt(dt, t, film) {
      let n = 0; SCHWARM.forEach(([x, z, y, r, v, zahl], s) => { for (let i = 0; i < zahl && n < nF; i++) { const q = t * v + i * .17 * Math.sign(v) * 1.3 + s * 2, rr = r * (1 + .16 * sin(i * 2.4)), h = y + .5 * sin(i * 1.9) + .25 * sin(t * .8 + i); o.position.set(x + cos(q) * rr, h, z + sin(q) * rr * .7); const dx = -sin(q) * v, dz = cos(q) * v * .7; o.rotation.set(0, atan2(-dx, -dz) + .18 * sin(t * 11 + i * 2), 0); o.scale.setScalar(s === A.ohne ? 0 : (film ? .8 : 1.25) * (.85 + .3 * sin(i * 3.7) ** 2)); o.updateMatrix(); fische.setMatrixAt(n++, o.matrix); } }); fische.count = n; fische.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < nB; i++) { const [x, z, y] = QUELLEN[i % QUELLEN.length], d = 5 + i % 4, p = (t / d + i * .377) % 1, g = (.07 + .09 * ((i * 7) % 5) / 5) * (film ? .7 : 1.2); o.position.set(x + sin(i * 2.4 + p * 6) * (.25 + p * .6), y + p * 6, z + cos(i * 1.7 + p * 5) * (.25 + p * .5)); o.rotation.set(0, 0, 0); o.scale.setScalar(g * Math.min(1, p * 8) * Math.min(1, (1 - p) * 6)); o.updateMatrix(); blasen.setMatrixAt(i, o.matrix); } blasen.instanceMatrix.needsUpdate = true;
      const u = A.unten; fische.visible = blasen.visible = strahlen.visible = u > 0;
    } }; return A;
  },
};
export function bild(X) {
  const { T, K, W, M, Bau, SO, V, e, weich, teil, mix3, MO, ton } = X, { sin, cos, PI, min, max, abs, hypot, floor, atan2, exp } = Math, VIOLETT = "#a45be8";
  const farbe = (h) => new T.Color(h);   // Eckenfarben sind linear, T.Color rechnet um

  // ---------- Stück Regenbogen ----------
  const band = () => X.regenstueck(8);
  // ---------- Luftblase ----------
  let blaseForm = null, blaseMat = null; function blase(r = .8) {
    blaseForm ||= new T.SphereGeometry(1, 20, 14); blaseMat ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { zeit: W.stil.U.sZeit }, vertexShader: "varying vec3 n, v; varying vec2 p; uniform float zeit; void main() { vec3 q = position * ( 1. + .035 * sin( position.y * 3. + zeit * 3.1 ) + .025 * sin( position.x * 4. - zeit * 2.3 ) ); vec4 m = modelViewMatrix * vec4( q, 1. ); n = normalMatrix * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }",
      fragmentShader: `varying vec3 n, v; uniform float zeit; void main() { vec3 a = normalize( n ), b = normalize( v ); float k = 1. - max( dot( a, b ), 0. ), rand = smoothstep( .45, 1., k ); vec3 f = mix( vec3( .55, .9, 1. ), vec3( 1., .72, .98 ), .5 + .5 * sin( a.y * 4. + a.x * 2. + zeit ) ); float gl = smoothstep( .955, .985, dot( a, normalize( vec3( -.45, .6, .66 ) ) ) ) + .5 * smoothstep( .975, .99, dot( a, normalize( vec3( .5, -.55, .66 ) ) ) ); gl_FragColor = vec4( mix( f, vec3( 1. ), min( 1., gl + rand * .25 ) ) * 1.15, .1 + .62 * rand * rand + gl * .85 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const m = new T.Mesh(blaseForm, blaseMat); m.scale.setScalar(r); m.renderOrder = 4; return m;
  }
  // ---------- Requisiten für die Strecken ----------
  const netz = (n, schatten = true) => { const g = X.MW && X.MW[n]; if (!g) return null; const m = new T.Mesh(g, W.dingFarbe); m.castShadow = schatten; m.receiveShadow = true; return m; };
  const discoForm = {}; function discoNetz(nr, hell) {     // dieselbe Qualle, je Farbe einmal dunkel und einmal leuchtend
    const g = X.MW && X.MW.partyqualle; if (!g) return null; return discoForm[nr + (hell ? "h" : "d")] ||= (() => { const q = g.clone(), c = q.attributes.color, a = q.attributes.art, f = farbe(["#ff4fa8", "#ffb02a", "#2fd8c4", "#7a6cff", "#ff6a5a"][nr % 5]); for (let i = 0; i < c.count; i++) { const l = (c.getX(i) + c.getY(i) + c.getZ(i)) / 3; if (l > .12) { const u = hell ? 1.15 : .62; c.setXYZ(i, f.r * l * u + (hell ? l * l * .22 : 0), f.g * l * u + (hell ? l * l * .22 : 0), f.b * l * u + (hell ? l * l * .22 : 0)); a.setX(i, hell ? 1.1 : .1); } } q.userData = { geteilt: true }; return q; })();
  }
  const disco = (nr = 0) => { const g = discoNetz(nr, false); if (!g) return null; const m = new T.Mesh(g, W.dingFarbe); m.castShadow = true; m.userData.licht = (an) => { m.geometry = discoNetz(nr, an); }; return m; };
  X.w8 = { band, blase, perle: () => netz("w8perle"), seepferd: () => netz("seepferd"), disco, schatz: () => netz("w8schatz", false) };

  // ---------- Krakina Tintenfass ----------
  // Drei Netze: Wagen (starr), Leib (starr), alles Bewegliche (acht Arme, Gesicht, Räder) in einem Netz, dessen Ecken je Bild gerechnet werden
  const ARME = 8, GL = 13, RUND = 7, LANG = 1.95, NULL_M = new T.Matrix4();
  function armMuster() {                                  // Ecken eines Arms: [Stelle 0..1, seitlich, hoch (Anteil der Dicke), Normale längs/seitlich/hoch, Farbe]
    const E = [], I = [], haut = farbe("#7d3fd0"), oben = farbe("#c184f6"), unten = farbe("#ffb4dc"), napf = farbe("#fff0f6"), tief = farbe("#5a22b4"), c = new T.Color();
    for (let i = 0; i <= GL; i++) for (let j = 0; j < RUND; j++) { const w = j / RUND * PI * 2, u = i / GL, h = cos(w), s = sin(w); c.copy(h > 0 ? haut : haut).lerp(h > 0 ? oben : unten, h > 0 ? h * (.45 + .4 * u) : min(1, -h * 1.5)); if (i < 3) c.lerp(tief, .5 - i * .16); if (h > .3 && i % 3 === 1) c.lerp(farbe("#f2b8ff"), .55); E.push([u, s, h * (h < 0 ? .82 : 1), 0, s, h, c.r, c.g, c.b, .35]); if (i) { const a = i * RUND + j, b = i * RUND + (j + 1) % RUND; I.push(a - RUND, a, b - RUND, b - RUND, a, b); } }
    const sp = E.length; E.push([1.015, 0, 0, 1, 0, 0, oben.r, oben.g, oben.b, .35]); for (let j = 0; j < RUND; j++) I.push(GL * RUND + (j + 1) % RUND, GL * RUND + j, sp);
    for (let k = 0; k < 9; k++) for (const q of [-1, 1]) { const u = .16 + k * .088, r = .36 - .012 * k, m = E.length, du = .05 * (1 - u * .55); for (let j = 0; j < 5; j++) { const w = j / 5 * PI * 2; E.push([u + cos(w) * du * .62, q * .42 + sin(w) * r, -.8, cos(w) * .5, sin(w) * .5, -.7, napf.r, napf.g, napf.b, .4]); } E.push([u, q * .42, -1.02, 0, 0, -1, 1, .62, .8, .4]); for (let j = 0; j < 5; j++) I.push(m + (j + 1) % 5, m + j, m + 5); }
    return { E, I };
  }
  let muster = null;
  function boss() {
    const MW = X.MW || {}, gruppe = new T.Group(), innen = new T.Group(); gruppe.add(innen); muster ||= armMuster();
    const ersatz = () => new T.SphereGeometry(.01, 4, 3), farbNetz = (g) => new T.Mesh(g, g.attributes.art ? W.dingFarbe : M.matt), wagen = farbNetz(MW.w8wagen || new Bau().add(SO.kugel(1.1, 16, 10), "#ff9ab8", { y: .5, sy: .4 }).geo()), leib = farbNetz(MW.w8leib || new Bau().add(SO.kugel(.75, 16, 12), "#8c3fe0", { y: 1.7, sy: 1.3 }).geo()); for (const m of [wagen, leib]) { m.castShadow = m.receiveShadow = true; innen.add(m); } const stueck = band(); stueck.position.set(.02, 3.1, -.08); stueck.scale.setScalar(1.4); leib.add(stueck);   // das geklaute Violett schwebt über der Krone
    // starre Teile im beweglichen Netz
    const nE = muster.E.length, TL = [], P = [], N = [], C = [], A = [], I = [];
    for (let a = 0; a < ARME; a++) { const o = P.length / 3; for (const q of muster.E) { P.push(0, 0, 0); N.push(0, 1, 0); C.push(q[6], q[7], q[8]); A.push(0, q[9], 0, -1); } for (const i of muster.I) I.push(i + o); }
    const starr = (name, sp = 1) => { const g = MW[name], o = P.length / 3; if (!g) return { m: new T.Matrix4(), n: 0 }; const { position: p, normal: n, color: c, art: k } = g.attributes; const pa = sp < 0 ? p.array.map((q, i) => i % 3 ? q : -q) : p.array, na = sp < 0 ? n.array.map((q, i) => i % 3 ? q : -q) : n.array, ia = g.index.array; P.push(...pa); N.push(...na); C.push(...c.array); A.push(...k.array); for (let i = 0; i < ia.length; i += 3) I.push(ia[i] + o, ia[i + (sp < 0 ? 2 : 1)] + o, ia[i + (sp < 0 ? 1 : 2)] + o); const q = { m: new T.Matrix4(), ab: o, n: p.count, p: pa, v: na }; TL.push(q); return q; };
    const pupille = starr("w8pupille"), lid = starr("w8lid"), braue = [starr("w8braue", -1), starr("w8braue")], mund = starr("w8mund"), lachen = starr("w8lachen"), raeder = [0, 1, 2, 3].map(() => starr("w8rad"));
    const geo = new T.BufferGeometry(), aP = new T.BufferAttribute(new Float32Array(P), 3), aN = new T.BufferAttribute(new Float32Array(N), 3); aP.setUsage(T.DynamicDrawUsage); aN.setUsage(T.DynamicDrawUsage);
    geo.setAttribute("position", aP); geo.setAttribute("normal", aN); geo.setAttribute("color", new T.BufferAttribute(new Float32Array(C), 3)); geo.setAttribute("art", new T.BufferAttribute(new Float32Array(A), 4)); geo.setIndex(I); geo.boundingSphere = new T.Sphere(V(0, 1.5, .3), 3.2); geo.boundingBox = new T.Box3(V(-2, 0, -2), V(2, 3.5, 2.6));
    const biegsam = new T.Mesh(geo, W.dingFarbe); biegsam.castShadow = biegsam.receiveShadow = true; innen.add(biegsam);

    // Arme: je Arm sieben Werte [Richtung, Neigung am Ansatz, Biegung, Kringel an der Spitze, seitliche Biegung, Wellen, Länge], weich nachgeführt
    const WINKEL = [-2.0, -1.43, -.86, -.29, .29, .86, 1.43, 2.0], ist = WINKEL.map((w) => [w, .6, -2, 2.6, 0, .12, 1]), G = { knoten: 0, lid: .2, px: 0, py: 0, braue: 0, schraeg: 0, mund: 1, auf: 0, aufB: 1, hoch: 0, kipp: 0, nick: 0, dreh: 0, druck: 0, rad: 0 }, Z = { ...G }; let tAlt = null, blickSoll = 1, blickIst = 1, blinzel = 2, erst = true;
    const spine = new Float32Array((GL + 1) * 9);
    function armZiel(i, art, t, k) {
      const j = min(i, 7 - i), q = i < 4 ? -1 : 1, w = WINKEL[i], s = sin(t * 1.7 + i * 1.3), hand = j === 0, r = [w, .62 + .05 * s, -2.15 + .1 * s, 2.9 + .3 * sin(t * 1.1 + i), q * .1, .1, j === 3 ? .82 : .95];   // Ruhe: über den Muschelrand gelegt, Spitze eingerollt
      if (hand) { r[0] = q * 1.75; r[1] = .95 + .12 * s; r[2] = .5; r[3] = -2.6 - .3 * s; r[5] = .14; r[6] = .95; }   // zwei Arme als Hände
      if (art === "fahrt") { r[1] += .1 * sin(t * 6 + i * 2); r[5] = .22; if (hand) { r[1] = q > 0 ? 1.15 + .2 * sin(t * 5) : .55; r[3] = q > 0 ? -3 : 2.2; } }
      else if (art === "holt") { if (j < 2) { r[0] = q * (1.5 - .5 * j); r[1] = .95 + .75 * k; r[2] = .5 * k; r[3] = 1.5 * k; r[5] = .1 + .1 * k; r[6] = 1 + .05 * k; } }
      else if (art === "wirft" || art === "klatsch") { if (j < 2) { r[0] = q * (1.4 - .5 * j) * (1 - .78 * k); r[1] = 1.75 - 1.5 * k; r[2] = -.75 * k; r[3] = .9 - .5 * k; r[5] = .03; r[6] = 1.1; } }
      else if (art === "wisch") { if (j < 2) { r[0] = -1.5 + 3 * k + q * .2; r[1] = .35 + .25 * j; r[2] = -.5; r[3] = .3; r[4] = (.5 - k) * 1.6; r[6] = 1.1; } }
      else if (art === "treffer" || art === "kitzel") { const f = .35 + .65 * k; r[1] = [1.15, 1.15, .62, .3][j] + [.5, .5, .32, .2][j] * f * sin(t * 15 + i * 2.1); r[2] = -.9 + .8 * sin(t * 12 + i); r[3] = 1.6 * sin(t * 11 + i * 1.7); r[4] = .6 * f * sin(t * 13 + i * 3); r[5] = .5 * f; }
      else if (art === "schreck") { r[1] = [1.25, 1.15, .75, .35][j] + .1 * sin(t * 22 + i); r[2] = j === 3 ? -.9 : .2; r[3] = -1.4; r[5] = .1; }
      else if (art === "benommen") { r[1] = .35 + .08 * s; r[2] = -2.4; r[3] = .9; r[5] = .16; if (hand) { r[1] = .5; r[2] = -1.9; r[3] = .4; } }
      else if (art === "sieg") { if (hand && q > 0) { r[0] = 1.5; r[1] = 1.35 + .28 * sin(t * 7); r[2] = .1; r[3] = -.9 + .9 * sin(t * 7 - .9); } else if (hand) { r[0] = -1.1; r[1] = .5; r[2] = .8; r[3] = 2.2; r[4] = 1.2; } }
      else if (art === "klatscht") { if (hand) { const u = abs(sin(t * 7)); r[0] = q * (1.15 + .35 * u); r[1] = .42; r[2] = .1; r[3] = .3; r[4] = -q * (2.1 - .7 * u); r[6] = .95; } else if (j === 1) { r[1] = .9; r[2] = -.3; r[3] = 2 * sin(t * 7); } }
      return r;
    }
    function gesichtZiel(art, t, k) {
      Object.assign(Z, { knoten: 0, lid: .3, px: .02 * sin(t * .7), py: 0, braue: 0, schraeg: .2, mund: 1, auf: 0, aufB: 1, hoch: .02 * sin(t * 2.1), kipp: .04 * sin(t * 1.3), nick: 0, dreh: .1 * sin(t * .6), druck: .015 * sin(t * 2.1) });
      if (art === "fahrt") { Z.hoch = .03 * sin(t * 9); Z.kipp = .05 * sin(t * 4.5); Z.schraeg = .35; Z.dreh = .12 * sin(t * 1.5); }
      else if (art === "holt") Object.assign(Z, { lid: .12, schraeg: .6, braue: .03, hoch: .12 * k, druck: .09 * k, nick: -.14 * k, py: -.15 });
      else if (art === "wirft" || art === "klatsch") Object.assign(Z, { lid: .3, schraeg: .7, hoch: .1 - .18 * k, druck: .08 - .18 * k, nick: -.1 + .3 * k, mund: k > .5 ? 0 : 1, auf: k > .5 ? .8 : 0, py: .2 });
      else if (art === "wisch") Object.assign(Z, { lid: .3, schraeg: .65, dreh: -.5 + k, kipp: .12 - .24 * k, px: -.05 + .1 * k });
      else if (art === "treffer" || art === "kitzel") { const f = .4 + .6 * k; Object.assign(Z, { lid: .97, schraeg: -.5, braue: .07, mund: 0, auf: 1.05 + .22 * sin(t * 17), aufB: 1.15, hoch: .09 * f * abs(sin(t * 14)), kipp: .2 * f * sin(t * 9), nick: -.16 + .1 * sin(t * 14), dreh: .25 * sin(t * 7), druck: .08 * sin(t * 28) * f }); }
      else if (art === "schreck") Object.assign(Z, { lid: -.12, schraeg: -.45, braue: .12, mund: 0, auf: 1.3, aufB: .5, hoch: .1, druck: .1, nick: -.1, dreh: 0 });
      else if (art === "benommen") Object.assign(Z, { lid: .55, schraeg: -.4, px: .045 * sin(t * 5), py: .3 * cos(t * 5), mund: 0, auf: .4, aufB: .8, kipp: .2 * sin(t * 2.4), nick: .1 + .08 * cos(t * 2.4), dreh: .2 * sin(t * 1.7), druck: -.04 });
      else if (art === "sieg") Object.assign(Z, { lid: .12, schraeg: -.25, braue: .05, mund: 0, auf: .85 + .08 * sin(t * 5), aufB: 1.1, kipp: .09 * sin(t * 3.5), hoch: .03 * abs(sin(t * 3.5)) });
      else if (art === "klatscht") Object.assign(Z, { lid: .8, schraeg: -.3, braue: .06, mund: 0, auf: .95, aufB: 1.15, hoch: .05 * abs(sin(t * 7)), kipp: .07 * sin(t * 3.5) });
      else if (art === "verknotet") Object.assign(Z, { knoten: 1, lid: .25, schraeg: -.45, braue: .08, mund: 0, auf: .8 + .2 * sin(t * 9), aufB: 1.1, kipp: .1 * sin(t * 2.6), px: .05 * sin(t * 1.9), py: .25, nick: .04, hoch: .2 + .03 * sin(t * 9) });
      if (Z.lid < .6 && Z.lid > 0 && blinzel < .13) Z.lid = 1;
    }
    // Mittellinie eines Arms: Ort, Oberseite und Seite je Glied
    function linie(i, t) {
      const [w0, p0, b, kr, se, we, la] = ist[i], a = WINKEL[i], h = LANG * la / GL; let x = sin(a) * .42, y = .78 + G.hoch * .5 * (1 - G.knoten), z = cos(a) * .36; const j = min(i, 7 - i), q = i < 4 ? -1 : 1;
      for (let n = 0; n <= GL; n++) {
        const s = n / GL, wl = we * s * sin(t * 2.6 - s * 5 + i * 1.9), pi = p0 + b * s + kr * s * s * s + wl, ya = w0 + se * s + we * .8 * s * sin(t * 1.9 - s * 4 + i), cp = cos(pi), sp = sin(pi), sy = sin(ya), cy = cos(ya); if (n) { x += sy * cp * h; y += sp * h; z += cy * cp * h; }
        let px = x, py = max(y, .1), pz = z, ux = -sy * sp, uy = cp, uz = -cy * sp;
        if (G.knoten > .001) {                            // Knäuel: Arme laufen gegeneinander um den Bauch, abwechselnd drüber und drunter, die Spitzen stehen heraus
const v = a - q * s * (3.1 - .2 * j), fl = i % 2 ? -1 : 1, auf = weich((s - .76) / .24), r = .86 + .13 * sin(v * 3 + i * 1.57) * min(1, s * 5) - .46 * max(0, 1 - s * 5) + .26 * auf, ky = .8 + .1 * (i % 4) + .2 * sin(v * 1.5 + i * .9) + .5 * auf + .05 * sin(t * 9 + i) * s, kx = sin(v) * r, kz = cos(v) * r * .92 + .12, k = G.knoten; px += (kx - px) * k; py += (ky - py) * k; pz += (kz - pz) * k; ux += (sin(v) * fl - ux) * k; uy += (.25 - uy) * k; uz += (cos(v) * fl - uz) * k;   // jeder zweite Arm zeigt die Saugnäpfe
        }
        const o = n * 9; spine[o] = px; spine[o + 1] = py; spine[o + 2] = pz; spine[o + 3] = ux; spine[o + 4] = uy; spine[o + 5] = uz;
      }
      for (let n = 0; n <= GL; n++) {                     // Richtung aus den Nachbarn, Oberseite senkrecht dazu, Seite = Richtung × Oberseite
        const o = n * 9, v = max(0, n - 1) * 9, w = min(GL, n + 1) * 9; let dx = spine[w] - spine[v], dy = spine[w + 1] - spine[v + 1], dz = spine[w + 2] - spine[v + 2], l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; let ux = spine[o + 3], uy = spine[o + 4], uz = spine[o + 5]; const d = ux * dx + uy * dy + uz * dz; ux -= d * dx; uy -= d * dy; uz -= d * dz; l = hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; spine[o + 3] = ux; spine[o + 4] = uy; spine[o + 5] = uz; spine[o + 6] = uy * dz - uz * dy; spine[o + 7] = uz * dx - ux * dz; spine[o + 8] = ux * dy - uy * dx;
      }
    }
    const dicke = (u) => (.185 * (1 - u) ** .85 + .036) * (1 + .22 * G.knoten);
    function rechnen(t) {
      const pa = aP.array, na = aN.array; let k = 0;
      for (let i = 0; i < ARME; i++) {
        linie(i, t); for (const q of muster.E) {
          const f = min(.9999, q[0]) * GL, n = floor(f), u = f - n, a = n * 9, b = a + 9, m = (c) => spine[a + c] + (spine[b + c] - spine[a + c]) * u, r = dicke(min(1, q[0])) * (q[0] > 1 ? .2 : 1), ux = m(3), uy = m(4), uz = m(5), sx = m(6), sy = m(7), sz = m(8), y = q[2] * r, x = q[1] * r, ue = q[0] > 1 ? .03 : 0, dx = sy * uz - sz * uy, dy = sz * ux - sx * uz, dz = sx * uy - sy * ux;   // Richtung = Seite × Oberseite
          pa[k] = m(0) + sx * x + ux * y + dx * ue; pa[k + 1] = max(.02, m(1) + sy * x + uy * y + dy * ue); pa[k + 2] = m(2) + sz * x + uz * y + dz * ue; na[k] = dx * q[3] + sx * q[4] + ux * q[5]; na[k + 1] = dy * q[3] + sy * q[4] + uy * q[5]; na[k + 2] = dz * q[3] + sz * q[4] + uz * q[5]; k += 3;
        }
      }
      for (const q of TL) { const m = q.m.elements, p = q.p, v = q.v; let o = q.ab * 3; for (let i = 0; i < q.n * 3; i += 3, o += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], a = v[i], b = v[i + 1], c = v[i + 2]; pa[o] = m[0] * x + m[4] * y + m[8] * z + m[12]; pa[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]; pa[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]; na[o] = m[0] * a + m[4] * b + m[8] * c; na[o + 1] = m[1] * a + m[5] * b + m[9] * c; na[o + 2] = m[2] * a + m[6] * b + m[10] * c; } }
      aP.needsUpdate = aN.needsUpdate = true;
    }
    const mq = new T.Quaternion(), me = new T.Euler(), mv = V(), ms = V(), lage = (q, x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) => { q.m.compose(mv.set(x, y, z), mq.setFromEuler(me.set(rx, ry, rz)), ms.set(sx, sy, sz)); return q; };
    const weg = new T.Vector3(), hier = new T.Vector3(); let fahrt = 0;
    function haltung(art, t, k = 1) {
      const dt = tAlt === null ? 1 : min(.1, max(0, t - tAlt)); tAlt = t; k = max(0, min(1, k)); const schnell = ["wirft", "klatsch", "wisch", "treffer", "kitzel", "schreck", "klatscht"].includes(art), v = erst ? 1 : e(dt, schnell ? 19 : 8); erst = false; blinzel -= dt; if (blinzel < 0) blinzel = 1.6 + Math.random() * 3;
      if (art === "verknotet") stueck.visible = false; else if (art === "fahrt") stueck.visible = true; gesichtZiel(art, t, k); for (const n in G) if (n !== "rad") G[n] += (Z[n] - G[n]) * (n === "lid" ? min(1, v * 2.2) : n === "knoten" ? e(dt, 5) : v);
      for (let i = 0; i < ARME; i++) { const z = armZiel(i, art, t, k); for (let n = 0; n < 7; n++) ist[i][n] += (z[n] - ist[i][n]) * v * (n === 3 || n === 4 ? .7 : 1); }
      blickIst += (blickSoll - blickIst) * (dt >= 1 ? 1 : e(dt, 6)); innen.rotation.y = (1 - blickIst) * PI;
      // Räder drehen nach dem zurückgelegten Weg
      gruppe.getWorldPosition(hier); const ds = hier.distanceTo(weg); weg.copy(hier); if (ds < 2) { G.rad += ds / .42 * (blickIst > .5 ? -1 : 1); fahrt += (min(1, ds / max(dt, .004) / 8) - fahrt) * e(dt, 6); } const ruckel = fahrt * .025 * sin(t * 17);
      wagen.position.y = .06 + ruckel; wagen.rotation.set(.012 * sin(t * 2), 0, .015 * sin(t * 1.6) + fahrt * .01 * sin(t * 13));
      leib.position.set(0, G.hoch + ruckel, 0); leib.rotation.set(G.nick, G.dreh, G.kipp, "YXZ"); leib.scale.set(1 - G.druck * .6, 1 + G.druck, 1 - G.druck * .6); leib.updateMatrix(); const L = leib.matrix, im = (q) => q.m.premultiply(L);
      im(lage(pupille, G.px, 1.72, .46, -G.py, 0, 0)); im(lage(lid, 0, 1.72, .465, -.25 + G.lid * 1.75, 0, 0, 1, 1, 1));
      braue.forEach((b, i) => { const q = i ? 1 : -1; im(lage(b, q * .28, 2.02 + G.braue - .05 * max(0, G.schraeg), .545, -.25, q * .25, q * G.schraeg * .55, 1.15, 1.15, 1.15)); }); const mu = max(.001, G.mund), au = max(.001, G.auf);
      im(lage(mund, 0, 1.345, .655, 0, 0, 0, mu, mu, mu)); im(lage(lachen, 0, 1.335, .625, .05, 0, 0, max(.001, min(1, au * 2) * G.aufB), au, au > .02 ? 1 : .001));
      raeder.forEach((r, i) => { const q = i % 2 ? 1 : -1; lage(r, q * 1.12, .4, i < 2 ? .58 : -.58, q * G.rad, q < 0 ? PI : 0, 0, .92, .92, .92); });
      rechnen(t);
    }
    haltung("steht", 0); tAlt = null; erst = true;
    return { gruppe, haltung, kopf: leib, band: stueck, blick(v) { blickSoll = v; }, sofort() { blickIst = blickSoll; erst = true; }, arme: biegsam };
  }

  // ---------- Darsteller der Filme ----------
  const D = { da: false }, tmp = V(), yaw = (x, z, zx, zz) => atan2(x - zx, z - zz), ERSTE = ["#f2483f", "#ff9a2e", "#ffd836", "#58c94a", "#3fc8e8", "#4a6cf0", VIOLETT];
  // Regenbogen aus sieben Streifen. Der violette füllt sich von links nach rechts (uVoll)
  function regenbogen() {
    const n = 64, p = [], c = [], q = [], ix = []; ERSTE.forEach((f, k) => { const C = farbe(f), a = p.length / 3; for (let i = 0; i <= n; i++) for (const j of [0, 1]) { const w = i / n * PI, r = 1 - (k + j) * .052; p.push(-cos(w) * r, sin(w) * r, 0); c.push(C.r, C.g, C.b); q.push(i / n, k + j); } for (let i = 0; i < n; i++) { const o = a + i * 2; ix.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("farb", new T.Float32BufferAttribute(c, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(q, 2)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { voll: { value: 0 }, glanz: { value: 0 }, zeit: W.stil.U.sZeit }, vertexShader: "attribute vec3 farb; varying vec3 f; varying vec2 u; void main() { f = farb; u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      fragmentShader: `varying vec3 f; varying vec2 u; uniform float voll, glanz, zeit; void main() { float lila = step( 5.999, u.y ), an = mix( 1., smoothstep( 0., .03, voll - u.x ), lila ), rand = smoothstep( 0., .5, u.y ) * smoothstep( 7., 6.5, u.y ), ende = smoothstep( 0., .1, u.x ) * smoothstep( 1., .9, u.x );
        vec3 c = mix( vec3( .9, .92, 1. ), f * 1.15, an ); c += lila * an * .6 * exp( - abs( voll - u.x ) * 26. ); c += glanz * ( .04 + .3 * pow( max( 0., sin( u.x * 9. - zeit * 3.2 ) ), 12. ) ); gl_FragColor = vec4( c, ( .28 + .62 * an ) * rand * ende );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.renderOrder = -1; m.frustumCulled = false; return m;
  }
  // Besiegte Gegner der Welten 2 bis 7 kommen zum Fest. Fehlt eine Welt, bleibt ihr Platz leer.
  const WELT = [() => import("./abenteuer-w2-bild.js?v=1"), () => import("./abenteuer-w3-bild.js?v=1"), () => import("./abenteuer-w4-bild.js?v=1"), () => import("./abenteuer-w5-bild.js?v=1"), () => import("./abenteuer-w6-bild.js?v=1"), () => import("./abenteuer-w7-bild.js?v=1")], freunde = []; let holt = false;
  async function freundeHolen() {
    if (holt) return; holt = true;
    for (let i = 0; i < 6; i++) { try {
      const nr = i + 2, [b, m] = await Promise.all([WELT[i](), modelle(T, "abenteuer-w" + nr)]); if (!Object.keys(m).length) continue;
      const Y = Object.create(X, { MW: { value: m, writable: true }, w8: { value: null, writable: true } }), f = b.bild(Y).boss(); f.nr = nr; f.ohne = () => { for (const n of ["band", "bogen", "farbe"]) if (f[n] && f[n].isObject3D) f[n].visible = false; if (typeof f.strick === "function") f.strick(true); else if (typeof f.stueck === "function") f.stueck(false); }; f.ohne(); f.ort = new T.Group(); f.ort.add(f.gruppe); f.ort.visible = false; f.gruppe.traverse((o) => { o.castShadow = false; }); freunde.push(f); if (D.da && X.buehne) X.buehne.add(f.ort); K.waermen(f.ort); await new Promise((ok) => setTimeout(ok, 60));
    } catch (x) { console.warn("Abenteuer, Gast", i + 2, x && x.message); } }
  }
  function aufstellen() {
    const B = X.buehne; if (!D.k) {
      D.k = boss(); D.band = band(); D.bogen = regenbogen(); D.rakete = netz("rakete") || new T.Mesh(new T.ConeGeometry(.2, 1.3, 10).translate(0, .65, 0), M.matt); D.arme = SPIEL.fangarm ? [0, 1].map(() => SPIEL.fangarm(X, { laenge: 5.4, dick: .36 })) : [];
      D.tisch = new T.Group(); if (MO.tisch) D.tisch.add(new T.Mesh(MO.tisch, W.dingFarbe)); if (MO.festtorte) { const q = new T.Mesh(MO.festtorte, W.dingFarbe); q.position.y = .87; q.scale.setScalar(.86); D.torte = q; D.tisch.add(q); } D.tisch.children.forEach((o) => { o.castShadow = o.receiveShadow = true; }); D.tisch.position.set(0, 0, 14.5);
      D.tag = SO.aussicht(new T.CylinderGeometry(76, 76, 168, 40, 1, true).translate(0, 40, 0), { oben: "#1c74dc", mitte: "#5cb8f0", horizont: "#d4f0fa", sonne: "#fff2c8", nah: "#6aa8d8", fern: "#b8dcf0", ort: [.5, .5] });
      D.meer = new T.Mesh(new T.PlaneGeometry(150, 150, 1, 1).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: { zeit: W.stil.U.sZeit }, vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }", fragmentShader: `varying vec3 p; uniform float zeit; void main() { vec2 q = p.xz * .9; float a = sin( q.x + sin( q.y * 1.3 + zeit ) * 1.4 ) * sin( q.y * 1.2 - zeit * 1.1 + sin( q.x * .8 ) ); float r = length( p.xz - vec2( 0., 2. ) ); vec3 f = mix( vec3( .03, .34, .58 ), vec3( .12, .66, .78 ), .5 + .5 * a ); f = mix( f, vec3( .95, 1., 1. ), smoothstep( .62, .9, a ) * .8 + smoothstep( 26., 16., r ) * .35 * ( .6 + .4 * a ) ); gl_FragColor = vec4( mix( f, vec3( .8, .93, .97 ), smoothstep( 34., 76., r ) * .8 ), .96 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); D.meer.renderOrder = 3; D.meer.frustumCulled = false;
    }
    if (!D.anja || D.anja.wer !== K.jagd()) { if (D.anja) B.remove(D.anja.gruppe); D.anja = K.verfolgerBauen(); if (X.handy) D.anja.gruppe.traverse((o) => { o.castShadow = false; }); }
    D.alle = [D.k.gruppe, D.band, D.bogen, D.rakete, D.tisch, D.tag, D.meer, D.anja.gruppe, ...D.arme.map((a) => a.mesh), ...freunde.map((f) => f.ort)]; for (const o of D.alle) { o.visible = false; B.add(o); } D.da = true; D.fern = false; for (const q of [D.anja, X.held, ...X.gaeste]) sparen(q.gruppe); D.k.blick(1); D.k.band.visible = true; D.k.gruppe.scale.setScalar(1); D.band.scale.setScalar(1); D.band.rotation.set(0, 0, 0);
  }
  function abbauen() { if (!D.da) return; D.da = D.fern = false; gruppenbild(false); for (const o of [...D.alle, ...freunde.map((f) => f.ort)]) { o.visible = false; X.buehne.remove(o); } if (X.insel && X.insel.extra) (X.insel.extra.unten = 1, X.insel.extra.ohne = -1); X.held.koerper && (X.held.koerper.position.y = 0); }
  // Totalen mit allen Gästen: Fellfiguren ab 9 m Abstand in der groben Fassung, die pelzSchatten für die Ferne mitbringt
  // Gruppenbild zum Schluss: Gras und Schlagschatten fallen weg, dafür passen alle ins Budget
  let gb = false; function gruppenbild(an) { if (an) { if (X.insel.gras) X.insel.gras.visible = false; for (const m of X.insel.streifen) m.castShadow = false; } if (an === gb) return; gb = an; if (D.torte) D.torte.geometry = an && MO["festtorte~fern"] || MO.festtorte; for (const g of [D.k.gruppe, D.tisch, X.held.gruppe]) g.traverse((o) => { if (!o.isMesh) return; if (an) { o.userData.warf = o.castShadow; o.castShadow = false; } else o.castShadow = o.userData.warf; }); }
  const wo = V(), sparen = (g) => g.traverse((m) => { if (!m.isSkinnedMesh || m.userData.w8fern) return; m.userData.w8fern = true; const vor = m.onBeforeRender; m.onBeforeRender = function (a, b, k, ...x) { vor.call(this, a, b, k, ...x); const q = m.geometry.userData.duenn; if (D.fern && q && wo.setFromMatrixPosition(m.matrixWorld).distanceTo(k.position) > 9) m.geometry.setDrawRange(q[0], q[1]); }; });
  const blubb = (n, x, y, z, dt, je = 16, weite = .4) => K.F.spur(n, "blase", { x, y, z }, dt, je, { farbe: ["#d8f8ff", "#ffffff"], weite, gross: 1.1 }), glitzer = (n, o, dt, je = 34) => K.F.spur(n, "glitzer", o, dt, je, { farbe: ["#d8a8ff", "#ffffff", "#ffd8ff"], weite: .5, gross: 1.4 });
  const pol = (a, b, u) => a + (b - a) * u, aus = (u) => 1 - (1 - u) ** 3;
  const AP = [[-.8, 13.3], [-2.7, 12.6], [-2.1, 11.6], [-3.9, 12.9]];   // Held, drei Gäste

  // ---------- Anfang: Violett sinkt ins Riff, zwei Arme klauen es ----------
  function anfang(f, dt, t, hoch) {
    D.fern = f > 11.1;
    const s = X.held, g = s.gruppe, w = hoch ? 1 : 0, k = D.k, kg = k.gruppe, b = D.band, L = [.5, .62, 13], [hx, hz] = AP[0], { weich: we } = X;
    // Stück Regenbogen: sinkt schaukelnd wie ein Blatt, liegt, wird gegriffen
    const sink = teil(f, 0, 3.9); b.visible = f < 6.75; if (f < 3.9) { const q = 1 - sink; b.position.set(L[0] + sin(f * 2.1) * 2.1 * q, L[1] + 8.6 * q ** 1.15, L[2] - 1.5 * q + cos(f * 1.6) * .8 * q); b.rotation.set(.25 * sin(f * 2) * q, .5 * sin(f * 1.3) * q, .75 * cos(f * 2.1) * q); glitzer("viol", b.position, dt); blubb("violb", b.position.x, b.position.y, b.position.z, dt, 9); }
    else if (f < 5.75) { b.position.set(L[0], L[1] + .07 * sin(t * 2.4), L[2]); b.rotation.set(0, .3 * sin(t * 1.4), .06 * sin(t * 2)); glitzer("viol", b.position, dt, 14); }
    // Held und Gäste schauen dem Glitzern nach
    X.gaeste.forEach((q, i) => { const [x, z] = AP[i + 1]; q.gruppe.visible = true; q.gruppe.position.set(x, 0, z); X.schau(q.gruppe, f < 6.8 ? b.position.x : kg.position.x, f < 6.8 ? b.position.z - .3 : kg.position.z, e(dt, 5)); X.haltung(q, f < 3.9 ? "steht" : f < 6.9 ? "klatschen" : f < 9.2 ? "schreck" : "steht", t + i * .5, teil(f, 6.9 + i * .1, 7.5 + i * .1)); });
    g.position.set(hx, 0, hz); if (f < 5.1) { X.schau(g, b.position.x, b.position.z, e(dt, 6)); X.haltung(s, f < 3.9 ? "steht" : "jubel", t, .8); }
    else if (f < 6.55) { X.schau(g, hx - 2, hz + .9, e(dt, 9)); X.haltung(s, "steht", t); if (s.hals && s.hals !== s.koerper) s.hals.rotation.y = .25 * sin((f - 5.1) * 7); }   // „Wer klopft da?“
    else if (f < 11) { X.schau(g, kg.position.x, kg.position.z, e(dt, 9)); X.haltung(s, f < 9.4 ? "schreck" : "steht", t, teil(f, 6.75, 7.3)); }
    else { const u = teil(f, 11.1, 13.2); if (f < 11.35) X.haltung(s, "jubel", t, .6); else { g.position.set(hx * (1 - u) - .3 * u, 0, hz - 6 * u * (1 + u * .3)); X.haltung(s, "lauf", t); X.schau(g, g.position.x + .05, g.position.z - 1, e(dt, 9)); blubb("lauf", g.position.x, .2, g.position.z + .2, dt, 12, .3); } }
    // Zwei Arme: der linke klopft auf die Schulter, der rechte greift zu
    if (D.arme.length) { const [A, C] = D.arme, a = aus(teil(f, 4.3, 4.8)) * (1 - we(teil(f, 5.15, 5.5))), c = aus(teil(f, 4.9, 5.55)) * (1 - we(teil(f, 5.95, 6.75)));
      A.mesh.visible = f > 4.25 && f < 5.55; if (A.mesh.visible) { const l = .3 + 4.5 * a, tipp = f > 4.75 && f < 5.15 ? max(0, sin((f - 4.75) * 31)) : 0; A.mesh.position.set(hx - 4.2, .25, hz + .75); A.mesh.rotation.y = .05; A.biegen((m) => { const u = m / l; return .95 - 1.1 * u - (.55 + .5 * (1 - tipp)) * u ** 5 + .07 * sin(t * 4 + u * 5); }, l); }
      C.mesh.visible = f > 4.9 && f < 6.8; if (C.mesh.visible) { const l = .3 + 4.35 * c; C.mesh.position.set(L[0] + 4.25, .3, L[2]); C.mesh.rotation.y = PI; const griff = teil(f, 5.45, 5.75), [x, y] = C.biegen((m) => { const u = m / l; return .55 - .78 * u + 2.9 * griff * max(0, u - .74) * 3.4 * (u > .74 ? 1 : 0) + .05 * sin(t * 5 + u * 6); }, l); if (f >= 5.75) { b.position.set(C.mesh.position.x - x - .05, C.mesh.position.y + y - .1, L[2]); b.rotation.z = (f - 5.75) * 1.4; glitzer("viol", b.position, dt); } }
    } else if (f > 5.75) b.position.x += dt * 6;
    // Krakina präsentiert sich und fährt davon
    kg.visible = f > 6.75; const WEG = X.insel.WEG;
    if (f < 9.3) { kg.position.set(2.3, 0, 11.9); kg.rotation.y = -.16; k.haltung(f < 7.9 ? "klatscht" : "sieg", t); }
    else { const u = we(teil(f, 9.3, 13.4)) * .62, q = u * (WEG.length - 2), n = floor(q), p0 = WEG[n], p1 = WEG[n + 1]; tmp.set(pol(p0.x, p1.x, q - n), 0, pol(p0.z, p1.z, q - n)); const nah = teil(f, 9.3, 10.1); tmp.x = pol(2.3, tmp.x, we(nah)); tmp.z = pol(11.9, tmp.z - 1.2 * nah, we(nah)); kg.position.copy(tmp); kg.rotation.y = K.winkel(kg.rotation.y, yaw(p0.x, p0.z, p1.x, p1.z), e(dt, 4)); k.haltung(f < 11 ? "sieg" : "fahrt", t); blubb("fahrt", kg.position.x, .35, kg.position.z + .9, dt, 30, .9); }
    if (kg.visible) glitzer("hals", k.band.getWorldPosition(tmp), dt, 12);
    X.einmal("spur", .2, () => ton.spur()); X.einmal("da", 3.9, () => { ton.ring(); K.F.ring({ x: L[0], y: .08, z: L[2] }, { farbe: "#c88aff", von: .3, bis: 1.7, dauer: .7 }); K.F.stoss("blase", { x: L[0], y: .2, z: L[2] }, { zahl: 14, farbe: "#e8fbff", weite: .5 }); });
    X.einmal("klopf", 4.8, () => ton.schubs()); X.einmal("klau", 5.75, () => { ton.ducken(); K.F.ruck(.2); }); X.einmal("auf", 6.8, () => { ton.anja(); for (const q of [0, 1]) K.F.ring({ x: 2.3, y: .1 + q * .02, z: 11.9 }, { farbe: "#b87aff", von: 1, bis: 4 + q * 1.6, dauer: .9 + q * .3 }); K.F.stoss("stern", { x: 2.3, y: 2.4, z: 12.6 }, { farbe: ["#d8a8ff", "#fff0ff"], zahl: 18, kraft: 1.3 }); }); X.einmal("weg", 9.35, () => { ton.abflug(); K.F.ruck(.25); }); X.einmal("mut", 11.1, () => ton.booster());
    const bx = b.position.x, by = b.position.y, bz = b.position.z, KX = kg.position.x, KZ = kg.position.z;
    X.einstellung([
      [2.3, [-3.5, 8.5, 27], [-1.5, 4.6, 21.5 + w], [0, 4.5, 7], [bx * .5, by * .75, 11], 52, 48],                 // Totale: etwas Violettes sinkt herab
      [4.3, [-1.6, 1.1, 18.8 + w], [-1, 1.3, 18.2 + w], [-.2, max(1.1, by * .7), 13], [-.15, 1.05, 13], 50, 46],   // es landet vor den Füßen
      [6.75, [-.3, 1.6, 18.9 + w], [-.2, 1.5, 18.4 + w], [-.25, 1.1, 13.2], [-.15, 1.1, 13.1], 50, 47],              // ein Arm klopft links, einer klaut rechts
      [9.3, [1.5, .8, 19 + w], [1.9, 1.2, 18.5 + w], [2.2, 1.55, 11.9], [2.3, 1.75, 11.9], 50, 44],           // Auftritt Krakina, Kette um
      [11.1, [2.2, 2, 20.6 + w], [1.6, 2.7, 20.4 + w], [KX * .7 - .1, 1.3, max(5, KZ)], [KX * .9 - .1, .9, max(4, KZ)], 52, 48],   // über die Schulter: sie fährt winkend davon
      [13.4, [-.5, 2, 17 + w], hoch ? [0, 20, 22] : [0, 17, 24], [g.position.x, 1, g.position.z], [0, 0, 2], 50, 46],   // hinterher
    ], t);
  }

  // ---------- Schluss der ganzen Geschichte ----------
  const PLATZ = [[-6.1, 11.3], [-3.75, 10.5], [-1.3, 10.1], [1.25, 10.1], [3.7, 10.5], [6.1, 11.3]], FOTO = [[-4.8, 9.9, .6], [-3.3, 12.9], [-2.1, 8.7], [2.1, 8.7], [3.35, 12.9], [4.8, 9.8, .6]];
  function schluss(f, dt, t, hoch) {
    const s = X.held, g = s.gruppe, w = hoch ? 1 : 0, k = D.k, kg = k.gruppe, b = D.band, [bx, bz] = BAD, { weich: we } = X, oben = f >= 4.3, R = 11.6, RM = [0, .5, -19];
    if (X.insel.extra) { X.insel.extra.unten = oben ? 0 : 1; X.insel.extra.ohne = 2; } k.band.visible = false; D.tag.visible = oben; D.bogen.visible = oben; D.tisch.visible = false; D.bogen.position.set(...RM); D.bogen.scale.setScalar(R); const voll = teil(f, 5.3, 6.7); D.bogen.material.uniforms.voll.value = voll * 1.05; D.bogen.material.uniforms.glanz.value = teil(f, 6.6, 7);
    D.fern = oben; gruppenbild(f > 13.3); if (!oben) {                                          // verknotet im Palasthof, ein Kitzeln löst den Knoten
      const auf = f > 2.05; X.gaeste.forEach((q) => { q.gruppe.visible = false; }); D.anja.gruppe.visible = false; kg.visible = true; kg.position.set(bx, 0, bz + .2); kg.rotation.y = -.2; k.haltung(auf ? f < 3 ? "kitzel" : "sieg" : f > 1.15 ? "kitzel" : "verknotet", t, 1); if (!auf && f > 1.15) k.haltung("verknotet", t, 1);
      const hx = bx - 1.25, hz = bz + 2.75, an = we(teil(f, .2, 1)); g.position.set(hx - .5 * (1 - an), 0, hz + 1.6 * (1 - an)); X.schau(g, bx, bz + .2, f < .1 ? 1 : e(dt, 8)); X.haltung(s, an < 1 ? "lauf" : auf ? "jubel" : "klatschen", t * (auf ? 1 : 1.6), .8); if (an >= 1 && !auf) g.position.x = hx + .05 * sin(t * 20);
      b.visible = true; const u = teil(f, 2.05, 4.3); if (!auf) { b.position.set(bx + .05, 1.2 + .03 * sin(t * 9), bz + 1.25); b.rotation.set(-.2, 0, .3 * sin(t * 2)); b.scale.setScalar(.85); } else { b.position.set(bx + sin(u * 11) * 1.1 * u, 1.3 + 7.2 * u ** 1.5, bz + 1.1 + cos(u * 11) * .9 * u); b.rotation.set(0, u * 14, .3 * sin(u * 9)); b.scale.setScalar(.85 + .5 * u); blubb("auf", b.position.x, b.position.y - .3, b.position.z, dt, 20, .5); } glitzer("viol", b.position, dt, auf ? 50 : 20);
      X.einmal("kitzel", 1.15, () => { ton.schubs(); }); X.einmal("los", 2.05, () => { ton.sprung(); K.F.ruck(.35); K.F.stoss("stern", b.position, { farbe: ["#d8a8ff", "#ffffff"], zahl: 20, kraft: 1.5 }); K.F.stoss("blase", b.position, { zahl: 12, farbe: "#e8fbff", weite: 1.3, kraft: 1.6 }); K.F.ring({ x: bx, y: 1.2, z: bz + 1.2 }, { farbe: "#d8a8ff", von: .4, bis: 3, dauer: .6, stehend: true }); });
    } else {
      X.einmal("oben", 4.3, () => { X.blitz(.9); ton.knall(); ton.rekord(); K.F.leeren(); });
      // Die Insel taucht auf: der Wasserspiegel sinkt, es tropft vom Rand
      D.meer.visible = true; const m = teil(f, 4.3, 6.1); D.meer.position.y = pol(4.2, -4.2, we(m)) + .08 * sin(t * 1.6); if (f < 6.4) for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28; K.F.stoss("tropfen", { x: sin(a) * 8.9, y: -.3, z: 2.1 + cos(a) * 19 }, { farbe: ["#ffffff", "#a8ecff"], zahl: 2, kraft: .7, gross: 2.6 }); }
      // Violett fliegt den Bogen entlang
      b.visible = f < 6.75; if (b.visible) { const a = voll * PI, q = we(teil(f, 4.3, 5.1)); tmp.set(RM[0] - cos(a) * R * .66, RM[1] + sin(a) * R * .66, RM[2] + .5); b.position.set(pol(3, tmp.x, q), pol(5, tmp.y, q) + sin(q * PI) * 3, pol(-9, tmp.z, q)); b.rotation.set(0, 0, PI / 2 - a); b.scale.setScalar(2.2); K.F.spur("flug", "glitzer", b.position, dt, 60, { farbe: ["#d8a8ff", "#ffffff"], weite: 1, gross: 4.2 }); }
      X.einmal("ganz", 6.7, () => { ton.ring(); K.F.ruck(.2); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; K.F.stoss("stern", { x: RM[0] - cos(a) * R * .85, y: RM[1] + sin(a) * R * .85, z: RM[2] + 1 }, { farbe: [ERSTE[i % 7], "#ffffff"], zahl: 6, gross: 4, kraft: 2 }); } });
      // Festgesellschaft
      kg.visible = true; if (f < 13.3) { kg.position.set(-3.15, 0, 13.7); kg.rotation.y = .5; } else { kg.position.set(0, .12, 11.2); kg.rotation.y = 0; } const A = D.anja, a = A.gruppe; a.visible = true; const gab = teil(f, 12.1, 12.75);
      for (let i = 0; i < freunde.length; i++) { const q = freunde[i], [x, z, y = 0] = (f < 13.3 ? PLATZ : FOTO)[q.nr - 2]; q.ort.visible = f >= 7.1; if (q.ort.parent !== X.buehne) X.buehne.add(q.ort); q.ort.position.set(x, y + X.insel.hoehe(x, z) + .1 * abs(sin(t * 4 + i)), z); q.ort.scale.setScalar(.8); q.ort.rotation.y = x * -.05; if (q.ort.visible) { q.haltung((f * .5 + i * .37) % 1 < .5 ? "sieg" : "klatscht", t + i * .4, 1); q.ohne(); } }
      const reihe = f >= 7.1 && f < 11.3 && freunde.length > 0; kg.visible = a.visible = D.tisch.visible = !reihe;
      const P = f < 13.3 ? [[.55, 13.1], [1.9, 12.9], [-.75, 12.95], [3, 13.9]] : [[.05, 15.85], [1.35, 15.5], [-1.25, 15.6], [2.5, 14.6]];
      [s, ...X.gaeste].forEach((q, i) => { const [x, z] = P[i]; q.gruppe.visible = !reihe; q.gruppe.position.set(x, 0, z); q.gruppe.rotation.y = f < 11.3 || f > 13.3 ? PI + x * .08 : yaw(x, z, -.9, 15.3); X.haltung(q, i % 2 ? "klatschen" : "jubel", t + i * .45, .8); });
      // Anja stellt die Rakete weg: Krakina hat noch Platz im Schatz
      const Rk = D.rakete; if (f < 13.3) { a.position.set(-.85, 0, 15); a.rotation.y = yaw(-.85, 15, -3.15, 14); X.haltung(A, f < 12.75 ? "hebt" : f < 13.3 ? "winkt" : "jubel", t); } else { a.position.set(2.75, 0, 15.75); a.rotation.y = PI + .25; X.haltung(A, "klatschen", t); }
      Rk.visible = f > 7 && !reihe; Rk.scale.setScalar(.85); if (gab < 1) { const q = we(gab), y0 = 1.72 + .05 * sin(t * 5); Rk.position.set(pol(-1, -1.95, q), pol(y0, .8, q) + sin(q * PI) * .9, pol(15.1, 13.75, q)); Rk.rotation.set(0, q * 6.5, pol(0, -.3, q)); } else if (f < 13.3) { Rk.position.set(-1.95, .8, 13.75); Rk.rotation.set(0, .3, -.3); } else { Rk.position.set(1.2, .95, 11.3); Rk.rotation.set(0, .3, -.3); }
      k.haltung(f > 11.4 && f < 12.2 ? "holt" : f > 12.7 && f < 13.6 ? "klatscht" : f < 11.4 ? "klatscht" : "sieg", t, teil(f, 11.5, 12)); X.einmal("weg", 12.75, () => { ton.stern && ton.stern(6); K.F.stoss("stern", { x: -1.95, y: 1.5, z: 14 }, { farbe: ["#ffd23c", "#fff0a8"], zahl: 14 }); }); X.einmal("foto", 13.3, () => { ton.rekord(); K.F.ruck(.15); }); X.einmal("glanz", 14.7, () => { for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; K.F.stoss("stern", { x: RM[0] - cos(a) * R * .85, y: RM[1] + sin(a) * R * .85, z: RM[2] + 1 }, { farbe: [ERSTE[i % 7], "#ffffff"], zahl: 3, gross: 4.8, kraft: 1.6 }); } });
      if (f > 7.1) X.feuerwerk(dt, f > 13.3 ? .2 : .5); if (f > 13.3) K.F.spur("torte", "funke", { x: 0, y: 2.1, z: 14.5 }, dt, 10, { farbe: "#ffe08a", weite: .25, richtung: { x: 0, y: .8, z: 0 } });
    }
    const by = b.position.y;
    X.einstellung([
      [2.05, [bx + .5, 1.6, bz + 9.2 + w], [bx + .2, 1.5, bz + 8.3 + w], [bx - .5, 1.45, bz + .8], [bx - .5, 1.45, bz + .8], 51, 49],                // verknotet, der Held kitzelt
      [4.3, [bx + .5, 1.5, bz + 8 + w], [bx + .2, 1.3, bz + 7.8 + w], [bx - .6, max(1.5, min(3.9, by * .75)), bz + .8], [bx - .5, max(1.5, min(3.9, by * .85)), bz + .8], 51, 55],     // Violett steigt auf, alle sehen hinterher
      [7.1, [0, 7, 40], [0, 9, 35], [0, 4.6, -4], [0, 3.6, -4], 52, 48],                                                                            // die Insel taucht auf, der Bogen wird ganz
      freunde.length ? [11.3, [-4.1, 1.9, 18.2 + w], [4.1, 1.9, 18.2 + w], [-5.7, 1.35, 10.6], [5.7, 1.35, 10.6], 47] : [11.3, [2.6, 1.3, 19.6 + w], [.2, 1.7, 21 + w], [1.3, 1.3, 13], [-.6, 1.4, 13.4], 48, 50],                                                       // vorbei an allen Gegnern
      [13.3, [-.9, 1.7, 21.8 + w], [-1.2, 1.6, 21.1 + w], [-2, 1.5, 14.4], [-2.1, 1.45, 14.3], 48, 45],                                                    // die Rakete kommt in den Schatz
      [16, [0, 2.5, 24.4 + w], [0, 11, 36.5 + w], [0, 1.8, 13.6], [0, 3.7, -2], 50, 49],                                                                    // alle aufs Bild, darüber der Regenbogen
    ], t);
  }
  const darsteller = () => D.da ? [[D.k.gruppe, 2, 1.5], [D.anja.gruppe, 1.3, 1], [D.tisch, 1.7, 1], ...freunde.map((f) => [f.ort, 1.9, 1.3])] : [];

  return {
    boss,
    darsteller, weg: abbauen,
    filme: {
      anfang: { dauer: 13.4, start: aufstellen, bild(f, dt, t, hoch) { anfang(f, dt, t, hoch); }, ende: abbauen },
      schluss: { dauer: 16, start() { aufstellen(); freundeHolen(); }, bild: schluss, ende: abbauen },
    },
  };
}

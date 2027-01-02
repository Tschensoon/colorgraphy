// Abenteuer, Welt 5: Karteninsel, Filme und Endgegnerin Eulalia Flüster. Aufbau in studio/ab-AUFTRAG.md, Modelle aus studio/quellen/ab5/laternenfest.py
const LAMPE = { laterne_an: [[.52, 1.95, 0, 1.5]], tor5: [[-1.72, 1.7, 0, 1.3], [1.72, 1.7, 0, 1.3], [0, 3.2, .2, 1.3], [-.5, 2.4, .1, 1.1], [.5, 2.4, .1, 1.1]], pilzhaus: [[0, 1.1, 1.1, 1.4]], bude5: [[-.5, 1.8, .8, 1.5], [.5, 1.8, .8, 1.5]], mond5: [[-.4, 1.8, .3, 3]], gaense5: [[1.9, .8, 0, .9], [-.2, 1.2, 0, 1]], fachhaus: [[0, 1.5, 1.3, 2]], baumA: [[0, 1.4, .8, 1.1]], baumB: [[0, 1.5, .8, 1.1]], baumC: [[0, 1.3, .8, 1.1]], girlande: [[-1.2, 2, 0, 1.2], [0, 1.8, 0, 1.2], [1.2, 2, 0, 1.2]], pilze: [[0, .5, 0, 1]], eulenbaum: [[0, 2.1, .9, 1.5]] };
const GIRLANDEN = [[0, 11.7, 1.1, 0], [-3.1, 14.5, .95, Math.PI / 2], [3.1, 14.5, .95, Math.PI / 2]];   // um den Festplatz, eigene Netze, weil sie im Film ausgehen
const STAND = { hell: 1, karte: null, licht: null };   // hell: 1 alle Laternen an, 0 aus (Film)
let STELLEN = [];   // alles Leuchtende der Insel: [x, y, z, Größe, Farbe], für Lichtschein und Lichtflecken am Boden
const scheinFarbe = { mond5: "#ffd860", pilze: "#7ad8ff", eulenbaum: "#8aff6a", baumC: "#ff9ad0", baumB: "#8ae0ff" };
export const PLAN = {
  orte: [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.3, -5.6], [1.6, -8.05]], start: [0, 12.4], bad: [3.1, -11.6], becken: false,
  lage: [[], [2.2, -.6], [-2.2, -.5], [1.8, -.5], [-1.7, -.9], [1.5, -2.7]],
  pflanzen({ setze, umriss, wegAn, MITTE, BR, BACH, nah, z01, dinge, handy }) {
    const { sin, cos, PI, hypot, atan2 } = Math;
    setze("fachhaus", -5.3, -12.8, 1.05, .42, { r: 2.4 }); setze("fachhaus", 6.6, 9.4, .8, -.55, { r: 1.8 }); setze("tor5", -3.0, 6.6, .84, .12, { y: 0, r: 0 }); setze("pilzhaus", 5, 4.2, .92, -.25, { r: 1.3 }); setze("bude5", -5.1, 1.2, .86, .5, { r: 1.3 });
    setze("mond5", 4.9, -2.9, .84, -.22, { r: 1.1 }); setze("gaense5", -4.5, -6.7, .86, .15, { y: .02, r: 1.3 }); setze("eulenbaum", 4.3, -15, 1.05, -.1, { r: 2 });
    setze("bruecke", BR.x, BR.z, .97, atan2(-BR.tz, BR.tx), { y: 0, r: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0, r: 0 });
    for (const [n, x, z, s, r] of [["baumA", -6.3, 9.6, 1.1, 0], ["baumC", -7.1, 5, 1.05, 1], ["baumB", -6.2, -2.8, 1, 2], ["baumA", 7, -.4, 1.05, 3], ["baumC", 7, -6.9, 1.15, 1], ["baumA", -2, -13.9, 1.05, 1], ["baumB", -7.9, -9.6, 1.2, 4], ["baumB", 7.3, 13.4, 1.25, 1], ["baumC", -7.5, 13.6, 1.2, 2], ["baumA", 7.6, -11.2, 1.1, 2], ["baumB", 7.9, 5.9, .9, 2], ["baumA", -5.5, 18.6, 1.15, 3], ["baumC", 5.6, 18.8, 1.15, 4], ["baumC", -7.9, -15, 1, 0]]) setze(n, x, z, s, r, { tief: .06, r: 1.1 * s });
    for (let i = 0; i < 40; i++) { const w = i / 40 * PI * 2 + .05, r = umriss(w) * (.93 + .03 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || nah(BACH, x, z)[0] < 1.1 || z > 17 && Math.abs(x) < 5) continue; setze(["buschB", "buschA", "felsN", "buschA", "pilze"][i % 5], x, z, .8 + .35 * z01(), i * 1.9, { tief: .08, r: .8 }); }
    for (const [n, x, z, s] of [["buschB", -3.9, 4, .7], ["buschA", 4.4, 7, .8], ["pilze", 5.2, -5.3, .85], ["buschA", -4.3, -8.6, .8], ["felsN", -4.7, -3.9, .9], ["felsN", -2.6, -2.7, .55], ["felsN", 1.8, 2.2, .5], ["felsN", 5.4, 2, .6], ["pilze", -3.4, -10.2, .8], ["buschB", -.9, 4.9, .6], ["pilze", .4, -5.2, .6], ["felsN", -5.4, -5, 1], ["buschB", -6.4, -4.2, .9], ["buschB", .7, -12.9, .6], ["pilze", -6.6, 3.2, .8], ["pilze", 3.4, 7.6, .55]]) setze(n, x, z, s, x * 2, { tief: .04, r: .8 * s });
    for (const [x, z, r] of [[-.2, 9.5, 2.6], [.4, 6, .3], [-.9, 3.3, 2.9], [-1.5, -3.4, .2], [1.2, -4.7, 3.3], [-.7, -8.2, .1], [-1.3, -12.6, .2]]) setze("laterne_an", x, z, .78, r, { r: .3 });
    for (let i = 0; i < (handy ? 22 : 32); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13; z = -13 + z01() * 25; } while (v++ < 30 && (wegAn(x, z) < .25 || nah(BACH, x, z)[0] < 1 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .35))); setze("glockenblumen", x, z, .9 + z01() * .5, z01() * 6, { r: .3 }); }
    STELLEN = []; for (const d of [...dinge, ...GIRLANDEN.map(([x, z, s, ry]) => ({ n: "girlande", x, y: 0, z, s, ry }))]) for (const [x, y, z, r] of LAMPE[d.n] || []) { const c = cos(d.ry), s = sin(d.ry); STELLEN.push([d.x + (x * c + z * s) * d.s, d.y + y * d.s, d.z + (z * c - x * s) * d.s, r * d.s, scheinFarbe[d.n] || "#ffb04a"]); }
  },
  fern: [{ n: "ferninsel5", x: -6.2, y: -4.2, z: -27, s: 1.5, ry: .3, rx: 0 }, { n: "ferninsel5", x: 5.6, y: -5.4, z: -29.5, s: 1.7, ry: -.5, rx: 0 }],
  boden: { grund: "#35806e", flecken: ["#4aa67e", "#2c6a80", "#62b882", "#3a6f92"], huegel: "#78cc92", halme: ["rgba(130,224,190,.34)", "rgba(20,50,104,.34)", "rgba(90,190,170,.34)", "rgba(190,240,190,.22)"], weg: ["#233a6a", "#6a4470", "#b8785e", "#d8966e", "#f0b47a"], platten: ["#d89c78", "#c88a88", "#f0c490", "#b88098"], bach: ["#1c3f6a", "#5a5088", "#9a88b8", "#4a5a98"], blueten: ["#ffe9a0", "#9ae8ff", "#ffb0e0", "#ffffff"], schatten: "#2a3a78" },
  malen(g, { px, pz, m, wegAn }) {                        // warme Lichtseen unter allem, was leuchtet
    g.save(); for (const [x, , z, r, f] of STELLEN) { const R = (1.15 + r * .75) * m, q = g.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), R); q.addColorStop(0, f + "b0"); q.addColorStop(.4, f + "58"); q.addColorStop(1, f + "00"); g.globalCompositeOperation = "soft-light"; g.fillStyle = q; g.fillRect(px(x) - R, pz(z) - R, 2 * R, 2 * R); g.globalCompositeOperation = "screen"; g.globalAlpha = .5; g.fillRect(px(x) - R, pz(z) - R, 2 * R, 2 * R); g.globalAlpha = 1; } g.restore();
  },
  ton: [1.3, 1.22, 1.3], gras: { unten: "#1f5a78", oben: "#6ad0a0" },
  wasser: ["#123a9a", "#3a8ae0", "#8ac8f8"], meer: ["#232a78", "#4a48a8", "#b07ac0", "#6a58b0"], bausch: ["#2c2c86", "#5a50b4", "#e0a0cc", "#5a58c0", "#ffc8c0"],
  klippe: ["#3a9a80", "#2a6a78", "#5a3a68", "#b07088", "#9a5a80", "#6a4490", "#8a68b0", "#5a48a0", "#6a60b8", "#4a4aa0", "#3a3a98"],
  himmel: { oben: "#1a2068", mitte: "#5a48b0", horizont: "#ff9e8a", sonne: "#fff0b8", nah: "#3a3a90", fern: "#9a70b8", ort: [.22, .3], nacht: 1, wolken: .55, gross: .06 },
  stimmung: { farbe: "#f0eaff", saett: 1.08, kontrast: 1.06, glanz: .4, licht: 1.25, himmel: .78 },
  dazu({ B, T, U, handy, MITTE }) {                        // Lichtschein und Glühwürmchen in einem Aufruf
    const n = STELLEN.length, k = handy ? 26 : 44, ges = n + k, g = new T.InstancedBufferGeometry(), o = new Float32Array(ges * 4), f = new Float32Array(ges * 3), p = new Float32Array(ges), C = new T.Color();
    g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    STELLEN.forEach(([x, y, z, r, c], i) => { o.set([x, y, z, r * 1.05], i * 4); C.set(c).toArray(f, i * 3); p[i] = -1; });
    for (let i = 0; i < k; i++) { const w = i * 2.4, r = 1.5 + 5.5 * ((i * .618) % 1), nah = i < k * .4; o.set(nah ? [4.9 + Math.sin(w) * 1.9 * ((i * .37) % 1 + .3), .7 + (i * .29) % 1 * 2, 4.4 + Math.cos(w) * 1.7, .13] : [Math.sin(w) * r, .5 + (i * .41) % 1 * 1.5, MITTE + Math.cos(w) * r * 2, .12], (n + i) * 4); C.set(i % 3 ? "#d8ff6a" : "#ffe27a").toArray(f, (n + i) * 3); p[n + i] = i * 1.7; }
    g.setAttribute("o", new T.InstancedBufferAttribute(o, 4)); g.setAttribute("f", new T.InstancedBufferAttribute(f, 3)); g.setAttribute("p", new T.InstancedBufferAttribute(p, 1)); g.instanceCount = ges;
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { zeit: U.sZeit, hell: { value: 1 } },
      vertexShader: `attribute vec4 o; attribute vec3 f; attribute float p; uniform float zeit, hell; varying vec2 q; varying vec3 c; void main() { q = position.xy; float w = step( 0., p ); vec3 m = o.xyz; m += w * vec3( sin( zeit * .6 + p ) * .6, sin( zeit * .9 + p * 2. ) * .3, cos( zeit * .5 + p * 1.3 ) * .6 );
        float an = mix( hell * ( .62 + .05 * sin( zeit * 3. + o.x * 5. ) ), smoothstep( -.3, .6, sin( zeit * 1.6 + p * 3. ) ) * 1.3, w ); vec4 v = modelViewMatrix * vec4( m, 1. ); an *= mix( smoothstep( 2., 7., -v.z ), 1., w ); c = f * an; v.xy += position.xy * o.w; v.z += .25 * ( 1. - w ); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec2 q; varying vec3 c; void main() { float r = length( q ), a = exp( -r * r * 4.5 ) - .011; if ( a <= 0. ) discard; gl_FragColor = vec4( c * a + c * .6 * exp( -r * r * 40. ), 1. );
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 4; B.add(m);
    // Abendlicht: die Karte rechnet mit dem Tageslicht „park“, hier wird es kurz vor dem Zeichnen auf Mondlicht gestellt (der Prüfstein ist die Matrix-Runde des Renderers)
    const S = B, licht = new T.Object3D(); let sonne = null, himmel = null; licht.updateMatrixWorld = (...a) => { T.Object3D.prototype.updateMatrixWorld.apply(licht, a); let w = S; while (w.parent) { if (!w.visible) return; w = w.parent; } if (!sonne || sonne.parent !== w) { sonne = himmel = null; w.children.forEach((q) => { if (q.isDirectionalLight && q.castShadow) sonne ||= q; if (q.isHemisphereLight) himmel ||= q; }); } if (!sonne || !himmel) return;
      const h = .4 + .6 * STAND.hell; sonne.color.set("#d2bcff"); sonne.intensity = 1.25 * h; himmel.color.set("#a4aeff"); himmel.groundColor.set("#a0609a"); himmel.intensity = .78 * h; U.sSchatten.value.set("#5650b0"); }; B.add(licht);
    return { schritt(dt, t, film) { m.material.uniforms.hell.value = STAND.hell; if (!film && STAND.karte) STAND.karte(dt, t); } };
  },
};
export function bild(X) {
  const { T, M, K, W, V, weich, handy } = X, { sin, cos, PI, min, max, abs, exp } = Math;

  // ---------- Eulalia: schwebendes Kissennest (Gruppe auf dem Boden, Fahrt nach -z) ----------
  function boss() {
    const MW = X.MW || {}, gruppe = new T.Group(), schweb = new T.Group(), sitz = new T.Group(), leib = new T.Group(), hals = new T.Group(), muetze = new T.Group(), lider = new T.Group(), mund = new T.Object3D(), fl = [new T.Group(), new T.Group()];
    const netz = (n, in_, schatten) => { const m = new T.Mesh(MW[n] || X.form("w5-" + n, () => new T.SphereGeometry(.4, 12, 9).translate(0, .4, 0)), MW[n] ? W.dingFarbe : M.matt); m.castShadow = schatten; m.receiveShadow = true; in_.add(m); return m; };
    gruppe.add(schweb); schweb.scale.setScalar(.84); netz("eule_nest", schweb, true); schweb.add(sitz); sitz.position.y = .84; sitz.add(leib); netz("eule_koerper", leib, true); leib.add(hals); hals.position.y = 1.34; netz("eule_kopf", hals, !handy);
    hals.add(muetze, lider, mund); muetze.position.set(.25, 1.41, -.16); netz("eule_muetze", muetze, false); lider.position.set(0, .48, .52); netz("eule_lider", lider, false); mund.position.set(0, .3, .85);
    fl.forEach((g, i) => { g.position.set(i ? .66 : -.66, 1.16, .02); leib.add(g); netz("eule_fluegel", g, !handy).scale.x = i ? 1 : -1; });
    const band = X.regenstueck(5); band.castShadow = false; sitz.add(band); band.position.set(0, .36, 1); band.rotation.x = -.16;
    // Gelenke: [Blick (0 nach vorn, 1 nach hinten zum Spieler), Nicken Leib, Hub, Dehnung, Kopf nicken, Kopf drehen, Kopf neigen, Flügel rechts ab/vor, links ab/vor, Augen offen]
    const w = [1, 0, 0, 0, 0, 0, 0, .1, 0, .1, 0, .6], v = w.map(() => 0); let alt = 0, kreisel = 0, art0 = "", seit = 0, q = V(), r = V(), rich = V(); const qu = new T.Quaternion();
    function haltung(art, t, s = 1) {
      let dt = t - alt; alt = t; if (!(dt > 0 && dt < .2)) dt = dt > .2 || dt < 0 ? .016 : 0; if (art !== art0) { art0 = art; seit = 0; } seit += dt; const F = K.F;
      const a = sin(t * 2.1), fl2 = sin(t * 8.5); let ziel = [1, 0, 0, a * .012, 0, .1 * sin(t * .7), .04 * sin(t * .9), .12 + .04 * a, 0, .12 + .04 * a, 0, .55], hart = 90, zitter = 0;
      if (art === "fahrt") ziel = [0, .08, 0, a * .012, 0, PI + .12 * sin(t * .8), .05 * a, .16, 0, .16, 0, .6];   // Leib nach vorn, Kopf ganz herumgedreht
      else if (art === "holt") { const u = weich(seit / .5); ziel = [1, -.2 * u, .04, .1 * u, -.3 * u, 0, 0, .5 * u + .15, -.5 * u, .5 * u + .15, -.5 * u, .95]; zitter = .012 * u; }
      else if (art === "wirft") { const u = min(1, seit / .22); ziel = [1, .3 * u, 0, -.05, .1, 0, 0, 1.35, 1.25 * u, 1.35, 1.25 * u, .8]; hart = 260; }
      else if (art === "pustet") { ziel = [1, .3, 0, -.06 + .03 * sin(t * 22), .12, .25 * sin(t * 2.4), 0, .75, -.7, .75, -.7, .35]; hart = 200; }
      else if (art === "staunt") { const u = weich(seit / .3); ziel = [1, -.06, 0, .05 * u, -.12 * u, .06 * a, .06, .35 * u, .2, .35 * u, .2, 1.05]; hart = 200; }
      else if (art === "schlaeft") ziel = [1, .1 + .015 * sin(t * 1.4), 0, .03 * sin(t * 1.4), .22, .1, .22, .1, .05, .1, .05, 0];
      else if (art === "sand" || art === "streut") { ziel = [1, .1, .05, 0, .12, .3 * sin(t * 3), .1, 1.9 + .5 * sin(t * 9), .9, .25, 0, .45]; }
      else if (art === "treffer") { ziel = [1, -.12, .12 * abs(sin(t * 9)), .05, -.12, 0, 0, 2 + fl2 * .5, 0, 2 - fl2 * .5, 0, 1.15]; kreisel += dt * 11 * max(0, 1 - seit / 1.6); hart = 240; }
      else if (art === "geblendet") { ziel = [1, -.16, 0, -.03, .1, .14 * sin(t * 9), 0, 1.75, 2.15, 1.75, 2.15, 0]; hart = 200; }
      else if (art === "benommen") ziel = [1, .05 * sin(t * 2.3), 0, -.04, .12 * cos(t * 2.3), .2 * sin(t * 2.3), .22 * cos(t * 2.3), .5, .2, .5, .2, .28];
      else if (art === "gaehnt") { const u = sin(min(1, seit / 1.6) * PI); ziel = [1, -.1 * u, 0, .08 * u, -.35 * u, 0, .08, .2, 0, .5 + 1.5 * u, 1.3 * u, .5 - .5 * u]; }
      else if (art === "sieg") ziel = [1, 0, .1 * abs(sin(t * 6)), .03 * sin(t * 12), -.05, .1 * sin(t * 3), .12 * sin(t * 3), 2.45 + .35 * sin(t * 11), .15, .3 + .1 * a, 0, .82];
      else if (art === "klatscht") { const u = abs(sin(t * 7.5)); ziel = [1, 0, .05 * u, .02, 0, 0, .08 * sin(t * 3.7), .55 + .3 * u, 1.35, .55 + .3 * u, 1.35, .8]; hart = 260; }
      const n = dt > 0 ? Math.ceil(dt / .012) : 0; for (let k = 0; k < n; k++) for (let i = 0; i < 12; i++) { v[i] += ((ziel[i] - w[i]) * hart - v[i] * 1.5 * Math.sqrt(hart)) * dt / n; w[i] += v[i] * dt / n; }
      if (art !== "treffer") { const rest = ((kreisel + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; kreisel = rest * exp(-dt * 7); }
      sitz.rotation.y = PI * (1 - w[0]) + kreisel; leib.rotation.x = w[1]; leib.position.y = w[2]; leib.scale.set(1 + w[3] * .9, 1 - w[3] * .5 + .0001, 1 + w[3] * .9);
      // Lidschlag alle paar Sekunden
      const bl = t % 3.7, zu = art === "treffer" || art === "geblendet" ? 0 : bl < .16 ? sin(bl / .16 * PI) : 0, auf = max(0, w[11] * (1 - zu)); lider.rotation.x = -min(1.75, 1.95 * auf);
      hals.rotation.set(w[4], w[5], w[6]); fl.forEach((g, i) => g.rotation.set(-(i ? w[8] : w[10]), 0, (i ? 1 : -1) * (i ? w[7] : w[9]), "YXZ"));
      muetze.rotation.z = .1 * sin(t * 2.3) - w[6] * .9 + (art === "treffer" ? .9 : 0) * max(0, 1 - seit / 1.6); muetze.rotation.x = .1 * sin(t * 1.9 + 1) - w[1] * .8 - v[1] * .05; muetze.rotation.y = -v[5] * .06;
      schweb.position.set(zitter * sin(t * 70), .2 + .07 * sin(t * 1.7), 0); schweb.rotation.set(.025 * sin(t * 1.3), 0, .035 * sin(t * 1.1) + (art === "treffer" ? .16 * sin(t * 8) * max(0, 1 - seit / 1.6) : 0));
      if (!dt || !gruppe.parent || !gruppe.visible) return; const o = { x: 0, y: 0, z: 0 };
      if (band.visible) { band.getWorldPosition(q); o.x = q.x; o.y = q.y + .3; o.z = q.z; F.spur("w5-band", "glitzer", o, dt, 7, { farbe: ["#c8ff9a", "#ffffff"], weite: .45, gross: 1.1 }); }
      if (art === "pustet") { mund.getWorldPosition(q); mund.getWorldQuaternion(qu); rich.set(0, -.12, 1).applyQuaternion(qu).multiplyScalar(7); F.spur("w5-wind", "rauch", { x: q.x, y: q.y, z: q.z }, dt, 16, { farbe: ["#dcecff", "#b4ccff"], richtung: { x: rich.x, y: rich.y, z: rich.z }, gross: .75, weite: .1, deck: .3 }); }
      if (art === "benommen") { hals.getWorldPosition(q); const k = t * 4; F.spur("w5-stern", "stern", { x: q.x + cos(k) * .75, y: q.y + 1, z: q.z + sin(k) * .75 }, dt, 12, { farbe: ["#ffe26a", "#ffffff"], tempo: [0, .1], gross: .9 }); }
    }
    return { gruppe, haltung, kopf: hals, mund, band, sitz };
  }

  // ---------- Festplatz und Karte: Girlanden, Eulalia, Laternen der Kinder, Regenbogen ----------
  const { einstellung, einmal, schau, teil, ton, haltung, mix3, staub } = X, FARBEN = ["#ff4a40", "#ff9a2e", "#ffdc3a", "#58e04a", "#3fd0f0", "#4a6cf0", "#a85cf0"];
  let D = null;                                           // Dinge der Karte, erst beim Betreten gebaut
  const dunkel = (g) => { const k = g.clone(), c = k.attributes.color, a = k.attributes.art; for (let i = 0; i < a.count; i++) if (a.getX(i) > .12) { const h = (c.getX(i) + c.getY(i) + c.getZ(i)) / 3; c.setXYZ(i, h * .28, h * .32, h * .55); a.setX(i, 0); } return k; };
  function dinge() {
    if (D) return D; const MW = X.MW || {}, g = new T.Group(), netz = (n, in_ = g) => { const m = new T.Mesh(MW[n] || X.form("w5-" + n, () => new T.SphereGeometry(.25, 10, 8)), MW[n] ? W.dingFarbe : M.matt); in_.add(m); return m; }, paar = (n, in_) => { const m = netz(n, in_), an = m.geometry, aus = MW[n] ? dunkel(an) : an; m.licht = (q) => { m.geometry = q ? an : aus; m.userData.an = q; }; m.userData.an = true; return m; };
    const halter = (m) => { const h = new T.Group(); h.add(m); h.licht = m.licht; g.add(h); return h; };   // die Karte blendet Netze außerhalb des Filmbilds aus und wieder ein, was hier versteckt ist, bleibt so versteckt
    const girl = GIRLANDEN.map(([x, z, s, ry]) => { const m = halter(paar("girlande")); m.position.set(x, 0, z); m.scale.setScalar(s); m.rotation.y = ry; return m; });
    const E = boss(); E.gruppe.userData.neu = null; g.add(E.gruppe);
    const lat = [2, 1, 3, 1].map((n) => { const m = halter(paar("kinderlaterne" + n)); m.scale.setScalar(1); m.visible = false; return m; }), stueck = halter(X.regenstueck(5)), wurm = halter(netz("gluehwurm")), kette = []; stueck.visible = wurm.visible = false;
    for (let i = 0; i < 9; i++) { const m = halter(netz("lampion" + (i % 4 + 1))); m.scale.setScalar(.72); m.visible = false; kette.push(m); }
    // Regenbogen über der Insel: geholte Farben leuchten, die übrigen sind blass
    const p = [], b = [], ix = []; for (let i = 0; i < 7; i++) for (let j = 0; j <= 48; j++) { const w = j / 48 * PI, k = p.length / 3; for (const s of [0, 1]) { const r = 27 - (i + s) * 1.15; p.push(cos(w) * r, sin(w) * r, 0); b.push(i, j / 48, s); } if (j) ix.push(k - 2, k, k - 1, k - 1, k, k + 1); }
    const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.Float32BufferAttribute(p, 3)); rg.setAttribute("b", new T.Float32BufferAttribute(b, 3)); rg.setIndex(ix);
    const bogen = new T.Mesh(rg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { f: { value: FARBEN.map((c) => new T.Color(c)) }, neu: { value: 0 }, zeit: W.stil.U.sZeit },
      vertexShader: "attribute vec3 b; varying vec3 q; void main() { q = b; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      fragmentShader: `varying vec3 q; uniform vec3 f[7]; uniform float neu, zeit; void main() { int i = int( q.x + .5 ); vec3 c = f[0]; for ( int k = 1; k < 7; k++ ) if ( k == i ) c = f[k]; float da = q.x < 2.5 ? 1. : q.x < 3.5 ? step( q.y, neu ) : 0.;
        float kopf = q.x > 2.5 && q.x < 3.5 ? exp( -abs( q.y - neu ) * 40. ) * step( .001, neu ) * step( neu, .999 ) : 0., rand = smoothstep( 0., .03, q.y ) * smoothstep( 1., .97, q.y ), weich = q.x < .5 ? smoothstep( 0., .6, q.z ) : q.x > 5.5 ? smoothstep( 1., .4, q.z ) : 1.;
        vec3 g = mix( vec3( .55, .58, .9 ), c * ( 1.05 + .12 * sin( zeit * 2. + q.y * 30. ) ), da ) + kopf; gl_FragColor = vec4( g, ( mix( .27, .82, da ) + kopf ) * rand * weich );
        #include <colorspace_fragment>
      }` })); bogen.position.set(0, -5, -34); bogen.visible = false; bogen.frustumCulled = false; bogen.renderOrder = -1; g.add(bogen);
    return D = { g, girl, E, lat, stueck, wurm, kette, bogen };
  }
  const grund = (x, z) => X.insel ? X.insel.gehen(x, z) : 0, HEIM = [3.1, -11.6];
  const alleAn = (q) => { STAND.hell = q ? 1 : 0; for (const m of [...D.girl, ...D.lat]) m.licht(q); };
  // Laterne vor die Figur halten, rechter Arm nach vorn
  function traegt(f, l, t, hoch = 0) { const g = f.gruppe, y = g.rotation.y, a = f.arme && f.arme[1]; if (a) { a.oben.rotation.set(1.25 + hoch * .9, 0, .12); a.unten.rotation.x = .35; } const c = cos(y), s = sin(y), x = .5, z = -.6; l.visible = g.visible; l.position.set(g.position.x + x * c + z * s, g.position.y + .28 + hoch * .45, g.position.z - x * s + z * c); l.rotation.set(0, y + PI, .06 * sin(t * 3 + x), "YXZ"); }
  const PL = [[-.9, 13.5], [-2.05, 13.95], [.95, 13.95], [2.05, 13.5]], leute = () => [X.held, ...X.gaeste];
  const fest = (s, t) => K.F.stoss(...s, t);
  function eule(x, y, z, art, t, ry = 0) { const g = D.E.gruppe; g.visible = true; g.position.set(x, y, z); g.rotation.y = ry; D.E.haltung(art, t); }
  function aufraeumen() { if (!D) return; for (const m of [...D.lat, ...D.kette, D.stueck, D.wurm, D.bogen]) m.visible = false; D.E.band.visible = true; D.E.gruppe.position.set(HEIM[0], 0, HEIM[1]); D.E.gruppe.rotation.set(0, 0, 0); D.E.gruppe.scale.setScalar(1); alleAn(true); for (const m of D.girl) { m.visible = true; m.rotation.x = m.rotation.z = 0; } }
  STAND.karte = (dt, t) => {                               // auf der Karte schläft sie, nach dem Sieg winkt sie
    if (!D || !D.g.parent) return; const S = X.insel && X.insel.S[5], frei = !S || S.zu < .4, a = (K.konto && K.konto.abenteuer || {}).k || {}, sieg = (a["w5-boss"] | 0) & 1; D.E.gruppe.visible = frei; D.E.band.visible = !sieg; if (frei) D.E.haltung(sieg ? t % 9 < 3 ? "sieg" : "steht" : "schlaeft", t);
  };

  // ---------- Film am Anfang: Laternenumzug, das Grün fällt Eulalia in den Schoß, sie pustet alles aus ----------
  function anfang(f, dt, t, hoch) {
    const w = hoch ? 1 : 0, L = leute(), { E, lat, stueck, wurm, girl } = D, F = K.F; let ex = E.gruppe.position.x, ez = E.gruppe.position.z;
    // Kinder
    L.forEach((q, i) => {
      const g = q.gruppe; g.visible = f < 3.4 || f > 6.5 && f < 7.6 || f >= 8.6;
      if (f < 3.4) { const a = f * .62 - i * 1.15 + 1.4, r = 2.05; g.position.set(sin(a) * r, 0, 14.5 + cos(a) * r); g.rotation.y = a - PI / 2 + PI; haltung(q, "lauf", t * .62 + i * .1); traegt(q, lat[i], t + i); }
      else if (f > 6.5) {
        const [x, z] = f > 9.95 && f < 10.7 ? [[-.42, 13.5], [-1.5, 13.55], [.55, 13.55], [1.45, 13.4]][i] : i === 1 && f >= 10.7 ? [-2.5, 13.95] : PL[i]; g.position.set(x, 0, z); if (f < 7.6) { schau(g, 0, 9.7); haltung(q, "steht", t + i); q.hals && q.hals !== (q.koerper || q.k) && (q.hals.rotation.x = .12); }
        else if (f < 8.9) { schau(g, 0, 9.7); haltung(q, "steht", t + i); }
        else if (f < 10.6) { schau(g, 0, 9.7); haltung(q, "schreck", t + i, teil(f, 8.9 + i * .08, 9.5 + i * .08)); if (f < 9.9) { g.position.z += .35 * weich(teil(f, 8.9, 9.5)) ; g.rotation.x = .16 * sin(teil(f, 8.9, 9.9) * PI); } else { g.position.z += .35; g.rotation.x = 0; } }
        else { g.rotation.x = 0; g.position.z += .35; if (i === 0 && f > 11.6) { X.drehen(g, PI * .9, X.e(dt, 8)); haltung(q, f > 12.25 ? "jubel" : "steht", t, .7); } else { schau(g, ex, ez, X.e(dt, 5)); haltung(q, i && f > 12.3 ? "klatschen" : "steht", t + i); } }
        if (i || f < 12.25) traegt(q, lat[i], t + i, i === 0 && f > 11.5 ? .5 : 0); else { traegt(q, lat[0], t, 1); }
      } else lat[i].visible = false;
    });
    // Das grüne Stück Regenbogen fällt
    stueck.visible = f > 3.5 && f < 5; if (stueck.visible) { const u = teil(f, 3.5, 4.45), v = teil(f, 4.45, 5); stueck.position.set(-5 + 8.1 * u, u < 1 ? 11 - 9.2 * u * u : 1.5 + 1.2 * v * (1 - v) * 2, -19 + 8.4 * u); stueck.rotation.set(u * 5 * (1 - v), 0, u * 9 + v * .2); stueck.scale.setScalar(1.25 - .3 * v); F.spur("w5-fall", "glitzer", stueck.position, dt, 60, { farbe: ["#8aff6a", "#e8ffc0", "#ffffff"], weite: .5, gross: 1.8 }); F.spur("w5-fall2", "schein", stueck.position, dt, 16, { farbe: "#58e84a", gross: .7, deck: 0 }); }
    E.band.visible = f >= 5;
    // Eulalia
    if (f < 4.5) eule(HEIM[0], 0, HEIM[1], "schlaeft", t, -.5); else if (f < 5.45) eule(HEIM[0], 0, HEIM[1], "staunt", t, -.5); else if (f < 6.5) eule(HEIM[0], 0, HEIM[1], f < 5.9 ? "steht" : "geblendet", t, -.5);
    else if (f < 7.6) { const u = 1 - (1 - teil(f, 6.5, 7.4)) ** 2.2; eule(3.4 - 3.4 * u, 5.2 * (1 - u) + .15, 3 + 6.7 * u, "steht", t, .25 * (1 - u)); } else if (f < 8.6) eule(0, .15, 9.7, "holt", t); else if (f < 9.9) eule(0, .15, 9.7, "pustet", t); else if (f < 10.7) eule(0, .15, 9.7, "gaehnt", t);
    else { const u = teil(f, 10.7, 12.4); eule(1.6 * u * u, .15 + 5.5 * u * u, 9.7 - 15 * u * u - 2 * u, "fahrt", t, -.25 * u); E.gruppe.visible = f < 12.5; }
    if (f > 9.95 && f < 10.7) E.gruppe.visible = false; girl[0].visible = !(f > 7.6 && f < 8.6 || f > 9.95 && f < 10.7); girl[1].visible = !(f > 8.6 && f < 9.95);   // stünden sonst vor der Kamera
    ex = E.gruppe.position.x; ez = E.gruppe.position.z;
    // Laternen gehen der Reihe nach aus, die Girlanden schaukeln im Wind
    const sturm = f > 8.6 && f < 11 ? Math.exp(-max(0, f - 9.7) * 1.6) * weich(teil(f, 8.6, 9)) : 0; girl.forEach((m, i) => { m.rotation.x = i ? 0 : sturm * (.16 + .1 * sin(t * 13)); m.rotation.z = i ? sturm * .05 * sin(t * 11 + i) : 0; });
    [...lat, ...girl].forEach((m, i) => einmal("aus" + i, 9.05 + i * .09, () => { m.licht(false); if (i < 4) F.stoss("rauch", { x: m.position.x, y: 1.5, z: m.position.z }, { farbe: ["#c8d4ff", "#9aa8e0"], zahl: 3, gross: .7 }); })); STAND.hell = 1 - .9 * weich(teil(f, 9, 9.9)); if (f > 12.2) STAND.hell += .25 * weich(teil(f, 12.2, 12.8));
    if (f > 8.6 && f < 9.8) { F.spur("w5-blatt", "blatt", { x: 0, y: 1.6, z: 10.8 }, dt, 22, { farbe: ["#ffb050", "#e8603a", "#c890f0"], richtung: { x: 0, y: .6, z: 8 }, weite: 1.2, gross: 1.2 }); }
    // Ein Glühwürmchen schlüpft in die Mondlaterne
    wurm.visible = f > 11.2 && f < 12.25; if (wurm.visible) { const u = weich(teil(f, 11.2, 12.2)), m = lat[0].position; wurm.position.set(m.x + 2.1 * (1 - u) * cos(u * 5), m.y + 1.15 + .9 * (1 - u) + .12 * sin(t * 9) * (1 - u), m.z + .2 + 1.2 * (1 - u) * sin(u * 5)); wurm.scale.setScalar(.85 - .5 * weich(teil(f, 12, 12.25))); wurm.rotation.y = .5 * sin(t * 4); F.spur("w5-wurm", "glitzer", wurm.position, dt, 22, { farbe: ["#e8ff7a", "#ffffff"], weite: .1 }); }
    einmal("fall", 3.5, () => ton.sprung()); einmal("plumps", 4.45, () => { ton.ring(); F.ruck(.25); const o = { x: HEIM[0], y: 1.6, z: HEIM[1] + .9 }; F.stoss("strahl", o, { farbe: ["#8aff6a", "#ffffff"], zahl: 12, kraft: 1.4 }); F.stoss("stern", o, { farbe: ["#58e84a", "#e8ffb0"], zahl: 16, kraft: 1.2 }); });
    einmal("hui", 6.5, () => ton.abflug()); einmal("luft", 7.6, () => ton.ducken()); einmal("pust", 8.6, () => { ton.abflug(); F.ruck(.35); }); einmal("dunkel", 9.3, () => ton.stolpern()); einmal("weg", 10.7, () => ton.schubs()); einmal("licht", 12.22, () => { lat[0].licht(true); ton.booster(); const m = lat[0].position, o = { x: m.x, y: m.y + 1.15, z: m.z }; F.stoss("strahl", o, { farbe: ["#ffe27a", "#ffffff"], zahl: 10, kraft: 1.1 }); F.stoss("stern", o, { farbe: ["#ffe27a", "#d8ff8a"], zahl: 12 }); });
    const s = L[0].gruppe.position, ey = E.gruppe.position.y;
    einstellung([
      [3.4, [-4.5, 9.5, 29], [-1.2, 2, 20.6 + w], [.2, 1, 9], [0, 1.25, 14], 50, 48],                     // Umzug im Kreis
      [4.95, [-.9, 1.1, -5.4 + w * .6], [-.3, 1.3, -6.2 + w * .6], [2.5, 3.6, -13], [3.05, 2, -11.8], 56, 50],       // das Grün fällt ins Nest
      [6.5, [.9, 2.1, -6.6 + w], [1.5, 2.3, -7.6 + w], [3.1, 2, -11.6], [3.1, 2.3, -11.6], 46, 38],          // Nah: wach, geblendet
      [7.6, [.5, 1.3, 19 + w], [.25, 1.7, 18.5 + w], [.8, 3.2, 9], [0, 1.9, 9.9], 54, 50],                  // sie rauscht heran
      [8.6, [1.3, 2, 13.8 + w], [1, 2.1, 13.2 + w], [0, 1.9, 9.7], [0, 2.05, 9.7], 52, 46],          // Nah: sie holt Luft
      [9.95, [-2.9, 4.4, 19 + w], [-3.3, 4, 18.4 + w], [0, 1.5, 11], [0, 1.4, 11.2], 48, 45],        // von der Seite: Sturm
      [10.7, [1.7, 1.5, 8.2 - w], [1.5, 1.45, 8.5 - w], [.1, 1.6, 13.8], [.1, 1.6, 13.8], 62, 60],        // verdutzte Gesichter im Dunkeln
      [11.65, [.3, 1.9, 18.8 + w], [.2, 2.2, 18.5 + w], [ex * .6, 1.6 + ey * .5, max(8, ez)], [ex * .7, 1.5 + ey * .6, max(4, ez)], 52, 48],   // sie schwebt davon
      [13, [-.9, 1.5, 18.2 + w * .5], [-.7, 1.45, 17.8 + w * .5], [s.x - .3, 1.2, s.z], [s.x - .3, 1.3, s.z], 47, 44],          // ein kleines Licht
    ], t);
  }

  // ---------- Film am Schluss: geblendet, Nachtlicht geschenkt, Grün kehrt heim, alle feiern ----------
  function schluss(f, dt, t, hoch) {
    const w = hoch ? 1 : 0, L = leute(), { E, lat, stueck, kette, bogen, girl } = D, F = K.F, held = X.held, g = held.gruppe, [hx, hz] = HEIM;
    bogen.visible = f > 4.8; const fest = f >= 8.3; L.forEach((q, i) => { if (i) q.gruppe.visible = fest; });
    if (!fest) {
      eule(hx, 0, hz, f < 1.3 ? "treffer" : f < 2.3 ? "benommen" : f < 3.1 ? "gaehnt" : f < 3.95 ? "staunt" : f < 5 ? "klatscht" : "sieg", t, -.35);
      kette.forEach((m, i) => { const a = (i / 8 - .5) * 3 - .35; m.visible = f < 5.9; m.position.set(hx + sin(a + .35) * 1.95, 3.35 + .85 * cos(a + .35) + .05 * sin(t * 2 + i), hz - .55); m.rotation.z = .1 * sin(t * 3 + i); m.scale.setScalar(.72 * (1 + .06 * sin(t * 6 + i * 2))); });
      const u = teil(f, 1.9, 3.1); g.visible = f > 2.1; g.position.set(.1 + 1 * u, 0, -7.6 - 2.3 * u); g.rotation.x = 0; if (u < 1) { haltung(held, f < 1.9 ? "steht" : "lauf", t); schau(g, hx, hz); } else { schau(g, hx, hz, X.e(dt, 7)); haltung(held, f > 4 ? "jubel" : "steht", t, .5); }
      const v = weich(teil(f, 3.3, 3.95)); if (f < 3.3) traegt(held, lat[0], t, u > .9 ? .6 : 0); else { lat[0].visible = true; const a = g.position; lat[0].position.set(a.x + .6 + (hx - 1.3 - a.x - .6) * v, .55 + sin(v * PI) * .7 + .5 * v, a.z - .4 + (hz + .75 - a.z + .4) * v); lat[0].rotation.set(0, .1, .05 * sin(t * 2)); }
      lat.forEach((m, i) => { if (i) m.visible = false; });
      // Das Grün steigt auf
      const a = teil(f, 5, 6.1), b = teil(f, 6.1, 7.2); E.band.visible = f < 5; stueck.visible = f >= 5 && f < 7.2; if (stueck.visible) { if (f < 6.1) stueck.position.set(hx - .35, 1.2 + 3.4 * a * a, hz + 1 - a); else stueck.position.set(-3 - 14 * b, 1 + 13 * sin(b * PI * .5), -4 - 24 * b); stueck.rotation.set(0, f < 6.1 ? a * 6 : 0, .3 * sin(t * 4)); stueck.scale.setScalar(f < 6.1 ? 1.1 : 2.2); F.spur("w5-heim", "glitzer", stueck.position, dt, 60, { farbe: ["#8aff6a", "#ffffff"], weite: f < 6.1 ? .5 : 1, gross: f < 6.1 ? 1.5 : 3.2 }); }
      bogen.material.uniforms.neu.value = weich(teil(f, 7.1, 8.2));
    } else {
      einmal("fest", 8.3, () => { alleAn(true); girl.forEach((m) => m.licht(false)); ton.rekord(); K.F.leeren(); X.blitz(.5); kette.forEach((m) => { m.visible = false; }); stueck.visible = false; E.band.visible = false; });
      girl.forEach((m, i) => einmal("an" + i, 8.55 + i * .22, () => { m.licht(true); ton.stern(i); for (let k = -1; k < 2; k++) F.stoss("stern", { x: GIRLANDEN[i][0] + (i ? 0 : k * 1.8), y: 2.5, z: GIRLANDEN[i][1] + (i ? k * 1.6 : 0) }, { farbe: ["#ffe27a", "#ffffff"], zahl: 6 }); })); bogen.material.uniforms.neu.value = 1; g.visible = true;
      const P = [[-.66, 13.6], [-1.78, 13.25], [.66, 13.6], [1.78, 13.25]]; L.forEach((q, i) => { q.gruppe.position.set(P[i][0], 0, P[i][1]); q.gruppe.rotation.set(0, PI + P[i][0] * .1, 0); haltung(q, f < 11 ? "jubel" : i % 2 ? "klatschen" : "winkt", t + i * .5, .7); traegt(q, lat[i], t + i, f < 11 ? .4 : 0); });
      eule(0, .2, 10.3, f < 9.6 ? "klatscht" : f < 10.6 ? "sieg" : f < 11.3 ? "gaehnt" : "schlaeft", t); if (f < 11.2) X.feuerwerk(dt, .4);
      einmal("zzz", 11.5, () => ton.ducken()); if (f > 11.4) F.spur("w5-zzz", "blase", { x: .5, y: 3, z: 11 }, dt, 3, { farbe: ["#b8f0ff", "#ffffff"], richtung: { x: .3, y: .8, z: 0 }, gross: 1.3 });
    }
    einmal("licht", .05, () => { ton.stern(3); F.ruck(.3); F.stoss("strahl", { x: hx, y: 2.4, z: hz + 1.2 }, { farbe: ["#ffe27a", "#ffffff", "#ffa8dc"], zahl: 16, kraft: 1.6 }); }); einmal("geschenk", 3.95, () => { ton.ring(); F.stoss("herz", { x: hx, y: 3, z: hz + .8 }, { farbe: ["#ff8ab0", "#ffd0e0"], zahl: 9, kraft: .9, gross: 1.3 }); });
    einmal("auf", 5, () => { ton.booster(); F.stoss("strahl", { x: hx - .3, y: 1.5, z: hz + 1 }, { farbe: ["#8aff6a", "#ffffff"], zahl: 12 }); }); einmal("bogen", 7.1, () => { ton.stern(2); F.ruck(.15); });
    const by = stueck.position.y;
    einstellung([
      [2.1, [-.2, 1.5, -6 + w], [.4, 1.7, -6.6 + w], [hx, 2.1, hz], [hx, 2.1, hz], 54, 48],                     // im Kreis der Lichter
      [3.95, [3.7, 1.9, -4 + w], [3.5, 1.8, -4.4 + w], [1.95, 1.7, -10.7], [2.1, 1.75, -10.8], 54, 51],           // das Nachtlicht
      [5, [3, 2.1, -6.9 + w], [2.9, 2.15, -7.4 + w], [hx - .3, 2, hz], [hx - .2, 2.05, hz], 48, 43],                // Nah: sie freut sich
      [6.1, [3.9, 1, -4.8 + w], [4, .9, -4.4 + w], [hx - 1, 1.9, hz + .6], [hx - 1.15, max(2, by), hz], 54, 58],       // das Grün steigt
      [8.3, [0, 2.2, 17], [0, 2.6, 18.5], [-1, 6.2, -12], [0, 7.2, -14], 54 + 6 * w, 58 + 6 * w],                     // der Regenbogen
      [10.7, [.7, 1.7, 22.3 + w], [-.3, 2, 22.6 + w], [.05, 1.9, 12], [0, 2, 12], 53, 50],                     // Fest
      [13, [-.3, 2, 22.6 + w], [0, 7, 29], [0, 1.8, 12], [0, 4.2, 6], 50, 50],                                  // zurück, sie schläft schon wieder
    ], t);
  }

  const aus = {
    boss, stellen() { const d = dinge(); X.buehne.add(d.g); aufraeumen(); }, weg() { if (D) X.buehne.remove(D.g); STAND.hell = 1; },
    darsteller: () => D ? [[D.E.gruppe, 2.3, 1.7], ...D.lat.map((m) => [m, .6, 1]), ...D.girl.map((m) => [m, 3.3, 1.5]), ...D.kette.map((m) => [m, .5, -.3])] : [],
    filme: {
      anfang: { dauer: 13, start() { aufraeumen(); }, bild: anfang, ende() { aufraeumen(); for (const q of leute()) q.gruppe.rotation.x = 0; } },
      schluss: { dauer: 13, start() { aufraeumen(); }, bild: schluss, ende() { aufraeumen(); } },
    },
  };
  return X.bild5 = aus;
}

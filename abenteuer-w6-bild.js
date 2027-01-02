// Abenteuer, Welt 6 (Winterland): Karteninsel, Filme und Zottel, der Schneeriese. Aufbau in studio/ab-AUFTRAG.md, Modelle aus studio/quellen/ab6
const SEE = [-5.3, -6.6, 2.3, 1.75];                       // gefrorener See: Mitte, Halbmesser
export const PLAN = {
  orte: [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.2, -4.8], [1.6, -6.9]], start: [0, 12.4], bad: [3.1, -11.6], becken: false,
  lage: [[], [2.4, -.6], [-2.4, -.5], [2.4, -.6], [-2.4, -1], [1.5, -3]],
  huegel: [[-5.6, -14.4, 4, 1.7], [7.6, 8, 3, .9], [-7.8, 4.2, 2.6, .8], [7.8, -6.4, 3, 1.5], [7.4, -15.2, 3.2, 1.3], [7.6, 1, 2, .7], [-7.2, 12.6, 3, .9], [7.4, 14.5, 3, .9], [-8, -1.6, 2, .8]],
  ton: [1.3, 1.34, 1.42],
  wasser: ["#1c8fd0", "#62dcf0", "#d4fbff"], meer: ["#4a6ad8", "#9cb4f0", "#fff0ec", "#f4dce8"], bausch: ["#6a7ae4", "#b0bcfa", "#f6f4ff", "#98a8f4", "#ffffff"],
  klippe: ["#eef4ff", "#c4d4fa", "#9cb0ee", "#8ce0f4", "#58b4e4", "#7a7ae0", "#8adcf2", "#6a78d8", "#8ca8f0", "#7a88e0", "#a0b4f4"],
  boden: { grund: "#d6e6ff", flecken: ["#ffffff", "#b4ccff", "#ffe6dc", "#b4ecfc"], huegel: "#fff6ec", halme: ["rgba(255,255,255,.5)", "rgba(150,176,238,.28)", "rgba(255,226,214,.4)", "rgba(168,226,246,.3)"],
    weg: ["#8a9ae4", "#b8687c", "#f09a7c", "#ffc49c", "#ffe4c0"], platten: ["#ffb898", "#f4a8a0", "#ffd8b0", "#eeb0bc"], bach: ["#7a9cea", "#a8c8f8", "#e4f4ff", "#7ac8f0"], blueten: ["#ffffff", "#d4f2ff", "#ffffff", "#f4f0ff"], mitte: "#ffffff", schatten: "#7c8fe0" },
  gras: null, himmel: { oben: "#2f86e8", mitte: "#8fd0fa", horizont: "#e2f2ff", sonne: "#ffeccb", wolken: .7, nah: "#8ea4ee", fern: "#e4dcf4" },
  stimmung: { farbe: "#fff6ee", saett: 1.08, kontrast: 1.05, glanz: .2, licht: 1.55, himmel: .78 },
  pflanzen({ setze, umriss, wegAn, nah, z01, BACH, BR, MITTE, BAD, dinge }) {
    const { sin, cos, PI, atan2, hypot } = Math, bach = (x, z) => nah(BACH, x, z)[0], see = (x, z) => hypot((x - SEE[0]) / SEE[2], (z - SEE[1]) / SEE[3]);
    setze("skihuette", -4.95, 6.5, .92, .5, { r: 2.3 }); setze("eisrutsche", 5.35, 4.9, .98, -.35, { r: 1.9, y: 0 }); setze("iglu", -5.6, .9, 1, .7, { r: 1.6, y: 0 }); setze("schneeburg", 5.7, -3, .98, -.5, { r: 1.8, y: 0 });
    setze("hoehle", BAD[0] + .2, BAD[1] - 3, 1.05, -.1, { r: 2.9, y: -.05 }); setze("lagerfeuer", 0, 14.5, 1, 0, { r: 1.1, y: 0 }); setze("bruecke", BR.x, BR.z, .97, atan2(-BR.tz, BR.tx), { y: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0 }); setze("eisloch", SEE[0] + .5, SEE[1] - .5, .85, .4, { y: .03 });
    setze("schneemann", 4.3, -1.1, 1.05, 2.5, { r: .6 }); setze("schneemann", 7.2, -.8, .95, 3.6, { r: .6 }); setze("schneemann", -3, 13.2, 1, 2.6, { r: .6 }); setze("pinguin", -3.9, 1.0 + 1.4, 1.1, 2.5, { r: .35, y: 0 }); setze("pinguin", -4.7, 2.9, 1, 3.4, { r: .35, y: 0 }); setze("pinguin", 4.2, 6, 1.1, 2.6, { r: .35, y: 0 });
    for (const z of [11.6, -.4, -12.6]) setze("gondelmast", 8 - (z < -5 ? .8 : 0), z, .85, 0, { r: .7 });
    for (const [n, x, z, s] of [["tanne", -7.3, 9.6, 1.25], ["reifbaum", -3.5, 10.4, .8], ["laerche", -7.6, 4.9, 1.1], ["reifbaum", 7.1, 7.4, 1.05], ["tanne", 5.5, 9, 1.15], ["laerche", 6.7, 10.2, 1], ["tanne", -7.8, -2.2, 1.1], ["reifbaum", -7.9, -4.3, .95], ["tanne", 5.3, -6.8, 1.15], ["reifbaum", 6.9, -8.2, 1.1], ["laerche", 7.5, -5.6, 1.15], ["tanne", -4.6, -11.2, 1.3], ["tanne", -6.3, -10.6, 1.1], ["reifbaum", -3.2, -13.3, 1.05], ["laerche", -6.9, -13.4, 1.25], ["tanne", 6.5, -14.6, 1.2], ["tanne", -5.4, 17.6, 1.3], ["laerche", -7.2, 15.2, 1.15], ["reifbaum", 5.6, 17.6, 1.15], ["tanne", 7.2, 15.4, 1.3], ["tanne", 7.5, 2.4, .95], ["laerche", -.4, -14.9, .8], ["tanne", .3, 5.9, .62], ["reifbaum", -1.1, -3.2, .62], ["laerche", 4.5, -8.4, .62], ["tanne", -5.9, -2.4 - 1.4, .7]]) if (wegAn(x, z) > .2 && bach(x, z) > .9) setze(n, x, z, s, x * 3 + z, { tief: .05, r: .95 * s });
    for (let i = 0; i < 40; i++) { const w = i / 40 * PI * 2 + .05, r = umriss(w) * (.935 + .025 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || bach(x, z) < 1.1 || z > 17 && Math.abs(x) < 5 || see(x, z) < 1.1 || dinge.some((d) => d.r > 1.2 && hypot(d.x - x, d.z - z) < d.r)) continue; setze(["schneehuegel", "beerenbusch", "eiskristall", "schneehuegel", "beerenbusch"][i % 5], x, z, .9 + .4 * z01(), i * 1.9, { tief: .06, r: .7 }); }
    for (const [n, x, z, s] of [["eiskristall", 4.9, -12.9, .9], ["eiskristall", -1.1, 4, .55], ["beerenbusch", 4.5, 2.5, .8], ["beerenbusch", -4.3, 5.1, .8], ["eiskristall", -7.3, -8.6, .9], ["schneehuegel", -3.4, -3.6, .9], ["beerenbusch", -3.1, -8.7, .8], ["schneehuegel", 1.5, 10.4, .7], ["beerenbusch", 4.3, 7.7, .75], ["eiskristall", 4.4, -5, .7], ["schneehuegel", .9, 1.1, .7], ["beerenbusch", -1, -11.4, .75], ["schneehuegel", 3.6, 11.4, 1], ["beerenbusch", 3.6, 13.3, .9]]) if (wegAn(x, z) > 0) setze(n, x, z, s, x * 2, { tief: .03, r: .7 * s });
    for (const [x, z, r] of [[-3.4, 9.2, 1.2], [.6, 6.3, 2.4], [-.9, 3.3, 3.6], [1.1, -4.5, 3], [-.6, -8.4, 1]]) setze("laterne", x, z, .9, r, { r: .3 });
  },
  malen(g, { px, pz, m, fleck, z01 }) {                     // See: Schneerand, Eis mit Glanz, Schlittschuhspuren
    const [x, z, a, b] = SEE, { sin, cos, PI } = Math, form = (f, farbe) => { g.fillStyle = farbe; g.beginPath(); for (let i = 0; i <= 60; i++) { const w = i / 60 * PI * 2, q = f * (1 + .05 * sin(w * 3 + 1) + .03 * sin(w * 7)); g.lineTo(px(x + cos(w) * a * q), pz(z + sin(w) * b * q)); } g.fill(); };
    form(1.16, "rgba(122,150,232,.55)"); form(1.1, "#ffffff"); form(1, "#3f9fe0"); form(.95, "#62cdee"); form(.8, "#86e0f4"); fleck(x - .5, z + .3, 1.2, "#d8fbff", .9, .7); fleck(x + 1, z - .7, .7, "#2f88d4", .5);
    g.lineCap = "round"; for (let i = 0; i < 16; i++) { const w = z01() * 6.3, r = .3 + z01() * .5; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2 + z01() * 2; g.beginPath(); g.ellipse(px(x), pz(z), a * r * m * 1.0, b * r * m, .1 * sin(i), w, w + .6 + z01()); g.stroke(); }
    g.strokeStyle = "#1c5ca8"; for (const [q, v] of [[-1.3, .6], [1.2, .75]]) for (let i = 0; i < 6; i++) { const w = i * 1.05 + q; g.lineWidth = 4; g.beginPath(); g.moveTo(px(x + q), pz(z + v)); g.lineTo(px(x + q + cos(w) * .2), pz(z + v + sin(w) * .2)); g.stroke(); g.lineWidth = 2.2; g.beginPath(); g.moveTo(px(x + q + cos(w) * .2), pz(z + v + sin(w) * .2)); g.lineTo(px(x + q + cos(w + .3) * .42), pz(z + v + sin(w + .3) * .42)); g.stroke(); }
  },
  // Bewegtes: Gondelbahn am rechten Rand, Pinguine auf dem See, leiser Schneefall
  dazu({ B, T, W, SO, M, U, handy, hoehe }) {
    const { sin, cos, PI, atan2 } = Math, MAST = [[7.2, -12.6], [8, -.4], [8, 11.6]].map(([x, z]) => [x, hoehe(x, z) + 3.95, z]), gondeln = [], laeufer = [];
    const seil = (q) => MAST.map(([x, y, z]) => new T.Vector3(x + q * .53, y, z)), linien = [-1, 1].map((q) => { const [a, b, c] = seil(q), A = a.clone().add(new T.Vector3(.5, 2.2, -11)), C = c.clone().add(new T.Vector3(1, 1.4, 9)), p = []; for (const [u, v, d] of [[A, a, .3], [a, b, .7], [b, c, .7], [c, C, .3]]) for (let i = 0; i < 8; i++) { const t = i / 8, o = u.clone().lerp(v, t); o.y -= 4 * d * t * (1 - t); p.push(o); } p.push(C); return new T.CatmullRomCurve3(p, false, "catmullrom", .5); });
    const k = new SO.Bau(); for (const l of linien) k.add(new T.TubeGeometry(l, 40, .028, 4), "#5a5aa8", { ao: 0 }); B.add(k.netz(SO.M.matt, false));
    if (M.gondel) for (let i = 0; i < 4; i++) { const m = new T.Mesh(M.gondel, W.dingFarbe); m.castShadow = false; m.scale.setScalar(1.05); B.add(m); gondeln.push(m); }
    if (M.pinguin) for (let i = 0; i < 3; i++) { const m = new T.Mesh(M.pinguin, W.dingFarbe); m.castShadow = !handy; m.scale.setScalar(1.15); B.add(m); laeufer.push(m); }
    const n = handy ? 150 : 260, p = new Float32Array(n * 3), q = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 24; p[i * 3 + 1] = Math.random() * 12; p[i * 3 + 2] = -16 + Math.random() * 36; q[i] = Math.random(); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("q", new T.BufferAttribute(q, 1));
    const schnee = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { zeit: U.sZeit }, vertexShader: "attribute float q; uniform float zeit; varying float a; void main() { vec3 p = position; p.y = mod( p.y - zeit * ( .5 + q * .5 ), 12. ); p.x += sin( zeit * .6 + q * 40. ) * .5; p.z += cos( zeit * .5 + q * 30. ) * .3; vec4 m = modelViewMatrix * vec4( p, 1. ); a = smoothstep( 0., 1.2, p.y ) * smoothstep( 12., 10., p.y ) * smoothstep( .8, 2.5, -m.z ); gl_PointSize = clamp( ( 60. + 60. * q ) / -m.z, 2.5, 14. ); gl_Position = projectionMatrix * m; }", fragmentShader: "varying float a; void main() { float d = length( gl_PointCoord - .5 ); gl_FragColor = vec4( 1., 1., 1., smoothstep( .5, .15, d ) * a * .9 ); }" })); schnee.frustumCulled = false; B.add(schnee);
    const v = new T.Vector3(), w = new T.Vector3();
    return { schritt(dt, t, film) {
      gondeln.forEach((m, i) => { const r = i % 2, u = (t * .022 + i * .27) % 1; linien[r].getPointAt(r ? u : 1 - u, v); m.position.copy(v); m.rotation.x = sin(t * 1.4 + i) * .05; });
      laeufer.forEach((m, i) => { const a = t * (.55 - i * .06) + i * 2.1, r = .72 - i * .17, x = SEE[0] + cos(a) * SEE[2] * r, z = SEE[1] + sin(a) * SEE[3] * r; w.set(-sin(a) * SEE[2], 0, cos(a) * SEE[3]); m.position.set(x, .05, z); m.rotation.set(0, atan2(-w.x, -w.z), sin(t * 3.2 + i) * .16, "YXZ"); });
    } };
  },
};

export function bild(X) {
  const { T, M, Bau, W, handy } = X, { sin, cos, PI, min, max, abs, exp } = Math, weich = X.weich;
  const netz = (g, schatten = true) => { const m = new T.Mesh(g, W.dingFarbe); m.castShadow = schatten; m.receiveShadow = true; return m; };

  // ---------- Zottel: starre Teile aus Blender, hier bewegt. Gebaut nach +z, ry = PI schaut in Fahrtrichtung ----------
  const ZURUECK = new Set(["holt", "wirft", "rollt", "treffer", "benommen", "sieg", "klatscht", "steckt", "lacht", "jubelt", "winkt"]);
  function zottel() {
    const Q = X.MW || {}, gruppe = new T.Group();
    if (!Q.z_koerper) { gruppe.add(new Bau().add(X.SO.kugel(1.1, 18, 12), "#eef3ff", { y: 1.5 }).add(X.SO.kugel(.3, 10, 8), "#ff6a4e", { x: 1, y: 2 }).add(X.SO.kugel(.3, 10, 8), "#ff6a4e", { x: -1, y: 2 }).add(X.SO.rbox(1.6, .3, 2.6, .1), "#e84a3e", { y: .3 }).netz(M.matt)); const hand = new T.Object3D(); hand.position.set(.7, 2.4, .6); gruppe.add(hand); return { gruppe, haltung() {}, hand, stueck() {}, schlitten() {} }; }
    const g = new T.Group(); g.scale.setScalar(.92); gruppe.add(g);
    const sl = netz(Q.z_schlitten), ober = new T.Group(), koerper = netz(Q.z_koerper), kopf = new T.Group(), schaedel = netz(Q.z_kopf), gesicht = netz(Q.z_froh, false), buegel = X.regenstueck(6), strickb = netz(Q.strickbuegel, false), eimer = netz(Q.z_eimer, false), ball = netz(Q.schneeball || Q.z_eimer, false), hand = new T.Object3D();
    sl.rotation.y = PI; g.add(sl, ober); ober.add(koerper, kopf); kopf.add(schaedel, gesicht, buegel, strickb, eimer); strickb.scale.set(1.66, 1.5, 1.5); strickb.position.set(0, .52, .02); strickb.visible = false; buegel.scale.set(1.58, 1.45, 1.8); buegel.position.set(0, 1.05, -.1); buegel.rotation.x = -.16; eimer.position.set(-.14, 1.0, .05); eimer.rotation.set(-.12, 0, .32); eimer.scale.setScalar(1.15); eimer.visible = false; ball.visible = false; ball.scale.setScalar(Q.schneeball ? 1 : .01);
    const arme = [-1, 1].map((q) => { const a = new T.Group(), m = netz(Q.z_arm, !handy); m.scale.x = q; a.add(m); a.position.set(q * .68, 1.42, .02); ober.add(a); return a; }); arme[1].add(hand, ball); hand.position.set(0, -1.28, .2); ball.position.copy(hand.position);
    let sitz = .56, drauf = true, art0 = "", seit = 0, tAlt = -1, wendung = 0; const P = {}, Z = {}, ich = {};
    // Ziel der Haltung: o Drehung des Oberkörpers, x/z Neigung, y Hub, k.. Kopf, a/b linker und rechter Arm (x nach vorn oben negativ, z nach außen)
    function haltung(art, t, s = 1) {
      const dt = tAlt < 0 || t < tAlt || t - tAlt > .25 ? 9 : t - tAlt; tAlt = t; if (art !== art0) { art0 = art; seit = 0; } else seit += min(dt, .05);
      const at = sin(t * 2.1); Object.assign(Z, { o: (ich.blick ? ich.blick === "zurueck" : ZURUECK.has(art)) ? 0 : PI, x: 0, z: at * .012, y: 0, kx: at * .02, ky: 0, kz: 0, ax: -.1, az: .3 + at * .03, bx: -.1, bz: .3 - at * .03, sz: 0, sx: 0 }); let mine = "z_froh", k = 13, wurf = false;
      if (art === "fahrt") { const u = t % 5.2, um = weich(u / .5) * (1 - weich((u - 1.9) / .5)); Z.o = PI - um * 1.25; Z.ky = -um * 1.15; Z.x = .1 - um * .06; Z.y = abs(sin(t * 9)) * .035; Z.sx = sin(t * 9) * .012; Z.z = sin(t * 3.1) * .05; Z.sz = sin(t * 3.1) * .03; Z.ax = Z.bx = -.95 + .6 * um; Z.az = Z.bz = .12 + um * .4; mine = um > .4 ? "z_frech" : "z_froh"; if (um > .5) { Z.ax = -.3; Z.az = 2.3 + sin(t * 13) * .25; } }
      else if (art === "holt") { Z.x = -.2 * s; Z.z = -.14 * s; Z.y = .02; Z.bx = -2.5 - .75 * s; Z.bz = .35; Z.ax = -1.45 * s; Z.az = .1; Z.ky = .12; Z.kz = .1 * s; mine = "z_frech"; wurf = true; }
      else if (art === "wirft") { k = 24; Z.x = .3; Z.z = .12; Z.o = -.25; Z.bx = -.75; Z.bz = -.15; Z.ax = .5; Z.az = .5; Z.kx = -.15; mine = "z_lacht"; wurf = seit < .09; }
      else if (art === "rollt") { Z.x = -.12 + .5 * s; Z.y = -.03 * s; Z.ax = Z.bx = -1.05 - .45 * s; Z.az = Z.bz = .2 - .1 * s; Z.kx = -.3 * s; mine = "z_frech"; }
      else if (art === "treffer") { const u = min(1, seit / 1.5); Z.o = (1 - (1 - u) ** 2.2) * PI * 4; Z.x = -.16 * (1 - u); Z.z = sin(seit * 11) * .16 * (1 - u * .5); Z.y = sin(min(1, seit / .4) * PI) * .28; Z.ax = Z.bx = -.3; Z.az = 2.1 + sin(t * 17) * .3; Z.bz = 2.1 - sin(t * 17) * .3; Z.kx = -.1; Z.sz = sin(seit * 15) * .08 * (1 - u); mine = seit < .7 ? "z_schreck" : "z_wirr"; k = 30; }
      else if (art === "benommen") { const w = t * 4.2; Z.x = sin(w) * .1; Z.z = cos(w) * .13; Z.kx = sin(w + .7) * .16; Z.kz = cos(w + .7) * .22; Z.ax = Z.bx = -.15; Z.az = .45 + sin(w) * .18; Z.bz = .45 - sin(w) * .18; mine = "z_wirr"; }
      else if (art === "sieg" || art === "winkt") { Z.y = abs(sin(t * 4.5)) * .05; Z.z = sin(t * 4.5) * .05; Z.kz = sin(t * 4.5) * .09; Z.bx = -.25; Z.bz = 2.45 + sin(t * 10) * .32; Z.ax = -.2; Z.az = .5; mine = art === "sieg" ? "z_lacht" : "z_froh"; }
      else if (art === "klatscht") { const q = abs(sin(t * 7)); Z.y = q * .05; Z.ax = Z.bx = -1.3; Z.az = Z.bz = -.38 + q * .5; Z.kz = sin(t * 3.5) * .08; mine = "z_lacht"; }
      else if (art === "lacht") { const q = sin(t * 15); Z.y = abs(q) * .045; Z.x = -.12 + q * .025; Z.kx = -.2 + q * .05; Z.ax = Z.bx = -.75; Z.az = Z.bz = -.3; mine = "z_lacht"; }
      else if (art === "jubelt") { Z.y = abs(sin(t * 6)) * .22; Z.ax = Z.bx = -.25; Z.az = 2.5 + sin(t * 12) * .25; Z.bz = 2.5 - sin(t * 12) * .25; Z.kx = -.15; mine = "z_lacht"; }
      else if (art === "steckt") { const q = sin(t * 14); Z.y = abs(q) * .03; Z.z = sin(t * 2.4) * .05; Z.kz = sin(t * 2.4 + .6) * .1; Z.kx = -.1 + q * .03; Z.ax = Z.bx = -.15; Z.az = 1.55 + sin(t * 9) * .28; Z.bz = 1.55 - sin(t * 9) * .28; mine = "z_lacht"; }
      else if (art === "traurig") { Z.x = .1; Z.kx = .3; Z.y = -.02; Z.ax = Z.bx = -.5; Z.az = Z.bz = .02; mine = "z_traurig"; k = 7; }
      else if (art === "staunt") { Z.kx = -.3; Z.x = -.06; Z.ax = Z.bx = -.5; Z.az = Z.bz = .55; mine = "z_schreck"; }
      else if (art === "greift") { Z.x = .12; Z.kx = -.25 + .1 * s; Z.ax = Z.bx = -1.5 - .5 * s; Z.az = Z.bz = .12; }
      else if (art === "setztauf") { Z.kx = .08; Z.ax = Z.bx = -.5; Z.az = Z.bz = 2.65; }   // beide Hände an den Ohrenschützern
      const e = art !== art0 || dt > 8 ? 1 : 1 - exp(-dt * k); if (art !== "treffer" && P.o > PI * 1.6) P.o -= PI * 4; for (const n in Z) P[n] = P[n] === undefined ? Z[n] : P[n] + (Z[n] - P[n]) * e;
      const fest = art === "steckt"; koerper.geometry = fest ? Q.z_schneemann : Q.z_koerper; eimer.visible = fest; ball.visible = wurf; if (gesicht.geometry !== Q[mine]) gesicht.geometry = Q[mine];
      const zw = art !== "schreck" && mine !== "z_lacht" && mine !== "z_wirr" ? max(0, 1 - abs(t % 3.7 - .1) / .07) : 0; if (zw > .5) gesicht.geometry = Q.z_lacht === gesicht.geometry ? Q.z_lacht : Q.z_zwinkert || gesicht.geometry;
      ober.position.y = (drauf ? sitz : 0) + P.y; ober.rotation.set(P.x * (P.o > 1.6 && P.o < 4.7 ? 1 : 1), P.o, P.z, "YXZ"); kopf.position.set(0, fest ? 1.74 : 1.6, .05); kopf.rotation.set(P.kx, P.ky, P.kz); sl.rotation.set(P.sx, PI, P.sz);
      arme[0].rotation.set(P.ax, 0, -P.az); arme[1].rotation.set(P.bx, 0, P.bz); arme.forEach((a, i) => a.position.set((i ? 1 : -1) * (fest ? .84 : .68), fest ? 1.5 : 1.42, .02));
    }
    haltung("steht", 0);
    return Object.assign(ich, { gruppe, kopf, hand, ober, buegel, steckt: true, blick: null, haltung, stueck(an) { buegel.visible = an; }, schlitten(an) { drauf = sl.visible = an; }, strick(an) { strickb.visible = an; buegel.visible = !an; } });
  }

  // ---------- Filme ----------
  const FARBEN = ["#f2483f", "#ff9a2e", "#ffd836", "#58c94a", "#3fc8e8", "#4a6cf0", "#a45be8"], TUERKIS = 4, { K, ton } = X;
  let F = null;                                             // Darsteller, erst beim ersten Film gebaut
  function bauen() {
    if (F && F.M === X.MW) return F; const Q = X.MW || {}, z = zottel(), leer = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(9, 3)), m = (n, s = true) => { const o = netz(Q[n] || X.MO[n] || leer, s); o.visible = false; X.buehne.add(o); return o; };
    const st = X.regenstueck(6); st.visible = false; X.buehne.add(st);
    F = { M: Q, z, stueck: st, strick: m("strickbuegel", false), gross: m("schneeball"), berge: [0, 1, 2, 3].map(() => m("schneehuegel")), wand: m("z_schneemann"), baelle: [0, 1, 2, 3].map(() => m("schneeball", false)) }; z.gruppe.visible = false; X.buehne.add(z.gruppe); if (handy) z.gruppe.traverse((o) => { if (o.isMesh && o.geometry === Q.z_kopf) o.castShadow = false; });
    // Regenbogen hinter der Insel: geholte Farben leuchten, die übrigen sind blass
    const g = new T.RingGeometry(12, 15.6, 72, 7, 0, PI), p = g.attributes.position, q = []; for (let i = 0; i < p.count; i++) q.push((Math.hypot(p.getX(i), p.getY(i)) - 12) / 3.6, Math.atan2(p.getY(i), p.getX(i)) / PI); g.setAttribute("q", new T.Float32BufferAttribute(q, 2));
    F.bogen = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { zeit: W.stil.U.sZeit, farbe: { value: FARBEN.map((f) => new T.Color(f)) }, an: { value: [0, 0, 0, 0, 0, 0, 0] }, neu: { value: 0 } },
      vertexShader: "attribute vec2 q; varying vec2 v; void main() { v = q; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      fragmentShader: `varying vec2 v; uniform float zeit, neu; uniform vec3 farbe[7]; uniform float an[7]; void main() { float x = clamp( ( 1. - v.x ) * 7., 0., 6.999 ); vec3 f = vec3( 0. ); float a = 0.;
        for ( int i = 0; i < 7; i++ ) { float d = abs( x - float( i ) - .5 ), k = smoothstep( .62, .38, d ), e = an[i]; if ( i == ${TUERKIS} ) e *= 1. - smoothstep( ( 1. - neu ) * 1.1 - .1, ( 1. - neu ) * 1.1, abs( v.y - .5 ) * 2. ); f += k * mix( vec3( .93, .95, 1. ), farbe[i] * ( 1.12 + .1 * sin( v.y * 40. - zeit * 3. ) ), e ); a += k * mix( .3, .86, e ); }
        a = clamp( a, 0., 1. ) * smoothstep( 0., .12, min( v.y, 1. - v.y ) ); gl_FragColor = vec4( f, a );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); F.bogen.position.set(0, -2.5, -23); F.bogen.visible = false; F.bogen.renderOrder = 1; X.buehne.add(F.bogen);
    return F;
  }
  const alle = () => [F.z.gruppe, F.stueck, F.strick, F.gross, F.wand, F.bogen, ...F.berge, ...F.baelle], weg = () => { if (F) { for (const o of alle()) o.visible = false; X.gaeste.forEach((q) => { q.gruppe.position.y = 0; }); } };
  function bogenStand(mit) { F.bogen.material.uniforms.an.value = FARBEN.map((_, i) => i < TUERKIS || i === TUERKIS && mit ? 1 : 0); }
  const puff = (x, y, z, n = 14, g = 1.6) => { K.F.stoss("rauch", { x, y, z }, { farbe: ["#ffffff", "#dcecff"], zahl: n, gross: g, weite: 1 }); K.F.stoss("tropfen", { x, y, z }, { farbe: ["#ffffff", "#c8f4ff"], zahl: n * 2, kraft: 1.3, gross: 1.3, weite: .7 }); };
  const pulver = (x, z, dt, je) => K.F.spur("staub", "rauch", { x, y: .25, z }, dt, je, { farbe: ["#ffffff", "#d4e6ff"], gross: 1.5, weite: .7 });
  const glitzer = (name, o, dt, je = 34) => K.F.spur(name, "glitzer", o, dt, je, { farbe: ["#3fc8e8", "#c8fbff", "#ffffff"], weite: .7, gross: 1.5 });
  const bogenwurf = (o, a, b, u, hoch) => { o.position.set(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * hoch * u * (1 - u), a[2] + (b[2] - a[2]) * u); o.rotation.set(u * 7, 0, u * 5); };
  const KREIS = [[-1.75, 12.75], [1.75, 12.9], [1.5, 15.9]], HELD = [-.35, 12.2], v = new T.Vector3(), v2 = new T.Vector3();
  // Schneeballschlacht: jeder Ball fliegt zu einem anderen Kind, a = Anfangszeit
  const schlacht = (t, orte, an) => F.baelle.forEach((b, i) => { b.visible = an; if (!an) return; b.scale.setScalar(.48); const u = (t * .85 + i * .25) % 1, n = Math.floor(t * .85 + i * .25) + i, A = orte[n % orte.length], B = orte[(n + 1) % orte.length]; bogenwurf(b, [A[0], 1.3, A[1]], [B[0], 1.1, B[1]], u, 1.1); });
  const wurfArm = (q, t, i) => { X.haltung(q, "steht", t); const u = (t * .85 + i * .33) % 1, a = (q.arme || [])[1]; if (a) { a.oben.rotation.set(u < .3 ? 2.7 - u * 6 : 1.0 - u, 0, .2); a.unten.rotation.x = .4; } (q.koerper || q.k).position.y = abs(sin(t * 6 + i)) * .09; };

  const Z0 = [3.0, 8.7], ZIEL = [0, 12.9];
  function anfang(f, dt, t, hoch) {
    const { z, stueck, gross, berge } = F, I = X.insel, s = X.held, g = s.gruppe, w = hoch ? 1 : 0, zy = I.hoehe(...Z0), zg = z.gruppe, { teil } = X;
    zg.visible = true; const liegt = f > 8.35;
    // Kinder spielen, werden eingeschneit, schütteln sich frei
    X.gaeste.forEach((q, i) => { const [x, y] = KREIS[i]; q.gruppe.visible = f < 12.2 || i < 2; q.gruppe.position.set(x, liegt ? -.62 + .05 * sin(t * 9 + i) : 0, y); if (!liegt) { X.schau(q.gruppe, ...(f < 7 ? [KREIS[(i + 1) % 3][0], KREIS[(i + 1) % 3][1]] : Z0), X.e(dt, 6)); if (f < 7) wurfArm(q, t, i); else X.haltung(q, "schreck", t, teil(f, 7.6, 8.1)); } else { X.schau(q.gruppe, ...Z0, 1); X.haltung(q, "steht", t); (q.koerper || q.k).rotation.z = sin(t * 17 + i) * .1 * max(0, 1 - (f - 8.5) / 1.4); } });
    schlacht(t, [...KREIS, HELD], f < 7);
    berge.forEach((b, i) => { const u = teil(f, 8.35, 8.6); b.visible = u > 0 && (i < 3 || f < 11.35); const [x, y] = i < 3 ? KREIS[i] : HELD; b.position.set(x - .1, -.05, y + .05); b.rotation.y = i * 2; const dick = i === 3 ? 1.22 : 1; b.scale.set(1.75 * dick * u, 2 * u * (1 + .25 * sin(u * PI)), 1.9 * dick * u); });
    // Regenbogenstück fällt vom Himmel in den Schnee, schwebt hoch und wird zum Bügel
    const auf = f >= 5.75; z.stueck(auf); stueck.visible = f > 2.5 && !auf; if (stueck.visible) { const land = [Z0[0] - 1.05, zy + .5 + .55 * weich(teil(f, 3.4, 4)), Z0[1] + 1.6]; if (f < 3.4) { const u = teil(f, 2.5, 3.4); stueck.position.set(land[0] - 5 * (1 - u), land[1] + 9 * (1 - u), land[2] - 5 * (1 - u)); stueck.rotation.set(u * 9, u * 7, 0); stueck.scale.setScalar(1); glitzer("fall", stueck.position, dt, 60); } else { const u = weich(teil(f, 4.5, 5.75)); z.buegel.updateWorldMatrix(true, false); v2.setFromMatrixPosition(z.buegel.matrixWorld); v.set(...land); v.y += sin(t * 3) * .06; stueck.position.copy(v).lerp(v2, u); stueck.position.y += sin(u * PI) * .5; stueck.rotation.set(0, -.55 + sin(t * 2) * .35 * (1 - u), sin(t * 2.6) * .12 * (1 - u)); stueck.scale.setScalar(1 + .5 * u); glitzer("fall", stueck.position, dt, 26); } }
    // Zottel
    let art = "traurig"; if (f > 3.0) art = "staunt"; if (f > 4.3) art = "greift"; if (f > 5.2) art = "setztauf"; if (f > 6.2) art = "jubelt"; if (f > 7.0) art = "holt"; if (f > 7.55) art = "wirft"; if (f > 8) art = "steht"; if (f > 8.6) art = "lacht"; if (f > 9.6) art = "winkt"; z.blick = f < 9.3 ? "vor" : null; z.haltung(art, t, 1);
    if (f < 9.3) { zg.position.set(Z0[0], zy, Z0[1]); X.schau(zg, ZIEL[0], ZIEL[1]); }
    else { const u = teil(f, 9.3, 13) ** 1.5 * .5, W_ = I.WEG, j = 24 + u * (W_.length - 28), k = Math.floor(j), a = W_[k], b = W_[k + 1]; v.set(a.x + (b.x - a.x) * (j - k), 0, a.z + (b.z - a.z) * (j - k)); v.y = I.gehen(v.x, v.z); zg.position.lerp(v, X.e(dt, f < 10.2 ? 3.2 : 12)); X.drehen(zg, Math.atan2(a.x - b.x, a.z - b.z), X.e(dt, 5)); if (f > 9.5) pulver(zg.position.x, zg.position.z + 1.2, dt, 34); }
    // Riesenschneeball
    gross.visible = f > 7.0 && f < 8.35; if (f < 7.58) { z.hand.updateWorldMatrix(true, false); gross.position.setFromMatrixPosition(z.hand.matrixWorld); gross.position.y += .55; gross.scale.setScalar(.6 + 2.7 * weich(teil(f, 7.0, 7.45))); gross.userData.von = gross.position.toArray(); } else if (gross.visible) { bogenwurf(gross, gross.userData.von || [3, 3, 9], [.2, .6, 13], teil(f, 7.58, 8.35), 1.5); gross.scale.setScalar(3.3 + 1.4 * teil(f, 7.58, 8.35)); }
    // eigene Figur
    g.visible = true; if (f < 11.3) { g.position.set(HELD[0], liegt ? -.7 + .04 * sin(t * 11) : 0, HELD[1]); if (f < 7) { X.schau(g, ...KREIS[1], X.e(dt, 6)); wurfArm(s, t, 3); } else if (!liegt) { X.schau(g, ...Z0, X.e(dt, 8)); X.haltung(s, "schreck", t, teil(f, 7.6, 8.1)); } else { X.schau(g, zg.position.x, zg.position.z, X.e(dt, 5)); X.haltung(s, "steht", t); } }
    else { const u = teil(f, 11.95, 13.2); if (f < 11.95) { const q = teil(f, 11.3, 11.8); g.position.y = -.7 * (1 - q) + sin(q * PI) * .7; X.haltung(s, "jubel", t, .4); } else { g.position.set(HELD[0] - .5 * u, 0, HELD[1] - 4.6 * u); X.haltung(s, "lauf", t); X.schau(g, g.position.x - .1, g.position.z - 1, X.e(dt, 9)); } }
    X.einmal("fall", 2.5, () => ton.abflug()); X.einmal("land", 3.4, () => { ton.ring(); puff(Z0[0] - 1.1, zy + .3, Z0[1] + 1.6, 6, 1); K.F.stoss("strahl", { x: Z0[0] - 1.1, y: zy + .7, z: Z0[1] + 1.6 }, { farbe: ["#3fc8e8", "#ffffff"], zahl: 12, kraft: 1.3 }); });
    X.einmal("auf", 5.75, () => { ton.booster(); v2.setFromMatrixPosition(z.kopf.matrixWorld); K.F.stoss("strahl", { x: v2.x, y: v2.y + .9, z: v2.z }, { farbe: ["#3fc8e8", "#c8fbff"], zahl: 16, kraft: 1.5 }); K.F.stoss("stern", { x: v2.x, y: v2.y + 1, z: v2.z }, { farbe: ["#3fc8e8", "#ffffff"], zahl: 16, kraft: 1.3, gross: 1.3 }); });
    X.einmal("wurf", 7.58, () => ton.sprung()); X.einmal("platsch", 8.35, () => { ton.knall(); K.F.ruck(.7); puff(0, .8, 13, 16, 2.2); puff(-1.3, .6, 13.2, 8, 1.6); puff(1.4, .6, 13.6, 8, 1.6); }); X.einmal("weg", 9.4, () => { ton.schubs(); }); X.einmal("frei", 11.3, () => { ton.booster(); puff(HELD[0], .5, HELD[1], 9, 1.3); });
    const zx = zg.position.x, zz = zg.position.z;
    X.einstellung([
      [1.8, [-3.8, 10, 29], [-1.4, 2.6, 20.4 + w], [0, 1.2, 6], [0, 1, 13.4], 50, 46],                                // Insel, dann die Schneeballschlacht
      [4.3, [.7, 1.9, 13.3], [.85, 1.7, 12.8], [2.75, 1.7, 8.7], [2.6, 1.45, 9], 56, 52],             // Zottel schaut allein zu, da fällt etwas vom Himmel
      [6.2, [.9, 1.7, 12.7], [1.1, 2.1, 12.4], [2.75, 1.9, 8.9], [2.9, 2.35, 8.8], 54, 46],           // Nah: das Stück wird zum Bügel
      [7.58, [.7, .9, 13], [.5, .9, 13.3], [2.9, 2.3, 8.8], [2.9, 2.9, 8.8], 54, 58],                                   // von unten: er holt aus
      [9.2, [.4, 2.9, 6.9 - w * .5], [.3, 2.4, 7.3 - w * .5], [.1, 1.5, 12.8], [.1, .8, 12.9], 62, 58],                        // Platsch, alle stecken im Schnee
      [11.2, [-1.65, 2.6, 14.5], [-1.75, 2.9, 14.8], [zx - .9 * max(0, zx) / 3, 1.3, zz], [zx * .7, .9, zz], 60, 54],             // über die Köpfe: er saust davon
      [11.95, [-1.9, .7, 8.3], [-1.6, .8, 8.8], [-.35, 1.1, 12.2], [-.35, 1.5, 12.2], 54, 50],                            // Held springt aus dem Schnee
      [13.2, [-.5, 2.2, 17 + w], hoch ? [0, 20, 23.8] : [0, 17, 24], [g.position.x, 1, g.position.z], [0, 0, 2], 50, 46],
    ], t);
  }

  function schluss(f, dt, t, hoch) {
    const { z, stueck, strick, wand, bogen } = F, s = X.held, g = s.gruppe, zg = z.gruppe, w = hoch ? 1 : 0, [bx, bz] = PLAN.bad, { teil } = X; zg.visible = true; g.visible = true;
    if (f < 8.4) {
      const u = teil(f, 0, 1.3), ue = 1 - (1 - u) ** 1.7, mx = bx - .2, mz = bz + .1; X.gaeste.forEach((q) => { q.gruppe.visible = false; }); schlacht(t, KREIS, false);
      // Schlitten kreiselt heran, steckt im Schnee, bis zum Hals
      const drin = f > 1.3 && f < 4.75; z.schlitten(f < 1.3); zg.position.set(mx, f < 1.3 ? 0 : -.02, mz + 8.2 * (1 - ue)); zg.rotation.y = f < 1.3 ? (1 - ue) * 7 : 0; z.blick = "zurueck"; z.stueck(f < 3.45); if (f > 4.75) z.strick(true); if (f > 3.45 && f < 4.75) z.buegel.visible = false;
      z.haltung(f < 1.3 ? "treffer" : f < 3.3 ? "steckt" : f < 4.75 ? "steckt" : f < 5.9 ? "klatscht" : "staunt", t, 1); if (f > 4.75 && f < 5.15) zg.position.y = sin(teil(f, 4.75, 5.15) * PI) * .8; if (f < 1.3) pulver(zg.position.x, zg.position.z + 1, dt, 46);
      wand.visible = f > 4.75 && f < 8.4; wand.position.set(mx, -.05, mz - .1); wand.scale.set(1.15, .34, 1.15);
      // Held rutscht dazu, lacht, schenkt den Strickbügel
      const l = teil(f, .5, 1.9), hx = bx - 2.1, hz = bz + 1.3; g.position.set(hx - .4 * (1 - l), 0, hz + 6 * (1 - l)); if (l < 1) { X.haltung(s, "lauf", t); g.rotation.y = 0; } else { X.schau(g, f < 5.6 ? mx : 0, f < 5.6 ? mz + .6 : -23, X.e(dt, 8)); X.haltung(s, f < 3.2 ? "klatschen" : f < 4.7 ? "hebt" : f < 5.8 ? "jubel" : "steht", t, .7); }
      // Stück löst sich, steigt zum Himmel
      const kopf = [mx, 3.3, mz]; stueck.visible = f >= 3.45 && f < 7.1; if (stueck.visible) { const a = weich(teil(f, 3.45, 4.5)), b = teil(f, 5.7, 7.1); const o = [kopf[0] + .25 * a, kopf[1] - .5 + 1.55 * a + sin(t * 3) * .05, kopf[2] + .3 * a], q = b * b * (3 - 2 * b); stueck.position.set(o[0] * (1 - q), o[1] + (10.8 - o[1]) * q + sin(q * PI) * 1.2, o[2] + (-22.7 - o[2]) * q); stueck.rotation.set(0, sin(t * 1.5) * .4 + b * 6.28, 0); stueck.scale.setScalar(1.5 + b * 1.7); glitzer("steigt", stueck.position, dt, b > 0 ? 70 : 24); }
      strick.visible = f > 4.15 && f < 4.75; if (strick.visible) { const q = teil(f, 4.15, 4.75); bogenwurf(strick, [hx, 2.3, hz], [mx, 2.9, mz + .1], weich(q), .7); strick.rotation.set(0, q * 6.28, 0); strick.scale.setScalar(1.1 + .3 * q); }
      bogen.visible = f > 5.6; bogenStand(true); bogen.material.uniforms.neu.value = 1 - weich(teil(f, 6.95, 8.1));
      X.einmal("rutsch", .05, () => ton.schubs()); X.einmal("rums", 1.28, () => { ton.knall(); K.F.ruck(.7); puff(mx, 1, mz + .6, 18, 2.4); puff(mx, 2, mz + .4, 10, 1.8); }); X.einmal("loest", 3.45, () => { ton.ring(); K.F.stoss("strahl", { x: mx, y: 3.3, z: mz }, { farbe: ["#3fc8e8", "#ffffff"], zahl: 12, kraft: 1.3 }); });
      X.einmal("pop", 4.75, () => { ton.booster(); puff(mx, 1, mz + .5, 12, 1.8); K.F.konfetti({ x: mx, y: 2.6, z: mz + .6 }, { zahl: 16, kraft: .9 }); }); X.einmal("hoch", 5.7, () => ton.abflug()); X.einmal("da", 7.0, () => { ton.rekord(); K.F.ruck(.25); });
      X.einstellung([
        [1.3, [bx - 5, 1.7, bz + 1.0], [bx - 4.6, 1.8, bz + 2.4], [mx, 1.6, zg.position.z], [mx, 1.6, zg.position.z], 62, 56],   // kreiselnder Schlitten
        [3.4, [bx - .9, 1.9, bz + 8.2 + w], [bx - .7, 2.1, bz + 7.3 + w], [mx - .75, 1.7, mz], [mx - .75, 1.8, mz], 54, 53],        // Schneemann mit Eimer
        [5.6, [bx - 1.2, 2.2, bz + 8 + w * 1.2], [bx - 1, 2.4, bz + 7.6 + w * 1.2], [mx - .75, 2.3, mz + .3], [mx - .75, 2.4, mz + .3], 50],   // Bügel gegen Bügel
        [8.4, [.5, 2.2, -4.5], [.4, 2.4, -3.9], [mx * .8, 2.6, -12], [0, 8.6, -23], 54, hoch ? 74 : 60],                       // das Türkis fliegt in den Regenbogen
      ], t);
    } else {                                                // alle spielen zusammen
      if (!X.film.da.has("fest")) { X.film.da.add("fest"); X.schnitt(); ton.rekord(); stueck.visible = strick.visible = wand.visible = false; z.schlitten(false); z.strick(true); z.blick = "vor"; s.koerper.position.y = 0; }
      bogen.visible = true; bogenStand(true); bogen.material.uniforms.neu.value = 0; const q = f - 8.4, treff = q > 1.55 && q < 2.6, orte = [...KREIS.slice(0, 2), [0, 11.3]];
      X.gaeste.forEach((c, i) => { const [x, y] = [[-2.1, 13.2], [2.1, 13.3], [2.6, 15.2]][i]; c.gruppe.visible = true; c.gruppe.position.set(x, 0, y); X.schau(c.gruppe, x * .55, 20); if (i < 2 && q < 2.6) wurfArm(c, t, i); else X.haltung(c, "jubel", t + i * .5, .8); });
      g.position.set(-.95, 0, 12.5); X.schau(g, -.5, 20); X.haltung(s, q < 1.2 ? "winkt" : "jubel", t, .8);
      zg.position.set(.75, 0, 11.2); X.schau(zg, .2, 20); z.haltung(treff ? "lacht" : q < 1.55 ? "winkt" : "jubelt", t, 1);
      schlacht(t, orte, q < 2.8); F.gross.visible = q > .95 && q < 1.55; if (F.gross.visible) { F.gross.scale.setScalar(1.3); bogenwurf(F.gross, [-.45, 1.5, 13.5], [.55, 2.35, 12.1], teil(q, .95, 1.55), .9); }
      X.einmal("volltreffer", 8.4 + 1.55, () => { ton.knall(); puff(.55, 2.3, 12.2, 9, 1.3); }); X.feuerwerk(dt, .42);
      if (q < 2.4) { const u = weich(q / 2.4); X.kPos.set(...X.mix3([1.4, 3.1, 18.4 + w], [-.3, 3.3, 18.9 + w], u)); X.kZiel.set(...X.mix3([.1, 1.8, 12], [0, 1.9, 12], u)); X.film.fov = 55; } else { const u = weich((q - 2.4) / 2.4); X.kPos.set(...X.mix3([-.3, 3.3, 18.9 + w], [0, 7.5, 31], u)); X.kZiel.set(...X.mix3([0, 1.9, 12], [0, 4.6, 2], u)); X.film.fov = 55 + (hoch ? 1 : -5) * u; }
    }
  }

  return {
    boss: zottel, darsteller: () => F ? [[F.z.gruppe, 2.6, 1.6], [F.stueck, .9, 0], [F.strick, .9, 0], [F.gross, 1.6, 0], [F.wand, 1.9, .5]] : [], weg,
    filme: {
      anfang: { dauer: 13.2, start() { bauen(); weg(); F.z.schlitten(true); F.z.strick(false); }, bild: anfang, ende: weg },
      schluss: { dauer: 13.2, start() { bauen(); weg(); F.z.schlitten(true); F.z.strick(false); F.z.stueck(true); }, bild: schluss, ende: weg },
    },
  };
}

// Sonderphase „Riesen-Wollknäuel“: Fröbelinchen balanciert auf einem Wollknäuel durchs Kita-Zimmer. Was klein genug ist, bleibt kleben,
// und das Knäuel wächst: erst Knöpfe und Stifte, dann Bücher und Teddys, am Ende Tische und Anke samt Kaffee.
// Den Rahmen (Zeit, Blende, Anzeige, Licht) stellt lauf.js, Abschnitt „Zusatzlevel“.
export function knaeuel(K) {
  const { THREE: T, W, handy, kamera } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const START = .3, ZIEL = 200, BX = 7.4, ZN = -7.6, ZS = 7.6, WAND = -9;   // START = Radius in m, ZIEL = Durchmesser in cm, Laufbereich
  const ROT = ["#ff6b7f", "#ffb63e", "#4fb8a8", "#6f8cf0", "#b07ae8", "#ff8f5a", "#7cc65a"], PASTELL = ["#ffb0a8", "#ffd98a", "#a4e0c8", "#a8c4f8", "#d8b8f4", "#ffc4a0"], W0 = "#ffffff";
  // ab = Radius, ab dem es klebt · v = Zuwachs (Radius hoch 3) · r = Größe · y = Mitte über dem Boden · p = Punkte
  const SACHEN = [
    { id: "knopf", n: 26, ab: 0, v: .0024, r: .11, y: .03, p: 10, f: ROT, bau: (b) => b.add(new T.CylinderGeometry(.115, .12, .045, 14), W0, { ao: 0 }).add(new T.TorusGeometry(.1, .024, 5, 14).rotateX(Math.PI / 2), "#f4ecff", { y: .025, ao: 0 }).add(new T.CylinderGeometry(.018, .018, .054, 6), "#6a5a90", { x: .03, ao: 0 }).add(new T.CylinderGeometry(.018, .018, .054, 6), "#6a5a90", { x: -.03, ao: 0 }) },
    { id: "stift", n: 26, ab: 0, v: .0032, r: .17, y: .035, p: 10, f: ROT, bau: (b) => b.add(new T.CylinderGeometry(.034, .034, .36, 6), W0, { rz: Math.PI / 2, ao: 0 }).add(new T.ConeGeometry(.034, .09, 6), "#ffe6c0", { x: .225, rz: -Math.PI / 2, ao: 0 }).add(new T.ConeGeometry(.014, .036, 5), W0, { x: .256, rz: -Math.PI / 2, ao: 0 }).add(new T.CylinderGeometry(.035, .035, .04, 6), "#fff4e0", { x: -.19, rz: Math.PI / 2, ao: 0 }) },
    { id: "klotz", n: 22, ab: .3, v: .0046, r: .13, y: .1, p: 15, f: ROT, bau: (b) => b.add(rbox(.2, .2, .2, .025, 1), W0, { art: 2, ao: .15 }).add(SO.sternForm(.05, .55, .02), "#fffaf0", { y: .105, rx: -Math.PI / 2, ao: 0 }) },
    { id: "becher", n: 12, ab: .4, v: .011, r: .16, y: .14, p: 25, f: PASTELL, bau: (b) => b.add(rzyl(.1, .13, .28, .02, 14), W0, { ao: .2 }).add(new T.TorusGeometry(.07, .022, 6, 12), W0, { x: .15, ao: 0 }).add(rzyl(.11, .11, .01, .004, 14), "#8a5a4a", { y: .137, ao: 0 }) },
    { id: "buch", n: 14, ab: .42, v: .015, r: .24, y: .05, p: 25, f: ROT, bau: (b) => b.add(rbox(.36, .1, .46, .015, 1), W0, { ao: .1 }).add(rbox(.34, .07, .45, .005, 1), "#fff6e0", { x: .02, ao: 0 }).add(rbox(.2, .012, .1, .004, 1), "#fff6e0", { y: .05, z: -.08, ao: 0 }) },
    { id: "ente", n: 10, ab: .46, v: .019, r: .2, y: .17, p: 30, f: ["#ffffff"], bau: (b) => b.add(kugel(.18, 14, 10), "#ffb81e", { sz: 1.3, sy: .82, oben: "#ffec70", ao: .15 }).add(kugel(.115, 12, 9), "#ffc82a", { y: .19, z: .12, oben: "#ffee80", ao: 0 }).add(kugel(.05, 8, 6), "#ff7a2e", { y: .17, z: .24, sy: .5, sx: 1.2, ao: 0 }).add(kugel(.018, 6, 5), "#2a2448", { x: .06, y: .22, z: .21, ao: 0 }).add(kugel(.018, 6, 5), "#2a2448", { x: -.06, y: .22, z: .21, ao: 0 }).add(new T.ConeGeometry(.06, .13, 7), "#ffc82a", { y: .06, z: -.24, rx: -.9, ao: 0 }) },
    { id: "ball", n: 9, ab: .58, v: .05, r: .3, y: .3, p: 40, f: PASTELL, bau: (b) => b.add(kugel(.3, 18, 14), W0, { ao: .15, fn: (f, o) => { if (Math.sin(Math.atan2(o.x, o.z) * 3) > .3) f.lerp(new T.Color("#ff6b7f"), .85); if (Math.abs(o.y) > .25) f.set("#fff6e4"); } }) },
    { id: "topf", n: 6, ab: .62, v: .055, r: .3, y: .3, p: 40, f: ["#ffffff"], bau: (b) => SO.pflanze(b, 0, -.3, 0, .95, "#f08a6a", "#3f9c6a", "#a8dc7a", 2) },
    { id: "teddy", n: 9, ab: .68, v: .075, r: .34, y: .36, p: 50, f: ["#ffffff", "#ffd8c8", "#ffe8b0"], bau: (b) => { const u = "#b8764a", o = "#e8b07c"; b.add(kugel(.22, 11, 8), u, { y: -.12, sy: 1.05, oben: o, art: 3 }).add(kugel(.19, 11, 8), u, { y: .2, oben: o, art: 3, ao: .1 }).add(kugel(.08, 8, 6), "#ffe4c0", { y: .15, z: .15, ao: 0 }).add(kugel(.025, 6, 5), "#4a2a3a", { y: .19, z: .225, ao: 0 });
      for (const s of [-1, 1]) b.add(kugel(.075, 8, 6), u, { x: s * .15, y: .35, oben: o, ao: 0 }).add(kugel(.075, 7, 6), u, { x: s * .24, y: -.04, z: .05, rz: s * .9, sy: 1.9, oben: o, ao: 0 }).add(kugel(.085, 7, 6), u, { x: s * .14, y: -.29, z: .16, rx: 1.4, sy: 1.8, oben: o, ao: 0 }).add(kugel(.022, 6, 5), "#2a2448", { x: s * .07, y: .24, z: .165, ao: 0 }); b.add(rbox(.16, .06, .05, .02, 1), "#ff5a78", { y: .04, z: .17, ao: 0 }); } },
    { id: "stuhl", n: 9, ab: .9, v: .16, r: .5, y: .5, p: 80, f: PASTELL, bau: (b) => { b.add(rbox(.72, .08, .66, .035, 1), "#fff0dc", { y: .02, art: 2 }).add(rbox(.7, .26, .07, .03, 1), "#fff0dc", { y: .5, z: -.3, art: 2 }); for (const x of [-1, 1]) { for (const z of [-1, 1]) b.add(rzyl(.035, .042, .5, .015, 8), W0, { x: x * .3, y: -.25, z: z * .27 }); b.add(kapsel(.032, .6, 7), W0, { x: x * .3, y: .32, z: -.3, ao: 0 }); } } },
    { id: "hocker", n: 7, ab: .86, v: .13, r: .42, y: .26, p: 70, f: ROT, bau: (b) => b.add(rzyl(.36, .4, .5, .12, 20), W0, { art: 3, ao: .35 }).add(new T.TorusGeometry(.385, .02, 5, 24).rotateX(Math.PI / 2), "#fff4e0", { y: .12, ao: 0 }) },
    { id: "tisch", n: 4, ab: 1.16, v: .42, r: .8, y: .42, p: 150, f: ["#ffffff"], bau: (b) => { b.add(rzyl(.95, .95, .1, .045, 28), "#f0a860", { y: .38, oben: "#ffdca8", art: 2 }); for (let i = 0; i < 4; i++) { const w = i * Math.PI / 2 + .8; b.add(rzyl(.05, .07, .76, .02, 9), ROT[i], { x: Math.cos(w) * .68, y: -.04, z: Math.sin(w) * .68 }); } b.add(rbox(.5, .012, .36, .004, 1), "#fffaf0", { x: .3, y: .436, z: .2, ry: .4, ao: 0 }).add(rzyl(.09, .11, .2, .02, 12), "#6f8cf0", { x: -.3, y: .53, z: -.1, ao: .2 }); for (let i = 0; i < 4; i++) b.add(kapsel(.016, .2, 5), ROT[(i + 1) % 7], { x: -.3 + Math.sin(i * 2) * .04, y: .66, z: -.1 + Math.cos(i * 2) * .04, rz: Math.sin(i * 2) * .25, ao: 0 }); } },
    { id: "kommode", n: 4, ab: 1.22, v: .46, r: .72, y: .55, p: 150, f: ["#ffffff"], bau: (b) => { b.add(rbox(1.2, 1.1, .56, .05, 1), "#f0b070", { oben: "#ffe0b0", art: 2 }); for (let i = 0; i < 6; i++) { const x = (i % 2 - .5) * .56, y = -.34 + (i >> 1) * .34; b.add(rbox(.5, .28, .05, .02, 1), PASTELL[i], { x, y, z: .28, ao: .1 }).add(kugel(.035, 7, 6), "#fffaf0", { x, y, z: .32, ao: 0 }); } } },
  ];
  const gruppe = new T.Group(), ball = new T.Group(); gruppe.visible = false; gruppe.add(ball);
  const Z = { r: START, vol: START ** 3, x: 0, z: 2, y: START, vx: 0, vz: 0, hebt: 0, sr: START, stueck: 0, serie: 0, serieT: 0, dinge: [], schluss: -1, puff: 0, gross: 0 };
  const stock = K.knueppel(), v = new T.Vector3(), v2 = new T.Vector3(), achse = new T.Vector3(), q = new T.Quaternion(), qi = new T.Quaternion(), m4 = new T.Matrix4(), eins = new T.Vector3(1, 1, 1), sk = new T.Vector3(), eu = new T.Euler();
  const KLOTZ = new T.MeshBasicMaterial();
  let wolle = null, anke = null, deko = null, ankeDing = null;
  let saat = 1; const zz = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
  const cm = () => Math.round(Z.r * 200);

  function bauen() {
    const b = new Bau(), gl = new Bau(), zw = new Bau(), fest = W.weihnachten;
    // Boden, Teppiche mit Straßen, Kreisen und Punkten
    const bo = SO.dielenBoden(40, 44); bo.position.z = 6; gruppe.add(bo);
    gl.add(rzyl(3.3, 3.3, .02, .008, 48), "#6f7ce0", { x: -1.2, y: .01, z: 2.4, art: 3, ao: 0, fn: (f, o) => { const r = Math.hypot(o.x + 1.2, o.z - 2.4); f.set(r > 3 ? "#ffcf6a" : r > 2.2 ? "#7f8cf0" : r > 1.3 ? "#ffa49a" : "#ffe6b8"); } });
    { const g = new T.RingGeometry(0, 3.28, 48, 14).rotateX(-Math.PI / 2); gl.add(g, "#ffffff", { x: -1.2, y: .023, z: 2.4, art: 3, ao: 0, fn: (f, o) => { const r = Math.hypot(o.x + 1.2, o.z - 2.4); f.set(r > 2.95 ? "#ffcf6a" : r > 2.1 ? "#7f8cf0" : r > 1.2 ? "#ffa49a" : "#ffe6b8"); } }); }
    gl.add(rbox(4.6, .024, 3, .01, 1), "#4fae98", { x: 4, y: .012, z: -4.4, art: 3, oben: "#7fd4b4", ao: 0 }).add(rbox(4.2, .026, 2.6, .01, 1), "#a8e4c4", { x: 4, y: .013, z: -4.4, art: 3, ao: 0 });
    gl.add(rbox(3.4, .024, 2.6, .01, 1), "#f08a78", { x: -5, y: .012, z: -5, art: 3, oben: "#ffb49a", ao: 0 });
    // Wände: hinten drei Bogenfenster, seitlich Bilder und Garderobe
    SO.wand(b, 26, 15, "#ffd6a4", "#fff0d2", { z: WAND });
    for (const s of [-1, 1]) SO.wand(b, 36, 15, "#f8b8a4", "#ffe2c8", { x: s * 9, z: 7, ry: -s * Math.PI / 2 });
    b.add(rbox(18, 1.15, .1, .04), "#6fc0b0", { y: .57, z: WAND + .05, oben: "#a4e0c8", art: 2, ao: .3 }).add(rbox(18, .1, .2, .04), "#fff4e0", { y: 1.18, z: WAND + .08, ao: .1 });
    for (const s of [-1, 1]) b.add(rbox(.1, 1.15, 34, .04), "#6fc0b0", { x: s * 8.95, y: .57, z: 7, oben: "#a4e0c8", art: 2, ao: .3 }).add(rbox(.2, .1, 34, .04), "#fff4e0", { x: s * 8.92, y: 1.18, z: 7, ao: .1 });
    const fenster = [[0, 3.4, 3.7], [-5.2, 2.8, 3.3], [5.2, 2.8, 3.3]], glas = new Bau();
    for (const [x, br, h] of fenster) {
      b.add(SO.bogenRahmen(br, h, .2, .24), "#fff0d8", { x, y: 1.7, z: WAND, oben: "#ffffff", ao: .15 }); glas.add(SO.bogen(br, h), "#ffffff", { x, y: 1.7, z: WAND + .02, ao: 0 });
      b.add(rbox(.08, h - .2, .1, .03, 1), "#fff4e2", { x, y: 1.7 + h / 2 - .1, z: WAND + .08, ao: 0 }).add(rbox(br, .08, .1, .03, 1), "#fff4e2", { x, y: 1.7 + h * .5, z: WAND + .08, ao: 0 }).add(rbox(br + .6, .13, .42, .05), "#fff4e2", { x, y: 1.6, z: WAND + .2 });
      for (const s of [-1, 1]) zw.add(SO.vorhang(.8, h + .5, 3, .1, .35), "#ff8f8a", { x: x + s * (br / 2 + .1), y: 1.95 + h, z: WAND + .26, sx: -s, oben: "#ffc4a8", ao: .1 });
      SO.pflanze(b, x + br * .3, 1.66, WAND + .24, .9, "#7a6cd0", "#2f9f7a", "#b4dc7a", x + 2);
    }
    gruppe.add(SO.aussicht(glas.geo(), { ...SO.AUSSICHT[fest ? "schneetag" : "tag"], heben: .1 }));
    bo.spiegel(WAND, fenster.map(([x, br, h]) => [x, 1.7, br, h]), "#ffe2b8");
    // Kinderbilder an den Seitenwänden, Wimpel quer durchs Zimmer
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -6.6 + i * 2.5, y = 2.5 + Math.sin(i * 2.1) * .25; b.add(rbox(.05, 1.05, 1.35, .02, 1), "#fffaf0", { x: s * 8.95, y, z, rx: Math.sin(i * 3) * .05, ao: 0 }).add(kugel(.26, 12, 8), ROT[(i + (s > 0 ? 3 : 0)) % 7], { x: s * 8.91, y: y + .05, z: z - .25, sx: .08, ao: 0 }).add(kugel(.18, 10, 7), ROT[(i + 2) % 7], { x: s * 8.91, y: y - .12, z: z + .3, sx: .08, sz: 1.3, ao: 0 }); }
    const bogenY = (x) => 5.9 - .5 * Math.cos(x / 9 * Math.PI * 1.5) ** 2, kp = []; for (let i = 0; i <= 36; i++) { const x = -9 + i * .5; kp.push([x, bogenY(x), WAND + .7]); }
    zw.add(SO.rohr(kp, .015, 70, 4), "#fff0d4", { ao: 0 }); for (let i = 0; i < 30; i++) { const x = -8.7 + i * .6, s = new T.Shape(); s.moveTo(-.2, 0); s.lineTo(.2, 0); s.quadraticCurveTo(.12, -.26, 0, -.42); s.quadraticCurveTo(-.12, -.26, -.2, 0); zw.add(new T.ShapeGeometry(s, 4), ROT[i % 7], { x, y: bogenY(x), z: WAND + .71, ao: 0 }); }
    // Regal links und Bauecke rechts, fest an der Wand
    for (const [x, z, r] of [[-8.55, -3.4, Math.PI / 2], [8.55, 1.6, -Math.PI / 2]]) { const m = SO.matrix(x, 0, z, r); gl.add(rbox(3, 1.3, .1, .03, 1), "#e89a5a", { in: m, y: .65, z: -.2, art: 2, oben: "#ffcf98" }); for (const y of [.05, .66, 1.3]) gl.add(rbox(3.1, .08, .6, .03, 1), "#f4b070", { in: m, y, oben: "#ffdcaa", art: 2, ao: .1 }); for (const q of [-1.5, -.5, .5, 1.5]) gl.add(rbox(.08, 1.3, .58, .03, 1), "#f4b070", { in: m, x: q, y: .66, oben: "#ffdcaa", art: 2, ao: .2 });
      for (let i = 0; i < 14; i++) { const h = .3 + (i * 7 % 5) * .035; gl.add(rbox(.13, h, .34, .015, 1), ROT[i % 7], { in: m, x: -1.35 + i * .2 + (i > 4 ? .06 : 0), y: .7 + h / 2, ao: .1 }); } for (let i = 0; i < 3; i++) gl.add(rbox(.7, .4, .46, .06, 1), PASTELL[i + 1], { in: m, x: -1 + i, y: .3, ao: .2 }); gl.add(kugel(.22, 16, 12), "#4fa8e0", { in: m, x: 1, y: 1.6, oben: "#b0ecc8", ao: .1 }).add(rzyl(.12, .04, .1, .02, 12), "#ffcf6a", { in: m, x: 1, y: 1.38, ao: 0 }); }
    const n1 = b.netz(M.matt), n2 = gl.netz(M.glanz); n1.castShadow = false; gruppe.add(n1, n2, zw.netz(M.zwei, false));
    for (const [x] of fenster) { const f = SO.lichtfleck(2.8, 5, "#ffd9a0", .3, .2); f.position.set(x + .5, .03, WAND + 3); gruppe.add(f); }
    gruppe.add(SO.schweben(26, 12, 5, 12, "#ffe6b8", .035, .5));
    if (fest) { const t = W.weihnachtsbaum(); t.position.set(-7.4, 0, -7.7); gruppe.add(t); const li = []; for (let i = 0; i < 44; i++) { const x = -8.8 + i * .41; li.push([x, 5.25 - .22 * Math.abs(Math.sin(i * .5)), WAND + .4]); } gruppe.add(SO.lichter(li, undefined, .07)); }
    // Wollknäuel: Kern und gewickelte Fäden in drei Lagen
    const w = new Bau(); w.add(kugel(.972, 26, 18), "#e84a6e", { ao: 0 });
    for (let i = 0; i < 44; i++) { const g = new T.TorusGeometry(.985 - (i % 3) * .012, .052, 4, 30), y = i * 2.39996, lage = i % 6 / 6 * Math.PI; q.setFromEuler(eu.set(lage + Math.sin(i * 5.1) * .22, y * .31, Math.floor(i / 6) * .09)); g.applyQuaternion(q); w.add(g, ["#ff5f80", "#ff7d92", "#f04a72"][i % 3], { ao: 0 }); }
    wolle = w.netz(SO.klon(M.matt), false); const s = new T.Mesh(kugel(1, 16, 12), new T.MeshBasicMaterial()); s.castShadow = true; s.layers.set(1); wolle.add(s); ball.add(wolle);
    // Sachen: je Art ein Instanznetz
    for (const a of SACHEN) { const bb = new Bau(); a.bau(bb); const geo = bb.geo(), m = new T.InstancedMesh(geo, a.id === "topf" ? M.zwei : a.id === "buch" || a.id === "teddy" ? M.matt : M.glanz, a.n); m.castShadow = a.id === "stuhl" || a.id === "tisch"; m.receiveShadow = true; m.frustumCulled = false; const c = new T.Color(); for (let i = 0; i < a.n; i++) m.setColorAt(i, c.set(a.f[i % a.f.length])); a.m = m; gruppe.add(m);
      if (!m.castShadow && a.r > .12) { geo.computeBoundingBox(); const bb2 = geo.boundingBox, g = bb2.getSize(v), rund = a.id === "ball" || a.id === "teddy" || a.id === "ente" || a.id === "topf", f = rund ? new T.SphereGeometry(.5, 8, 6) : new T.BoxGeometry(1, 1, 1); f.scale(g.x, g.y, g.z); bb2.getCenter(v2); f.translate(v2.x, v2.y, v2.z);   // Schatten aus einfachen Formen (Ebene 1)
        const s2 = new T.InstancedMesh(f, KLOTZ, a.n); s2.instanceMatrix = m.instanceMatrix; s2.castShadow = true; s2.frustumCulled = false; s2.layers.set(1); gruppe.add(s2); } }
    // Anke trinkt gerade Kaffee
    anke = W.person("anke"); anke.gruppe.traverse(o => { if (o.isMesh) o.castShadow = false; }); deko = new T.Group(); { const s = new T.Mesh(new T.CapsuleGeometry(.3, .85, 3, 8).translate(0, .75, 0), KLOTZ); s.castShadow = true; s.layers.set(1); deko.add(anke.gruppe, s); }
    const ka = new Bau(); ka.add(rzyl(.05, .062, .13, .012, 14), "#fff4e4", { ao: .1 }).add(new T.TorusGeometry(.035, .011, 5, 10), "#fff4e4", { x: .07, ao: 0 }).add(rzyl(.053, .053, .006, .002, 12), "#6a3a2a", { y: .064, ao: 0 }); const kn = ka.netz(M.glanz, false); kn.position.set(.3, .95, .32); deko.add(kn); gruppe.add(deko);
    stellen(); gruppe.updateMatrixWorld(true);
  }

  // Sachen verteilen: Kleines um den Start, Großes am Rand. Immer dieselbe Aufteilung ist langweilig, darum je Runde neu gewürfelt.
  function stellen() {
    saat = 1 + Math.floor(Math.random() * 2e9); Z.dinge = [];
    const frei = (x, z, r) => { for (const d of Z.dinge) if (Math.hypot(d.x - x, d.z - z) < (d.a.r + r) * 1.05 + .06) return false; return Math.hypot(x, z - 2) > .9 + r; };
    const platz = (a, i, rmin, rmax) => { let x = 0, z = 0; for (let t = 0; t < 60; t++) { x = (zz() * 2 - 1) * (BX - a.r * .4); z = ZN + .4 + zz() * (ZS - ZN - .8); const d = Math.hypot(x / BX, (z - 1) / 8); if ((d >= rmin && d <= rmax || t > 40) && frei(x, z, a.r)) break; } Z.dinge.push({ a, i, x, z, y: a.y, dreh: zz() * 6.28, q: new T.Quaternion(), los: null, stoss: 0, sx: 0, sz: 0 }); };
    for (const a of [...SACHEN].reverse()) for (let i = 0; i < a.n; i++) platz(a, i, a.ab > 1.1 ? .72 : a.ab > .8 ? .45 : a.ab > .5 ? .3 : 0, a.ab < .3 ? .75 : 1.3);
    ankeDing = { a: { id: "anke", ab: 1.12, v: .5, r: .55, y: .75, p: 300 }, x: 3.2, z: -5.6, y: .75, dreh: -.3, q: new T.Quaternion(), los: null, stoss: 0, sx: 0, sz: 0, person: true };
    for (let i = Z.dinge.length - 1; i >= 0; i--) { const d = Z.dinge[i]; if (Math.hypot(d.x - ankeDing.x, d.z - ankeDing.z) < d.a.r + .75) { d.x += d.x > ankeDing.x ? 1.3 : -1.3; d.x = Math.max(-BX, Math.min(BX, d.x)); } }
    Z.dinge.push(ankeDing); for (const d of Z.dinge) { d.q.setFromEuler(eu.set(0, d.dreh, 0)); setzen(d, 1); }
  }
  function setzen(d, s) {                                // Lage in der Welt, bei Festgeklebtem aus der Drehung des Knäuels
    if (d.los) { v.copy(d.los.o).applyQuaternion(ball.quaternion).add(ball.position); q.copy(ball.quaternion).multiply(d.los.q); } else { v.set(d.x, d.y + (d.stoss > 0 ? Math.sin(d.stoss * Math.PI) * .1 : 0), d.z); q.copy(d.q); if (d.stoss > 0) { q.multiply(qi.setFromEuler(eu.set(0, 0, Math.sin(d.stoss * 14) * d.stoss * .2))); } }
    if (d.person) { v2.set(0, -d.a.y, 0).applyQuaternion(q); deko.position.copy(v).add(v2); deko.quaternion.copy(q); return; }
    m4.compose(v, q, sk.setScalar(s)); d.a.m.setMatrixAt(d.i, m4); d.a.m.instanceMatrix.needsUpdate = true;
  }
  function kleben(d) {
    ball.position.set(Z.x, Z.y, Z.z); qi.copy(ball.quaternion).invert();
    v.set(d.x - Z.x, Math.max(-.5, (d.y - Z.y) / Z.r) * Z.r, d.z - Z.z).normalize().multiplyScalar(Z.r * .94 + d.a.r * (d.person ? .15 : .22));
    d.los = { o: v.clone().applyQuaternion(qi), q: qi.clone().multiply(d.q), weg: false };
    const alt = cm(); Z.vol += d.a.v; Z.stueck++; Z.r = Math.cbrt(Z.vol); Z.puff = 1; Z.serie = Z.serieT > 0 ? Z.serie + 1 : 1; Z.serieT = .9;
    K.lohn(d.a.p, d.a.p >= 40 ? 1 : 0); K.R.knaeuel = Math.max(K.R.knaeuel || 0, cm());
    v.set(d.x, Z.y + Z.r * .8 + .3, d.z);
    if (d.person) { K.T.kichern(); K.T.rekord(); K.meldung("Anke klebt fest!", "Samt Kaffee · +300 Punkte"); K.funkeln(v, "#ffd23f", 8); }
    else { if (d.a.p >= 40) { K.zahl(`+${d.a.p}`, v, "#ffd23f"); K.funkeln(v, "#ffd23f", 5); K.T.stern(Z.serie); } else K.T.folie(); }
    if (alt < ZIEL && cm() >= ZIEL) K.meldung("2 Meter!", "Roll weiter, da geht noch mehr");
    else for (const [s, t] of [[84, "Jetzt kleben auch Bücher"], [136, "Jetzt kleben auch Teddys"], [180, "Jetzt kleben sogar Stühle"]]) if (alt < s && cm() >= s) { K.meldung(t + "!", ""); K.T.booster(); }
  }

  return {
    id: "knaeuel", name: "Riesen-Wollknäuel", zeichen: "🧶", dauer: 40, lied: 1, licht: "kita", gruppe, bauen,
    stimmung: { farbe: "#fff6ea", saett: 1.1, kontrast: 1.12, glanz: .35, licht: 1.7, himmel: .85 },
    ansage: "Im Kita-Zimmer liegt ein Wollknäuel …", start: ["Riesen-Wollknäuel!", "Roll über alles, was kleiner ist als dein Knäuel"],
    tipp: handy ? "Zieh dahin, wo es rollen soll" : "Pfeiltasten oder Maus ziehen", nurGedrueckt: true,
    anzeige: () => `🧶 ${cm()} von ${ZIEL} cm${cm() >= ZIEL ? " ✓" : ""}`,
    ziehen: stock.ziehen, loslassen: stock.loslassen,
    beginnen() {
      stock.neu(0, -1); Object.assign(Z, { r: START, vol: START ** 3, sr: START, x: 0, z: 2, y: START, vx: 0, vz: 0, hebt: 0, stueck: 0, serie: 0, serieT: 0, schluss: -1, puff: 0, blick: 0, kx: 0, kz: 2, prall: 0 });
      ball.quaternion.identity(); ball.position.set(0, START, 2); stellen(); K.R.knaeuel = K.R.knaeuel || 0;
    },
    enden() {},
    schritt(dt, spielt) {
      const [rx, rz] = stock.richtung(), tempo = spielt ? 2.5 + Z.r * 1.35 : 0, zieh = Math.min(1, dt * (spielt ? 4.6 : 2.4));
      if (Z.schluss >= 0) Z.schluss += dt;
      Z.vx += (rx * tempo - Z.vx) * zieh; Z.vz += (rz * tempo - Z.vz) * zieh;
      Z.sr += (Z.r - Z.sr) * Math.min(1, dt * 7); Z.puff = Math.max(0, Z.puff - dt * 4); Z.serieT -= dt; Z.prall -= dt;
      let x = Z.x + Z.vx * dt, z = Z.z + Z.vz * dt; const rand = Z.sr * .55;
      if (Math.abs(x) > BX + .9 - rand - .3) { x = Math.sign(x) * (BX + .6 - rand); Z.vx *= -.35; } if (z < ZN - .7 + rand) { z = ZN - .7 + rand; Z.vz *= -.35; } if (z > ZS) { z = ZS; Z.vz *= -.35; }
      const dx = x - Z.x, dz = z - Z.z, weit = Math.hypot(dx, dz); Z.x = x; Z.z = z;
      if (weit > 1e-5) { achse.set(dz / weit, 0, -dx / weit); q.setFromAxisAngle(achse, weit / Z.sr); ball.quaternion.premultiply(q).normalize(); }
      // Festgeklebtes: tief Verschlucktes ausblenden, Überstehendes hebt das Knäuel ein wenig an, dadurch eiert es
      let hub = 0;
      for (const d of Z.dinge) {
        if (d.los) { if (d.los.weg) continue; const l = d.los.o.length(), soll = Z.sr * .94 + d.a.r * -.12; if (l < soll) { if (soll - l > d.a.r * 1.5 && !d.person) { d.los.weg = true; continue; } if (d.a.p >= 40) d.los.o.setLength(Math.min(soll, l + dt * .5)); }
          v.copy(d.los.o).applyQuaternion(ball.quaternion); hub = Math.max(hub, -v.y + d.a.r * .45 - Z.sr); continue; }
        if (d.stoss > 0) { d.stoss = Math.max(0, d.stoss - dt * 2); d.x = Math.max(-BX - .3, Math.min(BX + .3, d.x + d.sx * d.stoss * dt)); d.z = Math.max(ZN, Math.min(ZS + .4, d.z + d.sz * d.stoss * dt)); }
        if (!spielt) continue;
        const ax = d.x - Z.x, az = d.z - Z.z, w = Math.hypot(ax, az) || .001, nah = Z.sr * (d.a.r < Z.sr * .6 ? .82 : .9) + d.a.r * .62;
        if (w > nah) continue;
        if (Z.r >= d.a.ab) { kleben(d); continue; }
        // noch zu groß: abprallen, das Ding rutscht ein Stück
        const nx = ax / w, nz = az / w, vn = Z.vx * nx + Z.vz * nz; { const s = (nah - w) * .45; d.x = Math.max(-BX - .3, Math.min(BX + .3, d.x + nx * s)); d.z = Math.max(ZN, Math.min(ZS + .4, d.z + nz * s)); d.stoss = Math.max(d.stoss, .02); } Z.x = d.x - nx * nah; Z.z = d.z - nz * nah;   // Großes lässt sich schieben, sonst klemmt das Knäuel in Ecken
       
        if (vn > 0) { Z.vx -= nx * vn * 1.5; Z.vz -= nz * vn * 1.5; if (vn > 1.2 && Z.prall <= 0) { Z.prall = .5; d.stoss = 1; d.sx = nx * 1.6; d.sz = nz * 1.6; K.T.ducken(); } }
      }
      Z.hebt += (Math.min(.5, Math.max(0, hub)) - Z.hebt) * Math.min(1, dt * 9); Z.y = Z.sr + Z.hebt;
    },
    schluss() {
      Z.schluss = 0; const c = cm();
      if (c >= ZIEL) { K.lohn(600, 15); K.T.rekord(); K.meldung(`${c} cm Wolle und Kram!`, "+600 Punkte · +15 ★"); v.set(Z.x, Z.y + Z.r + 1, Z.z); for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) K.funkeln(v, f, 8); }
      else { K.T.booster(); K.meldung(`${c} cm groß`, `Ab ${ZIEL} gibt es den Bonus · weiter geht's`); }
      return 3.6;
    },
    bild(dt, t) {
      const pf = Math.sin(Z.puff * Math.PI) * .06, s = Z.sr * (1 + pf); ball.position.set(Z.x, Z.y, Z.z); wolle.scale.setScalar(s);
      for (const d of Z.dinge) if (d.los) { if (!d.los.aus) { if (d.los.weg) d.los.aus = true; setzen(d, d.los.weg ? 0 : 1); } } else if (d.stoss > 0 || d.person) setzen(d, 1);
      const zappelt = !!ankeDing.los; if (anke.arme) anke.arme.forEach((a, i) => { const w = i ? 1 : -1; if (zappelt) { a.oben.rotation.set(0, 0, w * (2.2 + Math.sin(t * 15 + i) * .5)); a.unten.rotation.set(0, 0, w * .3); } else { a.oben.rotation.set(i ? 0 : -.75, 0, i ? .1 : 0); a.unten.rotation.set(i ? 0 : -1.15, 0, 0); } });
      if (anke.beine && zappelt) anke.beine.forEach((c, i) => { c.oben.rotation.x = Math.sin(t * 14 + i * Math.PI) * .5; });
      // Figur läuft oben auf dem Knäuel
      const f = K.spieler, g = f.gruppe, tempo = Math.hypot(Z.vx, Z.vz), ende = Z.schluss >= 0; let soll = ende ? Math.PI : Math.atan2(-Z.vx, -Z.vz);
      if (tempo > .4 || ende) { let d = soll - Z.blick; d = Math.atan2(Math.sin(d), Math.cos(d)); Z.blick += d * Math.min(1, dt * (ende ? 4 : 9)); }
      g.position.set(Z.x, Z.y + s - .03 + (ende ? Math.abs(Math.sin(t * 8)) * .14 : 0), Z.z); g.rotation.set(0, Z.blick, 0); g.scale.setScalar(.72);
      K.haltung(ende ? "jubel" : tempo > .5 ? "lauf" : "steht", t);
      // Kamera schräg von oben, geht mit dem Knäuel zurück
      const hoch = kamera.aspect < .8, e = ende ? Math.min(1, Z.schluss / 1.2) : 0, D = (hoch ? 5.1 : 5) + Z.sr * 3.5 - e * .8, H = 3.7 + Z.sr * 2.6 - e * 1.6, fov = hoch ? 56 : 48;
      const halb = Math.tan(fov * Math.PI / 360) * kamera.aspect * Math.hypot(D, H), kx = Math.max(-1, Math.min(1, Z.x / 9)) * Math.max(0, 9.4 - halb * .8);
      const wx = Math.abs(Z.x) < Math.abs(kx) ? Z.x : kx * .35 + Z.x * .65; Z.kx += (wx - Z.kx) * Math.min(1, dt * 5); Z.kz += (Z.z - Z.kz) * Math.min(1, dt * 5);
      kamera.position.set(Z.kx, H + Z.sr, Z.kz + D); K.wackeln(dt); kamera.lookAt(Z.kx, Z.sr * .9 + .45, Z.kz - 1.1 - Z.sr * .35 + e * .8); K.sichtfeld(fov, dt);
      this.weit = 6 + Z.sr * 2.2; this.ort = [Z.kx, Z.kz - 1.5];
    },
    hoch: 0, weit: 7, ort: [0, 0], stand: Z,
  };
}

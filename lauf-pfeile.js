// Sonderphase „Pfeil-Duell“: Anja steht im Kita-Garten mit einem Spielzeug-Blaster und versucht, Aylin mit weichen
// orangen Schaumpfeilen am Kopf zu treffen. Aylin versteckt sich hinter Kartons, guckt hervor und rennt hin und her.
// Hier stehen nur die Bausteine (Garten, Kartons, Blaster, Pfeil, Spur); den Ablauf steuert lauf.js.
export function pfeilWelt(T, W, handy) {
  const SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const zufall = (a, b) => a + Math.random() * (b - a);
  const BUNT = ["#f2604e", "#ffb93e", "#4a9fe0", "#4fb79e", "#f07ab0", "#8a74e0"];

  // --- Garten: Wiese mit Blumen, Buschhecke, Bäume, Kita-Häuschen, Wimpelkette, Zielscheiben, Kartonburgen als Deckung ---
  // deckungen: x-Mitte, Breite und Höhe; Aylin läuft auf z = AZ dahinter
  const AZ = -7.2, DZ = -6.4;
  const ballons = []; let wimpel = null, wimpelOrt = [];   // Wimpel und Ballons bewegen sich im Wind (schritt)
  function buehne() {
    const g = new T.Group(), b = new Bau(), gl = new Bau(), px = handy ? 3.7 : 7.5;
    const deckungen = (handy ? [[-2.1, 1.2, 1.25], [0, 1.1, 1.15], [2.1, 1.2, 1.25]] : [[-2.8, 1.4, 1.25], [0, 1.25, 1.15], [2.8, 1.4, 1.25]]).map(([x, b, h]) => ({ x, b, h }));
    // Himmel, Sonne und Berge ringsum
    g.add(SO.aussicht(new T.CylinderGeometry(70, 70, 150, 40, 1, true, Math.PI * .55, Math.PI * .9).translate(0, 40, 0), SO.AUSSICHT.tag));
    const wiese = new T.PlaneGeometry(120, 120, handy ? 48 : 60, handy ? 48 : 60).rotateX(-Math.PI / 2), bo = new Bau().add(wiese, "#4fa65c", { ao: 0, fn: (f, o) => {
      const t = .5 + .5 * Math.sin(o.x * .9 + Math.sin(o.z * .7) * 1.6), w = Math.max(0, Math.min(1, (-o.z - 9) / 30)); f.lerp(new T.Color("#8ccc62"), t * .55 + w * .4); } }).netz(M.matt, false); g.add(bo);
    // Hecke aus runden Büschen, dahinter Bäume und das Häuschen
    const fern = new Bau();   // eigenes Netz ohne Schatten: der fiele nur hinter die Hecke
    for (let i = 0; i < 23; i++) { const x = -12 + i * 1.09, s = Math.sin(i * 2.7) * .5 + .5; fern.add(SO.busch(.92, i * 1.7, 2, .15), "#1f7a62", { x, y: .72 + s * .12, z: -11 + s * .3, sy: .98 + s * .14, oben: s > .5 ? "#a4d868" : "#8ccf74", ao: .45 }); }
    for (const [x, z, s, u, o] of [[4.6, -14.5, 1.45, "#b8506e", "#ffb0bc"], [-6.6, -15, 1.7, "#2a8460", "#a4dc5c"], [2.4, -19, 1.5, "#3f9474", "#b4e07c"], [8.6, -17, 1.9, "#2f8a62", "#9ad850"], [-10.5, -18, 1.8, "#c0647e", "#ffc4cc"], [-1.6, -21, 1.35, "#c8788c", "#ffdadc"]]) SO.baum(fern, x, z, s, u, o, "#8a5a6a", x);
    const hm = SO.matrix(-3.6, 0, -16.5, .22, 1.15);   // Kita-Häuschen mit rundem Dach
    fern.add(rbox(3.6, 2.6, 2.6, .25, 3), "#ffcf9a", { art: 4, in: hm, y: 1.3, oben: "#fff0cc" });
    { const d = new T.Shape(); d.moveTo(-2.2, 0); d.quadraticCurveTo(-1.3, .5, 0, 1.9); d.quadraticCurveTo(1.3, .5, 2.2, 0); d.quadraticCurveTo(0, -.14, -2.2, 0); fern.add(new T.ExtrudeGeometry(d, { depth: 2.9, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -1.45), "#e0586a", { in: hm, y: 2.5, oben: "#ff9f86", ao: .15 }); }
    for (const x of [-1, 1]) { fern.add(SO.bogenRahmen(.66, .95, .1, .08), "#fffaf0", { in: hm, x, y: .95, z: 1.3, ao: 0 }); fern.add(SO.bogen(.66, .95), "#5a9ad8", { in: hm, x, y: .95, z: 1.32, oben: "#ffe6b0", ao: 0 }); }
    fern.add(rzyl(.2, .2, 1, .05, 12), "#f0a07a", { art: 5, in: hm, x: 1.1, y: 4, z: -.3, oben: "#ffd0a8" });
    g.add(fern.netz(M.matt, false));
    // Pfosten, Zielscheiben auf Staffeleien
    const pz = -9.6, ph = 3.15;
    for (const s of [-1, 1]) { b.add(rzyl(.1, .075, ph, .03, 12), "#d98a5a", { art: 2, x: s * px, y: ph / 2, z: pz, oben: "#ffc890" }); gl.add(kugel(.13, 14, 10), "#ffb93e", { x: s * px, y: ph + .06, z: pz, oben: "#ffe89c" }); }
    const sx = handy ? 3.35 : 5.6;
    for (const s of [-1, 1]) {
      const m = SO.matrix(s * sx, 0, -9, -s * .25, handy ? .82 : 1);
      for (const q of [-1, 1]) b.add(rzyl(.035, .045, 1.95, .015, 9), "#d98a5a", { art: 2, in: m, x: q * .38, y: .94, z: -.13, rz: q * .12, rx: .1, oben: "#ffc890" });
      ["#fff4e2", "#f2604e", "#fff4e2", "#f2604e", "#ffc23e"].forEach((f, i) => gl.add(rzyl(.57 - i * .115, .57 - i * .115, .07, .03, 24), f, { in: m, y: 1.45, z: i * .013, rx: Math.PI / 2, ao: .05 }));
      for (let i = 0; i < 3; i++) pfeilBau(gl, new T.Matrix4().multiplyMatrices(m, new T.Matrix4().compose(new T.Vector3(zufall(-.3, .3), 1.45 + zufall(-.3, .3), .24), new T.Quaternion().setFromEuler(new T.Euler(zufall(-.2, .2), Math.PI + zufall(-.2, .2), 0)), new T.Vector3(1.5, 1.5, 1.5))));
    }
    // Kartonburgen: unten ein großer, oben ein kleinerer Karton, leicht verdreht; Maße = Deckung
    const pappe = [["#d08a52", "#f4bd80"], ["#c98050", "#f0b478"], ["#d8945a", "#f8c68a"]];
    deckungen.forEach(({ x, b: br, h }, i) => {
      const unten = h * .62, oben = h - unten, m = SO.matrix(x, 0, DZ), [p0, p1] = pappe[i], dreh = [.16, -.12, -.2][i], m2 = m.clone().multiply(SO.matrix([-.08, .06, .1][i], unten, 0, dreh));
      const karton = (mm, w, hh, t, y) => {
        b.add(rbox(w, hh, t, .03), p0, { art: 6, in: mm, y, oben: p1, ao: .3 }).add(rbox(w * .17, hh + .004, t + .008, .012, 1), "#ffe2ae", { in: mm, y, ao: .12 });
      };
      karton(m, br, unten, .8, unten / 2); karton(m2, br * .72, oben, .62, oben / 2);
      for (const s of [-1, 1]) b.add(rbox(br * .7, .022, .3, .01, 1), "#ffd096", { art: 6, in: m2, y: oben + .06, z: s * .38, rx: s * -.5, ao: .1 });
      b.add(rbox(br * .62, .01, .5, .004, 1), "#8a5254", { in: m2, y: oben + .002, ao: 0 });
      // Aufdruck: Stern, Herz aus Kugeln oder Pfeil nach oben
      const ax = br * .3, ay = unten * .5, az = .405;
      if (i === 0) for (const q of [0, .17]) { b.add(rbox(.035, .26, .012, .005, 1), "#a45a4a", { in: m, x: -ax + q - .06, y: ay - .02, z: az, ao: 0 }); for (const s of [-1, 1]) b.add(rbox(.03, .12, .012, .005, 1), "#a45a4a", { in: m, x: -ax + q - .06 + s * .035, y: ay + .09, z: az, rz: s * .75, ao: 0 }); }
      else if (i === 1) b.add(SO.sternForm(.15, .55, .02), "#a45a4a", { in: m, x: -ax, y: ay, z: az, ao: 0 });
      else { for (const s of [-1, 1]) b.add(kugel(.075, 12, 8), "#a45a4a", { in: m, x: ax + s * .052, y: ay + .04, z: az, sz: .1, ao: 0 }); b.add(rbox(.145, .145, .015, .02, 1), "#a45a4a", { in: m, x: ax, y: ay - .012, z: az, rz: Math.PI / 4, ao: 0 }); }
      if (i === 1) gl.add(kugel(.2, 20, 14), "#ffb01e", { in: m, x: -br * .35, y: h + .17, z: .1, oben: "#ffec9a", fn: (f, o) => { if (Math.abs(Math.sin(Math.atan2(o.x - x + br * .35, o.z - DZ - .1) * 2)) < .25) f.lerp(new T.Color("#fff6e4"), .85); } });
    });
    // Spielsachen im Gras
    for (const [x, z, r, f, o] of [[-1.35, -3.9, .16, "#e85a78", "#ffa8a0"], [1.55, -4.4, .13, "#4a9fe0", "#a4dcf8"]]) gl.add(kugel(r, 16, 12), f, { x, y: r, z, oben: o });
    const n1 = b.netz(M.matt), n2 = gl.netz(M.glanz); g.add(n1, n2);
    // Gras und Blumen, unter den Kartons frei
    const frei = (x, z) => deckungen.some(d => Math.abs(x - d.x) < d.b / 2 + .12 && Math.abs(z - DZ) < .5);
    const bx = handy ? 5.4 : 10;
    g.add(SO.gras((handy ? 1100 : 2400) * (W.weihnachten ? .7 : 1) | 0, [-bx, bx, -10.4, 1.6], { unten: "#2a8a5a", oben: "#b4e25c", hoch: .28, halme: 7, frei }));
    g.add(SO.blumen(handy ? 105 : 300, [-bx, bx, -10.2, .4], undefined, { hoch: .24, gross: .062, frei: (x, z) => frei(x, z) || Math.abs(z - AZ) < .3 }));
    // Wimpelkette
    const hoehe = (u) => ph - .08 - .62 * (1 - Math.pow(u * 2 - 1, 2)), nW = handy ? 15 : 27, kp = []; for (let i = 0; i <= 20; i++) kp.push([-px + i / 20 * px * 2, hoehe(i / 20), pz]);
    g.add(new Bau().add(SO.rohr(kp, .016, 50, 5), "#fff0d4", { ao: 0 }).netz(M.matt, false));
    const s = new T.Shape(); s.moveTo(-.18, 0); s.lineTo(.18, 0); s.quadraticCurveTo(.12, -.22, 0, -.37); s.quadraticCurveTo(-.12, -.22, -.18, 0);
    wimpel = new T.InstancedMesh(new T.ShapeGeometry(s, 5), new T.MeshStandardMaterial({ roughness: .9, side: T.DoubleSide }), nW - 1); wimpel.frustumCulled = false; g.add(wimpel);
    for (let i = 1; i < nW; i++) { wimpelOrt.push([-px + i / nW * px * 2, hoehe(i / nW), pz, i * .7]); wimpel.setColorAt(i - 1, new T.Color(BUNT[i % 6])); }
    // Ballontrauben
    for (const q of [-1, 1]) {
      const t = new Bau();
      for (let i = 0; i < 3; i++) { const x = [-.3, .28, 0][i], y = [.75, .85, 1.3][i], f = [["#f2604e", "#ffb09a"], ["#ffb93e", "#fff0b0"], ["#4a9fe0", "#b0e4fc"], ["#f07ab0", "#ffc4dc"], ["#8a74e0", "#ccc0fc"], ["#4fb79e", "#b4ecd0"]][i + (q > 0 ? 3 : 0)]; t.add(kugel(.29, 18, 14), f[0], { x, y, z: i * .1, sy: 1.16, oben: f[1], ao: .15 }).add(new T.ConeGeometry(.05, .07, 8), f[0], { x, y: y - .35, z: i * .1, ao: 0 }).add(SO.rohr([[x, y - .36, i * .1], [x * .7, y * .4, .04], [0, 0, 0]], .006, 6, 4), "#fff4e0", { ao: 0 }); }
      const n = t.netz(M.glanz, false); n.position.set(q * px, ph + .1, pz); g.add(n); ballons.push({ o: n, ph: q });
    }
    g.add(SO.schweben(30, 9, 3, 9, "#fff0b8", .03, .6)); g.children[g.children.length - 1].position.z = -5;
    if (W.weihnachten) {   // Lichterkette in der Hecke und ein geschmückter Baum
      const li = []; for (let i = 0; i < 60; i++) { const x = -11 + i * .37; li.push([x, 1.32 + Math.sin(i * .55) * .16, -10.05 + Math.sin(i * 1.7) * .08]); } g.add(SO.lichter(li, undefined, .05));
      const t = W.weihnachtsbaum(); t.position.set(handy ? 2.7 : 4.4, 0, -12.6); g.add(t);
    }
    return { gruppe: g, deckungen, AZ, DZ };
  }
  const wm = new T.Matrix4(), wq = new T.Quaternion(), we = new T.Euler(), wo = new T.Vector3(), eins = new T.Vector3(1, 1, 1);
  function schritt(t) {
    if (wimpel) { wimpelOrt.forEach(([x, y, z, p], i) => wimpel.setMatrixAt(i, wm.compose(wo.set(x, y, z), wq.setFromEuler(we.set(Math.sin(t * 2.2 + p) * .3 + .1, Math.sin(t * 1.3 + p) * .2, 0)), eins))); wimpel.instanceMatrix.needsUpdate = true; }
    for (const b of ballons) { b.o.rotation.z = Math.sin(t * .9 + b.ph) * .09; b.o.rotation.x = Math.sin(t * .7 + b.ph * 2) * .06; }
  }

  // --- Spielzeug-Blaster: rundes oranges Gehäuse, durchsichtige Trommel mit Pfeilen, blauer Lauf, gelber Griff ---
  // schaut nach -z, Mündung im Objekt „muendung“
  const RX = { rx: Math.PI / 2 };
  function blaster() {
    const g = new T.Group(), b = new Bau();
    b.add(rbox(.13, .16, .42, .05, 3), "#f2603a", { z: -.04, oben: "#ffa46a" });
    for (const z of [-.17, .09]) b.add(rbox(.138, .168, .03, .014), "#fff4e0", { z, ao: .1 });
    b.add(rzyl(.05, .053, .34, .015, 18), "#3f7fdc", { ...RX, y: .03, z: -.38, oben: "#8cc4fa" }).add(rzyl(.064, .064, .06, .025, 18), "#ffb93e", { ...RX, y: .03, z: -.56, oben: "#ffe89c" });
    b.add(rbox(.12, .085, .21, .038, 3), "#4a8ae4", { y: -.05, z: -.33, oben: "#8cc4fa" });
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; b.add(kapsel(.017, .09, 8), "#ff8a3a", { ...RX, x: Math.cos(w) * .052, y: .11 + Math.sin(w) * .052, z: -.02, ao: 0 }); }
    b.add(rbox(.075, .21, .1, .034, 3), "#ffb02e", { y: -.15, z: .08, rx: -.28, oben: "#ffe08c" }).add(rbox(.03, .055, .05, .014), "#5a5f9c", { y: -.1, z: -.02 });
    b.add(rbox(.115, .12, .17, .05, 3), "#f2603a", { y: .005, z: .22, oben: "#ffa46a" }).add(rbox(.025, .045, .06, .011), "#ffc64a", { y: .105, z: -.5, ao: 0 });
    b.add(SO.sternForm(.04, .55, .012), "#fff0b8", { x: .067, z: -.04, ry: Math.PI / 2, ao: 0 }).add(SO.sternForm(.04, .55, .012), "#fff0b8", { x: -.067, z: -.04, ry: -Math.PI / 2, ao: 0 });
    g.add(b.netz(M.glanz));
    const tr = new T.Mesh(rzyl(.087, .087, .135, .02, 20).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: "#c4ecff", roughness: .1, transparent: true, opacity: .38, depthWrite: false })); tr.position.set(0, .11, -.02); g.add(tr);
    const muendung = new T.Object3D(); muendung.position.set(0, .03, -.6); g.add(muendung);
    return { gruppe: g, muendung };
  }

  // --- Schaumpfeil: orange mit weißem Ring, blaue Saugspitze vorn (zeigt nach +z, damit lookAt ihn ausrichtet), ein Netz ---
  function pfeilBau(b, m) {
    return b.add(rzyl(.03, .03, .2, .012, 12), "#ff7a2a", { ...RX, in: m, ao: 0, oben: "#ffa860" }).add(rzyl(.032, .032, .028, .006, 12), "#fff6e6", { ...RX, in: m, z: -.06, ao: 0 })
      .add(rzyl(.028, .038, .04, .008, 12), "#3f7fdc", { ...RX, in: m, z: .118, ao: 0, oben: "#7ab8f8" }).add(rzyl(.036, .046, .014, .005, 14), "#4a8ae4", { ...RX, in: m, z: .142, ao: 0, oben: "#8cc4fa" });
  }
  const pfeilGeo = pfeilBau(new Bau()).geo();
  function pfeil() { const g = new T.Group(), k = new T.Mesh(pfeilGeo, M.matt); g.add(k); g.scale.setScalar(1.6); return g; }
  // Leuchtspur hinter einem fliegenden Pfeil: länglicher Schein, der nach hinten ausläuft
  const spurGeo = new T.ConeGeometry(.045, 1.2, 10, 6, true).rotateX(-Math.PI / 2).translate(0, 0, -.62), spurFarbe = [];
  for (let i = 0; i < spurGeo.attributes.position.count; i++) { const t = Math.max(0, 1 + (spurGeo.attributes.position.getZ(i) + .02) / 1.2), f = new T.Color("#ff9a4a").lerp(new T.Color("#ffe08a"), t).multiplyScalar(t * t * .8); spurFarbe.push(f.r, f.g, f.b); }
  spurGeo.setAttribute("color", new T.Float32BufferAttribute(spurFarbe, 3));
  const spurMat = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  function spur() { const k = new T.Mesh(spurGeo, spurMat); k.castShadow = false; return k; }
  return { buehne, blaster, pfeil, spur, schritt };
}

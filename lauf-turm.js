// Sonderphase „Tortenturm“: Gartenfest am Abend. Kuchenböden schwingen über dem Tisch hin und her, ein Tipp lässt sie fallen.
// Was übersteht, wird abgeschnitten. Genau getroffene Böden bleiben ganz, und der nächste wird wieder etwas breiter.
// Den Rahmen (Zeit, Blende, Anzeige, Licht) stellt lauf.js, Abschnitt „Zusatzlevel“.
import { sofort, modelle } from "./studio-modell.js?v=2";
import { torte } from "./studio-torte.js?v=2";

export function turm(K) {
  const { THREE: T, W, handy, kamera, F } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const HOCH = .36, KANTE = 1.5, GENAU = .11, WEIT = 2.1, ZIELE = [12, 16], FUSS = 1.17;   // Maße in m, FUSS = Oberkante der Tortenplatte
  const BUNT = [["#f2604e", "#ffb09a"], ["#ffb93e", "#fff0b0"], ["#4a9fe0", "#b0e4fc"], ["#f07ab0", "#ffc4dc"], ["#8a74e0", "#ccc0fc"], ["#4fb79e", "#b4ecd0"]];
  const gruppe = new T.Group(), saeule = new T.Group(); saeule.rotation.y = -Math.PI / 4; saeule.position.y = FUSS;   // Ecke nach vorn: beide Laufrichtungen sind zu sehen
  gruppe.visible = false; gruppe.add(saeule);
  const Z = { schicht: null, turm: [], stuecke: [], serie: 0, pech: 0, nr: 0, kamH: 0, schlussT: -1, wippe: 0, wippeV: 0, vor: 0, deko: null, bloecke: [], welle: 9, fest: 0, fy: 0, fv: 0, rakete: 0 };
  const KASTEN = new T.BoxGeometry(1, 1, 1), KLOTZ = new T.MeshBasicMaterial();
  const v = new T.Vector3(), blickAuf = new T.Vector3(), ballons = [];

  // Böden und Deckelschmuck baut studio-torte.js. Schatten wirft nur ein einfacher Kasten (Ebene 1).
  const TO = torte(T, SO), GUSS = SO.klon(M.glanz); GUSS.roughness = .26; GUSS.envMapIntensity = .55;
  const weg = (m) => { if (!m) return; m.removeFromParent(); m.traverse(o => { if (o.isMesh && o.geometry !== KASTEN) o.geometry.dispose(); }); };
  function boden(b, t, nr, schnitt = "", oben = false) {
    const m = TO.boden(TO.neu(), b, t, nr, { schnitt }).netz(GUSS, false), s = new T.Mesh(KASTEN, KLOTZ); s.scale.set(b, HOCH, t); s.position.y = HOCH / 2; s.castShadow = true; s.layers.set(1); m.add(s); m.userData.s = s;
    if (oben) { const d = TO.deckel(TO.neu(), b, t, nr).netz(GUSS, false); d.position.y = HOCH; m.add(d); m.userData.d = d; } return m;
  }
  // Tiefe Etagen: je zwei werden zu einem Netz mit grober Fassung, ihren Schatten wirft ein einziger hoher Kasten
  let saeulenSchatten;
  function aufraeumen() {
    const n = Z.turm.length, k = Z.bloecke.length * 2; if (n - 4 >= k + 2) { const b = TO.neu(); for (let i = k; i < k + 2; i++) { const s = Z.turm[i]; TO.boden(b, s.b, s.t, s.nr, { schnitt: s.schnitt, fern: true, ort: { x: s.x, y: i * HOCH, z: s.z } }); weg(s.m); s.m = null; } const m = b.netz(GUSS, false); saeule.add(m); Z.bloecke.push(m); }
    const i = n - 4; saeulenSchatten.visible = i >= 0; if (i < 0) return; const s = Z.turm[i], h = (i + 1) * HOCH; saeulenSchatten.scale.set(s.b, h, s.t); saeulenSchatten.position.set(s.x, h / 2, s.z); if (s.m) s.m.userData.s.visible = false;
  }
  function leeren() { for (const s of Z.turm) weg(s.m); for (const s of Z.stuecke) weg(s.m); for (const m of Z.bloecke) weg(m); if (Z.schicht) weg(Z.schicht.m); Object.assign(Z, { turm: [], stuecke: [], bloecke: [], schicht: null }); }

  // Himmel und Licht wandern mit der Höhe: Nachmittag, Abendrot, Sternennacht mit Laternen und Feuerwerk
  const C = (h) => new T.Color(h), STUFEN = [
    { oben: C("#3a8ce8"), mitte: C("#9cd6f8"), hor: C("#fff0c8"), son: C("#fff0b8"), nah: C("#58b878"), fern: C("#b8e4d8"), licht: C("#fff0cc"), s: 1.75, h: C("#cfe4ff"), b: C("#a8c890"), sch: C("#6a74cc") },
    { oben: C("#6a5ad0"), mitte: C("#ff9cb0"), hor: C("#ffd890"), son: C("#ffd890"), nah: C("#a07ac8"), fern: C("#ffc0b0"), licht: C("#ffe0b8"), s: 1.75, h: C("#d8d4fc"), b: C("#a8b48c"), sch: C("#8068c8") },
    { oben: C("#1c1c78"), mitte: C("#5a3cb8"), hor: C("#ff90b0"), son: C("#ffc8a0"), nah: C("#6a56c0"), fern: C("#b888dc"), licht: C("#ffd4b0"), s: 1.6, h: C("#c4b4ff"), b: C("#8a98b0"), sch: C("#6a58d0") },
  ];
  let himmel, laternen, schaukel; const JETZT = Object.fromEntries(Object.keys(STUFEN[0]).map(k => [k, k === "s" ? 1.75 : C("#fff")])), LF = SO.LICHT.fest;
  function stimmungSetzen(f) {
    const q = Math.min(1.999, f * 2), i = Math.floor(q), u = q - i, t = u * u * (3 - 2 * u), A = STUFEN[i], B = STUFEN[i + 1];
    for (const k in A) if (k === "s") JETZT.s = A.s + (B.s - A.s) * t; else JETZT[k].copy(A[k]).lerp(B[k], t);
    const H = himmel.material.uniforms; for (const k of ["oben", "mitte", "hor", "son", "nah", "fern"]) H[k].value.copy(JETZT[k]); H.nacht.value = Math.max(0, f - .45) * 2;
    LF.sonne[0] = LF.U.sLicht = JETZT.licht; LF.sonne[1] = JETZT.s; LF.himmel[0] = JETZT.h; LF.himmel[1] = JETZT.b; LF.U.sHorizont = JETZT.hor; LF.U.sOben = JETZT.oben; LF.U.sMitte = JETZT.mitte; LF.U.sSchatten = JETZT.sch;
  }

  function bauen() {
    const b = new Bau(), nah = new Bau(), gl = new Bau(), px = handy ? 3.1 : 6, pz = -4.2, ph = 3.3;
    himmel = SO.aussicht(new T.CylinderGeometry(70, 70, 150, 40, 1, true, Math.PI * .5, Math.PI).translate(0, 40, 0), { ...SO.AUSSICHT.tag, ort: [.2, .2] }); gruppe.add(himmel); stimmungSetzen(0);
    saeulenSchatten = new T.Mesh(KASTEN, KLOTZ); saeulenSchatten.castShadow = true; saeulenSchatten.layers.set(1); saeulenSchatten.visible = false; saeule.add(saeulenSchatten);
    // Park: Wiese mit Mähstreifen, geschwungener Weg, Teich, Beete, Festzelte. Von oben gesehen soll das ein Bild sein
    const weg_ = (z) => Math.sin(z * .16) * (1.2 - z * .075) * Math.min(1, -(z + 1) * .2);
    { const g = new T.PlaneGeometry(2, 2, 44, 44).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, Math.sign(p.getX(i)) * Math.abs(p.getX(i)) ** 1.7 * 55, 0, -14 + Math.sign(p.getZ(i)) * Math.abs(p.getZ(i)) ** 1.5 * 48);
      gruppe.add(new Bau().add(g, "#3cb45a", { ao: 0, fn: (f, o) => { const w = Math.max(0, Math.min(1, (-o.z - 6) / 34)); f.lerp(new T.Color("#9ade5c"), (.5 + .5 * Math.sin(o.x * .75 + Math.sin(o.z * .4) * 1.4)) * .5).lerp(new T.Color("#b8ecb0"), w * .75); } }).netz(M.matt, false)); }
    { const pos = [], idx = [], n = 46; for (let i = 0; i <= n; i++) { const z = -1.6 - (i / n) ** 1.5 * 34, x = weg_(z), br = .62 + .2 * Math.sin(i * 1.3); pos.push(x - br - .16, .006, z, x - br, .03, z, x + br, .03, z, x + br + .16, .006, z); if (i) for (let k = 0; k < 3; k++) { const a = (i - 1) * 4 + k, c = i * 4 + k; idx.push(a, a + 1, c, a + 1, c + 1, c); } }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); b.add(g, "#f6dcae", { art: 5, ao: 0, oben: "#f6dcae", fn: (f, o) => { if (o.y < .01) f.lerp(new T.Color("#c89a78"), .6); } }); }
    b.add(new T.CylinderGeometry(1, 1.03, .06, 40), "#f0e4cc", { x: 4.9, y: .03, z: -17, sx: 4.1, sz: 2.5, ao: 0 }); gl.add(new T.CylinderGeometry(1, 1, .04, 40), "#38a8e4", { x: 4.9, y: .06, z: -17, sx: 3.8, sz: 2.25, ao: 0, fn: (f, o) => { const r = Math.hypot((o.x - 4.9) / 3.8, (o.z + 17) / 2.25); f.lerp(new T.Color("#a8f0f0"), r * r * .8); } });
    // Hecke mit Durchgang für den Weg
    for (let i = 0; i < 20; i++) { const x = -11 + i * 1.12, s = Math.sin(i * 2.7) * .5 + .5; if (Math.abs(x - weg_(-9)) < 1.15) continue; b.add(SO.busch(.95, i * 1.7, 2, .15), "#1f8a5a", { x, y: .62 + s * .1, z: -9 + s * .3, sy: .92 + s * .14, oben: s > .5 ? "#a8e060" : "#7cd068", ao: .4 }); }
    for (const [x, z, s, u, o] of [[4.6, -11.5, 1.35, "#e0527e", "#ffc0cc"], [-5, -12, 1.6, "#2f9a62", "#b8ec6c"], [9, -14, 1.9, "#f0708c", "#ffd4d4"], [-9.5, -15, 1.9, "#2f9a6a", "#a8e480"], [-2.8, -24, 1.7, "#2f9a6a", "#b4e88c"], [7.5, -25, 2, "#36a06a", "#c0ec90"], [-7.4, -29, 2.2, "#e8648c", "#ffd0d8"], [2.4, -33, 2, "#36a06a", "#b8e898"]]) SO.baum(b, x, z, s, u, o, "#a06850", x);
    for (const [x, z, s, i] of [[-4.4, -17.5, 1, 0], [-1.9, -28, 1.05, 3], [5.6, -30, 1.1, 2]]) {   // Festzelte, gestreift
      const st = (k) => (f, o) => { if (Math.cos(Math.atan2(o.z - z, o.x - x) * k) > 0) f.lerp(new T.Color("#fff6e6"), .92); };
      b.add(new T.CylinderGeometry(1.5 * s, 1.55 * s, 1.5 * s, 48, 1, true), BUNT[i][0], { x, y: .75 * s, z, art: 3, ao: .25, fn: st(8) }).add(new T.ConeGeometry(1.85 * s, 1.5 * s, 48, 4, true), BUNT[i][0], { x, y: 2.2 * s, z, art: 3, oben: BUNT[i][1], ao: .1, fn: st(8) });
      gl.add(kugel(.12, 10, 8), "#ffc43a", { x, y: 3 * s, z, oben: "#fff0a0", ao: 0 });
    }
    for (let i = 0; i < 38; i++) { const z = -4.4 - (i >> 1) * 1.25, s = i % 2 ? 1 : -1, x = weg_(z) + s * (1.12 + .18 * Math.sin(i * 2.1)); if (z < -8 && z > -10) continue; const [f, o] = BUNT[(i * 5) % 6]; b.add(new T.SphereGeometry(.24, 7, 5), "#2f9a5a", { x, y: .1, z, oben: "#7cd468", ao: .3 }); for (let k = 0; k < 3; k++) b.add(new T.SphereGeometry(.09, 5, 3), f, { x: x + Math.cos(k * 2.1 + i) * .14, y: .3 + .04 * k, z: z + Math.sin(k * 2.1 + i) * .14, oben: o, ao: 0 }); }
    // Tisch mit Bogendecke und Tortenplatte
    nah.add(rzyl(1.46, 1.46, .07, .03, 40), "#fff0e2", { y: .9, ao: 0 });
    { const g = new T.CylinderGeometry(1.47, 1.56, .8, 96, 6, true), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = Math.atan2(z, x), t = (.4 - p.getY(i)) / .8, k = 1 + .035 * t * Math.sin(w * 16); p.setXYZ(i, x * k, p.getY(i) - t * .05 * Math.abs(Math.sin(w * 8)), z * k); } g.computeVertexNormals();
      nah.add(g, "#e0647e", { art: 3, y: .5, oben: "#ffb4b4", ao: .3, fn: (f, o) => { const t = (.92 - o.y) / .8, w = Math.atan2(o.z, o.x); if (t > .8 || Math.sin(w * 16) > .55) f.lerp(new T.Color("#fff0dc"), .8); } }); }
    gl.add(rzyl(.5, .2, .12, .04, 24), "#fff4e6", { y: .99, ao: .2 }).add(rzyl(1.2, 1.26, .07, .03, 44), "#ffe6d4", { y: FUSS - .035, oben: "#ffffff", ao: .15 });
    for (let i = 0; i < 26; i++) { const w = i / 26 * Math.PI * 2; gl.add(kugel(.045, 8, 6), "#ffc85a", { x: Math.cos(w) * 1.25, y: FUSS - .03, z: Math.sin(w) * 1.25, oben: "#fff0c0", ao: 0 }); }
    // Geschenke im Gras
    for (const [x, z, s, i, r] of [[1.95, .1, .62, 2, .3], [2.35, -.75, .8, 4, -.2], [-2.15, -.9, .74, 1, .5]]) {
      const m = SO.matrix(x, 0, z, r), [f, o] = BUNT[i], [s1, s2] = BUNT[(i + 3) % 6];
      gl.add(rbox(s, s * .8, s, .05), f, { in: m, y: s * .4, oben: o, ao: .3 }).add(rbox(s * .16, s * .81, s * 1.015, .02, 1), s1, { in: m, y: s * .405, oben: s2, ao: .1 }).add(rbox(s * 1.015, s * .81, s * .16, .02, 1), s1, { in: m, y: s * .405, oben: s2, ao: .1 });
      for (const q of [-1, 1]) gl.add(new T.TorusGeometry(s * .15, s * .05, 7, 14), s1, { in: m, x: q * s * .14, y: s * .9, rz: q * .5, sz: 1.3, oben: s2, ao: 0 });
    }
    // Pfosten mit Lichterketten
    for (const s of [-1, 1]) { b.add(rzyl(.08, .06, ph, .03, 12), "#d98a5a", { art: 2, x: s * px, y: ph / 2, z: pz, oben: "#ffc890" }); gl.add(kugel(.12, 14, 10), "#ffb93e", { x: s * px, y: ph + .06, z: pz, oben: "#ffe89c" }); }
    const kette = [], seil = [], n = handy ? 16 : 30; for (let i = 0; i <= n; i++) { const u = i / n, y = ph - .05 - .7 * (1 - (u * 2 - 1) ** 2); seil.push([(u * 2 - 1) * px, y, pz]); if (i && i < n) kette.push([(u * 2 - 1) * px, y - .07, pz + .02]); }
    b.add(SO.rohr(seil, .012, 40, 4), "#6a4a6a", { ao: 0 }); gruppe.add(SO.lichter(kette, undefined, .07));
    gruppe.add(b.netz(M.matt, false), nah.netz(M.matt), gl.netz(M.glanz));   // Schatten nur vom Tisch und den Geschenken, der Park liegt zu weit weg
    const frei = (x, z) => Math.hypot(x, z) < 1.7 || (z < -1.4 && Math.abs(x - weg_(z)) < .95);
    gruppe.add(SO.gras((handy ? 720 : 2000) * (W.weihnachten ? .7 : 1) | 0, [handy ? -5 : -9, handy ? 5 : 9, -8.6, 3], { unten: "#1f9450", oben: "#a8e85c", hoch: .25, halme: 7, frei }));
    gruppe.add(SO.blumen(handy ? 70 : 200, [handy ? -4.6 : -8, handy ? 4.6 : 8, -8.4, 2], undefined, { hoch: .24, gross: .062, frei }));
    // Luftballons in jeder Höhe: der Turm wächst an ihnen vorbei
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, y = 3.6 + i * 1.05, [f, o] = BUNT[i % 6], t = new Bau(), k = new T.Group();
      t.add(kugel(.36, 18, 14), f, { sy: 1.18, oben: o, ao: .15 }).add(new T.ConeGeometry(.06, .08, 8), f, { y: -.45, ao: 0 }).add(SO.rohr([[0, -.46, 0], [.06, -.9, 0], [-.05, -1.4, 0], [.03, -1.9, 0]], .008, 14, 3), "#fff0e0", { ao: 0 });
      k.add(t.netz(M.glanz, false)); k.position.set(s * (handy ? 1.7 + (i % 3) * .5 : 2.6 + (i % 3) * 1.4), y, (s < 0 ? -5 : -2.6) - (i % 4) * .9); k.userData = { y, ph: i * 1.9 }; gruppe.add(k); ballons.push(k);
    }
    const sw = SO.schweben(30, 8, 9, 7, "#ffd08a", .035, .7); sw.position.set(0, 0, -2); gruppe.add(sw);
    if (W.weihnachten) { const t = W.weihnachtsbaum(); t.position.set(handy ? -2.5 : -4.6, 0, -6); gruppe.add(t); }
    // Krönung: Sahnespitze mit Beerenkranz, goldenem Stern und Kerzen
    Z.deko = new T.Group(); const li = new Bau(), d = new Bau(), docht = []; TO.dazu(d, "krone", 0, 0, 0);
    for (let i = 0; i < 5; i++) { const w = i / 5 * Math.PI * 2 + .3, x = Math.cos(w) * .5, z = Math.sin(w) * .5; d.add(rzyl(.026, .026, .3, .01, 10), BUNT[i][0], { x, y: .15, z, oben: BUNT[i][1], ao: 0 }); li.add(kugel(.03, 8, 8), "#ffb040", { x, y: .36, z, sy: 1.9, oben: "#fff0b0", ao: 0 }); docht.push([x, .37, z]); }
    Z.deko.add(d.netz(GUSS, false), li.netz(M.licht, false), SO.lichter(docht, ["#ffc060"], .11)); Z.deko.visible = false; saeule.add(Z.deko);
    // Himmelslaternen, steigen ab dem Abendrot auf
    { const l = new Bau().add(new T.CylinderGeometry(.2, .14, .42, 10, 3), "#ff7a2a", { oben: "#ffd890", ao: 0, fn: (f, o) => f.lerp(new T.Color("#fff0b0"), Math.max(0, 1 - Math.abs(o.y + .08) * 6) * .7) }); laternen = new T.InstancedMesh(l.geo(), M.licht.clone(), 18); laternen.frustumCulled = false; laternen.castShadow = false; laternen.count = 0; gruppe.add(laternen); }
    // Das Fröbelinchen schwebt auf einer Ballonschaukel mit dem Turm nach oben
    schaukel = new T.Mesh(sofort(T, "hoehe").schaukel || rzyl(.56, .5, .1, .03, 24).translate(0, -.05, 0), M.glanz); if (!schaukel.geometry.attributes.color) { schaukel.geometry = new Bau().add(schaukel.geometry, "#d98a5a").geo(); modelle(T, "hoehe").then(m => { if (m.schaukel) schaukel.geometry = m.schaukel; }); }
    schaukel.castShadow = false; schaukel.receiveShadow = true; schaukel.scale.setScalar(.92); gruppe.add(schaukel);
    gruppe.updateMatrixWorld(true);
  }

  const oben = () => Z.turm[Z.turm.length - 1] || { x: 0, z: 0, b: KANTE, t: KANTE };
  const hoehe = () => Z.turm.length * HOCH;
  function naechster() {
    const u = oben(), achse = Z.nr % 2 ? "z" : "x", plus = Z.pech ? .2 * Math.min(3, Z.pech) : Z.serie ? .1 : 0, b = Math.min(KANTE, Math.max(.5, u.b + plus)), t = Math.min(KANTE, Math.max(.5, u.t + plus));
    const m = boden(b, t, Z.nr, "", true); saeule.add(m);
    Z.schicht = { m, b, t, x: u.x, z: u.z, achse, ph: -Math.PI / 2, seite: Z.nr % 4 < 2 ? 1 : -1, tempo: Math.min(4.1, 2.2 + Z.turm.length * .085) / WEIT * .8 ** Math.min(2, Z.pech) };   // nach einem Fehlwurf breiter und langsamer, damit keine Pechsträhne entsteht
    Z.nr++; lage(Z.schicht);
  }
  function lage(s) { s[s.achse] = oben()[s.achse] + s.seite * Math.sin(s.ph) * WEIT; s.m.position.set(s.x, hoehe() + .3, s.z); }
  function abfall(b, t, nr, x, y, z, rx, rz, schnitt) { const m = boden(Math.max(.06, b), Math.max(.06, t), nr, schnitt, !schnitt); m.position.set(x, y, z); saeule.add(m); Z.stuecke.push({ m, v: new T.Vector3(rx * 1.3, .6, rz * 1.3), d: new T.Vector3(rz * 3.4, 0, -rx * 3.4), t: 0 }); }
  // Krümel und Sahnespritzer entlang der Schnittkante
  const ort = new T.Vector3(), hex = (c) => "#" + c.getHexString();
  function kruemel(a, kante, s, y, nr, r, k) {
    const E = TO.ENTWURF[nr % 6], lang = a === "x" ? s.t : s.b, n = 4;
    for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * lang; ort.set(a === "x" ? kante : s.x + u, y + .16, a === "z" ? kante : s.z + u); saeule.localToWorld(ort); F.stoss("krume", ort, { farbe: [hex(E.t[0]), hex(E.t[1]), hex(E.g[1]), hex(E.f)], zahl: Math.round(3 + 5 * k), kraft: .8, gross: 1.1, richtung: { x: r * .8, y: 1.2, z: r * .6 } }); }
  }
  function tippen() {
    const s = Z.schicht; if (!s || !K.lenkt() || Z.vor < .8) return;   // schon im Vorspann, sobald die Blende offen ist
    Z.schicht = null;
    const u = oben(), a = s.achse, g = a === "x" ? "b" : "t", ab = s[a] - u[a], y = hoehe(), nr = Z.nr - 1, r = Math.sign(ab);
    let perfekt = Math.abs(ab) <= GENAU;
    if (perfekt) s[a] = u[a];
    else {
      const lo = Math.max(s[a] - s[g] / 2, u[a] - u[g] / 2), hi = Math.min(s[a] + s[g] / 2, u[a] + u[g] / 2), rest = hi - lo;
      if (rest < .1) {                                   // ganz daneben: der Boden fällt ins Gras, gleich kommt ein neuer
        weg(s.m); abfall(s.b, s.t, nr, s.x, y + .3, s.z, a === "x" ? r : 0, a === "z" ? r : 0);
        Z.serie = 0; Z.pech++; K.T.stolpern(); K.meldung("Platsch!", "Der nächste sitzt"); Z.pause = .35; return;
      }
      if (Z.pech) s[a] = u[a];                           // nach einem Fehlwurf rutscht der nächste zurecht und bleibt ganz: so wird ein schmaler Turm wieder breit
      else {
        const ueber = s[g] - rest, mitte = (lo + hi) / 2, aussen = mitte + r * (rest + ueber) / 2;
        weg(s.m); s[g] = rest; s[a] = mitte; s.schnitt = r > 0 ? a : "-" + a; s.m = boden(s.b, s.t, nr, s.schnitt, true); saeule.add(s.m);
        kruemel(a, mitte + r * rest / 2, s, y + .3, nr, r, Math.min(1, ueber * 2.5));
        if (ueber > .03) abfall(a === "x" ? ueber : s.b, a === "z" ? ueber : s.t, nr, a === "x" ? aussen : s.x, y, a === "z" ? aussen : s.z, a === "x" ? r : 0, a === "z" ? r : 0, r > 0 ? "-" + a : a);
      }
    }
    s.m.position.set(s.x, y + .3, s.z); s.nr = nr; s.fall = .3; s.fv = 0; s.perfekt = perfekt; Z.pech = 0; Z.turm.push(s); Z.pause = .16; aufraeumen();
    K.R.turm = Math.max(K.R.turm || 0, Z.turm.length);
    v.set(s.x, y + .5, s.z); saeule.localToWorld(v);
    if (perfekt) {
      Z.serie++; const p = 80 + Math.min(5, Z.serie) * 10; K.lohn(p, 1); K.T.stern(Z.serie); K.zahl(`+${p}`, v, "#ffd23f");
      if (Z.serie % 3 === 0) K.meldung(`${Z.serie}× genau!`, "Der Boden wächst wieder");
    } else { Z.serie = 0; K.lohn(50, 0); K.T.spur(); K.zahl("+50", v, "#ffffff"); Z.wippeV += r * (a === "x" ? .35 : -.35); }
  }

  function aufgesetzt(s, d) {
    if (d && d.m && d.m.userData.d) { const q = d.m.userData.d; q.removeFromParent(); q.geometry.dispose(); d.m.userData.d = null; }
    const E = TO.ENTWURF[s.nr % 6], y = (Z.turm.length - 1) * HOCH; F.ruck(s.perfekt ? .2 : .13);
    // Sahne quillt an den beiden sichtbaren Kanten heraus
    for (const [x, z] of [[.5, .1], [.5, .5], [.1, .5]]) { ort.set(s.x + x * s.b, y + .03, s.z + z * s.t); saeule.localToWorld(ort); F.stoss("krume", ort, { farbe: ["#fff4e6", hex(E.g[2])], zahl: 3, kraft: .6, gross: .9 }); }
    if (!s.perfekt) return; ort.set(s.x, y + HOCH + .04, s.z); saeule.localToWorld(ort); F.ring(ort, { farbe: "#ffe07a", von: .5, bis: 1.25, dauer: .4 }); F.stoss("stern", ort, { farbe: ["#ffd23f", "#fff2b0"], zahl: 8, kraft: 1.2, weite: .6 }); F.stoss("glitzer", ort, { farbe: ["#ffffff", hex(E.g[2])], zahl: 8, weite: .7 }); if (Z.serie > 1) F.stups(.25);
  }
  const lm = new T.Matrix4(), lq = new T.Quaternion(), le = new T.Euler(), ls = new T.Vector3(), lp = new T.Vector3();
  function feuerwerk(dt, H, weit) {
    Z.rakete -= dt; if (Z.rakete > 0) return; Z.rakete = Z.schlussT >= 0 ? .34 : 1.7 - Z.fest * .7; const i = Math.floor(Math.random() * 6), s = Math.random() < .5 ? -1 : 1;
    ort.set(s * (1.6 + Math.random() * 1.6) * weit, H + (Z.schlussT >= 0 ? -1.2 + Math.random() * 3.4 : 1.2 + Math.random() * 1.2), -6); F.stoss("schein", ort, { farbe: BUNT[i][1], zahl: 1, tempo: [0, 0], gr: [.3, 1.3], dauer: [.35, .35] }); F.stoss("funke", ort, { farbe: [...BUNT[i], "#fff4c8"], zahl: 26, kraft: 2, gross: 4, schwer: 1.4, dauer: [.8, 1.3], hoch: .2 });
  }

  return {
    id: "turm", name: "Tortenturm", zeichen: "🎂", dauer: 30, lied: 12, licht: "fest", gruppe, bauen, tippen,
    stimmung: { farbe: "#fff2e6", saett: 1.1, kontrast: 1.12, glanz: .45, licht: 1.8, himmel: .8 },
    ansage: "Das Gartenfest braucht eine Torte …", start: ["Tortenturm!", "Tipp, wenn der Boden genau über dem Turm ist"],
    tipp: handy ? "Tippen lässt den Boden fallen" : "Klick oder Leertaste lässt den Boden fallen",
    ziele: ZIELE, wert: () => Z.turm.length, zielText: (st) => `${ZIELE[st - 1]} Böden${st > 1 ? ": Riesentorte!" : " geschafft!"}`,
    zielOrt() { const u = oben(); v.set(u.x, hoehe() + .5, u.z); return saeule.localToWorld(v); },
    anzeige: () => `🎂 ${Z.turm.length} von ${K.ziel}${K.stufe >= ZIELE.length ? " ✓" : ""}`,
    taste(art) { if (art === "hoch" || art === "runter") tippen(); },
    beginnen() {
      leeren(); Object.assign(Z, { welle: 9, fest: 0, fy: 0, fv: 0, rakete: 0, serie: 0, pech: 0, nr: 0, kamH: 0, schlussT: -1, wippe: 0, wippeV: 0, pause: 0, vor: 0 }); Z.deko.visible = false; saeulenSchatten.visible = false; stimmungSetzen(0);
      naechster(); K.R.turm = K.R.turm || 0;
    },
    enden() { leeren(); saeulenSchatten.visible = false; stimmungSetzen(0); },
    schritt(dt, spielt) {
      Z.vor += dt; spielt = K.lenkt();
      if (Z.schicht) { Z.schicht.ph += dt * Z.schicht.tempo * (spielt ? 1 : .6); lage(Z.schicht); }
      else if (spielt && (Z.pause -= dt) <= 0) naechster();
      // fallen, Deckelschmuck darunter zerdrücken, aufsetzen. Der Stoß läuft als Welle durch die Etagen nach unten
      const o = Z.turm[Z.turm.length - 1], d = Z.turm.length > 1 && Z.turm[Z.turm.length - 2];
      if (o && o.fall > 0) {
        o.fv += 26 * dt; o.fall = Math.max(0, o.fall - o.fv * dt); if (d && d.m && d.m.userData.d) d.m.userData.d.scale.y = Math.max(.02, Math.min(1, o.fall / .16));
        if (!o.fall) { Z.welle = 0; K.T.ducken(); aufgesetzt(o, d); }
      }
      Z.welle += dt;
      for (const p of Z.stuecke) { p.t += dt; p.v.y -= 11 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.d.x * dt; p.m.rotation.z += p.d.z * dt; if (p.t > 2.2) weg(p.m); }
      Z.stuecke = Z.stuecke.filter(p => p.t <= 2.2);
      Z.wippeV += (-Z.wippe * 60 - Z.wippeV * 5) * dt; Z.wippe += Z.wippeV * dt;
      if (Z.schlussT >= 0) Z.schlussT += dt;
    },
    schluss(stufe) {
      if (Z.schicht) { weg(Z.schicht.m); Z.schicht = null; }
      const n = Z.turm.length, u = oben(); Z.schlussT = 0;
      Z.deko.visible = n > 0; Z.deko.position.set(u.x, hoehe() - .005, u.z); Z.deko.scale.setScalar(Math.min(1.15, Math.min(u.b, u.t) / 1.05)); { const s = Z.turm[n - 1]; if (s && s.m && s.m.userData.d) s.m.userData.d.visible = false; }
      if (stufe) {
        K.T.rekord(); K.meldung(`${n} Böden: was für eine Torte!`, stufe > 1 ? "Beide Ziele geschafft" : `Ab ${ZIELE[1]} gibt es noch mehr Sterne`);
        v.set(u.x, hoehe() + .5, u.z); saeule.localToWorld(v); for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) K.funkeln(v, f, 8); F.konfetti(v, { zahl: 40, kraft: 1.3 });
      } else { K.T.booster(); K.meldung(`${n} ${n === 1 ? "Boden" : "Böden"} gestapelt`, `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's`); }
      return 4;
    },
    bild(dt, t) {
      Z.kamH += (hoehe() - Z.kamH) * Math.min(1, dt * 3.5);
      saeule.rotation.z = Z.wippe * .05; saeule.rotation.x = Z.wippe * .03;
      for (const b of ballons) { b.position.y = b.userData.y + Math.sin(t * .6 + b.userData.ph) * .12; b.rotation.z = Math.sin(t * .8 + b.userData.ph) * .08; }
      // Etagen: jede federt etwas später und schwächer als die darüber, die oberen sinken mit
      { let y = Z.bloecke.length * 2 * HOCH; const n = Z.turm.length; for (let i = Z.bloecke.length * 2; i < n; i++) { const s = Z.turm[i], ab = n - 1 - i, w = Z.welle - ab * .028, q = w > 0 && !(ab === 0 && s.fall > 0) ? .2 * .74 ** ab * Math.exp(-w * 8.5) * Math.sin(w * 25) : 0; s.m.position.set(s.x, y + (s.fall || 0), s.z); s.m.scale.set(1 + q * .4, 1 - q, 1 + q * .4); y += HOCH * (1 - q); } }
      Z.fest += (Math.min(1, Z.turm.length / 17) - Z.fest) * Math.min(1, dt * 1.6); stimmungSetzen(Z.fest);
      // Die Figur schwebt links hinten auf der Ballonschaukel mit, schaut zu und jubelt bei Serien und am Schluss
      const f = K.spieler, e = Z.schlussT < 0 ? 0 : 1 - (1 - Math.min(1, Z.schlussT / 1.5)) ** 3, jubel = Z.schlussT >= 0 || Z.serie >= 3;
      const ziel = hoehe() * (1 - .3 * e) - .55; Z.fv += ((ziel - Z.fy) * 26 - Z.fv * 6.5) * dt; Z.fy += Z.fv * dt;
      const sx = -1.5 + Math.sin(t * .7) * .06, sy = FUSS + Z.fy + Math.sin(t * 1.3) * .05, sz = -2.7, nei = Math.sin(t * .9) * .035 + Z.fv * .03;
      schaukel.position.set(sx, sy, sz); schaukel.rotation.set(0, Math.PI / 3 + .4, nei);
      f.gruppe.position.set(sx, sy + .03 + (jubel ? Math.abs(Math.sin(t * 8)) * .14 : 0), sz); f.gruppe.rotation.set(0, Math.PI + .4, nei * .5); f.gruppe.scale.setScalar(1);
      K.haltung(jubel ? "jubel" : "steht", t);
      { const k = Math.max(0, Math.min(1, (Z.fest - .38) * 4)); laternen.count = k > 0 ? 18 : 0; for (let i = 0; i < 18; i++) { const h = 11, y = Z.kamH * .6 - 1.5 + (i * 3.37 + t * (.22 + i % 3 * .06)) % h, s = k * (.7 + i % 4 * .16); lp.set((i % 2 ? 1 : -1) * (1.7 + i * .83 % 3.6), y, -5 - i * 1.7 % 6); laternen.setMatrixAt(i, lm.compose(lp, lq.setFromEuler(le.set(0, i, Math.sin(t * .9 + i) * .12)), ls.setScalar(s))); } laternen.instanceMatrix.needsUpdate = true; }
      // Kamera: beim Stapeln dicht am obersten Boden, am Schluss zurück, bis der ganze Turm im Bild ist
      const hoch = kamera.aspect < .8, H = FUSS + Z.kamH, fov = Math.max(40, Math.min(68, 2 * Math.atan(1.85 / 6.9 / kamera.aspect) * 180 / Math.PI)), tan = Math.tan(fov * Math.PI / 360);
      const ganz = H + 1.3, weit = Math.max(ganz * .72 / tan, 2.5 / (tan * kamera.aspect)) + .8, mix = (a, b) => a + (b - a) * e;
      kamera.position.set(Math.sin(t * .35) * .1 * (1 - e), mix(H + 2.7, ganz * .6 + .7), mix(6.4, weit));
      blickAuf.set(0, mix(H - (hoch ? .15 : 0) + (hoch ? .95 * Math.max(0, 1 - Z.kamH / 2.2) : 0), ganz * .6), 0);   // am Anfang höher blicken, sonst ist das untere Drittel nur Wiese
      K.wackeln(dt); kamera.lookAt(blickAuf);
      K.sichtfeld(fov, dt); if (Z.fest > .6 || (Z.schlussT >= 0 && K.stufe)) feuerwerk(dt, H, 1 + e * .5); this.hoch = mix(Math.max(0, H - 1.6), Math.max(0, H * .5 - 1)); this.weit = mix(5, Math.max(5, H * .75));
    },
    hoch: 0, weit: 5, stand: Z,
  };
}

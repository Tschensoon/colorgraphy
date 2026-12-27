// Sonderphase „Pulli-Werkstatt“: Weihnachtsfeier in der Kita. Aylin trägt einen weißen Pulli und läuft über einen kleinen
// Laufsteg, vor der Festtafel. Ein Fließband bringt Bastelkram (und allerlei Unsinn), den man auf den Pulli wirft.
// Hier stehen nur die Bausteine (Saal, Laufsteg, Fließband, Bastelteile, Glitzer); den Ablauf steuert lauf.js.
import { raeume } from "./stil-raeume.js?v=1";
export function pulliWelt(T, W, handy) {
  const SO = W.sonder, R = raeume(T, SO), { M, Bau, rbox, rzyl, kugel, kapsel, leinwand } = SO;
  const std = (o) => new T.MeshStandardMaterial(o);
  const zufall = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const BUNT = [["#e8485a", "#ff9484"], ["#ffb53a", "#ffe69a"], ["#3fa88c", "#a0e4bc"], ["#4f8fdc", "#a4d4fa"], ["#8468d4", "#c4b0fa"], ["#f07ab0", "#ffc4dc"]];
  // Fließband: weiche Querstreifen, keine Körnung
  const bandBild = leinwand(64, 64, (g, w, h) => {
    g.fillStyle = "#5a4a8e"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { const v = g.createLinearGradient(x, 0, x + 32, 0); v.addColorStop(0, "#8a78cc"); v.addColorStop(.16, "#7464b4"); v.addColorStop(.2, "#5a4a8e"); v.addColorStop(1, "#66569e"); g.fillStyle = v; g.fillRect(x, 0, 32, h); }
  }, true);
  const bandMat = std({ map: bandBild, roughness: .7 });

  // --- Mini-Pullis an der Wäscheleine: die Pullis der anderen Kolleginnen ---
  const pulliForm = (() => {
    const s = new T.Shape();
    s.moveTo(-.16, -.2); s.lineTo(.16, -.2); s.lineTo(.16, .08); s.lineTo(.3, -.02); s.lineTo(.36, .06); s.lineTo(.2, .2); s.lineTo(.07, .22);
    s.quadraticCurveTo(0, .16, -.07, .22); s.lineTo(-.2, .2); s.lineTo(-.36, .06); s.lineTo(-.3, -.02); s.lineTo(-.16, .08); s.closePath();
    const geo = new T.ShapeGeometry(s); const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + .36) / .72, (pos.getY(i) + .2) / .42);
    return geo;
  })();
  const miniPulli = (n) => {
    const bild = leinwand(128, 80, (g, w, h) => {
      { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "#fffaf0"); v.addColorStop(1, "#e4d4ee"); g.fillStyle = v; } g.fillRect(0, 0, w, h);
      g.fillStyle = "#cdbbe4"; g.fillRect(0, h - 8, w, 8);
      const f = BUNT.map(q => q[0]);
      if (n === 0) { g.fillStyle = "#2e7d32"; g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w / 2 + 22, 60); g.lineTo(w / 2 - 22, 60); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = wahl(f); g.beginPath(); g.arc(w / 2 + zufall(-14, 14), zufall(28, 56), 3, 0, 7); g.fill(); } }
      else if (n === 1) { for (let i = 0; i < 9; i++) { g.fillStyle = "#ffd23f"; const x = zufall(36, 92), y = zufall(16, 66); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, a = k / 10 * Math.PI * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }
      else if (n === 2) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(w / 2, 48, 18, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, 24, 12, 0, 7); g.fill(); g.strokeStyle = "#999"; g.lineWidth = 1.5; g.stroke(); g.fillStyle = "#ff7a1a"; g.fillRect(w / 2, 23, 10, 3); g.fillStyle = "#222"; g.fillRect(w / 2 - 5, 20, 2.5, 2.5); g.fillRect(w / 2 + 3, 20, 2.5, 2.5); }
      else { for (let y = 14; y < h - 10; y += 12) { g.fillStyle = wahl(f); for (let x = 30; x < 100; x += 10) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 6); g.lineTo(x + 10, y); g.fill(); } } }
    });
    return new T.Mesh(pulliForm, std({ map: bild, roughness: .9, side: T.DoubleSide }));
  };

  // --- Saal am Winterabend: großes Bogenfenster mit Schneebergen, Kamin, Weihnachtsbaum, Festtafel, Wäscheleine, Laufsteg ---
  const AZ = -2.2, LH = .3;
  const leine = [];
  let glut = null;
  function buehne() {
    const g = new T.Group(), b = new Bau(), gl = new Bau(), li = new Bau(), WZ = -6.4, eng = handy;
    const boden = SO.dielenBoden(30, 26, ["#b8705c", "#ac6658", "#c67c64", "#a46056"], "rgba(70,30,70,.5)", 2); boden.position.z = 4; boden.spiegel(WZ, [[0, 1.75, 2.9, 4.4], [-5.2, 1.75, 1.9, 3.6], [5.2, 1.75, 1.9, 3.6]], "#c98aa8"); g.add(boden);
    SO.wand(b, 26, 10, "#5c3a80", "#a4588e", { z: WZ });
    for (const s of [-1, 1]) SO.wand(b, 14, 10, "#54357a", "#8e4c86", { x: s * 7.6, z: -1, ry: -s * Math.PI / 2.3 });
    // Sockel mit Kassetten
    for (let i = 0; i < 16; i++) b.add(rbox(1.14, 1.15, .1, .04), "#7a4478", { art: 2, x: -8.7 + i * 1.16, y: .6, z: WZ + .05, oben: "#b86a86", ao: .3 }).add(rbox(.8, .74, .03, .013, 1), "#8c4e80", { x: -8.7 + i * 1.16, y: .62, z: WZ + .1, oben: "#cc7e90", ao: .2 });
    b.add(rbox(19, .1, .2, .045), "#f0b490", { y: 1.22, z: WZ + .09, ao: .1 });
    // Fenster: [x, unten, Breite, Höhe]
    const fenster = [[0, 1.75, 2.9, 4.4], [-5.2, 1.75, 1.9, 3.6], [5.2, 1.75, 1.9, 3.6]], sicht = new Bau();
    for (const [x, y, br, h] of fenster) {
      b.add(SO.bogenRahmen(br, h, .15, .14), "#f2c4a0", { x, y, z: WZ, oben: "#ffe8cc", ao: .15 });
      for (const u of br > 2 ? [-1 / 6, 1 / 6] : [0]) b.add(rbox(.06, h - .15, .08, .025, 1), "#f8d4b0", { x: x + u * br, y: y + h / 2 - .06, z: WZ + .06, ao: 0 });
      for (const v of [.32, .62]) b.add(rbox(br, .06, .08, .025, 1), "#f8d4b0", { x, y: y + v * h, z: WZ + .06, ao: 0 });
      b.add(rbox(br + .5, .1, .4, .045), "#ffe0c0", { x, y: y - .1, z: WZ + .2 }).add(kapsel(.07, br + .2, 8), "#e4e8ff", { x, y: y - .03, z: WZ + .1, rz: Math.PI / 2, sz: 1.1, ao: 0, oben: "#ffffff" });
      sicht.add(SO.bogen(br, h), "#ffffff", { x, y, z: WZ + .015, ao: 0 });
      for (const s of [-1, 1]) b.add(SO.vorhang(.85, h + .5, 4, .06, .4), "#b02a52", { x: x + s * (br / 2 + .36), y: y + h + .25, z: WZ + .26, sx: -s, oben: "#f2647a", ao: .2 });
      b.add(kapsel(.035, br + 1.6, 7), "#ffd48a", { x, y: y + h + .27, z: WZ + .26, rz: Math.PI / 2, ao: 0 });
    }
    const sichtNetz = SO.aussicht(sicht.geo(), { ...SO.AUSSICHT.winter, heben: .09 }); g.add(sichtNetz);
    // Tannengirlande mit Kugeln über dem Fenster und auf dem Sockel
    const tanne = (pk, r, n) => b.add(SO.rohr(pk, r, n, 8), "#1f5f5c", { art: 1, oben: "#4f9f78", ao: .3, fn: (f, o) => f.multiplyScalar(.8 + .34 * Math.abs(Math.sin(o.x * 23 + o.y * 19) * Math.sin(o.y * 31 - o.x * 9))) });
    const bogenPkt = []; for (let i = 0; i <= 26; i++) { const w = Math.PI * (1.06 - i / 26 * 1.12); bogenPkt.push([Math.cos(w) * 1.68, 4.7 + Math.sin(w) * 1.68, WZ + .34]); } tanne(bogenPkt, .13, 90);
    for (let i = 1; i < 26; i += 3) { const [x, y, z] = bogenPkt[i], f = BUNT[i % 6]; gl.add(kugel(.085, 14, 10), f[0], { x, y: y - .05, z: z + .12, oben: f[1] }); }
    // Weihnachtsbaum und Geschenke links, Kamin rechts
    const baumX = eng ? -2.15 : -3.7, kaminX = eng ? 2.3 : 3.7;
    const tb = W.weihnachtsbaum(); tb.position.set(baumX, 0, -5.35); tb.scale.setScalar(.92); g.add(tb); const gs = W.geschenke(); gs.position.set(baumX + .35, 0, -4.35 + (eng ? .1 : 0)); gs.scale.setScalar(.7); if (!eng) g.add(gs);
    const km = SO.matrix(kaminX, 0, WZ + .42);
    b.add(rbox(1.75, .16, .95, .06), "#a4607c", { art: 5, in: km, y: .08, z: .1, oben: "#e09a92" });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.add(rbox(.4, .33, .7, .07), i % 2 ? "#d08a80" : "#c47a7a", { art: 5, in: km, x: s * (.62 + (i % 2) * .02), y: .32 + i * .335, oben: "#f4b8a0", ao: .15 });
    b.add(rbox(1.75, .34, .74, .08), "#cc8078", { art: 5, in: km, y: 1.62, oben: "#f4b8a0" }).add(rbox(1.95, .13, .88, .055), "#f0b48a", { art: 2, in: km, y: 1.84, oben: "#ffe0b8" }).add(rbox(1.2, 7, .6, .1), "#b06a80", { in: km, y: 5.4, z: -.05, oben: "#d08a94", ao: .1 });
    li.add(new T.PlaneGeometry(.95, 1.2, 6, 8), "#ff8a3a", { in: km, y: .82, z: -.2, ao: 0, fn: (f, o) => { const d = Math.hypot((o.x - kaminX) * 1.5, o.y - .3); f.set("#ffb45a").lerp(c1.set("#4a1c3c"), Math.min(1, d * 1.05)); } });
    for (const s of [-1, 1]) b.add(kapsel(.07, .6, 8), "#8a4a4a", { in: km, x: 0, y: .25 + (s > 0 ? .1 : 0), z: .05 * s, rz: Math.PI / 2, ry: s * .3, oben: "#d0826a" });
    glut = new Bau(); for (const [x, h, r] of [[-.2, .42, .12], [.02, .62, .16], [.24, .38, .11]]) { const f = new T.SphereGeometry(r, 10, 10), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / r + 1) / 2; p.setXYZ(i, p.getX(i) * (1.15 - t), t * h, p.getZ(i) * (1.1 - t) * .5); } glut.add(f, "#fff0a0", { x, ao: 0, oben: "#ff6a2a" }); }
    glut = glut.netz(M.licht, false); glut.position.set(kaminX, .36, WZ + .48); g.add(glut);
    for (let i = 0; i < 3; i++) { const f = BUNT[[0, 2, 3][i]], x = -.55 + i * .55; b.add(rbox(.17, .36, .1, .045), f[0], { in: km, x, y: 1.56, z: .46, oben: f[1] }).add(rbox(.26, .15, .1, .05), f[0], { in: km, x: x + .05, y: 1.36, z: .47, oben: f[1], ao: .1 }).add(rbox(.2, .09, .13, .04), "#fff2e2", { in: km, x, y: 1.74, z: .46, ao: 0 }); }   // Strümpfe
    for (const [x, h] of [[-.7, .24], [-.52, .16], [.62, .2]]) { gl.add(rzyl(.05, .055, h, .02, 12), "#fff0d8", { in: km, x, y: 1.91 + h / 2, z: .1, oben: "#ffffff" }); }
    // Festtafel: Decke mit Bogensaum, Teller, Gläser, Kerzen, Lebkuchenhaus und Kuchen
    const tz = -4.6, th = .78, lampen = [];
    b.add(rbox(6.4, .07, 1.36, .03), "#fff0e2", { y: th, z: tz, ao: 0 });
    { const g2 = new T.PlaneGeometry(6.4, .62, 128, 6), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = .5 - p.getY(i) / .62; p.setXYZ(i, x, -t * (.5 + .1 * Math.abs(Math.sin(x * Math.PI / .64))), Math.sin(x * Math.PI * 2 / .64) * .045 * t); } g2.computeVertexNormals();
      b.add(g2, "#b82a48", { art: 3, y: th + .01, z: tz + .69, oben: "#f0667a", ao: .2, fn: (f, o) => { const t = (th - o.y) / .6, x = Math.abs(((o.x / .32) % 1 + 1) % 1 - .5); if (t > .62 + x * .28) f.lerp(c1.set("#ffe2b0"), .9); } }); }
    for (let i = 0; i < 9; i++) {
      const x = -2.72 + i * .68, f = BUNT[i % 6];
      gl.add(rzyl(.15, .17, .03, .012, 20), "#ffe6d0", { x, y: th + .05, z: tz + .36, oben: "#ffffff", ao: 0 }).add(rzyl(.1, .1, .012, .004, 18), f[1], { x, y: th + .068, z: tz + .36, ao: 0 });
      if (i % 2) { gl.add(rzyl(.04, .044, .3, .015, 12), "#fff0d8", { x: x - .3, y: th + .18, z: tz + .05, oben: "#ffffff" }).add(rzyl(.09, .07, .03, .012, 14), "#ffc85a", { x: x - .3, y: th + .05, z: tz + .05, ao: 0 }); lampen.push([x - .3, th + .39, tz + .05]); }
      else gl.add(kugel(.05, 12, 8), "#ffc85a", { x: x + .24, y: th + .1, z: tz + .3, sy: 1.3, oben: "#fff0c0" }).add(rzyl(.035, .04, .02, .008, 10), "#ffc85a", { x: x + .24, y: th + .045, z: tz + .3, ao: 0 });
    }
    const kuchen = (x, r, f) => { b.add(rzyl(r, r, .13, .04, 22), f[0], { x, y: th + .1, z: tz - .15, oben: f[1] }).add(rzyl(r * .7, r * .7, .12, .04, 20), "#ffe6c8", { x, y: th + .22, z: tz - .15, oben: "#fff8ec" }).add(kugel(.05, 12, 8), "#e8485a", { x, y: th + .32, z: tz - .15, oben: "#ffb0a0" }); for (let i = 0; i < 9; i++) { const w = i / 9 * Math.PI * 2; b.add(kugel(.032, 8, 6), "#fff4e6", { x: x + Math.cos(w) * r * .84, y: th + .175, z: tz - .15 + Math.sin(w) * r * .84, ao: 0 }); } };
    kuchen(-1.35, .24, BUNT[5]); kuchen(1.95, .22, BUNT[2]);
    const lh = SO.matrix(1.05, th + .035, tz - .15, -.25);   // Lebkuchenhaus
    b.add(rbox(.42, .28, .34, .03), "#b8683e", { in: lh, y: .14, oben: "#e09a5e" }); for (const s of [-1, 1]) b.add(rbox(.36, .04, .44, .018), "#fff2e4", { in: lh, x: s * .125, y: .37, rz: -s * .72, ao: 0, oben: "#ffffff" });
    b.add(rbox(.1, .16, .02, .01, 1), "#ffd48a", { in: lh, y: .1, z: .172, ao: 0 }); for (const s of [-1, 1]) b.add(kugel(.025, 8, 6), s > 0 ? "#e8485a" : "#3fa88c", { in: lh, x: s * .13, y: .2, z: .17, ao: 0 });
    const kranz = W.adventskranz(); kranz.position.set(-.05, th + .035, tz + .05); kranz.scale.setScalar(1.3); g.add(kranz);
    // Bastelkram-Kisten rechts am Laufsteg (nur auf breiten Bildschirmen sichtbar)
    const kx = SO.matrix(3.9, 0, -3.4, -.3); b.add(rbox(.95, .62, .75, .06), "#d08a52", { in: kx, y: .31, oben: "#f8c68a" }).add(rbox(.72, .46, .56, .05), "#4f9fb0", { in: kx, x: -.04, y: .85, ry: .2, oben: "#a4e0d8" });
    for (let i = 0; i < 7; i++) gl.add(kugel(.08, 12, 9), BUNT[i % 6][0], { in: kx, x: -.25 + (i % 4) * .14, y: 1.1 + (i > 3 ? .06 : 0), z: -.08 + (i % 3) * .08, oben: BUNT[i % 6][1] });
    // Laufsteg: runde Kante, roter Teppich, Goldrand
    const sb = handy ? 2.4 : 3.8;
    b.add(rbox(sb + .12, LH, 1.1, .07, 3), "#e8c0d0", { y: LH / 2 - .006, z: AZ, oben: "#fff2e4", ao: .4 }).add(rbox(sb - .06, .02, .94, .009, 1), "#ffcf7a", { y: LH - .006, z: AZ, ao: 0 }).add(rbox(sb - .16, .02, .84, .009, 1), "#d02c4c", { y: LH - .002, z: AZ, ao: 0, oben: "#e8485e" });
    const n1 = b.netz(M.zwei), n2 = gl.netz(M.glanz); n1.castShadow = false; n2.castShadow = false; li.netz && g.add(li.netz(M.licht, false)); g.add(n1, n2);
    SO.LB.raum("pulli", { netze: [n1, n2], licht: "saal", fenster: [sichtNetz], boden: { netz: boden, feld: [-6, -6.4, 12, 10] }, wand: { z: WZ, feld: [-7, 0, 14, 8] } });
    // Schatten nur für Laufsteg und Tafel (grobe Kästen, unsichtbar gezeichnet) wären doppelt: Figuren werfen ihn auf den Teppich
    // Lichter: Kette über die Wand, Baumgirlande, Laufstegkante, Kerzen
    const kette = [], n = handy ? 30 : 46, tr = []; for (let i = 0; i <= n; i++) { const u = i / n, x = -7 + u * 14, y = 6.7 - Math.abs(Math.sin(u * Math.PI * 4)) * .7; tr.push([x, y + .05, WZ + .5]); kette.push([x, y, WZ + .52]); }
    g.add(new Bau().add(SO.rohr(tr, .012, 120, 4), "#6a3a5a", { ao: 0 }).netz(M.matt, false));
    for (let i = 0; i <= 26; i++) { const [x, y, z] = bogenPkt[i]; kette.push([x + Math.sin(i * 5) * .08, y + Math.cos(i * 3) * .08, z + .13]); }
    const m = handy ? 11 : 17; for (let i = 0; i < m; i++) kette.push([-sb / 2 + .12 + i * (sb - .24) / (m - 1), LH * .5, AZ + .57]);
    g.add(SO.lichter(kette, ["#ffd080", "#ff9a8a", "#ffe6b8", "#9adcff", "#ffd080", "#ffb0d0"], .05));
    for (const [x, h] of [[-.7, .24], [-.52, .16], [.62, .2]]) lampen.push([kaminX + x, 1.95 + h, WZ + .52]);
    g.add(SO.lichter(lampen, ["#ffc060", "#ffb050"], .085));
    // Wäscheleine mit den Pullis der anderen
    const lz = WZ + .75, ly = 3.3, lk = new T.CatmullRomCurve3([[-4.2, ly], [-2, ly - .3], [0, ly - .38], [2, ly - .3], [4.2, ly]].map(([x, y]) => new T.Vector3(x, y, lz)));
    g.add(new Bau().add(new T.TubeGeometry(lk, 40, .012, 5), "#ffe8cc", { ao: 0 }).netz(M.matt, false));
    for (let i = 0; i < (handy ? 4 : 6); i++) {
      const u = handy ? .27 + i * .153 : .12 + i / 5 * .76, p = lk.getPoint(u), a = new T.Group(); a.position.copy(p); g.add(a);
      const m = miniPulli(i % 4); m.position.y = -.24; m.scale.setScalar(1.3); a.add(m);
      const kl = new Bau(); for (const s of [-1, 1]) kl.add(rbox(.035, .1, .03, .012, 1), "#ffb53a", { x: s * .15, z: .02, ao: 0 }); a.add(kl.netz(M.matt, false));
      leine.push({ o: a, ph: i * 1.7 });
    }
    g.add(SO.schweben(26, 5, 4, 3, "#ffc890", .03, .6)); g.children[g.children.length - 1].position.z = -4;
    // Scheinwerfer auf den Laufsteg
    g.add(SO.strahl([[-1.5, 5.4, AZ + .1, .10, -.25, LH, AZ + .15, .62], [1.5, 5.4, AZ + .1, .10, .25, LH, AZ + .15, .62]], "#ffe2b0", .34));
    const fl = SO.lichtfleck(3, 2.4, "#ff9a6a", .22, .1); fl.position.set(0, .012, -.3); g.add(fl);
    return { gruppe: g, AZ, LH, steg: sb / 2 - .45 };
  }
  const c1 = new T.Color();
  function schritt(t) {
    if (glut) glut.scale.set(1 + Math.sin(t * 9) * .04, 1 + Math.sin(t * 13) * .09 + Math.sin(t * 7.3) * .06, 1);
    for (const l of leine) l.o.rotation.x = Math.sin(t * 1.3 + l.ph) * .06;
    for (const w of wackler) { w.p.position.x = Math.sin(t * 8.5 + w.ph) * .012; w.p.position.y = -.008 + Math.cos(t * 11 + w.ph) * .007; }
    for (const l of lametten) l.o.rotation.z = Math.sin(t * 5 + l.ph) * .18;
  }

  // --- Fließband: runder Rahmen, Rollen, laufendes Band (Band-Bild wird in lauf.js verschoben) ---
  function band(laenge) {
    const g = new T.Group(), b = new Bau();
    const flaeche = new T.Mesh(new T.PlaneGeometry(laenge, .34).rotateX(-Math.PI / 2), bandMat); flaeche.position.y = .016; flaeche.receiveShadow = true; g.add(flaeche);
    bandBild.repeat.set(laenge * 2, 1);
    const kopf = new T.Group(); g.add(kopf);
    b.add(rbox(laenge, .03, .34, .012, 1), "#5a4a8e", { ao: 0 });
    for (const s of [-1, 1]) b.add(rbox(laenge + .1, .075, .045, .022, 3), "#f59a3a", { y: .006, z: s * .188, oben: "#ffe08c", ao: .2 });
    for (let i = 0; i < 9; i++) b.add(kugel(.013, 8, 6), "#fff4d8", { x: -laenge / 2 + (i + .5) * laenge / 9, y: .006, z: .21, sz: .5, ao: 0 });
    for (const x of [-laenge / 2, laenge / 2]) b.add(rzyl(.045, .045, .4, .015, 14), "#8a78cc", { x, y: -.01, rx: Math.PI / 2, oben: "#c4b4f4" });
    for (const x of [-laenge / 2 + .1, laenge / 2 - .1]) for (const s of [-1, 1]) b.add(rzyl(.025, .025, 1, .01, 8), "#8a78cc", { x, y: -.52, z: s * .15 });
    const altesNetz = b.netz(M.glanz, false); g.add(altesNetz);
    // Aus Blender: Rahmen mit Lämpchen und Zuckerstreifen, Geschenkkiste am Ende, zwei Zahnräder, die mit dem Band laufen
    R.da.then((MO) => {
      if (!MO.band) return; g.remove(altesNetz); altesNetz.geometry.dispose(); flaeche.scale.x = 2 / laenge; bandBild.repeat.set(4, 1);
      const k = new Bau(); R.dazu(k, MO.band); g.add(k.netz(M.glanz, false)); const kiste = R.netz("maschine", { schatten: false }), kb = new T.Group(); kb.position.set(handy ? .40 : .56, .005, -.02); kiste.scale.setScalar(.72); kb.add(kiste); g.add(kb); technik.kiste = kb;
      for (const [x, y, s, w] of [[.20, -.135, 1, 1], [.345, -.115, .74, -1.35]]) { const z = R.netz("rad", { schatten: false }); z.position.set(x * (handy ? 1 : 1.5), y, .25 + (s < 1 ? .012 : 0)); z.scale.setScalar(s * .92); g.add(z); technik.raeder.push({ z, w }); }
    });
    // Markierung, wo das nächste Teil gegriffen wird
    const pfeil = new Bau().add(rzyl(.032, .004, .055, .004, 14), "#ffb01e", { rx: Math.PI, oben: "#fff0a0", ao: 0 }).netz(M.licht, false); pfeil.position.set(0, .2, 0); g.add(pfeil);
    return { gruppe: g, bild: bandBild, pfeil };
  }

  const technik = { kiste: null, raeder: [], f: R.feder(170, 8), tempo: 0 };
  const stoss = () => { technik.f.v += 2.6; };
  function bandSchritt(dt, laeuft) {
    technik.tempo += ((laeuft ? 1 : .06) - technik.tempo) * Math.min(1, dt * 9); for (const r of technik.raeder) r.z.rotation.z -= dt * 7 * r.w * technik.tempo;
    if (technik.kiste) { const x = technik.f.schritt(dt); technik.kiste.scale.set(1 - x * .5, 1 + x, 1 - x * .5); }
  }

  // --- Bastelteile: alle schauen nach +z (zur Kamera), etwa 10 cm groß ---
  const wackler = [], lametten = [];
  // je Art ein verschmolzenes Netz (Farbvarianten einmal gebaut), Größe und Lage wie bisher
  const KNALL = [["#e8364e", "#ff9484"], ["#2f86e0", "#a0dcff"], ["#2fa070", "#a4ecb0"], ["#ffb020", "#fff0a0"], ["#8a54dc", "#d0b0ff"]];
  const varianten = {};
  const form = (name, n, bauen, mat = M.glanz) => { const l = varianten[name] ||= []; const i = Math.floor(Math.random() * n); l[i] ||= bauen(new Bau(), KNALL[i]).geo(); const k = new T.Mesh(l[i], mat); k.castShadow = false; return k; };
  const pupilleGeo = new Bau().add(rzyl(.026, .026, .008, .003, 16), "#2a1c3a", { rx: Math.PI / 2, ao: 0 }).add(kugel(.007, 8, 6), "#ffffff", { x: .008, y: .009, z: .003, ao: 0 }).geo();
  const lamettaGeo = (() => { const b = new Bau(); for (let i = 0; i < 9; i++) b.add(rbox(.006, .17, .003, .001, 1), ["#a8b8f0", "#ffe08c", "#f0b0d8"][i % 3], { x: (i - 4) * .011, y: -.08, rz: (i - 4) * .05, oben: "#ffffff", ao: 0 }); return b.geo(); })();
  const FORM = {
    stern: () => form("stern", 1, (b) => b.add(SO.sternForm(.058, .55, .03), "#ffae1e", { oben: "#fff09a", ao: .1 })),
    kugel: () => form("kugel", 5, (b, f) => b.add(kugel(.045, 20, 14), f[0], { oben: f[1], ao: .2, fn: (c, o) => { if (Math.abs(o.y) < .007) c.lerp(c1.set("#fff4dc"), .85); } }).add(rzyl(.013, .013, .016, .004, 10), "#ffc85a", { y: .05, ao: 0 }).add(kugel(.008, 8, 6), "#fff8ec", { x: -.018, y: .022, z: .034, ao: 0 })),
    bommel: () => form("bommel", 4, (b, f) => b.add(SO.busch(.045, 3, 3, .24), f[0], { oben: f[1], ao: .3 }), M.matt),
    glocke: () => form("glocke", 1, (b) => b.add(new T.LatheGeometry([[0, .055], [.012, .053], [.02, .045], [.026, .028], [.032, .01], [.042, 0], [.044, -.006], [0, -.006]].map(([x, y]) => new T.Vector2(x, y)).reverse(), 20), "#f0a01e", { y: -.02, oben: "#ffee9c", ao: .1 }).add(kugel(.012, 10, 8), "#d8802a", { y: -.032, ao: 0 }).add(kugel(.018, 12, 8), "#e8364e", { y: .038, z: .012, oben: "#ff9484" })),
    schleife: () => form("schleife", 5, (b, f) => { for (const s of [-1, 1]) b.add(kugel(.04, 14, 10), f[0], { x: s * .038, y: .005, sx: 1.1, sy: .72, sz: .38, rz: s * .35, oben: f[1], ao: .15 }).add(rbox(.018, .085, .008, .003, 1), f[0], { x: s * .02, y: -.048, rz: s * .4, oben: f[1], ao: 0 }); return b.add(kugel(.017, 12, 8), f[1], { z: .006, ao: 0 }); }),
    reif: () => form("reif", 1, (b) => { b.add(new T.TorusGeometry(.105, .009, 8, 28, Math.PI), "#d02c4c", { ao: 0, oben: "#ff8a84" });
      for (const s of [-1, 1]) b.add(kapsel(.0095, .09, 8), "#a4643e", { x: s * .07, y: .1, rz: -s * .35, oben: "#e8ac74", ao: 0 }).add(kapsel(.0075, .045, 8), "#b87448", { x: s * .095, y: .12, rz: -s * 1.1, oben: "#e8ac74", ao: 0 }).add(kapsel(.0075, .045, 8), "#b87448", { x: s * .07, y: .15, rz: s * .3, oben: "#e8ac74", ao: 0 }); return b; }, M.matt),
    fisch: () => form("fisch", 1, (b) => b.add(rbox(.13, .036, .03, .013, 3), "#d07a2a", { oben: "#ffc868", ao: .1, fn: (c, o) => c.multiplyScalar(.9 + .2 * Math.abs(Math.sin(o.x * 160 + o.y * 210))) }), M.matt),
    socke: () => form("socke", 1, (b) => { const ringel = (c, o) => { if (Math.sin(o.y * 210) > .1) c.lerp(c1.set("#fff4e6"), .9); }; const k = new T.CapsuleGeometry(.026, .06, 6, 12), h = kapsel(.0255, .036, 12); b.add(new T.CylinderGeometry(.026, .026, .1, 14, 10), "#e8364e", { y: .02, sz: .55, ao: 0, fn: ringel }).add(h, "#e8364e", { x: .018, y: -.036, rz: Math.PI / 2, sz: .55, oben: "#ff8a84", ao: 0 }).add(rbox(.062, .022, .036, .01), "#3fa88c", { y: .066, ao: 0, oben: "#a0e4bc" }); k.dispose(); return b; }, M.matt),
    ente: () => form("ente", 1, (b) => b.add(kugel(.045, 18, 12), "#ffb81e", { sx: 1.2, sy: .85, oben: "#fff07a", ao: .15 }).add(kugel(.028, 14, 10), "#ffc82a", { x: .03, y: .045, oben: "#fff28a", ao: 0 }).add(kugel(.013, 10, 8), "#ffc82a", { x: -.055, y: .022, sx: 1.2, rz: -.7, ao: 0 }).add(kugel(.013, 10, 8), "#ff7a2a", { x: .062, y: .042, sx: 1.2, sy: .55, oben: "#ffb060", ao: 0 }).add(kugel(.0055, 8, 6), "#2a1c3a", { x: .042, y: .053, z: .022, ao: 0 })),
    glitzer: () => form("glitzer", 1, (b) => b.add(kugel(.05, 20, 14), "#7a3ae0", { oben: "#e4a8ff", ao: .1, fn: (c, o) => { if (Math.sin(o.x * 190) * Math.sin(o.y * 170 + 1) * Math.sin(o.z * 180) > .3) c.set("#fff2b0"); } }).add(rzyl(.012, .012, .016, .004, 10), "#ffc85a", { y: .052, ao: 0 }).add(kapsel(.004, .03, 6), "#fff0d4", { y: .073, rz: .3, ao: 0 }).add(kugel(.009, 10, 8), "#ffd040", { x: -.007, y: .094, ao: 0, oben: "#fff8d0" })),
  };
  // art → Name, Zeichen für die Anzeige, Sorte (deko / unsinn / glitzer)
  const ARTEN = {
    stern: ["Stern", "⭐", "deko"], kugel: ["Christbaumkugel", "🔴", "deko"], bommel: ["Bommel", "🧶", "deko"], glocke: ["Glöckchen", "🔔", "deko"],
    auge: ["Wackelauge", "👁️", "deko"], schleife: ["Schleife", "🎀", "deko"], lametta: ["Lametta", "✨", "deko"], reif: ["Geweih-Haarreif", "🦌", "deko"],
    fisch: ["Fischstäbchen", "🐟", "unsinn"], socke: ["Socke", "🧦", "unsinn"], ente: ["Quietscheente", "🐤", "unsinn"], glitzer: ["Glitzerbombe", "💥", "glitzer"],
  };
  function bastelteil(art) {
    const g = new T.Group(), MO = R.M;
    if (MO.b_stern) {                                     // Modelle aus Blender, Bommel, Kugel und Schleife in den Farben aus KNALL
      const f = KNALL[Math.floor(Math.random() * KNALL.length)], o = { schatten: false, ...(art === "kugel" || art === "bommel" || art === "schleife" ? { farbe: f[0], oben: f[1] } : {}), mat: art === "bommel" || art === "socke" || art === "fisch" || art === "reif" ? M.matt : art === "kugel" || art === "lametta" ? M.metall : M.glanz };
      if (art === "auge") { g.add(R.netz("b_auge", o)); const p = R.netz("b_pupille", o); p.position.z = .013; g.add(p); wackler.push({ p, ph: Math.random() * 9 }); }
      else if (art === "lametta") { const h = R.netz("b_lametta", o); g.add(h); lametten.push({ o: h, ph: Math.random() * 9 }); }
      else g.add(R.netz("b_" + art, o));
      return g;
    }
    if (art === "auge") {
      g.add(form("auge", 1, (b) => b.add(rzyl(.05, .05, .014, .006, 24), "#f4f0ff", { rx: Math.PI / 2, ao: 0, oben: "#ffffff" })));
      const p = new T.Mesh(pupilleGeo, M.glanz); p.position.z = .01; g.add(p); wackler.push({ p, ph: Math.random() * 9 });
    } else if (art === "lametta") { const h = new T.Group(); h.add(new T.Mesh(lamettaGeo, M.metall)); g.add(h); lametten.push({ o: h, ph: Math.random() * 9 }); }
    else g.add(FORM[art]());
    return g;
  }
  function aufraeumen(g) {   // Wackelaugen und Lametta aus den Animationslisten nehmen
    g.traverse(o => { for (const l of [wackler, lametten]) { const i = l.findIndex(w => w.p === o || w.o === o); if (i >= 0) l.splice(i, 1); } });
  }
  // Glitzer: kleine bunte Punkte rund um eine Stelle, die Fläche liegt quer zur Blickrichtung (Normalen-Richtung +z)
  const glitzerMat = new T.PointsMaterial({ size: handy ? .016 : .012, vertexColors: true, transparent: true, depthWrite: false });
  function glitzer(n, r) {
    const pos = [], farbe = [], c = new T.Color();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
      pos.push(Math.cos(a) * d, Math.sin(a) * d, .01 + Math.random() * .01);
      c.set(wahl(["#ffd23f", "#ff7aa2", "#c06bff", "#7fd3ff", "#ffffff", "#9cff8a"])); farbe.push(c.r, c.g, c.b);
    }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(farbe, 3));
    return new T.Points(geo, glitzerMat);
  }
  return { buehne, band, technik, stoss, bandSchritt, bastelteil, aufraeumen, glitzer, schritt, ARTEN };
}

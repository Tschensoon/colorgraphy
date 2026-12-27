// Sonderphase „Ankes Büro“: Anke hat Fröbelinchen in einem Schrank versteckt. Hier stehen nur die Bausteine
// (Büro, Schränke mit Fächern und Türen, Inhalt der Fächer); den Ablauf (suchen, Hinweise, Anke kommt zurück) steuert lauf.js.
import { raeume } from "./stil-raeume.js?v=1";
export function bueroWelt(T, W) {
  const SO = W.sonder, R = raeume(T, SO), { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const zufall = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const BUNT = [["#e8586a", "#ff9a90"], ["#4f8fdc", "#93ccf8"], ["#ffb53a", "#ffe08c"], ["#3fa88c", "#94dcb4"], ["#8468d4", "#bba4f6"], ["#f5804e", "#ffb98a"]];

  // --- Bewegliches: Hängelampen, Aktenstapel, Kram am Boden, Zimmerpflanze und Kartons neben den Schränken ---
  const lampen = [], stapel = [], boden = new T.Group(), kram = R.purzeln(boden), ecken = [new T.Group(), new T.Group()];
  // Ankes Schreibtisch vorn im Bild. Er steht immer gleich weit vor der Kamera (lauf.js setzt ihn), Mitte der hinteren Tischkante im Ursprung.
  function tisch() {
    const g = new T.Group();
    R.da.then((MO) => {
      if (!MO.tisch_vorn) return; const b = new Bau(); R.dazu(b, MO.tisch_vorn);
      R.dazu(b, MO.becher, { x: -.37, z: .20, s: .92, ry: .5 }); R.dazu(b, MO.stifte, { x: .39, z: .05, s: .95 }); R.dazu(b, MO.kaktus, { x: -.44, z: .02, s: .82, ry: .4 });
      const k = b.netz(M.glanz, false); g.add(k);
      const st = R.stapel(5, BUNT, 3); st.g.position.set(.56, 0, .16); st.g.scale.setScalar(.62); g.add(st.g); st.tisch = true; stapel.push(st); g.userData.stapel = st;
    });
    return g;
  }
  // Nach dem Öffnen einer Tür: Kram purzelt aus dem Fach, Stapel und Lampen wanken
  const KRAM = { ordner: "f_akte", papier: "f_flieger", tassen: "f_tasse", bastel: "f_ball", schirm: "f_ente" };
  function raus(v) { const s = v.schrank.position; kram.raus(KRAM[v.kram] || "f_ball", { x: s.x, y: v.y0 + v.hoehe * .3, z: s.z + v.tiefe / 2 + .06 }, v.kram === "tassen" ? 4 : 5, BUNT, { weit: .62 }); }
  function ruetteln(x, kraft = 1) { for (const s of stapel) if (!s.tisch) s.f.v += (s.g.parent && s.g.parent.position.x > x ? 1 : -1) * 1.5 * kraft * (s.g.parent && Math.abs(s.g.parent.position.x - x) < .2 ? 1 : .45); else s.f.v += .7 * kraft; for (const l of lampen) l.f.v += .22 * kraft * Math.sign(l.a.position.x - x || 1); }
  function schritt(dt, t) {
    for (const s of stapel) s.schritt(dt, t); kram.schritt(dt);
    for (const l of lampen) { l.a.rotation.z = l.f.schritt(dt) + Math.sin(t * .8 + l.ph) * .008; }
  }
  function neueRunde(breite) { kram.leeren(); stapel.splice(0, stapel.length, ...stapel.filter((s) => s.tisch)); ecken[0].position.set(-breite / 2 - .52, 0, -.88); ecken[1].position.set(breite / 2 + .40, 0, -.90); }

  // --- Raum: helle Dielen, mintgrüne Wand, hohe Bogenfenster mit Blick ins Tal, Schreibtisch links, Tür rechts (dort kommt Anke zurück) ---
  function raum() {
    const g = new T.Group(), b = new Bau(), gl = new Bau(), WZ = -1.25;
    g.add(SO.dielenBoden(18, 16, ["#eec092", "#e6b283", "#f4cda2", "#e2ab7c"], "rgba(130,80,90,.32)", 2.1)); g.children[0].position.z = 6; const FX = 4.9; g.children[0].spiegel(WZ, [[0, 2.45, 1.7, 3.1], [FX, 1.02, 1.6, 4.5], [-3.85, 2.6, 1.9, 3.2]], "#fff0d0");
    SO.wand(b, 18, 9.5, "#5fa79f", "#c9e6c4", { z: WZ });
    for (const s of [-1, 1]) SO.wand(b, 14, 9.5, "#5b9c9a", "#b4dcc0", { x: s * 7.5, z: 5, ry: -s * Math.PI / 2 });
    b.add(rbox(18, .2, .08, .035), "#f2dcc0", { y: .1, z: WZ + .04, oben: "#fff0d8" });
    // Fenster: [x, unten, Breite, Höhe]
    const fenster = [[0, 2.45, 1.7, 3.1], [FX, 1.02, 1.6, 4.5], [-3.85, 2.6, 1.9, 3.2]], sicht = new Bau();
    for (const [x, y, br, h] of fenster) {
      b.add(SO.bogenRahmen(br, h, .13, .1), "#f6e4c8", { x, y, z: WZ, oben: "#fffaf0", ao: .1 });
      b.add(rbox(.06, h - .1, .07, .025, 1), "#fff2dc", { x, y: y + h / 2, z: WZ + .05, ao: 0 });
      for (const v of [.3, .62]) b.add(rbox(br, .06, .07, .025, 1), "#fff2dc", { x, y: y + v * h, z: WZ + .05, ao: 0 });
      b.add(rbox(br + .5, .08, .34, .035), "#fff4e0", { x, y: y - .1, z: WZ + .16 });
      sicht.add(SO.bogen(br, h), "#ffffff", { x, y, z: WZ + .012, ao: 0 });
    }
    g.add(SO.aussicht(sicht.geo(), { ...SO.AUSSICHT[W.weihnachten ? "schneetag" : "morgen"], heben: .16 }));
    SO.pflanze(b, FX - .55, .97, WZ + .17, .55, "#f2795c", "#2f8f6a", "#b4e07a", 2); SO.pflanze(b, FX + .5, .97, WZ + .17, .42, "#8468d4", "#3f9c6a", "#cdea8a", 3);
    // Vorhänge am rechten Fenster
    for (const s of [-1, 1]) b.add(SO.vorhang(.62, 4.8, 3, .05, .35), "#f08a72", { x: FX + s * 1.12, y: 5.75, z: WZ + .16, sx: -s, oben: "#ffd0a4", ao: .12 });
    b.add(kapsel(.03, 2.9, 7), "#fff0d4", { x: FX, y: 5.78, z: WZ + .16, rz: Math.PI / 2, ao: 0 });
    // Sideboard mit Fächern und Kisten unter dem Fenster
    const sb = SO.matrix(FX + .2, 0, -1);
    b.add(rbox(1.94, .74, .45, .06), "#d98a5a", { art: 2, in: sb, y: .4, oben: "#ffc890" }).add(rbox(2.02, .06, .5, .028), "#fff0d8", { in: sb, y: .78, ao: 0 });
    for (let i = 0; i < 4; i++) for (let r = 0; r < 2; r++) {
      gl.add(rbox(.4, .28, .06, .025), BUNT[(i * 2 + r * 3) % 6][0], { in: sb, x: -.68 + i * .453, y: .22 + r * .32, z: .215, oben: BUNT[(i * 2 + r * 3) % 6][1] });
      gl.add(kugel(.022, 8, 6), "#fff4d8", { in: sb, x: -.68 + i * .453, y: .25 + r * .32, z: .255, ao: 0 });
    }
    for (const x of [-.8, .8]) for (const z of [-.14, .14]) b.add(rzyl(.025, .035, .08, .01, 8), "#b4684a", { in: sb, x, y: .04, z });
    // Schreibtisch mit zwei Bildschirmen, Tasse, Papier und Stuhl
    const ti = SO.matrix(-3.55, 0, -.62);
    b.add(rbox(1.98, .07, .86, .03), "#f8dcb4", { art: 2, in: ti, y: .74, oben: "#fff2d8" });
    for (const x of [-.85, .85]) for (const z of [-.33, .33]) b.add(rzyl(.028, .04, .72, .015, 10), "#d98a5a", { in: ti, x, y: .36, z });
    for (const x of [-.34, .32]) { gl.add(rbox(.6, .38, .05, .024), "#5a5f9c", { in: ti, x, y: 1.08, z: -.22, ry: x < 0 ? .12 : -.12, oben: "#8088c8" }); gl.add(rzyl(.09, .03, .16, .01, 12), "#6a70ac", { in: ti, x, y: .84, z: -.24 }); }
    gl.add(rbox(.48, .03, .17, .012), "#8088c8", { in: ti, y: .785, z: .12, oben: "#c4caf6" }).add(rzyl(.04, .05, .11, .015, 14), "#e8586a", { in: ti, x: .62, y: .83, z: .05, oben: "#ffa08c" });
    for (let i = 0; i < 4; i++) b.add(rbox(.3, .014, .21, .006, 1), "#fff8ea", { in: ti, x: -.65, y: .785 + i * .013, z: .12, ry: Math.sin(i * 4) * .18, ao: 0 });
    b.add(rbox(.46, .6, .58, .05), "#7aa8e0", { in: ti, x: .55, y: .32, z: .06, oben: "#b4dcf8" }); for (const y of [.2, .42]) gl.add(kapsel(.014, .16, 6), "#fff4d8", { in: ti, x: .55, y, z: .36, rz: Math.PI / 2, ao: 0 });
    SO.pflanze(b, -4.4, .775, -.85, .62, "#ffb53a", "#2f8f6a", "#b4e07a", 5);
    const st = SO.matrix(-3.45, 0, .25);
    gl.add(rbox(.52, .12, .5, .055), "#7a68cc", { in: st, y: .5, oben: "#b0a0f0" }).add(rbox(.5, .6, .1, .048), "#7a68cc", { in: st, y: .92, z: .26, oben: "#b0a0f0" }).add(rzyl(.03, .03, .45, .01, 8), "#8088c8", { in: st, y: .25 }).add(rzyl(.26, .2, .06, .025, 16), "#6a70ac", { in: st, y: .04 });
    // Bilder an der Wand
    [[2.95, 2.95, .62, .5, 4], [6.4, 2.0, .46, .6, 3], [6.5, 3.1, .5, .5, 5]].forEach(([x, y, w, h, f]) => {
      b.add(rbox(w + .1, h + .1, .05, .022), "#fff4e0", { x, y, z: WZ + .03, ao: .1 }); b.add(rbox(w, h, .02, .008, 1), BUNT[f][1], { x, y, z: WZ + .055, ao: 0, oben: "#fff0d0" });
      b.add(f % 2 ? SO.sternForm(Math.min(w, h) * .32, .55, .02) : kugel(Math.min(w, h) * .26, 14, 8), BUNT[f][0], { x, y, z: WZ + .068, sz: f % 2 ? 1 : .1, ao: 0 });
    });
    // Tür mit Rahmen, daneben Papiertüten
    const TX = 2.95, tuerRahmen = new T.Group(); tuerRahmen.position.set(TX, 0, -1.22); g.add(tuerRahmen);
    for (const s of [-1, 1]) b.add(rbox(.12, 2.3, .16, .045), "#fff0d8", { x: TX + s * .55, y: 1.13, z: -1.18, oben: "#fffaf0" });
    b.add(rbox(1.3, .14, .18, .05), "#fff6e6", { x: TX, y: 2.27, z: -1.18, ao: 0 }).add(new T.PlaneGeometry(1, 2.2), "#5a4a86", { x: TX, y: 1.1, z: WZ + .01, oben: "#8a74b8", ao: 0 });
    const tuerAngel = new T.Group(); tuerAngel.position.set(-.48, 0, .02); tuerRahmen.add(tuerAngel);
    const tb = new Bau().add(rbox(.95, 2.12, .06, .028), "#f28a5c", { art: 2, x: .48, y: 1.07, oben: "#ffc48a" });
    for (const [y, h] of [[.55, .72], [1.5, .9]]) tb.add(rbox(.66, h, .02, .009), "#f8a070", { x: .48, y, z: .03, oben: "#ffd6a4", ao: .1 });
    tb.add(kugel(.045, 12, 8), "#fff0c8", { x: .85, y: 1.02, z: .07, ao: 0 }); tuerAngel.add(tb.netz(M.glanz));
    for (let i = 0; i < 4; i++) { const h = .36 + (i % 3) * .07, m = SO.matrix(3.74 + (i % 2) * .22, 0, -.98 + Math.floor(i / 2) * .3, Math.sin(i * 5) * .4); b.add(rbox(.27, h, .19, .03), BUNT[(i * 2 + 2) % 6][0], { in: m, y: h / 2, oben: BUNT[(i * 2 + 2) % 6][1] }); b.add(new T.TorusGeometry(.055, .009, 5, 12, Math.PI), "#fff0d4", { in: m, y: h, ao: 0 }); }
    // Hängelampen aus Papier und runder Teppich
    for (const [x, y, r, f] of [[3.7, 4.75, .42, 5], [5.9, 4.2, .3, 1], [-2.6, 4.7, .36, 0]]) {
      const k = kugel(r, 24, 14), p = k.attributes.position; for (let i = 0; i < p.count; i++) { const w = 1 + .035 * Math.cos(p.getY(i) / r * 16); p.setXYZ(i, p.getX(i) * w, p.getY(i) * .82, p.getZ(i) * w); } k.computeVertexNormals();
      b.add(k, BUNT[f][1], { x, y, z: .1, oben: "#fff2cc", ao: .1 }).add(rzyl(.008, .008, 5, .003, 5), "#8a6a7a", { x, y: y + 2.7, z: .1, ao: 0 });
    }
    [[1.75, "#f2795c"], [1.55, "#ffd890"], [1.3, "#f59a78"], [.9, "#ffe8b8"], [.55, "#8fd0b4"]].forEach(([r, f], i) => b.add(rzyl(r, r, .02, .008, 40), f, { x: .25, y: .008 + i * .004, z: 1.5, ao: 0 }));
    const n1 = b.netz(M.matt), n2 = gl.netz(M.glanz); n1.castShadow = false; g.add(n1, n2);
    SO.LB.raum("buero", { netze: [n1, n2], ruhig: [n2], fenster: [g.children[1]], boden: { netz: g.children[0], feld: [-5, -1.3, 10, 6] }, wand: { z: WZ, feld: [-6, 0, 12, 7] } });
    const f1 = SO.lichtfleck(2.1, 4.2, "#ffd9a0", .5, .3); f1.position.set(.35, .035, 1.6); const f2 = SO.lichtfleck(1.7, 3.6, "#ffd9a0", .26, .3); f2.position.set(FX + .65, .012, 1.4);
    g.add(f1, f2, SO.strahl([[-.6, 5.6, -1.1, .5, .3, .1, 2.6, 1], [.7, 5.4, -1.1, .4, 2, .1, 2.8, .9], [FX, 5.2, -1.1, .6, FX + 1.45, .1, 2.6, 1.1]], "#ffe2b0", .22), SO.schweben(34, 8, 5, 3, "#ffe6b8", .022, .55));
    R.da.then((MO) => {                                  // Pinnwand, Bord, Uhr und Hängelampen, sobald die Modelle da sind
      if (!MO.pinnwand) return; const m = new Bau();
      R.dazu(m, MO.pinnwand, { x: -1.7, y: 2.86, z: WZ + .05 }); R.dazu(m, MO.bord, { x: 1.68, y: 2.42, z: WZ + .15 }); R.dazu(m, MO.uhr, { x: 1.68, y: 3.42, z: WZ + .06, s: 1.05 });
      const k = m.netz(M.matt); k.castShadow = false; g.add(k);
      for (const [x, y, z] of [[-1.02, 3.62, .1], [1.0, 3.78, -.2]]) { const a = new T.Group(), l = R.netz("lampe", { schatten: false }); a.position.set(x, y + 2.9, z); l.position.y = -2.9; a.add(l); g.add(a); lampen.push({ a, f: R.feder(14, .7), ph: x * 3 }); }
      for (const [n, q] of [["ecke_links", ecken[0]], ["monstera", ecken[1]]]) { const e = R.netz(n, { mat: M.matt }); q.add(e); g.add(q); }
    });
    return { gruppe: g, tuerAngel, zeiger: [] };
  }

  // --- Schrank mit übereinanderliegenden Fächern; jedes Fach hat eine eigene Tür und kann das Versteck sein ---
  const ART = { akten: { k: ["#6a78d4", "#a8b8f8"], t: ["#7d8ae0", "#b4c4fb"], f: ["#96a4f0", "#cfdaff"] }, holz: { k: ["#e08a52", "#ffc488"], t: ["#ee9c60", "#ffcf96"], f: ["#f8b078", "#ffe0b0"] }, weiss: { k: ["#e8b8a8", "#fff0dc"], t: ["#f0c8b4", "#fff4e2"], f: ["#f8d8c4", "#fffaf0"] } };
  function schrank(art, faecher) {
    const g = new T.Group(), b = art === "akten" ? .95 : 1.05, h = 2.05, t = .55, w = .045, F = ART[art], k = new Bau(), z = Math.random(), HO = art === "akten" ? 0 : 2;
    const innen = { ao: .25 }, MO = R.M, neu = MO["schrank_" + art];
    if (neu) R.dazu(k, neu); else {
    k.add(rbox(b - w, h - .1, .04, .01, 1), "#7a5486", { y: h / 2 + .02, z: -t / 2 + .03, oben: "#b0809c", ...innen });
    for (const s of [-1, 1]) k.add(rbox(w, h - .08, t - .004, .02), F.k[0], { art: HO, x: s * (b / 2 - w / 2), y: h / 2 - .01, oben: F.k[1] });
    k.add(rbox(b - .06, .1, t - .08, .03), "#6a4a7c", { y: .05, z: -.02, ao: .3 }).add(rbox(b - .02, .05, t - .02, .018), F.k[0], { y: .1, z: -.008, ao: 0 });
    k.add(rbox(b + .06, .075, t + .06, .035), F.k[1], { art: HO, y: h - .03, ao: .05 });
    }
    const fachH = (h - .08 - .035 * 2) / faecher, verstecke = [];
    // etwas Leben oben auf dem Schrank
    const oy = h + (neu ? .014 : .008); let turm = null; if (z < .3) SO.pflanze(k, zufall(-.2, .2), oy, 0, .8, "#f2795c", "#2f8f6a", "#b4e07a", z * 9);
    else if (z < .7) { k.add(rbox(.5, .24, .36, .05), "#4fa8b8", { x: -.15, y: oy + .12, ry: .1, oben: "#a0e0d4" }).add(rbox(.54, .06, .4, .025), "#ffe4b4", { x: -.15, y: oy + .26, ry: .1, ao: 0 }); k.add(kugel(.13, 14, 10), "#ffb53a", { x: .28, y: oy + .13, oben: "#ffe08c" }); }
    else if (neu) { turm = R.stapel(4 + (z * 10 | 0) % 3, BUNT, 1 + (z * 97 | 0) % 7); turm.g.position.set(z < .85 ? -.14 : .12, oy, .03); g.add(turm.g); stapel.push(turm); R.dazu(k, MO.kaktus, { x: z < .85 ? .27 : -.29, y: oy, z: .06, s: .95, ry: z * 9 }); }
    else { [[.4, 4], [.36, 0], [.38, 2]].forEach(([l, f], i) => k.add(rbox(l, .065, .28, .02), BUNT[f][0], { x: -.12, y: oy + .035 + i * .066, ry: i * .16 - .1, oben: BUNT[f][1], ao: .05 })); SO.pflanze(k, .3, oy, .02, .5, "#8468d4", "#3f9c6a", "#cdea8a", z * 9); }
    for (let i = 0; i < faecher; i++) {
      const y0 = .115 + i * fachH;
      if (i > 0 && !neu) k.add(rbox(b - w * 2 + .01, .035, t - .05, .01, 1), F.k[0], { y: y0, z: -.005, oben: F.k[1], ao: 0 });
      const links = (i + (art === "weiss" ? 1 : 0)) % 2 === 0;           // Scharniere abwechselnd links und rechts
      const angel = new T.Group(); angel.position.set(links ? -b / 2 : b / 2, y0 + fachH / 2, t / 2); g.add(angel);
      const tm = SO.klon(M.glanz), breit = b - .012, hh = fachH - .016, x = links ? breit / 2 : -breit / 2; tm.userData.einzel = true;
      const kx = links ? breit / 2 - .085 : -breit / 2 + .085;
      const tb = new Bau(); if (neu) R.dazu(tb, MO["tuer_" + art], { sx: links ? 1 : -1 }); else {
      tb.add(rbox(breit, hh, .036, .017), F.t[0], { art: HO, oben: F.t[1] }).add(rbox(breit - .2, hh - .2, .016, .007), F.f[0], { art: HO, z: .018, oben: F.f[1], ao: .12 });
      tb.add(rzyl(.02, .02, .03, .005, 10), "#fff0c8", { x: kx, z: .03, rx: Math.PI / 2, ao: 0 }).add(kugel(.036, 14, 10), "#ffc64a", { x: kx, z: .06, oben: "#fff0b4", ao: .15 });
      if (art === "akten") tb.add(rbox(.26, .1, .012, .005, 1), "#fff8e8", { y: hh * .27, z: .027, ao: 0 }).add(rbox(.16, .016, .006, .002, 1), "#8a8fd0", { y: hh * .27, z: .034, ao: 0 });
      else if (art === "holz") tb.add(SO.sternForm(.075, .55, .02), "#fff0cc", { y: hh * .22, z: .026, ao: 0 });
      else tb.add(kugel(.06, 14, 8), "#f28a7c", { y: hh * .22, z: .026, sz: .25, ao: 0 });
      }
      const geo = tb.geo(); geo.userData.geteilt = false;
      const tuer = new T.Mesh(geo, tm); tuer.position.set(x, 0, .018); tuer.castShadow = tuer.receiveShadow = true; angel.add(tuer);
      const inhalt = new T.Group(); inhalt.position.set(0, y0 + .018, -.03); g.add(inhalt);
      const v = { angel, tuer, mat: tm, links, inhalt, breite: b, tiefe: t, hoehe: fachH - .035, y0, offen: 0, ziel: 0, wackel: 0, schrank: g, feder: R.feder(95, 7.5), knauf: kx + x };
      tuer.userData.versteck = v;
      verstecke.push(v);
    }
    const n = k.netz(M.matt); n.geometry.userData.geteilt = false; g.add(n);
    g.userData.breite = b;
    return { gruppe: g, verstecke };
  }

  // --- Was in einem leeren Fach liegt (mit Text für die Meldung) ---
  function fuellen(v) {
    const k = new Bau(), b = v.breite - .14, h = v.hoehe, art = wahl(["ordner", "ordner", "papier", "tassen", "bastel", "schirm"]); let text; v.kram = art;
    if (art === "ordner") {
      const n = Math.floor(b / .085), oh = Math.min(.32, h * .85);
      for (let i = 0; i < n; i++) { const f = wahl(BUNT), x = -b / 2 + .05 + i * .085, q = oh * (.88 + .12 * Math.sin(i * 7)); k.add(rbox(.076, q, .28, .018), f[0], { x, y: q / 2, rz: i === n - 1 ? -.15 : 0, oben: f[1] }).add(rbox(.04, q * .3, .01, .004, 1), "#fff6e2", { x, y: q * .62, z: .14, ao: 0 }); }
      text = "Nur Ordner …";
    } else if (art === "papier") { for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) k.add(rbox(.27, .024, .21, .008, 1), i % 3 === 1 ? wahl(BUNT)[1] : "#fff6e4", { x: -b / 3 + s * b / 3, y: .015 + i * .026, ry: zufall(-.15, .15), ao: .1 }); text = "Nur Papierstapel …"; }
    else if (art === "tassen") { for (let i = 0; i < 5; i++) { const x = -b / 2 + .12 + i * (b - .24) / 4, z = zufall(-.05, .05), f = wahl(BUNT); k.add(rzyl(.045, .058, .12, .015, 16), f[0], { x, y: .06, z, oben: f[1] }).add(rzyl(.046, .046, .004, .002, 14), "#6a3a34", { x, y: .121, z, ao: 0 }).add(new T.TorusGeometry(.03, .009, 6, 12), f[0], { x: x + .06, y: .065, z, ao: 0 }); } text = "Nur Kaffeetassen …"; }
    else if (art === "bastel") {
      k.add(rbox(b * .7, .18, .32, .035), "#e08a52", { y: .09, oben: "#ffc488" });
      for (let i = 0; i < 6; i++) k.add(rbox(.21, .008, .3, .003, 1), wahl(BUNT)[1], { x: zufall(-b * .25, b * .25), y: .186 + i * .008, ry: zufall(-.3, .3), ao: 0 });
      for (let i = 0; i < 4; i++) { const f = wahl(BUNT); k.add(kapsel(.014, .16, 7), f[0], { x: b * .26 + i * .03, y: .24, z: .06, rz: -.2 + i * .12, oben: f[1] }); }
      text = "Nur Bastelpapier …";
    } else {
      const f = wahl(BUNT), l = Math.min(.62, h * .82), s = SO.matrix(.06, 0, 0); s.multiply(new T.Matrix4().makeRotationZ(.3));
      k.add(new T.ConeGeometry(.075, l * .72, 12), f[0], { in: s, y: l * .42, rx: Math.PI, oben: f[1], fn: (c, o) => c.multiplyScalar(.88 + .16 * Math.abs(Math.sin(o.x * 60))) }).add(kapsel(.012, l * .9, 7), "#fff0d0", { in: s, y: l * .5, ao: 0 }).add(new T.TorusGeometry(.04, .013, 6, 12, Math.PI), "#e08a52", { in: s, x: .04, y: l * .97, ao: 0 });
      text = "Nur ein Regenschirm …";
    }
    const n = k.netz(M.matt); n.geometry.userData.geteilt = false; n.castShadow = false; v.inhalt.add(n);
    return text;
  }

  // --- Ohrenspitze, die aus einem Türspalt guckt (Hinweis) ---
  function ohr() {
    const g = new T.Group();
    g.add(new Bau().add(kugel(1, 14, 10), "#e08a2a", { sx: .045, sy: .085, sz: .022, oben: "#ffc468", ao: .1 }).add(kugel(1, 12, 8), "#ffc4b0", { sx: .026, sy: .058, sz: .012, z: .016, y: -.006, ao: 0 }).add(kugel(.022, 10, 8), "#8a4a22", { y: .082, ao: 0 }).netz(M.matt));
    return g;
  }
  return { raum, schrank, fuellen, ohr, tisch, raus, ruetteln, schritt, neueRunde, boden, R };
}

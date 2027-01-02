// Abenteuer, Welt 4 (Herbstwald): Karteninsel, Filme und Nussbaron Knacks. Aufbau in studio/ab-AUFTRAG.md, Modelle aus studio/quellen/ab4/
let KX = null, bossBauen = null;                          // von bild() gesetzt, die Insel stellt damit Knacks auf seinen Platz
const { sin, cos, PI, min, max, abs, exp, hypot, floor } = Math;
export const PLAN = {
  orte: [[-1.7, 8], [2.3, 4.9], [-2.5, 1.7], [2.4, -2.3], [-2.2, -5.4], [1.5, -7.8]], start: [0, 12.4], bad: [3.2, -12], becken: false, fern: [{ n: "ferneA", x: -9.4, y: -5.2, z: -31, s: 1.25, ry: .5, rx: 0 }, { n: "ferneB", x: 6.4, y: -4.8, z: -30, s: 1.3, ry: -.3, rx: 0 }],
  huegel: [[-5.6, -14.2, 4.2, .9], [7.4, 7.4, 3.4, 1], [-7.6, 7.2, 3.4, 1], [7.6, -5.8, 3.4, 1.5], [-7.7, -3.4, 2.4, 1.5], [7.2, -15.8, 3, 1.2], [6.6, 1, 1.8, .5], [-7, 13.5, 3, .8], [7.4, 14.5, 3, .8]],
  ton: [1.5, 1.38, 1.14], boden: { grund: "#94963a", flecken: ["#dcae3e", "#7c9c40", "#e0903c", "#b4b844"], huegel: "#ecc44a", halme: ["rgba(250,214,96,.36)", "rgba(96,104,40,.34)", "rgba(226,140,60,.32)", "rgba(255,238,150,.28)"], weg: ["#5c4a34", "#8a4c3c", "#d39a74", "#f0caa0", "#ffe8c6"], platten: ["#e8bc92", "#dca88c", "#f6dab0", "#d4ac9c"], bach: ["#5a6a3c", "#a87c50", "#e0be88", "#7a8a8a"], blueten: ["#fff2dc", "#ffcf4a", "#ff8a5a", "#fff8e8"], schatten: "#5c4a72" },
  klippe: ["#b0a03c", "#8a7a34", "#7a4a38", "#e0a46c", "#c87c58", "#a0607e", "#c088a0", "#8a64a4", "#a07ec4", "#7a70c4", "#8a90dc"], gras: { unten: "#7c7a2c", oben: "#f2cc5c" },
  himmel: { oben: "#3f86cc", mitte: "#a6c8dc", horizont: "#ffd8a0", sonne: "#ffe2a0", nah: "#a07c9c", fern: "#ecc8bc" }, stimmung: { farbe: "#fff3de", saett: 1.03, kontrast: 1.02, glanz: .22, licht: 1.9, himmel: .88 },
  meer: ["#6f74b8", "#c4a8cc", "#ffe8d0", "#fbdcba"], bausch: ["#7a62a8", "#c8a4c4", "#ffe4c4", "#b494c4", "#fff2d6"], wasser: ["#2a6a9a", "#6ac4d4", "#b0e8dc"],
  pflanzen({ setze, umriss, innen, nah, wegAn, z01, BACH, BR, MITTE, BAD, dinge, handy }) {
    setze("eiche", -5.1, 7.4, 1, .5, { r: 2, tief: .1 }); setze("pilzkreis", 5.0, 4.5, .92, -.35, { r: 1.8, y: 0 }); setze("igelhaus", -5.1, 1.1, .98, .6, { r: 1.7, y: -.04 }); setze("windmast", 4.9, -2.7, 1.05, .1, { r: 1 }); setze("nussbaum", -5, -6.6, 1, .45, { r: 1.4, tief: .06 }); setze("schloss", -3.9, -13.3, .95, .42, { r: 2.5, tief: .05 });
    setze("bruecke", BR.x, BR.z, .97, Math.atan2(-BR.tz, BR.tx), { y: 0, r: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0, r: 0 });
    for (const [n, x, z, s, r = 0] of [["birke", -7.1, 10.4, 1.1], ["ahorn", 6.4, 9.2, 1.15, 2], ["birke", 7.6, 7.4, 1.1, 1], ["tanne", -7.6, 4.2, 1.1, 3], ["ahorn", -7.3, -1.9, 1, 4], ["ahorn", 7.1, -.4, 1.05, 3], ["tanne", 7.8, -3.2, 1.2, 1], ["birke", 6.9, -6.3, 1.15, 2], ["ahorn", 7, -9.6, 1.1, 5], ["tanne", -7.6, -8.6, 1.25, 2], ["birke", -7.5, -11, 1.1, 1], ["ahorn", -7.3, -14.3, 1.1, 1], ["tanne", 6.9, -12.6, 1.3, 1], ["birke", 5.9, -15.2, 1.1, 4], ["tanne", 7.9, 11.9, 1.3, 1], ["ahorn", -7.3, 13.9, 1.2, 2], ["tanne", -7.9, 16.4, 1.2, 1], ["birke", 7.3, 15.2, 1.15, 2], ["ahorn", 5.8, 18.7, 1.1, 4], ["birke", -5.7, 18.8, 1.15, 3]]) setze(n, x, z, s, r, { tief: .06, r: 1.1 * s });
    for (let i = 0; i < 40; i++) { const w = i / 40 * PI * 2 + .05, r = umriss(w) * (.93 + .03 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || nah(BACH, x, z)[0] < 1.1 || (z > 17 && abs(x) < 5)) continue; setze(i % 5 === 2 ? "fels" : i % 6 === 4 ? "laubhaufen" : "strauch", x, z, .85 + .35 * z01(), i * 1.9, { tief: .1, r: .9 }); }
    for (const [n, x, z, s, r = 0] of [["kuerbis", -3.9, 11.6, .95, .6], ["kuerbis", 4.4, 7.9, .7, 2], ["baumstamm", 4, 12.1, .95, .5], ["laubhaufen", -2.9, 4.9, .7], ["strauch", 4.9, 1.7, .8, 1], ["laubhaufen", 2.2, 1.9, .55, 2], ["pilz~fern", -.6, 4.7, .6], ["pilz~fern", -.1, 4.9, .4], ["strauch", -4.3, -3.4, .8, 2], ["fels", -2.6, -2.8, .5], ["fels", 5.4, -5, .7, 1], ["pilz~fern", .4, -5.3, .65], ["laubhaufen", 1.2, -5.9, .7, 1], ["pilz~fern", -4.4, -9.4, .7, 2], ["kuerbis", -1.6, -9.7, .7, 3], ["laubhaufen", .1, -13.8, .7, 2], ["pilz~fern", 1.9, 7.9, .5], ["strauch", 3.5, -5.2, .7, 3], ["baumstamm", -2.9, -8, .7, 2.2]]) setze(n, x, z, s, r, { tief: .03, r: .8 * s });
    for (const [x, z, r] of [[-.2, 9.4, 1.2], [.5, 6, 2.4], [-.9, 3.2, 3.6], [4, -4.4, 3]]) setze("laterne", x, z, .85, r, { r: wegAn(x, z) < 0 ? .2 : .3 });
    for (let i = 0; i < (handy ? 9 : 14); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13; z = -13 + z01() * 25; } while (v++ < 30 && (wegAn(x, z) < .25 || nah(BACH, x, z)[0] < 1 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .4))); setze(i % 3 ? "pilz~fern" : "blumen", x, z, i % 3 ? .28 + z01() * .25 : .9, z01() * 6, { r: .3 }); }
  },
  // gefallenes Laub auf dem Boden, am Wegrand dichter
  malen(g, { px, pz, z01, wegAn, nah, BACH }) {
    const F = ["#e8582c", "#f59a2c", "#ffd34a", "#c8402c", "#ffb83c"]; for (let i = 0; i < 1500; i++) { const x = (z01() - .5) * 18, z = -17 + z01() * 39, d = wegAn(x, z); if (d < -.25 && z01() > .22 || d > 1.2 && z01() > .6 || nah(BACH, x, z)[0] < .8) continue; const l = 4 + z01() * 5; g.save(); g.translate(px(x), pz(z)); g.rotate(z01() * 6.3); g.fillStyle = "rgba(90,50,60,.35)"; g.beginPath(); g.ellipse(1.5, 2.5, l, l * .5, 0, 0, 7); g.fill(); g.fillStyle = F[floor(z01() * 5)]; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .8, l, 0); g.quadraticCurveTo(0, l * .8, -l, 0); g.fill(); g.restore(); }
  },
  dazu({ B, T, W, M, handy, hoehe }) {                    // fallende Blätter, Wirbel am Windmast, Igelkinder vor der Tür, Knacks vor seinem Schloss
    const N = handy ? 34 : 60, s = new T.Shape(); s.moveTo(0, -.15); s.quadraticCurveTo(.12, 0, 0, .17); s.quadraticCurveTo(-.12, 0, 0, -.15); const blaetter = new T.InstancedMesh(new T.ShapeGeometry(s, 3), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), N), C = new T.Color(), o = new T.Object3D(); blaetter.frustumCulled = false;
    for (let i = 0; i < N; i++) blaetter.setColorAt(i, C.set(["#ff8a34", "#ffc640", "#e85a34", "#ffe070"][i % 4])); B.add(blaetter);
    const einer = (n) => { const m = new T.Mesh(M[n] || M.stein, W.dingFarbe); B.add(m); return m; }, wirbel = [einer("wirbel"), einer("wirbel")], igel = [0, 1, 2].map(() => einer("igel")); wirbel[1].scale.setScalar(.7);
    let b = null; if (bossBauen) { b = bossBauen(); b.tempo = 0; b.staub = false; b.gruppe.position.set(4.6, 0, -7.4); b.gruppe.scale.setScalar(.8); b.gruppe.rotation.y = -.3; B.add(b.gruppe); }
    return { schritt(dt, t, film) {
      for (let i = 0; i < N; i++) { const u = (t * (.05 + .02 * (i % 3)) + i * .137) % 1, x = ((i * 3.77 + t * .5) % 17) - 8.5, z = -15 + (i * 7.31) % 33; o.position.set(x + sin(t * 1.3 + i) * .6, 5.5 * (1 - u), z + cos(t + i * 2) * .4); o.rotation.set(t * 1.7 + i, t * 1.1 + i * 2, sin(t * 2 + i)); o.scale.setScalar((film ? .8 : 1.5) * min(1, u * 8, (1 - u) * 10)); o.updateMatrix(); blaetter.setMatrixAt(i, o.matrix); } blaetter.instanceMatrix.needsUpdate = true;
      wirbel.forEach((m, i) => { const w = t * .6 + i * 3; m.position.set(4.9 + cos(w) * 1.5, .1, -2 + sin(w) * .8); m.rotation.y = t * (6 + i * 2); });
      igel.forEach((m, i) => { const w = t * .55 - i * .5, x = -4.3 + cos(w) * .75, z = 2.95 + sin(w) * .38; m.position.set(x, hoehe(x, z) + abs(sin(t * 9 + i)) * .05, z); m.rotation.y = Math.atan2(sin(w) * .75, -cos(w) * .38); m.scale.setScalar(1.05 - i * .1); });
      if (b) { b.gruppe.visible = !film; if (!film) { const I = KX && KX.insel, aus = I && I.S[5].fs > 0; b.band.visible = !aus; b.haltung(aus ? "sieg" : t % 9 > 7 ? "aerger" : "steht", t); } }
    } };
  },
};
export function bild(X) {
  const { T, W, K, SO, Bau, M, e, weich, teil, handy } = X, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const LAUB = ["#ff8a2a", "#ffc83c", "#e8502a", "#ffe27a"], v = V(), ur = V(), q4 = new T.Quaternion();
  const ersatz = { "knacks-koerper": ["#c8581f", .5, .5], "knacks-kopf": ["#e0702a", .4, .3], "knacks-arm": ["#c8581f", .12, -.25], "knacks-rolle": ["#98401a", .8, 0], "knacks-gestell": ["#a8b83a", .6, 1.5], nuss: ["#d88a3c", .27, 0] };
  const netz = (n, schatten = true) => { const f = X.MW && X.MW[n], [farbe, r, y] = ersatz[n] || ["#e0702a", .4, .4], m = new T.Mesh(f || X.form("w4-" + n, (b) => b.add(SO.kugel(r, 14, 10), farbe, { y }).geo()), f ? W.dingFarbe : M.matt); m.castShadow = schatten; m.receiveShadow = true; return m; };

  const stueck = () => { const g = new T.Group(), m = X.regenstueck(4); m.position.y = .2; m.scale.setScalar(.95); m.castShadow = false; g.add(m); return g; };   // das gelbe Stück Regenbogen, Ursprung unten

  // ---------- Nussbaron Knacks auf der Kastanienmaschine ----------
  function boss() {
    const g = new T.Group(), k = new T.Group(), fig = new T.Group(), hals = new T.Group(), rolle = netz("knacks-rolle", !handy), gestell = netz("knacks-gestell"), koerper = netz("knacks-koerper"), kopf = netz("knacks-kopf"), arme = [netz("knacks-arm", !handy), netz("knacks-arm", false)], band = stueck(), nuss = netz("nuss", false);
    rolle.position.y = .82; fig.position.y = 1.74; fig.scale.setScalar(.85); hals.position.set(0, .93, .02); hals.add(kopf); arme.forEach((a, i) => { a.position.set(i ? -.38 : .38, .8, .06); a.scale.x = i ? -1 : 1; }); nuss.position.set(.08, -.68, .22); nuss.scale.setScalar(.62); arme[1].add(nuss); nuss.visible = false;
    band.position.set(0, 1.02, .97); band.scale.setScalar(1.2); fig.add(koerper, hals, ...arme); k.add(rolle, gestell, fig, band); g.add(k);
    // Ist: wird jedes Bild weich an die Zielhaltung herangeführt. a = Arme [vor, seitlich], Arm 0 rechts im Bild (Trichter), Arm 1 wirft
    const ist = { dreh: 0, vor: 0, roll: 0, kx: 0, ky: 0, kz: 0, a0: 0, b0: .25, a1: 0, b1: .25, hub: 0, mx: 0, mz: 0, my: 0, st: 0 }; let alt = null, kreisel = 0, sitzt = 1.74; const frei = new T.Group();
    const o = {
      gruppe: g, kopf: hals, koerper: fig, maschine: k, band, nuss, tempo: 8, blick: null, staub: true, frei,
      absteigen() { if (fig.parent !== frei) { frei.add(fig); sitzt = 0; fig.position.set(0, 0, 0); } }, aufsteigen() { if (fig.parent !== k) { k.add(fig); sitzt = 1.74; fig.position.set(0, sitzt, 0); } },
      muendung: (z = V()) => gestell.localToWorld(z.set(1.0, 1.82, .95)), hand: (z = V()) => { g.updateMatrixWorld(true); return arme[1].localToWorld(z.set(.08, -.68, .22)); }, sitz: (z = V()) => g.localToWorld(z.set(0, 2.1, 0)),
      haltung(art = "steht", t = 0, u = 1) {
        const dt = alt === null ? 1 : max(0, min(.05, t - alt)), neu = alt === null; alt = t; let rollt = 1, hart = 13; const s = sin(t * 9), z = { dreh: .12 * sin(t * .9), vor: 0, roll: sin(t * 2.2) * .03, kx: 0, ky: .16 * sin(t * 1.3), kz: .05 * sin(t * 1.7), a0: -.5, b0: .55, a1: -.2, b1: .3, hub: abs(s) * .03, mx: 0, mz: sin(t * 5) * .014, my: 0, st: 0 }; nuss.visible = false;
        if (art === "fahrt") { z.dreh = PI; z.vor = .12; z.kx = -.04; z.a0 = -1.15 + s * .05; z.a1 = -1.15 - s * .05; z.b0 = z.b1 = .1; z.ky = .5 * max(0, sin(t * .8)) ** 4; }
        else if (art === "holt") { u = weich(u); nuss.visible = true; z.dreh = -.35 * u; z.vor = -.3 * u; z.a1 = -.2 + .75 * u; z.b1 = .4 + 2.3 * u; z.a0 = -1.1 * u; z.b0 = .4; z.kx = -.15 * u; z.ky = .2 * u; z.mx = .07 * u; z.hub = .08 * u + .015 * sin(t * 30) * u; z.st = -.05 * u; hart = 18; }
        else if (art === "wirft") { const w = weich(u / .35); nuss.visible = u < .22; z.dreh = -.35 + .75 * w - .4 * weich((u - .5) / .5); z.vor = -.3 + .75 * w - .45 * weich((u - .5) / .5); z.a1 = .55 - 2.1 * w; z.b1 = 2.7 - 2.5 * w; z.a0 = .5 * w; z.b0 = .8; z.kx = .15 * w; z.mx = .07 - .15 * sin(min(1, u * 1.6) * PI); z.st = .07 * sin(min(1, u * 2.4) * PI); hart = 34; }
        else if (art === "pustet" || art === "blaest") { const r = art === "blaest" ? 0 : max(-1, min(1, u)); z.my = r * .42; z.mz = -r * .06 + sin(t * 47) * .012; z.mx = -.05 + sin(t * 41) * .01; z.dreh = .5 + sin(t * 30) * .03; z.vor = .22; z.a0 = -1.35; z.b0 = .5 + sin(t * 26) * .1; z.a1 = -1.2; z.b1 = -.25; z.kx = .08; z.kz = sin(t * 34) * .035; z.st = sin(t * 24) * .025; g.updateWorldMatrix(true, true); o.muendung(v); ur.set(r * 5, .2, 5.5).applyQuaternion(g.getWorldQuaternion(q4)); K.F.spur("w4-boe", "blatt", v, dt, 34, { farbe: LAUB, richtung: ur, gross: 1.5, weite: .25, dauer: [.6, 1.1] }); K.F.spur("w4-luft", "rauch", v, dt, 12, { farbe: "#fff2d0", richtung: ur, gross: 1.1, weite: .2, deck: .5 }); }
        else if (art === "treffer") { const w = exp(-u * 3); z.vor = -.35 * w; z.roll = sin(u * 20) * .25 * w; z.a0 = -.4; z.b0 = 2.5 + sin(t * 26) * .3; z.a1 = -.4; z.b1 = 2.5 - sin(t * 26) * .3; z.kx = -.3 * w; z.mx = sin(u * 15) * .16 * w; z.mz = sin(u * 19 + 1) * .18 * w; z.hub = .5 * sin(min(1, u * 2) * PI); z.st = -.16 * sin(u * 22) * w; hart = 26; rollt = .2; }
        else if (art === "benommen") { const w = t * 3.4; z.vor = .1 + cos(w) * .09; z.roll = sin(w) * .16; z.kx = cos(w + .7) * .24; z.kz = sin(w + .7) * .3; z.ky = 0; z.a0 = z.a1 = -.1; z.b0 = .3 + .2 * sin(w); z.b1 = .3 - .2 * sin(w); z.mz = sin(w * .5) * .07; z.my = sin(w * .5) * .12; rollt = .25; hart = 7; }
        else if (art === "sieg" || art === "winkt") { z.hub = abs(sin(t * 6)) * .14; z.a1 = -.2; z.b1 = 2.45 + sin(t * 11) * .35; z.a0 = -.3; z.b0 = .5; z.kz = sin(t * 5) * .1; z.kx = -.1; rollt = 0; }
        else if (art === "klatscht") { const w = abs(sin(t * 8)); z.a0 = z.a1 = -1.35; z.b0 = z.b1 = .1 - .42 * w; z.hub = .04 * w; z.kz = sin(t * 4) * .09; rollt = 0; }
        else if (art === "huepfer") { const w = exp(-u * 4); z.st = .22 * cos(u * 20) * w; z.vor = .25 * w; z.a0 = z.a1 = -2.2; z.b0 = z.b1 = .5; z.kx = -.35; z.hub = -.1 * w; hart = 30; rollt = .3; }
        else if (art === "aerger") { z.hub = abs(sin(t * 12)) * .12; z.a0 = -1.9 + sin(t * 24) * .4; z.a1 = -1.9 - sin(t * 24) * .4; z.b0 = z.b1 = .4; z.kz = sin(t * 20) * .1; z.kx = .1; rollt = 0; }
        else if (art === "staunt") { z.a0 = z.a1 = -.9; z.b0 = z.b1 = .7; z.kx = -.5; z.ky = 0; z.vor = -.08; rollt = 0; }
        if (o.blick !== null) z.dreh += o.blick - (art === "fahrt" ? PI : 0);
        const f = neu ? 1 : e(dt, hart); for (const n in ist) ist[n] += (z[n] - ist[n]) * f; kreisel = art === "treffer" ? weich(min(1, u * 1.25)) * PI * 4 : 0;
        fig.rotation.set(ist.vor, ist.dreh + kreisel, ist.roll, "YXZ"); fig.position.y = sitzt + ist.hub; hals.rotation.set(ist.kx, ist.ky, ist.kz); arme[0].rotation.set(ist.a0, 0, ist.b0); arme[1].rotation.set(ist.a1, 0, -ist.b1);
        k.rotation.set(ist.mx, ist.my, ist.mz); k.scale.set(1 + ist.st * .5, 1 - ist.st, 1 + ist.st * .5); k.position.y = rollt ? abs(sin(t * 11)) * .025 * rollt : 0; rolle.rotation.x -= o.tempo * rollt * dt / .8; band.position.y = 1.02 + sin(t * 3) * .03; band.rotation.z = sin(t * 2.3) * .05;
        if (band.visible && g.visible) { g.updateWorldMatrix(true, true); K.F.spur("w4-band", "glitzer", band.localToWorld(v.set(0, .25, .1)), dt, 7, { farbe: ["#fff27a", "#ffffff"], weite: .45, gross: 1.1 }); }
        if (rollt === 1 && o.staub && o.tempo > 1) K.F.spur("w4-laub", "blatt", g.localToWorld(v.set(0, .15, .75)), dt, 9, { farbe: LAUB, gross: 1.1, weite: .5 });
      },
    }; return o;
  }
  bossBauen = boss; KX = X;

  // ---------- Filme ----------
  const FARBEN = ["#ff4a44", "#ff9a2c", "#ffe02c", "#5fd04a", "#34d0c8", "#4a86ff", "#a860f0"], lin = FARBEN.map((f) => new T.Color(f)), blass = lin.map((c) => c.clone().lerp(new T.Color("#ffffff"), .62));
  let FB = null, bogen = null, haufen = [], einzel = null, ball = null;   // Knacks im Film, Regenbogen, Laubhaufen, fliegendes Stück, Nuss
  function regenbogen() {                                 // steht hinter der Insel, geholte Farben leuchten
    const p = [], c = [], ix = [], n = 48; for (let j = 0; j < 7; j++) { const a = p.length / 3, R = 17 - j * .62; for (let i = 0; i <= n; i++) { const w = PI * i / n; for (const r of [R, R - .64]) { p.push(-cos(w) * r, sin(w) * r, 0); c.push(1, 1, 1, 1); } if (i < n) { const k = a + i * 2; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide })); m.position.set(0, -4.5, -25); m.frustumCulled = false;
    const C = new T.Color(); m.userData.stellen = (gelb) => { if (m.userData.an === gelb) return; m.userData.an = gelb; const A = g.attributes.color; for (let j = 0; j < 7; j++) { const an = j < 2 ? 1 : j === 2 ? gelb : 0; for (let i = 0; i <= n; i++) { const q = j === 2 ? weich(gelb * 2 - i / n) : an, e0 = min(1, min(i, n - i) / 7); C.copy(blass[j]).lerp(lin[j], q); for (const k of [0, 1]) A.setXYZW(j * (n + 1) * 2 + i * 2 + k, C.r, C.g, C.b, (.3 + .62 * q) * e0); } } A.needsUpdate = true; }; m.userData.stellen(0); return m;
  }
  function stellen() {                                    // Darsteller einmal bauen
    if (!FB) { FB = boss(); bogen = regenbogen(); einzel = stueck(); ball = netz("nuss", false); haufen = [0, 1, 2, 3, 4].map(() => netz(X.MW && X.MW.laubberg ? "laubberg" : "laubhaufen", !handy)); if (handy) FB.kopf.children[0].castShadow = FB.koerper.children[0].castShadow = false;   /* Handy-Budget: die Maschine wirft den Schatten */ }
    X.buehne.add(FB.gruppe, FB.frei, bogen, einzel, ball, ...haufen); for (const m of [FB.gruppe, bogen, einzel, ball, ...haufen]) m.visible = false; FB.aufsteigen(); FB.frei.visible = true; FB.blick = null; FB.band.visible = false; FB.gruppe.scale.setScalar(1); FB.gruppe.rotation.set(0, 0, 0); bogen.visible = true; for (const h of haufen) { h.rotation.set(0, 0, 0); h.scale.setScalar(1); }
  }
  function raeumen() { if (FB) for (const m of [FB.gruppe, FB.frei, bogen, einzel, ball, ...haufen]) if (m.parent) m.parent.remove(m); const s = X.held; s.gruppe.visible = true; s.gruppe.rotation.set(0, s.gruppe.rotation.y, 0); for (const q of X.gaeste) q.gruppe.rotation.set(0, q.gruppe.rotation.y, 0); }
  const auf = (m, x, z, s, ry = 0, y = 0) => { m.visible = s > .01; m.position.set(x, y, z); m.scale.setScalar(max(.01, s)); m.rotation.y = ry; };
  const laubstoss = (x, y, z, zahl = 26, kraft = 1.6) => K.F.stoss("blatt", { x, y, z }, { farbe: LAUB, zahl, kraft, gross: 1.5, weite: .5, hoch: .7 });
  const HELD = [-1.25, 13.1], GAST = [[-2.8, 13.7], [-.2, 14.3], [-2.05, 12.1]], HAUF = [.75, 12.3], STEHT = [2.35, 10.9], ZIEL = X.w4ziel = [-1.3, 13.3];

  const Q = 13 / 14;                                      // der Ablauf ist in 14 s notiert und läuft in 13 s
  function anfang(f0, dt, t, hoch) {
    const f = f0 / Q, einmal = (n, z, tu) => X.einmal(n, z * Q, tu), s = X.held, g = s.gruppe, b = FB, a = b.gruppe, w = hoch ? 1 : 0, WEG = X.insel.WEG, ton = X.ton;
    // das gelbe Stück fällt vom Himmel in einen Laubhaufen
    const fall = teil(f, .5, 2.1); auf(haufen[4], ...HAUF, f > 10.9 ? 0 : 1 + (f > 2.1 && f < 2.9 ? .18 * sin((f - 2.1) * 18) * exp(-(f - 2.1) * 5) : 0), .4);
    einzel.visible = f > .35 && f < 6.95; if (fall < 1) { const u = fall ** .8, r = 1 - u; einzel.position.set(HAUF[0] + 1.6 * r, .62 + 9.6 * r + 3.4 * r * u * 2, HAUF[1] - 34 * r); einzel.rotation.set(0, 0, fall * 14); einzel.scale.setScalar(1.3 + 2.2 * r); if (f > .5) K.F.spur("w4-fall", "glitzer", einzel.position, dt, 60, { farbe: ["#ffe84a", "#ffffff"], gross: 2.2, weite: .3 }); }
    else if (f < 6.1) { einzel.position.set(HAUF[0], .5 + .04 * sin(t * 3), HAUF[1]); einzel.rotation.set(0, .15, .14); K.F.spur("w4-liegt", "glitzer", einzel.position, dt, 9, { farbe: ["#ffe84a", "#ffffff"], gross: 1.2, weite: .5 }); }
    else { const u = weich(teil(f, 6.1, 6.95)); a.updateWorldMatrix(true, true); b.band.getWorldPosition(v); einzel.position.set(HAUF[0], .5, HAUF[1]).lerp(v, u); einzel.position.y += sin(u * PI) * 1.9; einzel.rotation.z = u * PI * 4; K.F.spur("w4-klau", "glitzer", einzel.position, dt, 40, { farbe: ["#ffe84a", "#ffffff"], gross: 1.4, weite: .4 }); }
    // Knacks rollt heran, dreht im Schwung den Trichter zu den Kindern, fährt auf dem Weg davon
    a.visible = f > 3.9; b.band.visible = f >= 6.95; let art = "fahrt", st = 1; b.tempo = 7;
    if (f < 9.5) { const u = 1 - (1 - teil(f, 3.9, 5.3)) ** 2, ex = 6.4, ez = 4.6; a.position.set(ex + (STEHT[0] - ex) * u, abs(sin(f * 15)) * .09 * (1 - u), ez + (STEHT[1] - ez) * u); const hin = Math.atan2(ex - STEHT[0], ez - STEHT[1]), dreh = Math.atan2(ZIEL[0] - STEHT[0], ZIEL[1] - STEHT[1]); a.rotation.y = hin + (dreh - hin + (dreh < hin ? PI * 2 : 0)) * weich(teil(f, 4.7, 5.5)); b.tempo = 7 * (1 - u); if (f > 3.9 && u < .97) { X.staub(a.position.x, .2, a.position.z - .6, dt, 40); K.F.ruck(.05); }
      if (f < 4.9) art = "fahrt"; else if (f < 5.7) art = "staunt"; else if (f < 6.3) { art = "holt"; st = teil(f, 5.7, 6.1); } else if (f < 7.5) art = "sieg"; else if (f < 7.85) art = "staunt"; else { art = "pustet"; st = 0; } }
    else { const u = teil(f, 9.5, 13.8) * .55, k = min(WEG.length - 2, floor(u * (WEG.length - 1)) + 4), p = WEG[k], n = WEG[k + 1], fr = u * (WEG.length - 1) % 1; v.set(p.x + (n.x - p.x) * fr, 0, p.z + (n.z - p.z) * fr); v.y = X.insel.gehen(v.x, v.z); a.position.lerp(v, f < 10.3 ? e(dt, 3.5) : 1); X.drehen(a, Math.atan2(p.x - n.x, p.z - n.z), e(dt, 6)); X.staub(a.position.x, .2, a.position.z + 1, dt, 20); art = "fahrt"; b.blick = f < 11.2 ? PI + .1 : null; }
    b.nuss.visible = false; if (b.blick !== null) { b.blick = null; b.haltung("sieg", t); b.maschine.children[0].rotation.x -= 6 * dt / .8; } else { b.haltung(art, t, st); if (art === "holt") b.nuss.visible = false; }
    // die Kinder: hüpfen zum Fund, erschrecken, verschwinden unter Laub
    const alle = [[s, HELD, 0], ...X.gaeste.map((q, i) => [q, GAST[i], .22 * (i + 1)])], zu = teil(f, 8.25, 9.1);
    alle.forEach(([q, [x, z], nach], i) => {
      const G = q.gruppe, u = teil(f, 1.5 + nach, 2.9 + nach), da = 8.25 + nach * .9, frei = 11.1 + (i ? .35 + i * .16 : 0), unter = f > da + .22 && f < frei; G.visible = !unter && f > 1.5; G.position.set(x - 5 * (1 - u), 0, z + 2.6 * (1 - u));
      if (f < 2.9 + nach) { X.haltung(q, "lauf", t + i); X.schau(G, x + 1, z - .5); } else if (f < 4.5) { X.schau(G, ...HAUF, e(dt, 9)); X.haltung(q, i % 2 ? "klatschen" : "jubel", t + i * .4, .6); } else if (f < 7.9) { X.schau(G, a.position.x, a.position.z, e(dt, 7)); X.haltung(q, f > 6.1 && f < 7 ? "schreck" : "steht", t + i, teil(f, 6.1, 6.5)); }
      else if (f < da + .25) { X.haltung(q, "fliegt", t + i); const r = teil(f, 7.9, da + .2); G.position.x -= r * .3; G.rotation.x = .35 * r; } else if (f > frei) { G.rotation.x = 0; const h = f - frei; G.position.y = max(0, sin(min(1, h / .55) * PI)) * .9; X.schau(G, 0, 30); X.haltung(q, i ? "schreck" : "jubel", t + i, h); }
      const H = haufen[i]; if (f > 12.45 && i !== 2) H.visible = false; else if (i < 4) { const r = f < da ? 0 : f < frei ? weich(teil(f, da, da + .3)) * (1.28 + .05 * sin(t * 24 + i * 2) * (f > 10.3 ? 1 : .2)) : 0; if (i === 2 && f >= frei) { G.updateWorldMatrix(true, false); auf(H, G.position.x, G.position.z, .46, t * 0, G.position.y + 1.56); } else auf(H, x - .3, z, r, i * 1.7); }   // ein Gast behält das Laub als Hut
      einmal("zu" + i, da, () => { laubstoss(x, .8, z, 12, 1); ton.schritt && ton.schritt(.9); }); einmal("frei" + i, frei, () => { laubstoss(x, .7, z, i ? 14 : 30, i ? 1.3 : 2); if (!i) ton.booster(); else ton.sprung(); });
    });
    if (f > 12.4) { const u = teil(f, 12.4, 14); g.visible = true; g.position.set(HELD[0] + 1.1 * u, 0, HELD[1] - 6 * u * (.6 + .5 * u)); X.haltung(s, "lauf", t); X.schau(g, g.position.x + .2, g.position.z - 1, e(dt, 10)); X.staub(g.position.x, .1, g.position.z + .3, dt, 10); }
    if (f > 7.9 && f < 9.4) { K.F.spur("w4-sturm", "blatt", { x: STEHT[0] - 1, y: 1.3, z: STEHT[1] + .9 }, dt, 70, { farbe: LAUB, gross: 1.7, weite: .7, dauer: [.7, 1.2], richtung: { x: -6.5, y: .4, z: 3.6 } }); K.F.ruck(.04); }
    einmal("fall", .5, () => ton.ducken()); einmal("plumps", 2.1, () => { ton.ring(); laubstoss(HAUF[0], .5, HAUF[1], 30, 1.5); K.F.ring({ x: HAUF[0], y: .1, z: HAUF[1] }, { farbe: "#ffe84a", von: .3, bis: 2.4, dauer: .7 }); }); einmal("knacks", 4.7, () => { ton.schubs(); K.F.ruck(.4); }); einmal("klau", 6.1, () => ton.sprung()); einmal("hat", 6.95, () => { ton.ring(); K.F.stoss("strahl", b.band.getWorldPosition(v), { farbe: ["#ffe84a", "#ffffff"], zahl: 12, kraft: 1.3 }); }); einmal("puste", 7.9, () => { ton.abflug(); K.F.ruck(.5); });
    const ax = a.position.x, az = a.position.z;
    X.einstellung([
      [2.25, [-3, 7.5, 27.5], [-.4, 3.6, 21 + w], [1.2, 4.8, 0], [.7, 1.5, 11.4], 52, 46],                          // das Stück fällt aus dem Regenbogen
      [3.95, [.2, 2.3, 20.6 + w], [0, 2, 20 + w], [-.9, 1.1, 13], [-.7, 1.05, 12.8], 47, 45],                        // die Kinder finden es
      [5.1, [.3, .8, 15.7 + w], [.4, 1, 15.5 + w], [2.3, 1.5, 9], [2.2, 1.7, 9], 52, 50],                            // tief: die Kastanie rollt an
      [7.5, [.5, 2.1, 16 + w], [.6, 2.2, 15.6 + w], [1.8, 1.7, 11.2], [2.1, 1.95, 11], 50, 45],                      // er angelt sich das Stück
      [9.45, [-4.5, 2.3, 17 + w * .6], [-4.3, 2.5, 17.5 + w * .6], [1.6, 1.3, 11.1], [1.4, 1.2, 11.3], 52, 53],       // Blättersturm
      [10.9, [.9, 1.8, 17.6 + w * .5], [.5, 2, 17.6 + w * .5], [ax * .7, 1.65, az], [ax * .7, 1.1, az], 48, 40],     // davon, er winkt
      [12.45, [-1.4, 1.6, 21.8 + w], [-1.5, 1.8, 21.5 + w], [-1.6, .9, 13.3], [-1.6, 1.2, 13.3], 46, 44],          // Köpfe aus dem Laub
      [14, [-.6, 2.2, 17.2 + w], hoch ? [0, 24, 25] : [0, 17, 24], [g.position.x, 1, g.position.z], [0, 0, 1], 50, 46],   // hinterher, der Weg liegt da
    ].map((z) => [z[0] * Q, ...z.slice(1)]), t);
  }

  function schluss(f, dt, t, hoch) {
    const s = X.held, g = s.gruppe, b = FB, a = b.gruppe, w = hoch ? 1 : 0, ton = X.ton, [bx, bz] = X.insel.BAD, LX = bx - 2.5, LZ = bz + 2.4, fest = f >= 8.1;
    if (!fest) {
      // die Maschine kreiselt aus, Knacks fliegt in hohem Bogen ins Laub
      const u = teil(f, 0, 1.7), m = (1 - u) ** 1.6; a.visible = true; a.position.set(bx + .3 + sin(u * 9) * 1.1 * m, 0, bz - .1 + cos(u * 9) * .9 * m); a.rotation.y = -.45 + 9 * m; b.tempo = 9 * m; b.band.visible = f < 4.5; const flug = teil(f, 1.7, 2.5);
      if (f < 1.7) { b.haltung("benommen", t); b.maschine.rotation.z += sin(f * 9) * .16 * (.3 + m); if (m > .05) X.staub(a.position.x, .2, a.position.z + .7, dt, 30); }
      else { b.absteigen(); const F = b.frei; F.position.set(a.position.x + (LX - a.position.x) * flug, 1.74 * (1 - flug) + sin(flug * PI) * 1.9 - .3 * flug, a.position.z + (LZ - a.position.z) * flug); F.rotation.set(0, 0, flug < 1 ? flug * PI * 2 : 0); const q = teil(f, 2.5, 3.1); if (flug >= 1) F.position.y = -.95 + 1.15 * weich(q) + (q < 1 ? sin(q * PI) * .3 : 0); b.haltung(flug < 1 ? "treffer" : f < 4 ? "benommen" : "sieg", t, .1); F.children[0].rotation.y = flug < 1 ? 0 : .15; }
      const fe = f > 2.5 ? sin((f - 2.5) * 16) * exp(-(f - 2.5) * 4) * .2 : 0; auf(haufen[0], LX, LZ, 1.45, .8); haufen[0].scale.y = 1.45 * (1 - fe); auf(haufen[1], LX - 1.1, LZ - .7, .9, 2.2);
      // eine Nuss fällt ihm auf den Hut und kullert weg
      const nu = teil(f, 3.05, 3.42), ab = teil(f, 3.42, 4.1); ball.visible = f > 3.05 && f < 4.1; ball.scale.setScalar(.42); ball.position.set(LX + 1.5 * ab, ab ? 1.95 + 1.4 * ab - 3 * ab * ab : 1.95 + 3.6 * (1 - nu * nu), LZ + .25 * ab); ball.rotation.z = -ab * 9; if (f > 3.42 && f < 3.9) b.frei.scale.set(1, 1 - .16 * sin((f - 3.42) * 22) * exp(-(f - 3.42) * 7), 1); else b.frei.scale.setScalar(1);
      // Held läuft heran und lacht mit
      const l = teil(f, .9, 2.6); g.position.set(LX - 1.5 - .6 * (1 - l), 0, LZ + .25 + 4 * (1 - l)); if (l < 1) { X.haltung(s, "lauf", t); g.rotation.y = 0; } else { X.schau(g, LX + .7, LZ + 1.7, e(dt, 8)); X.haltung(s, f < 3.4 ? "schreck" : f < 4.3 ? "klatschen" : "jubel", t, .6); } X.gaeste.forEach((q) => { q.gruppe.visible = false; });
      // das Stück löst sich und steigt zum Himmel
      einzel.visible = f >= 4.5 && f < 7.25; if (einzel.visible) { const q = teil(f, 4.5, 7.25), h = weich(q); b.gruppe.updateWorldMatrix(true, true); b.band.getWorldPosition(v); const q2 = weich(teil(f, 5.9, 7.25)); einzel.position.set(v.x + (sin(q * 9) * .8 * (1 - q) - 2.5 * h) , v.y + 2.6 * weich(teil(f, 4.5, 5.9)) + .2 * sin(t * 4), v.z + 1.2 * sin(q * PI)); einzel.position.lerp(ur.set(0, 11, -24.5), q2); einzel.rotation.set(0, q * 9, 0); einzel.scale.setScalar(1.2 + 3.4 * q2); K.F.spur("w4-steigt", "glitzer", einzel.position, dt, 50, { farbe: ["#ffe84a", "#ffffff"], gross: 1.6 + 2 * q2, weite: .5 }); }
      bogen.userData.stellen(teil(f, 7.2, 7.9));
      X.einmal("dreh", .05, () => ton.schubs()); X.einmal("hui", 1.7, () => { ton.sprung(); K.F.ruck(.35); }); X.einmal("laub", 2.45, () => { ton.knall(); K.F.ruck(.5); laubstoss(LX, .7, LZ, 46, 2.1); }); X.einmal("plonk", 3.42, () => { ton.schritt(1); K.F.stoss("stern", { x: LX, y: 1.9, z: LZ }, { farbe: ["#ffe84a", "#ffffff"], zahl: 9 }); }); X.einmal("los", 4.5, () => { ton.ring(); K.F.stoss("strahl", b.band.getWorldPosition(v), { farbe: ["#ffe84a", "#ffffff"], zahl: 14, kraft: 1.5 }); }); X.einmal("bogen", 7.25, () => { ton.rekord(); for (const x of [-7, 0, 7]) K.F.stoss("stern", { x, y: 9 - abs(x) * .25, z: -22 }, { farbe: ["#ffe84a", "#fff6b0"], zahl: 16, kraft: 4, gross: 5 }); });
      const ex = einzel.position.x, ey = einzel.position.y, ez = einzel.position.z;
      X.einstellung([
        [1.7, [bx - .9, 1.7, bz + 6.1 + w], [bx - 1.1, 1.9, bz + 5.7 + w], [bx + .3, 1.55, bz], [bx + .2, 1.6, bz], 52, 48],            // er kreiselt aus
        [2.5, [LX + .1, 1.6, bz + 8.2 + w], [LX, 1.6, bz + 7.9 + w], [LX + 1, 1.7, bz], [LX + .5, 1.4, bz], 56, 52],          // im Bogen ins Laub
        [4.5, [LX - .1, 1.8, LZ + 5.8 + w], [LX - .2, 1.75, LZ + 5.3 + w], [LX - .65, 1.15, LZ], [LX - .6, 1.25, LZ], 52, 50],   // Kopf aus dem Laub, Nuss auf den Hut
        [6, [bx - 1, 1.5, bz + 5.6 + w], [bx - 1.1, 2.3, bz + 6 + w], [bx - .2, 1.5, bz + .2], [ex, ey, ez], 50, 54],                  // das Stück steigt
        [8.1, [0, 3, 15], [0, 2.4, 18], [0, 5, -20], [0, 6.2, -20], 62, 66],                                                          // der Streifen leuchtet auf
      ], t);
    } else {
      X.einmal("fest", 8.1, () => { X.schnitt(); a.position.set(2.9, 0, 10.9); a.rotation.y = -.35; b.tempo = 0; b.aufsteigen(); b.absteigen(); haufen[1].visible = false; }); bogen.userData.stellen(1); einzel.visible = ball.visible = false; b.band.visible = false; b.maschine.rotation.set(0, 0, 0);
      b.frei.position.set(1.05, 0, 12.7); b.frei.rotation.set(0, 0, 0); b.frei.scale.setScalar(1); b.haltung(f < 10.4 ? "klatscht" : "sieg", t); auf(haufen[0], -3, 11.9, 1.1, .8);
      g.position.set(-.55, 0, 12.9); g.rotation.y = PI; X.haltung(s, "jubel", t); X.gaeste.forEach((q, i) => { const [x, z] = [[-1.9, 12.3], [2.5, 13.4], [-2, 14]][i]; q.gruppe.visible = true; q.gruppe.position.set(x, 0, z); X.schau(q.gruppe, x * .5, 24); X.haltung(q, i === 2 ? "klatschen" : "jubel", t + i * .5, .8); });
      X.feuerwerk(dt, .5); K.F.spur("w4-regen", "blatt", { x: 0, y: 4.2, z: 12.6 }, dt, 16, { farbe: LAUB, gross: 1.4, weite: 3 });
      X.einstellung([[8.1, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], 50], [10.6, [1.3, 1.5, 18.6 + w], [-.3, 1.7, 19 + w], [.12, 1.5, 12.6], [.05, 1.6, 12.4], 55, 53], [13, [-.3, 1.7, 19 + w], [0, 7.5, 31], [.05, 1.6, 12.4], [0, 4, 0], 53, 54]], t);
    }
  }
  const aus = {
    boss, stellen() {}, weg: raeumen,
    darsteller: () => FB ? [[FB.gruppe, 2.1, 1.6], [FB.frei, 1.5, 1], ...haufen.map((h) => [h, 1.3, .3])] : [],
    filme: { anfang: { dauer: 13, start: stellen, bild: anfang, ende: raeumen }, schluss: { dauer: 13, start: stellen, bild: schluss, ende: raeumen } },
  }; X.w4 = aus; return aus;
}

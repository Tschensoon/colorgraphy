// Abenteuer, Welt 3 (Am See, Kapitän Biber): Strecken, Spielregeln und Endkampf. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
// Modelle kommen aus modelle/abenteuer-w3.bin (X.MW), für jedes gibt es hier eine Ersatzform.
export const STRECKEN = [
  { id: "w3-1", name: "Zum Steg", aufgabe: "Sammle 10 Seerosen", ziel: 10, mass: "sammeln", wort: "Seerosen", laenge: 7, zone: 2, seed: 3001, typen: ["pfuetze", "kloetze", "enten", "balken", "pfuetze", "stange"] },
  { id: "w3-2", name: "Fischflug", aufgabe: "Fang 8 Fische im Sprung", ziel: 8, mass: "sammeln", wort: "Fische", wem: "Fischen", tipp: "Spring bei den goldenen Kreisen", laenge: 7, zone: 2, seed: 3002, luft: 4, typen: ["fisch", "pfuetze", "kloetze", "fisch", "balken"] },
  { id: "w3-3", name: "Entlein-Ausflug", aufgabe: "Bring 5 Entlein ins Wasser", ziel: 5, mass: "sammeln", wort: "Entlein", tipp: "Stolperst du, läuft eins weg", fort: "Ein Entlein ist weg!", laenge: 7, zone: 2, seed: 3003, luft: 5, typen: ["kloetze", "balken", "stange", "enten"] },
  { id: "w3-4", name: "Wellen-Alarm", aufgabe: "Werde höchstens zweimal nass", ziel: 2, mass: "hoechstens", eigen: true, wort: "nass geworden", tipp: "Spring über die Wellen", laenge: 6, zone: 2, seed: 3004, luft: 3, typen: ["welle", "strahl", "welle", "strahl", "kloetze"] },
  { id: "w3-5", name: "Bootsrennen", aufgabe: "Stolpere höchstens dreimal", tipp: "Weich den Fässern vom Boot aus", ziel: 3, mass: "hoechstens", wort: "gestolpert", laenge: 7, zone: 2, seed: 3005, luft: 40, typen: ["balken", "stange", "pfuetze"] },
  { id: "w3-boss", name: "Kapitän Biber", aufgabe: "Triff das Boot dreimal", tipp: "Hol den Ring, dann lauf hinter das Boot", ziel: 3, wort: "Treffer", laenge: 1e6, lang: 70, zone: 2, seed: 3006, typen: [], kampf: true, lied: 16 },
];

export function spiel(X) {
  const { K, T, W, S, SO, M, SPUR, H, Z, LK, ton, e, weich } = X, F = K.F, { rzyl, kugel, rbox, rohr } = SO, { sin, cos, PI, min, max, abs, floor, sign } = Math;
  const C = new T.Color(), v = new T.Vector3(), q = new T.Vector3(), NASS = ["#8fdcff", "#ffffff", "#5fb8f0"], klemm = (x) => max(0, min(1, x));
  let boss = null, tipp = false, wellen = [], strahlen = [], faesser = [], baden = null, teich = null, laufzeit = 0;
  const B = {};                                           // Boot in Strecke 5 und im Endkampf

  // ---------- Formen ----------
  const netz = (name, bau, mat = "matt", schatten = true) => { const g = X.MW && X.MW[name], m = new T.Mesh(g || X.form("w3-" + name, (b) => bau(b).geo()), g ? W.dingFarbe : M[mat]); m.castShadow = schatten; m.receiveShadow = true; return m; };
  const schaum = (b, punkte, r) => punkte.forEach(([x, y, z, s = 1], i) => b.add(kugel(r * s, 8, 6), "#e4f6ff", { x, y, z, oben: "#ffffff", ao: .05 }));
  const seerose = () => netz("seerose", (b) => {
    b.add(new T.CircleGeometry(.72, 24).rotateX(-PI / 2), "#4fb4e6", { y: .012, ao: 0, fn: (f, o) => { if (Math.hypot(o.x, o.z) > .6) f.lerp(C.set("#d8f4ff"), .7); } });
    b.add(rzyl(.5, .54, .06, .025, 20), "#2f9a4c", { y: .09, oben: "#8ad85a", ao: 0 });
    for (const [n, r, h, k, f, o] of [[8, .27, .2, .95, "#ff7a2e", "#ffc27a"], [6, .15, .3, .5, "#ff9a3e", "#ffe2b0"]]) for (let i = 0; i < n; i++) { const w = (i + (n === 6 ? .5 : 0)) / n * PI * 2; b.add(kugel(.15, 8, 6), f, { x: sin(w) * r, y: h, z: cos(w) * r, ry: w, rx: k, sx: .72, sy: .34, sz: 1.5, oben: o, ao: .1 }); }
    return b.add(kugel(.11, 9, 7), "#ffd23f", { y: .36, oben: "#fff2a0", ao: 0 }); });
  const fischForm = () => netz("fisch", (b) => {
    b.add(kugel(.3, 14, 10), "#ff7a1e", { sx: 1.3, sy: .95, sz: .62, oben: "#ffc04a", ao: .1, fn: (f, o) => { if (abs(o.x - .02) < .05 || abs(o.x + .2) < .035) f.lerp(C.set("#fff6e0"), .9); } });
    for (const s of [-1, 1]) { b.add(kugel(.17, 8, 6), "#ff5a2e", { x: -.46, y: s * .12, rz: s * -.75, sx: 1.15, sy: .5, sz: .26, oben: "#ff9a4a", ao: 0 }); b.add(kugel(.1, 7, 5), "#ff5a2e", { x: .04, y: -.06, z: s * .19, ry: s * .6, sx: 1.2, sy: .45, sz: .5, ao: 0 }); b.add(kugel(.075, 9, 7), "#ffffff", { x: .23, y: .08, z: s * .13, ao: 0 }).add(kugel(.04, 7, 5), "#2a2448", { x: .27, y: .085, z: s * .175, ao: 0 }); }
    return b.add(kugel(.13, 8, 6), "#ff5a2e", { x: -.04, y: .28, sx: 1.4, sy: .7, sz: .25, oben: "#ff9a4a", ao: 0 }); });
  const entlein = () => { const m = netz("entlein", (b) => {
    b.add(kugel(.23, 12, 9), "#ffb52a", { y: .24, sz: 1.25, sy: .9, oben: "#ffe884", ao: .2, art: 3 }).add(kugel(.16, 12, 9), "#ffc63a", { y: .5, z: -.14, oben: "#fff0a0", ao: 0, art: 3 }).add(kugel(.08, 9, 6), "#ff7a2e", { y: .46, z: -.32, sx: 1.15, sy: .38, sz: 1.2, ao: 0 }).add(kugel(.09, 7, 5), "#ffc63a", { y: .34, z: .29, rx: -.7, sz: 1.3, ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.028, 7, 5), "#2a2448", { x: s * .08, y: .54, z: -.27, ao: 0 }).add(kugel(.11, 8, 6), "#ffa81e", { x: s * .2, y: .27, z: .03, sx: .4, sz: 1.35, rx: .25, ao: 0 }).add(kugel(.055, 7, 5), "#ff7a2e", { x: s * .09, y: .02, z: -.06, sy: .4, sz: 1.5, ao: 0 });
    return b.add(rzyl(.13, .15, .07, .02, 12), "#ffffff", { y: .66, z: -.13, ao: 0 }).add(rzyl(.155, .155, .03, .01, 12), "#3f6fd8", { y: .625, z: -.13, ao: 0 }); }); m.scale.setScalar(1.5); return m; };
  const frosch = () => netz("frosch", (b) => {
    b.add(kugel(.34, 14, 10), "#3f9e3c", { y: .32, sy: .88, sz: 1.1, oben: "#96dc50", ao: .25 }).add(kugel(.27, 12, 9), "#4fae42", { y: .56, z: -.16, sx: 1.15, sy: .78, oben: "#a8e65a", ao: 0 }).add(kugel(.2, 10, 8), "#f6f0b0", { y: .3, z: -.2, sy: 1.05, ao: 0 }).add(new T.TorusGeometry(.07, .035, 6, 12), "#e8604a", { y: .56, z: -.37, ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.11, 10, 8), "#6cc048", { x: s * .15, y: .76, z: -.16, ao: 0 }).add(kugel(.075, 9, 7), "#ffffff", { x: s * .155, y: .78, z: -.23, ao: 0 }).add(kugel(.04, 7, 5), "#2a2448", { x: s * .155, y: .785, z: -.29, ao: 0 }).add(kugel(.16, 9, 7), "#3f9e3c", { x: s * .32, y: .17, z: .08, sz: 1.5, oben: "#84d04a", ao: .2 }).add(kugel(.1, 8, 6), "#57b244", { x: s * .25, y: .04, z: -.3, sy: .4, sz: 1.4, ao: 0 });
    return b; });
  const welleNetz = () => netz("welle", (b) => {
    const r = new T.Shape(); r.moveTo(-.75, 0); r.bezierCurveTo(-.45, .1, -.3, .78, .12, .8); r.bezierCurveTo(.42, .8, .56, .56, .46, .4); r.bezierCurveTo(.36, .55, .16, .52, .14, .3); r.bezierCurveTo(.13, .15, .3, .03, .5, 0); r.lineTo(-.75, 0);
    b.add(new T.ExtrudeGeometry(r, { depth: 5.6, bevelEnabled: false, curveSegments: 7, steps: 6 }).translate(0, 0, -2.8).rotateY(-PI / 2), "#1f86d0", { oben: "#7ae0f4", ao: .1 });
    schaum(b, Array.from({ length: 15 }, (_, i) => [-2.7 + i * .386, .72 + sin(i * 2.1) * .07, .36 + cos(i * 1.7) * .08, .8 + .35 * abs(sin(i * 1.3))]), .15); schaum(b, Array.from({ length: 11 }, (_, i) => [-2.6 + i * .52, .05, .52 + sin(i * 2) * .08, .9]), .13);
    return b; }, "glanz", false);
  const fontaene = () => netz("fontaene", (b) => {
    b.add(new T.LatheGeometry([[.62, 0], [.44, .22], [.36, .7], [.44, 1.15], [.62, 1.42], [.5, 1.56], [0, 1.5]].map(([x, y]) => new T.Vector2(x, y)), 18), "#2f96dc", { oben: "#a8ecff", ao: 0, fn: (f, o) => { if (sin(Math.atan2(o.x, o.z) * 6 + o.y * 5) > .45) f.lerp(C.set("#e0f8ff"), .55); } });
    schaum(b, Array.from({ length: 9 }, (_, i) => { const w = i / 9 * PI * 2; return [sin(w) * .56, .1, cos(w) * .56]; }), .19); schaum(b, Array.from({ length: 7 }, (_, i) => { const w = i / 7 * PI * 2; return [sin(w) * .48, 1.5, cos(w) * .48, i % 2 ? 1 : .8]; }), .19); schaum(b, [[0, 1.62, 0, 1.3]], .2);
    return b; }, "glanz");
  const ringNetz = () => { const m = netz("ring", (b) => b.add(new T.TorusGeometry(.54, .145, 10, 28).rotateX(PI / 2), "#ff7a1e", { ao: 0, fn: (f, o) => { if (abs(sin(Math.atan2(o.x, o.z) * 2)) < .42) f.set("#fff6ea"); } }), "glanz"); m.castShadow = false; return m; };
  const tonne = () => netz("tonne", (b) => { b.add(new T.LatheGeometry([[0, 0], [.46, 0], [.57, .3], [.6, .575], [.57, .85], [.46, 1.15], [.4, 1.15], [.4, 1.09], [0, 1.09]].map(([x, y]) => new T.Vector2(x, y)), 18), "#9a5a2e", { oben: "#dc9a54", ao: .25, art: 2, fn: (f, o) => { if (abs(o.y - .575) < .16 && Math.hypot(o.x, o.z) > .5) f.set("#ff8a2e"); } }); for (const y of [.24, .91]) b.add(new T.TorusGeometry(.555, .035, 6, 20).rotateX(PI / 2), "#6a5a78", { y, ao: 0 }); return b; });
  const teichNetz = () => netz("teich", (b) => {
    b.add(new T.CircleGeometry(1.7, 30).rotateX(-PI / 2), "#3fa8e0", { y: .05, ao: 0, fn: (f, o) => f.lerp(C.set("#a8ecff"), klemm((Math.hypot(o.x, o.z) - 1) * 1.2)) });
    for (let i = 0; i < 14; i++) { const w = i / 14 * PI * 2; b.add(kugel(.25 + .07 * sin(i * 3), 8, 6), "#b89a8a", { x: sin(w) * 1.74, y: .04, z: cos(w) * 1.74, sy: .62, oben: "#f0dcc8", ao: .2 }); }
    for (let i = 0; i < 7; i++) { const w = 1 + i * .3; b.add(rzyl(.03, .02, 1.1 + .25 * sin(i * 2), .01, 5), "#5aa83e", { x: sin(w) * 1.85, y: .55, z: cos(w) * 1.85, rz: .1 * sin(i), ao: 0 }).add(SO.kapsel(.06, .2, 7), "#9a5a2e", { x: sin(w) * 1.85, y: 1.12 + .12 * sin(i * 2), z: cos(w) * 1.85, ao: 0 }); } return b; }, "matt", false);
  const bojenForm = (b) => { for (const s of [-1, 1]) { const g = []; for (let i = 0; i <= 2; i++) { const z = (i - 1) * 4.4, x = s * (H + .75); g.push([x, .62, z]); b.add(rzyl(.36, .3, .34, .08, 12), i % 2 ? "#fff2e0" : "#ff8a2e", { x, y: .17, z, oben: i % 2 ? "#ffffff" : "#ffb45a" }).add(new T.ConeGeometry(.26, .72, 12), i % 2 ? "#ff8a2e" : "#fff2e0", { x, y: .68, z, ao: 0 }).add(kugel(.1, 8, 6), "#ffd23f", { x, y: 1.08, z, ao: 0 }); } const seil = []; for (let i = 0; i <= 10; i++) { const u = i / 10; seil.push([g[0][0], .6 - .26 * abs(sin(u * PI * 2)), -4.4 + 8.8 * u]); } b.add(rohr(seil, .035, 20, 4), "#fff2d8", { ao: 0 }); } return b; };
  const pfuetzeForm = (b) => b.add(new T.CircleGeometry(.78, 24).rotateX(-PI / 2), "#4fb8f0", { sx: 1, sz: 1.25, ao: 0, fn: (f, o) => { const r = Math.hypot(o.x, o.z / 1.25); if (r > .6) f.set("#e8faff"); } });

  // Wasserbögen und die Zielspur: laufende Streifen, ein Material je Farbe
  const stoffe = {}; function streifen(art) {
    if (stoffe[art]) return stoffe[art]; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d");
    if (art === "wasser") { g.fillStyle = "#62c2f4"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#f2fcff"; for (const [x, y, l] of [[0, 6, 30], [34, 22, 26], [12, 40, 34], [44, 54, 18]]) { g.beginPath(); g.roundRect(x, y, l, 7, 4); g.fill(); } }
    else { g.fillStyle = "rgba(255,138,20,.62)"; g.fillRect(2, 0, 60, 64); g.fillStyle = "#fff6c0"; g.beginPath(); g.moveTo(10, 46); g.lineTo(32, 20); g.lineTo(54, 46); g.lineTo(54, 60); g.lineTo(32, 34); g.lineTo(10, 60); g.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; art === "wasser" ? t.repeat.set(3, 1) : t.repeat.set(1, 5);
    return stoffe[art] = { t, m: new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .88, depthWrite: false, fog: false }) };
  }
  const bogenForm = () => X.form("w3-bogen", () => { const g = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, .6, 0), new T.Vector3(.5, 2.3, 0), new T.Vector3(1, 0, 0)), 16, .13, 7, false); g.userData.geteilt = true; return g; });
  const zielForm = () => X.form("w3-ziel", () => new T.PlaneGeometry(1.4, 9).rotateX(-PI / 2));

  const ende = (ab, s) => s < ab.L - 12.5, spurZufall = () => floor(K.zufall() * 3) - 1, weit = (d) => d.nr === S.idx ? d.s - S.s : (X.abschnitt() || { L: 0 }).L - S.s + d.s;
  const spritzer = (ort, zahl = 10, kraft = 1) => F.stoss("tropfen", ort, { farbe: NASS, zahl, kraft, gross: 1.3 });
  const hierBei = (y = 1) => q.copy(K.spieler.gruppe.position).setY(K.spieler.gruppe.position.y + y);

  // ---------- Strecke 1: Seerosen ----------
  function rose(ab, s, sp, imWasser) {
    const m = seerose(); K.setze(ab, m, s, sp * SPUR, .02, K.zufall() * 6);
    X.ding({ nr: ab.nr, s, spur: sp, mesh: m, zaehlt: true, bis: imWasser ? 9 : 1, nimm(d) { spritzer(d.mesh.position, 7, .8); K.funkeln(d.mesh.position, "#ffb36a", 9); ton.stern(Z.wert); K.freude(.5); }, bild(d, dt, t) { d.mesh.position.y = LK.wegHoehe(d.mesh.position.z) + .03 + sin(t * 3 + d.s) * .025; d.mesh.rotation.y += dt * .9; d.mesh.scale.setScalar(1.55 + sin(t * 4 + d.s) * .08); if (weit(d) < 26) { v.copy(d.mesh.position); v.y += .7; F.spur("w3rose" + floor(d.s), "glitzer", v, dt, 9, { farbe: ["#fff0a0", "#ffb36a"], gross: 1.4, weite: .5, richtung: { x: 0, y: 1, z: 0 } }); } } });
  }
  // ---------- Strecke 2: Fische, die im Takt der Schritte über den Weg springen ----------
  // Der Sprungbogen hängt am Abstand zur Figur, darum ist der Fisch genau dann über dem goldenen Ring, wenn sie dort ankommt
  const WEITE = 3.5, SATZ = 11;
  function fisch(ab, s, sp) {
    const m = fischForm(), r = X.marke("gold"), yaw = K.wegYaw(ab, s); K.setze(ab, r, s, sp * SPUR, .08); K.setze(ab, m, s, 0, 1); m.castShadow = false; m.scale.setScalar(1.75); let satz = null;
    X.ding({ nr: ab.nr, s, spur: sp, mesh: m, zaehlt: true, von: .3, bis: 9, weite: 1, teile: [{ ring: r }],
      nimm(d) { r.visible = false; spritzer(d.mesh.position, 8); K.funkeln(d.mesh.position, "#ffb04a", 12); ton.ring(); K.freude(.5); },
      verpasst() { r.visible = false; },
      bild(d, dt, t) {
        const w = weit(d); if (w > 60) { m.visible = false; return; } m.visible = true; const p = (sp * SPUR / WEITE + 1) / 2 - w / SATZ, k = floor(p), u = p - k, ri = k & 1 ? -1 : 1, x = ri * WEITE * (2 * u - 1), y = .05 + 4 * 1.95 * u * (1 - u), [px, pz] = K.punkt(ab, s, x);
        m.position.set(px, LK.wegHoehe(pz) + y, pz); m.rotation.set(0, yaw + (ri < 0 ? PI : 0), Math.atan2(4 * 1.95 * (1 - 2 * u), 2 * WEITE) + sin(t * 22) * .07);
        if (satz !== k) { if (satz !== null && w < 34) { const [a, c] = K.punkt(ab, s, -ri * WEITE); v.set(a, LK.wegHoehe(c) + .15, c); spritzer(v, 7, 1.1); F.ring(v, { farbe: "#a8e8ff", von: .2, bis: 1.1, dauer: .5 }); } satz = k; }
        r.scale.setScalar(1.2 + sin(t * 8) * .08);
      } });
  }
  // ---------- Strecke 3: Entlein watscheln quer und bleiben stehen, wenn man kommt ----------
  function kueken(ab, s, sp) {
    const m = entlein(), ph = K.zufall() * 6, yaw = K.wegYaw(ab, s); K.setze(ab, m, s, sp * SPUR, 0);
    X.ding({ nr: ab.nr, s, spur: sp, mesh: m, nimm(d) { const w = d.mesh.rotation.y; X.folgt(d.mesh); d.mesh.rotation.set(0, w, 0); K.funkeln(d.mesh.position, "#ffe05a", 10); ton.stern(Z.wert); K.freude(.5); return true; },
      bild(d, dt, t) {
        const los = weich(klemm((weit(d) - 13) / 6)), lauf = sin(t * 1.5 + ph), x = sp * SPUR * (1 - los) + lauf * 2.1 * los, [px, pz] = K.punkt(ab, s, x);
        m.position.set(px, LK.wegHoehe(pz) + abs(sin(t * 9 + ph)) * (.05 + .1 * (1 - los)), pz); m.rotation.y = K.winkel(m.rotation.y, yaw + (los > .2 ? -sign(cos(t * 1.5 + ph)) * PI / 2 : PI + sin(t * 3) * .3), e(dt, 8)); m.rotation.z = sin(t * 9 + ph) * .14;
      } });
  }
  function teichStellen() {                               // hinter dem Zieltor wartet der Teich
    const z = X.dinge.find((d) => d.art === "ziel" && d.nr === Z.zielNr), ab = z && X.abschnitt(z.nr); if (!ab || teich && teich.nr === z.nr) return; if (teich && teich.m.parent) teich.m.parent.remove(teich.m); const m = teichNetz(); m.scale.setScalar(.82); K.setze(ab, m, min(ab.L - 4.5, 36), 1.25, .03); teich = { nr: z.nr, m };
  }
  function badenGehen() {
    S.spur = -1; baden = []; const alle = X.herden.splice(0); alle.forEach((h, i) => { const w = i / alle.length * PI * 2, nach = teich.m.position.clone().add(v.set(sin(w) * .75, .02, cos(w) * .75)); baden.push(h.m); X.flug({ m: h.m, nach, dauer: .5 + i * .1, hoch: 1.9, still: true, dann() { spritzer(h.m.position, 9); ton.stern(i); F.ring(h.m.position, { farbe: "#d0f4ff", von: .2, bis: 1, dauer: .5 }); } }); });
  }
  // ---------- Strecke 4: Wellen zum Springen, Frösche spucken auf Spuren ----------
  function welle(ab, s, rollt = 6) {
    const m = welleNetz(), yaw = K.wegYaw(ab, s); K.setze(ab, m, s + rollt, 0); const h = X.sperre({ ab, s }, [0, -1, 1], { art: "niedrig", hoehe: .4, tiefe: .5, typ: "pfuetze", mesh: m });
    const w = { h, m, ab, s, rollt, yaw, da: 1, nass: true }; wellen.push(w); return w;
  }
  function welleBild(w, dt, t) {
    const vor = weit({ nr: w.ab.nr, s: w.s }); if (vor < -6 || w.h.mesh.visible === false) { w.m.visible = false; return; }
    const s = w.s + w.rollt * klemm(vor / 24), [px, pz] = K.punkt(w.ab, s, 0); w.da = min(1, w.da + dt * 2.6); w.m.position.set(px, LK.wegHoehe(pz) + .02, pz); w.m.rotation.y = w.yaw; w.m.scale.set(.35 + .65 * w.da + sin(t * 3) * .015, w.da * (1 + sin(t * 7 + w.s) * .09), .9 + sin(t * 5) * .06);
    if (vor > 0 && vor < 26) { const [a, c] = K.punkt(w.ab, s - .4, (Math.random() - .5) * 5); v.set(a, LK.wegHoehe(c) + .5, c); F.spur("w3welle", "tropfen", v, dt, 14, { farbe: NASS, kraft: .6 }); }
  }
  function strahl(ab, s, zwei) {
    const frei = spurZufall(), alle = [-1, 0, 1].filter((x) => x !== frei), nass = zwei ? alle : [alle[floor(K.zufall() * 2)]], seite0 = nass.includes(1) && !nass.includes(-1) ? 1 : nass.includes(-1) ? -1 : K.zufall() < .5 ? -1 : 1;
    const h = X.sperre({ ab, s }, nass, { art: "strahl", hoehe: 9, tiefe: .45, typ: "pfuetze" }), teile = nass.map((sp, i) => {
      const seite = sp || (zwei ? -nass[1 - i] : seite0), x0 = seite * (H + .5), x1 = sp * SPUR, f = frosch(), a = new T.Mesh(bogenForm(), streifen("wasser").m), p = new T.Mesh(X.form("w3-pfuetze", (b) => pfuetzeForm(b).geo()), M.licht); a.renderOrder = 4;
      K.setze(ab, f, s, x0, 0, seite * PI / 2); f.scale.setScalar(1.25); K.setze(ab, a, s, x0 - seite * .4, .15, seite > 0 ? PI : 0); K.setze(ab, p, s, x1, .05); a.visible = false; return { f, a, p, len: abs(x1 - x0) - .4, x1 }; });
    strahlen.push({ h, ab, s, nass, teile, da: 0, zu: nass }); for (let i = 0; i < 4; i++) K.stern(ab, s - 2 + i * 1.4, frei);
  }
  function strahlBild(o, dt, t) {
    const vor = weit({ nr: o.ab.nr, s: o.s }), an = vor < 27 && vor > -5; o.da = max(0, min(1, o.da + (an ? dt * 3.2 : -dt * 4)));
    o.teile.forEach((d, i) => { const pul = sin(t * 12 + i * 2); d.a.visible = o.da > .02; d.a.scale.set(max(.01, d.len * o.da), .5 + .5 * o.da + pul * .03, 1 + pul * .12); d.p.scale.setScalar(.45 + .55 * o.da + pul * .03 * o.da); d.f.scale.set(1.25 * (1 - .07 * pul * o.da), 1.25 * (1 + .09 * pul * o.da), 1.25);
      if (an && o.da > .9) { const [a, c] = K.punkt(o.ab, o.s, d.x1); v.set(a, LK.wegHoehe(c) + .15, c); F.spur("w3st" + i, "tropfen", v, dt, 20, { farbe: NASS, kraft: .8 }); } });
  }
  function nassWerden(was) { X.fehler(); hierBei(); spritzer(q, 26, 1.3); F.ring(hierBei(.08), { farbe: "#a8e8ff", von: .3, bis: 2, dauer: .5 }); const zuviel = Z.fehler === X.an.ziel + 1; if (Z.fehler <= X.an.ziel || zuviel) K.meldung(zuviel ? "Pitschnass!" : "Nass geworden!", zuviel ? "Lauf trotzdem weiter ins Ziel" : was); }

  // ---------- Das Boot ----------
  const KANONE = new T.Vector3(0, 1.7, -.4);
  function bootHolen() { boss ||= X.bauBoss(); X.gruppe.add(boss.gruppe); boss.gruppe.visible = true; boss.gruppe.userData.neu = null; Object.assign(B, { an: true, abst: 20, soll: 15, x: 0, zx: 0, warte: 2.2, wurf: 0, dreh: 0, benommen: 0, runde: 0, welle: 0, phase: "angriff", zeit: 0, ziel: 0, rast: 0, treff: 0, hat: null, ring: null, sagte: false, luecke: 0, platz: false, schub: 0 }); }
  const muendung = (ziel) => { if (boss.duese) return boss.duese.getWorldPosition(ziel); return ziel.copy(KANONE).applyQuaternion(boss.gruppe.quaternion).add(boss.gruppe.position); };
  const gerade = (ab = X.abschnitt()) => ab && S.s > 3 && ab.L - S.s > B.abst + 2;
  // Ein Geschoss fliegt aus der Kanone auf jede Spur, dort steht danach eine Fontäne oder ein Fass
  function werfen(spuren, o, was) {
    muendung(q); for (const sp of spuren) {
      const r = X.marke(was === "tonne" ? "rot" : "blau"), m = was === "tonne" ? tonne() : fontaene(); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR); const nach = m.position.clone(); m.position.copy(q); X.warnstreifen(o, sp);
      if (was === "tonne") X.flug({ m, nach, dauer: .6, hoch: 2, ring: r });
      else { m.scale.setScalar(.42); X.flug({ m, nach, dauer: .55, hoch: 1.9, ring: r, still: true, dann() { m.userData.auf = .001; B.saeulen.push(m); spritzer(nach, 16, 1.3); F.ring(nach, { farbe: "#a8e8ff", von: .3, bis: 1.9, dauer: .45 }); ton.schritt(1); } }); }
    }
    const h = X.sperre(o, spuren, was === "tonne" ? { art: "fass", hoehe: 9, tiefe: .55 } : { art: "block", tiefe: .55, grund: "Platsch, Wasser! Wechsel die Spur." }); if (was === "tonne") faesser.push({ h, ab: o.ab, s: o.s, nass: spuren });   // ein Fass lässt stolpern, es kostet keinen Ballon
    spritzer(q, 8, 1.2); ton.spur(); B.wurf = .45;
  }
  const waehlen = (zwei, sanft) => { const hier = X.spur(); if (zwei) { const frei = max(-1, min(1, B.luecke + (Math.random() < .5 ? -1 : 1))); B.luecke = frei; return [-1, 0, 1].filter((x) => x !== frei); } const s = Math.random() < (sanft ? .3 : .75) ? hier : floor(Math.random() * 3) - 1; B.luecke = s !== hier ? hier : hier ? 0 : Math.random() < .5 ? -1 : 1; return [s]; };
  const stoerer = (o, n = 2) => { for (let i = 0; i < n; i++) K.stern(o.ab, o.s + 1.5 + i * 1.4, B.luecke); };

  // Strecke 5: das Boot fährt voraus und verliert Fässer, jeder saubere Ausweicher bringt einen näher heran
  function rennen(dt) {
    if (X.fertig) { B.soll = 1.2; B.zx = S.x > 0 ? -2.6 : 2.6; return; } B.soll = max(11.5, min(17, B.soll - dt * .17)); if ((B.warte -= dt) > 0) return;
    const o = X.landeplatz(B.abst + 4); if (!o || o.ab.nr >= Z.zielNr || o.ab.nr !== S.idx || o.s < 15 || K.hindernisse.some((h) => h.nr === o.ab.nr && abs(h.s - o.s) < 11)) return; const knapp = Z.fehler >= X.an.ziel || Z.ballons < 2, zwei = !knapp && S.idx >= 3 && Math.random() < .4; werfen(waehlen(zwei, knapp), o, "tonne"); stoerer(o); B.zx = (Math.random() - .5) * 2.8; B.warte = (knapp ? 2.6 : 1.9) + Math.random() * .6;
  }
  // Endkampf: Angriffe, dann ein Ring, dann mit der eigenen Spur zielen
  const RUNDEN = [{ folge: ["s", "w", "s"], pause: 1.2, rast: 1.7 }, { folge: ["s", "w", "ss", "s"], pause: 1.05, rast: 1.35 }, { folge: ["ss", "w", "s", "w", "ss"], pause: .95, rast: 1.1 }];
  function kampf(dt) {
    const r = RUNDEN[min(2, B.runde)]; B.zeit += dt; if ((B.warte -= dt) > 0) return;
    if (B.phase === "angriff") {
      if (B.welle >= r.folge.length) { ringLegen(); return; }
      const o = X.landeplatz(max(13.5, B.abst + 1)); if (!o) return; const art = r.folge[B.welle++];
      if (art === "w") { const w = welle(o.ab, o.s, 3.2); w.da = .05; w.m.visible = true; K.stern(o.ab, o.s, X.spur(), 2.1); spritzer(boss.gruppe.position, 14, 1.3); ton.schubs(); B.wurf = .45; B.warte = r.pause + .15; }
      else { const knapp = Z.ballons < 2; werfen(waehlen(art === "ss" && !knapp, knapp), o, "wasser"); stoerer(o); B.warte = r.pause + (knapp ? .5 : 0); }
      B.zx = (floor(Math.random() * 3) - 1) * 1.1;
    } else if (B.phase === "ring") { if (B.ring && B.ring.nr < S.idx) daneben(); }
    else zielen(dt, r);
  }
  function ringLegen() {
    const o = X.landeplatz(15); if (!o) return; const hier = X.spur(), sp = !B.sagte || B.nochmal ? hier : hier ? 0 : Math.random() < .5 ? -1 : 1, m = ringNetz(), r = X.marke("gold"); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR, .5); const nach = m.position.clone(); m.position.copy(boss.gruppe.position).y += 1.6;
    const f = X.flug({ m, nach, dauer: .6, hoch: 1.9, still: true }); B.phase = "ring"; B.zx = (sp || (Math.random() < .5 ? -1 : 1)) * -SPUR; ton.ring();
    B.ring = X.ding({ nr: o.ab.nr, s: o.s, spur: sp, mesh: m, bis: 9, weite: 1, nimm() {
      r.visible = false; f.t = 1; f.nach = m.position.clone(); X.gruppe.attach(m); B.hat = m; B.ring = null; B.phase = "zielen"; B.zeit = B.treff = 0; B.rast = .5; B.ziel = X.spur() ? 0 : 1; ton.booster(); K.freude(.6); K.funkeln(m.position, "#ffb04a", 12); K.meldung("Ring geholt!", "Lauf jetzt hinter das Boot"); return true; },
      verpasst() { r.visible = false; daneben(); }, bild(d, dt, t) { r.scale.setScalar(1.3 + sin(t * 9) * .12); if (f.t >= 1 && !B.hat) { m.position.y = nach.y + sin(t * 4) * .1; m.rotation.y += dt * 2; } } });
    B.sagte = true; B.nochmal = false;
  }
  function daneben() { if (B.phase !== "ring") return; if (B.ring) { B.ring.weg = true; B.ring.mesh.visible = false; } B.ring = null; B.phase = "angriff"; B.nochmal = true; B.welle = RUNDEN[min(2, B.runde)].folge.length; B.warte = .5; K.meldung("Daneben!", "Gleich kommt noch ein Ring"); }
  function zielen(dt, r) {                                // das Boot wechselt die Spur, bleibt kurz stehen und wird nach sieben Sekunden müde
    if (!gerade()) { B.treff = 0; return; } B.ziehzeit = (B.ziehzeit || 0) + dt; const hier = X.spur();
    if (B.ziehzeit > 7) B.ziel = hier; else if ((B.rast -= dt) < 0) { const wahl = [-1, 0, 1].filter((x) => abs(x - B.ziel) === 1); B.ziel = wahl[floor(Math.random() * wahl.length)]; B.rast = r.rast; }
    B.zx = B.ziel * SPUR; const gut = abs(B.x - S.x) < .5 && abs(B.x - B.ziel * SPUR) < .5; B.treff = gut ? B.treff + dt : 0; if (B.treff > .14) abwurf();
  }
  function abwurf() {
    const m = B.hat; B.hat = null; B.phase = "flug"; B.ziehzeit = 0; B.warte = 99; ton.abflug(); K.freude(.6); F.stups(.5); m.scale.setScalar(1);
    X.flug({ m, ziel: (z) => z.copy(boss.gruppe.position).setY(boss.gruppe.position.y + 1.6), dauer: .55, hoch: 1.5, still: true, ende: true, dann: treffer });
  }
  function treffer() {
    const n = ++Z.wert, p = boss.gruppe.position; if (boss.faengt) boss.faengt(n); else { B.ringe[n - 1].visible = true; B.ringe[n - 1].userData.neu = 1; } B.dreh = 1; B.benommen = 2.1; B.runde++; B.welle = 0; B.phase = "angriff"; B.warte = 2.5; B.abst = max(9, B.abst - 3); ton.knall(); K.wackeln(.3); if (navigator.vibrate) navigator.vibrate(60);
    q.copy(p); q.y += 1.5; F.stoss("strahl", q, { farbe: ["#ffd0a0", "#ffffff"], zahl: 10, kraft: 1.4 }); F.stoss("stern", q, { farbe: ["#ff9a2e", "#ffd23c", "#ffffff"], zahl: 14, kraft: 1.4, gross: 1.3 }); spritzer(q, 18, 1.6); F.ring({ x: p.x, y: p.y + .1, z: p.z }, { farbe: "#ffb45a", von: .6, bis: 4.5, dauer: .6 }); F.ruck(n >= 3 ? .75 : .5); F.zeitlupe(.35, .3);
    if (n >= 3) { B.soll = 8.5; B.zx = 0; X.sieg("Gefangen!", "Kapitän Biber lacht mit"); } else K.meldung(n === 1 ? "Treffer!" : "Noch einer!", n === 1 ? "Noch zwei Ringe" : "Jetzt wird er flink");
  }
  function ringeAmBoot() {
    if (B.ringe) return; const lage = boss.ringe || [[1.5, 1], [1.85, .92], [2.2, .84]]; B.ringe = lage.map(([y, r]) => { const m = ringNetz(); m.position.y = y; m.scale.setScalar(r / .55); m.userData.r = r / .55; boss.gruppe.add(m); return m; });
  }
  let zielMarke = null;
  function bootBild(dt, t) {
    B.abst += (B.soll - B.abst) * e(dt, X.fertig ? 2.4 : 1.2); const lenk = B.zx - B.x; B.x += lenk * e(dt, B.phase === "zielen" ? 6 : 2.8); B.wurf = max(0, B.wurf - dt); B.dreh = max(0, B.dreh - dt / 1.2); B.benommen = max(0, B.benommen - dt);
    const o = X.vorn(boss.gruppe, B.abst, B.x, dt); if (!o) return; const g = boss.gruppe; g.rotation.z = -lenk * .05; g.position.y += abs(sin(t * 11)) * .015;
    const greift = X.an.kampf ? B.phase === "angriff" && B.welle < RUNDEN[min(2, B.runde)].folge.length : true, holt = !X.fertig && greift && B.wurf <= 0 && B.benommen <= 0 ? weich(1 - max(0, B.warte) / .5) : 0;
    if (B.dreh > 0) boss.haltung("treffer", t, 1 - B.dreh); else if (X.fertig) boss.haltung(X.an.kampf ? "sieg" : "benommen", t, 1); else if (B.benommen > 0) boss.haltung("benommen", t, 1); else if (B.wurf > 0) boss.haltung("wirft", t, 1 - B.wurf / .45); else if (holt > .05) boss.haltung("holt", t, holt); else boss.haltung("fahrt", t, 1);
    for (const s of [-1, 1]) { v.set(s * .9, .15, 1.1).applyQuaternion(g.quaternion).add(g.position); F.spur("w3gischt" + s, "tropfen", v, dt, 12, { farbe: NASS, kraft: .7, richtung: { x: 0, y: 1.4, z: 0 } }); }
    if (!X.an.kampf) return;
    if (B.benommen > 0 || G3()) { const w = t * 7; v.set(cos(w) * .7, 2.9, sin(w) * .7).add(g.position); F.spur("w3dusel", "stern", v, dt, 16, { farbe: "#ffe05a", tempo: [0, .2], gross: .7 }); }
    if (B.ringe) B.ringe.forEach((m, i) => { if (!m.visible) return; const n = m.userData.neu = max(0, (m.userData.neu || 0) - dt * 1.8); m.scale.setScalar(m.userData.r * (1 + n * .5 * abs(cos(n * 9)))); m.rotation.set(sin(t * 5 + i) * .05, t * .4 + i, cos(t * 4 + i) * .05); });
    if (B.hat) { const p = K.spieler.gruppe.position, k = e(dt, 16); v.set(p.x, p.y + max(2.75, X.scheitel + .3) + sin(t * 5) * .08, p.z); B.hat.position.lerp(v, k); B.hat.rotation.set(.25, B.hat.rotation.y + dt * 5, 0); }
    for (let i = B.saeulen.length - 1; i >= 0; i--) { const m = B.saeulen[i]; if (!m.parent) { B.saeulen.splice(i, 1); continue; } const a = m.userData.auf = min(1, m.userData.auf + dt * 4), u = a < 1 ? .42 + .58 * (1 + 1.6 * (a - 1) ** 3 + .6 * (a - 1) ** 2) : 1; m.scale.set(u * (1 + sin(t * 9 + i) * .03), u * (1 + sin(t * 11 + i) * .06), u * (1 - sin(t * 9 + i) * .03)); m.rotation.y += dt * 3; }
    // Zielspur auf dem Boden: zeigt, in welcher Spur das Boot gerade fährt
    if (!zielMarke) { const s = streifen("ziel"); zielMarke = new T.Group(); const a = new T.Mesh(zielForm(), s.m), b = X.MW && X.MW.zielmarke ? new T.Mesh(X.MW.zielmarke, W.dingFarbe) : X.marke("gold"); a.renderOrder = 2; a.position.y = .02; b.position.set(0, .05, -2.6); b.scale.setScalar(1.5); zielMarke.add(a, b); }
    const zeigt = B.phase === "zielen" && gerade(); if (zeigt && !zielMarke.parent) X.gruppe.add(zielMarke); zielMarke.visible = zeigt; if (zeigt) {
      const ab = X.abschnitt(), m = S.s + B.abst - 5.8, [x, z] = K.punkt(ab, m, B.x), [, z0] = K.punkt(ab, m - 4.5, 0), [, z1] = K.punkt(ab, m + 4.5, 0), s = streifen("ziel"); zielMarke.position.set(x, LK.wegHoehe(z) + .09, z); zielMarke.rotation.set(0, K.wegYaw(ab, S.s), 0); zielMarke.children[0].rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / 9); s.t.offset.y -= dt * 2.2; s.m.opacity = .8 + .2 * sin(t * 12); }
  }
  const G3 = () => X.an && X.an.kampf && Z.wert >= 3;

  const nr = () => X.an && X.an.id;
  return {
    beginnen(an) {
      wellen = []; strahlen = []; faesser = []; baden = null; teich = null; laufzeit = 0; B.an = false; B.saeulen = [];
      if (an.id === "w3-5" || an.kampf) { bootHolen(); if (boss.faengt) boss.faengt(0); else if (an.kampf) ringeAmBoot(); if (B.ringe) for (const m of B.ringe) m.visible = false; } if (an.kampf) { B.soll = 12.5; B.warte = 2.4; } else B.warte = 3.4;
    },
    bauen(typ, ab, s, setze) {
      if (typ === "fisch") { fisch(ab, s, spurZufall()); return true; }
      if (typ === "welle") { welle(ab, s); const sp = spurZufall(); for (let i = -1; i <= 1; i++) K.stern(ab, s + i * 1.5, sp, i ? 1.7 : 2.1); return true; }
      if (typ === "strahl") { strahl(ab, s, ab.nr > 1 && K.zufall() < .7); return true; }
      if (nr() === "w3-5" && ab.nr && ab.nr % 2 === 0) return true;   // jeder zweite Abschnitt gehört allein den Fässern, sonst fehlt in kurzen Abschnitten der Platz zum Landen
      if (/w3-[1235]$/.test(nr())) { K.hindernis(ab, s, (m, bei, x, hoch, ...rest) => { X.dinge.push({ art: "modell", nr: ab.nr, s: bei, mesh: m }); return setze(m, bei, x, hoch, ...rest); }, typ, true); return true; }   // ohne Törtchen, sonst verdecken sie die Fundstücke oder stehen in einem Fass
    },
    dazu(typ, ab, s) {
      const id = nr();
      if (id === "w3-1") {
        if (typ === "pfuetze") rose(ab, s, spurZufall(), true); const sp = spurZufall(); if (ende(ab, s + 6)) rose(ab, s + 6, sp); if (K.zufall() < .3 && ende(ab, s + 9.4)) rose(ab, s + 9.4, sp ? 0 : K.zufall() < .5 ? -1 : 1);
      } else if (id === "w3-2") { if (typ === "pfuetze" || typ === "balken") fisch(ab, s, spurZufall()); else if (typ === "kloetze" && ende(ab, s + 7.5)) fisch(ab, s + 7.5, spurZufall()); }
      else if (id === "w3-3" && ende(ab, s + 6.5) && K.zufall() < .8) kueken(ab, s + 6.5, spurZufall());
    },
    buehne(ab, setze) {
      const bo = X.MO.bogen; if (bo) { const g = new T.Group(), m = new T.Mesh(bo, W.dingFarbe); m.scale.set(1.12, 1.18, 1.12); g.add(m); setze(g, 27, 0); }
      for (let s = 15; s < ab.L - 10; s += 13.2) { const g = new T.Group(), [, z0] = K.punkt(ab, s - 4.4, 0), [, z1] = K.punkt(ab, s + 4.4, 0), m = new T.Mesh(X.form("w3-bojen", (b) => bojenForm(b).geo()), M.matt); m.receiveShadow = true; m.rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / 8.8); g.add(m); setze(g, s, 0); }
    },
    schritt(dt) {
      laufzeit += dt; wellen = wellen.filter((w) => w.ab.nr >= S.idx - 1); strahlen = strahlen.filter((o) => o.ab.nr >= S.idx - 1); for (const o of [...wellen, ...strahlen]) if (o.h.getroffen) o.gez = true;
      if (nr() === "w3-3") { if (!baden) teichStellen(); if (X.fertig && !baden && teich) badenGehen(); }
      if (!B.an) return; if (X.an.kampf) { if (!X.fertig) kampf(dt); } else rennen(dt);
    },
    bild(dt, t, laeuft) {
      if (strahlen.length) streifen("wasser").t.offset.x -= dt * 2.4; for (const w of wellen) welleBild(w, dt, t); for (const o of strahlen) strahlBild(o, dt, t);
      if (baden && teich) baden.forEach((m, i) => { m.rotation.y += dt * (1 + i * .2); m.rotation.z = sin(t * 5 + i) * .08; });
      if (B.an) bootBild(dt, t);
    },
    gestolpert() {
      const w = wellen.find((o) => o.h.getroffen && !o.gez), s = strahlen.find((o) => o.h.getroffen && !o.gez); if (w) w.gez = true; if (s) s.gez = true;
      if (nr() === "w3-4") { if (w) nassWerden("Spring über die Wellen"); else if (s) nassWerden(`Trocken bleibst du bei den ${X.gut || "Törtchen"}`); } else if (w) { hierBei(); spritzer(q, 20, 1.2); }
      if (nr() === "w3-5") { B.soll = min(17, B.soll + 1.5); const f = faesser.find((o) => o.h.getroffen && !o.gez); if (f) { f.gez = true; ton.knall(); hierBei(); F.stoss("stern", q, { farbe: ["#ffb45a", "#ffffff"], zahl: 10, kraft: 1.2 }); if (Z.fehler <= X.an.ziel) K.meldung("Rums, ein Fass!", "Wechsel rechtzeitig die Spur"); } }
    },
    absturz() { if (B.an) { if (X.an.kampf) { hierBei(); spritzer(q, 24, 1.3); } else B.soll = min(17, B.soll + 1.5); } },
    anzeige(weitText) {
      const id = nr(); if (id === "w3-4") return [Z.fehler > X.an.ziel ? `${Z.fehler}×` : `${Z.fehler}/${X.an.ziel}`, `nass · ${weitText}`];
      if (X.an.kampf) return [`${Z.wert}/3`, B.phase === "ring" ? "Treffer · Ring holen" : B.phase === "zielen" ? "Treffer · hinters Boot" : "Treffer"];
    },
    hilfe() {
      if (X.an.kampf && B.phase === "zielen") return { spur: B.ziel, zu: [] };
      const zu = []; for (const o of [...strahlen, ...faesser]) { const v0 = weit({ nr: o.ab.nr, s: o.s }); if (o.ab.nr === S.idx && v0 > -.6 && v0 < 12 && o.h.wuerfel !== 2) zu.push(...o.nass); } return { zu };
    },
    aufraeumen() {
      if (boss) { if (boss.faengt) boss.faengt(0); X.gruppe.remove(boss.gruppe); } if (B.hat && B.hat.parent) B.hat.parent.remove(B.hat); B.hat = null; B.an = false; if (zielMarke) X.gruppe.remove(zielMarke); if (baden) for (const m of baden) if (m.parent) m.parent.remove(m); baden = null; teich = null; wellen = []; strahlen = []; faesser = []; B.saeulen = [];
    },
  };
}

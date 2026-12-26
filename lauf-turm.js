// Sonderphase „Tortenturm“: Gartenfest am Abend. Kuchenböden schwingen über dem Tisch hin und her, ein Tipp lässt sie fallen.
// Was übersteht, wird abgeschnitten. Genau getroffene Böden bleiben ganz, und der nächste wird wieder etwas breiter.
// Den Rahmen (Zeit, Blende, Anzeige, Licht) stellt lauf.js, Abschnitt „Zusatzlevel“.
export function turm(K) {
  const { THREE: T, W, handy, kamera, zufall } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const HOCH = .36, KANTE = 1.5, GENAU = .11, WEIT = 2.1, ZIELE = [12, 16], FUSS = 1.17;   // Maße in m, FUSS = Oberkante der Tortenplatte
  const SORTEN = [["#d98a4e", "#f6c684", "#ff7f9e", "#ffc0cc"], ["#e8b060", "#ffe0a0", "#fff0d8", "#ffffff"], ["#7a4436", "#a8664a", "#8fdcc0", "#d4f8e4"], ["#e8b060", "#ffe0a0", "#8a78e0", "#c8bcff"], ["#7a4436", "#a8664a", "#ffc24a", "#ffeaa0"], ["#d98a4e", "#f6c684", "#6cb8f0", "#bfe4ff"]];
  const BUNT = [["#f2604e", "#ffb09a"], ["#ffb93e", "#fff0b0"], ["#4a9fe0", "#b0e4fc"], ["#f07ab0", "#ffc4dc"], ["#8a74e0", "#ccc0fc"], ["#4fb79e", "#b4ecd0"]];
  const gruppe = new T.Group(), saeule = new T.Group(); saeule.rotation.y = -Math.PI / 4; saeule.position.y = FUSS;   // Ecke nach vorn: beide Laufrichtungen sind zu sehen
  gruppe.visible = false; gruppe.add(saeule);
  const Z = { schicht: null, turm: [], stuecke: [], serie: 0, pech: 0, nr: 0, kamH: 0, schlussT: -1, wippe: 0, wippeV: 0, vor: 0, deko: null };
  const KASTEN = new T.BoxGeometry(1, 1, 1), KLOTZ = new T.MeshBasicMaterial();
  const v = new T.Vector3(), blickAuf = new T.Vector3(), ballons = [];

  // Ein Boden: Teig, Guss mit Nasen an den beiden sichtbaren Seiten, Sahneperlen am Rand. Ursprung unten in der Mitte.
  const streu = (n) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
  function boden(b, t, nr) {
    const [teig, teigO, guss, gussO] = SORTEN[nr % SORTEN.length], o = new Bau();
    o.add(rbox(b, .27, t, .05, 1), teig, { y: .135, oben: teigO, art: 4, ao: .3 }).add(rbox(b + .05, .13, t + .05, .06), guss, { y: .295, oben: gussO, ao: .08 });
    for (const [lang, seite] of [[t, 0], [b, 1]]) {
      const n = Math.max(1, Math.round(lang / .17));
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n * lang - lang / 2, l = .05 + .11 * streu(nr * 9 + i + seite * 40), q = seite ? [u, t / 2 + .008] : [b / 2 + .008, u];
        o.add(new T.SphereGeometry(1, 6, 5), guss, { x: q[0], y: .25 - l * .3, z: q[1], sx: seite ? .062 : .034, sy: l, sz: seite ? .034 : .062, oben: gussO, ao: 0 });
        o.add(new T.SphereGeometry(.036, 5, 4), gussO, { x: q[0], y: .03, z: q[1], ao: 0 });
      }
    }
    const m = o.netz(M.glanz, false), s = new T.Mesh(KASTEN, KLOTZ); s.scale.set(b, .36, t); s.position.y = .18; s.castShadow = true; s.layers.set(1); m.add(s); return m;   // Schatten wirft nur ein einfacher Kasten (Ebene 1)
  }
  // Schatten: die unteren Böden wirft zusammen ein einziger hoher Kasten, sonst kostet jeder Boden einen Aufruf mehr
  function schattenSaeule() {
    const i = Z.turm.length - 4; if (i < 1) return;
    const h = (i + 1) * HOCH, s = Z.turm[i].m.children[0]; s.scale.y = h; s.position.y = HOCH - h / 2; Z.turm[i - 1].m.children[0].visible = false;
  }
  const weg = (m) => { m.removeFromParent(); m.geometry.dispose(); };

  function bauen() {
    const b = new Bau(), gl = new Bau(), px = handy ? 3.1 : 6, pz = -4.2, ph = 3.3;
    gruppe.add(SO.aussicht(new T.CylinderGeometry(70, 70, 150, 40, 1, true, Math.PI * .5, Math.PI).translate(0, 40, 0), { ...SO.AUSSICHT.abend, ort: [.2, .2] }));
    gruppe.add(new Bau().add(new T.PlaneGeometry(120, 120, 50, 50).rotateX(-Math.PI / 2), "#5c9a5c", { ao: 0, fn: (f, o) => { const w = Math.max(0, Math.min(1, (-o.z - 5) / 30)); f.lerp(new T.Color("#c8c868"), (.5 + .5 * Math.sin(o.x * .8 + Math.sin(o.z * .6) * 1.7)) * .45 + w * .4); } }).netz(M.matt, false));
    for (let i = 0; i < 21; i++) { const x = -11 + i * 1.1, s = Math.sin(i * 2.7) * .5 + .5; b.add(SO.busch(.95, i * 1.7, 2, .15), "#2f6f62", { x, y: .7 + s * .12, z: -9 + s * .3, sy: 1 + s * .14, oben: s > .5 ? "#c4c868" : "#9cbc70", ao: .45 }); }
    for (const [x, z, s, u, o] of [[4.4, -12, 1.6, "#b8506e", "#ffb0a4"], [-5.2, -12.5, 1.9, "#3f7a62", "#d0c864"], [9, -15, 2, "#c0647e", "#ffc4b4"], [-10.5, -15, 1.9, "#4f7a5c", "#d8cc70"]]) SO.baum(b, x, z, s, u, o, "#8a5a6a", x);
    // Tisch mit Bogendecke und Tortenplatte
    b.add(rzyl(1.46, 1.46, .07, .03, 40), "#fff0e2", { y: .9, ao: 0 });
    { const g = new T.CylinderGeometry(1.47, 1.56, .8, 96, 6, true), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = Math.atan2(z, x), t = (.4 - p.getY(i)) / .8, k = 1 + .035 * t * Math.sin(w * 16); p.setXYZ(i, x * k, p.getY(i) - t * .05 * Math.abs(Math.sin(w * 8)), z * k); } g.computeVertexNormals();
      b.add(g, "#e0647e", { art: 3, y: .5, oben: "#ffb4b4", ao: .3, fn: (f, o) => { const t = (.92 - o.y) / .8, w = Math.atan2(o.z, o.x); if (t > .8 || Math.sin(w * 16) > .55) f.lerp(new T.Color("#fff0dc"), .8); } }); }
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
    const n1 = b.netz(M.matt), n2 = gl.netz(M.glanz); gruppe.add(n1, n2);
    const frei = (x, z) => Math.hypot(x, z) < 1.7;
    gruppe.add(SO.gras((handy ? 1000 : 2000) * (W.weihnachten ? .7 : 1) | 0, [handy ? -5 : -9, handy ? 5 : 9, -8.6, 3], { unten: "#3f7f58", oben: "#d8d868", hoch: .27, halme: 7, frei }));
    gruppe.add(SO.blumen(handy ? 120 : 240, [handy ? -4.6 : -8, handy ? 4.6 : 8, -8.4, 2], undefined, { hoch: .24, gross: .062, frei }));
    // Luftballons in jeder Höhe: der Turm wächst an ihnen vorbei
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, y = 3.6 + i * 1.05, [f, o] = BUNT[i % 6], t = new Bau(), k = new T.Group();
      t.add(kugel(.36, 18, 14), f, { sy: 1.18, oben: o, ao: .15 }).add(new T.ConeGeometry(.06, .08, 8), f, { y: -.45, ao: 0 }).add(SO.rohr([[0, -.46, 0], [.06, -.9, 0], [-.05, -1.4, 0], [.03, -1.9, 0]], .008, 14, 3), "#fff0e0", { ao: 0 });
      k.add(t.netz(M.glanz, false)); k.position.set(s * (handy ? 1.7 + (i % 3) * .5 : 2.6 + (i % 3) * 1.4), y, -2.6 - (i % 4) * .9); k.userData = { y, ph: i * 1.9 }; gruppe.add(k); ballons.push(k);
    }
    const sw = SO.schweben(30, 8, 9, 7, "#ffd08a", .035, .7); sw.position.set(0, 0, -2); gruppe.add(sw);
    if (W.weihnachten) { const t = W.weihnachtsbaum(); t.position.set(handy ? -2.5 : -4.6, 0, -6); gruppe.add(t); }
    // Krönung: Sahnetupfen, Kirschen und Kerzen, erscheint am Schluss auf dem obersten Boden
    const d = new Bau(), li = new Bau(), docht = [];
    for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2, x = Math.cos(w) * .27, z = Math.sin(w) * .27; d.add(rzyl(.085, .02, .11, .02, 10), "#fff2e2", { x, y: .05, z, oben: "#ffffff", ao: .1 }); if (i % 2) d.add(kugel(.05, 12, 9), "#e02848", { x, y: .13, z, oben: "#ff8a90", ao: .1 }); }
    for (const [x, z, i] of [[-.1, .06, 2], [.1, .06, 3], [0, -.1, 1]]) { d.add(rzyl(.028, .028, .3, .01, 10), BUNT[i][0], { x, y: .15, z, oben: BUNT[i][1], ao: 0 }); li.add(kugel(.03, 8, 8), "#ffb040", { x, y: .36, z, sy: 1.9, oben: "#fff0b0", ao: 0 }); docht.push([x, .37, z]); }
    Z.deko = new T.Group(); Z.deko.add(d.netz(M.glanz), li.netz(M.licht, false), SO.lichter(docht, ["#ffc060"], .11)); Z.deko.visible = false; saeule.add(Z.deko);
    gruppe.updateMatrixWorld(true);
  }

  const oben = () => Z.turm[Z.turm.length - 1] || { x: 0, z: 0, b: KANTE, t: KANTE };
  const hoehe = () => Z.turm.length * HOCH;
  function naechster() {
    const u = oben(), achse = Z.nr % 2 ? "z" : "x", plus = Z.pech ? .2 * Math.min(3, Z.pech) : Z.serie ? .1 : 0, b = Math.min(KANTE, Math.max(.5, u.b + plus)), t = Math.min(KANTE, Math.max(.5, u.t + plus));
    const m = boden(b, t, Z.nr); saeule.add(m);
    Z.schicht = { m, b, t, x: u.x, z: u.z, achse, ph: -Math.PI / 2, seite: Z.nr % 4 < 2 ? 1 : -1, tempo: Math.min(4.1, 2.2 + Z.turm.length * .085) / WEIT * .8 ** Math.min(2, Z.pech) };   // nach einem Fehlwurf breiter und langsamer, damit keine Pechsträhne entsteht
    Z.nr++; lage(Z.schicht);
  }
  function lage(s) { s[s.achse] = oben()[s.achse] + s.seite * Math.sin(s.ph) * WEIT; s.m.position.set(s.x, hoehe() + .3, s.z); }
  function abfall(b, t, nr, x, y, z, rx, rz) { const m = boden(Math.max(.06, b), Math.max(.06, t), nr); m.position.set(x, y, z); saeule.add(m); Z.stuecke.push({ m, v: new T.Vector3(rx * 1.3, .6, rz * 1.3), d: new T.Vector3(rz * 3.4, 0, -rx * 3.4), t: 0 }); }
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
        weg(s.m); s[g] = rest; s[a] = mitte; s.m = boden(s.b, s.t, nr); saeule.add(s.m);
        if (ueber > .03) abfall(a === "x" ? ueber : s.b, a === "z" ? ueber : s.t, nr, a === "x" ? aussen : s.x, y, a === "z" ? aussen : s.z, a === "x" ? r : 0, a === "z" ? r : 0);
      }
    }
    s.m.position.set(s.x, y + .3, s.z); s.fall = .3; s.fv = 0; s.druck = 0; s.perfekt = perfekt; Z.pech = 0; Z.turm.push(s); Z.pause = .16; schattenSaeule();
    K.R.turm = Math.max(K.R.turm || 0, Z.turm.length);
    v.set(s.x, y + .5, s.z); saeule.localToWorld(v);
    if (perfekt) {
      Z.serie++; const p = 80 + Math.min(5, Z.serie) * 10; K.lohn(p, 1); K.T.stern(Z.serie); K.zahl(`+${p}`, v, "#ffd23f"); K.funkeln(v, "#ffd23f", 8);
      if (Z.serie % 3 === 0) K.meldung(`${Z.serie}× genau!`, "Der Boden wächst wieder");
    } else { Z.serie = 0; K.lohn(50, 0); K.T.spur(); K.zahl("+50", v, "#ffffff"); Z.wippeV += r * (a === "x" ? .35 : -.35); }
  }

  return {
    id: "turm", name: "Tortenturm", zeichen: "🎂", dauer: 30, lied: 1, licht: "fest", gruppe, bauen, tippen,
    stimmung: { farbe: "#fff2e6", saett: 1.1, kontrast: 1.12, glanz: .45, licht: 1.8, himmel: .8 },
    ansage: "Das Gartenfest braucht eine Torte …", start: ["Tortenturm!", "Tipp, wenn der Boden genau über dem Turm ist"],
    tipp: handy ? "Tippen lässt den Boden fallen" : "Klick oder Leertaste lässt den Boden fallen",
    ziele: ZIELE, wert: () => Z.turm.length, zielText: (st) => `${ZIELE[st - 1]} Böden${st > 1 ? ": Riesentorte!" : " geschafft!"}`,
    zielOrt() { const u = oben(); v.set(u.x, hoehe() + .5, u.z); return saeule.localToWorld(v); },
    anzeige: () => `🎂 ${Z.turm.length} von ${K.ziel}${K.stufe >= ZIELE.length ? " ✓" : ""}`,
    taste(art) { if (art === "hoch" || art === "runter") tippen(); },
    beginnen() {
      for (const s of Z.turm) weg(s.m); for (const s of Z.stuecke) weg(s.m); if (Z.schicht) weg(Z.schicht.m);
      Object.assign(Z, { schicht: null, turm: [], stuecke: [], serie: 0, pech: 0, nr: 0, kamH: 0, schlussT: -1, wippe: 0, wippeV: 0, pause: 0, vor: 0 }); Z.deko.visible = false;
      naechster(); K.R.turm = K.R.turm || 0;
    },
    enden() { for (const s of Z.turm) weg(s.m); for (const s of Z.stuecke) weg(s.m); if (Z.schicht) weg(Z.schicht.m); Z.turm = []; Z.stuecke = []; Z.schicht = null; },
    schritt(dt, spielt) {
      Z.vor += dt; spielt = K.lenkt();
      if (Z.schicht) { Z.schicht.ph += dt * Z.schicht.tempo * (spielt ? 1 : .6); lage(Z.schicht); }
      else if (spielt && (Z.pause -= dt) <= 0) naechster();
      for (const s of Z.turm) if (s.fall > 0 || s.druck > 0) {   // fallen, dann kurz stauchen
        if (s.fall > 0) { s.fv += 26 * dt; s.fall -= s.fv * dt; if (s.fall <= 0) { s.fall = 0; s.druck = 1; K.T.ducken(); } s.m.position.y = Z.turm.indexOf(s) * HOCH + s.fall; }
        else { s.druck = Math.max(0, s.druck - dt * 4.5); const q = Math.sin(s.druck * Math.PI) * .16; s.m.scale.set(1 + q * .35, 1 - q, 1 + q * .35); }
      }
      for (const p of Z.stuecke) { p.t += dt; p.v.y -= 11 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.d.x * dt; p.m.rotation.z += p.d.z * dt; if (p.t > 2.2) weg(p.m); }
      Z.stuecke = Z.stuecke.filter(p => p.t <= 2.2);
      Z.wippeV += (-Z.wippe * 60 - Z.wippeV * 5) * dt; Z.wippe += Z.wippeV * dt;
      if (Z.schlussT >= 0) Z.schlussT += dt;
    },
    schluss(stufe) {
      if (Z.schicht) { weg(Z.schicht.m); Z.schicht = null; }
      const n = Z.turm.length, u = oben(); Z.schlussT = 0;
      Z.deko.visible = n > 0; Z.deko.position.set(u.x, hoehe() - .005, u.z); Z.deko.scale.setScalar(Math.min(1.3, Math.min(u.b, u.t) / .72));
      if (stufe) {
        K.T.rekord(); K.meldung(`${n} Böden: was für eine Torte!`, stufe > 1 ? "Beide Ziele geschafft" : `Ab ${ZIELE[1]} gibt es noch mehr Sterne`);
        v.set(u.x, hoehe() + .5, u.z); saeule.localToWorld(v); for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) K.funkeln(v, f, 8);
      } else { K.T.booster(); K.meldung(`${n} ${n === 1 ? "Boden" : "Böden"} gestapelt`, `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's`); }
      return 4;
    },
    bild(dt, t) {
      Z.kamH += (hoehe() - Z.kamH) * Math.min(1, dt * 3.5);
      saeule.rotation.z = Z.wippe * .05; saeule.rotation.x = Z.wippe * .03;
      for (const b of ballons) { b.position.y = b.userData.y + Math.sin(t * .6 + b.userData.ph) * .12; b.rotation.z = Math.sin(t * .8 + b.userData.ph) * .08; }
      // Die Figur steht vorn links am Tisch, schaut dem Turm nach und jubelt am Schluss
      const f = K.spieler, e = Z.schlussT < 0 ? 0 : 1 - (1 - Math.min(1, Z.schlussT / 1.5)) ** 3, jubel = Z.schlussT >= 0 || Z.serie >= 3;
      f.gruppe.position.set(-1.02 - .4 * e, jubel ? Math.abs(Math.sin(t * 8)) * .16 : 0, 1.75 - .25 * e); f.gruppe.rotation.set(0, e > .3 ? Math.PI - .35 : Math.PI + .9, 0); f.gruppe.scale.setScalar(1);
      K.haltung(jubel ? "jubel" : "steht", t);
      // Kamera: beim Stapeln dicht am obersten Boden, am Schluss zurück, bis der ganze Turm im Bild ist
      const hoch = kamera.aspect < .8, H = FUSS + Z.kamH, fov = Math.max(40, Math.min(68, 2 * Math.atan(1.85 / 6.9 / kamera.aspect) * 180 / Math.PI)), tan = Math.tan(fov * Math.PI / 360);
      const ganz = H + 1.3, weit = Math.max(ganz * .72 / tan, 2.5 / (tan * kamera.aspect)) + .8, mix = (a, b) => a + (b - a) * e;
      kamera.position.set(Math.sin(t * .35) * .1 * (1 - e), mix(H + 2.7, ganz * .6 + .7), mix(6.4, weit));
      blickAuf.set(0, mix(H - (hoch ? .15 : 0), ganz * .6), 0); K.wackeln(dt); kamera.lookAt(blickAuf);
      K.sichtfeld(fov, dt); this.hoch = mix(Math.max(0, H - 1.6), Math.max(0, H * .5 - 1)); this.weit = mix(5, Math.max(5, H * .75));
    },
    hoch: 0, weit: 5, stand: Z,
  };
}

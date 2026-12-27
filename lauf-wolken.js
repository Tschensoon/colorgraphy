// Sonderphase „Wolkenhüpfen“: Die Figur federt von selbst von Wolke zu Wolke nach oben, der Daumen lenkt sie nach links und rechts.
// Rosa Wolken schleudern weit hoch, graue lösen sich nach einem Hüpfer auf. Wer danebenspringt, wird von einer Wolke aufgefangen.
// Den Rahmen (Zeit, Blende, Anzeige, Licht) stellt lauf.js, Abschnitt „Zusatzlevel“.
import { sofort, modelle, vorladen } from "./studio-modell.js?v=1";
import { wolkenbild, KACHEL } from "./studio-wolken.js?v=1";

export function wolken(K) {
  const { THREE: T, W, handy, kamera, zufall, F } = K, SO = W.sonder, { M, Bau, kugel } = SO; vorladen("hoehe");
  const G = 17, HUEPF = 10.9, WEIT_HOCH = 16.4, RAND = 2.45, ZIELE = [45, 70], HALB = 3;   // m und m/s, HALB = halbe Bildbreite auf der Spielebene
  const gruppe = new T.Group(); gruppe.visible = false;
  const Z = { x: 0, y: 0, vy: 0, zx: 0, vx: 0, best: 0, start: 0, wolken: [], sterne: [], naechstY: 0, letztX: 0, letztTyp: "", kamY: 0, serie: 0, druck: 0, dreh: 0, blick: 0, boden: true, schluss: 0, gelandet: false, gelenkt: false };
  const v = new T.Vector3(), ballons = [], schiffe = [], C = (h) => new T.Color(h), WEISS = C("#ffffff"); let himmel, bogen, bruecke, WB, hinten, tritte, vorne, mond, planet, schwarm;
  // Wolkenarten: Kachel, Meter je Einheit, wie tief die Kartenmitte unter der Trittfläche liegt, vordere Bauschen (Breite, Tiefe)
  const ART = { weiss: { k: KACHEL.tritt, m: 1.24, ab: .33, art: 0, vb: .92, vy: .2 }, rosa: { k: KACHEL.rosa, m: 1.2, ab: .5, art: 1, vb: .98, vy: .24 }, grau: { k: KACHEL.grau, m: 1.42, ab: .33, art: 2, vb: 0, vy: 0 } };
  // Der Aufstieg führt durch gemalte Schichten: Morgen über dem Tal, goldrosa Abendhimmel, Sternenhimmel. Farben: Himmel, dann Schatten/Mitte/Licht der weißen und der fernen Wolken
  const SCHICHT = [
    { ab: 0, oben: "#1f7ee0", mitte: "#8ad4fa", hor: "#fff0c4", son: "#fff0b4", nah: "#58c07a", fern: "#c4ecd8", ws: "#7c9cf0", wm: "#e6f0ff", wl: "#ffffff", fs: "#6cb8f2", fm: "#98d2f8", fl: "#cdecfd", k: "#fff0c0" },
    { ab: 15, oben: "#2a68dc", mitte: "#86c4fc", hor: "#ffdca4", son: "#ffe6a0", nah: "#7ac0a8", fern: "#dce8d8", ws: "#8c98ec", wm: "#e2e6ff", wl: "#ffffff", fs: "#74aef2", fm: "#a4cdf8", fl: "#e4e6ec", k: "#ffe8ae" },
    { ab: 29, oben: "#6456d4", mitte: "#ff9cc4", hor: "#ffd48c", son: "#ffd890", nah: "#c88cc8", fern: "#ffc8b0", ws: "#9c7ae0", wm: "#f4d4f4", wl: "#fffaf0", fs: "#c284d4", fm: "#f0a0c4", fl: "#ffcba8", k: "#ffd890" },
    { ab: 44, oben: "#1c1a80", mitte: "#6a44cc", hor: "#ff94bc", son: "#ffc4a4", nah: "#8a64cc", fern: "#d08cd4", ws: "#6a5cd4", wm: "#ccc0ff", wl: "#ffffff", fs: "#4c3cac", fm: "#7c60d4", fl: "#c098f0", k: "#d8d0ff" },
    { ab: 64, oben: "#0c1060", mitte: "#3a34b4", hor: "#b070e0", son: "#e0c0ff", nah: "#5a4cc0", fern: "#8a70e0", ws: "#5a5cd0", wm: "#c0c8ff", wl: "#ffffff", fs: "#2c2c94", fm: "#4c4cc0", fl: "#8c90f0", k: "#c8e0ff" },
  ].map(s => Object.fromEntries(Object.entries(s).map(([k, w]) => [k, k === "ab" ? w : C(w)])));
  const LW = SO.LICHT.wolken, jetzt = Object.fromEntries(Object.keys(SCHICHT[0]).filter(k => k !== "ab").map(k => [k, C("#fff")]));
  function schicht(y) {
    let i = 0; while (i < SCHICHT.length - 2 && y > SCHICHT[i + 1].ab) i++; const A = SCHICHT[i], B = SCHICHT[i + 1], u = Math.max(0, Math.min(1, (y - A.ab) / (B.ab - A.ab))), t = u * u * (3 - 2 * u); for (const k in jetzt) jetzt[k].copy(A[k]).lerp(B[k], t);
    const H = himmel.material.uniforms, U = WB.U; for (const k of ["oben", "mitte", "hor", "son", "nah", "fern"]) H[k].value.copy(jetzt[k]); H.heb.value = -.2 - Math.min(.75, y / 60); H.gr.value = .036 * Math.max(0, 1 - y / 40); H.nacht.value = Math.max(0, Math.min(1.3, (y - 33) / 14));
    U.tief.value[0].copy(jetzt.ws); U.mittel.value[0].copy(jetzt.wm); U.licht.value[0].copy(jetzt.wl); U.tief.value[3].copy(jetzt.fs); U.mittel.value[3].copy(jetzt.fm); U.licht.value[3].copy(jetzt.fl); U.kante.value.copy(jetzt.k);
    LW.U.sHorizont = jetzt.hor; LW.U.sOben = jetzt.oben; LW.U.sMitte = jetzt.mitte; LW.U.sLicht = jetzt.son;
  }

  function bauen() {
    himmel = SO.aussicht(new T.SphereGeometry(80, 32, 20), { ...SO.AUSSICHT.morgen, ort: [.22, .3], heben: -.12, wolken: 0 }); himmel.frustumCulled = false; gruppe.add(himmel);
    WB = wolkenbild(T, W.stil, K.renderer); hinten = WB.karten(44, 1); tritte = WB.karten(18, 4); vorne = WB.karten(18, 6); for (const k of [hinten, tritte, vorne]) gruppe.add(k.netz); gruppe.add(hinten.netz);
    for (const [k, s, m, l] of [[1, "#d42c8c", "#ff78b8", "#ffeec0"], [2, "#4a5cac", "#8ea6dc", "#dcecff"]]) { WB.U.tief.value[k].set(s); WB.U.mittel.value[k].set(m); WB.U.licht.value[k].set(l); }
    for (let i = 0; i < 14; i++) Z.wolken.push({ an: false });
    for (let i = 0; i < 14; i++) { const m = W.sternFlug(); m.scale.setScalar(1.15); m.castShadow = false; m.visible = false; gruppe.add(m); Z.sterne.push({ m, an: false }); }
    // Reisende: Heißluftballons, zwei Luftschiffe, ein Vogelschwarm. Oben Mond und Ringplanet
    for (let i = 0; i < 2; i++) { const m = K.FW.heissluftballon(); m.traverse(o => { o.castShadow = false; }); m.scale.setScalar(.8); gruppe.add(m); ballons.push({ m, tief: 13 + i * 7, x: i ? 5 : -3.6, y0: [7, 25][i], ph: i * 3 }); }
    { const H = sofort(T, "hoehe"); for (const [y, tief, x, s, r] of [[15, 10, 2.2, .95, .35], [36, 14, -2.6, 1.15, Math.PI - .35]]) { const m = new T.Mesh(H["luftschiff~fern"] || H.luftschiff || new Bau().add(kugel(1, 16, 10), "#ff8a5a", { sx: 2 }).geo(), M.glanz); m.scale.setScalar(s); m.rotation.y = r; gruppe.add(m); schiffe.push({ m, y0: y, tief, x, r, ph: y }); }
      if (!H.luftschiff) modelle(T, "hoehe").then(h => { if (h.luftschiff) for (const s of schiffe) s.m.geometry = h["luftschiff~fern"]; if (h.vogel && !schwarm) schwarmBauen(h.vogel); }); else schwarmBauen(H.vogel); }
    { const b = new Bau().add(kugel(1, 30, 22), "#fff4d4", { ao: 0, fn: (f, o) => { let s = 0; for (const [a, c, r] of [[-.3, .35, .24], [.3, .1, .17], [-.1, -.35, .2], [.42, .55, .12], [-.6, -.1, .13], [.25, -.6, .13]]) s = Math.max(s, Math.min(1, Math.max(0, (r - Math.hypot(o.x - a, o.y - c)) / .06))); f.lerp(C("#e8bcd8"), s * .55).lerp(C("#9a80e4"), Math.max(0, Math.min(1, (o.x - o.y * .7 - .35) * 1.3)) * .75); } }); mond = new T.Mesh(b.geo(), M.licht); gruppe.add(mond);
      const p = new Bau().add(kugel(1, 28, 20), "#4ec8d8", { ao: 0, fn: (f, o) => { f.lerp(C("#ffb8a0"), .5 + .5 * Math.sin(o.y * 9 + Math.sin(o.x * 3) * .5)).lerp(C("#5a3cc0"), Math.max(0, Math.min(1, (o.x - o.y * .6 - .1) * 1.1)) * .8); } }).add(new T.TorusGeometry(1.65, .16, 5, 48), "#ffd890", { rx: 1.28, ry: 0, rz: .3, sz: 1, ao: 0, oben: "#ff9cc8" }).add(new T.TorusGeometry(1.98, .08, 5, 48), "#d0a0ff", { rx: 1.28, rz: .3, ao: 0 }); planet = new T.Mesh(p.geo(), M.licht); gruppe.add(planet); }
    bogen = K.FW.regenbogen(); bogen.visible = false; bogen.scale.setScalar(.28); gruppe.add(bogen); bruecke = K.FW.regenbogen(); bruecke.scale.set(.42, .3, .3); { const b = new T.Box3().setFromObject(bruecke); if (isFinite(b.max.x)) FUSS = (b.max.x - b.min.x) / 2 * .94; } gruppe.add(bruecke);
    const sw = SO.schweben(34, 7, 14, 5, "#fff4d0", .04, .6); sw.userData.mit = true; gruppe.add(sw); Z.staub = sw; schicht(0);
    gruppe.updateMatrixWorld(true);
  }

  // Vogelschwarm: sieben Vögel in einem Netz, nur die Flügelpunkte bewegen sich
  function schwarmBauen(g) {
    const n = g.attributes.position.count, b = { p: [], n: [], c: [], a: [], i: [] }, f = [], P = g.attributes.position, N = g.attributes.normal, Q = g.attributes.color, E = g.attributes.flug;
    for (let k = 0; k < 7; k++) { const r = (k + 1) >> 1, s = k % 2 ? 1 : -1, ox = -r * .75, oz = s * r * .5, oy = s * r * .42 + (k ? .1 : 0); for (let i = 0; i < n; i++) { b.p.push(P.getX(i) + ox, P.getY(i) + oy, P.getZ(i) + oz); b.n.push(N.getX(i), N.getY(i), N.getZ(i)); b.c.push(Q.getX(i), Q.getY(i), Q.getZ(i)); b.a.push(0); if (E && E.getX(i) > .001) f.push([k * n + i, P.getY(i) + oy, E.getX(i), k * 1.3]); } for (let i = 0; i < g.index.count; i++) b.i.push(g.index.getX(i) + k * n); }
    const e = new T.BufferGeometry(); for (const [a, l, z] of [["position", b.p, 3], ["normal", b.n, 3], ["color", b.c, 3], ["art", b.a, 1]]) e.setAttribute(a, new T.Float32BufferAttribute(l, z)); e.setIndex(b.i); e.attributes.position.setUsage(T.DynamicDrawUsage);
    schwarm = new T.Mesh(e, M.glanz); schwarm.frustumCulled = false; schwarm.userData = { f, t: 2, von: -1, y: 0 }; schwarm.visible = false; gruppe.add(schwarm);
  }
  // Wolkenbänke in fester Höhe (Grenze zwischen zwei Schichten) und Haufenwolken, die sich wiederholen
  const BANK = []; for (const [y, n, a] of [[-8.5, 7, 1], [-4.5, 8, 1], [19, 8, 1], [39, 8, .95], [58, 7, .9]]) for (let i = 0; i < n; i++) BANK.push({ x: ((i + .5) / n - .5) * 26, y: y + Math.sin(i * 2.4) * 1.3, tief: 13 + (i * 5 % 7) * 1.5, m: 2.6 + (i * 3 % 4) * .5, k: i % 2 ? KACHEL.haufen : KACHEL.turm, d: i % 3 ? 1 : -1, a }); BANK.sort((a, b) => b.tief - a.tief);
  const f_ = { tief: 14.6, k: KACHEL.haufen, a: 1 }; let FUSS = 9;   // Wolken an den Füßen des Regenbogens, nur im Querformat zu sehen
  const FERN = Array.from({ length: 11 }, (_, i) => { const tief = [26, 20, 15][i % 3]; return { tief, x: (i % 2 ? 1 : -1) * (2.4 + (i * .61 % 1) * 2.6) * (tief / 9), y: i * 3.1, m: [1.8, 1.3, .95][i % 3] * (.85 + (i * .37 % 1) * .4), k: i % 4 === 1 ? KACHEL.turm : i % 4 === 3 ? KACHEL.tritt : KACHEL.haufen, d: i % 2 ? 1 : -1, ph: i * 2.1 }; }).sort((a, b) => b.tief - a.tief);

  const frei = (l) => l.find(o => !o.an) || l.reduce((a, b) => (a.y < b.y ? a : b));
  function wolke(x, y, typ, gross = 1, zieht = 0) {
    const w = frei(Z.wolken); Object.assign(w, { an: true, x, x0: x, y, typ, gross, zieht, ph: Math.random() * 6, druck: 0, weg: 0, neu: true });
w.d = Math.random() < .5 ? 1 : -1; return w;
  }
  function stern(x, y) { const s = frei(Z.sterne); Object.assign(s, { an: true, x: Math.max(-RAND, Math.min(RAND, x)), y, ph: Math.random() * 6 }); s.m.visible = true; }
  function reihe() {
    const schwer = Math.min(1, (Z.naechstY - Z.start) / 60), r = Math.random();
    const typ = Z.letztTyp === "" || Z.letztTyp === "rosa" ? "weiss" : r < .13 ? "rosa" : r < .16 + schwer * .24 ? "grau" : "weiss";
    let x = 0; for (let i = 0; i < 12; i++) { x = zufall(-RAND, RAND); const d = Math.abs(x - Z.letztX); if (d > .9 && d < 3.4) break; }
    const y = Z.naechstY; wolke(x, y, typ, 1, typ === "weiss" && Math.random() < schwer * .45 ? zufall(.5, .9) : 0);
    if (typ === "rosa") for (let i = 0; i < 5; i++) stern(x + Math.sin(i * .8) * .5, y + 2 + i * 1.15);
    else if (Math.random() < .5) stern((x + Z.letztX) / 2, y + zufall(.4, 1.1));
    Z.letztX = x; Z.letztTyp = typ; Z.naechstY += zufall(1.5, 2.15) + schwer * .35;
  }
  function absprung(w) {
    const rosa = w.typ === "rosa"; Z.y = w.y; Z.vy = rosa ? WEIT_HOCH : HUEPF; Z.druck = 1; w.druck = 1;
    v.set(Z.x, w.y + .05, .45);
    if (rosa) { Z.dreh = 1; K.T.booster(); F.stoss("rauch", v, { farbe: ["#ff9ccc", "#ffd8ec"], zahl: 7, gross: 1.3 }); F.stoss("herz", v, { farbe: ["#ff5aa0", "#ffd0e4"], zahl: 5, kraft: 1.2 }); F.ring(v, { farbe: "#ffb0d8", von: .3, bis: 1.5, dauer: .4 }); F.stups(-.35); }
    else { K.T.sprung(); F.stoss("rauch", v, { farbe: w.typ === "grau" ? "#a8b8ec" : ["#ffffff", hex(jetzt.wm)], zahl: 5, gross: .9 }); if (w.typ === "grau") F.stoss("tropfen", v, { farbe: ["#8ccaff", "#d8f0ff"], zahl: 6 }); }
    if (w.typ === "grau") w.weg = .001;
    if (w.neu) {
      w.neu = false; if (w.y > Z.best + .1) { Z.serie++; const p = 30 + Math.min(6, Z.serie) * 5 + (rosa ? 40 : 0); K.lohn(p, 0); v.set(w.x, w.y + .3, .4); K.zahl(`+${p}`, v, rosa ? "#ffd0e4" : "#ffffff"); }
    }
    Z.best = Math.max(Z.best, w.y); K.R.wolken = Math.max(K.R.wolken || 0, Math.floor(Z.best - Z.start));
  }
  const hex = (c) => "#" + c.getHexString(), meter = () => Math.max(0, Math.floor(Z.best - Z.start));

  return {
    id: "wolken", name: "Wolkenhüpfen", zeichen: "☁️", dauer: 30, lied: 6, licht: "wolken", gruppe, bauen,
    stimmung: { farbe: "#fffaf2", saett: 1.08, kontrast: 1.08, glanz: .42, licht: 2, himmel: .95 },
    ansage: "Da oben ist noch Platz …", start: ["Wolkenhüpfen!", "Von Wolke zu Wolke, so hoch du kannst"],
    tipp: handy ? "Zieh nach links und rechts" : "Lenk mit der Maus oder mit ← und →",
    ziele: ZIELE, wert: () => Math.max(0, Z.best - Z.start), zielText: (st) => `${ZIELE[st - 1]} Meter${st > 1 ? ": Gipfelstürmer!" : " geschafft!"}`, zielOrt: () => v.set(Z.x, Z.y + 1, .3),
    anzeige: () => `☁️ ${meter()} von ${K.ziel} m${K.stufe >= ZIELE.length ? " ✓" : ""}`,
    ziehen(px, breite) { if (!K.lenkt()) return; Z.gelenkt = true; Z.zx = Math.max(-RAND - .3, Math.min(RAND + .3, Z.zx + px / breite * HALB * 2 * 1.25)); },
    beginnen() {
      for (const w of Z.wolken) { w.an = false; } for (const s of Z.sterne) { s.an = false; s.m.visible = false; }
      Object.assign(Z, { x: 0, y: 0, vy: 0, zx: 0, vx: 0, best: 0, start: 0, naechstY: 2, letztX: 0, letztTyp: "", kamY: 2.4, serie: 0, druck: 0, dreh: 0, blick: 0, boden: true, schluss: 0, gelandet: false, gelenkt: false });
      wolke(0, 0, "weiss", 1.9).neu = false; bogen.visible = false;
      FERN.forEach((f, i) => { f.y = -6 + i * 3.1; }); if (schwarm) Object.assign(schwarm.userData, { t: 1.2, an: 0 });
      while (Z.naechstY < 13) reihe();
    },
    enden() { schicht(0); },
    schritt(dt, spielt) {
      for (const w of Z.wolken) if (w.an) {
        w.druck = Math.max(0, w.druck - dt * 2.6); if (w.zieht) w.x = Math.max(-RAND, Math.min(RAND, w.x0 + Math.sin(K.uhr() * w.zieht + w.ph) * 1.3));
        if (w.weg) { w.weg += dt * 2.4; if (w.weg >= 1) { w.an = false; } }
        if (w.y < Z.kamY - 9) { w.an = false; }
      }
      Z.druck = Math.max(0, Z.druck - dt * 4); Z.dreh = Math.max(0, Z.dreh - dt * 1.1);
      if (Z.boden && spielt) { Z.boden = false; Z.vy = HUEPF; Z.druck = 1; K.T.sprung(); }
      if (Z.gelandet) return;
      // Lenken: Finger und Maus setzen das Ziel, gehaltene Pfeiltasten schieben es
      const tx = K.tastenX(); if (tx && K.lenkt()) Z.zx = Math.max(-RAND, Math.min(RAND, Z.x + tx * 1.4));
      if (Z.schluss) Z.zx = 0;
      const alt = Z.x; Z.x += Math.max(-13 * dt, Math.min(13 * dt, (Z.zx - Z.x) * Math.min(1, dt * 14))); Z.vx += ((Z.x - alt) / Math.max(dt, .001) - Z.vx) * Math.min(1, dt * 10);
      if (Z.boden) { Z.x = Math.max(-1.3, Math.min(1.3, Z.x)); return; }   // im Vorspann läuft sie schon auf der großen Wolke hin und her
      const vor = Z.y; Z.vy -= G * dt; Z.y += Z.vy * dt;
      if (Z.vy < 0) for (const w of Z.wolken) if (w.an && !w.weg && vor >= w.y - .02 && Z.y <= w.y && Math.abs(Z.x - w.x) < .98 * w.gross + .16) {
        if (Z.schluss) {
          if (w.typ !== "weiss" || w.gross < 1.5) continue;   // nach dem Schlusspfiff zählt nur die große Wolke
          Z.y = w.y; Z.vy = 0; Z.gelandet = true; Z.druck = 1; w.druck = 1; K.T.stern(3); for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) { v.set(Z.x, Z.y + 1.4, .3); K.funkeln(v, f, 8); } F.konfetti(v, { zahl: 36 }); v.set(Z.x, Z.y, .45); F.stoss("rauch", v, { farbe: "#ffffff", zahl: 10, gross: 1.5 });
        } else absprung(w);
        break;
      }
      for (const s of Z.sterne) if (s.an) {
        if (Math.hypot(s.x - Z.x, s.y - (Z.y + .75)) < .85) { s.an = false; s.m.visible = false; if (!Z.schluss) K.lohn(20, 1); K.T.stern(Math.floor(s.y)); v.set(s.x, s.y, 0); K.funkeln(v, "#ffd23f", 4); }
        else if (s.y < Z.kamY - 9) { s.an = false; s.m.visible = false; }
      }
      if (!Z.schluss) {
        if (Z.y < Z.kamY - 6.4) {                        // danebengesprungen: eine rosa Wolke fängt sie auf und wirft sie zurück
          const w = wolke(Z.x, Z.y, "rosa", 1.2); w.neu = false; w.druck = 1; w.weg = .001; Z.vy = WEIT_HOCH; Z.dreh = 1; Z.serie = 0; K.T.abflug(); K.meldung("Aufgefangen!", "");
        }
        while (Z.naechstY < Z.kamY + 9) reihe();
      }
    },
    schluss(stufe) {
      Z.schluss = 1; const m = meter(); Z.vy = Math.max(Z.vy, 12.5);
      for (const w of Z.wolken) if (w.an && w.y > Z.y - 1) { w.an = false; } for (const s of Z.sterne) { s.an = false; s.m.visible = false; }
      wolke(0, Z.y + 1.6, "weiss", 2.1).neu = false; bogen.visible = true; bogen.position.set(0, Z.y - 1.5, -8);
      if (stufe) { K.T.rekord(); K.meldung(`${m} Meter hoch!`, stufe > 1 ? "Beide Ziele geschafft" : `Ab ${ZIELE[1]} gibt es noch mehr Sterne`); }
      else { K.T.booster(); K.meldung(`${m} Meter hoch`, `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's`); }
      return 4;
    },
    bild(dt, t) {
      const ziel = Z.gelandet ? Z.y + 1.7 : Math.max(Z.kamY, Z.y + .9); Z.kamY += (ziel - Z.kamY) * Math.min(1, dt * (Z.gelandet ? 3 : 5));
      const y0 = Z.kamY; schicht(Math.max(0, y0 - 2.4)); WB.U.figur.value.set(Z.x, Z.y - .02, Z.vy <= 0 || Z.boden || Z.gelandet || Z.druck > .4 ? 1 : 0);
      tritte.neu(); vorne.neu();
      for (const w of Z.wolken) if (w.an) {   // eindrücken, nachfedern, graue zerfließen
        const A = ART[w.typ], q = Math.sin(w.druck * Math.PI * 2.5) * w.druck * .24, g = w.gross, weg = w.weg || 0, y = w.y - Math.sin(w.druck * Math.PI) * .26 + Math.sin(t * 1.1 + w.ph) * .03, puls = w.typ === "rosa" ? 1 + Math.sin(t * 4 + w.ph) * .03 : 1;
        const a = { alpha: 1 - weg * weg, sx: (1 + q * .5 + weg * .35) * puls, sy: (1 - q) * puls * (1 + weg * .3), dreh: w.d, blitz: w.druck + (w.typ === "rosa" ? .25 + .25 * Math.sin(t * 4 + w.ph) : 0) };
        tritte.karte(w.x, y - A.ab * g * (1 - q) - weg * .3, -.34, A.k, A.m * g, A.art, a); if (A.vb) vorne.karte(w.x + .04 * w.d, y - A.vy - .12 * g * (1 - q), .42, KACHEL.vorn, A.m * g * A.vb * .92, A.art, { ...a, dreh: -w.d, rand: .4 });
      }
      tritte.fertig(); vorne.fertig();
      for (const s of Z.sterne) if (s.an) { s.m.position.set(s.x, s.y + Math.sin(t * 3 + s.ph) * .08, 0); s.m.rotation.y = Math.sin(t * 2.4 + s.ph) * .6; }
      // Tiefe: die Perspektive verschiebt die fernen Wolken von selbst, was unten hinausläuft, kommt oben wieder herein
      const hoch = kamera.aspect < .8, D = 9.4, fov = Math.max(48, Math.min(74, 2 * Math.atan(HALB / D / kamera.aspect) * 180 / Math.PI)), tan = Math.tan(fov * Math.PI / 360);
      hinten.neu(); const breit = tan * kamera.aspect, weit = Math.max(1, kamera.aspect * 1.15);   // Querformat: Wolken weiter verteilen
      const sicht = (d) => (D + d) * tan + 4;
      const alle = (f) => hinten.karte(f.px, f.py, -f.tief, f.k, f.m, 3, { dreh: f.d, alpha: f.a || 1, rand: .8 });
      for (const f of BANK) { if (Math.abs(f.y - y0) > sicht(f.tief)) continue; f.px = f.x * weit + Math.sin(t * .07 + f.x) * .8; f.py = f.y; alle(f); }
      for (const f of FERN) { const h = sicht(f.tief); if (f.y < y0 - h) f.y += h * 2; f.px = f.x * weit + Math.sin(t * .08 + f.ph) * 1.2; f.py = f.y; alle(f); }
      for (const b of ballons) { b.m.visible = Math.abs(b.y0 - y0) < sicht(b.tief); b.m.position.set(b.x + Math.sin(t * .2 + b.ph) * .5, b.y0 + Math.sin(t * .5 + b.ph) * .4, -b.tief); }
      for (const s of schiffe) { s.m.visible = Math.abs(s.y0 - y0) < sicht(s.tief); const w = t * .16 + s.ph; s.m.position.set(s.x + Math.sin(w) * 1.6, s.y0 + Math.sin(t * .6 + s.ph) * .25, -s.tief); s.m.rotation.set(Math.sin(t * .7) * .04, s.r + Math.cos(w) * .12, Math.sin(t * .5 + s.ph) * .05); }
      mond.visible = Math.abs(51 - y0) < 19; mond.position.set(3.4, 51, -20); mond.scale.setScalar(2.3); planet.visible = Math.abs(69 - y0) < 19; planet.position.set(-3.6, 69, -19); planet.scale.setScalar(1.6); planet.rotation.z = Math.sin(t * .2) * .06;
      bruecke.visible = Math.abs(29 - y0) < 22; bruecke.position.set(-1.5, 23.5, -15); if (bruecke.visible && kamera.aspect > 1) for (const s of [-1, 1]) for (const [a, b, m] of [[0, .1, 2.6], [1.7, -.7, 2], [-1.6, -.8, 1.8]]) { f_.px = -1.5 + s * FUSS + a; f_.py = 23.5 + b; f_.m = m; f_.d = s; alle(f_); } hinten.fertig();
      if (schwarm) { const s = schwarm.userData; s.t -= dt; if (s.t <= 0 && y0 < 44) { s.t = 9; s.von = -s.von; s.y = y0 + 3.4; s.an = 1; } const u = (9 - s.t) / 6.5; schwarm.visible = !!s.an && u < 1; if (schwarm.visible) { const w = (D + 5) * breit + 3.4; schwarm.position.set(s.von * (u * 2 - 1) * w, s.y + Math.sin(u * 5) * .7 + u * 2.4, -5); schwarm.rotation.set(0, s.von > 0 ? -.25 : Math.PI + .25, s.von * .1 * Math.cos(u * 5)); const p = schwarm.geometry.attributes.position; for (const [i, y, f, ph] of s.f) p.setY(i, y + f * Math.sin(t * 13 + ph) * 1.1 + f * .25); p.needsUpdate = true; } }
      if (y0 > 40 && (Z.schnuppe = (Z.schnuppe || 0) - dt) < 0) { Z.schnuppe = 1.3 + Math.random() * 1.6; v.set(-3 + Math.random() * 8, y0 + 3 + Math.random() * 5, -9); F.stoss("strahl", v, { farbe: ["#ffffff", "#c8d8ff"], zahl: 1, tempo: [0, 0], richtung: { x: -9, y: -5, z: 0 }, lage: 2, gr: [.75, .2], dauer: [.7, .7], schwer: 0, bremse: .2 }); }
      if (Z.dreh > .2 && Z.vy > 3) { v.set(Z.x, Z.y + .3, -.1); F.spur("wolken", "glitzer", v, dt, 26, { farbe: ["#ffd23f", "#ff8ac8", "#8ad0ff", "#a0f0b0"], weite: .3 }); }
      Z.staub.position.set(0, Z.kamY - 7, 0);
      // Figur: schaut nach vorn, neigt sich in die Lenkrichtung, federt beim Absprung und dreht sich auf rosa Wolken
      const f = K.spieler, g = f.gruppe, seite = Math.max(-1, Math.min(1, Z.vx / 6)), q = Math.sin(Z.druck * Math.PI) * .2;
      Z.blick += (seite - Z.blick) * Math.min(1, dt * 9);
      g.position.set(Z.x, Z.y - .06, 0); g.rotation.set(0, Math.PI + Z.blick * .75 + (Z.dreh > 0 ? (1 - Z.dreh) ** 2 * -Math.PI * 2 : 0), -Z.blick * .22); g.scale.set(1 + q * .4, 1 - q + (Z.vy > 6 ? .05 : 0), 1 + q * .4);
      K.haltung(Z.gelandet ? "jubel" : Z.boden ? (Math.abs(Z.vx) > .4 ? "lauf" : "steht") : Z.vy > 0 ? "hoch" : "fallen", t);
      kamera.position.set(0, Z.kamY + .5, D); himmel.position.copy(kamera.position); K.wackeln(dt); kamera.lookAt(0, Z.kamY + (hoch ? .4 : .3), 0); K.sichtfeld(fov, dt);
      this.hoch = Z.kamY - 1;
    },
    hoch: 0, weit: 7, stand: Z,
  };
}

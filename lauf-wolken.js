// Sonderphase „Wolkenhüpfen“: Die Figur federt von selbst von Wolke zu Wolke nach oben, der Daumen lenkt sie nach links und rechts.
// Rosa Wolken schleudern weit hoch, graue lösen sich nach einem Hüpfer auf. Wer danebenspringt, wird von einer Wolke aufgefangen.
// Den Rahmen (Zeit, Blende, Anzeige, Licht) stellt lauf.js, Abschnitt „Zusatzlevel“.
export function wolken(K) {
  const { THREE: T, W, handy, kamera, zufall } = K, SO = W.sonder, { M, Bau, rbox, kugel } = SO;
  const G = 17, HUEPF = 10.9, WEIT_HOCH = 16.4, RAND = 2.45, ZIELE = [45, 70], HALB = 3;   // m und m/s, HALB = halbe Bildbreite auf der Spielebene
  const gruppe = new T.Group(); gruppe.visible = false;
  const Z = { x: 0, y: 0, vy: 0, zx: 0, vx: 0, best: 0, start: 0, wolken: [], sterne: [], naechstY: 0, letztX: 0, letztTyp: "", kamY: 0, serie: 0, druck: 0, dreh: 0, blick: 0, boden: true, schluss: 0, gelandet: false, gelenkt: false };
  const v = new T.Vector3(), fern = [], ballons = []; let himmel, FORMEN, bogen, dunst;
  const TAG = { oben: "#2f7fd4", mitte: "#8cc6ee", hor: "#ffe3c0" }, HOEHER = { oben: "#5a3fae", mitte: "#e88ab8", hor: "#ffc89a" }, FARBE = {}, WEISS = new T.Color("#ffffff");

  // Wolke aus weichen Kugeln: Verlauf über die ganze Form, Normalen zur Hülle hin geglättet, damit keine harten Kanten bleiben
  function wolkeGeo(kugeln, unten, oben) {
    const b = new Bau(), u = new T.Color(unten), o = new T.Color(oben);
    for (const [x, y, z, r] of kugeln) b.add(new T.SphereGeometry(r, 16, 12), "#ffffff", { x, y, z, sy: .82, ao: 0, fn: (f, p) => { const t = Math.max(0, Math.min(1, (p.y + .5) / .75)); f.copy(u).lerp(o, t * t * (3 - 2 * t)); } });
    const g = b.geo(), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { v.set(p.getX(i) * .55, (p.getY(i) + .15) * 1.5, p.getZ(i)).normalize(); v.multiplyScalar(1.5).add({ x: n.getX(i), y: n.getY(i), z: n.getZ(i) }).normalize(); n.setXYZ(i, v.x, v.y, v.z); }
    return g;
  }
  // Oberkante der begehbaren Wolken liegt bei y = 0
  const FLACH = [[0, -.36, 0, .5], [-.5, -.36, .05, .4], [.52, -.38, .02, .42], [-.88, -.42, 0, .27], [.9, -.44, .03, .26], [-.24, -.4, .28, .38], [.28, -.42, .3, .36]];
  const HAUFEN = [[0, 0, 0, 1], [-1, -.2, .1, .75], [1.05, -.25, 0, .8], [-1.8, -.4, 0, .5], [1.9, -.42, .1, .5], [.4, .5, -.1, .7], [-.5, .4, 0, .62]];

  function bauen() {
    FORMEN = { weiss: wolkeGeo(FLACH, "#e2e0ff", "#ffffff"), rosa: wolkeGeo(FLACH, "#ff7ab4", "#ffdcea"), grau: wolkeGeo(FLACH, "#6a6aa4", "#c4c8e4"), haufen: wolkeGeo(HAUFEN, "#e6e9f8", "#ffffff") };
    for (const k of ["oben", "mitte", "hor"]) FARBE[k] = [new T.Color(TAG[k]), new T.Color(HOEHER[k])];
    himmel = SO.aussicht(new T.SphereGeometry(80, 32, 20), { ...SO.AUSSICHT.morgen, ort: [.22, .3], heben: -.12 }); himmel.frustumCulled = false; gruppe.add(himmel);
    for (let i = 0; i < 14; i++) { const m = new T.Mesh(FORMEN.weiss, M.matt); m.receiveShadow = true; m.castShadow = false; m.visible = false; gruppe.add(m); Z.wolken.push({ m, an: false }); }
    for (let i = 0; i < 14; i++) { const m = W.sternFlug(); m.scale.setScalar(1.15); m.castShadow = false; m.visible = false; gruppe.add(m); Z.sterne.push({ m, an: false }); }
    dunst = new T.MeshBasicMaterial({ vertexColors: true, fog: false });   // ferne Wolken nehmen die Himmelsfarbe an, damit sie nicht wie Trittwolken aussehen. Kleiner als jede Trittwolke, aus demselben Grund
    // Hintergrund: Haufenwolken in drei Tiefen und zwei Heißluftballons, sie ziehen langsamer vorbei und kommen oben wieder
    for (let i = 0; i < 9; i++) { const m = new T.Mesh(FORMEN.haufen, dunst), tief = [9, 15, 23][i % 3]; m.castShadow = false; m.scale.setScalar([.55, .8, 1.15][i % 3] * (.85 + (i * .37 % 1) * .4)); gruppe.add(m); fern.push({ m, tief, x: (i % 2 ? 1 : -1) * (2.2 + (i * .61 % 1) * 3) * (tief / 9), y: i * 3.4, ph: i * 2.1 }); }
    for (let i = 0; i < 2; i++) { const m = K.FW.heissluftballon(); m.traverse(o => { o.castShadow = false; }); m.scale.setScalar(.9); gruppe.add(m); ballons.push({ m, tief: 17 + i * 6, x: i ? 6 : -5, y: 12 + i * 22, ph: i * 3 }); }
    bogen = K.FW.regenbogen(); bogen.visible = false; bogen.scale.setScalar(.28); gruppe.add(bogen);
    const sw = SO.schweben(34, 7, 14, 5, "#fff4d0", .04, .6); sw.userData.mit = true; gruppe.add(sw); Z.staub = sw;
    gruppe.updateMatrixWorld(true);
  }

  const frei = (l) => l.find(o => !o.an) || l.reduce((a, b) => (a.y < b.y ? a : b));
  function wolke(x, y, typ, gross = 1, zieht = 0) {
    const w = frei(Z.wolken); Object.assign(w, { an: true, x, x0: x, y, typ, gross, zieht, ph: Math.random() * 6, druck: 0, weg: 0, neu: true });
    w.m.geometry = FORMEN[typ]; w.m.visible = true; w.m.scale.setScalar(gross); w.m.rotation.y = Math.random() < .5 ? 0 : Math.PI; w.m.position.set(x, y, 0); return w;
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
    if (rosa) { Z.dreh = 1; K.T.booster(); v.set(w.x, w.y, .3); K.funkeln(v, "#ff9ac8", 8); } else K.T.sprung();
    if (w.typ === "grau") w.weg = .001;
    if (w.neu) {
      w.neu = false; if (w.y > Z.best + .1) { Z.serie++; const p = 30 + Math.min(6, Z.serie) * 5 + (rosa ? 40 : 0); K.lohn(p, 0); v.set(w.x, w.y + .3, .4); K.zahl(`+${p}`, v, rosa ? "#ffd0e4" : "#ffffff"); }
    }
    Z.best = Math.max(Z.best, w.y); K.R.wolken = Math.max(K.R.wolken || 0, Math.floor(Z.best - Z.start));
  }
  const meter = () => Math.max(0, Math.floor(Z.best - Z.start));

  return {
    id: "wolken", name: "Wolkenhüpfen", zeichen: "☁️", dauer: 30, lied: 6, licht: "wolken", gruppe, bauen,
    stimmung: { farbe: "#fffaf2", saett: 1.08, kontrast: 1.08, glanz: .42, licht: 2, himmel: .95 },
    ansage: "Da oben ist noch Platz …", start: ["Wolkenhüpfen!", "Von Wolke zu Wolke, so hoch du kannst"],
    tipp: handy ? "Zieh nach links und rechts" : "Lenk mit der Maus oder mit ← und →",
    ziele: ZIELE, wert: () => Math.max(0, Z.best - Z.start), zielText: (st) => `${ZIELE[st - 1]} Meter${st > 1 ? ": Gipfelstürmer!" : " geschafft!"}`, zielOrt: () => v.set(Z.x, Z.y + 1, .3),
    anzeige: () => `☁️ ${meter()} von ${K.ziel} m${K.stufe >= ZIELE.length ? " ✓" : ""}`,
    ziehen(px, breite) { if (!K.lenkt()) return; Z.gelenkt = true; Z.zx = Math.max(-RAND - .3, Math.min(RAND + .3, Z.zx + px / breite * HALB * 2 * 1.25)); },
    beginnen() {
      for (const w of Z.wolken) { w.an = false; w.m.visible = false; } for (const s of Z.sterne) { s.an = false; s.m.visible = false; }
      Object.assign(Z, { x: 0, y: 0, vy: 0, zx: 0, vx: 0, best: 0, start: 0, naechstY: 2, letztX: 0, letztTyp: "", kamY: 2.4, serie: 0, druck: 0, dreh: 0, blick: 0, boden: true, schluss: 0, gelandet: false, gelenkt: false });
      wolke(0, 0, "weiss", 1.9).neu = false; bogen.visible = false;
      fern.forEach((f, i) => { f.y = -6 + i * 3.4; }); ballons.forEach((b, i) => { b.y = 9 + i * 20; });
      while (Z.naechstY < 13) reihe();
    },
    enden() {},
    schritt(dt, spielt) {
      for (const w of Z.wolken) if (w.an) {
        w.druck = Math.max(0, w.druck - dt * 2.6); if (w.zieht) w.x = Math.max(-RAND, Math.min(RAND, w.x0 + Math.sin(K.uhr() * w.zieht + w.ph) * 1.3));
        if (w.weg) { w.weg += dt * 2.4; if (w.weg >= 1) { w.an = false; w.m.visible = false; } }
        if (w.y < Z.kamY - 9) { w.an = false; w.m.visible = false; }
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
          Z.y = w.y; Z.vy = 0; Z.gelandet = true; Z.druck = 1; w.druck = 1; K.T.stern(3); for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) { v.set(Z.x, Z.y + 1.4, .3); K.funkeln(v, f, 8); }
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
      for (const w of Z.wolken) if (w.an && w.y > Z.y - 1) { w.an = false; w.m.visible = false; } for (const s of Z.sterne) { s.an = false; s.m.visible = false; }
      wolke(0, Z.y + 1.6, "weiss", 2.1).neu = false; bogen.visible = true; bogen.position.set(0, Z.y - 1.5, -8);
      if (stufe) { K.T.rekord(); K.meldung(`${m} Meter hoch!`, stufe > 1 ? "Beide Ziele geschafft" : `Ab ${ZIELE[1]} gibt es noch mehr Sterne`); }
      else { K.T.booster(); K.meldung(`${m} Meter hoch`, `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's`); }
      return 4;
    },
    bild(dt, t) {
      const ziel = Z.gelandet ? Z.y + 1.7 : Math.max(Z.kamY, Z.y + .9); Z.kamY += (ziel - Z.kamY) * Math.min(1, dt * (Z.gelandet ? 3 : 5));
      for (const w of Z.wolken) if (w.an) {
        const q = Math.sin(w.druck * Math.PI * 2.5) * w.druck * .2, k = w.gross * (w.weg ? 1 - w.weg * w.weg : 1);
        w.m.position.set(w.x, w.y - Math.sin(w.druck * Math.PI) * .22, 0); w.m.scale.set(k * (1 + q * .5), k * (1 - q), k);
      }
      for (const s of Z.sterne) if (s.an) { s.m.position.set(s.x, s.y + Math.sin(t * 3 + s.ph) * .08, 0); s.m.rotation.y = Math.sin(t * 2.4 + s.ph) * .6; }
      // Tiefe: die Perspektive verschiebt die fernen Wolken von selbst, was unten hinausläuft, kommt oben wieder herein
      const hoch = kamera.aspect < .8, D = 9.4, fov = Math.max(48, Math.min(74, 2 * Math.atan(HALB / D / kamera.aspect) * 180 / Math.PI)), tan = Math.tan(fov * Math.PI / 360);
      for (const f of fern) { const h = (D + f.tief) * tan + 4; if (f.y < Z.kamY - h) f.y += h * 2; f.m.position.set(f.x + Math.sin(t * .08 + f.ph) * 1.2, f.y, -f.tief); }
      for (const b of ballons) { const h = (D + b.tief) * tan + 5; if (b.y < Z.kamY - h) { b.y += h * 2 + 8; b.x = -b.x; } b.m.position.set(b.x, b.y + Math.sin(t * .5 + b.ph) * .4, -b.tief); }
      Z.staub.position.set(0, Z.kamY - 7, 0);
      // Himmel: der Horizont sinkt, die Farben wandern vom Morgenblau ins Abendrosa, oben kommen Sterne
      const u = himmel.material.uniforms, a = Math.min(1, Math.max(0, Z.kamY / 75)), e = a * a * (3 - 2 * a);
      for (const k of ["oben", "mitte", "hor"]) u[k].value.copy(FARBE[k][0]).lerp(FARBE[k][1], e); u.heb.value = -.15 - a * .6; dunst.color.copy(u.mitte.value).lerp(u.oben.value, e * .75).lerp(WEISS, .22);   // oben violett statt rosa, sonst sehen sie aus wie Sprungwolken
      u.nacht.value = Math.max(0, a - .5) * 1.6;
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

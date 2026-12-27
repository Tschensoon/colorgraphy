// Sonderphase „Farbenwind“: Fröbelinchen gleitet mit dem Segel durchs Tal und malt es bunt, der Daumen lenkt.
// Landschaft, Figur und Regeln kommen aus dem Ordner farbenwind/ (früher ein eigenes Spiel). Sie haben ihre eigene Szene und werden mit
// demselben Renderer gezeichnet. Den Rahmen (Zeit, Blende, Anzeige) stellt lauf.js, Abschnitt „Zusatzlevel“.
import { T, U, bus, klemme, mitte, hoehe, setzeLandschaft, Farbmaske, LANDSCHAFTEN } from "./farbenwind/kern.js?v=1";
import { Ablauf, Daumen, steigung } from "./farbenwind/ablauf.js?v=1";
import { baueWelt } from "./farbenwind/welt.js?v=2";
import { baueFigur } from "./farbenwind/figur.js?v=1";
import { baueDinge } from "./farbenwind/dinge.js?v=1";
import { baueEffekte } from "./farbenwind/effekte.js?v=1";

export function wind(K) {
  const { handy, renderer } = K, ZIELE = [40, 60], FAKTOR = .25, LENKUNG = .032, VORLAUF = 14;   // VORLAUF: die gemächlichen ersten Sekunden des alten Spiels überspringen
  const gruppe = new T.Group(), szene = new T.Scene(), kamera = new T.PerspectiveCamera(62, 1, .3, 700); gruppe.visible = false; szene.add(kamera);
  let maske, ablauf, sp, welt, figur, dinge, effekte, laeuft = false, bB = 0, bH = 0, guete = -1;
  const daumen = new Daumen(), blick = new T.Vector3(), v = new T.Vector3();
  const tinten = [];   // Farbkleckse, die gerade auslaufen: { x, z, r, t, dauer }
  const Z = { tinte: 0, rest: 0, tasten: 0, punkte: 0, kraft: 1, land: 0, a: 0, b: 0, t: -1, schluss: 0 }, q = { deko: 1, handy };
  const kam = { phi: 0, phiV: 0, u: 0, y: 0, yv: 0, blickY: 0, fov: 68, rolle: 0, wackel: 0, uhr: 0, steil: 0, quer: 0 };

  // Der alte Renderer lief ohne Tonkurve: die Farben sind schon fertige Ausgabewerte
  function ohneKurve(fn) {
    const farbraum = renderer.outputColorSpace, kurve = renderer.toneMapping;
    renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping;
    try { fn(); } finally { renderer.outputColorSpace = farbraum; renderer.toneMapping = kurve; renderer.setRenderTarget(null); }
  }
  const zeichnen = (dt) => ohneKurve(() => effekte.zeichne(dt, sp));
  function groesse() {
    const d = renderer.domElement, g = K.guete();
    if (g !== guete) { guete = g; q.deko = [1, .65, .4, .3][Math.min(3, g)]; welt.setDeko(q.deko); effekte.setBloom(g < 3); }
    if (d.width === bB && d.height === bH) return;
    bB = d.width; bH = d.height; effekte.groesse(bB, bH, 1); welt.groesse(bH); kamera.aspect = bB / bH; kamera.updateProjectionMatrix();
  }
  function bauen() {
    maske = new Farbmaske(); ablauf = new Ablauf(maske); sp = ablauf.sp; setzeLandschaft(0); maske.leeren(0);
    welt = baueWelt(szene, q); figur = baueFigur(szene, q); dinge = baueDinge(szene, q); effekte = baueEffekte(renderer, szene, kamera);
    const hoere = (n, f) => bus.hoere(n, (e) => { if (laeuft && !Z.schluss) f(e || {}); });
    hoere("tropfen", (e) => { klecks(e.x, e.z, 8 + 9 * Math.min(1, sp.tropfen / ZIELE[0]), .8); K.T.stern(e.nr || 0); K.R.wind = Math.max(K.R.wind || 0, sp.tropfen); });
    hoere("kette", () => K.lohn(0, 1)); hoere("ring", (e) => { klecks(e.x, e.z - 8, 24, 1.1); K.lohn(0, 2); K.T.ring(); }); hoere("bonus", (e) => { K.T.booster(); K.meldung(e.name + "!", ""); });
    hoere("absprung", () => K.T.sprung()); hoere("landung", () => K.T.schritt(1)); hoere("fels", () => K.T.stolpern()); hoere("blaseweg", () => K.T.folie());
    bus.hoere("landschaft", (e) => { if (laeuft) { Z.a = Z.b; Z.b = (e.index + Z.land) % LANDSCHAFTEN.length; } });
    // Alles einmal zeigen, damit im Flug kein Shader mehr übersetzt wird
    groesse(); anfang(); const probe = {};
    for (const d of sp.dinge) if (!probe[d.art]) { probe[d.art] = d; d.an = true; d.r = 1; d.x = sp.pos.x + 1; d.z = sp.pos.z + 2; d.y = sp.pos.y + 1; }
    welt.update(.016, sp, kamera); figur.update(.016, sp); dinge.update(.016, sp); ohneKurve(() => renderer.compile(szene, kamera));
    for (const a in probe) { probe[a].an = false; probe[a].y = -999; } dinge.update(0, sp);
  }
  // Ein Klecks läuft rund aus und schickt ungleiche Finger voraus. Nur fürs Auge: gemalt wird in maske.zier, Punkte gibt weiter nur die Spur
  function klecks(x, z, r, dauer) { const w = Math.random() * 6; tinten.push({ x, z, r, dauer, t: 0, finger: Array.from({ length: 7 }, (_, i) => [w + i * .9 + Math.random() * .5, .75 + Math.random() * .65, .16 + Math.random() * .16]) }); if (tinten.length > 14) tinten.shift(); }
  function auslaufen(dt) {
    for (const k of tinten) { k.t += dt / k.dauer; const u = 1 - (1 - Math.min(1, k.t)) ** 3, r = k.r * u; maske.male(k.x, k.z, r * .8, 1, maske.zier); for (const [w, l, d] of k.finger) maske.male(k.x + Math.sin(w) * r * l, k.z + Math.cos(w) * r * l, r * d + 1, 1, maske.zier); }
    for (let i = tinten.length; i--;) if (tinten[i].t >= 1) tinten.splice(i, 1);
    // je mehr Tropfen, desto breiter wird das Tal hinter dem Segel bunt
    const b = 7 + 39 * Math.min(1, sp.tropfen / ZIELE[0]); maske.male(mitte(sp.pos.z - 14) + ablauf.o.u * .5, sp.pos.z - 14, b, 1, maske.zier); maske.male(mitte(sp.pos.z - 46), sp.pos.z - 46, b * .9, 1, maske.zier); if (b > 12) maske.male(mitte(sp.pos.z - 80), sp.pos.z - 80, b * .8, 1, maske.zier);
  }
  function anfang() {
    tinten.length = 0; U.uTinte.value = 0;
    ablauf.eingang(); ablauf.start(); sp.zeit = VORLAUF; ablauf.bonusUhr = VORLAUF + 9;
    Object.assign(Z, { rest: 0, tasten: 0, punkte: 0, kraft: 1, tinte: 0, a: Z.land, b: Z.land, t: -1, schluss: 0 }); daumen.weg();
    setzeLandschaft(Z.land); Object.assign(kam, { phi: 0, phiV: 0, u: ablauf.o.u, y: sp.pos.y, yv: 0, blickY: sp.pos.y, rolle: 0, wackel: 0, quer: 0 }); kameraFuehren(.016);
  }

  // phi: Winkel um die Figur, 0 = dahinter, π = davor (Schluss)
  function kameraFuehren(dt) {
    const o = ablauf.o; kam.uhr += dt; const zielPhi = Z.schluss ? Math.PI - .45 : 0, w = Z.schluss ? 2.6 : 4.6;
    kam.phiV += ((zielPhi - kam.phi) * w * w - 2 * w * kam.phiV) * dt; kam.phi += kam.phiV * dt;
    const vorn = (1 - Math.cos(kam.phi)) / 2, fest = Math.min(1, vorn * 8), wy = 7;
    kam.yv += ((sp.pos.y - kam.y) * wy * wy - 2 * wy * (kam.yv - sp.vel.y * .72)) * dt; kam.y = klemme(kam.y + kam.yv * dt, sp.pos.y - 2.2, sp.pos.y + 2.2);
    kam.u += (o.u - kam.u) * (1 - Math.exp(-dt * 3.6)); kam.quer += (sp.vel.x - kam.quer) * (1 - Math.exp(-dt * 9));
    const eile = klemme((sp.tempo - 14) / 24, 0, 1), abstand = 7.9 + eile * .5 + vorn * 1.2, si = Math.sin(kam.phi), co = Math.cos(kam.phi), kz = sp.pos.z + co * abstand, vz = sp.pos.z - 13;
    let kx = mitte(kz) + kam.u * .92 + si * abstand, vx = mitte(vz) + kam.u * .95 + kam.quer * .04;
    const luecke = sp.pos.x - (kx + (vx - kx) * abstand / (abstand + 13)), rand = Math.max(1, kamera.aspect * 1.6), schub = (luecke - rand * Math.tanh(luecke / rand)) * (1 - fest); kx += schub; vx += schub;
    kam.steil += (klemme(steigung(o.u, sp.pos.z - 4), 0, .3) - kam.steil) * (1 - Math.exp(-dt * 3));
    let ky = kam.y + 3.9 - vorn * 2 + kam.steil * 5 * (1 - vorn) + klemme(sp.pos.y - hoehe(sp.pos.x, sp.pos.z), 0, 8) * .08 * (1 - vorn); ky = Math.max(ky, hoehe(kx, kz) + 1.5);
    const zm = (kz + sp.pos.z) / 2, xm = (kx + sp.pos.x) / 2; ky = Math.max(ky, 2 * (hoehe(xm, zm) + .5) - sp.pos.y - 1.2);
    kam.blickY += (hoehe(vx, vz) * .55 + (sp.pos.y - 1.7) * .45 + 3.1 - kam.blickY) * (1 - Math.exp(-dt * 6));
    blick.set(vx + (sp.pos.x - vx) * fest, kam.blickY + (sp.pos.y + .9 - kam.blickY) * fest, vz + (sp.pos.z - vz) * fest); kamera.position.set(kx, ky, kz);
    if (ablauf.anstoss > 0) { kam.wackel = 1; ablauf.anstoss = 0; }
    if (kam.wackel > .01) { const k = kam.wackel * kam.wackel * .34; kamera.position.x += Math.sin(kam.uhr * 71) * k; kamera.position.y += Math.sin(kam.uhr * 57 + 1) * k * .8; kam.wackel *= Math.exp(-dt * 6); }
    kamera.lookAt(blick); kam.rolle += (-sp.lenkung * .035 * (1 - vorn) - kam.rolle) * (1 - Math.exp(-dt * 6)); kamera.rotateZ(kam.rolle);
    const fov = 62 + (kamera.aspect < .7 ? 6 * (1 - vorn) : 0) - vorn * 6 + eile * 9 + (sp.rausch > 0 ? 3 : 0); kam.fov += (fov - kam.fov) * (1 - Math.exp(-dt * 3.5)); kamera.fov = kam.fov; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld();
  }

  return {
    id: "wind", name: "Farbenwind", zeichen: "🪂", dauer: 40, get lied() { return 11 + Z.land; }, licht: null, gruppe, bauen, eigenesBild: true,
    stimmung: { farbe: "#ffffff", saett: 1, kontrast: 1, glanz: .4, licht: 2, himmel: .9 },
    ansage: "Segel auf, der Wind steht gut …", start: ["Farbenwind!", "Sammle Farbtropfen und mal das Tal bunt"],
    tipp: handy ? "Zieh nach links und rechts" : "Lenk mit ← und → oder zieh mit der Maus",
    ziele: ZIELE, wert: () => sp ? sp.tropfen : 0, zielText: (st) => `${ZIELE[st - 1]} Farbtropfen${st > 1 ? ": Farbenprofi!" : "!"}`,   // ohne zielOrt: eigene Szene, dort sieht man die Funken nicht
    anzeige: () => `💧 ${sp ? sp.tropfen : 0} von ${K.ziel}${K.stufe >= ZIELE.length ? " ✓" : ""}`,
    ziehen(px) { if (K.lenkt()) Z.rest += px * LENKUNG; }, nurGedrueckt: true,
    beginnen() { laeuft = true; Z.land = Math.floor(Math.random() * LANDSCHAFTEN.length); groesse(); anfang(); },
    enden() { laeuft = false; },
    schritt(dt, spielt) {
      const tx = K.lenkt() ? K.tastenX() : 0; Z.tasten += (tx * 10 - Z.tasten) * (1 - Math.exp(-dt * 14));
      const teil = Z.rest * (1 - Math.exp(-dt * 45)); Z.rest -= teil;       // Fingerweg über gut zwei Bilder verteilen
      if (!Z.schluss) sp.kraft = Math.max(sp.kraft, 60); else { sp.kraft = 100; sp.schutz = 1; }   // im Bonuslevel verblasst nichts, das Tal wird nur blasser
      ablauf.schritt(dt, Z.schluss ? 0 : teil + Z.tasten * dt);
      if (!Z.schluss && sp.punkte > Z.punkte) { K.lohn((sp.punkte - Z.punkte) * FAKTOR, 0); Z.punkte = sp.punkte; }
      U.uZeit.value += dt; Z.kraft += ((sp.rausch > 0 || Z.schluss ? 1 : .8 + .2 * Math.min(1, sp.kraft / 75)) - Z.kraft) * (1 - Math.exp(-dt * 1.8)); U.uKraft.value = Z.kraft;
      // Der erste Moment: das Tal liegt als helle Skizze da, dann läuft die Farbe wie Tinte von der Figur aus in Wiese, Berge und Himmel
      { const v0 = Z.tinte; Z.tinte += dt; if (v0 < .75 && Z.tinte >= .75) { klecks(sp.pos.x, sp.pos.z - 16, 74, 2.6); bus.sende("tinte"); K.T.ring(); } const q = Math.max(0, Math.min(1, (Z.tinte - .75) / 2.6)); U.uTinte.value = q < 1 ? q * (1.6 - .6 * q) : 1; auslaufen(dt); }
      const t = ablauf.mischung(), g = t * t * (3 - 2 * t); if (g !== Z.t || t < 1) { Z.t = g; setzeLandschaft(Z.a, Z.b, g); }
      maske.update(dt, sp.pos.z); kameraFuehren(dt); welt.update(dt, sp, kamera); figur.update(dt, sp); dinge.update(dt, sp); Z.dt = (Z.dt || 0) + dt;
    },
    schluss(stufe) {
      Z.schluss = 1; const n = sp.tropfen; klecks(sp.pos.x, sp.pos.z - 20, 80, 1.8); bus.sende("rausch", { an: true });
      if (stufe) { K.T.rekord(); K.meldung(`${n} Farbtropfen!`, stufe > 1 ? "Beide Ziele geschafft" : `Ab ${ZIELE[1]} gibt es noch mehr Sterne`); }
      else { K.T.booster(); K.meldung(`${n} Farbtropfen`, `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's`); }
      return 3.6;
    },
    bild() { groesse(); zeichnen(Math.min(.05, Z.dt || 0)); Z.dt = 0; },
    stand: { Z, get sp() { return sp; }, kamera },
  };
}

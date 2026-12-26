// „Fröbelinchen rennt“ – Abenteuer: Karte mit festen Strecken, Endgegner und Filmszenen. Erste Welt: Kita-Garten.
// lauf.js ruft abenteuer(K) einmal auf (Abschnitt „Abenteuer“) und meldet Aufbau, Spielschritt, Bild und Zusammenstöße.
// Gespeichert wird in konto.abenteuer: k { Kennung der Strecke: Bits 1 im Ziel, 2 Aufgabe, 4 alle Ballons }, film (1 = Anfang gesehen, 2 = Schluss gesehen). Kennungen nie ändern.

import { rutschauto, wagenStand } from "./lauf-rutschauto.js?v=2";

// laenge = Nummer des Abschnitts mit dem Ziel, typen = Hindernisse, seed = feste Strecke, lang = Länge jedes Abschnitts, luft = Meter zusätzlich zwischen zwei Hindernissen (sonst 5)
export const STRECKEN = [
  { id: "w1-tor", name: "Zum Gartentor", aufgabe: "Sammle 25 Törtchen", ziel: 25, laenge: 7, zone: 0, seed: 4711, typen: ["balken", "kloetze", "pfuetze", "stange", "kloetze"] },
  { id: "w1-wimpel", name: "Wimpel fürs Fest", aufgabe: "Hol 8 Wimpel im Sprung", ziel: 8, laenge: 7, zone: 0, seed: 137, luft: 2, typen: ["balken", "ball", "pfuetze", "kloetze", "ball", "balken", "pfuetze"] },
  { id: "w1-kueken", name: "Küken nach Hause", aufgabe: "Bring 5 Küken ins Ziel", ziel: 5, laenge: 7, zone: 0, seed: 160, luft: 3, typen: ["kloetze", "balken", "stange", "ball"] },
  { id: "w1-wasser", name: "Rasensprenger", aufgabe: "Komm trocken ins Ziel", ziel: 0, laenge: 6, zone: 0, seed: 122, luft: 3, typen: ["wasser", "balken", "wasser", "kloetze"] },
  { id: "w1-gas", name: "Anja gibt Gas", aufgabe: "Stolpere höchstens zweimal", ziel: 2, laenge: 6, zone: 0, seed: 5150, typen: ["balken", "stange", "pfuetze"], wagen: 17 },
  { id: "w1-anja", name: "Die Festtorte", aufgabe: "Triff das Rutschauto dreimal", ziel: 3, laenge: 1e6, zone: 0, seed: 31337, typen: [], lang: 70, wagen: 14, kampf: true, lied: 15 },
];
const LOHN = 20, BITS = [1, 2, 4];

export function abenteuer(K) {
  const { THREE: T, W, LK, S, SPUR, H, handy, konto, T: ton } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel, matrix } = SO;
  const { sin, cos, PI, min, max, hypot, abs, floor, sign } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), v1 = V(), v2 = V(), v3 = V(), C = new T.Color();
  const e = (dt, q) => 1 - Math.exp(-dt * q), weich = (t) => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, teil = (t, a, b) => max(0, min(1, (t - a) / (b - a)));
  const stand = () => { const a = konto.abenteuer ||= {}; a.k ||= {}; return a; };
  const kerzen = (i) => stand().k[STRECKEN[i].id] | 0, zahlVon = (b) => BITS.reduce((n, q) => n + (b & q ? 1 : 0), 0), offen = (i) => i === 0 || (kerzen(i - 1) & 1) > 0, BOSS = STRECKEN.length - 1;
  const alleKerzen = () => STRECKEN.reduce((n, s, i) => n + (i < BOSS ? zahlVon(kerzen(i)) : 0), 0);
  const jagd = () => K.jagd(), sammelgut = W.weihnachten ? "Sterne" : "Törtchen"; STRECKEN[0].aufgabe = `Sammle ${STRECKEN[0].ziel} ${sammelgut}`;   // im Weihnachtslook liegen Sterne auf dem Weg

  // ---------- Bauteile ----------
  const BUNT = ["#f2604e", "#ffb93e", "#4fb79e", "#6a78e0", "#e277b4"];
  const wimpelForm = (b = .2, h = .42) => { const s = new T.Shape(); s.moveTo(-b, 0); s.lineTo(b, 0); s.quadraticCurveTo(b * .7, -h * .6, 0, -h); s.quadraticCurveTo(-b * .7, -h * .6, -b, 0); return new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false, curveSegments: 4 }); };
  function kette(b, a, z, durch, n, gr = 1) {             // Wimpelkette von a nach z, hängt in der Mitte um durch
    const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16; p.push([a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t - 4 * durch * t * (1 - t), a[2] + (z[2] - a[2]) * t]); }
    b.add(SO.rohr(p, .02 * gr, 16, 4), "#fff0d4", { ao: 0 }); const ry = -Math.atan2(z[2] - a[2], z[0] - a[0]);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.add(wimpelForm(.17 * gr, .38 * gr), BUNT[i % 5], { x: a[0] + (z[0] - a[0]) * t, y: a[1] + (z[1] - a[1]) * t - 4 * durch * t * (1 - t), z: a[2] + (z[2] - a[2]) * t, ry, ao: 0, art: 3 }); }
  }
  // Festtorte: drei Böden mit Guss, Kirschen und Kerzen, steht auf y = 0
  function torteBauen(b, gr = 1, o = {}) {                // o.fern: gröber, für die Torte auf dem fahrenden Auto
    const F = o.fern, KU = F ? [5, 4] : [7, 5], seg = F ? 14 : 20, m = matrix(o.x || 0, o.y || 0, o.z || 0, 0, gr); b.add(rzyl(.78, .78, .06, .03, 20), "#fff4e0", { in: m, y: .03, ao: .1 });
    [[.66, .34, "#ff9ab4", .06], [.48, .3, "#fff1d6", .4], [.3, .26, "#ff9ab4", .7]].forEach(([r, h, f, y], k) => {
      b.add(rzyl(r, r, h, .05, seg), f, { in: m, y: y + h / 2, oben: f, ao: .2 }).add(rzyl(r + .02, r + .02, .09, .04, seg), k === 1 ? "#ff7a9c" : "#ffffff", { in: m, y: y + h - .02, ao: 0 });
      const n = 12 - k * 3; for (let i = 0; i < n; i++) { const w = i / n * PI * 2; b.add(kugel(.055, ...KU), k === 1 ? "#ff7a9c" : "#ffffff", { in: m, x: cos(w) * (r + .01), z: sin(w) * (r + .01), y: y + h - .08 - (i % 2) * .05, sy: 1.5, ao: 0 }); if (k < 2 && i % 2) b.add(kugel(.06, ...(F ? [6, 4] : [8, 6])), "#e0304a", { in: m, x: cos(w) * (r - .08), z: sin(w) * (r - .08), y: y + h + .06, oben: "#ff7a7a", ao: 0 }); }
    });
    for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; b.add(rzyl(.022, .022, .2, .005, F ? 5 : 7), BUNT[i], { in: m, x: cos(w) * .17, z: sin(w) * .17, y: 1.06, ao: 0 }).add(kugel(.032, ...(F ? [5, 4] : [7, 6])), "#ffd23f", { in: m, x: cos(w) * .17, z: sin(w) * .17, y: 1.2, sy: 1.6, oben: "#fff6c0", ao: 0 }); }
    return b;
  }
  // Anja (oder Marlena) sitzt auf dem Auto, die Torte steht hinten drauf
  function gespann(fern = false) {
    const w = rutschauto(T, SO, false, fern), f = K.verfolgerBauen(), t = torteBauen(new Bau(), .72, { fern }).netz(M.glanz); f.gruppe.position.set(0, .1, .18); w.k.add(f.gruppe); t.position.set(0, .95, 1.12); w.k.add(t);
    if (handy) { t.castShadow = false; f.gruppe.traverse((o) => { o.castShadow = false; }); }   // der Schatten des Autos reicht
    return { ...w, fahrer: f, torte: t, wer: f.wer };
  }

  // ---------- Haltungen: Figuren und Personen haben dieselben Gelenke ----------
  function haltung(f, art, t, staerke = 1) {
    const k = f.koerper || f.k, s = sin(t * 13), B = f.beine, A = f.arme || []; k.position.y = 0; k.rotation.set(0, 0, 0); if (f.hals && f.hals !== k) f.hals.rotation.set(0, 0, 0);
    B.forEach((b) => { b.oben.rotation.set(0, 0, 0); b.unten.rotation.set(0, 0, 0); }); A.forEach((a, i) => { const q = i ? 1 : -1; a.oben.rotation.set(0, 0, q * .12); a.unten.rotation.set(.15, 0, 0); });
    if (art === "lauf") { k.position.y = abs(cos(t * 13)) * .06; k.rotation.x = -.08; B.forEach((b, i) => { const w = i % 2 ? -s : s; b.oben.rotation.x = w * .85; b.unten.rotation.x = -max(0, -w) * 1.1 - .1; }); A.forEach((a, i) => { a.oben.rotation.set((i ? s : -s) * .75, 0, (i ? 1 : -1) * .2); a.unten.rotation.x = .9; }); }
    else if (art === "jubel") { k.position.y = abs(sin(t * 7)) * .22 * staerke; A.forEach((a, i) => { a.oben.rotation.z = (i ? 1 : -1) * (2.5 + sin(t * 14) * .25); a.unten.rotation.x = .2; }); B.forEach((b) => { b.unten.rotation.x = -.2 * abs(cos(t * 7)); }); }
    else if (art === "klatschen") { k.rotation.z = sin(t * 3) * .04; const w = abs(sin(t * 8)); A.forEach((a, i) => { a.oben.rotation.set(1.15, 0, (i ? -1 : 1) * (.32 - w * .3)); a.unten.rotation.x = .7; }); }
    else if (art === "schreck") { k.rotation.x = .12; k.position.y = max(0, sin(min(1, staerke) * PI)) * .3; A.forEach((a, i) => { a.oben.rotation.z = (i ? 1 : -1) * 2.1; a.unten.rotation.x = 1; }); }
    else if (art === "sitz") { k.rotation.x = -.08 + sin(t * 9) * .015; B.forEach((b, i) => { b.oben.rotation.set(1.42, 0, (i ? 1 : -1) * .34); b.unten.rotation.x = -.35; }); A.forEach((a, i) => { a.oben.rotation.set(1.12, 0, (i ? -1 : 1) * .12); a.unten.rotation.x = .35; }); }
    else if (art === "hebt") { A.forEach((a, i) => { a.oben.rotation.set(2.55, 0, (i ? 1 : -1) * .1); a.unten.rotation.x = .25; }); B.forEach((b, i) => { b.oben.rotation.x = i ? -.12 : .12; }); k.rotation.z = sin(t * 5) * .04; }
    else if (art === "fliegt") { A.forEach((a, i) => { a.oben.rotation.set(sin(t * 20 + i * 2) * .5, 0, (i ? 1 : -1) * 2); }); B.forEach((b, i) => { b.oben.rotation.x = .8 + (i ? s : -s) * .4; b.unten.rotation.x = -.5; }); }
    else { k.rotation.z = sin(t * 1.8) * .025; }
  }
  const drehen = (g, ziel, k) => { g.rotation.y = K.winkel(g.rotation.y, ziel, k); };

  // ---------- Laufstrecke: was es nur im Abenteuer gibt ----------
  const L = new T.Group(); L.visible = false; K.szene.add(L);
  let an = null, dinge = [], fluege = [], herden = [], spur = [], fertigZeit = 0, wagen = null;
  const Z = { ballons: 3, wert: 0, nass: 0, stolper: 0, weg: 0, zuletzt: "kloetze" }, G = {};   // G: Zustand des Rutschautos und des Endkampfs
  const geteilt = {};
  const form = (n, f) => geteilt[n] ||= f(new Bau());
  const wimpelNetz = () => { const g = new T.Group(); g.add(new T.Mesh(form("wimpel", (b) => b.add(wimpelForm(.34, .72), "#ffb93e", { y: .36, oben: "#ff7a5c", ao: 0, art: 3 }).add(rzyl(.035, .035, .8, .01, 8), "#fff4e0", { y: .37, rz: PI / 2, ao: 0 }).add(SO.sternForm(.13, .5, .05), "#fff4e0", { y: .12, z: .04, ao: 0 }).add(kugel(.06, 8, 6), "#e8392f", { x: -.42, y: .37, ao: 0 }).add(kugel(.06, 8, 6), "#e8392f", { x: .42, y: .37, ao: 0 }).geo()), M.zwei)); return g; };
  const kuekenForm = () => form("kueken", (b) => {
    b.add(kugel(.2, 11, 8), "#ffb92e", { y: .22, sz: 1.22, sy: .92, oben: "#fff08a", ao: .25, art: 3 }).add(kugel(.145, 10, 8), "#ffc93c", { y: .45, z: -.13, oben: "#fff4a0", ao: .05, art: 3 }).add(kugel(.055, 8, 6), "#ff7a2e", { y: .43, z: -.275, sy: .5, sz: 1.25, ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.026, 7, 6), "#2a2448", { x: s * .075, y: .48, z: -.245, ao: 0 }).add(kugel(.1, 9, 7), "#ffb42a", { x: s * .175, y: .24, z: .02, sx: .4, sz: 1.3, rx: .25, oben: "#ffe676", ao: .1 }).add(kugel(.05, 7, 5), "#ff8a3a", { x: s * .08, y: .02, z: -.05, sy: .4, sz: 1.5, ao: 0 });
    return b.geo(); });
  const kuekenNetz = () => { const m = new T.Mesh(kuekenForm(), M.matt); m.castShadow = true; m.scale.setScalar(1.35); return m; };
  const ballForm = () => form("ball", (b) => b.add(kugel(.62, 24, 18), "#ffc21e", { oben: "#ffe676", ao: .2, fn: (f, o) => { if (abs(sin(Math.atan2(o.x, o.z) * 3)) < .16 || abs(o.y) < .05) f.lerp(C.set("#fff6dc"), .85); } }).geo());
  const ringForm = () => form("ring", () => new T.RingGeometry(.62, .82, 34).rotateX(-PI / 2));
  const ringMat = (farbe) => new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: .9, depthWrite: false, fog: false });
  const RING_ROT = ringMat("#ff5a4a"), RING_BLAU = ringMat("#5fc8ff"), RING_GOLD = ringMat("#ffe05a"), flaeche = () => form("flaeche", () => new T.CircleGeometry(.74, 26).rotateX(-PI / 2)), FL_ROT = ringMat("#7a2030"), FL_BLAU = ringMat("#3f9fe0"); FL_ROT.opacity = .4; FL_BLAU.opacity = .5;
  function marke(rand, mitte) { const g = new T.Group(), a = new T.Mesh(ringForm(), rand), b = new T.Mesh(flaeche(), mitte); g.add(a, b); a.renderOrder = b.renderOrder = 3; a.position.y = .012; return g; }
  const sprengerForm = () => form("sprenger", (b) => b.add(rzyl(.24, .2, .12, .04, 14), "#e8392f", { y: .06, oben: "#ff7a5c" }).add(rzyl(.06, .05, .55, .02, 9), "#ffd23f", { y: .36, ao: 0 }).add(kugel(.13, 12, 9), "#2f9fd8", { y: .66, oben: "#8fdcff", ao: 0 }).geo());
  // alle Wassertropfen in einem Netz
  const TROPFEN = handy ? 110 : 160; let wasserNetz = null, tropfenNr = 0; const o3 = new T.Object3D();
  function tropfen(x0, y0, z0, x1, y1, z1, t, n, breite) {
    for (let i = 0; i < n && tropfenNr < TROPFEN; i++) {
      const p = (i / n + t * 1.5) % 1, q = i * 2.4, w = breite * p; o3.position.set(x0 + (x1 - x0) * p + sin(q) * w, y0 + (y1 - y0) * p + 4 * 1.25 * p * (1 - p) + sin(q * 3) * .06, z0 + (z1 - z0) * p + cos(q) * w); o3.rotation.set(0, 0, 0); o3.scale.setScalar(.06 + .075 * p); o3.updateMatrix(); wasserNetz.setMatrixAt(tropfenNr++, o3.matrix);
    }
  }
  // Luftballons an der Figur: drei Netze, damit einer platzen kann
  const ballons = ["#ff5a5a", "#ffd23f", "#4fb0e8"].map((f, i) => { const b = new Bau().add(kugel(.19, 16, 12), f, { y: .62, sy: 1.18, oben: "#fff4ea", ao: .1, fn: (c) => c.lerp(C.set(f), .55) }).add(new T.ConeGeometry(.045, .06, 8), f, { y: .39, ao: 0 }).add(rzyl(.008, .008, .4, .002, 4), "#fff6e6", { y: .19, ao: 0 }), m = b.netz(M.glanz, false); m.userData.i = i; return m; });
  const ballonGruppe = new T.Group(); ballonGruppe.add(...ballons); L.add(ballonGruppe);

  function torBauen() {                                   // Zieltor: zwei Ringelpfosten, Bogen, Wimpelkette, Ballons
    return form("tor", (b) => {
      for (const s of [-1, 1]) { b.add(rzyl(.17, .15, 3.6, .04, 14), "#fff4e0", { x: s * (H + .45), y: 1.8, ao: .1, fn: (f, o) => { if (sin(o.y * 7 + Math.atan2(o.z, o.x - s * (H + .45)) * 1) > 0) f.lerp(C.set("#e8392f"), .9); } }).add(kugel(.26, 14, 10), "#ffd23f", { x: s * (H + .45), y: 3.72, oben: "#fff0a0", ao: 0 });
        [[.32, 4.35, "#ff5a5a"], [-.1, 4.6, "#4fb0e8"], [-.42, 4.2, "#8ad04a"]].forEach(([x, y, f]) => b.add(kugel(.24, 14, 10), f, { x: s * (H + .45) + x, y, sy: 1.2, oben: "#fff4ea", ao: 0, fn: (c) => c.lerp(C.set(f), .5) })); }
      b.add(rbox(3.4, .86, .12, .1, 2), "#fff4e0", { y: 3.75, ao: 0 }); for (const x of [-1.1, 0, 1.1]) b.add(SO.sternForm(.3, .5, .1), x ? "#ffb93e" : "#e8392f", { x, y: 3.75, z: .08, ao: 0 });
      kette(b, [-H - .4, 3.55, 0], [H + .4, 3.55, 0], .28, 14, 1.15); return b.geo(); });
  }

  function beginnen(strecke) {
    an = strecke; dinge = []; fluege = []; herden = []; spur = []; fertigZeit = 0; Object.assign(Z, { ballons: 3, wert: 0, nass: 0, stolper: 0, zuletzt: "", takt: 0, erfuellt: false, zielNr: strecke.laenge }); L.visible = true;
    for (const b of ballons) b.visible = true;
    if (an.typen.includes("wasser") && !wasserNetz) { wasserNetz = new T.InstancedMesh(kugel(1, 7, 5), new T.MeshBasicMaterial({ color: "#c8f0ff", transparent: true, opacity: .85, fog: false }), TROPFEN); wasserNetz.frustumCulled = false; L.add(wasserNetz); }
    if (wasserNetz) wasserNetz.count = 0;
    if (an.wagen) { if (!wagen || wagen.wer !== jagd()) { if (wagen) L.remove(wagen.g); wagen = gespann(handy); L.add(wagen.g); K.waermen(wagen.g); } Object.assign(G, { abst: an.wagen - 9, soll: an.wagen, quer: 0, zq: 0, neu: true, warte: 2.4, runde: 0, welle: 0, ball: null, luecke: 0, treffer: 0, kreisel: 0, sieg: 0, hupe: 0, fehl: false }); wagen.torte.visible = true; wagen.k.rotation.set(0, 0, 0); wagen.k.position.set(0, 0, 0); }
    if (wagen) wagen.g.visible = !!an.wagen;
  }
  const HUEPF = ["balken", "pfuetze", "ball"];
  function verteilen(ab, setze) {
    if (!an || ab.nr > an.laenge) return;
    if (ab.nr === an.laenge) { const m = new T.Mesh(torBauen(), M.matt); m.castShadow = true; setze(m, 22, 0); dinge.push({ art: "ziel", nr: ab.nr, s: 22, mesh: m }); for (let i = 0; i < 6; i++) K.stern(ab, 10 + i * 1.6, 0); return; }
    if (an.kampf) return;
    const mindest = min(18, 9 + ab.nr * .5) * .95 + (an.luft || (an.wagen ? 13 : 5)); let s = ab.erster ? 30 : 14, erst = true;   // am Anfang Zeit, die Aufgabe zu lesen
    if (ab.erster && an.id === "w1-tor") for (let i = 0; i < 6; i++) K.stern(ab, 12 + i * 1.5 + (i > 2 ? 2 : 0), i > 2 ? 1 : 0);
    while (s < ab.L - 12) {
      let typ = an.typen[floor(K.zufall() * an.typen.length)]; if (typ === Z.zuletzt && typ !== "wasser") typ = an.typen[(an.typen.indexOf(typ) + 1) % an.typen.length]; if (an.id === "w1-wasser" && erst) typ = "wasser"; Z.zuletzt = typ;   // jeder Abschnitt beginnt mit einem Sprenger
      if (typ === "wasser") sprenger(ab, s, setze, ab.nr > 2 && K.zufall() < .55);
      else {
        const wimpel = an.id === "w1-wimpel" && HUEPF.includes(typ), hier = s, h = K.hindernis(ab, s, (m, bei, x, hoch, ...rest) => { if (bei === hier && hoch === undefined) dinge.push({ art: "modell", nr: ab.nr, s: hier, mesh: m }); return setze(m, bei, x, hoch, ...rest); }, typ, wimpel);
        if (wimpel) { const sp = h.spuren.length === 3 ? floor(K.zufall() * 3) - 1 : h.spuren[0], m = wimpelNetz(); setze(m, s, sp * SPUR, 2.15); dinge.push({ art: "wimpel", nr: ab.nr, s, spur: sp, mesh: m }); for (let i = 0; i < 3; i++) K.stern(ab, s + 4 + i * 1.4, sp); }
      }
      if (an.id === "w1-kueken" && s + 6 < ab.L - 12.5) { const sp = floor(K.zufall() * 3) - 1, m = kuekenNetz(); setze(m, s + 6, sp * SPUR, 0, PI * .8); dinge.push({ art: "kueken", nr: ab.nr, s: s + 6, spur: sp, mesh: m }); }
      erst = false; s += mindest + K.zufall() * 4;
    }
  }
  // Rasensprenger: der Strahl schwenkt, solange man weit weg ist. Kommt man näher, bleibt er auf seinen Spuren stehen, eine ist immer trocken.
  function sprenger(ab, s, setze, zwei) {
    const frei = floor(K.zufall() * 3) - 1, alle = [-1, 0, 1].filter(x => x !== frei), nass = zwei ? alle : [alle[floor(K.zufall() * 2)]], teile = nass.map((sp, i) => {
      const seite = zwei ? (i ? 1 : -1) : K.zufall() < .5 ? -1 : 1, m = new T.Mesh(sprengerForm(), M.glanz); m.castShadow = true; setze(m, s, seite * (H + .35)); const r = marke(RING_BLAU, FL_BLAU); setze(r, s, sp * SPUR, .07); return { sp, seite, ring: r, x: sp * SPUR, ph: K.zufall() * 6 }; });
    dinge.push({ art: "wasser", nr: ab.nr, ab, s, nass, teile }); const sp = frei; for (let i = 0; i < 3; i++) K.stern(ab, s - 1.4 + i * 1.4, sp);
  }

  const wo = (abst, quer) => { let ab = K.abschnitte.find(a => a.nr === S.idx), s = S.s + abst; while (ab && s > ab.L) { const n = K.abschnitte.find(a => a.nr === ab.nr + 1); if (!n) break; s -= ab.L; ab = n; } return { ab, s, quer }; };
  const ortVon = (o, y = 0, ziel = v1) => { const [x, z] = K.punkt(o.ab, o.s, o.quer); return ziel.set(x, LK.wegHoehe(z) + y, z); };

  // ---------- Rutschauto auf der Strecke ----------
  // Ein Wurf braucht eine Landestelle weit genug vor und hinter der Ecke, sonst wartet Anja damit
  function landeplatz(abst) { const o = wo(abst, 0); return o.ab && o.s > (an.kampf ? 14 : 9) && o.s < o.ab.L - 13 && !K.hindernisse.some(h => h.nr === o.ab.nr && abs(h.s - o.s) < 7.5) && !(o.ab.nr >= an.laenge) ? o : null; }
  function werfen(spuren, o) {
    for (const sp of spuren) {
      const m = W.hindernis("kloetze"), r = marke(RING_ROT, FL_ROT); W.schattenSparen(m); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR); const nach = m.position.clone(), von = wagen.torte.getWorldPosition(V()); von.y += .2; m.position.copy(von);
      fluege.push({ m, von, nach, t: 0, dauer: .6, hoch: 2.2, ring: r });
    }
    K.hindernisse.push({ nr: o.ab.nr, ab: o.ab, s: o.s, typ: "kloetze", art: "block", hoehe: 0, tiefe: .55, spuren, mesh: null, bew: null, getroffen: false }); ton.spur(); G.wurf = .45;
  }
  const RUNDEN = [{ wellen: [1, 1, 1], pause: 1.25 }, { wellen: [1, 2, 1, 2], pause: 1.15 }, { wellen: [2, 1, 2, 2, 2], pause: 1.02 }];
  function gegner(dt) {
    G.abst += (G.soll - G.abst) * e(dt, G.sieg ? 1.4 : 1.1);
    if ((G.warte -= dt) > 0 || fertigZeit || G.sieg) return;
    if (an.kampf) {
      const r = RUNDEN[min(2, G.runde)];
      if (G.ball) { if (G.ball.nr < S.idx) verpasst(G.ball); return; }   // der Ball liegt, erst wird er geschossen oder verpasst
      if (G.welle >= r.wellen.length) { const o = landeplatz(G.soll + 1); if (!o) return; ballLegen(o); return; }
      const o = landeplatz(G.soll + 1); if (!o) return;
      const zwei = r.wellen[G.welle] === 2 && !G.fehl; let spuren;
      if (zwei) { const frei = max(-1, min(1, G.luecke + (Math.random() < .5 ? -1 : 1) * (Math.random() < .75 ? 1 : 0))); G.luecke = frei; spuren = [-1, 0, 1].filter(x => x !== frei); }
      else { const hier = max(-1, min(1, Math.round(S.x / SPUR))); spuren = [Math.random() < .7 ? hier : floor(Math.random() * 3) - 1]; G.luecke = spuren[0] !== hier ? hier : hier ? 0 : Math.random() < .5 ? -1 : 1; }   // die Törtchen zeigen auf die nächste freie Spur
      werfen(spuren, o); for (let i = 0; i < 2; i++) K.stern(o.ab, o.s + 1.5 + i * 1.4, G.luecke); G.welle++; G.warte = r.pause; G.zq = (Math.random() - .5) * 2.4;
    } else { const o = landeplatz(G.soll + 1); if (!o) return; werfen([Math.random() < .6 ? max(-1, min(1, Math.round(S.x / SPUR))) : floor(Math.random() * 3) - 1], o); G.warte = 1.9 + Math.random() * .8; G.zq = (Math.random() - .5) * 2.6; }
  }
  function verpasst(d) {                                  // ein einzelner Wurf, dann kommt der nächste Ball in die eigene Spur
    d.weg = true; d.ring.visible = false; G.ball = null; G.fehl = true; G.welle = RUNDEN[min(2, G.runde)].wellen.length - 1; G.warte = .4; K.meldung("Daneben!", "Gleich kommt noch ein Ball");
  }
  function ballLegen(o) {
    // erster Ball und der nach einem verpassten: eigene Spur, sonst eine Spur daneben
    const hier = max(-1, min(1, Math.round(S.x / SPUR))), sp = !G.sagte || G.fehl ? hier : hier ? 0 : Math.random() < .5 ? -1 : 1, m = new T.Mesh(ballForm(), M.glanz), r = marke(RING_GOLD, RING_GOLD); r.children[1].visible = false; m.castShadow = true; K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR, .62);
    const nach = m.position.clone(), von = wagen.torte.getWorldPosition(V()); m.position.copy(von); fluege.push({ m, von, nach, t: 0, dauer: .7, hoch: 2.4, rollt: true }); G.ball = { art: "ball", nr: o.ab.nr, ab: o.ab, s: o.s, spur: sp, mesh: m, ring: r }; dinge.push(G.ball); G.warte = .2;
    if (!G.sagte) { G.sagte = true; K.meldung("Der gelbe Ball!", "Lauf hinein, dann fliegt er nach vorn"); } ton.ring();
  }
  function schuss(d) {
    d.weg = true; d.ring.visible = false; fluege = fluege.filter(f => f.m !== d.mesh); const m = d.mesh; L.attach(m); fluege.push({ m, von: m.position.clone(), nachWagen: true, t: 0, dauer: .5, hoch: 1.5, rollt: true, dann: treffer }); G.ball = null; G.warte = 3; ton.schubs(); K.wackeln(.18); K.freude(.6); K.funkeln(m.position, "#ffe05a", 10);
  }
  function treffer() {
    G.treffer = ++Z.wert; G.fehl = false; G.kreisel = 1; G.runde++; G.welle = 0; G.warte = 2.1; G.abst = max(8.5, G.abst - 4); ton.knall(); K.wackeln(.35); wagen.g.getWorldPosition(v2); v2.y += 1.2; for (const f of ["#ffe05a", "#ff7a5c", "#ffffff"]) K.funkeln(v2, f, 10); if (navigator.vibrate) navigator.vibrate(60);
    if (Z.wert >= an.ziel) { G.sieg = .001; K.schutz(20); K.jubel(1.5); ton.rekord(); G.soll = 11; }
    else { K.meldung(Z.wert === 1 ? "Treffer!" : "Noch einer!", Z.wert === 1 ? `„Na warte!“` : `${jagd()} wird wild`); ton.anja(); }
  }
  function wagenBild(dt, t) {
    const lenk = G.zq - G.quer; G.quer += lenk * e(dt, 2.6); const o = wo(G.abst, G.quer + (G.runde > 1 ? sin(t * 2.6) * .8 : 0)); if (!o.ab) return; ortVon(o, 0, v1); const g = wagen.g, yaw = K.wegYaw(o.ab, o.s);
    if (G.neu) { g.position.copy(v1); g.rotation.y = yaw; G.neu = false; } else { v2.copy(g.position); g.position.lerp(v1, e(dt, 11)); drehen(g, yaw, e(dt, 6)); }
    G.kreisel = max(0, G.kreisel - dt / (G.sieg ? 2.4 : 1.1)); const kr = G.kreisel; wagen.k.rotation.set(sin(t * 17) * .012, (1 - weich(1 - kr)) * PI * (G.sieg ? 6 : 2), sin(t * 11) * .02 - lenk * .05 + sin(kr * PI) * .16); wagen.k.position.y = abs(sin(t * 13)) * .03 + sin(kr * PI) * .35;
    wagen.rollen(K.tempo * dt, max(-.45, min(.45, -lenk * .3))); haltung(wagen.fahrer, kr > .3 ? "fliegt" : "sitz", t); G.wurf = max(0, (G.wurf || 0) - dt);
    if (kr > .3) wagen.fahrer.beine.forEach((b) => { b.oben.rotation.x = 1.4; }); else if (G.wurf > 0) { const a = wagen.fahrer.arme[1]; a.oben.rotation.set(2.9 * sin(G.wurf / .45 * PI), 0, .2); }
    if (!G.sieg && (G.rauch = (G.rauch || 0) - dt) < 0) { G.rauch = .16; v3.set(0, .3, 1.7).applyQuaternion(g.quaternion).add(g.position); K.dampf(v3.x, v3.y, v3.z); }
  }

  // ---------- Spielschritt ----------
  function schritt(dt) {
    if (!an) return; const t = performance.now() / 1000, spurX = Math.round(S.x / SPUR);
    if (fertigZeit) { const hier = K.abschnitte.find(a => a.nr === S.idx); if (hier && hier.L - S.s < 10) S.abbiegen = hier.dreh; fertigZeit += dt; if (fertigZeit > 1.5) K.blende(min(1, (fertigZeit - 1.5) / .5)); if (fertigZeit > 2.05) { const s = an; aufraeumen(); K.schluss({ strecke: s, kerzen: Z.ergebnis, gewonnen: true }); } return; }
    for (const d of dinge) {
      if (d.weg || d.nr !== S.idx) continue; const vor = d.s - S.s;
      if (d.art === "wimpel") { if (abs(vor) < .9 && spurX === d.spur && S.y > .35) { d.weg = true; d.mesh.visible = false; Z.wert++; K.funkeln(d.mesh.position, "#ffb93e", 12); ton.ring(); K.freude(.5); } }
      else if (d.art === "kueken") { if (abs(vor) < .9 && spurX === d.spur && S.y < .8) { d.weg = true; L.attach(d.mesh); herden.push({ m: d.mesh, da: 0 }); Z.wert = herden.length; K.funkeln(d.mesh.position, "#ffe05a", 10); ton.stern(herden.length); K.freude(.5); } }
      else if (d.art === "wasser") { if (abs(vor) < .55 && !d.getroffen && d.nass.includes(spurX)) { d.getroffen = true; if (K.geschuetzt()) continue; if (!Z.nass++) K.meldung("Nass geworden!", `Trocken bleibst du bei den ${sammelgut === "Sterne" ? "Sternen" : sammelgut}`); v1.copy(K.spieler.gruppe.position); v1.y += 1; for (const f of ["#8fdcff", "#ffffff", "#5fb8f0"]) K.funkeln(v1, f, 10); K.stolpern(); } }
      else if (d.art === "ball") { if (abs(vor) < 1 && spurX === d.spur && S.y < 1) schuss(d); else if (vor < -1.5) verpasst(d); }
      else if (d.art === "ziel" && vor < .4) { d.weg = true; geschafft(); }
    }
    if (an && SAMMELN.includes(an.id) && !Z.erfuellt && !fertigZeit && (an.id === "w1-tor" ? K.sterne : Z.wert) >= an.ziel) erfuellt();
    if (an.wagen) gegner(dt);
    if (G.sieg && an && an.kampf) { const hier = K.abschnitte.find(a => a.nr === S.idx); if (hier && hier.L - S.s < 10) S.abbiegen = hier.dreh; G.sieg += dt;   // nach dem letzten Treffer biegt sie selbst ab, sonst bliebe sie an der Ecke hängen
      if (G.sieg > 1.7) K.blende(min(1, (G.sieg - 1.7) / .5)); if (G.sieg > 2.3) { G.sieg = 0; Z.ergebnis = 1; const s = an; aufraeumen(); K.schluss({ strecke: s, kerzen: 1, gewonnen: true }); } }
  }
  // Strecken 1 bis 3: Aufgabe geschafft, das wird sofort gefeiert, und das Ziel rückt hinter die nächste Ecke
  const SAMMELN = ["w1-tor", "w1-wimpel", "w1-kueken"];
  function erfuellt() {
    Z.erfuellt = true; const p = K.spieler.gruppe.position, ab = K.abschnitte.find(a => a.nr === S.idx + 1); K.konfetti(p.x, p.y + 1.8, p.z, BUNT, 24, 1); K.jubel(1); ton.ring(); K.meldung("Aufgabe geschafft!", S.idx < Z.zielNr ? "Nach der nächsten Ecke ist das Ziel" : "Gleich bist du im Ziel");
    if (!ab || ab.nr >= an.laenge) return; const nr = Z.zielNr = ab.nr;
    for (let i = K.hindernisse.length - 1; i >= 0; i--) if (K.hindernisse[i].nr === nr) { const m = K.hindernisse[i].mesh; if (m) m.visible = false; K.hindernisse.splice(i, 1); }
    for (const d of dinge) if (d.nr === nr && !d.weg) { d.weg = true; if (d.mesh) d.mesh.visible = false; if (d.teile) for (const q of d.teile) q.ring.visible = false; }
    const m = new T.Mesh(torBauen(), M.matt); m.castShadow = true; K.setze(ab, m, 22, 0); dinge.push({ art: "ziel", nr, s: 22, mesh: m });
  }
  function geschafft() {
    fertigZeit = .001; const w = an.id === "w1-tor" ? K.sterne : Z.wert, ok = an.id === "w1-wasser" ? Z.nass === 0 : an.id === "w1-gas" ? Z.stolper <= 2 : Z.erfuellt || w >= an.ziel;
    Z.ergebnis = 1 | (ok ? 2 : 0) | (Z.ballons === 3 ? 4 : 0); K.schutz(5); K.jubel(1.5); ton.rekord(); const p = K.spieler.gruppe.position; K.konfetti(p.x, p.y + 1.8, p.z, BUNT, 30, 1.1);
    K.meldung("Im Ziel!", ok ? "Aufgabe geschafft" : an.id === "w1-wasser" ? "Leider nass geworden" : an.id === "w1-gas" ? `${Z.stolper}-mal gestolpert` : `${w} von ${an.ziel} ${{ Sterne: "Sternen", Wimpel: "Wimpeln" }[sachen()] || sachen()}`);
  }
  const fertig = () => fertigZeit > 0 || G.sieg > 0;
  function aufraeumen() { an = null; L.visible = false; for (const f of fluege) if (f.m.parent) f.m.parent.remove(f.m); for (const h of herden) L.remove(h.m); fluege = []; herden = []; dinge = []; G.sieg = 0; G.ball = null; fertigZeit = 0; }

  // Bauklötze oder Gebüsch: ein Ballon platzt, sie läuft weiter. Ohne Ballon ist die Strecke vorbei.
  function absturz(art) {
    if (!an || fertig()) return true;
    const b = ballons[Z.ballons - 1]; Z.ballons--; if (b) { b.visible = false; b.getWorldPosition(v1); v1.y += .5; K.funkeln(v1, ["#ff5a5a", "#ffd23f", "#4fb0e8"][b.userData.i], 12); }
    if (Z.ballons <= 0) return false;
    Z.stolper++; ton.knall(); K.wackeln(.4); if (navigator.vibrate) navigator.vibrate(60); K.bremsen(.75); S.stolper = .5; K.schutz(2.2); K.komboWeg(); kuekenWeg();
    if (art === "hecke") { const ab = K.abschnitte.find(a => a.nr === S.idx); S.s = ab.L - .2; S.abbiegen = ab.dreh; }
    if (Z.ballons === 2) K.meldung("Ein Ballon ist weg!", "Beim dritten geht es von vorn los"); else K.meldung("Nur noch ein Ballon!", "Ist der weg, geht es von vorn los");
    return true;
  }
  function kuekenWeg() { if (Z.erfuellt) return; const h = herden.find(q => q === herden[herden.length - 1] && !q.flucht); if (!h) return; herden.pop(); Z.wert = herden.length; K.meldung("Ein Küken ist weg!", "Sammle ein anderes ein"); const m = h.m, seite = Math.random() < .5 ? -1 : 1, yaw = K.wegYaw(K.abschnitte.find(a => a.nr === S.idx), S.s); fluege.push({ m, von: m.position.clone(), nach: m.position.clone().add(v1.set(cos(yaw) * seite * 5, 0, -sin(yaw) * seite * 5)), t: 0, dauer: 1.2, hoch: .5, huepft: true, ende: true }); }
  function gestolpert() { if (!an) return; Z.stolper++; if (an.id === "w1-kueken") kuekenWeg(); else if (an.id === "w1-gas" && Z.stolper === an.ziel + 1) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel"); }
  const sachen = () => an.kampf ? "Treffer" : an.id === "w1-tor" ? sammelgut : an.id === "w1-kueken" ? "Küken" : "Wimpel";

  function anzeige() {
    if (!an) return ["", ""]; const n = Z.zielNr - S.idx, weit = n > 1 ? `noch ${n} Ecken` : n === 1 ? "noch 1 Ecke" : "gleich im Ziel";
    if (Z.erfuellt) return ["✓", weit];
    if (an.id === "w1-tor") return [`${min(K.sterne, an.ziel)}/${an.ziel}`, `${sammelgut} · ${weit}`];
    if (an.id === "w1-wasser") return [Z.nass ? `${Z.nass}×` : "💧", Z.nass ? `nass · ${weit}` : `trocken · ${weit}`];
    if (an.id === "w1-gas") return [Z.stolper > an.ziel ? `${Z.stolper}×` : `${Z.stolper}/${an.ziel}`, `gestolpert · ${weit}`];
    if (an.kampf) { const n = RUNDEN[min(2, G.runde)].wellen.length - G.welle; return [`${min(Z.wert, an.ziel)}/${an.ziel}`, G.sieg || Z.wert >= an.ziel ? "Treffer" : G.ball || n < 1 ? "Treffer · gelber Ball!" : `Treffer · Ball nach ${n} ${n > 1 ? "Würfen" : "Wurf"}`]; }
    return [`${min(Z.wert, an.ziel)}/${an.ziel}`, `${sachen()} · ${weit}`];
  }

  // je Bild im Lauf, nach Figur und vor Kamera
  function laufBild(dt, laeuft) {
    if (!an) return; const t = performance.now() / 1000, p = K.spieler.gruppe.position, yaw = K.spieler.gruppe.rotation.y;
    ballonGruppe.position.copy(p); ballonGruppe.rotation.y = yaw; ballons.forEach((b, i) => { b.position.set(.42 + i * .2, .95 + (i % 2) * .16, .12 + i * .12); b.rotation.set(-.35 - S.vy * .02 + sin(t * 3 + i * 2) * .09, 0, -.22 - i * .14 + sin(t * 2.3 + i) * .1); });
    tropfenNr = 0;
    for (const d of dinge) {
      if (d.weg || d.nr < S.idx || d.nr > S.idx + 1) continue;
      if (d.art === "wimpel") { d.mesh.rotation.y = K.wegYaw(K.abschnitte.find(a => a.nr === d.nr) || { h: 0 }) + sin(t * 2.4 + d.s) * .35; d.mesh.children[0].position.y = sin(t * 3 + d.s) * .08; }
      else if (d.art === "kueken") { d.mesh.children.length; d.mesh.position.y = LK.wegHoehe(d.mesh.position.z) + abs(sin(t * 7 + d.s)) * .14; }
      else if (d.art === "ball") { d.ring.scale.setScalar(1.45 + sin(t * 9) * .16); if (!fluege.some(f => f.m === d.mesh)) d.mesh.rotation.y += dt * 2; }
      else if (d.art === "wasser") {
        const weit = d.nr === S.idx ? d.s - S.s : 40; if (weit < -3 || weit > 34) { for (const q of d.teile) q.ring.visible = weit > 0; continue; }
        for (const q of d.teile) {
          const ruhe = 1 - weich((weit - 15) / 5), x = q.sp * SPUR * ruhe + sin(t * 2.3 + q.ph) * SPUR * 1.15 * (1 - ruhe); q.x = x; const [a, c] = K.punkt(d.ab, d.s, x), y = LK.wegHoehe(c); q.ring.position.set(a, y + .07, c); q.ring.visible = true;
          const [u, w] = K.punkt(d.ab, d.s, q.seite * (H + .35)); tropfen(u, LK.wegHoehe(w) + .72, w, a, y + .1, c, t + q.ph, handy ? 26 : 38, .34);
        }
      }
    }
    if (wasserNetz) { wasserNetz.count = tropfenNr; wasserNetz.instanceMatrix.needsUpdate = true; wasserNetz.visible = tropfenNr > 0; }
    // Küken laufen in der Spur der Figur hinterher
    if (herden.length && laeuft) {
      const q = spur[0]; if (!q || hypot(q.x - p.x, q.z - p.z) > .12) { spur.unshift({ x: p.x, z: p.z, yaw }); if (spur.length > 90) spur.pop(); }
      herden.forEach((h, i) => { const n = spur[min(spur.length - 1, 7 + i * 5)]; if (!n) return; h.da = min(1, h.da + dt * 3); const k = h.da < 1 ? e(dt, 9) : e(dt, 20); h.m.position.x += (n.x - h.m.position.x) * k; h.m.position.z += (n.z - h.m.position.z) * k; h.m.position.y = LK.wegHoehe(h.m.position.z) + abs(sin(t * 14 + i * 1.3)) * .13; drehen(h.m, n.yaw, e(dt, 10)); h.m.rotation.z = sin(t * 14 + i) * .1; });
    }
    fluege = fluege.filter((f) => {
      f.t = min(1, f.t + dt / f.dauer); const n = f.nachWagen ? wagen.g.getWorldPosition(v2).setY(wagen.g.position.y + 1) : f.nach; f.m.position.lerpVectors(f.von, n, f.t); f.m.position.y += (f.huepft ? abs(sin(f.t * PI * 4)) * .4 : 4 * f.hoch * f.t * (1 - f.t)); if (f.rollt) { f.m.rotation.x -= dt * 12; } else if (!f.huepft) f.m.rotation.y += dt * 6 * (1 - f.t);
      if (f.t < 1) return true; if (f.ring) f.ring.visible = false; if (f.nachWagen || f.ende) L.remove(f.m); else if (!f.rollt) { K.dampf(n.x, n.y + .2, n.z); if (n.distanceTo(p) < 22) ton.schritt(.8); } if (f.dann) f.dann(); return false;
    });
    if (an.wagen && wagen) wagenBild(dt, t);
  }

  // ---------- Bühne: der Garten von oben, zugleich Schauplatz der Filmszenen ----------
  const B = new T.Group(); B.visible = false; K.szene.add(B); let gebaut = false, wasser = null, gaeste = [], buehneAuto = null, buehneTorte = null, scheiben = [], tischTorte = null;
  const ORTE = [[-1.6, 8.2], [2.5, 5], [-2.6, 1.6], [2.4, -1.9], [-2.2, -5.4], [1.5, -9.2]], START = [0, 12.4], BAD = [3.1, -11.6], WEG = (() => { const k = new T.CatmullRomCurve3([START, ...ORTE].map(([x, z]) => V(x, 0, z)), false, "catmullrom", .5); return k.getPoints(140); })();
  const wegAn = (x, z) => { let d = 9; for (let i = 0; i < WEG.length; i += 2) d = min(d, hypot(WEG[i].x - x, WEG[i].z - z)); return min(d - .62, hypot(x - START[0], (z - 14.4) * .9) - 3.6, hypot(x - BAD[0], z - BAD[1]) - 2.1); };
  function bauen() {
    gebaut = true; const b = new Bau(), gl = new Bau(), zw = new Bau(), fest = W.weihnachten;
    { const h = SO.aussicht(new T.CylinderGeometry(80, 80, 170, 40, 1, true).translate(0, 40, 0), { ...SO.AUSSICHT.tag, ort: [.2, .24] }); B.add(h); }   // Naht des Himmels liegt genau bei +z, Filmkameras schauen nie gerade dorthin
    B.add(new Bau().add(new T.PlaneGeometry(90, 90, handy ? 96 : 130, handy ? 96 : 130).rotateX(-PI / 2), fest ? "#e4eef8" : "#62b45e", { ao: 0, fn: (f, o) => { f.lerp(C.set(fest ? "#ffffff" : "#c4e070"), (.5 + .5 * sin(o.x * .9 + sin(o.z * .7) * 1.6)) * .5); if (abs(o.x) > 14 || abs(o.z) > 24) return; const w = wegAn(o.x, o.z) + sin(o.x * 5 + o.z * 3) * .05; if (w < .25) f.lerp(C.set("#f2dcae"), min(1, (.25 - w) / .3)); } }).netz(M.matt, false));
    // Kita-Haus mit rundem Tor, Fenstern und bunten Dachziegeln
    const haus = matrix(-5.6, 0, -13.6, .35); b.add(rbox(6, 3, 3.6, .12, 2), "#ffe2b0", { in: haus, y: 1.5, oben: "#fff2d8", art: 4 });
    b.add(new T.CylinderGeometry(.05, 3.6, 2.1, 4, 1).rotateY(PI / 4), "#e0604c", { in: haus, y: 4, sx: 1.28, sz: .82, oben: "#ff9a78", ao: .3 }).add(rbox(.5, 1.2, .5, .06, 1), "#fff1d6", { in: haus, x: 1.5, y: 4.4, z: -.3 });
    gl.add(SO.bogen(1.1, 1.9), "#4fa0c8", { in: haus, y: 0, z: 1.82, ao: 0 }); b.add(SO.bogenRahmen(1.1, 1.9, .14, .1), "#ffffff", { in: haus, z: 1.8, ao: 0 });
    for (const x of [-1.9, 1.9]) { gl.add(rbox(1.1, 1, .06, .03, 1), "#8fd4ee", { in: haus, x, y: 1.65, z: 1.82, oben: "#d8f6ff", ao: 0 }); b.add(rbox(1.34, .12, .24, .04, 1), "#ffffff", { in: haus, x, y: 1.08, z: 1.88, ao: 0 }).add(rbox(.07, 1, .1, .02, 1), "#ffffff", { in: haus, x, y: 1.65, z: 1.86, ao: 0 }); for (let i = 0; i < 4; i++) gl.add(kugel(.12, 8, 6), BUNT[i], { in: haus, x: x - .42 + i * .28, y: 1.24, z: 1.96, ao: 0 }); }
    // Gartentor bei der ersten Strecke
    const tor = matrix(ORTE[0][0] - .1, 0, ORTE[0][1] - 1.35, .55); for (const s of [-1, 1]) b.add(rzyl(.12, .1, 1.7, .04, 12), "#fff4e0", { in: tor, x: s * .95, y: .85, art: 2 }).add(kugel(.16, 10, 8), "#ffb93e", { in: tor, x: s * .95, y: 1.75, ao: 0 }); b.add(SO.rohr([[-.95, 1.6, 0], [-.6, 2.15, 0], [0, 2.35, 0], [.6, 2.15, 0], [.95, 1.6, 0]], .07, 20, 7), "#4f9f5a", { in: tor, art: 1, ao: 0 }); for (let i = 0; i < 7; i++) { const w = PI * (i + .5) / 7; gl.add(kugel(.11, 8, 6), BUNT[i % 5], { in: tor, x: -cos(w) * .92, y: 1.62 + sin(w) * .72, z: .06, ao: 0 }); }
    // Wimpelpfosten, Kükenstall, Rasensprenger, Reifenspur, Planschbecken
    { const [x, z] = ORTE[1]; for (const s of [-1, 1]) b.add(rzyl(.07, .06, 2, .02, 9), "#fff4e0", { x: x + .4 + s * 1.5, y: 1, z: z - 1.1 + s * .3, art: 2 }); kette(zw, [x - 1.1, 1.95, z - 1.4], [x + 1.9, 1.95, z - .8], .3, 8, 1.1); }
    { const m = matrix(ORTE[2][0] - 1.9, 0, ORTE[2][1] - .7, .7); b.add(rbox(1.5, 1, 1.1, .06, 1), "#e8a860", { in: m, y: .7, oben: "#ffd49a", art: 2 }).add(rbox(1.9, .1, .9, .04, 1), "#d9584c", { in: m, y: 1.44, z: .36, rx: .55, ao: 0 }).add(rbox(1.9, .1, .9, .04, 1), "#d9584c", { in: m, y: 1.44, z: -.36, rx: -.55, ao: 0 }); gl.add(new T.CircleGeometry(.27, 18), "#5a3a3a", { in: m, y: .62, z: .565, ao: 0 }); for (const [a, c] of [[.9, 1], [.3, 1.35], [1.3, .5]]) { const k = matrix(ORTE[2][0] - 1.9 + a, 0, ORTE[2][1] - .7 + c, a * 3); b.add(kugel(.2, 10, 8), "#ffc22e", { in: k, y: .2, sz: 1.2, oben: "#fff08a" }).add(kugel(.14, 9, 7), "#ffd04a", { in: k, y: .43, z: -.13, ao: 0 }).add(kugel(.05, 6, 5), "#ff7a2e", { in: k, y: .42, z: -.28, ao: 0 }); } }
    { const [x, z] = ORTE[3]; gl.add(rzyl(.24, .2, .14, .04, 14), "#e8392f", { x: x + 1.6, y: .07, z: z - .5 }).add(rzyl(.06, .05, .6, .02, 9), "#ffd23f", { x: x + 1.6, y: .4, z: z - .5, ao: 0 }).add(kugel(.14, 12, 9), "#2f9fd8", { x: x + 1.6, y: .74, z: z - .5, ao: 0 }); }
    { const [x, z] = ORTE[4]; for (let i = 0; i < 3; i++) b.add(new T.TorusGeometry(.42, .17, 9, 20), i % 2 ? "#5a5478" : "#3a3560", { x: x - 1.75, y: .17 + i * .3, z: z - .4 + sin(i * 2) * .06, rx: PI / 2, ao: .1 }); for (let i = 0; i < 4; i++) gl.add(rbox(.34, .34, .34, .06, 1), BUNT[i], { x: x - 1 + (i % 2) * .4, y: .17 + (i > 2 ? .34 : 0), z: z - 1.35 + floor(i / 2) * .1, ry: i * .7 }); }
    gl.add(new T.TorusGeometry(1.85, .24, 12, 44), "#4fb0e8", { x: BAD[0], y: .3, z: BAD[1], rx: PI / 2, oben: "#a8e4ff", ao: .15, fn: (f, o) => { if (sin(Math.atan2(o.x - BAD[0], o.z - BAD[1]) * 9) > .1) f.lerp(C.set("#fff8ee"), .85); } }).add(new T.TorusGeometry(1.8, .2, 10, 44), "#ff8a5c", { x: BAD[0], y: .62, z: BAD[1], rx: PI / 2, ao: 0 });
    wasser = new T.Mesh(new T.CircleGeometry(1.75, 40).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: { zeit: W.stil.U.sZeit }, vertexShader: "varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: `varying vec2 p; uniform float zeit; void main() { float a = sin(p.x * 4.1 + zeit + sin(p.y * 3.3 - zeit * .7) * 1.4) * sin(p.y * 4.7 - zeit * .8 + sin(p.x * 2.9 + zeit * .5)); vec3 f = mix(vec3(.12, .56, .8), vec3(.5, .9, .95), .45 + .3 * a) + smoothstep(.7, .95, a) * .4; gl_FragColor = vec4(f, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); wasser.position.set(BAD[0], .55, BAD[1]); B.add(wasser);
    // Festplatz: Tisch mit Decke, Teller, Wimpelketten zwischen vier Pfosten
    gl.add(rbox(2.5, .12, 1.3, .05, 2), "#fff8ee", { y: .82, z: 14.2, ao: 0 }).add(rbox(2.54, .34, 1.34, .05, 2), "#ff9ab4", { y: .7, z: 14.2, oben: "#ffd0dc", ao: .1 }); for (const x of [-1, 1]) for (const z of [-.45, .45]) b.add(rzyl(.06, .06, .6, .02, 8), "#d98a5a", { x, y: .3, z: 14.2 + z, art: 2 });
    for (const x of [-.92, .92]) gl.add(rzyl(.2, .16, .03, .01, 16), BUNT[x > 0 ? 2 : 3], { x, y: .9, z: 14.4, ao: 0 }).add(rzyl(.07, .06, .16, .02, 12), "#ffb93e", { x: x * .72, y: .96, z: 14.45, ao: 0 });
    for (const [x, z] of [[-3.3, 12.2], [3.3, 12.2], [-3.5, 16.2], [3.5, 16.2]]) b.add(rzyl(.08, .07, 2.7, .03, 10), "#fff4e0", { x, y: 1.35, z, art: 2 }).add(kugel(.13, 10, 8), "#ffb93e", { x, y: 2.75, z, ao: 0 });
    kette(zw, [-3.3, 2.6, 12.2], [3.3, 2.6, 12.2], .45, 15, 1.1); kette(zw, [-3.5, 2.6, 16.2], [-3.3, 2.6, 12.2], .35, 9, 1.1); kette(zw, [3.5, 2.6, 16.2], [3.3, 2.6, 12.2], .35, 9, 1.1);
    // Bäume und Hecke rundum
    for (const [x, z, s, u, o] of [[-6.4, 9.6, 1.2, "#2f9a6a", "#d0ee7c"], [6.2, 8.6, 1.35, "#e0608a", "#ffd0dc"], [-6.8, 4.2, 1.35, "#3f9a70", "#c8e87c"], [6.6, 1.4, 1.3, "#2f9a6a", "#d8ec84"], [-6.6, -2.6, 1.2, "#e0608a", "#ffc4d4"], [6.9, -5.6, 1.45, "#e8864a", "#ffe08a"], [-10, -8, 1.9, "#3f9a70", "#d0ee7c"], [9.6, -12.6, 1.9, "#2f9a6a", "#d8ec84"], [-1.4, -17.6, 1.8, "#e8864a", "#ffe08a"], [4.6, -18.2, 1.9, "#3f9a70", "#c8e87c"], [-10.6, 13, 1.8, "#2f9a6a", "#d0ee7c"], [10.4, 14, 1.8, "#3f9a70", "#d8ec84"]]) SO.baum(b, x, z, s, fest ? "#4a8a8a" : u, fest ? "#f4faff" : o, "#8a5a5a", x + z);
    for (let i = 0; i < 26; i++) { const w = i / 26 * PI * 2, x = sin(w) * 9.4, z = -1 + cos(w) * 19; if (z > 15 && abs(x) < 6) continue; b.add(SO.busch(.95, i * 1.7, 2, .15), fest ? "#4a8a8a" : "#2f8a5c", { x, y: .5, z, oben: fest ? "#f4faff" : i % 2 ? "#c4e070" : "#98d070", ao: .45 }); }
    B.add(b.netz(M.matt), gl.netz(M.glanz), zw.netz(M.zwei, false));
    const frei = (x, z) => wegAn(x, z) < .3; if (!fest) { B.add(SO.gras(handy ? 700 : 1500, [-8.4, 8.4, -14, 16], { unten: "#3f9a58", oben: "#d4ec70", hoch: .2, halme: handy ? 5 : 7, frei })); B.add(SO.blumen(handy ? 150 : 340, [-8, 8, -13, 15.6], undefined, { hoch: .22, gross: .08, frei })); }
    // Haltepunkte: runde Trittsteine, die nach und nach golden werden
    const platte = new Bau().add(rzyl(.82, .78, .16, .06, 30), "#ffffff", { y: .08, oben: "#ffffff", ao: .15 }).geo();
    ORTE.forEach(([x, z]) => { const mat = new T.MeshStandardMaterial({ color: "#cfc6d8", roughness: .5 }), m = new T.Mesh(platte, mat); m.position.set(x, .02, z); m.receiveShadow = true; B.add(m); scheiben.push(m); });
    tischTorte = torteBauen(new Bau(), .8).netz(M.glanz); tischTorte.position.set(0, .88, 14.2); B.add(tischTorte);
    buehneTorte = torteBauen(new Bau(), .8).netz(M.glanz); buehneTorte.visible = false; B.add(buehneTorte);
    B.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.matrixAutoUpdate = true; }); K.waermen(B);
  }
  function leute() {                                      // Gäste und Anja mit Auto erst bauen, wenn ein Film läuft
    if (!gaeste.length) for (const id of ["hase", "igel", "leo", "giraffe"]) if (id !== K.figur() && gaeste.length < 3) { const f = W.figurBauen(id); f.gruppe.visible = false; B.add(f.gruppe); gaeste.push(f); }
    if (!buehneAuto || buehneAuto.wer !== jagd()) { if (buehneAuto) B.remove(buehneAuto.g); buehneAuto = gespann(); buehneAuto.g.visible = false; B.add(buehneAuto.g); }
  }

  // ---------- Karte ----------
  const ui = document.createElement("div"); ui.className = "ab-ui"; ui.hidden = true;
  const KERZE = '<svg viewBox="0 0 24 34" aria-hidden="true"><path class="fl" d="M12 1.5c3.6 4.2 4.6 6.3 4.6 8.4a4.6 4.6 0 0 1-9.2 0C7.4 7.8 8.4 5.700 12 1.500Z"/><rect class="st" x="7.500" y="16" width="9" height="17" rx="2.500"/><path class="do" d="M12 13v4"/></svg>';
  ui.innerHTML = `<button type="button" class="panel-x ab-x" aria-label="Karte schließen"></button><p class="ab-stand">${KERZE}<b></b><small></small></p><div class="ab-pins"></div>
    <div class="ab-karte"><p class="ab-grund" role="status"></p><h3 class="ab-name"></h3><ul class="ab-kerzen"></ul><div class="ab-tun"><button type="button" class="pill ghost ab-film">Film</button><button type="button" class="pill ghost ab-dorf">Ins Dorf</button><button type="button" class="pill ghost ab-wieder">Nochmal</button><button type="button" class="pill ab-los">Los</button></div></div>
    <button type="button" class="ab-weiter" hidden>Überspringen</button>`;
  K.rahmen.append(ui); const $ = (s) => ui.querySelector(s), pins = ORTE.map((_, i) => { const p = document.createElement("button"); p.type = "button"; p.className = "ab-pin"; p.addEventListener("click", () => waehle(i)); $(".ab-pins").append(p); return p; });
  let gewaehlt = 0, held = 0, film = null, ergebnis = null, hell = 0, neuKamera = true; const kPos = V(), kZiel = V(), licht = { weit: 16, ort: [0, -1] };
  const naechste = () => { for (let i = 0; i < STRECKEN.length; i++) if (offen(i) && !(kerzen(i) & 1)) return i; for (let i = 0; i < BOSS; i++) if (zahlVon(kerzen(i)) < 3) return i; return BOSS; };
  const wegStelle = (i) => { let b = 0, d = 1e9; WEG.forEach((p, k) => { const q = hypot(p.x - ORTE[i][0], p.z - ORTE[i][1]); if (q < d) { d = q; b = k; } }); return b; };
  function waehle(i) { if (!offen(i)) { const p = pins[i]; p.classList.remove("nein"); void p.offsetWidth; p.classList.add("nein"); $(".ab-grund").textContent = `Erst Strecke ${1 + STRECKEN.findIndex((_, k) => !(kerzen(k) & 1))} schaffen`; $(".ab-grund").hidden = false; return; } if (gewaehlt !== i) { ergebnis = null; ton.spur(); } gewaehlt = i; zeigen(); }
  // nach einem Sieg führt der große Knopf sofort zur nächsten Strecke, „Nochmal“ steht klein daneben
  const danach = () => { const i = ergebnis && ergebnis.gewonnen && !ergebnis.strecke.kampf ? naechste() : gewaehlt; return i === BOSS && kerzen(BOSS) & 1 ? gewaehlt : i; };
  function zeigen() {
    const s = STRECKEN[gewaehlt], k = kerzen(gewaehlt), nochmal = ergebnis && !ergebnis.gewonnen && ergebnis.grund;
    $(".ab-stand b").textContent = `${alleKerzen()}/${BOSS * 3}`; $(".ab-name").textContent = s.name; const auto = wagenStand(konto), weiter = danach() !== gewaehlt; $(".ab-stand small").textContent = auto && auto.gold ? "" : alleKerzen() < BOSS * 3 ? `Alle ${BOSS * 3}: goldenes Rutschauto` : "Jetzt noch die Festtorte";
    $(".ab-grund").textContent = ergebnis ? (ergebnis.gewonnen ? `${ergebnis.frisch && auto && auto.gold ? "Dein Rutschauto ist jetzt golden!" : "Geschafft!"} +${ergebnis.sterne + ergebnis.lohn} ★` : ergebnis.grund) : ""; $(".ab-grund").hidden = !$(".ab-grund").textContent;
    const zeilen = s.kampf ? [[1, s.aufgabe]] : [[1, "Komm ins Ziel"], [2, s.aufgabe], [4, "Behalte alle drei Ballons"]];
    $(".ab-kerzen").innerHTML = zeilen.map(([b, t]) => `<li class="${k & b ? "an" : ""}${ergebnis && ergebnis.frisch & b ? " neu" : ""}">${KERZE}<span>${t}</span>${!(k & b) || ergebnis && ergebnis.frisch & b ? `<em>+${s.kampf ? LOHN * 5 : LOHN} ★</em>` : ""}</li>`).join("")
      + (s.kampf ? `<li class="ab-preis"><b>🎁</b><span>${!auto ? "Rutschauto für dein Dorf" : auto.gold ? "Goldenes Rutschauto im Dorf" : "Rutschauto steht im Dorf"}</span></li>` : "");
    $(".ab-wieder").hidden = !weiter; $(".ab-dorf").hidden = !(s.kampf && auto); $(".ab-los").textContent = weiter ? "Weiter" : nochmal || k & 1 ? "Nochmal" : "Los"; $(".ab-film").hidden = weiter || !((gewaehlt === 0 && stand().film) || (s.kampf && stand().film > 1));
    pins.forEach((p, i) => { const z = kerzen(i), frei = offen(i); p.className = `ab-pin${frei ? "" : " zu"}${i === gewaehlt ? " da" : ""}${z & 1 ? " fertig" : ""}`; p.setAttribute("aria-label", `${STRECKEN[i].name}${frei ? "" : ", noch zu"}`); p.innerHTML = `<b>${i === BOSS ? "🎂" : frei ? i + 1 : "🔒"}</b><span>${i === BOSS || !frei ? "" : [1, 2, 4].map(b => `<i class="${z & b ? "an" : ""}"></i>`).join("")}</span>`; });
    if (gebaut) scheiben.forEach((m, i) => m.material.color.set(kerzen(i) & 1 ? "#ffc93c" : offen(i) ? "#fff4e0" : "#a89fb8"));
  }
  $(".ab-los").addEventListener("click", () => { if (!film) losGehts(danach()); }); $(".ab-wieder").addEventListener("click", () => { if (!film) losGehts(gewaehlt); }); $(".ab-dorf").addEventListener("click", () => { if (!film) K.dorf(); }); $(".ab-x").addEventListener("click", () => K.zu()); $(".ab-film").addEventListener("click", () => filmAn(gewaehlt === BOSS ? "schluss" : "anfang")); $(".ab-weiter").addEventListener("click", () => film && filmAus());
  function losGehts(i) { zu(); K.blende(1); hell = 1; const s = STRECKEN[i]; K.los(s); K.meldung(s.name, s.kampf ? "Weich aus und warte auf den gelben Ball" : s.aufgabe); aufhellen(); }
  function aufhellen() { const t0 = performance.now(), f = () => { const w = 1 - (performance.now() - t0) / 450; if (an && fertig()) return; K.blende(max(0, w)); if (w > 0) requestAnimationFrame(f); else hell = 0; }; f(); }
  function werten(erg) {                                  // vor dem Zurückkehren auf die Karte: Kerzen eintragen
    const a = stand(), i = STRECKEN.indexOf(erg.strecke), alt = a.k[erg.strecke.id] | 0; erg.frisch = erg.kerzen & ~alt; erg.lohn = zahlVon(erg.frisch) * (erg.strecke.kampf ? LOHN * 5 : LOHN); a.k[erg.strecke.id] = alt | erg.kerzen; konto.sterne += erg.lohn; erg.i = i; if (an) aufraeumen();
  }
  function auf(erg) {
    if (!gebaut) bauen(); B.visible = true; ui.hidden = false; neuKamera = true; ergebnis = erg && (erg.gewonnen || erg.grund) ? erg : null; hell = 1; K.blende(1);
    if (erg) { held = wegStelle(erg.i); gewaehlt = erg.gewonnen && !erg.strecke.kampf && erg.frisch & 1 ? erg.i : erg.i; } else { gewaehlt = naechste(); held = wegStelle(gewaehlt); }
    zeigen();
    if (erg && erg.gewonnen && erg.strecke.kampf && !(stand().film > 1)) filmAn("schluss"); else if (!stand().film) filmAn("anfang");
    else if (erg && erg.gewonnen) { if (erg.frisch) ton.rekord(); else ton.ende(); weiterTakt = .001; } else if (ergebnis) ton.ende();
  }
  let weiterTakt = 0;                                     // sind alle Kerzen einer Strecke an, wandert die Figur von selbst zur nächsten
  function zu() { B.visible = false; ui.hidden = true; if (film) { film = null; ui.classList.remove("film"); } for (const g of gaeste) g.gruppe.visible = false; if (buehneAuto) buehneAuto.g.visible = false; weiterTakt = 0; ergebnis = null; }

  // ---------- Filmszenen ----------
  function filmAn(art) {
    leute(); film = { art, t: 0, dauer: art === "anfang" ? 14.6 : 11.6, da: new Set() }; ui.classList.add("film"); $(".ab-weiter").hidden = false; neuKamera = true; hell = 1; ergebnis = art === "schluss" ? ergebnis : null;
    gaeste.forEach((g) => { g.gruppe.visible = true; }); buehneAuto.g.visible = true; buehneTorte.visible = false; buehneTorte.rotation.set(0, 0, 0); tischTorte.visible = true;
    buehneAuto.fahrer.gruppe.position.set(0, .1, .18); buehneAuto.fahrer.gruppe.rotation.y = 0; buehneAuto.k.rotation.set(0, 0, 0); buehneAuto.k.position.set(0, 0, 0);
  }
  function filmAus() {
    const a = stand(), n = film.art === "anfang" ? 1 : 2, erst = !((a.film | 0) >= n); a.film = max(a.film | 0, n); if (erst) K.speichern(); film = null; ui.classList.remove("film"); $(".ab-weiter").hidden = true; gaeste.forEach((g) => { g.gruppe.visible = false; }); buehneAuto.g.visible = false; buehneTorte.visible = false; tischTorte.visible = true; neuKamera = true; hell = 1; const s = K.spieler; haltung(s, "steht", 0); zeigen();
  }
  const einmal = (n, t, f) => { if (film.t >= t && !film.da.has(n)) { film.da.add(n); f(); } };
  const schau = (g, x, z, k = 1) => drehen(g, Math.atan2(g.position.x - x, g.position.z - z), k);
  const kameraAuf = (p, z, u = 1) => { if (u >= 1) { kPos.set(...p); kZiel.set(...z); } else { kPos.lerp(v1.set(...p), u); kZiel.lerp(v1.set(...z), u); } };
  const mix3 = (a, b, u) => a.map((q, i) => q + (b[i] - q) * u);
  const PLATZ = [[-1.5, 14.75], [1.5, 14.75], [1.55, 13.5]];
  function anfang(dt, t) {
    const f = film.t, s = K.spieler, g = s.gruppe, A = buehneAuto, a = A.g, hoch = K.kamera.aspect < .8, w = hoch ? 1.35 : 1;
    // Gäste klatschen, erschrecken, schauen hinterher
    gaeste.forEach((q, i) => { const [x, z] = PLATZ[i]; q.gruppe.position.set(x, 0, z); if (f < 6.4) { schau(q.gruppe, 0, 13.6); haltung(q, "klatschen", t + i * .4); } else { schau(q.gruppe, a.position.x, a.position.z, e(dt, 5)); haltung(q, f < 8.4 ? "schreck" : "steht", t + i, teil(f, 6.4 + i * .1, 6.9 + i * .1)); } });
    // Auto: braust von rechts heran, bremst vor dem Tisch, fährt auf dem Weg davon
    if (f < 3) a.position.set(14, 0, 11.8); else if (f < 4.7) { const u = 1 - (1 - teil(f, 3, 4.7)) ** 2.2; a.position.set(13 - 11.8 * u, 0, 11.8); a.rotation.y = PI / 2; A.rollen(dt * 14 * (1 - u)); }
    else if (f < 7.2) { a.position.set(1.2, 0, 11.8); a.rotation.y = PI / 2; }
    else { const u = (1 - (1 - teil(f, 7.2, 14.8)) ** 2) * .97, k = min(WEG.length - 2, floor(u * (WEG.length - 1))), p = WEG[k], n = WEG[k + 1], fr = u * (WEG.length - 1) - k; v2.set(p.x + (n.x - p.x) * fr, 0, p.z + (n.z - p.z) * fr); if (f < 7.7) a.position.lerp(v2, e(dt, 6)); else a.position.copy(v2); drehen(a, Math.atan2(p.x - n.x, p.z - n.z), e(dt, 7)); A.rollen(dt * 7); if ((film.rauch = (film.rauch || 0) - dt) < 0) { film.rauch = .1; K.dampf(a.position.x, .3, a.position.z + 1); } }
    A.k.position.y = abs(sin(t * 13)) * .02; A.k.rotation.z = f > 3 && f < 4.9 ? -.05 : 0; haltung(A.fahrer, "sitz", t); if (f > 5 && f < 6.6) { A.fahrer.gruppe.rotation.y = -PI / 2 * weich(teil(f, 5, 5.3)) * (1 - weich(teil(f, 6.2, 6.6))); A.fahrer.arme.forEach((q) => { q.oben.rotation.x = 1.5 + sin(teil(f, 5.1, 6.4) * PI) * .9; }); } else A.fahrer.gruppe.rotation.y = 0;
    // Torte: vom Tisch im Bogen auf die Ladefläche
    A.torte.visible = f > 6.3; tischTorte.visible = f < 5.4; buehneTorte.visible = f >= 5.4 && f <= 6.3; if (buehneTorte.visible) { const u = weich(teil(f, 5.4, 6.3)); A.torte.getWorldPosition(v2); buehneTorte.position.set(0, .88, 14.2).lerp(v2, u); buehneTorte.position.y += sin(u * PI) * 1.1; }
    // eigene Figur: klatscht, erschrickt, stampft auf, läuft los
    if (f < 11) { g.position.set(-.85, 0, 13.05); if (f < 6.4) { schau(g, -.2, 15.5); haltung(s, "klatschen", t); } else { schau(g, a.position.x, a.position.z, e(dt, 6)); haltung(s, f < 8 ? "schreck" : "steht", t, teil(f, 6.4, 6.9)); } }
    else { const u = teil(f, 11.7, 14.6); if (f < 11.7) { haltung(s, "jubel", t, .7); } else { g.position.z = 13.05 - 6 * u * (1 + u * .4); g.position.x = -.85 - .5 * u; haltung(s, "lauf", t); schau(g, g.position.x + .15, g.position.z - 1, e(dt, 9)); } }
    einmal("hupe", 2.9, () => ton.anja()); einmal("brems", 4.2, () => { ton.schubs(); K.wackeln(.2); }); einmal("klau", 5.4, () => ton.ducken()); einmal("schreck", 6.4, () => ton.stolpern()); einmal("weg", 7.2, () => ton.abflug()); einmal("mut", 11, () => ton.booster());
    if (f < 3) { const u = weich(f / 3); kameraAuf(mix3([-1.8, 2.9, 22 + w], [0, 2.4, 20.2 + w], u), [0, .95, 14]); }
    else if (f < 5) kameraAuf([-.9, 2.5, 19.8 + w], [.3, 1, 13]);
    else if (f < 7.2) { const u = weich(teil(f, 5, 7.2)); kameraAuf(mix3([-3.7, 2, 7.6], [-3.1, 1.8, 8], u), [.75, 1.05, 12.2]); }   // vor dem Gartentor, sonst verdeckt der Bogen das Auto
    else if (f < 10.8) { const u = weich(teil(f, 7.2, 10.8)); kameraAuf(mix3([.6, 2.6, 19.4 + w], [.4, 4.6, 18.4 + w], u), [a.position.x * .7, .9, max(2, a.position.z - .5)]); }
    else if (f < 11.9) kameraAuf([-3.5 - w * .35, 1.3, 10.3 - w * .35], [-.85, .95, 13.05]);
    else { const u = weich(teil(f, 11.9, 14.6)); kameraAuf(mix3([-.3, 2.9, 17 + w], [-.4, 8, 21], u), mix3([-.8, .8, 11], [-.4, 0, 4], u)); }
  }
  function schluss(dt, t) {
    const f = film.t, s = K.spieler, g = s.gruppe, A = buehneAuto, a = A.g, w = K.kamera.aspect < .8 ? 1.35 : 1, F = A.fahrer.gruppe, [bx, bz] = BAD;
    if (f < 5.4) {                                        // am Planschbecken
      const u = teil(f, 0, 1.25); gaeste.forEach((q) => { q.gruppe.visible = false; }); tischTorte.visible = false; a.visible = true;
      a.position.set(bx - .2, 0, bz + 7.6 - 4.6 * (1 - (1 - u) ** 1.6)); a.rotation.y = 0; A.k.rotation.y = sin(u * PI * 2) * .5 * (1 - u); A.k.rotation.x = u >= 1 ? .22 * max(0, 1 - teil(f, 1.25, 1.8)) * -1 : 0; A.rollen(dt * 5 * (1 - u));
      if (f < 1.25) { haltung(A.fahrer, "sitz", t); F.position.set(0, .1, .18); F.rotation.y = 0; } else { const q = teil(f, 1.25, 2.15); haltung(A.fahrer, q < 1 ? "fliegt" : "sitz", t); F.position.set(.2 * q, .1 + sin(q * PI) * 1.9 + .02 * q, .18 - 3.05 * q); F.rotation.y = q * PI; if (q >= 1) A.fahrer.arme.forEach((x, i) => { x.oben.rotation.set(sin(t * 6 + i) * .2, 0, (i ? 1 : -1) * 1); }); }
      A.torte.visible = f < 1.25; buehneTorte.visible = f >= 1.25; const zx = bx - 2.7, zz = bz + 3.1;
      if (f >= 1.25) { const q = teil(f, 1.25, 3.3); buehneTorte.position.set(a.position.x + (zx - a.position.x) * q, 1 + (q < 1 ? 4 * 2.2 * q * (1 - q) : 0) + .92 * q, a.position.z + 1.1 + (zz - .25 - a.position.z - 1.1) * q); buehneTorte.rotation.set(0, q * 7, sin(q * PI) * .25); }
      const lauf = teil(f, .7, 2.9); g.visible = true; g.position.set(zx - .3 * (1 - lauf), 0, zz + 5 * (1 - lauf)); if (lauf < 1) { haltung(s, "lauf", t); g.rotation.y = 0; if (lauf > .55) s.arme && s.arme.forEach((x) => { x.oben.rotation.set(2.4, 0, 0); }); } else { drehen(g, PI * .92, e(dt, 6)); haltung(s, "hebt", t); }
      einmal("rutsch", .1, () => ton.schubs()); einmal("hui", 1.25, () => ton.sprung()); einmal("platsch", 2.12, () => { ton.knall(); K.wackeln(.3); for (let i = 0; i < 3; i++) K.konfetti(bx, .8, bz, ["#ffffff", "#8fdcff", "#5fb8f0"], 22, 1.1 + i * .25); }); einmal("fang", 3.3, () => { ton.rekord(); K.konfetti(zx, 2.8, zz, BUNT, 20, .8); });
      if (f < 2.7) kameraAuf([bx - 2.4, 3.1, bz + 8 * w], [bx - 1.1, 1 + .7 * weich(teil(f, 1.2, 1.9)), bz + 1.2]); else { const q = weich(teil(f, 2.7, 5.4)); kameraAuf(mix3([zx + .7, 1.9, zz + 5.2 * w], [zx + .3, 1.6, zz + 4.3 * w], q), [zx, 1.35, zz]); }
    } else {                                              // das Fest
      a.visible = true; if (!film.da.has("fest")) { film.da.add("fest"); hell = 1; ton.rekord(); a.position.set(-5.2, 0, 13.4); a.rotation.y = -.6; A.k.rotation.set(0, 0, 0); A.torte.visible = false; buehneTorte.visible = false; tischTorte.visible = true; F.position.set(0, 0, 0); } A.rollen(0);
      gaeste.forEach((q, i) => { const [x, z] = PLATZ[i]; q.gruppe.visible = true; q.gruppe.position.set(i === 2 ? 2.7 : x, 0, i === 2 ? 14.3 : 12.75); schau(q.gruppe, x * .7, 20); haltung(q, "jubel", t + i * .5, .8); });
      a.updateMatrixWorld(); v2.set(-.72, 0, 12.6); a.worldToLocal(v2); F.position.copy(v2); F.rotation.y = PI - a.rotation.y; haltung(A.fahrer, "klatschen", t); g.position.set(.62, 0, 12.6); g.rotation.y = PI; haltung(s, "jubel", t);
      if ((film.funke = (film.funke || 0) - dt) < 0) { film.funke = .55; K.konfetti((Math.random() - .5) * 5, 2.4 + Math.random(), 12.5, BUNT, 14, .8); v1.set(-.72, 1.1, 12.7); K.funkeln(v1, "#8fdcff", 3); }
      const q = weich(teil(f, 5.4, 11.2)); kameraAuf(mix3([.8, 1.9, 19 + w * .4], [0, 3.6, 21.5 + w * 1.6], q), mix3([0, 1.1, 13.4], [0, 1.3, 13], q));
    }
  }

  // ---------- Bild der Bühne ----------
  function bild(dt, t, kam) {
    const s = K.spieler, g = s.gruppe, hoch = kam.aspect < .8, b = K.huelle.clientWidth || 1, h = K.huelle.clientHeight || 1; let fov = 46, vx = 0, vy = 0;
    if (hell > 0) { hell = max(0, hell - dt / .45); K.blende(hell); }
    if (film) {
      film.t += dt; (film.art === "anfang" ? anfang : schluss)(dt, t); fov = hoch ? 52 : 40; const ort = film.art === "schluss" && film.t < 5.4 ? [BAD[0] - 1, BAD[1] + 3] : [kZiel.x, kZiel.z]; licht.weit = 9; licht.ort = ort;
      if (film.t > film.dauer - .4) K.blende(min(1, (film.t - film.dauer + .4) / .4)); if (film.t >= film.dauer) filmAus();
    } else {
      const ziel = wegStelle(gewaehlt), d = ziel - held, geht = abs(d) > .5; held += sign(d) * min(abs(d), dt * 26); const k = max(0, min(WEG.length - 2, floor(held))), p = WEG[k], n = WEG[k + 1], fr = held - k; g.position.set(p.x + (n.x - p.x) * fr, .17, p.z + (n.z - p.z) * fr);
      if (geht) { const q = d > 0 ? 1 : -1; drehen(g, Math.atan2((p.x - n.x) * q, (p.z - n.z) * q), e(dt, 10)); haltung(s, "lauf", t); } else { drehen(g, PI, e(dt, 6)); haltung(s, ergebnis && ergebnis.gewonnen ? "jubel" : "steht", t, .8); }
      g.scale.setScalar(1.25); if (weiterTakt && (weiterTakt += dt) > 2.6) { weiterTakt = 0; const i = naechste(); if (ergebnis && ergebnis.frisch & 1 && zahlVon(kerzen(gewaehlt)) === 3 && i !== gewaehlt) { gewaehlt = i; ergebnis = null; zeigen(); ton.spur(); } }
      licht.weit = 17; licht.ort = [0, -1]; if (hoch) { fov = 44; kPos.set(sin(t * .14) * .5, 25.5, 24.5); kZiel.set(0, 0, -1.2); vy = h < 620 ? .19 : .145; } else { fov = 38; kPos.set(sin(t * .14) * .5, 24, 27); kZiel.set(0, 0, -.6); vx = .2; }
    }
    if (film) g.scale.setScalar(1);
    kam.position.copy(kPos); kam.fov = fov; if (vx || vy) kam.setViewOffset(b, h, vx * b, vy * h, b, h); else if (kam.view && kam.view.enabled) kam.clearViewOffset(); kam.updateProjectionMatrix(); kam.lookAt(kZiel); kam.updateMatrixWorld(); neuKamera = false;
    if (!film) pins.forEach((p, i) => { v1.set(ORTE[i][0], .2, ORTE[i][1] + 1.05).project(kam); p.style.transform = `translate(${((v1.x * .5 + .5) * b).toFixed(1)}px, ${((.5 - v1.y * .5) * h).toFixed(1)}px) translate(-50%, -30%)`; });
  }

  return { STRECKEN, beginnen, verteilen, schritt, laufBild, absturz, gestolpert, anzeige, fertig, werten, auf, zu, zeigen, bild, licht, stand: () => ({ Z, G, gewaehlt, film, dinge, an, fertigZeit, B, L }) };
}

// Abenteuer, Welt 8 (Unterwasser-Riff): Strecken, Spielregeln und Endkampf gegen Krakina Tintenfass. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
// Jeder Abschnitt wird beim ersten Hindernis ganz geplant (planen), die Abstände gehören also dieser Datei. Gesetzt wird nur mit K.zufall().
export const STRECKEN = [
  { id: "w8-1", name: "Zur Riesenmuschel", aufgabe: "Sammle 14 Perlen", ziel: 14, mass: "sammeln", wort: "Perlen", laenge: 7, zone: 7, seed: 8610, typen: ["plan"] },
  { id: "w8-2", name: "Seepferdchen", aufgabe: "Bring 6 Seepferdchen mit", ziel: 6, mass: "sammeln", wort: "Seepferdchen", fort: "Ein Seepferdchen ist weg!", laenge: 7, zone: 7, seed: 8481, typen: ["plan"] },
  { id: "w8-3", name: "Blasenlift", aufgabe: "Steig in 8 Luftblasen", ziel: 8, mass: "sammeln", wort: "Luftblasen", laenge: 7, zone: 7, seed: 8593, typen: ["plan"] },
  { id: "w8-4", name: "Tintenwolken", aufgabe: "Lauf höchstens zweimal in die Tinte", ziel: 2, mass: "hoechstens", eigen: true, wort: "in der Tinte", laenge: 7, zone: 7, seed: 8628, typen: ["plan"] },
  { id: "w8-5", name: "Quallendisco", aufgabe: "Stolpere höchstens dreimal", ziel: 3, mass: "hoechstens", wort: "gestolpert", laenge: 7, zone: 7, seed: 8667, typen: ["plan"] },
  { id: "w8-boss", name: "Krakina Tintenfass", aufgabe: "Kitzel Krakina dreimal", tipp: "Steig in 3 Blasen und kitzel Krakina", ziel: 3, wort: "gekitzelt", laenge: 1e6, lang: 80, zone: 7, seed: 8606, typen: [], kampf: true, lied: 18 },
];
const { sin, cos, PI, min, max, abs, floor, sign, hypot } = Math, SPUREN = [-1, 0, 1];

// Fangarm: eine biegsame Röhre mit Saugnäpfen, ein Netz. biegen(w) bekommt den Winkel der Mittellinie (0 = entlang +x, PI/2 = nach oben) bei m Metern ab der Wurzel.
export function fangarm(X, { laenge = 6, dick = .36 } = {}) {
  const { T, M } = X, RINGE = 26, RUND = 9, orte = [], farben = [], idx = [], C = new T.Color(), haut = new T.Color("#7d3fd0"), hell = new T.Color("#b67af0"), unten = new T.Color("#ffc4e4"), napf = new T.Color("#fff0f6"), fleck = new T.Color("#5b2bb0");
  const r = (u) => dick * (1 - .74 * u) * (u > .93 ? Math.sqrt(max(0, 1 - ((u - .93) / .07) ** 2)) : 1);
  for (let i = 0; i <= RINGE; i++) for (let k = 0; k < RUND; k++) {         // Querschnitt: w = 0 zeigt auf die Oberseite
    const u = i / RINGE, w = k / RUND * PI * 2, oben = cos(w); orte.push([u, r(u) * cos(w), r(u) * sin(w), cos(w), sin(w), 0]);
    C.copy(haut).lerp(hell, max(0, oben) * .75); if (oben > .2 && sin(u * 46) * sin(w * 3 + u * 9) > .55) C.lerp(fleck, .45); if (oben < -.25) C.lerp(unten, min(1, (-.25 - oben) * 3.2)); farben.push(C.r, C.g, C.b);
    if (i < RINGE) { const a = i * RUND + k, b = i * RUND + (k + 1) % RUND; idx.push(a, b, a + RUND, b, b + RUND, a + RUND); }
  }
  for (let n = 0; n < 11; n++) for (const q of [-1, 1]) {                    // Saugnäpfe in zwei Reihen an der Unterseite
    const u = .1 + n * .077 + (q > 0 ? .03 : 0), w = PI + q * .62, g = r(u) * .44, b = orte.length, cw = cos(w), sw = sin(w);
    for (const [rad, h] of [[1, -.1], [.92, .34], [.5, .16]]) for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2, along = cos(a) * rad * g, quer = sin(a) * rad * g, R = r(u) + h * g; orte.push([u, R * cw - quer * sw, R * sw + quer * cw, cw, sw, along]); C.copy(napf).lerp(unten, rad < .6 ? .9 : 0); farben.push(C.r, C.g, C.b); }
    for (let e = 0; e < 2; e++) for (let k = 0; k < 7; k++) { const a = b + e * 7 + k, c = b + e * 7 + (k + 1) % 7; idx.push(a, a + 7, c, c, a + 7, c + 7); }
    for (let k = 1; k < 6; k++) idx.push(b + 14, b + 14 + k + 1, b + 14 + k);
  }
  const g = new T.BufferGeometry(), P = new Float32Array(orte.length * 3), N = new Float32Array(orte.length * 3); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.Float32BufferAttribute(farben, 3)); g.setAttribute("art", new T.Float32BufferAttribute(new Float32Array(orte.length), 1)); g.setIndex(idx);
  const mesh = new T.Mesh(g, M.glanz); mesh.castShadow = true; mesh.frustumCulled = false; g.userData.geteilt = true;
  const ST = 40, px = new Float32Array(ST + 1), py = new Float32Array(ST + 1), pw = new Float32Array(ST + 1);
  return { mesh, laenge, dick, biegen(winkel, l = laenge) {
    const d = l / ST; let x = 0, y = 0; for (let i = 0; i <= ST; i++) { const w = winkel(i * d); px[i] = x; py[i] = y; pw[i] = w; x += cos(w) * d; y += sin(w) * d; }
    orte.forEach(([u, n, b, nn, nb, lang], i) => { const q = min(ST - .001, u * ST), k = floor(q), f = q - k, w = pw[k] + (pw[k + 1] - pw[k]) * f, c = cos(w), s = sin(w); P[i * 3] = px[k] + (px[k + 1] - px[k]) * f - s * n + c * lang; P[i * 3 + 1] = py[k] + (py[k + 1] - py[k]) * f + c * n + s * lang; P[i * 3 + 2] = b; N[i * 3] = -s * nn; N[i * 3 + 1] = c * nn; N[i * 3 + 2] = nb; });
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; return [x, y];
  } };
}

export function spiel(X) {
  const { K, T, S, LK, SO, M, SPUR, H, Z, ton, handy, form, weich, teil, e } = X, { rzyl, kugel, rbox } = SO, F = K.F, v = X.V(), v2 = X.V(), C = new T.Color();
  const zu = () => K.zufall(), wahl = (a) => a[floor(zu() * a.length)], W8 = (n, ...q) => X.w8 && X.w8[n] ? X.w8[n](...q) : null, hoehe = (m) => LK.wegHoehe(m.position.z);

  // ---------- Formen ----------
  const gemalt = {}; const bildMat = (n, b, h, malen, o = {}) => { if (gemalt[n]) return gemalt[n]; const c = document.createElement("canvas"); c.width = b; c.height = h; malen(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return gemalt[n] = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, ...o }); };
  const blasenMat = () => bildMat("blase", 128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 20, 64, 64, 61); r.addColorStop(0, "rgba(200,240,255,.08)"); r.addColorStop(.72, "rgba(176,236,255,.26)"); r.addColorStop(.9, "rgba(226,170,255,.78)"); r.addColorStop(.96, "rgba(255,255,255,1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 8; g.beginPath(); g.arc(64, 64, 46, PI * 1.08, PI * 1.42); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 47, PI * .16, PI * .32); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(70, 20, 4, 0, 7); g.fill();
  });
  const blase = (r = .8) => { const m = new T.Mesh(form("w8blase", () => new T.PlaneGeometry(2, 2)), blasenMat()); m.scale.setScalar(r); m.renderOrder = 6; m.userData.r = r; return m; };
  const gold = () => { const g = X.marke("gold"); g.remove(g.children[1]); return g; };
  const schauen = (m, t, ph = 0) => { m.quaternion.copy(K.kamera.quaternion); const r = m.userData.r, w = sin(t * 5 + ph) * .05; m.scale.set(r * (1 + w), r * (1 - w), r); };   // Blasen sehen immer zur Kamera und wabern
  // Warnfeld quer über den Weg: Pfeile nach vorn (springen, orange) oder zurück (ducken, blau)
  const feldMat = (tief) => bildMat("feld" + tief, 256, 96, (g) => { g.fillStyle = tief ? "rgba(255,150,40,.5)" : "rgba(70,150,255,.5)"; g.fillRect(0, 6, 256, 84); g.fillStyle = tief ? "#ffd23c" : "#bfe6ff"; g.fillRect(0, 2, 256, 7); g.fillRect(0, 87, 256, 7); g.fillStyle = "#fffbe8"; for (const x of [43, 128, 213]) { g.beginPath(); const a = tief ? 24 : 72, b = tief ? 50 : 46, c = tief ? 74 : 22; g.moveTo(x - 24, b); g.lineTo(x, a); g.lineTo(x + 24, b); g.lineTo(x + 24, c); g.lineTo(x, tief ? c - 26 : c + 26); g.lineTo(x - 24, c); g.fill(); } });
  const feld = (tief) => { const m = new T.Mesh(form("w8feld", () => new T.PlaneGeometry(2 * H - .2, 1.9).rotateX(-PI / 2)), feldMat(tief)); m.renderOrder = 2; return m; };
  const duckFeld = () => { const m = new T.Mesh(form("w8duck", () => { const g = new T.PlaneGeometry(1.4, 1.7).rotateX(-PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, .345 + u.getX(i) * .31); return g; }), feldMat(false)); m.renderOrder = 2; return m; };
  const schale = (oben) => X.MW && X.MW.muschel_oben ? new T.Mesh(X.MW[oben ? "muschel_oben" : "muschel_unten"], X.W.dingFarbe) : new T.Mesh(form("w8schale" + oben, (b) => b.add(new T.SphereGeometry(.56, 16, 6, 0, PI * 2, 0, PI / 2), oben ? "#ff9fc4" : "#f58ab4", { y: .02, z: -.5, sy: oben ? .5 : -.42, oben: "#ffe2ea", ao: .1, fn: (f, o) => { if (sin(Math.atan2(o.x, o.z) * 11) > .35) f.lerp(C.set("#fff0ee"), .55); } }).geo()), M.zwei);
  const perle = () => W8("perle") || new T.Mesh(form("w8perle", (b) => b.add(kugel(.25, 16, 12), "#f0dcff", { y: .55, oben: "#ffffff", ao: .12 }).geo()), M.glanz);
  const seepferd = () => { const q = W8("seepferd"); if (q) return q; return new T.Mesh(form("w8pferd", (b) => {
    const k = [[0, .26, -.02, .17], [0, .12, .03, .19], [0, -.03, .05, .17], [0, -.17, .03, .13], [0, -.28, -.03, .09], [0, -.34, -.12, .07], [0, -.3, -.2, .05], [0, -.24, -.19, .04]]; k.forEach(([x, y, z, r], i) => b.add(kugel(r, 10, 7), i % 2 ? "#ff9a3c" : "#ffb648", { x, y, z, oben: "#ffe08a", ao: .05 }));
    b.add(kugel(.17, 12, 9), "#ffac42", { y: .44, z: -.08, oben: "#ffe08a", ao: 0 }).add(rzyl(.06, .05, .26, .02, 8), "#ff9a3c", { y: .4, z: -.29, rx: PI / 2, ao: 0 }); for (const s of [-1, 1]) b.add(kugel(.036, 8, 6), "#2a2448", { x: s * .13, y: .48, z: -.16, ao: 0 }); for (let i = 0; i < 4; i++) b.add(kugel(.06, 7, 5), "#a45be8", { y: .62 - i * .17, z: .06 + (i ? .11 : 0), sx: .45, ao: 0 }); return b.geo(); }), M.matt); };
  const tinte = () => new T.Mesh(form("w8tinte", (b) => {   // breite, flache Wolke mit Tropfen darunter, schwebt ein Stück über dem Weg
    for (const [x, y, z, r] of [[0, .62, 0, .42], [-.44, .56, .02, .31], [.46, .58, -.02, .33], [-.22, .84, -.06, .3], [.2, .88, -.04, .33], [-.68, .47, 0, .18], [.72, .48, 0, .19], [-.24, .47, .24, .25], [.26, .46, .24, .26], [0, .44, .3, .22]]) b.add(kugel(r, 12, 9), "#4a1f9c", { x, y, z, ao: 0, fn: (f, o, n) => { const q = max(0, min(1, (o.y - .25) / .95)); f.set("#521088").lerp(C.set("#b45cf0"), q * .8 + max(0, n.y) * .2); f.lerp(C.set("#e6c0ff"), max(0, n.y - .35) * q); } });
    for (const [x, y, r] of [[-.42, .2, .06], [.1, .13, .075], [.48, .22, .05]]) b.add(kugel(r, 8, 6), "#4a1f9c", { x, y, z: .1, sy: 1.5, oben: "#7a3fd6", ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.1, 10, 7), "#fff8ff", { x: s * .17, y: .62, z: .42, sz: .6, ao: 0 }).add(kugel(.055, 8, 6), "#1d0c40", { x: s * .15, y: .6, z: .48, sz: .6, ao: 0 }).add(rbox(.2, .05, .05, .02, 1), "#2a1060", { x: s * .18, y: .75, z: .46, rz: s * .35, ao: 0 }); return b.geo(); }), M.matt);
  const klecks = () => new T.Mesh(form("w8klecks", () => { const s = new T.Shape(); for (let i = 0; i <= 40; i++) { const w = i / 40 * PI * 2, r = .74 + .1 * sin(w * 5) + .06 * sin(w * 3 + 1); s[i ? "lineTo" : "moveTo"](cos(w) * r, sin(w) * r); } return new T.ShapeGeometry(s).rotateX(-PI / 2); }), gemalt.klecks ||= new T.MeshBasicMaterial({ color: "#3c1c78", transparent: true, opacity: .55, depthWrite: false, fog: false }));
  const SCHIRM = ["#ff5fb0", "#ffb03a", "#4ad8c8", "#8a6cff", "#ff7a6a"];
  const qualle = (n) => { const q = W8("disco", n); if (q) return q; return new T.Mesh(form("w8qualle" + n, (b) => { b.add(new T.SphereGeometry(.62, 16, 8, 0, PI * 2, 0, PI / 2), SCHIRM[n], { sy: .95, oben: "#ffffff", ao: .1, fn: (f) => f.lerp(C.set(SCHIRM[n]), .45) }); for (let i = 0; i < 9; i++) { const w = i / 9 * PI * 2; b.add(kugel(.12, 7, 5), "#fff2fa", { x: cos(w) * .54, z: sin(w) * .54, ao: 0 }); } for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; b.add(rzyl(.02, .055, .6, .01, 6), SCHIRM[n], { x: cos(w) * .26, y: -.3, z: sin(w) * .26, ao: 0 }); } for (const s of [-1, 1]) b.add(kugel(.06, 8, 6), "#2a2448", { x: s * .18, y: .24, z: .56, ao: 0 }); return b.geo(); }), M.zwei); };
  const DISCO = ["#ff5fb0", "#ffd23c", "#4ad8c8", "#8a6cff"], diele = (a) => new T.Mesh(form("w8diele" + a, () => { const b = new X.Bau(); for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { const an = (i + k + a) % 2; b.add(new T.PlaneGeometry(.8, .8).rotateX(-PI / 2), DISCO[(i * 3 + k * 2 + a) % 4], { x: (i - 2.5) * .87, z: (k - 1.5) * .87, ao: 0, fn: (f) => f.lerp(C.set(an ? "#ffffff" : "#3a2a78"), an ? .25 : .62) }); } return b.geo(); }), M.licht);

  // ---------- Aufstellen ----------
  let setzen = null, geplant = -1;
  const deko = (ab, s, mesh, bild) => X.ding({ art: "deko", nr: ab.nr, ab, s, mesh, bild });
  const hindernis = (ab, s, typ) => K.hindernis(ab, s, (m, bei, x, hoch, ...rest) => { if (hoch === undefined) X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: m }); return setzen(m, bei, x, hoch, ...rest); }, typ, true);
  const sterne = (ab, s, sp, n = 3, h) => { for (let i = 0; i < n; i++) if (s + i * 1.4 < ab.L - 5) K.stern(ab, s + i * 1.4, sp, h); };
  // Was weiter als 42 m voraus liegt, wird nicht gezeichnet (am Anfang unsichtbar, bild() läuft nur für diesen und den nächsten Abschnitt)
  const nah = (d, ...teile) => { const ab = X.abschnitt(), w = d.nr === S.idx ? d.s - S.s : (ab ? ab.L - S.s : 0) + d.s, da = w < 42 && w > -9; for (const q of teile) q.visible = da; return da; };
  const neben = (sp) => sp ? 0 : zu() < .5 ? -1 : 1;
  const RAND = 12.5;                                       // so weit vor der Ecke liegt nichts mehr

  // Strecke 1: Perlen in Muscheln, manche schweben über einem Hindernis und gehen nur im Sprung
  function perleLegen(ab, s, sp, hoch = false) {
    if (s > ab.L - RAND) return; const p = perle(), g = new T.Group(); g.add(p); let u, o;
    if (!hoch) { u = schale(0); o = schale(1); p.scale.setScalar(.95); const h = new T.Group(); h.rotation.y = PI; h.position.set(0, X.MW && X.MW.muschel_oben ? .05 : .3, -.6); for (const q of [u, o]) { q.scale.setScalar(1.3); h.add(q); } g.add(h); const ring = gold(); ring.position.y = .07; ring.scale.setScalar(1.12); g.add(ring); g.userData.ring = ring; u.castShadow = true; } else { p.scale.setScalar(.7); const b = blase(.56); b.position.y = .57; g.add(b); g.userData.b = b; }
    g.visible = false; setzen(g, s, sp * SPUR, hoch ? 1.35 : 0); let klapp = 0;
    X.ding({ nr: ab.nr, s, spur: sp, mesh: g, von: hoch ? .35 : 0, bis: hoch ? 9 : 1.4, zaehlt: true,
      bild(d, dt, t) { if (!nah(d, g)) return; p.position.y = (hoch ? .18 : .12) + abs(sin(t * 2.6 + s)) * .1; p.rotation.y = t; if (hoch) { g.userData.b.quaternion.copy(g.quaternion).invert().multiply(K.kamera.quaternion); return; } const weit = d.nr === S.idx ? d.s - S.s : 30; klapp += ((weit < 17 ? 1 : .25) - klapp) * e(dt, 7); o.rotation.x = .35 + klapp * (.95 + sin(t * 3 + s) * .06); if (weit < 22) F.spur("perle" + s, "glitzer", { x: g.position.x, y: g.position.y + .8, z: g.position.z }, dt, 5, { farbe: ["#ffffff", "#f0d0ff"], weite: .5, gross: 1.1, richtung: { x: 0, y: .9, z: 0 } }); },
      nimm() { p.visible = false; v.copy(g.position); v.y += .7; F.stoss("stern", v, { farbe: ["#ffffff", "#e6c4ff", "#ffe08a"], zahl: 9, kraft: 1.1 }); F.stoss("blase", v, { zahl: 5 }); F.ring({ x: v.x, y: v.y - .6, z: v.z }, { farbe: "#f0d8ff", von: .3, bis: 1.5, dauer: .4 }); ton.leiter(min(9, Z.wert)); K.freude(.5); if (hoch) return false; g.userData.ring.visible = false; o.rotation.x = .1; return true; } });
  }
  function plan1(ab, s) {
    const T1 = ["balken", "krabbe", "qualle", "kloetze", "pfuetze"]; let sp = floor(zu() * 3) - 1, i = floor(zu() * 5); if (ab.erster) { perleLegen(ab, 17, 0); perleLegen(ab, 22, 1); }
    while (s < ab.L - RAND) { const typ = T1[i++ % 5], h = hindernis(ab, s, typ); if (typ === "balken" || typ === "pfuetze") perleLegen(ab, s, sp, true); else if (typ === "kloetze") sp = SPUREN.find((x) => !h.spuren.includes(x)); perleLegen(ab, s + 5.5, sp); sp = neben(sp); perleLegen(ab, s + 10, sp); s += 16.5 + zu() * 2; }
  }

  // Strecke 2: Seepferdchen schwimmen quer, kurz vorher bleiben sie in ihrer Spur
  function pferdLegen(ab, s, sp, hoch = false) {
    if (s > ab.L - RAND) return; const g = new T.Group(), q = new T.Group(), m = seepferd(), b = blase(.86), r = gold(), ph = zu() * 6; m.scale.multiplyScalar(1.25); q.add(m); q.position.y = .75; g.add(q); setzen(g, s, sp * SPUR, hoch ? .95 : 0); setzen(b, s, sp * SPUR, hoch ? 1.75 : .8); setzen(r, s, sp * SPUR, .07); r.children[0].scale.setScalar(.85); g.visible = b.visible = r.visible = false; X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: b }, { art: "modell", nr: ab.nr, s, mesh: r });
    X.ding({ nr: ab.nr, s, spur: sp, mesh: g, von: hoch ? .35 : 0, bis: hoch ? 9 : 1.2,
      bild(d, dt, t) { if (!nah(d, g, b, r)) return; const weit = d.nr === S.idx ? d.s - S.s : 40, ruhe = hoch ? 1 : 1 - weich((weit - 16) / 6), x = sp * SPUR * ruhe + sin(t * 1.9 + ph) * SPUR * (1 - ruhe), [px, pz] = K.punkt(ab, s, x); for (const o of [g, b, r]) { o.position.x = px; o.position.z = pz; } q.position.y = .75 + sin(t * 3 + ph) * .1; q.rotation.y = PI * .85 + sin(t * 1.6 + ph) * .4; q.rotation.z = sin(t * 2.2 + ph) * .12; b.position.y = g.position.y + .8 + sin(t * 3 + ph) * .1; schauen(b, t, ph); },
      nimm() { b.visible = r.visible = false; g.position.y = hoehe(g); q.position.y = .7; q.rotation.set(0, 0, 0); X.folgt(g); v.copy(b.position); F.stoss("blase", v, { zahl: 9 }); F.stoss("herz", v, { farbe: ["#ff8ab8", "#ffd0e4"], zahl: 4 }); ton.stern(Z.wert); ton.spur(); K.freude(.6); return true; } });
  }
  function plan2(ab, s) {
    const T2 = ["krabbe", "balken", "kloetze", "qualle", "stange"]; let i = floor(zu() * 5), n = ab.nr;
    while (s < ab.L - RAND) { const typ = T2[i++ % 5], h = hindernis(ab, s, typ), sp = typ === "kloetze" ? SPUREN.find((x) => !h.spuren.includes(x)) : floor(zu() * 3) - 1; if (n++ % 4 === 3) sterne(ab, s + 5, sp, 4); else if (typ === "balken" || typ === "krabbe" && s + 7.5 > ab.L - RAND) { pferdLegen(ab, s, sp, true); sterne(ab, s + 6, neben(sp), 4); } else pferdLegen(ab, s + 7.5 <= ab.L - RAND ? s + 7.5 : typ === "kloetze" ? s : s - 6, sp); s += 17 + zu() * 2.5; }
  }

  // Luftblase: trägt die Figur ein Stück über dem Weg. rest in Metern, h Höhe der Füße.
  let lift = null, huelle = null, letzt = [0, 0];
  const haltungAn = (n) => { const b = K.spieler.bw; if (b) { if (n === null) delete b.probe; else b.probe = n; } };   // Arme hoch in der Blase. Aus einem Sprung heraus gilt die Landehaltung (vy), sonst bliebe ein Salto auf halber Drehung stehen
  function steigen(rest, h) { const neu = !lift; lift = { rest, lang: rest, h, t: neu ? 0 : lift.t, vy: neu ? (S.y > .05 ? -6.6 : 0) : lift.vy }; if (neu) haltungAn(1); if (!huelle) { huelle = blase(1.15); X.gruppe.add(huelle); } huelle.visible = true; F.stups(.25); v.copy(K.spieler.gruppe.position); v.y += .8; F.stoss("blase", v, { zahl: 10, kraft: 1.2 }); F.ring({ x: v.x, y: v.y - .7, z: v.z }, { farbe: "#c8f4ff", von: .4, bis: 1.9, dauer: .45 }); ton.sprung(); K.freude(.8); }
  function platzen() { if (!lift) return; lift = null; haltungAn(null); huelle.visible = false; v.copy(huelle.position); F.stoss("blase", v, { zahl: 12, kraft: 1.4 }); F.stoss("tropfen", v, { farbe: ["#ffffff", "#bff0ff"], zahl: 8 }); ton.folie ? ton.folie() : ton.spur(); S.vy = -.5; }
  function tragen(dt, weg) {
    lift.rest -= weg; lift.t += dt; const u = 1 - lift.rest / lift.lang, ziel = lift.h * (1 - .7 * weich((u - .72) / .28)); S.y -= lift.vy * dt; S.y += (ziel + sin(lift.t * 5) * .06 - S.y) * e(dt, 8); S.y = max(.03, S.y); S.vy = lift.vy; S.duck = 0;
    const ab = X.abschnitt(); if (ab && ab.L - S.s < 11) S.abbiegen = ab.dreh; if (lift.rest <= 0) platzen();     // über der Ecke biegt sie von selbst ab
  }
  function blaseLegen(ab, s, sp, { hoch = 0, weit = 10, traegt = 1.75, dann, verpasst, zaehlt = true } = {}) {
    const m = blase(.98), r = gold(), ph = s; setzen(m, s, sp * SPUR, .95 + hoch); setzen(r, s, sp * SPUR, .07); X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: r }); const y0 = m.position.y; m.visible = r.visible = false;
    return X.ding({ nr: ab.nr, s, spur: sp, mesh: m, von: hoch ? .5 : 0, bis: 9, weite: 1.05, zaehlt, verpasst, ring: r,
      bild(d, dt, t) { if (!nah(d, m, r)) return; m.position.y = y0 + sin(t * 3 + ph) * .1; schauen(m, t, ph); r.children[0].scale.setScalar(1 + sin(t * 7) * .1); const weit = d.nr === S.idx ? d.s - S.s : 40; if (weit < 24) F.spur("bl" + s, "blase", { x: m.position.x, y: r.position.y + .1, z: m.position.z }, dt, 7, { weite: .6, richtung: { x: 0, y: 2, z: 0 } }); },
      nimm() { r.visible = false; steigen(weit, traegt); if (zaehlt) ton.leiter(min(9, Z.wert)); dann && dann(); } });
  }
  function plan3(ab, s) {
    const T3 = ["balken", "pfuetze", "krabbe"]; let i = floor(zu() * 3), sp = floor(zu() * 3) - 1, n = ab.nr;
    while (s < ab.L - 17) {
      if (n++ % 2 && s + 24 < ab.L - 8) { const a = neben(sp); blaseLegen(ab, s, sp, { weit: 13 }); hindernis(ab, s + 5.5, T3[i++ % 3]); blaseLegen(ab, s + 9.5, a, { hoch: 1.5, weit: 10, traegt: 2 }); K.stern(ab, s + 12.5, a, 2.9); hindernis(ab, s + 15, T3[i++ % 3]); for (let k = 0; k < 2; k++) K.stern(ab, s + 14 + k * 1.5, a, 2.9); sp = a; s += 27; }
      else { blaseLegen(ab, s, sp, { weit: 9.5 }); hindernis(ab, s + 5.5, T3[i++ % 3]); for (let k = 0; k < 3; k++) K.stern(ab, s + 3.5 + k * 1.6, sp, 2.65); s += 19; }
      sp = neben(sp);
    }
  }

  // Strecke 4: Tintenwolken treiben quer und bleiben stehen, bevor man ankommt. Die Törtchen zeigen die freie Spur.
  let nass = 0, gesagt = false;
  function platsch() { X.fehler(); nass = 1.6; K.bremsen(.82); K.komboWeg(); K.wackeln(.3); S.stolper = .4; ton.schubs(); v.copy(K.spieler.gruppe.position); v.y += .9; F.stoss("rauch", v, { farbe: ["#5a2fa8", "#8a5ad8"], zahl: 12, gross: 1.7 }); F.stoss("tropfen", v, { farbe: ["#4a2490", "#a070ee"], zahl: 12 }); if (navigator.vibrate) navigator.vibrate(40); if (!gesagt) { gesagt = true; K.meldung("Platsch, Tinte!", `Bei den ${X.gut || "Törtchen"} ist der Weg frei`); } else if (Z.fehler === X.an.ziel + 1) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel"); }
  function wolken(ab, s, spuren, treibt) {
    const frei = SPUREN.filter((x) => !spuren.includes(x)), ph = zu() * 6, teile = spuren.map((sp, i) => { const m = tinte(), k = klecks(); m.castShadow = !handy; setzen(m, s, sp * SPUR, .05); setzen(k, s, sp * SPUR, .06); k.renderOrder = 2; X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: k }); m.visible = k.visible = false; return { sp, m, k, ph: ph + i * 2 }; });
    teile.slice(1).forEach((q) => X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: q.m })); let drin = false;
    const d = deko(ab, s, teile[0].m, (d, dt, t) => { if (!nah(d, ...teile.flatMap((q) => [q.m, q.k]))) return; const weit = d.nr === S.idx ? d.s - S.s : 40, ruhe = treibt ? 1 - weich((weit - 17) / 7) : 1; for (const q of teile) { const x = q.sp * SPUR * ruhe + sin(t * 1.5 + q.ph) * SPUR * 1.1 * (1 - ruhe), [a, c] = K.punkt(ab, s, x); q.m.position.set(a, LK.wegHoehe(c) + .12 + sin(t * 2.4 + q.ph) * .08, c); q.k.position.set(a, LK.wegHoehe(c) + .06, c); const w = 1 + sin(t * 3.4 + q.ph) * .06; q.m.scale.set(1.05 * w, 1.05 * (2 - w), 1.05 * w); q.k.scale.setScalar(1.1 + sin(t * 5 + q.ph) * .08); if (weit < 26 && weit > 0) { v.set(a, LK.wegHoehe(c) + .5, c); F.spur("tinte" + s + q.sp, "rauch", v, dt, 5, { farbe: ["#5a2ab0", "#8a50dc"], weite: .6, gross: 1.5, richtung: { x: 0, y: .9, z: 0 } }); } } });
    d.trifft = (sp) => { if (!drin && abs(d.s - S.s) < .7 && spuren.includes(sp) && S.y < 1.1) { drin = true; if (K.geschuetzt()) return; platsch(); } }; d.zu = spuren; sterne(ab, s - 1.4, wahl(frei), 3); return frei;
  }
  function plan4(ab, s) {
    const T4 = ["krabbe", "qualle", "balken"]; let i = floor(zu() * 3), n = 0, letzte = 0;
    while (s < ab.L - RAND) {
      if (n++ % 3 === 2) { hindernis(ab, s, T4[i++ % 3]); s += 14; continue; }
      const schwer = ab.nr > 1 ? .7 : .25, frei = wahl(SPUREN.filter((x) => x !== letzte && abs(x - letzte) < 2)); letzte = frei; const alle = SPUREN.filter((x) => x !== frei); wolken(ab, s, zu() < schwer ? alle : [wahl(alle)], ab.nr > 0 && zu() < .6); s += 13 + zu() * 2;
    }
  }

  // Strecke 5: Quallen wippen im Takt. Kommt man näher, bleiben sie unten (ausweichen) oder oben (ducken).
  const TAKT = 60 / 136 * 2;                               // zwei Schläge des Riff-Liedes
  function disco(ab, s, lage) {                           // lage je Spur: 0 frei, 1 unten, 2 oben
    const bodenA = diele(0), bodenB = diele(1); for (const b of [bodenA, bodenB]) { setzen(b, s, 0, .045); b.visible = false; X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: b }); }
    const teile = SPUREN.map((sp, i) => ({ sp, art: lage[i] })).filter((q) => q.art).map((q) => { const m = qualle((q.sp + 1 + ab.nr * 2 + floor(s)) % 5), r = q.art === 1 ? X.marke("rot") : duckFeld(); setzen(m, s, q.sp * SPUR); setzen(r, s, q.sp * SPUR, .08); X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: r }); m.visible = r.visible = false; return { ...q, m, r, ph: q.sp * 2.1 }; });
    teile.slice(1).forEach((q) => X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: q.m }));
    const unten = teile.filter((q) => q.art === 1).map((q) => q.sp), oben = teile.filter((q) => q.art === 2).map((q) => q.sp), o = { ab, s };
    if (unten.length) { const h = X.sperre(o, unten, { art: "niedrig", hoehe: 9 }); h.disco = true; } if (oben.length) X.sperre(o, oben, { art: "hoch" });
    deko(ab, s, teile[0].m, (d, dt, t) => { if (!nah(d, bodenA, bodenB, ...teile.flatMap((q) => [q.m, q.r]))) return; const weit = d.nr === S.idx ? d.s - S.s : 40, ruhe = 1 - weich((weit - 14) / 7), an = t % TAKT < TAKT / 2, puls = Math.exp(-(t % (TAKT / 2)) * 7); bodenA.visible = an; bodenB.visible = !an;
      for (const q of teile) { const soll = q.art === 1 ? .62 : 1.62, y = soll * ruhe + (1.15 + sin(t / TAKT * PI * 2 + q.ph) * .55) * (1 - ruhe) + puls * .07; q.m.position.y = hoehe(q.m) + y; q.m.scale.set(1 + puls * .1, 1 - puls * .1, 1 + puls * .1); q.r.visible = ruhe > .1; (q.r.children[0] || q.r).scale.setScalar(.7 + .3 * ruhe + puls * .12); if (q.m.userData.licht) q.m.userData.licht(puls > .4); } });
  }
  const LAGEN = [[1, 0, 1], [0, 1, 2], [2, 1, 0], [2, 2, 2], [1, 2, 1], [1, 1, 0], [0, 1, 1], [1, 2, 2], [2, 2, 1], [1, 0, 2]];
  function plan5(ab, s) {
    let n = ab.nr, letzte = -1; const T5 = ["krabbe", "balken", "pfuetze"]; if (ab.erster) { disco(ab, s, [1, 0, 1]); sterne(ab, s - 1.4, 0, 3); return; }
    while (s < ab.L - RAND) { if (n++ % 3 === 2) { hindernis(ab, s, wahl(T5)); s += 13.5; } else { let i = floor(zu() * (ab.nr < 2 ? 5 : 10)); if (i === letzte) i = (i + 1) % 5; letzte = i; disco(ab, s, LAGEN[i]); const f = LAGEN[i].indexOf(0); if (f >= 0) sterne(ab, s - 1.4, f - 1, 3); s += 15 + zu() * 1.5; } }
  }
  const PLAN = { "w8-1": plan1, "w8-2": plan2, "w8-3": plan3, "w8-4": plan4, "w8-5": plan5 };

  // ---------- Endkampf ----------
  // Ein Abschnitt Angriffe, im nächsten die Blasenkette: so liegt nie etwas an einer Ecke und jede Runde dauert gleich lang.
  const RUNDEN = [["klatsch1", "klatsch2", "klatsch2"], ["tief", "hoch", "klatsch2"], ["klatsch2", "tiefhoch", "hochtief"]], PAUSE = [1.5, 1.4, 1.3];
  let boss = null, E = null; const arme = [];
  const armHolen = () => { let a = arme.find((q) => !q.an); if (!a) { a = fangarm(X, { laenge: 8.2, dick: .5 }); a.an = false; X.gruppe.add(a.mesh); arme.push(a); } a.an = true; a.mesh.visible = true; return a; };
  const stumm = (o) => { for (const m of o.felder) if (m.parent) m.parent.remove(m); };
  // art: "klatsch" (fällt quer auf eine oder zwei Spuren), "tief" und "hoch" (wischt über die ganze Breite)
  function arm(o, seite, art, spuren, warn) {
    const a = armHolen(), yaw = K.wegYaw(o.ab, o.s), [x, z] = K.punkt(o.ab, o.s, seite * (H + 1.05)); a.mesh.position.set(x, LK.wegHoehe(z) - .3, z); a.mesh.rotation.set(0, yaw + (seite > 0 ? PI : 0), 0);
    Object.assign(a, { o, seite, art, t: 0, warn, lang: art !== "klatsch" ? 8.1 : spuren.length > 1 || spuren[0] === 0 ? 5.9 : 4.3, yaw: a.mesh.rotation.y, weg: 0, unten: false, felder: [], ph: Math.random() * 6 });
    if (art === "klatsch") for (const sp of spuren) { const r = X.marke("rot"); K.setze(o.ab, r, o.s, sp * SPUR, .07); a.felder.push(r); X.warnstreifen(o, sp); } else { const f = feld(art === "tief"); K.setze(o.ab, f, o.s, 0, .08); a.felder.push(f); }
    v.copy(a.mesh.position); v.y += .7; F.stoss("rauch", v, { farbe: ["#f4e2b0", "#c8a8f0"], zahl: 7, gross: 1.3 }); return a;
  }
  // Winkel der Mittellinie in drei Haltungen, m = Meter ab der Wurzel
  const steil = (m, l, t, ph) => PI / 2 + .5 * sin(m * .7 - 1) * .5 + sin(t * 4 + m * .9 + ph) * .1 + 2.6 * weich((m - l * .62) / (l * .38));
  const liegt = (m) => 1.45 * (1 - weich((m - .5) / 1.3)) - .8 * (1 - weich(abs(m - 2)));
  const bogen = (m, t) => 1.5 * (1 - weich((m - .8) / 1.8)) + sin(m * 1.3 - t * 5) * .07 * weich(m - 2);
  function armBild(a, dt, t) {
    a.t += dt; const hier = a.o.ab.nr === S.idx ? a.o.s - S.s : a.o.ab.nr < S.idx ? -9 : 20; if (hier < -2.2 || X.fertig) a.weg += dt / .45;
    if (a.weg >= 1) { a.an = false; a.mesh.visible = false; stumm(a); return; }
    const raus = weich(a.t / .32) * (1 - weich(a.weg)), l = max(.3, a.lang * (.25 + .75 * raus)), fall = teil(a.t, a.warn - .17, a.warn), k = fall * fall, nach = a.t > a.warn ? sin((a.t - a.warn) * 26) * Math.exp(-(a.t - a.warn) * 9) * .09 : 0;
    a.mesh.position.y = LK.wegHoehe(a.mesh.position.z) - .3 - 2.2 * (1 - raus);
    if (a.art === "klatsch") a.biegen((m) => { const s = steil(m, l, t, a.ph) + .35 * teil(a.t, a.warn - .42, a.warn - .17) * weich(m / 2); return s + (liegt(m) + (m > .8 ? nach : 0) - s) * k; }, l);
    else { const q = weich(teil(a.t, a.warn - .6, a.warn)), tief = a.art === "tief"; a.mesh.rotation.y = a.yaw + a.seite * -1.15 * (1 - q); a.biegen((m) => { const s = steil(m, l, t, a.ph), z = tief ? liegt(m) + sin(m * 1.6 - t * 7) * .07 : bogen(m, t); return s + (z - s) * weich(teil(a.t, .3, a.warn - .35)); }, l); }
    if (a.t > a.warn && !a.unten) { a.unten = true; if (a.art === "klatsch") { ton.schubs(); K.wackeln(.18); F.ruck(.22); for (const r of a.felder) { F.stoss("rauch", { x: r.position.x, y: r.position.y + .2, z: r.position.z }, { farbe: ["#f6e2b4", "#fff4dc"], zahl: 6, gross: 1.3 }); F.ring({ x: r.position.x, y: r.position.y + .05, z: r.position.z }, { farbe: "#ffe0b0", von: .5, bis: 1.8, dauer: .35 }); } } else ton.ducken(); }
    for (const f of a.felder) f.visible = a.weg <= 0;
  }
  function angreifen(art, abst) {
    const o = X.landeplatz(abst); if (!o) return false; const warn = min(1.05, abst / K.tempo - .42), hier = X.spur();
    if (art === "klatsch1") { const sp = hier || (Math.random() < .5 ? -1 : 1); arm(o, sp, "klatsch", [sp], warn); X.sperre(o, [sp], { tiefe: .5, grund: "Klatsch, ein Krakenarm! Wechsel die Spur." }); sterneHier(o, hier ? 0 : -sp); }
    else if (art === "klatsch2") { const frei = [0, -1, 1].filter((x) => x !== E.frei && abs(x - hier) < 2)[floor(Math.random() * 2)] ?? 0; E.frei = frei; if (frei) arm(o, -frei, "klatsch", [-frei, 0], warn); else { arm(o, -1, "klatsch", [-1], warn); arm(o, 1, "klatsch", [1], warn + .1); } X.sperre(o, SPUREN.filter((x) => x !== frei), { tiefe: .5, grund: "Klatsch, ein Krakenarm! Wechsel die Spur." }); sterneHier(o, frei); }
    else { const wisch = (q, a) => { arm(q, Math.random() < .5 ? -1 : 1, a, SPUREN, min(1.2, warn + (q.s - o.s) / K.tempo)); X.sperre(q, SPUREN, a === "tief" ? { art: "niedrig", hoehe: .5 } : { art: "hoch" }); }; const zwei = art.length > 4, erst = art.startsWith("tief") ? "tief" : "hoch"; wisch(o, erst); const s2 = o.s + 11.5; if (zwei && s2 < o.ab.L - 13) wisch({ ...o, s: s2 }, erst === "tief" ? "hoch" : "tief");
      if (!E.sagte[erst]) { E.sagte[erst] = true; K.meldung(erst === "tief" ? "Spring!" : "Duck dich!", erst === "tief" ? "Der Arm wischt unten" : "Der Arm wischt oben"); } }
    E.wurf = 1; E.wurfArt = art.startsWith("klatsch") ? "klatsch" : "wisch"; ton.spur(); return true;
  }
  const sterneHier = (o, sp) => { for (let i = 0; i < 2; i++) K.stern(o.ab, o.s + .6 + i * 1.4, sp); };
  const DREI = 80 - RAND - 32;                             // bis hierher passen nach einem Fehlversuch noch drei Blasen vor die Ecke, danach zwei
  function ketteLegen() {
    const ab = X.abschnitt(), s0 = S.s + (E.fehl ? 13 : 16.5), a = X.spur(), b = a ? 0 : Math.random() < .5 ? -1 : 1, c = Z.wert ? (b ? 0 : -a || 1) : a, D = 9.5, las = () => { if (E.kette) daneben(); }, kurz = S.s > DREI, alt = setzen; setzen = (m, s, x, y) => K.setze(ab, m, s, x, y);
    E.kette = [blaseLegen(ab, s0, a, { weit: D + 2.5, traegt: 1.35, zaehlt: false, verpasst: las, dann: () => ton.leiter(2) }), blaseLegen(ab, s0 + D, b, kurz ? { hoch: 1.1, weit: 19, traegt: 2.3, zaehlt: false, verpasst: las, dann: kitzeln } : { hoch: 1.1, weit: D + 2.5, traegt: 2, zaehlt: false, verpasst: las, dann: () => ton.leiter(4) }), !kurz && blaseLegen(ab, s0 + 2 * D, c, { hoch: 1.8, weit: 19, traegt: 2.5, zaehlt: false, verpasst: las, dann: kitzeln })].filter(Boolean); setzen = alt;
    const z = kurz ? b : c; E.soll = kurz ? 15 : 21; E.quer = z ? -z * .95 : Math.random() < .5 ? -2 : 2; E.ende = { nr: ab.nr, s: s0 + (kurz ? 1 : 2) * D + 3 }; ton.ring(); if (!E.sagte.kette) { E.sagte.kette = true; K.meldung("Die Blasenkette!", "Steig in alle drei Blasen"); }
  }
  function ketteWeg() { for (const d of E.kette || []) { if (!d.weg) { d.weg = true; d.mesh.visible = false; } d.ring.visible = false; } E.kette = null; }
  function daneben() { ketteWeg(); E.soll = 13; E.phase = "angriff"; E.n = 0; E.fehl = true; E.warte = .2; E.ab = S.idx; K.meldung("Knapp daneben!", "Gleich kommen neue Blasen"); }
  function kitzeln() { E.kette = null; E.phase = "kitzeln"; E.kitzel = 0; E.gezaehlt = false; E.soll = 4.6; ton.leiter(6); }
  const LACHEN = [["Hihihi!", "Krakina ist ganz schön kitzlig"], ["Hahaha!", "Noch einmal, dann gibt sie auf"]];
  const FARBEN = ["#a45be8", "#d08aff", "#ff8ad0", "#ffd23c", "#4ad8c8"];
  function kampf(dt) {
    if (X.fertig) return; E.zeit += dt;
    if (E.phase === "kitzeln") {
      E.kitzel += dt; if (E.kitzel > .45 && !E.gezaehlt) { E.gezaehlt = true; Z.wert++; ton.kichern(); ton.ring(); F.ruck(.35); v.copy(boss.gruppe.position); v.y += 2; F.stoss("strahl", v, { farbe: FARBEN, zahl: 12, kraft: 1.5 }); F.konfetti(v, { zahl: 30, kraft: 1.2 }); F.stoss("herz", v, { farbe: ["#ff8ad0", "#ffd0ec"], zahl: 8, kraft: 1.2 }); if (navigator.vibrate) navigator.vibrate(50); if (Z.wert < 3) K.meldung(...LACHEN[Z.wert - 1]); }
      if (E.kitzel > 1.1 && !E.noch) { E.noch = true; ton.kichern(); }
      if (Z.wert >= 3 && E.kitzel > .9) { E.soll = 7.5; E.verknotet = true; E.band = W8("band"); if (E.band) { X.gruppe.add(E.band); E.bandT = 0; } X.sieg("Verknotet!", "Krakina lacht und lacht"); return; }
      if (E.kitzel > 1.7) { E.phase = "angriff"; E.runde = Z.wert; E.n = 0; E.fehl = E.noch = false; E.soll = 13; E.warte = 1.2; E.ab = S.idx; }
      return;
    }
    if (E.phase === "kette") { if (S.idx > E.ende.nr) daneben(); return; }
    if ((E.warte -= dt) > 0) return; const r = RUNDEN[min(2, E.runde)], genug = E.fehl || E.n >= r.length;
    if (genug && S.s < (E.fehl ? DREI + 9.5 : 13)) {   // nach einer verpassten Kette sofort die nächste, wenn sie noch vor die Ecke passt (höchstens rund 4,5 s)
      E.phase = "kette"; ketteLegen(); return; }
    if (S.s > 80 - 13 - 15) return;                       // vor der Ecke lohnt kein Angriff mehr
    if (angreifen(r[E.n % r.length], K.tempo * 1.42)) { E.n++; E.warte = PAUSE[min(2, E.runde)] + (r[(E.n - 1) % r.length].length > 8 || /^(tiefhoch|hochtief)$/.test(r[(E.n - 1) % r.length]) ? 1 : 0); }
  }
  function kampfBild(dt, t) {
    E.abst += (E.soll - E.abst) * e(dt, E.soll < 6 ? 6 : 2); E.wurf = max(0, E.wurf - dt / .9); X.vorn(boss.gruppe, E.abst, E.phase === "kitzeln" ? E.quer * (X.fertig ? .75 : 1) : sin(t * .8) * .5, dt, E.phase === "kitzeln" ? .5 : 0);
    if (X.fertig) boss.haltung(E.verknotet ? "verknotet" : "sieg", t); else if (E.phase === "kitzeln") { boss.haltung("kitzel", t, 1 - teil(E.kitzel, 1, 1.7)); v.copy(boss.gruppe.position); v.y += 1.8; F.spur("lachen", "stern", v, dt, 18, { farbe: FARBEN, weite: 1.2, gross: 1.1, richtung: { x: 0, y: 2.4, z: 0 } }); } else if (E.wurf > 0) boss.haltung(E.wurfArt, t, 1 - E.wurf); else if (E.phase === "angriff" && E.warte < .5 && E.warte > 0) boss.haltung("holt", t, 1 - E.warte / .5); else boss.haltung("fahrt", t);
    for (const a of arme) if (a.an) armBild(a, dt, t);
    if (E.band) { E.bandT += dt; const u = weich(E.bandT / 1.1), p = K.spieler.gruppe.position; v.copy(boss.gruppe.position); v.y += 2.4; v2.copy(p); v2.y += max(2.75, (X.scheitel || 0) + .3) + sin(t * 4) * .08; E.band.position.lerpVectors(v, v2, u); E.band.position.y += sin(u * PI) * 1.4; E.band.rotation.y = K.spieler.gruppe.rotation.y + (1 - u) * 6 + sin(t * 2) * .2; E.band.scale.setScalar(.6 + .9 * u); F.spur("violett", "glitzer", E.band.position, dt, 26, { farbe: ["#d8a8ff", "#ffffff"], weite: .6, gross: 1.3 }); }
    if (X.fertig && (E.knall -= dt) < 0) { E.knall = .3; v.set((Math.random() - .5) * 6, 2.6 + Math.random() * 2, -2).applyQuaternion(boss.gruppe.quaternion).add(boss.gruppe.position); F.stoss("stern", v, { farbe: FARBEN, zahl: 14, kraft: 1.6, gross: 1.2 }); F.konfetti(v, { zahl: 12, kraft: 1.1 }); }
  }
  // Wegrand im Endkampf: Krakinas Schätze
  const schatz = () => W8("schatz") || new T.Mesh(form("w8schatz", (b) => { b.add(kugel(.9, 14, 8), "#ffc233", { sy: .55, y: .05, oben: "#ffec9a", ao: .3 }); for (const [x, y, z, r, f] of [[.35, .42, .3, .2, "#fff0fa"], [-.4, .38, .2, .17, "#f0dcff"], [0, .55, -.1, .22, "#ffffff"], [-.1, .36, .55, .15, "#ffd6ea"]]) b.add(kugel(r, 10, 8), f, { x, y, z, ao: 0 }); b.add(rbox(.3, .3, .3, .06, 1), "#a45be8", { x: .6, y: .28, z: .05, rx: .6, ry: .7, oben: "#e0b8ff", ao: 0 }).add(rbox(.24, .24, .24, .05, 1), "#4ad8c8", { x: -.62, y: .25, z: .1, rx: .7, ry: .2, ao: 0 }); return b.geo(); }), M.glanz);

  return {
    beginnen(an) {
      geplant = -1; lift = null; haltungAn(null); nass = 0; gesagt = false; letzt = [0, 0]; if (huelle) huelle.visible = false; if (!an.kampf) return;
      boss ||= X.bauBoss(); X.gruppe.add(boss.gruppe); boss.gruppe.userData.neu = null; E = { phase: "angriff", runde: 0, n: 0, warte: 1.9, abst: 13, soll: 13, wurf: 0, wurfArt: "", frei: 0, fehl: false, sagte: {}, kette: null, zeit: 0, knall: 0, ab: 0 };
    },
    bauen(typ, ab, s, setze) { if (geplant !== ab.nr) { geplant = ab.nr; setzen = setze; PLAN[X.an.id](ab, ab.erster ? 28 : 15); } return true; },
    buehne(ab, setze) { for (let s = 12, i = ab.nr; s < ab.L - 10; s += 17, i++) { const m = schatz(); m.castShadow = false; setze(m, s, (i % 2 ? 1 : -1) * (H + 1.5), 0, i * 1.7); } },
    schritt(dt, t, sp) {
      const weg = S.idx === letzt[0] ? max(0, S.s - letzt[1]) : K.tempo * dt; letzt = [S.idx, S.s]; if (X.fertig && lift && lift.rest > 3) lift.rest = 3; if (lift) tragen(dt, weg);
      if (X.an.kampf) kampf(dt); else for (const d of X.dinge) if (d.trifft && d.nr === S.idx) d.trifft(sp);
    },
    bild(dt, t) {
      if (lift) { huelle.position.copy(K.spieler.gruppe.position); const hs = X.scheitel || 2.15; huelle.position.y += hs / 2 - .2; huelle.userData.r = 1.15 * max(1, (hs / 2 + .3) / 1.15); schauen(huelle, t); }
      if (nass > 0) { nass -= dt; v.copy(K.spieler.gruppe.position); v.y += .8; F.spur("nass", "tropfen", v, dt, 16, { farbe: ["#4a2490", "#8a5ad8"], weite: .5 }); }
      if (X.an.kampf) kampfBild(dt, t);
    },
    anzeige() { if (X.an.kampf) return [`${Z.wert}/3`, E.phase === "kette" ? "In die Blasen!" : "gekitzelt"]; },
    aufraeumen() { lift = null; haltungAn(null); if (huelle) huelle.visible = false; if (boss) X.gruppe.remove(boss.gruppe); if (E && E.band) X.gruppe.remove(E.band); for (const a of arme) if (a.an) { a.an = false; a.mesh.visible = false; stumm(a); } E = null; },
    hilfe() {                                              // für den Testautomaten: Tinte und tiefe Quallen wie Sperren meiden, verschlafene (wuerfel 2) nicht
      const zu = new Set(); for (const d of X.dinge.filter((d) => d.zu && d.nr === S.idx && d.s > S.s - .8 && d.s - S.s < 14).sort((a, b) => a.s - b.s).slice(0, 1)) { d.wuerfel ||= Math.random() < (window.FEHLER || 0) ? 2 : 1; if (d.wuerfel === 1) d.zu.forEach((x) => zu.add(x)); }
      for (const h of K.hindernisse) if (h.disco && h.nr === S.idx && h.s > S.s - .6 && h.s - S.s < 14 && h.wuerfel === 1) h.spuren.forEach((x) => zu.add(x));
      const hoch = K.hindernisse.find((h) => h.art === "hoch" && h.nr === S.idx && !h.getroffen && h.s > S.s && (h.s - S.s) / K.tempo < .25 && h.spuren.includes(S.spur) && h.spuren.length < 3);   // neben einer tiefen Qualle sieht der Automat die hohe nicht
      return { zu: [...zu], tu: hoch && hoch.wuerfel !== 2 && !K.hindernisse.some((h) => h.disco && h.wuerfel === 2 && h.s === hoch.s) ? "runter" : undefined };
    },
  };
}

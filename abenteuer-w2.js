// Abenteuer, Welt 2 (Bauernhof): Strecken, Spielregeln und Endkampf gegen Graf Gockel. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
// Requisiten kommen aus modelle/abenteuer-w2.bin (Namen in PAKET), fehlt eine, steht die gerechnete Ersatzform da. Kuh und Gebäude stammen aus den Paketen welt1 und abenteuer.
import { modelle } from "./studio-modell.js?v=2";

// typen hat nur einen Eintrag: Was an den einzelnen Stellen steht, legt FOLGE unten fest, damit die Zahl der Fundstücke nicht vom Zufall abhängt
export const STRECKEN = [
  { id: "w2-1", name: "Zum Hühnerstall", aufgabe: "Sammle 12 Eier", ziel: 12, mass: "sammeln", wort: "Eier", wem: "Eiern", laenge: 7, zone: 1, seed: 2018, typen: ["w2"] },
  { id: "w2-2", name: "Heuballen-Hopser", aufgabe: "Spring über 8 Heuballen", ziel: 8, mass: "sammeln", wort: "Heuballen", laenge: 7, zone: 1, seed: 2024, luft: 2, typen: ["w2"] },
  { id: "w2-3", name: "Ferkel-Parade", aufgabe: "Bring 5 Ferkel nach Hause", ziel: 5, mass: "sammeln", wort: "Ferkel", wem: "Ferkeln", fort: "Ein Ferkel ist weg!", laenge: 7, zone: 1, seed: 2012, typen: ["w2"] },
  { id: "w2-4", name: "Durchs Maisfeld", aufgabe: "Höchstens ein Matschfleck", ziel: 1, mass: "hoechstens", eigen: true, wort: "im Matsch", laenge: 7, zone: 1, seed: 2014, typen: ["w2"] },
  { id: "w2-5", name: "Traktor-Jagd", aufgabe: "Stolpere höchstens zweimal", ziel: 2, mass: "hoechstens", wort: "gestolpert", laenge: 6, zone: 1, seed: 2020, luft: 26, typen: ["w2"] },
  { id: "w2-boss", name: "Graf Gockel", aufgabe: "Triff den Traktor dreimal", tipp: "Spring auf den roten Ballen", ziel: 3, wort: "Treffer", laenge: 1e6, lang: 70, zone: 1, seed: 2006, typen: [], kampf: true, lied: 16 },
];
const FOLGE = {
  "w2-1": ["balken", "kloetze", "huhn", "stange", "heuballen", "balken", "huhn", "kloetze"],
  "w2-2": ["breit", "kloetze", "rolle", "breit", "stange", "rolle2", "huhn", "breit", "stange", "rolle2", "huhn"],
  "w2-3": ["balken", "huhn", "kloetze", "pfuetze", "stange", "heuballen"],
  "w2-4": ["matsch", "balken", "kuh", "matsch2", "huhn", "kuh2", "matsch2", "stange", "kuh2", "matsch"],
  "w2-5": ["balken", "huhn", "stange", "huhn", "pfuetze", "huhn"],
};
const RUNDEN = [{ w: [1, 1, "b"], pause: 1.5 }, { w: [2, "b", 1, 2], pause: 1.35 }, { w: [2, "b", 2, 1, "b"], pause: 1.2 }];   // Würfe je Runde: 1 oder 2 Spuren, b = breiter Ballen zum Springen

export function spiel(X) {
  const { K, T, S, SO, M, W, LK, Z, G, SPUR, H, ton, V, teil, weich, form } = X, { rbox, rzyl, kugel, sternForm } = SO, { sin, cos, PI, min, max, abs, floor } = Math, C = new T.Color();
  let HOF = {}; modelle(T, "welt1").then((m) => { HOF = m; });
  const STROH = ["#ffd766", "#e8a032", "#fff0a8"], MATSCH = ["#7a4a2c", "#a8703f", "#5a3424"], v = V(), v2 = V(), OBEN = V(0, 1, 0);
  let n = 0, rollen = [], matsch = [], kuehe = [], boss = null, B = {}, stand = new T.Group(), rot = null, tropft = 0, bau = null, ladungen = [], maisNetze = [], geraeumt = false;
  const bot = () => (globalThis.BOT ? globalThis.BOT.fehler : 0), patzt = (o) => (o.wuerfel ??= Math.random() < bot() ? 2 : 1) === 2;   // nur für den Prüfautomaten

  // ---------- Requisiten ----------
  const halm = (f, o) => { const w = Math.atan2(o.z, o.y); f.lerp(C.set("#ffe58a"), .35 + .35 * sin(w * 17 + sin(o.x * 8) * 1.5)); };
  const ERSATZ = {
    w2ei: (b) => b.add(kugel(.23, 14, 12), "#ffe9cf", { y: .31, sy: 1.34, oben: "#fffaf0", fn: (f, o) => { const w = Math.atan2(o.x, o.z); if (abs(o.y - .31 - .035 * sin(w * 8)) < .06) f.set("#f03a36"); } }),
    w2ferkel: (b) => {
      b.add(kugel(.27, 14, 10), "#f58ca4", { y: .33, sz: 1.35, oben: "#ffc6cf", ao: .25 }).add(kugel(.2, 12, 9), "#ff9fb2", { y: .47, z: -.36, oben: "#ffd0d6", ao: .05 }).add(rzyl(.095, .085, .1, .03, 10), "#f0708e", { y: .44, z: -.57, rx: PI / 2, ao: 0 }).add(new T.TorusGeometry(.17, .045, 6, 14), "#ee3a36", { y: .4, z: -.24, rx: .25, ao: 0 });
      for (const s of [-1, 1]) { b.add(kugel(.03, 6, 5), "#2a2448", { x: s * .085, y: .53, z: -.53, ao: 0 }).add(new T.ConeGeometry(.075, .15, 5), "#f0708e", { x: s * .12, y: .65, z: -.33, rz: -s * .5, rx: -.4, ao: 0 }); for (const z of [-.2, .2]) b.add(rzyl(.065, .055, .18, .02, 7), "#e87a94", { x: s * .13, y: .09, z, ao: 0 }); }
      b.add(new T.TorusGeometry(.05, .018, 5, 10), "#f0708e", { y: .42, z: .38, ry: PI / 2, ao: 0 });
    },
    w2matsch: (b) => { const g = new T.CircleGeometry(1, 22).rotateX(-PI / 2), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const w = i / 22 * PI * 2, q = 1 + .1 * sin(w * 3 + 1) + .07 * sin(w * 5); p.setXYZ(i, p.getX(i) * q * .74, 0, p.getZ(i) * q * 1.16); } b.add(g, "#6e4128", { y: .05, ao: 0, fn: (f, o) => { f.lerp(C.set("#b47a48"), min(1, (o.x * o.x / .5 + o.z * o.z / 1.4) * .6)); } }); for (const [x, z, r] of [[.5, .7, .16], [-.55, -.4, .2], [.35, -.85, .13], [-.3, .9, .12]]) b.add(kugel(r, 8, 5), "#8a5534", { x, y: .03, z, sy: .5, oben: "#c98d58", ao: 0 }); },
    w2ballenbreit: (b) => { b.add(rzyl(.42, .42, 5.3, .07, 20), "#d98a22", { rz: PI / 2, ao: 0, fn: halm }); for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) b.add(new T.TorusGeometry(.43, .03, 5, 20), "#e8363a", { x, ry: PI / 2, ao: 0 }); },
    w2ballenrot: (b) => { b.add(rzyl(.62, .62, 1.3, .1, 24), "#e0242c", { rz: PI / 2, ao: 0, fn: (f, o) => { const w = Math.atan2(o.z, o.y); f.lerp(C.set("#ff7a5c"), .3 + .3 * sin(w * 15 + sin(o.x * 7))); } }); for (const s of [-1, 1]) b.add(new T.TorusGeometry(.635, .035, 5, 24), "#ffd23f", { x: s * .34, ry: PI / 2, ao: 0 }).add(sternForm(.34, .5, .08), "#ffd23f", { x: s * .68, ry: s * PI / 2, ao: 0 }); },
    w2rolle: (b) => { b.add(rzyl(.42, .42, 1.2, .07, 20), "#d98a22", { rz: PI / 2, ao: 0, fn: halm }); for (const x of [-.3, .3]) b.add(new T.TorusGeometry(.43, .03, 5, 20), "#e8363a", { x, ry: PI / 2, ao: 0 }); },
    w2kuerbis: (b) => { b.add(kugel(.33, 16, 10), "#f0701e", { y: .28, sy: .82, oben: "#ffb04a" }).add(rzyl(.05, .04, .16, .02, 6), "#5f9a34", { y: .6, ao: 0 }); },
    w2kiste: (b) => { b.add(rbox(1, .5, .7, .06, 2), "#b06a34", { y: .28, oben: "#e8b070" }); for (const x of [-.3, 0, .3]) b.add(kugel(.17, 9, 7), "#e8392f", { x, y: .58, oben: "#ff8a5c", ao: 0 }); },
    w2mais: (b) => {
      b.add(new T.CylinderGeometry(.03, .05, 1.9, 4, 1, true), "#5f9a34", { y: .95, oben: "#a8cc4a", ao: .2 });
      for (let i = 0; i < 7; i++) { const g = new T.PlaneGeometry(.27, .95, 1, 3), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getY(k) / .95 + .5; p.setXYZ(k, p.getX(k) * (1 - u * u * .85), u * .74 - u * u * .42, u * .62); } g.computeVertexNormals(); b.add(g, "#4a9038", { y: .2 + i * .22, ry: i * 2.4, oben: "#b2d452", ao: 0 }); }
      for (const [x, y, q] of [[.1, 1.05, .35], [-.1, 1.35, -.35]]) b.add(kugel(.09, 5, 4), "#ffb31e", { x, y, sy: 2, rz: -q, oben: "#ffe676", ao: 0 });
      b.add(new T.ConeGeometry(.1, .42, 4, 1, true), "#e8b04a", { y: 2.05, ao: 0 });
    },
  };
  // Name im Paket und Größe dazu. Das Ei bleibt gerechnet: es rollt ohne Nest. Der Mais ebenso, die Paketstaude hat für ein ganzes Feld zu viele Dreiecke
  const PAKET = { w2ferkel: ["ferkel", .97], w2matsch: ["matsch", 1.15], w2ballenbreit: ["rollebreit", 1.05], w2ballenrot: ["rollerot", 1.13], w2rolle: ["rolle", 1], w2kuerbis: ["kuerbis", 1.2], w2kiste: ["kiste", 1.35] };
  const netz = (name, mat = M.matt, schatten = true) => { const [pn, gr] = PAKET[name] || [], da = X.MW && X.MW[pn], m = da ? new T.Mesh(da, W.dingFarbe) : new T.Mesh(form("ersatz-" + name, (b) => { ERSATZ[name](b); return b.geo(); }), mat), g = new T.Group(); if (da) m.scale.setScalar(gr); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return g; };
  const hofNetz = (geo, gr = 1, schatten = true) => { const g = new T.Group(), m = new T.Mesh(geo, W.dingFarbe); m.scale.setScalar(gr); m.castShadow = schatten; m.receiveShadow = true; g.add(m); return g; };
  // Aufwärtspfeil über dem roten Ballen: jetzt springen
  const pfeilForm = () => form("w2-pfeil", (b) => { const s = new T.Shape(); [[0, .5], [.46, .02], [.2, .02], [.2, -.42], [-.2, -.42], [-.2, .02], [-.46, .02]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return b.add(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .04, bevelSize: .05, bevelSegments: 2 }), "#ffc21e", { z: -.05, oben: "#fff0a0", ao: 0 }).geo(); });
  // Neun Meter Mais an beiden Seiten in einem Netz
  let maisGeo = null; function maisReihe() {
    if (maisGeo) return maisGeo; const q = form("ersatz-w2mais", (b) => { ERSATZ.w2mais(b); return b.geo(); }), g = new T.BufferGeometry(), O = [], e = new T.Object3D(), N = q.attributes.position.count, ix = []; let sa = 7; const z = () => (sa = sa * 16807 % 2147483647) / 2147483647;
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { e.position.set(s * (H + .75 + (i % 2) * .7 + z() * .25), -.05, (i - 5.5) * .76 + z() * .3); e.rotation.set(0, z() * 6, 0); e.scale.setScalar(1.05 + z() * .35); e.updateMatrix(); O.push(e.matrix.clone()); }
    for (const a in q.attributes) { const von = q.attributes[a], w = von.itemSize, f = new Float32Array(N * w * O.length); O.forEach((m, i) => { for (let k = 0; k < N; k++) { if (a === "position" || a === "normal") { v.fromBufferAttribute(von, k); a === "position" ? v.applyMatrix4(m) : v.transformDirection(m); v.toArray(f, (i * N + k) * 3); } else for (let c = 0; c < w; c++) f[(i * N + k) * w + c] = von.array[k * w + c]; } }); g.setAttribute(a, new T.BufferAttribute(f, w)); }
    const I = q.index ? q.index.array : Array.from({ length: N }, (_, k) => k); O.forEach((m, i) => { for (const k of I) ix.push(k + i * N); }); g.setIndex(ix); g.computeBoundingSphere(); g.userData.geteilt = true; g.userData.fern = g; return maisGeo = g;
  }
  const lege = (g, ab, s, x, y = 0) => { const [px, pz] = K.punkt(ab, s, x); g.position.set(px, LK.wegHoehe(pz) + y, pz); return g; };
  const krume = (p, farbe, zahl, kraft = 1.3, y = .4) => K.F.stoss("krume", { x: p.x, y: p.y + y, z: p.z }, { farbe, zahl, kraft, gross: 1.2 });
  const wurf3 = () => floor(K.zufall() * 3) - 1, hier = () => X.abschnitt();

  // ---------- Rollende Ballen ----------
  // spuren: wo er rollt, r: Halbmesser, ab 30 m rollt er der Figur entgegen
  function ballen(ab, s, spuren, breit, setze, vs = 2.6) {
    const r = .42, g = new T.Group(), dreh = new T.Group(); g.add(dreh);
    if (breit) { dreh.add(netz("w2ballenbreit").children[0]); dreh.position.y = r; setze(g, s, 0); }
    else { for (const sp of spuren) { const k = netz("w2rolle").children[0]; k.position.x = sp * SPUR; dreh.add(k); } dreh.position.y = r; setze(g, s, 0); }
    const h = X.sperre({ ab, s }, spuren, { art: "niedrig", hoehe: .5, tiefe: .5, typ: "ball", mesh: g }), q = { h, g, dreh, r, vs, weg: 0, weit: 8, alter: 9 }; rollen.push(q); return q;
  }
  function rollenSchritt(dt) {
    for (const q of rollen) {
      const h = q.h; if (q.aus || h.nr !== S.idx) continue; const vor = h.s - S.s;
      if (vor < 30 && vor > -4 && q.weg < q.weit && !q.ruht) { const d = q.vs * dt; h.s -= d; q.weg += d; q.dreh.children.forEach((k) => { k.rotation.x += d / q.r; }); }
      if (q.ruht && (q.ruht -= dt) <= 0) q.ruht = 0;
      if (abs(vor) <= .6 && !h.getroffen && S.y >= h.hoehe && h.spuren.includes(X.spur())) q.drueber = true;
      if (vor < -.6 && !q.gezaehlt) { q.gezaehlt = true; if (q.drueber && !h.getroffen && X.an.id === "w2-2" && !X.fertig) { Z.wert++; ton.stern(Z.wert); K.freude(.6); const p = K.spieler.gruppe.position; K.F.zahl(String(Z.wert), { x: p.x, y: p.y + 2.3, z: p.z }, { farbe: "#ffd34d", gross: .42 }); K.F.stoss("stern", { x: p.x, y: p.y + .6, z: p.z }, { farbe: ["#ffd23c", "#fff6c0"], zahl: 7 }); } }
      if (h.getroffen && !q.aus && vor < .8) { q.aus = true; q.g.visible = false; krume(q.g.position, STROH, 20, 1.6); }   // er zerplatzt, sonst liefe sie hindurch
    }
  }
  function rollenBild(dt, t) {
    for (const q of rollen) {
      if (q.aus || q.h.nr < S.idx || q.h.nr > S.idx + 1) continue; q.alter += dt; const a = min(1, q.alter / .45);
      if (q.von && a < 1) { lege(q.g, q.h.ab, q.h.s, 0); v.copy(q.g.position); q.g.position.lerpVectors(q.von, v, a); q.g.position.y += 1.6 * 4 * a * (1 - a) * .6; q.g.scale.setScalar(.35 + .65 * weich(a)); }
      else { if (q.von) { q.von = null; q.g.scale.setScalar(1); K.F.ruck(.12); ton.schritt(.9); } lege(q.g, q.h.ab, q.h.s, 0, abs(sin(t * 9 + q.h.s)) * .03); }
      if (q.h.nr === S.idx && q.h.s - S.s < 24 && q.h.s > S.s && q.weg < q.weit) K.F.spur("w2stroh", "krume", { x: q.g.position.x + (Math.random() - .5) * (q.h.spuren.length > 2 ? 4 : 1), y: q.g.position.y + .15, z: q.g.position.z }, dt, 9, { farbe: STROH, gross: .8 });
    }
  }

  // ---------- Matsch und Kühe ----------
  function matschLegen(ab, s, spuren, setze, kuhSeite) {
    const m = { nr: ab.nr, ab, s, spuren, netze: [], da: !kuhSeite }; matsch.push(m);
    for (const sp of spuren) { const g = netz("w2matsch", M.glanz, false); setze(g, s, sp * SPUR, .01); if (kuhSeite) g.scale.setScalar(.001); m.netze.push(g); const r = X.marke("rot"); r.children[1].visible = !!kuhSeite; setze(r, s, sp * SPUR, .06); (m.ringe ||= []).push(r); }
    const frei = [-1, 0, 1].filter((x) => !spuren.includes(x)), sp = frei.includes(0) ? 0 : frei[0]; for (let i = 0; i < 3; i++) K.stern(ab, s - 1.4 + i * 1.4, sp);
    if (kuhSeite) { const g = new T.Group(), q = X.MW && X.MW.kuh || HOF.kuh2, k = q ? hofNetz(q, 1.2) : netz("w2ferkel"); g.add(k); setze(g, s, kuhSeite * (H + .75), 0, -kuhSeite * PI / 2); const pf = netz("w2matsch", M.glanz, false); pf.scale.setScalar(.9); setze(pf, s, kuhSeite * (H + .5), .02); kuehe.push({ m, g, k, seite: kuhSeite, t: 0 }); }
  }
  function platsch(m) {
    m.getroffen = true; X.fehler(); tropft = 2.2; const p = K.spieler.gruppe.position; krume(p, MATSCH, 26, 1.7, .3); K.F.stoss("tropfen", { x: p.x, y: p.y + .5, z: p.z }, { farbe: MATSCH, zahl: 12, kraft: 1.4, gross: 1.3 }); K.stolpern(); if (Z.fehler === 1) K.meldung("Platsch!", `Sauber bleibst du bei den ${X.gut || "Törtchen"}`); else if (Z.fehler === 2) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel");
  }
  function matschSchritt(dt) {
    for (const m of matsch) { if (m.getroffen || !m.da || m.nr !== S.idx || abs(m.s - S.s) > 1.05 || !m.spuren.includes(X.spur()) || S.y > .3) continue; if (K.geschuetzt()) { m.getroffen = true; continue; } platsch(m); }
    for (const q of kuehe) { if (q.m.nr !== S.idx) continue; const vor = q.m.s - S.s; if (!q.los && vor < 27) { q.los = true; q.t = 0; } if (q.los && !q.platsch && q.t > .32) { q.platsch = true; ton.schubs(); q.g.getWorldPosition(v2); krume(v2, MATSCH, 16, 1.6, .2); K.F.ruck(.12);
      q.m.spuren.forEach((sp, i) => { const kl = new T.Mesh(form("w2-klecks", (b) => b.add(kugel(.3, 9, 7), "#7a4a2c", { oben: "#b47a48", ao: 0 }).geo()), M.glanz); q.g.parent.add(kl); kl.position.set(v2.x, v2.y + .5, v2.z); X.flug({ m: kl, nach: q.m.netze[i].position.clone(), dauer: .5 + .1 * abs(sp + q.seite), hoch: 1.5, still: true, ende: true, dann() { q.m.da = true; q.m.netze[i].userData.waechst = .001; krume(q.m.netze[i].position, MATSCH, 9, 1.1, .1); } }); }); } }
  }
  function matschBild(dt, t) {
    for (const g of maisNetze) g.visible = g.userData.nr >= S.idx - 1 && g.userData.nr <= S.idx + 1;
    for (const q of kuehe) { if (q.m.nr < S.idx || q.m.nr > S.idx + 1) continue; q.t += dt; const a = q.los ? teil(q.t, 0, .45) : 0, h = q.los && a < 1 ? 4 * a * (1 - a) * .8 : 0; q.k.position.y = h; q.k.rotation.x = q.los && a < 1 ? -.18 * sin(a * PI * 2) : 0; q.k.rotation.z = sin(t * 2.2 + q.m.s) * .03; const st = q.los && a >= 1 ? max(0, 1 - (q.t - .45) * 4) * .18 : 0; q.k.scale.set(1 + st * .5, 1 - st, 1 + st * .5); }
    for (const m of matsch) if (m.nr === S.idx) { for (const g of m.netze) if (g.userData.waechst) { g.userData.waechst = min(1, g.userData.waechst + dt * 4); const u = g.userData.waechst; g.scale.set(u * (1 + .25 * sin(u * PI)), 1, u * (1 + .25 * sin(u * PI))); } if (m.ringe) for (const r of m.ringe) { const u = 1 + .06 * sin(t * 9); r.scale.set(u * 1.25, 1, u * 1.6); if (m.da) r.children[1].visible = false; } }
    if (tropft > 0) { tropft -= dt; const p = K.spieler.gruppe.position; K.F.spur("w2tropf", "tropfen", { x: p.x, y: p.y + .9, z: p.z }, dt, 14, { farbe: MATSCH, gross: .9 }); }
  }

  // ---------- Eier und Ferkel ----------
  const nah = (g) => g.traverse((o) => { const q = o.geometry && o.geometry.userData.nah; if (q) o.geometry = q; });   // W.stufen tauscht nur, was in einem Wegabschnitt steht: wer mitläuft, bekommt vorher die genaue Form zurück
  function ei(ab, s, sp, setze, seite) {
    const g = netz("w2ei", M.glanz), nest = X.MW && X.MW.nest ? hofNetz(X.MW.nest, 1.25, false) : null, tief = nest ? .12 : 0; g.scale.setScalar(1.7); setze(g, s, sp * SPUR); if (nest) setze(nest, s, sp * SPUR);
    X.ding({ nr: ab.nr, s, spur: sp, mesh: g, zaehlt: true, weite: 1, bis: 1.1, ph: K.zufall() * 6, nimm() { if (nest) { nest.visible = false; krume(nest.position, STROH, 7, 1, .1); } K.funkeln(g.position, "#ff6a5a", 8); K.F.stoss("stern", { x: g.position.x, y: g.position.y + .5, z: g.position.z }, { farbe: ["#ffd23c", "#fff6c0"], zahl: 6 }); ton.stern(Z.wert); K.freude(.5); },
      bild(d, dt, t) { const weit = d.nr === S.idx ? d.s - S.s : 99, a = 1 - teil(weit, 17, 29); lege(g, ab, s, sp * SPUR * a + seite * (H + .7) * (1 - a), a < 1 ? abs(sin(a * PI * 2.5)) * (1 - a) * .9 + tief * a : tief + abs(sin(t * 4 + d.ph)) * .08); g.rotation.z = a < 1 ? -seite * (1 - a) * 9 : sin(t * 4 + d.ph) * .16; if (a === 1 && weit < 17) K.F.spur("w2ei", "glitzer", { x: g.position.x + (Math.random() - .5) * .8, y: g.position.y + Math.random(), z: g.position.z }, dt, 5, { farbe: ["#fff0a0", "#ffb0a0"], gross: 1.1 }); } });
  }
  function ferkel(ab, s, setze) {
    const sp = wurf3(), ziel = ab.nr > 1 && K.zufall() < .6 ? (sp ? 0 : K.zufall() < .5 ? -1 : 1) : sp, g = netz("w2ferkel"); g.scale.setScalar(1.3); setze(g, s, sp * SPUR, 0, PI * .85); let u = 0;
    X.ding({ nr: ab.nr, s, spur: sp, mesh: g, weite: 1, bis: 1, nimm() { K.funkeln(g.position, "#ffb0c4", 10); nah(g); X.folgt(g); g.scale.setScalar(.95); g.rotation.set(0, K.wegYaw(ab, s), 0); ton.stern(Z.wert); K.freude(.6); return true; },
      bild(d, dt, t) { const weit = d.nr === S.idx ? d.s - S.s : 99; if (weit < 21 && ziel !== sp) { d.spur = ziel; u = min(1, u + dt * 2.2); } const x = (sp + (ziel - sp) * weich(u)) * SPUR, rennt = u > 0 && u < 1; lege(g, ab, s, x, abs(sin(t * (rennt ? 16 : 7) + s)) * (rennt ? .2 : .13)); g.rotation.z = sin(t * 7 + s) * .07; if (rennt) { g.rotation.y = K.wegYaw(ab, s) - Math.sign(ziel - sp) * PI / 2; K.F.spur("w2staub", "rauch", g.position, dt, 16, { farbe: "#f0d8b0", gross: .7 }); } else if (u === 1) g.rotation.y = K.wegYaw(ab, s) + PI * .85; } });
  }

  // ---------- Graf Gockel auf dem Traktor ----------
  const ladung = () => boss.gruppe.localToWorld(V(0, 1.4, 1.6));
  const bossDa = () => { if (!boss) { boss = X.bauBoss(); stand.add(boss.gruppe); K.waermen(boss.gruppe); } X.gruppe.add(stand); boss.gruppe.visible = true; boss.gruppe.rotation.y = 0; stand.userData.neu = null; Object.assign(B, { warte: 2.6, runde: 0, welle: 0, abst: 9, soll: 15, quer: 0, zq: 0, wurf: 0, schreck: 0, fehl: false, pech: 0, luecke: 0, gesagt: false, kippt: 0, art: "wirft" }); };
  function werfen(spuren, o) {
    const von = ladung();
    for (const sp of spuren) { const m = W.weltHindernis("heuballen"), r = X.marke("rot"); W.schattenSparen(m); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR); const nach = m.position.clone(); m.position.copy(von); X.flug({ m, von: von.clone(), nach, dauer: .6, hoch: 2, ring: r, dann() { krume(m.position, STROH, 8, 1.1, .2); } }); X.warnstreifen(o, sp); }
    X.sperre(o, spuren, { typ: "heuballen" }); ton.spur(); B.wurf = 1; B.art = "wirft";
  }
  function breitWerfen(o) { const q = ballen(o.ab, o.s, [-1, 0, 1], true, (g, s, x) => K.setze(o.ab, g, s, x)); q.von = ladung(); q.alter = 0; q.ruht = .45; ton.schubs(); B.wurf = 1; B.art = "rollt"; }
  function rotWerfen(o) {
    const g = new T.Group(), dreh = netz("w2ballenrot", M.glanz), pf = new T.Mesh(pfeilForm(), M.glanz), ring = X.marke("gold"); dreh.position.y = .62; pf.position.y = 2.1; g.add(dreh, pf, ring); ring.position.y = .07; K.setze(o.ab, g, o.s, 0); const sp = X.spur();
    rot = { nr: o.ab.nr, ab: o.ab, s: o.s, x: sp * SPUR, g, dreh, pf, ring, von: ladung(), t: 0 }; B.wurf = 1; B.art = "rollt"; ton.ring(); if (!B.gesagt) { B.gesagt = true; K.meldung("Der rote Ballen!", "Spring drauf"); }
  }
  function rotSchritt(dt) {
    const q = rot; q.t += dt; if (q.nr < S.idx) { daneben(); return; } if (q.t < .55) return; q.s -= 2.4 * dt; q.dreh.rotation.x += 2.4 * dt / .62; const vor = q.nr === S.idx ? q.s - S.s : 99;
    if (vor > 5.5) q.x += (S.spur * SPUR - q.x) * (1 - Math.exp(-dt * 7));   // er kommt von selbst in ihre Spur, erst kurz vorher bleibt er dort
    if (abs(vor) < 1.15 + .3 * min(2, B.pech) && abs(S.x - q.x) < .95 && S.y > .28) drauf(); else if (vor < .35 && abs(S.x - q.x) < .95) { K.stolpern(); krume(q.g.position, ["#ff6a5a", "#ffd766"], 10); daneben(true); } else if (vor < -1.3) daneben();
  }
  function daneben(gerempelt) { const q = rot; rot = null; B.pech++; B.fehl = true; B.welle = RUNDEN[min(2, B.runde)].w.length - 1; B.warte = .5; K.meldung(gerempelt ? "Zu spät gesprungen" : "Knapp daneben", "Gleich rollt noch einer an"); q.ring.visible = q.pf.visible = false; const s = q.x > 0 ? 1 : -1, nach = lege(new T.Object3D(), q.ab, max(1, q.s + 2), s * (H + 4)).position.clone(); X.flug({ m: q.g, nach, dauer: .7, hoch: .6, still: true, ende: true }); }
  function drauf() {
    const q = rot; rot = null; B.warte = 3; q.ring.visible = q.pf.visible = false; S.vy = 9; S.y = max(S.y, .5); K.schutz(1.2); const p = K.spieler.gruppe.position; K.freude(.8); ton.schubs(); K.wackeln(.15); krume(q.g.position, ["#ff6a5a", "#ff9a7a", "#ffd766"], 16, 1.5); K.F.stoss("stern", p, { farbe: ["#ffd23c", "#fff6c0"], zahl: 12, kraft: 1.4 }); K.F.ring({ x: p.x, y: p.y + .1, z: p.z }, { farbe: "#ff8a6a", von: .5, bis: 2.6, dauer: .4 }); K.F.stups(.5);
    q.g.position.y += .6; q.dreh.position.y = 0; X.flug({ m: q.g, ziel: (w) => w.copy(stand.position).add(v2.set(0, 1.1, 0)), dauer: .5, hoch: 1, still: true, ende: true, dann: treffer });
  }
  function treffer() {
    if (X.fertig || !X.an) return; Z.wert++; B.fehl = false; B.pech = 0; B.schreck = 1; B.runde++; B.welle = 0; B.warte = 2.3; B.abst = max(10, B.abst - 3); const p = ladung(); ton.knall(); K.wackeln(.35); K.F.stoss("krume", p, { farbe: STROH, zahl: 34, kraft: 2, gross: 1.6 }); K.F.stoss("strahl", p, { farbe: ["#ff8a6a", "#ffffff"], zahl: 10, kraft: 1.4 }); K.F.stoss("stern", p, { farbe: ["#ffd23c", "#ffffff"], zahl: 12, kraft: 1.3, gross: 1.3 }); K.F.ring({ x: p.x, y: p.y - 1.2, z: p.z }, { farbe: "#ffe08a", von: .6, bis: 4.5, dauer: .6 }); K.F.ruck(.5); K.F.zeitlupe(.35, .3); if (navigator.vibrate) navigator.vibrate(60);
    if (Z.wert >= X.an.ziel) { X.sieg("Die Fuhre ist gekippt!", "Graf Gockel sitzt im Heu"); B.soll = 10.5; B.zq = 0; } else { K.meldung(Z.wert === 1 ? "Treffer!" : "Noch einer!", Z.wert === 1 ? "„Kikeri-was?“" : "Der Gockel wird wild"); ton.anja(); }
  }
  function kampf(dt) {
    if (rot) { rotSchritt(dt); return; } if ((B.warte -= dt) > 0) return; const r = RUNDEN[min(2, B.runde)], o = X.landeplatz(B.soll + 1); if (!o) return;
    if (B.welle >= r.w.length - (3 - Z.ballons)) { rotWerfen(o); return; } const eng = Z.ballons < 2, art = B.fehl || eng && r.w[B.welle] === 2 ? 1 : r.w[B.welle]; B.welle++; B.warte = r.pause + (3 - Z.ballons) * .3;   // mit wenigen Ballons wirft er langsamer, beim letzten meist daneben
    B.zq = (Math.random() - .5) * 1.6;
    if (art === "b") { breitWerfen(o); B.warte += .3; return; } const da = X.spur(); let sp;
    if (art === 2) { const frei = max(-1, min(1, da + (Math.random() < .5 ? -1 : 1) * (Math.random() < .7 ? 1 : 0))); sp = [-1, 0, 1].filter((x) => x !== frei); B.luecke = frei; } else { sp = [Math.random() < (eng ? .15 : Z.ballons < 3 ? .5 : .7) ? da : floor(Math.random() * 3) - 1]; B.luecke = sp[0] !== da ? da : da ? 0 : Math.random() < .5 ? -1 : 1; }
    werfen(sp, o); for (let i = 0; i < 2; i++) K.stern(o.ab, o.s + 1.5 + i * 1.4, B.luecke);
  }
  // Strecke 5: er fährt voraus und verliert Ladung. Große Ballen: Spur wechseln, Kürbisse über den ganzen Weg oder eine Apfelkiste: springen
  function verlieren(name, spuren, o) {
    const von = ladung(), netze = []; for (const sp of spuren) { const g = netz(name); K.setze(o.ab, g, o.s, sp * SPUR); const nach = g.position.clone(); g.position.copy(von); netze.push(g); X.flug({ m: g, von: von.clone(), nach, dauer: .55 + .05 * abs(sp), hoch: 1.8 }); }
    const h = X.sperre(o, spuren, { art: "niedrig", hoehe: .5, typ: "ball" }); ladungen.push({ h, netze, farbe: name === "w2kuerbis" ? ["#ff8a2e", "#ffc04a", "#7ab83e"] : ["#e8392f", "#ff8a5c", "#c98a50"] }); ton.schubs(); B.wurf = 1; B.art = "rollt";
  }
  const PLAN5 = ["eins", "kuerbis", "eins", "kiste", "zwei", "eins"];
  function jagd(dt) {
    for (const q of ladungen) if (q.h.getroffen && !q.aus && q.h.nr === S.idx) { q.aus = true; for (const g of q.netze) { g.visible = false; krume(g.position, q.farbe, 9, 1.4, .3); } }
    if ((B.warte -= dt) > 0 || X.fertig) return; const o = X.landeplatz(B.soll + 1); if (!o) return; const art = PLAN5[B.welle++ % PLAN5.length], da = X.spur(); B.warte = 2.6 + Math.random() * .5; B.zq = (Math.random() - .5) * 1.8;
    if (art === "kuerbis") verlieren("w2kuerbis", [-1, 0, 1], o); else if (art === "kiste") verlieren("w2kiste", [da], o);
    else if (art === "zwei") { const frei = da ? 0 : Math.random() < .5 ? -1 : 1; werfen([-1, 0, 1].filter((x) => x !== frei), o); } else werfen([Math.random() < .5 ? da : floor(Math.random() * 3) - 1], o);
  }
  function bossBild(dt, t) {
    B.wurf = max(0, B.wurf - dt / .45); B.schreck = max(0, B.schreck - dt / 1.2); const ende = X.an.kampf && Z.wert >= X.an.ziel, flieht = !X.an.kampf && X.fertig; if (flieht) B.soll += dt * 9; B.abst += (B.soll - B.abst) * (1 - Math.exp(-dt * 1.3)); B.quer += (B.zq - B.quer) * (1 - Math.exp(-dt * 2.4));
    X.vorn(stand, B.abst, B.quer, dt); const holt = !rot && !X.fertig && B.warte < .55 && X.landeplatz(B.soll + 1) ? weich(1 - max(0, B.warte) / .55) : 0;
    boss.gruppe.rotation.y = ende ? -(PI * 2 + 1.15) * weich(1 - B.schreck) : sin(B.schreck * PI * 4) * .3 * B.schreck;   // der letzte Treffer dreht das Gespann einmal herum und stellt es quer
    if (ende) { if (B.schreck > 0) boss.haltung("treffer", t, B.schreck); else boss.haltung("sitzt", t, B.kippt = min(1, (B.kippt || 0) + dt * 1.6)); } else if (B.schreck > 0) boss.haltung("treffer", t, B.schreck); else if (B.wurf > 0) boss.haltung(B.art, t, B.wurf); else if (holt > .02) boss.haltung("holt", t, holt); else if (X.an.kampf && B.runde && B.warte > .9 && !rot) boss.haltung("benommen", t, 1); else boss.haltung(!rot && !X.fertig && B.warte > 1 && X.an.kampf ? "kraeht" : "fahrt", t, 1);
    if (X.an.kampf && Z.wert) { v.set(0, 1.5, 1.7).applyQuaternion(stand.quaternion).add(stand.position); K.F.spur("w2fuhre", "krume", v, dt, 5 * Z.wert, { farbe: STROH, gross: 1 }); }
    v.set(0, .25, 1.9).applyQuaternion(stand.quaternion).add(stand.position); K.F.spur("w2weg", "rauch", v, dt, 8, { farbe: "#f0dcb4", gross: .8 });
  }
  function rotBild(dt, t) {
    const q = rot; if (!q) return; const a = min(1, q.t / .55); lege(q.g, q.ab, q.s, q.x); if (a < 1) { v.copy(q.g.position); q.g.position.lerpVectors(q.von, v, a); q.g.position.y += 4 * 1.6 * a * (1 - a); } q.g.scale.setScalar(.5 + .5 * weich(a)); q.ring.visible = a === 1;
    const in_ = q.nr === S.idx ? (q.s - S.s) / (K.tempo + 2.4) : 9, jetzt = in_ < .5; q.pf.visible = a === 1 && in_ > .05; q.pf.position.y = 2.05 + abs(sin(t * (jetzt ? 15 : 6))) * .35; q.pf.scale.setScalar(jetzt ? 1.5 : 1); q.ring.scale.setScalar((jetzt ? 1.7 : 1.35) + sin(t * 10) * .12);
    K.F.spur("w2rot", "glitzer", { x: q.g.position.x + (Math.random() - .5) * 1.3, y: q.g.position.y + Math.random() * 1.6, z: q.g.position.z }, dt, 22, { farbe: ["#ff9a80", "#ffd23c", "#ffffff"], gross: 1.4, richtung: { x: 0, y: 1.3, z: 0 } });
  }

  // ---------- Anschlüsse ----------
  return {
    beginnen(an) { n = 0; geraeumt = false; maisNetze = []; ladungen = []; rollen = []; matsch = []; kuehe = []; rot = null; tropft = 0; bau = null; if (an.kampf || an.id === "w2-5") bossDa(); if (an.kampf) { B.abst = 9; B.soll = 15; } else if (an.id === "w2-5") { B.soll = 15.5; B.warte = 3; } if (an.id === "w2-4") K.deko(.4); },
    bauen(_, ab, s, stelle) {
      const setze = (m, ...r) => { X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: m }); return stelle(m, ...r); };   // rückt das Ziel vor, verschwindet damit alles, was hier stand
      const id = X.an.id, f = FOLGE[id], typ = id === "w2-2" && n > 10 ? n % 2 ? "breit" : "rolle2" : f[n % f.length], nr = n++;   // zum Schluss nur noch Heuballen: wer welche verpasst hat, holt sie hier auf
      if (id === "w2-4" && !ab.mais) { ab.mais = true; const geo = maisReihe(); for (let q = 13; q < ab.L - 10; q += 9) { const g = new T.Group(), m = new T.Mesh(geo, M.zwei), [, z0] = K.punkt(ab, q - 4, 0), [, z1] = K.punkt(ab, q + 4, 0); m.receiveShadow = true; m.rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / 8); g.add(m); g.userData.nr = ab.nr; maisNetze.push(g); setze(g, q, 0); } }
      if (typ === "breit") { ballen(ab, s, [-1, 0, 1], true, setze); const sp = wurf3(); for (let i = -1; i <= 1; i++) K.stern(ab, s - 3 + i * 1.2, sp, 2.1 - abs(i) * .35); }
      else if (typ === "rolle" || typ === "rolle2") { const a = wurf3(), sp = typ === "rolle" ? [a] : [-1, 0, 1].filter((x) => x !== a); ballen(ab, s, sp, false, setze); const q = sp[floor(K.zufall() * sp.length)]; for (let i = -1; i <= 1; i++) K.stern(ab, s - 3 + i * 1.2, q, 2.1 - abs(i) * .35); }
      else if (typ === "matsch") matschLegen(ab, s, [wurf3()], setze); else if (typ === "matsch2") { const a = wurf3(); matschLegen(ab, s, [-1, 0, 1].filter((x) => x !== a), setze); }
      else if (typ === "kuh" || typ === "kuh2") { const a = wurf3(), seite = K.zufall() < .5 ? -1 : 1; matschLegen(ab, s < 20 ? s + 5 : s, typ === "kuh" ? [a] : [-1, 0, 1].filter((x) => x !== a), setze, seite); }
      else K.hindernis(ab, s, setze, typ, id === "w2-1" || id === "w2-3");
      const p = s + 6 < ab.L - 12.5 ? s + 6 : s - 6 >= 12 ? s - 6 : 0;
      if (p && id === "w2-1") { const sp = wurf3(), seite = K.zufall() < .5 ? -1 : 1, h = X.MW && X.MW.henne ? hofNetz(X.MW.henne, 1.25) : W.weltHindernis("huhn"), zwei = nr % 5 === 1 && p + 2 < ab.L - 12; h.traverse((o) => { o.castShadow = false; }); setze(h, p, seite * (H + .95), .05, -seite * 1.9); ei(ab, p, sp, setze, seite); if (zwei) ei(ab, p + 2, sp, setze, seite); if (p + (zwei ? 6 : 4) < ab.L - 9) for (const q of [0, 1.3]) K.stern(ab, p + (zwei ? 4 : 2) + q, sp); }
      if (p && id === "w2-3") { if (nr % 2 || nr > 9) ferkel(ab, p, setze); else if (p > s && p + 3 < ab.L - 9) { const sp = wurf3(); for (let i = 0; i < 4; i++) K.stern(ab, p - 1 + i * 1.3, sp); } }
      return true;
    },
    buehne(ab, setze) {
      if (HOF.hofbogen) { const g = hofNetz(HOF.hofbogen, 1, false); setze(g, 27, 0); }
      if (X.MO.bande) for (let s = 14; s < ab.L - 14; s += 9.5) for (const q of [-1, 1]) { const g = new T.Group(), m = new T.Mesh(X.MO.bande, W.dingFarbe), [, z0] = K.punkt(ab, s - 2, 0), [, z1] = K.punkt(ab, s + 2, 0); m.rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / 4); g.add(m); setze(g, s + (q > 0 ? 3 : 0), q * (H + 1.05)); }
    },
    schritt(dt) {
      if (Z.erfuellt && !geraeumt) { geraeumt = true; for (const q of rollen) if (q.h.nr === Z.zielNr) q.aus = true; }
      rollenSchritt(dt); if (matsch.length) matschSchritt(dt); if (X.an.kampf) { if (!X.fertig) kampf(dt); } else if (X.an.id === "w2-5") jagd(dt);
      if (!bau && (X.an.id === "w2-1" || X.an.id === "w2-3")) { const z = X.dinge.find((d) => d.art === "ziel" && !d.weg && d.nr <= S.idx + 1), ab = z && X.abschnitt(z.nr), geo = X.an.id === "w2-1" ? X.MW && X.MW.huehnerhaus || X.MO.stall : X.MW && X.MW.koben || HOF.scheune2; if (ab && geo && (Z.erfuellt || z.nr === X.an.laenge)) { bau = hofNetz(geo, 1.7, false); const stall = X.an.id === "w2-1"; K.setze(ab, bau, z.s + (stall ? 19 : 25), -ab.dreh * (H + (stall ? 2.2 : 1.5)), 0, ab.dreh * .45); } }   // am Ziel steht, wohin die Eier und Ferkel gehören
    },
    bild(dt, t) { rollenBild(dt, t); matschBild(dt, t); if (boss && stand.parent && (X.an.kampf || X.an.id === "w2-5")) { bossBild(dt, t); rotBild(dt, t); } },
    gestolpert() { if (X.an.id === "w2-5") { B.warte = max(B.warte, 3.4); K.schutz(1.6); } },   // nach einem Stolperer hat sie erst einmal Ruhe
    absturz() { if (X.an.id === "w2-5") B.warte = max(B.warte, 3.4); },
    anzeige(weit) {
      if (X.an.kampf) return [`${min(Z.wert, 3)}/3`, rot ? "Spring drauf!" : "Treffer"];
      if (X.an.id === "w2-4" && !Z.fehler) return ["✓", `sauber · ${weit}`];
    },
    aufraeumen() { X.gruppe.remove(stand); if (X.an && X.an.id === "w2-4") K.deko(1); rollen = []; matsch = []; kuehe = []; rot = null; bau = null; },
    hilfe() {
      const zu = [], an = X.an; let spur = null, tu;
      const m = matsch.find((q) => q.nr === S.idx && !q.getroffen && q.s > S.s - 1 && q.s - S.s < 15); if (m && !patzt(m)) zu.push(...m.spuren);
      const q = rollen.find((r) => !r.gezaehlt && !r.aus && r.h.nr === S.idx && r.h.s > S.s && r.h.s - S.s < 15); if (q && an.id === "w2-2" && !q.h.spuren.includes(S.spur) && !patzt(q)) spur = q.h.spuren.reduce((a, b) => abs(a - S.spur) <= abs(b - S.spur) ? a : b);
      if (rot && rot.nr === S.idx && !patzt(rot) && S.y === 0 && (rot.s - S.s) / (K.tempo + 2.4) < .26) tu = "hoch";
      return { spur, zu, tu };
    },
  };
}

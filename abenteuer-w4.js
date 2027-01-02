// Abenteuer, Welt 4 (Herbstwald): Strecken, Spielregeln und Endkampf gegen Nussbaron Knacks. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
// Eigene Typen: pilz (Trampolin), boe (Windböe schiebt spurweise), nuss (fallende Nüsse mit Schattenkreisen). Modelle aus abenteuer-w4.bin, sonst die Ersatzformen unten.
export const STRECKEN = [
  { id: "w4-1", name: "Zur alten Eiche", aufgabe: "Sammle 12 Kastanien", ziel: 12, mass: "sammeln", wort: "Kastanien", laenge: 7, zone: 3, seed: 4001, typen: ["balken", "kloetze", "laub", "stange"] },
  { id: "w4-2", name: "Pilz-Trampolin", aufgabe: "Hüpf auf 8 Pilze", ziel: 8, mass: "sammeln", wort: "Pilze", wem: "Pilzen", tipp: "Ein Pilz wirft dich hoch in die Luft", laenge: 7, lang: 52, zone: 3, seed: 4002, luft: 11, typen: ["pilz", "pilz", "kloetze"] },
  { id: "w4-3", name: "Igel-Heimweg", aufgabe: "Bring 5 Igelkinder heim", ziel: 5, mass: "sammeln", wort: "Igelkinder", wem: "Igelkindern", fort: "Ein Igelkind ist weg!", tipp: "Stolperst du, läuft eins weg", laenge: 8, lang: 54, zone: 3, seed: 4003, luft: 8, typen: ["laub", "kloetze", "stange", "balken"] },
  { id: "w4-4", name: "Blättersturm", aufgabe: "Höchstens einmal umgeweht", ziel: 1, mass: "hoechstens", eigen: true, wort: "umgeweht", laenge: 7, zone: 3, seed: 4004, luft: 10, typen: ["boe", "boe", "laub", "kloetze"] },
  { id: "w4-5", name: "Nussregen", aufgabe: "Höchstens 2 Nüsse auf den Kopf", ziel: 2, mass: "hoechstens", eigen: true, wort: "getroffen", tipp: "Lauf nicht in die roten Kreise", laenge: 7, zone: 3, seed: 4005, luft: 11, typen: ["nuss", "nuss", "balken", "stange"] },
  { id: "w4-boss", name: "Nussbaron Knacks", aufgabe: "Lande dreimal auf der Maschine", tipp: "Hüpf auf den goldenen Pilz", ziel: 3, wort: "Treffer", laenge: 1e6, lang: 70, zone: 3, seed: 4006, typen: [], kampf: true, lied: 16 },
];
const LAUB = ["#ffb52e", "#f2783a", "#ffd836", "#d9502e"], FALL = 22;   // FALL: Schwerkraft aus lauf.js
export function spiel(X) {
  const { K, T, W, LK, S, SO, M, SPUR, H, Z, ton, form, weich, teil, V, e } = X, { kugel, rzyl } = SO, { sin, cos, PI, min, max, abs, floor, round, random } = Math;
  const a1 = V(), a2 = V(), a3 = V(), C = new T.Color(), klemm = (x) => max(-1, min(1, x));
  let ringe = [], rand = [], boen = [], federn = [], nuesse = [], boss = null, E = null, serie = 0, serieBis = 0, gesagt = false, geschmueckt = false, warIdx = 0, hohe = [], zielWar = 0, pilzNr = -1;

  // ---------- Formen ----------
  const tupfen = (punkte, r, farbe) => (f, o) => { for (const [x, y, z] of punkte) if ((o.x - x) ** 2 + (o.y - y) ** 2 + (o.z - z) ** 2 < r * r) { f.set(farbe); return; } };
  function hutform(b, hoch, breit, stiel, unten, oben, punkt) {           // Pilz: bauchiger Stiel, Krempe, praller Hut mit Tupfen
    const y = hoch * .42, pk = [[0, 1, .05]]; for (let i = 0; i < 6; i++) pk.push([sin(i * PI / 3) * .68, .7, cos(i * PI / 3) * .68]); for (let i = 0; i < 9; i++) pk.push([sin(i * PI / 4.5 + .3) * .95, .2, cos(i * PI / 4.5 + .3) * .95]);
    b.add(rzyl(breit * .24, breit * .17, hoch * .55, .05, 14), stiel, { y: hoch * .27, oben: "#fff6e0" }).add(new T.SphereGeometry(1, 30, 9, 0, PI * 2, 0, PI / 2), unten, { y, sx: breit / 2, sz: breit / 2, sy: hoch - y, oben, ao: .1, fn: tupfen(pk.map(([x, h, z]) => [x * breit / 2, y + h * (hoch - y), z * breit / 2]), breit * .105, punkt) })
      .add(new T.SphereGeometry(1, 24, 5, 0, PI * 2, PI / 2, PI / 2), "#ffe2b8", { y, sx: breit / 2, sz: breit / 2, sy: hoch * .1, ao: .35 });
    return b.geo();
  }
  const FORM = {
    kastanie: (b) => b.add(kugel(.25, 16, 12), "#7a2f14", { sy: .9, oben: "#c8642c", ao: .1, fn: (f, o) => { if (o.z > .13 && o.y > -.02 && o.x * o.x + (o.y - .1) ** 2 < .016) f.set("#ffe3b0"); } }).geo(),
    nuss: (b) => b.add(kugel(.37, 18, 14), "#b8692c", { y: -.05, sy: 1.1, oben: "#f0b057", ao: .15 }).add(new T.SphereGeometry(.42, 18, 7, 0, PI * 2, 0, PI * .46), "#6b3a1c", { y: .06, sy: .92, oben: "#9a5c30", ao: 0 }).add(rzyl(.05, .035, .18, .02, 8), "#6b3a1c", { y: .5, ao: 0 }).geo(),
    pilz: (b) => hutform(b, .6, 1.25, "#f0d8b0", "#d8321f", "#ff6a48", "#fff4dc"),
    goldpilz: (b) => hutform(b, 1.2, 1.5, "#fff0c8", "#f0a010", "#ffe45a", "#fffbe0"),
    igel(b) {
      b.add(kugel(.2, 14, 10), "#e8c08c", { y: .2, sz: 1.15, oben: "#f6dcb0" }).add(kugel(.07, 9, 7), "#f6dcb0", { y: .19, z: -.25, sz: 1.5, ao: 0 }).add(kugel(.035, 8, 6), "#3a2030", { y: .2, z: -.36, ao: 0 });
      for (const s of [-1, 1]) b.add(kugel(.024, 7, 6), "#2a2448", { x: s * .08, y: .27, z: -.21, ao: 0 }).add(kugel(.045, 7, 5), "#c98a58", { x: s * .1, y: .02, z: -.08, sy: .5, sz: 1.4, ao: 0 }).add(kugel(.045, 7, 5), "#c98a58", { x: s * .12, y: .34, z: -.08, sz: .5, ao: 0 });
      for (let i = 0; i < 34; i++) { const u = 1 - (i + .5) / 34 * 1.15, w = i * 2.4, r = Math.sqrt(max(0, 1 - u * u)), n = a1.set(r * cos(w), u, r * sin(w)); if (n.z < -.35 && n.y < .8) continue; const q = new T.Quaternion().setFromUnitVectors(a2.set(0, 1, 0), n), m = new T.Matrix4().compose(a3.set(n.x * .2, .21 + n.y * .2, .03 + n.z * .22), q, new T.Vector3(1, 1, 1)); b.add(new T.ConeGeometry(.065, .17, 5), "#6b4028", { in: m, y: .04, oben: "#b07a4c", ao: 0 }); }
      return b.geo(); },
    laubhaufen(b) {
      b.add(SO.busch(.8, 2, 2, .2), "#e0702c", { sy: .78, y: .05, oben: "#ffc83e", ao: .25, art: 1, fn: (f, o) => { const q = sin(o.x * 23 + o.y * 17) * sin(o.z * 19 - o.y * 11); f.lerp(C.set(q > .25 ? "#ffd836" : q < -.3 ? "#c8452a" : "#f29a34"), .6); } });
      for (let i = 0; i < 16; i++) { const w = i * 2.4, h = (i % 5) / 5; b.add(new T.CircleGeometry(.14, 5), LAUB[i % 4], { x: sin(w) * .8 * (1 - h * .6), z: cos(w) * .8 * (1 - h * .6), y: .1 + h * .6, rx: -1.1 + h, ry: w, ao: 0, art: 1 }); }
      return b.geo(); },
  };
  const ROLLT = { kastanie: 1, nuss: 1, goldpilz: 1, pilz: 1 };
  function netz(name, schatten = false) { const g = X.MW && X.MW[name], m = new T.Mesh(g || form("w4" + name, FORM[name]), g ? W.dingFarbe : ROLLT[name] ? M.glanz : name === "laubhaufen" ? M.zwei : M.matt); m.castShadow = schatten; return m; }
  // Bodenzeichen: je eines ein Netz, ein Aufruf
  const ZEICHEN = {};
  function zeichen(art) {
    if (!ZEICHEN[art]) {
      const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), wind = art === "wind";
      if (wind) { g.clearRect(0, 0, 128, 128); g.lineJoin = g.lineCap = "round"; for (const y of [32, 96]) { g.strokeStyle = "rgba(190,86,22,.85)"; g.lineWidth = 21; const z = () => { g.beginPath(); g.moveTo(42, y - 20); g.lineTo(72, y); g.lineTo(42, y + 20); g.stroke(); }; z(); g.strokeStyle = "#fff3c4"; g.lineWidth = 12; z(); } }
      else { const [f1, f2] = art === "rot" ? ["rgba(190,20,40,.8)", "#ff4a3a"] : ["rgba(255,214,70,.3)", "#ffe05a"], v = g.createRadialGradient(64, 64, 4, 64, 64, 52); v.addColorStop(0, f1); v.addColorStop(1, art === "rot" ? "rgba(255,70,50,.6)" : "rgba(255,214,70,.08)"); g.fillStyle = v; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.fill(); g.strokeStyle = "#fff6e0"; g.lineWidth = 12; g.beginPath(); g.arc(64, 64, 57, 0, 7); g.stroke(); g.strokeStyle = f2; g.lineWidth = 13; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.stroke(); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (wind) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(3, 3); }
      const geo = new T.PlaneGeometry(wind ? 2 * H - .3 : 1.75, wind ? 8 : 1.75).rotateX(-PI / 2); geo.userData.geteilt = true; ZEICHEN[art] = { t, geo, m: new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: .95 }) };
    }
    const z = ZEICHEN[art], m = new T.Mesh(z.geo, z.m); m.renderOrder = 3; return m;
  }
  const neigen = (m, ab, s, l) => { const [, z0] = K.punkt(ab, s - l / 2, 0), [, z1] = K.punkt(ab, s + l / 2, 0); m.rotation.order = "YXZ"; m.rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / l); };
  // wie in lauf-abenteuer.js: die Netze als „modell“ merken, damit sie verschwinden, wenn das Ziel in diesen Abschnitt rückt
  const hindernis = (ab, s, setze, typ, ohne) => K.hindernis(ab, s, (m, bei, x, hoch, ...rest) => { if (bei === s && hoch === undefined) X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: m }); return setze(m, bei, x, hoch, ...rest); }, typ, ohne);
  const weit = (d) => d.nr === S.idx ? d.s - S.s : d.nr === S.idx + 1 ? (X.abschnitt() || { L: 0 }).L - S.s + d.s : d.nr < S.idx ? -99 : 99;
  const figur = (h = 1) => a1.copy(K.spieler.gruppe.position).setY(K.spieler.gruppe.position.y + h);
  const wuerfeln = (d) => d.schlaf ??= random() < ((globalThis.BOT && globalThis.BOT.fehler) || 0);   // der Testautomat verschläft eigene Regeln so oft wie Hindernisse

  // ---------- Strecke 1: Kastanien fallen vom Baum und bleiben liegen ----------
  function kastanie(ab, s, sp, setze) {
    const m = netz("kastanie"), r = zeichen("gold"); m.scale.setScalar(1.75); setze(r, s, sp * SPUR, .07); neigen(r, ab, s, 1); setze(m, s, sp * SPUR, .36, s * 1.7); const y0 = m.position.y; m.visible = r.visible = false;
    const ding = X.ding({ nr: ab.nr, s, spur: sp, mesh: m, zaehlt: true, bis: 1.3,
      bild(d, dt, t) {
        const w = weit(d), q = teil(25 - w, 0, 9); r.visible = w < 42; m.visible = w < 25 && w > -3; if (!m.visible) return;
        const h = q < .5 ? 6.5 * (1 - (q / .5) ** 2) : q < .8 ? 3.6 * teil(q, .5, .8) * (1 - teil(q, .5, .8)) : .9 * teil(q, .8, 1) * (1 - teil(q, .8, 1)); m.position.y = y0 + h + (q >= 1 ? abs(sin(t * 4 + s)) * .1 : 0); if (q < 1) { m.rotation.x = (1 - q) * 9; } else m.rotation.y += dt * 1.6;
        if (q > .5 && !d.da) { d.da = true; K.F.stoss("blatt", { x: m.position.x, y: y0, z: m.position.z }, { farbe: LAUB, zahl: 4, kraft: .7 }); } },
      nimm() { r.visible = false; K.funkeln(m.position, "#ffcf6a", 8); ton.stern(Z.wert); K.freude(.4); } }); ringe.push([ding, r]);
  }

  // ---------- Strecke 2: Trampolinpilze. Der Schwung reicht genau bis zum nächsten Pilz ----------
  const SPRUNGWEITE = 10;
  function pilz(ab, s, sp, setze, sterne = true) {
    const m = netz("pilz", true); m.scale.setScalar(1.18); setze(m, s, sp * SPUR, 0, s); const f = { m, x: 0, v: 0, gr: 1.18 };
    X.ding({ nr: ab.nr, s, spur: sp, mesh: m, zaehlt: true, bis: 1.7, weite: .8,
      bild(d, dt, t) { const w = weit(d); m.visible = w < 60; m.scale.y = 1.18 * (1 + sin(t * 5 + s) * .05); },
      nimm() {
        const t = performance.now(); serie = t < serieBis ? serie + 1 : 0; serieBis = t + 1900; S.y = max(S.y, .05); S.vy = FALL * SPRUNGWEITE / 2 / max(8, K.tempo); S.duck = 0; f.v = -11; federn.push(f);
        ton.sprung(); ton.leiter(min(9, 2 + serie * 2), .6, .05); K.freude(.6); K.F.ring({ x: m.position.x, y: m.position.y + .7, z: m.position.z }, { farbe: "#fff0c0", von: .5, bis: 1.9, dauer: .35 }); K.F.stoss("funke", { x: m.position.x, y: m.position.y + .8, z: m.position.z }, { farbe: ["#ffd86a", "#ff8a5a"], zahl: 10, kraft: 1.1 }); if (serie === 2 && Z.wert < X.an.ziel - 1) K.meldung("Hüpf, hüpf, hüpf!", ""); return true; } });
    if (sterne) for (const [d, h] of [[3, 2.6], [5, 3.1], [7, 2.6]]) if (s + d < ab.L - 4) hochStern(ab, s + d, sp, h);
  }
  // Törtchen über den Pilzen: rückt das Ziel in ihren Abschnitt, stehen dort keine Pilze mehr und sie verschwinden mit
  function hochStern(ab, s, sp, h) { K.stern.call({ setze(...a) { const m = K.setze(...a); hohe.push({ nr: ab.nr, m }); return m; } }, ab, s, sp, h); }
  function pilzReihe(ab, s, setze) {
    const sp = floor(K.zufall() * 3) - 1, zwei = ab.nr > 3 && s + SPRUNGWEITE < ab.L - 11.5; pilz(ab, s, sp, setze);
    if (zwei) { hindernis(ab, s + 5, setze, K.zufall() < .5 ? "balken" : "laub", true); pilz(ab, s + SPRUNGWEITE, sp, setze, s + SPRUNGWEITE < ab.L - 14); }
  }

  // ---------- Strecke 3: Igelkinder, ab der dritten Ecke tapsen manche hin und her ----------
  function igel(ab, s, setze) {
    const sp = floor(K.zufall() * 3) - 1, geht = ab.nr > 2 && K.zufall() < .5, r = zeichen("gold"), m = netz("igel", true), von = sp || (K.zufall() < .5 ? -1 : 1), ph = K.zufall() * 6; m.scale.setScalar(1.5); setze(r, s, sp * SPUR, .07); setze(m, s, sp * SPUR, 0, PI * .85); r.visible = m.visible = false;
    const ding = X.ding({ nr: ab.nr, s, spur: sp, mesh: m, bis: 1.2, weite: 1,
      bild(d, dt, t) {
        const w = weit(d); m.visible = r.visible = w < 45 && w > -4; if (!m.visible) return; let x = sp * SPUR, dreh = PI * .85 + sin(t * 3 + s) * .25;
        if (geht && w > 7) { x = von * SPUR * (.5 + .5 * sin(t * 1.15 + ph)); d.ziel = round(x / SPUR) * SPUR; dreh = von * cos(t * 1.15 + ph) > 0 ? -PI / 2 : PI / 2; } else if (geht) { d.x ??= x; x = d.ziel ?? x; }   // kurz vor der Figur bleibt er stehen und schaut
        d.x = (d.x ?? x) + (x - (d.x ?? x)) * e(dt, 8); d.spur = klemm(round(x / SPUR)); const [px, pz] = K.punkt(ab, s, d.x), y = LK.wegHoehe(pz); m.position.set(px, y + abs(sin(t * 7 + s)) * .1, pz); r.position.set(px, y + .07, pz); m.rotation.y = K.wegYaw(ab, s) + dreh; },
      nimm(d) { r.visible = false; X.folgt(m); K.funkeln(m.position, "#ffe05a", 10); ton.stern(Z.wert); K.freude(.5); return true; } }); ringe.push([ding, r]);
  }

  // ---------- Strecke 4 und Endkampf: Böen. Jeder Stoß schiebt eine Spur weit, am Rand fällt man in den Laubhaufen ----------
  function boe(ab, s, dir, zahl, setze) {
    const l = (zahl - 1) * 5.5 + 3, pf = zeichen("wind"), hauf = [0, 1].map((i) => { const h = netz("laubhaufen"); h.scale.set(1.15, 1.1, 1.25); setze(h, s + 1 + i * (l - 3), dir * (H + .7), 0, i * 2); return h; }); pf.scale.z = (l + 3) / 8; setze(pf, s + l / 2 - 1.5, 0, .08, dir < 0 ? PI : 0); neigen(pf, ab, s + l / 2 - 1.5, l); if (dir < 0) pf.rotation.x *= -1;
    const b = { nr: ab.nr, ab, s, dir, zahl, l, n: 0, pf, hauf }; for (const o of [pf, ...hauf]) o.visible = false;
    if (X.MW && X.MW.boe) { b.weht = netz("boe"); setze(b.weht, s + l / 2 - 1, 0, .2, dir < 0 ? PI : 0); b.weht.visible = false; } boen.push(b); return b;
  }
  function boenSchritt() {
    for (const b of boen) {
      if (b.aus || b.nr !== S.idx || S.s < b.s + b.n * 5.5) continue; b.n++; if (b.n >= b.zahl) b.aus = true;
      const n = S.spur + b.dir; figur(1); X.ortVon(X.wo(1, S.x - b.dir * 1.6), 1, a2); K.F.stoss("blatt", a2, { farbe: LAUB, zahl: 16, kraft: 1.2, richtung: wehen(b, 9), weite: 1.2 }); K.wackeln(.1); ton.spur();
      if (abs(n) <= 1) { S.spur = n; continue; }
      if (K.geschuetzt()) continue;
      b.aus = true; X.fehler(); S.x = b.dir * (SPUR + 1.1); K.stolpern(); K.schutz(1.2); X.ortVon(X.wo(.6, b.dir * (H + .3)), .6, a2); K.F.stoss("blatt", a2, { farbe: LAUB, zahl: 34, kraft: 1.7, gross: 1.3 }); K.meldung("Umgeweht!", !E && Z.fehler > X.an.ziel ? "Lauf trotzdem weiter ins Ziel" : "Wisch gegen den Wind");
    }
  }
  function wehen(b, v) { const y = K.wegYaw(b.ab, b.s); return { x: cos(y) * b.dir * v, y: 1.6, z: -sin(y) * b.dir * v }; }
  function boenBild(dt) {
    let an = null; for (const b of boen) { const w = weit(b), da = w < 40 && w > -b.l - 4; b.pf.visible = da; if (b.weht) { b.weht.visible = da && w < 26; if (b.weht.visible) { const q = (performance.now() / 750 + b.s) % 1, [px, pz] = K.punkt(b.ab, b.s + (b.l - 2) * (.5 + .5 * sin(floor(performance.now() / 750 + b.s) * 2.4)), b.dir * (q * 2 - 1) * (H + .8)); b.weht.position.set(px, LK.wegHoehe(pz) + .25 + sin(q * PI) * .35, pz); b.weht.scale.setScalar(.5 + .9 * sin(q * PI)); } }
      for (const h of b.hauf) h.visible = w < 60 && w > -b.l - 8; if (da && (!an || w < weit(an))) an = b; }
    if (!an) return; ZEICHEN.wind.t.offset.x -= dt * 1.9; ZEICHEN.wind.m.opacity = .8 + .2 * sin(performance.now() / 90);
    const w = weit(an); if (w < 30) for (let i = 0; i < 2; i++) { const q = { ab: an.ab, s: an.s - 1 + random() * an.l, quer: -an.dir * (H + .6) }; X.ortVon(q, .3 + random() * 2.2, a2); K.F.spur("w4boe" + i, "blatt", a2, dt, w < 14 ? 26 : 14, { farbe: LAUB, richtung: wehen(an, 7), gross: 1.25 }); }
    if (!gesagt && X.an && !X.an.kampf && an.nr === S.idx && w < 24 && w > 0) { gesagt = true; K.meldung(an.dir > 0 ? "Wind nach rechts!" : "Wind nach links!", an.dir > 0 ? "Wisch nach links" : "Wisch nach rechts"); }
  }

  // ---------- Strecke 5: Nussregen. Die Kreise liegen vorher, die Nuss kommt an, wenn man dort ist ----------
  function nussReihe(ab, s, spuren) {
    for (const sp of spuren) {
      const m = netz("nuss"), r = zeichen("rot"); K.setze(ab, r, s, sp * SPUR, .07); neigen(r, ab, s, 1); K.setze(ab, m, s, sp * SPUR, .42); const y0 = m.position.y; m.visible = r.visible = false;
      nuesse.push(X.ding({ nr: ab.nr, s, spur: sp, mesh: m, bis: 9, weite: .75, meiden: true,
        bild(d, dt) { const w = weit(d); r.visible = w < 45 && w > -2; m.visible = w < 15 && w > -6; r.scale.setScalar(1.15 - .1 * teil(20 - w, 0, 18)); if (!m.visible) return;
          const q = teil(15 - w, 0, 14.4); m.position.y = y0 + 9 * (1 - q * q) + (w < .6 ? abs(sin(min(PI, (.6 - w) * .8))) * .7 : 0); m.rotation.x -= dt * 5; if (q >= 1 && !d.da) { d.da = true; K.F.stoss("krume", m.position, { farbe: ["#c98a4a", "#8a5028"], zahl: 6 }); K.F.ring({ x: m.position.x, y: y0 - .3, z: m.position.z }, { farbe: "#ffd0a0", von: .4, bis: 1.4, dauer: .3 }); ton.schritt(.9); } },
        nimm(d) {
          r.visible = false; if (K.geschuetzt()) return true; X.fehler(); K.stolpern(); K.schutz(2); figur(1.9); K.F.stoss("stern", a1, { farbe: ["#ffe05a", "#ffffff"], zahl: 9 }); ton.schubs(); K.meldung("Plock!", Z.fehler > X.an.ziel ? "Lauf trotzdem weiter ins Ziel" : "Achte auf die Kreise");
          X.flug({ m, von: figur(1.9).clone(), nach: X.ortVon(X.wo(9, (S.spur || 1) * 4.5), .3).clone(), dauer: .8, hoch: 1.6, still: true, ende: true }); return true; } }));
    }
  }
  function nussRegen(ab, s) {
    const n = ab.nr > 4 ? 3 : 2; let frei = floor(K.zufall() * 3) - 1;
    for (let i = 0; i < n && s < ab.L - 12.5; i++, s += 8.5) {
      const vor = frei; frei = vor ? (K.zufall() < .7 ? 0 : vor) : K.zufall() < .5 ? -1 : 1; if (!i) frei = vor;
      const zwei = ab.nr > 1 && (i || K.zufall() < .6), sp = zwei ? [-1, 0, 1].filter((x) => x !== frei) : [i ? vor === frei ? klemm(frei ? 0 : 1) : vor : klemm(frei ? 0 : K.zufall() < .5 ? -1 : 1)]; nussReihe(ab, s, sp); K.stern(ab, s, frei);
    }
  }

  // ---------- Endkampf ----------
  const RUNDEN = [["n1", "n1", "n1"], ["n2", "boe", "n1"], ["n2", "boe", "n2", "n1"]], PAUSE = [1.3, 1.2, 1.1];
  function nussWurf(zwei) {
    const o = X.landeplatz(18); if (!o) return false; const hier = X.spur(); let spuren, frei;
    if (zwei) { frei = klemm(hier + (random() < .5 ? -1 : 1) * (random() < .75 ? 1 : 0)); spuren = [-1, 0, 1].filter((x) => x !== frei); } else { spuren = [random() < .75 ? hier : floor(random() * 3) - 1]; frei = spuren[0] !== hier ? hier : hier ? 0 : random() < .5 ? -1 : 1; }
    for (const sp of spuren) {
      const m = netz("nuss", true), r = zeichen("rot"); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR, .48); m.scale.setScalar(1.25); const nach = m.position.clone(); if (boss.hand) boss.hand(a2); else { boss.gruppe.getWorldPosition(a2); a2.y += 2.4; } m.position.copy(a2); X.warnstreifen(o, sp); X.flug({ m, nach, dauer: .75, hoch: 2.6, dann() { r.visible = false; } });
    }
    X.sperre(o, spuren, { typ: "nuss", grund: "Plumps, eine Riesennuss! Wechsel die Spur." }); K.stern(o.ab, o.s, frei); K.stern(o.ab, o.s + 1.5, frei); ton.spur(); E.art = ["wirft", .5]; return true;
  }
  function boeWurf() {
    const o = X.landeplatz(17); if (!o || o.s > o.ab.L - 23) return false; const dir = X.spur() || (random() < .5 ? -1 : 1);
    boe(o.ab, o.s, dir, 2, (m, s, x, y, d) => K.setze(o.ab, m, s, x, y, d)); K.meldung(dir > 0 ? "Wind nach rechts!" : "Wind nach links!", dir > 0 ? "Wisch nach links" : "Wisch nach rechts"); E.art = ["pustet", 2.1, dir]; return true;
  }
  function pilzWurf() {
    const o = X.landeplatz(18); if (!o || o.s > o.ab.L - 24) return false; const hier = X.spur(), sp = !Z.wert || E.fehl ? hier : hier ? 0 : random() < .5 ? -1 : 1, m = netz("goldpilz", true), r = zeichen("gold"); K.setze(o.ab, r, o.s, sp * SPUR, .08); r.scale.setScalar(1.35); neigen(r, o.ab, o.s, 1); K.setze(o.ab, m, o.s, sp * SPUR); m.scale.setScalar(.01); const f = { m, r, x: 0, v: 0, gr: 1, t: 0 };
    E.pilz = X.ding({ nr: o.ab.nr, s: o.s, spur: sp, mesh: m, bis: 9, weite: 1.1,
      bild(d, dt, t) { f.t += dt; const q = teil(f.t, 0, .55); m.scale.setScalar(max(.01, weich(q) * (1 + sin(q * PI) * .35)) * (1 + sin(t * 6) * .03)); r.scale.setScalar(1.35 + sin(t * 9) * .15); K.F.spur("w4gold", "glitzer", { x: m.position.x, y: m.position.y + .4 + random() * 1.6, z: m.position.z }, dt, 22, { farbe: ["#fff0a0", "#ffd23c"], gross: 1.5, weite: .8, richtung: { x: 0, y: 1.4, z: 0 } }); },
      nimm() { r.visible = false; f.v = -12; federn.push(f); E.pilz = null; E.fehl = false; E.flug = { t: 0, von: E.abst }; K.schutz(2.2); S.vy = 0; S.duck = 0; ton.schubs(); ton.sprung(); K.freude(1); K.F.ring({ x: m.position.x, y: m.position.y + 1, z: m.position.z }, { farbe: "#fff0a0", von: .6, bis: 3, dauer: .45 }); K.F.stoss("stern", { x: m.position.x, y: m.position.y + 1, z: m.position.z }, { farbe: ["#ffd23c", "#fff6c0"], zahl: 14, kraft: 1.4 }); K.F.stups(.5); return true; },
      verpasst: pilzWeg });
    K.F.stoss("krume", m.position, { farbe: ["#c98a4a", "#ffd23c"], zahl: 12, kraft: 1.3 }); ton.ring(); if (!E.sagte) { E.sagte = true; K.meldung("Der goldene Pilz!", "Hüpf drauf"); } return true;
  }
  function pilzWeg() { if (!E || !E.pilz) return; E.pilz.weg = true; E.pilz = null; E.fehl = true; E.welle = RUNDEN[E.runde].length; E.warte = .2; K.meldung("Vorbei!", "Gleich wächst ein neuer"); }
  const FLUGZEIT = 1.35, LANDUNG = .6, OBEN = 2.6;
  function flugSchritt(dt) {                                 // hoher Bogen auf die Maschine, Abpraller zurück auf den Weg
    const f = E.flug; f.t += dt; const p = min(1, f.t / FLUGZEIT), ab = X.abschnitt(); if (ab && ab.L - S.s < 8) S.abbiegen = ab.dreh;   // zur Not biegt sie im Flug von selbst ab
    if (p < LANDUNG) { const q = p / LANDUNG; S.y = .9 + (OBEN - .9) * q + 4 * 2 * q * (1 - q); E.abst = f.von + (1.3 - f.von) * weich(q); }
    else { if (!f.da) { f.da = true; treffer(); } const q = (p - LANDUNG) / (1 - LANDUNG); S.y = OBEN * (1 - q) + 4 * .9 * q * (1 - q); E.abst = 1.3 + 8 * q * q; }
    S.vy = 0; S.duck = 0; if (p >= 1) { S.y = .04; S.vy = -3; E.flug = null; }
  }
  function treffer() {
    Z.wert++; E.runde = min(2, E.runde + 1); E.welle = 0; E.warte = 2.3; E.art = ["huepfer", .35]; E.dann = ["treffer", 1.1]; E.benommen = 2.4; figur(.2); ton.knall(); K.wackeln(.35); const o = a1.clone();
    K.F.stoss("strahl", o, { farbe: ["#fff0a8", "#ffffff"], zahl: 10, kraft: 1.4 }); K.F.stoss("blatt", o, { farbe: LAUB, zahl: 18, kraft: 1.7, gross: 1.3 }); K.F.stoss("stern", o, { farbe: ["#ffd23c", "#ffffff"], zahl: 12, kraft: 1.3, gross: 1.3 }); K.F.ring(o, { farbe: "#ffe08a", von: .6, bis: 4.5, dauer: .6 }); K.F.ruck(Z.wert >= X.an.ziel ? .75 : .5); K.F.zeitlupe(.35, .3); if (navigator.vibrate) navigator.vibrate(60);
    if (Z.wert >= X.an.ziel) { X.sieg("Gelb ist gerettet!", "Nussbaron Knacks gibt auf"); E.art = E.dann = null; } else K.meldung(Z.wert === 1 ? "Treffer!" : "Noch einer!", Z.wert === 1 ? "„Mein Zylinder!“" : "Der Nussbaron schnaubt");
  }
  function kampf(dt) {
    if (E.flug) { flugSchritt(dt); return; } if (X.fertig) { E.abst += (8.5 - E.abst) * e(dt, 1.6); return; }
    E.abst += (14 - E.abst) * e(dt, 1.5); E.zeit += dt; if (E.pilz) { if (E.pilz.nr < S.idx) pilzWeg(); return; } if ((E.warte -= dt) > 0) return;
    const r = RUNDEN[E.runde], was = E.welle >= r.length ? "pilz" : r[E.welle], ok = was === "pilz" ? pilzWurf() : was === "boe" ? boeWurf() : nussWurf(was === "n2" && Z.ballons > 1);
    if (!ok) return; if (was !== "pilz") { E.welle++; E.warte = was === "boe" ? 2 : PAUSE[E.runde]; E.zq = (random() - .5) * 2.4; }
  }
  function bossBild(dt, t) {
    boss.tempo = K.tempo;
    const zq = E.flug || E.benommen > 1.6 ? S.x : X.fertig ? 0 : E.zq; E.quer += (zq - E.quer) * e(dt, E.flug ? 9 : 2.4); X.vorn(boss.gruppe, E.abst, E.quer, dt); E.benommen = max(0, E.benommen - dt);
    if (E.art) { const [a, d] = E.art; E.at = E.an === E.art ? E.at + dt : 0; E.an = E.art; if (E.at > d) { E.art = E.dann || null; E.dann = null; if (E.art) { E.an = E.art; E.at = 0; boss.haltung(E.art[0], t, 0); return; } } else { boss.haltung(a, t, a === "pustet" ? E.art[2] : E.at / d); if (a === "pustet" && E.at < 1.6 && !boss.muendung) { boss.gruppe.getWorldPosition(a2); a2.y += 1.4; K.F.spur("w4pust", "blatt", a2, dt, 24, { farbe: LAUB, kraft: 1.6 }); } return; } }
    if (X.fertig) boss.haltung("sieg", t, 1); else if (E.benommen > 0) { boss.haltung("benommen", t, min(1, E.benommen)); boss.gruppe.getWorldPosition(a2); K.F.spur("w4dusel", "stern", { x: a2.x + cos(t * 7) * .6, y: a2.y + 3.1, z: a2.z + sin(t * 7) * .6 }, dt, 14, { farbe: "#ffe05a", tempo: [0, .2], gross: .7 }); }
    else { const holt = !E.pilz && !E.flug && E.welle < RUNDEN[E.runde].length && E.warte < .5; boss.haltung(holt ? "holt" : "fahrt", t, holt ? 1 - max(0, E.warte) / .5 : 1); }
    boss.gruppe.getWorldPosition(a2); K.F.spur("w4staub", "rauch", { x: a2.x, y: a2.y + .2, z: a2.z }, dt, 5, { farbe: ["#e8c890", "#d8a878"], gross: .7 });
    if (X.fertig && (E.knall = (E.knall || 0) - dt) < 0) { E.knall = .32; const s = random() < .5 ? -1 : 1, f = X.BUNT[floor(random() * 5)]; X.ortVon(X.wo(9 + random() * 5, s * (2 + random() * 2.5)), 3.4 + random() * 2, a2); K.F.stoss("strahl", a2, { farbe: [f, "#ffffff"], zahl: 9, kraft: 1.5 }); K.F.stoss("stern", a2, { farbe: [f, "#fff4c0"], zahl: 14, kraft: 1.7, gross: 1.2 }); }
  }
  // Rand der Bühne: Laubhaufen und Pilze zu beiden Seiten, je 10 m ein Netz
  const randForm = () => form("w4rand", (b) => {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -3.4 + i * 3.3 + s * .7, x = s * (H + 1 + (i % 2) * .35), g = .8 + (i * 7 % 3) * .16; if (i === 1) { b.add(rzyl(.2, .14, .6, .04, 10), "#f0d8b0", { x, z, y: .3 }).add(new T.SphereGeometry(.55, 18, 8, 0, PI * 2, 0, PI / 2), s > 0 ? "#d8321f" : "#e08a1e", { x, z, y: .5, sy: .75, oben: s > 0 ? "#ff6a48" : "#ffc24a", ao: .1, fn: tupfen([0, 1, 2, 3, 4, 5].map((k) => [x + sin(k * 1.05) * .36, .8, z + cos(k * 1.05) * .36]), .09, "#fff4dc") }); continue; }
      b.add(SO.busch(.8 * g, i + s, 2, .2), "#e0702c", { x, z, sy: .7, oben: "#ffc83e", ao: .25, art: 1, fn: (f, o) => { const q = sin(o.x * 23 + o.y * 17) * sin(o.z * 19 - o.y * 11); f.lerp(C.set(q > .25 ? "#ffd836" : q < -.3 ? "#c8452a" : "#f29a34"), .6); } }); }
    return b.geo(); });

  // dasselbe aus den Modellen des Pakets, zu einem Netz verschmolzen
  function randModell() {
    const L = X.MW && (X.MW["laubhaufen~fern"] || X.MW.laubhaufen), P = X.MW && (X.MW["pilz~fern"] || X.MW.pilz); if (!L || !P) return null;
    return form("w4randM", () => {
      const felder = ["position", "normal", "color", "art"].filter((k) => L.attributes[k] && P.attributes[k]), werte = Object.fromEntries(felder.map((k) => [k, []])), idx = [], q = new T.Vector3(), m = new T.Matrix4(), n3 = new T.Matrix3(); let von = 0;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const g = i === 1 ? P : L, gr = i === 1 ? 1.1 : 1 + (i + s) % 2 * .15; m.makeRotationY(i * 2 + s).scale(q.set(gr, gr, gr)).setPosition(s * (H + 1.1 + (i % 2) * .35), 0, -3.4 + i * 3.3 + s * .7); n3.getNormalMatrix(m);
        for (const k of felder) { const a = g.attributes[k]; for (let j = 0; j < a.count; j++) { if (k === "position" || k === "normal") { q.fromBufferAttribute(a, j); k === "position" ? q.applyMatrix4(m) : q.applyMatrix3(n3).normalize(); werte[k].push(q.x, q.y, q.z); } else for (let c = 0; c < a.itemSize; c++) werte[k].push(a.getComponent(j, c)); } }
        const z = g.attributes.position.count; if (g.index) for (let j = 0; j < g.index.count; j++) idx.push(von + g.index.getX(j)); else for (let j = 0; j < z; j++) idx.push(von + j); von += z;
      }
      const g = new T.BufferGeometry(); for (const k of felder) g.setAttribute(k, new T.Float32BufferAttribute(werte[k], L.attributes[k].itemSize)); g.setIndex(idx); g.userData.geteilt = true; return g; });
  }
  // Am Ziel steht, wohin es ging: die alte Eiche oder das Igelhaus
  function zielSchmuck() {
    const name = { "w4-1": "eiche", "w4-3": "igelhaus" }[X.an.id], ab = X.abschnitt(Z.zielNr); if (!name || !X.MW || !X.MW[name] || !ab) return;
    const m = netz(name); K.setze(ab, m, 31, -ab.dreh * (H + (name === "eiche" ? 1.7 : 1.1)), 0, ab.dreh * .35);
  }

  return {
    beginnen(an) {
      rand = []; ringe = [];
      X.G.w4 = () => ({ boen, E });   // Einblick für die Prüfskripte
      boen = []; federn = []; nuesse = []; hohe = []; zielWar = warIdx = serie = 0; pilzNr = -1; gesagt = geschmueckt = false; E = null; for (const a of an.kampf ? ["wind", "rot", "gold"] : an.id === "w4-4" ? ["wind"] : an.id === "w4-5" ? ["rot"] : ["gold"]) zeichen(a);
      if (!an.kampf) return; if (!boss) { boss = X.bauBoss(); K.waermen(boss.gruppe); } X.gruppe.add(boss.gruppe); boss.gruppe.userData.neu = null; E = { abst: 9, quer: 0, zq: 0, warte: 2.2, runde: 0, welle: 0, pilz: null, flug: null, fehl: false, art: null, benommen: 0, zeit: 0 };
    },
    gestolpert() { if (X.an.id === "w4-3") K.schutz(3); },   // sonst laufen gleich mehrere Igelkinder weg
    bauen(typ, ab, s, setze) {
      if (X.an.id === "w4-2") { if (pilzNr !== ab.nr) typ = "pilz"; else if (typ === "pilz" && ab.nr < 4) typ = "laub"; }   // jeder Abschnitt beginnt mit einem Pilz, am Anfang bleibt es bei einem
      if (typ === "pilz") { pilzNr = ab.nr; pilzReihe(ab, s, setze); return true; }
      if (typ === "nuss") { nussRegen(ab, s); return true; }
      if (typ === "boe") { const zahl = ab.nr > 3 && s < ab.L - 27 ? 3 : 2; if (s < ab.L - 21.5) { const dir = K.zufall() < .5 ? -1 : 1; boe(ab, s, dir, zahl, setze); for (let i = 0; i < 3; i++) K.stern(ab, s + 1.5 + i * 1.5, 0); return true; } typ = "laub"; }
      hindernis(ab, s, setze, typ, X.an.id !== "w4-4" && X.an.id !== "w4-5"); return true;
    },
    dazu(typ, ab, s, setze) {
      const id = X.an.id;
      if (id === "w4-1") { if (ab.erster && s === 30) { const q = floor(K.zufall() * 3) - 1; for (let i = 0; i < 2; i++) kastanie(ab, 19 + i * 2.2, q, setze); } const sp = floor(K.zufall() * 3) - 1; for (let i = 0; i < 2; i++) if (s + 5 + i * 2.2 < ab.L - 12.5 && (!i || K.zufall() < .55)) kastanie(ab, s + 5 + i * 2.2, sp, setze); }
      if (id === "w4-3" && s === (ab.erster ? 30 : 14) && s + 6.5 < ab.L - 12.5) igel(ab, s + 6.5, setze);
    },
    buehne(ab, setze) { for (let s = 14; s < ab.L - 12; s += 10) { const g = randModell(), m = new T.Mesh(g || randForm(), g ? W.dingFarbe : M.matt); setze(m, s, 0); neigen(m, ab, s, 9); rand.push({ nr: ab.nr, s, m }); } },
    schritt(dt) { boenSchritt(); if (Z.zielNr !== zielWar) { zielWar = Z.zielNr; for (const q of hohe) if (q.nr === zielWar) q.m.visible = false; } if (!geschmueckt && !E && (Z.erfuellt || S.idx === Z.zielNr - 1)) { geschmueckt = true; zielSchmuck(); } if (S.idx !== warIdx) { warIdx = S.idx; rand = rand.filter((q) => q.nr >= S.idx - 1); boen = boen.filter((b) => b.nr >= S.idx - 1); nuesse = nuesse.filter((d) => d.nr >= S.idx); hohe = hohe.filter((q) => q.nr >= S.idx); } if (E) kampf(dt); },
    bild(dt, t) {
      boenBild(dt); for (const [d, r] of ringe) if (d.weg) r.visible = false; for (const q of rand) { const w = weit(q); q.m.visible = w > -14 && w < 42; } federn = federn.filter((f) => { f.v += (-f.x * 260 - f.v * 9) * dt; f.x += f.v * dt; f.x = max(-.6, min(.5, f.x)); f.m.scale.set(f.gr * (1 - f.x * .5), f.gr * (1 + f.x), f.gr * (1 - f.x * .5)); return abs(f.x) + abs(f.v) > .03; });
      if (E && boss) bossBild(dt, t);
    },
    anzeige() { if (!E) return; const n = RUNDEN[E.runde].length - E.welle; return [`${min(3, Z.wert)}/3`, X.fertig || E.flug ? "Treffer" : E.pilz ? "Treffer · hüpf drauf!" : n > 0 || E.warte > .2 ? "Treffer · weich aus" : "Treffer · Pilz wächst"]; },
    hilfe() {
      const zu = []; let spur = null;
      for (const d of nuesse) { const w = d.s - S.s; if (!d.weg && d.nr === S.idx && w > -.8 && w < 9 && !wuerfeln(d)) zu.push(d.spur); if (w > 7.6 && zu.length > 2) zu.length = 2; }
      for (const b of boen) { const w = b.s - S.s; if (!b.aus && b.nr === S.idx && w < 11 && !wuerfeln(b)) spur = -b.dir; }
      if (E && E.pilz && !E.pilz.weg && wuerfeln(E.pilz)) spur = E.pilz.spur ? 0 : 1;   // am Goldpilz vorbeilaufen
      return { spur, zu: nah(zu) };
    },
    aufraeumen() { if (boss) X.gruppe.remove(boss.gruppe); boen = []; federn = []; nuesse = []; rand = []; ringe = []; hohe = []; E = null; },
  };
  function nah(zu) { const n = nuesse.filter((d) => !d.weg && !d.schlaf && d.nr === S.idx && d.s - S.s > -.8).sort((a, b) => a.s - b.s); return zu.length && n.length ? n.filter((d) => d.s === n[0].s && d.s - S.s < 9).map((d) => d.spur) : []; }
}

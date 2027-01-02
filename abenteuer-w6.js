// Abenteuer, Welt 6 (Winterland, Zottel der Schneeriese): Strecken, Spielregeln und Endkampf. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
// Eine Regel zieht sich durch die Welt: Liegt eine Eisbahn auf der Spur, wird dort gerutscht (ducken). Strecke 2 zeigt das, der Endkampf braucht es.
export const STRECKEN = [
  { id: "w6-1", name: "Zur Skihütte", aufgabe: "Sammle 16 Schneeflocken", ziel: 16, mass: "sammeln", wort: "Schneeflocken", laenge: 8, zone: 5, seed: 6103, luft: 3, typen: ["balken", "schneeball", "kloetze", "stange", "balken"] },
  { id: "w6-2", name: "Eisrutsche", aufgabe: "Rutsch durch 10 Eistore", ziel: 10, tipp: "Wisch auf der Eisbahn nach unten", mass: "sammeln", wort: "Eistore", wem: "Eistoren", laenge: 8, zone: 5, seed: 6223, luft: 2, typen: ["tor", "balken", "doppeltor", "kloetze", "doppeltor", "schneeball"] },
  { id: "w6-3", name: "Pinguin-Polonaise", aufgabe: "Bring 8 Pinguine mit", tipp: "Wer stolpert, verliert einen Pinguin", ziel: 8, mass: "sammeln", wort: "Pinguine", wem: "Pinguinen", fort: "Ein Pinguin ist weg!", laenge: 8, zone: 5, seed: 6305, luft: 4, typen: ["balken", "kloetze", "stange", "schneeball"] },
  { id: "w6-4", name: "Schneeballschlacht", aufgabe: "Höchstens drei Schneebälle", tipp: "Lauf weg von den roten Kreisen", ziel: 3, mass: "hoechstens", eigen: true, wort: "getroffen", laenge: 6, zone: 5, seed: 6403, luft: 4, typen: ["wurf", "salve", "balken", "wurf2", "salve", "stange"] },
  { id: "w6-5", name: "Dünnes Eis", aufgabe: "Tritt höchstens zweimal auf Risse", tipp: "Lauf dort, wo keine Risse sind", ziel: 2, mass: "hoechstens", eigen: true, wort: "eingebrochen", laenge: 6, zone: 5, seed: 6502, luft: 4, typen: ["platten", "balken", "see", "platten", "kloetze", "see"] },
  { id: "w6-boss", name: "Zottel, der Schneeriese", aufgabe: "Triff Zottel dreimal", tipp: "Rutsch in die Glitzerkugel", ziel: 3, wort: "Treffer", laenge: 1e6, lang: 70, zone: 5, seed: 6006, typen: [], kampf: true, lied: 17 },
];

export function spiel(X) {
  const { K, T, W, LK, S, M, SO, Z, ton, SPUR, H, V, e, weich, MO } = X, { rbox, rzyl, kugel } = SO, { sin, cos, PI, abs, min, max, atan } = Math, F = K.F;
  const v = V(), v2 = V(), TUERKIS = "#3fc8e8", HELL = "#c9f6ff", SCHNEE = ["#ffffff", "#d8f2ff", "#a8e4f6"];
  let boss = null, bauch = null, E = {}, wuerfe = [], platten = [], bahnen = [], belegt = {}, wurfNr = 0;

  // ---------- Formen: Modell aus dem Paket der Welt, sonst die eigene Ersatzform ----------
  const ERSATZ = {
    // weiße Flocke auf tiefblauer Scheibe mit Goldrand: türkis auf Schnee ging im Bild unter
    flockenstern: (b) => { b.add(rzyl(.52, .52, .1, .03, 28), "#2b46b4", { rx: PI / 2, oben: "#3f6ae0", ao: 0 }).add(new T.TorusGeometry(.53, .075, 8, 30), "#ffc22e", { oben: "#fff0a0", ao: 0 }); for (const z of [-1, 1]) { for (let i = 0; i < 3; i++) b.add(rbox(.11, .84, .06, .03, 1), "#ffffff", { rz: i * PI / 3, z: z * .06, ao: 0 }); for (let i = 0; i < 6; i++) { const w = i * PI / 3; for (const q of [-1, 1]) b.add(rbox(.075, .2, .06, .025, 1), "#ffffff", { x: sin(w) * .29 + cos(w) * q * .07, y: cos(w) * .29 - sin(w) * q * .07, z: z * .06, rz: -w - q * .9, ao: 0 }); } } },
    eistor: (b) => { for (const q of [-1, 1]) b.add(rbox(.24, 1.2, .5, .1, 2), "#58cfe8", { x: q * .77, y: .6, oben: "#b8f2ff" }); b.add(rbox(1.8, .55, .56, .2, 3), "#58cfe8", { y: 1.24, oben: "#c9f6ff", ao: 0 }).add(rbox(1.9, .22, .66, .1, 2), "#e8f4ff", { y: 1.57, oben: "#ffffff", ao: 0 }); for (let i = 0; i < 5; i++) b.add(new T.ConeGeometry(.07, .2 + (i % 2) * .08, 7), "#dffaff", { x: -.5 + i * .25, y: .93, z: .16, rx: PI, ao: 0 }); },
    pinguin: (b) => { b.add(kugel(.25, 14, 10), "#34508c", { y: .33, sy: 1.25, oben: "#5a7cc0", ao: .2 }).add(kugel(.2, 12, 9), "#fff6ea", { y: .3, z: -.085, sy: 1.25, sz: .92, ao: 0 }).add(kugel(.19, 12, 9), "#34508c", { y: .67, oben: "#5a7cc0", ao: 0 }).add(kugel(.15, 10, 8), "#fff6ea", { y: .65, z: -.065, ao: 0 }).add(new T.ConeGeometry(.055, .14, 8), "#ff9a2e", { y: .63, z: -.25, rx: -PI / 2, ao: 0 }).add(new T.TorusGeometry(.18, .055, 7, 14), TUERKIS, { y: .53, rx: PI / 2, ao: 0 }); for (const q of [-1, 1]) b.add(kugel(.028, 7, 6), "#231942", { x: q * .07, y: .71, z: -.2, ao: 0 }).add(kugel(.16, 9, 7), "#34508c", { x: q * .26, y: .36, sx: .3, sz: .6, rz: q * .35, ao: 0 }).add(kugel(.09, 8, 6), "#ff9a2e", { x: q * .11, y: .04, z: -.07, sy: .45, sz: 1.5, ao: 0 }); },
    schneemann: (b) => { b.add(kugel(.52, 16, 12), "#cfdcf6", { y: .45, oben: "#ffffff" }).add(kugel(.38, 14, 10), "#dbe6fb", { y: 1.05, oben: "#ffffff", ao: .1 }).add(kugel(.28, 14, 10), "#e4edfd", { y: 1.53, oben: "#ffffff", ao: 0 }).add(new T.TorusGeometry(.27, .085, 8, 16), TUERKIS, { y: 1.33, rx: PI / 2, ao: 0 }).add(new T.ConeGeometry(.065, .36, 8), "#ff8a2e", { y: 1.52, z: -.42, rx: -PI / 2, ao: 0 }).add(rzyl(.24, .24, .06, .02, 14), "#3a3f78", { y: 1.76, ao: 0 }).add(rzyl(.16, .18, .3, .03, 14), "#4a5294", { y: 1.92, ao: 0 }); for (const q of [-1, 1]) b.add(kugel(.042, 8, 6), "#231942", { x: q * .11, y: 1.6, z: -.235, ao: 0 }).add(rbox(.05, .13, .03, .01, 1), "#231942", { x: q * .11, y: 1.69, z: -.25, rz: q * 1.25, ao: 0 }); b.add(rzyl(.03, .04, .75, .01, 6), "#8a5a3a", { x: .58, y: 1.35, rz: -.75, ao: 0 }).add(rzyl(.03, .04, .6, .01, 6), "#8a5a3a", { x: -.52, y: 1.05, rz: 1.25, ao: 0 }); for (const y of [.9, 1.1]) b.add(kugel(.045, 7, 6), "#3a3f78", { y, z: -.37, ao: 0 }); },
    eisplatte: (b) => { b.add(rbox(1.46, .07, 3.4, .03, 2), "#9fe0f2", { y: .03, oben: "#e4fbff", ao: 0 }); b.add(new T.CircleGeometry(.2, 7), "#123f74", { rx: -PI / 2, y: .072, sy: 1.5, ao: 0 }); risse(b, 1.35); },
    schneekugel: (b) => b.add(kugel(1, 24, 16), TUERKIS, { ao: 0, fn: (f, o) => { const w = sin(Math.atan2(o.z, o.x) * 3 + o.y * 5); f.lerp(new T.Color(w > .25 ? "#ffffff" : w < -.5 ? "#7fe6f6" : TUERKIS), .85); } }),
    schneerolle: (b) => { b.add(rzyl(.42, .42, 5.2, .08, 20), "#dbe8fb", { rz: PI / 2, ao: 0, fn: (f, o) => { if (sin(Math.atan2(o.y, o.z) * 2 + o.x * .8) > .55) f.lerp(new T.Color("#8fcdec"), .75); } }); for (const q of [-1, 1]) for (let i = 0; i < 2; i++) b.add(new T.TorusGeometry(.14 + i * .15, .03, 5, 18), "#5fb8dc", { x: q * 2.6, ry: PI / 2, ao: 0 }); },
    schneebogen: (b) => { const p = []; for (let i = 0; i <= 10; i++) { const w = i / 10 * PI; p.push([cos(w) * 3.55, sin(w) * 4.1, 0]); } b.add(SO.rohr(p, .42, 26, 9), "#9fdcf2", { oben: "#f4fbff" }); for (let i = 1; i < 10; i++) { const w = i / 10 * PI; b.add(new T.ConeGeometry(.1, .45, 6), "#d9f8ff", { x: cos(w) * 3.2, y: sin(w) * 3.68, rx: PI, ao: 0 }); } },
    schneewall: (b) => { b.add(rbox(.7, .85, 4, .28, 3), "#c4d8f6", { y: .4, oben: "#ffffff" }); for (let i = 0; i < 3; i++) b.add(kugel(.33, 10, 8), "#d8e6fb", { y: .82, z: -1.3 + i * 1.3, sy: .7, oben: "#ffffff", ao: 0 }); },
    haufen: (b) => b.add(kugel(.66, 14, 10), "#a9cdf0", { y: .3, sy: .85, oben: "#ffffff" }).add(kugel(.4, 12, 9), "#c4def6", { y: .78, x: .06, oben: "#ffffff", ao: 0 }).add(kugel(.34, 10, 8), "#a9cdf0", { x: -.45, y: .2, z: .25, oben: "#f4faff" }).add(kugel(.3, 10, 8), "#a9cdf0", { x: .48, y: .18, z: .2, oben: "#f4faff" }),
    ball: (b) => b.add(kugel(.3, 14, 10), "#b4d4f2", { oben: "#ffffff", ao: 0 }),
    klecks: (b) => { b.add(kugel(.62, 16, 6), "#ffffff", { y: .02, sy: .09, ao: 0 }); for (let i = 0; i < 6; i++) b.add(kugel(.17, 8, 5), "#f0f8ff", { x: sin(i * 1.05) * .68, z: cos(i * 1.05) * .68, y: .03, sy: .3, ao: 0 }); },
    bahn: (b) => { b.add(rbox(1.34, .06, 9, .025, 1), "#149cd0", { y: .03, oben: "#27b4e2", ao: 0 }); for (const q of [-1, 1]) b.add(rbox(.12, .1, 9, .04, 1), "#ffffff", { x: q * .68, y: .05, ao: 0 }); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) b.add(rbox(.13, .03, .62, .01, 1), "#ffffff", { x: q * .19, y: .065, z: 3.4 - i * 1.7, ry: q * .75, ao: 0 }); },
    loch: (b) => { b.add(new T.CircleGeometry(.72, 11), "#1f6fa8", { rx: -PI / 2, y: .03, sy: 2, ao: 0 }); for (let i = 0; i < 9; i++) { const w = i / 9 * PI * 2; b.add(rbox(.34, .07, .42, .03, 1), "#bff2fc", { x: sin(w) * .62, z: cos(w) * 1.4, y: .06 + (i % 3) * .02, ry: w + i, rx: (i % 2 ? .22 : -.18), ao: 0 }); } },
    glatt: (b) => {                                       // zugefrorener Teich mit Schneerand
      const p = [], n = 44; for (let i = 0; i <= n; i++) { const w = i / n * PI * 2, c = cos(w), q = sin(w), k = 1 + .025 * sin(w * 5) + .02 * sin(w * 9 + 1); p.push([Math.sign(c) * abs(c) ** .45 * 2.72 * k, .03, Math.sign(q) * abs(q) ** .5 * 4.45 * k]); }
      const g = new T.BufferGeometry(), o = [0, .01, 0], ix = []; for (const q of p) o.push(q[0], .01, q[2]); for (let i = 1; i <= n; i++) ix.push(0, i + 1, i); g.setAttribute("position", new T.Float32BufferAttribute(o, 3)); g.setIndex(ix); g.computeVertexNormals();
      b.add(g, "#1a78ba", { ao: 0, fn: (f, q) => f.lerp(new T.Color("#4fb4de"), min(1, Math.hypot(q.x / 2.7, q.z / 4.4) ** 2 * .8)) }).add(SO.rohr(p, .13, 60, 6), "#dcecff", { oben: "#ffffff", ao: 0 });
      for (const [x, z, l, w] of [[-1.9, -3, .9, .6], [1.7, 2.9, 1.1, .5], [.3, -2.9, .7, .8], [-.6, 3.3, .8, .4]]) b.add(rbox(.07, .01, l, .004, 1), "#a8e2f6", { x, z, y: .025, ry: w, ao: 0 });
    },
    bauch: (b) => { b.add(kugel(1.35, 24, 16), "#c4d8f6", { y: 1.15, oben: "#ffffff" }); for (const y of [.75, 1.25, 1.75]) b.add(kugel(.12, 10, 8), "#3a3f78", { y, z: sin(Math.acos((y - 1.15) / 1.35)) * 1.35, ao: 0 }); },
  };
  function risse(b, r) { for (let i = 0; i < 7; i++) { let x = 0, z = 0, w = i * .9 + .3; for (let k = 0; k < 3; k++) { const l = (.34 + .16 * abs(cos(w))) * (k ? .85 : 1), nx = max(-.66, min(.66, x + sin(w) * l)), nz = z + cos(w) * l * r, d = Math.hypot(nx - x, nz - z); if (d > .08) b.add(rbox(.075 - k * .018, .02, d + .04, .005, 1), "#123f74", { x: (x + nx) / 2, z: (z + nz) / 2, y: .068, ry: Math.atan2(nx - x, nz - z), ao: 0 }); x = nx; z = nz; w += (k % 2 ? .6 : -.55) * (i % 2 ? 1 : -1); } } }
  const GLATT = new Set(["flockenstern", "eistor", "eisplatte", "schneekugel", "bahn", "loch", "glatt"]);
  function ding(name, schatten = true, fern = false) {
    const mw = X.MW && (fern && X.MW[name + "~fern"] || X.MW[name]), m = new T.Mesh(mw || X.form("w6" + name, (b) => { ERSATZ[name](b); return b.geo(); }), mw ? W.dingFarbe : GLATT.has(name) ? M.glanz : M.matt); m.castShadow = schatten; m.receiveShadow = true; return m;
  }
  // Flaches am Boden folgt der Steigung des Wegs, längs und quer: Die Höhe hängt nur an z, auf Wegstücken entlang x liegt eine Seite also bis zu 20 cm tiefer
  const hoeheBei = (ab, s, x) => LK.wegHoehe(K.punkt(ab, s, x)[1]), quer = (ab, s, x = 0, b = 4) => atan((hoeheBei(ab, s, x + b / 2) - hoeheBei(ab, s, x - b / 2)) / b);
  function legen(ab, name, s, x, l, y, setze) {
    const m = ding(name, false), g = new T.Group(), a = hoeheBei(ab, s - l / 2, x), b = hoeheBei(ab, s + l / 2, x); g.add(m); m.rotation.order = "YXZ"; m.rotation.x = atan((b - a) / l); m.rotation.z = quer(ab, s, x);
    (setze || ((o, p, q, h) => K.setze(ab, o, p, q, h)))(g, s, x, y + max(0, (a + b) / 2 - hoeheBei(ab, s, x))); return m;
  }

  const wahl = (n) => Math.floor(K.zufall() * n), zufSpur = () => wahl(3) - 1, platz = (ab, s) => s > 7 && s < ab.L - 12.5;
  const daneben = (sp, z = K.zufall()) => sp ? 0 : z < .5 ? -1 : 1, hierSpur = () => X.spur(), vorAn = (o) => o.nr === S.idx ? o.s - S.s : o.nr === S.idx + 1 ? o.s + (X.abschnitt()?.L || 50) - S.s : o.nr > S.idx ? 99 : -99;
  const spritzer = (p, zahl = 14, kraft = 1.2) => { F.stoss("krume", p, { farbe: SCHNEE, zahl, kraft }); F.stoss("flocke", p, { farbe: SCHNEE, zahl: zahl >> 1, kraft }); };

  // ---------- 1 Flocken und 3 Pinguine ----------
  function flocke(ab, s, sp, hoch, setze) {
    const m = ding("flockenstern", false), y = hoch ? 2.1 : .95; setze(m, s, sp * SPUR, y); const y0 = m.position.y, yaw = m.rotation.y;
    X.ding({ nr: ab.nr, s, spur: sp, mesh: m, zaehlt: true, von: hoch ? .35 : 0, bis: hoch ? 9 : 1, nimm() { K.funkeln(m.position, "#8fe8ff", 12); ton.stern(Z.wert); K.freude(.5); },
      bild(d, dt, t) { m.rotation.y = yaw + sin(t * 1.9 + s) * .55; m.rotation.z = sin(t * 1.3 + s) * .3; m.position.y = y0 + sin(t * 2.6 + s) * .09; } });
  }
  // Jeder zweite Pinguin kommt auf dem Bauch angerutscht und steht dann auf
  function pinguin(ab, s, sp, rutscht, setze) {
    const m = ding("pinguin", true, true), g = new T.Group(); g.add(m); setze(g, s, sp * SPUR, 0); g.scale.setScalar(1.25); const von = s + (rutscht ? 3.4 : 0); let lage = rutscht ? 1 : 0; m.rotation.y = PI * .85;
    X.ding({ nr: ab.nr, s, spur: sp, mesh: g, bis: 1, nimm() { m.rotation.set(0, 0, 0); m.position.y = 0; X.folgt(g); K.funkeln(g.position, "#8fe8ff", 10); ton.stern(Z.wert); K.freude(.5); return true; },
      bild(d, dt, t) {
        const weit = vorAn(d); if (rutscht && weit < 22) lage = max(0, lage - dt / 1.1); const p = weich(lage), [x, z] = K.punkt(ab, s + (von - s) * p, sp * SPUR); g.position.set(x, LK.wegHoehe(z) + (1 - p) * abs(sin(t * 6 + s)) * .14 + p * .16, z);
        m.rotation.order = "YXZ"; m.rotation.x = -p * 1.25; m.rotation.z = (1 - p) * sin(t * 6 + s) * .14; if (p > .05 && p < .95) F.spur("pingu" + ab.nr, "flocke", g.position, dt, 18, { farbe: SCHNEE });
      } });
  }

  // ---------- 2 Eistore: auf der Bahn ducken, sie trägt die Figur bis durchs Tor ----------
  function bahn(ab, s, sp, setze) { const m = legen(ab, "bahn", s - 4.2, sp * SPUR, 9, .035, setze), b = { nr: ab.nr, s, spur: sp, mesh: m }; bahnen.push(b); return b; }
  function tor(ab, s, sp, setze, n = 1) {
    bahn(ab, s, sp, setze);
    for (let i = 0; i < n; i++) {
      const q = s + i * 3.6, m = ding("eistor"); setze(m, q, sp * SPUR, 0); if (i) bahnen.push({ nr: ab.nr, s: q, spur: sp });
      const h = X.sperre({ ab, s: q }, [sp], { art: "hoch", typ: "stange", tiefe: .5, mesh: null });
      X.ding({ nr: ab.nr, s: q, spur: sp, mesh: m, weite: .5, bis: .9, nimm() {
        if (S.duck <= 0 || h.stolper) return true; if (Z.erfuellt) return true;
        Z.wert++; ton.leiter(min(9, Z.wert)); K.freude(.6); v.copy(m.position); v.y += .7; spritzer(v, 10); F.stoss("stern", v, { farbe: [TUERKIS, "#ffffff"], zahl: 8, kraft: 1.2 }); K.wackeln(.06); return true;
      } });
    }
  }
  function rutschen(dt) {                                 // wer auf der Bahn einmal duckt, gleitet bis hinter das Tor
    if (S.duck <= 0 || S.y > .3) return; const sp = hierSpur();
    for (const b of bahnen) if (b.nr === S.idx && b.spur === sp && !b.zu) { const weit = b.s - S.s; if (weit > -.8 && weit < 9) { S.duck = max(S.duck, .22); v.copy(K.spieler.gruppe.position); v.y += .12; F.spur("rutsch", "flocke", v, dt, 34, { farbe: SCHNEE }); F.spur("rutschglanz", "glitzer", v, dt, 14, { farbe: HELL }); return; } }
  }

  const WARN = 20, FLUG = 11.5;                           // Meter vor der Landung: Kreis erscheint, Ball fliegt los
  // ---------- 4 Schneemänner werfen: Landekreise in der eigenen Spur, der Ball kommt an, wenn man dort ist ----------
  function wurf(ab, s, zwei, setze, warn = WARN) {
    const seite = K.zufall() < .5 ? -1 : 1, maenner = (zwei ? [seite, -seite] : [seite]).map((q) => { const m = ding("schneemann", true, true); setze(m, s + 1.2, q * (H + .5), 0, PI - q * .55); return { m, q, yaw: m.rotation.y }; });
    wuerfe.push({ nr: ab.nr, ab, s, warn, maenner, neben: K.zufall(), baelle: null, fertig: false });
  }
  function wurfSchritt(w) {
    const vor = w.s - S.s;
    if (!w.baelle && vor < w.warn) {                        // ab hier stehen die Spuren fest, eine bleibt immer frei
      const a = hierSpur(), ziele = w.maenner.length > 1 ? [a, daneben(a, w.neben)] : [a];
      w.baelle = ziele.map((sp, i) => { const r = X.marke("rot"), b = ding("ball"); K.setze(w.ab, r, w.s, sp * SPUR, .08); K.setze(w.ab, b, w.s, sp * SPUR, .2); const nach = b.position.clone(), mann = w.maenner[i]; X.warnstreifen({ ab: w.ab, s: w.s }, sp); b.scale.setScalar(1.55); return { sp, r, b, nach, mann, von: null }; }); ton.spur();
    }
    if (w.baelle && vor <= 0) {
      w.fertig = true; for (const q of w.baelle) {
        q.r.visible = q.b.visible = false; v.copy(q.nach); spritzer(v, 12); const k = legen(w.ab, "klecks", w.s, q.sp * SPUR, 1.5, .04); k.rotation.y = w.s;
        if (q.sp === hierSpur() && S.y < .9 && !K.geschuetzt()) { X.fehler(); v.copy(K.spieler.gruppe.position); v.y += 1; spritzer(v, 22, 1.5); K.stolpern(); K.schutz(.8); if (Z.fehler === 1) K.meldung("Platsch!", "Achte auf die roten Kreise"); else if (Z.fehler === X.an.ziel + 1) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel"); }
      }
      ton.schubs();
    }
  }
  function wurfBild(w, dt, t) {
    const vor = vorAn(w); if (vor > 45 || vor < -8) return; const aus = w.baelle && !w.fertig ? weich((w.warn - vor) / (w.warn - FLUG)) : 0, p = max(0, min(1, 1 - vor / FLUG));
    for (const q of w.maenner) { const wirft = aus * (1 - weich(p * 4)); q.m.rotation.order = "YXZ"; q.m.rotation.x = -.32 * wirft + .4 * sin(min(1, p * 2.2) * PI) * (w.fertig ? 0 : 1); q.m.rotation.z = sin(t * 2.4 + w.s) * .05; q.m.scale.set(1.25 + .1 * wirft, 1.25 - .13 * wirft, 1.25 + .1 * wirft); }
    if (!w.baelle || w.fertig) return;
    for (const q of w.baelle) { q.von ||= q.mann.m.position.clone().add(v.set(0, 2.6, 0)); q.b.position.lerpVectors(q.von, q.nach, p); q.b.position.y += 4 * 1.5 * p * (1 - p); q.b.rotation.x -= dt * 9; if (p > .05) F.spur("wurf" + q.sp, "flocke", q.b.position, dt, 30, { farbe: [TUERKIS, "#8fdcff", "#ffffff"], gross: 1.2 }); q.r.scale.setScalar(1.5 - .55 * p + sin(t * 14) * .05); }
  }

  // ---------- 5 Dünnes Eis ----------
  function reihe(ab, s, frei, zwei, setze) {
    legen(ab, "glatt", s, 0, 9, .04, setze); const alle = [-1, 0, 1].filter((x) => x !== frei), zu = zwei ? alle : [alle[wahl(2)]]; platten.push({ nr: ab.nr, ab, s, zu: zu.map((sp) => ({ sp, m: legen(ab, "eisplatte", s, sp * SPUR, 3.4, .075, setze) })) });
    for (let i = 0; i < 2; i++) K.stern(ab, s - .8 + i * 1.6, frei);
  }
  function see(ab, s, lang, setze) { let n = 0, frei = zufSpur(); for (let q = s; n < lang && q + 2 < ab.L - 12; q += 9.5, n++) { reihe(ab, q, frei, true, setze); frei = daneben(frei); belegt[ab.nr] = q + 11; } }
  function plattenSchritt(r) {
    for (const q of r.zu) if (!q.kaputt && q.sp === hierSpur() && abs(r.s - S.s) < 1.55 && S.y < .1 && !K.geschuetzt()) {
      q.kaputt = true; X.fehler(); const alt = q.m, neu = ding("loch", false); neu.position.copy(alt.position); neu.rotation.copy(alt.rotation); alt.parent.add(neu); alt.visible = false; alt.parent.getWorldPosition(v); v.y += .2;
      F.stoss("tropfen", v, { farbe: ["#8fe2f2", "#ffffff"], zahl: 16, kraft: 1.5 }); F.stoss("krume", v, { farbe: [HELL, "#ffffff", "#7fd8ee"], zahl: 16, kraft: 1.4, gross: 1.2 }); F.ring(v, { farbe: HELL, von: .4, bis: 2.6, dauer: .5 }); ton.knall(); K.stolpern(); K.schutz(1);
      if (Z.fehler === 1) K.meldung("Knacks!", "Lauf dort, wo keine Risse sind"); else if (Z.fehler === X.an.ziel + 1) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel");
    }
  }

  // ---------- Endkampf ----------
  // Wellen: 1 und 2 = Schneebälle auf so viele Spuren, 3 = Schneerolle zum Drüberspringen. Danach kommt die Glitzerkugel.
  const RUNDEN = [{ wellen: [1, 3, 1, 3], pause: 1.3 }, { wellen: [2, 3, 2, 3], pause: 1.2 }, { wellen: [2, 3, 2, 2, 3], pause: 1.08 }], runde = () => RUNDEN[min(2, Z.wert)], ABSTAND = 14.5;
  const hand = (x, y, z, ziel = V()) => ziel.set(x, y, z).applyQuaternion(boss.gruppe.quaternion).add(boss.gruppe.position);
  function werfen(o, zahl) {
    const hier = hierSpur(); let zu;
    if (zahl === 2) { const frei = max(-1, min(1, E.luecke + (Math.random() < .5 ? -1 : 1) * (Math.random() < .75 ? 1 : 0))); E.luecke = frei; zu = [-1, 0, 1].filter((x) => x !== frei); } else { zu = [Math.random() < .75 ? hier : Math.floor(Math.random() * 3) - 1]; E.luecke = zu[0] !== hier ? hier : daneben(hier, Math.random()); }
    for (const sp of zu) {
      const b = ding("ball"), h = ding("haufen"), r = X.marke("rot"); K.setze(o.ab, r, o.s, sp * SPUR, .08); K.setze(o.ab, h, o.s, sp * SPUR, 0, sp * 2 + o.s); h.visible = false; b.scale.setScalar(1.8); X.gruppe.add(b); b.position.copy(boss.hand ? boss.hand.getWorldPosition(v) : hand(.7, 2.4, .6, v)); X.warnstreifen(o, sp);
      X.flug({ m: b, nach: h.position.clone().setY(h.position.y + .4), dauer: .7, hoch: 1.9, ring: r, ende: true, dann() { h.visible = true; E.plumps.push({ m: h, t: 0 }); spritzer(h.position, 10); ton.schritt(.8); if (!F.ruhig()) F.ruck(.12); } });
    }
    X.sperre(o, zu, { typ: "kloetze", grund: "Platsch, ein Schneehaufen! Wechsel die Spur." }); ton.spur(); E.wurf = .5; for (let i = 0; i < 2; i++) K.stern(o.ab, o.s + 1.5 + i * 1.4, E.luecke);
  }
  function rollen(o) {
    const g = new T.Group(), rolle = new T.Group(); rolle.add(ding("schneerolle")); rolle.position.y = .42; g.add(rolle); g.userData.rolle = rolle; g.userData.radius = .42; K.setze(o.ab, g, o.s, 0, 0); g.rotation.z = quer(o.ab, o.s); const nach = g.position.clone(); g.position.copy(hand(0, .9, .4, v));
    const h = X.sperre(o, [0, -1, 1], { art: "niedrig", hoehe: .55, typ: "schneeball", mesh: g }); X.flug({ m: g, nach, dauer: .65, huepft: true, still: true, dann() { g.rotation.y = K.wegYaw(o.ab); h.bew = { vs: 2.6, weg: 0, max: 5 }; spritzer(nach, 14); ton.schubs(); } });
    for (const sp of [-1, 0, 1]) X.warnstreifen(o, sp); E.schub = .55; E.luecke = hierSpur();
  }
  function kugelLegen(o) {
    const hier = hierSpur(), sp = !E.sagte || E.fehl ? hier : daneben(hier, Math.random()), m = ding("schneekugel"), r = X.marke("gold"), b = bahn(o.ab, o.s, sp); K.setze(o.ab, r, o.s, sp * SPUR, .09); K.setze(o.ab, m, o.s, sp * SPUR, .62); m.scale.setScalar(.62); b.mesh.scale.z = .02;
    const nach = m.position.clone(); m.position.copy(hand(0, 1, .6, v)); E.kugel = { nr: o.ab.nr, ab: o.ab, s: o.s, spur: sp, m, r, b, da: false, t: 0 }; const k = E.kugel; X.flug({ m, nach, dauer: .65, hoch: 1.5, rollt: true, dann() { k.da = true; spritzer(nach, 8); } }); E.schub = .55; ton.ring();
    if (!E.sagte) { E.sagte = true; K.meldung("Die Glitzerkugel!", "Wisch nach unten und rutsch hinein"); }
  }
  function verpasst(k, text) { E.kugel = null; E.fehl = true; E.warte = .9; k.b.zu = true; k.r.visible = false; k.m.visible = false; spritzer(k.m.position, 18); K.meldung(text, "Gleich kommt noch eine"); }
  function schuss(k) {
    E.kugel = null; E.fehl = false; E.warte = 9; k.b.zu = true; k.r.visible = false; K.schutz(1); X.gruppe.attach(k.m); E.fliegt = { m: k.m, t: 0, bis: 1 + .28 * Z.wert };
    X.flug({ m: k.m, ziel: (q) => q.copy(boss.gruppe.position).setY(boss.gruppe.position.y + 1.2), dauer: .6, hoch: 1.1, rollt: true, ende: true, dann: treffer });
    ton.schubs(); K.wackeln(.2); K.freude(.6); F.stoss("schwung", k.m.position, { farbe: HELL, zahl: 3 }); F.stoss("stern", k.m.position, { farbe: [TUERKIS, "#ffffff"], zahl: 12, kraft: 1.4 }); F.stups(.5);
  }
  function treffer() {
    if (!X.an || !X.an.kampf) return; E.fliegt = null; Z.wert++; E.welle = 0; E.warte = 2.2; E.getroffen = 1.3; E.abst = max(9.5, E.abst - 4); ton.knall(); K.wackeln(.35); v2.copy(boss.gruppe.position); v2.y += 1.3; spritzer(v2, 30, 1.8); F.stoss("strahl", v2, { farbe: [HELL, "#ffffff"], zahl: 10, kraft: 1.4 }); F.stoss("stern", v2, { farbe: [TUERKIS, "#ffffff", "#ffd23c"], zahl: 14, kraft: 1.4, gross: 1.3 });
    F.ring({ x: v2.x, y: v2.y - 1, z: v2.z }, { farbe: HELL, von: .6, bis: 4.5, dauer: .6 }); F.ruck(Z.wert >= X.an.ziel ? .75 : .5); F.zeitlupe(.35, .3); if (navigator.vibrate) navigator.vibrate(60);
    if (Z.wert >= X.an.ziel) { E.soll = 8.5; E.quer = 0; E.steckt = .001; X.sieg("Zottel steckt fest!", "Und er muss lachen"); } else K.meldung(Z.wert === 1 ? "Treffer!" : "Noch einer!", Z.wert === 1 ? "„Hihi, das kitzelt!“" : "„Und jetzt noch größer!“");
  }
  function kampf(dt) {
    if (X.fertig) return; const k = E.kugel;
    if (k) { const weit = k.nr === S.idx ? k.s - S.s : vorAn(k); if (weit < 1.1 && weit > -1.2 && hierSpur() === k.spur && S.y < .6) { if (S.duck > 0) schuss(k); else if (weit < .35) { K.bremsen(.85); K.wackeln(.15); verpasst(k, "Rutsch hinein!"); } } else if (weit < -1.3) verpasst(k, "Daneben!"); return; }
    if ((E.warte -= dt) > 0) return; const o = X.landeplatz(E.abst + 1.5); if (!o) return; const r = runde();
    if (E.fehl || E.welle >= r.wellen.length) { kugelLegen(o); return; }
    const w = r.wellen[E.welle++]; if (w === 3) rollen(o); else werfen(o, w); E.warte = r.pause + (w === 3 ? .25 : 0); E.quer = (Math.random() - .5) * 2.2;
  }
  function kampfBild(dt, t) {
    E.abst += (E.soll - E.abst) * e(dt, 1.2); E.qx += (E.quer - E.qx) * e(dt, 2.2); X.vorn(boss.gruppe, E.abst, E.qx, dt); E.wurf = max(0, E.wurf - dt); E.schub = max(0, E.schub - dt); E.getroffen = max(0, E.getroffen - dt); const g = boss.gruppe;
    if (E.steckt) { E.steckt = min(1, E.steckt + dt * 2.6); const p = E.steckt, gross = weich(p) * (1 + sin(p * PI) * .18); if (!boss.steckt) { bauch.visible = true; bauch.scale.setScalar(max(.01, gross)); } boss.haltung("steckt", t, p); g.rotation.z = sin(t * 7) * .05; if ((E.funk = (E.funk || 0) - dt) < 0) { E.funk = .3; const s = Math.random() < .5 ? -1 : 1; hand(s * (2 + Math.random() * 2), 3 + Math.random() * 2.4, -3 - Math.random() * 4, v2); F.stoss("strahl", v2, { farbe: [TUERKIS, "#ffffff"], zahl: 9, kraft: 1.5 }); F.stoss("flocke", v2, { farbe: SCHNEE, zahl: 14, kraft: 1.5 }); hand(s * 2.4, .6, 2.5, v2); F.konfetti(v2, { zahl: 12, kraft: 1.3 }); } return; }
    g.rotation.z = 0; const r = runde(), kommt = !E.kugel && !E.fliegt && !X.fertig, next = E.fehl ? 0 : r.wellen[E.welle], holt = kommt && E.warte < .6 ? weich(1 - max(0, E.warte) / .6) : 0;
    if (E.getroffen > .45) boss.haltung("treffer", t, 1 - (E.getroffen - .45) / .85); else if (E.getroffen > 0) boss.haltung("benommen", t, 1); else if (E.wurf > 0) boss.haltung("wirft", t, 1 - E.wurf / .5); else if (E.schub > 0) boss.haltung("rollt", t, 1 - E.schub / .55); else if (holt > .05) boss.haltung(next === 1 || next === 2 ? "holt" : "rollt", t, holt * (next === 1 || next === 2 ? 1 : .5)); else boss.haltung("fahrt", t, 1);
    // Schneeball in der Hand beim Ausholen, falls die Figur keinen eigenen zeigt
    E.ball.visible = !boss.hand && holt > .1 && (next === 1 || next === 2) && !E.getroffen; if (E.ball.visible) { hand(.7, 2 + .4 * holt, .6, E.ball.position); E.ball.scale.setScalar(.6 + 1.2 * holt); }
    hand(0, .15, 1.4, v2); F.spur("kufen", "flocke", v2, dt, 16, { farbe: SCHNEE, weite: .8 });
    const k = E.kugel; if (k) { k.t += dt; k.b.mesh.scale.z = max(.02, weich(k.t / .5)); k.r.scale.setScalar(1.45 + sin(t * 9) * .16); if (k.da) { k.m.rotation.y += dt * 2.6; k.m.scale.setScalar(.62 * (1 + sin(t * 8) * .05)); } F.spur("kugel", "glitzer", { x: k.r.position.x, y: k.r.position.y + .4 + Math.random() * 1.5, z: k.r.position.z }, dt, 24, { farbe: [HELL, "#ffffff"], gross: 1.5, weite: .7, richtung: { x: 0, y: 1.4, z: 0 } }); }
    const q = E.fliegt; if (q) { q.t = min(1, q.t + dt / .6); q.m.scale.setScalar(.62 + (q.bis - .62) * q.t); F.spur("kugelflug", "flocke", q.m.position, dt, 50, { farbe: SCHNEE, gross: 1.3 }); }
  }
  function plumpsen(dt) { E.plumps = E.plumps.filter((q) => { q.t = min(1, q.t + dt * 4); const b = sin(q.t * PI) * .3; q.m.scale.set(1 + b, 1 - b, 1 + b); return q.t < 1; }); }

  return {
    beginnen(an) {
      wuerfe = []; platten = []; bahnen = []; belegt = {}; wurfNr = 0; E = { plumps: [] }; if (an.id === "w6-5") LK.U.uBelag.value.set(.98, 1.03, 1.12, .5); if (!an.kampf) return;
      if (!boss) { boss = X.bauBoss(); bauch = ding("bauch"); bauch.visible = false; boss.gruppe.add(bauch); K.waermen(boss.gruppe); }
      Object.assign(E, { abst: 8, soll: ABSTAND, quer: 0, qx: 0, warte: 2.4, welle: 0, luecke: 0, wurf: 0, schub: 0, getroffen: 0, steckt: 0, kugel: null, fliegt: null, fehl: false, ball: ding("ball", false) }); E.ball.visible = false; bauch.visible = false; boss.gruppe.userData.neu = null; boss.gruppe.rotation.z = 0; X.gruppe.add(boss.gruppe, E.ball);
    },
    bauen(typ, ab, s, setze) {
      if (s < (belegt[ab.nr] || 0)) return true;          // hier liegt noch die lange Eisfläche davor
      if (typ === "tor") { tor(ab, s, zufSpur(), setze); belegt[ab.nr] = s + 11; return true; }
      if (typ === "doppeltor") { if (s + 3.6 < ab.L - 12) { tor(ab, s, zufSpur(), setze, 2); belegt[ab.nr] = s + 14; } else tor(ab, s, zufSpur(), setze); return true; }
      if (typ === "wurf" || typ === "wurf2") { wurf(ab, s, typ === "wurf2", setze); return true; }
      if (typ === "salve") { wurf(ab, s, false, setze); if (s + 10 < ab.L - 12) { wurf(ab, s + 10, K.zufall() < .5, setze, 14.5); belegt[ab.nr] = s + 21; } return true; }   // der zweite zielt erst, wenn man dem ersten ausgewichen ist
      if (typ === "platten") { reihe(ab, s, zufSpur(), K.zufall() < .7, setze); return true; }
      if (typ === "see") { see(ab, s, 3, setze); return true; }
    },
    dazu(typ, ab, s, setze) {
      if (ab.erster && !belegt.an) { belegt.an = 1; if (X.an.id === "w6-1") flocke(ab, 18, 0, false, setze); if (X.an.id === "w6-3") pinguin(ab, 20, 0, false, setze); }   // gleich zu Beginn sieht man, worum es geht
      if (X.an.id === "w6-2" && !/tor/.test(typ) && s >= (belegt[ab.nr] || 0) && platz(ab, s + 10)) { tor(ab, s + 10, zufSpur(), setze); belegt[ab.nr] = s + 21; }
      if (X.an.id === "w6-1") { const sp = zufSpur(), hoch = typ === "balken"; if (hoch) flocke(ab, s, sp, true, setze); const q = platz(ab, s + 6) ? s + 6 : platz(ab, s - 5) ? s - 5 : 0; if (q) flocke(ab, q, hoch ? sp : zufSpur(), false, setze); }
      if (X.an.id === "w6-3") { const q = platz(ab, s + 7) ? s + 7 : platz(ab, s - 6) ? s - 6 : 0, sp = zufSpur(), l = belegt["p" + ab.nr] || 0; if (q && q - l > 5) { pinguin(ab, q, sp, wurfNr++ % 2 === 1, setze); belegt["p" + ab.nr] = q; } }
    },
    buehne(ab, setze) {
      const bogen = ding("schneebogen"); bogen.scale.set(1.4, 1.55, 1.3); setze(bogen, 30, 0);   // so hoch, dass die Kamera darunter durchpasst
      for (let i = 0, s = 16; s < ab.L - 15; s += 10, i++) { const q = i % 2 ? 1 : -1; setze(ding("schneewall", false), s, q * (H + .95)); }
    },
    schritt(dt) {
      if (Z.erfuellt && !belegt.frei) { belegt.frei = 1; for (const b of bahnen) if (b.nr === Z.zielNr) { b.zu = true; if (b.mesh) b.mesh.visible = false; } }   // im Zielabschnitt räumt der Master die Tore weg
      rutschen(dt); if (X.an.kampf) { kampf(dt); return; }
      for (const w of wuerfe) if (!w.fertig && w.nr === S.idx) wurfSchritt(w);
      for (const r of platten) if (r.nr === S.idx) plattenSchritt(r);
    },
    bild(dt, t) { for (const w of wuerfe) wurfBild(w, dt, t); if (X.an.kampf) { kampfBild(dt, t); plumpsen(dt); } },
    anzeige() { if (X.an.kampf) return [`${Z.wert}/3`, E.kugel ? "Jetzt rutschen" : "Treffer"]; },
    aufraeumen() { LK.U.uBelag.value.set(1, 1, 1, 1); if (boss) X.gruppe.remove(boss.gruppe); if (E.ball) X.gruppe.remove(E.ball); if (E.fliegt) X.gruppe.remove(E.fliegt.m); wuerfe = []; platten = []; bahnen = []; E = { plumps: [] }; },
    // Testautomat: freie Spur, Rutschen in die Kugel. Der Fehleranteil gilt auch für die eigenen Dinge dieser Welt.
    hilfe() {
      const faul = (o) => (o.wuerfel ??= Math.random() < (window.FEHLER || 0) ? 2 : 1) === 2, zu = []; let spur, tu;
      for (const w of wuerfe) if (w.nr === S.idx && !w.fertig && w.baelle && !faul(w)) zu.push(...w.baelle.map((q) => q.sp));
      const r = platten.find((q) => q.nr === S.idx && q.s > S.s - 1.7); if (r && r.s - S.s < 9.3 && !faul(r)) zu.push(...r.zu.map((q) => q.sp));
      const k = E.kugel; if (k && k.nr === S.idx) { spur = k.spur; const z = (k.s - S.s) / K.tempo; if (z < .5 && z > 0 && !faul(k) && S.duck <= 0 && hierSpur() === k.spur) tu = "runter"; }
      return { spur, zu, tu };
    },
  };
}

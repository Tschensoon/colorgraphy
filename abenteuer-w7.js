// Abenteuer, Welt 7 (Dschungel): Strecken, Spielregeln und Endkampf gegen Trommel-Toko. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
export const STRECKEN = [
  { id: "w7-1", name: "Zum Wasserfall", aufgabe: "Sammle 15 Bananen", ziel: 15, mass: "sammeln", wort: "Bananen", laenge: 8, zone: 6, seed: 7120, luft: 1, typen: ["balken", "kloetze", "liane", "ball", "kloetze", "pfuetze"] },
  { id: "w7-2", name: "Lianen-Limbo", aufgabe: "Duck dich unter 10 Lianen", ziel: 10, mass: "sammeln", wort: "Lianen", laenge: 7, zone: 6, seed: 13632, luft: 1.5, typen: ["limbo", "limbo2", "balken", "limbo", "limbo2", "kloetze"] },
  { id: "w7-3", name: "Papageien", aufgabe: "Fang 6 Federn im Sprung", ziel: 6, mass: "sammeln", wort: "Federn", laenge: 7, zone: 6, seed: 11797, luft: 2, typen: ["feder", "kloetze", "balken", "liane", "feder", "kloetze"] },
  { id: "w7-4", name: "Bananenschalen", aufgabe: "Tritt auf höchstens zwei Schalen", ziel: 2, mass: "hoechstens", eigen: true, wort: "ausgerutscht", laenge: 6, zone: 6, seed: 11560, luft: .5, typen: ["schale", "schale", "balken", "schale", "liane"] },
  { id: "w7-5", name: "Trommelpfad", aufgabe: "Triff 14 Trommeln im Takt", ziel: 14, mass: "sammeln", wort: "Trommeln", laenge: 8, zone: 6, seed: 11102, typen: ["takt"] },
  { id: "w7-boss", name: "Trommel-Toko", aufgabe: "Lauf 3 Trommelfolgen nach", tipp: "Merk dir die Trommeln und lauf sie nach", ziel: 3, wort: "Folgen", laenge: 1e6, lang: 62, zone: 6, seed: 7006, typen: [], kampf: true, lied: 18 },
];
const FARBE = ["#ff5fc4", "#ffd23f", "#3fa0ff"], TON = [1, 4, 7];      // Trommeln links, Mitte, rechts
const LANG = [3, 4, 5], TAKT = [.72, .64, .6], NUESSE = [1, 2, 2];      // je Runde: Länge der Folge, Sekunden je Schlag, Würfe davor

export function spiel(X) {
  const { K, T, W, LK, S, SO, M, Bau, Z, ton, SPUR, H, handy, weich, e } = X, { sin, cos, PI, min, max, abs, floor, atan } = Math, C = new T.Color(), v1 = X.V(), v2 = X.V();
  const F = () => K.F, los = () => floor(K.zufall() * 3) - 1;

  // ---------- Formen: Modelle aus Blender, solange sie fehlen Ersatz ----------
  const sichel = (r, d, bogen) => { const g = new T.TorusGeometry(r, d, 9, 16, bogen), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const w = Math.atan2(p.getY(i), p.getX(i)), k = Math.pow(max(0, sin(w / bogen * PI)), .45) * .9 + .1, x = cos(w) * r, y = sin(w) * r; p.setXYZ(i, x + (p.getX(i) - x) * k, y + (p.getY(i) - y) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
  const ERSATZ = {
    banane: (b) => b.add(sichel(.34, .11, 2.5), "#ffc61a", { x: 0, y: -.16, rz: .32, oben: "#fff08a", ao: .1 }),
    schale: (b) => { for (let i = 0; i < 4; i++) { const w = i * PI / 2 + .4; b.add(SO.kugel(.26, 10, 6), "#ffc21e", { x: cos(w) * .3, y: .06, z: sin(w) * .3, ry: -w, sx: 1.25, sy: .2, sz: .55, oben: "#ffe97a", ao: .2 }); } b.add(SO.rzyl(.05, .09, .26, .02, 8), "#e0a020", { y: .2, rz: .2, oben: "#8a5a2a" }); },
    feder: (b, i) => { b.add(SO.kugel(.5, 12, 10), FARBE[i], { sx: .36, sy: .9, sz: .07, oben: "#fff0a0", ao: .1 }).add(SO.rzyl(.02, .03, 1.05, .01, 6), "#fff6e0", { y: -.12, z: .03, ao: 0 }); },
    kokos: (b) => { b.add(SO.kugel(.38, 16, 12), "#7a4526", { oben: "#c08a52", ao: .25, art: 2 }); for (const [x, y] of [[-.1, .1], [.1, .1], [0, -.06]]) b.add(SO.kugel(.055, 7, 5), "#3a2030", { x, y, z: .345, sz: .5, ao: 0 }); },
    trommelfeld: (b) => b.add(SO.rzyl(.75, .7, .16, .05, 26), "#a8603a", { y: .08, oben: "#e0a062", art: 2 }).add(SO.rzyl(.64, .64, .04, .015, 26), "#fff2d8", { y: .155, ao: 0 }),
    papagei: (b) => b.add(SO.kugel(.19, 12, 9), "#e8392f", { sz: 1.5, oben: "#ff8a4a" }).add(SO.kugel(.15, 12, 9), "#ff5a3a", { y: .14, z: -.27, oben: "#ffb04a", ao: 0 }).add(SO.kugel(.07, 8, 6), "#ffd23f", { y: .1, z: -.42, sy: 1.1, ao: 0 }).add(SO.rbox(.13, .04, .5, .02, 1), "#3fa0ff", { z: .46, y: -.04, rx: .15, oben: "#8fd8ff" }),
    papageifluegel: (b) => b.add(SO.kugel(.25, 10, 7), "#ffd23f", { x: .25, sy: .12, sz: .6, oben: "#fff08a", fn: (f, o) => { if (o.x > .28) f.lerp(C.set("#3fa0ff"), .9); } }),
    fackel: (b) => { b.add(SO.rzyl(.12, .16, 2, .03, 10), "#8a5a34", { y: 1, oben: "#d0a060", art: 2, fn: (f, o) => { if (abs(sin(o.y * 5)) < .12) f.lerp(C.set("#5a3a2a"), .6); } }).add(SO.rzyl(.36, .28, .5, .05, 16), "#e0503f", { y: 2.2, oben: "#ff9a4a" }).add(SO.rzyl(.33, .33, .05, .015, 16), "#fff2d8", { y: 2.46, ao: 0 }); for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; b.add(SO.kugel(.34, 8, 5), "#2f9a5a", { x: cos(w) * .42, y: 1.85, z: sin(w) * .42, ry: -w, sx: 1, sy: .14, sz: .42, rz: -.5, oben: "#a8e06a", art: 1 }); } },
  };
  const modell = (n, i = "") => X.MW && X.MW[n + i], netz = (n, i = "") => { const g = modell(n, i), m = g ? new T.Mesh(g, W.dingFarbe) : new T.Mesh(X.form("w7" + n + i, (b) => { ERSATZ[n](b, i); return b.geo(); }), M.matt); m.castShadow = true; return m; };
  // Trommelfelder: das helle Fell bekommt die Farbe der Spur. Mehrere Spuren werden ein Netz, das spart Aufrufe
  const felder = {};
  function feldForm(spuren) {
    const echt = modell("trommelfeld"), key = spuren.join() + (echt ? "m" : ""); if (felder[key]) return felder[key];
    const q = echt || X.form("w7trommelfeld", (b) => { ERSATZ.trommelfeld(b); return b.geo(); }), g = new T.BufferGeometry(), n = q.attributes.position.count, P = q.attributes.position, N = q.attributes.normal, idx = [];
    for (const a in q.attributes) { const alt = q.attributes[a], k = alt.itemSize, neu = new Float32Array(n * k * spuren.length);
      spuren.forEach((sp, j) => { for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) neu[(j * n + i) * k + c] = alt.getComponent(i, c) + (a === "position" && c === 0 ? sp * SPUR : 0); 
        if (a === "color") for (let i = 0; i < n; i++) { const o = (j * n + i) * k, hell = (neu[o] + neu[o + 1] + neu[o + 2]) / 3; if (N.getY(i) > .75 && P.getY(i) > .1 && Math.hypot(P.getX(i), P.getZ(i)) < .66 && hell > .3) { C.set(FARBE[sp + 1]); const r = Math.hypot(P.getX(i), P.getZ(i)) / .64, w = r < .3 ? .35 : .95; neu[o] += (C.r - neu[o]) * w; neu[o + 1] += (C.g - neu[o + 1]) * w; neu[o + 2] += (C.b - neu[o + 2]) * w; } } });
      g.setAttribute(a, new T.BufferAttribute(neu, k)); }
    spuren.forEach((sp, j) => { if (q.index) for (let i = 0; i < q.index.count; i++) idx.push(j * n + q.index.getX(i)); else for (let i = 0; i < n; i++) idx.push(j * n + i); });
    g.setIndex(idx); g.userData.geteilt = true; return felder[key] = g;
  }
  const feldNetz = (spuren) => { const m = new T.Mesh(feldForm(spuren), modell("trommelfeld") ? W.dingFarbe : M.matt); m.receiveShadow = true; return m; };
  const teil = (f) => { f.userData.geteilt = true; return f; }, leuchtMat = (farbe) => new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const scheibe = teil(new T.CircleGeometry(.86, 28).rotateX(-PI / 2)), bahn = teil(new T.PlaneGeometry(1.42, 1).rotateX(-PI / 2).translate(0, 0, -.5)), kreise = (() => { let t; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = 64; c.height = 64; const g = c.getContext("2d"), q = g.createLinearGradient(0, 0, 64, 0); q.addColorStop(0, "rgba(255,255,255,0)"); q.addColorStop(.14, "rgba(255,255,255,.75)"); q.addColorStop(.86, "rgba(255,255,255,.75)"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.lineWidth = 7; g.strokeStyle = "#fff"; g.beginPath(); g.arc(32, 32, 17, 0, 7); g.stroke(); t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; return t; }; })(), ringF = teil(new T.RingGeometry(.52, .74, 28).rotateX(-PI / 2)), ROT = leuchtMat("#ff4a3c"); ROT.opacity = .85;
  const neigung = (ab, s, b = SPUR) => { const [, z0] = K.punkt(ab, s, -b), [, z1] = K.punkt(ab, s, b); return atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / (2 * b)); };
  const entfernung = (nr, s) => { const d = nr - S.idx; if (d < 0) return -99; let w = s - S.s; for (let i = 0; i < d; i++) { const a = X.abschnitt(S.idx + i); w += a ? a.L : 50; } return w; };

  // ---------- Was sich bewegt ----------
  let voegel = [], pulse = [], serie = 0, gesagt = false;
  const klang = (sp, laut = .75) => { ton.leiter(TON[sp + 1], laut); ton.schritt(1.7); };
  const melodie = [0, 2, 4, 5, 4, 2, 5, 7, 5, 4, 7, 9];
  function aufleuchten(mesh, sp, ort) {                    // Trommel federt, Scheibe blitzt auf, Ring läuft nach außen
    pulse.push({ m: mesh, t: 0 }); F().ring({ x: ort.x, y: ort.y + .2, z: ort.z }, { farbe: FARBE[sp + 1], von: .6, bis: 2.4, dauer: .45 }); F().stoss("stern", { x: ort.x, y: ort.y + .4, z: ort.z }, { farbe: [FARBE[sp + 1], "#fff6d0"], zahl: 8, kraft: 1.2 });
  }
  const ortAuf = (ab, s, sp) => { const [x, z] = K.punkt(ab, s, sp * SPUR); return v2.set(x, LK.wegHoehe(z), z); };

  // ---------- Strecke 1: Bananen ----------
  function bananen(ab, s, setze) {
    const a = los(), zwei = K.zufall() < .8, b = zwei && K.zufall() < .45 ? max(-1, min(1, a + (K.zufall() < .5 ? -1 : 1))) : a;
    for (const [ds, sp] of zwei ? [[5.4, a], [8.4, b]] : [[6.4, a]]) { if (s + ds > ab.L - 12.6) break; const m = netz("banane"), r = new T.Mesh(ringF, X.marke("gold").children[0].material); m.scale.setScalar(modell("banane") ? 2.1 : 1.4); setze(m, s + ds, sp * SPUR, 1); r.scale.setScalar(.9); r.renderOrder = 3; setze(r, s + ds, sp * SPUR, .07); const yaw = m.rotation.y; X.ding({ nr: ab.nr, s: s + ds, spur: sp, mesh: m, bis: 1.3, zaehlt: true,
      bild(d, dt, t) { m.position.y = d.y0 ??= m.position.y; m.position.y += sin(t * 3 + d.s) * .08; m.rotation.y = yaw + sin(t * 2.2 + d.s) * .6; m.rotation.z = sin(t * 3.1 + d.s) * .14; r.visible = entfernung(d.nr, d.s) < 45; }, verpasst() { r.visible = false; },
      nimm(d) { r.visible = false; K.funkeln(m.position, "#ffe05a", 10); ton.stern(Z.wert); K.freude(.4); } }); }
    if (s + 11.5 < ab.L - 12) for (let i = 0; i < 2; i++) K.stern(ab, s + 10.2 + i * 1.3, b);
  }

  // ---------- Strecke 2: Lianen ----------
  function limbo(ab, s, setze, doppelt) {
    for (const q of doppelt ? [s, s + 3.6] : [s]) { if (q > ab.L - 12.5) break; let h; if (modell("lianentor")) { setze(netz("lianentor"), q, 0); h = X.sperre({ ab, s: q }, [-1, 0, 1], { art: "hoch", typ: "liane" }); } else h = K.hindernis(ab, q, setze, "liane", true);
      X.ding({ nr: ab.nr, s: q, weite: .5, bis: 9, meiden: true, nimm() { if (S.duck <= 0 || S.stolper > 0) return; Z.wert++; h.getroffen = true; ton.stern(Z.wert); K.freude(.5); v1.copy(K.spieler.gruppe.position); v1.y += .9; F().stoss("blatt", v1, { farbe: ["#5cc85a", "#b8f06a", "#ff8ad0"], zahl: 12, kraft: 1.3 }); } }); }
    const sp = los(); for (let i = 0; i < 3; i++) if (s + 7.5 + i * 1.3 < ab.L - 12) K.stern(ab, s + 7.5 + i * 1.3, sp);
  }

  // ---------- Strecke 3: Papageien mit Federn ----------
  function vogelBauen() { const g = new T.Group(), k = netz("papagei"), l = netz("papageifluegel"), r = netz("papageifluegel"); l.scale.x = -1; r.position.set(.1, .06, -.04); l.position.set(-.1, .06, -.04); for (const m of [k, l, r]) m.castShadow = false; if (!modell("papageifluegel")) l.material = r.material = M.zwei; g.add(k, l, r); g.userData = { l, r }; g.scale.setScalar(1.7); return g; }
  const flattern = (g, t, kraft = 1) => { const w = sin(t * 15) * .75 * kraft + .15; g.userData.r.rotation.z = w; g.userData.l.rotation.z = -w; };
  function feder(ab, s, sp, setze, hoehe = 2.15) {
    const g = new T.Group(), f = netz("feder", floor(K.zufall() * 3)), v = vogelBauen(), r = new T.Mesh(ringF, X.marke("gold").children[0].material); f.scale.setScalar(2); v.position.set(.1, 1.35, 0); v.rotation.y = PI * .82; g.add(f, v); setze(g, s, sp * SPUR, hoehe); r.scale.setScalar(1.25); r.renderOrder = 3; setze(r, s, sp * SPUR, hoehe > 2.1 ? .06 : .07); f.castShadow = false;
    const fort = () => { v.parent && X.gruppe.attach(v); voegel.push({ v, t: 0, seite: sp > 0 ? 1 : sp < 0 ? -1 : s % 2 < 1 ? 1 : -1, yaw: v.rotation.y }); r.visible = false; };
    X.ding({ nr: ab.nr, s, spur: sp, mesh: g, von: .35, bis: 9, weite: 1.05, zaehlt: true,
      bild(d, dt, t) { const w = entfernung(d.nr, d.s); v.visible = f.visible = r.visible = w < 48; if (!v.visible) return; f.rotation.set(0, sin(t * 1.8 + s) * .5, sin(t * 2.4 + s) * .28); f.position.y = sin(t * 3 + s) * .07; flattern(v, t + s); v.position.y = 1.35 + sin(t * 5 + s) * .1; },
      nimm(d) { f.getWorldPosition(v1); K.funkeln(v1, "#ffe05a", 12); F().stoss("blatt", v1, { farbe: FARBE, zahl: 9, kraft: 1.1 }); ton.ring(); K.freude(.6); fort(); }, verpasst: fort });
  }

  // ---------- Strecke 4: Affen werfen Bananenschalen ----------
  function schalen(ab, s, setze) {
    const frei = los(), andere = [-1, 0, 1].filter((x) => x !== frei), spuren = ab.nr > 0 && K.zufall() < .6 ? andere : [andere[floor(K.zufall() * 2)]], erste = spuren[0];
    const affe = W.weltHindernis("affe", 2 * H, erste * SPUR), u = affe.userData; affe.traverse((o) => { o.castShadow = false; }); u.banane.visible = false; setze(affe, s, erste * SPUR);
    spuren.forEach((sp, i) => {
      const m = netz("schale"), r = new T.Mesh(ringF, ROT); r.renderOrder = 3; r.scale.setScalar(1.15); setze(r, s, sp * SPUR, .07); setze(m, s, sp * SPUR, .03, K.zufall() * 3); m.scale.setScalar(1.15); m.visible = false; const nach = m.position.clone();
      X.ding({ nr: ab.nr, s, spur: sp, mesh: m, bis: .4, weite: .75, meiden: true,
        bild(d, dt, t) {
          const w = entfernung(d.nr, d.s); if (!i) { affe.visible = w < 55; u.affe.position.y = u.affeY + abs(sin(t * 6 + s)) * .05; u.arm.rotation.x = d.wurf ? max(-.6, 2.6 - (d.wurf += dt) * 7) : -.6 + 3.2 * weich((29 - w) / 5); d.wurf ||= 0; }
          r.visible = w < 48; if (!d.los && w < 24 + i * 1.5) { d.los = true; d.wurf = .001; m.visible = true; u.affe.getWorldPosition(v1); v1.y += .9; X.flug({ m, von: v1.clone(), nach, dauer: .5, hoch: 1.5, still: true, dann() { ton.schritt(.9); F().stoss("krume", nach, { farbe: ["#ffe05a", "#fff4c0"], zahl: 5 }); } }); } },
        nimm() {
          if (K.geschuetzt()) return true; r.visible = false; X.fehler(); const p = K.spieler.gruppe.position; X.flug({ m, nach: m.position.clone().add(v1.set((sp || 1) * 3, 0, 0)), dauer: .7, hoch: 1.8, still: true, ende: true }); F().stoss("schwung", { x: p.x, y: p.y + .3, z: p.z }, { farbe: "#fff08a", zahl: 3 });
          S.eis = .9; K.stolpern({ art: "schale" }); if (!gesagt) { gesagt = true; K.meldung("Ausgerutscht!", "Lauf um die Schalen herum"); } else if (Z.fehler === X.an.ziel + 1) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel"); return true;
        } });
    });
    for (let i = 0; i < 3; i++) K.stern(ab, s - 1.3 + i * 1.3, frei);
  }

  // ---------- Strecke 5: Trommelpfad im gleichmäßigen Takt ----------
  let taktSpur = 0, taktNr = 0;
  function takt(ab, s0, setze) {                          // der ganze Abschnitt auf einmal: alle sechs Meter ein Schlag, zwei Trommeln, dann ein Hindernis
    const D = 6.2; for (let s = s0; s < ab.L - 12.6; s += D, taktNr++) {
      if (taktNr % 3 === 2) { K.hindernis(ab, s, setze, K.zufall() < .6 ? "balken" : "liane", true); continue; }
      let sp = taktSpur + (K.zufall() < .5 ? -1 : 1); if (abs(sp) > 1) sp = 0; taktSpur = sp; const m = feldNetz([sp]); setze(m, s, 0, .03); m.rotation.z = neigung(ab, s);
      const r = new T.Mesh(ringF, X.marke("gold").children[0].material); r.renderOrder = 3; r.scale.setScalar(1.3); setze(r, s, sp * SPUR, .09); const o = ortAuf(ab, s, sp).clone();
      X.ding({ nr: ab.nr, s, spur: sp, mesh: m, bis: 9, weite: .9, zaehlt: true, bild(d, dt, t) { r.scale.setScalar(1.3 + .12 * max(0, sin(t * 10))); r.visible = entfernung(d.nr, d.s) < 50; },
        nimm() { serie++; ton.leiter(melodie[(serie - 1) % melodie.length], .7); ton.schritt(1.7); aufleuchten(m, sp, o); K.freude(.4); r.visible = false; if (serie % 4 === 0) { F().konfetti({ x: o.x, y: o.y + 1, z: o.z }, { zahl: 16 }); F().stups(.3); } return true; }, verpasst() { serie = 0; r.visible = false; } });
      if (taktNr % 3 === 0 && s + 3 < ab.L - 12) K.stern(ab, s + D / 2, sp);
    }
  }

  // ---------- Endkampf: nachtrommeln ----------
  const B = {}; let boss = null, strahl = null;
  const wurf = (w) => ({ kokos: 15, zeigen: 10.5, nach: 30, freude: 13 })[w];
  function kampfAn() {
    boss ||= X.bauBoss(); X.gruppe.add(boss.gruppe); boss.gruppe.userData.neu = null;
    strahl ||= [0, 1, 2].map((i) => { const g = new T.Group(), m = new T.Mesh(bahn, leuchtMat(FARBE[i])); m.material.map = kreise(); m.renderOrder = 2; g.add(m); g.visible = false; K.waermen(g); return g; }); X.gruppe.add(...strahl);
    Object.assign(B, { art: "kokos", warte: 2.4, noetig: NUESSE[0], runde: 0, folge: null, fehlt: 0, reihen: [], blitz: [0, 0, 0], abst: 17, quer: 0, zq: 0, zeit: 0, schlag: -1, holt: 0, wirft: 0, laune: 0, luecke: 0, nuesse: [], tanz: 0, erklaert: false });
  }
  function folgeNeu(n, weit) { const f = [floor(Math.random() * 3) - 1]; let sprung = weit ? 1 : 0; while (f.length < n) { const a = f[f.length - 1], k = [-1, 0, 1].filter((x) => (x !== a || Math.random() < .25 && f[f.length - 2] !== a) && (abs(x - a) < 2 || sprung > 0 && Math.random() < .6)); const x = k[floor(Math.random() * k.length)]; if (abs(x - a) > 1) sprung--; f.push(x); } return new Set(f).size < 2 ? folgeNeu(n, weit) : f; }
  const dauer = () => .45 + LANG[B.runde] * TAKT[B.runde];
  function nuesse() {
    const o = X.landeplatz(max(15.5, K.tempo * 1.5)); if (!o) return false; const hier = X.spur(), zwei = B.runde > 0 && Math.random() < .55; let spuren;
    if (zwei) { const frei = hier ? (Math.random() < .7 ? 0 : hier) : Math.random() < .5 ? -1 : 1; B.luecke = frei; spuren = [-1, 0, 1].filter((x) => x !== frei); } else { spuren = [hier]; B.luecke = hier ? 0 : Math.random() < .5 ? -1 : 1; }
    boss.gruppe.updateMatrixWorld(); for (const sp of spuren) { const m = netz("kokos"), r = X.marke("rot"); m.scale.setScalar(modell("kokos") ? 1.5 : 1.4); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR, .53); const nach = m.position.clone(); v1.set(0, 2.6, .3).applyMatrix4(boss.gruppe.matrixWorld); m.position.copy(v1); X.flug({ m, von: v1.clone(), nach, dauer: .6, hoch: 1.8, ring: r }); X.warnstreifen(o, sp); B.nuesse.push({ m, nr: o.ab.nr, s: o.s, sp }); }
    X.sperre(o, spuren, { grund: "Bonk, eine Kokosnuss! Weich ihr aus." }); for (let i = 0; i < 2; i++) K.stern(o.ab, o.s + 1.5 + i * 1.4, B.luecke); ton.spur(); B.wirft = .5; B.zq = spuren[0] * .8; return true;
  }
  function zeigenAn() {
    B.art = "zeigen"; B.zeit = 0; B.schlag = -1; B.folge ||= folgeNeu(LANG[B.runde], B.runde === 2); B.zq = 0;
    if (!B.erklaert) { B.erklaert = true; K.meldung("Merk dir die Trommeln", "Gleich läufst du sie nach"); }
  }
  function reihenLegen() {                                // die Folge liegt hinter der nächsten Ecke, je Schlag eine Reihe aus drei Trommeln
    const ab = X.abschnitt(S.idx + 1), d = max(7.2, min(8.4, K.tempo * .74)); B.art = "nach"; B.reihen = B.folge.map((soll, i) => {
      const s = 18 + i * d, m = feldNetz(B.fehlt ? [soll] : [-1, 0, 1]), l = new T.Mesh(scheibe, leuchtMat(FARBE[soll + 1])); K.setze(ab, m, s, 0, .03); m.rotation.z = neigung(ab, s); l.renderOrder = 4; K.setze(ab, l, s, soll * SPUR, .24); return { nr: ab.nr, ab, s, soll, m, l, hell: 0, fertig: 0, tief: 0 }; });
    if (B.runde === 0 && !B.fehlt) K.meldung("Jetzt du!", "Lauf die Trommeln genauso nach");
  }
  function reiheGut(r) {
    r.fertig = 1; r.hell = 1; B.blitz[r.soll + 1] = .6; klang(r.soll, .85); aufleuchten(r.m, r.soll, ortAuf(r.ab, r.s, r.soll)); K.freude(.5);
    reihenFertig();
  }
  function reihenFertig() {
    if (B.reihen.some((q) => !q.fertig)) return; 
    Z.wert++; B.runde++; B.folge = null; B.fehlt = 0; B.art = "freude"; B.zeit = 0; B.laune = 1; B.zq = 0; boss.gruppe.getWorldPosition(v1); v1.y += 1.6; F().stoss("stern", v1, { farbe: [...FARBE, "#ffffff"], zahl: 20, kraft: 1.6, gross: 1.5 }); F().konfetti(v1, { zahl: 24 }); F().stups(.5); ton.ring();
    if (Z.wert >= X.an.ziel) { X.sieg("Toko tanzt mit!", "Ihr trommelt jetzt zusammen"); B.art = "sieg"; } else { B.warte = 1; B.noetig = NUESSE[B.runde]; K.meldung(Z.wert === 1 ? "Genau so!" : "Super getrommelt!", "Die nächste Folge ist länger"); K.jubel(.8); }
  }
  // Beim ersten Fehler kommt die Folge noch einmal. In der Wiederholung liegen nur die richtigen Trommeln da, danach geht es auf jeden Fall weiter, so endet jede Runde
  function reiheFalsch(r) { r.fertig = -1; ton.folie(); if (B.fehlt) reihenFertig(); else nochmal(); }
  function nochmal() { B.fehlt++; B.art = "kokos"; B.noetig = 0; B.warte = .5; B.laune = -1; K.meldung("Knapp daneben", "Noch einmal, folge den Trommeln"); for (const q of B.reihen) if (!q.fertig) q.fertig = -1; }
  function kampfSchritt(dt, spurX) {
    B.warte -= dt; B.zeit += dt; const ab = X.abschnitt(); if (!ab) return;
    if (B.art === "freude" && B.zeit > 1) { B.art = "kokos"; }
    if (B.art === "kokos") {
      const ende = S.s + dauer() * K.tempo, passt = ende > ab.L - 24 && ende < ab.L - 2;   // so endet das Vorspielen kurz vor der Ecke
      if (B.fehlt) { if (B.warte <= 0) ende < ab.L - 2 ? zeigenAn() : reihenLegen(); }   // Wiederholung gleich hinter der nächsten Ecke, vorgetrommelt wird nur, wenn der Weg noch reicht
      else if (B.noetig <= 0 && passt) { if (B.wirft <= 0) zeigenAn(); } else if (B.warte <= 0 && (B.noetig > 0 || ende > ab.L - 2) && nuesse()) { B.noetig--; B.warte = 1.35; }
    } else if (B.art === "zeigen") {
      const tk = TAKT[B.runde], i = floor((B.zeit - .45) / tk), u = (B.zeit - .45) / tk - i;
      if (i >= 0 && i < B.folge.length && i > B.schlag && u > .45) { B.schlag = i; const sp = B.folge[i]; B.blitz[sp + 1] = 1; klang(sp, .95); F().stups(.16); }
      if (i >= B.folge.length) reihenLegen();
    } else if (B.art === "nach") for (const r of B.reihen) {
      if (r.fertig || r.nr > S.idx) continue; if (r.nr < S.idx) { reiheFalsch(r); break; } const vor = r.s - S.s; if (vor > .95) break; if (spurX === r.soll) reiheGut(r); else if (vor < -.95) reiheFalsch(r); break; }
  }
  function kampfBild(dt, t) {
    const soll = B.art === "sieg" ? 9 : wurf(B.art); B.abst += (soll - B.abst) * e(dt, B.art === "nach" ? 1.6 : 2.2); B.quer += (B.zq - B.quer) * e(dt, 3); X.vorn(boss.gruppe, B.abst, B.quer, dt); B.wirft = max(0, B.wirft - dt); B.laune += -Math.sign(B.laune) * min(abs(B.laune), dt * .75);
    const tk = TAKT[min(2, B.runde)], z = (B.zeit - .45) / tk, i = floor(z);
    if (B.art === "sieg") boss.haltung(X.G.sieg < .7 ? "treffer" : "tanzt", t, X.G.sieg < .7 ? 1 - X.G.sieg / .7 : 1);
    else if (B.art === "zeigen" && i >= 0 && i < B.folge.length) boss.haltung("trommel" + (B.folge[i] + 1), t, z - i);
    else if (B.laune > .02) boss.haltung("treffer", t, B.laune); else if (B.laune < -.02) boss.haltung("lacht", t, -B.laune);
    else if (B.wirft > 0) boss.haltung("wirft", t, B.wirft / .5); else if (B.art === "kokos" && (B.noetig > 0) && B.warte < .5) boss.haltung("holt", t, weich(1 - max(0, B.warte) / .5)); else boss.haltung(B.art === "nach" ? "lauscht" : "fahrt", t, 1); boss.rollen && boss.rollen(K.tempo * dt);
    const ab = X.abschnitt();
    for (let k = 0; k < 3; k++) {                         // Spur leuchtet in der Farbe der Trommel auf
      const f = B.blitz[k] = max(0, B.blitz[k] - dt / .5); boss.leuchten && boss.leuchten(k, min(1, f * 1.4)); const g = strahl[k], m = g.children[0], l = ab ? min(15, ab.L + 1 - S.s) : 0; g.visible = f > .02 && B.art === "zeigen" && l > 2; if (!g.visible) continue;
      const s = S.s + .8, [x, zz] = K.punkt(ab, s, (k - 1) * SPUR), [, z1] = K.punkt(ab, s + l, (k - 1) * SPUR); g.position.set(x, LK.wegHoehe(zz) + .13, zz); g.rotation.y = K.wegYaw(ab); m.rotation.x = atan((LK.wegHoehe(z1) - LK.wegHoehe(zz)) / l); m.scale.set(1, 1, l); kreise().repeat.y = l / 1.42; kreise().offset.y += dt * 1.1; m.material.opacity = weich(f * 1.5) * .95; }
    for (const r of B.reihen) { if (r.fertig < 0) { r.tief = min(1, r.tief + dt * 2.5); r.m.visible = r.tief < 1; r.m.scale.y = 1 - r.tief * .96; r.l.visible = false; continue; } r.hell = max(0, r.hell - dt * 1.3); const wink = B.fehlt && !r.fertig ? .7 + .28 * sin(t * 9) : 0; r.l.material.opacity = max(wink, r.hell * .95); r.l.visible = r.l.material.opacity > .01; r.l.scale.setScalar(1 + r.hell * .35 + wink * .14); }
  }

  return {
    beginnen(an) { voegel = []; pulse = []; serie = 0; gesagt = false; taktSpur = 0; taktNr = 0; if (an.kampf) kampfAn(); },
    bauen(typ, ab, s, stellen) {
      const setze = (m, bei, ...r) => { X.dinge.push({ art: "modell", nr: ab.nr, s: bei, mesh: m }); return stellen(m, bei, ...r); };   // gemerkt: am vorgezogenen Ziel räumt erfuellt() alles ab
      const id = X.an.id; if (id === "w7-5") { if (ab.takt !== X.an) { ab.takt = X.an; takt(ab, s, setze); } return true; }
      if (typ === "limbo" || typ === "limbo2") { limbo(ab, s, setze, typ === "limbo2"); return true; } if (typ === "schale") { schalen(ab, s, setze); return true; }
      if (typ === "feder") { feder(ab, s, los(), setze); return true; }
      if (id === "w7-3" && (typ === "balken" || typ === "pfuetze")) { K.hindernis(ab, s, setze, typ, true); feder(ab, s, los(), setze, 2.2); return true; }
      if (id === "w7-1") { K.hindernis(ab, s, setze, typ, true); return true; }
    },
    dazu(typ, ab, s, setze) { if (X.an.id === "w7-1") bananen(ab, s, setze); },
    buehne(ab, setze) { for (let s = 15; s < ab.L - 12; s += 13) for (const q of [-1, 1]) { const m = netz("fackel"); m.castShadow = !handy; setze(m, s + (q > 0 ? 6 : 0), q * (H + .95)); } },
    schritt(dt, t, spurX) { if (X.an && X.an.kampf && !X.fertig) kampfSchritt(dt, spurX); },
    bild(dt, t) {
      if (!X.an) return; if (X.an.kampf) kampfBild(dt, t);
      voegel = voegel.filter((q) => { q.t += dt; flattern(q.v, t * 1.3); const yaw = K.wegYaw(X.abschnitt() || { h: 0 }); q.v.position.x += (cos(yaw) * q.seite * 3.5 - sin(yaw) * 9) * dt; q.v.position.z += (-sin(yaw) * q.seite * 3.5 - cos(yaw) * 9) * dt; q.v.position.y += 3.4 * dt; q.v.rotation.y = yaw - q.seite * .5; if (q.t < 1.5) return true; q.v.parent && q.v.parent.remove(q.v); return false; });
      pulse = pulse.filter((q) => { q.t += dt; const k = Math.exp(-q.t * 7) * cos(q.t * 24); q.m.scale.set(1, 1 - .6 * k, 1); return q.t < .7 || (q.m.scale.y = 1, false); });
    },
    anzeige(weit) {
      if (!X.an.kampf) return; const n = B.folge ? B.folge.length : 0;
      if (B.art === "zeigen") return [`${max(0, B.schlag + 1)}/${n}`, "Gut aufpassen"]; if (B.art === "nach") return [`${B.reihen.filter((r) => r.fertig > 0).length}/${n}`, "Lauf sie nach"]; return [`${Z.wert}/3`, "Trommelfolgen"];
    },
    absturz() { const n = B.nuesse && B.nuesse.find((q) => q.nr === S.idx && abs(q.s - S.s) < 1.5 && q.sp === X.spur()); if (X.an.kampf && n) { n.m.visible = false; F().stoss("krume", n.m.position, { farbe: ["#8a5230", "#fff6e6"], zahl: 14, kraft: 1.5, gross: 1.5 }); } },
    aufraeumen() { if (boss) X.gruppe.remove(boss.gruppe); if (strahl) X.gruppe.remove(...strahl); for (const q of voegel) q.v.parent && q.v.parent.remove(q.v); voegel = []; pulse = []; for (const r of B.reihen || []) r.l.material.dispose(); B.reihen = []; B.nuesse = []; },
    // für den Testautomaten: id und falsch erlauben dem Prüfskript, absichtlich danebenzugreifen
    hilfe() {
      const an = X.an; if (!an) return null;
      if (an.kampf) { const r = B.art === "nach" && B.reihen.find((q) => !q.fertig); return r && r.nr === S.idx ? { spur: r.soll, id: `r${Z.wert}-${B.fehlt}-${r.s}`, falsch: r.soll ? 0 : 1 } : null; }
      const vor = X.dinge.filter((d) => d.art === "gut" && !d.weg && d.nr === S.idx && d.s > S.s - .3 && d.s - S.s < 16).sort((a, b) => a.s - b.s)[0]; if (!vor) return null; const id = `d${vor.nr}-${vor.s}`;
      if (an.id === "w7-4") { const zu = X.dinge.filter((d) => d.art === "gut" && !d.weg && d.nr === vor.nr && d.s === vor.s).map((d) => d.spur); return { zu, id, falsch: vor.spur }; }
      if (vor.spur === undefined) return null; return { spur: vor.spur, id, falsch: vor.spur ? 0 : 1 };
    },
  };
}

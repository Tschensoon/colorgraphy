// Abenteuer, Welt 5 „Laternenfest“: Strecken, Spielregeln und Endkampf gegen die Nachteule. Anschlüsse: Werkzeugkasten X in lauf-abenteuer.js
export const STRECKEN = [
  { id: "w5-1", name: "Zum Laternenplatz", aufgabe: "Zünde 10 Laternen an", tipp: "Lauf durch die Lichtkreise", ziel: 10, mass: "sammeln", wort: "Laternen", laenge: 7, zone: 4, seed: 5769, typen: ["balken", "trommel", "laternen", "pfuetze"] },
  { id: "w5-2", name: "Glühwürmchen", aufgabe: "Fang 10 Glühwürmchen", tipp: "Zu den hohen musst du springen", ziel: 10, mass: "sammeln", wort: "Glühwürmchen", laenge: 8, zone: 4, seed: 5002, typen: ["balken", "trommel", "laternen", "ball"] },
  { id: "w5-3", name: "Verlorene Laternen", aufgabe: "Hol 6 Kinderlaternen zurück", tipp: "Lauf zu den schwebenden Laternen", ziel: 6, mass: "sammeln", wort: "Laternen", fort: "Eine Laterne ist weg!", laenge: 8, zone: 4, seed: 5013, typen: ["trommel", "stange", "ball", "balken"] },
  { id: "w5-4", name: "Finstere Ecke", aufgabe: "Stolpere höchstens zweimal", tipp: "Jede Kerze macht es heller", ziel: 2, mass: "hoechstens", wort: "gestolpert", laenge: 6, zone: 4, seed: 5004, typen: ["balken", "trommel", "laternen", "ball"] },
  { id: "w5-5", name: "Gänsemarsch", aufgabe: "Stoß höchstens zweimal an", tipp: "Lass die Gänse vorbei", ziel: 2, mass: "hoechstens", wort: "angestoßen", laenge: 6, zone: 4, seed: 5005, typen: ["quer", "reihe", "gans", "laternen"] },
  { id: "w5-boss", name: "Eulalia Flüster", aufgabe: "Lass 3 Lichterketten leuchten", tipp: "Zünde immer vier Lampions an", ziel: 3, wort: "Lichterketten", laenge: 1e6, lang: 70, zone: 4, seed: 5006, typen: [], kampf: true, lied: 17 },
];
const PAPIER = ["#ffb52e", "#ff6a4a", "#ff7fb4", "#46d0c0", "#8f7bff", "#8ade4a"];   // Farben der Lampions
// Angriffe je Runde, einer vor jedem Lampion: s1/s2 Schlafsand auf einer oder zwei Spuren, w Windstoß (ducken), ws erst Wind, dann Sand
const RUNDEN = [["", "s1", "w", "s1"], ["s1", "w", "s2", "w"], ["s2", "ws", "s2", "ws"]];

export function spiel(X) {
  const { K, T, W, LK, S, SO, M, Bau, SPUR, H, Z, V, weich, ton } = X, { rzyl, kugel } = SO, { sin, cos, PI, min, max, abs, floor } = Math, v1 = V(), v2 = V(), C = new T.Color();
  const wahl = (l) => l[floor(K.zufall() * l.length)], spurWahl = () => floor(K.zufall() * 3) - 1, klemm = (x) => max(-1, min(1, x));
  let boss = null, E = {}, gaense = [], felder = [], zuletzt = -1, vorTyp = "", stoff = null, schleier = null, licht = 1, blink = 0, grund = null, bunt = 0;

  // ---------- Requisiten: Modelle der Welt oder Ersatzformen ----------
  function stoffe() {                                    // ein Lichtkreis und ein weicher Schein, beide gemalt
    if (stoff) return stoff;
    const bild = (f) => { const c = document.createElement("canvas"); c.width = c.height = 128; f(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const weichBild = bild((g) => { const v = g.createRadialGradient(64, 64, 2, 64, 64, 63); v.addColorStop(0, "rgba(255,255,255,1)"); v.addColorStop(.3, "rgba(255,255,255,.5)"); v.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = v; g.fillRect(0, 0, 128, 128); });
    const kreisBild = bild((g) => { const v = g.createRadialGradient(64, 64, 4, 64, 64, 60); v.addColorStop(0, "rgba(255,246,200,.95)"); v.addColorStop(.62, "rgba(255,206,90,.5)"); v.addColorStop(.8, "rgba(255,200,80,.5)"); v.addColorStop(1, "rgba(255,190,60,0)"); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = "#fff2b8"; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); g.fillStyle = "#fff8d8"; for (let i = 0; i < 8; i++) { const w = i / 8 * PI * 2; g.beginPath(); g.arc(64 + cos(w) * 34, 64 + sin(w) * 34, 4.5, 0, 7); g.fill(); } });
    const mat = (map, color, opacity, mehr) => new T.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, fog: false, ...mehr }), plus = { blending: T.AdditiveBlending };
    return stoff = { kreis: mat(kreisBild, new T.Color(1.9, 1.6, 1.15), 1), warm: mat(weichBild, "#ffb04a", .8, plus), gruen: mat(weichBild, "#9cf03a", .75, plus), rosa: mat(weichBild, "#ff5ac0", .9, plus), blau: mat(weichBild, "#5fd0ff", .55, plus),
      liegt: new T.PlaneGeometry(1, 1).rotateX(-PI / 2), steht: new T.PlaneGeometry(1, 1), wind: new T.MeshBasicMaterial({ color: "#d8fbff", transparent: true, opacity: .8, depthWrite: false, fog: false }) };
  }
  const platte = (mat, gr, liegt) => { const q = stoffe(), m = new T.Mesh(liegt ? q.liegt : q.steht, q[mat]); m.scale.setScalar(gr); m.renderOrder = liegt ? 3 : 4; return m; };
  const teilNetz = (name, bau, hell) => { const g = X.MW && X.MW[name], m = g ? new T.Mesh(g, W.dingFarbe) : new T.Mesh(X.form("w5" + name, (b) => (bau(b), b.geo())), hell ? M.licht : M.matt); return m; };
  const lampe = (b, f, hell, o) => b.add(kugel(.3, 12, 9), f, { oben: hell, ao: 0, sy: .88, ...o }).add(rzyl(.13, .13, .06, .01, 10), "#5a2a5a", { ...o, y: o.y + .27, ao: 0 }).add(rzyl(.11, .11, .06, .01, 10), "#5a2a5a", { ...o, y: o.y - .27, ao: 0 });
  const pfahl = (b, o) => { b.add(rzyl(.24, .17, .18, .04, 10), "#4a3478", { y: .09, oben: "#7a5cb0" }).add(SO.rohr([[0, .1, 0], [.02, 1.5, 0], [.1, 2.35, 0], [.45, 2.66, 0], [.78, 2.5, 0]], .07, 16, 6), "#3c2a6e", { oben: "#8a68c0", ao: .1 }).add(rzyl(.02, .02, .2, .005, 5), "#fff0c8", { x: .78, y: 2.4, ao: 0 }); lampe(b, o[0], o[1], { x: .78, y: 2.06 }); };
  const laterneAus = () => teilNetz("laterne_aus", (b) => pfahl(b, ["#56588e", "#8a90c4"])), laterneAn = () => teilNetz("laterne_an", (b) => pfahl(b, ["#ff8a2a", "#fff2a0"]), true);
  const wurmNetz = () => teilNetz("gluehwurm", (b) => { b.add(kugel(.17, 12, 9), "#b8f02e", { y: -.06, z: -.16, sz: 1.25, oben: "#fbffb0", ao: 0 }).add(kugel(.15, 12, 9), "#7a4a2a", { y: .02, z: .1, oben: "#b87a48", ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.05, 8, 6), "#fffbe8", { x: s * .07, y: .07, z: .21, ao: 0 }).add(kugel(.026, 6, 5), "#2a2448", { x: s * .07, y: .07, z: .252, ao: 0 }).add(kugel(.16, 8, 6), "#d8f4ff", { x: s * .2, y: .14, z: -.04, sx: 1.15, sy: .16, sz: .6, rz: s * .5, ao: 0 }).add(kugel(.03, 6, 5), "#ffd84a", { x: s * .09, y: .27, z: .14, ao: 0 }); }, true);
  const KINDER = [["#ffb52e", "#fff2a0"], ["#8fb4ff", "#f4f6ff"], ["#ff7fb4", "#ffe2f0"]];
  const kinderNetz = (i) => teilNetz("kinderlaterne" + (i + 1), (b) => { const [f, h] = KINDER[i]; b.add(rzyl(.025, .025, .75, .005, 6), "#c88a4a", { y: 1.5, z: .18, rx: .5, ao: 0 });
    if (i === 0) { b.add(kugel(.27, 14, 10), f, { y: 1, oben: h, ao: 0 }); for (let k = 0; k < 8; k++) { const w = k / 8 * PI * 2; b.add(new T.ConeGeometry(.08, .18, 6), "#ff7a3a", { x: cos(w) * .34, y: 1 + sin(w) * .34, rz: w - PI / 2, ao: 0 }); } }
    else if (i === 1) { for (let k = 0; k < 9; k++) { const w = .55 + k / 8 * (PI * 2 - 1.1) + PI / 2, r = .07 + .1 * sin(k / 8 * PI); b.add(kugel(r, 9, 7), f, { x: cos(w) * .26, y: 1 + sin(w) * .26, oben: h, ao: 0 }); } }
    else b.add(SO.sternForm(.38, .5, .2), f, { y: 1, z: -.08, oben: h, ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.03, 6, 5), "#3a2450", { x: s * .08 - (i === 1 ? .2 : 0), y: 1.04, z: .25, ao: 0 }); }, true);
  const kerzeNetz = () => teilNetz("kerzenglas", (b) => b.add(rzyl(.24, .22, .1, .03, 14), "#7a4ab0", { y: .05, ao: 0 }).add(rzyl(.17, .16, .42, .03, 14), "#ff9a4a", { y: .3, oben: "#fff4d0", ao: 0 }).add(kugel(.1, 10, 8), "#ff9a1e", { y: .68, sy: 1.7, oben: "#fffbd0", ao: 0 }), true);
  const kleineGans = () => teilNetz("gaenschen", (b) => { b.add(kugel(.19, 11, 8), "#ffd85a", { y: .22, sz: 1.25, oben: "#fff4b0", ao: .2 }).add(kugel(.13, 10, 8), "#ffe27a", { y: .46, z: -.14, oben: "#fff8c8", ao: 0 }).add(kugel(.05, 7, 5), "#ff8a2e", { y: .45, z: -.27, sy: .5, sz: 1.3, ao: 0 }); for (const s of [-1, 1]) b.add(kugel(.022, 6, 5), "#2a2448", { x: s * .07, y: .5, z: -.24, ao: 0 }); });
  const sandNetz = () => teilNetz("sand", (b) => { b.add(kugel(.62, 16, 9), "#b47ae8", { y: 0, sy: .62, oben: "#ffe9a8", ao: .1 }).add(kugel(.36, 12, 8), "#a06ad8", { x: .42, z: .2, sy: .6, oben: "#ffe08a", ao: .1 }).add(kugel(.34, 12, 8), "#a06ad8", { x: -.42, z: .1, sy: .55, oben: "#ffe08a", ao: .1 }); for (const [x, y, z] of [[0, .46, .2], [.4, .3, .4], [-.42, .28, .34]]) b.add(SO.sternForm(.13, .5, .05), "#fff6c8", { x, y, z, ao: 0 }); });
  const LAMPION = [2, 1, 4, 3], lampionNetz = (i) => { const g = X.MW && X.MW[i < 0 ? "lampion_aus" : "lampion" + LAMPION[i]]; if (g) return new T.Mesh(g, W.dingFarbe); return new T.Mesh(X.form("w5lampion" + i, (b) => { const f = i < 0 ? "#5d5f9a" : PAPIER[i]; lampe(b, f, i < 0 ? "#9aa0d4" : "#fff6cc", { y: -.45 }); b.add(rzyl(.03, .05, .16, .005, 6), i < 0 ? "#7a7ab4" : "#fff0b0", { y: -.83, ao: 0 }); return b.geo(); }), M.licht); };   // hängt am Ursprung

  // Festtrommel statt der Steinlaterne des Laufs: in dieser Welt sammelt man Lichter, ein leuchtendes Hindernis wäre eine Falle
  const trommelNetz = () => { const m = new T.Mesh(X.form("w5trommel", (b) => { b.add(rzyl(.5, .5, .9, .06, 20), "#d8324a", { y: .5, oben: "#ff6a5a", ao: .15 }); for (const y of [.1, .9]) b.add(rzyl(.56, .56, .15, .05, 20), "#ffc23c", { y, oben: "#ffe48a", ao: .1 }); b.add(rzyl(.46, .46, .06, .025, 20), "#fff4dc", { y: .98, ao: 0 });
    for (let i = 0; i < 10; i++) { const w = i / 10 * PI * 2, k = i % 2 ? .2 : -.2; b.add(new T.CylinderGeometry(.022, .022, .72, 5, 1, true), "#fff0cc", { x: sin(w) * .525, y: .5, z: cos(w) * .525, ry: w, rz: k * 1.4, ao: 0 }); }
    for (const q of [-1, 1]) b.add(rzyl(.03, .035, .62, .01, 7), "#c8803a", { x: q * .1, y: 1.05, z: q * .05, rz: PI / 2, ry: q * .5, ao: 0 }).add(kugel(.075, 9, 7), "#ffe9c0", { x: q * .1 + cos(q * .5) * .31, y: 1.07, z: q * .05 - sin(q * .5) * .31, ao: 0 }); return b.geo(); }), M.matt); m.scale.setScalar(1.18); m.castShadow = true; return m; };
  function trommel(ab, s, setze, ohne) {                 // Törtchen zeigen die freie Spur
    const a = spurWahl(), zwei = K.zufall() < .35, b = a ? (K.zufall() < .5 ? 0 : -a) : K.zufall() < .5 ? -1 : 1, spuren = zwei ? [a, b] : [a], frei = [-1, 0, 1].filter((q) => !spuren.includes(q)), sp = frei[floor(K.zufall() * frei.length)];
    for (const q of spuren) { const m = setze(trommelNetz(), s, q * SPUR, 0, K.zufall() * .6 - .3); X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: m }); } if (!ohne) for (let i = 0; i < 3; i++) K.stern(ab, s - 1.4 + i * 1.4, sp);
    return X.sperre({ ab, s }, spuren, { art: "block", tiefe: .55, grund: "Bumm, eine Trommel! Wechsel die Spur." });
  }

  // ---------- Strecken: jeder Abschnitt wird auf einmal gestellt ----------
  const plaetze = (ab, schritt) => { const l = []; for (let s = ab.erster ? 24 : 12.5; s < ab.L - 12.6; s += schritt) l.push(s); return l; };
  function hin(ab, s, typ, setze, ohne = true) { if (typ === "trommel") return trommel(ab, s, setze, ohne === true); return K.hindernis(ab, s, (m, bei, x, hoch, ...rest) => { if (bei === s && hoch === undefined) X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: m }); return setze(m, bei, x, hoch, ...rest); }, typ, !!ohne); }
  const naechster = (typen) => { let q = wahl(typen); if (q === vorTyp) q = typen[(typen.indexOf(q) + 1) % typen.length]; return vorTyp = q; };
  const hier = (d) => d.nr === S.idx ? d.s - S.s : 40;   // Meter bis zum Ding
  const yWeg = (o) => LK.wegHoehe(o.position.z);

  const BAUEN = {
    "w5-1"(ab, setze) {
      plaetze(ab, 6.9).forEach((s, i) => {
        if (i % 2) { hin(ab, s, naechster(X.an.typen), setze, "trommel"); return; }
        const sp = spurWahl(), seite = sp || (K.zufall() < .5 ? -1 : 1), aus = laterneAus(), kr = new T.Group(), kp = platte("kreis", 2.3, true), strahl = platte("warm", 1); strahl.scale.set(1.5, 4.2, 1); strahl.position.y = 1.5; kr.add(kp, strahl); aus.scale.setScalar(1.2); W.schattenSparen(aus); setze(aus, s + .6, seite * (H + .75), 0, seite > 0 ? PI : 0); setze(kr, s, sp * SPUR, .09);
        X.ding({ nr: ab.nr, s, spur: sp, mesh: kr, bis: 9, zaehlt: true,
          bild(d, dt, t) { kp.scale.setScalar(2.3 + sin(t * 5 + s) * .18); strahl.scale.x = 1.5 + sin(t * 3 + s) * .25; if (hier(d) < 30) K.F.spur("kreis" + ab.nr + i, "glitzer", d.mesh.position, dt, 9, { farbe: ["#fff0a0", "#ffc84a"], weite: .7, richtung: { x: 0, y: 1.8, z: 0 } }); },
          nimm() { const an = laterneAn(); an.position.copy(aus.position); an.rotation.copy(aus.rotation); an.scale.setScalar(1.2); ab.gruppe.add(an); aus.visible = false; const sch = platte("warm", 4); sch.position.copy(aus.position); v1.set(.94, 2.47, 0).applyEuler(aus.rotation); sch.position.add(v1); sch.rotation.y = K.wegYaw(ab); ab.gruppe.add(sch); K.F.stoss("stern", sch.position, { farbe: ["#ffd23c", "#fff6c0"], zahl: 9 }); K.F.stoss("strahl", sch.position, { farbe: "#ffe9a0", zahl: 6 }); ton.leiter(min(9, Z.wert)); K.freude(.5); } });
      });
    },
    "w5-2"(ab, setze) {
      const wurm = (s, hoch, sp) => { const g = new T.Group(), m = wurmNetz(), sch = platte(hoch ? "rosa" : "gruen", 2.2); m.scale.setScalar(2.15); sch.position.z = -.3; g.add(sch, m); const y = hoch ? 2.1 : .75; setze(g, s, sp * SPUR, y); const r = platte("kreis", 1.7, true); setze(r, s, sp * SPUR, .08); X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: r });
        X.ding({ nr: ab.nr, s, spur: sp, mesh: g, von: hoch ? .35 : 0, bis: hoch ? 9 : .9, weite: 1, zaehlt: true, bild(d, dt, t) { const k = sin(t * 3.1 + s); g.position.y = yWeg(g) + y + k * .1; m.rotation.set(sin(t * 4 + s) * .1, sin(t * 1.7 + s) * .35, sin(t * 26) * .07); sch.scale.setScalar(2.2 + sin(t * 6 + s) * .25); },
          nimm() { r.visible = false; K.F.stoss("glitzer", g.position, { farbe: hoch ? ["#ffd0f0", "#fff6c0"] : ["#d8ff6a", "#fffbd0"], zahl: 12, kraft: 1.2 }); K.F.stoss("strahl", g.position, { sog: 1, tempo: [0, 0], farbe: "#f0ffa0", zahl: 2 }); ton.leiter(min(9, Z.wert)); K.freude(.4); } }); };
      plaetze(ab, 8).forEach((s, i) => {
        const sp = spurWahl(); if (i % 2 === ab.nr % 2) { const hoch = K.zufall() < .45 && i > 0; wurm(s, hoch, sp); return; }   // allein, mal tief, mal hoch
        const typ = naechster(X.an.typen); hin(ab, s, typ, setze, "trommel"); if (typ === "balken") wurm(s, true, sp); else if (typ === "laternen") wurm(s, false, sp);   // über dem Balken oder unter der Laternenkette
      });
    },
    "w5-3"(ab, setze) {
      plaetze(ab, 7.6).forEach((s, i) => {
        if (i % 3) { hin(ab, s, naechster(X.an.typen), setze, false); return; }
        const sp = spurWahl(), g = new T.Group(), m = kinderNetz((ab.nr + (i >> 1)) % 3), sch = platte("warm", 1.9), r = platte("kreis", 1.5, true), ph = K.zufall() * 6; sch.position.set(0, 1, -.25); g.add(sch, m); setze(g, s, sp * SPUR, 0); setze(r, s, sp * SPUR, .08); X.dinge.push({ art: "modell", nr: ab.nr, s, mesh: r });
        X.ding({ nr: ab.nr, s, spur: sp, mesh: g, bis: 1.2, weite: 1, zaehlt: false, bild(d, dt, t) {   // treibt quer über den Weg und kommt zur Ruhe, bevor man da ist
          const w = hier(d), ruhe = 1 - weich((w - 13) / 6), x = sp * SPUR * ruhe + sin(t * 1.9 + ph) * SPUR * 1.15 * (1 - ruhe), [a, c] = K.punkt(ab, s, x), y = LK.wegHoehe(c); g.position.set(a, y + sin(t * 2.6 + ph) * .1, c); r.position.set(a, y + .08, c); m.rotation.z = sin(t * 2.2 + ph) * .14; },
          nimm() { r.visible = false; sch.scale.setScalar(.9); sch.position.y = .9; X.folgt(g); K.F.stoss("stern", v1.copy(g.position).setY(g.position.y + 1), { farbe: ["#ffd23c", "#fff6c0"], zahl: 9 }); ton.stern(X.herden.length); K.freude(.5); return true; } });
      });
    },
    "w5-4"(ab, setze) {
      plaetze(ab, 7.6).forEach((s, i) => {
        if (i % 2 === (ab.erster ? 1 : 0)) { const h = hin(ab, s, naechster(X.an.typen), setze); for (const sp of h.spuren) setze(platte("blau", 2.3, true), s - .3, sp * SPUR, .085); return; }   // ein blauer Schimmer am Boden zeigt jedes Hindernis auch im Dunkeln
        const sp = spurWahl(), g = new T.Group(), sch = platte("warm", 2.2), b = platte("warm", 3.2, true); sch.position.y = .6; b.position.y = .08; const kz = kerzeNetz(); kz.scale.setScalar(1.5); g.add(b, sch, kz); setze(g, s, sp * SPUR);
        X.ding({ nr: ab.nr, s, spur: sp, mesh: g, bis: 1.3, weite: 1, bild(d, dt, t) { sch.scale.setScalar(2.2 + sin(t * 9 + s) * .18 + sin(t * 23) * .08); },
          nimm() { licht = min(1, licht + .65); blink = 1; K.F.stoss("glitzer", v1.copy(g.position).setY(g.position.y + .8), { farbe: ["#ffd23c", "#fff6c0"], zahl: 14, kraft: 1.3 }); K.F.ring(g.position, { farbe: "#ffe08a", von: .4, bis: 4, dauer: .6 }); ton.ring(); K.freude(.5); } });
      });
    },
    "w5-5"(ab, setze) {
      const gans = (s, x, klein, mehr) => { const m = klein ? new T.Group() : W.weltHindernis("gans"); if (klein) { m.add(kleineGans()); m.scale.setScalar(1.25); } W.schattenSparen(m); setze(m, s, x); const q = { m, ab, s, x, klein, ph: K.zufall() * 6, auf: 0, ...mehr }; gaense.push(q); return q; };
      const sperre = (s, spuren) => X.sperre({ ab, s }, spuren, { art: "niedrig", hoehe: .75, tiefe: .6, typ: "gans" });
      let s = ab.erster ? 24 : 13;
      while (s < ab.L - 13) {
        const typ = naechster(X.an.typen);
        if (typ === "quer") {                            // Mutter und drei Küken watscheln von der Seite herein und bleiben auf zwei Spuren stehen
          const seite = K.zufall() < .5 ? -1 : 1, rand = K.zufall() < .6, a = rand ? seite : -seite, l = [a, 0], frei = -a; [0, .85, 1.45, 2.05].forEach((w, i) => gans(s, (rand ? 0 : -seite) * SPUR - 0 + seite * w * .95 + (i ? seite * .15 : 0), i > 0, { seite })); sperre(s, l); for (let i = 0; i < 3; i++) K.stern(ab, s - 1.4 + i * 1.4, frei); s += 12;
        } else if (typ === "reihe" && s + 5 < ab.L - 12.5) {   // Kolonne längs: eine Spur ist über mehrere Meter zu, die Nachbarspur kurz danach
          const a = spurWahl(), b = a ? 0 : K.zufall() < .5 ? -1 : 1, frei = [-1, 0, 1].find((q) => q !== a && q !== b); for (let i = 0; i < 3; i++) { gans(s + i * 2.3, a * SPUR, i > 0, { laengs: 1 }); sperre(s + i * 2.3, i === 1 ? [a, b] : [a]); } gans(s + 2.3, b * SPUR, false, { laengs: 1 }); for (let i = 0; i < 3; i++) K.stern(ab, s + i * 1.5, frei); s += 16;
        } else { hin(ab, s, typ === "reihe" ? "gans" : typ, setze); K.stern(ab, s + 4, spurWahl()); s += 11; }
      }
    },
  };
  function gaenseBild(dt, t) {
    for (const q of gaense) {
      if (q.ab.nr < S.idx || q.ab.nr > S.idx + 1) continue; const w = q.ab.nr === S.idx ? q.s - S.s : 40, lauf = q.seite ? max(0, min(24, w - 14)) * .34 : 0; if (q.fort) { q.fort += dt; }
      const x = q.x + (q.seite || 0) * lauf, vor = q.laengs ? sin(t * 1.3 + q.ab.nr) * .25 : 0, [a, c] = K.punkt(q.ab, q.s + vor, x), geht = lauf > 0 || q.laengs, hops = abs(sin(t * (geht ? 8 : 3.4) + q.ph)) * (geht ? .1 : .04), flug = q.fort ? sin(min(1, q.fort / .9) * PI) * 1.5 : 0;
      q.m.position.set(a, LK.wegHoehe(c) + hops + flug, c); q.m.rotation.y = K.wegYaw(q.ab) + (q.laengs ? PI + sin(t * 2 + q.ph) * .12 : q.seite * PI / 2 * (lauf > 0 ? 1 : .55)) + (q.fort ? q.fort * 7 : 0); q.m.rotation.z = sin(t * (geht ? 8 : 3.4) + q.ph) * (geht ? .13 : .05); if (q.fort > .9) q.fort = 0;
    }
  }

  // ---------- Dunkelheit in Strecke 4, Farben der Nacht im Endkampf ----------
  const FARBEN = ["uOben", "uHor", "uNebel", "uHell", "uDunkel", "uWeg", "uStein", "uA1", "uA2", "uA3"];
  const merken = () => grund ||= (LK.setzeLandschaft(4), Object.fromEntries(FARBEN.filter((u) => LK.U[u]).map((u) => [u, LK.U[u].value.clone()])));
  function zurueck() { if (grund) LK.setzeLandschaft(4), FARBEN.forEach((u) => { if (grund[u]) LK.U[u].value.copy(grund[u]); }); grund = null; }
  function schleierBauen() {
    if (schleier) return schleier; schleier = document.createElement("div"); schleier.setAttribute("aria-hidden", "true");
    schleier.style.cssText = "position:absolute;inset:-45%;pointer-events:none;opacity:0;transform-origin:50% 54%;background:radial-gradient(ellipse 27% 25% at 50% 54%,rgba(10,6,44,0) 0,rgba(10,6,44,0) 45%,rgba(10,6,44,.72) 100%)"; K.rahmen.querySelector(".lauf-buehne").after(schleier); return schleier;
  }
  function dunkel(dt) {                                  // licht 1 hell … 0 finster, nach gut fünf Sekunden ohne Kerze
    licht = max(0, licht - dt / 5.5); blink = max(0, blink - dt * 2); merken(); const hell = weich(licht), k = .3 + .7 * hell + blink * .25; for (const u in grund) LK.U[u].value.copy(grund[u]).multiplyScalar(u === "uWeg" || u === "uStein" ? .25 + .75 * k : k);
    const s = schleierBauen(); s.style.opacity = (1 - hell).toFixed(2); s.style.transform = `scale(${(1.05 + hell * .7).toFixed(3)})`;
  }
  const BUNTE = [["#3a2a9a", "#ff9a5a", "#7a5ad0"], ["#5a2aa0", "#ff7ab0", "#a05ac8"], ["#2a4ab8", "#ffb45a", "#e070b8"]];   // Himmel, Horizont, Dunst nach der 1., 2. und 3. Kette
  function nachtBunt(dt) {
    bunt += (Z.wert - bunt) * X.e(dt, 1.6); if (bunt < .01) return; merken(); const i = min(2, max(0, Math.ceil(bunt) - 1)), vor = BUNTE[i - 1], w = weich(bunt - i);
    ["uOben", "uHor", "uNebel"].forEach((u, n) => { const c = LK.U[u].value.copy(grund[u]); if (vor) c.lerp(C.set(vor[n]), .5); c.lerp(C.set(BUNTE[i][n]), .5 * w); }); LK.U.uHell.value.copy(grund.uHell).multiplyScalar(1 + .16 * bunt);
  }

  // ---------- Endkampf ----------
  const KL = [-1.65, -.55, .55, 1.65], seilY = (x) => -.42 + x * x * .16;
  function kampfBauen() {
    boss ||= X.bauBoss(); X.gruppe.add(boss.gruppe); boss.gruppe.userData.neu = null;
    if (!E.kette) { const g = E.kette = new T.Group(); g.add(new T.Mesh(X.form("w5seil", (b) => b.add(SO.rohr([-2.5, -1.65, -.55, .55, 1.65, 2.5].map((x) => [x, seilY(x) + .36, 0]), .035, 24, 5), "#ffe9b8", { ao: 0 }).add(SO.sternForm(.34, .5, .16), "#ffc23c", { x: -2.5, y: seilY(2.5) + .36, oben: "#fff2b0", ao: 0 }).add(SO.sternForm(.34, .5, .16), "#ffc23c", { x: 2.5, y: seilY(2.5) + .36, oben: "#fff2b0", ao: 0 }).geo()), M.licht)); E.birnen = KL.map((x) => { const m = lampionNetz(-1); m.position.set(x, seilY(x) + .4, .02); m.scale.setScalar(1.15); g.add(m); return m; }); E.glanz = KL.map((x) => { const m = platte("warm", 2); m.position.set(x, seilY(x), -.2); m.visible = false; g.add(m); return m; }); }
    X.gruppe.add(E.kette); E.kette.userData.neu = null; Object.assign(E, { warte: 1.6, zeit: 0, licht: 0, offen: [], fehl: 0, hilf: false, nr: 0, art: "fahrt", artT: 0, artD: 0, ruhe: 0, quer: 0, zq: 0, wind: [], sand: [], letzt: null, sagte: {}, blitz: 0, abst: 13 }); birnenStellen();
  }
  const farbeVon = (i) => [[0, 1, 0, 1], [0, 2, 3, 1], [1, 0, 3, 2]][min(2, Z.wert)][i];
  function birnenStellen() { E.birnen.forEach((m, i) => { const q = lampionNetz(i < E.licht ? farbeVon(i) : -1); m.geometry = q.geometry; m.material = q.material; E.glanz[i].visible = i < E.licht; }); }
  const haltung = (art, dauer) => { E.art = art; E.artT = 0; E.artD = dauer; };
  const sagen = (n, a, b) => { if (!E.sagte[n]) { E.sagte[n] = 1; K.meldung(a, b); } };

  function angriff() {
    const r = RUNDEN[min(2, Z.wert)], n = E.licht + E.offen.length; if (n >= 4) return; const art = E.fehl || E.hilf ? (n % 2 ? "s1" : "") : r[n], wind = art[0] === "w", o = X.landeplatz(21); if (!o) return;
    if (E.letzt && E.letzt.nr === o.ab.nr && o.s - E.letzt.s < 12.5) return; if (wind && o.s + 8 > o.ab.L - 13) return;
    const q = { ab: o.ab, s: o.s + (wind ? 8 : 0) }, da = E.offen.length ? E.offen[E.offen.length - 1].spur : X.spur(); E.letzt = { nr: q.ab.nr, s: q.s };
    if (wind) { windstoss(o); } const sand = art === "s1" || art === "ws" ? 1 : art === "s2" ? 2 : 0;
    const nah = [da - 1, da, da + 1].filter((x) => abs(x) < 2), sp = E.fehl ? da : Math.random() < .25 ? da : nah.filter((x) => x !== da)[floor(Math.random() * (nah.length - 1))], rest = [-1, 0, 1].filter((x) => x !== sp);
    const zu = sand === 2 ? rest : sand === 1 ? [rest.includes(da) ? da : rest[floor(Math.random() * 2)]] : []; if (zu.length) streuen(q, zu);
    lampionLegen(q, sp); E.zq = -sp * .5;
  }
  function windstoss(o) {
    haltung("pustet", 1); const g = new T.Group(), wolke = X.MW && X.MW.windpuste, m = wolke ? new T.Mesh(wolke, W.dingFarbe) : new T.Mesh(X.form("w5wind", () => { const p = []; for (let i = 0; i <= 70; i++) { const w = i / 70 * PI * 2 * 5; p.push([-H + .15 + i / 70 * (2 * H - .3), sin(w) * .36, cos(w) * .36]); } return SO.rohr(p, .05, 130, 5); }), stoffe().wind), m2 = wolke ? null : m.clone(); g.add(m); if (m2) { m2.scale.set(1, .6, .6); g.add(m2); } K.setze(o.ab, g, o.s, 0, 1.72);
    const strich = platte("blau", 1, true); strich.scale.set(2 * H + 1, 1, 1.5); K.setze(o.ab, strich, o.s, 0, .09); strich.visible = true; const nach = g.position.clone(); if (boss.mund) boss.mund.getWorldPosition(v1); else boss.gruppe.getWorldPosition(v1).y += 1.6; g.position.copy(v1); X.gruppe.attach(g); const d = { g, m, m2, strich, nr: o.ab.nr, s: o.s, von: g.position.clone(), nach, t: 0 }; E.wind.push(d);
    X.sperre(o, [-1, 0, 1], { art: "hoch", typ: "laternen", tiefe: .5 }); ton.abflug(); sagen("wind", "Ein Windstoß!", "Duck dich darunter durch");
  }
  function streuen(o, spuren) {
    haltung("streut", .8); spuren.forEach((sp) => { const m = sandNetz(), r = X.marke("rot"); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR); const nach = m.position.clone(); boss.gruppe.getWorldPosition(v1); m.position.copy(v1); m.position.y += 1.5; X.flug({ m, von: m.position.clone(), nach, dauer: .65, hoch: 1.8, ring: r, still: true, dann() { K.F.stoss("glitzer", nach, { farbe: ["#ffe08a", "#d8a0ff"], zahl: 8, weite: .5 }); } }); X.warnstreifen(o, sp); E.sand.push({ nr: o.ab.nr, s: o.s, ort: nach, sp }); });
    ton.spur(); E.sand[E.sand.length - 1].ende = true; sagen("sand", "Schlafsand!", "Lauf drum herum");
  }
  function muede() { const p = X.held.gruppe.position; K.F.stoss("glitzer", { x: p.x, y: p.y + 1, z: p.z }, { farbe: ["#ffe08a", "#d8a0ff"], zahl: 16 }); K.stolpern(); K.meldung("Gähn!", "Der Schlafsand macht müde"); }
  function lampionLegen(o, sp) {
    const g = new T.Group(), m = lampionNetz(-1), k = platte("kreis", 2, true); m.position.y = 1.9; k.position.y = .09; const sch = platte("warm", 2.6); sch.position.set(0, 1.2, -.3); g.add(k, sch, m); K.setze(o.ab, g, o.s, sp * SPUR);
    const d = X.ding({ nr: o.ab.nr, s: o.s, spur: sp, mesh: g, bis: 9, weite: 1, da: 0, bild(d, dt, t) { d.da = min(1, d.da + dt * 4); m.scale.setScalar(1.5 * weich(d.da)); m.position.y = 1.9 + sin(t * 4) * .1; sch.scale.setScalar((2.5 + sin(t * 7) * .5) * d.da); m.rotation.z = sin(t * 3) * .12; k.scale.setScalar(2 + sin(t * 7) * .2); K.F.spur("lampion" + d.s, "glitzer", g.position, dt, 12, { farbe: ["#fff0a0", "#ffc84a"], weite: .7, richtung: { x: 0, y: 2.2, z: 0 } }); },
      nimm: () => { E.offen = E.offen.filter((q) => q !== d); angezuendet(g); }, verpasst: () => { E.offen = E.offen.filter((q) => q !== d); k.visible = false; daneben(); } });
    E.offen.push(d); sagen("lampion", "Zünde die Lampions an", "Vier machen die Kette hell");
  }
  function angezuendet(g) {
    const i = E.licht++; E.fehl = 0; ton.leiter(2 + i * 2, .6); K.freude(.5); const m = lampionNetz(farbeVon(i)); m.scale.setScalar(1.5); m.position.copy(g.position); m.position.y += 1.9; X.gruppe.add(m); K.F.stoss("stern", m.position, { farbe: ["#ffd23c", PAPIER[farbeVon(i)]], zahl: 10, kraft: 1.2 });
    X.flug({ m, von: m.position.clone(), ziel: (v) => E.birnen[i].getWorldPosition(v), dauer: .55, hoch: .8, ende: true, dann() { if (!X.an || !X.an.kampf) return; birnenStellen(); E.birnen[i].getWorldPosition(v1); K.F.stoss("funke", v1, { farbe: PAPIER[farbeVon(i)], zahl: 8 }); if (E.licht >= 4 && i === 3) strahlt(); } });
  }
  function daneben() {
    if (X.fertig || E.ruhe > 0) return; E.fehl++; if (E.fehl < 2) { K.meldung("Vorbei!", "Der nächste kommt in deine Spur"); return; }
    E.fehl = 0; E.hilf = true; if (!E.licht || E.zeit > 24) return; E.licht--; E.birnen[E.licht].getWorldPosition(v1); K.F.stoss("rauch", v1, { farbe: "#a8a4d8", zahl: 6 }); birnenStellen(); haltung("pustet", 1); ton.abflug(); K.meldung("Ausgepustet!", "Ein Lampion ist wieder aus");
  }
  function strahlt() {
    Z.wert++; E.hilf = false; E.ruhe = 2.7; E.blitz = 1; E.letzt = null; haltung("treffer", .9); boss.gruppe.getWorldPosition(v2); v2.y += 1.6; ton.knall(); ton.stufe(); K.wackeln(.25); K.F.ruck(Z.wert > 2 ? .6 : .4); K.F.zeitlupe(.4, .3);
    E.birnen.forEach((b, i) => { b.getWorldPosition(v1); K.F.stoss("strahl", v1, { farbe: [PAPIER[farbeVon(i)], "#ffffff"], zahl: 7, kraft: 1.5 }); K.F.stoss("stern", v1, { farbe: PAPIER[(i + Z.wert) % 6], zahl: 7, kraft: 1.3, gross: 1.2 }); }); K.F.ring({ x: v2.x, y: v2.y, z: v2.z }, { farbe: "#ffe9a0", von: .5, bis: 5, dauer: .6, stehend: true });
    felder.forEach(feldFarben); if (navigator.vibrate) navigator.vibrate(60); if (Z.wert >= X.an.ziel) X.sieg("Das Fest leuchtet!", "Eulalia staunt"); else K.meldung(Z.wert === 1 ? "Huch, ist das hell!" : "Noch eine Kette!", Z.wert === 1 ? "Eulalia ist geblendet" : "Gleich hat sie genug");
  }
  // Lampionreihen am Wegrand: nach jeder Kette leuchten mehr davon
  function feldFarben(f) { for (let i = 0; i < f.n; i++) { const an = i % 3 < Z.wert, c = C.set(an ? PAPIER[(i * 5 + (i >> 2)) % (Z.wert > 1 ? 6 : 2)] : "#8084c8"); f.lampen.setColorAt(i, c); } f.lampen.instanceColor.needsUpdate = true; }
  function buehne(ab) {
    const o = new T.Object3D(), pf = [], la = [], se = []; for (const q of [-1, 1]) for (let s = 6; s <= ab.L - 8; s += 8) { const [x, z] = K.punkt(ab, s, q * (H + 1.15)); pf.push([x, LK.wegHoehe(z), z]); if (s + 8 > ab.L - 8) continue; const [x1, z1] = K.punkt(ab, s + 8, q * (H + 1.15)), y0 = LK.wegHoehe(z), y1 = LK.wegHoehe(z1); let vor = null; for (let i = 0; i <= 8; i++) { const t = i / 8, p = V(x + (x1 - x) * t, y0 + (y1 - y0) * t + 3.1 - 2.9 * t * (1 - t), z + (z1 - z) * t); if (vor) se.push([vor, p]); vor = p; if (i % 2) la.push(p); } }
    const netz = (form, mat, n) => { const m = new T.InstancedMesh(form, mat, n); ab.gruppe.add(m); return m; }, pfahle = netz(X.form("w5mast", (b) => b.add(new T.CylinderGeometry(.06, .09, 3.3, 5, 1, true), "#3a2a72", { y: 1.65, oben: "#8a68c8", ao: 0 }).add(kugel(.13, 6, 4), "#ffc84a", { y: 3.36, oben: "#fff2b0", ao: 0 }).geo()), M.licht, pf.length), lampen = netz(X.form("w5birne", (b) => b.add(kugel(.25, 6, 4), "#d8c8c0", { sy: .9, oben: "#ffffff", ao: 0 }).geo()), M.licht, la.length), seil = netz(X.form("w5faden", (b) => b.add(new T.CylinderGeometry(.02, .02, 1, 3, 1, true).rotateX(PI / 2), "#ffe2a8", { ao: 0 }).geo()), M.licht, se.length);
    pf.forEach((p, i) => { o.position.set(...p); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); pfahle.setMatrixAt(i, o.matrix); }); la.forEach((p, i) => { o.position.copy(p); o.position.y -= .26; o.updateMatrix(); lampen.setMatrixAt(i, o.matrix); }); se.forEach(([a, b], i) => { o.position.copy(a).add(b).multiplyScalar(.5); o.lookAt(b); o.scale.set(1, 1, a.distanceTo(b)); o.updateMatrix(); seil.setMatrixAt(i, o.matrix); });
    const f = { nr: ab.nr, n: la.length, lampen, alle: [pfahle, lampen, seil] }; feldFarben(f); felder = felder.filter((q) => { if (q.nr >= S.idx - 1) return true; q.alle.forEach((m) => m.dispose()); return false; }); felder.push(f);
  }
  function kampfBild(dt, t) {
    E.quer += (E.zq - E.quer) * X.e(dt, 2); E.artT += dt; if (E.artT > E.artD) E.art = E.ruhe > 0 ? "geblendet" : E.warte > 0 && E.warte < .6 ? "holt" : "fahrt"; if (X.fertig) { E.art = E.artT < .9 ? "treffer" : "sieg"; E.zq = 0; }
    const eck = X.abschnitt(), rest = eck ? eck.L - S.s : 99; E.abst += ((X.fertig ? max(6, min(9, rest)) : E.ruhe > 0 ? 11 : 13.5) - E.abst) * X.e(dt, 1.5); X.vorn(boss.gruppe, E.abst, E.quer + sin(t * 1.1) * .5, dt); boss.haltung(E.art, t, min(1, E.artT / max(.1, E.artD)));
    X.vorn(E.kette, E.abst + .3, 0, dt, 4.9); E.kette.scale.setScalar(1.2); E.kette.rotation.z = sin(t * 1.6) * .03; E.blitz = max(0, E.blitz - dt * .5); const g = 2 + E.blitz * 3 * abs(sin(t * 9)) + sin(t * 5) * .15; for (const m of E.glanz) m.scale.setScalar(g);
    if (E.ruhe > 0 || X.fertig) { boss.gruppe.getWorldPosition(v1); v1.y += 2.9; v1.x += cos(t * 7) * .6; v1.z += sin(t * 7) * .6; K.F.spur("dusel", "stern", v1, dt, 14, { farbe: "#ffe05a", tempo: [0, .2], gross: .7 }); }
    if (X.fertig && (E.knall = (E.knall || 0) - dt) < 0) { E.knall = .28; boss.gruppe.getWorldPosition(v1); v1.x += (Math.random() - .5) * 8; v1.y += 3.5 + Math.random() * 2.5; v1.z += (Math.random() - .5) * 4; const f = PAPIER[floor(Math.random() * 6)]; K.F.stoss("strahl", v1, { farbe: [f, "#ffffff"], zahl: 9, kraft: 1.5 }); K.F.stoss("stern", v1, { farbe: [f, "#fff4c0"], zahl: 12, kraft: 1.6, gross: 1.2 }); }
    E.wind = E.wind.filter((d) => { d.t += dt; const k = min(1, d.t / .75), vorbei = d.nr < S.idx || d.nr === S.idx && S.s > d.s + .6; d.g.position.lerpVectors(d.von, d.nach, weich(k)); const r = vorbei ? max(0, 1 - (d.weg = (d.weg || 0) + dt * 4)) : .25 + .75 * k; d.g.scale.set(r, max(.01, r), max(.01, r)); if (d.m2) { d.m.rotation.x = -t * 11; d.m2.rotation.x = -t * 17; } else { d.m.rotation.x = sin(t * 9) * .16; d.m.scale.set(1 + sin(t * 13) * .03, 1 + sin(t * 11) * .1, 1); d.m.position.x = sin(t * 15) * .08; } d.strich.visible = !vorbei; if (!vorbei) K.F.spur("wind", "blatt", v1.copy(d.g.position).setX(d.g.position.x + (Math.random() - .5) * 4), dt, 7, { farbe: ["#8ade4a", "#46d0c0"], gross: .8 }); if (r > 0) return true; X.gruppe.remove(d.g); return false; });
    E.sand = E.sand.filter((d) => { if (d.nr < S.idx) return false; if (d.nr === S.idx && d.s - S.s < 16) K.F.spur("sand" + d.sp, "glitzer", d.ort, dt, 8, { farbe: ["#ffe08a", "#d8a0ff"], weite: .6, richtung: { x: 0, y: 1.1, z: 0 } }); return true; });
  }

  return {
    beginnen(an) { gaense = []; felder = []; zuletzt = -1; vorTyp = ""; licht = 1; blink = 0; bunt = 0; grund = null; if (an.kampf) { kampfBauen(); K.deko(.25); } if (an.id === "w5-4") schleierBauen(); },
    bauen(typ, ab, s, setze) { if (ab.nr !== zuletzt) { zuletzt = ab.nr; BAUEN[X.an.id](ab, setze); } return true; },
    buehne(ab) { buehne(ab); },
    schritt(dt) {
      if (!X.an.kampf || X.fertig) return; E.zeit += dt;   // wer lange braucht, verliert nichts mehr und bekommt die nächste Kette halb hell
      for (const d of E.sand) if (!d.zu && d.nr === S.idx && abs(d.s - S.s) < .6 && X.spur() === d.sp) { d.zu = true; if (!K.geschuetzt()) muede(); } for (const d of E.offen) if (d.nr < S.idx) { d.weg = true; d.mesh.visible = false; } const n = E.offen.length; E.offen = E.offen.filter((d) => !d.weg); if (E.offen.length < n) daneben();
      if (E.ruhe > 0) { E.ruhe -= dt; if (E.ruhe <= 0) { E.licht = E.zeit > 34 ? 2 : 0; birnenStellen(); E.warte = .6; } return; } if ((E.warte -= dt) > 0) return; angriff();
    },
    bild(dt, t) { if (!X.an) return; if (X.an.kampf) { kampfBild(dt, t); nachtBunt(dt); } else if (X.an.id === "w5-4") dunkel(dt); else if (gaense.length) gaenseBild(dt, t); },
    anzeige() { if (X.an.kampf) return [`${E.ruhe > 0 || X.fertig ? 4 : E.licht}/4`, `Lampions · Kette ${min(3, Z.wert + (E.ruhe > 0 || X.fertig ? 0 : 1))}`]; },
    gestolpert() {
      const nah = gaense.filter((q) => q.ab.nr === S.idx && abs(q.s - S.s) < 2); for (const q of nah) if (!q.fort) { q.fort = .001; K.F.stoss("flocke", q.m.position, { farbe: "#ffffff", zahl: 6, kraft: 1.1 }); }
    },
    aufraeumen() { zurueck(); gaense = []; felder.forEach((f) => f.alle.forEach((m) => m.dispose())); felder = []; if (schleier) { schleier.remove(); schleier = null; } if (boss) X.gruppe.remove(boss.gruppe); if (E.kette) { X.gruppe.remove(E.kette); for (const d of E.wind) X.gruppe.remove(d.g); E.wind = []; E.sand = []; E.offen = []; } },
    hilfe() { const zu = []; for (const h of K.hindernisse) if (h.nr === S.idx && h.typ === "gans" && !h.bew && h.wuerfel !== 2 && h.s - S.s > -.6 && h.s - S.s < 15) zu.push(...h.spuren); if (X.an.kampf) for (const d of E.sand) if (d.nr === S.idx && d.s - S.s > -.6 && d.s - S.s < 15) { d.wurf ??= Math.random() < (window.BOT ? window.BOT.fehler : 0); if (!d.wurf) zu.push(d.sp); } return { zu }; },
  };
}

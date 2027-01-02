// Turnhalle in drei Fassungen: „folie“ (Einpacken, heller Morgen), „duell“ (Kissenschlacht, Abendsonne), „burg“ (Burgen-Katapult, Mittag).
// Geräte, Zuschauer, Kissen und Klötze kommen aus modelle/halle.bin (studio/quellen/12/halle.py), alles Feste wird je Fassung zu zwei Netzen verschmolzen.
// Licht und Schatten des Raums sind gemalt: Boden und Rückwand bekommen je eine Karte (S.dielenBoden, S.LB.male), kein Backen nötig.
import { sofort } from "./studio-modell.js?v=2";
let H = null;
export function hallen(T, S, STIL) {
  if (H) return H;
  const { M, Bau, LICHT, LB, rbox, rzyl, kugel } = S, MO = sofort(T, "halle");
  const teil = (n) => MO[n] || rbox(.5, .5, .5);           // fehlt das Paket, stehen Kästen da, das Spiel läuft weiter
  const ART = [0, 0, 10, 3, 0, 5, 2, 2];                     // Oberfläche der Werkstatt -> Oberfläche in stil-sonder.js (10: Holz längs x, 9: wird nicht eingefärbt)

  // ---------- Modelle in die Baukästen einmischen ----------
  const me = new T.Matrix4(), nm = new T.Matrix3(), eu = new T.Euler(), qu = new T.Quaternion(), ve = new T.Vector3(), sk = new T.Vector3(), nn = new T.Vector3(), fa = new T.Color();
  // paar: { matt, glanz }; o: x y z, rx ry rz, s, farbe (malnehmen), hell
  function dazu(paar, name, o = {}, art = ART) {
    const g = typeof name === "string" ? teil(name) : name, a = g.attributes, ar = a.art, w4 = ar && ar.itemSize === 4;
    me.compose(ve.set(o.x || 0, o.y || 0, o.z || 0), qu.setFromEuler(eu.set(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ")), sk.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1)); nm.getNormalMatrix(me); fa.set(o.farbe || "#ffffff");
    const ziel = [new Map(), new Map()], ix = g.index, n = ix ? ix.count : a.position.count, b = [paar.matt, paar.glanz], dreht = me.determinant() < 0, h = o.hell ?? 1;
    for (let k = 0; k < n; k += 3) {
      const e = [0, 1, 2].map((i) => ix ? ix.getX(k + i) : k + i), q = w4 && (ar.getY(e[0]) + ar.getY(e[1]) + ar.getY(e[2])) / 3 > .32 ? 1 : 0, B = b[q] || b[0], z = ziel[q]; if (dreht) e.reverse();
      for (const i of e) {
        let j = z.get(i);
        if (j === undefined) {
          j = B.p.length / 3; z.set(i, j); ve.fromBufferAttribute(a.position, i).applyMatrix4(me); nn.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); B.p.push(ve.x, ve.y, ve.z); B.n.push(nn.x, nn.y, nn.z);
          B.a.push(w4 ? art[Math.round(-Math.min(0, ar.getW(i)))] : ar ? ar.getX(i) : 0); if (a.color) B.c.push(a.color.getX(i) * fa.r * h, a.color.getY(i) * fa.g * h, a.color.getZ(i) * fa.b * h); else B.c.push(fa.r, fa.g, fa.b);
        }
        B.i.push(j);
      }
    }
    return paar;
  }
  // Ein Modell als eigene Form mit den Oberflächen der Bonuslevel
  function form(name, o = {}, art = ART) { const b = new Bau(); dazu({ matt: b, glanz: b }, name, o, art); return b.geo(); }
  const KLOTZ = [0, 0, 10, 3, 0, 9, 2, 2], klotz = (art) => form("k_" + art, { hell: 1.12 }, KLOTZ);
  const netz = (name, mat = M.glanz, o) => { const m = new T.Mesh(form(name, o), mat); m.castShadow = m.receiveShadow = true; return m; };

  // ---------- Gemalte Karten ----------
  const karte = (w, h, malen, flip) => { const c = document.createElement("canvas"); c.width = w; c.height = h; malen(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.flipY = flip; t.anisotropy = 4; return t; };
  const FELD = [-9, -8, 18, 24];                            // Bodenkarte: x0, z0, Breite, Tiefe
  // Boden: Grundton kühl, darauf Fensterlicht, Markierungen und Kontaktschatten. malen(g) rechnet in Metern (x, z)
  const bodenKarte = (grund, malen) => karte(1024, 1024, (g, w, h) => { g.fillStyle = grund; g.fillRect(0, 0, w, h); g.setTransform(w / FELD[2], 0, 0, h / FELD[3], -FELD[0] * w / FELD[2], -FELD[1] * h / FELD[3]); malen(g); }, false);
  function weich(g, x, z, rx, rz, farbe, dreh = 0) { g.save(); g.translate(x, z); g.rotate(dreh); g.scale(rx, rz); const v = g.createRadialGradient(0, 0, 0, 0, 0, 1), [r, gr, b, a] = farbe; v.addColorStop(0, `rgba(${r},${gr},${b},${a})`); v.addColorStop(.55, `rgba(${r},${gr},${b},${a * .62})`); v.addColorStop(1, `rgba(${r},${gr},${b},0)`); g.fillStyle = v; g.fillRect(-1, -1, 2, 2); g.restore(); }
  // Fensterfleck: schräges Viereck mit Sprossen, nach vorn weicher und schwächer
  function fensterLicht(g, x, z0, breit, lang, schraeg, farbe, a) {
    const [r, gr, b] = farbe;
    for (let q = 0; q < 5; q++) {   // fünf leicht versetzte Lagen ergeben den weichen Rand
      const w = breit * (1 - q * .07), v = g.createLinearGradient(0, z0, 0, z0 + lang); v.addColorStop(0, `rgba(${r},${gr},${b},${a / 5})`); v.addColorStop(.6, `rgba(${r},${gr},${b},${a / 7})`); v.addColorStop(1, `rgba(${r},${gr},${b},0)`); g.fillStyle = v;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const u0 = i / 3 + .015, u1 = (i + 1) / 3 - .015, p = (t, e) => [x + schraeg * t + (e ? s * w / 2 : s * .05) * (1 + t * .35), z0 + lang * t];
        g.beginPath(); g.moveTo(...p(u0, 0)); g.lineTo(...p(u0, 1)); g.lineTo(...p(u1, 1)); g.lineTo(...p(u1, 0)); g.fill();
      }
    }
  }
  const linie = (g, farbe, breite, zug) => { g.strokeStyle = farbe; g.lineWidth = breite; g.lineCap = "round"; g.beginPath(); zug(g); g.stroke(); };
  // Rückwand: Karte in Metern, y nach oben
  const WAND = [-9, 0, 18, 12];
  const wandKarte = (malen) => { const t = karte(1024, 682, (g, w, h) => { g.setTransform(w / WAND[2], 0, 0, -h / WAND[3], -WAND[0] * w / WAND[2], h); malen(g); }, true); t.colorSpace = T.SRGBColorSpace; return t; };
  const verlauf = (g, farben) => { const v = g.createLinearGradient(0, 0, 0, 12); farben.forEach(([t, f]) => v.addColorStop(t / 12, f)); g.fillStyle = v; g.fillRect(-9, 0, 18, 12); };

  // ---------- Fassungen ----------
  // Licht je Fassung. seite: Führungslicht (vorn), welt: Sonne hinter den Fenstern (Lichtkanten)
  LICHT.halleFolie = { seite: [-.55, .75, .7], welt: [-.25, .45, -1], sonne: ["#fff0cf", 1.75], himmel: ["#cfeaff", "#c89a86", .82], fuell: .4, laterne: ["#ffd9a0", 0, 0, 3, 0], schatten: 4.5, mitte: [0, 0],
    U: { sLicht: "#ffe9b4", sHorizont: "#e8f6ee", sOben: "#3a9fdc", sMitte: "#9adcea", sSchatten: "#4a86c4", sRand: .62, sSchattenKraft: .5, sHof: .15, sNacht: 0, sBodenDunst: 0 } };
  LICHT.halleDuell = { seite: [.35, .62, .72], welt: [.5, .3, -1], sonne: ["#ffcf98", 1.95], himmel: ["#a8b4f4", "#b87a8a", .8], fuell: .36, laterne: ["#ff9f5a", 5, 3.2, 3.4, -3.2], schatten: 5.5, mitte: [0, .4],
    U: { sLicht: "#ffc078", sHorizont: "#ffbe7c", sOben: "#3a3aa0", sMitte: "#e8788c", sSchatten: "#4a5cc4", sRand: .85, sSchattenKraft: .5, sHof: .2, sNacht: 0, sBodenDunst: 0 } };
  LICHT.halleBurg = { seite: [-.5, .85, .6], welt: [.1, .5, -1], sonne: ["#fff4d8", 1.95], himmel: ["#cfe4ff", "#d8a878", .85], fuell: .4, laterne: ["#ffd9a0", 0, 0, 3, 0], schatten: 7, mitte: [0, 0],
    U: { sLicht: "#fff0c0", sHorizont: "#eaf6ff", sOben: "#3a8fe0", sMitte: "#a4d8f6", sSchatten: "#6478d0", sRand: .5, sSchattenKraft: .48, sHof: .15, sNacht: 0, sBodenDunst: 0 } };

  let dielen = null;
  function boden(ton, WZ, tex, fenster, farbe) {
    const b = S.dielenBoden(26, 30, dielen); dielen = b.material.map; b.position.z = 9; b.material.color.set(ton); b.spiegel(WZ, fenster, farbe); b.lichtkarte(tex, FELD); return b;
  }
  // Bogenfenster mit Rahmen, Sprossen und Bank; liste: [x, unten, Breite, Höhe]
  function fenster(b, liste, WZ, rahmen, hell, sicht) {
    const sm = new Bau();
    for (const [x, y, br, h] of liste) {
      b.add(S.bogenRahmen(br, h, .2, .24), rahmen, { x, y, z: WZ, oben: hell, ao: .15 });
      const n = Math.max(2, Math.round(br / 1.1)); for (let i = 1; i < n; i++) b.add(rbox(.075, h - .25, .1, .03, 1), hell, { x: x + (i / n - .5) * br, y: y + h / 2 - .12, z: WZ + .1, ao: 0 });
      for (const v of [.3, .58]) b.add(rbox(br, .075, .1, .03, 1), hell, { x, y: y + v * h, z: WZ + .1, ao: 0 });
      b.add(rbox(br + .7, .13, .42, .05), hell, { x, y: y - .13, z: WZ + .19, ao: .1 }); const q = S.bogen(br, h); q.translate(x, y, WZ + .02); sm.add(q, "#ffffff", { ao: 0 });
    }
    return S.aussicht(sm.geo(), sicht);
  }
  function sockel(b, WZ, hoch, unten, oben, leiste) {
    for (let i = 0; i < 26; i++) b.add(rbox(.94, hoch, .1, .035, 1), unten, { x: -11.9 + i * .96, y: hoch / 2, z: WZ + .05, oben: i % 2 ? oben : unten, ao: .35 });
    b.add(rbox(26, .13, .22, .05), leiste, { y: hoch + .03, z: WZ + .09, ao: .1 });
  }
  function waende(b, WZ, unten, oben) { b.add(new T.PlaneGeometry(26, 14, 26, 14).translate(0, 7, 0), "#ffffff", { z: WZ, ao: 0, art: 4 }); for (const s of [-1, 1]) b.add(new T.PlaneGeometry(26, 14, 6, 8).translate(0, 7, 0), unten, { x: s * 9.6, z: WZ + 13, ry: -s * Math.PI / 2, oben, ao: .1, art: 4 }); }
  // Wimpelkette von a nach b, durchhängend
  function wimpel(z, a, b, tief, farben, n = 12) {
    const p = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * tief, a[2] + (b[2] - a[2]) * t], pk = []; for (let i = 0; i <= 14; i++) pk.push(p(i / 14)); z.add(S.rohr(pk, .016, 28, 4), "#fff4dc", { ao: 0 });
    for (let i = 0; i < n; i++) { const [x, y, q] = p((i + .5) / n), s = new T.Shape(); s.moveTo(-.17, 0); s.lineTo(.17, 0); s.quadraticCurveTo(.11, -.24, 0, -.4); s.quadraticCurveTo(-.11, -.24, -.17, 0); z.add(new T.ShapeGeometry(s, 4), farben[i % farben.length], { x, y, z: q, ao: 0, ry: Math.sin(i * 1.7) * .25, rz: (t => (p(t + .02)[1] - p(t)[1]) / Math.max(.02, Math.abs(p(t + .02)[0] - p(t)[0])))((i + .5) / n) * .8 }); }
  }
  // Zuschauer: Bären und Hasen, hüpfen einzeln. liste: [Art, x, y, z, Drehung, Größe]
  const FELL = ["#ffffff", "#ffe2c0", "#ffd0e4", "#d8f0ff", "#fff0a8"];
  function zuschauer(g, liste) {
    const netze = ["baer", "hase"].map((n) => { const l = liste.filter((q) => q[0] === n); if (!l.length) return null; const m = new T.InstancedMesh(form(n), M.matt, l.length), c = new T.Color(); l.forEach((q, i) => m.setColorAt(i, c.set(FELL[(i * 2 + (n === "hase" ? 1 : 0)) % 5]))); m.frustumCulled = false; m.receiveShadow = false; g.add(m); return [m, l]; }).filter(Boolean);
    let freude = 0; const m4 = new T.Matrix4(), po = new T.Vector3(), q4 = new T.Quaternion(), e = new T.Euler(), gr = new T.Vector3();
    return {
      jubel(v = 1) { freude = Math.max(freude, v); },
      schritt(dt, t) {
        freude = Math.max(0, freude - dt * .7); const f = Math.min(1, freude);
        for (const [m, l] of netze) {
          l.forEach(([, x, y, z, ry, s = 1], i) => {
            const ph = i * 1.9 + x * 2.3, takt = t * (5 + f * 6) + ph, hub = Math.abs(Math.sin(takt)), hoch = hub * (.03 + f * .24), st = (1 - hub) * (.03 + f * .10);
            po.set(x, y + hoch, z); q4.setFromEuler(e.set(-.04 - f * .08 * hub, ry + Math.sin(t * .7 + ph) * .14, Math.sin(takt * .5) * (.05 + f * .12))); gr.set(s * (1 + st * .8), s * (1 - st), s * (1 + st * .8)); m.setMatrixAt(i, m4.compose(po, q4, gr));
          }); m.instanceMatrix.needsUpdate = true;
        }
      },
    };
  }
  const LICHTKETTE = ["#ffd27a", "#ff9f7a", "#ffe9b0", "#ff8fb0"];

  const BAU = {
    // Einpacken: heller Morgen, Türkis und Koralle, die Figur vor dem großen Fenster auf dem Podest
    folie(p, z, g, stelle) {
      const WZ = -4.6, FE = [[0, 2.1, 3.3, 5.3], [-4.6, 2.1, 2.2, 4.6], [4.6, 2.1, 2.2, 4.6]]; waende(p.matt, WZ, "#4aa8a8", "#a8e0d0");
      LB.male("halleFolie", wandKarte((c) => {
        verlauf(c, [[0, "#2c8f98"], [3, "#46b0ae"], [7, "#7fd2c4"], [12, "#4a9fb4"]]); c.fillStyle = "rgba(255,255,255,.07)"; for (let i = 0; i < 18; i += 2) c.fillRect(-9 + i, 0, 1, 12);
        for (const [x, y, b, h] of FE) weich(c, x, y + h / 2, b * 1.25, h * .95, [255, 250, 214, .5]); weich(c, -3, 0, 2.4, 3.4, [20, 60, 110, .4]); weich(c, 3, 0, 2.4, 3.4, [20, 60, 110, .4]);
      }), WZ, WAND);
      sockel(p.matt, WZ, 1.15, "#d85a4a", "#ff9a78", "#fff0d2");
      g.add(fenster(p.matt, FE, WZ, "#f6dcb8", "#fffaea", { ...S.AUSSICHT.morgen, mitte: "#7cc4f0", horizont: "#d4f0fb", ort: [-.34, .34], heben: .05, wolken: .8 }));
      stelle("rollenregal", -2.15, 0, -3.75, .32, 1); stelle("pakete", 2.05, 0, -3.1, -.35, 1.05); stelle("rollenregal", 5.2, 0, -3.9, -.3, 1.1); stelle("kasten", -5.2, 0, -3.4, .3, 1.05); stelle("sprossen", 3.35, 0, WZ + .2, 0, 1.1, 0);
      dazu(p, "podest", { s: 1.1 }); stelle("ball", -2.5, 0, .1, .4, .8, .5, "#ffc23a"); stelle("ball", 2.55, 0, -.6, 1, .55, .4, "#ff7a6a");
      // angeschnitten im Vordergrund: Pakete, Schere und Rollen
      stelle("pakete", 1.12, 0, 2.15, -.7, .55); for (const [x, zz, ry, f] of [[-1.05, 2.05, .35, "#ff8a6a"], [-1.2, 2.4, .2, "#ffd050"], [-1.12, 2.22, .28, "#6ac8f0"]]) dazu(p, rzyl(.12, .12, .85, .02, 16), { x, y: f === "#6ac8f0" ? .32 : .12, z: zz, rz: Math.PI / 2, ry, farbe: f }); dazu(p, "schere", { x: .72, y: .03, z: 2.75, rx: -Math.PI / 2, ry: -.5, s: .5 });
      wimpel(z, [-6, 6.6, -3.6], [-.2, 7.3, -3.6], .5, ["#ff7a6a", "#ffd050", "#fff6e0", "#3fb8b0"], 13); wimpel(z, [-.2, 7.3, -3.6], [6, 6.6, -3.6], .5, ["#ff7a6a", "#ffd050", "#fff6e0", "#3fb8b0"], 13);
      g.add(boden("#fff0dc", WZ, bodenKarte("#a9b4c8", (c) => {
        fensterLicht(c, -.6, -3.6, 3.6, 8.6, 1.5, [255, 244, 214], .85); fensterLicht(c, 4.1, -3.4, 2.4, 7.5, 1.3, [255, 244, 214], .7); fensterLicht(c, -5.1, -3.4, 2.4, 7.5, 1.3, [255, 244, 214], .7);
        for (const r of [2.35, 2.62]) linie(c, "rgba(60,170,190,.6)", .085, (q) => q.ellipse(0, 0, r, r, 0, 0, 7)); linie(c, "rgba(240,96,80,.6)", .1, (q) => { q.moveTo(-9, 4.6); q.lineTo(9, 4.6); });
        weich(c, .25, .15, 1.9, 1.8, [40, 50, 120, .62]); stelle.schatten(c);
      }), FE.map((f) => [f[0], f[1], f[2], f[3]]), "#dff2ff"));
      g.add(S.strahl([[-1.1, 7.2, -4.3, .55, -.6, .1, 2.2, .95], [0, 7.6, -4.3, .5, .9, .1, 2.6, .95], [1.1, 7.2, -4.3, .55, 2.3, .1, 2.2, .95], [-4.6, 6.6, -4.3, .7, -2.6, .1, 2, 1.2]], "#fff0cc", .36));
      g.add(S.schweben(40, 5, 6, 5, "#fff2cf", .034, .6)); return { zuschauer: [["baer", 1.86, 1.2, -3.05, -.35, .8], ["hase", -2.5, 2.57, -3.6, .3, .75], ["baer", -1.85, 2.57, -3.7, .2, .75], ["hase", -5.2, 1.2, -3.4, .4, .9]] };
    },
    // Kissenschlacht: Abendsonne, Pflaume und Gold, gepolsterte Kampfmatte bis in den Vordergrund, Publikum auf den Bänken
    duell(p, z, g, stelle) {
      const WZ = -5.6, FE = [[2.9, 2.5, 1.9, 4.7], [6.2, 2.5, 1.9, 4.7], [-.4, 2.5, 1.9, 4.7], [-3.7, 2.5, 1.9, 4.7]]; waende(p.matt, WZ, "#264a84", "#3a78a8");
      LB.male("halleDuell", wandKarte((c) => {
        verlauf(c, [[0, "#1d4a86"], [3, "#256a9c"], [7, "#3a86ac"], [12, "#23508c"]]);
        for (const [x, y, b, h] of FE) weich(c, x, y + h / 2, b * 1.5, h * .85, [255, 196, 120, .5]); c.fillStyle = "rgba(160,230,240,.08)"; for (let i = 0; i < 6; i++) c.fillRect(-9 + i * 3.3 + .1, 0, .5, 12);
      }), WZ, WAND);
      sockel(p.matt, WZ, 1.35, "#1c5a92", "#3a8cc4", "#ffd890");
      g.add(fenster(p.matt, FE, WZ, "#ffcf94", "#ffe9c0", { ...S.AUSSICHT.abend, ort: [.42, .2], heben: .1 })); 
      for (const x of [1.35, 3.85, 6.4, -1.3, -4]) stelle("bank", x, 0, -4.3, 0, 1.02, .5);
      stelle("kissenberg", 3.5, .12, -1.7, .4, 1.15, .9); stelle("kissenberg", -3.5, .12, -1.9, 1.4, 1.1, .9); stelle("matten", 5.6, 0, -2.2, -.4, 1.05); stelle("kasten", -5.3, 0, -2.7, .4, 1.1); stelle("kletterwand", 8.2, 0, WZ + .5, -.3, 1, .3); stelle("mattenrolle", 7.3, 0, -3.4, -.3, 1.1);
      // Kampfmatte aus dicken Polstern: zwei Blautöne, Rand in Koralle
      for (let i = -4; i <= 4; i++) for (let j = -2; j <= 4; j++) { const rand = Math.abs(i) === 4 || j === -2 || j === 4, f = rand ? ["#e8603c", "#ff9a62"] : (i + j) & 1 ? ["#1f6fa8", "#3a9ccc"] : ["#2a86bc", "#58b8dc"]; p.glanz.add(rbox(1.235, .12, 1.235, .05, 1), f[0], { x: i * 1.24, y: .06, z: j * 1.24, oben: f[1], ao: .3 }); }
      p.glanz.add(new T.RingGeometry(1.92, 2.1, 56).rotateX(-Math.PI / 2), "#ffe2a8", { y: .1225, ao: 0, art: 3 }); p.glanz.add(S.sternForm(.62, .5, .02).rotateX(-Math.PI / 2), "#ffc94a", { y: .122, ao: 0, art: 3 });
      wimpel(z, [-4.6, 6.4, -2.4], [1.6, 6.9, -2.8], .7, ["#ffb93e", "#ff6a5c", "#5ac8e8", "#ff8ac0"], 13); wimpel(z, [1.6, 6.9, -2.8], [7.4, 6.2, -2.4], .7, ["#ffb93e", "#ff6a5c", "#5ac8e8", "#ff8ac0"], 13);
      const li = []; for (let i = 0; i <= 30; i++) { const t = i / 30, u = (t * 3) % 1; li.push([-5 + t * 13, 5.5 - Math.sin(u * Math.PI) * .55, -3.4]); } g.add(S.lichter(li, LICHTKETTE, .06));
      g.add(boden("#f0c098", WZ, bodenKarte("#8d86c0", (c) => { for (const f of FE) fensterLicht(c, f[0] - .3, -4.6, 2, 9, -2.8, [255, 196, 120], .9); weich(c, 0, 1.3, 7, 5.6, [30, 20, 90, .5]); stelle.schatten(c); }), FE.slice(0, 3).map((f) => [f[0], f[1], f[2], f[3]]), "#ffb070"));
      g.add(S.strahl([[2.9, 6.9, -5.3, .7, .9, .1, 2.6, 1.2], [6.2, 6.9, -5.3, .7, 4.2, .1, 2.4, 1.2], [-.4, 6.9, -5.3, .7, -2.4, .1, 2.6, 1.2]], "#ffc684", .5));
      g.add(S.schweben(46, 9, 6, 7, "#ffcf94", .036, .7));
      const r = []; [[.55, "baer"], [1.25, "hase"], [2, "baer"], [3.1, "hase"], [3.8, "baer"], [4.5, "hase"], [6, "baer"], [-.9, "baer"], [-3.7, "hase"]].forEach(([x, a], i) => r.push([a, x, .56, -4.28, -.25 + Math.sin(i * 2) * .2, .98])); return { zuschauer: r, seile: [[-2.15, 7.2, -2.9], [4.9, 7.2, -1.4]] };
    },
    // Burgen-Katapult: Mittag, gemalte Landschaft hinter der Burg, Wiesenmatte mit Burggraben, Kletterwände als Rahmen
    burg(p, z, g, stelle) {
      const WZ = -5.6, FE = [[-2.1, 7, 1.7, 2.5], [0, 7, 1.7, 2.5], [2.1, 7, 1.7, 2.5], [-4.6, 7, 1.7, 2.5], [4.6, 7, 1.7, 2.5]]; waende(p.matt, WZ, "#7ab8e8", "#c8e8fa");
      LB.male("halleBurg", wandKarte((c) => {
        verlauf(c, [[0, "#8fd0ee"], [3, "#a4dcf4"], [6, "#7cc2ee"], [12, "#4a94d8"]]); c.save();
        const wolke = (x, y, s) => { for (const [f, d] of [["rgba(120,170,220,.55)", -.1], ["#ffffff", 0]]) { c.fillStyle = f; for (const [a, b, r] of [[0, 0, .5], [.55, -.08, .38], [-.58, -.1, .36], [.25, .3, .38], [-.25, .22, .36], [.95, -.18, .22]]) { c.beginPath(); c.arc(x + a * s, y + b * s + d * s, r * s, 0, 7); c.fill(); } } };
        wolke(-3.1, 5.5, .95); wolke(3.2, 5.0, 1.05); wolke(-6.6, 4.6, 1); wolke(6.9, 5.8, .9); wolke(.4, 6.1, .6);
        const huegel = (y, h, w, ph, f0, f1) => { const v = c.createLinearGradient(0, y + h, 0, 0); v.addColorStop(0, f0); v.addColorStop(1, f1); c.fillStyle = v; c.beginPath(); c.moveTo(-9, 0); for (let x = -9; x <= 9; x += .25) c.lineTo(x, y + Math.sin(x * w + ph) * h); c.lineTo(9, 0); c.fill(); };
        huegel(3.3, .45, .8, 1, "#9ad8d0", "#7cc4c4"); huegel(2.6, .5, .7, 3.2, "#a4dc9c", "#7cc890"); huegel(1.9, .35, .95, .4, "#c0e88a", "#86cc74");
        for (const x of [-7.4, -3.6, 3.4, 7.2]) for (const [a, b, r] of [[0, 2.7, .4], [.3, 2.45, .3], [-.3, 2.45, .3]]) { c.fillStyle = "#6cbc84"; c.beginPath(); c.arc(x + a, b, r, 0, 7); c.fill(); }
        c.restore(); for (const [x, y, b, h] of FE) weich(c, x, y, b * 1.1, h, [255, 252, 226, .55]);
      }), WZ, WAND);
      sockel(p.matt, WZ, .95, "#e8a03c", "#ffd078", "#fffaf0");
      g.add(fenster(p.matt, FE, WZ, "#f2f4ff", "#ffffff", { ...S.AUSSICHT.tag, oben: "#2a86e0", mitte: "#5ab0f4", horizont: "#8ccffa", sonne: "#fff2c8", ort: [.9, .5], heben: -.12, wolken: .7 }));
      for (const s of [-1, 1]) { stelle("kletterwand", s * 3.75, 0, WZ + .5, -s * .28, 1.06, .3); stelle("kletterwand", s * 7, 0, WZ + .5, -s * .1, 1.06, .3); stelle("kasten", s * 2.95, 0, -4.75, -s * .15, .92); stelle("mattenrolle", s * 5.4, 0, -3.6, s * .4, 1); }
      stelle("bank", 0, 0, -4.9, 0, .95, .4);
      // Matte: Wiese mit Weg und Burggraben
      p.glanz.add(rbox(7.6, .12, 3.3, .055, 2), "#1f8f6a", { y: .06, oben: "#48c088", ao: .35 });
      p.glanz.add(new T.PlaneGeometry(7.36, 3.06, 60, 30).rotateX(-Math.PI / 2), "#6fd07a", { y: .1225, ao: 0, art: 3, fn(f, o) {
        const r = Math.hypot(o.x / 3.3, o.z / 1.28), weg = Math.abs(o.x + Math.sin(o.z * 1.6) * .16) < .55 && o.z > .55; f.set("#5cc06c").lerp(fa.set("#96dc74"), .5 + .5 * Math.sin(o.x * 2.1) * Math.cos(o.z * 2.7));
        if (r > .84 && r < 1.02) f.set("#4ab4f0").lerp(fa.set("#c8f0ff"), r > .985 || r < .87 ? .75 : 0); if (weg) f.set("#ffdf9c").lerp(fa.set("#e8b468"), Math.abs(Math.abs(o.x + Math.sin(o.z * 1.6) * .16) - .5) < .07 ? .8 : 0); f.multiplyScalar(1 - .3 * Math.exp(-o.z * o.z * 5) * (Math.abs(o.x) < 2.7 ? 1 : 0)); } });
      // Läufer von der Schleuder zur Burg: kühler Streifen im warmen Holz, führt den Blick
      { const l = new T.PlaneGeometry(1, 1, 8, 30).rotateX(-Math.PI / 2), q = l.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) * 2, t = q.getZ(i) + .5, zz = 1.75 + t * 8.4; q.setXYZ(i, u * (.62 + .1 * t) + Math.sin(t * 5.2) * .22 * (1 - t), .012, zz); l.attributes.uv.setXY(i, u, t); }
        const uv = l.attributes.uv; let k = 0; p.matt.add(l, "#3f8fe0", { ao: 0, art: 3, fn(f) { const u = Math.abs(uv.getX(k)), t = uv.getY(k); k++; f.set(u > .95 ? "#ffe2a0" : u > .6 ? "#2f6fd0" : "#58a8f0").multiplyScalar(1 - .35 * Math.exp(-((t - .79) ** 2) * 90)); } }); }
      wimpel(z, [-6.4, 6.95, -4.9], [0, 7.0, -4.9], .4, ["#ff6a5c", "#ffd050", "#4a8cf0", "#ffffff"], 15); wimpel(z, [0, 7.0, -4.9], [6.4, 6.95, -4.9], .4, ["#ff6a5c", "#ffd050", "#4a8cf0", "#ffffff"], 15);
      g.add(boden("#f6e6dc", WZ, bodenKarte("#b4b6c8", (c) => {
        for (const x of [-4.4, -2, .3, 2.6, 5]) fensterLicht(c, x - 1, -1.5, 1.9, 9.5, 2.2, [255, 250, 226], .62);
        const weg = (q) => { q.moveTo(0, 1.4); q.bezierCurveTo(.5, 3.4, -.5, 5, 0, 9.4); }; linie(c, "rgba(232,132,80,.55)", 1.36, weg); linie(c, "rgba(255,226,160,.85)", 1.16, weg);
        for (const [x, f] of [[-4.4, "rgba(60,110,230,.62)"], [4.4, "rgba(60,110,230,.62)"]]) linie(c, f, .11, (q) => { q.moveTo(x, -4); q.lineTo(x, 15); }); linie(c, "rgba(236,72,72,.62)", .11, (q) => q.ellipse(0, 5.2, 2.5, 1.9, 0, 0, 7)); linie(c, "rgba(60,110,230,.62)", .11, (q) => { q.moveTo(-9, 5.2); q.lineTo(-2.5, 5.2); q.moveTo(2.5, 5.2); q.lineTo(9, 5.2); });
        weich(c, .2, .3, 4.4, 2.5, [50, 50, 120, .62]); weich(c, .15, 8.35, .8, .7, [50, 40, 110, .55]); stelle.schatten(c);
      }), FE.slice(0, 3), "#e8f4ff"));
      g.add(S.strahl([[-2.1, 9, -5.2, .7, -.4, .1, 2.8, 1.1], [0, 9, -5.2, .7, 1.8, .1, 2.8, 1.1], [2.1, 9, -5.2, .7, 4, .1, 2.8, 1.1], [-4.6, 9, -5.2, .7, -2.8, .1, 2.8, 1.1]], "#fff6dc", .13));
      g.add(S.schweben(34, 8, 6, 8, "#fff6dc", .035, .5));
      const r = []; for (const s of [-1, 1]) { r.push([s < 0 ? "baer" : "hase", s * 2.72, 1.08, -4.7, -s * .2, 1.1], [s < 0 ? "hase" : "baer", s * 3.3, 1.08, -4.75, -s * .3, 1.02]); } for (const [i, x] of [-.75, 0, .75].entries()) r.push([i % 2 ? "baer" : "hase", x, .53, -4.85, 0, 1]); return { zuschauer: r, seile: [[-3.05, 7.6, -2.2], [3.05, 7.6, -2.2]] };
    },
  };

  const VORLAGE = {};
  // art: folie, duell, burg. opt: { weihnachten, weihnachtsbaum }. Ergebnis: Gruppe, userData.halle = { jubel(stärke), schritt(dt, t) }
  function raum(art, opt = {}) {
    const g = new T.Group();
    if (VORLAGE[art]) return VORLAGE[art];
    const neu = () => ({ matt: new Bau(), glanz: new Bau() }), p = neu(), z = new Bau(), schatten = [], GRENZE = { folie: [-3, 3], duell: [-3, 5], burg: [-4.6, 4.6] }[art], seite = [neu(), neu()];   // was seitlich steht, bekommt eigene Netze: im Hochformat fallen sie ganz weg
    // Gerät hinstellen und seinen Kontaktschatten merken
    const stelle = (name, x, y, zz, ry = 0, s = 1, tief = .6, farbe = null, mehr = {}) => { dazu(x < GRENZE[0] ? seite[0] : x > GRENZE[1] ? seite[1] : p, name, { x, y, z: zz, ry, s, farbe, ...mehr }); if (tief) { const b = teil(name).boundingBox || (teil(name).computeBoundingBox(), teil(name).boundingBox); schatten.push([x, zz, (b.max.x - b.min.x) / 2 * s + .3, (b.max.z - b.min.z) / 2 * s + .3, tief, -ry]); } };
    stelle.schatten = (c) => { for (const [x, zz, rx, rz, a, w] of schatten) weich(c, x + .08, zz + .1, rx * 1.15, rz * 1.25, [44, 36, 110, a], w); };
    const e = BAU[art](p, z, g, stelle), seile = [];
    const n1 = p.matt.netz(M.matt, false), n2 = p.glanz.netz(M.glanz, false), n3 = z.netz(M.zwei, false); g.add(n1, n2, n3);
    for (const q of seite) for (const [b, m] of [[q.matt, M.matt], [q.glanz, M.glanz]]) if (b.p.length) g.add(b.netz(m, false));
    if (e.seile) { const f = form("seil"); for (const [x, y, q] of e.seile) { const m = new T.Mesh(f, M.matt); m.position.set(x, y, q); g.add(m); seile.push(m); } }
    const leute = zuschauer(g, e.zuschauer); let schwung = 0;
    if (opt.weihnachten) { const li = []; for (let i = 0; i < 40; i++) li.push([-8 + i * .42, 1.9 - Math.abs(Math.sin(i * .33)) * .3, -4.3]); g.add(S.lichter(li, undefined, .05)); for (const x of [-6.4, 6.4]) { const b = opt.weihnachtsbaum(); b.position.set(x, 0, -3); g.add(b); } }
    g.userData.halle = {
      jubel(v = 1) { leute.jubel(v); schwung = Math.max(schwung, v); },
      schritt(dt, t) { leute.schritt(dt, t); schwung = Math.max(0, schwung - dt * .4); seile.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.5 + i * 2) * (.025 + schwung * .05); m.rotation.x = Math.sin(t * 1.15 + i) * .02; }); },
    };
    return VORLAGE[art] = g;
  }

  // ---------- Frischhaltefolie: klar in der Mitte, spiegelnd am Rand, geknittert, mit wandernden Lichtern ----------
  const FU = { zeit: STIL.U.sZeit, rau: { value: S.RAUSCH }, uWelle: { value: new T.Vector2(-9, 0) }, uDicht: { value: 0 } };
  const folie = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: FU,
    vertexShader: "varying vec2 vUv; varying vec3 vN, vP; void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }",
    fragmentShader: `varying vec2 vUv; varying vec3 vN, vP; uniform sampler2D rau; uniform float zeit, uDicht; uniform vec2 uWelle;
      void main() {
        vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N;
        vec2 u = vec2(vUv.x * 2. + vP.y * .16, vP.y * .55); float a = texture2D(rau, u * vec2(2., .8)).a, b = texture2D(rau, u.yx * vec2(1.7, 3.1) + .3).a, k = texture2D(rau, u * vec2(6., 2.)).a;
        N = normalize(N + vec3(a - .5, (b - .5) * 1.5, k - .5) * .85); float nv = max(dot(N, V), 0.), fr = pow(1. - nv, 2.5); vec3 R = reflect(-V, N);
        float q = R.x + .25 * sin(zeit * .5), l1 = smoothstep(.13, .02, abs(q + .42)), l2 = smoothstep(.06, .0, abs(q - .5)), l3 = smoothstep(.62, .9, R.y);
        float falte = smoothstep(.07, .0, abs(k - .5)) * .5, saum = smoothstep(.16, .0, min(vUv.y, 1. - vUv.y)) * .4;
        float welle = uWelle.y * exp(-pow((vP.y - uWelle.x) * 3.2, 2.)), spitz = l1 * .85 + l2 * .55 + l3 * .6;
        vec3 bunt = .5 + .5 * cos(6.283 * (fr * .9 + a * .7 + vec3(0., .33, .67)));
        vec3 c = mix(vec3(.62, .86, 1.), bunt, .22 + .35 * fr); c = mix(c, vec3(1.), min(1., spitz + saum * .3 + falte * .4)) * (1. + spitz * .7 + welle * 1.3);
        gl_FragColor = vec4(c, clamp(.07 + uDicht * .05 + fr * .42 + spitz * .62 + falte * .16 + saum * .2 + welle * .45, 0., .92));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  folie.uniforms = FU;                                      // Uniforms bleiben von außen erreichbar

  // ---------- Kissen, Stuhl, Rolle ----------
  // farbe: hell-blau und rosa sind die beiden Kampfkissen. Liegt flach (dünn in y) wie die alten, damit die Haltung in lauf.js passt
  const kissen = (farbe) => { const m = netz(farbe === "#ffc1d9" ? "kissenB" : "kissenA", M.matt, { rx: Math.PI / 2 }); return new T.Group().add(m); };
  const stuhl = () => new T.Group().add(netz("stuhl"));
  function rolle() {
    const g = new T.Group(); g.add(netz("rolle")); const f = new T.Mesh(rzyl(.2, .2, .82, .03, 24), M.glanz); { const n = f.geometry.attributes.position.count, c = new Float32Array(n * 3), q = new T.Color("#a8dcf4"); for (let i = 0; i < n; i++) { const y = f.geometry.attributes.position.getY(i); q.set(Math.floor((y + .42) * 14) % 2 ? "#9ed6f2" : "#d6f2ff"); c.set([q.r, q.g, q.b], i * 3); } f.geometry.setAttribute("color", new T.BufferAttribute(c, 3)); f.geometry.setAttribute("art", new T.BufferAttribute(new Float32Array(n), 1)); }
    f.castShadow = true; g.add(f); g.userData.wickel = f;    // wird dünner, je mehr Folie verbraucht ist
    const b = new Bau(); for (const y of [-.24, 0, .24]) b.add(rzyl(.19, .19, .16, .03, 22), "#e8455f", { y, oben: "#ff8a8f", ao: .1 }); g.userData.band = b.netz(M.glanz); g.userData.band.visible = false; g.add(g.userData.band); return g;   // Geschenkband für das zweite Ziel
  }

  // ---------- Federn: fliegen aus den Kissen, schaukeln zu Boden und bleiben liegen ----------
  function federn(anzahl = 70, grund = .13) {
    const m = new T.InstancedMesh(form("feder", { s: 1.15 }), M.zwei, anzahl), Q = [], m4 = new T.Matrix4(), q4 = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), weiss = new T.Color("#ffffff"); let nr = 0; m.frustumCulled = false; m.castShadow = false;
    for (let i = 0; i < anzahl; i++) { m.setColorAt(i, weiss); m.setMatrixAt(i, m4.makeScale(0, 0, 0)); }
    return {
      netz: m, leeren() { Q.length = 0; nr = 0; for (let i = 0; i < anzahl; i++) m.setMatrixAt(i, m4.makeScale(0, 0, 0)); m.instanceMatrix.needsUpdate = true; },
      stoss(ort, zahl, richtung = 0, farbe = "#ffffff") {
        for (let i = 0; i < zahl; i++) { const k = nr++ % anzahl, w = Math.random() * 6.28, r = .6 + Math.random() * 1.7; Q[k] = { p: new T.Vector3().copy(ort), v: new T.Vector3(Math.cos(w) * r + richtung * (1 + Math.random() * 1.5), 1.4 + Math.random() * 2.6, Math.sin(w) * r * .8), a: Math.random() * 6.28, b: Math.random() * 6.28, t: 0, s: .75 + Math.random() * .6, liegt: false }; m.setColorAt(k, weiss.set(farbe)); }
        m.instanceColor.needsUpdate = true;
      },
      schritt(dt) {
        let neu = false;
        Q.forEach((f, k) => {
          if (f.liegt) return; neu = true; f.t += dt; const br = Math.exp(-dt * 2.6); f.v.x *= br; f.v.z *= br; f.v.y += (-.62 - f.v.y) * Math.min(1, dt * 2.4); const sch = Math.min(1, f.t * .8);
          f.p.addScaledVector(f.v, dt); f.p.x += Math.sin(f.t * 2.6 + f.b) * .5 * sch * dt; f.p.z += Math.cos(f.t * 2.1 + f.b) * .3 * sch * dt; f.a += dt * (1.6 - sch);
          if (f.p.y <= grund) { f.p.y = grund + .004 * (k % 5); f.liegt = true; }
          const l = f.liegt ? 0 : 1; q4.setFromEuler(e.set(-Math.PI / 2 + l * (Math.sin(f.t * 2.6 + f.b) * .6), f.a, l * Math.cos(f.t * 2.6 + f.b) * .7, "YXZ")); m.setMatrixAt(k, m4.compose(f.p, q4, s.setScalar(f.s * Math.min(1, f.t * 9 + .2))));
        });
        if (neu) m.instanceMatrix.needsUpdate = true;
      },
    };
  }
  return H = { raum, folie, folieWerte: FU, kissen, stuhl, rolle, federn, klotz, netz, form, dazu, vorhanden: !!MO.kasten };
}

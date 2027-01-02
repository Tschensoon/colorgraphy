// Abenteuer: der Kita-Garten als kleine Insel über den Wolken. Karte und zugleich Schauplatz der Filmszenen (lauf-abenteuer.js).
// Modelle aus modelle/abenteuer.bin (studio/quellen/17/abenteuer.py), Boden als gemalte Leinwand, Wasser und Wolken aus zwei kleinen Shadern.
//   const I = insel(T, W, M, { handy, F });   I.gruppe, I.hoehe(x, z), I.gehen(x, z) (mit Brücke), I.stand([Bits je Strecke], [offen je Strecke], sofort), I.schritt(dt, t, film)
export const ORTE = [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.3, -5.6], [1.5, -9.2]], START = [0, 12.4], BAD = [3.1, -11.6];
const GARTEN = [ORTE, START, BAD];

// plan (Welten 2 bis 8, Aufbau in studio/ab-AUFTRAG.md): ersetzt Lage, Farben und Pflanzplan des Gartens
export function insel(T, W, M, { handy, F, plan = null }) {
  const P = plan || {}, ORTE = P.orte || GARTEN[0], START = P.start || GARTEN[1], BAD = P.bad || GARTEN[2], FB = { grund: "#55a83f", flecken: ["#8ccc3e", "#3fa04c", "#a4d84a", "#4eae48"], huegel: "#c0e452", halme: ["rgba(190,232,86,.42)", "rgba(24,116,70,.34)", "rgba(140,206,60,.4)", "rgba(232,244,130,.3)"], weg: ["#1e6e4a", "#9a6238", "#dca466", "#f3cd8c", "#ffe6b0"], platten: ["#ecc08a", "#e4b48c", "#f6d8a4", "#dcb4a0"], bach: ["#1f7a50", "#b98a58", "#e8c88e", "#7a8a8a"], blueten: ["#fffaf0", "#ffe05a", "#ff9ac0", "#ffffff"], mitte: "#ffb52e", schatten: "#3a7a78", ...P.boden };
  const { sin, cos, PI, min, max, hypot, abs, floor, atan2, exp } = Math, SO = W.sonder, U = W.stil.U, B = new T.Group(), fest = !plan && !!W.weihnachten;
  // Farben der Welt stehen in uF statt im Text: so teilen sich alle Inseln dieselben Shader. farben("vec3( … )" je Farbe, eigene Farben) gibt { text, uF }
  const farben = (text, fest, eigen) => ({ text: "uniform vec3 uF[" + fest.length + "];\n" + fest.reduce((a, f, i) => a.split(f).join(`uF[${i}]`), text), uF: { value: fest.map((f, i) => { if (eigen && eigen[i]) { const c = new T.Color(eigen[i]); return new T.Vector3(...[c.r, c.g, c.b].map((q) => +q.toFixed(3))); } return new T.Vector3(...f.slice(5, -1).split(",").map(Number)); }) } });
  const S_wasser = (text) => { const f = farben(text, ["vec3( .05, .40, .68 )", "vec3( .24, .78, .90 )", "vec3( .52, .92, .90 )"], P.wasser); return { fragmentShader: f.text, uniforms: { zeit: U.sZeit, uF: f.uF } }; };
  const S_meer = (text) => { const f = farben(text, ["vec3( .20, .44, .80 )", "vec3( .60, .72, .93 )", "vec3( .98, .93, .90 )", "vec3( .93, .86, .80 )"], P.meer); return { fragmentShader: f.text, uniforms: { zeit: U.sZeit, uF: f.uF } }; };
  const S_bausch = (text) => { const f = farben(text, ["vec3( .33, .36, .74 )", "vec3( .66, .62, .90 )", "vec3( .98, .90, .84 )", "vec3( .56, .54, .88 )", "vec3( 1.06, .97, .86 )"], P.bausch); return { fragmentShader: f.text, uniforms: { uF: f.uF } }; };
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), C = new T.Color(), C2 = new T.Color(), weich = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  let saat = 7; const z01 = () => (saat = saat * 16807 % 2147483647) / 2147483647;

  const leer = () => { const g = new T.BufferGeometry(); for (const [n, z] of [["position", 3], ["normal", 3], ["color", 3], ["art", 4]]) g.setAttribute(n, new T.Float32BufferAttribute(3 * z, z)); g.setIndex([0, 1, 2]); return g; };   // falls die Modelle nicht geladen werden konnten

  // ---------- Lage: Weg, Bach, Umriss, Höhe ----------
  const kurve = (p, n) => new T.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), false, "catmullrom", .5).getPoints(n), WEG = kurve([START, ...ORTE], 140), HINAUS = kurve([ORTE[5], ...(P.hinaus || [[.2, -12], [-.5, -14.6], [-.2, -17.6]])], 24);
  const BACH = P.bach === null ? [] : kurve(P.bach || [[-7.4, -4.6], [-5.8, -2.9], [-3.4, -1.9], [-1.2, -1], [.9, .8], [3.2, 1.7], [6, 1.2], [9.6, 2.2]], 60), bachLang = [0]; for (let i = 1; i < BACH.length; i++) bachLang.push(bachLang[i - 1] + BACH[i].distanceTo(BACH[i - 1]));
  const nah = (p, x, z, s = 1) => { let d = 9801, k = 0; for (let i = 0; i < p.length; i += s) { const a = p[i].x - x, b = p[i].z - z, q = a * a + b * b; if (q < d) { d = q; k = i; } } return [d < 9801 ? hypot(p[k].x - x, p[k].z - z) : 99, k]; };
  const wegAn = (x, z) => min(nah(WEG, x, z, 2)[0] - .62, nah(HINAUS, x, z)[0] - .5, hypot(x - START[0], (z - 14.4) * .9) - 3.6, hypot(x - BAD[0], z - BAD[1]) - 2.1);
  // Brücke: dort, wo Weg und Bach sich treffen
  const BR = (() => { let b = [9]; WEG.forEach((p, i) => { const [d] = nah(BACH, p.x, p.z); if (d < b[0]) b = [d, i]; }); if (b[1] === undefined) return { x: 99, z: 99, tx: 0, tz: 1 }; const i = b[1], p = WEG[i], a = WEG[i - 5], c = WEG[i + 5], l = hypot(c.x - a.x, c.z - a.z); return { x: p.x, z: p.z, tx: (c.x - a.x) / l, tz: (c.z - a.z) / l }; })();
  const wasserY = (k) => { const s = bachLang[k]; return s < 3 ? 1.35 * (1 - weich(.7, 2.6, s)) - .16 : -.16; };
  const MITTE = 2.1, umriss = (w) => { const s = abs(sin(w)) / 8.7, c = abs(cos(w)) / 19.6; return (s ** 2.7 + c ** 2.7) ** (-1 / 2.7) * (1 + .028 * sin(w * 5 + 1) + .02 * sin(w * 9 + 2) + .012 * sin(w * 17)); };
  const innen = (x, z) => hypot(x, z - MITTE) / umriss(atan2(x, z - MITTE));
  const HUEGEL = P.huegel || [[-5.6, -14, 4.4, 1.5], [7.4, 7.4, 3.4, .9], [-7.6, 6.6, 3.6, 1.1], [7.6, -5.8, 3.6, 1.5], [-7.7, -5, 2.6, 1.9], [7, -15.4, 3.2, 1.3], [-6.6, -.2, 2, .5], [6.4, 2.9, 1.8, .4], [-7, 13.5, 3, .7], [7.4, 14.5, 3, .7]];
  function hoehe(x, z) {
    let h = 0; for (const [a, b, r, g] of HUEGEL) { const d = hypot(x - a, z - b) / r; if (d < 1) h += g * (1 - d * d) ** 2 * 1.25; }
    h += (.1 + .1 * sin(x * .9 + z * .5) * sin(z * .7)); h *= weich(.15, 2.3, wegAn(x, z)); const [d, k] = nah(BACH, x, z); if (d < 1.5) h += (wasserY(k) - .22 - h) * weich(1.25, .38, d); return h;
  }
  const gehen = (x, z) => { const s = (x - BR.x) * BR.tx + (z - BR.z) * BR.tz; return abs(s) < 1.7 && hypot(x - BR.x, z - BR.z) < 1.9 ? .5 * cos(s / 1.75 * PI / 2) + .02 : 0; };

  // ---------- Pflanzplan ----------
  const dinge = [], setze = (n, x, z, s = 1, ry = 0, o = {}) => dinge.push({ n, x, z, s, ry, y: o.y ?? hoehe(x, z) - (o.tief || 0), r: o.r, rx: o.rx || 0 }), wegBei = (i, v) => { const [, k] = nah(WEG, ORTE[i][0], ORTE[i][1]), j = min(WEG.length - 4, k + v), p = WEG[j], n = WEG[j + 3]; return [p.x, p.z, atan2(n.x - p.x, n.z - p.z)]; };
  if (plan) plan.pflanzen({ setze, wegBei, umriss, innen, nah, wegAn, z01, hoehe, BACH, WEG, BR, MITTE, START, BAD, ORTE, dinge, handy });
  else {
  setze("haus", -5.3, -13.2, 1.02, .42, { r: 3 }); setze("tor", -3.1, 6.7, .84, .12, { y: 0, r: 0 }); setze("mast", 4.7, 3.7 + .5, .8, .3, { r: 1.2 }); setze("stall", -5, 1.2, .92, .62, { r: 1.2 });
  setze("sprenger", 4.1, -2.9, .92, -.2, { r: .8 }); { const [x, z, w] = wegBei(4, 8); setze("boxen", x, z, .84, w + PI, { y: 0, r: 0 }); } setze("becken", BAD[0], BAD[1], 1, 0, { y: 0, r: 2.3 }); setze("burg", BAD[0] + .1, BAD[1] - 3, 1.08, 0, { y: -.05, r: 2 });
  setze("bruecke", BR.x, BR.z, .97, atan2(-BR.tz, BR.tx), { y: 0, r: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0, r: 0 }); setze("tisch", 0, 14.2, 1, 0, { y: 0, r: 1.5 });
  for (const [n, x, z, s, r = 0] of [["baum", -6.3, 9.8, 1.1], ["bluetenbaum", 6.4, 9.4, 1.15, 2], ["goldbaum", -7, 5, 1.1, 1], ["bluetenbaum", -5.9, -2.6 - 5, 1.05, 4], ["baum", 6.9, -.6, 1.05, 3], ["goldbaum", 6.6, -7.6, 1.2, 2], ["baum", 7.3, -4.4, 1.1, 5], ["baum", -2.3, -13.9, 1.05, 1], ["bluetenbaum", 6.6, -13.4, 1.15, 1], ["goldbaum", -7.6, -10.5, 1.2, 4], ["baum", -7.9, -12.8, 1.2, 2], ["baum", 7.7, 12.9, 1.3, 1], ["goldbaum", -7.5, 13.6, 1.2, 2], ["bluetenbaum", -7.8, .9, .95, 1], ["baum", 7.9, 5.4, 1, 2], ["bluetenbaum", -5.5, 18.6, 1.2, 3], ["baum", 5.6, 18.8, 1.2, 4]]) setze(n, x, z, s, r, { tief: .06, r: 1.1 * s });
  for (let i = 0; i < 40; i++) { const w = i / 40 * PI * 2 + .05, r = umriss(w) * (.93 + .03 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || nah(BACH, x, z)[0] < 1.1 || (z > 17 && abs(x) < 5)) continue; setze(i % 5 === 2 ? "fels" : i % 3 ? "busch" : "bluetenbusch", x, z, .85 + .35 * z01(), i * 1.9, { tief: .1, r: .9 }); }
  for (const [n, x, z, s] of [["bluetenbusch", -3.9, 3.9, .7], ["busch", 4.6, 6.6, .8], ["bluetenbusch", 4.9, -5, .8], ["busch", -4.6, -7.4, .8], ["fels", -4.7, -3.9, .8], ["fels", -2.6, -2.7, .5], ["fels", 1.8, 2.2, .45], ["fels", 5.4, 2.1, .6], ["bluetenbusch", -3.4, -9.8, .75], ["busch", -.9, 4.9, .6], ["bluetenbusch", .4, -5.2, .6], ["fels", -5.4, -5.4, 1], ["busch", -6.4, -3.7, .9], ["busch", .9, -12.6, .6]]) setze(n, x, z, s, x * 2, { tief: .06, r: .8 * s });
  for (const [x, z, r] of [[-.2, 9.4, 1.2], [.5, 6, 2.4], [-.9, 3.2, 3.6], [-1.5, -3.4, 0], [1.3, -4.6, 3], [-.6, -8.3, 1], [-1.3, -13.4, 0]]) { const w = wegAn(x, z); setze("laterne", x, z, .85, r, { r: w < 0 ? .2 : .3 }); }
  for (let i = 0; i < (handy ? 26 : 34); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13; z = -13 + z01() * 25; } while (v++ < 30 && (wegAn(x, z) < .25 || nah(BACH, x, z)[0] < 1 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .35))); setze("blumen", x, z, .8 + z01() * .5, z01() * 6, { r: .35 }); }
  }

  // ---------- Ein Netz aus allen festen Modellen ----------
  function sammeln(liste, zusatz) {
    let n = 0, m = 0; for (const d of liste) { const g = M[d.n]; if (!g) continue; n += g.attributes.position.count; m += g.index.count; } if (zusatz) { n += zusatz.p.length / 3; m += zusatz.i.length; }
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Float32Array(n * 3), A = new Float32Array(n * 4), I = new Uint32Array(m), mm = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = V(), w = V(); let a = 0, b = 0;
    for (const d of liste) {
      const g = M[d.n]; if (!g) continue; const { position: p, normal: nn, color: c, art } = g.attributes; q.setFromEuler(e.set(d.rx, d.ry, 0, "YXZ")); mm.compose(v.set(d.x, d.y, d.z), q, w.setScalar(d.s));
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(mm).toArray(P, (a + i) * 3); v.fromBufferAttribute(nn, i).applyQuaternion(q).toArray(N, (a + i) * 3); const sn = fest ? weich(.35, .8, v.y) * .85 : 0; K[(a + i) * 3] = c.getX(i) + (.9 - c.getX(i)) * sn; K[(a + i) * 3 + 1] = c.getY(i) + (.94 - c.getY(i)) * sn; K[(a + i) * 3 + 2] = c.getZ(i) + (1 - c.getZ(i)) * sn; for (let j = 0; j < 4; j++) A[(a + i) * 4 + j] = art.array[i * 4 + j]; }
      for (let i = 0; i < g.index.count; i++) I[b + i] = g.index.array[i] + a; a += p.count; b += g.index.count;
    }
    if (zusatz) { P.set(zusatz.p, a * 3); N.set(zusatz.n, a * 3); K.set(zusatz.c, a * 3); A.set(zusatz.a, a * 4); for (let i = 0; i < zusatz.i.length; i++) I[b + i] = zusatz.i[i] + a; }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setAttribute("color", new T.BufferAttribute(K, 3)); g.setAttribute("art", new T.BufferAttribute(A, 4)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }
  // Felswand unter der Rasenkante: Schichten, nach unten schmaler
  function klippe() {
    const n = 110, S = [[1, .02, "#5aa03e"], [1.022, -.16, "#3f8a3c"], [1.012, -.42, "#8a5a3a"], [.985, -.6, "#e0a468"], [.99, -1.15, "#c88458"], [.95, -1.3, "#a8688a"], [.955, -2.1, "#c090a8"], [.87, -2.4, "#8a6cae"], [.85, -3.6, "#9c86cc"], [.62, -4.8, "#7a78cc"], [.3, -7, "#8a9ae0"]], p = [], c = [], ix = [];
    S.forEach(([f, y, farbe0], j) => { const farbe = P.klippe && P.klippe[j] || farbe0; for (let i = 0; i <= n; i++) { const w = i / n * PI * 2, za = j > 2 ? .03 * sin(w * 23 + j * 2) + .035 * sin(w * 41 + j * 5) + .02 * sin(w * 67) : 0, r = umriss(w) * (f + za * min(1, j / 5)), x = sin(w) * r, z = MITTE + cos(w) * r; p.push(x, y * (1 + (j > 2 ? .16 * sin(w * 9 + j) : 0)) + (j < 3 ? hoehe(sin(w) * umriss(w), MITTE + cos(w) * umriss(w)) : 0), z); C.set(farbe).multiplyScalar(.9 + .16 * sin(i * 1.7 + j)); if (fest && j < 2) C.set("#eef6ff"); c.push(C.r, C.g, C.b); if (j && i < n) { const a = j * (n + 1) + i, b = a - n - 1; ix.push(b, a, b + 1, b + 1, a, a + 1); } } });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const a = []; for (let i = 0; i < p.length / 3; i++) a.push(0, 0, 0, i < (n + 1) * 3 ? -1 : -5); return { p, n: g.attributes.normal.array, c, a, i: ix };
  }
  const fernDinge = P.fern || [{ n: "ferneA", x: -6.2, y: -3.6, z: -27, s: 1.25, ry: .5, rx: 0 }, { n: "ferneB", x: 5.4, y: -4.6, z: -29, s: 1.3, ry: -.3, rx: 0 }];
  // Den Schatten wirft eine grobe Fassung: ihre Dreiecke hängen hinten an derselben Geometrie, gezeichnet wird je nach Durchgang nur ein Teil
  const streifen = [], netz = (dinge) => { const voll = sammeln(dinge), grob = sammeln(dinge.filter((d) => d.n !== "blumen").map((d) => ({ ...d, n: M[d.n + "~schatten"] ? d.n + "~schatten" : d.n }))), g = new T.BufferGeometry(), nv = voll.attributes.position.count, a = voll.index.count, b = grob.index.count, I = new Uint32Array(a + b);
    for (const n of ["position", "normal", "color", "art"]) { const u = voll.attributes[n], w = grob.attributes[n], f = new Float32Array(u.array.length + w.array.length); f.set(u.array); f.set(w.array, u.array.length); g.setAttribute(n, new T.BufferAttribute(f, u.itemSize)); }
    I.set(voll.index.array); for (let i = 0; i < b; i++) I[a + i] = grob.index.array[i] + nv; g.setIndex(new T.BufferAttribute(I, 1)); g.setDrawRange(0, a); const m = new T.Mesh(g, W.dingFarbe); m.castShadow = m.receiveShadow = true; m.onBeforeShadow = () => g.setDrawRange(a, b); m.onAfterShadow = () => g.setDrawRange(0, a); m.onBeforeRender = () => { if (m.userData.fern) g.setDrawRange(a, b); }; m.onAfterRender = m.onAfterShadow; B.add(m); streifen.push(m); };
  // Drei Streifen von hinten nach vorn: was in einer Filmeinstellung hinter der Kamera liegt, kostet dann nichts
  for (const [von, bis] of [[-99, -5], [-5, 7.5], [7.5, 99]]) { const teil = dinge.filter((d) => d.z >= von && d.z < bis); if (teil.length) { netz(teil); Object.assign(streifen[streifen.length - 1].userData, { von, bis }); } } B.add(new T.Mesh(sammeln([], klippe()), W.dingFarbe)); const fern = new T.Mesh(fernDinge.some((d) => M[d.n]) ? sammeln(fernDinge) : leer(), W.dingFarbe); B.add(fern);

  // ---------- Gemalter Boden ----------
  const BX = 10, BZ0 = -18.5, BZ1 = 23, GX = 1024, GZ = 2048;
  function malen() {
    const c = document.createElement("canvas"); c.width = GX; c.height = GZ; const g = c.getContext("2d"), px = (x) => (x + BX) / (2 * BX) * GX, pz = (z) => (z - BZ0) / (BZ1 - BZ0) * GZ, m = GX / (2 * BX);
    g.fillStyle = fest ? "#dbe8f6" : FB.grund; g.fillRect(0, 0, GX, GZ); g.lineCap = g.lineJoin = "round";
    const fleck = (x, z, r, farbe, a, rz = r) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, farbe); q.addColorStop(.55, farbe + "99"); q.addColorStop(1, farbe + "00"); g.save(); g.globalAlpha = a; g.translate(px(x), pz(z)); g.scale(r * m, rz * m); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (let i = 0; i < 150; i++) { const x = (z01() - .5) * 19, z = BZ0 + z01() * 41; fleck(x, z, .8 + z01() * 2, fest ? ["#ffffff", "#c4d4f0"][i % 2] : FB.flecken[i % 4], .5); }
    for (const [x, z, r] of HUEGEL) fleck(x + .3, z - .4, r * .8, fest ? "#ffffff" : FB.huegel, .75);
    // Pinselstriche aus Halmen
    for (let i = 0; i < 9000; i++) { const x = (z01() - .5) * 19.6, z = BZ0 + z01() * 41, l = 3 + z01() * 7, w = -PI / 2 + (z01() - .5) * 1.1; g.strokeStyle = fest ? (i % 2 ? "rgba(255,255,255,.5)" : "rgba(170,190,225,.35)") : FB.halme[i % 4]; g.lineWidth = 1.2 + z01() * 1.8; g.beginPath(); g.moveTo(px(x), pz(z)); g.quadraticCurveTo(px(x) + cos(w) * l * .5, pz(z) + sin(w) * l * .7, px(x) + cos(w) * l * 1.4, pz(z) + sin(w) * l); g.stroke(); }
    // Bachbett: feuchter Rand, Kies
    const zug = (p, br, farbe, a = 1, wz = 0) => { g.globalAlpha = a; g.strokeStyle = farbe; for (let i = 1; i < p.length; i++) { g.lineWidth = m * (br + wz * sin(i * 2.3) * .5 + wz * sin(i * 5.1) * .3); g.beginPath(); g.moveTo(px(p[i - 1].x), pz(p[i - 1].z)); g.lineTo(px(p[i].x), pz(p[i].z)); g.stroke(); } g.globalAlpha = 1; };
    zug(BACH, 2, FB.bach[0], .45, .1); zug(BACH, 1.55, FB.bach[1], 1, .12); zug(BACH, 1.36, FB.bach[2], 1, .1); zug(BACH, 1.05, FB.bach[3], .9);
    // Weg: Schattenrand, Erde, Sand, heller Kern, eingelassene Platten
    const wege = (br, farbe, a, wz) => { zug(WEG, br, farbe, a, wz); zug(HINAUS, br * .82, farbe, a, wz); }, platz = (r, farbe, a) => { g.globalAlpha = a; g.fillStyle = farbe; for (const [x, z, rx, rz] of [[START[0], 14.4, 3.4, 3.75], [BAD[0], BAD[1], 2.05, 2.05]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const w = i / 60 * PI * 2, q = 1 + .025 * sin(w * 7 + x) + .015 * sin(w * 13); g.lineTo(px(x + cos(w) * (rx + r) * q), pz(z + sin(w) * (rz + r) * q)); } g.fill(); } g.globalAlpha = 1; };
    for (const [br, r, farbe, a, wz] of [[1.95, .34, FB.weg[0], .4, .08], [1.62, .18, FB.weg[1], 1, .1], [1.42, .08, FB.weg[2], 1, .08], [1.14, -.08, FB.weg[3], 1, .08], [.6, -.6, FB.weg[4], .55, .1]]) { platz(r, farbe, a); wege(br, farbe, a, wz); }
    const platten = (p, br, dichte) => { for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < dichte; k++) { const u = (k + z01()) / dichte, a = p[i], b = p[i + 1], q = (z01() - .5) * br, tx = b.x - a.x, tz = b.z - a.z, l = hypot(tx, tz) || 1; platte(a.x + tx * u - tz / l * q, a.z + tz * u + tx / l * q, .1 + z01() * .12); } };
    const platte = (x, z, r) => { const n = 7, w0 = z01() * 6, pfad = (dx, dy, f) => { g.beginPath(); for (let i = 0; i <= n; i++) { const w = w0 + i / n * PI * 2, q = r * f * m * (.85 + .2 * sin(i % n * 2.4 + w0)); g.lineTo(px(x) + cos(w) * q + dx, pz(z) + sin(w) * q * .92 + dy); } g.closePath(); g.fill(); }; g.fillStyle = "rgba(170,110,70,.5)"; pfad(1.5, 3, 1.08); g.fillStyle = FB.platten[floor(z01() * 4)]; pfad(0, 0, 1); g.fillStyle = "rgba(255,244,214,.45)"; pfad(-1, -2.5, .72); };
    platten(WEG, 1.05, 2); platten(HINAUS, .85, 3); for (let i = 0; i < 230; i++) { const w = z01() * 6.28, r = z01() ** .5; platte(START[0] + cos(w) * r * 3.2, 14.4 + sin(w) * r * 3.5, .1 + z01() * .14); }
    // Kontaktschatten unter allem, was steht
    g.globalCompositeOperation = "multiply"; for (const d of dinge) if (d.r) { fleck(d.x - .12, d.z + .02, d.r * 1.3, FB.schatten, .6, d.r * 1.15); } for (const [x, z] of ORTE) fleck(x, z, 1.35, "#6a5a7a", .8); g.globalCompositeOperation = "source-over";
    for (let i = 0; i < 420; i++) { const x = (z01() - .5) * 16, z = -15 + z01() * 33; if (wegAn(x, z) < .15 || nah(BACH, x, z)[0] < .9) continue; g.fillStyle = FB.blueten[i % 4]; for (let k = 0; k < 5; k++) { const w = k * 1.257; g.beginPath(); g.arc(px(x) + cos(w) * 2.6, pz(z) + sin(w) * 2.6, 1.9, 0, 7); g.fill(); } g.fillStyle = FB.mitte; g.beginPath(); g.arc(px(x), pz(z), 1.6, 0, 7); g.fill(); }
    if (P.malen) P.malen(g, { px, pz, m, fleck, zug, platte, z01, WEG, HINAUS, BACH, wegAn, nah, GX, GZ });
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.onUpdate = () => { c.width = c.height = 1; t.onUpdate = null; }; return t;
  }
  function boden() {
    const nw = handy ? 120 : 150, nr = handy ? 40 : 50, p = [], uv = [], ix = [];
    for (let j = 0; j <= nr; j++) for (let i = 0; i <= nw; i++) { const w = i / nw * PI * 2, r = umriss(w) * (j / nr), x = sin(w) * r, z = MITTE + cos(w) * r; p.push(x, hoehe(x, z), z); uv.push((x + BX) / (2 * BX), 1 - (z - BZ0) / (BZ1 - BZ0)); if (j && i < nw) { const a = j * (nw + 1) + i, b = a - nw - 1; ix.push(b, a, b + 1, b + 1, a, a + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new T.MeshStandardMaterial({ map: malen(), roughness: .95 }); m.envMapIntensity = .25;
    m.onBeforeCompile = function (sh) {                   // Wolkenschatten ziehen über den Boden, Hänge oben warm und unten kühl
      W.stil.haken.call(this, sh); sh.uniforms.uTon = { value: new T.Vector3(...(P.ton || [1.42, 1.3, 1.16]).map((q) => +q.toFixed(2))) }; sh.vertexShader = "varying vec3 vBo;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vBo = position;");
      sh.fragmentShader = "varying vec3 vBo; uniform vec3 uTon;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
        { vec2 q = vBo.xz * .16 + vec2( sZeit * .035, sZeit * .016 ); float s = sin( q.x + sin( q.y * 1.7 ) * 1.1 ) * sin( q.y * 1.3 - sin( q.x * 1.4 + 2.0 ) ) + .3 * sin( q.x * 3.1 + q.y * 2.3 ); s = smoothstep( .28, .62, s );
          diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( .66, .76, .92 ), s * .75 ); diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 1.14, 1.08, .84 ), clamp( vBo.y * .6, 0.0, 1.0 ) ); diffuseColor.rgb *= uTon; }`);
      if (!/uniform float [^;]*sZeit/.test(sh.fragmentShader + T.ShaderChunk.common + T.ShaderChunk.fog_pars_fragment)) sh.fragmentShader = "uniform float sZeit;\n" + sh.fragmentShader;
    };
    m.customProgramCacheKey = () => "insel-boden"; const n = new T.Mesh(g, m); n.receiveShadow = true; return n;
  }
  B.add(boden());

  // ---------- Wasser: Quelle, Bach, Fall über die Kante und Planschbecken in einem Netz ----------
  if (P.bach !== null || P.becken !== false) {
    const p = [], q = [], ix = [], reihe = (x, y, z, nx, nz, br, v, fall) => { const a = p.length / 3; for (const s of [-1, 0, 1]) { p.push(x + nx * br * s, y, z + nz * br * s); q.push(s, v, fall); } if (reihe.an) for (const i of [0, 1]) ix.push(a - 3 + i, a + i, a - 2 + i, a - 2 + i, a + i, a + 1 + i); reihe.an = true; }; let nx = 0, nz = 1;
    BACH.forEach((o, i) => { const a = BACH[max(0, i - 1)], b = BACH[min(BACH.length - 1, i + 1)], l = hypot(b.x - a.x, b.z - a.z); nx = -(b.z - a.z) / l; nz = (b.x - a.x) / l; if (innen(o.x, o.z) < 1.004) { reihe(o.x, wasserY(i) + .01, o.z, nx, nz, .58 + .06 * sin(i * .9), bachLang[i], bachLang[i] < 3 ? weich(.4, 1, bachLang[i]) * weich(3, 2.2, bachLang[i]) : 0); reihe.e = [o.x, wasserY(i), o.z, bachLang[i]]; } });
    if (reihe.e) { const [x, y, z, v] = reihe.e; for (let i = 1; i <= 9; i++) { const u = i / 9; reihe(x + .55 * u ** .5, y - 6 * u * u, z + .1 * u, nx, nz, .58 + .2 * u, v + i * .75, 1); } }
    if (P.becken !== false) { const mi = p.length / 3; p.push(BAD[0], .55, BAD[1]); q.push(0, 0, -1); for (let i = 0; i <= 32; i++) { const w = i / 32 * PI * 2; p.push(BAD[0] + sin(w) * 1.72, .55, BAD[1] + cos(w) * 1.72); q.push(1, w * 1.72, -1); if (i) ix.push(mi, mi + i, mi + i + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("q", new T.Float32BufferAttribute(q, 3)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: "attribute vec3 q; varying vec3 vq, vp; void main() { vq = q; vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      ...S_wasser(`varying vec3 vq, vp; uniform float zeit; void main() { float becken = step( vq.z, -.5 ), fall = max( vq.z, 0. ), v = vq.y - zeit * mix( .9, 2.6, fall ), u = vq.x;
        vec2 k = mix( vec2( u * 2.2 + sin( v * 1.7 ) * .4, v * 1.5 ), vp.xz * 2.1, becken ); float a = sin( k.x * 2.1 + zeit * .9 + sin( k.y * 1.9 - zeit * .7 ) * 1.4 ) * sin( k.y * 2.3 - zeit * .8 + sin( k.x * 1.6 + zeit * .5 ) );
        vec3 f = mix( vec3( .05, .40, .68 ), vec3( .24, .78, .90 ), .5 + .38 * a ); float rand = abs( u ); f = mix( f, vec3( .52, .92, .90 ), smoothstep( .55, .9, rand ) * .7 );
        f += smoothstep( .62, .9, a ) * .42; float st = sin( u * 9. + sin( v * .8 ) * 2. ) * sin( v * 2.4 + u * 3. ); f = mix( f, vec3( .92, .98, 1. ), fall * smoothstep( -.1, .7, st ) * .85 );
        f = mix( f, vec3( .95, .99, 1. ), smoothstep( .80 + .10 * sin( v * 3.1 + u ) , .98, rand ) * .8 ); gl_FragColor = vec4( f, 1. );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`) })); B.add(m);
  }

  // ---------- Wolkenmeer unter der Insel und bauschige Wolken ----------
  const meer = new T.Mesh(new T.PlaneGeometry(170, 170).rotateX(-PI / 2), new T.ShaderMaterial({ vertexShader: "varying vec3 p; void main() { p = ( modelMatrix * vec4( position, 1. ) ).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
    ...S_meer(`varying vec3 p; uniform float zeit; float z( vec2 v ) { return fract( sin( dot( v, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); } float r( vec2 v ) { vec2 i = floor( v ), f = fract( v ); f *= f * ( 3. - 2. * f ); return mix( mix( z( i ), z( i + vec2( 1, 0 ) ), f.x ), mix( z( i + vec2( 0, 1 ) ), z( i + 1. ), f.x ), f.y ); }
      float w( vec2 v ) { float a = 0., g = .5; for ( int i = 0; i < 4; i++ ) { float n = 1. - abs( r( v ) * 2. - 1. ); a += g * n * n; v = v * 2.03 + 3.1; g *= .5; } return a; }
      void main() { vec2 q = p.xz * .085 + vec2( zeit * .012, zeit * .005 ); float a = w( q ), b = w( q + vec2( -.10, .13 ) ), weit = smoothstep( 24., 75., length( p.xz - vec2( 0., -6. ) ) );
        vec3 f = mix( vec3( .20, .44, .80 ), vec3( .60, .72, .93 ), smoothstep( .16, .42, a ) ); f = mix( f, vec3( .98, .93, .90 ), smoothstep( .34, .72, a ) ); f += vec3( .30, .22, .12 ) * clamp( ( a - b ) * 2.2, -.6, 1. ) * smoothstep( .2, .5, a );
        f = mix( f, vec3( .93, .86, .80 ), weit ); gl_FragColor = vec4( f, 1. );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`) })); meer.position.y = -8; B.add(meer);
  const kn = handy ? [10, 8] : [12, 9], bausch = new T.InstancedMesh(new T.SphereGeometry(1, ...kn), new T.ShaderMaterial({ vertexShader: `varying vec3 vn, vp, vb; void main() { vec4 w = modelMatrix * instanceMatrix * vec4( position, 1. ); vn = normalize( mat3( instanceMatrix ) * ( normal / vec3( dot( instanceMatrix[0].xyz, instanceMatrix[0].xyz ), dot( instanceMatrix[1].xyz, instanceMatrix[1].xyz ), dot( instanceMatrix[2].xyz, instanceMatrix[2].xyz ) ) ) ); vp = w.xyz; vb = position; gl_Position = projectionMatrix * viewMatrix * w; }`,
    ...S_bausch(`varying vec3 vn, vp, vb; void main() { vec3 n = normalize( vn ), v = normalize( cameraPosition - vp ); float l = clamp( dot( n, normalize( vec3( .55, .8, .4 ) ) ) * .55 + .45, 0., 1. ), k = 1. - max( dot( n, v ), 0. );
        float o = vb.y * .5 + .5 + .16 * vb.z; vec3 f = mix( vec3( .33, .36, .74 ), vec3( .66, .62, .90 ), smoothstep( .05, .5, o ) ); f = mix( f, vec3( .98, .90, .84 ), smoothstep( .42, 1.02, o ) * smoothstep( .3, .8, l ) ); f = mix( f, vec3( .56, .54, .88 ), smoothstep( .25, .95, k ) * .8 ); f = mix( f, vec3( 1.06, .97, .86 ), smoothstep( .74, .98, l ) ); gl_FragColor = vec4( f, 1. );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`) }), 200); bausch.frustumCulled = false; B.add(bausch);
  const wolken = [];                                      // { x, y, z, r (Größe), ph, i (Station, -1 = Rand) }
  const LAGE = P.lage || [[], [2, -.7], [-2.1, -.5], [1.5, -.4], [.9, -1.2], [1.5, -2.9]];   // Mitte der Schauplätze neben ihrer Station
  ORTE.forEach(([x, z], i) => { if (!i) return; const [a, b] = LAGE[i], g = i === 5 ? 1.35 : 1; for (let k = 0; k < 13; k++) { const w = k / 13 * PI * 2, r = (k % 2 ? 1.5 : .85) * g, ex = k < 9 ? x + a + sin(w * 1.44) * r * 1.15 : x + (k - 10.5) * .5, ez = k < 9 ? z + b + cos(w * 1.44) * r : z + .15 + .2 * sin(k * 3), y = k < 9 ? .55 + .75 * z01() * (r < 1.3 ? 1.5 : 1) : .28; wolken.push({ i, x: ex, z: ez, y, r: (k < 9 ? .72 + .42 * z01() : .5) * g, ph: k * 1.7 + i, wx: ex - x - a * .5, wz: ez - z - b * .5 }); } });
  for (let k = 0; k < 58; k++) { const w = k / 58 * PI * 2 + .3 * sin(k * 7.7), r = umriss(w) * (1.02 + .16 * z01()), z = MITTE + cos(w) * r; if (z > 12) continue; wolken.push({ i: -1, x: sin(w) * r + (sin(w) > 0 ? .6 : -.6), z: z + (cos(w) < 0 ? -1 : 0), y: -2.6 - z01() * 2.2, r: .8 + z01() * 1.1, ph: k }); }
  for (const [x, y, z] of [[-1.8, -2.6, -24.5], [.6, -3, -25.5], [2, -3.4, -26], [-7.8, -5.6, -25], [-4.6, -5.8, -24.6], [3.6, -6, -26.8], [7.4, -6.2, -27]]) for (let k = 0; k < 4; k++) wolken.push({ i: -1, x: x + (k - 1.5) * .95, y: y + .35 * sin(k * 2.3), z: z + .5 * cos(k * 2), r: .85 + .4 * sin(k * 1.9 + 1), ph: k + x });
  const om = new T.Matrix4(), oq = new T.Quaternion(), ov = V(), os = V();

  // ---------- Stationen: Törtchensockel, Kerzen, Fähnchen ----------
  const je = (n, zahl, schatten = true) => { const m = new T.InstancedMesh(M[n] || leer(), W.dingFarbe, zahl); m.frustumCulled = false; m.castShadow = schatten; m.receiveShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); B.add(m); return m; };
  const sockel = je("podest", 6, false), kerzen = je("kerze", 15), fahnen = je("fahne", 6), stein = je("stein", 230, false), flammen = new T.InstancedMesh(new T.SphereGeometry(1, 8, 7), new T.ShaderMaterial({ vertexShader: "varying float h; varying vec3 n; void main() { h = position.y; vec3 p = position; float q = p.y * .5 + .5; p.xz *= 1. - q * q * .85; n = normalMatrix * mat3( instanceMatrix ) * normal; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4( p, 1. ); }", fragmentShader: `varying float h; varying vec3 n; void main() { vec3 f = mix( vec3( 1., .42, .08 ), vec3( 1., .93, .55 ), smoothstep( .9, -.7, h ) ); gl_FragColor = vec4( f * 1.9, 1. );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), 15); flammen.frustumCulled = false; B.add(flammen);
  sockel.setColorAt(0, C.set("#ffffff"));
  { let k = 0; const rand = (p, br, von, bis) => { for (let i = von; i < bis && k < 230; i += 3) { const a = p[i], b = p[min(p.length - 1, i + 1)], l = hypot(b.x - a.x, b.z - a.z) || 1; for (const s of [-1, 1]) { const x = a.x - (b.z - a.z) / l * br * s + (z01() - .5) * .14, z = a.z + (b.x - a.x) / l * br * s + (z01() - .5) * .14; if (k >= 230 || hypot(x - START[0], (z - 14.4) * .9) < 3.5 || nah(BACH, x, z)[0] < .75 || ORTE.some((o) => hypot(o[0] - x, o[1] - z) < 1.1) || wegAn(x, z) < -.12) continue; stein.setMatrixAt(k++, om.compose(ov.set(x, hoehe(x, z) - .01, z), oq.setFromEuler(new T.Euler(0, z01() * 6, 0)), os.setScalar(.6 + z01() * .7))); } } };
    rand(WEG, .8, 0, WEG.length); rand(HINAUS, .7, 3, HINAUS.length); for (let i = 0; i < 40 && BACH.length && k < 230; i++) { const a = floor(z01() * 50) + 5, o = BACH[a], b = BACH[a + 1], l = hypot(b.x - o.x, b.z - o.z), s = z01() < .5 ? -1 : 1, q = .72 + z01() * .25, x = o.x - (b.z - o.z) / l * q * s, z = o.z + (b.x - o.x) / l * q * s; if (abs(gehen(x, z)) > 0) continue; stein.setMatrixAt(k++, om.compose(ov.set(x, hoehe(x, z) + .03, z), oq.setFromEuler(new T.Euler(0, z01() * 6, 0)), os.setScalar(1 + z01() * 1.1))); } stein.count = k; stein.instanceMatrix.needsUpdate = true; }

  // Gras und Blumen wachsen nur, wo der Boden flach ist
  const frei = (x, z) => wegAn(x, z) < .3 || innen(x, z) > .93 || abs(hoehe(x, z)) > .16 || nah(BACH, x, z)[0] < 1.05 || dinge.some((d) => d.r && d.n !== "blumen" && hypot(d.x - x, d.z - z) < d.r * .75);
  const gras = fest || P.gras === null ? null : SO.gras(handy ? 260 : 1400, [-7.6, 7.6, -13, 19], { unten: "#2f8a48", oben: "#c8ea62", ...P.gras, hoch: .22, halme: handy ? 5 : 7, frei }); if (gras) B.add(gras);   // von oben reicht der gemalte Boden, Halme sieht man nur in den Filmen

  const extra = P.dazu ? P.dazu({ B, T, W, SO, M, F, U, handy, hoehe, gehen, WEG, BACH, umriss, MITTE, V }) : null;   // eigene bewegte Dinge der Welt: { schritt(dt, t, film) }

  // ---------- Zustand und Bild ----------
  const S = ORTE.map(() => ({ zu: 1, soll: 1, k: [0, 0, 0], ks: [0, 0, 0], kv: [0, 0, 0], f: 0, fs: 0, gold: 0, warte: 0 })); let ruht = false;
  // bits, offen: je Strecke. sofort = ohne Übergang (Karte geht auf)
  function stand(bits, offen, sofort) {
    ORTE.forEach((_, i) => { const q = S[i]; q.soll = offen[i] ? 0 : 1; [1, 2, 4].forEach((b, k) => { q.ks[k] = bits[i] & b ? 1 : 0; }); q.fs = bits[i] & 1; q.gold = bits[i] === 7 || (i === 5 && bits[i]) ? 1 : 0; if (sofort) { q.zu = q.soll; q.k = [...q.ks]; q.f = q.fs; } sockel.setColorAt(i, C.set(q.gold ? "#ffd05a" : bits[i] & 1 ? "#ffe6a8" : "#ffffff")); }); sockel.instanceColor.needsUpdate = true;
  }
  const zaehl = { v: 0 }, kOrt = (i, k, z = V()) => z.set(ORTE[i][0] + (k - 1) * .56, .32, ORTE[i][1] - .5 + abs(k - 1) * .2);
  function schritt(dt, t, film) {
    for (let i = 0; i < 6; i++) {
      const q = S[i], [x, z] = ORTE[i], da = 1 - q.zu, m = film ? 0 : 1; q.zu += Math.sign(q.soll - q.zu) * min(abs(q.soll - q.zu), dt / 1.1);
      sockel.setMatrixAt(i, om.compose(ov.set(x, 0, z), oq.identity(), os.setScalar(m))); if (i < 5) for (let k = 0; k < 3; k++) {
        const w = q.ks[k] - q.k[k]; q.kv[k] += w * dt * 160 - q.kv[k] * dt * 13; q.k[k] += q.kv[k] * dt; const a = max(0, q.k[k]), nr = i * 3 + k; kOrt(i, k, ov); const auf = m * weich(.55, 1, da); kerzen.setMatrixAt(nr, om.compose(ov, oq.identity(), os.set(auf * 1.45, auf * 1.4 * (1 + .12 * (a - q.ks[k])), auf * 1.45)));
        ov.y += 1.12 * auf; const fl = 1 + .12 * sin(t * 13 + nr * 2.1) + .08 * sin(t * 21 + nr); flammen.setMatrixAt(nr, om.compose(ov, oq.identity(), os.set(.17 * a * auf, .31 * a * fl * auf, .17 * a * auf)));
      }
      q.f += (q.fs - q.f) * (1 - exp(-dt * 5)); fahnen.setMatrixAt(i, om.compose(ov.set(x + .98, -.02, z - .5), oq.setFromAxisAngle(V(0, 1, 0), .12 * sin(t * 2.2 + i)), os.set(q.f * m * .95 + .0001, q.f * m * .95 + .0001, q.f * m * .95 + .0001)));
    }
    for (const n of [sockel, kerzen, fahnen, flammen]) n.instanceMatrix.needsUpdate = true;
    let nr = 0; for (let k = 0; k < wolken.length && nr < 200; k++) { const o = wolken[k], a = sin(t * .5 + o.ph); let s = o.r, x = o.x, y = o.y, z = o.z; if (o.i >= 0) { const q = film ? 0 : S[o.i].zu, u = 1 - q; s *= weich(0, .75, q) * (1 + u * .5); x += o.wx * u * 1.7; z += o.wz * u * 1.4; y += u * 1.3 + a * .06; s *= 1 + .05 * sin(t * .9 + o.ph * 2); } else { x += sin(t * .07 + o.ph) * .7; y += a * .12; } if (s > .02) bausch.setMatrixAt(nr++, om.compose(ov.set(x, y, z), oq.identity(), os.set(s * 1.12, s * .82, s))); }
    bausch.count = nr; bausch.instanceMatrix.needsUpdate = true; fern.position.y = sin(t * .4) * .16; if (gras) gras.visible = film || !handy; if (extra && extra.schritt) extra.schritt(dt, t, film);
  }
  return { streifen, gras,  gruppe: B, WEG, hoehe, gehen, stand, schritt, kerze: kOrt, S, wegAn, ORTE, START, BAD, extra };
}

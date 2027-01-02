// Abenteuer, Welt 7: Karteninsel, Filme und Endgegner. Aufbau in studio/ab-AUFTRAG.md
let lebt = null;                                          // setzt bild(): Toko trommelt auf der Karte am Ende des Weges
export const PLAN = {
  orte: [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.3, -5.6], [1.1, -9.2]], start: [0, 12.4], bad: [4.2, -9.7], becken: false,
  bach: [[-6.5, 6], [-5.3, 5.2], [-3.7, 4.6], [-1.7, 4.2], [.1, 3.3], [1.8, 2.3], [4.2, 1.6], [6.6, 2], [9.6, 2.9]],
  huegel: [[-5.4, -13.8, 4.2, 1.1], [-7.2, 6.6, 3, 1.5], [7.5, 8.2, 3.2, 1], [7.6, -5.6, 3.4, 1.5], [-7.8, -3.4, 2.8, 1.7], [7.2, -15, 3.2, 1.4], [-7.6, 1.4, 2.4, .7], [6.9, 4.9, 2, .5], [-7, 13.6, 3, .8], [7.4, 14.5, 3, .8]],
  lage: [[], [2.4, .3], [-2.4, -.5], [2, -.5], [-2, -1.1], [1.6, -2.6]],
  pflanzen({ setze, umriss, wegAn, nah, BACH, BR, MITTE, z01, dinge, hoehe, handy }) {
    setze("wasserfall", -5.75, 5.35, 1, .95, { y: -.1, r: 2 }); setze("limbo", 5.1, 5.2, .92, -.3, { y: 0, r: 1.3 }); setze("papageien", -5.3, 1.1, .98, .35, { r: 1.1 }); setze("bananenstand", 5.1, -2.9, .95, -.4, { r: 1.3 });
    setze("trommelkreis", -4.9, -6.9, .92, .4, { r: 1.5 }); setze("tempel", -4.9, -13.4, .86, .42, { tief: .25, r: 2.6 }); setze("bruecke", BR.x, BR.z, .97, Math.atan2(-BR.tz, BR.tx), { y: 0, r: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0, r: 0 });
    for (const [x, z, s] of [[-2.9, 12.3, .8], [2.9, 12.4, .8], [2.5, -11.9, .8], [6, -11.6, .8]]) setze("fackel", x, z, s, -x * .06, { y: 0, r: .5 });
    for (const [n, x, z, s, r] of [["urwaldbaum", -6.6, 10.2, 1.1, 0], ["palme", 6.2, 9.6, 1.1, 2.6], ["palme", -7.6, 2.6, 1, .4], ["urwaldbaum", 7.3, 1, 1, 3], ["bananenstaude", 7.4, -2.9, 1, 5], ["urwaldbaum", 7.7, -6.9, 1.1, 2], ["palme", 2.6, -13.6, .95, 3.4], ["palme", -2, -11.2, .95, 2.4], ["urwaldbaum", 7.1, -13.2, 1.15, 1], ["palme", -7.9, -5.6, 1.1, .5], ["urwaldbaum", -7.9, -9.6, 1.15, 4], ["palme", -8, -14, 1.1, .2], ["urwaldbaum", 7.6, 13, 1.15, 1], ["bananenstaude", -7.2, 13.4, 1.2, 2], ["palme", 7.9, 6.6, 1, 2.8], ["palme", -5.4, 18.4, 1.15, 1], ["urwaldbaum", 5.9, 18.5, 1.05, 4], ["bananenstaude", 4.3, 7.9, .75, 1], ["bananenstaude", -4.6, -2.9, .85, 3], ["palme", 2.4, -15.6, 1, 3]]) setze(n, x, z, s, r, { tief: .06, r: 1.05 * s });
    for (let i = 0; i < 38; i++) { const w = i / 38 * Math.PI * 2 + .05, r = umriss(w) * (.93 + .03 * Math.sin(i * 3.3)), x = Math.sin(w) * r, z = MITTE + Math.cos(w) * r; if (wegAn(x, z) < .8 || nah(BACH, x, z)[0] < 1.1 || (z > 17 && Math.abs(x) < 5) || Math.hypot(x + 5.75, z - 5.35) < 2) continue; setze(["farn", "moosfels", "blatthorn", "farn", "busch"][i % 5], x, z, 1 + .5 * z01(), i * 1.9, { tief: .06, r: .8 }); }
    for (const [n, x, z, s] of [["blatthorn", -3.9, 9.8, .95], ["farn", 3.9, 6.5, 1], ["farn", -4, 3, .9], ["moosfels", -3.1, 5.7, .55], ["moosfels", 1.9, .9, .5], ["blatthorn", 5.5, .2, 1.05], ["farn", .4, .5, .8], ["moosfels", -5.3, 3.5, .8], ["blatthorn", -3.3, -1.5, .9], ["farn", -4.2, -4.3, .9], ["farn", 4.2, -4.9, 1], ["blatthorn", -2.9, -8.6, 1], ["moosfels", 6.9, -9.2, .7], ["farn", -1.1, -10.1, 1], ["blatthorn", 7.1, -11, 1.1], ["farn", -.4, 5.9, .7], ["moosfels", 4.4, 3.1, .5], ["farn", 3.6, 10.2, 1]]) if (wegAn(x, z) > .2) setze(n, x, z, s, x * 2, { tief: .04, r: .7 * s });
    for (let i = 0; i < (handy ? 12 : 24); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13; z = -13 + z01() * 25; } while (v++ < 30 && (wegAn(x, z) < .25 || nah(BACH, x, z)[0] < 1 || dinge.some((d) => Math.hypot(d.x - x, d.z - z) < (d.r || .3) + .35))); setze("blumen", x, z, .9 + z01() * .5, z01() * 6, { r: .35 }); }
  },
  fern: [{ n: "ferneC", x: -6.4, y: -3.8, z: -27, s: 1.25, ry: .4, rx: 0 }, { n: "ferneD", x: 5.6, y: -4.6, z: -29, s: 1.3, ry: -.3, rx: 0 }],
  boden: { grund: "#3f9a48", flecken: ["#6cbc3c", "#248a50", "#94cc46", "#2f9c58"], huegel: "#a8d84e", halme: ["rgba(166,222,86,.4)", "rgba(12,96,74,.36)", "rgba(112,196,70,.4)", "rgba(222,238,120,.26)"], weg: ["#1a5e4c", "#8a5636", "#cf9058", "#ecc07c", "#ffe0a4"], platten: ["#d8b88a", "#bcb4a0", "#ecd09c", "#c8a890"], bach: ["#1a6a54", "#a8885c", "#dcc48c", "#6a8a90"], blueten: ["#fff0f4", "#ffd84a", "#ff7ab0", "#8ab4ff"], schatten: "#2f6a78" },
  ton: [1.36, 1.3, 1.14], wasser: ["#0a78a8", "#3fd0d8", "#9af4e4"],
  meer: ["#2f8fb4", "#8ccfd4", "#f2f4e0", "#e0ecd4"], bausch: ["#3a7aa0", "#86c0cc", "#f2f4dc", "#6aa8c0", "#fff8e0"],
  klippe: ["#3f9440", "#2a7a44", "#7a4e38", "#cf9560", "#b07a54", "#7a7088", "#98a0a8", "#5a8088", "#6aa4a8", "#4a8cae", "#6ab4cc"], gras: { unten: "#1a7a4c", oben: "#a8dc58" },
  himmel: { nah: "#7fb8d8", fern: "#eaf2d8" }, stimmung: { farbe: "#fff8e6", saett: 1.04, kontrast: 1.03, glanz: .24, licht: 1.9, himmel: .9 },
  malen(g, { px, pz, m, fleck }) {                       // blaue Klangringe um Tokos Platz, Laub auf dem Weg
    for (const [x, z, r] of [[4.2, -9.7, 1.75], [0, 14.4, 2.7]]) for (let i = 0; i < 3; i++) { g.strokeStyle = ["#3f6af0", "#7aa4ff", "#ffe08a"][i]; g.globalAlpha = .55; g.lineWidth = m * (.13 - .03 * i); g.beginPath(); g.ellipse(px(x), pz(z), (r - i * .42) * m, (r - i * .42) * m, 0, 0, 7); g.setLineDash([m * .3, m * .16]); g.stroke(); } g.setLineDash([]); g.globalAlpha = 1;
    fleck(-4.9, -11.3, 1.6, "#6a9aff", .35);
  },
  dazu: () => ({ schritt(dt, t, film) { if (lebt) lebt(dt, t, film); } }),
};

// Knochen von Trommel-Toko: [Eltern, Drehpunkt], Reihenfolge und Lage wie in studio/quellen/ab7/toko.py
const KNOCHEN = [[-1, 0, 0, 0], [0, 0, .42, -.95], [0, 0, .42, .72], [0, 0, 1.45, -1.15], [3, 0, 1.52, -1.8], [4, 0, 1.75, -2.5], [5, 0, 2.6, -2.25], [3, -.44, 1.92, -1.2], [3, .44, 1.92, -1.2],
  [0, 0, 1.34, 0], [9, 0, 1.5, 0], [10, 0, 1.84, 0], [10, -.35, 1.72, 0], [12, -.35, 1.35, 0], [13, -.35, .93, 0], [10, .35, 1.72, 0], [15, .35, 1.35, 0], [16, .35, .93, 0],
  [9, 0, 1.3, -.24], [18, .5, 1.34, -.62], [9, -.17, 1.34, 0], [9, .17, 1.34, 0], [11, 0, 2.18, .3], [11, 0, 1.9, .42], [11, 0, 2.3, .36]];
const [WAGEN, RADV, RADH, EKOPF, RU1, RU2, RU3, OHRL, OHRR, RUMPF, BRUST, KOPF, AL, , , AR, , , SW1, SW2, BL, BR, LID, MUND, BRAUE] = KNOCHEN.map((_, i) => i);
const TROMMEL = [[-.87, 1.28, .95, .2], [0, 1.2, 1.04, 0], [.87, 1.28, .95, -.2]], TFARBE = ["#ff5fc4", "#ffd23f", "#3fa0ff"];   // Lage und Seitenneigung der Felle auf dem Wagen

export function bild(X) {
  const { T, M, Bau, K, W, V, weich, teil } = X, { sin, cos, PI, min, max, abs, hypot, acos, floor } = Math, e = X.e, klemm = (a, b, v) => max(a, min(b, v));
  const netz = (name, schatten = true) => { const m = new T.Mesh(X.MW[name] || ersatz(), W.dingFarbe); m.castShadow = m.receiveShadow = schatten; return m; };
  let leer = null; const ersatz = () => { if (!leer) { leer = new T.SphereGeometry(.3, 10, 8); const n = leer.attributes.position.count; leer.setAttribute("color", new T.Float32BufferAttribute(new Array(n * 3).fill(.5), 3)); leer.setAttribute("art", new T.Float32BufferAttribute(new Array(n * 4).fill(0), 4)); } return leer; };

  // ---------- Trommel-Toko: ein Netz, 25 Knochen ----------
  let hautForm = null; function haut() {                 // kn = Knochen, Kommazahl = Anteil des nächsten
    if (hautForm) return hautForm; const q = X.MW.toko, g = new T.BufferGeometry(), n = q.attributes.position.count, a = new Uint16Array(n * 4), b = new Float32Array(n * 4); for (const k of ["position", "normal", "color", "art"]) g.setAttribute(k, q.attributes[k]);     for (let i = 0; i < n; i++) { const k = q.attributes.kn.getX(i), u = floor(k + .002), r = max(0, k - u); a[i * 4] = u; a[i * 4 + 1] = min(24, u + 1); b[i * 4] = 1 - r; b[i * 4 + 1] = r; }
    g.setAttribute("skinIndex", new T.BufferAttribute(a, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(b, 4)); g.boundingSphere = new T.Sphere(V(0, 1.7, -.5), 3.2); g.userData.geteilt = true; 
    // hinten im selben Index zwei grobe Fassungen aus denselben Punkten: für die Ferne und für den Schatten (gleiche Zelle, gleicher Knochen)
    const ix = Array.from(q.index.array), P = q.attributes.position, alle = ix.slice(); g.userData.stufen = [[0, ix.length]];
    for (const raster of [.055, .12]) { const zu = [], platz = new Map(), ab = alle.length; for (let i = 0; i < n; i++) { const s = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v / raster)).join() + "," + a[i * 4]; if (!platz.has(s)) platz.set(s, i); zu[i] = platz.get(s); } const da = new Set(); for (let i = 0; i < ix.length; i += 3) { const t = [zu[ix[i]], zu[ix[i + 1]], zu[ix[i + 2]]], k = [...t].sort((x, y) => x - y).join(); if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2] || da.has(k)) continue; da.add(k); alle.push(...t); } g.userData.stufen.push([ab, alle.length - ab]); }
    g.setIndex(alle); g.setDrawRange(0, ix.length); return hautForm = g;
  }
  const UNTEN = V(0, -1, 0), VORN = V(0, 0, 1), s0 = V(), s1 = V(), s2 = V(), s3 = V(), s4 = V(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), FC = new T.Color(), FW = new T.Color("#ffffff");
  const LO = .37, LU = .42;                               // Längen von Ober- und Unterarm
  // Ruhehaltung: Hände [x, y, z] gegen die Schulter, Schlägelrichtung, dazu Kopf, Rumpf, Gesicht
  const RUHE = () => ({ hl: [-.16, -.34, .44], hr: [.16, -.34, .44], sl: [.1, -.1, 1], sr: [-.1, -.1, 1], kopf: [0, 0, 0], rumpf: [0, 0, 0], ry: 0, lid: .02, mund: 0, braue: 0, brx: 0, ohr: 0, ruessel: 0, rz: 0, ek: 0, bl: 0, br: 0, sw: 0, wx: 0, wz: 0, wy: 0, kipp: 0 });
  function boss() {
    const gruppe = new T.Group(), glut = [0, 0, 0], puls = [0, 0, 0]; if (!X.MW.toko) { const m = netz("toko"); m.position.y = .8; gruppe.add(m); return { gruppe, haltung() {}, leuchten() {}, trommelOrt: (i, z = V()) => z.copy(gruppe.position) }; }
    const G = KNOCHEN.map(() => new T.Bone()); KNOCHEN.forEach(([v, x, y, z], i) => { const p = v < 0 ? [0, 0, 0, 0] : KNOCHEN[v]; G[i].position.set(x - p[1], y - p[2], z - p[3]); if (v >= 0) G[v].add(G[i]); });
    const fest = G.map((b) => b.position.clone()), koerper = new T.SkinnedMesh(haut(), W.dingFarbe); koerper.add(G[0]); gruppe.add(koerper); gruppe.updateMatrixWorld(true); koerper.bind(new T.Skeleton(G)); koerper.castShadow = koerper.receiveShadow = true;
    { const g = koerper.geometry, S = g.userData.stufen, ganz = () => g.setDrawRange(...S[0]); koerper.onBeforeShadow = () => g.setDrawRange(...S[2]); koerper.onAfterShadow = koerper.onAfterRender = ganz; koerper.onBeforeRender = (_, __, kam) => { if (X.handy && s4.setFromMatrixPosition(koerper.matrixWorld).distanceTo(s3.setFromMatrixPosition(kam.matrixWorld)) > 9.5) g.setDrawRange(...S[1]); }; }
    const felle = new T.InstancedMesh(X.MW.fell, W.dingFarbe, 3), m4 = new T.Matrix4(), eu = new T.Euler(); felle.frustumCulled = false; felle.receiveShadow = true; for (let i = 0; i < 3; i++) { felle.setColorAt(i, FC.set(TFARBE[i])); } G[WAGEN].add(felle);
    const farbe = X.regenstueck(7); farbe.position.set(0, .34, .5); farbe.rotation.x = .1; G[RU3].add(farbe);
    const P = RUHE(), Z = RUHE(); let alt = -1, artAlt = "", artZeit = 0, rollen = 0, blinz = 2, schlagAlt = 1;
    const arm = (o, hand, dir, seite) => {                // Zwei-Knochen-Arm: Schulter → Handgelenk
      s0.set(...hand); let d = s0.length(); const dd = klemm(.12, LO + LU - .005, d); s0.multiplyScalar(dd / d); s1.copy(s0).normalize(); const a = acos(klemm(-1, 1, (LO * LO + dd * dd - LU * LU) / (2 * LO * dd)));
      s2.set(seite * .9, -.5, -.35); s2.addScaledVector(s1, -s2.dot(s1)).normalize(); s3.copy(s1).multiplyScalar(cos(a)).addScaledVector(s2, sin(a));
      q0.setFromUnitVectors(UNTEN, s3); G[o].quaternion.copy(q0); s4.copy(s0).addScaledVector(s3, -LO).normalize(); q1.setFromUnitVectors(UNTEN, s4); G[o + 1].quaternion.copy(q0).invert().multiply(q1); s2.set(...dir).normalize(); q2.setFromUnitVectors(VORN, s2); G[o + 2].quaternion.copy(q1).invert().multiply(q2);
    };
    const mische = (k) => { for (const n in P) if (Array.isArray(P[n])) P[n].forEach((v, i) => { P[n][i] = v + (Z[n][i] - v) * k; }); else P[n] += (Z[n] - P[n]) * k; };
    const schlagZu = (i, u, seite) => {                   // u 0 ausholen, .45 Aufschlag, 1 zurück
      const [tx, , tz] = TROMMEL[i], hoch = u < .28 ? weich(u / .28) : u < .45 ? 1 - ((u - .28) / .17) ** 2 : .32 * sin(teil(u, .45, 1) * PI), h = seite < 0 ? "hl" : "hr", s = seite < 0 ? "sl" : "sr", dx = tx - seite * .35;
      Z[h] = [dx * .42, -.33 + .78 * hoch, .42 - .1 * hoch]; Z[s] = [dx * .62, -.34 + 1.15 * hoch, tz * .62 - .25 * hoch]; Z.rumpf[1] = tx * .28; Z.rumpf[0] = .16 - .3 * hoch; Z.kopf[1] = tx * .18; Z.kopf[0] = .1 - .24 * hoch; Z.ry = .06 * hoch;
    };
    // art, Zeit, Stärke 0..1. trommel0..2: Stärke ist der Ablauf eines Schlags
    function haltung(art = "steht", t = 0, st = 1) {
      const dt = alt < 0 ? 1 / 60 : klemm(0, .1, t - alt); const neu = alt < 0; alt = t; if (art !== artAlt) { artAlt = art; artZeit = t; schlagAlt = art.startsWith("trommel") ? 0 : 1; } const a = t - artZeit, s = (q, p = 0) => sin(t * q + p); Object.assign(Z, RUHE()); let k = 13;
      const takt = abs(s(6.5)), T3 = /^trommel([0-2])/.exec(art);
      // Grundleben: atmen, mit dem Kopf im Takt nicken, Rüssel und Ohren wiegen
      Z.ry = .012 * s(3); Z.kopf = [.05 * s(3.2), .16 * s(.9), .06 * s(1.7)]; Z.ohr = .14 * s(2.3) + .1 * max(0, s(5)); Z.ruessel = .09 * s(1.6); Z.rz = .1 * s(1.1); Z.ek = .03 * s(3.2); Z.sw = .22 * s(2.6); Z.hl[1] += .04 * s(3); Z.hr[1] += .04 * s(3, 1);
      if (T3) { k = 34; const i = +T3[1], seite = i === 0 ? -1 : i === 2 ? 1 : floor(t / .9) % 2 ? 1 : -1; schlagZu(i, st, seite); Z.mund = st > .3 && st < .8 ? .6 : .1; Z.braue = .02; Z.ek = .07 * sin(st * PI); if (schlagAlt < .42 && st >= .42) { puls[i] = 1; glut[i] = 1; } schlagAlt = st; }
      else if (art === "fahrt") { Z.wx = .018 * s(9); Z.wy = .03 * abs(s(8)); Z.wz = .014 * s(6.1); Z.hl[1] += .16 * max(0, s(6.5)); Z.hr[1] += .16 * max(0, -s(6.5)); Z.ry += .04 * takt; Z.mund = .12; Z.kopf[2] = .12 * s(3.25); }
      else if (art === "holt") { k = 11; Z.hr = [.2, .52, -.1]; Z.sr = [.2, .9, -.35]; Z.hl = [-.34, -.12, .5]; Z.sl = [-.1, .25, 1]; Z.rumpf = [-.16, .42, 0]; Z.kopf = [.02, -.3, -.1]; Z.ry = .06; Z.braue = -.015; Z.brx = .2; Z.mund = .15; Z.ruessel = -.35; Z.bl = -.3; }
      else if (art === "wirft") { k = 30; const u = weich(min(1, a / .16)), z = teil(a, .22, .7); Z.hr = [.1, .52 - .86 * u, .2 + .48 * u]; Z.sr = [0, .6 - .9 * u, 1]; Z.hl = [-.42, -.1, -.1]; Z.sl = [-.5, .1, .6]; Z.rumpf = [.34 * u * (1 - z * .6), -.3 * u, 0]; Z.kopf = [-.16, .2, 0]; Z.mund = .8 * (1 - z); Z.ruessel = .3; }
      else if (art === "treffer") { k = 18; Z.hl = [-.5, .42 + .1 * s(23), .15]; Z.hr = [.5, .42 - .1 * s(23), .15]; Z.sl = [-.5, .8, .2 + s(20)]; Z.sr = [.5, .8, .2 - s(19)]; Z.mund = 1; Z.lid = .02; Z.braue = .07; Z.kopf = [-.15, .3 * s(15), .2 * s(12)]; Z.ohr = .5 * s(18); Z.ruessel = -.4 + .2 * s(14); Z.wz = .09 * s(13) * Math.exp(-a * 1.1); Z.wy = .22 * abs(s(9)) * Math.exp(-a * 1.6); Z.bl = .5 * s(16); Z.br = -.5 * s(16); Z.kipp = a < 1.1 ? weich(a / 1.1) * 2 * PI : 0; if (a >= 1.1) P.kipp = 0; }
      else if (art === "benommen") { k = 8; Z.hl = [-.26, -.62, .2]; Z.hr = [.26, -.62, .2]; Z.sl = [-.2, -.7, .6]; Z.sr = [.2, -.7, .6]; Z.lid = .62; Z.mund = .3; Z.braue = .03; Z.brx = -.3; Z.kopf = [.16 + .14 * s(2.6), .2 * cos(t * 2.6), .3 * s(2.6, 1)]; Z.rumpf = [.12, 0, .12 * s(2.6)]; Z.ruessel = .25; Z.rz = .3 * s(1.3); Z.ohr = -.35; }
      else if (art === "sieg") { Z.hr = [.36 + .06 * s(9), .58, .1]; Z.sr = [.35 * s(9), 1, .1]; Z.hl = [-.2, -.22, .46]; Z.mund = .7; Z.kopf = [-.06, .1 * s(2), .14 * s(4.5)]; Z.ry = .05 * takt; Z.braue = .035; Z.ruessel = -.12 + .15 * s(4.5); Z.ohr = .3 * s(4.5); Z.lid = .2; Z.rumpf = [0, 0, .06 * s(4.5)]; }
      else if (art === "klatscht") { const w = abs(s(8)); Z.hl = [-.0 - .22 * w + .24, -.08, .5]; Z.hr = [.22 * w - .24, -.08, .5]; Z.sl = [-.5, 1, .25]; Z.sr = [.5, 1, .25]; Z.mund = .6; Z.lid = .25; Z.braue = .03; Z.kopf = [.06 * s(16), 0, .1 * s(4)]; Z.ry = .04 * w; Z.ohr = .25 * s(4); }
      else if (art === "tanzt") { const r = s(6.5), w = abs(r); Z.hl = [-.34, .2 + .36 * r, .28]; Z.hr = [.34, .2 - .36 * r, .28]; Z.sl = [-.3, .9, .3]; Z.sr = [.3, .9, .3]; Z.rumpf = [0, .3 * s(3.25), .16 * r]; Z.kopf = [0, -.2 * s(3.25), -.24 * r]; Z.ry = .15 * w; Z.bl = .55 * max(0, r); Z.br = .55 * max(0, -r); Z.mund = .85; Z.lid = .3; Z.braue = .04; Z.sw = .5 * r; Z.ek = .1 * r; Z.ohr = .45 * r; Z.ruessel = .22 * r; Z.rz = .3 * s(3.25); Z.wy = .04 * w; }
      else if (art === "lacht") { Z.kopf = [-.28 + .07 * s(17), 0, .06 * s(3)]; Z.rumpf = [-.1 + .03 * s(17), 0, 0]; Z.ry = .03 * abs(s(17)); Z.mund = 1; Z.lid = .45; Z.braue = .035; Z.hl = [-.02, -.36, .33]; Z.hr = [.02, -.36, .33]; Z.sl = [.9, .2, .5]; Z.sr = [-.9, .2, .5]; Z.ohr = .2 * s(17); }
      else if (art === "lauscht" || art === "wartet") { Z.hr = [.24, .34, .1]; Z.sr = [.5, .8, .1]; Z.kopf = [.05, .1 * s(1.4), .28]; Z.rumpf = [.16, 0, .08]; Z.braue = .03; Z.hl = [-.14, -.34, .42]; Z.ohr = .2; }
      else if (art === "schlaeft") { k = 6; Z.lid = 1; Z.kopf = [.34 + .05 * s(1.9), 0, .2]; Z.rumpf = [.16 + .03 * s(1.9), 0, .06]; Z.hl = [-.14, -.44, .36]; Z.hr = [.14, -.44, .36]; Z.sl = [-.2, -.3, 1]; Z.sr = [.2, -.3, 1]; Z.mund = .25 + .2 * s(1.9); Z.ruessel = .3 + .05 * s(1.9); Z.ohr = -.3; Z.sw = .05 * s(1.9); }
      else if (art === "schreck") { k = 20; Z.hl = [-.5, .36, .2]; Z.hr = [.5, .36, .2]; Z.sl = [-.5, .9, .2]; Z.sr = [.5, .9, .2]; Z.ry = .3 * max(0, sin(min(1, a / .5) * PI)); Z.mund = 1; Z.lid = .02; Z.braue = .08; Z.kopf = [-.1, .15 * s(22), 0]; Z.ohr = .5; Z.ruessel = -.5; Z.bl = .5 * s(18); Z.br = -.5 * s(18); }
      else if (art === "staunt") { k = 9; Z.kopf = [-.42, 0, .1 * s(2)]; Z.rumpf = [-.12, 0, 0]; Z.mund = .55; Z.lid = .02; Z.braue = .07; Z.hl = [-.2, -.05, .45]; Z.hr = [.2, -.05, .45]; Z.sl = [-.3, .9, .4]; Z.sr = [.3, .9, .4]; Z.ruessel = -.2 + .15 * s(4); Z.ohr = .35; }
      else if (art === "reicht") { k = 8; Z.kopf = [-.12 + .16 * s(5), 0, .1]; Z.mund = .45; Z.lid = .25; Z.braue = .035; Z.hl = [-.1, -.2, .42]; Z.hr = [.1, -.2, .42]; Z.sl = [.3, .8, .4]; Z.sr = [-.3, .8, .4]; Z.ruessel = a > .5 ? .5 : -.3; Z.ohr = .2; }
      blinz -= dt; if (blinz < .14 && Z.lid < .3) { Z.lid = 1; if (blinz < 0) blinz = 1.6 + Math.random() * 3; }
      const lid = P.lid; mische(neu ? 1 : e(dt, k)); if (Z.lid === 1) P.lid = lid + (1 - lid) * min(1, dt * 40); if (Z.kipp) P.kipp = Z.kipp;
      // auf die Knochen
      const b = (i) => G[i]; b(WAGEN).position.y = P.wy; b(WAGEN).rotation.set(P.wx, P.kipp, P.wz);
      b(RUMPF).position.copy(fest[RUMPF]).y += P.ry; b(RUMPF).rotation.set(P.rumpf[0] * .5, P.rumpf[1] * .5, P.rumpf[2] * .6); b(BRUST).rotation.set(P.rumpf[0] * .5, P.rumpf[1] * .5, P.rumpf[2] * .4); b(KOPF).rotation.set(...P.kopf);
      b(BL).rotation.set(-P.bl, 0, 0); b(BR).rotation.set(-P.br, 0, 0); b(BL).position.copy(fest[BL]).y -= P.ry * .55; b(BR).position.copy(fest[BR]).y -= P.ry * .55; arm(AL, P.hl, P.sl, -1); arm(AR, P.hr, P.sr, 1);
      b(SW1).rotation.set(0, P.sw * .7, P.sw * .4); b(SW2).rotation.set(0, P.sw, 0); b(EKOPF).rotation.set(P.ek, 0, P.rz * .12); b(RU1).rotation.set(P.ruessel * .25, 0, P.rz * .25); b(RU2).rotation.set(P.ruessel * .3, 0, P.rz * .35); b(RU3).rotation.set(P.ruessel * .35, 0, P.rz * .3); b(OHRL).rotation.y = -P.ohr; b(OHRR).rotation.y = P.ohr;
      b(LID).scale.set(1, max(.001, P.lid), P.lid < .06 ? .001 : 1); b(LID).position.copy(fest[LID]).y += .12 * (1 - P.lid); b(MUND).scale.set(.55 + .45 * P.mund, max(.001, P.mund), P.mund < .04 ? .001 : 1); b(BRAUE).position.copy(fest[BRAUE]).y += P.braue; b(BRAUE).rotation.x = P.brx * .2;
      for (let i = 0; i < 3; i++) { glut[i] *= Math.exp(-dt * 3.2); puls[i] = max(0, puls[i] - dt * 4); const [x, y, z, rz] = TROMMEL[i], gr = (i === 1 ? 1.07 : 1) * (1 + .22 * sin(puls[i] * PI)); m4.makeRotationFromEuler(eu.set(.593, 0, rz, "ZXY")); m4.scale(s0.set(gr, 1 + glut[i] * 2, gr)); m4.setPosition(x, y, z); felle.setMatrixAt(i, m4); felle.setColorAt(i, FC.set(TFARBE[i]).lerp(FW, .12 * glut[i]).multiplyScalar(.62 + 1.15 * glut[i])); }
      felle.instanceMatrix.needsUpdate = felle.instanceColor.needsUpdate = true;
    }
    return { gruppe, haltung, kopf: G[KOPF], farbe, knochen: G, netz: koerper,
      leuchten(i, w = 1) { glut[i] = max(glut[i], w); }, trommelOrt(i, ziel = V()) { const [x, y, z] = TROMMEL[i]; gruppe.updateMatrixWorld(true); return ziel.set(x, y + .1, z + .05).applyMatrix4(G[WAGEN].matrixWorld); },
      rollen(weg) { rollen -= weg / .44; G[RADV].rotation.x = G[RADH].rotation.x = rollen; } };
  }

  // ---------- Karte und Filme ----------
  let toko = null, stueck = null, bogen = null, dreck = null, feder = 0; const BX = 4.2, BZ = -9.9, L0 = V(), L1 = V(), FB = ["#f2483f", "#ff9a2e", "#ffd836", "#58c94a", "#3fc8e8", "#4a6cf0", "#a45be8"];
  function regenbogen() {                                // sieben Streifen über der Insel, geholte Farben leuchten, die übrigen sind blass
    const n = 48, p = [], c = [], ix = []; for (let k = 0; k < 7; k++) for (let i = 0; i <= n; i++) { const w = (i / n - .5) * PI * 1.06; for (const r of [13.4 - k * .62, 13.4 - (k + 1) * .62]) { p.push(sin(w) * r, cos(w) * r, 0); c.push(1, 1, 1, 1); } if (i < n) { const a = (k * (n + 1) + i) * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); m.position.set(0, -3, -24); m.renderOrder = -1; m.visible = false; return m;
  }
  function bogenFarben(blau, t) {                        // blau 0..1: so weit ist der blaue Streifen schon von links gewachsen
    const a = bogen.geometry.attributes.color, n = 49; for (let k = 0; k < 7; k++) { FC.set(FB[k]); for (let i = 0; i < n; i++) { const u = i / (n - 1), da = k < 5 ? 1 : k === 5 ? weich((blau * 1.15 - u) / .15) : 0, rand = weich(u / .08) * weich((1 - u) / .08), hell = k === 5 && blau < 1.1 ? 1 + 1.6 * Math.exp(-(((blau * 1.15 - .1 - u) / .09) ** 2)) * (blau > 0 ? 1 : 0) : 1, f = .94 + .06 * sin(t * 3 + i * .5 + k); for (let j = 0; j < 2; j++) a.setXYZW((k * n + i) * 2 + j, (FC.r * da + .85 * (1 - da)) * hell * f, (FC.g * da + .88 * (1 - da)) * hell * f, (FC.b * da + .92 * (1 - da)) * hell * f, (.34 + .48 * da) * rand); } } a.needsUpdate = true;
  }
  function stellen() {
    if (!toko) { toko = boss(); stueck = X.regenstueck(7); stueck.visible = false; bogen = regenbogen(); dreck = new T.Mesh(X.MW.schale || ersatz(), W.dingFarbe); dreck.visible = false; }
    X.buehne.add(toko.gruppe, stueck, bogen, dreck); for (const g of [toko.gruppe, stueck, bogen]) K.waermen(g); ruhe(); lebt = karte;
  }
  function ruhe() { toko.gruppe.visible = true; toko.gruppe.position.set(BX, .02, BZ); toko.gruppe.rotation.set(0, -.3, 0); toko.gruppe.scale.setScalar(.92); if (toko.farbe) toko.farbe.visible = true; stueck.visible = bogen.visible = dreck.visible = false; }
  const MUSTER = [0, 1, 2, 1, 0, 2, 1, -1];              // gemütlicher Rhythmus auf der Karte
  function trommeln(t, tempo, muster = MUSTER) { const q = t * tempo, i = muster[floor(q) % muster.length]; if (i < 0) toko.haltung("steht", t); else toko.haltung("trommel" + i, t, q % 1); return i; }
  function karte(dt, t, film) { if (film) return; trommeln(t, 1.9); }
  const weg = () => { lebt = null; for (const m of [toko && toko.gruppe, stueck, bogen, dreck]) if (m) X.buehne.remove(m); };

  const PLATZ = [[-1.75, 13.9], [1.85, 14.7], [-2.35, 12.9]], HELD = [.1, 15.2], TW = [.2, 11.3];
  const einmal = X.einmal, ton = X.ton, F = K.F, glitzer = (dt, je = 40) => F.spur("blau", "glitzer", stueck.position, dt, je, { farbe: ["#4a6cf0", "#a8c4ff", "#ffffff"], weite: .5, gross: 1.5 });
  // Figur tanzt, ob sie will oder nicht: hüpft im Takt, dreht sich, Arme hoch
  function tanz(f, t, ph, wild = 1) { X.haltung(f, "jubel", t * .93 + ph, .9 * wild); const g = f.gruppe, k = f.koerper || f.k; k.rotation.z = sin(t * 6.5 + ph * 3) * .2 * wild; if (f.hals && f.hals !== k) f.hals.rotation.z = -sin(t * 6.5 + ph * 3) * .22 * wild; (f.beine || []).forEach((b, i) => { b.oben.rotation.x = max(0, sin(t * 6.5 + ph * 3 + i * PI)) * .9 * wild; }); return g; }
  const ringe = (i, staerke = 1) => { toko.trommelOrt(i, L0); F.ring(L0, { farbe: TFARBE[i], von: .25, bis: 1.05 * staerke, dauer: .5, stehend: true }); F.stoss("stern", L0, { farbe: [TFARBE[i], "#ffffff"], zahl: 5, kraft: .9, gross: 1.1, richtung: { x: 0, y: 1.4, z: .6 } }); };
  const KLANG = [1, 4, 7]; let schlagNr = -1; const schlag = (t, tempo, muster, laut = .5) => { const q = floor(t * tempo), i = muster[q % muster.length]; if (q !== schlagNr) { schlagNr = q; if (i >= 0) { ringe(i); ton.leiter(KLANG[i], laut); ton.schritt(1.7); } } return i; };

  const anfang = {
    dauer: 12.6,
    start() { for (const q of X.gaeste) q.gruppe.visible = false; toko.gruppe.visible = true; toko.gruppe.scale.setScalar(1); toko.gruppe.position.set(TW[0], 0, TW[1]); toko.gruppe.rotation.set(0, 0, 0); if (toko.farbe) toko.farbe.visible = false; stueck.visible = false; stueck.scale.setScalar(1); bogen.visible = false; schlagNr = -1; },
    bild(f, dt, t, hoch) {
      const w = hoch ? 1 : 0, b = toko.gruppe, s = K.spieler, g = s.gruppe, SCHNELL = [0, 2, 1, 0, 2, 1, 1, 2];
      // Das blaue Stück fällt vom Himmel, prallt von der Krone ab, der Rüssel schnappt es
      if (f < 5.05) {
        stueck.visible = f > .5; const u = teil(f, .5, 3.05); if (f < 3.05) { stueck.position.set(-6.5 + 6.7 * u, 13 - 2 * u - 8 * u * u, -15 + 26.35 * u); stueck.scale.setScalar(3.4 - 2.4 * u); stueck.rotation.set(f * 3, f * 2, f * 4); if (stueck.visible) glitzer(dt, 80); }
        else if (toko.farbe) { const v = teil(f, 3.05, 4.55); toko.farbe.getWorldPosition(L1); stueck.position.set(TW[0], 3, TW[1]).lerp(L1, weich(teil(v, .35, 1))); stueck.position.y += 1.5 * sin(v * PI); stueck.rotation.set(sin(v * PI) * 2, v * 2 * PI, 0); glitzer(dt, 30); }
      } else { stueck.visible = false; if (toko.farbe) { toko.farbe.visible = true; toko.farbe.getWorldPosition(L1); F.spur("blau", "glitzer", L1, dt, 12, { farbe: ["#4a6cf0", "#ffffff"], weite: .45, gross: 1.2 }); } }
      // Toko: schläft, erschrickt, freut sich, trommelt los, fährt davon
      if (f < 3.05) toko.haltung("schlaeft", t); else if (f < 3.95) toko.haltung("schreck", t); else if (f < 5) toko.haltung("staunt", t); else if (f < 6.2) toko.haltung("lacht", t);
      else if (f < 11.1) { const i = SCHNELL[floor(t * 4.4) % 8]; toko.haltung("trommel" + i, t, t * 4.4 % 1); schlag(t, 4.4, SCHNELL); } else toko.haltung("lacht", t);
      if (f > 9.6) { const u = teil(f, 9.6, 12.6), W_ = X.insel.WEG, los = W_.findIndex((p) => p.z < 10.9), k = los + u * u * ((W_.length - 30) * .62 - los), i = floor(k), p = W_[i], n = W_[i + 1], q = k - i; L0.set(p.x + (n.x - p.x) * q, 0, p.z + (n.z - p.z) * q); const x0 = b.position.x, z0 = b.position.z; b.position.lerp(L0, e(dt, 3.5)); b.position.y = X.insel.gehen(b.position.x, b.position.z); const d = hypot(b.position.x - x0, b.position.z - z0); toko.rollen(d); if (d > .004) X.drehen(b, Math.atan2(x0 - b.position.x, z0 - b.position.z), e(dt, 5)); if (d > .01) { X.staub(b.position.x - .8, .2, b.position.z + 1, dt, 20); } }
      // Gäste: erst wundern sie sich, dann tanzen alle, ob sie wollen oder nicht
      X.gaeste.forEach((q, i) => { const [x, z] = PLATZ[i], h = q.gruppe; h.visible = f > 1.9 && (i !== 1 || f > 3.6) && (i !== 2 || f < 6.2 || f > 7.7); if (f > 7.7 && f < 9.6) h.position.set([-1.15, 1.15, .1][i], 0, [16.3, 16.1, 17.3][i]); else h.position.set(x, 0, z); if (f < 3.05) { X.schau(h, TW[0], TW[1]); X.haltung(q, i === 1 ? "winkt" : "steht", t + i); } else if (f < 6.35) { X.schau(h, TW[0], TW[1], e(dt, 7)); X.haltung(q, f < 4 ? "schreck" : "steht", t + i, teil(f, 3.05, 3.6)); } else { if (i === 1) h.rotation.y += dt * 5.5; else X.schau(h, TW[0], TW[1], e(dt, 4)); tanz(q, t, i * .4); } });
      g.visible = f > 1.9; if (f < 11) g.position.set(HELD[0], 0, HELD[1]); if (f < 6.35) { X.schau(g, TW[0], TW[1]); X.haltung(s, f > 3.05 && f < 4 ? "schreck" : "steht", t, teil(f, 3.05, 3.6)); } else if (f < 8.9) { g.rotation.y += dt * 4.2; tanz(s, t, 1.3); }
      else if (f < 11) { X.schau(g, b.position.x, b.position.z, e(dt, 9)); const z = 1 - teil(f, 9.2, 9.9); tanz(s, t, 1.3, max(.001, z)); if (z <= 0) { X.haltung(s, "steht", t); g.position.y = abs(sin((f - 9.9) * 9)) * .12; } }
      else { const u = teil(f, 11, 12.6); g.position.set(HELD[0] - .5 * u, 0, HELD[1] - 5.2 * u * (.6 + .4 * u)); X.schau(g, g.position.x - .1, g.position.z - 1, e(dt, 9)); X.haltung(s, "lauf", t); }
      einmal("fall", .6, () => ton.abflug()); einmal("bonk", 3.05, () => { ton.knall(); F.ruck(.45); F.stoss("stern", { x: TW[0], y: 3, z: TW[1] }, { farbe: ["#4a6cf0", "#ffffff", "#ffd23f"], zahl: 16, kraft: 1.3, gross: 1.3 }); F.stoss("blatt", { x: TW[0], y: 2.7, z: TW[1] }, { farbe: ["#35b04a", "#b4ec5a"], zahl: 9, kraft: 1 }); }); einmal("fang", 4.55, () => { ton.ring(); F.stoss("strahl", L1, { farbe: ["#7aa4ff", "#ffffff"], zahl: 12, kraft: 1.2 }); }); einmal("lach", 5.1, () => ton.kichern()); einmal("weg", 9.65, () => { ton.anja(); F.ruck(.2); }); einmal("mut", 10, () => { ton.booster(); F.stoss("strahl", { x: HELD[0], y: 1.6, z: HELD[1] }, { farbe: "#fff0a8", zahl: 9 }); });
      const kx = b.position.x, kz = b.position.z, sx = stueck.position.x, sy = stueck.position.y, sz = stueck.position.z;
      X.einstellung([
        [1.9, [-3.6, 9.5, 28], [-1.6, 6.5, 24], [-1, 5.2, 0], [-.4, 4.2, 4], 52, 48],                          // die Insel, ein blauer Streifen fällt herab
        [3.6, [2.5, 2.1, 15.7 + w * .6], [2.1, 2.1, 15.1 + w * .6], [TW[0], 2.0, TW[1]], [TW[0], 2.15, TW[1]], 50, 46],        // Toko schläft, das Stück trifft ihn
        [5.0, [-1.2, 1.6, 14.4 + w * .4], [-.9, 1.75, 14.1 + w * .4], [TW[0], 2.5, TW[1]], [TW[0], 2.75, TW[1] - .3], 50, 46],     // er staunt, der Rüssel schnappt zu
        [6.2, [1.0, 2.25, 15.2], [.7, 2.2, 14.7], [TW[0], 2.0, TW[1]], [TW[0], 2.05, TW[1]], 44, 38],                          // Nah: er hat eine Idee
        [7.7, [-1.1, 3.9, 19.8 + w], [-.5, 3.5, 19.4 + w], [.1, 1.4, 12.7], [.1, 1.45, 12.7], 52 + 6 * w, 50 + 6 * w],                // alle tanzen
        [9.6, [-1.7, 3.0, 10.2], [-1.4, 2.8, 10.5], [.1, .9, 15], [.1, .95, 15], 54 + 6 * w, 50 + 6 * w],                        // über Tokos Schulter: auch die Figur
        [10.4, [1.7, 1.7, 14.3], [1.4, 2.1, 14.5], [kx, 1.45, kz - .3], [kx, 1.45, kz - .3], 60, 56],                     // er fährt los
        [11, [.75, .7, 11.9], [.6, .9, 12.4], [.1, 1.35, 15.2], [.1, 1.45, 15.2], 58, 54],                                     // die Figur stampft auf
        [12.6, [-.5, 2.2, 18 + w], [0, 12, 27], [g.position.x, 1, g.position.z], [0, 0, 3], 50, 46],
      ], t);
    },
    ende() { X.held.gruppe.visible = true; ruhe(); },
  };
  const DREH = -.5, vor = (q, y, v) => [BX + q * cos(DREH) + v * sin(DREH), y, BZ - q * sin(DREH) + v * cos(DREH)];   // Ort vor Toko: q zur Seite, v nach vorn. Er schaut schräg über die Insel, nicht gegen den Bananenstand
  const schluss = {
    dauer: 13,
    start() { for (const q of X.gaeste) q.gruppe.visible = false; const bx = BX, bz = BZ; toko.gruppe.visible = true; toko.gruppe.scale.setScalar(1); toko.gruppe.position.set(bx, 0, bz); toko.gruppe.rotation.set(0, DREH, 0); if (toko.farbe) toko.farbe.visible = true; stueck.visible = false; bogen.visible = false; bogenFarben(0, 0); schlagNr = -1; },
    bild(f, dt, t, hoch) {
      const w = hoch ? 1 : 0, b = toko.gruppe, s = K.spieler, g = s.gruppe, bx = BX, bz = BZ, FEST = [0, 2, 1, -1, 0, 0, 1, 2];
      if (f < 7.9) {                                      // am Ende des Weges
        toko.haltung(f < 1.9 ? "benommen" : f < 3.2 ? "lacht" : f < 5 ? "reicht" : f < 5.9 ? "sieg" : "klatscht", t);
        const ort = [vor(-2.7, 0, 2.6), vor(1.8, 0, 1.7), vor(2.1, 0, 1.3)]; X.gaeste.forEach((q, i) => { const h = q.gruppe; h.visible = i === (f < 5 ? 1 : 0); h.position.set(...ort[i]); X.schau(h, bx, bz); X.haltung(q, f < 1.9 ? "steht" : f < 3.2 ? "klatschen" : "jubel", t + i * .4, .7); });
        g.visible = true; g.position.set(...vor(-1.48, 0, 1.95)); X.schau(g, bx, bz); if (f < 1.9) X.haltung(s, "steht", t); else if (f < 3.2) tanz(s, t, 0, .8); else X.haltung(s, f < 4.4 ? "steht" : "hebt", t);
        if (toko.farbe && f > 3.95) { toko.farbe.visible = false; stueck.visible = f < 7.72; if (!this.da) { this.da = true; toko.farbe.getWorldPosition(L1); this.von = L1.clone(); } const u = teil(f, 3.95, 6.3), v = u * u, kopf = .1 + .9 * teil(f, 6.3, 7.7), bw = (kopf - .5) * PI * 1.06; L0.set(sin(bw) * 9.99, cos(bw) * 9.99 - 3, -23.7);   // fliegt ans linke Ende des Bogens und malt den blauen Streifen hinein
          stueck.position.copy(this.von).lerp(L0, v); stueck.position.x += sin(u * 7) * .9 * (1 - u) * min(1, u * 5); stueck.position.y += sin(u * PI) * 3.2; stueck.rotation.set(0, f * 5 * (1 - u), u < 1 ? sin(f * 3) * .3 : -bw); stueck.scale.setScalar(1 + 1.3 * v); glitzer(dt, 70); } else this.da = false;
        bogen.visible = f > 5.1; const blau = f < 6.3 ? 0 : (.2 + .9 * teil(f, 6.3, 7.7)) / 1.1; bogen.material.opacity = weich(teil(f, 5.1, 5.8)); if (bogen.visible) bogenFarben(blau, t);
      } else {                                            // Fest auf dem Platz
        einmal("fest", 7.9, () => { X.schnitt(); ton.rekord(); b.position.set(0, 0, 11.6); b.rotation.y = 0; if (toko.farbe) toko.farbe.visible = false; }); stueck.visible = false; bogen.visible = true; bogen.material.opacity = 1; bogenFarben(1.2, t);
        if (f < 9.7) toko.haltung("tanzt", t); else { const i = FEST[floor(t * 3.4) % 8]; if (i < 0) toko.haltung("tanzt", t); else toko.haltung("trommel" + i, t, t * 3.4 % 1); schlag(t, 3.4, FEST, .35); }
        X.gaeste.forEach((q, i) => { const h = q.gruppe; h.visible = i > 0 || f > 10; h.position.set([-2.3, 1.8, 2.5][i], 0, [13, 13.2, 11.9][i]); h.rotation.y = PI + sin(t * 2.2 + i) * .6; tanz(q, t, i * .4); }); g.visible = true; g.position.set(-.95, 0, 14.2); g.rotation.y = PI + sin(t * 2.2) * .5; tanz(s, t, 1.3); X.feuerwerk(dt, .5);
      }
      einmal("lacht", 1.9, () => ton.kichern()); einmal("gib", 3.95, () => { ton.booster(); F.stoss("strahl", L1, { farbe: ["#7aa4ff", "#ffffff"], zahl: 14, kraft: 1.5 }); }); einmal("hoch", 4.8, () => ton.abflug()); einmal("blau", 6.35, () => { ton.stufe ? ton.stufe() : ton.ring(); });
      const sp = stueck.position, u = weich(teil(f, 5.0, 6.2));
      X.einstellung([
        [1.9, vor(.35, 1.6, 7.9 + w * 1.2), vor(0, 1.7, 7.5 + w * 1.2), vor(0, 1.5, 0), vor(0, 1.6, 0), 57 + 12 * w, 54 + 13 * w],           // Toko ist ganz schwindlig
        [3.2, vor(1.3, 2.1, 4.1), vor(1, 2.1, 3.6), vor(0, 2, 0), vor(0, 2, 0), 46, 40],                        // dann muss er lachen
        [5.0, vor(.05, 1.3, 7.3 + w * 1.4), vor(.05, .95, 7.7 + w * 1.4), vor(0, 2.4, 0), vor(0, 3.1, 0), 55 + 11 * w, 56 + 12 * w],            // der Rüssel gibt das Blau her
        [7.9, [2, 2.5, .9], [1.5, 3.4, 4], [sp.x * (1 - u) + 1 * u, min(sp.y, 6) * (1 - u) + 5.6 * u, sp.z * (1 - u) - 24 * u], [1, 5.6, -24], 60 + 8 * w, 66 + 10 * w],  // zum Himmel, der Streifen leuchtet auf
        [10, [.6, 1.7, 19.6 + w], [.2, 1.9, 20 + w], [.1, 1.6, 12.6], [0, 1.75, 12.4], 54 + 5 * w, 52 + 5 * w],                               // alle tanzen, diesmal freiwillig
        [13, [.3, 2, 19 + w], [0, 9.5, 31], [0, 1.9, 12], [0, 5.2, -4], 52, 56 + 6 * w],
      ], t);
    },
    ende() { X.held.gruppe.visible = true; bogen.material.opacity = 1; ruhe(); },
  };

  return {
    boss, stellen, weg,
    darsteller: () => toko ? [[toko.gruppe, 2.7, 1.7], [stueck, 1.4, 0], [bogen, 30, 0]] : [],
    filme: { anfang, schluss },
  };
}

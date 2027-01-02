// Abenteuer, Welt 2 (Bauernhof, Rot): Karteninsel, Filme und Graf Gockel auf seinem Traktor. Aufbau in studio/ab-AUFTRAG.md
// Modelle aus modelle/abenteuer-w2.bin (studio/quellen/ab2/*.py)
const Z0 = { karte: null };                               // karte(dt, t, film): bewegt den Gockel neben Station 6, gesetzt von bild()
export const PLAN = {
  orte: [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.3, -5.6], [1.5, -9.2]], start: [0, 12.4], bad: [3.1, -11.9], becken: false,
  bach: [[7.8, -6.1], [6.2, -5.7], [4.2, -5.5], [2.1, -5.2], [.4, -4.2], [-1.2, -2.7], [-3.4, -2.1], [-6.2, -2.5], [-9.8, -1.5]],
  huegel: [[-5.6, -13.6, 4.4, 1.2], [8, 7.6, 3.2, .8], [-8, 7.6, 3, .8], [8.3, -6.6, 2.4, 1.9], [7.4, -9.6, 3, .8], [-7.9, -6.6, 2.4, 1], [7, -15.4, 3.2, 1.3], [7.2, 2, 1.9, .5], [-7, 13.9, 3, .7], [7.4, 14.5, 3, .7]],
  lage: [[], [2.1, -.7], [-2.1, -.5], [1.9, -.5], [-1.9, -.8], [1.5, -2.7]],
  boden: { grund: "#6aa83a", flecken: ["#a8cc3c", "#4fa044", "#c8d84a", "#62ae40"], huegel: "#dce45a", halme: ["rgba(216,232,90,.42)", "rgba(40,116,60,.34)", "rgba(168,206,60,.4)", "rgba(246,236,130,.34)"], weg: ["#2e6e3a", "#8a4e34", "#cf8e58", "#efbd7c", "#ffdfa0"], platten: ["#e0a878", "#d89a78", "#f0c890", "#cf9c88"], blueten: ["#ff5a48", "#fff6e0", "#ff5a48", "#ffd84a"], schatten: "#4a6a68" },
  klippe: [, , "#9a5434", "#e8a060", "#cc7a4c", "#b0607a"], ton: [1.42, 1.27, 1.08], gras: { unten: "#4a8a3c", oben: "#dcea66" }, himmel: { nah: "#a8b4e8", fern: "#f4dccc" },
  stimmung: { farbe: "#fff6e6", saett: 1.03, kontrast: 1.03, glanz: .24, licht: 1.95, himmel: .9 },
  pflanzen({ setze, umriss, wegAn, nah, z01, hoehe, BACH, BR, MITTE, BAD, dinge, handy }) {
    const { sin, cos, PI, atan2, hypot } = Math, zug = (x0, z0, x1, z1, n) => { const ry = -atan2(z1 - z0, x1 - x0), g = hypot(x1 - x0, z1 - z0) / n / 1.5; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; setze("zaun", x, z, g, ry, { r: .5 }); } };
    setze("huehnerhaus", -4.45, 6.2, .92, .5, { y: 0, r: 1.7 }); setze("heuturm", 5, 3.9, .88, -.2, { r: 1.7 }); setze("koben", -5.2, 1.1, .95, .4, { y: 0, r: 1.9 }); setze("maisfeld", 5, -2.7, .98, -.12, { r: 1.8 }); setze("maisfeld", 7.2, -1.5, .9, .2, { r: 1.7 }); setze("vogelscheuche", 4.3, -.55, .92, -.25, { r: .6 });
    setze("garage", -4.9, -6.9, .95, .42, { r: 1.7 }); setze("misthaufen", BAD[0] + .5, BAD[1] - .6, 1.05, .3, { y: -.03, r: 1.7 }); setze("scheune", -4.9, -12.9, 1, .4, { r: 3 }); setze("windrad", 6.5, -8.6, .92, -.35, { r: 1.5 });
    setze("bruecke", BR.x, BR.z, .97, atan2(-BR.tz, BR.tx), { y: 0, r: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0, r: 0 });
    for (const [x, z, s, r] of [[-6.9, -4.1, .8, .9], [-1.1, -13.6, .78, 2.4], [6.1, 8.3, .8, -1]]) setze("kuh", x, z, s, r, { r: .8 });
    for (const [x, z, s, r] of [[4.3, 7.5, .8, 1], [5, 7.9, 1, 2], [4.9, 7.1, .65, 4], [-3.9, -9.1, .8, 0], [-3.3, -9.5, .6, 2]]) setze("kuerbis", x, z, s, r, { r: .4 });
    for (const [n, x, z, s, r] of [["milchkanne", -3.5, -.1, .8, 0], ["milchkanne", -3.1, -.4, .65, 1], ["kiste", 4.2, -7.5, .8, .5], ["kiste", -3.5, 9.6, .8, .7], ["ballen", 1.9, -13.9, .9, .3], ["ballen", 5.3, -12.9, .9, 1.2], ["ballen", .2, 5.6, .6, .5], ["nest", -2.9, 5.3, .8, 0]]) setze(n, x, z, s, r, { r: .6 * s });
    zug(-7.3, 4.1, -7.1, 9.4, 4); zug(3.4, 9, 7.6, 10.4, 3); zug(-7.8, -5.6, -5.8, -4.9, 1); zug(6.9, 3, 7.7, 6.2, 2); zug(-2.6, -15.2, .1, -15.6, 2); zug(1.5, -15.2, 5.2, -14.6, 3);
    for (const [n, x, z, s, r = 0] of [["baum", -6.4, 11, 1.1], ["goldbaum", 6.9, 11.9, 1.15, 2], ["baum", -7.7, 3, .95, 1], ["baum", -7.6, -9, 1.1, 3], ["goldbaum", 7.5, .9, .9, 2], ["baum", 7.5, -12.2, 1.15, 5], ["baum", -2.5, -15, .95, 1], ["goldbaum", -8, -11.2, 1.1, 4], ["baum", -7.3, 15.4, 1.2, 2], ["baum", -5.3, 18.8, 1.2, 3], ["goldbaum", 5.6, 18.8, 1.2, 4]]) setze(n, x, z, s, r, { tief: .06, r: 1.1 * s });
    for (let i = 0; i < 40; i++) { const w = i / 40 * PI * 2 + .05, r = umriss(w) * (.93 + .03 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || nah(BACH, x, z)[0] < 1.1 || (z > 17 && Math.abs(x) < 5) || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .3)) continue; setze(i % 6 === 2 ? "fels" : i % 4 === 1 ? "bluetenbusch" : "busch", x, z, .8 + .35 * z01(), i * 1.9, { tief: .1, r: .9 }); }
    for (const [x, z, r] of [[-3.5, 10.1, 1.2], [.9, 3, 3.6], [1.1, -6.6, 3]]) setze("laterne", x, z, .85, r, { r: .3 });
    for (let i = 0; i < (handy ? 22 : 30); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13; z = -13 + z01() * 25; } while (v++ < 30 && (wegAn(x, z) < .25 || nah(BACH, x, z)[0] < 1 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .35))); setze("blumen", x, z, .75 + z01() * .5, z01() * 6, { r: .35 }); }
  },
  malen(g, { px, pz, m, z01, fleck, wegAn }) {            // Äcker, Weizen und Stroh: Felder in Streifen, am Weg ausgespart
    const feld = (x, z, b, t, w, farben, dicht) => { g.save(); g.translate(px(x), pz(z)); g.rotate(w); g.scale(m, m); g.beginPath(); g.roundRect(-b / 2, -t / 2, b, t, .35); g.globalAlpha = .55; g.strokeStyle = "#3a6a34"; g.lineWidth = .22; g.stroke(); g.globalAlpha = 1; g.fillStyle = farben[0]; g.fill(); g.clip();
      for (let i = 0; i * dicht < t; i++) { const y = -t / 2 + (i + .5) * dicht; g.strokeStyle = farben[1]; g.lineWidth = dicht * .5; g.beginPath(); for (let u = -b / 2; u <= b / 2; u += .25) g.lineTo(u, y + .03 * Math.sin(u * 5 + i * 2)); g.stroke(); g.strokeStyle = farben[2]; g.lineWidth = dicht * .16; g.beginPath(); for (let u = -b / 2; u <= b / 2; u += .25) g.lineTo(u, y - dicht * .2 + .03 * Math.sin(u * 5 + i * 2)); g.stroke(); } g.restore(); };
    feld(6.2, -2.3, 4.6, 3.6, -.05, ["#8a5434", "#a86c40", "#d09a5c"], .42); feld(5, 7.7, 3, 1.9, .3, ["#8a5434", "#a86c40", "#c8dc58"], .45); feld(-6.2, 9, 1.8, 4.4, .05, ["#d8a83a", "#f0cc58", "#ffeb98"], .3); feld(-7.2, -9.6, 2.6, 3.4, -.25, ["#d8a83a", "#f0cc58", "#ffeb98"], .3); feld(6.2, -12.6, 2, 2.4, .2, ["#8a5434", "#a86c40", "#c8dc58"], .42);
    fleck(4.9, 4.1, 2.1, "#f0cc58", .8); fleck(3.6, -12.4, 2.4, "#d89a48", .8); fleck(-5.1, 1.6, 1.9, "#a8683c", .75); for (let i = 0; i < 260; i++) { const [x, z, r] = [[4.9, 4.1, 2.1], [3.6, -12.2, 2.4], [-4.6, 6.3, 1.9]][i % 3], w = z01() * 6.28, q = r * z01() ** .5, l = .1 + z01() * .14, a = z01() * 3.14; g.strokeStyle = i % 2 ? "#ffe690" : "#c8912e"; g.lineWidth = m * .025; g.beginPath(); g.moveTo(px(x + Math.sin(w) * q), pz(z + Math.cos(w) * q)); g.lineTo(px(x + Math.sin(w) * q + Math.cos(a) * l), pz(z + Math.cos(w) * q + Math.sin(a) * l)); g.stroke(); }
  },
  dazu({ B, T, W, M, hoehe }) {
    const je = (n, zahl) => { if (!M[n]) return null; const q = new T.InstancedMesh(M[n], W.dingFarbe, zahl); q.frustumCulled = false; q.receiveShadow = true; B.add(q); return q; }, fl = je("windfluegel", 1), HN = [[-2.7, 6.3, 1.2], [-3.1, 7.4, 4], [-5.7, 4.3, 2.5], [-.9, 3.9, 5.2], [3.4, 2.6, .6]], hn = je("henne", HN.length), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3();
    return { schritt(dt, t, film) {
      if (fl) { const w = -.35, r = .78 * .92 + .3; fl.setMatrixAt(0, m.compose(v.set(6.5 + Math.sin(w) * r, hoehe(6.5, -8.6) + 3.5 * .92, -8.6 + Math.cos(w) * r), q.setFromEuler(e.set(0, w, t * .7, "YXZ")), s.setScalar(.92))); fl.instanceMatrix.needsUpdate = true; }
      if (hn) { HN.forEach(([x, z, w], i) => { const a = (t * .8 + i * 1.7) % 4, pick = a < 1.4 ? Math.abs(Math.sin(a / 1.4 * Math.PI * 3)) : 0, lauf = a > 2.4 ? Math.sin((a - 2.4) / 1.6 * Math.PI) : 0, d = w + Math.floor((t * .8 + i * 1.7) / 4) * 2.1, x1 = x + Math.sin(d) * .5 * lauf, z1 = z + Math.cos(d) * .5 * lauf; hn.setMatrixAt(i, m.compose(v.set(x1, hoehe(x1, z1) + .06 * Math.abs(Math.sin(t * 14)) * (lauf > .05 ? 1 : 0), z1), q.setFromEuler(e.set(-.75 * pick, d + Math.PI, 0, "YXZ")), s.setScalar(.95))); }); hn.instanceMatrix.needsUpdate = true; }
      if (Z0.karte) Z0.karte(dt, t, film);
    } };
  },
};
export function bild(X) {
  const { T, M, Bau, W, K } = X, { sin, cos, PI, min, max, abs } = Math;
  // Modell als Netz. Gibt es „name~schatten“, hängt die grobe Form hinten an derselben Geometrie und wirft allein den Schatten (kein zweiter Aufruf im Bild)
  const doppelt = {}; function mitSchatten(n) {
    const a = X.MW[n], b = X.MW[n + "~schatten"]; if (!b) return a; if (doppelt[n]) return doppelt[n]; const g = new T.BufferGeometry(), nv = a.attributes.position.count, na = a.index.count, nb = b.index.count, I = new Uint16Array(na + nb);
    for (const k of ["position", "normal", "color", "art"]) { const u = a.attributes[k], w = b.attributes[k], f = new Float32Array(u.array.length + w.array.length); f.set(u.array); f.set(w.array, u.array.length); g.setAttribute(k, new T.BufferAttribute(f, u.itemSize)); }
    I.set(a.index.array); for (let i = 0; i < nb; i++) I[na + i] = b.index.array[i] + nv; g.setIndex(new T.BufferAttribute(I, 1)); g.setDrawRange(0, na); g.boundingSphere = a.boundingSphere; g.boundingBox = a.boundingBox; g.userData = { geteilt: true, na, nb }; return doppelt[n] = g;
  }
  function netz(n, schatten = true) {
    if (!X.MW || !X.MW[n]) return new T.Mesh(X.form("w2-ersatz", (b) => b.add(X.SO.kugel(.4, 10, 8), "#f2483f", { y: .4 }).geo()), M.matt);
    const g = schatten ? mitSchatten(n) : X.MW[n], m = new T.Mesh(g, W.dingFarbe), { na, nb } = g.userData; m.castShadow = schatten; m.receiveShadow = true; if (nb) { m.onBeforeShadow = () => g.setDrawRange(na, nb); m.onAfterShadow = () => g.setDrawRange(0, na); } return m;
  }

  // Das rote Stück Regenbogen, Ursprung zwischen den Enden (so sitzt es auf dem Kopf und über den Händen)
  function bandNetz() { const g = new T.Group(), m = X.regenstueck(2); m.scale.setScalar(.92); m.position.y = .25; g.add(m); return g; }

  // ---------- Graf Gockel ----------
  // Der Gockel allein: Körper, Kopf (zwei Gesichter), Flügel, rotes Stück Regenbogen als Krone
  function gockelBauen(krone = true) {
    const g = new T.Group(), k = new T.Group(), kopf = new T.Group(), F = [-1, 1].map((s) => { const f = new T.Group(), m = netz("fluegel", false); m.scale.x = s; f.add(m); f.position.set(s * .33, .88, -.06); k.add(f); return f; }), gesicht = netz("kopfzu", false), band = bandNetz();
    k.add(netz("gockel")); kopf.position.set(0, .98, -.07); kopf.add(gesicht); band.position.set(0, .8, .05); band.rotation.x = .16; band.scale.setScalar(.95); band.visible = krone; kopf.add(band); k.add(kopf); g.add(k);
    const q = { kx: 0, kz: 0, y: 0, hx: 0, hy: 0, hz: 0, lx: 0, lz: .15, rx: 0, rz: .15, bz: 0 };   // Haltung, federt ihrem Ziel nach
    return { g, k, kopf, F, band, gesicht, q, auf: false,
      stelle(z, u) { for (const n in q) q[n] += ((z[n] ?? (n === "lz" || n === "rz" ? .15 : 0)) - q[n]) * u; k.rotation.set(q.kx, 0, q.kz); k.position.y = q.y; kopf.rotation.set(q.hx, q.hy, q.hz); F[0].rotation.set(q.lx, 0, -q.lz); F[1].rotation.set(q.rx, 0, q.rz); band.rotation.z = q.bz; const a = !!z.auf; if (a !== this.auf) { this.auf = a; gesicht.geometry = X.MW && X.MW[a ? "kopfauf" : "kopfzu"] || gesicht.geometry; } } };
  }
  // Haltungen des Gockels: Kopfbewegungen ruckweise wie beim Huhn. d: soll er sich umdrehen (1 = zur Kamera)
  const ruck = (t, n = 2.2) => { const a = Math.floor(t * n), f = t * n - a, r = (i) => { const v = sin(i * 12.9898) * 43758.5; return v - Math.floor(v); }; const u = min(1, f * 5); return r(a) + (r(a + 1) - r(a)) * u * u * (3 - 2 * u); };
  const POSE = {
    steht: (t) => ({ y: .02 * sin(t * 3), hy: (ruck(t, 1.1) - .5) * 1.5, hz: (ruck(t + 9, .8) - .5) * .35, hx: .08, lz: .25, rz: .25 }),
    fahrt: (t) => { const um = t % 5.2 > 3.9 ? 1 : 0; return { y: .03 * abs(sin(t * 9)), kx: -.08, hx: .05 + .05 * sin(t * 9), hy: um * 2.3, lx: 1.05, rx: 1.05 + .15 * sin(t * 6), lz: .1, rz: .1 }; },
    holt: (t, s) => ({ kx: .28 * s, y: .1 * s, hx: .22 * s, lx: .4, rx: .4, lz: .4 + 2.2 * s, rz: .4 + 2.2 * s, d: 1, auf: s > .5 }),
    wirft: (t, s) => ({ kx: -.4, y: .05, hx: -.1, lx: 1.5, rx: 1.5, lz: .15, rz: .15, d: 1, auf: 1 }),
    rollt: (t, s) => ({ kx: -.5, y: -.05, hx: .3, lx: 1.1 + .3 * sin(t * 16), rx: 1.1 - .3 * sin(t * 16), lz: .3, rz: .3, d: 1 }),
    kraeht: (t) => ({ kx: .2, y: .015 * abs(sin(t * 22)), hx: .55 + .05 * sin(t * 26), lz: 1.25 + .55 * sin(t * 18), rz: 1.25 + .55 * sin(t * 18), d: 1, auf: 1 }),
    treffer: (t, s) => ({ y: .22 * abs(sin(t * 9)), kz: .2 * sin(t * 11), hz: .35 * sin(t * 17), hx: .25, lz: 1.9 + .5 * sin(t * 24), rz: 1.9 - .5 * sin(t * 24), bz: .5 * sin(t * 13), auf: 1, dreh: 1 }),
    benommen: (t) => ({ kz: .16 * sin(t * 2.6), kx: .1 * cos(t * 2.6), hz: .4 * sin(t * 2.6 - .7), hx: .3 * cos(t * 2.6 - .7), lz: .35 + .1 * sin(t * 3), rz: .35 - .1 * sin(t * 3), bz: .22 * sin(t * 2.6 - 1.2), d: 1, auf: 1 }),
    sieg: (t) => ({ y: .1 * abs(sin(t * 6)), kz: .06 * sin(t * 6), hz: .14 * sin(t * 6), lz: .55, rz: 2.35 + .4 * sin(t * 12), d: 1, auf: t % 1.6 < 1 }),
    klatscht: (t) => { const w = abs(sin(t * 8)); return { y: .03 * w, kz: .05 * sin(t * 4), hz: .1 * sin(t * 4), hx: .05, lx: 1.45, rx: 1.45, lz: .35 * w - .32, rz: .35 * w - .32, d: 1, auf: t % 2 < 1.2 }; },
    sitzt: (t) => ({ hz: .2 * sin(t * 2), hx: .1, hy: .2 * sin(t * 1.3), lz: 1 + .06 * sin(t * 3), rz: 1 - .06 * sin(t * 3), bz: .35, d: 1, auf: t % 3 < 1.1 }),
  };
  const naeher = (a, b, u) => { const d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * u; };
  function boss(krone = true) {
    const gruppe = new T.Group(), fahr = new T.Group(), traktor = netz("traktor"), fuhre = new T.Group(), heu = netz("anhaenger"), G = gockelBauen(krone), ACHSE = 1.5, v = new T.Vector3();
    fuhre.position.set(0, .46, ACHSE); heu.position.set(0, -.46, -ACHSE); fuhre.add(heu); fahr.add(traktor, fuhre, G.g); gruppe.add(fahr); G.g.position.set(0, 1.17, -.1);
    const rad = X.MW && X.MW.raeder ? new T.InstancedMesh(X.MW.raeder, W.dingFarbe, 3) : null, m4 = new T.Matrix4(), qt = new T.Quaternion(), e = new T.Euler(), s3 = new T.Vector3(); if (rad) { rad.frustumCulled = false; rad.receiveShadow = true; gruppe.add(rad); }
    const ACHSEN = [[-.1, .68, .8], [-1.72, .44, .64], [1.5, .46, .7]]; let roll = 0, alt = 0, hop = 0;
    const o = { gruppe, kopf: G.kopf, band: G.band, gockel: G.g, heu: fuhre, figur: G, tempo: null,   // tempo: eigene Fahrt in m/s (Filme), sonst nach der Haltung
      haltung(art, t, s = 1) {
        const dt = max(0, min(.05, t - alt)); alt = t; const z = (POSE[art] || POSE.steht)(t, s), u = 1 - Math.exp(-dt * (art === "wirft" ? 22 : 12)), faehrt = o.tempo ?? (art === "steht" || art === "benommen" || art === "sieg" || art === "klatscht" || art === "sitzt" ? 0 : 9);
        G.stelle(z, u); G.g.rotation.y = z.dreh ? G.g.rotation.y + dt * 13 : naeher(G.g.rotation.y, z.d ? PI : 0, 1 - Math.exp(-dt * 9));
        const sitz = art === "sitzt" ? 1 : 0; hop += (sitz - hop) * (1 - Math.exp(-dt * 5)); G.g.position.set(0, 1.17 + (.02 - .2 * hop) * hop + 1.5 * hop * (1 - hop), -.1 + 1.65 * hop);
        const f = min(1, faehrt / 6), wild = art === "treffer" ? 1 : 0; roll -= faehrt * dt; traktor.position.y = .018 * sin(t * 31) * (.4 + f) + .03 * abs(sin(t * 7)) * f; fahr.rotation.set(.012 * sin(t * 9) * f, wild * .16 * sin(t * 12), .02 * sin(t * 6.3) * f + wild * .07 * sin(t * 15));
        fuhre.rotation.x += ((sitz ? .3 * s : wild ? .26 + .1 * sin(t * 10) : .02 * sin(t * 8 + 1) * f) - fuhre.rotation.x) * u; fuhre.position.y = .46 + .035 * abs(sin(t * 8 + 1)) * f;
        if (rad) { ACHSEN.forEach(([az, r, br], i) => rad.setMatrixAt(i, m4.compose(v.set(0, r, az), qt.setFromEuler(e.set(roll / r, 0, 0)), s3.set(br, r, r)))); rad.instanceMatrix.needsUpdate = true; }
        if ((art === "benommen" || wild) && dt && K.F) { G.kopf.getWorldPosition(v); v.x += .5 * sin(t * 5); v.z += .5 * cos(t * 5); v.y += 1.1; K.F.spur("w2stern", "stern", v, dt, 9, { farbe: ["#ffe05a", "#fff6c0"], gross: 1.1, kraft: .25 }); }
      } };
    o.haltung("steht", 0); return o;
  }

  // ---------- Regenbogen ----------
  const FARBEN = ["#f2483f", "#ff9a2e", "#ffd836", "#58c94a", "#3fc8e8", "#4a6cf0", "#a45be8"];
  // Sieben Streifen in einem Netz, Halbmesser außen 1, Deckkraft je Streifen über stelle([…])
  function regenbogenBauen() {
    const n = 48, p = [], c = [], ix = []; FARBEN.forEach((f, k) => { const C = new T.Color(f), r1 = 1 - k * .055, a = p.length / 3; for (let i = 0; i <= n; i++) for (let j = 0; j < 2; j++) { const w = i / n * PI, r = r1 - j * .0555; p.push(-cos(w) * r, sin(w) * r, 0); c.push(C.r, C.g, C.b, 1); } for (let i = 0; i < n; i++) { const q = a + i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } });
    const g = new T.BufferGeometry(), A = new T.Float32BufferAttribute(c, 4); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("color", A); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); m.renderOrder = -1;
    const je = (n + 1) * 2, roh = Float32Array.from(c); return { m, stelle(hell, blitz = -1, kraft = 0) { for (let k = 0; k < 7; k++) { const h = hell[k], F = k === blitz ? 1 + kraft * 1.6 : 1, w = (1 - h) * .75; for (let i = 0; i < je; i++) { const o = (k * je + i) * 4, u = Math.floor(i / 2) / n, rand = min(1, u * 7) * min(1, (1 - u) * 7); for (let j = 0; j < 3; j++) A.array[o + j] = (roh[o + j] * (1 - w) + w * .85) * F; A.array[o + 3] = (.2 + .68 * h) * rand; } } A.needsUpdate = true; } };
  }
  const stand = () => FARBEN.map((_, i) => ((K.konto && K.konto.abenteuer && K.konto.abenteuer.k || {})[`w${i + 2}-boss`] | 0) & 1);

  // ---------- Darsteller der Filme ----------
  const D = { da: false, liste: [] }, e = (dt, q) => 1 - Math.exp(-dt * q), { teil, weich, mix3 } = X, HAUFEN = [3.6, -12.5], v = new T.Vector3(), v2 = new T.Vector3();
  function aufstellen() {
    const B = X.buehne; if (!D.da) {
      D.da = true; D.boss = boss(false); D.hahn = gockelBauen(true); D.hahn.band.visible = false; D.rb = regenbogenBauen(); D.rot = bandNetz(); D.rakete = netz("rakete");
      D.festG = new T.Group(); D.fest = new T.Group(); D.fest.position.z = -14; D.festG.position.z = 14; D.festG.add(D.fest); const tisch = new T.Mesh(X.MO.tisch, W.dingFarbe), torte = new T.Mesh(X.MO.festtorte, W.dingFarbe); tisch.castShadow = torte.castShadow = tisch.receiveShadow = torte.receiveShadow = true; tisch.position.set(0, 0, 15.1); torte.position.set(0, .87, 15.1); torte.scale.setScalar(.8); if (X.handy) torte.castShadow = false; D.fest.add(tisch, torte);
      const b = new Bau(), zw = new Bau(), { rzyl, kugel } = X.SO; for (const [x, z] of [[-3.1, 16.9], [3.1, 16.9], [-3.2, 13.6], [3.2, 13.6]]) b.add(rzyl(.09, .07, 3, .03, 10), "#f0d4b0", { x, y: 1.5, z, oben: "#fff4e0", art: 2 }).add(kugel(.14, 10, 8), "#ffb93e", { x, y: 3.06, z, oben: "#fff0a8", ao: 0 });
      X.kette(zw, [-3.1, 2.9, 16.9], [3.1, 2.9, 16.9], .5, 15, 1.1); X.kette(zw, [-3.2, 2.9, 13.6], [-3.1, 2.9, 16.9], .3, 8, 1.1); X.kette(zw, [3.2, 2.9, 13.6], [3.1, 2.9, 16.9], .3, 8, 1.1); D.fest.add(b.netz(M.matt), zw.netz(M.zwei, false)); D.stand = netz("kiste"); D.fest.add(D.stand);
      D.tiere = [["henne", 3], ["ferkel", 2], ["kuh", 1]].flatMap(([n, z]) => Array.from({ length: z }, () => { const m = netz(n, n === "kuh" || !X.handy), g = new T.Group(); g.add(m); g.userData.art = n; return g; }));
      D.stuecke = new T.Group(); for (let i = 0; i < 7; i++) D.stuecke.add(X.regenstueck(i + 2));
      D.alle = [D.boss.gruppe, D.hahn.g, D.rb.m, D.rot, D.rakete, D.festG, D.stuecke, ...D.tiere];
    }
    if (!D.anja || D.anja.wer !== K.jagd()) { if (D.anja) { B.remove(D.anja.gruppe); D.alle = D.alle.filter((q) => q !== D.anja.gruppe); } D.anja = K.verfolgerBauen(); D.alle.push(D.anja.gruppe); if (X.handy) D.anja.gruppe.traverse((o) => { o.castShadow = false; }); }
    for (const q of D.alle) { q.visible = false; B.add(q); } D.rb.m.rotation.set(0, 0, 0); D.neu = true;
  }
  const abbauen = () => { if (!D.da) return; for (const q of D.alle) X.buehne.remove(q); X.held.gruppe.visible = true; X.held.koerper && (X.held.koerper.position.y = 0); };
  // Regenbogen: Mitte, Halbmesser
  const bogenAn = (x, y, z, r) => { D.rb.m.visible = true; D.rb.m.position.set(x, y, z); D.rb.m.scale.setScalar(r); };
  // Tiere tanzen im Takt: Ort, Blickrichtung
  function tanz(i, x, z, yaw, t, hoch = 1) { const g = D.tiere[i], m = g.children[0], a = g.userData.art, s = t * (a === "kuh" ? 5.2 : 10.4) + (i % 2) * PI; g.visible = true; g.position.set(x, X.insel.gehen(x, z) + abs(sin(s / 2)) * (a === "kuh" ? .12 : .28) * hoch, z); g.rotation.y = yaw + .35 * sin(s / 2); m.rotation.z = .14 * sin(s / 2); const q = 1 + .07 * sin(s); m.scale.set(1 / q ** .5, q, 1 / q ** .5).multiplyScalar(a === "ferkel" ? 1.15 : 1); }
  const hahnStelle = (t, art, s, dt, k = 11) => D.hahn.stelle(POSE[art](t, s), e(dt, k));
  const GAST = [[-1.55, 15.5], [1.6, 15.6], [-.1, 16.6]], yawZu = (x, z, zx, zz) => Math.atan2(x - zx, z - zz);

  // ---------- Anfang: Auftakt der ganzen Geschichte ----------
  const H2 = () => Math.max(2.25, (X.scheitel || 0) + .3);   // Höhe, in der das rote Stück über Kopf und Hut schwebt
  const BOG = [0, 2.2, 33, 7.4], TREFF = [0, 2.2 + 7.4 * .82, 32.4], START = [1.75, 12.75], KNALL = 4.35;
  function anfang(f, dt, t, hoch) {
    const s = X.held, g = s.gruppe, A = D.anja, a = A.gruppe, w = hoch ? 1 : 0, garten = f < 6.4, HG = D.hahn.g, einmal = X.einmal;
    D.festG.visible = garten || f > 11.6; a.visible = garten; D.rakete.visible = f < KNALL; D.stand.position.set(START[0], 0, START[1]); D.stand.scale.setScalar(.72);
    // Festgesellschaft
    X.gaeste.forEach((q, i) => { const [x, z] = GAST[i], G = q.gruppe; G.visible = garten && !(X.handy && (i === 2 || f > 1.8 && f < 5.4 && i === 0)); G.position.set(x, 0, z); if (f < 2.6) { G.rotation.y = yawZu(x, z, 0, 12.5); X.haltung(q, i === 1 ? "klatschen" : "jubel", t + i * .5, .5); } else if (f < 3) { X.drehen(G, yawZu(x, z, START[0], START[1]), e(dt, 7)); X.haltung(q, "steht", t + i); } else if (f < 5.4) { X.drehen(G, PI, e(dt, 8)); X.haltung(q, f < KNALL ? "klatschen" : "steht", t + i); } else { G.rotation.y = yawZu(x, z, 0, 8); X.haltung(q, "schreck", t + i, teil(f, 5.45 + i * .08, 5.95 + i * .08)); } });
    if (garten) { g.visible = true; g.position.set(-.55, 0, 13.7); if (f < 1.8) { g.rotation.y = .25; X.haltung(s, "jubel", t, .6); } else if (f < 5.4) { X.drehen(g, f < 2.95 ? yawZu(-.55, 13.7, START[0], START[1]) : PI, e(dt, 7)); X.haltung(s, "steht", t); } else { g.rotation.y = .1; X.haltung(s, "schreck", t, teil(f, 5.5, 6)); } }
    // Anja zündet, freut sich, erschrickt
    if (garten) { a.position.set(START[0] - 1.02, 0, START[1] + .1); a.rotation.y = f < 2.95 ? -PI / 2 + .35 : f < 5.4 ? PI : 0; if (f < 1.8) X.haltung(A, "winkt", t); else if (f < 2.55) { X.haltung(A, "steht", t); A.arme && A.arme[1].oben.rotation.set(1.35 + .05 * sin(t * 20), 0, -.2); const k = A.koerper || A.k; k.rotation.x = -.16; } else X.haltung(A, f < KNALL ? "jubel" : "schreck", t, f < KNALL ? .8 : teil(f, 5.45, 5.95)); if (f >= 5.4 && A.arme) { A.arme.forEach((q, i) => { q.oben.rotation.set(1.95 + .05 * sin(t * 18), 0, (i ? -1 : 1) * .42); q.unten.rotation.x = 1.25; }); } }   // Hände vor den Mund
    // Rakete
    const R = D.rakete; if (f < 2.95) { const z = f > 2.35 ? sin(t * 60) * .02 : 0; R.position.set(START[0] + z, .28, START[1]); R.rotation.set(0, .5, 0); if (f > 2.2) K.F.spur("w2zuend", "funke", v.set(START[0], .55, START[1] - .1), dt, 50, { farbe: ["#ffe08a", "#ff9a3a"], gross: 1.1 }); }
    else if (f < KNALL) { const u = teil(f, 2.95, KNALL), q = u * u * .55 + u * .45, ort = (q, o) => o.set(START[0] * (1 - q) + sin(q * 9) * .5 * (1 - q), .28 + (TREFF[1] - .28) * sin(q * PI / 2), START[1] + (TREFF[2] - START[1]) * q ** 1.5); ort(q, R.position); ort(min(1, q + .03), v); v.sub(R.position).normalize(); R.quaternion.setFromUnitVectors(v2.set(0, 1, 0), v); K.F.spur("w2rauch", "rauch", R.position, dt, 60, { farbe: ["#ffffff", "#ffe0c0"], gross: 1.4 }); K.F.spur("w2feuer", "stern", R.position, dt, 50, { farbe: ["#ffd23c", "#ff7a3a", "#fff6c0"], gross: 1.6 }); }
    // Regenbogen und die sieben Stücke
    D.rb.m.visible = f < KNALL + .12; if (D.rb.m.visible) { bogenAn(...BOG); D.rb.stelle([1, 1, 1, 1, 1, 1, 1], 9); if (f >= KNALL) D.rb.m.scale.multiplyScalar(1 + .04 * sin(t * 90)); }
    const S = D.stuecke; S.visible = f >= KNALL && f < 5.5; if (S.visible) { const u = f - KNALL; for (let i = 0; i < 7; i++) { const r = i === 0, w0 = -1.25 + i * .42, x = r ? .3 - .9 * u : sin(w0) * (1.8 + u * 4.2), y = TREFF[1] + (r ? 2.2 * u - 4.2 * u * u : cos(w0) * (1.4 + 4.2 * u) - 3.2 * u * u), z = TREFF[2] - (r ? u * 13 : u * 3); const m = S.children[i]; m.position.set(x, y, z); m.rotation.set(.5 * sin(u * 5 + i), .7 * sin(u * 4 + i * 2), u * 6 + i); m.scale.setScalar((r ? 1.7 : 2.4) * min(1, .5 + u * 4)); K.F.spur("w2st" + i, "glitzer", m.position, dt, 16, { farbe: [FARBEN[i], "#ffffff"], gross: 2.2 }); } }
    // Misthaufen: das rote Stück fällt dem Gockel auf den Kopf, danach ist er der König
    const hof = f >= 6.4 && f < 11.6, LAND = 7.55; HG.visible = hof; D.rot.visible = f >= 6.9 && f < LAND + .42; const gy = 1.5;
    if (hof) {
      HG.position.set(HAUFEN[0], gy, HAUFEN[1]); HG.rotation.y = PI + .25; HG.scale.setScalar(1);
      if (f < 7) hahnStelle(t, "steht", 1, dt); else if (f < LAND) { D.hahn.stelle({ hx: .55, hz: .2, lz: .2, rz: .2 }, e(dt, 9)); } else if (f < LAND + .75) { const q = f - LAND; D.hahn.stelle({ y: -.16 * Math.exp(-q * 5) * cos(q * 20), hx: -.25, hz: .3 * sin(q * 18) * Math.exp(-q * 3), lz: 1.5, rz: 1.5, auf: 1 }, e(dt, 30)); } else if (f < 9.6) hahnStelle(t, f < 8.55 ? "steht" : "kraeht", 1, dt); else { const q = t * 5.2; D.hahn.stelle({ y: .1 * abs(sin(q)), kz: .1 * sin(q), hz: -.12 * sin(q), lx: .5, rx: .5, lz: 1.5 + 1.1 * sin(q), rz: 1.5 - 1.1 * sin(q), auf: sin(q * .5) > 0 }, e(dt, 14)); }
      D.hahn.band.visible = f >= LAND + .42; v.set(HAUFEN[0], gy + 2.2, HAUFEN[1]);
      if (f < LAND) { const u = teil(f, 6.9, LAND); D.rot.position.set(HAUFEN[0] - 2.4 * (1 - u), gy + 2.05 + 5 * (1 - u * u), HAUFEN[1] + 1.5 * (1 - u)); D.rot.rotation.set(0, 0, 7 * (1 - u)); K.F.spur("w2fall", "glitzer", D.rot.position, dt, 60, { farbe: ["#ff6a5a", "#ffffff"], gross: 1.7 }); } else if (D.rot.visible) { const q = (f - LAND) / .42; D.rot.position.set(HAUFEN[0], gy + 2.05 + 2.6 * q * (1 - q), HAUFEN[1]); D.rot.rotation.set(0, PI + .25, q * PI * 2); }
      if (D.hahn.band.visible) K.F.spur("w2kron", "glitzer", v, dt, 14, { farbe: ["#ff8a7a", "#fff0c0"], gross: 1.1, weite: .5 });
      if (f > 9.5) [[1.5, -10.9, 0], [3.2, -10.3, 0], [4.6, -10.9, 0], [2.1, -9.9, 0], [4, -9.7, 0], [.5, -12.3, 0]].forEach(([x, z], i) => tanz(i, x, z, yawZu(x, z, HAUFEN[0], HAUFEN[1]), t)); else if (f > 7) [0, 1, 2].forEach((i) => { const [x, z] = [[2, -10.9], [3.5, -10.3], [4.9, -11]][i]; tanz(i, x, z, yawZu(x, z, HAUFEN[0], HAUFEN[1]), t, f > LAND ? .25 : 0); });
    } else if (D.neu && f < 6) { D.neu = false; }
    if (f >= 9.5 || !hof) { if (!hof) D.tiere.forEach((q) => { q.visible = false; }); }
    // die eigene Figur läuft los
    if (f >= 6.4 && f < 11.6) g.visible = false; if (f >= 11.6) { const u = teil(f, 12.15, 13.2); g.visible = true; g.position.set(0, 0, 13.2 - 5 * u * (1 + u * .3)); g.rotation.y = 0; if (f < 12.15) X.haltung(s, "jubel", t, .7); else { X.haltung(s, "lauf", t); X.staub(0, .1, g.position.z + .3, dt, 12); } }
    einmal("z", 2.2, () => ton.ducken()); einmal("ab", 2.95, () => { ton.abflug(); K.F.ruck(.3); K.F.stoss("rauch", { x: START[0], y: .4, z: START[1] }, { farbe: ["#ffffff", "#ffe6c8"], zahl: 16, gross: 2, weite: .5 }); });
    einmal("kn", KNALL, () => { ton.knall(); K.F.ruck(.7); const p = { x: TREFF[0], y: TREFF[1], z: TREFF[2] - 1 }; K.F.stoss("strahl", p, { farbe: FARBEN, zahl: 16, kraft: 3.4, gross: 4 }); K.F.stoss("stern", p, { farbe: FARBEN, zahl: 34, kraft: 3.6, gross: 3.4 }); K.F.stoss("schein", p, { farbe: "#fff6e0", zahl: 2, gross: 9 }); });
    einmal("oh", 5.5, () => ton.stolpern()); einmal("pl", LAND, () => { ton.schubs(); K.F.ruck(.3); K.F.stoss("stern", { x: HAUFEN[0], y: gy + 2.1, z: HAUFEN[1] }, { farbe: ["#ff6a5a", "#ffe08a"], zahl: 12, gross: 1.2 }); }); einmal("kr", LAND + .42, () => ton.stern(5));
    einmal("ki", 8.6, () => { ton.rekord(); K.F.ruck(.3); K.F.ring({ x: HAUFEN[0], y: gy + .4, z: HAUFEN[1] }, { farbe: "#ff5a48", von: .5, bis: 7, dauer: 1.1 }); K.F.stoss("strahl", { x: HAUFEN[0], y: gy + 2.5, z: HAUFEN[1] - .3 }, { farbe: ["#ff7a68", "#ffe08a"], zahl: 14, kraft: 1.5 }); }); einmal("los", 12.15, () => ton.booster());
    const [hx, hz] = HAUFEN, rx = R.position.x, ry = R.position.y, rz = R.position.z, nach = f < KNALL ? 1 : 0;
    X.einstellung([
      [1.8, [.3, 1.5, 7.6 - w], [.1, 1.7, 8.5 - w], [0, 3, 15], [0, 2.9, 15], 56, 52],                                              // Fest, dahinter der ganze Regenbogen
      [2.95, [3.5, 1.5, 9.7], [3.1, 1.35, 10.1], [1.24, 1.1, 12.8], [1.26, 1.1, 12.8], 49, 46],                                      // Anja zündet die Rakete
      [5.4, [.2, 2.1, 8.2], [.1, 2.5, 9.2], nach ? [rx * .7, max(1.6, ry * .8), 20] : [0, 6.4, 24], [0, 6.6, 26], 54, 60],              // hinauf, Treffer, alle Farben fliegen davon
      [6.4, [0, 1.3, 8 - w * .8], [0, 1.35, 8.7 - w * .8], [.1, 1.25, 14], [.1, 1.3, 14], 50, 50],                                  // alle erschrecken
      [8.25, [hx - 1.6, 1.5, hz + 5.9 + w * .4], [hx - 1.3, 1.9, hz + 5.3 + w * .4], [hx, 2.9, hz], [hx, 2.95, hz], 50, 46],            // der Hahn auf dem Misthaufen
      [9.6, [hx - 1.2, 2, hz + 4.9], [hx - .8, 1.8, hz + 5.5], [hx, 3.15, hz], [hx, 3.1, hz], 44, 48],                              // er kräht
      [11.6, [hx - 3.4, 2, hz + 7.6], [hx - 2.1, 3.6, hz + 8.7 + w], [hx - .5, 1.7, hz + .9], [hx - .5, 1.7, hz + .9], 52, 50],          // alles tanzt nach seiner Pfeife
      [13.2, [-1.7, .8, 7.2 - w], [-1.9, 1.3, 5.2 - w], [0, 1.3, 13.2], [0, 1.1, 9], 46, 52],                                       // los
    ], t);
  }

  // ---------- Schluss ----------
  const HIN = [1.55, -7.6], FANG = [-.55, -6.1];
  function schluss(f, dt, t, hoch) {
    const s = X.held, g = s.gruppe, w = hoch ? 1 : 0, B = D.boss, b = B.gruppe, einmal = X.einmal, fest = f >= 8.6, [hx, hz] = HIN, [fx, fz] = FANG, rot = D.rot; b.visible = true; D.festG.visible = fest; B.band.visible = f < 1.5;
    if (!fest) {
      X.gaeste.forEach((q) => { q.gruppe.visible = false; }); g.visible = true; D.tiere.forEach((q) => { q.visible = false; });
      const u = 1 - (1 - teil(f, 0, 1.5)) ** 2; b.position.set(hx - .9 * (1 - u), 0, hz + 5.2 * (1 - u)); b.rotation.y = -.35 + .5 * sin(u * PI * 2) * (1 - u); B.tempo = 8 * (1 - u); B.haltung(f < 1.45 ? "treffer" : f < 4.4 ? "sitzt" : f < 5 ? "sitzt" : "klatscht", t, 1); if (u < 1) X.staub(b.position.x, .2, b.position.z + 2, dt, 40);
      if (f >= 4.4) { B.gockel.position.set(0, 1.0, 1.55); B.heu.rotation.x = .3; }   // er bleibt im Heu stehen
      // das rote Stück: fliegt hoch, die Figur fängt es, hebt es, lässt es steigen
      rot.visible = f >= 1.5 && f < 7.5; const q = teil(f, 1.5, 3.1);
      if (f < 3.1) { rot.position.set(hx + (fx - hx) * q, 2.9 + (H2() - 2.9) * q + 4 * 1.5 * q * (1 - q), hz + .6 + (fz - .12 - hz - .6) * q); rot.rotation.set(0, q * 6, q * PI * 4); } else if (f < 5.9) { rot.position.set(fx, H2() + .05 * sin(t * 4) - .18 * Math.exp(-(f - 3.1) * 5) * cos((f - 3.1) * 13), fz - .12); rot.rotation.set(0, 0, .06 * sin(t * 3)); } else { const u = teil(f, 5.9, 7.45), h = u * u; rot.position.set(fx + (0 - fx) * h, H2() + 11.2 * h, fz + (-25.5 - fz) * h ** 1.3); rot.rotation.set(0, u * 9, 0); rot.scale.setScalar(1 + 3 * h); }
      if (f < 5.9) rot.scale.setScalar(1); if (rot.visible) K.F.spur("w2rot", "glitzer", rot.position, dt, f < 3.1 || f > 5.9 ? 50 : 16, { farbe: ["#ff6a5a", "#ffffff", "#ffd0a0"], gross: f > 5.9 ? 2.6 : 1.4, weite: .5 });
      const l = teil(f, 1.1, 2.7); g.position.set(fx - .2 * (1 - l), 0, fz + 4.4 * (1 - l)); if (l < 1) { X.haltung(s, "lauf", t); g.rotation.y = 0; } else { X.drehen(g, PI * .95, e(dt, 8)); X.haltung(s, f < 6.1 ? "hebt" : "jubel", t, .6); if (f > 5.9) X.drehen(g, 0, e(dt, 10)); }
      bogenAn(0, -1.5, -26, 13.5); const st = [0, 0, 0, 0, 0, 0, 0], da = teil(f, 7.45, 7.75); st[0] = da; D.rb.stelle(st, 0, f > 7.45 ? Math.exp(-(f - 7.45) * 2.4) : 0);
    } else {
      if (!D.festDa) { D.festDa = true; g.position.set(.1, 0, 13.3); g.rotation.y = PI; B.haltung("sieg", t); B.gockel.position.set(0, 1.17, -.1); } const st = [1, 0, 0, 0, 0, 0, 0]; bogenAn(0, -1.5, -26, 13.5); D.rb.stelle(st, 0, .25 + .25 * sin(t * 4)); rot.visible = false;
      b.position.set(-2.35, 0, 11.4); b.rotation.y = -.55; B.tempo = 0; B.haltung("sieg", t, 1); g.visible = true; g.position.set(.35, 0, 13.2); g.rotation.y = PI; X.haltung(s, "jubel", t, 1); X.gaeste.forEach((q, i) => { const [x, z] = [[1.75, 13], [2.75, 14.4], [-1.3, 14.4]][i]; q.gruppe.visible = !(X.handy && i === 1); q.gruppe.position.set(x, 0, z); q.gruppe.rotation.y = PI - x * .12; X.haltung(q, i === 1 ? "klatschen" : "jubel", t + i * .5, .8); });
      [[-.6, 12.1], [1.1, 11.7], [-.4, 10.9], [.5, 10.4], [1.9, 11], [3.1, 11.6]].forEach(([x, z], i) => tanz(i, x, z, PI, t)); X.feuerwerk(dt, .45);
    }
    einmal("sch", .05, () => ton.schubs()); einmal("heu", 1.5, () => { ton.sprung(); K.F.ruck(.5); }); einmal("plu", 2.05, () => { ton.stolpern(); v.set(0, 1.5, 1.6).applyQuaternion(b.quaternion).add(b.position); K.F.stoss("blatt", v, { farbe: ["#ffe07a", "#e8a92e", "#fff0b0"], zahl: 34, kraft: 1.4, gross: 1.2, weite: .6 }); });
    einmal("fang", 3.1, () => { ton.stern(6); K.F.ruck(.2); K.F.stoss("strahl", { x: fx, y: H2() + .05, z: fz - .3 }, { farbe: ["#ff9a88", "#ffffff"], zahl: 12, kraft: 1.4 }); K.F.stoss("stern", { x: fx, y: H2() + .15, z: fz - .4 }, { farbe: ["#ff6a5a", "#ffe08a"], zahl: 18, kraft: 1.3, gross: 1.2 }); }); einmal("auf", 5.9, () => ton.abflug());
    einmal("rot", 7.45, () => { ton.rekord(); K.F.ruck(.4); for (let i = 0; i < 9; i++) { const q = (i + .5) / 9 * PI, p = { x: -cos(q) * 13.1, y: -1.5 + sin(q) * 13.1, z: -25.5 }; K.F.stoss("stern", p, { farbe: ["#ff6a5a", "#ffffff"], zahl: 6, kraft: 2.4, gross: 3.4 }); K.F.stoss("strahl", p, { farbe: ["#ff8a78", "#fff0c0"], zahl: 4, kraft: 2.2, gross: 3 }); } });
    v.set(0, 0, 1.55).applyQuaternion(b.quaternion).add(b.position); const ry = rot.position.y, px = v.x, pz = v.z;   // dort sitzt der Hahn im Heu
    X.einstellung([
      [1.5, [hx - 4.4, 1.5, hz - 3.4], [hx - 4, 1.5, hz - 4], [b.position.x, 1.75, b.position.z], [b.position.x, 1.85, b.position.z], 58, 54],       // der Traktor schleudert heran
      [3, [px + 1.7, 2.9, pz + 4.6 + w * .6], [px + 1.3, 2.7, pz + 4.3 + w * .6], [px, 2.1, pz], [px, 2, pz], 54, 48],                         // Plumps ins Heu
      [4.4, [fx - .7, 2.5, fz + 3.9 + w * .4], [fx - .4, 2.6, fz + 4.1 + w * .4], [fx, 1.85 + (H2() - 2.25) * .5, fz], [fx, 1.75 + (H2() - 2.25) * .5, fz], 54, 50],                       // gefangen
      [5.9, [px - 1.5, 2.3, pz + 4.4 + w * .4], [px - 1, 2.2, pz + 4 + w * .4], [px, 2.1, pz], [px, 2.1, pz], 50, 46],                        // der Hahn lacht mit
      [8.6, [fx + .5, 2.8, fz + 5.8], [fx + .2, 2.9, fz + 8.6], [fx * .7, max(2, ry * .6), -14], [0, 6.6, -20], 54, 66],                        // Rot fliegt heim
      [12, [.9, 5.2, 18.9 + w], [0, 8.5, 29], [0, 1.3, 11.8], [0, 2.8, 2], 46, 54],                                                       // Fest mit allen
    ], t);
  }

  // ---------- Karte: der Gockel steht auf einem Strohballen neben Station 6 (auf dem Misthaufen verdeckte ihn der Kartenkopf) ----------
  const ton = X.ton; let wirt = null;
  function stellen() { if (!wirt) { wirt = gockelBauen(true); const b = netz("ballen", false); b.position.y = -.56; b.scale.setScalar(.82); b.rotation.y = .4; wirt.g.add(b); wirt.g.traverse((q) => { q.castShadow = false; }); } wirt.g.position.set(3.9, X.insel.gehen(3.9, -8.6) + .64, -8.6); wirt.g.rotation.y = PI + .3; wirt.g.scale.setScalar(1.15); X.buehne.add(wirt.g); Z0.karte = (dt, t, film) => { wirt.g.visible = !film; if (film) return; wirt.band.visible = !stand()[0]; const a = t % 8; wirt.stelle(POSE[a > 6.2 ? "kraeht" : "steht"](t, 1), e(dt, 10)); }; }
  const weg = () => { Z0.karte = null; if (wirt) X.buehne.remove(wirt.g); abbauen(); };
  return {
    boss, stellen, weg, regenbogenBauen,
    darsteller: () => D.da ? [[D.boss.gruppe, 3.4, 1.4], [D.hahn.g, 1.9, 1.2], [D.anja.gruppe, 1.1, 1], [D.festG, 5, 1], ...D.tiere.map((q) => [q, q.userData.art === "kuh" ? 1.4 : .7, .5])] : [],
    filme: {
      anfang: { dauer: 13.2, start: aufstellen, bild: anfang, ende: abbauen },
      schluss: { dauer: 12, start() { aufstellen(); D.festDa = false; }, bild: schluss, ende: abbauen },
    },
  };
}

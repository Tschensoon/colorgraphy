// „Fröbelinchen rennt“ – Fröbeldorf, Bauwerke: zehn Gebäude in je drei Stufen, leere Bauplätze und der Dorfbrunnen.
// Aufgerufen von lauf-dorf.js. b sammelt Farben, l Leuchtendes, n ist die Stufe, vorn ist +z. Rückgabe: Bewegliches (teile), Sitzplätze (sitze), Aussichtsplatz (balkon).
// Schornsteine tragen sich in b.rauch ein. Grundrisse (UMRISS), Sitzplätze und TATEN in lauf-dorf.js hängen an den Maßen hier.
import { formen } from "./lauf-dorf-form.js?v=1";

export function bauwerke(X) {
  const { T, W, F, M, Bau, kiste, rzyl, kugel, stange, matrix, sternForm, HOLZ, HOLZ2, CREME, KORALLE, GOLD, TUERKIS, LILA, STEIN, GRUEN, HELL } = X;
  const G = formen(T), { bis, schindeln, guss, giebel, windbrett, firstBalken, haube, huelle, bogen, laub, fels, dreh, platte, schief, zufall } = G, { sin, cos, PI, max, abs, hypot, round } = Math;
  const BUNT = [KORALLE, "#ff9a4a", GOLD, "#7cc35a", TUERKIS, "#5a8ad8", LILA], ROSA = "#ff9ab4", DUNKEL = "#7a4a34", WEISS = "#f3ece0", BLATT = "#2f8a4e", BLATT2 = "#bfe05a";
  const wo = (o, x, y, z) => { const m = matrix(x, y, z); return { ...o, in: o.in ? m.premultiply(o.in) : m }; };

  // ---------- Bauteile ----------
  // Dach: art „schindel“ oder „guss“ (Zuckerguss). hoch ist die Höhe über der Wand, breite und tiefe wie bisher samt etwas Überstand
  function dach(b, breite, tiefe, hoch, y, farbe, farbe2, wand, o = {}) {
    const d = { breite, tiefe, hoch, ...(o.dach || {}) }, q = { ...o, y, dach: undefined };
    if (d.guss) b.add(guss(d), farbe2, { ...q, oben: farbe, art: 0, ao: .1 });
    else { b.add(schindeln(d), farbe2, { ...q, oben: farbe, art: d.stoff ?? 5, ao: 0 }); b.add(firstBalken(d), farbe2, { ...q, ao: 0, oben: farbe }); }
    b.add(giebel(d), wand, { ...q, ao: .1 }); if (!d.guss) b.add(windbrett(d, .15, .26), d.brett || CREME, { ...q, ao: 0 });
  }
  // Bogenfenster mit dickem Rahmen, Sims und auf Wunsch Läden in der Farbe o.laden
  function fenster(b, l, x, y, z, br, h, o = {}) {
    const q = { ...o, laden: undefined, ao: 0 }, u = y - h / 2;
    b.add(bogen(br + .24, h + .24, .13, .8), WEISS, { ...q, x, y: u - .1, z: z - .04, ao: .05 }); l.add(bogen(br, h, .1, .8), "#f59a34", { ...q, x, y: u, z, oben: "#ffd970" });
    b.add(bis(kiste(.055, h * .94, .05), 1), WEISS, { ...q, x, y: u + h * .47, z: z + .11 }).add(bis(kiste(br * .96, .055, .05), 1), WEISS, { ...q, x, y: u + h * .45, z: z + .11 });
    b.add(kiste(br + .44, .12, .28), HOLZ2, { ...q, x, y: u - .13, z: z + .09, art: 2 });
    if (o.laden) for (const s of [-1, 1]) b.add(kiste(br * .42, h * .92, .07), o.laden, { ...q, x: x + s * (br * .5 + br * .27), y: u + h * .46, z: z + .08, ry: -s * .3, art: 2, ao: .12 });
  }
  function blumenkasten(b, x, y, z, br, o = {}) {
    b.add(kiste(br, .22, .28), HOLZ, { ...o, x, y, z, art: 2, oben: HOLZ2 }); b.add(laub(.5, 12, x, { flach: 1, gross: .8 }), BLATT, { ...o, x, y: y + .13, z: z + .02, sx: br, sy: .32, sz: .42, oben: HELL, ao: .1 });
    const n = round(br / .2), f = [KORALLE, GOLD, ROSA, CREME]; for (let i = 0; i < n; i++) b.add(kugel(.088, 6, 4), f[i % 4], { ...o, x: x + (i + .5) / n * br - br / 2, y: y + .24 + (i % 2) * .05, z: z + .07 - (i % 2) * .07, ao: .1 });
  }
  function tuer(b, x, y, z, br, h, farbe, o = {}) {
    b.add(bogen(br + .3, h + .18, .12, .8), WEISS, { ...o, x, y, z: z - .05, ao: .05 }).add(bogen(br, h, .1, .8), farbe, { ...o, x, y: y + .01, z, art: 2, ao: .15 });
    for (const u of [-.18, .18]) b.add(bis(kiste(.025, h * .8, .02), 0), DUNKEL, { ...o, x: x + u * br, y: y + h * .42, z: z + .1, ao: 0 });
    b.add(bis(rzyl(br * .2, br * .2, .06, .02, 10), 1), "#ffdf96", { ...o, x, y: y + h * .7, z: z + .1, rx: PI / 2, ao: 0 }).add(bis(kugel(.06, 7, 5), 1), GOLD, { ...o, x: x + br * .34, y: y + h * .42, z: z + .13, ao: 0 });
    b.add(kiste(br + .5, .14, .42, .05), STEIN, { ...o, x, y: y - .04, z: z + .22, oben: "#efe0d6", art: 5, ao: 0 });
  }
  function markise(b, x, y, z, br, tief, f1, f2, o = {}) {
    const n = round(br / .38), w = br / n; for (let i = 0; i < n; i++) { const c = x + (i + .5) * w - br / 2, f = i % 2 ? f2 : f1; b.add(kiste(w + .005, .06, tief), f, { ...o, x: c, y, z: z + tief / 2 * .93, rx: .42, art: 3, ao: 0 }).add(rzyl(w / 2, w / 2, .05, .02, 8), f, { ...o, x: c, y: y - tief * .205 - .05, z: z + tief * .925, rx: PI / 2, art: 3, ao: 0 }); }
  }
  // Törtchen: geriffelte Manschette, Sahne in drei Schwüngen, Kirsche
  function toertchen(b, x, y, z, s, sahne = "#ffb3c4", o = {}) {
    const gross = s > .5, n = gross ? 18 : 8, q = (p) => p.map(([a, c]) => [a * s, c * s]);
    b.add(dreh(q([[0, 0], [.25, 0], [.37, .38]]), n, gross ? (w) => 1 + .045 * sin(w * 9) : null), "#b8683a", { ...o, x, y, z, oben: "#f0b070", art: 6 });
    b.add(dreh(q(gross ? [[.34, .34], [.45, .42], [.43, .52], [.33, .57], [.36, .63], [.33, .72], [.23, .76], [.25, .82], [.2, .9], [.08, 1.0], [0, 1.02]] : [[.36, .34], [.43, .45], [.3, .62], [.2, .82], [0, .96]]), n, gross ? (w, h) => 1 + .05 * sin(w * 5 + h / s * 9) : null), sahne, { ...o, x, y, z, oben: "#ffe2e4", ao: .28, art: 0 });
    b.add(kugel(.12 * s, 10, 8), "#d62a40", { ...o, x, y: y + 1.06 * s, z, ao: .1, oben: "#ff7a6a" });
    if (gross) for (let i = 0; i < 16; i++) { const w = i * 2.4, h = .45 + (i % 4) * .13, R = .43 - (h - .45) * .62; b.add(bis(kiste(.035 * s, .1 * s, .035 * s), 0), BUNT[i % 7], { ...o, x: x + sin(w) * R * s, y: y + h * s, z: z + cos(w) * R * s, rz: i, rx: i * 2, ao: 0 }); }
  }
  function hocker(b, x, z, farbe, o = {}) { b.add(rzyl(.32, .3, .13, .05, 12), farbe, { ...o, x, y: .45, z, ao: 0, art: 3 }); for (const w of [.5, 2.6, 4.7]) b.add(rzyl(.055, .06, .42, .02, 6), HOLZ, { ...o, x: x + cos(w) * .2, y: .21, z: z + sin(w) * .2 }); }
  function rundTisch(b, x, z, schirm, o = {}) {
    b.add(rzyl(.64, .6, .1, .04, 14), CREME, { ...o, x, y: .78, z, ao: 0 }).add(dreh([[.36, 0], [.3, .08], [.09, .16], [.08, .74]], 8), HOLZ, { ...o, x, y: 0, z, art: 2 });
    toertchen(b, x + .24, .83, z + .14, .3, "#ffb3c4", o); toertchen(b, x - .22, .83, z + .05, .3, "#bfe9d8", o);
    if (!schirm) return; b.add(rzyl(.05, .05, 1.75, .02, 7), HOLZ, { ...o, x, y: 1.65, z }).add(haube(1.2, .72, [schirm, CREME], { n: 8, volant: .2 }), CREME, { ...o, x, y: 2.28, z, rz: .05, ao: 0 }).add(kugel(.1, 7, 5), GOLD, { ...o, x, y: 3.03, z, ao: 0 });
  }
  function kette(b, l, a, z, n = 9, durch = .5) {
    const p = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t - sin(t * PI) * durch, a[2] + (z[2] - a[2]) * t]; });
    b.add(F.rohr(p, .018, n + 2, 3), "#4a3a5a", { ao: 0 }); const f = ["#ffd27a", "#ff8f8a", "#8fd8ff", "#b8f08a"]; p.slice(1, -1).forEach((q, i) => l.add(kugel(.09, 6, 5), f[i % 4], { x: q[0], y: q[1] - .1, z: q[2], sy: 1.2, ao: 0 }));
  }
  function wimpel(b, a, z, n = 9, durch = .3, s = 1) {
    const f = [KORALLE, GOLD, TUERKIS, LILA], ort = (t) => [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t - sin(t * PI) * durch, a[2] + (z[2] - a[2]) * t], ry = -Math.atan2(z[2] - a[2], z[0] - a[0]);
    b.add(F.rohr([0, .25, .5, .75, 1].map(ort), .018, 10, 3), CREME, { ao: 0 }); for (let i = 0; i < n; i++) { const [x, y, q] = ort((i + .5) / n); b.add(new T.ConeGeometry(.19 * s, .36 * s, 3).rotateX(PI), f[i % 4], { x, y: y - .19 * s, z: q, ry, sz: .15, ao: 0, art: 3 }); }
  }
  // Schornstein: unregelmäßig gesetzte Steine, oben breiter; meldet seinen Rauch an
  function schornstein(b, x, y, z, h, farbe = "#d9695a", s = 1, o = {}) {
    const n = max(3, round(h / .34)); for (let i = 0; i < n; i++) b.add(kiste((.5 + zufall(i, x) * .1) * s, h / n + .02, (.5 + zufall(x, i) * .1) * s, .04), i % 2 ? farbe : STEIN, { ...o, x: x + sin(i * 1.3) * .035, y: y + (i + .5) * h / n, z, ry: (zufall(i, 3) - .5) * .25, art: 5, ao: i ? 0 : .2 });
    b.add(kiste(.74 * s, .16, .74 * s, .05), STEIN, { ...o, x, y: y + h + .06, z, ry: .1, art: 5, ao: 0 }).add(rzyl(.17 * s, .21 * s, .26, .04, 8), "#c9604a", { ...o, x, y: y + h + .26, z, ao: 0 });
    const v = new T.Vector3(x, y + h + .5, z); if (o.in) v.applyMatrix4(o.in); (b.rauch ||= []).push([v.x, v.y, v.z]);
  }
  const balken = (b, x0, y0, x1, y1, z, d = .17, farbe = HOLZ, o = {}) => b.add(kiste(d, hypot(x1 - x0, y1 - y0) + d * .5, .13), farbe, { ...o, x: (x0 + x1) / 2, y: (y0 + y1) / 2, z, rz: -Math.atan2(x1 - x0, y1 - y0), art: 2, ao: 0, oben: o.oben });
  const krone = (b, x, y, z, s, unten, oben, saat = 1, o = {}) => {   // sechs Laubballen
    for (const [a, h, c, r] of [[0, .1, 0, 1], [-.9, -.22, .2, .74], [.92, -.16, .1, .76], [.1, .78, -.05, .76], [.05, -.26, .8, .68], [-.1, -.2, -.8, .7]]) b.add(laub(r * s, 34, saat + a * 3 + h, { gross: 1.12 }), unten, { ...o, x: x + a * s, y: y + h * s, z: z + c * s, oben, ao: .12, fn: X.SCHNEE }); };
  const strauch = (b, x, y, z, r, saat = 1, o = {}) => b.add(laub(r, 26, saat, { flach: .8, gross: 1.1 }), BLATT, { x, y: y + r * .5, z, oben: BLATT2, ao: .15, ...o });
  // Hängeschild an einem Galgen, das Zeichen macht tun(Lage)
  function schild(b, x, y, z, farbe, tun, o = {}) { stange(b, [x, y, z], [x, y + .06, z + .85], .05, DUNKEL, o); b.add(rzyl(.42, .42, .1, .04, 14), farbe, { ...o, x, y: y - .52, z: z + .5, rz: PI / 2, ao: 0, oben: CREME }); for (const u of [-.2, .2]) b.add(bis(rzyl(.014, .014, .22, .01, 4), 1), DUNKEL, { ...o, x, y: y - .06, z: z + .5 + u, ao: 0 }); tun(x + .06, y - .52, z + .5); }
  const steine = (b, l) => l.forEach(([x, z, r], i) => b.add(fels(r, i + x), "#b9a8a8", { x, y: r * .15, z, oben: "#efe2d8", ao: .2 }));
  const bild = (umriss, dick) => platte(umriss, dick);
  const fahne = (b, x, y, z, f, s = 1) => b.add(bild([[0, 0], [0, .5], [.3, .56], [.62, .44], [.95, .52], [.72, .26], [.95, .02], [.62, -.06], [.3, .06]].map(([a, c]) => [a * s, c * s]), .04), f, { x, y, z, art: 3, ao: 0 });

  // ---------- Gebäude ----------
  const BAUEN = {
    garten(b, l, n) {
      const beet = (x, z, art) => {
        for (const [u, v, br, t] of [[0, .54, 2.2, .16], [0, -.54, 2.2, .16], [-1.03, 0, .16, 1.1], [1.03, 0, .16, 1.1]]) b.add(kiste(br, .46, t, .05), HOLZ, { x: x + u, y: .22, z: z + v, oben: HOLZ2, art: 2, ry: u ? 0 : .015 });
        b.add(kiste(1.94, .1, 1.0, .03), "#5a3a34", { x, y: .4, z, oben: "#7a5040", art: 5, ao: 0 });
        if (art === 0) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const u = x - .72 + i * .48 + j * .1, w = z - .25 + j * .5; b.add(dreh([[.12, -.1], [.15, .06], [.1, .15], [0, .17]], 7), "#f47a28", { x: u, y: .5, z: w, ao: 0, oben: "#ffa04a" }); for (let k = 0; k < 4; k++) b.add(kugel(.1, 4, 3), GRUEN, { x: u + cos(k * 1.6) * .08, y: .84, z: w + sin(k * 1.6) * .08, rx: sin(k * 1.6) * .35, rz: -cos(k * 1.6) * .35, sx: .5, sy: 2.3, sz: .5, oben: HELL, art: 1 }); }
        else if (art === 1) for (let i = 0; i < 6; i++) b.add(laub(.23, 14, i, { gross: 1.5, flach: .8 }), "#4fa04a", { x: x - .65 + (i % 3) * .65, y: .58, z: z - .25 + (i > 2 ? .5 : 0), oben: "#d8f090", ao: .1 });
        else for (let i = 0; i < 8; i++) { const u = x - .75 + (i % 4) * .5 + (i > 3 ? .14 : 0), w = z - .25 + (i > 3 ? .5 : 0), f = [KORALLE, GOLD, ROSA, LILA][(i * 3) % 4], h = .72 + zufall(i) * .22; b.add(rzyl(.03, .035, h - .3, .01, 5), GRUEN, { x: u, y: .4 + (h - .4) / 2, z: w }).add(dreh([[.03, 0], [.15, .08], [.15, .18], [.09, .33]], 6, (q) => 1 + .14 * cos(q * 3)), f, { x: u, y: h, z: w, ao: .25, oben: f }).add(kugel(.1, 4, 3), GRUEN, { x: u + .08, y: .55, z: w, rz: -.5, sx: .4, sy: 1.9, sz: .7, art: 1 }); }
      };
      beet(-1.2, .55, 0); beet(1.2, .55, 1); if (n > 1) beet(-1.2, 2.05, 2); else beet(0, 2.1, 2);
      // Riesige Gießkanne
      b.mit(schief(2.85, 1.6, 1, { lehn: -.06 }), () => { b.add(dreh([[0, 0], [.36, 0], [.39, .08], [.33, .52], [.36, .6], [.3, .62], [.27, .54]], 12), TUERKIS, { x: 2.85, y: .04, z: 1.6, oben: "#8fe8da" }); stange(b, [3.1, .2, 1.6], [3.55, .66, 1.6], .07, TUERKIS, { art: 0, r2: .05 }); b.add(rzyl(.07, .15, .1, .02, 9), GOLD, { x: 3.6, y: .71, z: 1.6, rz: -.8, ao: 0 }).add(new T.TorusGeometry(.24, .045, 5, 12), TUERKIS, { x: 2.52, y: .42, z: 1.6, ao: 0, sy: 1.15 }); });
      const latte = (x, z, h = 1, ry = 0) => b.add(platte([[-.1, 0], [.1, 0], [.11, .74], [0, .92], [-.11, .74]], .08), WEISS, { x, y: -.02, z, sy: h, ry, rz: (zufall(x, z) - .5) * .1, ao: .3 });
      for (let i = 0; i < 10; i++) { const x = -2.75 + i * .6; if (n > 1 && x > -.4 && x < 2.9) continue; latte(x, -1.0, .95 + zufall(i, 5) * .22); } if (n < 2) for (const y of [.32, .64]) b.add(kiste(5.5, .1, .06), CREME, { y, z: -1.06, ao: 0, art: 2 });
      else b.add(kiste(2.3, .1, .06), CREME, { x: -1.7, y: .4, z: -1.06, ao: 0, art: 2 });
      if (n < 2) {                                         // Vogelscheuche
        const x = .1, z = -.55; stange(b, [x, 0, z], [x + .05, 1.7, z], .06, HOLZ); stange(b, [x - .78, 1.22, z], [x + .8, 1.34, z], .05, HOLZ); b.add(dreh([[.38, 0], [.3, .3], [.2, .62], [0, .66]], 9), "#5a8ad8", { x, y: .72, z, oben: "#8fb8f0", art: 3 }); for (const u of [-1, 1]) b.add(kugel(.16, 7, 5), "#5a8ad8", { x: x + u * .42, y: 1.28, z, sx: 1.9, sy: .85, art: 3, ao: .1 }).add(new T.ConeGeometry(.13, .26, 6), "#f0c860", { x: x + u * .82, y: 1.28 + u * .03, z, rz: u * PI / 2, ao: 0 });
        b.add(kugel(.27, 10, 8), "#f0c078", { x, y: 1.65, z, ao: .1, oben: "#ffdca0" }).add(dreh([[.52, 0], [.5, .05], [.26, .09], [.22, .3], [.06, .5], [0, .52]], 11), "#d99a42", { x, y: 1.78, z, rz: -.14, oben: "#f8d078", ao: .15 }).add(rzyl(.25, .24, .08, .02, 10), KORALLE, { x: x + .01, y: 1.91, z, rz: -.14, ao: 0 }); for (const u of [-.1, .1]) b.add(kugel(.04, 5, 4), "#2a2448", { x: x + u, y: 1.68, z: z + .25, ao: 0 });
      }
      if (n > 1) {                                         // Gewächshaus, Sonnenblumen, Riesenkürbis
        const gx = 1.25, gz = -1.35, R = 1.38; b.mit(schief(gx, gz, 2.8, { fuss: .06, kopf: .06, lehn: .06 }), () => {
          b.add(kiste(2.95, .56, 2.2, .06), "#d9695a", { x: gx, y: .22, z: gz, oben: "#f09a7c", art: 5 });
          const zelt = Array.from({ length: 13 }, (_, i) => { const w = i / 12 * PI; return [cos(w) * R * (1 + .06 * sin(w)), .72 + pow_(sin(w), .8) * 1.72]; });
          b.add(platte([[R, .4], ...zelt, [-R, .4]], 1.96), "#7fc8d8", { x: gx, z: gz, oben: "#e4faff", ao: .1 }); for (const z of [-1, 0, 1]) b.add(F.rohr([[R + .03, .45, z], ...zelt.filter((_, i) => i % 2 === 0).map(([x, y]) => [x * 1.02, y + .03, z]), [-R - .03, .45, z]], .07, 14, 5), WEISS, { x: gx, z: gz, ao: 0 });
          for (const i of [2, 4, 6, 8, 10]) b.add(kiste(.07, .07, 2.05), WEISS, { x: gx + zelt[i][0] * 1.02, y: zelt[i][1] + .02, z: gz, ao: 0 });
          tuer(b, gx, .42, gz + 1.0, .82, 1.4, KORALLE); for (const s of [-1, 1]) b.add(laub(.34, 16, s, { gross: 1.2 }), GRUEN, { x: gx + s * .82, y: 1.0, z: gz + .98, sz: .35, sy: 1.25, oben: HELL }).add(kugel(.1, 6, 5), "#ff5a48", { x: gx + s * .72, y: 1.1, z: gz + 1.12, ao: 0 }).add(kugel(.1, 6, 5), "#ff8a3c", { x: gx + s * .95, y: .82, z: gz + 1.12, ao: 0 });
          b.add(sternForm(.24, .5, .08), GOLD, { x: gx, y: 2.72, z: gz + .95, ao: 0 });
        });
        for (let i = 0; i < 4; i++) { const x = -2.6 + i * .62, h = 1.55 + (i * 7 % 3) * .3; b.add(rzyl(.05, .06, h, .01, 6), GRUEN, { x, y: h / 2, z: -.7 }).add(dreh([[.36, .02], [.3, .06], [0, .07]], 18, (w) => (cos(w * 9) > 0 ? 1.12 : .72)), GOLD, { x, y: h, z: -.62, rx: PI / 2 - .2, ao: 0, oben: "#ffd84a" }).add(kugel(.18, 8, 6), "#7a4326", { x, y: h, z: -.56, sz: .5, ao: 0 }); for (const u of [-1, 1]) b.add(kugel(.2, 5, 4), GRUEN, { x: x + u * .18, y: h * (u > 0 ? .5 : .38), z: -.7, sy: .4, sz: .7, rz: u * .5, oben: HELL, art: 1 }); }
        b.add(dreh([[.1, 0], [.42, .1], [.52, .32], [.4, .54], [.1, .58]], 16, (w) => 1 + .09 * cos(w * 8)), "#e8681c", { x: -2.85, y: .02, z: 1.5, oben: "#ffa838", ao: .25 }); stange(b, [-2.85, .55, 1.5], [-2.72, .8, 1.5], .07, GRUEN, { r2: .05 });
      }
      if (n > 2) {                                         // Brunnen, Apfelbaum, Bienenkorb
        b.add(dreh([[1.0, 0], [.98, .12], [.86, .2], [.88, .42], [1.0, .5], [.98, .58], [.82, .56], [.8, .44]], 16), STEIN, { x: 1.35, z: 2.45, oben: "#f3e6de", art: 5 }).add(rzyl(.82, .82, .06, .02, 14), "#3fa9d0", { x: 1.35, y: .46, z: 2.45, oben: "#8fe4f0", ao: 0 }).add(dreh([[.2, .3], [.12, .55], [.12, .95], [.22, 1.05], [.5, 1.18], [.52, 1.28], [.4, 1.24], [0, 1.22]], 12), STEIN, { x: 1.35, z: 2.45, art: 5, oben: "#fff2ea" }).add(sternForm(.24, .5, .1), GOLD, { x: 1.35, y: 1.52, z: 2.45, ao: 0 });
        stange(b, [-1.75, -.2, -2.1], [-1.6, 2.1, -2.1], .32, "#8a5a4a", { r2: .2, n: 9 }); krone(b, -1.6, 2.95, -2.1, 1.15, BLATT, BLATT2, 3);
        for (const [a, h, c, w, v] of [[0, .1, 0, 1.2, .3], [-.9, -.22, .2, 1.9, .1], [-.9, -.22, .2, 1.1, -.4], [.92, -.16, .1, 1.3, .2], [.92, -.16, .1, .5, -.2], [.1, .78, -.05, 1.6, .2], [.05, -.26, .8, 1.2, .1], [.05, -.26, .8, 2.0, -.35], [.1, .78, -.05, .8, -.1]]) { const R = (abs(a) + abs(c) < .06 ? 1.05 : .78) * 1.2; b.add(kugel(.16, 7, 6), "#e0342f", { x: -1.6 + a * 1.15 + cos(w) * cos(v) * R, y: 2.95 + h * 1.15 + sin(v) * R * .9, z: -2.1 + c * 1.15 + sin(w) * cos(v) * R, oben: "#ff9a5a", ao: .1 }); }
        b.add(dreh([[.42, 0], [.46, .1], [.4, .2], [.42, .28], [.33, .38], [.34, .46], [.2, .58], [.18, .66], [0, .74]], 10), "#e8a83a", { x: -2.95, y: .3, z: -1.9, oben: "#ffe08a", ao: .15, art: 6 }).add(kugel(.1, 6, 5), DUNKEL, { x: -2.95, y: .5, z: -1.5, ao: 0 }).add(rzyl(.4, .45, .3, .04, 8), HOLZ, { x: -2.95, y: .14, z: -1.9, art: 2 });
      }
      return { sitze: [] };
    },
    spielplatz(b, l, n) {
      const teile = [], sitze = [], sx = -1.35, sz = -1.1, sy = 2.55;
      for (const s of [-1, 1]) for (const v of [-1, 1]) { const f = [KORALLE, TUERKIS][(s + 1) / 2]; stange(b, [sx + s * 1.62, -.2, sz + v * .92], [sx + s * 1.32, sy + .1, sz], .12, f, { art: 0, r2: .1, oben: s < 0 ? "#ff9a80" : "#7fe0d0", n: 9 }); }   // Schaukel aus dicken Buntstiften
      b.add(rzyl(.14, .14, 3.3, .05, 9), GOLD, { x: sx, y: sy + .06, z: sz, rz: PI / 2, ao: 0, oben: "#ffe08a" }); for (const s of [-1, 1]) b.add(sternForm(.3, .55, .14), GOLD, { x: sx + s * 1.7, y: sy + .08, z: sz, ry: PI / 2, ao: 0, oben: "#ffe08a" });
      for (const [i, x] of [-.62, .62].entries()) {        // zwei Schaukeln, schwingen um die Stange
        const s = new Bau(), g = new T.Group(); for (const u of [-.27, .27]) s.add(rzyl(.028, .028, 1.95, .008, 4), CREME, { x: u, y: -1, ao: 0 }); s.add(kiste(.72, .11, .34, .04), i ? LILA : KORALLE, { y: -1.98, ao: 0, oben: i ? "#b79af0" : "#ff9a86" });
        g.add(s.netz(M.matt)); g.position.set(sx + x, sy, sz); teile.push({ g, schritt: (t, voll) => { g.rotation.x = sin(t * 2.1 + i * 1.7) * (voll ? .5 : .09); } }); sitze.push({ eltern: g, x: 0, y: -1.94, z: 0, ry: PI, schaukel: true, via: [[-3.5, .35], [sx + x, .2]] });
      }
      const kx = 1.75, kz = 1.65;                          // Sandkasten mit Burg
      for (let i = 0; i < 10; i++) { const w = i / 10 * 2 * PI; b.add(rzyl(.17, .17, .76, .06, 8), [KORALLE, GOLD, TUERKIS, LILA, HOLZ2][i % 5], { x: kx + cos(w) * 1.12, y: .16, z: kz + sin(w) * 1.12, ry: -w, rx: PI / 2, ao: .1 }); }
      b.add(dreh([[1.08, .06], [.8, .2], [.4, .26], [0, .28]], 14), "#e2b06a", { x: kx, z: kz, oben: "#ffe2a4", art: 5, ao: 0 });
      const zinne = (x, z, r, h) => b.add(dreh([[r * 1.15, 0], [r * .9, h * .8], [r * 1.12, h * .84], [r * 1.12, h], [0, h]], 9), "#dca860", { x: kx + x, y: .2, z: kz + z, oben: "#ffe2a4", art: 5 }).add(new T.ConeGeometry(r * 1.25, r * 1.9, 8), KORALLE, { x: kx + x, y: .2 + h + r * .9, z: kz + z, ao: 0, oben: "#ff9d86" }); zinne(0, -.12, .24, .62); zinne(-.42, .1, .18, .4); zinne(.42, .14, .18, .4);
      b.add(rzyl(.15, .2, .3, .03, 9), TUERKIS, { x: kx + .62, y: .36, z: kz + .58, rz: .25, oben: "#8fe8da" });
      if (n > 1) {                                         // Spielburg mit Glockendach und breiter Rutsche in den Sandkasten
        const tx = 1.75, tz = -1.6; b.mit(schief(tx, tz, 4.4, { fuss: .12, kopf: .05, lehn: .1, dreh: .04 }), () => {
          for (const u of [-1, 1]) for (const v of [-1, 1]) stange(b, [tx + u * .76, -.2, tz + v * .76], [tx + u * .72, 2.9, tz + v * .72], .13, HOLZ2, { n: 7 });
          b.add(kiste(1.9, .18, 1.9, .05), HOLZ, { x: tx, y: 1.42, z: tz, art: 2, oben: HOLZ2, ao: 0 }); for (const u of [-1, 1]) b.add(kiste(.12, .62, 1.5), u > 0 ? TUERKIS : GOLD, { x: tx + u * .78, y: 1.86, z: tz, ao: 0 }); b.add(kiste(1.5, .62, .12), LILA, { x: tx, y: 1.86, z: tz - .78, ao: 0 });
          for (const u of [-1, 1]) balken(b, tx + u * .7, .2, tx - u * .7, 1.3, tz - .8, .13); b.add(bogen(1.0, 1.05, .06), DUNKEL, { x: tx - .05, y: .02, z: tz - .1, ao: 0 });
          b.add(haube(1.42, 1.65, [KORALLE, CREME], { n: 8, volant: .3, knick: 1.8 }), KORALLE, { x: tx, y: 2.86, z: tz, ry: PI / 8, ao: 0 }).add(kugel(.15, 8, 6), GOLD, { x: tx, y: 4.52, z: tz, ao: 0 }); stange(b, [tx, 4.5, tz], [tx, 5.2, tz], .035, HOLZ); fahne(b, tx, 4.72, tz, GOLD, .75);
        });
        const bahn = [[1.5, .72], [1.44, 1.15], [1.12, 1.55], [.74, 2.0], [.46, 2.5], [.4, 2.95]], q = G.sammler(); for (let i = 0; i < 5; i++) { const [a, c] = bahn[i], [d, e] = bahn[i + 1], l_ = hypot(d - a, e - c); q.flaeche([[-.42, a, c], [.42, a, c], [.42, d, e], [-.42, d, e]], [0, (e - c) / l_, (a - d) / l_], i % 2 ? 1.06 : .98); q.flaeche([[-.42, a - .1, c], [.42, a - .1, c], [.42, d - .1, e], [-.42, d - .1, e]], [0, -1, 0], .6); }
        b.add(q.fertig(), "#ffc02e", { x: tx, z: tz, ao: 0, oben: "#ffe07a" }); for (const u of [-1, 1]) b.add(F.rohr(bahn.map(([y, z]) => [tx + u * .46, y + .1, tz + z]), .1, 12, 6), KORALLE, { ao: 0, oben: "#ff9d86" });
        for (let i = 0; i < 4; i++) b.add(rzyl(.06, .06, .74, .02, 6), GOLD, { x: tx + 1.08 - i * .06, y: .2 + i * .36, z: tz, rx: PI / 2, ao: 0 }); for (const v of [-.38, .38]) stange(b, [tx + 1.2, -.1, tz + v], [tx + .88, 1.75, tz + v], .07, HOLZ2);
      }
      if (n > 2) {                                         // Karussell mit Zelthaube
        const c = new Bau(), cx = -1.45, cz = 1.95; b.add(rzyl(1.5, 1.4, .2, .07, 16), STEIN, { x: cx, y: .06, z: cz, art: 5, oben: "#efe0d6" });
        c.add(rzyl(1.34, 1.34, .14, .05, 16), "#ffc878", { y: .22, oben: CREME, ao: 0 }).add(dreh([[.3, .25], [.2, .4], [.17, 1.3], [.26, 1.7], [.17, 2.0], [.17, 2.5]], 9), GOLD, { oben: "#ffe9a0" }).add(haube(1.6, 1.15, [KORALLE, CREME, TUERKIS, CREME], { n: 12, volant: .34, knick: 1.7 }), CREME, { y: 2.42, ao: 0 }).add(sternForm(.27, .5, .12), GOLD, { y: 3.72, ao: 0 });
        for (let i = 0; i < 4; i++) { const w = i * PI / 2, x = sin(w) * .95, z = cos(w) * .95, y = i % 2 ? .14 : 0, f = [TUERKIS, LILA, ROSA, GOLD][i], m = matrix(x, y, z, w + PI / 2); c.add(rzyl(.035, .035, 2.2, .01, 5), GOLD, { x, y: 1.35, z, ao: 0 }).add(kugel(.29, 9, 7), f, { in: m, y: .84, sz: 1.5, oben: CREME }); stange(c, [0, .92, .28], [0, 1.3, .48], .15, f, { in: m, r2: .11, art: 0, n: 7 }); c.add(kugel(.17, 8, 6), f, { in: m, y: 1.34, z: .58, sz: 1.5, rx: .4, ao: 0 }).add(kugel(.15, 6, 5), CREME, { in: m, y: 1.24, z: .3, sy: 1.9, sx: .5, rx: .5, ao: 0 }); for (const [u, v] of [[-.14, .28], [.14, .28], [-.14, -.28], [.14, -.28]]) c.add(rzyl(.05, .07, .4, .01, 5), f, { in: m, x: u, y: .5, z: v, rx: v * 1.2, ao: 0 }); }
        const g = new T.Group().add(c.netz(M.matt)); g.position.set(cx, 0, cz); teile.push({ g, schritt: (t) => { g.rotation.y = t * .55; } });
      }
      return { teile, sitze };
    },
    cafe(b, l, n) {
      const sitze = [], PINK = "#ffc4d6", PINK2 = "#ff86ad", stange2 = (x, z, h, y = .2) => b.add(dreh([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [.13, i / 7 * h]), 8), CREME, { x, y, z, ao: 0, fn: (f, p) => { if (sin(p.y * 8 + Math.atan2(p.x - x, p.z - z)) > 0) f.set("#e8495a"); } });   // Zuckerstange
      const streusel = (cx, y, cz, br, t, h, k) => { const L = G.dachlinie({ breite: br, tiefe: t, hoch: h }); for (let i = 0; i < k; i++) { const u = i % 4 ? 1 : -1, x = zufall(i, 1) * 1.8 - .9, v = .12 + zufall(i, 2) * .72, p = L.ort(x, v, .2, u); b.add(bis(kiste(.07, .22, .07), 1), BUNT[i % 7], { x: cx + p[0], y: y + p[1], z: cz + p[2], ry: i, rz: i * 1.7, rx: 1.1 * u, ao: 0 }); } };
      if (n === 1) {                                       // Stand: gestreifte Markise unter einem großen Törtchen
        b.mit(schief(0, -.7, 3.4, { fuss: .05, kopf: .08, lehn: .08, dreh: .03 }), () => {
          b.add(kiste(3.8, .45, 2.8, .08), STEIN, { y: 0, z: -.75, oben: "#efe0d6", art: 5 }).add(kiste(3.2, 1.05, .6, .06), KORALLE, { y: .74, z: .3, oben: "#ff9078", art: 2 }).add(kiste(3.6, .16, .95, .05), HOLZ2, { y: 1.32, z: .34, art: 2, ao: 0, oben: "#f8cf96" }).add(kiste(3.1, 2.4, .16, .04), "#ffd29a", { y: 1.4, z: -1.75, oben: CREME, art: 4 });
          for (let i = 0; i < 5; i++) b.add(rzyl(.2, .2, .06, .02, 8), i % 2 ? CREME : GOLD, { x: -1.2 + i * .6, y: .78, z: .62, rx: PI / 2, ao: 0 });
          for (const u of [-1, 1]) { b.add(kiste(.16, 2.4, 2.0, .04), "#ffd29a", { x: u * 1.5, y: 1.4, z: -.8, oben: CREME, art: 4 }); stange2(u * 1.6, .55, 2.5); }
          b.add(kiste(2.6, .1, .4), HOLZ, { y: 1.95, z: -1.5, art: 2, ao: 0 }); for (let i = 0; i < 5; i++) b.add(rzyl(.13, .15, .32, .03, 8), [TUERKIS, GOLD, ROSA, LILA, CREME][i], { x: -1 + i * .5, y: 2.16, z: -1.5, ao: .1 });
          markise(b, 0, 3.15, -1.85, 3.9, 3.3, KORALLE, CREME); for (let i = 0; i < 5; i++) toertchen(b, -1.25 + i * .62, 1.4, .42, .46, ["#ffb3c4", "#bfe9d8", "#fff0c4"][i % 3]); toertchen(b, 0, 2.95, -.95, 1.35, "#ff9fc0");
        });
        hocker(b, -.8, 1.35, TUERKIS); hocker(b, .8, 1.35, LILA); for (const x of [-.8, .8]) sitze.push({ x, y: .5, z: 1.35, ry: 0 }); return { sitze };
      }
      const oben = n > 2; b.mit(schief(0, -.85, oben ? 6 : 4.4, { fuss: .07, kopf: oben ? .1 : .07, lehn: .16, dreh: .035 }), () => {
        b.add(kiste(4.7, .5, 3.3, .1), STEIN, { y: 0, z: -.85, oben: "#efe0d6", art: 5 }).add(kiste(4.25, 2.55, 2.8, .1), "#f2a860", { y: 1.5, z: -.85, oben: "#ffdca6", art: 4 }); for (const u of [-1, 1]) stange2(u * 2.14, .56, 2.6);
        for (const u of [-1, 1]) balken(b, u * 2.14, .4, u * 2.14, 2.7, -2.2, .2, CREME);
        tuer(b, 1.32, .26, .58, 1.0, 1.95, TUERKIS); fenster(b, l, -.75, 1.45, .58, 1.75, 1.2); markise(b, -.75, 2.72, .55, 2.5, 1.1, KORALLE, CREME); blumenkasten(b, -.75, .62, .82, 2.1);
        schild(b, 2.25, 2.5, .6, ROSA, (x, y, z) => toertchen(b, x + .02, y - .26, z, .46, "#fff0ea")); steine(b, [[-2.3, .7, .3], [2.45, -2.1, .32]]); strauch(b, 2.35, .05, .75, .3, 4);
        if (!oben) { dach(b, 4.7, 3.3, 1.9, 2.8, PINK, PINK2, "#ffe3bc", { in: matrix(0, 0, -.85), dach: { guss: true } }); streusel(0, 2.8, -.85, 4.7, 3.3, 1.9, 26); schornstein(b, -1.45, 3.7, -1.45, 1.3, "#f08a72"); toertchen(b, .55, 4.45, -.85, 1.3, "#f7cdbd"); }
        else {                                             // zweiter Stock mit Balkon, darauf das Riesentörtchen
          b.add(guss({ breite: 4.75, tiefe: 3.3, hoch: .32, dick: .14 }), PINK2, { y: 2.86, z: -.8, oben: PINK, ao: 0 }).add(kiste(3.5, 2.0, 2.3, .08), "#ff9f92", { y: 4.0, z: -1.05, oben: "#ffd6c0", art: 4 });
          for (const u of [-1, 1]) { fenster(b, l, u * .85, 4.05, .1, .8, 1.05, { laden: TUERKIS }); balken(b, u * 1.75, 3.1, u * 1.75, 4.95, .12, .18, CREME); }
          for (let i = 0; i < 9; i++) b.add(dreh([[.06, 0], [.1, .16], [.045, .36], [.06, .48]], 6), CREME, { x: -2.15 + i * .54, y: 3.05, z: .82, ao: 0 }); b.add(kiste(4.7, .12, .18), HOLZ2, { y: 3.57, z: .82, ao: 0, art: 2 }); blumenkasten(b, 0, 3.2, 1.02, 3.4);
          dach(b, 3.9, 2.8, 1.7, 4.95, PINK, PINK2, "#ffd6c0", { in: matrix(0, 0, -1.05), dach: { guss: true } }); streusel(0, 4.95, -1.05, 3.9, 2.8, 1.7, 22); schornstein(b, -1.3, 5.6, -1.5, 1.2, "#f08a72"); toertchen(b, .3, 6.25, -1.05, 1.85, "#f7cdbd");
        }
      });
      if (oben) {
        for (const u of [-1, 1]) stange(b, [u * 2.75, -.1, 3.3], [u * 2.7, 3.0, 3.3], .09, HOLZ); kette(b, l, [-2.7, 2.95, 3.3], [2.7, 2.95, 3.3], 10, .45); kette(b, l, [-2.3, 2.85, .75], [-2.7, 2.95, 3.3], 6, .35); kette(b, l, [2.3, 2.85, .75], [2.7, 2.95, 3.3], 6, .35);
        rundTisch(b, 1.7, 2.35, TUERKIS); hocker(b, .85, 2.6, GOLD); sitze.push({ x: .85, y: .5, z: 2.6, ry: -PI / 2 + .3 });
      }
      rundTisch(b, -1.3, 2.35, KORALLE); hocker(b, -2.2, 2.45, TUERKIS); hocker(b, -.42, 2.45, LILA); sitze.push({ x: -2.2, y: .5, z: 2.45, ry: -PI / 2 }, { x: -.42, y: .5, z: 2.45, ry: PI / 2 });
      return { sitze };
    },
    teich(b, l, n) {
      const teile = [], sitze = [], ufer = (w) => 1 + .05 * sin(w * 3 + 1) + .04 * sin(w * 5);
      b.add(dreh([[2.55, 0], [2.4, .1], [2.12, .14]], 20, ufer), "#d8a868", { oben: "#f0d09a", art: 5, ao: 0 }).add(dreh([[2.14, .12], [1.5, .13], [0, .13]], 20, ufer), "#2f9cc8", { ao: 0, fn: (f, p) => f.lerp(TIEF, .75 * max(0, 1 - hypot(p.x, p.z) / 2.2)) });
      for (let i = 0; i < 12; i++) { const w = i / 12 * 2 * PI + .1; if (n > 1 && abs(w - PI / 2) < .35) continue; const r = [.44, .26, .34, .24][i % 4]; b.add(fels(r, i, .75), "#b0a0a8", { x: cos(w) * 2.24, y: .12, z: sin(w) * 2.24, oben: "#f3e6de", ao: .2 }); }
      for (const [w, r, k] of [[2.5, 1.9, n > 2 ? 2 : 4], [3.95, 2.0, n > 2 ? 0 : 4], [5.6, 1.9, 4]]) for (let i = 0; i < k; i++) { const x = cos(w) * r + (i % 2) * .26 - .13, z = sin(w) * r + i * .12 - .24, h = 1.15 + (i * 5 % 3) * .28; b.add(rzyl(.03, .045, h, .01, 5), GRUEN, { x, y: h / 2 + .1, z, rz: (i - 1.5) * .07, oben: HELL }).add(rzyl(.1, .1, .4, .04, 6), "#7a4326", { x: x - (i - 1.5) * .07, y: h + .14, z, oben: "#a86a3a" }).add(kugel(.2, 4, 3), GRUEN, { x: x + (i - 1.5) * .12, y: h * .36, z: z + .06, sx: .35, sy: 2.4, sz: .35, rz: -(i - 1.5) * .22, oben: HELL, art: 1 }); }
      for (const [x, z, s, bl] of [[-1.05, .7, 1.25, 1], [-.5, 1.25, .85, 0], [1.25, .25, 1.05, 1]]) { if (n > 1 && x > 0) continue; b.add(dreh([[.36 * s, .15], [.3 * s, .18], [0, .17]], 12, (w) => (abs(w - 1) < .3 ? .35 : 1)), "#3a9a50", { x, z, oben: "#a0dc58", ao: 0 }); if (bl) b.add(dreh([[.06 * s, 0], [.2 * s, .1 * s], [.17 * s, .24 * s]], 8, (w) => 1 + .2 * cos(w * 4)), "#ff8ab0", { x, y: .18, z, ao: .1, oben: "#ffe0ea" }).add(kugel(.08 * s, 6, 4), GOLD, { x, y: .28, z, ao: 0 }); }
      const enten = new Bau(); for (const [w, r, s] of [[0, 1.12, 1.35], [.72, 1.2, .8], [1.2, 1.24, .72]]) {
        const m = matrix(cos(w) * r, .13, -sin(w) * r, w + PI), f = s > 1 ? WEISS : GOLD; enten.add(kugel(.27 * s, 10, 7), f, { in: m, y: .12 * s, sz: 1.4, sy: .85, oben: s > 1 ? "#ffffff" : "#ffe48a", ao: .2 }).add(kugel(.18 * s, 9, 7), f, { in: m, y: .46 * s, z: .27 * s, ao: 0 }).add(kugel(.09 * s, 6, 4), "#ff8a2c", { in: m, y: .42 * s, z: .46 * s, sz: 1.4, sy: .5, ao: 0 }).add(new T.ConeGeometry(.13 * s, .28 * s, 6), f, { in: m, y: .26 * s, z: -.38 * s, rx: -.9, ao: 0 });
        for (const u of [-1, 1]) enten.add(kugel(.032 * s, 5, 4), "#2a2448", { in: m, x: u * .11 * s, y: .52 * s, z: .4 * s, ao: 0 }).add(kugel(.17 * s, 6, 4), f, { in: m, x: u * .22 * s, y: .16 * s, z: -.04 * s, sx: .4, sy: .75, sz: 1.3, ao: 0 }); }
      const ge = new T.Group().add(enten.netz(M.matt)); teile.push({ g: ge, schritt: (t) => { ge.rotation.y = t * .22; ge.position.y = sin(t * 2) * .02; } });
      if (n > 1) {                                         // Steg und Ruderboot mit Segel
        for (let i = 0; i < 6; i++) b.add(kiste(1.2 + (i % 2) * .08, .12, .36, .02), i % 2 ? HOLZ2 : "#c98852", { x: .1, y: .42, z: 2.75 - i * .39, art: 2, ao: 0, ry: (zufall(i) - .5) * .07 }); for (const u of [-1, 1]) for (const z of [2.55, .85]) b.add(rzyl(.12, .12, 1.15, .04, 7), HOLZ, { x: .1 + u * .6, y: .4, z, oben: HOLZ2, art: 2 }).add(kugel(.13, 6, 4), GOLD, { x: .1 + u * .6, y: 1.0, z, sy: .6, ao: 0 });
        const m = matrix(1.3, .36, .95, .25); b.add(new T.SphereGeometry(.52, 12, 6, 0, 2 * PI, PI / 2, PI / 2), KORALLE, { in: m, sz: 1.75, sy: .75, oben: "#ff9a80", ao: .1 }).add(rzyl(.48, .48, .03, .01, 12), "#b9784a", { in: m, sz: 1.72, y: -.05, ao: 0, art: 2 }).add(new T.TorusGeometry(.51, .07, 5, 16).rotateX(PI / 2), CREME, { in: m, sz: 1.74, ao: 0 }); stange(b, [0, -.1, .1], [.03, 1.9, .1], .045, HOLZ, { in: m });
        b.add(platte([[.06, .25], [.72, .3], [.5, .8], [.06, 1.75]], .05), CREME, { in: m, z: .1, ry: -.5, ao: 0, art: 3, fn: (f, p) => { if (p.y > 1.0 && p.y < 1.4) f.set(KORALLE); } }); sitze.push({ x: .1, y: .46, z: .85, ry: PI });
      }
      const h = n > 2 ? matrix(-.85, .15, -.25, .35, 1.45) : matrix(-.95, .12, -.7, .4, 1.0);   // Entenhaus auf einer kleinen Insel, zuletzt ein Entenschloss
      b.add(dreh([[.72, 0], [.6, .1], [0, .14]], 10, ufer), "#6fb04a", { in: h, oben: "#c2e070", art: 1, ao: .1 }); b.add(kiste(.66, .52, .6, .04), CREME, { in: h, y: .34, art: 2 }).add(bogen(.32, .36, .05), DUNKEL, { in: h, y: .1, z: .29, ao: 0 }); dach(b, .8, .74, .46, .6, "#ff8f7a", KORALLE, CREME, { in: h, dach: { schindel: .3, reihen: 3, ueber: .14, dick: .05, brett: WEISS } });
      if (n > 2) {
        for (const u of [-1, 1]) b.add(rzyl(.19, .17, .85, .03, 8), WEISS, { in: h, x: u * .42, y: .5, z: .05 }).add(haube(.27, .5, [KORALLE, "#ff9a80"], { n: 8, volant: .06 }), KORALLE, { in: h, x: u * .42, y: .94, z: .05, ao: 0 }).add(kugel(.06, 5, 4), GOLD, { in: h, x: u * .42, y: 1.48, z: .05, ao: 0 });
        const by = (t) => .3 + sin(t * PI) * 1.05; for (let i = 0; i < 11; i++) { const t = (i + .5) / 11; b.add(kiste(.52, .13, 1.15, .02), i % 2 ? KORALLE : "#d9554f", { x: -2.7 + t * 5.4, y: by(t), z: -1.35, rz: cos(t * PI) * .55, art: 2, ao: 0 }); }   // Bogenbrücke mit Laternen
        for (const v of [-1.88, -.82]) { b.add(F.rohr(Array.from({ length: 9 }, (_, i) => [-2.7 + i * .675, by(i / 8) + .66, v]), .075, 14, 6), GOLD, { ao: 0, oben: "#ffe08a" }); for (let i = 1; i < 8; i++) b.add(rzyl(.05, .05, .66, .01, 5), CREME, { x: -2.7 + i * .675, y: by(i / 8) + .33, z: v, ao: 0 }); }
        for (const x of [-2.7, 2.7]) { b.add(dreh([[.2, 0], [.16, .15], [.09, .3], [.09, 1.9]], 7), KORALLE, { x, z: -.8 }).add(haube(.36, .34, [TUERKIS], { n: 6, volant: 0 }), TUERKIS, { x, y: 2.38, z: -.8, ao: 0, oben: "#8fe8da" }).add(kiste(.4, .08, .4), GOLD, { x, y: 1.94, z: -.8, ao: 0 }); l.add(kugel(.21, 8, 6), "#ffd27a", { x, y: 2.18, z: -.8, sy: 1.1, ao: 0 }); }
      }
      return { teile, sitze };
    },
    werkstatt(b, l, n) {
      const teile = [], sitze = [], bunt = [KORALLE, GOLD, "#7cc35a", TUERKIS, LILA], vz = n > 1 ? 1.75 : .5;
      b.add(dreh([[2.75, 0], [2.65, .09], [0, .1]], 18, (w) => 1 + .05 * sin(w * 3) + .04 * sin(w * 7)), "#e8c090", { z: .1, oben: "#ffe9c8", art: 5, ao: 0 });
      const klecks = (x, z, r, f, i) => b.add(dreh([[r, 0], [r * .8, .035], [0, .04]], 14, (w) => 1 + .24 * sin(w * 5 + i) + .1 * sin(w * 3)), f, { x, y: .09, z, ao: 0 }); for (let i = 0; i < 7; i++) klecks(-2.0 + (i * 1.73 % 4.1), .95 + (i * 1.13 % 1.5), .26 + (i % 3) * .09, bunt[i % 5], i);
      b.add(kiste(2.1, .14, 1.0, .04), HOLZ2, { x: -.7, y: .82, z: vz, art: 2, ao: 0, oben: "#f3c48c" }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.add(kiste(.15, .8, .15, .02), HOLZ, { x: -.7 + u * .86, y: .42, z: vz + v * .36, rz: -u * .06 });
      for (let i = 0; i < 5; i++) b.add(rzyl(.15, .17, .28, .03, 8), WEISS, { x: -1.42 + i * .36, y: 1.02, z: vz - .24, ao: .1 }).add(dreh([[.175, -.05], [.16, .03], [0, .06]], 8, (w) => 1 + .06 * sin(w * 3)), bunt[i], { x: -1.42 + i * .36, y: 1.15, z: vz - .24, ao: 0 });
      b.add(kiste(.75, .02, .5), "#f6f2ea", { x: -.75, y: .9, z: vz + .2, ry: .15, ao: 0 }); for (const [x, z, f] of [[-.9, .15, KORALLE], [-.7, .28, TUERKIS], [-.55, .14, GOLD]]) b.add(bis(kugel(.09, 6, 4), 1), f, { x, y: .91, z: vz + z, sy: .15, ao: 0 });
      hocker(b, -.7, vz + .95, LILA); sitze.push({ x: -.7, y: .5, z: vz + .95, ry: 0 });
      const staffelei = (x, z, ry, b_) => { const m = matrix(x, .08, z, ry, 1.08); for (const u of [-1, 1]) stange(b, [u * .54, 0, .2], [u * .1, 2.05, 0], .065, HOLZ2, { in: m }); stange(b, [0, 0, -.6], [0, 1.8, 0], .06, HOLZ, { in: m }); b.add(kiste(1.2, .1, .2, .02), HOLZ, { in: m, y: .74, z: .2, ao: 0 }).add(kiste(1.24, 1.06, .09, .02), WEISS, { in: m, y: 1.32, z: .16, rx: -.12, ao: 0 });
        if (b_) { b.add(kiste(1.12, .32, .03), "#7cc35a", { in: m, y: 1.0, z: .26, rx: -.12, ao: 0 }).add(kugel(.18, 8, 6), GOLD, { in: m, x: .3, y: 1.62, z: .18, sz: .15, ao: 0 }).add(kiste(.34, .32, .03), KORALLE, { in: m, x: -.2, y: 1.26, z: .23, rx: -.12, ao: 0 }).add(new T.ConeGeometry(.29, .26, 4), LILA, { in: m, x: -.2, y: 1.54, z: .2, sz: .12, ao: 0 }); }
        else for (let i = 0; i < 5; i++) b.add(new T.TorusGeometry(.5 - i * .08, .042, 4, 10, PI), bunt[i], { in: m, y: 1.06, z: .24, sz: .4, ao: 0 }); };
      staffelei(1.55, vz + .1, -.35, true); staffelei(-2.05, vz - .55, .55, false);
      const pinsel = (x, z, h, f, rz, rx = 0) => { const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, 0, rz)).setPosition(x, 0, z), o = { in: m }; b.add(dreh([[.12, 0], [.2, h * .3], [.13, h * .68]], 8), HOLZ, { ...o, oben: GOLD, art: 0, ao: .1 }).add(rzyl(.17, .2, .3, .03, 9), "#b8b4c8", { ...o, y: h * .73, ao: 0, oben: "#f0eef8" }).add(dreh([[.18, 0], [.29, h * .07], [.2, h * .17], [0, h * .26]], 9), f, { ...o, y: h * .77, ao: 0, oben: f }); };
      if (n < 2) { b.add(dreh([[.5, 0], [.55, .1], [.5, .8], [.56, .86], [.46, .86], [.44, .7]], 12), TUERKIS, { x: .5, y: .06, z: -1.3, oben: "#8fe8da" }); pinsel(.42, -1.35, 3.1, KORALLE, .16, -.05); pinsel(.62, -1.2, 2.5, GOLD, -.22, .05); pinsel(.5, -1.42, 2.75, LILA, -.02, -.12); }   // Pinselglas so hoch wie ein Haus
      else b.mit(schief(0, -1.05, 4, { fuss: .06, kopf: .12, lehn: -.2, dreh: -.05 }), () => {   // windschiefes Atelier, jede Schindel in einer anderen Farbe
        const m = matrix(0, .06, -1.05); b.add(kiste(3.9, .4, 2.3, .08), STEIN, { in: m, y: .08, oben: "#efe0d6", art: 5 }).add(kiste(3.6, 2.2, 2.05, .08), "#6fc8bc", { in: m, y: 1.1, oben: "#d4f5ea", art: 4 }); for (const u of [-1, 1]) balken(b, u * 1.76, .1, u * 1.76, 2.25, .98, .24, HOLZ, { in: m, oben: HOLZ2 }); balken(b, -1.8, 2.18, 1.8, 2.18, 1.0, .2, HOLZ, { in: m, oben: HOLZ2 }); balken(b, .02, .2, .02, 2.1, .99, .16, HOLZ, { in: m });
        tuer(b, -.95, .1, 1.04, .9, 1.65, KORALLE, { in: m }); fenster(b, l, .92, 1.22, 1.02, 1.05, 1.0, { in: m, laden: GOLD }); blumenkasten(b, .92, .52, 1.24, 1.2, { in: m });
        dach(b, 4.0, 2.6, 1.9, 2.2, GOLD, GOLD, "#d4f5ea", { in: m, dach: { bunt: ["#ff7a68", "#ffb04a", "#ffd44a", "#8fd060", "#4cc4b8", "#6aa0e8", "#a486e4"], schindel: .44 } }); l.add(bogen(.5, .62, .06, 1), "#ffd98c", { in: m, x: 1.88, y: 2.55, ry: PI / 2, ao: 0 });
        for (const [x, y, i] of [[-1.6, 1.75, 1], [1.62, .42, 0], [-.22, .55, 4]]) b.add(dreh([[.2, 0], [.16, .05], [0, .06]], 12, (w) => 1 + .3 * sin(w * 5 + i)), bunt[i], { in: m, x, y, z: 1.03, rx: PI / 2, ao: 0 });
        const e = { in: matrix(-1.05, 3.3, -1.55) }; b.add(dreh([[.4, 0], [.44, .7], [.5, .76], [.4, .78], [.38, .6]], 10), LILA, { ...e, oben: "#c0a8f4" }); (b.rauch ||= []).push([-1.05, 4.3, -1.55]);
      });
      if (n === 2) pinsel(2.35, -.6, 3.6, KORALLE, -.14);
      if (n > 2) {                                         // Riesige Buntstifte tragen einen Regenbogen
        for (const [u, f, f2] of [[-1, KORALLE, "#ff9a86"], [1, "#5a8ad8", "#8fb8f0"]]) { const x = u * 2.8, o = { x, z: .3, rz: -u * .05 }; b.add(new T.CylinderGeometry(.38, .4, 3.3, 6), f, { ...o, y: 1.75, ao: .2, oben: f2 }).add(new T.CylinderGeometry(.14, .4, .62, 6), "#f8cf98", { ...o, x: x + u * .1, y: 3.7, ao: 0 }).add(new T.ConeGeometry(.15, .34, 6), f, { ...o, x: x + u * .12, y: 4.17, ao: 0 }).add(rzyl(.45, .45, .26, .05, 10), "#c8c4d8", { ...o, y: .42, ao: 0, oben: "#f4f0fa" }).add(rzyl(.42, .42, .3, .1, 10), ROSA, { ...o, y: .15, ao: .1 }); }
        for (let i = 0; i < 5; i++) b.add(new T.TorusGeometry(2.95 - i * .23, .13, 5, 20, PI), BUNT[[0, 2, 3, 4, 6][i]], { y: 3.75, z: .3, sy: .82, ao: 0 });
        for (const u of [-1, 1]) for (const [a, c, r] of [[0, 0, .5], [.44, -.1, .36], [-.44, -.08, .38], [.05, .3, .34]]) b.add(kugel(r, 9, 7), "#eef0f8", { x: u * 2.55 + a, y: 3.95 + c, z: .45, ao: .12, oben: "#ffffff" });
      }
      return { teile, sitze };
    },
    musik(b, l, n) {
      const teile = [], sitze = [], R = 2.35;
      b.add(dreh([[R + .32, 0], [R + .24, .16], [R, .18]], 18), STEIN, { oben: "#efe0d6", art: 5 }).add(rzyl(R + .02, R, .26, .07, 16), HOLZ, { y: .26, oben: HOLZ2, art: 2, ao: 0 }).add(kiste(1.7, .22, .6, .05), HOLZ2, { y: .11, z: R + .32, art: 2 });
      for (let i = 0; i < 9; i++) { const w = (i - 4) * .3; if (abs(w) < .4) continue; b.add(bis(sternForm(.13, .5, .05), 1), GOLD, { in: matrix(sin(w) * (R + .02), .26, cos(w) * (R + .02), w), ao: 0 }); }
      const Y = .37, trommel = (x, y, z, r, h, f, rx = 0) => { b.add(rzyl(r, r, h, .02, 12), f, { x, y, z, rx, ao: .1 }).add(rzyl(r * .93, r * .93, h + .04, .01, 12), CREME, { x, y, z, rx, ao: 0 }); for (const k of [-1, 1]) b.add(new T.TorusGeometry(r, .045, 4, 14).rotateX(PI / 2).translate(0, k * h * .46, 0), GOLD, { x, y, z, rx, ao: 0 }); };
      trommel(-.95, Y + .48, -.35, .5, .54, KORALLE, PI / 2); b.add(sternForm(.26, .5, .04), GOLD, { x: -.95, y: Y + .48, z: -.05, ao: 0 }); trommel(-1.55, Y + .64, .15, .29, .32, TUERKIS, .25); trommel(-.38, Y + .64, .2, .29, .32, LILA, .25); for (const x of [-1.55, -.38]) b.add(rzyl(.04, .05, .5, .01, 5), HOLZ, { x, y: Y + .24, z: .15 });
      for (const [x, z, h] of [[-1.85, -.55, 1.45], [-.1, -.6, 1.3]]) b.add(rzyl(.035, .04, h, .01, 5), "#8d86a8", { x, y: Y + h / 2, z }).add(new T.ConeGeometry(.38, .1, 10), GOLD, { x, y: Y + h, z, rx: .15, ao: 0, oben: "#ffe9a0" });
      hocker(b, -.95, -1.1, GOLD, { in: matrix(0, Y, 0) }); sitze.push({ x: -.95, y: Y + .5, z: -1.1, ry: PI, via: [[0, 2.6]] });
      const m = matrix(1.0, Y, .75, -.3); for (let i = 0; i < 7; i++) b.add(kiste(.21, .08, 1.0 - i * .08), BUNT[i], { in: m, x: -.75 + i * .25, y: .76, ao: 0 }); for (const v of [-1, 1]) b.add(kiste(1.85, .11, .1), HOLZ, { in: m, y: .66, z: v * .28, ry: v * .09, ao: 0, art: 2 }); for (const u of [-1, 1]) for (const v of [-1, 1]) stange(b, [u * .85, 0, v * .38], [u * .7, .66, v * .24], .055, HOLZ, { in: m });
      // Grammofontrichter hinten auf der Bühne: das Wahrzeichen schon ab Stufe eins
      { const k = new T.Matrix4().makeRotationFromEuler(new T.Euler(1.02, n > 1 ? .1 : .25, 0, "YXZ")).setPosition(n > 1 ? .15 : .3, Y + 1.25, n > 1 ? -1.75 : -1.5), s = n > 1 ? .82 : 1.12, p = [[.1, 0], [.13, .4], [.22, .8], [.42, 1.12], [.8, 1.36], [1.12, 1.42]].map(([a, c]) => [a * s, c * s]), welle = (w, h) => 1 + (h > 1 * s ? .05 * cos(w * 8) : 0);
        b.add(dreh(p, 16, welle), "#e8982a", { in: k, oben: "#ffd860", ao: 0 }).add(dreh(p.map(([a, c]) => [-(a - .02) , c + .02]), 16, welle), "#d9603e", { in: k, oben: "#ffc25a", ao: 0 }); b.add(kiste(.95, .7, .8, .07), "#a8503a", { x: n > 1 ? .15 : .3, y: Y + .35, z: -1.75, art: 2, oben: "#d98058" }).add(kiste(1.1, .12, .95, .04), GOLD, { x: n > 1 ? .15 : .3, y: Y + .74, z: -1.75, ao: 0 }); stange(b, [n > 1 ? .15 : .3, Y + .7, -2.0], [n > 1 ? .15 : .3, Y + 1.35, n > 1 ? -1.8 : -1.55], .1, GOLD, { art: 0 }); }
      if (n > 1) {                                         // Pavillondach auf sechs gedrechselten Säulen
        for (let i = 0; i < 6; i++) { const w = i * PI / 3 + PI / 6, x = cos(w) * (R - .12), z = sin(w) * (R - .12); b.add(dreh([[.24, 0], [.22, .16], [.13, .24], [.17, .9], [.12, 1.9], [.12, 2.3], [.24, 2.44], [.24, 2.62]], 9), WEISS, { x, y: Y, z, oben: "#fff6e6" }).add(bis(rzyl(.19, .19, .12, .04, 8), 1), GOLD, { x, y: Y + 2.34, z, ao: 0 }); }
        b.add(haube(R + .55, 2.0, n > 2 ? [LILA, "#ffd87a", LILA, CREME] : [LILA, CREME], { n: 12, volant: .42, knick: 1.75 }), LILA, { y: Y + 2.72, ao: 0 }).add(new T.TorusGeometry(R + .55, .1, 5, 20).rotateX(PI / 2), GOLD, { y: Y + 2.78, ao: 0 }); if (n < 3) b.add(kugel(.26, 9, 7), GOLD, { y: Y + 4.85, ao: 0, oben: "#ffe9a0" });
        for (const u of [-1, 1]) strauch(b, u * 1.5, .05, R + .35, .34, u);
      }
      if (n > 2) {                                         // Klavier, Lichterketten und eine goldene Note, die sich dreht
        const k = matrix(1.05, Y, -.85, -.45); b.add(kiste(1.5, 1.2, .55, .06), "#c8443e", { in: k, y: .6, oben: "#ff8f7c", art: 0 }).add(kiste(1.64, .14, .66, .04), GOLD, { in: k, y: 1.24, ao: 0 }).add(kiste(1.5, .13, .44, .04), "#c8443e", { in: k, y: .68, z: .4, ao: 0 }).add(kiste(1.36, .05, .3), "#f6f2ea", { in: k, y: .77, z: .43, ao: 0 }); for (let i = 0; i < 9; i++) if (i % 3 !== 2) b.add(bis(kiste(.07, .05, .17), 1), "#2a2448", { in: k, x: -.6 + i * .15, y: .81, z: .37, ao: 0 });
        for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, e = a + PI / 3, q = R + .2; if (i % 2 === 0 || i === 1) kette(b, l, [cos(a) * q, Y + 2.5, sin(a) * q], [cos(e) * q, Y + 2.5, sin(e) * q], 6, .34); }
        const s = new Bau(), o = { ao: 0, oben: "#ffe48a" }; s.add(kugel(.38, 10, 7), GOLD, { ...o, x: -.42, sx: 1.25, rz: .3 }).add(kugel(.38, 10, 7), GOLD, { ...o, x: .62, y: .18, sx: 1.25, rz: .3 }).add(kiste(.16, 1.5, .18, .05), GOLD, { ...o, x: -.06, y: .72 }).add(kiste(.16, 1.5, .18, .05), GOLD, { ...o, x: .98, y: .92 }).add(kiste(1.24, .36, .2, .06), GOLD, { ...o, x: .46, y: 1.52, rz: .19 });
        const g = new T.Group().add(s.netz(M.matt)); g.position.y = Y + 5.2; teile.push({ g, schritt: (t) => { g.rotation.y = sin(t * .8) * .7; g.position.y = Y + 5.2 + sin(t * 1.6) * .09; } });
      }
      return { teile, sitze };
    },
    tiere(b, l, n) {
      const teile = [], vz = n > 1 ? .9 : 0, tief = n > 1 ? 1.6 : 2.0, v = vz + tief, h = vz - tief;
      b.add(kiste(5.3, .1, tief * 2 + .3, .04), "#a4c454", { y: .02, z: vz, oben: "#d3e880", art: 1, ao: 0 });
      const zaun = (x0, z0, x1, z1) => { const l_ = hypot(x1 - x0, z1 - z0), k = max(1, round(l_ / 1.05)), ry = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i <= k; i++) { const t = i / k; b.add(dreh([[.12, 0], [.11, .85], [.14, .9], [.1, 1.02], [0, 1.06]], 6), WEISS, { x: x0 + (x1 - x0) * t, y: 0, z: z0 + (z1 - z0) * t, ao: .3, rz: (zufall(i, x0) - .5) * .1 }); } for (const y of [.36, .7]) b.add(kiste(l_, .15, .08), WEISS, { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, ry, rz: (y - .5) * .04, ao: 0, art: 2 }); };
      zaun(-2.6, v, -.75, v); zaun(.75, v, 2.6, v); zaun(-2.6, h, -2.6, v); zaun(2.6, h, 2.6, v); if (n < 2) zaun(-2.6, h, 2.6, h);
      for (const u of [-1, 1]) stange(b, [u * .82, -.1, v], [u * .74, 2.1, v], .13, HOLZ, { r2: .1, n: 8 }); b.add(platte([[-1.1, .1], [-1.0, -.12], [0, -.22], [1.0, -.12], [1.1, .1], [.7, .42], [0, .55], [-.7, .42]], .14), HOLZ2, { y: 2.02, z: v, art: 2, ao: 0, oben: "#f8cf96" }); kopfSchaf(b, 0, 2.16, v + .1, .85);
      const heu = (x, y, z, w) => b.add(rzyl(.4, .4, .7, .09, 10), "#dca638", { x, y, z, rz: PI / 2, ry: w, oben: "#ffe48c", art: 1 }).add(bis(new T.TorusGeometry(.41, .025, 4, 10), 1), KORALLE, { x, y, z, ry: w + PI / 2, ao: 0 });
      if (n > 1) { heu(-2.05, .38, h + 1.5, .2); heu(2.0, .38, h + 1.35, -.3); }
      const schaf = (x, z, ry, f, s = 1, k = 0) => {      // Schaf aus dicken Wollknäueln, senkt den Kopf zum Fressen
        const c = new Bau(), q = new Bau(), W_ = "#fffaf0", dkl = "#5a4a5e"; for (const [a, e, i, r] of [[0, .68, 0, .43], [-.22, .72, -.3, .3], [.22, .74, -.25, .3], [-.2, .74, .3, .3], [.2, .72, .3, .31], [0, .98, .02, .33], [0, .8, -.5, .26]]) c.add(kugel(r, 8, 6), f, { x: a, y: e, z: i, oben: W_, ao: .3 }); for (const [a, e] of [[-.2, -.3], [.2, -.3], [-.2, .3], [.2, .3]]) c.add(rzyl(.09, .08, .4, .02, 6), dkl, { x: a, y: .2, z: e });
        q.add(kugel(.22, 9, 7), dkl, { y: .02, z: .16, sz: 1.3, sy: 1.05, oben: "#7a6a80", ao: 0 }).add(kugel(.2, 7, 5), f, { y: .2, z: .02, sy: .8, ao: 0, oben: W_ }); for (const u of [-1, 1]) q.add(kugel(.11, 6, 5), dkl, { x: u * .26, y: .08, z: .08, sx: 1.6, sy: .6, rz: -u * .4, ao: 0 }).add(kugel(.06, 6, 5), "#f8f6f0", { x: u * .11, y: .1, z: .37, ao: 0 }).add(kugel(.034, 5, 4), "#2a2448", { x: u * .11, y: .1, z: .42, ao: 0 });
        const g = new T.Group(), kopf = new T.Group().add(q.netz(M.matt)); kopf.position.set(0, .86, .52); g.add(c.netz(M.matt), kopf); g.position.set(x, .06, z); g.rotation.y = ry; g.scale.setScalar(s * 1.12); teile.push({ g, schritt: (t) => { const u = max(0, sin(t * .5 + k * 2.1)); kopf.rotation.x = u * 1.1; kopf.position.y = .86 - u * .36; } });
      };
      schaf(-.95, vz + .55, .7, "#f0dcc8", 1, 0); schaf(1.15, vz + .1, -.6, "#e6cbb4", .84, 1);
      if (n < 2) b.mit(schief(0, -1.3, 2.4, { fuss: .06, kopf: .12, lehn: .12, dreh: .05 }), () => {   // Unterstand mit dickem Strohdach
        for (const u of [-1, 1]) for (const z of [-1.8, -.75]) stange(b, [u * 1.05, 0, z], [u * 1.05, 1.5, z], .12, HOLZ, { n: 7 }); b.add(kiste(2.2, 1.3, .12), HOLZ2, { y: .75, z: -1.85, art: 2 }); dach(b, 2.6, 1.7, 1.15, 1.45, "#ffdf8a", "#c98e34", HOLZ2, { in: matrix(0, 0, -1.28), dach: { reihen: 4, schindel: .3, dick: .2, stoff: 1, brett: HOLZ } }); heu(-.45, .38, -1.35, .1); heu(.5, .38, -1.4, -.2);
      });
      else {                                               // Rote Scheune: Giebel nach vorn, Mansarddach, Heuboden
        b.mit(schief(.3, -1.75, 4.6, { fuss: .07, kopf: .09, lehn: .14, dreh: .03 }), () => {
          const m = matrix(.3, .05, -1.72), a = new T.Matrix4().makeRotationY(PI / 2).premultiply(m), ROT = "#c9453c"; b.add(kiste(3.75, .35, 2.2, .08), STEIN, { in: m, y: .08, oben: "#efe0d6", art: 5 }).add(kiste(3.5, 2.1, 1.95, .06), ROT, { in: m, y: 1.1, oben: "#ee6f58", art: 2 });
          dach(b, 2.35, 3.7, 1.95, 2.1, "#9a7ac8", "#5f4488", "#ee6f58", { in: a, dach: { knick: .62, ueber: .26, hang: .1, schindel: .42, dick: .11 } });
          for (const u of [-1, 1]) balken(b, u * 1.68, .15, u * 1.68, 2.1, .98, .2, WEISS, { in: m }); balken(b, -1.7, 2.12, 1.7, 2.12, 1.1, .18, WEISS, { in: m });
          b.add(bogen(1.75, 1.85, .1, .5), WEISS, { in: m, y: .05, z: .93, ao: 0 }).add(bogen(1.5, 1.7, .12, .5), "#4a2832", { in: m, y: .05, z: .95, ao: .2 }); for (const u of [-1, 1]) { const q = matrix(u * 1.22, 0, 1.18, -u * .35); q.premultiply(m); b.add(kiste(.82, 1.65, .1), "#e25a4c", { in: q, y: .86, ao: 0, art: 2 }); for (const r of [-1, 1]) balken(b, -.33, .85 - r * .7, .33, .85 + r * .7, .07, .1, WEISS, { in: q }); }
          b.add(rzyl(.5, .5, .1, .03, 14), WEISS, { in: m, y: 2.95, z: 1.02, rx: PI / 2, ao: 0 }); l.add(rzyl(.37, .37, .1, .01, 12), "#ffd070", { in: m, y: 2.95, z: 1.06, rx: PI / 2, ao: 0 }); balken(b, -.36, 2.95, .36, 2.95, 1.12, .06, WEISS, { in: m }); balken(b, 0, 2.6, 0, 3.3, 1.12, .06, WEISS, { in: m });
          stange(b, [.3, 4.1, -1.3], [.3, 4.75, -1.3], .045, DUNKEL); b.add(platte([[-.45, -.08], [-.2, .1], [-.42, .42], [-.05, .22], [.2, .22], [.26, .46], [.44, .42], [.5, .26], [.3, -.04], [0, -.16]], .06), GOLD, { x: .3, y: 4.85, z: -1.3, ry: .4, ao: 0 });   // Wetterhahn
        });
        steine(b, [[2.35, -.8, .28], [-1.55, -2.6, .3]]);
      }
      if (n > 2) {                                         // Silo, Pony, Hühner und Wassertrog
        b.add(rzyl(.72, .66, 3.5, .06, 11), "#e8d4b8", { x: -2.2, y: 1.75, z: -1.95, oben: CREME, art: 4 }).add(haube(.82, 1.1, [TUERKIS, "#58c8ba"], { n: 8, volant: .14 }), TUERKIS, { x: -2.2, y: 3.5, z: -1.95, ao: 0 }).add(kugel(.12, 7, 5), GOLD, { x: -2.2, y: 4.66, z: -1.95, ao: 0 }); for (const y of [.7, 1.7, 2.7]) b.add(new T.TorusGeometry(.72, .05, 4, 14).rotateX(PI / 2), KORALLE, { x: -2.2, y, z: -1.95, ao: 0 });
        const c = new Bau(), f = "#c07c46", mh = "#fff1d6"; c.add(kugel(.46, 11, 8), f, { y: .92, sz: 1.45, oben: "#e8b27c", ao: .2 }); for (const [a, e] of [[-.22, -.38], [.22, -.38], [-.22, .38], [.22, .38]]) c.add(rzyl(.1, .13, .62, .02, 7), f, { x: a, y: .4, z: e }).add(rzyl(.15, .11, .18, .03, 7), mh, { x: a, y: .1, z: e, ao: 0 });
        stange(c, [0, 1.05, .42], [0, 1.66, .78], .27, f, { r2: .2, art: 0, n: 9 }); c.add(kugel(.27, 9, 7), f, { y: 1.75, z: .94, sz: 1.35, rx: .45, oben: "#e8b27c", ao: 0 }).add(kugel(.2, 8, 6), "#ffe0c0", { y: 1.6, z: 1.2, ao: 0 }); for (let i = 0; i < 5; i++) c.add(kugel(.18, 6, 5), mh, { y: 2.04 - i * .18, z: .74 - i * .12, ao: 0 }); for (const u of [-1, 1]) c.add(new T.ConeGeometry(.09, .24, 5), f, { x: u * .15, y: 2.06, z: .82, ao: 0 }).add(kugel(.055, 6, 5), "#2a2448", { x: u * .23, y: 1.8, z: 1.06, ao: 0 });
        c.add(kiste(.8, .1, .66, .03), KORALLE, { y: 1.36, ao: 0, art: 3 }).add(kugel(.21, 7, 6), mh, { y: .85, z: -.74, sy: 2.1, sz: .8, rx: .25, ao: .2 }); const g = new T.Group().add(c.netz(M.matt)); g.position.set(.15, .06, vz - .35); g.rotation.y = -.5; teile.push({ g, schritt: (t) => { g.rotation.y = -.5 + sin(t * .4) * .18; g.position.y = .06 + abs(sin(t * 1.1)) * .02; } });
        b.add(kiste(1.3, .4, .56, .06), HOLZ, { x: 1.75, y: .22, z: v - .5, oben: HOLZ2, art: 2 }).add(kiste(1.08, .04, .36), "#5fc4de", { x: 1.75, y: .42, z: v - .5, oben: "#a5ecf5", ao: 0 });
        for (const [x, z, ry, fa] of [[-2.0, v - .5, .5, "#f8f2e8"], [-1.45, v - .85, -.8, "#e8a45a"]]) { const m = matrix(x, .06, z, ry, 1.25); b.add(kugel(.22, 8, 6), fa, { in: m, y: .26, sz: 1.2, ao: .2 }).add(kugel(.14, 7, 5), fa, { in: m, y: .54, z: .15, ao: 0 }).add(new T.ConeGeometry(.055, .14, 5), "#ff8a2c", { in: m, y: .52, z: .32, rx: PI / 2, ao: 0 }).add(kugel(.07, 5, 4), "#e23a48", { in: m, y: .69, z: .15, sz: 1.5, ao: 0 }).add(new T.ConeGeometry(.15, .32, 5), fa, { in: m, y: .44, z: -.24, rx: -.7, ao: 0 }); }
      }
      return { teile, sitze: [] };
    },
    ballon(b, l, n) {
      const teile = [];
      b.add(dreh([[2.5, 0], [2.4, .16], [2.3, .18], [0, .19]], 16), HOLZ, { oben: HOLZ2, art: 2 }).add(new T.TorusGeometry(1.85, .1, 4, 22).rotateX(PI / 2), CREME, { y: .2, sy: .3, ao: 0 }); for (let i = 0; i < 8; i++) { const w = i * PI / 4 + .2; b.add(bis(sternForm(.17, .5, .03), 1), GOLD, { x: cos(w) * 2.1, y: .2, z: sin(w) * 2.1, rx: -PI / 2, ao: 0 }); }
      const ky = n > 1 ? .75 : .17; if (n > 1) { b.add(dreh([[1.05, 0], [1.0, .14], [.9, .2], [.92, .5], [0, .52]], 12), STEIN, { y: .14, oben: "#efe0d6", art: 5 }); for (const [i, z] of [1.5, 1.12].entries()) b.add(kiste(1.1, .24 + i * .22, .4, .04), HOLZ2, { y: .25 + i * .1, z, art: 2, oben: "#f3c48c" }); }
      b.add(dreh([[.62, 0], [.74, .1], [.8, .5], [.88, .86]], 12, (w) => 1 + .07 * cos(w * 4 + PI)), "#b8743e", { y: ky, oben: "#f0bc7c", art: 6, ao: .2 }); for (const y of [.2, .46, .7]) b.add(new T.TorusGeometry(.77 + y * .1, .045, 4, 14).rotateX(PI / 2), HOLZ, { y: ky + y, ao: 0 }); b.add(new T.TorusGeometry(.88, .11, 6, 16).rotateX(PI / 2), KORALLE, { y: ky + .9, ao: 0, oben: "#ff9d86" }).add(rzyl(.8, .8, .04, .01, 12), DUNKEL, { y: ky + .84, ao: 0 });
      for (const w of [.55, 1.65, 2.75, -.55, -1.65, -2.75]) b.add(kugel(.19, 7, 5), "#e9c88a", { x: sin(w) * .9, y: ky + .42, z: cos(w) * .9, sy: 1.35, ao: .15 });
      const rad = (x, z, h, s, k) => { b.add(rzyl(.07, .09, h, .02, 7), WEISS, { x, y: h / 2, z }); const c = new Bau(); for (let i = 0; i < 6; i++) { const w = i * PI / 3; c.add(kugel(.24 * s, 6, 5), [KORALLE, GOLD, TUERKIS][i % 3], { x: cos(w) * .32 * s, y: sin(w) * .32 * s, rz: w, sy: .55, sz: .3, ao: 0 }); } c.add(kugel(.13 * s, 7, 5), CREME, { z: .06, ao: 0 }); const g = new T.Group().add(c.netz(M.matt)); g.position.set(x, h, z + .12); teile.push({ g, schritt: (t) => { g.rotation.z = -t * (1.6 + k * .5); } }); };
      rad(-1.95, 1.0, 1.9, 1.35, 0);
      if (n < 2) {                                         // die Hülle liegt halb aufgeblasen da, daneben der Windsack
        b.add(huelle(1.45, 12, [KORALLE, CREME]), CREME, { x: .75, y: 1.0, z: -1.15, rz: 1.18, ry: .35, sx: .82, ao: .1 }); stange(b, [1.95, 0, .9], [1.95, 3.2, .9], .08, WEISS); b.add(kugel(.13, 7, 5), GOLD, { x: 1.95, y: 3.28, z: .9, ao: 0 }); for (let i = 0; i < 4; i++) b.add(new T.CylinderGeometry(.3 - i * .055, .245 - i * .055, .36, 9), i % 2 ? CREME : KORALLE, { x: 2.15 + i * .34, y: 3.0 - i * i * .05, z: .9, rz: PI / 2 - .1 - i * .1, art: 3, ao: 0 });
      } else {
        const r = n > 2 ? 2.15 : 1.8, hy = ky + 2.65 + r, c = new Bau(); c.add(huelle(r, n > 2 ? 14 : 12, n > 2 ? [KORALLE, CREME, KORALLE, GOLD, KORALLE, CREME, TUERKIS] : [KORALLE, CREME]), CREME, { ao: 0 }).add(new T.TorusGeometry(r * 1.03, .11, 5, 22).rotateX(PI / 2), GOLD, { y: -.05 * r, ao: 0, oben: "#ffe48a" }).add(rzyl(r * .43, r * .46, .22, .05, 12), GOLD, { y: -r * 1.22, ao: 0 }).add(sternForm(.32, .5, .14), GOLD, { y: r * 1.02 + .22, ao: 0 });
        for (let i = 0; i < 12; i++) { const w = i / 12 * 2 * PI; c.add(rzyl(.3 * r / 2, .3 * r / 2, .07, .02, 8), i % 2 ? GOLD : CREME, { in: matrix(sin(w) * r * 1.02, -.2 * r, cos(w) * r * 1.02, w), rx: PI / 2 + .12, sz: .9, ao: 0, art: 3 }); }
        for (let i = 0; i < 4; i++) { const w = i * PI / 2 + PI / 4; stange(c, [cos(w) * .82, ky + .95 - hy, sin(w) * .82], [cos(w) * r * .44, -r * 1.22, sin(w) * r * .44], .035, HOLZ, { ao: 0, n: 4 }); }
        if (n > 2) for (let i = 0; i < 7; i++) { const w = i * 2 * PI / 7 + .1; c.add(sternForm(.32, .5, .08), GOLD, { in: matrix(sin(w) * r * .97, r * .38, cos(w) * r * .97, w), rx: -.4, ao: 0, oben: "#ffe48a" }); }
        const g = new T.Group().add(c.netz(M.matt)); g.position.y = hy; teile.push({ g, schritt: (t) => { g.position.x = sin(t * .7) * .1; g.position.z = cos(t * .55) * .08; g.rotation.z = -sin(t * .7) * .025; } }); l.add(dreh([[.16, 0], [.22, .14], [.1, .36], [0, .52]], 8), "#ffb84a", { y: ky + 1.6, oben: "#fff0b0", ao: 0 }); b.add(rzyl(.2, .24, .18, .04, 8), "#8d86a8", { y: ky + 1.5, ao: 0 });
        if (n > 2) {                                       // zweiter Ballon in der Luft, Wimpel
          const d = new Bau(); d.add(huelle(.95, 10, [TUERKIS, GOLD]), GOLD, { ao: 0 }).add(kiste(.46, .34, .46, .05), "#c98852", { y: -1.75, art: 2 }); for (const u of [-1, 1]) for (const w of [-1, 1]) d.add(rzyl(.02, .02, .5, .004, 4), HOLZ, { x: u * .2, y: -1.38, z: w * .2, ao: 0 }); const e = new T.Group().add(d.netz(M.matt)); teile.push({ g: e, schritt: (t) => { e.position.set(2.2 + sin(t * .3) * .5, 6.3 + sin(t * .8) * .25, -1.7 + cos(t * .3) * .4); } });
          for (const u of [-1, 1]) { stange(b, [u * 2.25, 0, 1.9], [u * 2.2, 2.6, 1.9], .09, HOLZ); b.add(kugel(.14, 7, 5), GOLD, { x: u * 2.2, y: 2.66, z: 1.9, ao: 0 }); } wimpel(b, [-2.2, 2.5, 1.9], [2.2, 2.5, 1.9], 9, .35, 1.15);
        }
      }
      return { teile, sitze: [], balkon: n > 1 ? { x: 0, y: ky + .5, z: 0 } : null };
    },
    sternwarte(b, l, n) {
      const teile = [], sitze = [], NACHT = "#4b4aa6", NACHT2 = "#8a86ea";
      const rohr = (B, x, y, z, s, ry = 0, o_ = null) => { const m = matrix(x, y, z, ry); if (o_) m.premultiply(o_); stange(B, [0, -.3 * s, -.8 * s], [0, .3 * s, .25 * s], .19 * s, CREME, { in: m, n: 10, art: 0 }); stange(B, [0, .2 * s, .1 * s], [0, .74 * s, 1.0 * s], .27 * s, LILA, { in: m, r2: .31 * s, n: 11, art: 0, oben: "#b79af0" }); stange(B, [0, .7 * s, .93 * s], [0, .82 * s, 1.14 * s], .38 * s, GOLD, { in: m, r2: .38 * s, n: 11, art: 0, oben: "#ffe48a" }); stange(B, [0, .17 * s, .04 * s], [0, .25 * s, .18 * s], .32 * s, GOLD, { in: m, n: 11, art: 0 }); stange(B, [0, -.28 * s, -.77 * s], [0, -.4 * s, -.98 * s], .13 * s, GOLD, { in: m, n: 8, art: 0 }); };
      b.add(dreh([[2.75, 0], [2.65, .14], [2.5, .16], [0, .17]], 18), STEIN, { oben: "#efe0d6", art: 5 }); for (let i = 0; i < 7; i++) { const w = i * 2 * PI / 7 + .3; b.add(sternForm(.27, .5, .04), i % 2 ? GOLD : NACHT2, { x: cos(w) * 2.12, y: .18, z: sin(w) * 2.12, rx: -PI / 2, ao: 0 }); }
      const fx = n > 1 ? 1.55 : 0, fz = n > 1 ? 1.55 : .1, s = n > 1 ? .75 : 1.5; if (n < 2) b.add(dreh([[1.0, 0], [.95, .3], [.8, .34], [.78, .62], [0, .64]], 14), STEIN, { y: .12, z: -.35, oben: "#fff2ea", art: 5 });
      const f0 = n > 1 ? .1 : .65, fz1 = n > 1 ? fz : -.35; for (let i = 0; i < 3; i++) { const w = i * 2.094 + .5; stange(b, [fx + cos(w) * .5 * s, f0, fz1 + sin(w) * .5 * s], [fx, f0 + .95 * s, fz1], .06 + s * .02, HOLZ, { oben: HOLZ2 }); } b.add(kugel(.14 * s, 7, 5), GOLD, { x: fx, y: f0 + .97 * s, z: fz1, ao: 0 }); rohr(b, fx, f0 + 1.2 * s, fz1, s, 1.0);
      if (n < 2) for (const [x, z] of [[-1.85, .9], [1.85, .9]]) { b.add(dreh([[.2, 0], [.1, .2], [.07, 1.7]], 7), NACHT, { x, y: .1, z }); l.add(sternForm(.34, .55, .16), "#ffd86a", { x, y: 2.0, z, ao: 0 }); }
      hocker(b, n > 1 ? .7 : -1.0, 1.5, GOLD); sitze.push({ x: n > 1 ? .7 : -1.0, y: .5, z: 1.5, ry: n > 1 ? -PI / 2 : PI });
      if (n > 1) {                                         // Turm: unten breit, oben Balkon und Kuppel mit dem großen Fernrohr
        const cx = -.45, cz = -.6, H = n > 2 ? 4.3 : 2.75, R = 1.42, r = (y) => R * (1 + .24 * max(0, 1 - y / 1.5) ** 2) - y * .03, m = matrix(cx, .1, cz), auf = (y, w, z = 0) => { const q = matrix(0, 0, 0, w); q.premultiply(m); return [q, r(y) + z]; };
        b.add(dreh([0, .35, .9, 1.6, 2.4, H - .55, H - .2, H].map((y, i, a) => [i > 5 ? r(y) + (i - 5) * .13 : r(y), y]).filter(([, y], i, a) => !i || y > a[i - 1][1]), 16), "#e8bfa8", { in: m, oben: CREME, art: 4, ao: .15 }); b.add(rzyl(R * 1.38, R * 1.28, .42, .1, 14), STEIN, { in: m, y: .16, art: 5, oben: "#efe0d6" }).add(rzyl(R + .42, R + .42, .2, .06, 16), GOLD, { in: m, y: H + .04, ao: 0, oben: "#ffe48a" });
        for (let i = 0; i < 5; i++) { const w = -1.2 + i * .6 + .3, q = matrix(0, 0, 0, w); q.premultiply(m); balken(b, 0, H - 1.0, 0, H - .1, r(H - .6) + .1, .16, HOLZ, { in: q, oben: HOLZ2 }); }
        { const [q, z] = auf(.6, .02); tuer(b, 0, .12, z - .02, .92, 1.6, NACHT, { in: q }); } for (const w of [-.98, .98]) { const [q, z] = auf(1.4, w, -.03); fenster(b, l, 0, 1.5, z, .5, .8, { in: q }); }
        if (n > 2) { b.add(rzyl(r(2.4) + .14, r(2.4) + .14, .18, .05, 14), GOLD, { in: m, y: 2.45, ao: 0 }); for (const w of [-.75, 0, .75]) { const [q, z] = auf(3.1, w, -.04); fenster(b, l, 0, 3.1, z, .5, .78, { in: q }); }
          b.add(rzyl(.62, .56, 3.0, .05, 10), "#e8bfa8", { x: 1.15, y: 1.6, z: -1.35, oben: CREME, art: 4 }).add(haube(.82, 1.5, [NACHT, NACHT2], { n: 8, volant: .16, knick: 1.7 }), NACHT, { x: 1.15, y: 3.1, z: -1.35, ao: 0 }).add(sternForm(.22, .5, .08), GOLD, { x: 1.15, y: 4.75, z: -1.35, ao: 0 }); fenster(b, l, 1.15, 2.2, -.8, .42, .62); }
        for (let i = 0; i < 9; i++) { const w = i / 9 * 2 * PI; b.add(rzyl(.05, .06, .42, .01, 5), WEISS, { in: m, x: sin(w) * (R + .34), y: H + .32, z: cos(w) * (R + .34), ao: 0 }); } b.add(new T.TorusGeometry(R + .34, .055, 4, 18).rotateX(PI / 2), HOLZ2, { in: m, y: H + .55, ao: 0 });
        const k = new Bau(), g = new T.Group(), K = R * .98; k.add(dreh([[K, 0], [K * 1.03, .3], [K * .95, .72], [K * .72, 1.16], [K * .36, 1.42], [0, 1.5]], 16), NACHT, { oben: NACHT2, ao: .1 }).add(kugel(.17, 8, 6), GOLD, { y: 1.58, ao: 0 });
        for (const u of [-1, 1]) k.add(F.rohr([[u * .42, .05, K * .96], [u * .42, .4, K * .97], [u * .42, .78, K * .84], [u * .4, 1.16, K * .56], [u * .3, 1.44, .1]], .085, 9, 5), GOLD, { ao: 0, oben: "#ffe48a" }); k.add(bogen(.74, .95, .06, .8), "#2a2448", { y: .12, z: K * .9, rx: -.28, ao: 0 }); rohr(k, 0, .78, K * .55, n > 2 ? 1.35 : 1.15);
        for (let i = 0; i < 7; i++) { const w = .85 + i * .76; k.add(sternForm(.2, .5, .06), GOLD, { in: matrix(sin(w) * K * .94, .66 + (i % 2) * .3 - .1, cos(w) * K * .94, w), rx: -.45 - (i % 2) * .25, z: -(i % 2) * .16, ao: 0 }); }
        g.add(k.netz(M.matt)); g.position.set(cx, .1 + H + .12, cz); teile.push({ g, schritt: (t) => { g.rotation.y = .8 + sin(t * .25) * .5; } });
        if (n > 2) {                                       // Planeten ziehen auf goldenen Bahnen um die Kuppel
          const o = new Bau(); for (const [R_, y, rz] of [[2.35, .9, .16], [2.7, 1.1, -.2]]) o.add(new T.TorusGeometry(R_, .035, 4, 30).rotateX(PI / 2), GOLD, { y, rz, ao: 0, oben: "#ffe48a" }); for (const [w, r_, rz, y, q, f, ring] of [[0, 2.35, .16, .9, .36, "#ff9a5a", 1], [2.3, 2.7, -.2, 1.1, .3, TUERKIS, 0], [3.6, 2.35, .16, .9, .27, ROSA, 0], [5.2, 2.7, -.2, 1.1, .24, GOLD, 0]]) { const x = cos(w) * r_, z = sin(w) * r_, Y = y + x * Math.tan(rz); o.add(kugel(q, 10, 7), f, { x: x * cos(rz), y: Y, z, oben: CREME, ao: .1 }); if (ring) o.add(new T.TorusGeometry(q * 1.6, .07, 4, 16).rotateX(PI / 2), GOLD, { x: x * cos(rz), y: Y, z, rz: .45, sy: .4, ao: 0 }); }
          const e = new T.Group().add(o.netz(M.matt)); e.position.copy(g.position); teile.push({ g: e, schritt: (t) => { e.rotation.y = t * .3; e.position.y = g.position.y + sin(t * .9) * .08; } });
        }
      }
      return { teile, sitze };
    },
    baumhaus(b, l, n) {
      const RI = "#7a4c3e", RI2 = "#b98468", baum = (x, z, s, h, saat) => {   // dicker, gedrehter Stamm mit Wurzelfüßen
        b.add(dreh([[1.15, -.2], [.86, .15], [.66, .6], [.56, 1.3], [.52, h / s * .6], [.62, h / s * .88], [.5, h / s]].map(([a, c]) => [a * s, c * s]), 12, (w, y) => 1 + .16 * cos(w * 5 + y * .5) * max(.25, 1 - y / (1.6 * s))), RI, { x, z, oben: RI2, art: 2, ao: .2 });
        for (let i = 0; i < 5; i++) { const w = i * 1.257 + .35; stange(b, [x + cos(w) * 1.35 * s, -.15, z + sin(w) * 1.35 * s], [x + cos(w) * .42 * s, .6 * s, z + sin(w) * .42 * s], .14 * s, RI, { r2: .26 * s, n: 6, oben: RI2 }); }
        for (const w of [.5, 2.5, 4.4]) stange(b, [x, h * .76, z], [x + cos(w) * 1.5 * s, h + .55 * s, z + sin(w) * 1.15 * s], .25 * s, RI, { r2: .13 * s, n: 6 }); krone(b, x, h + 1.2 * s, z, 1.75 * s, "#27804c", "#c2e45a", saat);
      };
      const plattform = (x, y, z, br, t) => {
        const k = round(br / .42); for (let i = 0; i < k; i++) b.add(kiste(br / k - .02, .15, t + (zufall(i, x) - .5) * .2, .03), i % 2 ? HOLZ2 : "#c98852", { x: x + (i + .5) * br / k - br / 2, y, z, art: 2, ao: 0 });
        b.add(kiste(br + .1, .16, .16), HOLZ, { x, y: y - .12, z: z + t * .42, art: 2, ao: 0 }); for (const u of [-1, 1]) stange(b, [x + u * br * .42, y - .08, z + t * .42], [x + u * .3, y - 1.35, z - .15], .12, HOLZ, { n: 6 });
      };
      const gelaender = (x0, z0, x1, z1, y) => { const k = max(2, round(hypot(x1 - x0, z1 - z0) / .62)); for (let i = 0; i <= k; i++) { const t = i / k; b.add(rzyl(.06, .07, .7, .015, 6), WEISS, { x: x0 + (x1 - x0) * t, y: y + .38, z: z0 + (z1 - z0) * t, ao: .1 }); } stange(b, [x0, y + .74, z0], [x1, y + .72, z1], .08, HOLZ2); stange(b, [x0, y + .4, z0], [x1, y + .42, z1], .045, HOLZ2); };
      const Y = 2.3, vorn = 1.95; baum(0, -.7, 1, 4.4, 2); plattform(0, Y, .15, 3.8, 3.6);
      gelaender(-1.85, vorn, .5, vorn, Y); gelaender(1.4, vorn, 1.85, vorn, Y); gelaender(-1.85, vorn, -1.85, -1.2, Y); if (n < 3) gelaender(1.85, vorn, 1.85, -1.2, Y);
      for (const u of [-.36, .36]) stange(b, [.95 + u * 1.15, -.1, vorn + .85], [.95 + u, Y + .85, vorn + .02], .085, HOLZ, { n: 6 }); for (let i = 0; i < 6; i++) { const t = (i + .6) / 7; b.add(rzyl(.065, .065, .8, .02, 6), HOLZ2, { x: .95, y: t * (Y + .5), z: vorn + .82 - t * .68, rz: PI / 2, ao: 0 }); }
      tuer(b, -.25, .06, .12, .62, 1.15, KORALLE); l.add(rzyl(.17, .17, .1, .02, 10), "#ffd070", { x: .35, y: 1.55, z: -.12, rx: PI / 2, ao: 0 }); b.add(rzyl(.24, .24, .07, .02, 10), WEISS, { x: .35, y: 1.55, z: -.13, rx: PI / 2, ao: 0 });   // Tür im Stamm
      const lampion = (x, y, z, f) => { l.add(kugel(.22, 8, 7), f, { x, y, z, sy: 1.15, ao: 0 }); b.add(rzyl(.1, .1, .07, .02, 7), HOLZ, { x, y: y + .26, z, ao: 0 }).add(bis(rzyl(.016, .016, .5, .005, 4), 1), HOLZ, { x, y: y + .5, z, ao: 0 }); };
      lampion(-1.85, 3.5, 1.05, "#ffd27a"); lampion(1.85, 3.55, .9, "#ff9a7a");
      if (n > 1) b.mit((p, i) => { const t = max(0, (p[i + 1] - Y) / 2.6); p[i] -= .22 * t * t; p[i] = -.8 + (p[i] + .8) * (1 + .1 * t); }, () => {   // Hütte mit dickem Schindeldach
        const m = matrix(-.8, Y + .06, .3); b.add(kiste(1.9, 1.4, 1.5, .06), "#e09a56", { in: m, y: .7, oben: "#ffd49a", art: 2 }); for (const y of [.3, .66, 1.02]) b.add(kiste(1.93, .04, 1.53), HOLZ, { in: m, y, ao: 0 }); for (const u of [-1, 1]) balken(b, u * .93, 0, u * .93, 1.42, .74, .16, HOLZ, { in: m, oben: HOLZ2 });
        fenster(b, l, -.4, .8, .76, .58, .66, { in: m }); tuer(b, .46, .02, .74, .58, 1.1, LILA, { in: m }); dach(b, 2.1, 1.85, 1.35, 1.4, "#a48af0", "#6446b0", "#ffd49a", { in: m, dach: { reihen: 5, schindel: .36, brett: HOLZ2 } }); blumenkasten(b, -.4, .3, .92, .9, { in: m }); schornstein(b, .55, 2.0, -.35, .75, "#d9695a", .62, { in: m });
      });
      if (n > 2) {
        const x2 = 3.55, z2 = -1.5, y2 = 2.0; baum(x2, z2, .7, 3.6, 5); plattform(x2, y2, z2 + .35, 2.0, 1.9); gelaender(x2 - .95, z2 + 1.3, x2 + .95, z2 + 1.3, y2); gelaender(x2 + .95, z2 + 1.3, x2 + .95, z2 - .5, y2);
        const a = [1.85, Y, -.2], e = [x2 - 1.0, y2, -1.0]; for (let i = 0; i < 5; i++) { const t = (i + .5) / 5; b.add(kiste(.24, .1, .95, .02), i % 2 ? HOLZ2 : HOLZ, { x: a[0] + (e[0] - a[0]) * t, y: a[1] + (e[1] - a[1]) * t - sin(t * PI) * .2, z: a[2] + (e[2] - a[2]) * t, ry: .65, art: 2, ao: 0 }); }
        for (const v of [-.48, .48]) b.add(F.rohr([[a[0], a[1] + .72, a[2] + v], [(a[0] + e[0]) / 2, 2.5, (a[2] + e[2]) / 2 + v], [e[0], e[1] + .72, e[2] + v]], .055, 9, 5), CREME, { ao: 0 });
        kette(b, l, [-1.85, 4.0, 1.6], [1.8, 4.05, 1.6], 10, .4); stange(b, [1.75, Y, 1.8], [1.75, Y + 2.7, 1.8], .07, HOLZ); fahne(b, 1.78, Y + 2.1, 1.8, KORALLE, 1.15); b.add(kugel(.13, 7, 5), GOLD, { x: 1.75, y: Y + 2.76, z: 1.8, ao: 0 }).add(sternForm(.18, .5, .1), GOLD, { x: 2.2, y: Y + 2.38, z: 1.8, ao: 0 });
      }
      return { sitze: [], balkon: { x: -.95, y: Y + .06, z: 1.5 } };
    },
  };
  const TIEF = new T.Color("#1f6fae"); function pow_(a, b) { return Math.pow(max(0, a), b); }
  function kopfSchaf(b, x, y, z, s) { b.add(kugel(.2 * s, 8, 6), "#5a4a5e", { x, y, z: z + .02, sz: .6, sy: 1.1, ao: 0 }); for (const [u, v, r] of [[-.14, .14, .12], [0, .2, .13], [.14, .14, .12]]) b.add(kugel(r * s, 6, 5), "#fffaf0", { x: x + u * s, y: y + v * s, z: z + .04, ao: 0 }); for (const u of [-1, 1]) b.add(kugel(.09 * s, 5, 4), "#5a4a5e", { x: x + u * .24 * s, y: y + .03, z, sx: 1.6, sy: .6, rz: -u * .4, ao: 0 }).add(bis(kugel(.04 * s, 5, 4), 1), "#f8f6f0", { x: x + u * .08 * s, y: y + .02, z: z + .13 * s, ao: 0 }); }

  // ---------- Leerer Bauplatz: Bauplan auf der Tafel, Schubkarre, Material, Absperrung ----------
  const PLAN = {                                           // weiße Linien auf der Tafel: Linienzüge in x −1…1, y 0…1
    garten: [[[-.7, 0], [-.7, .35], [.1, .35], [.1, 0]], [[-.5, .35], [-.5, .6]], [[-.1, .35], [-.1, .7]], [[.3, 0], [.3, .5], [.55, .75], [.8, .5], [.8, 0]]], spielplatz: [[[-.85, 0], [-.6, .85], [-.35, 0]], [[-.6, .85], [.2, .85]], [[-.05, 0], [.2, .85], [.45, 0]], [[-.2, .85], [-.2, .3], [0, .3]], [[.5, .7], [.85, .05]]], teich: [[[-.85, .2], [-.4, .05], [.4, .05], [.85, .2], [.4, .35], [-.4, .35], [-.85, .2]], [[-.3, .4], [-.1, .65], [.2, .65], [.3, .45]], [[.2, .65], [.4, .85]]], cafe: [[[-.7, 0], [-.7, .5], [.7, .5], [.7, 0], [-.7, 0]], [[-.85, .5], [-.4, .8], [.4, .8], [.85, .5]], [[-.2, .8], [0, 1], [.2, .8]], [[.2, 0], [.2, .35], [.5, .35], [.5, 0]]],
    werkstatt: [[[-.8, 0], [-.8, .7], [-.65, .95], [-.5, .7], [-.5, 0]], [[-.3, 0], [-.3, .45], [.2, .8], [.75, .45], [.75, 0], [-.3, 0]]], baumhaus: [[[-.15, 0], [-.1, .5]], [[.15, 0], [.1, .5]], [[-.7, .3], [.7, .3]], [[-.1, .5], [-.7, .6], [-.5, .95], [.5, .95], [.7, .6], [.1, .5]]], musik: [[[-.8, .1], [.8, .1]], [[-.6, .1], [-.6, .55]], [[.6, .1], [.6, .55]], [[-.85, .55], [0, 1], [.85, .55], [-.85, .55]]], tiere: [[[-.6, 0], [-.6, .5], [-.35, .85], [0, 1], [.35, .85], [.6, .5], [.6, 0], [-.6, 0]], [[-.25, 0], [-.25, .4], [.25, .4], [.25, 0]]],
    ballon: [[[-.2, 0], [-.2, .2], [.2, .2], [.2, 0], [-.2, 0]], [[-.2, .2], [-.5, .6], [-.35, .92], [0, 1], [.35, .92], [.5, .6], [.2, .2]]], sternwarte: [[[-.4, 0], [-.35, .55], [.35, .55], [.4, 0], [-.4, 0]], [[-.45, .55], [-.3, .82], [0, .92], [.3, .82], [.45, .55]], [[.1, .8], [.6, 1]]],
  };
  const FARBE = { garten: ["#5aa846", "#a8dc68"], spielplatz: ["#f0a020", "#ffd45a"], teich: [TUERKIS, "#86e2d8"], cafe: ["#ff7fa8", "#ffc4d6"], werkstatt: ["#f07a34", "#ffb070"], baumhaus: [GRUEN, "#8fd070"], musik: [LILA, "#b9a0f4"], tiere: ["#c9453c", "#f08068"], ballon: [KORALLE, "#ffa08c"], sternwarte: ["#4b4aa6", "#8a86ea"] };   // Dach der Tafel, damit jeder Platz schon seine Farbe hat
  function bauplatz(b, id) {
    b.add(dreh([[2.65, 0], [2.5, .1], [1.6, .15], [0, .16]], 18, (w) => 1 + .06 * sin(w * 3 + 1) + .04 * sin(w * 7)), "#b07a48", { oben: "#dcae78", art: 5, ao: .1, sz: .86 });
    const m = new T.Matrix4().makeRotationX(-.1).setPosition(.55, .1, -.95), o = { in: m }; for (const u of [-1, 1]) stange(b, [u * 1.12, -.1, 0], [u * 1.02, 2.5, 0], .12, HOLZ, { ...o, r2: .1, n: 7, oben: HOLZ2 });   // Tafel mit Bauplan und kleinem Dach
    b.add(kiste(2.35, 1.6, .12, .03), HOLZ2, { ...o, y: 1.42, art: 2, ao: 0 }).add(kiste(2.12, 1.38, .06), "#2f6fc4", { ...o, y: 1.42, z: .07, ao: 0, oben: "#4a90e0", art: 6 }); const [f1, f2] = FARBE[id] || [KORALLE, "#ffa08c"]; dach(b, 2.5, .62, .4, 2.36, f2, f1, HOLZ2, { ...o, dach: { reihen: 3, schindel: .36, ueber: .14, dick: .06, hang: .1 } });
    for (const zug of PLAN[id] || []) for (let i = 1; i < zug.length; i++) { const [x0, y0] = zug[i - 1], [x1, y1] = zug[i]; b.add(bis(kiste(.055, hypot((x1 - x0) * .86, (y1 - y0) * 1.0) + .045, .02), 2), "#eaf4ff", { ...o, x: (x0 + x1) / 2 * .86, y: .92 + (y0 + y1) / 2, z: .11, rz: -Math.atan2((x1 - x0) * .86, y1 - y0), ao: 0 }); }
    for (const [x, y] of [[-1, 2.04], [1, 2.04]]) b.add(bis(kugel(.06, 6, 4), 1), GOLD, { ...o, x, y, z: .12, ao: 0 });
    const bock = (x, z, ry, l_ = 1.5) => { const q = matrix(x, .05, z, ry); for (const u of [-1, 1]) for (const v of [-1, 1]) stange(b, [u * l_ * .42, 0, v * .22], [u * l_ * .38, .74, 0], .055, HOLZ, { in: q, n: 5 }); for (let i = 0; i < 5; i++) b.add(kiste(l_ / 5 + .01, .24, .09), i % 2 ? CREME : KORALLE, { in: q, x: (i - 2) * l_ / 5, y: .7, ao: 0 }); }; bock(-2.1, .75, 1.25); bock(1.55, 1.75, -.12); b.add(kugel(.12, 7, 5), "#ffb02e", { x: 1.0, y: .98, z: 1.78, ao: 0, oben: "#ffe48a" });
    for (let i = 0; i < 6; i++) b.add(kiste(1.75, .13, .28, .03), i % 2 ? HOLZ : HOLZ2, { x: -1.35 + (i % 2) * .08, y: .22 + Math.floor(i / 2) * .13, z: -.75 + (i % 2) * .32, ry: .05 * i, art: 2 });
    for (let i = 0; i < 7; i++) b.add(kiste(.46, .22, .25, .04), i % 2 ? "#d9695a" : "#ee8a70", { x: 2.05 + (i % 2) * .1, y: .24 + Math.floor(i / 2) * .22, z: -.35 + (i % 2) * .28 - Math.floor(i / 2) * .03, ry: .1 * (i % 3), art: 5 });
    { const q = matrix(-.35, .1, 1.55, -.7); b.add(dreh([[.3, .26], [.5, .62], [.44, .62]], 4), TUERKIS, { in: q, sz: 1.35, ry: 0, oben: "#8fe8da" }).add(dreh([[.44, .56], [.28, .74], [0, .84]], 9), "#e2b06a", { in: q, sz: 1.25, oben: "#ffe2a4", art: 5, ao: 0 }).add(rzyl(.22, .22, .12, .04, 10), "#4a3a5a", { in: q, y: .2, z: .75, rz: PI / 2 }).add(rzyl(.1, .1, .15, .02, 7), GOLD, { in: q, y: .2, z: .75, rz: PI / 2, ao: 0 }); for (const u of [-1, 1]) { stange(b, [u * .1, .2, .75], [u * .34, .56, -1.0], .045, HOLZ, { in: q, n: 5 }); stange(b, [u * .3, .5, -.4], [u * .34, 0, -.5], .04, HOLZ, { in: q, n: 5 }); } }   // Schubkarre mit Sand
    b.add(dreh([[.6, 0], [.42, .22], [.16, .46], [0, .5]], 10, (w) => 1 + .08 * sin(w * 3)), "#dca860", { x: 1.0, y: .1, z: .55, oben: "#ffe2a4", art: 5 }); stange(b, [1.0, .4, .55], [1.28, 1.35, .42], .04, HOLZ); b.add(kiste(.3, .06, .08), KORALLE, { x: 1.29, y: 1.38, z: .42, rz: -.28, ao: 0 });
  }

  // ---------- Dorfbrunnen: die Mitte des Dorfs, wird mit den Gebäuden prächtiger (stand 0 bis 2) ----------
  function brunnen(b, l, stand) {
    b.add(dreh([[1.95, 0], [1.88, .07], [0, .08]], 18), "#cdb6a4", { oben: "#efdcc8", art: 5, ao: 0 }); for (let i = 0; i < 10; i++) { const w = i / 10 * 2 * PI; b.add(bis(sternForm(.17, .5, .03), 1), [GOLD, TUERKIS][i % 2], { x: sin(w) * 1.62, y: .09, z: cos(w) * 1.62, rx: -PI / 2, ao: 0 }); }
    b.add(dreh([[1.32, 0], [1.26, .14], [1.08, .22], [1.12, .5], [1.32, .6], [1.32, .72], [1.18, .76], [1.04, .7], [1.02, .5]], 16, (w) => 1 + .02 * cos(w * 8)), STEIN, { y: .06, oben: "#fbeee4", art: 5 }).add(dreh([[1.04, .6], [.5, .62], [0, .63]], 14), "#2f9cc8", { ao: 0, oben: "#7fe0f0" });
    const S = [[.42, .55], [.3, .7], [.2, 1.0], [.24, 1.25], [.4, 1.38], [.78, 1.55], [.82, 1.68], [.68, 1.64], [0, 1.6]]; b.add(dreh(S, 13, (w, y) => 1 + (y > 1.3 ? .05 * cos(w * 6) : 0)), STEIN, { oben: "#fbeee4", art: 5 }).add(rzyl(.66, .66, .05, .01, 12), "#58c4e4", { y: 1.63, ao: 0 });
    if (stand > 0) { b.add(dreh([[.18, 1.6], [.12, 1.8], [.14, 2.1], [.24, 2.18], [.46, 2.28], [.48, 2.38], [0, 2.34]], 11), STEIN, { oben: "#fff4ea", art: 5 }); for (let i = 0; i < 8; i++) { const w = i / 8 * 2 * PI + .2; b.add(laub(.24, 12, i, { gross: 1.3 }), BLATT, { x: sin(w) * 1.5, y: .2, z: cos(w) * 1.5, oben: BLATT2 }).add(kugel(.12, 6, 5), [KORALLE, GOLD, ROSA, LILA][i % 4], { x: sin(w) * 1.56, y: .42, z: cos(w) * 1.56, ao: 0 }).add(kugel(.09, 6, 4), CREME, { x: sin(w + .22) * 1.52, y: .36, z: cos(w + .22) * 1.52, ao: 0 }); } }
    const y = stand > 0 ? 2.42 : 1.72; if (stand > 1) { b.add(kugel(.3, 10, 7), GOLD, { y: y + .16, ao: 0, oben: "#ffe48a" }).add(sternForm(.58, .52, .2), GOLD, { y: y + .9, ao: 0, oben: "#ffe48a" }); for (const u of [0, 1, 2, 3]) { const w = u * PI / 2 + PI / 4, m = matrix(sin(w) * 1.16, .78, cos(w) * 1.16, w); b.add(kugel(.17, 8, 6), GOLD, { in: m, sz: 1.3, sy: .85, y: .08, ao: 0 }).add(kugel(.11, 7, 5), GOLD, { in: m, y: .3, z: .16, ao: 0 }).add(kugel(.06, 5, 4), "#ff8a2c", { in: m, y: .28, z: .29, sz: 1.4, sy: .5, ao: 0 }); } }
    else b.add(sternForm(.34, .52, .14), GOLD, { y: y + .34, ao: 0, oben: "#ffe48a" });
    return y;                                              // Höhe, aus der das Wasser springt
  }
  return { BAUEN, bauplatz, brunnen, dach, fenster, blumenkasten, tuer, markise, toertchen, rundTisch, hocker, kette, wimpel, krone, laub, strauch, schornstein, haube, dreh, schief };
}

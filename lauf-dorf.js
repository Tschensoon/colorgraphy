// „Fröbelinchen rennt“ – Fröbeldorf: mit Sternen baut man vier Gebäude in je drei Stufen aus, die eigenen Figuren wohnen dort.
// Das Dorf steht in der Landschaft des Kita-Gartens (rennt/): ein Hauptweg nach -z, die Bauplätze liegen im Zickzack daneben, damit sie im Hochformat übereinander ins Bild passen.
// Diese Datei baut Gebäude, Bewohner, Kamera und Bedienung. Licht und Zeichnen übernimmt der Abschnitt „Fröbeldorf“ in lauf.js.
// Gespeichert wird in konto.dorf = { h: { garten: 1, … }, tag: "JJJJ-MM-TT" } (Stufen je Gebäude, Tag des letzten Geschenks).

export const STUFEN = 3, BONUS = 2;                    // Prozent mehr Sterne je Runde und Gebäudestufe
export const GEBAEUDE = [
  { id: "garten", name: "Garten", x: -6.1, z: -1, ry: .8, h: 2.6, preise: [150, 600, 2500], texte: ["Zwei Hochbeete mit Möhren, Salat und Tulpen.", "Dazu ein Gewächshaus und Sonnenblumen.", "Dazu ein Brunnen und ein Apfelbaum."] },
  { id: "spielplatz", name: "Spielplatz", x: 6.1, z: -10, ry: -.8, h: 3.4, preise: [300, 1200, 5000], texte: ["Schaukel und Sandkasten. Deine Figuren schaukeln wirklich.", "Dazu ein Turm mit Rutsche.", "Dazu ein Karussell, das sich dreht."] },
  { id: "cafe", name: "Törtchen-Café", x: -6.3, z: -19.5, ry: .8, h: 4.2, preise: [500, 2000, 8000], texte: ["Ein Stand mit frischen Törtchen.", "Ein richtiges Café mit Tisch im Freien.", "Ein zweites Stockwerk und ein Riesentörtchen auf dem Dach."] },
  { id: "baumhaus", name: "Baumhaus", x: 6.3, z: -29, ry: -.8, h: 5.6, preise: [800, 3000, 12000], texte: ["Ein großer Baum mit Leiter und Aussichtsplattform.", "Oben kommt ein Häuschen dazu.", "Dazu ein zweiter Baum mit Hängebrücke."] },
];
const QUERWEGE = GEBAEUDE.map((g) => g.z);          // zu jedem Bauplatz führt ein kurzer Weg
export const stufen = (konto) => { const h = (konto.dorf && konto.dorf.h) || {}; return GEBAEUDE.reduce((n, g) => n + Math.max(0, Math.min(STUFEN, h[g.id] | 0)), 0); };

export function dorf(K) {
  const { THREE: T, W, LK, szene, rahmen, huelle, konto, handy, ton } = K, F = W.sonder, { Bau, rbox, busch, sternForm, matrix, M } = F;
  const { sin, cos, PI, min, max, hypot, abs, random } = Math, zahl = (n) => Math.floor(n).toLocaleString("de-DE");
  if (!konto.dorf || typeof konto.dorf !== "object") konto.dorf = { h: {} };
  konto.dorf.h ||= {};
  const stufe = (g) => max(0, min(STUFEN, konto.dorf.h[g.id] | 0));
  const boden = (z) => LK.wegHoehe(z);

  // ---------- Bauteile ----------
  const HOLZ = "#a8683f", HOLZ2 = "#d99a62", CREME = "#fff1d6", KORALLE = "#ee6a5c", GOLD = "#ffbe45", TUERKIS = "#35aaa2", LILA = "#8a6ad0", STEIN = "#c9b8b4", GRUEN = "#3f9a55", HELL = "#a9d957";
  // Dünnes bekommt einfache Formen: aus der Dorfkamera sieht man dort keine runden Kanten, am Handy zählt jedes Dreieck
  const kiste = (b, h, t, r = .05) => min(b, h, t) < .13 ? new T.BoxGeometry(b, h, t) : rbox(b, h, t, r, 1);
  const rzyl = (r1, r2, h, rand = .02, n = 16) => max(r1, r2) < .15 ? new T.CylinderGeometry(r2, r1, h, min(n, 7), 1) : F.rzyl(r1, r2, h, rand, min(n, 16));
  const kugel = (r, a = 12, b = 8) => r < .13 ? F.kugel(r, min(a, 7), min(b, 5)) : F.kugel(r, min(a, 12), min(b, 8));
  const stange = (b, a, z, r, farbe, o = {}) => {        // Rundholz von a nach z
    const v = new T.Vector3(z[0] - a[0], z[1] - a[1], z[2] - a[2]), l = v.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    const m = new T.Matrix4().compose(new T.Vector3((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, (a[2] + z[2]) / 2), q, new T.Vector3(1, 1, 1)); if (o.in) m.premultiply(o.in);
    b.add(rzyl(r, o.r2 || r, l, min(r, .03), o.n || 7), farbe, { art: 2, ao: .1, ...o, in: m });
  };
  // Satteldach aus Schindelreihen, First entlang x; breite entlang x, tiefe entlang z
  function dach(b, breite, tiefe, hoch, y, farbe, farbe2, wand, o = {}) {
    const a = Math.atan2(hoch, tiefe / 2), lang = hypot(hoch, tiefe / 2) + .38, n = 5, st = lang / n;
    const s = new T.Shape(); s.moveTo(-tiefe / 2, 0); s.lineTo(tiefe / 2, 0); s.lineTo(0, hoch); s.lineTo(-tiefe / 2, 0);
    b.add(new T.ExtrudeGeometry(s, { depth: breite - .3, bevelEnabled: false }).translate(0, 0, -(breite - .3) / 2).rotateY(PI / 2), wand, { ...o, y, art: 4, ao: .1 });
    for (const seite of [1, -1]) for (let i = 0; i < n; i++) {
      const u = (i + .5) * st, z = cos(a) * u, yy = y + hoch - sin(a) * u + .08 + .05;
      b.add(kiste(breite + .34 + (i % 2) * .05, .11, st + .13, .045), i % 2 ? farbe : farbe2, { ...o, y: yy, z: z * seite, rx: seite * (a - .09), ao: .12 });
    }
    b.add(rzyl(.11, .11, breite + .42, .05, 9), farbe2, { ...o, y: y + hoch + .14, rz: PI / 2, ao: 0 });
  }
  function fenster(b, l, x, y, z, br, h, o = {}) {
    b.add(kiste(br + .2, h + .2, .12), CREME, { ...o, x, y, z, ao: 0 }); l.add(kiste(br, h, .08, .02), "#ffd98c", { ...o, x, y, z: z + .05, oben: "#fff0be", ao: 0 });
    b.add(kiste(.06, h, .06, .02), CREME, { ...o, x, y, z: z + .1, ao: 0 }).add(kiste(br, .06, .06, .02), CREME, { ...o, x, y, z: z + .1, ao: 0 });
    b.add(kiste(br + .34, .09, .24, .03), HOLZ2, { ...o, x, y: y - h / 2 - .14, z: z + .08, ao: 0, art: 2 });
  }
  function blumenkasten(b, x, y, z, br, o = {}) {
    b.add(kiste(br, .2, .24, .05), HOLZ, { ...o, x, y, z, art: 2 });
    const n = Math.round(br / .2), f = [KORALLE, GOLD, "#ff9ab4", CREME]; for (let i = 0; i < n; i++) { const X = x + (i + .5) / n * br - br / 2; b.add(kugel(.1, 7, 5), GRUEN, { ...o, x: X, y: y + .12, z, art: 1, oben: HELL }).add(kugel(.075, 7, 5), f[i % 4], { ...o, x: X + .03, y: y + .23, z: z + .04, ao: .1 }); }
  }
  function tuer(b, x, y, z, br, h, farbe, o = {}) {
    b.add(kiste(br + .24, h + .14, .1), CREME, { ...o, x, y: y + h / 2 + .05, z, ao: 0 }).add(kiste(br, h, .12, .04), farbe, { ...o, x, y: y + h / 2, z: z + .04, art: 2, ao: .15 });
    b.add(kiste(br * .55, h * .3, .05, .02), "#ffe6a8", { ...o, x, y: y + h * .7, z: z + .1, ao: 0 }).add(kugel(.05, 8, 6), GOLD, { ...o, x: x + br * .34, y: y + h * .45, z: z + .13, ao: 0 });
  }
  function markise(b, x, y, z, br, tief, f1, f2, o = {}) {
    const n = Math.round(br / .38), w = br / n; for (let i = 0; i < n; i++) {
      const X = x + (i + .5) * w - br / 2, f = i % 2 ? f2 : f1;
      b.add(kiste(w + .005, .06, tief, .02), f, { ...o, x: X, y, z: z + tief / 2 * .93, rx: .42, art: 3, ao: 0 }).add(rzyl(w / 2, w / 2, .05, .02, 10), f, { ...o, x: X, y: y - tief * .205 - .03, z: z + tief * .925, rx: PI / 2, art: 3, ao: 0 });
    }
  }
  function toertchen(b, x, y, z, s, sahne = "#ffb3c4", o = {}) {
    b.add(rzyl(.24 * s, .34 * s, .34 * s, .04 * s, 12), "#c98148", { ...o, x, y: y + .17 * s, z, oben: "#f0b070", art: 6 });
    for (const [r, h, R] of [[.36, .42, 0], [.29, .62, .03], [.19, .8, -.02]]) b.add(kugel(r * s, 12, 8), sahne, { ...o, x: x + R * s, y: y + h * s, z, sy: .62, oben: "#fff3ee", ao: .2 });
    b.add(kugel(.1 * s, 10, 8), "#e23a48", { ...o, x, y: y + 1.0 * s, z, ao: .1, oben: "#ff8a7a" });
  }
  function rundTisch(b, x, z, schirm, o = {}) {
    b.add(rzyl(.62, .62, .08, .03, 18), CREME, { ...o, x, y: .78, z, ao: 0 }).add(rzyl(.07, .07, .74, .02, 8), HOLZ, { ...o, x, y: .4, z }).add(rzyl(.34, .3, .07, .03, 14), HOLZ, { ...o, x, y: .06, z });
    toertchen(b, x + .24, .82, z + .14, .3, "#ffb3c4", o); toertchen(b, x - .22, .82, z + .05, .3, "#bfe9d8", o);
    if (!schirm) return; b.add(rzyl(.045, .045, 1.75, .02, 8), HOLZ, { ...o, x, y: 1.65, z });
    for (let i = 0; i < 8; i++) { const g = new T.ConeGeometry(1.25, .5, 1, 1, true, i * PI / 4, PI / 4); b.add(g, i % 2 ? CREME : schirm, { ...o, x, y: 2.62, z, ao: 0, art: 3 }); }
    b.add(kugel(.08, 8, 6), GOLD, { ...o, x, y: 2.9, z, ao: 0 });
  }
  function hocker(b, x, z, farbe, o = {}) { b.add(rzyl(.3, .32, .1, .04, 14), farbe, { ...o, x, y: .46, z, ao: 0 }); for (const w of [.5, 2.6, 4.7]) b.add(rzyl(.04, .05, .42, .02, 6), HOLZ, { ...o, x: x + cos(w) * .2, y: .21, z: z + sin(w) * .2 }); }
  // Lichterkette zwischen zwei Punkten, hängt durch
  function kette(b, l, a, z, n = 9, durch = .5) {
    const p = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t - sin(t * PI) * durch, a[2] + (z[2] - a[2]) * t]; });
    b.add(F.rohr(p, .015, n * 2, 4), "#4a3a5a", { ao: 0 }); const f = ["#ffd27a", "#ff8f8a", "#8fd8ff", "#b8f08a"];
    p.slice(1, -1).forEach((q, i) => l.add(kugel(.075, 8, 6), f[i % 4], { x: q[0], y: q[1] - .08, z: q[2], ao: 0 }));
  }
  const weiss = new T.Color("#f4f8ff"), SCHNEE = W.weihnachten ? (f, o, n) => { f.lerp(weiss, .92 * T.MathUtils.smoothstep(n.y, .45, .75)); } : undefined;   // Weihnachten: Schnee oben auf dem Laub
  function krone(b, x, y, z, s, unten, oben, saat = 1) { for (const [a, h, c, r] of [[0, .1, 0, 1], [-.85, -.25, .2, .72], [.88, -.2, .1, .74], [.1, .75, -.05, .74], [.05, -.3, .75, .66], [-.1, -.2, -.8, .7]]) b.add(busch(r * s, saat + a * 3 + h, 2, .2), unten, { x: x + a * s, y: y + h * s, z: z + c * s, sy: .9, oben, ao: .4, fn: SCHNEE }); }

  // ---------- Bauplatz ----------
  function bauplatz(b) {
    b.add(kiste(4.4, .16, 3.6, .07), "#b98a5a", { y: .04, oben: "#dcb27c", art: 5, ao: .1 });
    const e = [[-2.3, -1.9], [2.3, -1.9], [2.3, 1.9], [-2.3, 1.9]];
    e.forEach(([x, z], i) => { const [X, Z] = e[(i + 1) % 4]; b.add(rzyl(.07, .09, 1, .03, 7), HOLZ, { x, y: .45, z, art: 2, oben: HOLZ2 }).add(rzyl(.1, .1, .09, .03, 8), KORALLE, { x, y: .95, z, ao: 0 });
      if (i !== 2) b.add(F.rohr([[x, .82, z], [(x + X) / 2, .66, (z + Z) / 2], [X, .82, Z]], .022, 10, 5), CREME, { ao: 0 }); });
    for (let i = 0; i < 5; i++) b.add(kiste(1.7, .1, .24, .03), i % 2 ? HOLZ : HOLZ2, { x: -.9 + (i % 2) * .08, y: .19 + Math.floor(i / 2) * .11, z: -.6 + (i % 2) * .28, ry: .06 * i, art: 2 });
    for (let i = 0; i < 6; i++) b.add(kiste(.42, .2, .22, .04), i % 2 ? "#d9695a" : "#ee8a70", { x: 1.1 + (i % 3) * .22 - (i > 2 ? 0 : .1), y: .22 + Math.floor(i / 3) * .2, z: -.7, ry: PI / 2 * (i % 2), art: 5 });
    stange(b, [.1, .1, 1.5], [.1, 1.5, 1.5], .06, HOLZ); b.add(kiste(1.5, .8, .09, .05), HOLZ2, { x: .1, y: 1.35, z: 1.56, oben: "#f3c48c", art: 2, ao: 0 }).add(sternForm(.24, .5, .06), GOLD, { x: .1, y: 1.35, z: 1.63, ao: 0 });
  }

  // ---------- Gebäude: b Farben, l Leuchtendes, n Stufe. Vorn ist +z. Rückgabe: Bewegliches und Sitzplätze ----------
  const BAUEN = {
    garten(b, l, n) {
      const beet = (x, z, art) => {
        b.add(kiste(2.1, .42, 1.15, .07), HOLZ, { x, y: .2, z, oben: HOLZ2, art: 2 }).add(kiste(1.86, .08, .92, .03), "#5a3a34", { x, y: .42, z, oben: "#7a5040", art: 5, ao: 0 });
        for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const X = x - .74 + i * .37, Z = z - .23 + j * .46;
          if (art === 0) { b.add(kugel(.1, 8, 6), "#ff8a3c", { x: X, y: .47, z: Z, ao: .1 }); for (let k = 0; k < 4; k++) b.add(new T.ConeGeometry(.035, .36, 5), GRUEN, { x: X + cos(k * 1.6) * .05, y: .68, z: Z + sin(k * 1.6) * .05, rx: sin(k * 1.6) * .35, rz: -cos(k * 1.6) * .35, oben: HELL }); }
          else if (art === 1) b.add(busch(.19, i + j, 1, .3), GRUEN, { x: X, y: .54, z: Z, sy: .75, oben: "#d6f08a" });
          else { const f = [KORALLE, GOLD, "#ff9ab4", LILA][(i + j) % 4]; b.add(rzyl(.02, .02, .38, .01, 5), GRUEN, { x: X, y: .63, z: Z }).add(kugel(.1, 8, 7), f, { x: X, y: .86, z: Z, sy: 1.35, ao: .3 }); } }
      };
      beet(-1.2, .55, 0); beet(1.2, .55, 1); if (n > 1) beet(-1.2, 2.15, 2); else beet(0, 2.1, 2);
      // Gießkanne und Schild
      b.add(rzyl(.2, .18, .34, .04, 12), TUERKIS, { x: 2.55, y: .2, z: 1.5, oben: "#8fe0d4" }); stange(b, [2.7, .15, 1.5], [3.02, .44, 1.5], .035, TUERKIS, { art: 0 }); b.add(new T.TorusGeometry(.15, .025, 6, 14), TUERKIS, { x: 2.42, y: .3, z: 1.5, ao: 0 });
      for (let i = 0; i < 9; i++) { const x = -2.6 + i * .65; if (n > 1 && x > -.4 && x < 2.9) continue; b.add(kiste(.16, .95, .08, .04), CREME, { x, y: .45, z: -1.0, ao: .25, oben: "#ffffff" }); }
      if (n < 2) for (const y of [.3, .68]) b.add(kiste(5.4, .09, .06, .03), CREME, { y, z: -1.04, ao: 0 });
      if (n > 1) {                                        // Gewächshaus mit rundem Dach, Sonnenblumen
        const gx = 1.25, gz = -1.35, R = 1.3; b.add(kiste(2.9, .5, 2.2, .06), "#d9695a", { x: gx, y: .22, z: gz, oben: "#f09a7c", art: 5 });
        const glas = new T.CylinderGeometry(R, R, 1.95, 18, 1, false, -PI / 2, PI).rotateX(-PI / 2); b.add(glas, "#8fd0dc", { x: gx, y: .95, z: gz, oben: "#e8fbff", ao: .15 });
        b.add(kiste(R * 2, .55, 1.95, .02), "#8fd0dc", { x: gx, y: .7, z: gz, oben: "#a8dde4", ao: 0 });
        for (const z of [-.98, -.33, .33, .98]) b.add(new T.TorusGeometry(R + .03, .045, 6, 18, PI), CREME, { x: gx, y: .95, z: gz + z, ao: 0 }).add(kiste(.09, .55, .09, .02), CREME, { x: gx - R, y: .7, z: gz + z, ao: 0 }).add(kiste(.09, .55, .09, .02), CREME, { x: gx + R, y: .7, z: gz + z, ao: 0 });
        for (const w of [.55, 1.05, PI / 2, 2.1, 2.6]) b.add(kiste(.05, .05, 2, .02), CREME, { x: gx + cos(w) * (R + .03), y: .95 + sin(w) * (R + .03), z: gz, ao: 0 });
        tuer(b, gx, .45, gz + 1.0, .75, 1.25, TUERKIS); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.add(busch(.2, i + s, 1, .3), GRUEN, { x: gx + s * (.62 + i * .16), y: .95 + (i % 2) * .25, z: gz + 1.0, sz: .3, oben: HELL });
        for (let i = 0; i < 5; i++) { const x = -2.7 + i * .5, h = 1.35 + (i * 7 % 3) * .22; b.add(rzyl(.03, .04, h, .01, 6), GRUEN, { x, y: h / 2, z: -.75 }); for (let k = 0; k < 10; k++) { const w = k / 10 * 2 * PI; b.add(kugel(.1, 6, 5), GOLD, { x: x + cos(w) * .19, y: h + sin(w) * .19, z: -.7, sz: .35, ao: 0, oben: "#ffdc6a" }); } b.add(kugel(.15, 9, 7), "#7a4326", { x, y: h, z: -.68, sz: .5, ao: 0 }).add(kugel(.16, 7, 5), GRUEN, { x: x + .14, y: h * .5, z: -.74, sy: .35, sz: .6, rz: .5, oben: HELL }); }
      }
      if (n > 2) {                                        // Brunnen, Apfelbaum, Bienenkorb
        b.add(rzyl(.95, .9, .5, .1, 20), STEIN, { x: 1.35, y: .24, z: 2.45, oben: "#f3e6de", art: 5 }).add(rzyl(.78, .78, .06, .02, 20), "#4fb8d8", { x: 1.35, y: .47, z: 2.45, oben: "#8fe4f0", ao: 0 }).add(rzyl(.13, .1, .8, .03, 10), STEIN, { x: 1.35, y: .8, z: 2.45, art: 5 }).add(rzyl(.2, .46, .16, .05, 16), STEIN, { x: 1.35, y: 1.22, z: 2.45, oben: "#fff2ea", art: 5 }).add(kugel(.17, 10, 8), GOLD, { x: 1.35, y: 1.42, z: 2.45, ao: 0 });
        stange(b, [-1.7, -.2, -2.1], [-1.6, 1.9, -2.1], .22, HOLZ, { r2: .15, n: 9 }); krone(b, -1.6, 2.75, -2.1, 1.05, "#2f8a4e", "#bfe868", 3);
        for (const [a, h, c, w, v] of [[0, .1, 0, 1.2, .3], [-.85, -.25, .2, 1.9, .1], [-.85, -.25, .2, 1.1, -.4], [.88, -.2, .1, 1.3, .2], [.88, -.2, .1, .5, -.2], [.1, .75, -.05, 1.6, .2], [.05, -.3, .75, 1.2, .1], [.05, -.3, .75, 2.0, -.35], [.1, .75, -.05, .8, -.1]]) { const R = (abs(a) + abs(c) < .06 ? 1 : .7) * 1.05; b.add(kugel(.13, 9, 7), "#e8443f", { x: -1.6 + a * 1.05 + cos(w) * cos(v) * R, y: 2.75 + h * 1.05 + sin(v) * R * .9, z: -2.1 + c * 1.05 + sin(w) * cos(v) * R, oben: "#ff9a6a", ao: .1 }); }
        for (let i = 0; i < 4; i++) b.add(rzyl(.36 - i * .07, .3 - i * .07, .19, .08, 12), GOLD, { x: -2.9, y: .32 + i * .16, z: -1.9, oben: "#ffe08a", ao: .15 });
       
      }
      return { sitze: [] };
    },
    spielplatz(b, l, n) {
      const teile = [], sitze = [], sx = -1.35, sz = -1.1, sy = 2.55;
      for (const s of [-1, 1]) for (const v of [-1, 1]) stange(b, [sx + s * 1.55, -.2, sz + v * .85], [sx + s * 1.35, sy + .08, sz], .085, KORALLE, { art: 0, oben: "#ff9a80", n: 9 });
      b.add(rzyl(.1, .1, 3.1, .05, 10), GOLD, { x: sx, y: sy + .05, z: sz, rz: PI / 2, ao: 0 }); for (const s of [-1, 1]) b.add(kugel(.16, 10, 8), TUERKIS, { x: sx + s * 1.55, y: sy + .05, z: sz, ao: 0 });
      for (const [i, x] of [-.62, .62].entries()) {        // zwei Schaukeln, schwingen um die Stange
        const s = new Bau(), g = new T.Group(); for (const u of [-.24, .24]) s.add(rzyl(.018, .018, 1.95, .008, 5), CREME, { x: u, y: -1, ao: 0 }); s.add(kiste(.62, .08, .3, .035), i ? LILA : TUERKIS, { y: -1.98, ao: 0, oben: i ? "#b79af0" : "#7fdccf" });
        g.add(s.netz(M.matt)); g.position.set(sx + x, sy, sz); teile.push({ g, schritt: (t, voll) => { g.rotation.x = sin(t * 2.1 + i * 1.7) * (voll ? .5 : .05); } }); sitze.push({ eltern: g, x: 0, y: -1.94, z: 0, ry: PI, schaukel: true, via: [[-3.5, .35], [sx + x, .2]] });
      }
      const kx = 1.75, kz = 1.65;                          // Sandkasten mit Burg
      for (let i = 0; i < 10; i++) { const w = i / 10 * 2 * PI; b.add(rzyl(.13, .13, .74, .05, 8), [KORALLE, GOLD, TUERKIS, LILA, HOLZ2][i % 5], { x: kx + cos(w) * 1.1, y: .14, z: kz + sin(w) * 1.1, ry: -w, rx: PI / 2, ao: .1 }); }
      b.add(kugel(1.08, 18, 8), "#e9bd78", { x: kx, y: .08, z: kz, sy: .2, oben: "#ffe2a4", art: 5, ao: 0 });
      for (const [x, z, h] of [[0, -.1, .5], [-.34, .1, .34], [.34, .12, .34]]) b.add(rzyl(.17, .14, h, .03, 9), "#e6b56c", { x: kx + x, y: .22 + h / 2, z: kz + z, oben: "#ffe0a0", art: 5 }).add(new T.ConeGeometry(.17, .22, 9), KORALLE, { x: kx + x, y: .33 + h, z: kz + z, ao: 0 });
      b.add(rzyl(.13, .17, .26, .03, 11), KORALLE, { x: kx + .55, y: .34, z: kz + .52, rz: .25, oben: "#ff9a86" });
      if (n > 1) {                                        // Turm mit Dach und Rutsche in den Sandkasten
        const tx = 1.75, tz = -1.6; for (const u of [-1, 1]) for (const v of [-1, 1]) stange(b, [tx + u * .72, -.2, tz + v * .72], [tx + u * .72, 2.75, tz + v * .72], .09, HOLZ2, { n: 8 });
        b.add(kiste(1.75, .14, 1.75, .05), HOLZ, { x: tx, y: 1.42, z: tz, art: 2, oben: HOLZ2, ao: 0 }); for (const u of [-1, 1]) b.add(kiste(.08, .55, 1.4, .03), u > 0 ? TUERKIS : GOLD, { x: tx + u * .74, y: 1.82, z: tz, ao: 0 }); b.add(kiste(1.4, .55, .08, .03), LILA, { x: tx, y: 1.82, z: tz - .74, ao: 0 });
        b.add(new T.ConeGeometry(1.4, 1.05, 4, 1).rotateY(PI / 4), KORALLE, { x: tx, y: 3.25, z: tz, oben: "#ff9d7c", art: 3, ao: .1 }).add(kugel(.13, 9, 7), GOLD, { x: tx, y: 3.8, z: tz, ao: 0 });
        for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, y = 1.46 - 1.18 * (t * t * (3 - 2 * t)); b.add(kiste(.78, .07, .42, .025), GOLD, { x: tx, y, z: tz + .86 + t * 2.05, rx: .3 + sin(t * PI) * .5, ao: 0, oben: "#ffdd84" }); }
        for (const u of [-1, 1]) b.add(F.rohr([[tx + u * .42, 1.62, tz + .75], [tx + u * .42, 1.42, tz + 1.25], [tx + u * .42, .78, tz + 1.9], [tx + u * .42, .42, tz + 2.6], [tx + u * .42, .38, tz + 2.95]], .06, 18, 7), KORALLE, { ao: 0 });
        for (let i = 0; i < 5; i++) b.add(rzyl(.04, .04, .7, .02, 6), GOLD, { x: tx + .95, y: .2 + i * .28, z: tz, rx: PI / 2, ao: 0 }); for (const v of [-.35, .35]) stange(b, [tx + 1.1, -.1, tz + v], [tx + .8, 1.6, tz + v], .045, HOLZ2);
       
      }
      if (n > 2) {                                        // Karussell
        const c = new Bau(), cx = -1.45, cz = 1.95; b.add(rzyl(1.4, 1.34, .16, .06, 24), STEIN, { x: cx, y: .06, z: cz, art: 5 });
        c.add(rzyl(1.28, 1.28, .12, .05, 24), "#ffd9a0", { y: .2, oben: CREME, ao: 0 }).add(rzyl(.13, .13, 2.1, .04, 10), GOLD, { y: 1.25 });
        for (let i = 0; i < 8; i++) c.add(new T.ConeGeometry(1.5, .75, 1, 1, true, i * PI / 4, PI / 4), i % 2 ? CREME : KORALLE, { y: 2.62, art: 3, ao: 0 });
        c.add(kugel(.14, 10, 8), GOLD, { y: 3.02, ao: 0 });
        for (let i = 0; i < 4; i++) { const w = i * PI / 2, x = sin(w) * .92, z = cos(w) * .92, f = [TUERKIS, LILA, "#ff9ab4", GOLD][i], m = matrix(x, 0, z, w + PI / 2); c.add(rzyl(.03, .03, 2.0, .01, 6), GOLD, { x, y: 1.25, z, ao: 0 }).add(kugel(.26, 11, 8), f, { in: m, y: .82, sz: 1.5 }).add(kugel(.17, 9, 7), f, { in: m, y: 1.12, z: .38 }).add(kugel(.1, 8, 6), f, { in: m, y: 1.04, z: .54 }); for (const u of [-1, 1]) c.add(new T.ConeGeometry(.05, .14, 5), f, { in: m, x: u * .08, y: 1.3, z: .36, ao: 0 }); }
        const g = new T.Group().add(c.netz(M.matt)); g.position.set(cx, 0, cz); teile.push({ g, schritt: (t) => { g.rotation.y = t * .55; } });
      }
      return { teile, sitze };
    },
    cafe(b, l, n) {
      const sitze = [];
      b.add(kiste(n > 1 ? 4.9 : 3.7, .5, n > 1 ? 3.5 : 2.7, .08), STEIN, { y: 0, z: -.75, oben: "#efe0d6", art: 5 });
      if (n === 1) {                                      // Stand
        b.add(kiste(3.1, 1.0, .5, .06), KORALLE, { y: .72, z: .3, oben: "#ff9078", art: 2 }).add(kiste(3.4, .12, .8, .04), HOLZ2, { y: 1.28, z: .34, art: 2, ao: 0 }).add(kiste(3.1, 2.35, .14, .04), "#ffd9a6", { y: 1.4, z: -1.75, oben: CREME, art: 4 });
        for (const u of [-1, 1]) { b.add(kiste(.14, 2.35, 2.0, .04), "#ffd9a6", { x: u * 1.5, y: 1.4, z: -.8, oben: CREME, art: 4 }); stange(b, [u * 1.5, .2, .5], [u * 1.5, 2.55, .5], .07, CREME, { art: 0 }); }
        b.add(kiste(2.6, .08, .4, .02), HOLZ, { y: 1.9, z: -1.5, art: 2, ao: 0 }); for (let i = 0; i < 5; i++) b.add(rzyl(.1, .12, .28, .03, 9), [TUERKIS, GOLD, "#ff9ab4", LILA, CREME][i], { x: -1 + i * .5, y: 2.08, z: -1.5, ao: .1 });
        markise(b, 0, 2.95, -1.75, 3.6, 3.1, KORALLE, CREME); for (let i = 0; i < 5; i++) toertchen(b, -1.2 + i * .6, 1.34, .4, .42, ["#ffb3c4", "#bfe9d8", "#fff0c4"][i % 3]);
        b.add(rzyl(.34, .46, .62, .06, 16), CREME, { x: 0, y: 3.35, z: -1.2, oben: "#ffffff" }).add(new T.TorusGeometry(.2, .06, 7, 16), CREME, { x: .5, y: 3.38, z: -1.2, ao: 0 }).add(rzyl(.4, .4, .03, .01, 16), "#7a4326", { x: 0, y: 3.65, z: -1.2, ao: 0 });
        hocker(b, -.8, 1.35, TUERKIS); hocker(b, .8, 1.35, LILA); for (const [x, r] of [[-.8, 0], [.8, 0]]) sitze.push({ x, y: .5, z: 1.35, ry: r });
        return { sitze };
      }
      b.add(kiste(4.4, 2.55, 2.9, .08), "#ffcf9c", { y: 1.5, z: -.85, oben: "#ffe9c8", art: 4 }); for (const u of [-1, 1]) b.add(kiste(.22, 2.6, .22, .05), CREME, { x: u * 2.15, y: 1.5, z: .58, ao: .1 });
      tuer(b, 1.35, .24, .62, .95, 1.85, TUERKIS); fenster(b, l, -.75, 1.45, .6, 1.9, 1.15); markise(b, -.75, 2.62, .6, 2.6, 1.15, KORALLE, CREME); blumenkasten(b, -.75, .72, .78, 2.1);
      for (let i = 0; i < 3; i++) toertchen(b, -1.35 + i * .6, .92, .7, .3, ["#ffb3c4", "#bfe9d8", "#fff0c4"][i]);
      stange(b, [2.2, 2.35, .7], [2.2, 2.35, 1.35], .035, HOLZ); b.add(rzyl(.32, .32, .08, .03, 16), CREME, { x: 2.2, y: 1.95, z: 1.15, rz: PI / 2, ao: 0 }).add(kugel(.15, 9, 7), "#ff9ab4", { x: 2.26, y: 1.99, z: 1.15, sx: .5, ao: 0 });
      if (n === 2) { dach(b, 4.9, 3.5, 1.35, 2.78, KORALLE, "#d9554f", "#ffe3bc", { in: matrix(0, 0, -.85) }); b.add(kiste(.5, 1.1, .5, .05), "#d9695a", { x: -1.4, y: 4.05, z: -1.5, oben: "#f09a7c", art: 5 }).add(kiste(.62, .14, .62, .04), CREME, { x: -1.4, y: 4.6, z: -1.5, ao: 0 }); toertchen(b, 0, 4.2, -.85, .9); }
      else {                                              // zweiter Stock mit Balkon und Riesentörtchen
        b.add(kiste(4.8, .2, 3.3, .06), CREME, { y: 2.86, z: -.75, ao: 0 }).add(kiste(3.5, 1.9, 2.3, .07), "#ffb3a0", { y: 3.85, z: -1.05, oben: "#ffd6c0", art: 4 });
        fenster(b, l, -.85, 3.95, .1, .8, .95); fenster(b, l, .85, 3.95, .1, .8, .95); for (let i = 0; i < 13; i++) b.add(rzyl(.035, .035, .5, .015, 6), CREME, { x: -2.2 + i * .367, y: 3.2, z: .78, ao: 0 }); b.add(kiste(4.6, .08, .1, .03), HOLZ2, { y: 3.47, z: .78, ao: 0, art: 2 }); blumenkasten(b, 0, 3.05, .95, 3.6);
        dach(b, 4.0, 2.9, 1.0, 4.78, TUERKIS, "#268f8a", "#ffd6c0", { in: matrix(0, 0, -1.05) }); toertchen(b, 0, 5.7, -1.05, 1.7);
        for (const u of [-1, 1]) stange(b, [u * 2.75, -.1, 3.3], [u * 2.75, 2.9, 3.3], .06, HOLZ); kette(b, l, [-2.75, 2.85, 3.3], [2.75, 2.85, 3.3], 11, .45); kette(b, l, [-2.3, 2.75, .7], [-2.75, 2.85, 3.3], 7, .35); kette(b, l, [2.3, 2.75, .7], [2.75, 2.85, 3.3], 7, .35);
        rundTisch(b, 1.7, 2.35, TUERKIS); hocker(b, .85, 2.6, GOLD); sitze.push({ x: .85, y: .5, z: 2.6, ry: -PI / 2 + .3 });
      }
      rundTisch(b, -1.3, 2.35, KORALLE); hocker(b, -2.2, 2.45, TUERKIS); hocker(b, -.42, 2.45, LILA); sitze.push({ x: -2.2, y: .5, z: 2.45, ry: -PI / 2 }, { x: -.42, y: .5, z: 2.45, ry: PI / 2 });
      return { sitze };
    },
    baumhaus(b, l, n) {
      const baum = (x, z, s, h, saat) => {
        stange(b, [x, -.3, z], [x, h, z], .62 * s, "#8a5a4a", { r2: .4 * s, n: 11, oben: "#b98468" }); for (let i = 0; i < 6; i++) { const w = i * PI / 3 + .3; stange(b, [x + cos(w) * 1.05 * s, -.2, z + sin(w) * 1.05 * s], [x + cos(w) * .3 * s, .85 * s, z + sin(w) * .3 * s], .2 * s, "#8a5a4a", { r2: .1 * s }); }
        for (const w of [.5, 2.5, 4.4]) stange(b, [x, h * .78, z], [x + cos(w) * 1.3 * s, h + .55 * s, z + sin(w) * 1.0 * s], .17 * s, "#8a5a4a", { r2: .1 * s });
        krone(b, x, h + 1.15 * s, z, 1.55 * s, "#2c8552", "#c2ea6a", saat);
      };
      const plattform = (x, y, z, br, t) => {
        const k = Math.round(br / .34); for (let i = 0; i < k; i++) b.add(kiste(br / k - .02, .12, t, .03), i % 2 ? HOLZ2 : "#c98852", { x: x + (i + .5) * br / k - br / 2, y, z, art: 2, ao: 0 });
        for (const u of [-1, 1]) { stange(b, [x + u * br * .42, y - .05, z + t * .4], [x + u * .2, y - 1.15, z], .08, HOLZ); }
      };
      const gelaender = (x0, z0, x1, z1, y) => { const k = max(2, Math.round(hypot(x1 - x0, z1 - z0) / .4)); for (let i = 0; i <= k; i++) { const t = i / k; b.add(rzyl(.035, .04, .66, .015, 6), CREME, { x: x0 + (x1 - x0) * t, y: y + .36, z: z0 + (z1 - z0) * t, ao: .1 }); } stange(b, [x0, y + .7, z0], [x1, y + .7, z1], .05, HOLZ2); };
      const Y = 2.3, vorn = 1.95; baum(0, -.7, 1, 4.3, 2); plattform(0, Y, .15, 3.7, 3.6);
      gelaender(-1.8, vorn, .55, vorn, Y); gelaender(1.35, vorn, 1.8, vorn, Y); gelaender(-1.8, vorn, -1.8, -1.2, Y); if (n < 3) gelaender(1.8, vorn, 1.8, -1.2, Y);
      for (const u of [-.3, .3]) stange(b, [.95 + u, -.1, vorn + .75], [.95 + u, Y + .75, vorn + .02], .055, HOLZ); for (let i = 0; i < 7; i++) { const t = (i + .6) / 8; b.add(rzyl(.04, .04, .62, .02, 6), GOLD, { x: .95, y: t * (Y + .5), z: vorn + .74 - t * .62, rz: PI / 2, ao: 0 }); }
      const lampion = (x, y, z, f) => { l.add(kugel(.17, 10, 8), f, { x, y, z, sy: 1.15, ao: 0 }); b.add(rzyl(.07, .07, .05, .02, 8), HOLZ, { x, y: y + .2, z, ao: 0 }).add(rzyl(.012, .012, .4, .005, 4), HOLZ, { x, y: y + .4, z, ao: 0 }); };
      lampion(-1.75, 3.55, 1.0, "#ffd27a"); lampion(1.75, 3.6, .9, "#ff9a7a");
      if (n > 1) {
        const m = matrix(-.75, Y + .06, .1); b.add(kiste(1.9, 1.35, 1.5, .06), "#e9a566", { in: m, y: .68, oben: "#ffd49a", art: 2 }); for (let i = 0; i < 4; i++) b.add(kiste(1.94, .035, 1.54, .01), HOLZ, { in: m, y: .28 + i * .3, ao: 0 });
        fenster(b, l, -.42, .8, .76, .6, .55, { in: m }); tuer(b, .48, .02, .74, .55, 1.05, LILA, { in: m }); dach(b, 2.1, 1.9, .85, 1.36, LILA, "#7250b8", "#ffd49a", { in: m }); blumenkasten(b, -.42, .38, .9, .8, { in: m });
      }
      if (n > 2) {
        const x2 = 3.55, z2 = -1.5, y2 = 2.0; baum(x2, z2, .66, 3.4, 5); plattform(x2, y2, z2 + .35, 1.9, 1.9); gelaender(x2 - .9, z2 + 1.3, x2 + .9, z2 + 1.3, y2); gelaender(x2 + .9, z2 + 1.3, x2 + .9, z2 - .5, y2);
        const a = [1.8, Y, -.2], e = [x2 - .95, y2, -1.0]; for (let i = 0; i < 6; i++) { const t = (i + .5) / 6; b.add(kiste(.2, .07, .8, .02), i % 2 ? HOLZ2 : HOLZ, { x: a[0] + (e[0] - a[0]) * t, y: a[1] + (e[1] - a[1]) * t - sin(t * PI) * .12, z: a[2] + (e[2] - a[2]) * t, ry: .65, art: 2, ao: 0 }); }
        for (const v of [-.42, .42]) b.add(F.rohr([[a[0], a[1] + .7, a[2] + v], [(a[0] + e[0]) / 2, 2.62, (a[2] + e[2]) / 2 + v], [e[0], e[1] + .7, e[2] + v]], .03, 12, 5), CREME, { ao: 0 });
        kette(b, l, [-1.8, 4.0, 1.5], [1.8, 4.05, 1.5], 11, .4); stange(b, [1.7, Y, 1.75], [1.7, Y + 2.4, 1.75], .04, HOLZ);
        b.add(kiste(.02, .5, .85, .008), KORALLE, { x: 1.7, y: Y + 2.1, z: 2.2, art: 3, ao: 0 }).add(sternForm(.15, .5, .05), GOLD, { x: 1.73, y: Y + 2.1, z: 2.2, ry: PI / 2, ao: 0 });
      }
      return { sitze: [], balkon: { x: -.95, y: Y + .06, z: 1.5 } };
    },
  };

  // ---------- Aufstellen ----------
  const wurzel = new T.Group(); wurzel.name = "dorf"; wurzel.visible = false; wurzel.userData.spaet = true; szene.add(wurzel);
  const plaetze = GEBAEUDE.map((g) => {
    const o = new T.Group(); o.position.set(g.x, boden(g.z) - .02, g.z); o.rotation.y = g.ry; wurzel.add(o);
    return { g, o, teile: [], sitze: [], pop: 1, box: new T.Box3(new T.Vector3(g.x - 3, o.position.y, g.z - 3), new T.Vector3(g.x + 3, o.position.y + g.h, g.z + 3)) };
  });
  function bauen(p) {
    for (const s of p.sitze) if (s.wer) aufstehen(s.wer);
    for (const k of [...p.o.children]) { p.o.remove(k); k.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
    const b = new Bau(), l = new Bau(), n = stufe(p.g); let r = {};
    if (n) r = BAUEN[p.g.id](b, l, n); else bauplatz(b);
    p.o.add(b.netz(M.matt)); W.schattenSparen(p.o); if (l.p.length) p.o.add(l.netz(M.licht, false));
    p.teile = r.teile || []; for (const t of p.teile) p.o.add(t.g); p.balkon = r.balkon || null;
    p.sitze = (r.sitze || []).map((s) => ({ ...s, p, eltern: s.eltern || p.o, wer: null })); p.gebaut = n;
  }

  // ---------- Bewohner ----------
  const leute = [], fertig = {}, HOECHSTENS = handy ? 5 : 8; let warteschlange = [], geschenkBei = null;
  const SAETZE = ["Schön hier!", "Bauen wir weiter?", "Heute gibt es Törtchen!", "Hallo!", "Wer schaukelt mit?", "Ich wohne so gern hier.", "Lauf eine Runde für uns!"];
  const wahl = (a) => a[Math.floor(random() * a.length)];
  // Am Handy wirft eine einfache Kapsel mit Kugelkopf den Schatten, denn eine Figur hat rund 18.000 Dreiecke. Ebene 1 zeichnet nur die Schattenkarte.
  let schattenG = null; const schattenM = new T.MeshBasicMaterial();
  function einfacherSchatten(f) {
    schattenG ||= new Bau().add(F.kapsel(.3, .5, 8), "#fff", { y: .62 }).add(F.kugel(.36, 9, 7), "#fff", { y: 1.4 }).geo();
    f.gruppe.traverse((m) => { if (m.isMesh) m.castShadow = false; }); if (f.schattenNetz) { f.schattenNetz.castShadow = true; return; }
    const k = f.schattenNetz = new T.Mesh(schattenG, schattenM); k.castShadow = true; k.layers.set(1); f.gruppe.add(k);
  }
  function figurHolen(id) {
    if (fertig[id]) return fertig[id];
    const f = W.figurBauen(id), v = new T.Vector3(); f.gruppe.updateMatrixWorld(true); f.huefte = f.beine[0].oben.getWorldPosition(v).y;
    if (!handy) f.gruppe.traverse((m) => { if (m.isMesh) m.castShadow = true; }); f.fleck = W.kontaktSchatten(1.0, 1.0); return fertig[id] = f;
  }
  function einziehen(id) {
    const f = figurHolen(id), start = wahl([1, -4, -8, -12, -16, -21, -26]);
    const w = { id, f, g: f.gruppe, x: (random() - .5) * 3.4, z: start + random() * 2, yaw: random() * 6.28, ziele: [], zeit: random() * 2, tun: "stehen", lauf: random() * 6, huepf: 0, blinzel: random() * 4, tempo: 1.15 + random() * .35, y: 0 };
    w.g.scale.setScalar(1); wurzel.add(w.g, f.fleck); leute.push(w); W.ausstattungSetzen(f, id === K.figur() ? konto.an : []); if (handy) einfacherSchatten(f);
    const bh = plaetze.find((p) => p.balkon && !p.oben); if (bh) { bh.oben = w; w.tun = "balkon"; w.p = bh; }   // eine Figur schaut vom Baumhaus herunter
  }
  function aufstehen(w) { if (w.sitz) { w.sitz.wer = null; w.sitz = null; wurzel.add(w.g); w.tun = "stehen"; w.zeit = 1; } }
  // Weg zum Ziel immer über Quer- und Hauptweg, damit niemand über die Wiese oder durch ein Haus läuft
  function hin(w, x, z) {
    const q = QUERWEGE.reduce((a, b) => (abs(b - w.z) < abs(a - w.z) ? b : a)), Q = QUERWEGE.reduce((a, b) => (abs(b - z) < abs(a - z) ? b : a)), m = (random() - .5) * 3;
    w.ziele = []; if (abs(w.x) > 2.3) w.ziele.push([m, q + (random() - .5) * 2]); if (abs(x) > 2.3) w.ziele.push([(random() - .5) * 3, Q + (random() - .5) * 2]); w.ziele.push([x, z]); w.tun = "gehen";
  }
  const umweg = (s) => (s.via || []).map(([x, z]) => { const v = s.p.o.localToWorld(new T.Vector3(x, 0, z)); return [v.x, v.z]; });
  function neuesVorhaben(w) {
    const frei = plaetze.flatMap((p) => p.sitze).filter((s) => !s.wer), r = random();
    if (frei.length && r < .55) { const s = wahl(frei), v = s.eltern.localToWorld(new T.Vector3(s.x, 0, s.z)); s.wer = w; w.will = s; const p = s.p, um = umweg(s); hin(w, Math.sign(p.g.x) * 1.8, um.length ? um[0][1] : p.g.z + (random() - .5)); w.ziele.push(...um, [v.x, v.z]); return; }
    if (r < .8) { const p = wahl(plaetze); hin(w, Math.sign(p.g.x) * (1.6 + random() * .5), p.g.z + (random() - .5) * 2.6); w.schau = p; } else hin(w, (random() - .5) * 3.8, 3 - random() * 34);
  }
  const drehe = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;
  function haltung(w, dt, t) {
    const f = w.f, geht = w.tun === "gehen", sitzt = w.tun === "sitzen", k = min(1, dt * 10), zu = (o, x, z = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; };
    const winkt = w.winken > 0 || (w.tun === "balkon" && sin(t * .7 + w.lauf) > .2); if (w.winken > 0) w.winken -= dt;
    f.beine.forEach((b, i) => { const ph = w.lauf + i * PI; if (geht) { b.oben.rotation.x = sin(ph) * .5; b.unten.rotation.x = -max(0, sin(ph + 1.6)) * .8; } else if (sitzt) { zu(b.oben, 1.5); zu(b.unten, -1.35 + (w.sitz.schaukel ? sin(t * 2.1) * .3 : 0)); } else { zu(b.oben, 0); zu(b.unten, 0); } });
    f.arme.forEach((a, i) => {
      if (winkt && i === 0) { a.oben.rotation.z = -2.6 - sin(t * 8) * .3; a.oben.rotation.x = 0; a.unten.rotation.z = -.4; return; } a.unten.rotation.z *= 1 - k;
      if (geht) { a.oben.rotation.x = -sin(w.lauf + i * PI) * .45; a.oben.rotation.z *= 1 - k; a.unten.rotation.x = .5; } else if (sitzt && w.sitz.schaukel) { zu(a.oben, 1.1, (i ? 1 : -1) * .35); a.unten.rotation.x = .7; } else { zu(a.oben, sitzt ? .7 : w.huepf ? 0 : .05, w.huepf ? (i ? 1 : -1) * 2.4 : 0); a.unten.rotation.x += ((sitzt ? .8 : .15) - a.unten.rotation.x) * k; }
    });
    f.koerper.position.y = geht ? abs(sin(w.lauf)) * .035 : 0; f.koerper.rotation.x = geht ? -.03 : 0; f.hals.rotation.x = sin(t * 1.3 + w.lauf * .1) * .06; f.hals.rotation.y += ((geht || sitzt ? 0 : sin(t * .5 + w.blinzel) * .45) - f.hals.rotation.y) * min(1, dt * 3);
    if (f.schwanz) f.schwanz.rotation.z = sin(t * 4 + w.lauf) * .3;
    if ((w.blinzel -= dt) < -.13) w.blinzel = 2 + random() * 3; for (const a of f.augen) a.scale.y = a.userData.y * (w.blinzel < 0 ? .12 : 1);
  }
  const v0 = new T.Vector3();
  function bewohner(dt, t) {
    if (warteschlange.length && (K.takt = (K.takt || 0) + 1) % 3 === 0) einziehen(warteschlange.shift());
    for (const w of leute) {
      if (w.tun === "gehen") {
        const [zx, zz] = w.ziele[0], dx = zx - w.x, dz = zz - w.z, d = hypot(dx, dz), s = w.tempo * dt;
        if (d <= s + .05) { w.x = zx; w.z = zz; w.ziele.shift(); if (!w.ziele.length) {
          if (w.will) { const z = w.will; w.will = null; if (z.wer === w && plaetze.includes(z.p) && z.p.sitze.includes(z)) { w.sitz = z; w.tun = "sitzen"; w.zeit = 12 + random() * 14; z.eltern.add(w.g); w.g.position.set(z.x, z.y - w.f.huefte + .1, z.z); w.g.rotation.set(0, z.ry, 0); } else { z.wer = null; w.tun = "stehen"; w.zeit = 1; } }
          else { w.tun = "stehen"; w.zeit = 2.5 + random() * 5; if (random() < .4) w.winken = 1.8; } } }
        else { w.x += dx / d * s; w.z += dz / d * s; w.yaw = drehe(w.yaw, Math.atan2(-dx, -dz), min(1, dt * 7)); w.lauf += s * 4.6; }
      } else if (w.tun === "stehen") {
        if (w.schau) w.yaw = drehe(w.yaw, Math.atan2(w.x - w.schau.g.x, w.z - w.schau.g.z), min(1, dt * 3)); else w.yaw = drehe(w.yaw, PI, min(1, dt * 1.5));
        if ((w.zeit -= dt) < 0) { w.schau = null; neuesVorhaben(w); }
      } else if (w.tun === "sitzen") { if ((w.zeit -= dt) < 0) { const z = w.sitz; w.g.getWorldPosition(v0); aufstehen(w); w.x = v0.x; w.z = v0.z; w.yaw = z.p.o.rotation.y + PI; const um = umweg(z).reverse(); w.ziele = [...um, [Math.sign(z.p.g.x) * 1.8, um.length ? um[um.length - 1][1] : z.p.g.z]]; w.tun = "gehen"; } }
      if (w.huepf > 0) w.huepf = max(0, w.huepf - dt); const hoch = w.huepf ? abs(sin(w.huepf * 7)) * .28 : 0;
      if (w.tun === "balkon") { const b = w.p.balkon; if (!b) { w.p.oben = null; w.tun = "stehen"; w.x = w.p.g.x * .5; w.z = w.p.g.z; } else { w.p.o.localToWorld(v0.set(b.x, b.y, b.z)); w.g.position.set(v0.x, v0.y + hoch, v0.z); w.g.rotation.y = w.p.o.rotation.y + PI; } }
      if (w.tun === "gehen" || w.tun === "stehen") { w.g.position.set(w.x, max(boden(w.z), LK.hoehe(w.x, w.z)) + .02 + hoch, w.z); w.g.rotation.y = w.yaw; }
      w.f.fleck.visible = w.tun !== "sitzen" && w.tun !== "balkon"; if (w.f.fleck.visible) w.f.fleck.position.set(w.x, w.g.position.y - hoch + .04, w.z);
      haltung(w, dt, t);
    }
  }

  // ---------- Oberfläche ----------
  const ui = document.createElement("div"); ui.className = "lauf-dorf"; ui.hidden = true;
  ui.innerHTML = `<div class="ld-schleier"></div><div class="ld-pins"></div>
    <div class="ld-kopf"><p class="ld-titel">Fröbeldorf</p><p class="ld-werte"><b class="ld-sterne"></b><span class="ld-bonus"></span></p></div>
    <button type="button" class="lauf-rund ld-zurueck" aria-label="Dorf verlassen">✕</button>
    <p class="ld-tipp">Tipp auf ein Gebäude. Wischen bewegt dich durchs Dorf.</p>
    <div class="ld-karte" hidden role="dialog" aria-labelledby="ld-name"><button type="button" class="panel-x ld-x" aria-label="Schließen">✕</button><p class="ld-name" id="ld-name"></p><p class="ld-stufe"></p><p class="ld-text"></p><p class="ld-nutzen"></p><button type="button" class="pill ld-bauen"></button><p class="ld-hinweis" role="status"></p></div>`;
  rahmen.append(ui);
  const $ = (s) => ui.querySelector(s), karte = $(".ld-karte"), tipp = $(".ld-tipp");
  const pin = (klasse) => { const k = document.createElement("button"); k.type = "button"; k.className = "ld-pin " + klasse; $(".ld-pins").append(k); return k; };
  for (const p of plaetze) { p.pin = pin(""); p.pin.addEventListener("click", () => oeffnen(p)); }
  const geschenkPin = pin("ld-geschenk"); geschenkPin.textContent = "🎁"; geschenkPin.setAttribute("aria-label", "Geschenk abholen"); geschenkPin.addEventListener("click", () => geschenkBei && antippen(geschenkBei));
  const rede = document.createElement("p"); rede.className = "ld-rede"; rede.hidden = true; $(".ld-pins").append(rede); let redner = null, redeZeit = 0;
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  let offen = null;
  function anzeigen() {
    const n = stufen(konto); $(".ld-sterne").textContent = `★ ${zahl(konto.sterne)}`; $(".ld-bonus").textContent = n ? `+${n * BONUS} % Sterne je Runde` : "";
    for (const p of plaetze) { const s = stufe(p.g), preis = p.g.preise[s]; p.pin.innerHTML = `<b></b><span></span>`; p.pin.firstChild.textContent = p.g.name; p.pin.lastChild.textContent = s >= STUFEN ? "" : `${zahl(preis)} ★`; p.pin.classList.toggle("geht", s < STUFEN && konto.sterne >= preis); p.pin.classList.toggle("voll", s >= STUFEN); }
    if (!offen) return; const g = offen.g, s = stufe(g), voll = s >= STUFEN, preis = g.preise[s], fehlt = voll ? 0 : preis - konto.sterne, k = $(".ld-bauen");
    $(".ld-name").textContent = g.name; $(".ld-stufe").textContent = s ? `Stufe ${s} von ${STUFEN}` : "Noch nicht gebaut"; $(".ld-text").textContent = voll ? "Hier ist alles fertig. Deine Figuren freuen sich." : g.texte[s];
    $(".ld-nutzen").textContent = voll ? `Bringt dir +${STUFEN * BONUS} % Sterne je Runde` : `Bringt +${BONUS} % Sterne in jeder Runde`;
    k.hidden = voll; k.disabled = fehlt > 0; k.textContent = voll ? "" : `${s ? "Ausbauen" : "Bauen"} · ${zahl(preis)} ★`; $(".ld-hinweis").textContent = fehlt > 0 ? `Dir fehlen noch ${zahl(fehlt)} ★. Sammle sie beim Laufen.` : "";
  }
  function oeffnen(p) { offen = p; karte.hidden = false; tipp.hidden = true; ui.classList.add("nah"); ton.spur(); anzeigen(); }
  function schliessen() { offen = null; karte.hidden = true; ui.classList.remove("nah"); anzeigen(); }
  $(".ld-x").addEventListener("click", schliessen); $(".ld-zurueck").addEventListener("click", () => K.verlassen());
  $(".ld-bauen").addEventListener("click", () => {
    if (!offen || offen.pop < 1) return; const g = offen.g, s = stufe(g), preis = g.preise[s]; if (s >= STUFEN || konto.sterne < preis) return;
    konto.sterne -= preis; konto.dorf.h[g.id] = s + 1; K.speichern(); ton.rekord(); if (navigator.vibrate) navigator.vibrate(40);
    bauen(offen); offen.pop = 0; K.funken(offen.o.position.x, offen.o.position.y + 1.2, offen.o.position.z);
    for (const w of leute) if (w.tun !== "sitzen") { w.huepf = 1.35; } anzeigen();
  });
  function sagen(w, text) { redner = w; redeZeit = 2.6; rede.textContent = text; rede.hidden = false; }
  function antippen(w) {
    w.winken = 1.6; if (w.tun !== "sitzen") w.huepf = .9;
    if (w === geschenkBei) { const n = 10 + 5 * stufen(konto); geschenkBei = null; konto.dorf.tag = heute(); konto.sterne += n; K.speichern(); ton.booster(); sagen(w, `Für dich: ${n} ★! Morgen habe ich wieder etwas.`); redeZeit = 4; anzeigen(); }
    else { ton.stern(Math.floor(random() * 4)); sagen(w, wahl(SAETZE)); }
  }

  // ---------- Wischen, Tippen, Kamera ----------
  const blick = { z: 0, zz: 0, yaw: 0, zy: 0, nah: 0, pos: new T.Vector3(), ziel: new T.Vector3(), neu: true, p: null }; let finger = null;
  const strahl = new T.Raycaster(), p2 = new T.Vector2(), kugelL = new T.Sphere(), treffer = new T.Vector3();
  huelle.addEventListener("pointerdown", (e) => { if (an && !finger) finger = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, weit: 0 }; });
  addEventListener("pointermove", (e) => {
    if (!an || !finger || e.pointerId !== finger.id) return; const dx = e.clientX - finger.lx, dy = e.clientY - finger.ly; finger.lx = e.clientX; finger.ly = e.clientY; finger.weit += hypot(dx, dy); if (offen) return;
    blick.zz = max(-24, min(8, blick.zz - dy * .05)); blick.zy = max(-.55, min(.55, blick.zy + dx * .0032));
  });
  addEventListener("pointercancel", () => { finger = null; });
  addEventListener("pointerup", (e) => {
    if (!finger || e.pointerId !== finger.id) return; const tippte = finger.weit < 12; finger = null; if (!an || !tippte || !huelle.contains(e.target)) return;
    const r = huelle.getBoundingClientRect(); p2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); strahl.setFromCamera(p2, K.kamera());
    let beste = null, weite = 1e9; for (const w of leute) { w.g.getWorldPosition(kugelL.center); kugelL.center.y += .8; kugelL.radius = .95; if (strahl.ray.intersectSphere(kugelL, treffer)) { const d = treffer.distanceTo(strahl.ray.origin); if (d < weite) { weite = d; beste = () => antippen(w); } } }
    for (const p of plaetze) if (strahl.ray.intersectBox(p.box, treffer)) { const d = treffer.distanceTo(strahl.ray.origin) + 1.5; if (d < weite) { weite = d; beste = () => oeffnen(p); } }
    if (beste) beste(); else if (offen) schliessen();
  });
  addEventListener("keydown", (e) => { if (!an) return; if (e.code === "Escape") { e.preventDefault(); if (offen) schliessen(); else K.verlassen(); } else if (e.code === "ArrowUp") { e.preventDefault(); blick.zz = max(-24, blick.zz - 4); } else if (e.code === "ArrowDown") { e.preventDefault(); blick.zz = min(8, blick.zz + 4); } else if (e.code === "ArrowLeft") blick.zy = min(.55, blick.zy + .14); else if (e.code === "ArrowRight") blick.zy = max(-.55, blick.zy - .14); });
  const zp = new T.Vector3(), zz = new T.Vector3();
  function kameraSchritt(dt, kam) {
    const hoch = kam.aspect < .8, k = blick.neu ? 1 : min(1, dt * 5); blick.z += (blick.zz - blick.z) * min(1, dt * 9); blick.yaw += (blick.zy - blick.yaw) * min(1, dt * 9);
    if (offen) { const g = offen.g, y = boden(g.z), w = offen.o.rotation.y * .38 + sin(performance.now() / 5000) * .1, r = hoch ? 11.6 + g.h * .75 : 9 + g.h; zp.set(g.x + sin(w) * r, y + 3.6 + g.h * .55, g.z + cos(w) * r); zz.set(g.x, y + g.h * .42, g.z); }
    else { const r = hoch ? 24 : 18, zy = boden(blick.z); zp.set(sin(blick.yaw) * r, zy + (hoch ? 12.5 : 8), blick.z - 8 + cos(blick.yaw) * r); zz.set(-sin(blick.yaw) * 3, zy + .6, blick.z - 11); }
    if (blick.neu) { blick.pos.copy(zp); blick.ziel.copy(zz); blick.neu = false; } blick.pos.lerp(zp, min(1, k * .7)); blick.ziel.lerp(zz, min(1, k * .7)); if (offen !== blick.p) blick.p = offen;
    blick.nah += ((offen && hoch ? 1 : 0) - blick.nah) * min(1, dt * 4);
    kam.position.copy(blick.pos); kam.position.y = max(kam.position.y, LK.hoehe(kam.position.x, kam.position.z) + 1.2); kam.lookAt(blick.ziel);
    const b = huelle.clientWidth || 1, h = huelle.clientHeight || 1; if (blick.nah > .01) kam.setViewOffset(b, h, 0, h * .13 * blick.nah, b, h); else if (kam.view && kam.view.enabled) kam.clearViewOffset(); kam.updateMatrixWorld();
  }
  function setzePin(k, x, y, z, kam, sichtbar) {
    if (sichtbar) { zp.set(x, y, z).project(kam); sichtbar = zp.z < 1 && abs(zp.x) < 1.15 && abs(zp.y) < 1.1; } k.style.visibility = sichtbar ? "" : "hidden"; if (!sichtbar) return;
    const b = huelle.clientWidth, h = huelle.clientHeight, halb = k.offsetWidth / 2 + 6; k.style.transform = `translate(${max(halb, min(b - halb, (zp.x * .5 + .5) * b)).toFixed(1)}px, ${((.5 - zp.y * .5) * h).toFixed(1)}px) translate(-50%, -100%)`;
  }

  // ---------- Schnittstelle für lauf.js ----------
  let an = false; const mitte = new T.Vector3();
  const strecke = [{ ax: 0, az: 60, h: 0, L: 400, t0: 60, wuchs: 1, dreh: 1 }, ...GEBAEUDE.map((g) => ({ ax: Math.sign(g.x) * 6, az: g.z, h: Math.sign(g.x), L: .2, t0: -1e6, wuchs: 1, dreh: 1 }))];
  const sperre = (w, t) => abs(w) < 14.5 && t > -37 && t < 27 || abs(w) < 11 && t < 60 && t > -42;   // hier stehen keine Bäume der Landschaft
  return {
    strecke, sperre, mitte,
    auf() {
      an = true; wurzel.visible = true; ui.hidden = false; tipp.hidden = stufen(konto) > 0; blick.neu = true; blick.z = blick.zz = 5.5; blick.yaw = blick.zy = 0; blick.nah = 0; schliessen();
      for (const p of plaetze) { p.o.position.y = boden(p.g.z) - .02; if (p.gebaut !== stufe(p.g)) bauen(p); p.oben = null; }
      const alle = K.bewohner(), ich = K.figur(), rest = alle.filter((x) => x !== ich).sort(() => random() - .5); warteschlange = [...rest.slice(0, HOECHSTENS - 1), ich].reverse();
    },
    zu() { an = false; for (const w of leute) { aufstehen(w); wurzel.remove(w.g, w.f.fleck); } leute.length = 0; for (const p of plaetze) for (const s of p.sitze) s.wer = null; warteschlange = []; geschenkBei = redner = null; rede.hidden = true; wurzel.visible = false; ui.hidden = true; finger = null; },
    schritt(dt, t, kam) {
      bewohner(dt, t); if (!geschenkBei && leute.length > 1 && !warteschlange.length && konto.dorf.tag !== heute()) geschenkBei = leute.find((w) => w.tun !== "balkon");
      for (const p of plaetze) { for (const [i, q] of p.teile.entries()) q.schritt(t, p.sitze[i] && p.sitze[i].wer && p.sitze[i].wer.sitz === p.sitze[i]); if (p.pop < 1) { p.pop = min(1, p.pop + dt / .9); const u = p.pop, s = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; p.o.scale.set(.75 + .25 * s, max(.02, s), .75 + .25 * s); } }
      kameraSchritt(dt, kam); mitte.set(blick.ziel.x, boden(blick.ziel.z), blick.ziel.z);
    },
    nachBild(dt, kam) {                                  // Schilder erst setzen, wenn die Kamera feststeht
      for (const p of plaetze) setzePin(p.pin, p.g.x, p.o.position.y + (stufe(p.g) ? p.g.h * (.55 + .15 * stufe(p.g)) + .7 : 2.1), p.g.z, kam, !offen);
      const kopf = (w) => { w.g.getWorldPosition(zz); return zz.y + 1.8; }; if (geschenkBei) { const y = kopf(geschenkBei); setzePin(geschenkPin, zz.x, y, zz.z, kam, true); } else geschenkPin.style.visibility = "hidden";
      if (redner) { if ((redeZeit -= dt) <= 0) { redner = null; rede.hidden = true; } else { const y = kopf(redner); setzePin(rede, zz.x, y, zz.z, kam, true); } }
    },
    pruefen: { plaetze, leute, blick, oeffnen, schliessen, bauen, antippen, geschenk: () => geschenkBei },
  };
}

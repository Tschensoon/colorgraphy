// „Fröbelinchen rennt“ – Fröbeldorf: mit Sternen baut man zehn Gebäude in je drei Stufen aus, die eigenen Figuren wohnen dort.
// Das Dorf steht in der Landschaft des Kita-Gartens (rennt/): ein Hauptweg nach -z, je zwei Bauplätze teilen sich einen Querweg (die Landschaft kennt höchstens sechs Wegstücke), leicht versetzt fürs Hochformat.
// Diese Datei baut Gebäude, Bewohner, Kamera und Bedienung. Licht und Zeichnen übernimmt der Abschnitt „Fröbeldorf“ in lauf.js.
// Gespeichert wird in konto.dorf = { h: { garten: 1, … }, tag: "JJJJ-MM-TT" } (Stufen je Gebäude, Tag des letzten Geschenks).

import { rutschauto, wagenStand } from "./lauf-rutschauto.js?v=2";
import { mehr, SPIELE } from "./lauf-dorf-mehr.js?v=3";   // Aufgaben, kleine Spiele, eigenes Haus
export const STUFEN = 3, BONUS = 2;                    // Prozent mehr Sterne je Runde und Gebäudestufe
export const GEBAEUDE = [
  { id: "garten", aktion: "Gießen", bunt: ["#7fd4ff", "#bff0ff", "#ffffff"], name: "Garten", x: -6.3, z: 0, ry: 0.7, h: 2.6, preise: [150, 600, 2500], texte: ["Zwei Hochbeete mit Möhren, Salat und Tulpen.", "Dazu ein Gewächshaus und Sonnenblumen.", "Dazu ein Brunnen und ein Apfelbaum."] },
  { id: "spielplatz", aktion: "Anschubsen", bunt: ["#ffd24a", "#ff6a8c", "#6fd3c4"], name: "Spielplatz", x: 6.3, z: -4.6, ry: -0.7, h: 3.4, preise: [300, 1200, 5000], texte: ["Schaukel und Sandkasten. Deine Figuren schaukeln wirklich.", "Dazu ein Turm mit Rutsche.", "Dazu ein Karussell, das sich dreht."] },
  { id: "teich", aktion: "Enten füttern", bunt: ["#ffe08a", "#fff1d6", "#ffc45a"], name: "Ententeich", x: -6.3, z: -13, ry: 0.7, h: 2.6, preise: [400, 1500, 6000], texte: ["Ein Teich mit Schilf und einer Entenfamilie.", "Dazu ein Steg und ein Ruderboot.", "Dazu eine Bogenbrücke mit Laternen und ein Entenhaus."] },
  { id: "cafe", aktion: "Törtchen für alle", bunt: ["#ffb3c4", "#fff1d6", "#e8506a"], name: "Törtchen-Café", x: 6.3, z: -17.6, ry: -0.7, h: 4.2, preise: [500, 2000, 8000], texte: ["Ein Stand mit frischen Törtchen.", "Ein richtiges Café mit Tisch im Freien.", "Ein zweites Stockwerk und ein Riesentörtchen auf dem Dach."] },
  { id: "werkstatt", aktion: "Farben werfen", bunt: ["#ee6a5c", "#ffbe45", "#7cc35a", "#35aaa2", "#8a6ad0"], name: "Malwerkstatt", x: -6.3, z: -26, ry: 0.7, h: 4.0, preise: [650, 2500, 9000], texte: ["Ein Maltisch mit Farbtöpfen und zwei Staffeleien.", "Dazu ein Häuschen mit Farbklecksen.", "Riesige Buntstifte tragen einen Regenbogen."] },
  { id: "baumhaus", aktion: "Konfetti werfen", bunt: ["#ffd24a", "#a9d957", "#ff6a8c", "#8a6ad0"], name: "Baumhaus", x: 6.3, z: -30.6, ry: -0.7, h: 5.6, preise: [800, 3000, 12000], texte: ["Ein großer Baum mit Leiter und Aussichtsplattform.", "Oben kommt ein Häuschen dazu.", "Dazu ein zweiter Baum mit Hängebrücke."] },
  { id: "musik", aktion: "Konzert geben", bunt: ["#ffd24a", "#c9a8ff", "#ffffff"], name: "Musikpavillon", x: -6.3, z: -39, ry: 0.7, h: 4.6, preise: [1000, 3500, 13000], texte: ["Eine Bühne mit Schlagzeug und Xylofon.", "Dazu ein gestreiftes Dach auf Säulen.", "Dazu Klavier, Lichterketten und eine goldene Note."] },
  { id: "tiere", aktion: "Streicheln", bunt: ["#ff6a8c", "#ff9ab4", "#ffffff"], name: "Streichelhof", x: 6.3, z: -43.6, ry: -0.7, h: 3.4, preise: [1200, 4000, 14000], texte: ["Eine Weide mit zwei Schafen.", "Dazu ein roter Stall.", "Dazu ein Pony und Hühner."] },
  { id: "ballon", aktion: "Mitfliegen", bunt: ["#ff6a8c", "#ffd24a", "#ffffff"], name: "Heißluftballon", x: -6.3, z: -52, ry: 0.7, h: 6.6, preise: [1500, 5000, 16000], texte: ["Ein Startplatz mit Korb und Windrädern.", "Der Ballon ist aufgeblasen, eine Figur steigt ein.", "Ein größerer Ballon mit Sternen, ein zweiter fliegt daneben."] },
  { id: "sternwarte", aktion: "Sternschnuppen rufen", bunt: ["#ffe08a", "#ffffff", "#9fb4ff"], name: "Sternwarte", x: 6.3, z: -56.6, ry: -0.7, h: 5.4, preise: [2000, 7000, 20000], texte: ["Ein großes Fernrohr unter freiem Himmel.", "Dazu ein Turm mit drehbarer Kuppel.", "Der Turm wird höher, Planeten kreisen um die Kuppel."] },
];
const REIHE = 13, QUERWEGE = [0, 1, 2, 3, 4].map((i) => -2.3 - i * REIHE), ENDE = -4 * REIHE - 4.6;   // je Querweg ein Bauplatz links und einer rechts
// Herzen gibt es für erfüllte Wünsche der Bewohner. Mit ihnen wächst das Dorf von selbst, danach gibt es alle fünf Herzen Sterne.
export const WACHSEN = [
  { ab: 1, text: "Blumenkübel am Weg" }, { ab: 3, text: "Laternen, die abends leuchten" }, { ab: 6, text: "Wimpelketten über dem Weg" }, { ab: 10, text: "Eine goldene Fröbelinchen-Statue" },
  { ab: 15, text: "Ein Bänderbaum, der sich dreht" }, { ab: 21, text: "Ein Regenbogen über dem Tal" }, { ab: 28, text: "Jeden Abend Feuerwerk" },
];
// Was Bewohner an einem Gebäude tun: Stufe ab, Platz im Bauplatz (vorn ist +z), Blickrichtung, Tätigkeit (Haltung in haltung(), Gerät in DINGE)
const TATEN = {
  garten: [{ ab: 1, x: -1.2, z: 3.35, ry: -.7, art: "giessen" }, { ab: 1, x: 2.75, z: .75, ry: PI2(1), art: "ernten" }],
  spielplatz: [{ ab: 1, x: 1.75, z: 3.15, ry: .6, art: "buddeln" }, { ab: 1, x: 3.2, z: 1.65, ry: PI2(1), art: "buddeln" }],
  teich: [{ ab: 1, x: 1.6, z: 2.5, ry: .55, art: "futter" }, { ab: 1, x: -1.5, z: 2.7, ry: -.5, art: "futter" }],
  cafe: [{ ab: 1, x: .3, z: 3.5, ry: 2.6, art: "essen" }, { ab: 2, x: -1.2, z: 3.6, ry: -2.5, art: "essen" }],
  werkstatt: [{ ab: 1, bis: 1, x: 1.4, z: 1.7, ry: -.2, art: "malen" }, { ab: 2, x: 1.4, z: 2.95, ry: -.2, art: "malen" }, { ab: 2, x: -1.75, z: 2.6, ry: .5, art: "malen" }],
  baumhaus: [{ ab: 1, x: .6, z: 3.3, ry: 0, art: "winken" }],
  musik: [{ ab: 1, x: -1.0, z: 3.5, ry: -2.5, art: "tanzen" }, { ab: 1, x: 1.0, z: 3.6, ry: 2.5, art: "tanzen" }, { ab: 2, x: 0, z: 4.3, ry: 3.14, art: "tanzen" }],
  tiere: [{ ab: 1, bis: 1, x: -1.4, z: 2.5, ry: -.6, art: "streicheln" }, { ab: 2, x: -1.4, z: 3.0, ry: -.6, art: "streicheln" }, { ab: 2, x: 1.4, z: 3.0, ry: .6, art: "futter" }],
  ballon: [{ ab: 1, x: 1.7, z: 2.9, ry: .3, art: "winken" }],
  sternwarte: [{ ab: 1, bis: 1, x: -.35, z: 1.25, ry: -.3, art: "gucken" }, { ab: 2, x: 1.35, z: 2.55, ry: 0, art: "gucken" }],
};
function PI2(n) { return n * Math.PI / 2; }
const LETZTE = WACHSEN[WACHSEN.length - 1].ab, WEITER = 5, HERZLOHN = 150;
export const stufen = (konto) => { const h = (konto.dorf && konto.dorf.h) || {}; return GEBAEUDE.reduce((n, g) => n + Math.max(0, Math.min(STUFEN, h[g.id] | 0)), 0); };

export function dorf(K) {
  const { THREE: T, W, LK, szene, rahmen, huelle, konto, handy, ton } = K, F = Object.create(W.sonder), { rbox, busch, matrix, M } = F;
  const { sin, cos, PI, min, max, hypot, abs, random } = Math, zahl = (n) => Math.floor(n).toLocaleString("de-DE");
  if (!konto.dorf || typeof konto.dorf !== "object") konto.dorf = { h: {} };
  konto.dorf.h ||= {};
  const D = konto.dorf; D.e ||= {};
  const erst = () => stufen(konto) === 0, preisVon = (g) => (erst() && g.id === "garten" ? 0 : g.preise[stufe(g)]);   // das erste Gebäude ist geschenkt
  D.herz = Math.max(0, D.herz | 0);   // e: wann ein Gebäude zuletzt geleert wurde, herz: Zahl der Herzen, w: laufender Wunsch { id, von, ok }
  let X = null;                                          // zweiter Teil aus lauf-dorf-mehr.js, entsteht ganz unten
  const stufe = (g) => max(0, min(STUFEN, konto.dorf.h[g.id] | 0));
  const boden = (z) => LK.wegHoehe(z);

  // ---------- Bauteile ----------
  const HOLZ = "#a8683f", HOLZ2 = "#d99a62", CREME = "#fff1d6", KORALLE = "#ee6a5c", GOLD = "#ffbe45", TUERKIS = "#35aaa2", LILA = "#8a6ad0", STEIN = "#c9b8b4", GRUEN = "#3f9a55", HELL = "#a9d957";
  // ---------- Feinheiten: jede Form gibt es nah (0), ab 11,5 m (1), ab 26 m (2) und als Schattenwerfer (3) ----------
  // Bau merkt sich seine Formen und setzt sie bei Bedarf gröber neu zusammen. Umriss und Farbe bleiben, es wird nichts zusammengezogen, darum gibt es keine Löcher.
  const merke = (g, form) => { const p = g.attributes.position.array; g.userData.form = { ...form, probe: [p[0], p[1], p[2]] }; return g; };
  const formVon = (g) => { const f = g.userData.form, p = g.attributes.position.array; return f && f.probe.every((v, i) => p[i] === v) ? f : null; };   // nach .rotateX() und Ähnlichem gilt die Notiz nicht mehr
  // Quader mit einfach abgeschrägten Kanten: 44 Dreiecke statt 108, die Normalen der Flächen lassen die Schräge rund wirken
  const kantenListe = (() => {
    const ix = [], e = (c, a) => c * 3 + a, dazu = (...v) => ix.push(v);
    for (let a = 0; a < 3; a++) { const u = 1 << (a + 1) % 3, w = 1 << (a + 2) % 3, q = 1 << a, A = (a + 1) % 3, B = (a + 2) % 3;
      for (const c of [0, q]) { dazu(e(c, a), e(c | u, a), e(c | u | w, a)); dazu(e(c, a), e(c | u | w, a), e(c | w, a)); }
      for (const c of [0, u, w, u | w]) { dazu(e(c, A), e(c | q, A), e(c | q, B)); dazu(e(c, A), e(c | q, B), e(c, B)); } }
    for (let c = 0; c < 8; c++) dazu(e(c, 0), e(c, 1), e(c, 2)); return ix;
  })(); let kantenIx = null;
  function kante(b, h, t, r) {
    r = min(r, b / 2 - 1e-4, h / 2 - 1e-4, t / 2 - 1e-4); const H = [b / 2, h / 2, t / 2], pos = [], nor = [];
    for (let c = 0; c < 8; c++) for (let a = 0; a < 3; a++) for (let k = 0; k < 3; k++) { const v = c >> k & 1 ? 1 : -1; pos.push(v * (k === a ? H[k] : H[k] - r)); nor.push(k === a ? v : 0); }
    kantenIx ||= kantenListe.flatMap(([i, j, k]) => { const P = (n, d) => pos[n * 3 + d], u = [0, 1, 2].map((d) => P(j, d) - P(i, d)), v = [0, 1, 2].map((d) => P(k, d) - P(i, d)); return (u[1] * v[2] - u[2] * v[1]) * P(i, 0) + (u[2] * v[0] - u[0] * v[2]) * P(i, 1) + (u[0] * v[1] - u[1] * v[0]) * P(i, 2) > 0 ? [i, j, k] : [i, k, j]; });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(kantenIx); return g;
  }
  // Hauswände und Böden: dieselbe Form mit unterteilten Flächen (rund alle 55 cm), sonst hätte die Verschattung nur die vier Ecken zum Einfärben
  const istWand = (b, h, t) => h > 1 && max(b, t) > 1.4 && min(b, t) > 1, istFlaeche = (b, h, t) => h < .6 && min(b, t) > 1.9 && max(b, t) > 2.6, felder = (l) => max(1, Math.round(l / .55));
  function geteilt(b, h, t, r) {
    const g = kante(b, h, t, r), pos = [...g.attributes.position.array], nor = [...g.attributes.normal.array], ix = kantenIx.filter((_, i) => i >= 108 || i % 36 >= 12), H = [b / 2, h / 2, t / 2], hoch = istWand(b, h, t);
    for (let a = 0; a < 3; a++) for (const v of [-1, 1]) {
      const A = (a + 1) % 3, B = (a + 2) % 3, la = H[A] - r + .001, lb = H[B] - r + .001, eins = a === 1 && (hoch || v < 0), teile = (k, l) => eins || k === 1 && !hoch ? 1 : felder(2 * l), n = teile(A, la), m = teile(B, lb), o = pos.length / 3;   // der Millimeter Überstand schließt die Naht zur Schräge
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const p = [0, 0, 0]; p[a] = v * H[a]; p[A] = la * (2 * i / n - 1); p[B] = lb * (2 * j / m - 1); pos.push(...p); for (let k = 0; k < 3; k++) nor.push(k === a ? v : 0); }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const k = o + i * (m + 1) + j, q = k + m + 1; v > 0 ? ix.push(k, q, q + 1, k, q + 1, k + 1) : ix.push(k, q + 1, q, k, k + 1, q + 1); }
    }
    const f = new T.BufferGeometry(); f.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); f.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); f.setIndex(ix); return f;
  }
  // Aus einem regelmäßigen Punktgitter nur einige Zeilen und Spalten nehmen (W Punkte je Zeile), Dreiecke ohne Fläche entfallen
  function gitter(g, W_, zeilen, spalten, um) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, pos = [], nor = [], ix = [], n = spalten.length;
    for (const z of zeilen) for (const q of spalten) { const i = (z * W_ + q) * 3; pos.push(P[i], P[i + 1], P[i + 2]); const j = abs(N[i]) + abs(N[i + 1]) + abs(N[i + 2]) > .1 ? i : (z * W_ + (q ? q - 1 : q + 1)) * 3; nor.push(N[j], N[j + 1], N[j + 2]); }   // am Pol fehlt manchen Punkten die Richtung
    const gleich = (a, b) => abs(pos[a * 3] - pos[b * 3]) + abs(pos[a * 3 + 1] - pos[b * 3 + 1]) + abs(pos[a * 3 + 2] - pos[b * 3 + 2]) < 1e-6, dazu = (a, b, c) => { if (!gleich(a, b) && !gleich(b, c) && !gleich(a, c)) um ? ix.push(a, c, b) : ix.push(a, b, c); };
    for (let z = 0; z < zeilen.length - 1; z++) for (let q = 0; q < n - 1; q++) { const a = z * n + q, b = a + n; dazu(a, b, a + 1); dazu(b, b + 1, a + 1); }
    const f = new T.BufferGeometry(); f.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); f.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); f.setIndex(ix); f.userData.art = g.userData.art; return f;
  }
  const teilen = (n, ziel) => { const m = max(1, min(n, Math.round(ziel))); return Array.from({ length: m + 1 }, (_, i) => Math.round(i * n / m)); };
  // s Feinheit, mass Ausdehnung der fertigen Form [größte, mittlere] in Metern; null = weglassen
  function feinheit(g, s, mass, haus) {
    const q = g.parameters || {}, f = formVon(g); if (s === 2 && mass[0] < .07 || s === 3 && (mass[0] < .16 || mass[1] < .05)) return null;
    if (f && f.kiste) { const [b, h, t, r] = f.kiste; if (haus && s < 3 && (istWand(b, h, t) || istFlaeche(b, h, t))) return geteilt(b, h, t, r); if (!s) return r <= .045 ? kante(b, h, t, r) : g; return s === 1 && min(b, h, t) > .2 ? kante(b, h, t, r) : new T.BoxGeometry(b, h, t); }
    if (haus && s < 3 && !f && g.type === "BoxGeometry" && istFlaeche(q.width, q.height, q.depth) && g.attributes.position.array[0] === Math.fround(q.width / 2) && g.attributes.position.array[2] === Math.fround(q.depth / 2)) return new T.BoxGeometry(q.width, q.height, q.depth, felder(q.width), 1, felder(q.depth));
    if (f && f.stern && s) { const [r, i, t] = f.stern; return sternEinfach(r, i, t, s === 1); }
    if (g.type === "LatheGeometry" && q.points.length === 10) return gitter(g, 10, teilen(q.segments, s ? s < 2 ? max(8, q.segments * .7) : mass[1] > 1 ? 9 : 6 : 99), s < 2 || s === 2 && mass[1] > .35 ? (s || g.userData.rand <= .045 ? [0, 1, 4, 5, 8, 9] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) : [0, 4, 5, 9]);
    if (g.type === "SphereGeometry") { const n = max(3, q.widthSegments), m = max(2, q.heightSegments), gross = mass[1] > .9, [a, b] = !s ? [99, 99] : s === 1 ? (gross ? [n * .8, m] : mass[1] < .23 ? [min(n, 6), min(m, 4)] : [min(n, 8), min(m, 6)]) : gross && s === 2 ? [min(n, 9), min(m, 7)] : mass[1] < .25 ? [min(n, 4), min(m, 3)] : [min(n, 6), min(m, 4)]; return gitter(g, n + 1, teilen(m, b), teilen(n, a)); }
    if (g.type === "TorusGeometry" && s) return gitter(g, q.tubularSegments + 1, teilen(q.radialSegments, s < 2 || s === 2 && mass[0] > 1.5 ? 4 : 3), teilen(q.tubularSegments, mass[0] > 1.5 && s === 1 ? 99 : max(6, q.tubularSegments / 2)), true);
    if (g.type === "TubeGeometry" && s) return gitter(g, q.radialSegments + 1, teilen(q.tubularSegments, max(4, q.tubularSegments * (s < 2 ? .6 : .4))), teilen(q.radialSegments, 3));
    if (g.type === "CylinderGeometry" && s && q.heightSegments === 1 && q.radialSegments > 4 && mass[1] < .3 && !q.openEnded) return gitter(g, q.radialSegments + 1, [0, 1], teilen(q.radialSegments, s < 2 ? 5 : 3));
    return g;
  }
  function sternEinfach(r, innen, tief, rund) {            // rund: gekappte Spitzen und eine Schräge statt der vollen Rundung
    const s = new T.Shape(), pk = []; for (let i = 0; i < 10; i++) { const w = i / 5 * PI + PI / 2, q = i % 2 ? r * innen : r; if (rund && i % 2 === 0) for (const d of [-.1, .1]) pk.push([w + d, q * .82]); else pk.push([w, q * (rund ? .95 : 1)]); } pk.forEach(([w, q], i) => s[i ? "lineTo" : "moveTo"](cos(w) * q, sin(w) * q));
    return new T.ExtrudeGeometry(s, rund ? { depth: tief * .4, bevelEnabled: true, bevelThickness: tief * .3, bevelSize: r * .12, bevelSegments: 1 } : { depth: tief, bevelEnabled: false }).translate(0, 0, rund ? -tief * .2 : -tief / 2);
  }
  class Bau extends W.sonder.Bau {
    constructor(haus = false) { super(); this.formen = []; this.haus = haus; }
    add(g, farbe, o = {}) {
      const a = this.p.length; super.add(feinheit(g, 0, [1, 1], this.haus), farbe, o); const u = [1e9, 1e9, 1e9], v = [-1e9, -1e9, -1e9]; for (let i = a; i < this.p.length; i++) { const k = i % 3, w = this.p[i]; if (w < u[k]) u[k] = w; if (w > v[k]) v[k] = w; }
      this.formen.push([g, farbe, o, v.map((w, k) => w - u[k]).sort((x, y) => y - x)]); return this;
    }
    stufe(s) { const b = new W.sonder.Bau(); for (const [g, farbe, o, mass] of this.formen) { const f = feinheit(g, s, mass, this.haus); if (f) b.add(f, farbe, o); } const k = b.geo(); if (this.ecken && s < 3) this.ecken.faerben(k); return k; }
    netz(...a) { const k = super.netz(...a); k.userData.bau = this; this.p = this.n = this.c = this.a = this.i = []; return k; }   // die Zahlen stehen jetzt im Netz
  }
  // ---------- Weiche Verschattung der Gebäude: beim Bauen gerechnet, richtungslos, für alle Feinheiten aus demselben Feld ----------
  // Die Schattenform wird in ein grobes Raster eingetragen (wie viel Fläche liegt in jeder Zelle). Jede Ecke tastet davor und schräg darüber ab,
  // wie eng es ist: unter Dächern, in Nischen und am Boden wird die Farbe satter, freie Flächen werden eine Spur heller.
  const OHNE_ECKEN = /[?&]ohnelicht=1/.test(location.search), Z = .25, NX = 36, NY = 28, NX2 = NX / 2, NY2 = NY / 2, RX = -NX * Z / 2, RY = -.25;
  function glatt3(a, nx, ny, nz) {                        // ein Durchgang 1-2-1 je Achse, am Rand bleibt es offen
    for (const [st, n, u, nu, v, nv] of [[1, nx, nx, ny, nx * ny, nz], [nx, ny, 1, nx, nx * ny, nz], [nx * ny, nz, 1, nx, nx, ny]]) if (n > 1)
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { let k = i * u + j * v, vor = 0, w = a[k]; for (let q = 0; q < n; q++, k += st) { const nach = q < n - 1 ? a[k + st] : 0; a[k] = (vor + 2 * w + nach) * .25; vor = w; w = nach; } }
  }
  function eckenFeld(geo) {
    const P = geo.attributes.position.array, ix = geo.index.array, A = new Float32Array(NX * NY * NX), G = new Float32Array(NX2 * NY2 * NX2), fuss = [];
    for (let i = 0; i < ix.length; i += 3) {               // Dreiecke gleichmäßig mit Punkten belegen, Zeilen entlang der längsten Kante
      let a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; const l2 = (p, q) => (P[p] - P[q]) ** 2 + (P[p + 1] - P[q + 1]) ** 2 + (P[p + 2] - P[q + 2]) ** 2, ab = l2(a, b), bc = l2(b, c), ca = l2(c, a);
      if (bc >= ab && bc >= ca) [a, b, c] = [b, c, a]; else if (ca > ab) [a, b, c] = [c, a, b];
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], L = hypot(ux, uy, uz); if (L < 1e-5) continue;
      const H = hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / L, m = max(1, Math.ceil(H / .2));
      for (let j = 0; j < m; j++) { const t = (j + .5) / m, n = max(1, Math.ceil(L * (1 - t) / .2)), w = L * (1 - t) * H / m / n;
        for (let k = 0; k < n; k++) { const u = (k + .5) / n * (1 - t), x = P[a] + ux * u + vx * t, y = P[a + 1] + uy * u + vy * t, z = P[a + 2] + uz * u + vz * t, X = Math.floor((x - RX) / Z), Y = Math.floor((y - RY) / Z), q = Math.floor((z - RX) / Z);
          if (y < 3) fuss.push(x, z, w * Math.exp(-max(0, y) / .9)); if (X >= 0 && Y >= 0 && q >= 0 && X < NX && Y < NY && q < NX) A[X + NX * (Y + NY * q)] += w / (Z * Z); } }
    }
    for (let q = 0, k = 0; q < NX; q++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++, k++) { const w = A[k]; if (!w) continue; A[k] = min(1, w); G[(x >> 1) + NX2 * ((y >> 1) + NY2 * (q >> 1))] += w * .25; }
    for (let k = 0; k < G.length; k++) G[k] = min(1, G[k]); glatt3(A, NX, NY, NX); glatt3(G, NX2, NY2, NX2);
    const lesen = (F_, nx, ny, z, x, y, q) => {            // zwischen acht Zellen mitteln
      x = (x - RX) / z - .5; y = (y - RY) / z - .5; q = (q - RX) / z - .5; const X = Math.floor(x), Y = Math.floor(y), Q = Math.floor(q); if (X < 0 || Y < 0 || Q < 0 || X > nx - 2 || Y > ny - 2 || Q > nx - 2) return 0; x -= X; y -= Y; q -= Q;
      const k = X + nx * (Y + ny * Q), o = nx, t = nx * ny, z0 = (F_[k] * (1 - x) + F_[k + 1] * x) * (1 - y) + (F_[k + o] * (1 - x) + F_[k + o + 1] * x) * y, z1 = (F_[k + t] * (1 - x) + F_[k + t + 1] * x) * (1 - y) + (F_[k + t + o] * (1 - x) + F_[k + t + o + 1] * x) * y; return z0 + (z1 - z0) * q;
    };
    return { fuss, faerben(g) {
      const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.color.array;
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i], y = max(0, p[i + 1]), z = p[i + 2], a = n[i], b = n[i + 1], d = n[i + 2], o = 1 - .6 * max(0, b), frei = (1 - .95 * max(0, lesen(A, NX, NY, Z, x + a * .5, y + b * .5, z + d * .5) - .16)) * (1 - .85 * o * max(0, lesen(A, NX, NY, Z, x + a * .45, y + b * .45 + .5, z + d * .45) - .1))
          * (1 - .8 * o * max(0, lesen(G, NX2, NY2, 2 * Z, x + a * .9, y + b * .9 + 1.1, z + d * .9) - .08)) * (1 - .6 * o * max(0, lesen(G, NX2, NY2, 2 * Z, x + a * 1.3, y + b * 1.3, z + d * 1.3) - .08)) * (1 - .5 * max(0, 1 - y / .8) * (1 - max(0, b)));
        const e = min(1, (1 - frei) * ECKEN.kraft), l = c[i] * .3 + c[i + 1] * .59 + c[i + 2] * .11, s = 1 + .35 * e, h = 1 + ECKEN.hell * (1 - e); for (let k = 0; k < 3; k++) c[i + k] = max(0, l + (c[i + k] - l) * s) * (1 + (ECKEN.ton[k] - 1) * e) * h;
      }
      g.attributes.color.needsUpdate = true;
    } };
  }
  const ECKEN = { kraft: 1.35, hell: .15, ton: [.46, .28, .38] };   // ton: worauf die Farbe in der engsten Ecke gedämpft wird (warmes Violett statt Grau)
  // Kontaktschatten am Boden: eine kleine Karte über das ganze Dorf, die der Bodenshader mitliest (rennt/welt.js)
  const FB = 96, FH = 304, FX = -12, FZ = 10; let eckenKarte = null, karteAlt = false;
  function fussKarte() {
    karteAlt = false; const a = new Float32Array(FB * FH); for (const p of plaetze) if (p.ecken) { const f = p.ecken.fuss, c = cos(p.g.ry), s = sin(p.g.ry); for (let i = 0; i < f.length; i += 3) { const x = Math.floor((p.g.x + f[i] * c + f[i + 1] * s - FX) / Z), y = Math.floor((FZ - p.g.z + f[i] * s - f[i + 1] * c) / Z); if (x > 1 && y > 1 && x < FB - 2 && y < FH - 2) a[x + y * FB] += f[i + 2]; } }
    for (let k = 0; k < a.length; k++) a[k] = min(1, a[k] / (Z * Z)); for (let n = 0; n < 4; n++) glatt3(a, FB, FH, 1);
    eckenKarte ||= new T.DataTexture(new Uint8Array(FB * FH), FB, FH, T.RedFormat); eckenKarte.magFilter = eckenKarte.minFilter = T.LinearFilter; const d = eckenKarte.image.data; for (let k = 0; k < a.length; k++) d[k] = 255 * (1 - Math.exp(-1.9 * a[k])); eckenKarte.needsUpdate = true;
  }
  // Der feine Umriss wirft den Schatten nicht selbst, das übernimmt die gröbste Form auf Ebene 1 (nur Schattenkarte)
  function schattenGrob(gruppe) {
    const l = []; gruppe.traverse((m) => { if (m.isMesh && m.castShadow && m.userData.bau && dreiecke(m.geometry) > 120) l.push(m); });
    for (const m of l) { const g = m.userData.bau.grob || m.userData.bau.stufe(3); m.userData.bau.grob = null; m.castShadow = false; if (!g.index.count) continue; const k = new T.Mesh(g, schattenM); k.castShadow = true; k.name = "schatten"; k.layers.set(1); m.add(k); }
  }
  // Dünnes bekommt einfache Formen: aus der Dorfkamera sieht man dort keine runden Kanten, am Handy zählt jedes Dreieck
  const kiste = (b, h, t, r = .05) => min(b, h, t) < .13 ? new T.BoxGeometry(b, h, t) : merke(rbox(b, h, t, r, 1), { kiste: [b, h, t, r] });
  const rzyl = (r1, r2, h, rand = .02, n = 16) => { if (max(r1, r2) < .15) return new T.CylinderGeometry(r2, r1, h, min(n, 7), 1); const g = W.sonder.rzyl(r1, r2, h, rand, min(n, 16)); g.userData.rand = rand; return g; };
  const sternForm = (r, innen = .5, tief = .1) => merke(W.sonder.sternForm(r, innen, tief), { stern: [r, innen, tief] }); Object.assign(F, { Bau, sternForm });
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
    teich(b, l, n) {
      const teile = [], sitze = [];
      b.add(rzyl(2.35, 2.35, .14, .05, 16), "#dcb27c", { y: .03, oben: "#f0d09a", art: 5, ao: 0 }).add(rzyl(2.05, 2.05, .06, .02, 16), "#3fa9cf", { y: .12, oben: "#86dcec", ao: 0 });
      for (let i = 0; i < 15; i++) { const w = i / 15 * 2 * PI; if (n > 1 && abs(w - PI / 2) < .3) continue; b.add(busch(.26 + (i * 7 % 4) * .035, i, 1, .25), STEIN, { x: cos(w) * 2.18, y: .14, z: sin(w) * 2.18, sy: .6, oben: "#f3e6de", art: 5 }); }
      for (const [w, r, k] of [[2.5, 1.85, 4], [3.9, 1.9, 5], [5.6, 1.85, 4]]) for (let i = 0; i < k; i++) { const x = cos(w) * r + (i % 2) * .22 - .1, z = sin(w) * r + i * .1 - .2, h = .9 + (i * 5 % 3) * .22; b.add(rzyl(.02, .03, h, .01, 5), GRUEN, { x, y: h / 2 + .1, z, rz: (i - 1.5) * .07, oben: HELL }).add(rzyl(.065, .065, .3, .02, 6), "#7a4326", { x: x - (i - 1.5) * .06, y: h + .12, z }); }
      for (const [x, z, s] of [[-1.0, .75, 1], [-.55, 1.15, .7], [1.2, .3, .85]]) { b.add(rzyl(.3 * s, .3 * s, .03, .01, 11), GRUEN, { x, y: .17, z, oben: HELL, ao: 0 }); b.add(kugel(.1 * s, 8, 6), "#ff9ab4", { x, y: .23, z, ao: .1, oben: CREME }); }
      const enten = new Bau(); for (const [w, r, s] of [[0, 1.15, 1], [.62, 1.2, .6], [1.05, 1.22, .55]]) {
        const m = matrix(cos(w) * r, .13, -sin(w) * r, w + PI), f = s === 1 ? CREME : GOLD; enten.add(kugel(.27 * s, 12, 8), f, { in: m, y: .12 * s, sz: 1.4, sy: .8, oben: "#ffffff", ao: .15 }).add(kugel(.16 * s, 10, 8), f, { in: m, y: .44 * s, z: .28 * s, ao: 0 }).add(kugel(.075 * s, 7, 5), "#ff8a3c", { in: m, y: .41 * s, z: .45 * s, sz: 1.4, sy: .6, ao: 0 }).add(new T.ConeGeometry(.12 * s, .26 * s, 6), f, { in: m, y: .24 * s, z: -.38 * s, rx: -.9, ao: 0 });
        for (const u of [-1, 1]) enten.add(kugel(.025 * s, 6, 4), "#2a2448", { in: m, x: u * .09 * s, y: .49 * s, z: .4 * s, ao: 0 }); }
      const ge = new T.Group().add(enten.netz(M.matt)); teile.push({ g: ge, schritt: (t) => { ge.rotation.y = t * .22; ge.position.y = sin(t * 2) * .015; } });
      if (n > 1) {                                        // Steg und Ruderboot
        for (let i = 0; i < 7; i++) b.add(kiste(1.05, .09, .3, .02), i % 2 ? HOLZ2 : "#c98852", { x: .1, y: .42, z: 2.75 - i * .33, art: 2, ao: 0 }); for (const u of [-1, 1]) for (const z of [2.5, 1.5, .8]) b.add(rzyl(.075, .075, 1.0, .03, 7), HOLZ, { x: .1 + u * .52, y: .35, z, oben: HOLZ2, art: 2 });
        const m = matrix(1.25, .36, 1.05, .25); b.add(new T.SphereGeometry(.5, 12, 6, 0, 2 * PI, PI / 2, PI / 2), KORALLE, { in: m, sz: 1.75, sy: .72, oben: "#ff9a80", ao: .1 }).add(rzyl(.46, .46, .03, .01, 14), "#b9784a", { in: m, sz: 1.72, y: -.05, ao: 0, art: 2 }).add(new T.TorusGeometry(.49, .045, 6, 18).rotateX(PI / 2), CREME, { in: m, sz: 1.74, ao: 0 }).add(kiste(.86, .06, .24, .02), HOLZ2, { in: m, y: .02, ao: 0, art: 2 });
        stange(b, [.35, .25, .1], [1.55, .55, .7], .03, HOLZ2, { in: matrix(.6, .15, .5) }); sitze.push({ x: .1, y: .46, z: .85, ry: PI });
      }
      if (n > 2) {                                        // Bogenbrücke mit Lampions und Entenhaus
        const by = (t) => .3 + sin(t * PI) * .85; for (let i = 0; i < 13; i++) { const t = (i + .5) / 13; b.add(kiste(.42, .09, 1.0, .02), i % 2 ? KORALLE : "#d9554f", { x: -2.6 + t * 5.2, y: by(t), z: -1.2, rz: cos(t * PI) * .48, art: 2, ao: 0 }); }
        for (const v of [-1.68, -.72]) { b.add(F.rohr(Array.from({ length: 9 }, (_, i) => [-2.6 + i * .65, by(i / 8) + .62, v]), .045, 20, 6), GOLD, { ao: 0 }); for (let i = 0; i < 9; i++) b.add(rzyl(.035, .035, .62, .01, 6), KORALLE, { x: -2.6 + i * .65, y: by(i / 8) + .31, z: v, ao: 0 }); }
        for (const x of [-2.6, 2.6]) { b.add(rzyl(.07, .08, 1.9, .03, 8), KORALLE, { x, y: .95, z: -.72 }); l.add(kugel(.2, 10, 8), "#ffd27a", { x, y: 2.02, z: -.72, sy: 1.15, ao: 0 }); b.add(kiste(.34, .07, .34, .02), HOLZ, { x, y: 2.27, z: -.72, ao: 0 }); }
        const h = matrix(-.75, .15, -.1, .3); b.add(rzyl(.55, .5, .12, .04, 12), HOLZ2, { in: h, art: 2 }).add(kiste(.62, .48, .55, .04), CREME, { in: h, y: .3, art: 2 }).add(rzyl(.15, .15, .05, .01, 12), "#5a3a34", { in: h, y: .3, z: .28, rx: PI / 2, ao: 0 }); for (const u of [-1, 1]) b.add(kiste(.5, .07, .74, .02), TUERKIS, { in: h, x: u * .18, y: .66, rz: -u * .7, ao: 0 });
      }
      return { teile, sitze };
    },
    werkstatt(b, l, n) {
      const teile = [], sitze = [], bunt = [KORALLE, GOLD, "#7cc35a", TUERKIS, LILA], vz = n > 1 ? 1.75 : .5;
      b.add(kiste(5.0, .12, 4.5, .05), "#e8c9a0", { y: .02, z: .1, oben: "#ffe9c8", art: 5, ao: 0 });
      for (let i = 0; i < 9; i++) b.add(rzyl(.2 + (i % 3) * .07, .2 + (i % 3) * .07, .02, .005, 10), bunt[i % 5], { x: -2.1 + (i * 1.7 % 4.2), y: .1, z: 1.0 + (i * 1.13 % 1.3), sz: .8, ao: 0 });   // Farbkleckse
      b.add(kiste(2.0, .1, .95, .03), HOLZ2, { x: -.7, y: .82, z: vz, art: 2, ao: 0, oben: "#f3c48c" }); for (const u of [-1, 1]) for (const v of [-1, 1]) b.add(kiste(.1, .8, .1, .02), HOLZ, { x: -.7 + u * .88, y: .42, z: vz + v * .36 });
      for (let i = 0; i < 5; i++) b.add(rzyl(.13, .13, .24, .03, 10), CREME, { x: -1.4 + i * .3, y: .99, z: vz - .22, ao: .1 }).add(rzyl(.11, .11, .03, .01, 10), bunt[i], { x: -1.4 + i * .3, y: 1.12, z: vz - .22, ao: 0 });
      b.add(kiste(.75, .02, .5, .01), "#ffffff", { x: -.75, y: .89, z: vz + .2, ry: .15, ao: 0 }); for (const [x, z, f] of [[-.9, .15, KORALLE], [-.7, .28, TUERKIS], [-.55, .14, GOLD]]) b.add(kugel(.08, 7, 5), f, { x, y: .9, z: vz + z, sy: .15, ao: 0 });
      hocker(b, -.7, vz + .95, LILA); sitze.push({ x: -.7, y: .5, z: vz + .95, ry: 0 });
      const staffelei = (x, z, ry, bild) => { const m = matrix(x, .08, z, ry); for (const u of [-1, 1]) stange(b, [u * .5, 0, .2], [u * .1, 2.0, 0], .045, HOLZ2, { in: m }); stange(b, [0, 0, -.6], [0, 1.8, 0], .045, HOLZ, { in: m }); b.add(kiste(1.1, .07, .16, .02), HOLZ, { in: m, y: .75, z: .2, ao: 0 }).add(kiste(1.15, 1.0, .07, .02), "#ffffff", { in: m, y: 1.3, z: .16, rx: -.12, ao: 0 });
        if (bild) { b.add(kiste(1.05, .3, .03), "#7cc35a", { in: m, y: .98, z: .25, rx: -.12, ao: 0 }).add(kugel(.17, 9, 6), GOLD, { in: m, x: .28, y: 1.58, z: .18, sz: .15, ao: 0 }).add(kiste(.32, .3, .03), KORALLE, { in: m, x: -.2, y: 1.24, z: .22, rx: -.12, ao: 0 }).add(new T.ConeGeometry(.27, .24, 4), LILA, { in: m, x: -.2, y: 1.5, z: .19, sz: .12, ao: 0 }); }
        else for (let i = 0; i < 5; i++) b.add(new T.TorusGeometry(.46 - i * .07, .036, 4, 12, PI), bunt[i], { in: m, y: 1.06, z: .23, sz: .4, ao: 0 }); };
      staffelei(1.55, vz + .1, -.35, true); staffelei(-2.05, vz - .55, .55, false);
      if (n > 1) {                                        // Häuschen mit Farbklecksen an der Wand
        const m = matrix(0, .06, -1.05); b.add(kiste(3.7, 2.1, 2.1, .07), "#8fd6cc", { in: m, y: 1.05, oben: "#d4f5ea", art: 4 }); for (const u of [-1, 1]) b.add(kiste(.18, 2.15, .18, .04), CREME, { in: m, x: u * 1.8, y: 1.05, z: 1.0, ao: .1 });
        tuer(b, -.95, .04, 1.04, .85, 1.55, KORALLE, { in: m }); fenster(b, l, .75, 1.2, 1.04, 1.15, .85, { in: m }); dach(b, 4.0, 2.6, 1.15, 2.1, GOLD, "#e59a35", "#d4f5ea", { in: m });
        [[-1.62, 1.6], [-.2, 1.85], [1.62, 1.75], [1.6, .5], [-.2, .45]].forEach(([x, y], i) => { for (const [a, c, r] of [[0, 0, .17], [.17, .08, .08], [-.13, -.13, .07], [.05, -.2, .06]]) b.add(kugel(r, 9, 6), bunt[i], { in: m, x: x + a, y: y + c, z: 1.06, sz: .2, ao: 0 }); });
      }
      if (n > 2) {                                        // Buntstifte tragen einen Regenbogen
        for (const [u, f] of [[-1, KORALLE], [1, TUERKIS]]) { const x = u * 2.75; b.add(new T.CylinderGeometry(.27, .27, 3.1, 6), f, { x, y: 1.6, z: .35, ao: .2, oben: f }).add(new T.CylinderGeometry(.1, .27, .5, 6), "#ffdcae", { x, y: 3.4, z: .35, ao: 0 }).add(new T.ConeGeometry(.1, .22, 6), f, { x, y: 3.76, z: .35, ao: 0 }).add(rzyl(.28, .28, .16, .02, 12), GOLD, { x, y: .2, z: .35, ao: 0 }); }
        for (let i = 0; i < 5; i++) b.add(new T.TorusGeometry(2.72 - i * .17, .09, 6, 26, PI), bunt[i], { y: 3.2, z: .35, sy: .82, ao: 0 });
        for (const u of [-1, 1]) for (const [a, c, r] of [[0, 0, .34], [.3, -.05, .25], [-.3, -.04, .27]]) b.add(kugel(r, 10, 8), "#ffffff", { x: u * 2.4 + a, y: 3.45 + c, z: .5, ao: .1 });
      }
      return { teile, sitze };
    },
    musik(b, l, n) {
      const teile = [], sitze = [], R = 2.35;
      b.add(rzyl(R + .2, R + .2, .22, .06, 16), STEIN, { y: .06, oben: "#efe0d6", art: 5 }).add(rzyl(R, R, .22, .05, 16), HOLZ, { y: .26, oben: HOLZ2, art: 2, ao: 0 }).add(kiste(1.5, .2, .5, .04), HOLZ2, { y: .12, z: R + .3, art: 2 });
      const Y = .37, trommel = (x, y, z, r, h, f, rx = 0) => { b.add(rzyl(r, r, h, .02, 14), f, { x, y, z, rx, ao: .1 }).add(rzyl(r * .93, r * .93, h + .03, .01, 14), CREME, { x, y, z, rx, ao: 0 }); for (const k of [-1, 1]) b.add(new T.TorusGeometry(r, .03, 5, 16).rotateX(PI / 2).translate(0, k * h * .46, 0), GOLD, { x, y, z, rx, ao: 0 }); };
      trommel(-.95, Y + .42, -.35, .42, .5, KORALLE, PI / 2); trommel(-1.5, Y + .62, .15, .25, .3, TUERKIS, .25); trommel(-.45, Y + .62, .2, .25, .3, LILA, .25); for (const x of [-1.5, -.45]) b.add(rzyl(.03, .04, .5, .01, 6), HOLZ, { x, y: Y + .24, z: .15 });
      for (const [x, z, h] of [[-1.75, -.55, 1.35], [-.2, -.6, 1.2]]) b.add(rzyl(.025, .03, h, .01, 6), "#8d86a8", { x, y: Y + h / 2, z }).add(new T.ConeGeometry(.33, .08, 14), GOLD, { x, y: Y + h, z, rx: .15, ao: 0 });
      hocker(b, -.95, -1.1, GOLD, { in: matrix(0, Y, 0) }); sitze.push({ x: -.95, y: Y + .5, z: -1.1, ry: PI, via: [[0, 2.6]] });
      const f7 = [KORALLE, "#ff9a4a", GOLD, "#7cc35a", TUERKIS, "#5a8ad8", LILA], m = matrix(1.0, Y, .75, -.3); for (let i = 0; i < 7; i++) b.add(kiste(.19, .06, .95 - i * .08, .01), f7[i], { in: m, x: -.72 + i * .24, y: .74, ao: 0 }); for (const v of [-1, 1]) b.add(kiste(1.75, .08, .07, .01), HOLZ, { in: m, y: .66, z: v * .26, ry: v * .09, ao: 0, art: 2 }); for (const u of [-1, 1]) for (const v of [-1, 1]) stange(b, [u * .8, 0, v * .36], [u * .7, .66, v * .24], .04, HOLZ, { in: m });
      if (n > 1) {                                        // Pavillondach auf sechs Säulen
        for (let i = 0; i < 6; i++) { const w = i * PI / 3 + PI / 6, x = cos(w) * (R - .15), z = sin(w) * (R - .15); b.add(rzyl(.1, .1, 2.6, .03, 9), CREME, { x, y: Y + 1.3, z, oben: "#ffffff" }).add(rzyl(.17, .17, .12, .03, 9), GOLD, { x, y: Y + 2.6, z, ao: 0 }).add(rzyl(.17, .17, .14, .03, 9), GOLD, { x, y: Y + .08, z, ao: 0 }); }
        for (let i = 0; i < 12; i++) b.add(new T.ConeGeometry(R + .45, 1.35, 1, 1, true, i * PI / 6, PI / 6), i % 2 ? CREME : LILA, { y: Y + 3.35, art: 3, ao: .1 }); b.add(new T.TorusGeometry(R + .4, .09, 6, 24).rotateX(PI / 2), GOLD, { y: Y + 2.7, ao: 0 }).add(new T.CylinderGeometry(R + .35, R + .35, .04, 20), "#e8d6f5", { y: Y + 2.68, ao: 0 });
        if (n < 3) b.add(kugel(.2, 10, 8), GOLD, { y: Y + 4.1, ao: 0 });
      }
      if (n > 2) {                                        // Klavier, Lichterketten und eine goldene Note, die sich dreht
        const k = matrix(.75, Y, -1.05, -.25); b.add(kiste(1.5, 1.15, .5, .05), "#d9554f", { in: k, y: .6, oben: "#ff8f7c", art: 2 }).add(kiste(1.5, .1, .4, .03), "#d9554f", { in: k, y: .68, z: .4, ao: 0 }).add(kiste(1.36, .05, .28, .01), "#ffffff", { in: k, y: .75, z: .43, ao: 0 }); for (let i = 0; i < 9; i++) if (i % 3 !== 2) b.add(kiste(.06, .05, .16, .01), "#2a2448", { in: k, x: -.6 + i * .15, y: .79, z: .37, ao: 0 }); b.add(kiste(.6, .4, .03, .01), CREME, { in: k, y: 1.38, z: .1, rx: -.2, ao: 0 });
        for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, e = a + PI / 3, q = R + .3; if (i % 2 === 0 || i === 1) kette(b, l, [cos(a) * q, Y + 2.62, sin(a) * q], [cos(e) * q, Y + 2.62, sin(e) * q], 6, .32); }
        const s = new Bau(); s.add(kugel(.3, 11, 8), GOLD, { x: -.36, sx: 1.25, rz: .3, oben: "#ffe08a", ao: 0 }).add(kugel(.3, 11, 8), GOLD, { x: .56, y: .16, sx: 1.25, rz: .3, oben: "#ffe08a", ao: 0 }).add(kiste(.11, 1.3, .13, .03), GOLD, { x: -.08, y: .62, ao: 0 }).add(kiste(.11, 1.3, .13, .03), GOLD, { x: .84, y: .8, ao: 0 }).add(kiste(1.05, .26, .14, .03), GOLD, { x: .38, y: 1.32, rz: .19, ao: 0 });
        const g = new T.Group().add(s.netz(M.matt)); g.position.y = Y + 4.35; teile.push({ g, schritt: (t) => { g.rotation.y = sin(t * .8) * .7; g.position.y = Y + 4.35 + sin(t * 1.6) * .07; } });
      }
      return { teile, sitze };
    },
    tiere(b, l, n) {
      const teile = [], vz = n > 1 ? .9 : 0, tief = n > 1 ? 1.6 : 2.0;
      b.add(kiste(5.2, .1, tief * 2 + .2, .04), "#b9cf6a", { y: .02, z: vz, oben: "#d9ea8c", art: 1, ao: 0 });
      const zaun = (x0, z0, x1, z1) => { const k = Math.round(hypot(x1 - x0, z1 - z0) / 1.0); for (let i = 0; i <= k; i++) { const t = i / k; b.add(kiste(.14, .95, .14, .03), CREME, { x: x0 + (x1 - x0) * t, y: .45, z: z0 + (z1 - z0) * t, oben: "#ffffff", ao: .25 }); } for (const y of [.36, .7]) b.add(kiste(hypot(x1 - x0, z1 - z0), .1, .06, .02), CREME, { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, ry: -Math.atan2(z1 - z0, x1 - x0), ao: 0 }); };
      const v = vz + tief, h = vz - tief; zaun(-2.6, v, -.6, v); zaun(.6, v, 2.6, v); zaun(-2.6, h, -2.6, v); zaun(2.6, h, 2.6, v); if (n < 2) zaun(-2.6, h, 2.6, h);
      for (const u of [-1, 1]) b.add(rzyl(.1, .1, 1.7, .03, 8), HOLZ, { x: u * .6, y: .8, z: v, art: 2 }); b.add(kiste(1.6, .4, .1, .03), HOLZ2, { y: 1.75, z: v, art: 2, ao: 0 }).add(sternForm(.13, .5, .05), GOLD, { y: 1.75, z: v + .07, ao: 0 });
      for (const [x, y, z, w] of [[-1.9, .3, h + .6, .2], [-1.15, .3, h + .5, -.15], [-1.55, .76, h + .55, .05]]) if (n < 2 || y < .5) b.add(rzyl(.32, .32, .62, .06, 12), "#e8b850", { x: n > 1 ? x - .25 : x, y, z: n > 1 ? z + 1.1 : z, rz: PI / 2, ry: w, oben: "#ffe08a", art: 1 });
      const schaf = (x, z, ry, f, s = 1, k = 0) => {      // Schaf aus Wollknäueln, senkt den Kopf zum Fressen
        const c = new Bau(), q = new Bau(); c.add(busch(.42, 2 + k, 2, .16), f, { y: .62, sz: 1.3, oben: "#ffffff", ao: .3 }); for (const [a, e] of [[-.2, -.3], [.2, -.3], [-.2, .3], [.2, .3]]) c.add(rzyl(.06, .06, .36, .02, 6), "#5a4a5e", { x: a, y: .2, z: e });
        q.add(kugel(.2, 11, 8), "#5a4a5e", { y: .02, z: .16, sz: 1.3, sy: 1.05, oben: "#7a6a80", ao: 0 }).add(busch(.19, 5 + k, 1, .2), f, { y: .16, z: .03, ao: 0, oben: "#ffffff" }); for (const u of [-1, 1]) q.add(kugel(.09, 7, 5), "#5a4a5e", { x: u * .22, y: .07, z: .08, sx: 1.5, sy: .6, rz: -u * .4, ao: 0 }).add(kugel(.045, 7, 5), "#ffffff", { x: u * .1, y: .08, z: .37, ao: 0 }).add(kugel(.025, 6, 4), "#2a2448", { x: u * .1, y: .08, z: .41, ao: 0 });
        const g = new T.Group(), kopf = new T.Group().add(q.netz(M.matt)); kopf.position.set(0, .82, .48); g.add(c.netz(M.matt), kopf); g.position.set(x, .06, z); g.rotation.y = ry; g.scale.setScalar(s); teile.push({ g, schritt: (t) => { const u = max(0, sin(t * .5 + k * 2.1)); kopf.rotation.x = u * 1.1; kopf.position.y = .82 - u * .34; } });
      };
      schaf(-.9, vz + .5, .7, "#f4e6da", 1, 0); schaf(1.15, vz + .1, -.6, "#e9d2c0", .82, 1);
      if (n > 1) {                                        // roter Stall
        const m = matrix(0, .05, -1.75); b.add(kiste(4.2, 2.0, 2.0, .06), "#d9574c", { in: m, y: 1.0, oben: "#f27f68", art: 2 }); for (const x of [-2.05, 2.05]) b.add(kiste(.16, 2.05, .16, .03), CREME, { in: m, x, y: 1.0, z: .98, ao: 0 });
        b.add(kiste(1.7, 1.6, .1), CREME, { in: m, y: .8, z: 1.0, ao: 0 }).add(kiste(1.5, 1.5, .12), "#5a3038", { in: m, y: .75, z: 1.02, ao: .2 }); for (const u of [-1, 1]) { const q = matrix(u * 1.3, 0, 1.12); q.premultiply(m); b.add(kiste(.78, 1.5, .07), "#e8695a", { in: q, y: .75, ao: 0 }); for (const r of [-1, 1]) b.add(kiste(.08, 1.55, .04), CREME, { in: q, y: .75, z: .05, rz: r * .45, ao: 0 }); }
        dach(b, 4.5, 2.6, 1.25, 2.0, "#7a5a8a", "#64487a", "#f27f68", { in: m }); b.add(rzyl(.3, .3, .08, .02, 14), CREME, { in: m, y: 2.5, z: 1.36, rx: PI / 2, ao: 0 }); l.add(rzyl(.22, .22, .08, .01, 14), "#ffd98c", { in: m, y: 2.5, z: 1.4, rx: PI / 2, ao: 0 });
      }
      if (n > 2) {                                        // Pony, Hühner und Wassertrog
        const c = new Bau(), f = "#c98a56", mh = "#fff1d6"; c.add(kugel(.42, 12, 8), f, { y: .92, sz: 1.5, oben: "#e8b27c", ao: .2 }); for (const [a, e] of [[-.2, -.38], [.2, -.38], [-.2, .38], [.2, .38]]) c.add(rzyl(.08, .1, .62, .02, 7), f, { x: a, y: .4, z: e }).add(rzyl(.1, .09, .14, .02, 7), mh, { x: a, y: .1, z: e, ao: 0 });
        stange(c, [0, 1.05, .42], [0, 1.62, .78], .22, f, { r2: .17, art: 0, n: 10 }); c.add(kugel(.23, 11, 8), f, { y: 1.7, z: .92, sz: 1.35, rx: .45, oben: "#e8b27c", ao: 0 }).add(kugel(.16, 10, 7), "#ffe0c0", { y: 1.58, z: 1.16, ao: 0 }); for (let i = 0; i < 5; i++) c.add(kugel(.14, 8, 6), mh, { y: 1.95 - i * .17, z: .74 - i * .11, ao: 0 }); for (const u of [-1, 1]) c.add(new T.ConeGeometry(.07, .2, 6), f, { x: u * .13, y: 1.98, z: .8, ao: 0 }).add(kugel(.045, 7, 5), "#2a2448", { x: u * .2, y: 1.75, z: 1.02, ao: 0 });
        c.add(kiste(.7, .08, .6, .03), KORALLE, { y: 1.33, ao: 0, art: 3 }).add(kugel(.17, 8, 6), mh, { y: .85, z: -.72, sy: 2.1, sz: .8, rx: .25, ao: .2 }); const g = new T.Group().add(c.netz(M.matt)); g.position.set(.15, .06, vz - .35); g.rotation.y = -.5; teile.push({ g, schritt: (t) => { g.rotation.y = -.5 + sin(t * .4) * .18; g.position.y = .06 + abs(sin(t * 1.1)) * .02; } });
        b.add(kiste(1.2, .34, .5, .05), HOLZ, { x: 1.75, y: .22, z: v - .5, oben: HOLZ2, art: 2 }).add(kiste(1.02, .04, .34, .01), "#5fc4de", { x: 1.75, y: .39, z: v - .5, oben: "#a5ecf5", ao: 0 });
        for (const [x, z, ry, fa] of [[-2.0, v - .5, .5, "#ffffff"], [-1.5, v - .85, -.8, "#e8a45a"]]) { const m = matrix(x, .06, z, ry); b.add(kugel(.2, 9, 7), fa, { in: m, y: .26, sz: 1.2, ao: .2 }).add(kugel(.13, 9, 7), fa, { in: m, y: .52, z: .15, ao: 0 }).add(new T.ConeGeometry(.045, .12, 5), "#ff8a3c", { in: m, y: .51, z: .31, rx: PI / 2, ao: 0 }).add(kugel(.06, 6, 4), "#e23a48", { in: m, y: .66, z: .15, sz: 1.5, ao: 0 }).add(new T.ConeGeometry(.12, .28, 6), fa, { in: m, y: .42, z: -.24, rx: -.7, ao: 0 }); }
      }
      return { teile, sitze: [] };
    },
    ballon(b, l, n) {
      const teile = [];
      b.add(rzyl(2.3, 2.3, .2, .06, 16), HOLZ, { y: .06, oben: HOLZ2, art: 2 }).add(new T.TorusGeometry(1.75, .06, 5, 26).rotateX(PI / 2), CREME, { y: .17, sy: .3, ao: 0 });
      const ky = n > 1 ? .75 : .17; if (n > 1) { b.add(rzyl(.85, .85, .5, .05, 14), STEIN, { y: .4, oben: "#efe0d6", art: 5 }); for (const [i, z] of [1.45, 1.1].entries()) b.add(kiste(1.0, .2 + i * .2, .36, .03), HOLZ2, { y: .25 + i * .1, z, art: 2, oben: "#f3c48c" }); }
      b.add(kiste(1.35, .85, 1.35, .08), "#c98852", { y: ky + .44, oben: "#e9b478", art: 2, ao: .2 }); for (let i = 0; i < 4; i++) b.add(kiste(1.39, .04, 1.39, .01), HOLZ, { y: ky + .16 + i * .2, ao: 0 }); for (const u of [-1, 1]) b.add(kiste(1.5, .13, .15, .04), KORALLE, { y: ky + .9, z: u * .67, ao: 0 }).add(kiste(.15, .13, 1.5, .04), KORALLE, { x: u * .67, y: ky + .9, ao: 0 }); b.add(kiste(1.15, .03, 1.15), "#7a4a34", { y: ky + .88, ao: 0 });
      for (const [x, z] of [[-.72, .3], [.72, .3], [-.72, -.3], [.72, -.3]]) b.add(kugel(.15, 8, 6), "#e9cf9a", { x, y: ky + .5, z, sy: 1.3, ao: .1 });
      const rad = (x, z, h, s, k) => { b.add(rzyl(.04, .05, h, .02, 7), CREME, { x, y: h / 2, z }); const c = new Bau(); for (let i = 0; i < 6; i++) { const w = i * PI / 3; c.add(kugel(.2 * s, 8, 6), [KORALLE, GOLD, TUERKIS][i % 3], { x: cos(w) * .27 * s, y: sin(w) * .27 * s, rz: w, sy: .55, sz: .25, ao: 0 }); } c.add(kugel(.1 * s, 8, 6), CREME, { z: .05, ao: 0 }); const g = new T.Group().add(c.netz(M.matt)); g.position.set(x, h, z + .1); teile.push({ g, schritt: (t) => { g.rotation.z = -t * (1.6 + k * .5); } }); };
      rad(-1.85, 1.0, 1.7, 1.25, 0); if (n < 2) rad(1.8, .6, 1.35, 1, 1);
      if (n < 2) { for (let i = 0; i < 5; i++) b.add(kugel(.3 + (i % 2) * .06, 9, 6), [KORALLE, CREME, GOLD, CREME, TUERKIS][i], { x: .9 + (i % 3) * .3, y: .3, z: -1.35 + (i % 2) * .3, sy: .55, art: 3, ao: .2 }); }   // die Hülle liegt noch zusammengelegt da
      else {
        const huelleB = (B, r, y, f1, f2, a = 14) => { for (let i = 0; i < a; i++) { const g = new T.SphereGeometry(r, 1, 9, i * 2 * PI / a, 2 * PI / a, 0, PI * .8), P = g.attributes.position; for (let k = 0; k < P.count; k++) if (P.getY(k) < 0) { const q = -P.getY(k) / r; P.setY(k, P.getY(k) * 1.22); P.setX(k, P.getX(k) * (1 - q * q * .22)); P.setZ(k, P.getZ(k) * (1 - q * q * .22)); } g.computeVertexNormals(); B.add(g, i % 2 ? f2 : f1, { y, art: 3, ao: .15 }); } };
        const r = n > 2 ? 2.0 : 1.7, hy = ky + 2.35 + r, c = new Bau(); huelleB(c, r, 0, KORALLE, CREME); c.add(new T.TorusGeometry(r * .99, .09, 5, 26).rotateX(PI / 2), GOLD, { ao: 0 }).add(rzyl(r * .5, r * .5, .13, .03, 14), GOLD, { y: -r * .99, ao: 0 }).add(kugel(.14, 9, 7), GOLD, { y: r + .05, ao: 0 });
        for (let i = 0; i < 4; i++) { const w = i * PI / 2 + PI / 4; stange(c, [cos(w) * .86, ky + .95 - hy, sin(w) * .86], [cos(w) * r * .5, -r * .98, sin(w) * r * .5], .022, HOLZ, { ao: 0, n: 5 }); }
        if (n > 2) for (let i = 0; i < 8; i++) { const w = i * PI / 4; c.add(sternForm(.24, .5, .06), GOLD, { in: matrix(sin(w) * r * .97, r * .32, cos(w) * r * .97, w), ao: 0 }); }
        const g = new T.Group().add(c.netz(M.matt)); g.position.y = hy; teile.push({ g, schritt: (t) => { g.position.x = sin(t * .7) * .09; g.position.z = cos(t * .55) * .07; g.rotation.z = -sin(t * .7) * .02; } }); l.add(rzyl(.12, .16, .3, .03, 9), "#ffcf6a", { y: ky + 1.75, ao: 0 });
        if (n > 2) {                                      // zweiter Ballon in der Luft, Wimpel
          const d = new Bau(); huelleB(d, .85, 0, TUERKIS, GOLD, 10); d.add(kiste(.42, .3, .42, .04), "#c98852", { y: -1.6, art: 2 }); for (const u of [-1, 1]) for (const v of [-1, 1]) d.add(rzyl(.012, .012, .62, .004, 4), HOLZ, { x: u * .2, y: -1.2, z: v * .2, ao: 0 }); const e = new T.Group().add(d.netz(M.matt)); teile.push({ g: e, schritt: (t) => { e.position.set(2.2 + sin(t * .3) * .5, 5.9 + sin(t * .8) * .25, -1.7 + cos(t * .3) * .4); } });
          for (const u of [-1, 1]) stange(b, [u * 2.2, 0, 1.9], [u * 2.2, 2.4, 1.9], .055, HOLZ); for (let i = 0; i < 9; i++) { const t = (i + .5) / 9; b.add(new T.ConeGeometry(.17, .34, 3).rotateX(PI), [KORALLE, GOLD, TUERKIS, LILA][i % 4], { x: -2.2 + t * 4.4, y: 2.13 - sin(t * PI) * .32, z: 1.9, sz: .15, ao: 0 }); } b.add(F.rohr(Array.from({ length: 7 }, (_, i) => [-2.2 + i * 4.4 / 6, 2.32 - sin(i / 6 * PI) * .32, 1.9]), .015, 14, 4), CREME, { ao: 0 });
        }
      }
      return { teile, sitze: [], balkon: n > 1 ? { x: 0, y: ky + .5, z: 0 } : null };
    },
    sternwarte(b, l, n) {
      const teile = [], sitze = [], NACHT = "#4a4a9a", NACHT2 = "#7a78d0";
      const rohr = (B, x, y, z, s, ry = 0) => { const m = matrix(x, y, z, ry); stange(B, [0, -.25 * s, -.75 * s], [0, .55 * s, .75 * s], .17 * s, CREME, { in: m, r2: .22 * s, n: 12, art: 0 }); stange(B, [0, .5 * s, .66 * s], [0, .64 * s, .92 * s], .27 * s, GOLD, { in: m, r2: .27 * s, n: 12, art: 0 }); stange(B, [0, -.24 * s, -.73 * s], [0, -.32 * s, -.9 * s], .1 * s, LILA, { in: m, n: 8, art: 0 }); };
      const p0 = n > 1 ? 1.75 : 0; b.add(rzyl(2.55, 2.55, .2, .06, 16), STEIN, { y: .04, oben: "#efe0d6", art: 5 }); for (let i = 0; i < 6; i++) { const w = i * PI / 3 + .3; b.add(sternForm(.2, .5, .03), i % 2 ? GOLD : NACHT2, { x: cos(w) * 2.1, y: .15, z: sin(w) * 2.1, rx: -PI / 2, ao: 0 }); }
      const fx = n > 1 ? 1.55 : 0, fz = n > 1 ? 1.55 : .1, s = n > 1 ? .75 : 1.25; for (let i = 0; i < 3; i++) { const w = i * 2.094 + .5; stange(b, [fx + cos(w) * .6 * s, .1, fz + sin(w) * .6 * s], [fx, 1.25 * s, fz], .06, HOLZ); } rohr(b, fx, 1.4 * s, fz, s, .5);
      if (n < 2) { for (const [x, z] of [[-1.7, .9], [1.7, .9]]) { b.add(rzyl(.05, .06, 1.6, .02, 7), HOLZ, { x, y: .8, z }); l.add(kugel(.2, 9, 7), "#ffd27a", { x, y: 1.72, z, ao: 0 }); } }
      hocker(b, n > 1 ? .7 : -1.0, 1.5, GOLD); sitze.push({ x: n > 1 ? .7 : -1.0, y: .5, z: 1.5, ry: n > 1 ? -PI / 2 : PI });
      if (n > 1) {                                        // Turm mit Kuppel
        const m = matrix(-.45, .1, -.6), h = n > 2 ? 3.9 : 2.5, R = 1.5; b.add(rzyl(R + .12, R, h, .06, 16), "#f3d9c6", { in: m, y: h / 2, oben: CREME, art: 4 }).add(rzyl(R + .2, R + .2, .3, .06, 16), STEIN, { in: m, y: .15, art: 5 }).add(rzyl(R + .18, R + .18, .18, .05, 16), GOLD, { in: m, y: h, ao: 0 });
        const v = matrix(0, 0, 0); v.premultiply(m); tuer(b, 0, .1, R + .02, .85, 1.55, NACHT, { in: v }); for (const w of [-.95, .95]) { const q = matrix(0, 0, 0, w); q.premultiply(m); fenster(b, l, 0, 1.45, R - .02, .5, .65, { in: q }); }
        if (n > 2) { b.add(rzyl(R + .2, R + .2, .14, .04, 16), GOLD, { in: m, y: 2.35, ao: 0 }); for (const w of [-.8, 0, .8]) { const q = matrix(0, 0, 0, w); q.premultiply(m); fenster(b, l, 0, 3.1, R - .06, .5, .65, { in: q }); } }
        const k = new Bau(), g = new T.Group(); k.add(new T.SphereGeometry(R, 18, 8, 0, 2 * PI, 0, PI / 2), NACHT, { oben: NACHT2, ao: .1 }).add(kiste(.62, .5, .3, .02), "#2a2448", { y: R * .72, z: R * .66, rx: -.8, ao: 0 }); for (const u of [-1, 1]) k.add(new T.TorusGeometry(R + .02, .05, 5, 12, PI / 2).rotateY(-PI / 2), GOLD, { x: u * .36, ao: 0, sy: .97, sz: .97 }); rohr(k, 0, R * .78, R * .55, .85); for (let i = 0; i < 6; i++) { const w = .9 + i * .75; k.add(sternForm(.13, .5, .04), GOLD, { in: matrix(sin(w) * R * .86, R * .52 + (i % 2) * .15, cos(w) * R * .86, w), rx: -.5, ao: 0 }); }
        g.add(k.netz(M.matt)); g.position.set(-.45, .1 + h + .06, -.6); teile.push({ g, schritt: (t) => { g.rotation.y = .3 + sin(t * .25) * .55; } });
        if (n > 2) {                                      // Planeten ziehen um die Kuppel
          const o = new Bau(); for (const [w, r, y, q, f, ring] of [[0, 2.35, .9, .3, "#ff9a5a", 1], [2.0, 2.2, 1.35, .22, TUERKIS, 0], [3.4, 2.4, .6, .26, "#ff9ab4", 0], [4.8, 2.25, 1.5, .18, GOLD, 0]]) { o.add(kugel(q, 12, 8), f, { x: cos(w) * r, y, z: sin(w) * r, oben: CREME, ao: .1 }); if (ring) o.add(new T.TorusGeometry(q * 1.65, .05, 5, 20).rotateX(PI / 2), GOLD, { x: cos(w) * r, y, z: sin(w) * r, rz: .35, sy: .4, ao: 0 }); }
          const e = new T.Group().add(o.netz(M.matt)); e.position.copy(g.position); teile.push({ g: e, schritt: (t) => { e.rotation.y = t * .3; e.position.y = g.position.y + sin(t * .9) * .08; } });
        }
      }
      return { teile, sitze };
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

  // Figuren verkleinern: Kanten mit dem kleinsten Fehler zusammenziehen. Die Ecken bleiben, nur die Dreiecksliste wird kürzer, darum gibt es keine Löcher.
  // Das Fell in Schichten fällt dabei weg (userData.haut = Dreiecke ohne Fell). ziele: Dreieckszahlen, absteigend
  function schlank(geo, ziele) {
    const A = geo.attributes, P = A.position.array, S = A.aStoff, C = A.color, n = A.position.count; let ix = new Uint32Array(geo.index.array.slice(0, geo.userData.haut || geo.index.count)), m = ix.length / 3; const aus = [];
    const fest = new Uint8Array(n), Q = new Float64Array(n * 10), kanten = new Map(), N = [0, 0, 0];
    const normale = (a, b, c) => { const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hypot(x, y, z) || 1e-12; N[0] = x / l; N[1] = y / l; N[2] = z / l; return l; };
    for (let t = 0; t < m; t++) {
      const e = [ix[t * 3], ix[t * 3 + 1], ix[t * 3 + 2]]; normale(...e); const [a, b, c] = N, d = -(a * P[e[0] * 3] + b * P[e[0] * 3 + 1] + c * P[e[0] * 3 + 2]), q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d];
      for (let j = 0; j < 3; j++) { for (let k = 0; k < 10; k++) Q[e[j] * 10 + k] += q[k]; const u = e[j], v = e[(j + 1) % 3], s = u < v ? u * n + v : v * n + u; kanten.set(s, (kanten.get(s) || 0) + 1); }
    }
    for (const [s, k] of kanten) if (k !== 2) { fest[Math.floor(s / n)] = 1; fest[s % n] = 1; }   // offene Ränder und Nähte bleiben stehen
    const fehler = (u, v) => { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], q = (k) => Q[u * 10 + k] + Q[v * 10 + k]; let f = 0; if (C) f = 2e-5 * (abs(C.getX(u) - C.getX(v)) + abs(C.getY(u) - C.getY(v)) + abs(C.getZ(u) - C.getZ(v))); return f + q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
    const start = new Uint32Array(n + 1), frisch = new Uint8Array(n);
    for (let lauf = 0; lauf < 40 && ziele.length; lauf++) {
      const grenze = 1e-10 * (lauf + 3) ** 4.6; start.fill(0); frisch.fill(0); for (let i = 0; i < m * 3; i++) start[ix[i] + 1]++; for (let i = 0; i < n; i++) start[i + 1] += start[i]; const wo = start.slice(), ref = new Uint32Array(m * 3); for (let i = 0; i < m * 3; i++) ref[wo[ix[i]]++] = Math.floor(i / 3);
      const tot = new Uint8Array(m); let leb = m;
      for (let t = 0; t < m && leb > ziele[0]; t++) for (let j = 0; j < 3 && !tot[t]; j++) {
        let u = ix[t * 3 + j], v = ix[t * 3 + (j + 1) % 3]; if (frisch[u] || frisch[v] || S && abs(S.getX(u) - S.getX(v)) > .01) continue; let a = fest[u] ? 1e9 : fehler(u, v); const b = fest[v] ? 1e9 : fehler(v, u); if (b < a) { [u, v] = [v, u]; a = b; } if (a > grenze) continue;
        let geht = true; for (let i = start[u]; i < start[u + 1] && geht; i++) { const r = ref[i] * 3; if (tot[ref[i]]) continue; const e = [ix[r], ix[r + 1], ix[r + 2]]; if (e.includes(v)) continue; normale(...e); const [x, y, z] = N; if (normale(...e.map((q) => (q === u ? v : q))) < 1e-9 || x * N[0] + y * N[1] + z * N[2] < .5) geht = false; }
        if (!geht) continue; frisch[u] = frisch[v] = 1; for (let k = 0; k < 10; k++) Q[v * 10 + k] += Q[u * 10 + k];
        for (let i = start[u]; i < start[u + 1]; i++) { const d = ref[i], r = d * 3; if (tot[d]) continue; if (ix[r] === v || ix[r + 1] === v || ix[r + 2] === v) { tot[d] = 1; leb--; } else for (let k = 0; k < 3; k++) if (ix[r + k] === u) ix[r + k] = v; }
      }
      const neu = new Uint32Array(leb * 3); let k = 0; for (let t = 0; t < m; t++) if (!tot[t]) { neu[k++] = ix[t * 3]; neu[k++] = ix[t * 3 + 1]; neu[k++] = ix[t * 3 + 2]; } ix = neu; m = leb;
      while (ziele.length && (m <= ziele[0] * 1.02 || lauf === 39)) { ziele.shift(); const g = new T.BufferGeometry(); for (const q in A) g.setAttribute(q, A[q]); g.setIndex(new T.BufferAttribute(ix.slice(), 1)); if (!geo.boundingSphere) geo.computeBoundingSphere(); g.boundingSphere = geo.boundingSphere.clone(); aus.push(g); }
    }
    return aus;
  }
  const dreiecke = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;

  // ---------- Aufstellen ----------
  const wurzel = new T.Group(); wurzel.name = "dorf"; wurzel.visible = false; wurzel.userData.spaet = true; szene.add(wurzel);
  const plaetze = GEBAEUDE.map((g) => {
    const o = new T.Group(); o.position.set(g.x, boden(g.z) - .02, g.z); o.rotation.y = g.ry; wurzel.add(o);
    return { g, o, teile: [], sitze: [], pop: 1, box: new T.Box3(new T.Vector3(g.x - 3, o.position.y, g.z - 3), new T.Vector3(g.x + 3, o.position.y + g.h, g.z + 3)) };
  });
  function bauen(p) {
    for (const s of [...p.sitze, ...(p.taten || [])]) if (s.wer) aufstehen(s.wer);
    for (const k of [...p.o.children]) { p.o.remove(k); k.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); } abmelden(p);
    const b = new Bau(true), l = new Bau(), n = stufe(p.g); let r = {};
    if (n) r = BAUEN[p.g.id](b, l, n); else bauplatz(b);
    const haus = b.netz(M.matt); p.o.add(haus); p.ecken = null; karteAlt = true;
    if (n && !OHNE_ECKEN) { b.grob = b.stufe(3); p.ecken = b.ecken = eckenFeld(b.grob); b.ecken.faerben(haus.geometry); }
    if (l.p.length) p.o.add(l.netz(M.licht, false));
    p.teile = r.teile || []; for (const t of p.teile) p.o.add(t.g); schattenGrob(p.o); abstufen(p.o, p); p.balkon = r.balkon || null;
    p.sitze = (r.sitze || []).map((s) => ({ ...s, p, eltern: s.eltern || p.o, wer: null })); p.gebaut = n;
    if (p.g.id === "musik" && p.sitze[0]) p.sitze[0].art = "trommeln";
    p.taten = (n ? TATEN[p.g.id].filter((s) => n >= s.ab && n <= (s.bis || 9)) : [{ x: -.9, z: .5, ry: 0, art: "haemmern" }]).map((s) => ({ ...s, p, tat: true, wer: null, via: [[s.x * .8, max(3.4, s.z)]] }));
  }

  // ---------- Was mit den Herzen dazukommt ----------
  const schmuck = new T.Group(); wurzel.add(schmuck); let schmuckStand = -1, drehBaum = null, himmel = null;
  const gewachsen = () => WACHSEN.filter((q) => D.herz >= q.ab).length;
  function schmuecken() {
    const n = gewachsen(); if (n === schmuckStand) return; schmuckStand = n; drehBaum = null;
    for (const k of [...schmuck.children]) { abmelden(k); schmuck.remove(k); k.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); } if (!n) return;
    const reihe = [4.6, -8.8, -8.8 - REIHE, -8.8 - 2 * REIHE, -8.8 - 3 * REIHE, ENDE - 5].map((z) => ({ z, b: new Bau() })), bei = (z) => reihe.reduce((p, q) => (abs(q.z - z) < abs(p.z - z) ? q : p)).b; let b = null;   // je Abschnitt ein Netz, damit vorn fein und hinten grob sein kann
    const l = new Bau(), y = (z) => boden(z), zwischen = [0, 1, 2, 3].map((i) => -8.8 - i * REIHE);
    for (const z of [4.6, ...zwischen]) for (const u of [-1, 1]) {
      const x = u * 4.1, Y = y(z); b = bei(z); b.add(rzyl(.34, .46, .5, .05, 10), u > 0 ? TUERKIS : KORALLE, { x, y: Y + .25, z, oben: CREME }).add(busch(.42, z + u, 1, .22), GRUEN, { x, y: Y + .68, z, sy: .7, oben: HELL });
      for (let i = 0; i < 6; i++) { const w = i * 1.05; b.add(kugel(.1, 6, 5), [KORALLE, GOLD, "#ff9ab4", CREME, LILA, GOLD][i], { x: x + cos(w) * .3, y: Y + .9 + (i % 2) * .08, z: z + sin(w) * .3, ao: 0 }); }
    }
    if (n > 1) for (const z of zwischen) for (const u of [-1, 1]) {
      const x = u * 3.9, Z = z + 1.5, Y = y(Z); b = bei(z); b.add(rzyl(.13, .2, .3, .03, 9), "#4a3a5a", { x, y: Y + .15, z: Z }).add(rzyl(.05, .06, 3.1, .02, 7), "#4a3a5a", { x, y: Y + 1.6, z: Z }).add(new T.ConeGeometry(.34, .26, 8), TUERKIS, { x, y: Y + 3.72, z: Z, ao: 0 }).add(rzyl(.2, .2, .07, .02, 8), GOLD, { x, y: Y + 3.15, z: Z, ao: 0 }); l.add(kugel(.22, 10, 8), "#ffe2a0", { x, y: Y + 3.4, z: Z, sy: 1.15, ao: 0 });
    }
    if (n > 2) for (const [k, z] of zwischen.entries()) {
      const Z = z + 1.5, Y = y(Z) + 3.2, tief = (t) => sin(t * PI) * .55; b = bei(z); b.add(F.rohr(Array.from({ length: 9 }, (_, i) => [-3.9 + i * 7.8 / 8, Y - tief(i / 8), Z]), .018, 16, 4), CREME, { ao: 0 });
      for (let i = 0; i < 13; i++) { const t = (i + .5) / 13; b.add(new T.ConeGeometry(.2, .42, 3).rotateX(PI), [KORALLE, GOLD, TUERKIS, LILA, "#7cc35a"][(i + k) % 5], { x: -3.9 + t * 7.8, y: Y - tief(t) - .23, z: Z, sz: .12, ao: 0 }); }
    }
    b = bei(ENDE - 5); if (n > 3) {                       // goldene Giraffe mit Stern auf einem Sockel
      const m = matrix(0, y(ENDE - 5), ENDE - 5, 0), G = "#ffc13d", o = { in: m, oben: "#ffe9a0", ao: .15 };
      b.add(rzyl(1.25, 1.25, .3, .06, 16), STEIN, { in: m, y: .1, oben: "#f3e6de", art: 5 }).add(rzyl(.85, .95, .8, .06, 14), STEIN, { in: m, y: .65, oben: "#fff2ea", art: 5 }).add(sternForm(.22, .5, .05), GOLD, { in: m, y: .68, z: .93, ao: 0 });
      b.add(kugel(.42, 12, 8), G, { ...o, y: 1.75, sy: 1.25 }); for (const u of [-1, 1]) { b.add(rzyl(.14, .16, .5, .04, 8), G, { ...o, x: u * .2, y: 1.25 }); stange(b, [u * .34, 1.95, .05], u > 0 ? [.62, 2.6, .15] : [-.62, 1.6, .2], .1, G, { in: m, art: 0 }); }
      stange(b, [0, 2.1, 0], [0, 2.95, .06], .19, G, { in: m, r2: .16, art: 0, n: 10 }); b.add(kugel(.31, 12, 8), G, { ...o, y: 3.12, z: .1 }).add(kugel(.22, 10, 7), "#ffd97a", { ...o, y: 3.02, z: .36, sx: 1.15, sy: .8 });
      for (const u of [-1, 1]) b.add(kugel(.13, 8, 6), G, { ...o, x: u * .38, y: 3.2, sx: 1.4, sz: .5 }).add(rzyl(.035, .035, .26, .01, 6), G, { ...o, x: u * .12, y: 3.5, z: .05 }).add(kugel(.07, 7, 5), G, { ...o, x: u * .12, y: 3.64, z: .05 }).add(kugel(.045, 7, 5), "#7a4326", { in: m, x: u * .15, y: 3.2, z: .36, ao: 0 });
      b.add(sternForm(.34, .5, .1), "#fff0b0", { in: m, x: .66, y: 2.95, z: .18, ao: 0 });
    }
    const bogen = new Bau(); if (n > 5) for (const [i, f] of ["#ff7a72", "#ffb35c", "#ffe07a", "#8fd68a", "#6fc4e8", "#a893ea"].entries()) bogen.add(new T.TorusGeometry(25 - i * 1.0, .52, 4, 40, PI), f, { y: y(-88) - 3, z: -88, ao: 0 });
    for (const q of reihe) if (q.b.p.length) { const k = q.b.netz(M.matt); schmuck.add(k); schattenGrob(k); abstufen(k, k, new T.Vector3(0, y(q.z) + 1, q.z)); } if (l.p.length) schmuck.add(l.netz(M.licht, false));
    himmel = null; if (n > 5) { himmel = bogen.netz(M.licht, false); schmuck.add(himmel); }
    if (n > 4) {                                          // Bänderbaum: der Kranz dreht sich mit den Bändern
      const c = new Bau(), f = [KORALLE, GOLD, TUERKIS, LILA, "#ff9ab4", "#7cc35a"], g = new T.Group(); c.add(rzyl(.1, .13, 4.4, .03, 9), CREME, { y: 2.2 }).add(rzyl(.95, .95, .22, .06, 14), STEIN, { y: .08, oben: "#f3e6de", art: 5 }).add(new T.TorusGeometry(.72, .13, 6, 18).rotateX(PI / 2), GRUEN, { y: 3.9, oben: HELL, art: 1 }).add(kugel(.2, 9, 7), GOLD, { y: 4.5, ao: 0 });
      for (let i = 0; i < 12; i++) { const w = i * PI / 6; c.add(kugel(.1, 6, 5), f[i % 6], { x: cos(w) * .78, y: 4.0, z: sin(w) * .78, ao: 0 }); if (i % 2 === 0) c.add(F.rohr([[cos(w) * .72, 3.85, sin(w) * .72], [cos(w + .5) * 1.15, 2.4, sin(w + .5) * 1.15], [cos(w + .9) * 1.9, .8, sin(w + .9) * 1.9]], .055, 9, 4), f[(i / 2) % 6], { ao: 0, art: 3 }); }
      g.add(c.netz(M.matt)); g.position.set(-5.2, y(ENDE - 3), ENDE - 3); schmuck.add(g); drehBaum = g; schattenGrob(g); abstufen(g, g);
    }
  }

  // Je nach Entfernung zur Kamera die passende Feinheit, noch weiter hinten entfallen die Schatten
  const vS = new T.Vector3(), AB = handy ? [11.5, 26] : [30, 60], OHNE = handy ? 44 : 70, stufenListe = new Map(), vorn = [];
  // o Gruppe oder Netz, k Schlüssel zum Abmelden, wo fester Ort (sonst die Lage von o). Jedes Netz aus einem Bau darin wird abgestuft.
  function abstufen(o, k = o, wo = null) {
    const q = { o, wo, ist: 0, schatten: true, netze: [], werfer: [] }; o.traverse((m) => { if (!m.isMesh) return; if (m.castShadow) q.werfer.push(m); if (m.userData.bau && dreiecke(m.geometry) > 60) q.netze.push({ m, form: [m.geometry] }); }); stufenListe.set(k, q);
  }
  function abmelden(k) { const q = stufenListe.get(k); if (!q) return; for (const n of q.netze) for (const g of n.form) if (g) g.dispose(); stufenListe.delete(k); }
  function sparen(kam) {
    let gebaut = 0;
    if (handy) { for (const w of leute) w.weit = w === ich ? 0 : kam.position.distanceTo(w.g.getWorldPosition(vS)); vorn.length = 0; vorn.push(...leute); vorn.sort((a, b) => a.weit - b.weit); }
    if (handy) for (const [i, w] of vorn.entries()) { const d = w.weit; let n = d > 13 || i > 3 ? 2 : d > 7.5 || i > 1 ? 1 : 0;   // höchstens zwei Figuren samt der eigenen ganz fein, zwei weitere etwas gröber
      if (n < w.f.fern && d > [7.5, 13][n] - .8) n = w.f.fern; n = max(n, i > 3 ? 2 : i > 1 ? 1 : 0); if (n !== w.f.fern) { w.f.fern = n; for (const q of [...w.f.netze, ...w.f.hut]) q.m.geometry = q.form[n]; } }
    for (const [k, q] of stufenListe) {
      const d = kam.position.distanceTo(q.wo || q.o.getWorldPosition(vS)), nah = offen && k === offen; let s = nah ? 0 : d > AB[1] ? 2 : d > AB[0] ? 1 : 0; if (s < q.ist && !nah && d > AB[s] - 1.2) s = q.ist;   // etwas Spiel, damit es an der Grenze nicht hin und her springt
      const schatten = d < (X.rutscht() ? 28 : OHNE); if (schatten !== q.schatten) { q.schatten = schatten; for (const m of q.werfer) { m.castShadow = schatten; if (m.name === "schatten") m.visible = schatten; } }
      if (s === q.ist) continue; if (q.netze.some((n) => !n.form[s])) { if (gebaut++ > 1) continue; for (const n of q.netze) n.form[s] ||= n.m.userData.bau.stufe(s); }   // höchstens zwei je Bild neu zusammensetzen
      q.ist = s; for (const n of q.netze) n.m.geometry = n.form[s];
    }
  }

  // ---------- Bewohner ----------
  let ich = null, startZ = 4;   // ich: die eigene Figur, läuft mit dem Daumen (heldSchritt)
  const leute = [], fertig = {}, HOECHSTENS = handy ? 7 : 10; let warteschlange = [], geschenkBei = null, wunschBei = null;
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
    if (!handy) f.gruppe.traverse((m) => { if (m.isMesh) m.castShadow = true; }); f.fleck = W.kontaktSchatten(1.0, 1.0);
    f.netze = []; if (handy) f.gruppe.traverse((m) => { if (m.isMesh && !Array.isArray(m.material) && dreiecke(m.geometry) > 1500) { const form = m.isSkinnedMesh && m.geometry.index ? schlank(m.geometry, [8000, 5000, 2600]) : [m.geometry, m.geometry, m.geometry]; m.geometry = form[0]; f.netze.push({ m, form }); } });   // ohne Fell und mit weniger Dreiecken, nach hinten immer weniger
    return fertig[id] = f;
  }
  // Mützen und anderes auf dem Kopf haben bis zu 2000 Dreiecke und sind bei allen Figuren dieselbe Form
  const hutForm = new Map();
  function huete(f) {
    f.fern = 0; for (const q of f.netze) q.m.geometry = q.form[0]; f.hut = [];
    f.gruppe.traverse((m) => { const g = m.geometry; if (!m.isMesh || m.isSkinnedMesh || Array.isArray(m.material) || !g.index || g.attributes.aStoff || dreiecke(g) < 700 || f.netze.some((q) => q.m === m)) return; if (!hutForm.has(g)) { const [a, b] = schlank(g, [1000, 500]); hutForm.set(g, [a, a, b]); }; m.geometry = hutForm.get(g)[0]; f.hut.push({ m, form: hutForm.get(g) }); });
  }
  function einziehen(id) {
    const f = figurHolen(id), start = max(ENDE + 2, min(3, blick.zz - 9 + (id === K.figur() ? 1.5 : (leute.length % 2 ? 1 : -1) * (2 + random() * 5))));
    const w = { id, f, g: f.gruppe, x: (random() - .5) * 3.4, z: start + random() * 2, yaw: random() * 6.28, ziele: [], zeit: random() * 2, tun: "stehen", lauf: random() * 6, huepf: 0, dreh: 0, eil: 0, blick: random() * 9, blinzel: random() * 4, tempo: 1.15 + random() * .35, y: 0 };
    w.g.scale.setScalar(1); wurzel.add(w.g, f.fleck); leute.push(w); W.ausstattungSetzen(f, id === K.figur() ? konto.an : []); if (handy) { einfacherSchatten(f); huete(f); }
    if (id === K.figur()) { ich = w; w.tun = "held"; w.x = 0; w.z = startZ; w.yaw = 0; w.v = 0; w.faehrt = false; return; }
    const bh = leute.length > 2 && plaetze.find((p) => p.balkon && !p.oben); if (bh) { bh.oben = w; w.tun = "balkon"; w.p = bh; }   // eine Figur schaut vom Baumhaus herunter
    else if (bahn && !bahn.gast && leute.length > 3 && id !== K.figur()) { bahn.gast = w; w.tun = "bahn"; bahn.wagen[1].add(w.g); w.g.position.set(0, .62 - f.huefte, .05); w.g.rotation.set(0, 0, 0); }   // eine fährt mit der Bahn
    else if (id !== K.figur() && leute.length % 3) {      // zwei von dreien sind beim Betreten schon bei der Sache
      const s = plaetze.filter((p) => stufe(p.g)).flatMap((p) => p.taten).filter((s) => !s.wer).sort((a, b) => abs(a.p.g.z - blick.zz + 9) - abs(b.p.g.z - blick.zz + 9) + (random() - .5) * 6)[0];
      if (s) { const v = s.p.o.localToWorld(new T.Vector3(s.x, 0, s.z)); w.x = v.x; w.z = v.z; s.wer = w; w.tat = s; w.tun = "tun"; w.zeit = 8 + random() * 10; w.mal = random() * 3; w.soll = w.yaw = s.p.o.rotation.y + s.ry; }
    }
  }
  function aufstehen(w) { if (w.tat) { w.tat.wer = null; w.tat = null; zeige(w, null); w.tun = "stehen"; w.zeit = .6; } if (w.will) { w.will.wer = null; w.will = null; w.ziele = []; w.tun = "stehen"; w.zeit = .6; } if (w.sitz) { w.sitz.wer = null; w.sitz = null; wurzel.add(w.g); w.tun = "stehen"; w.zeit = 1; } }
  function absteigen(w) { if (w.tun === "balkon") w.p.oben = null; else if (w.tun === "bahn") { bahn.gast = null; wurzel.add(w.g); } }   // vom Balkon oder aus der Bahn, danach steht die Figur auf ihrem Platz w.x, w.z
  // Weg zum Ziel immer über Quer- und Hauptweg, damit niemand über die Wiese oder durch ein Haus läuft
  function hin(w, x, z) {
    const q = QUERWEGE.reduce((a, b) => (abs(b - w.z) < abs(a - w.z) ? b : a)), Q = QUERWEGE.reduce((a, b) => (abs(b - z) < abs(a - z) ? b : a)), m = (random() - .5) * 3;
    w.ziele = []; if (abs(w.x) > 2.3) w.ziele.push([m, q + (random() - .5) * 2]); if (abs(x) > 2.3) w.ziele.push([(random() - .5) * 3, Q + (random() - .5) * 2]); w.ziele.push([x, z]); w.tun = "gehen";
  }
  const umweg = (s) => (s.via || []).map(([x, z]) => { const v = s.p.o.localToWorld(new T.Vector3(x, 0, z)); return [v.x, v.z]; });
  function hingehen(w, s) {
    const v = s.eltern ? s.eltern.localToWorld(new T.Vector3(s.x, 0, s.z)) : s.p.o.localToWorld(new T.Vector3(s.x, 0, s.z)), p = s.p, um = umweg(s); s.wer = w; w.will = s; w.schau = null;
    hin(w, Math.sign(p.g.x) * 1.8, um.length ? um[0][1] : p.g.z + (random() - .5)); w.ziele.push(...um, [v.x, v.z]);
  }
  function neuesVorhaben(w) {
    const r = random(), fokus = blick.z - 9, orte = [...plaetze.filter((p) => stufe(p.g)), ...(zielP && !stufe(zielP.g) ? [zielP] : [])]; let frei = orte.flatMap((p) => [...p.taten, ...p.sitze]).filter((s) => !s.wer); w.eil = 0;
    const nah = frei.filter((s) => abs(s.p.g.z - fokus) < 15); if (nah.length && random() < .85) frei = nah;   // meistens dort, wo man gerade hinschaut
    if (r > .7 && r < .88 && verabreden(w)) return;
    if (frei.length && r < .8) { const s = wahl(frei); hingehen(w, s); return; }
    if (r < .93 && orte.length) { const p = wahl(orte); hin(w, Math.sign(p.g.x) * (1.6 + random() * .5), p.g.z + (random() - .5) * 2.6); w.schau = p; } else hin(w, (random() - .5) * 3.8, max(ENDE + 2, min(3, fokus + (random() - .5) * 16)));
  }
  const drehe = (a, b, k) => a + Math.atan2(sin(b - a), cos(b - a)) * k;
  // Geräte in der Hand, einmal je Figur und Sorte
  const DINGE = {
    giessen: (b) => b.add(rzyl(.13, .11, .22, .03, 10), TUERKIS, { y: -.06, z: -.05, oben: "#8fe0d4" }).add(rzyl(.02, .03, .3, .01, 6), TUERKIS, { y: 0, z: -.26, rx: -1.0 }).add(rzyl(.07, .03, .05, .01, 8), GOLD, { y: .07, z: -.39, rx: -1.0 }),
    buddeln: (b) => b.add(rzyl(.022, .022, .5, .01, 6), HOLZ2, { y: -.12 }).add(kiste(.17, .2, .04, .02), KORALLE, { y: -.42 }), haemmern: (b) => b.add(rzyl(.025, .025, .42, .01, 6), HOLZ2, { y: 0, z: -.16, rx: PI / 2 }).add(kiste(.12, .26, .13, .02), "#8a93b8", { z: -.38 }),
    malen: (b) => b.add(rzyl(.02, .02, .36, .01, 6), HOLZ2, { z: -.14, rx: PI / 2 }).add(kugel(.05, 7, 5), KORALLE, { z: -.34, sz: 1.7 }), essen: (b) => (toertchen(b, 0, -.02, -.06, .5, "#ffb3c4"), b),
    futter: (b) => b.add(rzyl(.11, .08, .14, .02, 9), HOLZ, { z: -.05, oben: GOLD }), trommeln: (b) => b.add(rzyl(.016, .016, .4, .01, 6), HOLZ2, { z: -.18, rx: PI / 2 }).add(kugel(.035, 7, 5), CREME, { z: -.38 }), ernten: (b) => b.add(new T.ConeGeometry(.06, .26, 7).rotateX(PI), "#ff8a3c", { y: -.05 }).add(kugel(.07, 7, 5), GRUEN, { y: .11 }),
  }, dingG = {};
  function zeige(w, art) {
    if (w.ding === art) return; w.ding = art; const f = w.f; f.dinge ||= {}; for (const k in f.dinge) for (const m of f.dinge[k]) m.visible = k === art; if (!art || !DINGE[art] || f.dinge[art]) return;
    const g = dingG[art] ||= DINGE[art](new Bau()).geo(); f.dinge[art] = (art === "trommeln" ? f.arme : [f.arme[1]]).map((a) => { const m = new T.Mesh(g, M.matt); m.position.y = -.2; a.unten.add(m); return m; });
  }
  // Haltung je Tätigkeit: [rechter Arm vor, zur Seite, Ellbogen, linker Arm vor, zur Seite, Ellbogen, Vorbeugen, Hüpfen, Drehen]
  const TUT = {
    giessen: (t) => [.95 + sin(t * 1.4) * .12, sin(t * .9) * .25, .25, .2, 0, .4, -.12, 0, sin(t * .9) * .25], ernten: (t) => { const u = max(0, sin(t * 1.5)); return [.5 + u * 1.2, .1, .3, .5 + u * .3, 0, .3, -.5 * (1 - u), 0, 0]; },
    buddeln: (t) => { const u = sin(t * 4.2); return [.75 + u * .45, 0, .5, .7 + u * .4, 0, .6, -.38 - u * .1, 0, 0]; }, haemmern: (t) => { const u = (t * 1.5) % 1, h = u < .65 ? u / .65 : 1 - (u - .65) / .35; return [.55 + h * 1.7, .1, .35, .6, 0, .5, -.25 + h * .18, 0, 0]; },
    malen: (t) => [1.45 + sin(t * 3.1) * .28, sin(t * 2.3) * .3, .2, .3, 0, .9, 0, 0, sin(t * .6) * .1], essen: (t) => { const u = max(0, sin(t * 1.3)); return [.9 + u * .8, -.15 * u, 1.0 + u * .7, .2, 0, .3, 0, 0, sin(t * .5) * .4]; },
    futter: (t) => { const u = (t * .7) % 1, w = u < .25 ? sin(u * 4 * PI) : 0; return [.6 + w * 1.4, w * .2, .5 - w * .4, .5, 0, .9, -.12 - w * .1, 0, sin(t * .4) * .2]; }, streicheln: (t) => [1.15, sin(t * 2.6) * .3, .1, .2, 0, .3, -.3, 0, 0], gucken: (t) => [1.7, -.35, .9, 1.7, .35, .9, -.16, 0, sin(t * .3) * .12],
    winken: (t) => [2.7 + sin(t * 7) * .25, .3, .2, 2.7 - sin(t * 7) * .25, -.3, .2, .08, max(0, sin(t * 3)) * .12, 0], tanzen: (t) => [1.6 + sin(t * 5) * 1.1, .4, .6, 1.6 - sin(t * 5) * 1.1, -.4, .6, 0, abs(sin(t * 5)) * .14, sin(t * 2.5) * .7],
    reden: (t) => [.7 + sin(t * 3.3) * .5, .25, .9, .5 + sin(t * 2.1 + 1) * .4, -.2, .9, 0, 0, 0], trommeln: (t) => [1.0 + max(0, sin(t * 11)) * .55, -.1, .5, 1.0 + max(0, -sin(t * 11)) * .55, .1, .5, -.08, 0, 0], fangen: () => [1.5, .2, .1, 1.5, -.2, .1, -.05, 0, 0], werfen: (t, w) => { const u = w.wurf || 0; return [u > 0 ? .6 + u * 2.2 : 1.15, .1, .4, 1.15 - u * .6, -.1, .4, 0, u * .08, 0]; },
  };
  const tutGerade = (w) => w.tut || (w.tun === "tun" ? w.tat.art : w.tun === "reden" ? "reden" : w.tun === "spiel" ? "werfen" : w.tun === "sitzen" ? w.sitz.art : null);
  function haltung(w, dt, t) {
    const art = tutGerade(w); zeige(w, art);
    if (art) {
      const f = w.f, k = min(1, dt * 14), [ra, rs, re, la, ls, le, vor, hoch, dreh] = TUT[art](t + w.blick, w), zu = (o, x, z) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; }, sitzt = w.tun === "sitzen";
      zu(f.arme[1].oben, ra, rs); zu(f.arme[1].unten, re, 0); zu(f.arme[0].oben, la, ls); zu(f.arme[0].unten, le, 0); f.beine.forEach((b, i) => { zu(b.oben, sitzt ? 1.5 : art === "tanzen" ? max(0, sin(t * 5 + i * PI)) * .5 : 0, 0); zu(b.unten, sitzt ? -1.35 : art === "tanzen" ? -max(0, sin(t * 5 + i * PI)) * .7 : 0, 0); });
      f.koerper.rotation.x += (vor - f.koerper.rotation.x) * k; f.koerper.position.y += (hoch - f.koerper.position.y) * k; w.dreh = dreh; f.hals.rotation.y *= 1 - k; f.hals.rotation.x = sin(t * 1.7 + w.blick) * .08 + (art === "winken" || art === "gucken" ? .2 : 0); if (f.schwanz) f.schwanz.rotation.z = sin(t * 6 + w.lauf) * .35;
      if ((w.blinzel -= dt) < -.13) w.blinzel = 2 + random() * 3; for (const a of f.augen) a.scale.y = a.userData.y * (w.blinzel < 0 ? .12 : 1); return;
    }
    w.dreh = 0;
    const f = w.f, geht = !w.faehrt && (w.tun === "gehen" || w.tun === "held" && w.v > .3), weit = w.tun === "held" ? min(1.55, .75 + w.v / 7) : 1, sitzt = w.faehrt || w.tun === "sitzen" || w.tun === "bahn", k = min(1, dt * 10), zu = (o, x, z = 0) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.z += (z - o.rotation.z) * k; };
    const winkt = w.winken > 0 || ((w.tun === "balkon" || w.tun === "bahn") && sin(t * .7 + w.lauf) > .2); if (w.winken > 0) w.winken -= dt;
    f.beine.forEach((b, i) => { const ph = w.lauf + i * PI; if (geht) { b.oben.rotation.x = sin(ph) * .5 * weit; b.unten.rotation.x = -max(0, sin(ph + 1.6)) * .8 * weit; } else if (sitzt) { zu(b.oben, 1.5); zu(b.unten, -1.35 + (w.sitz && w.sitz.schaukel ? sin(t * 2.1) * .3 : 0)); } else { zu(b.oben, 0); zu(b.unten, 0); } });
    f.arme.forEach((a, i) => {
      if (winkt && i === 0) { a.oben.rotation.z = -2.6 - sin(t * 8) * .3; a.oben.rotation.x = 0; a.unten.rotation.z = -.4; return; } a.unten.rotation.z *= 1 - k;
      if (geht) { a.oben.rotation.x = -sin(w.lauf + i * PI) * .45 * weit; a.oben.rotation.z *= 1 - k; a.unten.rotation.x = .5; } else if (sitzt && w.sitz && w.sitz.schaukel) { zu(a.oben, 1.1, (i ? 1 : -1) * .35); a.unten.rotation.x = .7; } else { zu(a.oben, sitzt ? .7 : w.huepf ? 0 : .05, w.huepf ? (i ? 1 : -1) * 2.4 : 0); a.unten.rotation.x += ((sitzt ? .8 : .15) - a.unten.rotation.x) * k; }
    });
    f.koerper.position.y = geht ? abs(sin(w.lauf)) * .035 : 0; f.koerper.rotation.x = geht ? -.03 : 0; f.hals.rotation.x = sin(t * 1.3 + w.lauf * .1) * .06; f.hals.rotation.y += ((geht || sitzt ? 0 : sin(t * .5 + w.blinzel) * .45) - f.hals.rotation.y) * min(1, dt * 3);
    if (f.schwanz) f.schwanz.rotation.z = sin(t * 4 + w.lauf) * .3;
    if ((w.blinzel -= dt) < -.13) w.blinzel = 2 + random() * 3; for (const a of f.augen) a.scale.y = a.userData.y * (w.blinzel < 0 ? .12 : 1);
  }
  // Kleine Zeichen über den Köpfen: Noten, Herzen, Wassertropfen
  const ZEICHEN = { giessen: ["💧", "🌷"], ernten: ["🥕"], buddeln: ["🏰", "✨"], futter: ["🦆", "❤️"], essen: ["🧁", "😋"], malen: ["🎨", "🖌️"], tanzen: ["🎵", "🎶"], trommeln: ["🥁", "🎵"], streicheln: ["❤️", "🐑"], gucken: ["⭐", "🪐"], winken: ["👋"], haemmern: ["🔨"], reden: ["❤️", "😄", "🍪", "🌈", "🎁", "☀️"], spiel: ["😄", "🎉"] }, wolken = [];
  function zeichen(w, liste) { const e = wolken.find((q) => q.t >= 1); if (!e) return; e.w = w; e.t = 0; e.k.textContent = wahl(liste); e.k.hidden = false; }
  // Zwei Bewohner treffen sich: reden, um die Wette laufen oder einen Ball (im Winter einen Schneeball) werfen
  let ballSpiel = null; const ball = new T.Mesh(new Bau().add(F.kugel(.17, 10, 7), W.weihnachten ? "#ffffff" : KORALLE, { ao: 0, oben: W.weihnachten ? "#ffffff" : GOLD }).geo(), M.matt); ball.visible = false; wurzel.add(ball);
  function verabreden(w) {
    const m = leute.filter((q) => q !== w && q.tun === "stehen" && !q.will && !q.paar && q !== geschenkBei && q !== wunschBei && abs(q.x) < 2.4 && abs(q.z - w.z) < 16)[0]; if (!m || abs(w.x) > 2.4) return false;
    const r = random();
    if (r < .3) { const z0 = w.z, lauf = []; for (let i = 0; i < 4; i++) lauf.push([(random() - .5) * 3.6, max(ENDE + 2, min(3, z0 + (i % 2 ? 1 : -1) * (3 + random() * 5)))]); w.ziele = [...lauf]; m.ziele = [[w.x, w.z], ...lauf]; for (const q of [w, m]) { q.tun = "gehen"; q.eil = q === w ? 1.7 : 1.9; q.schau = null; q.lacht = true; } zeichen(w, ["😆", "💨"]); return true; }
    const art = r < .6 && !ballSpiel ? "spiel" : "reden", d = art === "spiel" ? 3.4 : 1.0, s = w.z > m.z ? 1 : -1, x = art === "spiel" ? m.x : max(-2.2, min(2.2, m.x + (m.x > 0 ? -d : d))), z = art === "spiel" ? max(ENDE + 1, min(4, m.z + s * d)) : m.z;
    if (art === "spiel") ballSpiel = { a: w, b: m, t: 0, n: 0, da: false }; w.paar = { m, art }; m.paar = { m: w, art }; m.zeit = 16; m.schau = null; w.ziele = [[x, z]]; w.tun = "gehen"; return true;
  }
  function trennen(w) { const p = w.paar; if (!p) return; w.paar = null; if (w.tun === "reden" || w.tun === "spiel") { w.tun = "stehen"; w.zeit = .5 + random(); } if (ballSpiel && (ballSpiel.a === w || ballSpiel.b === w)) { ballSpiel = null; ball.visible = false; } trennen(p.m); }
  function ballSchritt(dt) {
    const S = ballSpiel; if (!S || !S.da) return; S.t += dt / 1.05; for (const q of [S.a, S.b]) q.wurf = max(0, (q.wurf || 0) - dt * 3);
    if (S.t >= 1) { S.t = 0; S.n++; [S.a, S.b] = [S.b, S.a]; S.a.wurf = 1; if (random() < .4) zeichen(S.a, ZEICHEN.spiel); if (S.n > 11) { S.a.huepf = S.b.huepf = 1.35; trennen(S.a); return; } }
    const u = S.t, a = S.a, b = S.b; ball.visible = true; ball.position.set(a.x + (b.x - a.x) * u, boden(a.z) + 1.05 + sin(u * PI) * 1.25, a.z + (b.z - a.z) * u); ball.rotation.x += dt * 7;
  }
  // Bimmelbahn: fährt eine Runde um den Hauptweg, so weit wie das Dorf gebaut ist, und wartet, wenn jemand davor steht
  let bahn = null;
  function bahnBauen() {
    const auto = (B, f, l) => { B.add(kiste(.74, .13, l, .04), "#4a3a5a", { y: .24, ao: 0 }); for (const u of [-1, 1]) for (const v of [-1, 1]) B.add(rzyl(.17, .17, .08, .02, 12), GOLD, { x: u * .36, y: .17, z: v * l * .3, rz: PI / 2, ao: 0 }).add(kugel(.06, 7, 5), CREME, { x: u * .41, y: .17, z: v * l * .3, ao: 0 }); return B; };
    const lok = auto(new Bau(), KORALLE, 1.5); lok.add(rzyl(.27, .27, .85, .05, 14), TUERKIS, { y: .58, z: -.3, rx: PI / 2, oben: "#8fe0d4" }).add(rzyl(.2, .2, .06, .02, 12), CREME, { y: .58, z: -.75, rx: PI / 2, ao: 0 }).add(sternForm(.13, .5, .04), GOLD, { y: .58, z: -.79, ao: 0 }).add(rzyl(.07, .13, .38, .02, 10), GOLD, { y: .98, z: -.5, ao: 0 }).add(kugel(.1, 8, 6), GOLD, { y: .92, z: -.12, ao: 0 });
    lok.add(kiste(.7, .5, .55, .05), KORALLE, { y: .55, z: .42, oben: "#ff9a86" }); for (const u of [-1, 1]) for (const v of [.2, .64]) lok.add(rzyl(.03, .03, .55, .01, 6), CREME, { x: u * .3, y: 1.02, z: v, ao: 0 }); lok.add(kiste(.86, .1, .78, .04), LILA, { y: 1.32, z: .42, ao: 0 });
    const w1 = auto(new Bau(), GOLD, 1.0); w1.add(kiste(.74, .4, 1.0, .05), GOLD, { y: .48, oben: "#ffe08a" }); for (const u of [-1, 1]) w1.add(sternForm(.13, .5, .03), CREME, { x: u * .38, y: .48, ry: PI / 2, ao: 0 }); for (let i = 0; i < 9; i++) w1.add(kugel(.15, 8, 6), [KORALLE, "#ff9ab4", LILA, CREME, TUERKIS][i % 5], { x: (i % 3 - 1) * .22, y: .74 + (i % 2) * .07, z: (Math.floor(i / 3) - 1) * .28, ao: .2 });
    const w2 = auto(new Bau(), LILA, 1.0); w2.add(kiste(.74, .16, 1.0, .05), LILA, { y: .38, oben: "#b79af0" }).add(kiste(.74, .5, .1, .04), LILA, { y: .62, z: .46, oben: "#b79af0", ao: 0 }).add(kiste(.6, .1, .5, .03), CREME, { y: .5, z: .1, ao: 0 }); for (const u of [-1, 1]) w2.add(kiste(.08, .26, .9, .03), LILA, { x: u * .35, y: .55, ao: 0 });
    bahn = { s: 0, v: 0, puff: 0, gast: null, wagen: [lok, w2, w1].map((B) => { const g = new T.Group().add(B.netz(M.matt)); wurzel.add(g); schattenGrob(g); abstufen(g); return g; }) };
  }
  function bahnSchritt(dt) {
    if (erst()) { if (bahn) for (const g of bahn.wagen) g.visible = false; return; } if (!bahn) bahnBauen();
    const letzte = min(-REIHE, ...plaetze.filter((p) => stufe(p.g)).map((p) => p.g.z)), X = 2.75, z0 = 3.5, z1 = letzte - 1, L = z0 - z1, B = PI * X, ganz = 2 * L + 2 * B;
    const ort = (s) => { s = ((s % ganz) + ganz) % ganz; if (s < L) return [X, z0 - s, 0]; s -= L; if (s < B) { const w = s / X; return [cos(w) * X, z1 - sin(w) * X, w]; } s -= B; if (s < L) return [-X, z1 + s, PI]; const w = (s - L) / X; return [-cos(w) * X, z0 + sin(w) * X, PI + w]; };
    const [vx, vz] = ort(bahn.s + 1.7), steht = leute.some((w) => w !== bahn.gast && w.tun !== "sitzen" && w.tun !== "balkon" && hypot(w.x - vx, w.z - vz) < 1.0); bahn.wart = steht ? (bahn.wart || 0) + dt : 0;
    bahn.v += ((steht && bahn.wart < 4 ? 0 : bahn.schnell > 0 ? 4 : 1.7) - bahn.v) * min(1, dt * 3); bahn.schnell = max(0, (bahn.schnell || 0) - dt); bahn.s += bahn.v * dt;
    bahn.wagen.forEach((g, i) => { const [x, z, w] = ort(bahn.s - [0, 1.45, 2.65][i]); g.visible = true; g.position.set(x, max(boden(z), LK.hoehe(x, z)) + .02 + abs(sin(bahn.s * 3 + i)) * .018, z); g.rotation.y = w; });
    if ((bahn.puff -= dt * bahn.v) < 0) { bahn.puff = .9; const g = bahn.wagen[0], w = g.rotation.y; K.puff(g.position.x - sin(w) * .5, g.position.y + 1.3, g.position.z - cos(w) * .5); }
  }
  // Schmetterlinge über Beeten und Kübeln, je Flügel eine Instanz
  let falter = null;
  function falterSchritt(t) {
    if (W.weihnachten || erst()) { if (falter) falter.visible = false; return; }
    if (!falter) { const f = new T.CircleGeometry(.12, 8).translate(.12, 0, 0).scale(1, 1.35, 1).rotateX(-PI / 2); falter = new T.InstancedMesh(f, new T.MeshBasicMaterial({ side: T.DoubleSide }), 20); falter.frustumCulled = false; const c = new T.Color(); for (let i = 0; i < 20; i++) falter.setColorAt(i, c.set(["#ffd24a", "#ff8fae", "#9fb4ff", "#ffffff", "#ff9d5c"][(i >> 1) % 5])); wurzel.add(falter); }
    falter.visible = true; const m = falterM, q = falterQ, e = falterE; for (let i = 0; i < 10; i++) { const z = 2 - (i * 6.1) % (4 - ENDE), u = i % 2 ? 1 : -1, x = u * (3.6 + sin(t * .5 + i * 2) * 1.4), Z = z + cos(t * .37 + i) * 2, y = boden(Z) + 1.1 + sin(t * 1.9 + i * 3) * .35, klapp = sin(t * 13 + i) * 1.1; for (const s of [0, 1]) { e.set(0, t * .4 + i + (s ? PI : 0), klapp * .9); q.setFromEuler(e); m.compose(vS.set(x, y, Z), q, falterS); falter.setMatrixAt(i * 2 + s, m); } } falter.instanceMatrix.needsUpdate = true;
  }
  const falterM = new T.Matrix4(), falterQ = new T.Quaternion(), falterE = new T.Euler(0, 0, 0, "YXZ"), falterS = new T.Vector3(1, 1, 1);
  const v0 = new T.Vector3();
  function bewohner(dt, t) {
    ballSchritt(dt); bahnSchritt(dt); falterSchritt(t);
    if (warteschlange.length && (K.takt = (K.takt || 0) + 1) % 3 === 0) einziehen(warteschlange.shift());
    for (const w of leute) {
      if (w === ich) heldSchritt(w, dt, t);
      else if ((w === geschenkBei || w === wunschBei && D.w && D.w.ok || X.wartet(w)) && (w.tun === "gehen" || w.tun === "stehen")) {   // wartet mit dem Geschenk, schaut zur Kamera, winkt und hüpft
        w.tun = "stehen"; w.ziele = []; w.schau = null; w.winken = 1; if (!w.huepf && (w.zeit -= dt) < 0) { w.huepf = .9; w.zeit = 1.6; } w.yaw = drehe(w.yaw, ich ? Math.atan2(w.x - ich.x, w.z - ich.z) : PI, min(1, dt * 5));
      } else if (w.tun === "gehen") {
        const [zx, zz] = w.ziele[0], dx = zx - w.x, dz = zz - w.z, d = hypot(dx, dz), s = (w.tempo + w.eil) * dt;
        if (d <= s + .05) { w.x = zx; w.z = zz; w.ziele.shift(); if (!w.ziele.length) {
          if (w.will && w.will.tat) { const z = w.will; w.will = null; w.tat = z; w.tun = "tun"; w.zeit = 15 + random() * 16; w.mal = 1; w.soll = z.p.o.rotation.y + z.ry; }
          else if (w.paar && w.paar.m.paar) { const m = w.paar.m, art = w.paar.art; for (const [a, b] of [[w, m], [m, w]]) { a.tun = art; a.zeit = 7 + random() * 3; a.mal = random(); a.soll = Math.atan2(a.x - b.x, a.z - b.z); } if (ballSpiel && art === "spiel") ballSpiel.da = true; }
          else if (w.will) { const z = w.will; w.will = null; if (z.wer === w && plaetze.includes(z.p) && z.p.sitze.includes(z)) { w.sitz = z; w.tun = "sitzen"; w.zeit = 12 + random() * 14; z.eltern.add(w.g); w.g.position.set(z.x, z.y - w.f.huefte + .1, z.z); w.g.rotation.set(0, z.ry, 0); } else { z.wer = null; w.tun = "stehen"; w.zeit = 1; } }
          else { w.tun = "stehen"; w.zeit = 1.2 + random() * 2.6; w.eil = 0; if (w.lacht) { w.lacht = false; w.huepf = .9; zeichen(w, ["😆", "😄"]); } else if (random() < .4) w.winken = 1.8; } } }
        else { w.x += dx / d * s; w.z += dz / d * s; w.yaw = drehe(w.yaw, Math.atan2(-dx, -dz), min(1, dt * 7)); w.lauf += s * 4.6; }
      } else if (w.tun === "stehen") {
        if (w.schau) w.yaw = drehe(w.yaw, Math.atan2(w.x - w.schau.g.x, w.z - w.schau.g.z), min(1, dt * 3)); else w.yaw = drehe(w.yaw, PI, min(1, dt * 1.5));
        if ((w.zeit -= dt) < 0) { w.schau = null; neuesVorhaben(w); }
      } else if (w.tun === "tun" || w.tun === "reden" || w.tun === "spiel") {
        w.yaw = drehe(w.yaw, w.soll + (w.dreh || 0), min(1, dt * 6)); if ((w.mal -= dt) < 0) { w.mal = 3 + random() * 4; if (w.tun !== "spiel") zeichen(w, ZEICHEN[w.tun === "reden" ? "reden" : w.tat.art]); if (w.tat && w.tat.art === "haemmern") { K.puff(w.x - sin(w.soll) * .7, w.g.position.y + .4, w.z - cos(w.soll) * .7); } }
        if (w.tun !== "spiel" && (w.zeit -= dt) < 0) { if (w.tun === "reden") trennen(w); else { const z = w.tat, um = umweg(z).reverse(); aufstehen(w); w.ziele = [...um, [Math.sign(z.p.g.x) * 1.8, um[0][1]]]; w.tun = "gehen"; } }
      } else if (w.tun === "sitzen") { if (w.sitz.art && (w.mal = (w.mal || 1) - dt) < 0) { w.mal = 2.5 + random() * 2; zeichen(w, ZEICHEN[w.sitz.art]); } if ((w.zeit -= dt) < 0) { const z = w.sitz; w.g.getWorldPosition(v0); aufstehen(w); w.x = v0.x; w.z = v0.z; w.yaw = z.p.o.rotation.y + PI; const um = umweg(z).reverse(); w.ziele = [...um, [Math.sign(z.p.g.x) * 1.8, um.length ? um[um.length - 1][1] : z.p.g.z]]; w.tun = "gehen"; } }
      if (w.huepf > 0) w.huepf = max(0, w.huepf - dt); const hoch = w.huepf ? abs(sin(w.huepf * 7)) * .28 : 0;
      if (w.tun === "balkon") { const b = w.p.balkon; if (!b) { w.p.oben = null; w.tun = "stehen"; w.x = w.p.g.x * .5; w.z = w.p.g.z; } else { w.p.o.localToWorld(v0.set(b.x, b.y, b.z)); w.g.position.set(v0.x, v0.y + hoch, v0.z); w.g.rotation.y = w.p.o.rotation.y + PI; } }
      if (w.tun !== "sitzen" && w.tun !== "balkon" && w.tun !== "bahn") { w.g.position.set(w.x, max(boden(w.z), LK.hoehe(w.x, w.z)) + .02 + (w.faehrt ? AUTO_SITZ - w.f.huefte + .1 : hoch), w.z); w.g.rotation.y = w.yaw; }
      w.f.fleck.visible = !w.faehrt && w.tun !== "sitzen" && w.tun !== "balkon" && w.tun !== "bahn"; if (w.f.fleck.visible) w.f.fleck.position.set(w.x, w.g.position.y - hoch + .04, w.z);
      haltung(w, dt, t);
    }
  }

  // ---------- Oberfläche ----------
  const ui = document.createElement("div"); ui.className = "lauf-dorf"; ui.hidden = true;
  ui.innerHTML = `<div class="ld-schleier"></div><div class="ld-stick" hidden><i></i></div><div class="ld-pins"></div>
    <div class="ld-kopf"><p class="ld-titel">Fröbeldorf</p><p class="ld-werte"><b class="ld-sterne"></b><button type="button" class="ld-herzen"></button></p></div>
    <button type="button" class="lauf-rund ld-zurueck" aria-label="Dorf verlassen">✕</button>
    <button type="button" class="ld-ziel" hidden><i></i><span><b></b><u><s></s></u><small></small></span><em></em></button>
    <div class="ld-wunsch" hidden><p></p><button type="button" class="pill">Loslaufen</button></div>
    <div class="ld-karte" hidden role="dialog" aria-labelledby="ld-name"><button type="button" class="panel-x ld-x" aria-label="Schließen">✕</button><p class="ld-name" id="ld-name"></p><p class="ld-stufe"></p><ol class="ld-weg"></ol><p class="ld-nutzen"></p><button type="button" class="pill ld-bauen"></button><button type="button" class="pill ld-los">Sterne sammeln</button><p class="ld-reihe"><button type="button" class="pill ld-spiel"></button><button type="button" class="pill ghost ld-aktion"></button></p><p class="ld-hinweis" role="status"></p></div>`;
  rahmen.append(ui);
  const $ = (s) => ui.querySelector(s), karte = $(".ld-karte");
  for (let i = 0; i < 5; i++) { const k = document.createElement("i"); k.className = "ld-emo"; k.hidden = true; $(".ld-pins").append(k); wolken.push({ k, t: 1, w: null }); }
  const pin = (klasse) => { const k = document.createElement("button"); k.type = "button"; k.className = "ld-pin " + klasse; $(".ld-pins").append(k); return k; };
  for (const p of plaetze) { p.pin = pin(""); p.pin.addEventListener("click", () => (ernte(p) >= ERNTE_AB ? ernten(p) : oeffnen(p))); }
  const wunschPin = pin("ld-herz"); wunschPin.addEventListener("click", () => wunschBei && antippen(wunschBei));
  const autoPin = pin("ld-hauspin"); autoPin.textContent = "Aussteigen"; autoPin.addEventListener("click", () => aussteigen());
  const geschenkPin = pin("ld-geschenk"); geschenkPin.innerHTML = `<span class="ld-paket"><i>🎁</i></span>`; geschenkPin.setAttribute("aria-label", "Geschenk abholen"); geschenkPin.addEventListener("click", () => geschenkBei && antippen(geschenkBei));
  // Die Leiste unten zeigt immer genau einen nächsten Schritt: Geschenk, Herz, Sterne abholen, bauen oder dafür laufen
  const BILD = { garten: "🌷", spielplatz: "🛝", teich: "🦆", cafe: "🧁", werkstatt: "🎨", baumhaus: "🌳", musik: "🎵", tiere: "🐑", ballon: "🎈", sternwarte: "🔭" };
  const zielK = $(".ld-ziel"); let gesehen = null, hausEben = false, zielP = null, zielTu = null; zielK.addEventListener("click", () => zielTu && zielTu());
  function ziel() {
    zielP = null; for (const p of plaetze) if (stufe(p.g) < STUFEN && (!zielP || preisVon(p.g) < preisVon(zielP.g))) zielP = p;
    D.ziel = zielP ? { n: zielP.g.name, p: preisVon(zielP.g) } : null; if (!an) return;
    const reif = plaetze.filter((p) => ernte(p) >= ERNTE_AB), zeig = (i, b, em, tu, klasse = "", anteil = -1, klein = "") => { zielK.className = "ld-ziel " + klasse; zielK.children[0].textContent = i; zielK.querySelector("b").textContent = b; zielK.querySelector("u").hidden = anteil < 0; zielK.querySelector("s").style.width = `${max(0, min(1, anteil)) * 100}%`; zielK.querySelector("small").textContent = klein; zielK.querySelector("em").textContent = em; zielTu = tu; };
    const L = X.leisteAktiv(), A = L ? null : X.leisteAngebot(), N = nahe && nahe.p !== gesehen ? nahe.p : null, S = N ? stufe(N.g) : 0;     // steht man direkt vor etwas, geht es in der Leiste darum
    if (nahe && nahe.auto) zeig("🚗", auto.gold ? "Goldenes Rutschauto" : "Dein Rutschauto", "Einsteigen", einsteigen);
    else if (nahe && nahe.haus) zeig("🏠", "Dein Haus", "Reingehen", () => X.zumHaus());
    else if (L) zeig(...L);
    else if (nahe && nahe.w) zeig("♥\uFE0E", `${K.name(nahe.w.id)} wünscht sich etwas`, "Anhören", () => wunschBei && wunschTippen(wunschBei), "herz");
    else if (N && (S || N !== zielP)) zeig(BILD[N.g.id], N.g.name, "Ansehen", () => oeffnen(N), "", -1, S && SPIELE[N.g.id] ? `Mit Spiel: ${SPIELE[N.g.id].name}` : S >= STUFEN ? "Fertig ausgebaut" : S && konto.sterne >= preisVon(N.g) ? `Ausbauen für ${zahl(preisVon(N.g))} ★` : S ? `Stufe ${S} von ${STUFEN}` : `Bauplatz, ${zahl(preisVon(N.g))} ★`);
    else if (geschenkBei) zeig("🎁", `${K.name(geschenkBei.id)} hat ein Geschenk`, "Öffnen", () => { const w = geschenkBei; zuWem(w, () => w === geschenkBei && antippen(w)); }, "da");
    else if (wunschBei && D.w && D.w.ok) zeig("♥\uFE0E", `${K.name(wunschBei.id)} sagt danke`, "Abholen", () => { const w = wunschBei; zuWem(w, () => w === wunschBei && antippen(w)); }, "da herz");
    else if (reif.length) zeig("★", `${reif.reduce((n, p) => n + ernte(p), 0)} Sterne gesammelt`, "Abholen", () => reif.forEach((p, i) => setTimeout(() => ernten(p), i * 160)), "da");
    else if (X.hausNeu()) zeig("🏠", "Du hast ein eigenes Haus", "Ansehen", () => X.zumHaus(), "da");
    else if (A && !(zielP && konto.sterne >= preisVon(zielP.g))) zeig(...A);
    else if (!zielP) zeig("🏡", "Dein Dorf ist fertig", "Runde starten", () => K.laufen());
    else { const g = zielP.g, preis = preisVon(g), s = stufe(g), reicht = konto.sterne >= preis, was = s ? `${g.name} Stufe ${s + 1}` : g.name;
      if (reicht) zeig(BILD[g.id], `${was} bauen`, "Bauen", () => { const p = zielP; zumPlatz(p, () => oeffnen(p)); }, "da", -1, preis ? `${zahl(preis)} ★` : "Geschenkt zum Start");
      else zeig(BILD[g.id], was, "Sterne holen", () => K.laufen(), "", konto.sterne / preis, `${zahl(konto.sterne)} von ${zahl(preis)} ★`); }
  }
  const rede = document.createElement("p"); rede.className = "ld-rede"; rede.hidden = true; $(".ld-pins").append(rede); let redner = null, redeZeit = 0;
  const heute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // Gebäude sammeln Sterne: je Stufe einer pro Stunde, nach zwölf Stunden ist voll
  const ERNTE_AB = 3, ERNTE_STD = 12;
  function ernte(p) { const s = stufe(p.g); if (!s) return 0; const jetzt = Date.now(); let e = +D.e[p.g.id]; if (!e) e = D.e[p.g.id] = jetzt - 4 * 36e5; if (e > jetzt) e = D.e[p.g.id] = jetzt; return Math.floor(min(ERNTE_STD, (jetzt - e) / 36e5) * s); }
  let folge = 0;
  function plus() { const st = $(".ld-werte"); st.classList.remove("plus"); void st.offsetWidth; st.classList.add("plus"); }
  function ernten(p) { const n = ernte(p); if (n < 1) return; D.e[p.g.id] = Date.now(); konto.sterne += n; K.speichern(); ton.stern(folge++); K.funken(p.g.x, p.o.position.y + p.g.h * .7, p.g.z, ["#ffd24a", "#ffe9a0"], 12); anzeigen(); plus(); }
  // Wünsche: ein Bewohner wünscht sich etwas für den nächsten Lauf. Geprüft wird am Rundenende in lauf.js (DORF_WUENSCHE).
  const wunschText = () => K.wuensche.find((q) => D.w && q.id === D.w.id);
  function wunschNeu() { const alt = D.w && D.w.id, r = K.wuensche.filter((q) => q.id !== alt && D.herz >= q.ab), w = leute.filter((q) => q !== ich && q !== geschenkBei && q.tun !== "balkon" && q.tun !== "bahn"); if (!r.length || !w.length) return; const andere = w.filter((q) => q.id !== K.figur()), q = wahl(andere.length ? andere : w); D.w = { id: wahl(r).id, von: q.id, ok: false }; K.speichern(); }
  const wunschLeiste = $(".ld-wunsch"); wunschLeiste.querySelector("button").addEventListener("click", () => K.laufen());
  function wunschTippen(w) {
    if (!D.w.ok) { const q = wunschText(); wunschLeiste.querySelector("p").textContent = `${K.name(w.id)} wünscht sich: ${q.text} Dafür gibt es ♥\uFE0E und ${q.lohn}\u00A0★.`; wunschLeiste.hidden = false; zielK.hidden = true; ton.spur(); return; }
    const q = wunschText(); wunschBei = null; D.w = { id: D.w.id, ok: false, alt: true }; belohnen(w, q ? q.lohn : 20);
  }
  function belohnen(w, lohn, satz = "Danke!") {             // Herz und Sterne für einen Wunsch oder eine Aufgabe
    const vorher = gewachsen(); D.herz++; konto.sterne += lohn; let text = `${satz} Hier ist ein Herz und ${lohn}\u00A0★.`;
    if (D.herz > LETZTE && (D.herz - LETZTE) % WEITER === 0) { konto.sterne += HERZLOHN; text = `${satz} Ein Herz und ${lohn + HERZLOHN}\u00A0★ vom ganzen Dorf.`; }
    schmuecken(); K.speichern(); ton.booster(); w.g.getWorldPosition(v0); K.funken(v0.x, v0.y + 1.2, v0.z, ["#ff6a8c", "#ff9ab4", "#ffffff"]); sagen(w, text); redeZeit = 3.5; for (const q of leute) if (q.tun !== "sitzen") q.huepf = 1.35;
    if (gewachsen() > vorher) { ton.rekord(); setTimeout(() => { if (an) { buch = true; anzeigen(); } }, 1700); blick.schau = 3.4; blick.zz = [4, 5].includes(gewachsen()) ? ENDE + 8 : gewachsen() > 5 ? 0 : BLICK0; } anzeigen(); plus();
  }
  // Aktionen: das Gebäude dreht ein paar Sekunden auf, der Ballon fliegt einmal übers Dorf
  let fest = null, buch = false;
  function feiern(p) { const s = p.taten && p.taten[0]; if (ich && s && p.gebaut) { aussteigen(); if (s.wer && s.wer !== ich) aufstehen(s.wer); const v = s.p.o.localToWorld(new T.Vector3(s.x, 0, s.z)); ich.ziele = []; ich.x = v.x; ich.z = v.z; ich.tut = s.art; ich.tutZeit = 5.5; ich.soll = ich.yaw = p.o.rotation.y + s.ry; }   // die eigene Figur macht mit
    fest = { p, t: 0, dauer: p.g.id === "ballon" && stufe(p.g) > 1 ? 15 : 5.5, n: 0 }; ui.classList.add("schau"); karte.hidden = true; ton[p.g.id === "ballon" ? "abflug" : "ring"](); for (const w of leute) { w.winken = 3; if (w.tun !== "sitzen") w.huepf = 1.35; } }
  function festEnde() { if (!fest) return; const p = fest.p, zu = fest.zu; fest = null; if (zu) { p.o.scale.setScalar(1); ui.classList.remove("schau"); schliessen(); return; } p.o.scale.setScalar(1); ui.classList.remove("schau"); if (offen === p) karte.hidden = false; }
  function festSchritt(dt) {
    if (!fest) return; fest.t += dt; const { p, t } = fest, flug = fest.dauer > 10; if (t > fest.dauer) return festEnde();
    if (t > fest.n * (flug ? 1.5 : .42)) { const i = fest.n++, w = i * 2.4; if (flug) K.funken(sin(w) * 6, 9, blick.ziel.z - 6, p.g.bunt, 14); else { K.funken(p.g.x + cos(w) * 1.2, p.o.position.y + p.g.h * (.5 + (i % 3) * .2), p.g.z + sin(w) * 1.2, p.g.bunt, 24); ton.stern([0, 2, 1, 3, 2, 0, 3, 1][i % 8]); } }
  }
  // Feuerwerk: jede Rakete ist eine einzige Punktwolke, höchstens vier zugleich
  const raketen = []; const F_ZAHL = 150;
  function rakete(x, y, z, farben) {
    let r = raketen.find((q) => q.t >= q.dauer);
    if (!r) {
      if (raketen.length > 3) return;
      const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, "#fff"); v.addColorStop(.25, "rgba(255,255,255,.85)"); v.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = v; g.fillRect(0, 0, 64, 64);
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.BufferAttribute(new Float32Array(F_ZAHL * 3), 3)); geo.setAttribute("color", new T.BufferAttribute(new Float32Array(F_ZAHL * 3), 3));
      const n = new T.Points(geo, new T.PointsMaterial({ size: .62, map: new T.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); n.frustumCulled = false; wurzel.add(n); r = { n, v: new Float32Array(F_ZAHL * 3) }; raketen.push(r);
    }
    const f = new T.Color(), col = r.n.geometry.attributes.color, a = farben.map((q) => q);
    for (let i = 0; i < F_ZAHL; i++) { const strahl = Math.floor(i / 3), h = 1 - 2 * (strahl + .5) / (F_ZAHL / 3), q = Math.sqrt(1 - h * h), w = strahl * 2.4, v = (strahl % 3 ? 10 : 6) * (1 - (i % 3) * .1); r.v.set([cos(w) * q * v, h * v, sin(w) * q * v], i * 3); f.set(a[strahl % a.length]).multiplyScalar(.75 - (i % 3) * .2); col.setXYZ(i, f.r, f.g, f.b); }
    col.needsUpdate = true; r.n.position.set(x, y, z); r.t = 0; r.dauer = 1.9; r.n.visible = true;
  }
  function raketenSchritt(dt) {
    for (const r of raketen) { if (r.t >= r.dauer) continue; r.t += dt; const u = min(1, r.t / r.dauer), weg = (1 - Math.exp(-2.6 * r.t)) / 2.2, p = r.n.geometry.attributes.position; for (let i = 0; i < F_ZAHL * 3; i += 3) p.setXYZ(i / 3, r.v[i] * weg, r.v[i + 1] * weg - r.t * r.t * .9, r.v[i + 2] * weg); p.needsUpdate = true; r.n.material.opacity = 1 - u * u; r.n.visible = u < 1; }
  }
  let knallZeit = 2; const dunkel = () => { const h = new Date().getHours(); return h >= 17 || h < 6; };
  function feuerwerk(dt) { raketenSchritt(dt); if (gewachsen() < WACHSEN.length || !(pruefen.dunkel ?? dunkel()) || (knallZeit -= dt) > 0) return; knallZeit = .7 + random() * 1.5; rakete((random() - .5) * 22, boden(blick.z) + 13 + random() * 7, blick.z - 26 - random() * 10, wahl(GEBAEUDE).bunt); }
  const pruefen = {};
  let offen = null;
  function anzeigen() {
    const n = stufen(konto); $(".ld-sterne").textContent = `★ ${zahl(konto.sterne)}`; const naechste = WACHSEN.find((q) => q.ab > D.herz), hz = $(".ld-herzen"); hz.textContent = `♥\uFE0E ${D.herz}${naechste ? "/" + naechste.ab : ""}`; hz.setAttribute("aria-label", `${D.herz} Herzen, Dorfstufe ansehen`);
    ui.classList.toggle("liest", !!offen || buch); if (offen || buch) wunschLeiste.hidden = true;
    ziel(); zielK.hidden = !!offen || buch || !wunschLeiste.hidden || !an; for (const p of plaetze) { const s = stufe(p.g), preis = preisVon(p.g); const reif = ernte(p) >= ERNTE_AB; p.reif = reif; p.pin.innerHTML = reif ? `<i class="ld-ernte">★</i>` : s ? `<i class="ld-pfeil"></i>` : `<b></b><span></span>`; if (!s) { p.pin.firstChild.textContent = p.g.name; p.pin.lastChild.textContent = preis ? `${zahl(preis)} ★` : "Geschenkt"; } p.zeigen = reif || (s ? s < STUFEN && konto.sterne >= preis : p === zielP);   // von den leeren Plätzen trägt nur das nächste Ziel ein Schild
      p.pin.classList.toggle("hoch", s > 0); p.pin.setAttribute("aria-label", reif ? `${p.g.name}: ${ernte(p)} Sterne abholen` : `${p.g.name}, ${s ? `Stufe ${s} von ${STUFEN}` : "noch nicht gebaut"}${s < STUFEN ? `, ${s ? "ausbauen" : "bauen"} für ${zahl(preis)} Sterne` : ""}`); p.pin.classList.toggle("geht", s < STUFEN && konto.sterne >= preis); }
    karte.classList.toggle("wege", buch && !offen); const lauf = $(".ld-los"); lauf.hidden = true;
    karte.hidden = !offen && !buch || !!fest; $(".ld-aktion").hidden = $(".ld-spiel").hidden = true;
    if (buch && !offen) {                                 // Karte zur Dorfstufe: was mit den nächsten Herzen dazukommt
      const da = gewachsen(), ab = max(0, min(da - 1, WACHSEN.length - 3)), liste = WACHSEN.slice(ab, ab + 3); $(".ld-name").textContent = "Dein Dorf wächst"; $(".ld-stufe").textContent = da < WACHSEN.length ? `Noch ${WACHSEN[da].ab - D.herz} ♥\uFE0E bis zur nächsten Überraschung` : `Alle ${WEITER} ♥\uFE0E gibt es ${HERZLOHN} ★ vom ganzen Dorf`;
      $(".ld-weg").innerHTML = liste.map((q, i) => `<li class="${ab + i < da ? "da" : ab + i === da ? "jetzt" : ""}"><i>${ab + i < da ? "✓" : q.ab}</i><span></span></li>`).join(""); [...$(".ld-weg").children].forEach((q, i) => { q.lastChild.textContent = liste[i].text; });
      $(".ld-nutzen").textContent = n ? `Deine Gebäude bringen +${n * BONUS} % Sterne je Runde` : ""; $(".ld-bauen").hidden = true; $(".ld-hinweis").textContent = "Herzen gibt es für Aufgaben und Wünsche der Bewohner."; return;
    }
    if (!offen) return; const g = offen.g, s = stufe(g), voll = s >= STUFEN, preis = voll ? 0 : preisVon(g), fehlt = voll ? 0 : preis - konto.sterne, k = $(".ld-bauen");
    $(".ld-name").textContent = g.name; $(".ld-stufe").innerHTML = [0, 1, 2].map((i) => `<i class="${i < s ? "da" : ""}">★</i>`).join(""); $(".ld-stufe").setAttribute("aria-label", `Stufe ${s} von ${STUFEN}`); $(".ld-weg").innerHTML = "<li><span></span></li>"; $(".ld-weg span").textContent = voll ? "Fertig ausgebaut" : g.texte[s];
    $(".ld-nutzen").textContent = voll ? `Bringt +${STUFEN * BONUS} % Sterne je Runde und ${STUFEN} ★ je Stunde` : `Bringt +${BONUS} % Sterne je Runde und 1 ★ je Stunde`;
    k.hidden = voll || fehlt > 0; lauf.hidden = !(fehlt > 0); k.textContent = voll ? "" : `${s ? "Ausbauen" : "Bauen"} · ${preis ? `${zahl(preis)} ★` : "geschenkt"}`; const S = s && SPIELE[g.id]; $(".ld-hinweis").textContent = [fehlt > 0 ? `${zahl(konto.sterne)} von ${zahl(preis)} ★` : "", S ? X.bestzeit(S.art) : "", S ? X.lohnHeute(S.art) : ""].filter(Boolean).join(" · "); $(".ld-spiel").hidden = !S; if (S) $(".ld-spiel").textContent = S.name; $(".ld-aktion").hidden = !s; $(".ld-aktion").textContent = g.id === "ballon" && s < 2 ? "Windräder anpusten" : g.aktion;
  }
  function oeffnen(p) { festEnde(); buch = false; gesehen = p; if (ernte(p) >= ERNTE_AB) ernten(p); offen = p; karte.hidden = false; ui.classList.add("nah"); ton.spur(); anzeigen(); }
  function schliessen() { festEnde(); buch = false; wunschLeiste.hidden = true; offen = null; karte.hidden = true; ui.classList.remove("nah"); anzeigen(); }
  $(".ld-x").addEventListener("click", schliessen); $(".ld-zurueck").addEventListener("click", () => X.raus() || K.verlassen());
  $(".ld-spiel").addEventListener("click", () => { if (offen && !fest && offen.pop >= 1) X.start(SPIELE[offen.g.id].art); });
  $(".ld-los").addEventListener("click", () => K.laufen());
  $(".ld-aktion").addEventListener("click", () => { if (offen && !fest && offen.pop >= 1) feiern(offen); });
  $(".ld-herzen").addEventListener("click", () => { if (offen) schliessen(); buch = !buch; ton.spur(); anzeigen(); });
  $(".ld-bauen").addEventListener("click", () => {
    if (!offen || offen.pop < 1) return; const g = offen.g, s = stufe(g), preis = preisVon(g); if (s >= STUFEN || konto.sterne < preis) return;
    konto.sterne -= preis; konto.dorf.h[g.id] = s + 1; if (!s) D.e[g.id] = Date.now(); K.speichern(); ton.rekord(); if (navigator.vibrate) navigator.vibrate(40);
    bauen(offen); fussKarte(); offen.pop = 0; K.funken(offen.o.position.x, offen.o.position.y + 1.2, offen.o.position.z);
    for (const w of leute) if (w.tun !== "sitzen") { w.huepf = 1.35; } anzeigen();
    // Karte weg, damit man sieht, was entstanden ist; die Nächsten laufen gleich hin und probieren es aus
    fest = { p: offen, t: 0, dauer: 4.2, n: 0, zu: true }; ui.classList.add("schau"); karte.hidden = true;
    const stellen = [...offen.taten, ...offen.sitze].filter((q) => !q.wer), helfer = leute.filter((w) => (w.tun === "stehen" || w.tun === "gehen") && !w.will && !w.paar && w !== geschenkBei && !(w === wunschBei && D.w && D.w.ok)).sort((a, b) => abs(a.z - g.z) - abs(b.z - g.z)); for (const [i, q] of stellen.slice(0, 3).entries()) if (helfer[i]) { hingehen(helfer[i], q); helfer[i].eil = 1.5; }
  });
  function sagen(w, text, zeit = 2.6) { redner = w; redeZeit = zeit; rede.textContent = text; rede.hidden = false; }
  function antippen(w) {
    if (X.tippen(w)) return;
    w.winken = 1.6; if (w.tun !== "sitzen") w.huepf = .9;
    if (w === geschenkBei) { const n = 10 + 5 * stufen(konto); geschenkBei = null; konto.dorf.tag = heute(); konto.sterne += n; K.speichern(); ton.booster(); sagen(w, `Für dich: ${n} ★! Morgen habe ich wieder etwas.`); redeZeit = 4; w.g.getWorldPosition(v0); K.funken(v0.x, v0.y + 1.2, v0.z); anzeigen(); plus(); }
    else if (w === wunschBei && D.w && !D.w.alt) wunschTippen(w);
    else { ton.stern(Math.floor(random() * 4)); sagen(w, wahl(SAETZE)); }
  }

  // ---------- Wischen, Tippen, Kamera ----------
  const BLICK0 = 6.8;
  const blick = { yaw: 0, auto: 0, gier: 0, neig: 0, fx: 0, fz: 0, dreh: 0, heb: 0, weit: 0, zweit: 0, z: 0, zz: 0, yaw: 0, zy: 0, nah: 0, pos: new T.Vector3(), ziel: new T.Vector3(), neu: true, p: null }; let finger = null;
  const strahl = new T.Raycaster(), p2 = new T.Vector2(), kugelL = new T.Sphere(), treffer = new T.Vector3();
  // Ein Daumen wie in Fröbelinchens World: auflegen und ziehen läuft, kurz tippen handelt. Der Anker sitzt, wo der Daumen aufsetzt, und zieht nach.
  const TOT = 9, VOLL = 42, stab = $(".ld-stick"), tasten = new Set(), stick = { x: 0, y: 0 };
  // Kamera drehen: oben auf dem Bild wischen, mit dem zweiten Finger beim Laufen oder mit der Maus ziehen
  let dreher = null; const OBEN = .45;
  const loslassen = () => { finger = null; stick.x = stick.y = 0; stab.hidden = true; };
  huelle.addEventListener("pointerdown", (e) => { if (!an || X.sperrt() || e.target.closest(".lauf-dorf button, .ld-karte, .ld-wunsch")) return; const r = huelle.getBoundingClientRect(); if (finger || e.pointerType === "mouse" || e.clientY - r.top < r.height * OBEN) { if (!dreher) dreher = { id: e.pointerId, x: e.clientX, y: e.clientY, zieht: false }; } else finger = { id: e.pointerId, x: e.clientX, y: e.clientY, zieht: false }; });
  addEventListener("pointermove", (e) => {
    if (an && dreher && e.pointerId === dreher.id) {
      const dx = e.clientX - dreher.x, dy = e.clientY - dreher.y; if (!dreher.zieht && hypot(dx, dy) < TOT) return; if (!dreher.zieht) { dreher.zieht = true; if (offen || buch || !wunschLeiste.hidden || fest) schliessen(); }
      dreher.x = e.clientX; dreher.y = e.clientY; blick.gier += dx * .008; blick.neig = max(-.6, min(1, blick.neig + dy * .005)); if (!D.kam && (blick.weg = (blick.weg || 0) + abs(dx)) > 60) D.kam = 1; return;
    }
    if (!an || !finger || e.pointerId !== finger.id) return; let dx = e.clientX - finger.x, dy = e.clientY - finger.y, l = hypot(dx, dy); if (!finger.zieht && l < TOT) return;
    if (!finger.zieht) { finger.zieht = true; if (offen || buch || !wunschLeiste.hidden || fest) schliessen(); }
    if (l > VOLL) { const u = (l - VOLL) / l; finger.x += dx * u; finger.y += dy * u; dx *= 1 - u; dy *= 1 - u; l = VOLL; }
    const k = l < TOT ? 0 : min(1, .4 + .75 * (l - TOT) / (VOLL - TOT)); stick.x = l ? dx / l * k : 0; stick.y = l ? dy / l * k : 0;
    const r = huelle.getBoundingClientRect(); stab.hidden = false; stab.style.transform = `translate(${finger.x - r.left}px, ${finger.y - r.top}px)`; stab.firstChild.style.transform = `translate(${dx}px, ${dy}px)`;
  });
  addEventListener("pointercancel", (e) => { if (finger && e.pointerId === finger.id) loslassen(); if (dreher && e.pointerId === dreher.id) dreher = null; }); addEventListener("blur", () => { tasten.clear(); dreher = null; loslassen(); });
  addEventListener("pointerup", (e) => {
    const D_ = dreher && e.pointerId === dreher.id; if (!D_ && (!finger || e.pointerId !== finger.id)) return; const tippte = !(D_ ? dreher : finger).zieht; if (D_) dreher = null; else loslassen(); if (!an || X.spielt() || !tippte || !huelle.contains(e.target) || e.target.closest(".lauf-dorf button, .ld-karte, .ld-wunsch")) return;
    if (fest) { festEnde(); return; } if (buch || !wunschLeiste.hidden) { schliessen(); return; }
    const r = huelle.getBoundingClientRect(); p2.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); strahl.setFromCamera(p2, K.kamera());
    let beste = null, weite = 1e9; for (const w of leute) { if (w === ich) continue; w.g.getWorldPosition(kugelL.center); kugelL.center.y += .8; kugelL.radius = .95; if (strahl.ray.intersectSphere(kugelL, treffer)) { const d = treffer.distanceTo(strahl.ray.origin); if (d < weite) { weite = d; beste = () => zuWem(w, () => antippen(w)); } } }
    for (const p of plaetze) if (strahl.ray.intersectBox(p.box, treffer)) { const d = treffer.distanceTo(strahl.ray.origin) + 1.5; if (d < weite) { weite = d; beste = () => zumPlatz(p, () => oeffnen(p)); } }
    if (bahn && !beste) for (const g of bahn.wagen) { kugelL.center.copy(g.position); kugelL.center.y += .6; kugelL.radius = 1; if (strahl.ray.intersectSphere(kugelL, treffer)) beste = () => { bahn.schnell = 4; ton.glocke ? ton.glocke() : ton.ring(); if (bahn.gast) { bahn.gast.winken = 3; zeichen(bahn.gast, ["🚂", "😄"]); } }; }
    if (offen) { schliessen(); return; } if (beste) { beste(); return; }
    ebene.constant = -boden(ich ? ich.z : 0); if (ich && strahl.ray.intersectPlane(ebene, treffer) && treffer.z > ENDE - 7 && treffer.z < 7 && abs(treffer.x) < 9) { ich.ziele = [[treffer.x, treffer.z]]; ich.dann = null; }   // Tipp auf den Boden: dorthin laufen
  });
  addEventListener("keydown", (e) => {
    if (!an) return; if (e.code === "Escape") { e.preventDefault(); if (X.raus()) return; if (offen || buch) schliessen(); else K.verlassen(); return; }
    if (e.code === "KeyE" && !offen && !X.spielt() && zielTu && !zielK.hidden) { zielTu(); return; }
    if (/^(Arrow(Up|Down|Left|Right)|Key[WASD])$/.test(e.code)) { e.preventDefault(); tasten.add(e.code); if ((offen || buch) && !fest) schliessen(); }
  }); addEventListener("keyup", (e) => tasten.delete(e.code));
  const ebene = new T.Plane(new T.Vector3(0, 1, 0), 0);

  // ---------- Eigene Figur: laufen, anstoßen, benutzen ----------
  let nahe = null, naheAlt = "";
  // Umrisse zum Anstoßen im Bauplatz: halbe Breite, hinten, vorn (vorn ist +z)
  const UMRISS = { garten: [2.5, -2.3, 2.7], spielplatz: [2.6, -2.2, 1.3], teich: [2.4, -2.0, 2.0], cafe: [2.4, -2.1, 1.2], werkstatt: [2.4, -2.0, 1.7], baumhaus: [.8, -.9, .9], musik: [2.4, -2.3, 2.3], tiere: [2.7, -2.4, 2.4], ballon: [2.0, -2.0, 2.0], sternwarte: [1.8, -2.2, 1.1] };
  function weg(w, x, z, r) { const dx = w.x - x, dz = w.z - z, d = hypot(dx, dz); if (d < r && d > .001) { w.x = x + dx / d * r; w.z = z + dz / d * r; } }
  function anstossen(w) {
    for (const p of plaetze) {
      if (!stufe(p.g)) continue; const c = cos(p.o.rotation.y), s = sin(p.o.rotation.y), dx = w.x - p.g.x, dz = w.z - p.g.z; if (abs(dx) + abs(dz) > 8) continue;
      let x = dx * c - dz * s, z = dx * s + dz * c; const [B, h, v] = UMRISS[p.g.id], R = w.faehrt ? .95 : .35; if (abs(x) > B + R || z < h - R || z > v + R) continue;
      const a = B + R - abs(x), b = z - h + R, d = v + R - z; if (d <= a && d <= b) z = v + R; else if (a <= b) x = (x < 0 ? -1 : 1) * (B + R); else z = h - R; w.x = p.g.x + x * c + z * s; w.z = p.g.z - x * s + z * c;
    }
    const n = gewachsen(), A = w.faehrt ? .6 : 0; if (n) for (const z of [4.6, -8.8, -21.8, -34.8, -47.8]) for (const u of [-1, 1]) { weg(w, u * 4.1, z, .85 + A); if (n > 1 && z < 4) weg(w, u * 3.9, z + 1.5, .5 + A); } if (n > 3) weg(w, 0, ENDE - 5, 1.65 + A); if (n > 4) weg(w, -5.2, ENDE - 3, 1.35 + A);
    if (bahn && !erst()) for (const g of bahn.wagen) weg(w, g.position.x, g.position.z, .75 + A); if (auto && !w.faehrt) weg(w, auto.x, auto.z, 1.1);
    for (const q of leute) if (q !== w && (q.tun === "stehen" || q.tun === "gehen" || q.tun === "tun" || q.tun === "reden")) weg(w, q.x, q.z, .72 + A * .7);
    X.anstossen(w); w.x = max(-9.5, min(9.5, w.x)); w.z = max(ENDE - 7.5, min(11, w.z));
  }
  // Von selbst hinlaufen: über Haupt- und Querweg, danach dann() ausführen
  function zuWem(w, dann) { if (!ich || hypot(w.x - ich.x, w.z - ich.z) < 2.6 || w.tun === "balkon" || w.tun === "bahn" || w.tun === "sitzen") { dann(); return; } hin(ich, w.x, w.z); ich.tun = "held"; ich.dann = dann; ich.wer = w; ich.stau = 0; }
  function zumPlatz(p, dann) { if (!ich || hypot(p.g.x - ich.x, p.g.z - ich.z) < 5.4) { dann(); return; } const v = p.o.localToWorld(new T.Vector3(0, 0, 3.7)); hin(ich, v.x, v.z); ich.tun = "held"; ich.dann = dann; ich.wer = null; ich.stau = 0; }
  const pfeil = new T.Mesh(new Bau().add(new T.ConeGeometry(.3, .62, 3).rotateY(PI / 6).rotateX(-PI / 2), "#ffb02e", { ao: 0, sy: .3, oben: "#ffd76a" }).geo(), M.licht); pfeil.visible = false; wurzel.add(pfeil);
  function hinlaufen(x, z, dann = null, vor = []) { if (!ich) return; if (vor.length) ich.ziele = [...vor, [x, z]]; else hin(ich, x, z); ich.tun = "held"; ich.dann = dann; ich.wer = null; ich.stau = 0; }
  // Rutschauto aus dem Abenteuer: Einsteigen über die Leiste, dann fährt man damit, im Haus und bei Spielen bleibt es draußen stehen
  let auto = null; const AUTO_GR = .8, AUTO_SITZ = .72;
  function autoStellen() {
    const s = wagenStand(konto); if (!s) return; if (auto && auto.gold !== s.gold) { abmelden(auto.g); wurzel.remove(auto.g); auto = null; }
    if (!auto) {                                          // mit den sparsamen Formen des Dorfs: es zählt samt Schatten
      const B = Object.assign(Object.create(F), { rbox: kiste, rzyl, kugel: (r, a, b) => (r < .06 ? F.kugel(r, 4, 3) : kugel(r, a, b)) });
      auto = { ...rutschauto(T, B, s.gold), gold: s.gold }; auto.g.scale.setScalar(AUTO_GR); wurzel.add(auto.g); auto.k.parent.children.forEach((m) => { if (m.isInstancedMesh) m.castShadow = !handy; }); schattenGrob(auto.g); abstufen(auto.g);
    }
    const stand = QUERWEGE.map((z) => z - 3.9); Object.assign(auto, { x: -4.8, z: stand.find((z) => z < startZ - 4) ?? stand[4], yaw: -1.15, v: 0, eben: false }); autoZeigen();   // neben dem Hauptweg, links vor der Figur, nicht auf den Schienen
  }
  const autoZeigen = () => { auto.g.position.set(auto.x, max(boden(auto.z), LK.hoehe(auto.x, auto.z)) + .02, auto.z); auto.g.rotation.y = auto.yaw; };
  function einsteigen() { if (!ich || !auto || ich.faehrt) return; ich.tut = null; ich.faehrt = true; ich.x = auto.x; ich.z = auto.z; ich.yaw = auto.yaw; ich.ziele = []; ich.dann = null; naheAlt = "-"; ton.booster(); anzeigen(); }
  function aussteigen() { if (!ich || !ich.faehrt) return; ich.faehrt = false; ich.v = ich.vx = ich.vz = 0; ich.ziele = []; ich.dann = null; auto.eben = true; ich.x += cos(ich.yaw) * 1.3; ich.z -= sin(ich.yaw) * 1.3; anstossen(ich); naheAlt = "-"; anzeigen(); }
  // Die Bimmelbahn schiebt ein Auto beiseite, das auf den Schienen steht
  function autoSchieben() { if (!bahn || erst()) return; for (const g of bahn.wagen) { const dx = auto.x - g.position.x, dz = auto.z - g.position.z, d = hypot(dx, dz); if (d > 1.5) continue; const x = auto.x; weg(auto, g.position.x, g.position.z, 1.5); auto.x += (abs(x) > 2.75 ? Math.sign(x) : -Math.sign(x || 1)) * .03; } }
  function autoSchritt(w, dt) { if (!auto) return; if (w.faehrt) { const d = w.v * dt; auto.x = w.x; auto.z = w.z; auto.yaw = w.yaw; auto.rollen(d / AUTO_GR, 0); auto.k.position.y = w.v > .5 ? abs(sin(performance.now() / 90)) * .02 : 0; if (w.v > 4 && (auto.rauch = (auto.rauch || 0) - dt) < 0) { auto.rauch = .25; K.puff(w.x + sin(w.yaw) * 1.5, w.g.position.y + .2, w.z + cos(w.yaw) * 1.5); } } else { autoSchieben(); if (auto.eben && hypot(auto.x - w.x, auto.z - w.z) > 2.6) auto.eben = false; } autoZeigen(); }
  function heldSchritt(w, dt, t) {
    if (w.faehrt && (X.sperrt() || X.spielt())) aussteigen();
    if (X.sperrt()) { nahe = null; hausEben ||= X.wohnt(); pfeil.visible = false; if (!X.wohnt()) w.v = 0; return; }
    let x = stick.x, y = stick.y; const T_ = tasten; if (!x && !y && T_.size) { x = (T_.has("ArrowRight") || T_.has("KeyD") ? 1 : 0) - (T_.has("ArrowLeft") || T_.has("KeyA") ? 1 : 0); y = (T_.has("ArrowDown") || T_.has("KeyS") ? 1 : 0) - (T_.has("ArrowUp") || T_.has("KeyW") ? 1 : 0); const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } }
    if (offen || buch || fest) x = y = 0; const selbst = hypot(x, y) > .05; let vx = 0, vz = 0;
    if (selbst) { w.ziele = []; w.dann = null; w.tut = null; const c = cos(blick.dreh), s = sin(blick.dreh); const tempo = w.faehrt ? 9.5 : 5.6; vx = (x * c + y * s) * tempo; vz = (-x * s + y * c) * tempo; }
    else if (w.ziele.length && !offen && !fest) {
      const letzter = w.ziele.length === 1, [zx, zz] = w.ziele[0], dx = zx - w.x, dz = zz - w.z, d = hypot(dx, dz), da = letzter && w.wer && w.dann ? hypot(w.wer.x - w.x, w.wer.z - w.z) < 1.7 : d < (letzter ? .35 : .9);
      if (da || (w.stau || 0) > .7) { if (letzter || w.stau > .7) { w.ziele = []; w.stau = 0; const f = w.dann; w.dann = null; if (w.wer) w.yaw = Math.atan2(w.x - w.wer.x, w.z - w.wer.z); w.wer = null; if (f) f(); } else w.ziele.shift(); }
      else { const v = min(7.4, 2 + d * 3); vx = dx / d * v; vz = dz / d * v; }
    }
    if (w.tut) { w.yaw = drehe(w.yaw, w.soll + (w.dreh || 0), min(1, dt * 6)); if ((w.tutZeit -= dt) < 0) w.tut = null; }
    const k = min(1, dt * (w.faehrt ? 4 : 11)); w.vx = (w.vx || 0) + (vx - (w.vx || 0)) * k; w.vz = (w.vz || 0) + (vz - (w.vz || 0)) * k;
    const x0 = w.x, z0 = w.z; w.x += w.vx * dt; w.z += w.vz * dt; if (hypot(w.vx, w.vz) > .05 && !w.tut) anstossen(w); w.v = hypot(w.x - x0, w.z - z0) / max(.001, dt);
    if (w.ziele.length) w.stau = w.v < .8 ? (w.stau || 0) + dt : 0;
    if (w.v > .3) { w.yaw = drehe(w.yaw, Math.atan2(-w.vx, -w.vz), min(1, dt * (w.faehrt ? 7 : 12))); const alt = w.lauf; w.lauf += w.v * dt * 2.7; if (!w.faehrt && Math.floor(alt / PI) !== Math.floor(w.lauf / PI)) ton.schritt(.35); w.winken = 0; }
    if (!D.lief) { if (selbst && (w.weg = (w.weg || 0) + w.v * dt) > 2) { D.lief = 1; if (redner === w) { redner = null; rede.hidden = true; } } else if (!redner && !offen && !buch && !fest && blick.weit < .25 && !w.ziele.length && (w.gesagt || 0) < 2) { w.gesagt = (w.gesagt || 0) + 1; sagen(w, matchMedia("(hover: hover)").matches ? "Lauf mit den Pfeiltasten herum." : "Zieh mit dem Daumen, dann laufe ich."); redeZeit = 6; w.winken = 2; } }
    else if (!D.kam && !w.sagte && (w.weg2 = (w.weg2 || 0) + w.v * dt) > 7 && !redner && !offen && !fest) { w.sagte = true; sagen(w, matchMedia("(hover: hover)").matches ? "Zieh mit der Maus, dann drehst du die Kamera." : "Wisch oben im Bild, dann dreht sich die Kamera."); redeZeit = 5; }
    // Im Vorbeilaufen: Geschenk und Herz abholen, reife Sterne einsammeln
    if (w.v > .5 && !offen && !fest && !X.spielt()) {
      for (const q of [geschenkBei, wunschBei && D.w && D.w.ok && !D.w.alt ? wunschBei : null]) if (q && hypot(q.x - w.x, q.z - w.z) < 1.35) { w.ziele = []; w.dann = null; antippen(q); break; }
      for (const p of plaetze) if (p.reif && hypot(p.g.x - w.x, p.g.z - w.z) < 6.6) ernten(p);
    }
    nahe = null; if (!offen && !buch && !fest && !X.spielt()) {
      if (wunschBei && D.w && !D.w.ok && !D.w.alt && wunschBei.tun !== "balkon" && wunschBei.tun !== "bahn" && hypot(wunschBei.x - w.x, wunschBei.z - w.z) < 2.3) nahe = { w: wunschBei }; else if (!erst() && X.hausNah(w)) nahe = hausEben ? null : { haus: true };
      else { let b = 5; for (const p of plaetze) { const d = hypot(p.g.x - w.x, p.g.z - w.z); if (d < b) { b = d; nahe = { p }; } } }
    }
    if (hausEben && !X.hausNah(w)) hausEben = false; if (gesehen && hypot(gesehen.g.x - w.x, gesehen.g.z - w.z) > 6.5) gesehen = null;
    if (auto) { const frei = !offen && !buch && !fest && !X.spielt(); if (frei && !w.faehrt && !(nahe && (nahe.w || auto.eben && nahe.p !== gesehen)) && hypot(auto.x - w.x, auto.z - w.z) < 2.1) nahe = { auto: true }; auto.steht = frei && w.faehrt && w.v < .5 ? (auto.steht || 0) + dt : 0; autoSchritt(w, dt); }   // aussteigen: Schild über dem Auto, sobald es steht, die Leiste bleibt frei
    const key = nahe ? (nahe.auto ? "auto" : nahe.haus ? "haus" : nahe.w ? "w" + nahe.w.id : nahe.p.g.id) : ""; if (key !== naheAlt) { naheAlt = key; if (wunschLeiste.hidden) anzeigen(); } if (!wunschLeiste.hidden && selbst) { wunschLeiste.hidden = true; anzeigen(); }
    // Pfeil am Boden zeigt zum nächsten Schritt, solange er weiter weg ist
    const aktiv = X.pfeilZiel(), o = aktiv || geschenkBei || (wunschBei && D.w && D.w.ok && !D.w.alt ? wunschBei : zielP && konto.sterne >= preisVon(zielP.g) ? zielP.g : null), dx = o ? o.x - w.x : 0, dz = o ? o.z - w.z : 0; pfeil.visible = !!o && !offen && !fest && blick.weit < .3 && (!X.spielt() || !!aktiv) && hypot(dx, dz) > (aktiv ? 2.4 : 5.4);
    if (pfeil.visible) { const a = Math.atan2(-dx, -dz), u = (w.faehrt ? 2.3 : 1.25) + sin(t * 5) * .1; pfeil.position.set(w.x - sin(a) * u, max(boden(w.z), LK.hoehe(w.x, w.z)) + .16, w.z - cos(a) * u); pfeil.rotation.y = a; }
  }
  const zp = new T.Vector3(), zz = new T.Vector3();
  function kameraSchritt(dt, kam) {
    let folgt = 0; const hoch = kam.aspect < .8, k = blick.neu ? 1 : min(1, dt * (blick.flug > 0 ? 2.2 : 5)); blick.flug = max(0, (blick.flug || 0) - dt); blick.schau = max(0, (blick.schau || 0) - dt); blick.zweit = blick.schau > 0 || blick.flug > 1.5 ? 1 : 0; if (ich && !blick.zweit) blick.zz = min(BLICK0, ich.z + 9); blick.weit += (blick.zweit - blick.weit) * min(1, dt * 3.5); blick.z += (blick.zz - blick.z) * min(1, dt * 9); 
    if (fest && fest.dauer > 10) { const u = fest.t / fest.dauer, e = u * u * (3 - 2 * u), z = 12 + (ENDE - 18) * sin(e * PI), y = 7 + 9 * sin(e * PI); zp.set(sin(u * 6.3) * 6, boden(0) + y, z); zz.set(sin(u * 6.3 + .6) * 3, boden(0) + 1.5, z - 17); }
    else if ((folgt = X.kamera(dt, hoch, zp, zz))) { /* Spiel oder Haus führt die Kamera */ }
    else if (offen) { const g = offen.g, y = boden(g.z), w = offen.o.rotation.y * .38 + sin(performance.now() / 5000) * .1, r = hoch ? 11.6 + g.h * .75 : 9 + g.h; zp.set(g.x + sin(w) * r, y + 3.6 + g.h * .55, g.z + cos(w) * r); zz.set(g.x, y + g.h * .42, g.z); }
    else {                                                // hinter der eigenen Figur her, Blick ins Dorf; m = 1 zeigt das ganze Dorf
      const m = blick.weit, r = (hoch ? 25 : 23), zy = boden(blick.z), w = ich || { x: 0, z: startZ, vx: 0, vz: 0 }, e = (q) => 1 - Math.exp(-dt * q);
      blick.fx += (w.x - blick.fx) * e(9); blick.fz += (w.z - blick.fz) * e(9); { const q = max(0, cos(blick.gier)), quer = (w.vx || 0) * cos(blick.dreh) - (w.vz || 0) * sin(blick.dreh); blick.auto += (max(-.75, min(.75, -w.x * .06 * q - quer * .045)) - blick.auto) * e(1.8); blick.dreh = blick.auto + blick.gier; }   // gier: vom Spieler gedreht
      const s = sin(blick.dreh), c = cos(blick.dreh), y = max(boden(blick.fz), LK.hoehe(blick.fx, blick.fz)); let zu = 0; zp.set(s, .62, c).normalize(); strahl.ray.origin.set(blick.fx, y + 1.1, blick.fz); strahl.ray.direction.copy(zp);
      for (const p of plaetze) if (stufe(p.g) && (p.g.x - blick.fx) * s + (p.g.z - blick.fz) * c > -.5 && strahl.ray.intersectBox(p.box, treffer) && treffer.distanceTo(strahl.ray.origin) < 9) zu = 1;
      if ((X.haus.x - blick.fx) * s + (X.haus.z - blick.fz) * c > -.5 && strahl.ray.intersectBox(X.hausBox(), treffer) && treffer.distanceTo(strahl.ray.origin) < 9) zu = 1;   // Haus im Weg: von weiter oben darüber schauen
      blick.heb += (zu - blick.heb) * e(3); const a = (hoch ? 7.8 : 7.2) - blick.heb * 3.2, h = 4.7 + blick.heb * 4.6 + blick.neig * 3, v = 3.6 - blick.heb * 2.4 - max(-1.2, min(1.4, ((w.vx || 0) * s + (w.vz || 0) * c) * .22));
      zp.set(blick.fx + s * a, y + h, blick.fz + c * a).lerp(vS.set(0, zy + 14.6, blick.z - 8 + r), m); zz.set(blick.fx - s * v, y + 1.15, blick.fz - c * v).lerp(vS.set(0, zy + 1.1, blick.z - 11.5), m);
    }
    if (blick.neu) { blick.pos.copy(zp); blick.ziel.copy(zz); blick.neu = false; } { const q = offen || fest || blick.weit > .02 || blick.nah > .02 ? min(1, k * .7) : 1; blick.fest = q < 1 ? 0 : min(1, (blick.fest || 0) + dt * 2); const u = folgt || (q < 1 ? q : min(1, k * .7 + blick.fest)); blick.pos.lerp(zp, u); blick.ziel.lerp(zz, u); } if (offen !== blick.p) blick.p = offen;
    ui.classList.toggle("breit", !hoch); blick.nah += ((offen && !fest || X.nah() ? 1 : 0) - blick.nah) * min(1, dt * 4);
    kam.position.copy(blick.pos); kam.position.y = max(kam.position.y, LK.hoehe(kam.position.x, kam.position.z) + 1.2); kam.lookAt(blick.ziel); blick.yaw = Math.atan2(kam.position.x - blick.ziel.x, kam.position.z - blick.ziel.z);
    const b = huelle.clientWidth || 1, h = huelle.clientHeight || 1; if (blick.nah > .01) kam.setViewOffset(b, h, hoch ? 0 : min(b * .22, 190) * blick.nah, hoch ? h * .17 * blick.nah : 0, b, h); else if (kam.view && kam.view.enabled) kam.clearViewOffset(); kam.updateMatrixWorld();
  }
  function setzePin(k, x, y, z, kam, sichtbar) {
    if (sichtbar) { zp.set(x, y, z).project(kam); sichtbar = zp.z < 1 && abs(zp.x) < 1.15 && zp.y < 1.1 && zp.y > -.76; } k.style.visibility = sichtbar ? "" : "hidden"; if (!sichtbar) return;
    const b = huelle.clientWidth, h = huelle.clientHeight, halb = k.offsetWidth / 2 + 6; k.style.transform = `translate(${max(halb, min(b - halb, (zp.x * .5 + .5) * b)).toFixed(1)}px, ${((.5 - zp.y * .5) * h).toFixed(1)}px) translate(-50%, -100%)`;
  }

  // ---------- Schnittstelle für lauf.js ----------
  let an = false;
  X = mehr({ schattenGrob, abstufen, weg: abmelden, T, W, LK, K, D, F, M, konto, ton, handy, wurzel, leute, plaetze, stufe, boden, ui, blick, tasten, huelle, ENDE, teile: { kiste, rzyl, kugel, dach, fenster, tuer, toertchen, stange, blumenkasten }, pin, setzePin, sagen, zeichen, aufstehen, absteigen, trennen, zuWem, hinlaufen, anzeigen, ziel, plus, belohnen, erst, heute, schliessen, aussteigen,
    warten: () => warteschlange.length > 0 || blick.weit > .3, wer: () => ({ ich, geschenk: geschenkBei, wunsch: wunschBei, redner }) });
  const mitte = new T.Vector3();
  const strecke = [{ ax: 0, az: 60, h: 0, L: 400, t0: 60, wuchs: 1, dreh: 1 }, ...QUERWEGE.map((z) => ({ ax: -6.2, az: z, h: 1, L: 12.4, t0: -1e6, wuchs: 1, dreh: 1 }))];
  const sperre = (w, t) => abs(w) < 14.5 && t > ENDE - 8 && t < 27 || abs(w) < 11 && t < 60 && t > ENDE - 13;   // hier stehen keine Bäume der Landschaft
  return {
    strecke, sperre, mitte, dreh: () => blick.yaw,
    auf() {
      an = true; wurzel.visible = true; ui.hidden = false; schmuecken(); X.auf(); folge = 0; blick.neu = true; blick.nah = blick.dreh = blick.auto = blick.gier = blick.neig = blick.heb = blick.schau = 0; ich = nahe = gesehen = null; hausEben = false; naheAlt = ""; tasten.clear(); loslassen(); ziel(); startZ = max(ENDE + 3, min(4, (zielP ? zielP.g.z : 0) + 7)); autoStellen(); blick.fx = 0; blick.fz = startZ; blick.z = blick.zz = min(BLICK0, startZ + 7); blick.weit = blick.zweit = 1; blick.flug = 2.3; schliessen();   // erst das ganze Dorf, dann zum nächsten Ziel
      for (const p of plaetze) { p.o.position.y = boden(p.g.z) - .02; if (p.gebaut !== stufe(p.g)) bauen(p); p.oben = null; } if (karteAlt) fussKarte(); K.bodenEcken?.(eckenKarte, FX, FZ, FB * Z, FH * Z);
      const alle = K.bewohner(), selbst = K.figur(), rest = alle.filter((x) => x !== selbst).sort(() => random() - .5), voll = min(HOECHSTENS, 5 + Math.floor(stufen(konto) / 4)), gaeste = K.gaeste().sort(() => random() - .5).slice(0, max(0, voll - 1 - rest.length)); warteschlange = [...gaeste, ...rest.slice(0, HOECHSTENS - 1 - gaeste.length), selbst].reverse();   // Besuch von Figuren, die man noch nicht hat, damit es nie leer ist
    },
    zu() { K.bodenEcken?.(null); X.zu(); an = false; if (fest) fest.zu = false; festEnde(); buch = false; wunschBei = null; for (const w of leute) { trennen(w); aufstehen(w); zeige(w, null); w.f.koerper.rotation.x = 0; w.f.koerper.position.y = 0; if (bahn && bahn.gast === w) { bahn.gast = null; w.g.removeFromParent(); } wurzel.remove(w.g, w.f.fleck); } leute.length = 0; for (const p of plaetze) for (const s of [...p.sitze, ...p.taten]) s.wer = null; warteschlange = []; for (const e of wolken) { e.t = 1; e.k.hidden = true; } geschenkBei = redner = null; rede.hidden = true; wurzel.visible = false; ui.hidden = true; if (ich) ich.tut = null; ich = null; pfeil.visible = false; tasten.clear(); dreher = null; loslassen(); },
    schritt(dt, t, kam) {
      bewohner(dt, t);
      if (!erst() && !geschenkBei && leute.length > 1 && !warteschlange.length && konto.dorf.tag !== heute()) {
        const nah = leute.filter((w) => (w.tun === "gehen" || w.tun === "stehen") && !w.will && !w.paar && !w.lacht && abs(w.x) < 3.2).sort((a, b) => abs(a.z - blick.z + 14) - abs(b.z - blick.z + 14))[0]; if (nah) { geschenkBei = nah; nah.zeit = 0; anzeigen(); }
      }
      if (!erst() && !warteschlange.length && leute.length > 1 && (!wunschBei || !leute.includes(wunschBei))) {
        if (!D.w || D.w.alt && !redner || !D.w.alt && !wunschText()) wunschNeu();
        if (D.w && !D.w.alt) { const frei = leute.filter((w) => w !== geschenkBei && (w.tun === "gehen" || w.tun === "stehen" || w.tun === "tun" && !D.w.ok) && !w.will && !w.paar); wunschBei = (D.w.ok ? frei.filter((w) => w.tun !== "sitzen" && abs(w.x) < 3.2).sort((a, b) => abs(a.z + 5) - abs(b.z + 5))[0] : frei.find((w) => w.id === D.w.von) || frei[0]) || null; if (wunschBei) { wunschBei.zeit = 0; if (!D.w.ok) D.w.von = wunschBei.id; else anzeigen(); } }
      }
      festSchritt(dt); feuerwerk(dt); if (drehBaum) drehBaum.rotation.y = t * .5;
      for (const p of plaetze) { p.uhr = (p.uhr ?? t) + dt * (fest && fest.p === p ? 3.2 : 1); for (const [i, q] of p.teile.entries()) q.schritt(p.uhr, p.sitze[i] && p.sitze[i].wer && p.sitze[i].wer.sitz === p.sitze[i]); if (p.pop < 1) { p.pop = min(1, p.pop + dt / .9); const u = p.pop, s = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; p.o.scale.set(.75 + .25 * s, max(.02, s), .75 + .25 * s); } }
      for (const p of plaetze) p.o.visible = !offen || fest && fest.dauer > 10 || p === offen || p.g.z < offen.g.z + 6;   // in der Nahsicht steht sonst der vordere Nachbar im Bild
      const frei = !offen || fest && fest.dauer > 10; for (const k of schmuck.children) k.visible = frei || k === himmel; if (bahn && !erst()) for (const g of bahn.wagen) g.visible = frei;   // Laternen und Kübel stehen sonst vor dem Gebäude
      if (fest && fest.dauer < 10) { const u = Math.abs(sin(fest.t * 5.6)) * .05 * min(1, fest.dauer - fest.t); fest.p.o.scale.set(1 - u * .4, 1 + u, 1 - u * .4); }
      const eng = X.eng(); for (const k of schmuck.children) k.visible &&= !eng; if (bahn && eng) for (const g of bahn.wagen) g.visible = false; if (auto) auto.g.visible = !eng; kameraSchritt(dt, kam); for (const w of leute) if (w !== ich) w.g.visible = kam.position.distanceTo(w.g.getWorldPosition(vS)) > 3.4;   // wer der Kamera vor die Nase läuft, verdeckt sonst alles
      X.schritt(dt, t); sparen(kam); mitte.set(blick.ziel.x, boden(blick.ziel.z), blick.ziel.z);
    },
    nachBild(dt, kam) {                                  // Schilder erst setzen, wenn die Kamera feststeht
      const belegt = []; if (geschenkBei) { geschenkBei.g.getWorldPosition(zz); zp.set(zz.x, zz.y + 1.8, zz.z).project(kam); if (zp.z < 1) belegt.push([(zp.x * .5 + .5) * huelle.clientWidth, (.5 - zp.y * .5) * huelle.clientHeight, geschenkPin.offsetWidth / 2, geschenkPin.offsetHeight]); }
      const herzOk = wunschBei && D.w && !D.w.alt, still = !!offen || buch; if (herzOk) { const w = wunschBei; w.g.getWorldPosition(zz); const y = zz.y + 1.85; wunschPin.className = "ld-pin ld-herz" + (D.w.ok ? " da" : ""); if (wunschPin.dataset.a !== String(D.w.ok)) { wunschPin.dataset.a = String(D.w.ok); wunschPin.innerHTML = `<i>♥\uFE0E</i>`; wunschPin.setAttribute("aria-label", D.w.ok ? "Herz abholen" : "Wunsch ansehen"); } setzePin(wunschPin, zz.x, y, zz.z, kam, !still && w !== redner); zp.set(zz.x, y, zz.z).project(kam); if (zp.z < 1) belegt.push([(zp.x * .5 + .5) * huelle.clientWidth, (.5 - zp.y * .5) * huelle.clientHeight, 24, 48]); } else wunschPin.style.visibility = "hidden";
      const reihe = [...plaetze].sort((a, b) => b.g.z - a.g.z);   // vorn zuerst, verdeckte Schilder dahinter warten, bis man näher ist
      for (const p of reihe) {
        const y = p.o.position.y + (stufe(p.g) ? p.g.h * (.55 + .15 * stufe(p.g)) + .7 : 2.1); zp.set(p.g.x, y, p.g.z).project(kam);
        const b = huelle.clientWidth, h = huelle.clientHeight, br = p.pin.offsetWidth / 2, x = max(br + 6, min(b - br - 6, (zp.x * .5 + .5) * b)), Y = (.5 - zp.y * .5) * h, H = p.pin.offsetHeight, frei = p.zeigen && kam.position.distanceTo(p.o.position) < (p.reif ? 27 : stufe(p.g) ? 40 : 36) && Y - H > 84 && !belegt.some(([u, v, B, o]) => abs(u - x) < B + br && Y > v - o && Y - H < v);
        setzePin(p.pin, p.g.x, y, p.g.z, kam, !still && frei); if (frei && zp.z < 1) belegt.push([x, Y, br, H]);
      }
      if (auto && ich) setzePin(autoPin, ich.x, ich.g.position.y + 2.5, ich.z, kam, !still && !!ich.faehrt && auto.steht > .25); else autoPin.style.visibility = "hidden";
      X.pins(kam, still); const kopf = (w) => { w.g.getWorldPosition(zz); return zz.y + 1.8; }; if (geschenkBei) { const y = kopf(geschenkBei); setzePin(geschenkPin, zz.x, y, zz.z, kam, !still); } else geschenkPin.style.visibility = "hidden";
      for (const e of wolken) { if (e.t >= 1) continue; e.t += dt / 1.9; if (e.t >= 1 || !leute.includes(e.w)) { e.t = 1; e.k.hidden = true; continue; } const y = kopf(e.w); e.k.style.opacity = min(1, e.t * 6, (1 - e.t) * 3).toFixed(2); setzePin(e.k, zz.x + .25, y + .1 + e.t * .7, zz.z, kam, (!still || !!fest) && e.w !== geschenkBei && e.w !== wunschBei && e.w !== redner); }
      if (redner) { if ((redeZeit -= dt) <= 0) { redner = null; rede.hidden = true; } else { const y = kopf(redner) + .35; setzePin(rede, zz.x, y, zz.z, kam, true); } }
    },
    pruefen: Object.assign(pruefen, { ernte, ernten, feiern, wunsch: () => wunschBei, plaetze, stufenListe, leute, blick, oeffnen, schliessen, bauen, antippen, geschenk: () => geschenkBei, mehr: X.pruefen, X }),
  };
}

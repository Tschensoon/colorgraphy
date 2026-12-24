// Überberg: die Karte von Gebiet 2 als Daten und Formeln. Gleiche Maße und Achsen wie karte.js, die daraus HOEHE und KAHL rechnet.
// Reihenfolge der Gegenden = Kanäle x, y, z, w im Shader: Alm, Goldlaub, Küste (Wasserkanal), Glashaus.
const { sin, cos, abs, min, max, hypot } = Math;
const glatt = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function strecke(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = min(1, max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return [hypot(x - a[0] - dx * t, z - a[1] - dz * t), t]; }

export const GEGENDEN = ["alm", "laub", "kueste", "glas"];
export const NAMEN = { alm: "Stille Alm", laub: "Goldlaubtal", kueste: "Scherbenküste", glas: "Glashauswald", keller: "Der Große Keller" };
export const DORF = { x: 0, z: 98, r: 24 }, BURG = { x: 0, z: -146, r: 33, name: "keller" };   // gleiche Rolle wie Hagebuttenhof und Mühlenfelsen in Gebiet 1
export const WASSERFELD = { x: [-320, 320], z: [-320, -72] };                                  // hier zeichnet welt.js das Meer

export const WEGE = [
  [[0, 98], [-26, 84], [-33.5, 70], [-42.5, 68.5], [-66, 46], [-92, 28], [-112, 14]],                           // Kesselbrück, Kochtopfbrücke, Alm
  [[0, 98], [28, 84], [56, 64], [82, 38], [104, 16]],                                          // Obstgarten, Glashauswald
  [[0, 98], [0, 74], [6, 40], [0, 6], [-6, -36], [-10, -64], [-12, -80]],                      // Mitte, Küste
  [[-12, -80], [-12, -100], [-12, -119], [-10, -134]],                                         // Kellertreppe
  [[0, 98], [-24, 114], [-44, 124]], [[0, 98], [22, 112], [36, 122]],                          // Mühlwehr, Kürbisacker
  [[-112, 14], [-136, 18], [-154, 28]], [[-112, 14], [-122, 40], [-136, 62]],                  // Echogipfel, Heuplatz
  [[-112, 14], [-118, -14], [-120, -38]], [[-118, -14], [-134, -18]],                          // Kristallgrotte, Himmelssee
  [[-112, 14], [-94, 2], [-84, -6]], [[-94, 2], [-72, -36], [-40, -76]],                       // Heurutsche, Abstieg zur Küste
  [[104, 16], [124, 30], [136, 44]], [[104, 16], [126, 0], [146, -12]],                        // Dampfteich, Haus Sieben
  [[104, 16], [92, -20], [68, -52], [44, -82]],                                                // Glashaus, Leuchtturm
  [[-12, -80], [16, -82], [44, -84], [78, -80], [108, -82]], [[-12, -80], [-38, -78], [-62, -80], [-88, -80], [-108, -82]],   // Strandweg
];
// Mostbach: aus dem Himmelssee durch die Kochtopfbrücke zum Mühlwehr. Nur ein Wasserband, man kann hindurchwaten.
export const BACH = [[-56, 30], [-46, 44], [-38, 56], [-38, 69], [-37, 78], [-35, 88], [-40, 102], [-50, 112], [-53.7, 118.5], [-54.3, 119.5], [-58, 126], [-62, 145]];
export const BACHHOEHE = [5.35, 4.2, 3.95, 3.7, 3.5, 3.25, 3.05, 2.92, 2.88, 2.4, 2.35, 2.3];       // Wasserspiegel an diesen Punkten, stetig bergab, .5 m Stufe am Wehr
/** Stehende Gewässer im Land: Mitte, Halbachsen, Spiegel, Tiefe. Zeichnet welt2.js. */
export const TEICHE = [
  { id: "himmelssee", x: -148, z: -22, a: 8.5, b: 8.5, h: 12.45, t: 1.2 }, { id: "dampfteich", x: 139, z: 36, a: 8.5, b: 5.5, h: 6.15, t: .6 }, { id: "muehlteich", x: -62, z: 147, a: 6.5, b: 5.5, h: 2.3, t: .7 },
];
/** Nächster Punkt am Mostbach: [Abstand, Wasserspiegel] */
export function bachSpiegel(x, z) { let nah = 99, y = 0; for (let i = 1; i < BACH.length; i++) { const [d, t] = strecke(x, z, BACH[i - 1], BACH[i]); if (d < nah) { nah = d; y = BACHHOEHE[i - 1] + (BACHHOEHE[i] - BACHHOEHE[i - 1]) * t; } } return [nah, y]; }
export const PLAETZE = [
  { x: 0, z: 98, r: 24, h: 3.2, kahl: 0, rand: 16 }, { x: 0, z: 98, r: 7.5, h: 3.2, kahl: 1, rand: 3 },                     // Kesselbrück
  { x: -46, z: 126, r: 13, h: 3, kahl: .45, rand: 12 }, { x: 38, z: 124, r: 12, h: 3.4, kahl: .35, rand: 10 },             // Mühlwehr, Kürbisacker
  { x: -112, z: 14, r: 14, h: 13.6, kahl: .55, rand: 12 }, { x: -138, z: 64, r: 13, h: 12.8, kahl: .4, rand: 12 },         // Hüttenplatz, Heuplatz
  { x: -156, z: 28, r: 8, h: 19, kahl: .5, rand: 13 }, { x: -146, z: -20, r: 12, h: 12.6, kahl: .2, rand: 9 }, { x: -148, z: -22, r: 6, h: 11.3, kahl: .9, rand: 2.6 },             // Echogipfel, Himmelssee
  { x: -120, z: -42, r: 11, h: 13, kahl: .8, rand: 9 },                                                                     // Kristallgrotte
  { x: 104, z: 16, r: 13, h: 7.2, kahl: .5, rand: 12 }, { x: 138, z: 46, r: 13, h: 6.4, kahl: .5, rand: 12 }, { x: 150, z: -14, r: 11, h: 7.6, kahl: .7, rand: 10 },   // Theos Garten, Dampfteich, Haus Sieben
  { x: -62, z: -78, r: 11, h: 1.5, kahl: .8, rand: 10 }, { x: -70, z: -102, r: 9, h: -2.2, kahl: 1, rand: 6 }, { x: 44, z: -88, r: 10, h: 3.4, kahl: .6, rand: 9 },              // Scherbenhafen, Leuchtturm
  { x: 112, z: -84, r: 13, h: .8, kahl: 1, rand: 12 }, { x: -118, z: -86, r: 11, h: .6, kahl: 1, rand: 12 },               // Korallenbucht, Sandbank
  { x: -10, z: -132, r: 13, h: 15, kahl: 1, rand: 5 }, { x: 18, z: -146, r: 13, h: 15, kahl: 1, rand: 5 }, { x: -6, z: -161, r: 14, h: 15, kahl: 1, rand: 5 }, { x: 0, z: -146, r: 33, h: 15, kahl: .5, rand: 7 },   // Keller
];
export const RAMPE = [[-12, -78, 2.2], [-12, -98, 8.6], [-12, -119, 15]];
export const STEGE = [[-63.5, -60.5, -106, -86, 1.5], [-80, -60.5, -106, -103, 1.5]];         // Hafensteg, Anleger der Seerose Zwei
export const SEE = { x: -148, z: -22, r: 8.5, h: 12.45 };                                      // Himmelssee: Rand als Hindernis, meldet welt.js an

export function wegAbstand(x, z) { let d = 99; for (const w of WEGE) for (let i = 1; i < w.length; i++) d = min(d, strecke(x, z, w[i - 1], w[i])[0]); return d; }
/** Gewichte [alm, laub, kueste, glas], Summe 1 */
export function gegend(x, z) {
  const u = x + 9 * sin(z * .06 + 1) + 4 * sin(z * .17), v = z + 9 * sin(x * .055 + 2) + 4 * sin(x * .15);
  const k = 1 - glatt(-66, -42, v), s = (1 - glatt(82, 106, v)) * (1 - k), a = (1 - glatt(-76, -48, u)) * s, o = 26 * glatt(48, 70, v), g = glatt(48 + o, 74 + o, u) * s;   // o: der Obstgarten gehört noch zum Goldlaubtal
  return [a, max(0, 1 - k - a - g), k, g];
}
export const gegendName = (x, z) => { if (hypot(x - BURG.x, z - BURG.z) < 42) return BURG.name; const g = gegend(x, z); return GEGENDEN[g.indexOf(max(...g))]; };
/** Über 0: offenes Meer im Norden, links und rechts der Kellerklippe */
const meer = (x, z) => -96 - z + 6 * sin(x * .05 + .8) + 3 * sin(x * .13);

export function hoeheRoh(x, z) {
  let h = 3.4 + 1.5 * sin(x * .041 + .7 * sin(z * .03)) * cos(z * .036 + .4) + .8 * sin(x * .09 + 1.3) * sin(z * .083) + .25 * sin(x * .21 + z * .13);
  const [al, , ku, gl] = gegend(x, z);
  h += al * (9.4 + 1.3 * sin(x * .11 + z * .06)) + gl * (3.2 + .6 * sin(x * .13) * cos(z * .12)); h += (1.7 + .5 * sin(x * .08) - h) * ku * .8;
  h += (-2.6 - h) * glatt(-10, 14, meer(x, z));
  const seite = (abs(x) - 172) * glatt(-92, -66, z), rand = max(z - 172, seite, 0); h += rand * rand * .02 + rand * .42;       // Berge im Süden, Westen und Osten, nach Norden Meer
  const berg = 1 - glatt(30, 47, hypot((x - BURG.x) * .95, z - BURG.z)); h += (15 - h) * berg;
  for (let i = 1; i < RAMPE.length; i++) { const a = RAMPE[i - 1], b = RAMPE[i], [d, t] = strecke(x, z, a, b), w = 1 - glatt(3.6, 10, d); if (w > 0) h += (a[2] + (b[2] - a[2]) * t - h) * w; }
  for (const p of PLAETZE) { const w = 1 - glatt(p.r, p.r + p.rand, hypot(x - p.x, z - p.z)); if (w > 0) h += (p.h - h) * w; }
  // Wasser zuletzt: Mulden und Bachbett liegen tiefer als alles andere, an der Quelle (q) tritt der Bach aus dem Boden
  for (const t of TEICHE) { const d = hypot((x - t.x) / t.a, (z - t.z) / t.b); if (d < 1.6) { h += (min(h, t.h + .18) - h) * (1 - glatt(1.1, 1.6, d)); h += (t.h - t.t - h) * (1 - glatt(.55, 1.12, d)); } }
  if (x > -72 && x < -24 && z > 20 && z < 156) { const [d, y] = bachSpiegel(x, z); if (d < 7) { h += (max(y + .3, min(h, y + .7)) - h) * (1 - glatt(2.6, 7, d)); const q = .7 * (1 - glatt(1, 5, hypot(x - BACH[0][0], z - BACH[0][1]))); h = min(h, h + (y - .5 + q - h) * (1 - glatt(.7, 2.3, d))); } }
  return h;
}
export function kahlRoh(x, z) {
  const r = .5 * sin(x * .9 + z * .4) + .4 * sin(z * 1.1 - x * .5); let k = 1 - glatt(1.5, 2.9, wegAbstand(x, z) + r * .45);
  if (x > -68 && x < -28 && z > 24 && z < 152) for (let i = 1; i < BACH.length; i++) k = max(k, 1 - glatt(1.3, 2.4, strecke(x, z, BACH[i - 1], BACH[i])[0]));
  for (const p of PLAETZE) if (p.kahl) k = max(k, p.kahl * (1 - glatt(p.r - 2, p.r + 1.5, hypot(x - p.x, z - p.z) + r)));
  return k;
}
// Namen für die gemalte Karte; nach: erst nach dieser Quest zu sehen
export const KARTENORTE = [
  { id: "kessel", name: "Kesselbrück", x: 0, z: 106, gross: true }, { id: "alm", name: "Stille Alm", x: -112, z: 22, gross: true }, { id: "glas", name: "Glashauswald", x: 106, z: 24, gross: true }, { id: "kueste", name: "Scherbenküste", x: 44, z: -74, gross: true },
  { id: "keller", name: "Der Große Keller", x: 0, z: -128, gross: true, nach: 71 }, { id: "wehr", name: "Mühlwehr", x: -46, z: 133 }, { id: "acker", name: "Kürbisacker", x: 40, z: 131 }, { id: "heu", name: "Heuplatz", x: -138, z: 71 }, { id: "echo", name: "Echogipfel", x: -156, z: 34 },
  { id: "see", name: "Himmelssee", x: -148, z: -10 }, { id: "grotte", name: "Kristallgrotte", x: -120, z: -34 }, { id: "teich", name: "Dampfteich", x: 138, z: 53 }, { id: "sieben", name: "Haus Sieben", x: 150, z: -7 },
  { id: "hafen", name: "Scherbenhafen", x: -62, z: -70 }, { id: "turm", name: "Leuchtturm", x: 46, z: -94 }, { id: "bucht", name: "Korallenbucht", x: 112, z: -77 }, { id: "bank", name: "Sandbank", x: -118, z: -78 },
];

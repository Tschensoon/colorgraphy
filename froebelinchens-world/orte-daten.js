// Lage aller benutzbaren Dinge (nur Daten, ohne three.js). Die Lager der normalen Gegner stehen in werte.js (AUFSTELLUNG).
// Felder: id, art, x, z, r (Abstand zum Benutzen), dauer (Sekunden), quest (nur für diese Quest nötig), was (Meldename), neu (Sekunden bis zum Nachwachsen), d.
import { ZWEI, FERTIG2 } from "./gebiet.js";
import { QUELLEN2, BALLONE2, DINGPLAETZE2, DINGPLAETZE1 } from "./orte-daten2.js";
export const PIGMENTE = [                                  // d.farbe 0-3, je Gegend eine Blume
  { id: "pigment0", gegend: "wiesen", name: "Hagebuttenrot" }, { id: "pigment1", gegend: "see", name: "Seeblau" },
  { id: "pigment2", gegend: "hoehen", name: "Lavendelviolett" }, { id: "pigment3", gegend: "wald", name: "Waldgrün" },
];
export const QUELLEN = ZWEI ? QUELLEN2 : [                                   // hier steht man nach einer Niederlage wieder auf
  { id: "quelle-dorf", x: 0, z: 98, name: "Wunschquelle" }, { id: "quelle-see", x: -90, z: 38, name: "Quelle am Steg" }, { id: "quelle-hoehen", x: 104, z: 20, name: "Quelle der Höhen" },
  { id: "quelle-wald", x: -14, z: -95, name: "Waldquelle" }, { id: "quelle-muehle", x: 52, z: -116.5, name: "Quelle am Mühlentor" },
];
// Die Fahrt ins andere Gebiet, offen ab merk.ueberberg (Quest 43)
export const UEBERFAHRT = ZWEI ? { ...BALLONE2[0], ding: "u-ballon" } : { id: "ueberfahrt", ding: "ballon-hoehen", x: 112, z: 10, ziel: "ueberberg", gebiet: 2, name: "Überberg" };
export const BALLONE = ZWEI ? BALLONE2 : [
  { id: "ballon-dorf", x: 30, z: 104, ziel: "dorf", name: "Hagebuttenhof" }, { id: "ballon-see", x: -84, z: 40, ziel: "stegheim", name: "Stegheim" }, { id: "ballon-hoehen", x: 112, z: 10, ziel: "hoehen", name: "Lavendelhöhen" },
];
const reihe = (art, orte, rest = {}) => orte.map(([x, z, d], i) => ({ id: `${art}-${i + 1}`, art, x, z, r: 2.2, dauer: .8, ...rest, d: { ...(rest.d || {}), ...(d || {}) } }));
const blumen = (farbe, orte) => orte.map(([x, z], i) => ({ id: `pigment${farbe}-${i + 1}`, art: "pigment", x, z, r: 2.2, dauer: 1, neu: 90, farbe, d: { farbe } }));

export const DINGPLAETZE = ZWEI ? DINGPLAETZE2 : [
  ...QUELLEN.map((q) => ({ id: q.id, art: "quelle", x: q.x, z: q.z, r: q.id === "quelle-dorf" ? 4.5 : 2.6, dauer: 1.2, d: { name: q.name } })),
  ...BALLONE.map((b) => ({ id: b.id, art: "ballon", x: b.x, z: b.z, r: 3, dauer: 0, d: { ziel: b.ziel, name: b.name } })),
  // Hagebuttenhof und Knopfwiesen
  ...reihe("hagebutte", [[-34, 96], [-31, 72], [-14, 67], [12, 66], [38, 92], [38, 106], [20, 128], [-10, 130], [-32, 116], [-40, 106]], { quest: 3, neu: 40 }),
  ...reihe("knopf", [[-48, 88], [-40, 62], [-22, 52], [2, 54], [22, 62], [44, 74], [52, 96], [50, 112], [16, 138], [-14, 142], [-34, 142], [-56, 108]], { quest: 5, neu: 45 }),
  ...reihe("glocke", [[-26, 84], [28, 80], [4, 126]], { quest: 6, r: 2.8, dauer: 1.4 }),
  { id: "puppe", art: "puppe", x: 9, z: 90, r: 9, dauer: .9, d: { name: "Herbert" } },
  { id: "mehlsack", art: "kiste", was: "mehlsack", quest: 10, x: -46, z: 124.5, r: 2.6, dauer: 1.2, d: { mehl: true } },
  { id: "kueche", art: "kueche", x: 13, z: 110, r: 2.8, dauer: 0, d: { person: "aylin" } },
  ...reihe("salat", [[-34, 124], [-26, 130], [-14, 126], [-38, 110], [-30, 102], [-22, 136]], { quest: 19, neu: 40 }),
  { id: "feuerwerk", art: "feuerwerk", quest: 39, x: 6, z: 86, r: 2.8, dauer: 1.5, d: {} },
  // Perlmuttsee
  ...reihe("kiste", [[-120, 61], [-108, 60], [-131, 62]], { quest: 14, r: 2.8, dauer: 1.5 }),
  { id: "flaschenpost", art: "flasche", was: "flaschenpost", x: -98, z: 78, r: 2.4, dauer: .6, d: { start: true } },
  ...reihe("flasche", [[-116, 79], [-88, 90], [-108, 103]], { quest: 16 }),
  ...reihe("ente", [[-86, -12], [-88, -14], [-84, -15], [-87, -17], [-85, -10]], { quest: 17, r: 3, dauer: 0 }),
  { id: "entenmutter", art: "entenmutter", quest: 17, x: -89, z: 14, r: 3.5, dauer: 0, d: {} },
  ...reihe("angelplatz", [[-139.5, 15.5, { gegend: "see" }], [-114.5, 44.5, { gegend: "see" }], [-89, 5, { gegend: "see" }], [-124.4, 20, { gegend: "see" }], [-146, 56, { gegend: "see" }]], { r: 3, dauer: 0 }),
  // Lavendelhöhen
  ...reihe("bienenstock", [[128, 30], [100, 34], [142, 6], [96, -8]], { quest: 25, r: 3, dauer: 1 }),
  ...reihe("lavendel", [[118, 35], [122, 41], [127, 37], [131, 42], [135, 36], [125, 45]], { quest: 21, dauer: 1.2 }),
  ...reihe("stoff", [[138, -24], [152, -22], [140, -38], [153, -37]], { quest: 23 }),
  ...reihe("mehlspur", [[91, 0], [96, -19], [98, -33], [89, -44]], { quest: 26, dauer: 1.2 }),
  // Leuchtwald und Wundermühle
  ...reihe("hohlbaum", [[-77, -102.6], [-74, -112.6], [-66, -117.1], [-57, -115.6], [-52.5, -99.6]], { quest: 28, r: 2.4, dauer: 1 }),
  ...reihe("laterne", [[-16.5, -84], [-23.5, -91], [-13.5, -110], [-18.5, -122], [-13.5, -134]], { quest: 29, r: 2.4, dauer: 1.2 }),
  ...reihe("klangpilz", [[-67.5, -107], [-64, -110.5], [-60.5, -107], [-64, -103.5]], { quest: 31, r: 4.5, dauer: 0 }),
  { id: "herzbaum", art: "herzbaum", quest: 33, x: -22, z: -152.6, r: 3, dauer: 1.5, d: {} },
  { id: "tor", art: "tor", x: 60, z: -119, r: 4.5, dauer: 1.2, d: { steh: { x: 60, z: -116.8 } } },
  // Pigmentblumen
  ...blumen(0, [[-42, 74], [-26, 60], [14, 52], [38, 66], [56, 84], [58, 116], [28, 142], [-22, 134], [-58, 118]]),
  ...blumen(1, [[-82, 24], [-86, 54], [-100, 44], [-112, 72], [-126, 84], [-90, 102], [-80, 2], [-96, -20]]),
  ...blumen(2, [[92, 24], [104, 34], [120, 22], [134, 16], [150, 40], [128, -12], [106, -14], [138, -44], [150, -12]]),
  ...blumen(3, [[-8, -88], [-34, -92], [-40, -108], [-54, -122], [-76, -96], [-34, -136], [-8, -142], [12, -108], [28, -116]]),
  // Verstecke ohne Zeichen auf der Karte, drei je Gegend, einmal je Spielstand
  ...reihe("schatz", [
    [-70, 150, { witz: "Eine Dose voller Dosenöffner. Ganz unten: Knöpfe." }], [70, 150, { witz: "Baylins Geheimversteck. Auf dem Deckel steht: Geheimversteck." }], [4, 168, { witz: "Ein Zettel: Hier hat Kalle bestimmt nicht geschlafen." }],
    [-160, 72, { witz: "Ein Fernrohr, das nur Fische zeigt. Pingo hat es vermisst. Vermutlich." }], [-150, 120, { witz: "Mimis zweitbester Hut. Den besten hat sie auf." }], [-104, -32, { witz: "Ein Schwimmring für Enten. Gut gemeint." }],
    [164, 84, { witz: "Jensfants Flugtagebuch. Seite eins: Heute nicht." }], [162, -56, { witz: "Ein Glas mit Wind. Nicht schütteln. Zu spät." }], [84, 60, { witz: "Hier hat Gerda einen Tropfen Honig vergraben. Sie weiß auch nicht, warum." }],
    [-120, -130, { witz: "Ferdis Lager. Alles drin war schon einmal verkauft." }], [-50, -165, { witz: "Ein Reim ohne Ende: Es war einmal ein Schuh, der ging …" }], [-150, -90, { witz: "Eine Laterne mit Zettel: Bitte weitererzählen, dass ich mutig war." }],
  ], { r: 2.4, dauer: 1.5 }),
  ...reihe("reiseschild", [[-32, 80, { text: "Westen: Stegheim. Norden: Geradeaus, bis es glüht." }], [33, 81, { text: "Osten: Lavendelhöhen. Bitte leise, Bienen." }], [-18, -48, { text: "Norden: Leuchtwald. Laternenwärter nicht erschrecken." }], [38, -118, { text: "Osten: Hier ist nichts. Schon gar keine Mühle." }]], { r: 2.6, dauer: 0 }),
  ...(FERTIG2 ? DINGPLAETZE1 : []),
];

// Seltene Gegner stellt der Questlauf auf, je einer an einem von drei Plätzen, nach jedem Sieg der nächste
// In Überberg noch leer: SELTENE2 aus orte-daten2.js braucht erst die Gegner aus werte2.js
export const SELTENE = ZWEI ? {} : {
  goldfluse: { stufe: 3, orte: [[64, 104], [-66, 128], [36, 48]] }, opalmolch: { stufe: 5, orte: [[-150, 84], [-82, -34], [-136, 108]] },
  sturmbeisser: { stufe: 7, orte: [[158, -48], [160, 8], [112, -56]] }, mondmotte: { stufe: 9, orte: [[-96, -140], [16, -148], [-108, -92]] },
};

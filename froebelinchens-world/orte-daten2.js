// Lage aller benutzbaren Dinge in Überberg (nur Daten, Format wie orte-daten.js). Alle Kennungen beginnen mit "u-" und kommen in Gebiet 1 nicht vor.
export const QUELLEN2 = [                                 // hier steht man nach einer Niederlage wieder auf
  { id: "u-quelle-dorf", x: 0, z: 98, name: "Brunnen von Kesselbrück" }, { id: "u-quelle-alm", x: -106, z: 8, name: "Almbrunnen" }, { id: "u-quelle-glas", x: 98, z: 12, name: "Gießkannenbrunnen" },
  { id: "u-quelle-kueste", x: -20, z: -72, name: "Muschelbrunnen" }, { id: "u-quelle-keller", x: -9.5, z: -115.5, name: "Brunnen am Kellertor" },
];
export const BALLONE2 = [                                  // der Ballon führt zurück ins Hagebuttental (gebiet: 1), die Gondeln fahren innerhalb von Überberg
  { id: "u-ballon", x: 18, z: 116, ziel: "hoehen", gebiet: 1, name: "Hagebuttental" },
];
export const GONDELN2 = [                                  // offen, sobald merk.gondel gesetzt ist (Quest 54)
  { id: "u-gondel-dorf", x: -18, z: 86, ziel: "kessel", name: "Kesselbrück" }, { id: "u-gondel-alm", x: -102, z: 16, ziel: "alm", name: "Stille Alm" },
  { id: "u-gondel-glas", x: 112, z: 20, ziel: "glas", name: "Glashauswald" }, { id: "u-gondel-kueste", x: -28, z: -76, ziel: "kueste", name: "Scherbenküste" },
];
const reihe = (art, orte, rest = {}) => orte.map(([x, z, d], i) => ({ id: `u-${rest.name || art}-${i + 1}`, art, x, z, r: 2.2, dauer: .8, ...rest, d: { ...(rest.d || {}), ...(d || {}) } }));
const eins = (id, art, was, quest, x, z, rest = {}) => ({ id: "u-" + id, art, was, quest, x, z, r: 2.6, dauer: 1.2, d: {}, ...rest });
const blumen = (farbe, orte) => orte.map(([x, z], i) => ({ id: `u-pigment${farbe}-${i + 1}`, art: "pigment", x, z, r: 2.2, dauer: 1, neu: 90, farbe, d: { farbe } }));

export const DINGPLAETZE2 = [
  ...QUELLEN2.map((q) => ({ id: q.id, art: "quelle", x: q.x, z: q.z, r: q.id === "u-quelle-dorf" ? 4.5 : 2.6, dauer: 1.2, d: { name: q.name } })),
  ...BALLONE2.map((b) => ({ id: b.id, art: "ballon", x: b.x, z: b.z, r: 3, dauer: 0, d: { ziel: b.ziel, gebiet: b.gebiet, name: b.name } })),
  ...GONDELN2.map((g) => ({ id: g.id, art: "gondel", x: g.x, z: g.z, r: 3, dauer: 0, d: { ziel: g.ziel, name: g.name } })),
  // Goldlaubtal
  eins("roter-apfel", "roter_apfel", "roter_apfel", 47, 70, 66),
  ...reihe("obst", [[46, 72], [52, 88], [60, 66], [64, 84], [40, 82], [72, 80], [56, 96], [44, 100], [66, 104], [50, 60]], { was: "fallapfel", neu: 60, d: { gibt: "fallapfel" } }),
  eins("scheuche", "scheuche", "scheuche", 48, 38, 124, { r: 3, dauer: 1.5 }),
  { id: "u-kueche", art: "kueche", x: -14, z: 106, r: 2.8, dauer: 0, d: { person: "tilda" } },
  eins("glas-abend", "wunschglas", "glas_abend", 50, -46, 126),
  // Stille Alm
  eins("glas-oeffnen", "wunschglas", "glas_oeffnen", 51, -108, 17, { d: { oeffnet: "abendrot" } }),
  ...reihe("wagenspur", [[-122, 26, { text: "Zwei Räder, zwei Stiefel. Daneben ein Klecks Himbeere." }], [-118, 38, { text: "Hier hat jemand Pause gemacht und ein Etikett geübt." }], [-130, 48, { text: "Ein Deckel im Flaum. Nummer elftausend und vier." }], [-128, 58, { text: "Die Spur dreht um. Richtung Glashäuser, bergab." }]], { quest: 52, r: 2.6, dauer: 1.4 }),
  ...reihe("kurbel", [[-98, 26], [-134, 24], [-150, 30]], { quest: 54, r: 2.6, dauer: 1.8 }),
  ...reihe("murmeltier", [[-90, 30], [-144, 10], [-154, 58], [-112, 64], [-132, -10], [-96, 60], [-160, 18]], { quest: 55, r: 2.4, dauer: 1.4 }),
  ...reihe("alphorn", [[-157.9, 25.2, { ton: 0 }], [-154.1, 25.2, { ton: 1 }], [-158.7, 28, { ton: 2 }], [-153.3, 28, { ton: 3 }]], { quest: 56, was: "echo", r: 9, dauer: 0 }),
  ...reihe("angelplatz", [[-137.8, -18, { wasser: "himmelssee" }], [-140, -28, { wasser: "himmelssee" }], [-144, -11, { wasser: "himmelssee" }], [-72, -101, { wasser: "hafen" }], [100, -93, { wasser: "bucht" }], [-112, -96, { wasser: "sandbank" }]], { r: 3, dauer: 0 }),
  ...reihe("bildglas", [[-124, -40, { bild: 1, text: "Eine leere Bank. Niemand schaut hinaus. Ein langes, müdes Jahr." }], [-120, -46, { bild: 2, text: "Eine Frau mit Schürze trägt Gläser von Hütte zu Hütte." }], [-116, -40, { bild: 3, text: "Alle feiern. Sie steht am Rand und zählt die leeren Gläser." }]], { quest: 59, r: 2.6, dauer: 1.6 }),
  { id: "u-rutsche", art: "rutsche", x: -84, z: -6, r: 3, dauer: .6, d: { ziel: { x: 98, z: 18 }, sek: 10 } },
  // Glashauswald
  ...reihe("scheibe", [[92, 22], [118, 34], [128, 6], [112, -4], [140, 28], [100, 34], [142, -20]], { quest: 62, r: 2.8, dauer: 1.6 }),
  ...reihe("papagei", [[118, 26, { nr: 1, text: "… gleich hinter den warmen Teich!" }], [130, 32, { nr: 2, text: "Bring das leere Glas …" }], [122, 12, { nr: 3, text: "… ins Haus Sieben …" }]], { quest: 64, r: 2.6, dauer: .8 }),
  eins("glas-hagebutte", "wunschglas", "glas_hagebutte", 66, 150, -17),
  // Scherbenküste und Keller
  eins("leuchtturm", "leuchtturm", "leuchtturm", 69, 44, -86, { r: 3.2, dauer: 1.5 }),
  ...reihe("strandkiste", [[-124, -82], [-114, -92], [-111, -81]], { quest: 70, dauer: 1.5 }),
  { id: "u-tor", art: "tor", x: -12, z: -119, r: 4.5, dauer: 1.2, d: { steh: { x: -12, z: -116.8 } } },
  ...reihe("gedeck", [[-6, 96], [-3, 93], [3, 93], [6, 96], [6, 101], [-6, 101]], { quest: 76, dauer: .7 }),
  eins("altes-glas", "wunschglas", "altes_glas", 76, 0, 90.5, { d: { oeffnet: "himmel" } }),
  // Pigmentblumen, dieselben vier Farben wie im Tal
  ...blumen(0, [[20, 70], [34, 92], [58, 58], [-20, 62], [-30, 138], [24, 134], [14, 32]]), ...blumen(1, [[-46, -74], [-26, -70], [70, -70], [96, -76], [28, -68], [-94, -76]]),
  ...blumen(2, [[-90, 20], [-120, 26], [-104, 36], [-144, 38], [-110, -10], [-136, 78], [-78, 30]]), ...blumen(3, [[86, 26], [96, 46], [118, 48], [132, 20], [110, -20], [88, -10], [148, 24]]),
  // Verstecke ohne Zeichen auf der Karte, drei je Gegend, einmal je Spielstand
  ...reihe("schatz", [
    [-80, 160, { witz: "Grummels Wunschzettel. Leer. Aber sehr ordentlich gefaltet." }], [86, 150, { witz: "Ein Glas, Etikett „Nicht öffnen“. Drin: ein Zettel, „Hab ich doch gesagt“." }], [-34, 0, { witz: "Olgas zweitbester Rechen. Er sagt, er sei der beste." }],
    [-172, 90, { witz: "Resis Tagebuch, Band 412. Heute ist ihr nichts eingefallen, auf elf Seiten." }], [-170, -46, { witz: "Eine Kuhglocke im Ruhestand. Bitte nicht wecken." }], [-60, 6, { witz: "Ein halbes Butterbrot. Die andere Hälfte hängt in der Gondel." }],
    [174, 40, { witz: "Theos Hut. Mit Bissspuren und Verzeihung." }], [168, -44, { witz: "Eine Gießkanne voller Knöpfe. Gegossen, nicht gewachsen." }], [92, 92, { witz: "Ein Tomatenkönig aus Holz. Zweiter Platz, seit 1. Mai ungeschlagen." }],
    [-160, -70, { witz: "Eine Flaschenpost ohne Flasche. Die Post war schneller." }], [160, -78, { witz: "Ein Teller mit deinem Namen. Du bist zum ersten Mal hier." }], [70, -98, { witz: "Ondas geheime Kekse. Es sind noch elf. Jetzt zehn." }],
  ], { r: 2.4, dauer: 1.5 }),
  ...reihe("reiseschild", [[-22, 80, { text: "Westen: Stille Alm. Bitte erst oben reden." }], [23, 81, { text: "Osten: Obstgarten und Glashauswald. Hüte festhalten." }], [4, 24, { text: "Norden: Scherbenküste. Danach kommt nur noch Meer." }], [-14, -90, { text: "Oben: Vorratskeller. Bitte klopfen. (Hat noch keiner.)" }]], { r: 2.6, dauer: 0 }),
];
/** Für Quest 42 im Hagebuttental, Orte auf der Karte von Gebiet 1. Hängt orte-daten.js an DINGPLAETZE an. */
export const DINGPLAETZE1 = [
  ...reihe("waermflasche", [[100, 26], [116, 28], [130, 20], [120, 8], [139, 25], [98, 10], [110, 38]], { quest: 42 }),
];
export const SELTENE2 = {
  goldblatt: { stufe: 12, orte: [[84, 116], [-28, 160], [28, 40]] }, festglocke: { stufe: 14, orte: [[-164, 48], [-72, 58], [-100, -40]] },
  orchidranke: { stufe: 16, orte: [[166, 60], [86, -34], [160, -30]] }, prismaqualle: { stufe: 18, orte: [[-156, -88], [150, -72], [76, -62]] },
};

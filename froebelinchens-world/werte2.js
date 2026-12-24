// Überberg: Zahlen für Stufe 10 bis 20 (nur Daten). werte.js mischt ANGRIFFE2, GEGNER2 und TALENTE2 immer dazu, GRUPPEN2 nur in Gebiet 2.
// Die Formeln aus werte.js gelten unverändert weiter. Neu ist nur die Erfahrung je Quest ab Nr. 41.
export const HOECHSTSTUFE2 = 20, QUESTFAKTOR2 = 1.75;                              // epQuest(S) * 1.75 für Quests ab 41

// Felder wie in werte.js: kreis r | linie l, b | kegel r, b | ring r, b, luecke
export const ANGRIFFE2 = {
  laubwirbel: { name: "Laubwirbel", form: "kreis", wo: "selbst", r: 2.5, kraft: .13, abkling: 9 },
  klebeband: { name: "Klebestreifen", form: "linie", wo: "vor", l: 7.5, b: .7, kraft: .11, abkling: 9, zaeh: 2.5 },
  sturmlaeuten: { name: "Sturmläuten", form: "kreis", wo: "selbst", r: 3.1, kraft: .15, abkling: 9 },
  heusprung: { name: "Heusprung", form: "linie", wo: "vor", l: 9, b: .9, kraft: .14, abkling: 8, sturm: 17 },
  rankenschnapp: { name: "Rankenschnapp", form: "kegel", wo: "vor", r: 4.2, b: .5, kraft: .15, abkling: 9 },
  dampfwolke: { name: "Dampfwolke", form: "kreis", wo: "ziel", r: 2.4, kraft: .14, abkling: 9, zaeh: 1.5 },
  scherenzwick: { name: "Scherenzwick", form: "kegel", wo: "vor", r: 3.6, b: .65, kraft: .16, abkling: 9 },
  glasregen: { name: "Funkelregen", form: "kreis", wo: "ziel", r: 2.2, kraft: .15, abkling: 8 },
  // Bosse
  walzgang: { name: "Walzgang", form: "linie", wo: "vor", l: 15, b: 1.7, kraft: .3, abkling: 9, sturm: 15, schub: 3 },
  laubsturm: { name: "Laubsturm", form: "kreis", wo: "ziel", r: 2.5, kraft: .28, abkling: 7, vorlauf: 1.4, mehrfach: 2 },
  tenneauf: { name: "Tor auf", form: "kegel", wo: "vor", r: 7, b: .6, kraft: .3, abkling: 8, schub: 4 },
  hinsetzen: { name: "Hinsetzen", form: "kreis", wo: "ziel", r: 3.4, kraft: .34, abkling: 11, vorlauf: 1.6 },
  kroetensatz: { name: "Krötensatz", form: "kreis", wo: "ziel", r: 3.2, kraft: .32, abkling: 8, vorlauf: 1.5 },
  dampfring: { name: "Dampfring", form: "ring", wo: "ziel", r: 6.5, b: 5.7, luecke: .62, kraft: .3, abkling: 13, vorlauf: 4.6 },
  zungenhieb: { name: "Zungenhieb", form: "linie", wo: "vor", l: 11, b: .9, kraft: .28, abkling: 7 },
  schirmschlag: { name: "Schirmschlag", form: "kreis", wo: "selbst", r: 4.6, kraft: .3, abkling: 8 },
  lichtstrahl: { name: "Lichtstrahl", form: "linie", wo: "kreuz", l: 22, b: 1.1, kraft: .3, abkling: 9, vorlauf: 1.6 },
  perlenschauer: { name: "Glasperlen", form: "kreis", wo: "ziel", r: 2.2, kraft: .28, abkling: 2.6 },
  korkenknall: { name: "Korkenknall", form: "linie", wo: "vor", l: 14, b: 1.5, kraft: .3, abkling: 9, sturm: 18 },
  zustoepseln: { name: "Zustöpseln", form: "kreis", wo: "selbst", r: 4.4, kraft: .3, abkling: 11 },
  asselrolle: { name: "Asselrolle", form: "linie", wo: "vor", l: 16, b: 1.6, kraft: .3, abkling: 8, sturm: 19 },
  lichtaus: { name: "Licht aus", form: "kreis", wo: "raum", r: 14, kraft: .45, abkling: 17, vorlauf: 4.2, licht: 2.6 },
  einmachglas: { name: "Fliegendes Glas", form: "kreis", wo: "ziel", r: 2.6, kraft: .3, abkling: 6.5, mehrfach: 2 },
  regalrutsch: { name: "Regalrutsch", form: "linie", wo: "kreuz", l: 24, b: 1.3, kraft: .3, abkling: 11, vorlauf: 1.7 },
  aufgegessen: { name: "Es wird aufgegessen", form: "kreis", wo: "raum", r: 14, kraft: .45, abkling: 19, vorlauf: 4, licht: 2.6 },
};

// muster: Eigenheit eines Bosses als Daten (kampf.js, #boss). Bestehende Bosse behalten ihren Zweig nach art.
//   ruft: { art, n, bei:[Lebensanteile] } · klappt: { offen, zu, angriff } Sekunden, zu hilft kein Schlag, angriff läuft weiter
//   wechselt: { sek, gruppen:[[…],[…]], hauch:[Farbe, Farbe] } alle sek gelten andere Angriffe · paar: true wie die Mahlsteine
//   phasen: { bei:[.66,.33], ruhe: Sekunden Schild, ab:{ angriff: Phase } } wie Müller Fahl
// deckel: Anteil des Lebens, bis zu dem Treffer nur halb zählen (Deckel fliegt dann ab, bus "deckel" {wesen})
export const GEGNER2 = {
  raschler: { name: "Laubraschler", r: .55, hoehe: 1.2, tempo: 4.2, leben: 1.1, schlag: 1, reichweite: 1.4, angriffe: ["laubwirbel"] },
  kleber: { name: "Etikettierer", r: .5, hoehe: 1.3, tempo: 4, leben: 1.07, schlag: .95, reichweite: 5, geschoss: "kleks", angriffe: ["klebeband"] },
  bimmler: { name: "Bimmler", r: .6, hoehe: 1.3, tempo: 4.4, leben: 1.15, schlag: 1, reichweite: 1.5, angriffe: ["sturmlaeuten"] },
  heuhuepfer: { name: "Heuhüpfer", r: .55, hoehe: 1.3, tempo: 5.2, leben: 1.07, schlag: 1, reichweite: 1.5, angriffe: ["heusprung"] },
  ranke: { name: "Schnappranke", r: .6, hoehe: 1.8, tempo: 3.4, leben: 1.15, schlag: 1.05, reichweite: 2, angriffe: ["rankenschnapp"] },
  kroete: { name: "Dampfkröte", r: .65, hoehe: 1.1, tempo: 3.8, leben: 1.15, schlag: .95, reichweite: 5, geschoss: "dampf", angriffe: ["dampfwolke"] },
  krebs: { name: "Deckelkrebs", r: .7, hoehe: 1, tempo: 4, leben: 1.05, schlag: 1.05, reichweite: 1.6, deckel: .7, angriffe: ["scherenzwick"] },
  qualle: { name: "Glasqualle", r: .55, hoehe: 1.9, tempo: 3.8, leben: 1.07, schlag: .95, reichweite: 5.5, geschoss: "funkel", angriffe: ["glasregen"] },

  laubwalze: { name: "Laubwalze", r: 1.6, hoehe: 3, tempo: 3.6, leben: 5, schlag: 1, reichweite: 2, boss: true, angriffe: ["walzgang", "laubsturm"], muster: { ruft: { art: "raschler", n: 2, bei: [.66, .33] } } },
  heuschober: { name: "Wandernder Heuschober", r: 1.9, hoehe: 4, tempo: 2.8, leben: 5.2, schlag: 1, reichweite: 2.4, boss: true, angriffe: ["tenneauf", "hinsetzen"], muster: { ruft: { art: "heuhuepfer", n: 2, bei: [.5] } } },
  kroetenmutter: { name: "Dampfkrötenmutter", r: 1.8, hoehe: 2.6, tempo: 3, leben: 5.2, schlag: 1.05, reichweite: 2.4, boss: true, angriffe: ["zungenhieb", "kroetensatz", "dampfring"], muster: { ruft: { art: "kroete", n: 2, bei: [.5] } } },
  glaeserne: { name: "Die Gläserne", r: 1.5, hoehe: 4, tempo: 3.2, leben: 5.4, schlag: 1.1, reichweite: 2.4, boss: true, angriffe: ["schirmschlag", "lichtstrahl", "perlenschauer"], muster: { wechselt: { sek: 12, gruppen: [["schirmschlag"], ["lichtstrahl", "perlenschauer"]], hauch: ["#ff5a6e", "#4aa8ff"] } } },
  korkenA: { name: "Dicker Korken", r: 1.3, hoehe: 2.6, tempo: 3.4, leben: 6, schlag: 1, reichweite: 1.8, boss: true, ep: 2.5, angriffe: ["korkenknall", "zustoepseln"], muster: { paar: true } },
  korkenB: { name: "Langer Korken", r: 1.1, hoehe: 3.2, tempo: 3.6, leben: 6, schlag: 1, reichweite: 1.8, boss: true, ep: 2.5, angriffe: ["korkenknall", "zustoepseln"], muster: { paar: true } },
  kellerassel: { name: "Kellerassel Frau Rund", r: 1.6, hoehe: 2.4, tempo: 3.8, leben: 12, schlag: 1.2, reichweite: 2.4, boss: true, angriffe: ["lichtaus", "asselrolle"], muster: { ruft: { art: "kleber", n: 2, bei: [.5] } } },
  vorrat: { name: "Tante Vorrat", r: 1, hoehe: 3, tempo: 3.4, leben: 12, schlag: 1.3, reichweite: 2.2, boss: true, ep: 12, bleibt: true, angriffe: ["einmachglas", "regalrutsch", "aufgegessen"], muster: { phasen: { bei: [.66, .33], ruhe: 2.5, ab: { regalrutsch: 2, aufgegessen: 3 } } } },

  goldblatt: { name: "Goldblatt", wie: "raschler", r: .75, hoehe: 1.6, tempo: 4.6, leben: 2.2, schlag: 1.15, reichweite: 1.5, selten: true, angriffe: ["laubwirbel"] },
  festglocke: { name: "Festglocke", wie: "bimmler", r: .8, hoehe: 1.8, tempo: 4.6, leben: 2.2, schlag: 1.15, reichweite: 1.6, selten: true, angriffe: ["sturmlaeuten"] },
  orchidranke: { name: "Orchideenranke", wie: "ranke", r: .75, hoehe: 2.3, tempo: 3.6, leben: 2.2, schlag: 1.15, reichweite: 2.1, selten: true, angriffe: ["rankenschnapp"] },
  prismaqualle: { name: "Prismaqualle", wie: "qualle", r: .7, hoehe: 2.4, tempo: 4, leben: 2.2, schlag: 1.1, reichweite: 5.5, geschoss: "funkel", selten: true, angriffe: ["glasregen"] },
};

// [art, stufe, quest oder 0, [[x, z], …] je Gruppe, …] wie GRUPPEN in werte.js
export const GRUPPEN2 = [
  // Goldlaubtal
  ["raschler", 11, 0, [[48, 80], [51, 82]], [[60, 74]], [[42, 64], [45, 61]], [[68, 88], [71, 90]], [[58, 98]], [[74, 76]], [[52, 108]], [[36, 74]]],
  ["kleber", 11, 0, [[54, 68]], [[64, 80], [67, 78]], [[46, 94]], [[32, 62]], [[76, 98], [79, 100]]],
  ["raschler", 12, 0, [[-22, 50], [-25, 48]], [[20, 44]], [[-20, 14], [-23, 12]], [[-14, 146], [-11, 148]], [[62, 128]], [[-66, 104]]],
  ["kleber", 12, 0, [[-26, 30]], [[-72, 118], [-75, 120]], [[24, 20], [27, 18]], [[34, 148]]],
  ["laubwalze", 12, 50, [[-46, 126]]],
  ["kleber", 14, 0, [[-22, -24], [-25, -22]], [[14, -20]], [[24, -46], [27, -44]]], ["raschler", 14, 0, [[10, -4]], [[-26, -48]], [[34, -24], [37, -26]]],
  // Stille Alm
  ["bimmler", 13, 0, [[-98, 48], [-101, 50]], [[-86, 40]], [[-116, 56]], [[-126, 28]], [[-92, -18], [-95, -20]], [[-80, 14]]],
  ["bimmler", 14, 0, [[-108, 74], [-111, 76]], [[-148, 48], [-151, 46]], [[-104, -26]], [[-160, 74]]],
  ["heuhuepfer", 14, 0, [[-130, -2], [-133, 0]], [[-150, 4]], [[-100, -48], [-103, -50]], [[-84, -46]], [[-126, 80]], [[-70, 22]]],
  ["heuhuepfer", 15, 0, [[-138, -46], [-141, -48]], [[-162, -36]], [[-164, 6], [-166, 9]], [[-66, -14]]],
  ["heuschober", 14, 58, [[-138, 64]]],
  // Glashauswald
  ["ranke", 15, 0, [[84, 2], [87, 0]], [[90, 42]], [[114, -10], [117, -12]], [[78, 22]], [[126, 16]], [[118, 58]], [[90, 52], [93, 54]]],
  ["ranke", 16, 0, [[134, -30], [137, -32]], [[106, 70]], [[164, 14]]],
  ["kroete", 16, 0, [[156, 32], [158, 35]], [[124, 62]], [[152, 64], [155, 62]], [[162, -2]], [[120, -36], [123, -38]], [[98, -36]], [[162, -36]], [[108, 40]]],
  ["kroetenmutter", 17, 65, [[138, 46]]],
  // Scherbenküste
  ["krebs", 17, 0, [[3, -87], [7, -86]], [[22, -74]], [[24, -88], [28, -89]], [[-32, -88], [-35, -90]], [[-84, -70], [-87, -72]], [[66, -74]], [[-102, -70]], [[60, -94]]],
  ["qualle", 18, 0, [[80, -90], [83, -92]], [[92, -70]], [[134, -76], [137, -74]], [[-140, -80], [-143, -82]], [[-92, -87]], [[152, -86]], [[62, -58]]],
  ["glaeserne", 19, 72, [[112, -84]]],
];

// Je ein Talent auf Stufe 13, 16 und 19. haken sagt kampf.js, was sich ändert.
export const TALENTSTUFEN2 = [13, 16, 19];
export const TALENTE2 = {
  giraffe: {
    13: [{ id: "tupfer", faehigkeit: "klecks", name: "Doppelter Tupfer", text: "Jeder dritte Farbklecks fliegt gleich noch einmal.", haken: { jeder: 3, nochmal: 1 } }, { id: "abendrot", faehigkeit: "gelb", name: "Abendrot", text: "Warmes Gelb heilt noch 6 Sekunden nach.", haken: { nach: 6, heil: .12 } }],
    16: [{ id: "brandung", faehigkeit: "welle", name: "Brandung", text: "Die Blaue Welle ist 4 Sekunden früher wieder da.", haken: { abkling: -4 } }, { id: "gischt", faehigkeit: "welle", name: "Gischt", text: "Wer in der Welle steckt, trifft dich nur halb so hart.", haken: { schwach: .5 } }],
    19: [{ id: "nordlicht", faehigkeit: "bogen", name: "Zweiter Bogen", text: "Nach 3 Sekunden kommt ein zweiter, kleiner Regenbogen.", haken: { echo: 3, kraft: .5 } }, { id: "farbtopf", faehigkeit: "bogen", name: "Topf am Ende", text: "Der Regenbogen heilt dich voll, wenn du unter einem Drittel bist.", haken: { rettung: .33 } }],
  },
  leo: {
    13: [{ id: "servieren", faehigkeit: "deckel", name: "Heiß serviert", text: "Der Deckelschlag betäubt eine Sekunde.", haken: { betaeubt: 1 } }, { id: "nachschlag", faehigkeit: "deckel", name: "Nachschlag", text: "Der Deckelschlag heilt dich ein wenig.", haken: { heil: .05 } }],
    16: [{ id: "doppelwand", faehigkeit: "panzer", name: "Doppelwandig", text: "Panzer zu hält 9 statt 6 Sekunden.", haken: { zeit: 3 } }, { id: "schirmherr", faehigkeit: "panzer", name: "Schirmherr", text: "Der Panzer schützt auch Freunde in deiner Nähe.", haken: { gruppe: 6 } }],
    19: [{ id: "berg", faehigkeit: "fels", name: "Überberg", text: "Der Fels stößt beim Aufstehen alle Gegner weg.", haken: { schub: 5 } }, { id: "quellstein", faehigkeit: "fels", name: "Quellstein", text: "Der Fels heilt auch deine Freunde, halb so stark.", haken: { gruppe: .5 } }],
  },
  hase: {
    13: [{ id: "raspel", faehigkeit: "moehre", name: "Geraspelt", text: "Der Möhrenhieb trifft auch Gegner direkt daneben.", haken: { umkreis: 2 } }, { id: "knusper", faehigkeit: "moehre", name: "Knusprig", text: "Volltreffer verkürzen den Möhrenhieb um 2 Sekunden.", haken: { kritAbkling: -2 } }],
    16: [{ id: "doppelhaken", faehigkeit: "haken", name: "Doppelhaken", text: "Der Hakenschlag geht zweimal hintereinander.", haken: { ladungen: 2 } }, { id: "staubwolke", faehigkeit: "haken", name: "Staubwolke", text: "Nach dem Sprung verfehlen dich Schläge 2 Sekunden lang.", haken: { ausweichen: 2 } }],
    19: [{ id: "karussell", faehigkeit: "wirbel", name: "Karussell", text: "Der Wirbelwind zieht Gegner erst zu dir heran.", haken: { sog: 6 } }, { id: "trotz", faehigkeit: "recht", name: "Trotzkopf", text: "Solange er wirkt, kannst du nicht umfallen.", haken: { unbeugsam: true } }],
  },
};
// Fünfte Fähigkeit auf Stufe 15. treff: Sekunden bis zum Treffer, sternregen trifft dreimal mit kraft (alle .2 s), schutz: Anteil am Leben je gelocktem Gegner, höchstens drei. Sie ersetzt auf Wunsch eine der vier, der Bogen am Daumen bleibt gleich.
export const FAEHIGKEITEN2 = {
  sternregen: { name: "Tupfenregen", kurz: "Drei Kleckse fallen auf die Stelle am Ziel.", held: "giraffe", ab: 15, abkling: 16, art: "schuss", kraft: .7, reichweite: 11, umkreis: 3, dauer: .8, treff: .35 },
  gong: { name: "Zu Tisch!", kurz: "Lockt Gegner zu dir. Je Gast fängst du mehr Schaden ab.", held: "leo", ab: 15, abkling: 18, art: "umkreis", kraft: .5, umkreis: 9, spott: 7, schutz: .08, dauer: .8, treff: .3 },
  doppelsprung: { name: "Hoppla", kurz: "Springt hoch und landet mit Wucht.", held: "hase", ab: 15, abkling: 14, art: "sprung", kraft: 1.4, reichweite: 9, umkreis: 3, dauer: .8, treff: .45 },
};
// Der Große Keller: Maße und Tore wie in instanz.js, um 72 m nach Westen versetzt
export const RAEUME2 = [
  { x: -10, z: -132, r: 12, ein: { x: -11, z: -122.5 }, boss: "korkenbrueder", paar: ["korkenA", "korkenB"], name: "Der Marmeladengang", wellen: [["kleber", "kleber"], ["krebs", "krebs", "kleber"], ["kleber", "raschler", "raschler", "kleber"]] },
  { x: 18, z: -146, r: 12, ein: { x: 7.5, z: -140.8 }, boss: "kellerassel", name: "Die Einmachhalle", wellen: [["qualle", "qualle", "kleber"], ["ranke", "ranke", "kroete"], ["krebs", "krebs", "qualle"]], kegel: [[12.5, -141.5], [23.5, -141.5], [12.5, -150.5], [23.5, -150.5]] },
  { x: -6, z: -161, r: 12, ein: { x: 3, z: -155.5 }, boss: "vorrat", name: "Das oberste Regal", wellen: [["raschler", "bimmler", "bimmler", "raschler"], ["heuhuepfer", "ranke", "heuhuepfer", "kroete"], ["krebs", "qualle", "krebs", "qualle"]] },
];
export const TORE2 = [["eingang", -12, -119, 0], ["tor1", 4, -139, Math.atan2(28, -14)], ["tor2", 6, -153.5, Math.atan2(-24, -15)]];
export const INSTANZ2 = { quest: { korkenbrueder: 74, kellerassel: 74, vorrat: 75 }, frei: 76, stufe: 19, bossstufe: { vorrat: 20 }, starkstufe: 20, mitte: { x: 0, z: -146 }, merk: "keller", symbol: "deckel", fertig: "Im Großen Keller ist wieder Platz." };

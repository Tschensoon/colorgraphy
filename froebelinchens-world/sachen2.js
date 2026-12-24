// Gegenstände von Überberg (nur Daten). sachen-liste.js ruft am Ende dazu({ teil, waffen, trank, stoff, kram, quest }) auf, mit den eigenen Helfern.
// Eigene Formen von Überberg (zeug.js, held.js, symbole.js) stehen mit den übrigen in der Liste am Anfang von sachen-liste.js.
export function dazu({ teil, waffen, trank, stoff, kram, quest }) {
  waffen("waffe_goldlaub", 2, 12, "k", { giraffe: ["pinsel_goldlaub", "Laubpinsel", "pinsel-laub", "#f0a020", "#e04828", "Malt nur im Fallen."], leo: ["deckel_goldlaub", "Wehrdeckel", "deckel-laub", "#f0b030", "#d05028", "Hat das Mühlwehr nie dicht gehalten. Dich schon."], hase: ["moehre_goldlaub", "Erntemöhre", "moehre-laub", "#ff8820", "#b8c030", "Zweiter Platz beim Erntefest. Der erste war ein Kürbis."] });
  waffen("waffe_abend", 1, 15, "b", { giraffe: ["pinsel_abend", "Abendrotpinsel", "pinsel-rund", "#ff7850", "#8050d0", "Tropft um Punkt sieben."], leo: ["deckel_abend", "Milchkannendeckel", "deckel", "#ffb070", "#6088e0", "Läutet zum Melken. Auch ohne Kuh."], hase: ["moehre_abend", "Bergmöhre", "moehre-lang", "#ff7048", "#50b088", "Wächst steil."] }, { fund: 1 });
  waffen("waffe_glashaus", 2, 17, "b", { giraffe: ["pinsel_glashaus", "Orchideenpinsel", "pinsel-bluete", "#f050b0", "#30c890", "Will jeden Morgen besprüht werden."], leo: ["deckel_glashaus", "Seerosendeckel", "deckel-seerose", "#30c078", "#ff70b8", "Eine Kröte hat ihn persönlich empfohlen."], hase: ["moehre_glashaus", "Tropenmöhre", "moehre-tropen", "#ff6090", "#20b870", "Schmeckt nach Ananas. Sie leugnet es."] });
  waffen("waffe_vorrat", 3, 20, "b", { giraffe: ["pinsel_vorrat", "Etikettenpinsel", "pinsel-etikett", "#ff5070", "#ffe070", "Was er beschriftet, bleibt. Aber offen."], leo: ["deckel_vorrat", "Der letzte Deckel", "deckel-schraub", "#f04868", "#ffe080", "Vierzigtausend und vier. Passt auf nichts mehr. Gut so."], hase: ["moehre_vorrat", "Eingelegte Möhre", "moehre-glas", "#ff7040", "#ffe068", "Sauer. Aber auf der richtigen Seite."] });
  // [id, Name, Platz, Güte, Stufe, Richtung, Form, Farben, Witz]
  teil("hut_etikett", "Beschrifteter Hut", "hut", 1, 11, "c", "etikett", "#f8d890", "#e05048", "Auf dem Etikett steht: Kopf, mittelgroß.");
  teil("hut_ernte", "Erntekranz", "hut", 1, 11, "h", "kranz", "#f0a030", "#c84030", "Drei Äpfel sind echt. Welche, merkst du beim Regen.");
  teil("hut_nachtmuetze", "Burgls Nachtmütze", "hut", 1, 14, "z", "zipfel", "#7088f0", "#ffd870", "Vorgeschlafen seit November.");
  teil("hut_heu", "Heuhut", "hut", 2, 14, "k", "heuhut", "#ffd050", "#f07040", "Darin wohnt jemand. Ihr werdet euch einig.");
  teil("hut_glaeserne", "Schirm der Gläsernen", "hut", 2, 19, "h", "glasschirm", "#70e0ff", "#ff70c0", "Leuchtet rot, wenn dir jemand zu nah kommt.");
  teil("hut_gluehkappe", "Lampionkappe", "hut", 1, 17, "k", "lampion", "#ff9040", "#60d0a0", "Brenndauer: bis du lachst.", { fund: 1 });
  teil("gewand_janker", "Almjanker", "gewand", 1, 13, "z", "mantel", "#d04848", "#ffd880", "Hirschhornknöpfe. Der Hirsch weiß Bescheid.");
  teil("gewand_filz", "Wollgrasweste", "gewand", 1, 13, "c", "weste", "#ffc8e0", "#7050c8", "Merkt sich jeden Fleck drei Tage lang.");
  teil("gewand_blatt", "Blattkittel", "gewand", 1, 15, "k", "blattkleid", "#40b858", "#f070a0", "Bitte einmal am Tag ans Fenster stellen.");
  teil("gewand_deckel", "Deckelpanzer", "gewand", 1, 18, "z", "deckelpanzer", "#f0b840", "#3890c8", "Aus elf Schraubdeckeln. Linksgewinde.");
  teil("gewand_strand", "Strandkittel", "gewand", 1, 18, "h", "kittel", "#ffb8d0", "#40b8c8", "Hat Sand in Taschen, die er nicht hat.");
  teil("gewand_keller", "Kellermantel", "gewand", 2, 19, "k", "mantel", "#8048c8", "#ffb048", "Zwölf Innentaschen, alle in Einmachglasgröße.");
  teil("schuhe_laub", "Raschelstiefel", "schuhe", 1, 11, "c", "stiefel", "#e88028", "#a83828", "Anschleichen kannst du vergessen.");
  teil("schuhe_himmelssee", "Seesandalen", "schuhe", 1, 14, "h", "sandale", "#58b8f0", "#ffe090", "Einmal im Himmel gewesen und nass zurück.");
  teil("schuhe_deck", "Deckschuhe", "schuhe", 1, 17, "k", "pantoffel", "#3078d0", "#ff7050", "Von Mimi geprüft. Mit den Zähnen.");
  teil("schuhe_ebbe", "Ebbestiefel", "schuhe", 1, 18, "z", "stiefel", "#30a8a0", "#ffd060", "Laufen zweimal am Tag trocken.");
  teil("schuhe_rutsch", "Rutschpantoffeln", "schuhe", 1, 15, "c", "pantoffel", "#f0c040", "#d85080", "Zehn Sekunden bis ins Tal, eine Stunde zurück.", { fund: 1 });
  teil("schmuck_waermflasche", "Wärmflasche am Band", "schmuck", 1, 10, "z", "amulett", "#f04848", "#ffd0a0", "Gluckert, wenn du Mut brauchst.");
  teil("schmuck_wollgras", "Flaumbrosche", "schmuck", 1, 13, "c", "brosche", "#ffe8f8", "#b070e0", "Niest nicht. Du schon.");
  teil("schmuck_echo", "Echoring", "schmuck", 1, 14, "k", "ring", "#ffb840", "#4880e0", "Sagt alles zweimal. Alles zweimal.");
  teil("schmuck_kristall", "Kristallkette", "schmuck", 1, 15, "k", "kette", "#80a0ff", "#ff90d0", "In jedem Stein steckt ein Abend.");
  teil("schmuck_bernstein", "Bernsteinring", "schmuck", 1, 15, "h", "ring", "#ffa030", "#ffe8a0", "Innen eine Fliege. Sie macht Urlaub.");
  teil("schmuck_theo", "Theos Taschenuhr", "schmuck", 1, 16, "z", "amulett", "#50b060", "#ffd860", "Geht … gleich.");
  teil("schmuck_leuchtturm", "Ondas Pfeife", "schmuck", 1, 18, "k", "amulett", "#ff5848", "#fff0c0", "Ein Pfiff: Vorsicht. Zwei Pfiffe: Kekse.");
  // Beute der seltenen Gegner und Bosse
  teil("hut_goldblatt", "Goldblattkrone", "hut", 2, 12, "c", "blattkrone", "#ffc828", "#e06030", "Fällt nie. Aus Prinzip."); teil("schmuck_festglocke", "Festglöckchen", "schmuck", 2, 14, "h", "brosche", "#ffd040", "#d04878", "Läutet nur zu guten Nachrichten.");
  teil("gewand_orchidee", "Orchideenweste", "gewand", 2, 16, "h", "weste", "#e058c8", "#48d088", "Duftet. Schnappt nur noch nach Komplimenten."); teil("schuhe_prisma", "Prismasandalen", "schuhe", 2, 18, "c", "sandale", "#60d8f8", "#ff80e0", "Jeder Schritt in einer anderen Farbe.");
  teil("gewand_walze", "Laubmantel", "gewand", 2, 12, "z", "blattkleid", "#e07028", "#ffd040", "Vierhundert Blätter, handverlesen vom Wind."); teil("schuhe_kroete", "Quakstiefel", "schuhe", 2, 17, "z", "stiefel", "#48b848", "#ff9860", "Machen das Geräusch. Du weißt, welches.");
  teil("schmuck_korken_a", "Dicker Korkenanhänger", "schmuck", 2, 19, "z", "amulett", "#d89048", "#f04860", "Schwimmt oben. Immer."); teil("schmuck_korken_b", "Langer Korkenanhänger", "schmuck", 2, 19, "c", "kette", "#e0a058", "#5070e0", "Passt in keinen Hals, der etwas auf sich hält.");
  teil("schuhe_assel", "Vierzehn-Bein-Schuhe", "schuhe", 3, 19, "k", "stiefel", "#6858d8", "#ffc058", "Geliefert werden zwei. Der Rest auf Anfrage."); teil("gewand_vorrat", "Schürze der Tante", "gewand", 3, 20, "h", "schuerze", "#ff6080", "#fff0b0", "In der Tasche: ein Keks. Immer noch einer.");
  // Umhänge und Läden
  teil("umhang_scheuche", "Umhang von Herrn Stroh", "umhang", 1, 12, "k", "flicken", "#e09030", "#4878c0", "Krähen grüßen dich jetzt."); teil("umhang_papagei", "Papageienumhang", "umhang", 2, 16, "k", "federn", "#ff5040", "#30b8e8", "Wiederholt leise, was du sagst.");
  teil("umhang_tafel", "Die lange Tischdecke", "umhang", 3, 20, "k", "tafel", "#ffffff", "#ff5070", "Mit einem Soßenfleck von jedem, der da war."); teil("umhang_gondel", "Gondelfahne", "umhang", 1, 14, "k", "streifen", "#30a0e0", "#ffd848", "Flattert auch bei Stillstand. Aus Gewohnheit.");
  // Tränke, Stoffe, Fische, Kram
  trank("apfelkompott", "Apfelkompott", 11, 26, "schale", "#ffc050", "#e06030", { heil: .5 }, "Hält elf Minuten. Du bist schneller."); trank("kompott_gross", "Kompott für Große", 16, 48, "topf-honig", "#ff7050", "#ffe080", { heil: .75 }, "Mit Zimt. Tilda hat dran gedacht.", 1);
  trank("bananenbrot", "Bananenbrot", 15, 34, "brot", "#ffe050", "#b07030", { heil: .4 }, "Die Hälfte mit der Schale hat Momo behalten."); trank("almmilch", "Warme Almmilch", 13, 40, "flasche", "#fff4e0", "#ff90a8", { schutz: .12, sek: 120 }, "Mit Haut. Darüber streiten Familien.", 1);
  stoff("fallapfel", "Fallapfel", 6, "apfel", "#f05038", "#a8d040", "Hat sich fallen lassen und bereut nichts.");
  stoff("abendsaibling", "Abendsaibling", 30, "fisch-lang", "#ff8878", "#ffd8a0", "Frisst das Abendrot von der Oberfläche.", { fisch: 1 }); stoff("wolkenrenke", "Wolkenrenke", 26, "fisch", "#a8d8ff", "#fff0ff", "Schwimmt am liebsten auf dem Rücken und schaut.", { fisch: 1 });
  stoff("deckelscholle", "Deckelscholle", 34, "fisch-rund", "#f0b840", "#50a8d0", "Flach, rund, mit Gewinde.", { fisch: 1 }); stoff("korallenhecht", "Korallenhecht", 42, "fisch-lang", "#ff5880", "#40d8c8", "Zieht an der Angel und an der Aufmerksamkeit.", { fisch: 1 });
  kram("raschler", "Beleidigtes Blatt", 10, "flocke", "#f09828", "#d04030", "Raschelt, wenn du über es sprichst."); kram("kleber", "Halbes Etikett", 11, "flocke", "#ffe8a0", "#e05858", "„… bitte nicht vor …“ Der Rest fehlt.");
  kram("bimmler", "Klöppel", 12, "schraube", "#ffc840", "#c87030", "Ohne Glocke wirkt er schüchtern."); kram("heuhuepfer", "Hüpfhalm", 13, "stachel", "#ffe060", "#80c040", "Nicht in die Tasche stecken. Zu spät.");
  kram("ranke", "Bohnenzahn", 14, "zahn", "#60d070", "#ff80b0", "Bohnen haben keine Zähne. Er weiß das."); kram("kroete", "Glas Dampf", 15, "schleim", "#a0f0c0", "#ffd0e0", "Beschlägt von innen, wenn es dich mag.");
  kram("krebs", "Kleiner Deckel", 16, "schale", "#ffb850", "#5098d8", "Für sehr kleine Gurken."); kram("qualle", "Glitzerfaden", 17, "schleim", "#80e8ff", "#ff90e0", "Kitzelt. Mehr kann er nicht, will er nicht.");
  // Questgegenstände
  quest("waermflasche", "Wärmflasche", "waermflasche", "#f04040", "#ffb090", "Gluckert beim Gehen. Klingt nach Zuversicht."); quest("etikett", "Etikett", "zettel", "#fff0c0", "#e05050", "Runde Bögen, fester Druck, eine Spur Himbeere."); quest("roter_apfel", "Letzter roter Apfel", "apfel", "#f02838", "#60b040", "Glänzt, als hätte er heute noch etwas vor.");
  quest("glas_abend", "Glas mit einem Abend", "einmachglas", "#ff8050", "#7048c8", "Ein ganzer Abend ohne Eile. Bitte kühl lagern."); quest("glas_hagebutte", "Leeres Glas", "einmachglas", "#c0e8ff", "#f04848", "„Hagebuttental. Für den Wind.“"); quest("deckelgold", "Goldener Deckel", "deckel-schraub", "#ffc830", "#c07828", "Innen steht: Mindestens haltbar bis morgen."); quest("kellerschluessel", "Kellerschlüssel", "schluessel", "#ffb040", "#5078d0", "Riecht nach Fußmatte und Himbeere.");
}
export const LAEDEN2 = {
  grummel: [{ id: "umhang_gondel", ab: 14, nach: 54 }, { id: "hut_ernte", ab: 11, ruf: ["laub", 2] }], tilda: [{ id: "apfelkompott" }, { id: "rottinktur_gross" }, { id: "kompott_gross", ab: 16 }, { id: "schuhe_laub", ab: 11, ruf: ["laub", 1] }],
  resi: [{ id: "almmilch", ab: 13 }, { id: "waffe_abend", ab: 14 }, { id: "gewand_janker", ab: 13, ruf: ["alm", 2] }, { id: "schmuck_kristall", ab: 15, ruf: ["alm", 3] }], theo: [{ id: "bananenbrot", ab: 15 }, { id: "hut_gluehkappe", ab: 16 }, { id: "gewand_blatt", ab: 15, ruf: ["glas", 1] }],
  onda: [{ id: "kompott_gross", ab: 16 }, { id: "gewand_strand", ab: 17, ruf: ["kueste", 1] }, { id: "gewand_deckel", ab: 17, ruf: ["kueste", 1] }], mimi: [{ id: "schuhe_deck", ab: 17 }], ferdi: [{ id: "wundertuete" }, { id: "schuhe_rutsch", ab: 15 }, { id: "goldtinktur" }], vorrat: [{ id: "kompott_gross" }, { id: "almmilch" }, { id: "mondtinktur" }],
};
export const REZEPTE2 = { apfelkompott: { name: "Apfelkompott", ab: 1, lernen: true, zutaten: [["fallapfel", 2]], ergibt: ["apfelkompott", 1] }, kompott_gross: { name: "Kompott für Große", ab: 30, zutaten: [["fallapfel", 3], ["pigment2", 1]], ergibt: ["kompott_gross", 1] } };
export const GEWAESSER2 = {
  himmelssee: { name: "Im Himmelssee", x: -140, z: -16, fische: { abendsaibling: 65, wolkenrenke: 35 } }, hafen: { name: "Im Scherbenhafen", x: -72, z: -101, fische: { deckelscholle: 70, silberling: 30 } },
  bucht: { name: "In der Korallenbucht", x: 100, z: -93, fische: { korallenhecht: 60, deckelscholle: 40 } }, sandbank: { name: "An der Sandbank", x: -112, z: -96, fische: { deckelscholle: 50, korallenhecht: 50 } },
};
export const BEUTE2 = {
  raschler: { kram: "kram_raschler" }, kleber: { kram: "kram_kleber" }, bimmler: { kram: "kram_bimmler" }, heuhuepfer: { kram: "kram_heuhuepfer" }, ranke: { kram: "kram_ranke" }, kroete: { kram: "kram_kroete" }, krebs: { kram: "kram_krebs" }, qualle: { kram: "kram_qualle" },
  goldblatt: { eigen: ["hut_goldblatt"], knoepfe: 95 }, festglocke: { eigen: ["schmuck_festglocke"], knoepfe: 110 }, orchidranke: { eigen: ["gewand_orchidee"], knoepfe: 125 }, prismaqualle: { eigen: ["schuhe_prisma"], knoepfe: 140 },
  laubwalze: { eigen: ["gewand_walze"], knoepfe: 110, trank: ["apfelkompott", 2] }, heuschober: { eigen: ["schuhe_rutsch"], knoepfe: 130, trank: ["almmilch", 1] }, kroetenmutter: { eigen: ["schuhe_kroete"], knoepfe: 150, trank: ["bananenbrot", 2] }, glaeserne: { eigen: ["hut_gluehkappe"], knoepfe: 170, trank: ["kompott_gross", 1] },
  korkenA: { eigen: ["schmuck_korken_a"], knoepfe: 80 }, korkenB: { eigen: ["schmuck_korken_b"], knoepfe: 80, trank: ["kompott_gross", 1] }, kellerassel: { eigen: ["schuhe_assel"], knoepfe: 180, trank: ["kompott_gross", 2] }, vorrat: { eigen: ["gewand_vorrat"], knoepfe: 300, trank: ["mondtinktur", 1] },
};

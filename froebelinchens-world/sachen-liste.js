// Alle Gegenstände, Läden und Beutelisten als Daten. Eingebunden und weitergereicht von sachen.js.
//
// werte: leben = Lebenspunkte, schaden = Punkte je Waffenschlag, heil/tempo/krit = Anteile (.05 = 5 %).
// Sie entstehen aus Platz, Güte, Stufe und Richtung (PROFIL), damit volle Ausrüstung nie mehr als 25 % bringt.
//
// FORMEN (bild.form), gezeichnet in held.js (an der Figur) und symbole.js (in Tasche und Laden):
//   waffe giraffe: pinsel, pinsel-breit, pinsel-rund · leo: deckel, deckel-buckel, deckel-zacken · hase: moehre, moehre-krumm, moehre-lang
//          aus Überberg: pinsel-laub, pinsel-bluete, pinsel-etikett · deckel-laub, deckel-seerose, deckel-schraub · moehre-laub, moehre-tropen, moehre-glas
//   hut:     zipfel, strohhut, topf, kranz, krempe, kapuze, krone, helm, etikett, heuhut, glasschirm, lampion, blattkrone
//   gewand:  kittel, weste, mantel, panzer, blattkleid, deckelpanzer, schuerze
//   schuhe:  pantoffel, stiefel, sandale            (nur Symbol)
//   schmuck: kette, ring, brosche, amulett          (nur Symbol)
//   umhang:  glatt, saum, flicken, sterne, federn, tafel, streifen   (Muster auf demselben Stoff)
//   trank:   flasche, kolben, brot, topf-honig, schale, kuchen, tee
//   stoff:   blume, fisch, fisch-lang, fisch-rund, tuete, kram-flocke, kram-feder, kram-schleim, kram-schale, kram-stachel, kram-zahn, kram-staub, kram-schraube
//   quest:   beere, knopf, brief, perle, zettel, salat, honig, stoffbahn, mehl, schluesselteil, schluessel, buch, splitter, liste, apfel, waermflasche, einmachglas
// farbe ist die Hauptfarbe, farbe2 die Zierfarbe. Ab Güte 2 schimmert das Teil.

import { dazu, LAEDEN2, BEUTE2 } from "./sachen2.js";
import { ZWEI } from "./gebiet.js";
export const GUETE = [
  { name: "Schlicht", farbe: "#6fa8d6" }, { name: "Satt", farbe: "#45a866" },
  { name: "Leuchtend", farbe: "#f09a2a" }, { name: "Schillernd", farbe: "#b862ea" },
];
export const PLAETZE_AN = ["waffe", "hut", "gewand", "schuhe", "schmuck", "umhang"];
export const HELDEN_IDS = ["giraffe", "leo", "hase"];
export const grundLeben = (l) => 80 + 20 * l;
export const grundSchlag = (l) => 6 + 2 * l;

// Anteile bei Güte Schillernd. Richtung: k Kraft, z zäh, h heilend, c Volltreffer
const PROFIL = {
  waffe: { k: { schaden: .13 }, z: { schaden: .11, leben: .02 }, h: { schaden: .11, heil: .06 }, c: { schaden: .11, krit: .02 } },
  hut: { k: { leben: .04, schaden: .02 }, z: { leben: .06 }, h: { leben: .04, heil: .03 }, c: { leben: .04, krit: .01 } },
  gewand: { k: { leben: .09, krit: .01 }, z: { leben: .11 }, h: { leben: .09, heil: .04 }, c: { leben: .08, krit: .02 } },
  schuhe: { k: { leben: .02, tempo: .06 }, z: { leben: .02, tempo: .05 }, h: { leben: .02, tempo: .05 }, c: { tempo: .08 } },
  schmuck: { k: { schaden: .06 }, z: { leben: .04, schaden: .02 }, h: { schaden: .02, heil: .08 }, c: { schaden: .03, krit: .03 } },
};
const GUETEFAKTOR = [.35, .6, .85, 1];
function rechne(platz, guete, stufe, richtung) {
  const p = PROFIL[platz]?.[richtung], w = {}; if (!p) return w;
  const f = GUETEFAKTOR[guete];
  for (const k in p) {
    const v = p[k] * f;
    w[k] = k === "leben" ? Math.max(1, Math.round(v * grundLeben(stufe))) : k === "schaden" ? Math.max(.1, Math.round(v * grundSchlag(stufe) * 10) / 10) : Math.round(v * 1000) / 1000;
  }
  return w;
}

export const DINGE = {};
/** Waffen mit einer Fassung je Held: FASSUNG.waffe_lehrzeit.leo === "deckel_suppe" */
export const FASSUNG = {};
/** Was gewöhnliche Gegner fallen lassen können */
export const FUND = [];
function teil(id, name, platz, guete, stufe, richtung, form, farbe, farbe2, witz, mehr = {}) {
  const { fund, ...rest } = mehr;
  DINGE[id] = { name, witz, platz, guete, stufe, werte: rechne(platz, guete, stufe, richtung), bild: { form, farbe, farbe2 }, preis: Math.round((6 + 4 * stufe) * [1, 2.2, 5, 10][guete]), ...rest };
  if (fund) FUND.push(id);
}
const RICHTUNG_B = { giraffe: "h", leo: "z", hase: "c" };
function waffen(gruppe, guete, stufe, richtung, je, mehr) {
  FASSUNG[gruppe] = {};
  for (const held of HELDEN_IDS) {
    const [id, name, form, farbe, farbe2, witz] = je[held];
    teil(id, name, "waffe", guete, stufe, richtung === "b" ? RICHTUNG_B[held] : "k", form, farbe, farbe2, witz, { held, ...mehr });
    FASSUNG[gruppe][held] = id;
  }
}
/** Macht aus einer Waffengruppe die Fassung für den Helden. Andere Kennungen bleiben, wie sie sind. */
export const fuer = (held, kennung) => FASSUNG[kennung]?.[held] || kennung;

// ---------- Waffen (27) ----------
waffen("waffe_start", 0, 1, "k", {
  giraffe: ["pinsel_start", "Borstenrest", "pinsel", "#c98a4a", "#5fb0d8", "Acht Borsten. Zwei davon wollen kündigen."],
  leo: ["deckel_start", "Verbeulter Deckel", "deckel", "#6fa8c8", "#e0703f", "Der Topf dazu hat sich nie gemeldet."],
  hase: ["moehre_start", "Zwei Eintopfmöhren", "moehre", "#f0964a", "#6fae4e", "Eigentlich schon verplant, für Donnerstag."],
});
waffen("waffe_lehrzeit", 1, 1, "k", {
  giraffe: ["pinsel_dachs", "Dachshaarpinsel", "pinsel", "#d8803a", "#e8443f", "Der Dachs hat zugestimmt. Schriftlich."],
  leo: ["deckel_suppe", "Suppendeckel", "deckel", "#e8b84a", "#d8433f", "Hat vierzig Jahre Erbsensuppe zurückgehalten."],
  hase: ["moehre_knack", "Knackmöhren", "moehre", "#ff8a2c", "#4fae3f", "Frisch, laut und leicht beleidigt."],
});
waffen("waffe_flusen_a", 2, 3, "k", {
  giraffe: ["pinsel_flusen", "Flusenfeger", "pinsel-breit", "#a0522d", "#ffc83c", "Kehrt vor jeder Tür, auch vor fremden."],
  leo: ["deckel_flusen", "Flusenklopfer", "deckel-buckel", "#f0a830", "#8a3f22", "Klopft an. Wartet aber nicht auf Antwort."],
  hase: ["moehre_flusen", "Ackerblitze", "moehre-lang", "#ff6a1f", "#3f9a3f", "Wachsen schneller, als man Ernte sagen kann."],
});
waffen("waffe_flusen_b", 2, 3, "b", {
  giraffe: ["pinsel_reisig", "Reisigquast", "pinsel-rund", "#b8783a", "#ffd23f", "Riecht nach Tee und guten Absichten."],
  leo: ["deckel_scheune", "Scheunentorbeschlag", "deckel", "#2f62a8", "#ffe0a0", "Drei Kilo, keine Widerrede."],
  hase: ["moehre_wild", "Wilde Möhren", "moehre-krumm", "#ffa030", "#6fc04a", "Vom Markt abgelehnt. Seitdem nachtragend."],
});
waffen("waffe_steg", 1, 5, "k", {
  giraffe: ["pinsel_steg", "Bootslackpinsel", "pinsel-breit", "#1f8fb0", "#fff0d0", "Wasserfest. Der Vorbesitzer war es nicht."],
  leo: ["deckel_steg", "Bullaugendeckel", "deckel-buckel", "#d8963a", "#5fd0e0", "Man sieht nicht durch. Man kommt auch nicht durch."],
  hase: ["moehre_steg", "Salzmöhren", "moehre", "#ff8450", "#30b0a0", "In Seewasser gereift. Schmeckt man leider."],
}, { fund: 1 });
waffen("waffe_distel_a", 2, 7, "k", {
  giraffe: ["pinsel_distel", "Distelborste", "pinsel", "#7a3fae", "#f05cb8", "Kitzelt nur, wenn sie dich mag."],
  leo: ["deckel_distel", "Stachelhaube", "deckel-zacken", "#8a50c8", "#d0e84a", "Zum Kochen ungeeignet, sonst sehr überzeugend."],
  hase: ["moehre_distel", "Purpurmöhren", "moehre-lang", "#b03fb0", "#80c84a", "Die Urform. Orange kam erst mit der Mode."],
});
waffen("waffe_distel_b", 2, 7, "b", {
  giraffe: ["pinsel_honig", "Honigquast", "pinsel-rund", "#f0a020", "#9058d0", "Zieht Fäden, Bienen und Wunden zusammen."],
  leo: ["deckel_honig", "Bienenkorbdeckel", "deckel-buckel", "#f0b030", "#7f4020", "Summt noch leise. Lieber nicht nachsehen."],
  hase: ["moehre_honig", "Honigmöhren", "moehre-krumm", "#ff9a18", "#d8c030", "Glasiert. Wer getroffen wird, klebt."],
});
waffen("waffe_nacht", 2, 8, "k", {
  giraffe: ["pinsel_nacht", "Glimmpinsel", "pinsel-rund", "#3048a0", "#7fffc8", "Leuchtet im Dunkeln. Ferdi nennt es Zubehör."],
  leo: ["deckel_nacht", "Mondschüssel", "deckel", "#ffeeb0", "#5868d0", "Ferdi schwört, der Mond vermisst nichts."],
  hase: ["moehre_nacht", "Laternenmöhren", "moehre", "#ffb030", "#208a70", "Gut für die Augen, vor allem für fremde."],
}, { fund: 1 });
waffen("waffe_wunsch", 3, 10, "k", {
  giraffe: ["pinsel_wunsch", "Wunschpinsel", "pinsel", "#fff0d0", "#ff4f9e", "Malt alle Farben. Auch die, die sich zieren."],
  leo: ["deckel_wunsch", "Festtafeldeckel", "deckel-zacken", "#ffd040", "#30a8f0", "Für zwölf Gäste gedacht. Hält auch einen Müller aus."],
  hase: ["moehre_wunsch", "Wunschmöhren", "moehre-lang", "#ff60b8", "#40e8a8", "Jede Scheibe schmeckt anders. Keine nach Möhre."],
});

// ---------- Hüte (13) ----------
teil("hut_papier", "Zeitungshut", "hut", 0, 1, "z", "zipfel", "#f8ecd0", "#e0503f", "Nachrichten von gestern, Schutz von vorgestern.", { fund: 1 });
teil("hut_stroh", "Scheuchenhut", "hut", 1, 2, "z", "strohhut", "#f0c040", "#d8403a", "Die Krähen grüßen ihn mit Respekt.");
teil("hut_nudelsieb", "Nudelsieb", "hut", 0, 3, "k", "topf", "#50b0c0", "#f0d060", "Gut belüftet. Regen kommt gleichmäßig verteilt.", { fund: 1 });
teil("hut_glueckspilz", "Glückspilzhut", "hut", 2, 2, "h", "helm", "#f03838", "#fff4e0", "Punkte inklusive. Das Glück liegt nicht bei.", { fund: 1 });
teil("hut_goldfluse", "Goldflusenmütze", "hut", 2, 3, "c", "kapuze", "#ffc820", "#fff4a8", "Fusselt. Aber in Gold.");
teil("hut_suedwester", "Südwester", "hut", 1, 4, "z", "krempe", "#ffd030", "#2878a8", "Hält Regen ab und gut gemeinten Rat.", { fund: 1 });
teil("hut_kapitaen", "Zweitbeste Kapitänsmütze", "hut", 2, 5, "h", "krempe", "#2050a0", "#ffd870", "Die beste trägt Mimi. Immer. Auch nachts.");
teil("hut_distel", "Distelkranz", "hut", 2, 6, "h", "kranz", "#c048c8", "#70c050", "Setzt sich von selbst fest. Abnehmen ist Verhandlungssache.");
teil("hut_imker", "Imkerhaube", "hut", 1, 6, "z", "strohhut", "#ffe490", "#a05a28", "Hinein kommt keine Biene. Hinaus leider auch nicht.", { fund: 1 });
teil("hut_pilz", "Pilzkappe", "hut", 1, 8, "h", "helm", "#10a098", "#c8fff0", "Wächst mit. Bitte trocken lagern.", { fund: 1 });
teil("hut_waechter", "Mühlenwächterhelm", "hut", 1, 9, "k", "helm", "#8048b8", "#f0b848", "Innen steht: Eigentum der Mühle, bitte zurück.", { fund: 1 });
teil("hut_nachthimmel", "Nachthimmelkapuze", "hut", 2, 8, "c", "kapuze", "#2c2f90", "#ffe880", "Drei Sterne fehlen. Sie sind auf Wanderschaft.", { fund: 1 });
teil("hut_wundermehl", "Krone aus Mühlrad", "hut", 3, 9, "k", "krone", "#ffd850", "#b850f0", "Staubt Funkenmehl. Dreht sich nur, wenn du nickst.");

// ---------- Gewänder (14) ----------
teil("gewand_flicken", "Kittel mit allen Knöpfen", "gewand", 0, 2, "z", "kittel", "#5f98d0", "#f0b040", "Einer davon hält nichts. Welcher, bleibt spannend.");
teil("gewand_sack", "Kartoffelsack, tailliert", "gewand", 0, 1, "k", "kittel", "#d0a058", "#c85a3a", "Größe: fünfundzwanzig Kilo.", { fund: 1 });
teil("gewand_weste", "Sonntagsweste", "gewand", 1, 3, "z", "weste", "#38a058", "#ffd050", "Darf montags nicht getragen werden. Tut sie trotzdem.", { fund: 1 });
teil("gewand_joppe", "Klamme Joppe", "gewand", 0, 4, "z", "mantel", "#50a8b8", "#d8f0e8", "Trocknet seit einem Jahr. Sie macht Fortschritte.", { fund: 1 });
teil("gewand_muschel", "Muschelweste", "gewand", 2, 5, "c", "weste", "#d83040", "#ffd458", "Vom Seeräuber a. D. Er räubert nur noch Kuchen.");
teil("gewand_perlmutt", "Perlmuttpanzer", "gewand", 2, 5, "z", "panzer", "#e8f0ff", "#ff98d0", "Klappert beim Gehen. Schleichen kannst du vergessen.");
teil("gewand_lagune", "Lagunenkleid", "gewand", 2, 5, "h", "kittel", "#28b8c8", "#fff0c0", "Trägt sich wie ein Bad, nur mit Taschen.");
teil("gewand_konfetti", "Konfettikittel", "gewand", 2, 6, "c", "kittel", "#ff5898", "#50e0e0", "Einmal schütteln, drei Tage fegen.", { fund: 1 });
teil("gewand_ballon", "Ballonjacke", "gewand", 1, 6, "k", "weste", "#f06838", "#ffe090", "Aus Resten genäht. Hebt bei Rückenwind leicht ab.", { fund: 1 });
teil("gewand_wind", "Windbeißermantel", "gewand", 1, 7, "c", "mantel", "#3f98e0", "#f0faff", "Hat hinten ein Loch. Der Wind hatte Hunger.", { fund: 1 });
teil("gewand_moos", "Moosmantel", "gewand", 2, 8, "h", "mantel", "#389838", "#b0ff88", "Fröbelix hat ihn gegossen, nicht genäht.");
teil("gewand_waechter", "Wächterwams", "gewand", 1, 9, "z", "panzer", "#6a48b0", "#f0b050", "Steht auch ohne Inhalt stramm.", { fund: 1 });
teil("gewand_hirsch", "Lichtungsrock", "gewand", 2, 9, "k", "weste", "#a85828", "#ffe080", "Der Hirsch hatte ihn im Geweih und wollte ihn los sein.");
teil("gewand_mueller", "Müllers Sonntagsstaat", "gewand", 3, 10, "z", "mantel", "#3060d0", "#ffd060", "Achtzehn Jahre nicht getragen. Die Einladung kam nie an.");

// ---------- Schuhe (14) ----------
teil("schuhe_filz", "Filzpantoffeln", "schuhe", 0, 1, "k", "pantoffel", "#d87848", "#70b050", "Links und rechts sind Verhandlungssache.");
teil("schuhe_stroh", "Strohtreter", "schuhe", 0, 2, "z", "sandale", "#f0c850", "#c07830", "Rascheln. Überraschungsangriffe bitte absagen.", { fund: 1 });
teil("schuhe_watt", "Wattstiefel", "schuhe", 1, 3, "k", "stiefel", "#2088a8", "#ffd048", "Von außen dicht, von innen leider auch.");
teil("schuhe_gummi", "Zwei linke Gummistiefel", "schuhe", 0, 4, "c", "stiefel", "#80c030", "#f0e050", "Man läuft im Kreis, aber trocken.", { fund: 1 });
teil("schuhe_tanz", "Tanzschuhe ohne Partner", "schuhe", 2, 4, "c", "pantoffel", "#e83868", "#ffd850", "Führen selbst. Widerstand macht es schlimmer.", { fund: 1 });
teil("schuhe_strand", "Strandsandalen", "schuhe", 1, 5, "c", "sandale", "#ff9a48", "#30b0c0", "Der Sand darin ist im Preis enthalten.", { fund: 1 });
teil("schuhe_opal", "Opalschlappen", "schuhe", 2, 5, "h", "pantoffel", "#80e8e8", "#ff98e0", "Der Molch hatte vier davon. Zwei gibt er her.");
teil("schuhe_wander", "Höhenwanderer", "schuhe", 1, 6, "z", "stiefel", "#a85c30", "#b088f0", "Kennen jeden Gipfel und reden davon.", { fund: 1 });
teil("schuhe_sturm", "Sturmsohlen", "schuhe", 2, 7, "c", "stiefel", "#3070e0", "#fff468", "Bremsen gegen Aufpreis.");
teil("schuhe_motte", "Mottenpuschen", "schuhe", 2, 8, "k", "pantoffel", "#ffa830", "#3850a0", "Leuchten bei jedem Schritt. Schnäuzchen trägt sie im Bett.");
teil("schuhe_moos", "Moosschleicher", "schuhe", 1, 8, "h", "pantoffel", "#48a848", "#d8f880", "So leise, dass man sich selbst erschreckt.", { fund: 1 });
teil("schuhe_stapfen", "Mehlstapfen", "schuhe", 1, 10, "z", "stiefel", "#fff0c8", "#a058d8", "Hinterlassen Spuren, aus denen man backen könnte.", { fund: 1 });
teil("schuhe_flug", "Mehlmottenflug", "schuhe", 3, 10, "c", "sandale", "#d8a8ff", "#ffb840", "Ziehen leicht zum Licht. Gegenlenken.");
teil("schuhe_zinnen", "Zinnensteiger", "schuhe", 1, 9, "k", "stiefel", "#d85878", "#f0c060", "Für Treppen gebaut. Bergab sind sie beleidigt.", { fund: 1 });

// ---------- Schmuck (14) ----------
teil("schmuck_buegel", "Bügelbrosche", "schmuck", 0, 2, "k", "brosche", "#e89038", "#40a8a0", "War mal ein Kleiderbügel. Hat Ambitionen.", { fund: 1 });
teil("schmuck_loeffel", "Löffelring", "schmuck", 0, 3, "z", "ring", "#88c8f0", "#f0a040", "Von einer Krähe geborgt. Sie zählt die Tage.", { fund: 1 });
teil("schmuck_perle", "Schüchterne Perlenkette", "schmuck", 1, 4, "k", "kette", "#ffe0f0", "#48b8d0", "Sechs Perlen, eine davon kichert.");
teil("schmuck_anker", "Ankerchen", "schmuck", 1, 5, "z", "amulett", "#2878c0", "#ffc848", "Hält dich fest, falls du Quatsch vorhast.", { fund: 1 });
teil("schmuck_windzahn", "Windzahnkette", "schmuck", 2, 6, "c", "kette", "#ff5848", "#40b8ff", "Pfeift leise. Meistens das falsche Lied.");
teil("schmuck_biene", "Bernstein mit Untermieter", "schmuck", 1, 7, "h", "amulett", "#ffa820", "#804810", "Drinnen sitzt eine Biene. Sie winkt.", { fund: 1 });
teil("schmuck_stachel", "Königinnenstachel", "schmuck", 2, 7, "k", "brosche", "#c040b0", "#d8f050", "Sie hat noch ein paar Hundert davon.");
teil("schmuck_pilz", "Klangpilzglöckchen", "schmuck", 1, 8, "k", "kette", "#30d0b0", "#f0ffc0", "Spielt ein Lied mit vier Tönen. Ständig.", { fund: 1 });
teil("schmuck_abendstern", "Abendstern am Band", "schmuck", 2, 8, "z", "kette", "#ffe060", "#8058e0", "Kommt pünktlich zum Abendbrot heraus.", { fund: 1 });
teil("schmuck_mond", "Mondstaubring", "schmuck", 2, 9, "h", "ring", "#d0d8ff", "#6878f8", "Nimmt zu und wieder ab. Der Finger zum Glück nicht.");
teil("schmuck_zahnrad", "Ausgeleiertes Zahnrad", "schmuck", 1, 9, "c", "amulett", "#e0983a", "#9048c0", "Fehlt jetzt irgendwo in der Mühle.", { fund: 1 });
teil("schmuck_geweih", "Sternengeweihspitze", "schmuck", 3, 9, "k", "amulett", "#ffe8b0", "#ff8838", "Wächst ihm nach. Du musst nicht traurig sein.");
teil("schmuck_sternstaub", "Glas voll Sternstaub", "schmuck", 3, 9, "h", "amulett", "#90a0ff", "#ffe870", "Nicht schütteln. Gut, einmal schütteln.");
teil("schmuck_tautropfen", "Tautropfenkette", "schmuck", 3, 9, "z", "kette", "#90f0ff", "#c088ff", "Verdunstet nie. Wir haben auch nicht gefragt, warum.");

// ---------- Umhänge (8, nur fürs Aussehen) ----------
teil("umhang_decke", "Picknickdecke", "umhang", 0, 1, "", "flicken", "#e04038", "#fff0d8", "Mit Krümeln. Sie gehören zum Muster.");
teil("umhang_hof", "Hofumhang", "umhang", 1, 3, "", "saum", "#38a848", "#ffd850", "Anke hat ihn genehmigt, gestempelt und abgeheftet.");
teil("umhang_segel", "Segel der Seerose", "umhang", 1, 5, "", "saum", "#fff4d8", "#1888c8", "Nur ein Stück. Mimi weiß genau, welches.");
teil("umhang_lavendel", "Lavendelschleppe", "umhang", 1, 6, "", "glatt", "#9860e8", "#e8c8ff", "Zieht Bienen an. Und einen Kreis durchs Zimmer.");
teil("umhang_ballon", "Ballonseide", "umhang", 2, 7, "", "flicken", "#ff6838", "#30a8f0", "Jensfant bittet darum, am Boden zu bleiben.");
teil("umhang_laterne", "Lichtermantel", "umhang", 2, 7, "", "sterne", "#2c3c98", "#ffd050", "Für alle, die nachts gesehen werden wollen.");
teil("umhang_ferdi", "Umhang ohne Quittung", "umhang", 1, 8, "", "saum", "#a02848", "#ffb040", "Die Frage nach der Herkunft kostet extra.");
teil("umhang_hellwach", "Kalles Kuscheldecke", "umhang", 3, 5, "", "sterne", "#8850f8", "#ffb0f0", "Er braucht sie nicht mehr. Er ist jetzt hellwach. Fast.");

// ---------- Tränke und Essen ----------
// wirkung: heil = Anteil vom Höchstleben sofort; schaden/tempo/schutz = Anteil für sek Sekunden
const trank = (id, name, stufe, preis, form, farbe, farbe2, wirkung, witz, guete = 0) => { DINGE[id] = { name, witz, platz: "trank", guete, stufe, werte: {}, wirkung, bild: { form, farbe, farbe2 }, preis }; };
trank("brot_hagebutte", "Hagebuttenbrot", 1, 6, "brot", "#e09848", "#e83a30", { heil: .25 }, "Paula sagt, es hilft gegen alles außer Hunger auf mehr.");
trank("lavendeltee", "Lavendeltee", 5, 12, "tee", "#b088f0", "#fff0d8", { heil: .3 }, "Beruhigt. Mitten im Kampf ein seltsames Gefühl.");
trank("honigtopf", "Honigtopf", 5, 16, "topf-honig", "#ffb020", "#a05820", { heil: .4 }, "Der Löffel steht. Er steht schon länger.");
trank("fischsuppe", "Paulas Fischsuppe", 4, 14, "schale", "#f0b850", "#3098b8", { heil: .35 }, "Alles drin, was der See nicht vermisst.");
trank("kuerbiskuchen", "Kürbiskuchen", 3, 18, "kuchen", "#ff8828", "#fff0c8", { heil: .2, schaden: .05, sek: 60 }, "Ein Stück gibt Kraft. Zwei geben Mittagsschlaf.");
trank("rottinktur", "Rottinktur", 1, 12, "flasche", "#f03038", "#ffd8b0", { heil: .4 }, "Schmeckt nach Rot. Genauer geht es nicht.");
trank("rottinktur_gross", "Doppelrote Tinktur", 5, 28, "kolben", "#d01048", "#ffc880", { heil: .6 }, "Wie Rottinktur, nur mit Nachdruck.", 1);
trank("blautinktur", "Blautinktur", 3, 22, "flasche", "#2878f0", "#b8f0ff", { schutz: .15, sek: 60 }, "Eine Minute lang prallt manches ab. Auch Kritik.", 1);
trank("veilchentinktur", "Veilchentinktur", 4, 22, "flasche", "#9848f0", "#f8c8ff", { tempo: .15, sek: 60 }, "Macht flinke Füße. Der Kopf kommt nach.", 1);
trank("goldtinktur", "Goldtinktur", 6, 30, "kolben", "#ffc020", "#fff4a0", { schaden: .1, sek: 60 }, "Eine Minute Übermut, abgefüllt.", 1);
trank("mondtinktur", "Mondtinktur", 7, 60, "kolben", "#c0d0ff", "#6068f8", { heil: .8, schutz: .15, sek: 10 }, "Nur bei Mondlicht umrühren. Oder wenn keiner guckt.", 2);

// ---------- Stoffe ----------
const stoff = (id, name, preis, form, farbe, farbe2, witz, mehr) => { DINGE[id] = { name, witz, platz: "stoff", guete: 0, stufe: 1, werte: {}, bild: { form, farbe, farbe2 }, preis, ...mehr }; };
stoff("pigment0", "Hagebuttenrot", 6, "blume", "#f03838", "#ffc0a0", "Färbt Finger, Kragen und die nächsten drei Tage.");
stoff("pigment1", "Seeblau", 8, "blume", "#2888f0", "#b0f8f8", "Riecht nach Ferne. Und ein bisschen nach Molch.");
stoff("pigment2", "Lavendellila", 10, "blume", "#9850f0", "#f0c8ff", "Die Bienen hätten es gern zurück.");
stoff("pigment3", "Glimmgrün", 12, "blume", "#20c878", "#d0ff90", "Wächst nur, wo es dunkel genug ist.");
/** Reihenfolge wie d.farbe der Pigmentblumen: Wiesen, See, Höhen, Wald */
export const PIGMENTE = ["pigment0", "pigment1", "pigment2", "pigment3"];
stoff("silberling", "Silberling", 8, "fisch", "#a8e0f8", "#50a0d8", "Dreißig davon wären verdächtig.", { fisch: 1 });
stoff("nebelkarpfen", "Nebelkarpfen", 14, "fisch-rund", "#70c8c0", "#e0fff0", "Man sieht ihn erst, wenn er schon enttäuscht ist.", { fisch: 1 });
stoff("knopfbarsch", "Knopfbarsch", 12, "fisch-rund", "#f07838", "#ffe070", "Hat vier Augen. Zwei davon zum Annähen.", { fisch: 1 });
stoff("lavendelforelle", "Lavendelforelle", 18, "fisch-lang", "#a868f0", "#f0d0ff", "Bereits vorgewürzt.", { fisch: 1 });
stoff("laternenfisch", "Laternenfisch", 24, "fisch", "#3050b0", "#ffe860", "Bringt sein eigenes Licht mit. Und zahlt den Strom.", { fisch: 1 });
stoff("schillerwels", "Schillerwels", 90, "fisch-lang", "#ff70d8", "#50f0d8", "Den gibt es nicht, sagt Pingo. Pingo sagt sonst nichts.", { fisch: 1, guete: 3 });
export const FISCHE = ["silberling", "nebelkarpfen", "knopfbarsch", "lavendelforelle", "laternenfisch", "schillerwels"];
// Kram: nur zum Verkaufen, eine Sorte je Gegnerart
const kram = (art, name, preis, form, f, f2, witz) => stoff("kram_" + art, name, preis, "kram-" + form, f, f2, witz, { kram: 1 });
kram("fluse", "Bunte Fluse", 2, "flocke", "#ff90b0", "#ffe080", "Hat schon einen Namen, wenn du zu lange wartest.");
kram("kraehe", "Verbogene Feder", 3, "feder", "#e07030", "#3888c0", "Quietscht. Federn sollten das nicht.");
kram("molch", "Glas mit Nebel", 4, "schleim", "#70e0d0", "#e8fff0", "Beim Öffnen ist es leer. Beim Schließen auch.");
kram("muschel", "Schalenscherbe", 5, "schale", "#ffa8c8", "#fff0e0", "Wer sie ans Ohr hält, hört jemanden meckern.");
kram("bock", "Sturer Stachel", 6, "stachel", "#a858d0", "#b8e048", "Steckt immer genau da, wo du hingreifst.");
kram("beisser", "Windzahn", 7, "zahn", "#58c0f8", "#ffffff", "Pfeift durch die Lücke, in der er mal saß.");
kram("motte", "Schattenstaub", 8, "staub", "#5838b0", "#d090ff", "Drei Gramm Dunkelheit. Haltbar bis Sonnenaufgang.");
kram("waechter", "Übrige Schraube", 9, "schraube", "#f0a838", "#7840b0", "Er steht auch ohne sie. Das macht ihm Sorgen.");
// Wird beim Kauf sofort geöffnet und liegt nie in der Tasche
stoff("wundertuete", "Ferdis Wundertüte", 90, "tuete", "#e04080", "#ffd850", "Inhalt garantiert vorhanden. Mehr garantiert er nicht.", { guete: 1, stufe: 7 });

// ---------- Questgegenstände (gezählt im Questlauf, hier Name, Witz und Bild; unverkäuflich, ohne Taschenplatz) ----------
const quest = (id, name, form, farbe, farbe2, witz) => { DINGE[id] = { name, witz, platz: "quest", guete: 0, stufe: 1, werte: {}, bild: { form, farbe, farbe2 }, preis: 0 }; };
quest("hagebutte", "Hagebutte", "beere", "#f03028", "#50a838", "Innen Juckpulver, außen Marmelade.");
quest("knopf", "Verlorener Knopf", "knopf", "#ffb838", "#c04838", "Er sagt, er wollte nur mal kurz weg.");
quest("brief", "Ankes Brief", "brief", "#fff0d0", "#e03838", "Drei Seiten, vier Stempel, eine Bitte.");
quest("perle", "Schüchterne Perle", "perle", "#ffd8ec", "#70c8e8", "Glänzt nur, wenn man sie vorher lobt.");
quest("logbuch", "Logbuch der Seerose", "buch", "#2068a8", "#ffd878", "Letzter Eintrag: Wetter prima, Leuchtfeuer leer.");
quest("flaschenpost", "Stück Flaschenpost", "zettel", "#ffe8b0", "#30a8a0", "Das wichtigste Wort fehlt natürlich.");
quest("salat", "Salatkopf", "salat", "#70d038", "#d8ff80", "Für Blitz ein Festmahl, für dich eine Beilage.");
quest("honig_paula", "Honig für Paula", "honig", "#ffb020", "#e03838", "Naschen verboten. Marlena hat nachgewogen.");
quest("stoffbahn", "Stoffbahn", "stoffbahn", "#ff6838", "#ffe890", "Mit Bissspuren. Der Wind hat wirklich Zähne.");
quest("funkenmehl", "Funkenmehl", "mehl", "#ffe088", "#b060f0", "Zum Backen untauglich. Paulas Kuchen schwebt noch.");
quest("schluesselteil", "Schlüsselteil", "schluesselteil", "#f0a838", "#8048c0", "Zwei weitere davon, und es passt irgendwohin.");
quest("muehlenschluessel", "Mühlenschlüssel", "schluessel", "#ffc040", "#9050e0", "Schwer, alt und knarrt, bevor er im Schloss steckt.");
quest("kalles_liste", "Kalles Liste", "liste", "#fff0d0", "#7060e0", "Vier Namen und ein Kissenabdruck.");
quest("fremder_funke", "Fremder Funke", "splitter", "#3858c0", "#80f8ff", "Nicht von hier. Er will über die Berge, und zwar bald.");

// ---------- Überberg: immer dabei, damit Sachen beim Gebietswechsel gültig bleiben ----------
dazu({ teil, waffen, trank, stoff, kram, quest });
FISCHE.push(...Object.keys(DINGE).filter((id) => DINGE[id].fisch && !FISCHE.includes(id)));

// ---------- Läden ----------
// ab: Heldenstufe · ruf: [Gegend, Rang 1-3] · nach: Quest muss fertig sein
export const LAEDEN = {
  baylin: [{ id: "hut_papier" }, { id: "gewand_sack" }, { id: "schuhe_stroh", ab: 2 }, { id: "schmuck_buegel", ab: 2 }, { id: "gewand_weste", ab: 3, ruf: ["wiesen", 1] }, { id: "hut_suedwester", ab: 4 }, { id: "waffe_steg", ab: 5 }, { id: "gewand_ballon", ab: 6 }, { id: "schuhe_wander", ab: 6 }, { id: "gewand_wind", ab: 7, ruf: ["wiesen", 2] }, { id: "gewand_waechter", ab: 9 }, { id: "hut_waechter", ab: 9, ruf: ["wiesen", 3] }, { id: "schuhe_stapfen", ab: 10 }],
  paula: [{ id: "brot_hagebutte" }, { id: "rottinktur" }, { id: "kuerbiskuchen", ab: 3, nach: 7 }, { id: "fischsuppe", ab: 4, nach: 11 }, { id: "umhang_decke" }, { id: "umhang_hof", ab: 3, ruf: ["wiesen", 1] }],
  aylin: [{ id: "rottinktur" }, { id: "pigment0", ab: 3 }, { id: "rottinktur_gross", ab: 5, ruf: ["wiesen", 2] }],
  mimi: [{ id: "umhang_segel", ab: 5, ruf: ["see", 2] }, { id: "hut_kapitaen", ab: 5, ruf: ["see", 3] }],
  pingo: [{ id: "fischsuppe", ab: 4 }, { id: "schuhe_gummi", ab: 4 }, { id: "schuhe_strand", ab: 4 }, { id: "blautinktur", ab: 4, ruf: ["see", 1] }, { id: "schmuck_anker", ab: 5, ruf: ["see", 1] }],
  marlena: [{ id: "honigtopf", ab: 5 }, { id: "lavendeltee", ab: 5 }, { id: "hut_imker", ab: 6, ruf: ["hoehen", 1] }, { id: "schmuck_biene", ab: 7, ruf: ["hoehen", 2] }, { id: "umhang_lavendel", ab: 6, ruf: ["hoehen", 2] }],
  jensfant: [{ id: "veilchentinktur", ab: 5 }, { id: "umhang_ballon", ab: 7, ruf: ["hoehen", 3] }],
  schnaeuzchen: [{ id: "schuhe_moos", ab: 8, ruf: ["wald", 1] }, { id: "hut_pilz", ab: 8, ruf: ["wald", 1] }, { id: "schmuck_pilz", ab: 8, ruf: ["wald", 2] }, { id: "hut_nachthimmel", ab: 8, ruf: ["wald", 3] }],
  ferdi: [{ id: "wundertuete" }, { id: "waffe_nacht", ab: 8 }, { id: "umhang_ferdi", ab: 7 }, { id: "goldtinktur", ab: 7 }, { id: "pigment0" }, { id: "pigment1" }, { id: "pigment2" }, { id: "pigment3" }],
};
// Mimi und Ferdi verkaufen die neuen Sachen erst in Überberg
for (const p in LAEDEN2) { if (LAEDEN[p] && !ZWEI) continue; const da = LAEDEN[p] ||= []; for (const e of LAEDEN2[p]) if (!da.some((x) => x.id === e.id)) da.push(e); }
/** Punkte, ab denen ein Rang gilt. Eine Quest gibt rund 10 Ruf bei ihrer Gegend. */
export const RUF_RAENGE = [{ name: "Fremd", ab: 0 }, { name: "Bekannt", ab: 20 }, { name: "Geschätzt", ab: 50 }, { name: "Ins Herz geschlossen", ab: 90 }];

// ---------- Beute ----------
export const BEUTE = {
  fluse: { kram: "kram_fluse" }, kraehe: { kram: "kram_kraehe" }, molch: { kram: "kram_molch" }, muschel: { kram: "kram_muschel" },
  bock: { kram: "kram_bock" }, beisser: { kram: "kram_beisser" }, motte: { kram: "kram_motte" }, waechter: { kram: "kram_waechter" },
  // Seltene und Bosse geben ihr eigenes Stück beim ersten Mal sicher, danach etwas aus dem Fundtopf
  goldfluse: { eigen: ["hut_goldfluse"], knoepfe: 30 }, opalmolch: { eigen: ["schuhe_opal"], knoepfe: 45 },
  sturmbeisser: { eigen: ["schuhe_sturm"], knoepfe: 60 }, mondmotte: { eigen: ["schmuck_mond"], knoepfe: 75 },
  flusenkoenig: { eigen: ["gewand_weste"], knoepfe: 25, trank: ["rottinktur", 2] },
  klappe: { eigen: ["gewand_lagune"], knoepfe: 40, trank: ["rottinktur", 2] },
  distelkoenigin: { eigen: ["schmuck_stachel"], knoepfe: 60, trank: ["honigtopf", 2] },
  grauhirsch: { eigen: ["gewand_hirsch"], knoepfe: 80, trank: ["rottinktur_gross", 2] },
  mahlsteinA: { eigen: ["schmuck_zahnrad"], knoepfe: 40 }, mahlsteinB: { eigen: ["schmuck_tautropfen"], knoepfe: 40, trank: ["rottinktur_gross", 1] },
  mehlmotte: { eigen: ["schuhe_flug"], knoepfe: 90, trank: ["rottinktur_gross", 2] },
  mueller: { eigen: ["gewand_mueller"], knoepfe: 150, trank: ["mondtinktur", 1] },
};
Object.assign(BEUTE, BEUTE2);

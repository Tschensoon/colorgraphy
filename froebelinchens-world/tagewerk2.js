// Tägliche Aufträge in Überberg nach dem großen Auftischen (Quest 76). Format und Auswahl wie tagewerk.js.
const a = (id, gegend, titel, art, was, n, symbol, text, x, z, r, knoepfe, rest = {}) => ({ id, gegend, titel, knoepfe, ziel: { art, was, n, symbol, text, ort: { x, z, r }, ...rest } });
const s = (wer, text) => ({ sagt: { [wer]: [{ wer, text }] } });
export const TAGEWERKE2 = [
  a("u-raschler", "laub", "Rechen auf Urlaub", "besiege", "raschler", 6, "raschler", "Befreie Laubraschler im Obstgarten", 56, 78, 28, 110),
  a("u-kleber", "laub", "Bitte nicht bekleben", "besiege", "kleber", 5, "kleber", "Befreie Etikettierer im Goldlaubtal", 58, 80, 28, 110),
  a("u-aepfel", "laub", "Kompott, sofort", "nimm", "fallapfel", 5, "apfel", "Sammle Falläpfel für Tilda", 56, 82, 30, 100),
  a("u-rot", "laub", "Rot für die Brücke", "nimm", "pigment0", 4, "pigment0", "Pflück rote Pigmentblumen", 20, 80, 50, 100, { ding: "pigment", farbe: 0 }),
  a("u-piet", "laub", "Wunschkontrolle", "sprich", "piet", 1, "person", "Frag Piet nach seinem Wunsch des Tages", 9, 106, 4, 90, s("piet", "Heute wünsch ich mir, dass du mal fragst. … Hat geklappt! Das ging aber schnell.")),
  a("u-bimmler", "alm", "Bitte leiser", "besiege", "bimmler", 6, "bimmler", "Befreie Bimmler auf der Alm", -104, 46, 30, 115),
  a("u-heuhuepfer", "alm", "Heu, bleib!", "besiege", "heuhuepfer", 5, "heuhuepfer", "Befreie Heuhüpfer auf der Alm", -140, -4, 34, 115),
  a("u-saibling", "alm", "Abendbrot um sieben", "nimm", "fisch", 3, "fisch", "Fang drei Fische, egal welche", -140, -16, 12, 120, { ding: "angelplatz" }),
  a("u-resi", "alm", "Zuhören", "sprich", "resi", 1, "person", "Hör Resi zu, bis sie Luft holt", -112, 8, 4, 90, s("resi", "Schön, dass du da bist, ich wollte dir nämlich erzählen, dass … jetzt hab ich es vergessen. Das war erholsam!")),
  a("u-ranke", "glas", "Hüte in Gefahr", "besiege", "ranke", 6, "ranke", "Befreie Schnappranken im Glashauswald", 92, 32, 32, 120),
  a("u-kroete", "glas", "Husten hilft nicht", "besiege", "kroete", 5, "kroete", "Befreie Dampfkröten", 134, 40, 34, 120),
  a("u-gruen", "glas", "Theo malt Moos an", "nimm", "pigment3", 4, "pigment3", "Pflück grüne Pigmentblumen", 110, 18, 44, 105, { ding: "pigment", farbe: 3 }),
  a("u-theo", "glas", "Guten Morgen, Theo", "sprich", "theo", 1, "person", "Wünsch Theo einen guten Morgen", 104, 10, 4, 90, s("theo", "Guten Morgen … Du bist heute die Erste oder der Erste. Ich sage dir … morgen Bescheid.")),
  a("u-krebs", "kueste", "Deckel ab", "besiege", "krebs", 6, "krebs", "Befreie Deckelkrebse am Strand", 0, -86, 40, 125),
  a("u-qualle", "kueste", "Quallen zählen", "besiege", "qualle", 5, "qualle", "Befreie Glasquallen an der Küste", 110, -80, 40, 125),
  a("u-blau", "kueste", "Farbe für die Seerose", "nimm", "pigment1", 4, "pigment1", "Pflück blaue Pigmentblumen", 0, -72, 60, 105, { ding: "pigment", farbe: 1 }),
  a("u-onda", "kueste", "Klingelstreich", "sprich", "onda", 1, "person", "Bring Onda auf andere Gedanken", 49, -80, 4, 90, s("onda", "Du hast nicht geklingelt und bist nicht weggerannt? Dann muss ich dich wohl zu Keksen einladen.")),
  a("u-selten", "laub", "Etwas Seltenes", "besiege", "selten", 1, "goldblatt", "Finde einen seltenen Gegner", 84, 116, 30, 200),
];

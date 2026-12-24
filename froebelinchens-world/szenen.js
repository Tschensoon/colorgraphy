// Kurze Szenen (nur Daten): Die Kamera zeigt ein Geschehen, höchstens 8 Sekunden, überspringbar.
// was = Stichwort für die Bildmodule. Höhen gelten über dem Boden des jeweiligen Orts.
import { boden } from "./karte.js";
import { ZWEI } from "./gebiet.js";
import { SZENEN2 } from "./szenen2.js";
const o = (x, h, z) => ({ x, y: Math.max(0, boden(x, z)) + h, z });
const sch = (kamera, blick, dauer, was, wer, text) => ({ kamera: o(...kamera), blick: o(...blick), dauer, was, ...(text ? { blase: { wer, text } } : {}) });
export const SZENEN = ZWEI ? SZENEN2 : [
  { id: "erstes-licht", wann: { quest: 4, was: "fertig" }, schnitte: [sch([2.6, 3.6, 109], [0, 1.8, 98], 3, "funke-in-quelle"), sch([6, 8, 116], [0, 3, 88], 2.5, "blumen-auf")] },
  { id: "kalle-wach", wann: { quest: 6, was: "fertig" }, schnitte: [sch([-8, 2.2, 85], [-10, 1.6, 78], 3.5, "kalle-gaehnt", "kalle", "Halt! Wer da? … Ach, du. Ich war die ganze Zeit wach. Fast die ganze.")] },
  { id: "mehlsack", wann: { quest: 10, was: "bereit" }, schnitte: [sch([-44.9, 1.5, 128.4], [-46, .9, 124.5], 3.5, "sack-glitzert"), sch([-40, 7, 140], [-46, 2, 126], 2.5, "flusen-tanzen")] },
  { id: "leuchtfeuer", wann: { quest: 18, was: "fertig" }, schnitte: [sch([-124, 4, 44], [-131, 8, 28], 3, "leuchtfeuer-an"), sch([-97.6, 2.2, 31.2], [-99.1, 1.2, 26.5], 3, "lichtkegel-seerose", "mimi", "Na also. Geht doch. Und jetzt soll noch einer sagen, ich könne nicht steuern.")] },
  { id: "ballon-steigt", wann: { quest: 23, was: "fertig" }, schnitte: [sch([110, 3, 26], [112, 5, 10], 3, "ballon-steigt"), sch([106, 2.4, 23], [108, 2, 17], 3, "jensfant-winkt", "jensfant", "Er fliegt! Ohne mich! Es ist alles genau so, wie ich es mir gewünscht habe!")] },
  { id: "muehle-entdeckt", wann: { quest: 26, was: "bereit" }, schnitte: [sch([89, 3.5, -36], [84, 9, -70], 2.5, "bach-glitzert"), sch([78, 13, -92], [72, 7, -146], 4, "muehle-dreht")] },
  { id: "hirsch-zieht", wann: { quest: 34, was: "fertig" }, schnitte: [sch([-18, 3, -132], [-22, 2.6, -146], 3.5, "hirsch-schuettelt-sterne"), sch([-30, 6, -120], [-26, 7, -157], 3, "herzbaum-funkelt")] },
  { id: "funken-heim", wann: { quest: 37, was: "fertig" }, schnitte: [sch([66, 9, -110], [70, 17, -146], 3, "funken-steigen"), sch([10, 20, 130], [0, 4, 70], 3.5, "funken-regnen-aufs-dorf")] },
  { id: "feuerwerk", wann: { quest: 39, was: "bereit" }, schnitte: [sch([1.2, 2.6, 94.6], [0, 9.5, 80], 4, "feuerwerk"), sch([-3, 2.2, 97], [0, 1.8, 90], 3.5, "mueller-staunt", "mueller", "Genau so. Genau so war er, mein Wunsch.")] },
  { id: "ueber-die-berge", wann: { quest: 39, was: "fertig" }, schnitte: [sch([0, 4, 108], [2, 14, 80], 2, "funke-fliegt-fort"), sch([30, 34, -120], [40, 40, -200], 3.5, "funke-ueber-berge", "?", "… Ist da noch wer?"), sch([-4.9, 2.2, 96.8], [-4.2, 1.5, 90], 2.5, "alle-blicken-auf", "mimi", "Also. Wer packt?")] },
];

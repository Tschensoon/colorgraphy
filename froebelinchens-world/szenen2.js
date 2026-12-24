// Kurze Szenen in Überberg (nur Daten, Format wie szenen.js): höchstens 8 Sekunden, überspringbar. Höhen gelten über dem Boden.
// Neue Stichwörter für die Bildmodule stehen in GEBIET2.md.
import { boden } from "./karte.js";
const o = (x, h, z) => ({ x, y: Math.max(0, boden(x, z)) + h, z });
const sch = (kamera, blick, dauer, was, wer, text) => ({ kamera: o(...kamera), blick: o(...blick), dauer, was, ...(text ? { blase: { wer, text } } : {}) });
export const SZENEN2 = [
  { id: "ankunft", wann: { quest: 43, was: "bereit" }, schnitte: [sch([26, 14, 150], [0, 3, 96], 3, "ballon-landet"), sch([6, 22, 40], [-6, 14, -120], 3.5, "kellertuer-leuchtet", "momo", "Da hinten! Eine Tür! Ohne Haus!")] },
  { id: "etiketten", wann: { quest: 46, was: "fertig" }, schnitte: [sch([-10, 2.4, 104], [-13, 2, 97], 3.5, "etiketten-flattern", "tilda", "Das sind alles unsere. Der da ist meiner. „Mal ausschlafen.“")] },
  { id: "glas-im-laub", wann: { quest: 50, was: "bereit" }, schnitte: [sch([-42, 2.4, 133], [-46, .8, 126], 3.5, "glas-pulst"), sch([-38, 6, 140], [-46, 2, 124], 2.5, "blaetter-tanzen")] },
  { id: "abendrot", wann: { quest: 51, was: "bereit" }, schnitte: [sch([-106, 2, 21], [-108, 1.4, 17], 2.5, "deckel-springt"), sch([-104, 5, 34], [-114, 9, -10], 4, "abendrot-steigt", "resi", "Oh.")] },
  { id: "gondel-faehrt", wann: { quest: 54, was: "bereit" }, schnitte: [sch([-92, 4, 30], [-102, 7, 16], 3, "gondel-ruckt"), sch([-108, 9, 12], [-79, 10, 35.5], 3.5, "gondel-faehrt", "resi", "Sie fährt! Mein Butterbrot kommt!")] },
  { id: "schober-sitzt", wann: { quest: 58, was: "bereit" }, schnitte: [sch([-130, 4, 78], [-138, 3, 64], 3.5, "schober-setzt-sich")] },
  { id: "bildglaeser", wann: { quest: 59, was: "bereit" }, schnitte: [sch([-116, 2.4, -34], [-120, 1.6, -46], 3.5, "bildglas-schuerze"), sch([-120, 3, -33], [-120, 2, -43], 3.5, "bildglas-gelaechter")] },
  { id: "teich-klar", wann: { quest: 65, was: "bereit" }, schnitte: [sch([130, 5, 60], [138, 1.5, 46], 3, "dampf-lichtet-sich"), sch([142, 3.6, 61], [137.6, 1.4, 47], 3, "kroeten-singen")] },
  { id: "glas-mit-namen", wann: { quest: 66, was: "bereit" }, schnitte: [sch([151, 1.9, -11], [150, 1, -17], 4, "etikett-hagebuttental")] },
  { id: "mimi-hupt", wann: { quest: 67, was: "bereit" }, schnitte: [sch([-52, 4, -65], [-69, 2.6, -98], 3.5, "seerose-zwei-hupt", "mimi", "Außen herum! Um das GANZE Gebirge!")] },
  { id: "leuchtturm-an", wann: { quest: 69, was: "bereit" }, schnitte: [sch([54, 4, -68], [46, 6.5, -94], 3, "leuchtturm-an"), sch([30, 10, -60], [-10, 16, -120], 3.5, "lichtkegel-kellertuer")] },
  { id: "glaeserne-klirrt", wann: { quest: 72, was: "bereit" }, schnitte: [sch([104, 4, -68], [112, 3, -84], 3.5, "quallen-steigen"), sch([40, 14, -60], [0, 18, -140], 3, "keller-klirrt")] },
  { id: "deckel-ab", wann: { quest: 75, was: "bereit" }, schnitte: [sch([4, 3, -150], [-6, 2, -161], 2.5, "alle-deckel-springen"), sch([40, 24, -80], [0, 24, -146], 4, "funken-steigen", "vorrat", "Lasst sie. Die wollten schon lange raus.")] },
  { id: "tafel", wann: { quest: 76, was: "bereit" }, schnitte: [sch([7, 8.5, 113], [0, 1.6, 91], 3.5, "tafel-leuchtet"), sch([3, 2.2, 95], [0, 1.2, 89], 3.5, "altes-glas-offen", "vorrat", "Ihr seid ja wirklich alle geblieben.")] },
  { id: "von-innen", wann: { quest: 76, was: "fertig" }, schnitte: [sch([-4, 3, -156], [-7, 1, -163], 3.5, "leeres-glas", "?", "… Bin gleich zurück."), sch([4, 3, 104], [0, 7, 60], 3.5, "funken-regnen", "momo", "Also. Wer packt?")] },
];

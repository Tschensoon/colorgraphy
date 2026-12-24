// Regie für die Szenen: Was tun Personen, Gegner und Bosse bei welchem Stichwort (was aus szenen.js und szenen2.js)? Nur Daten.
// alle: Haltung aller Personen in der Nähe, wer: Haltung einzelner, sonst sehen alle zu dem, der spricht, oder zum Geschehen.
// platz: { id: [x, z] } so lange steht die Person dort. truppe: [Art, x, z, Haltung] tritt nur für die Szene auf, außer das Original steht schon da.
// selbst: Haltung der eigenen Figur, ohne Angabe macht sie mit, was für alle gilt.
// Haltungen der Personen: tanzt (jeder anders), staunt, winkt, klatscht, lacht, zeigt, gaehnt. Der Truppe: tanzt, singt, steigt, schuettelt, schaut.
import { SZENEN } from "./szenen.js";
const kreis = (art, n, x, z, r, tut, von = 0, bis = Math.PI * 2) => Array.from({ length: n }, (_, i) => { const w = von + (bis - von) * (n > 1 ? i / (bis - von > 6 ? n : n - 1) : .5); return [art, x + Math.sin(w) * r, z + Math.cos(w) * r, tut]; });
const TEICH = [["kroetenmutter", 138, 46.5, "singt"], ["kroete", 134.9, 47.6, "singt"], ["kroete", 136.6, 49.6, "singt"], ["kroete", 141.2, 48.6, "singt"], ["kroete", 141.6, 45.4, "singt"]];
export const REGIE = {
  // Hagebuttental
  "funke-in-quelle": { alle: "staunt" }, "blumen-auf": { alle: "klatscht" }, "kalle-gaehnt": { wer: { kalle: "gaehnt" } },
  "sack-glitzert": { selbst: "staunt" }, "flusen-tanzen": { selbst: "tanzt", truppe: [...kreis("fluse", 5, -46, 124.6, 3, "tanzt", .5, 5.8), ["goldfluse", -43.4, 128.6, "tanzt"]] },
  "leuchtfeuer-an": { alle: "staunt" }, "ballon-steigt": { alle: "staunt", wer: { marlena: "winkt" } }, "jensfant-winkt": { alle: "winkt" },
  "hirsch-schuettelt-sterne": { alle: "staunt", truppe: [["grauhirsch", -20.6, -143.5, "schuettelt"]] }, "herzbaum-funkelt": { alle: "tanzt", truppe: [["grauhirsch", -23.8, -142, "tanzt"]] },
  "funken-steigen": { alle: "staunt" }, "funken-regnen-aufs-dorf": { alle: "klatscht" },
  feuerwerk: { alle: "tanzt" }, "mueller-staunt": { alle: "tanzt", wer: { mueller: "staunt" } }, "funke-fliegt-fort": { alle: "winkt" }, "alle-blicken-auf": { alle: "staunt" },
  // Überberg
  "ballon-landet": { alle: "winkt" }, "kellertuer-leuchtet": { wer: { momo: "zeigt" } }, "etiketten-flattern": { wer: { tilda: "zeigt" } },
  "glas-pulst": { selbst: "staunt" }, "etikett-hagebuttental": { selbst: "staunt" }, "leeres-glas": { selbst: "staunt" }, "blaetter-tanzen": { selbst: "tanzt", truppe: [...kreis("raschler", 5, -46, 124.6, 3.1, "tanzt", .5, 5.8), ["goldblatt", -43.2, 128.4, "tanzt"]] },
  "deckel-springt": { alle: "staunt" }, "abendrot-steigt": { alle: "staunt" }, "gondel-ruckt": { alle: "klatscht" }, "gondel-faehrt": { alle: "winkt" },
  "schober-setzt-sich": { alle: "klatscht", truppe: [["heuhuepfer", -134.2, 68.4, "tanzt"], ["heuhuepfer", -135.4, 64.8, "tanzt"], ["heuhuepfer", -141.4, 63.6, "tanzt"], ["heuhuepfer", -137, 71.4, "tanzt"]] },
  "bildglas-schuerze": { alle: "staunt" }, "bildglas-gelaechter": { alle: "lacht" },
  "dampf-lichtet-sich": { selbst: "staunt", truppe: TEICH.map(([a, x, z]) => [a, x, z, "schaut"]) }, "kroeten-singen": { alle: "klatscht", selbst: "tanzt", truppe: TEICH },
  "seerose-zwei-hupt": { alle: "winkt", platz: { mimi: [-58.6, -77.4] } }, "leuchtturm-an": { alle: "klatscht" },
  "quallen-steigen": { alle: "staunt", truppe: [["glaeserne", 113.4, -85, "tanzt"], ["qualle", 109, -82, "steigt"], ["qualle", 110.6, -86, "steigt"], ["qualle", 116.6, -82.6, "steigt"], ["qualle", 107.4, -78.4, "steigt"]] },
  "alle-deckel-springen": { alle: "staunt", truppe: [["vorrat", -5.2, -160, "schaut"]] },
  "tafel-leuchtet": { alle: "tanzt" }, "altes-glas-offen": { alle: "staunt", platz: { vorrat: [-.4, 86.9] } }, "funken-regnen": { alle: "tanzt", platz: { momo: [3, 92] } },
};
/** Alles zum laufenden Schnitt: { was, regie, blick, kamera, wer, sek, erster } oder null */
export function schnitt({ was, szene }) {
  if (!was) return null; const sz = SZENEN.find((s) => s.id === szene), i = sz ? sz.schnitte.findIndex((s) => s.was === was) : -1; if (i < 0) return null; const s = sz.schnitte[i];
  return { was, regie: REGIE[was] || {}, blick: s.blick, kamera: s.kamera, wer: s.blase?.wer || null, sek: s.blase ? .5 + s.blase.text.length / 17 : 0, erster: i === 0, alleSchnitte: sz.schnitte };
}

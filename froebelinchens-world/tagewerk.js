// Tägliche Aufträge nach dem Fest (Quest 39): drei am Tag an wechselnden Orten, ohne Serienzähler, Verpasstes kostet nichts.
// Fortschritt in stand.tag = { tag, liste: [{ id, n, fertig }] }. Abgegeben wird nicht, der Lohn kommt sofort.
import { ZWEI } from "./gebiet.js";
import { TAGEWERKE2 } from "./tagewerk2.js";
const a = (id, gegend, titel, art, was, n, symbol, text, x, z, r, knoepfe, rest = {}) => ({ id, gegend, titel, knoepfe, ziel: { art, was, n, symbol, text, ort: { x, z, r }, ...rest } });
const s = (wer, text) => ({ sagt: { [wer]: [{ wer, text }] } });
const TAGEWERKE1 = [
  a("t-flusen", "wiesen", "Frühjahrsputz", "besiege", "fluse", 6, "fluse", "Befreie Staubflusen auf den Wiesen", 0, 60, 50, 60),
  a("t-kraehen", "wiesen", "Chorprobe", "besiege", "kraehe", 5, "kraehe", "Befreie Rostkrähen am Kürbisfeld", 40, 124, 20, 60),
  a("t-hagebutten", "wiesen", "Brot für alle", "nimm", "hagebutte", 6, "hagebutte", "Pflück Hagebutten an den Hecken", 0, 96, 42, 55),
  a("t-knoepfe", "wiesen", "Baylin hat genießt", "nimm", "knopf", 6, "knopf", "Sammle Baylins Knöpfe wieder ein", 0, 84, 60, 60, { aus: ["fluse"] }),
  a("t-salat", "wiesen", "Schneckenfrühstück", "nimm", "salat", 5, "salat", "Sammle Salat für Fips", -26, 118, 16, 55),
  a("t-molche", "see", "Winken üben", "besiege", "molch", 5, "molch", "Befreie Nebelmolche am See", -100, 46, 36, 65),
  a("t-muscheln", "see", "Schnapp!", "besiege", "muschel", 5, "muschel", "Befreie Klappmuscheln am Strand", -100, 94, 20, 65),
  a("t-fische", "see", "Fischsuppentag", "nimm", "fisch", 3, "fisch", "Fang drei Fische, egal welche", -109, 24, 30, 70, { ding: "angelplatz" }),
  a("t-blau", "see", "Aylin braucht Blau", "nimm", "pigment1", 4, "pigment1", "Pflück blaue Pigmentblumen", -96, 40, 40, 60, { ding: "pigment", farbe: 1 }),
  a("t-boecke", "hoehen", "Böckchen, wechsel dich", "besiege", "bock", 5, "bock", "Befreie Distelböcke auf den Terrassen", 124, 58, 28, 70),
  a("t-beisser", "hoehen", "Gegenwind", "besiege", "beisser", 5, "beisser", "Befreie Windbeißer an der Felskante", 144, -30, 26, 70),
  a("t-violett", "hoehen", "Ein Strauß für Gerda", "nimm", "pigment2", 4, "pigment2", "Pflück violette Pigmentblumen", 114, 14, 40, 60, { ding: "pigment", farbe: 2 }),
  a("t-jensfant", "hoehen", "Mut zum Mitnehmen", "sprich", "jensfant", 1, "person", "Sprich Jensfant Mut zu", 108, 17, 4, 50, s("jensfant", "Du bist extra gekommen? Dann steige ich heute auf die dritte Stufe. Halt bitte den Hocker.")),
  a("t-motten", "wald", "Lesestunde", "besiege", "motte", 5, "motte", "Befreie Schattenmotten im Leuchtwald", -20, -100, 40, 75),
  a("t-waechter", "wald", "Feierabend für Wächter", "besiege", "waechter", 4, "waechter", "Befreie Mühlenwächter", 14, -112, 34, 80),
  a("t-gruen", "wald", "Fröbelix sucht ein Wort", "nimm", "pigment3", 4, "pigment3", "Pflück grüne Pigmentblumen, es reimt sich", -20, -110, 40, 65, { ding: "pigment", farbe: 3 }),
  a("t-schnaeuzchen", "wald", "Gute Nacht sagen", "sprich", "schnaeuzchen", 1, "person", "Sag Schnäuzchen Gute Nacht", -22, -105, 4, 55, s("schnaeuzchen", "Gute Nacht! … Kannst du noch bleiben, bis ich eingeschlafen bin? Es dauert nur bis morgen früh.")),
  a("t-selten", "wiesen", "Kalle hat geträumt", "besiege", "selten", 1, "goldfluse", "Finde einen seltenen Gegner", 64, 104, 30, 120),
];
export const TAGEWERKE = ZWEI ? TAGEWERKE2 : TAGEWERKE1;
export const NACH_ID = Object.fromEntries([...TAGEWERKE1, ...TAGEWERKE2].map((t) => [t.id, t]));
export const tagNummer = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
// Drei Aufträge aus drei verschiedenen Gegenden, für alle Spieler am selben Tag gleich
export function auswahl(tag) {
  let g = (tag * 48271) % 2147483647 || 1; const zufall = () => (g = (g * 16807) % 2147483647) / 2147483647, r = [], topf = TAGEWERKE.slice();
  zufall(); zufall();
  while (r.length < 3) { const [t] = topf.splice(Math.floor(zufall() * topf.length), 1); if (!r.some((x) => x.gegend === t.gegend)) r.push(t); }
  return r.map((t) => t.id);
}

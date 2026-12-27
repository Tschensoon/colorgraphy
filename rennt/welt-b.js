// Kulisse der Welten 4 Laternenfest, 5 Winterland, 6 Dschungel, 7 Riff. Formen: studio/quellen/08/welt-b.py, geteilt mit studio/quellen/20/teilen.py.
// ziel: großer Blickfang geradeaus hinter der Ecke, szene: nah am Weg, tore: hoch über dem Weg, gruppen: Bäume und Büsche rücken alle n Meter zusammen.
// dabei: Begleiter [Art, x, z, Größe, Drehung, Höhe] im Raum des Blickfangs. licht: Halbmesser des warmen Lichtflecks am Boden, lichtVor: Meter vor dem Ding.
// Eingesetzt wird jede Welt von kulisse.js, sobald ihr Paket modelle/welt<Nr>.bin da ist.
import { ausBlender } from "./blender-form.js?v=1";

export const bauB = (g) => (nah) => {
  const q = nah ? g : g.userData.fern || g, F = ausBlender(q), a = q.attributes.art;
  for (let i = 0; i < a.count; i++) if (a.getZ(i) <= .002 && a.getW(i) < -9.5) { F.d[i * 4] = 6; F.d[i * 4 + 3] = 0; }   // stoff 16 in Blender: fallendes Wasser
  return F;
};
export const FORMEN_B = {
  drache: { r: 7.6, h: 10.5, m: 5, nah: 40, licht: 9, lichtVor: 3 }, schnecke: { r: 5.4, h: 7.4, m: 3.5, nah: 40, licht: 8, lichtVor: 3 },
  marktbude: { r: 2.6, h: 4.2, m: 2, nah: 27, licht: 4.6, lichtVor: 2.2, dabei: [["igel", 2.9, 1.6, 1.25, -.4], ["gluehpilz", -3.0, .8, 1.1], ["nachtfels", 3.3, -.6, .8, .6]] },
  laternenbogen: { r: 5.6, h: 10.4, m: 5, nah: 27 }, nachtfels: { r: 1.4, h: 1.6, m: .6, nah: 20 }, eule: { r: .6, h: 2.5, m: 1.3, nah: 21 }, igel: { r: .7, h: .9, m: .4, nah: 22, licht: 1.6, lichtVor: .8 },
  eishoehle: { r: 7, h: 9.6, m: 4.4, nah: 40, wasserhoch: 1.2, dabei: [["pinguin", -2.4, 2.9, 1.35, .3, 1.55], ["pinguin", -.9, 3.6, 1.05, -.2, 1.35], ["pinguin", 2.4, 3.0, 1.45, -.4, 1.5]] },
  skihuette: { r: 4.4, h: 8.4, m: 3.6, nah: 40, licht: 5.5, lichtVor: 4.2, dabei: [["schneemann", 5.0, 3.0, 1.05, -1.5], ["schneehase", -4.0, 3.6, 1.2, .5]] },
  schlittenverleih: { r: 2.9, h: 4.6, m: 2, nah: 27, licht: 3.6, lichtVor: 1.6, dabei: [["schneehase", -3.2, 1.6, 1.15, .5], ["schneefels", -3.9, -.4, .9]] },
  eiskristalle: { r: 1.5, h: 3.1, m: 1.3, nah: 21 }, schneefels: { r: 1.6, h: 1.5, m: .6, nah: 20 }, pinguin: { r: .7, h: 1.7, m: .8, nah: 21 }, schneehase: { r: .5, h: 1.5, m: .7, nah: 22 },
  eisplatz: { r: 1.6, h: 3.1, m: 1.3, nah: 30, wasserhoch: .1, form: "eiskristalle", dabei: [["pinguin", 1.9, 1.5, 1.2, -.3], ["pinguin", -1.8, 1.7, .95, .5], ["pinguin", .3, 2.4, 1.05, 0]] },
  steinelefant: { r: 4.4, h: 7.6, m: 3.6, nah: 40, dabei: [["tukan", 5.2, 2.6, 1.25, -.5], ["farn", -4.8, 3.2, 1.5], ["moosfels", 5.6, .6, 1.2], ["frosch", -3.4, 4.4, 1.3, .4]] },
  wasserfallbruecke: { r: 7.4, h: 10.4, m: 4.6, nah: 40, dabei: [["frosch", 4.0, 4.0, 1.3, -.4], ["farn", -5.0, 3.6, 1.6], ["farn", 5.8, 3.2, 1.4], ["moosfels", -6.6, 3.4, 1.1]] },
  riesenblume: { r: 2.1, h: 5.4, m: 2.4, nah: 27, dabei: [["frosch", 1.7, 1.9, 1.15, -.3], ["farn", -1.9, .9, 1.1], ["moosfels", 1.5, -.6, .9]] },
  steinfrosch: { r: 2, h: 2.8, m: 1.2, nah: 27, dabei: [["farn", 2.4, -.6, 1.3], ["tukan", -2.4, -.4, 1.05, .4]] },
  lianenbruecke: { r: 7, h: 12.6, m: 6, nah: 24 }, moosfels: { r: 1.5, h: 1.5, m: .6, nah: 20 }, tukan: { r: .8, h: 2.9, m: 1.5, nah: 21 }, frosch: { r: .6, h: 1, m: .4, nah: 22 },
  schiff: { r: 8, h: 10, m: 4, nah: 40, dabei: [["faecher", -7.4, 3.4, 1.3], ["hirnkoralle", 7.0, 3.6, 1.3], ["korallenfels", 5.0, 4.2, 1.1]] }, korallenbogen: { r: 7, h: 9, m: 4, nah: 40, dabei: [["hirnkoralle", -4.0, 3.4, 1.2], ["korallenfels", 5.0, 3.4, 1.2]] },
  riesenmuschel: { r: 2.2, h: 2.6, m: 1, nah: 27, dabei: [["seestern", 1.6, 1.9, 1.1], ["faecher", -2.4, -.8, 1.05]] }, amphore: { r: 2.1, h: 1.9, m: .8, nah: 27, dabei: [["astkoralle", -2.0, -.6, 1.0], ["seestern", -1.0, 1.8, .9]] },
  korallenfels: { r: 1.5, h: 2.1, m: .8, nah: 22 }, schildkroete: { r: 2, h: 1, m: 0, nah: 27, schwebt: 1 }, rochen: { r: 2.8, h: 1.2, m: 0, nah: 40, schwebt: 1 },
};
export const BESATZ_B = {
  4: { gruppen: 15, ziel: [["drache", 1, 1, 1], ["schnecke", 1, 1.05, 1.05]], szene: [["marktbude", 1, 1.1, 1.1], ["pavillon", 1, .72, .72], ["marktbude", 1, 1.05, 1.05]], tore: [["laternenbogen", 1, 1, 1]],
    baum: [["nachtbaum", 4, .7, 1.1], ["laternenbaum", 4, .7, 1.05]], busch: [["gluehpilz", 5, .8, 1.5], ["nachtfels", 3, .8, 1.3], ["igel", 1.2, 1, 1.3], ["eule", 1.2, 1, 1.2]], weg: [["laterne", 1, 1, 1.1]], schwebt: [["himmelslaterne", 1, .8, 1.5]] },
  5: { gruppen: 15, ziel: [["skihuette", 1, 1.15, 1.15], ["eishoehle", 1, 1, 1]], zielSee: [["eishoehle", 1, 1, 1]], szene: [["schlittenverleih", 1, 1.05, 1.05], ["eiskristalle", 1, 1.3, 1.3]], szeneSee: [["eisplatz", 1, 1.15, 1.15]],
    baum: [["tanne", 7, .6, 1.3], ["frostbirke", 1.5, .75, 1]], busch: [["schneebusch", 3, .7, 1.2], ["schneefels", 2.5, .8, 1.3], ["eiskristalle", 1.5, .5, .8], ["schneehase", 1, 1, 1.25], ["pinguin", 1.2, .9, 1.15], ["schneemann", .7, .9, 1.1]] },
  6: { gruppen: 14, ziel: [["wasserfallbruecke", 1, 1, 1], ["steinelefant", 1, 1.1, 1.1]], szene: [["riesenblume", 1, 1.05, 1.05], ["steinfrosch", 1, 1.15, 1.15], ["riesenblume", 1, .85, .85]], tore: [["lianenbruecke", 1, 1, 1]],
    baum: [["urwald", 2.2, .7, 1.05], ["palme", 4, .7, 1.1], ["banane", 4, 1.1, 1.6]], busch: [["banane", 1.5, .5, .75], ["farn", 4, .9, 1.5], ["riesenbluete", 2, .8, 1.3], ["moosfels", 1.5, .8, 1.3], ["frosch", 1, 1, 1.3], ["tukan", 1, 1, 1.15]] },
  7: { gruppen: 14, ziel: [["schiff", 1, 1, 1], ["korallenbogen", 1, 1.05, 1.05]], szene: [["riesenmuschel", 1, 1.15, 1.15], ["amphore", 1, 1.1, 1.1], ["truhe", 1, 1.3, 1.3]], 
    baum: [["kelp", 4, .7, 1.2], ["faecher", 5, 1.3, 2.4], ["astkoralle", 3, 1.3, 2], ["roehren", 2, 1.4, 2.2], ["korallenfels", 3, 1.3, 2.2]], busch: [["astkoralle", 3, .6, 1.1], ["roehren", 3, .6, 1.1], ["hirnkoralle", 3, .6, 1.1], ["korallenfels", 3, .7, 1.1], ["seestern", 1.5, .7, 1.1]], schwebt: [["schildkroete", 1, .9, 1.2], ["rochen", 1, 1, 1.4]] },
};

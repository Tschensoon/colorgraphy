// Kulisse der Welten 0 Kita-Garten, 1 Bauernhof, 2 Am See, 3 Herbstwald. Formen: studio/quellen/07/, geteilt mit studio/quellen/20/teilen.py.
// Eingesetzt wird jede Welt von kulisse.js, sobald ihr Paket modelle/welt<Nr>.bin da ist.
import { BESATZ } from "./welt-formen.js?v=1";

const t = (...h) => h.map((x) => [0, 2, 4].map((i) => parseInt(x.substr(i, 2), 16) / 255));
const GRUEN = t("86CE4E", "6FBE55", "A2D957"), SATT = t("6FB545", "8CC44C"), SEE = t("7FC97A", "9AD673", "62B886"), HERBST = t("F0703A", "FFA03A", "E4503E", "FFC548", "D9583A");
// r Halbmesser, h Höhe, m Mitte, nah Abstand der feinen Form, innen Halbmesser zum Weg hin (Blickfänge)
export const FORMEN_A = {
  // Bäume
  baumrund: { r: 3.4, h: 10, m: 5.5, nah: 19, toene: t("8CD04C", "72C252", "A8DC58") }, baumschirm: { r: 3.8, h: 8, m: 4.8, nah: 19, toene: t("FF9DB2", "FFB3C2", "FF8AA4", "FFD0D6") },
  baumflamme: { r: 1.6, h: 11, m: 5.5, nah: 19, toene: t("86B844", "6FAE4C", "9CC650") }, baumobst: { r: 3.4, h: 8, m: 4.6, nah: 19, toene: t("86C048", "A0CC4C", "72B44E") },
  baumweide: { r: 3.4, h: 8.5, m: 4.8, nah: 19, toene: t("9ADB74", "82CC82", "B4E070") }, baumbirke: { r: 2.4, h: 10.5, m: 5.8, nah: 19, toene: SEE }, baumgold: { r: 2.4, h: 10.5, m: 5.8, nah: 19, aus: "baumbirke", toene: t("FFCB45", "FFB43A", "F6DC5C") },
  baumahorn: { r: 4, h: 9.5, m: 5.6, nah: 19, toene: HERBST },
  // Gruppen am Weg
  beet: { r: 1.5, h: 1.7, m: .7, nah: 15, toene: GRUEN }, tulpenbeet: { r: 1.2, h: 1.4, m: .5, nah: 15, toene: GRUEN }, stiftzaun: { r: 2, h: 1.6, m: .6, nah: 16, laengs: 1 },
  sonnenblume: { r: 1.2, h: 3.2, m: 1.5, nah: 16 }, holzzaun: { r: 2.3, h: 1.5, m: .6, nah: 16, laengs: 1 }, heu: { r: 1.6, h: 2.4, m: 1.1, nah: 16 }, karren: { r: 1.6, h: 1.8, m: .8, nah: 16 },
  schilfe: { r: 1.2, h: 2.6, m: 1.1, nah: 15, toene: t("8CC85E", "A6D468", "76BC74") }, strandgut: { r: 1.2, h: 1.3, m: .5, nah: 16 }, findling: { r: 1.5, h: 1.4, m: .5, nah: 16 },
  pilze: { r: 1.2, h: 1.7, m: .6, nah: 15, toene: SATT }, ernte: { r: 1.3, h: 1.4, m: .5, nah: 16, toene: HERBST }, herbstbeet: { r: 1.5, h: 1.7, m: .7, nah: 15, aus: "beet", toene: HERBST },
  // Tiere
  kuh2: { r: 1.6, h: 2.6, m: 1.2, nah: 24 }, schaf: { r: 1.1, h: 1.8, m: .9, nah: 22 }, reh: { r: 1.2, h: 3, m: 1.4, nah: 22 }, enten: { r: 1.2, h: 1.3, m: .5, nah: 20 }, vogelbunt: { r: 1, h: 3, m: 1, nah: 22 }, vogelsee: { r: 1, h: 3, m: 1, nah: 22 },
  // Blickfänge geradeaus
  klotzburg: { r: 5, h: 12.5, m: 6, nah: 32, toene: GRUEN }, kitahaus: { r: 4.6, h: 8.5, m: 4, nah: 32, toene: GRUEN }, scheune2: { r: 5.4, h: 10, m: 4.5, nah: 32 }, windmuehle: { r: 4.6, h: 13, m: 6.5, nah: 32 },
  leuchtturm: { r: 4.4, h: 12.5, m: 6, nah: 32 }, eisbude: { r: 4, h: 9.8, m: 4.6, nah: 32 }, fischerhuette: { r: 4.6, h: 9, m: 3.5, nah: 32, wasserhoch: 2 }, baumhaus: { r: 5.8, h: 13.5, m: 7, nah: 19, nah: 34, toene: HERBST }, pilzhaus: { r: 5, h: 10, m: 4.8, nah: 32 },
  // Szenen am Weg
  sandkasten: { r: 2.1, h: 4.2, m: 2, nah: 24, innen: 2 }, giesskanne: { r: 2.2, h: 4, m: 2, nah: 24, innen: 2.2, toene: GRUEN }, heukarren: { r: 2.4, h: 4.6, m: 2, nah: 24, innen: 2.6 }, traktor: { r: 2.4, h: 3.2, m: 1.5, nah: 24, innen: 2.1 },
  bootsstrand: { r: 2.4, h: 3.2, m: 1.3, nah: 24, innen: 2.6 }, hochsitz: { r: 1.8, h: 6.2, m: 3, nah: 24, innen: 1.9 }, laternenstamm: { r: 2.6, h: 3.6, m: 1.5, nah: 24, innen: 2.8 }, kuerbiswagen: { r: 2.4, h: 3.6, m: 1.6, nah: 24, innen: 2.3 },
  // Tore, Unterkante über 7,2 m
  blumenbogen: { r: 6.5, h: 9.5, m: 4.8, nah: 28, toene: GRUEN }, hofbogen: { r: 7, h: 10, m: 4.8, nah: 28 }, seebogen: { r: 7, h: 9.5, m: 4.5, nah: 28 }, astbogen: { r: 7.5, h: 11.5, m: 5.5, nah: 28, toene: HERBST },
};

const e = (n, w, a = 1, b = a) => [n, w, a, b];
export const BESATZ_A = {
  0: { dichte: .66, fernBusch: 46, baum: [e("baumschirm", 5, .8, 1.2), e("baumrund", 5, .75, 1.15)], busch: [e("beet", 5, .9, 1.35), e("tulpenbeet", 4, 1, 1.4), e("stiftzaun", 3), e("vogelbunt", 2, 1.1, 1.3)],
    ziel: [e("klotzburg", 1), e("kitahaus", 1, 1.3)], szene: [e("sandkasten", 1), e("giesskanne", 1, .95)], tore: [e("blumenbogen", 1)] },
  1: { dichte: .66, fernBusch: 46, baum: [e("baumobst", 5, .8, 1.15), e("baumflamme", 3, .8, 1.15), e("kuh2", 3, 1.2, 1.4), e("schaf", 2, 1.2, 1.4)], busch: [e("sonnenblume", 4, .95, 1.25), e("holzzaun", 4), e("heu", 2, .8, 1), e("karren", 2), e("vogelbunt", 1.5, 1.1, 1.3), e("schaf", 1.5, 1.1, 1.3)],
    ziel: [e("scheune2", 1, 1.05), e("windmuehle", 1)], szene: [e("heukarren", 1), e("traktor", 1, 1.05)], tore: [e("hofbogen", 1)] },
  2: { dichte: .66, fernBusch: 46, baum: [e("baumweide", 5, .85, 1.2), e("baumbirke", 4, .8, 1.1)], busch: [e("schilfe", 5, .9, 1.3), e("strandgut", 2.5, 1, 1.2), e("findling", 2, .8, 1.2), e("enten", 1.6, 1.2, 1.4), e("vogelsee", 1.5, 1.2, 1.4)], wasser: BESATZ[2].wasser,
    ziel: [e("leuchtturm", 1), e("eisbude", 1, 1.05)], zielSee: [e("fischerhuette", 1, 1.15)], szene: [e("bootsstrand", 1), e("hochsitz", 1)], szeneSee: [e("hochsitz", 1), e("bootsstrand", 1)], tore: [e("seebogen", 1)] },
  3: { dichte: .66, fernBusch: 46, baum: [e("baumahorn", 6, .8, 1.2), e("baumgold", 4, .8, 1.1), e("reh", 1.5, 1.2, 1.4)], busch: [e("pilze", 4, 1, 1.4), e("ernte", 4, 1, 1.3), e("herbstbeet", 3, .9, 1.2), e("reh", 1.2, 1.1, 1.2), e("vogelbunt", 1.2, 1.1, 1.3)],
    ziel: [e("baumhaus", 1), e("pilzhaus", 1)], szene: [e("laternenstamm", 1), e("kuerbiswagen", 1)], tore: [e("astbogen", 1)] },
};

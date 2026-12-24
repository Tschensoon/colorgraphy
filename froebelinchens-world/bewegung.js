// Bewegungen aller Zweibeiner (figur-giraffe.js, figur-freunde.js): Haltungen als Kanäle, weich überblendet, Füße stehen fest auf dem Boden.
//
//   bewege(G, art, t, dt, staerke, opt)      jedes Bild einmal je Figur
//     G        Figur aus froebelinchen() oder freund()
//     art      siehe ARTEN; Kampf: schlag, klecks, gelb, welle, bogen, deckel, panzer, stampfer, fels, moehre, haken, wirbel, recht
//     t        Sekunden seit Beginn dieser Bewegung (bei Endlosbewegungen eine laufende Uhr)
//     staerke  bei gehen/rennen/reiten das Tempo in m/s (Schritte passen dann genau zum Weg), sonst 0..1 wie kräftig
//     opt      { dauer: Sekunden einer einmaligen Bewegung, tempo: m/s (Beine laufen, Oberkörper macht art), hoch: Sitzhöhe in m,
//                halt: "stab"|"deckel"|"moehren" (sonst G.halt), nr: Schlagvariante, phase: beim Angeln "wurf"|"warten"|"biss"|"einholen",
//                haltung: "hueften"|"verschraenkt"|"hinten"|"zettel" (Arme im Stehen und Reden), steht: schlafen im Stehen,
//                blick: Kopfdrehung in rad (wie rotation.y, + = gegen den Uhrzeigersinn), zusatz: { Kanal: Wert } wird dazugezählt }
//   stoss(G, kraft)     kurzer Ruck durch den ganzen Körper (getroffen), läuft über jede Bewegung
//   DAUER[art]          übliche Dauer der einmaligen Bewegungen in Sekunden, TREFFER_BEI: Anteil der Dauer, bei dem der Schlag sitzt
// Aufleuchten (eigen.uBlitz) bleibt Sache des Aufrufers. G.gruppe wird nie angefasst.
import { T, klemme } from "./kern.js";
const { sin, cos, abs, min, max, sqrt, exp, PI, atan2, acos, asin } = Math;

// ---------- Kanäle ----------
// y z x: Körper hoch/vor/seit (m). nick: vorbeugen, dreh: Seite R nach vorn drehen, neig: zur Seite R kippen. kn kd kz: Kopf nicken/drehen/schief.
// r* Arm R, l* Arm L (R liegt bei x < 0): a vor-hoch, o nach außen, i eindrehen, e Ellbogen beugen, k Unterarm nach innen.
// w* Waffe R, v* Waffe L, im Körperraum: p nach vorn gekippt (0 = steht senkrecht), o nach außen, y gedreht.
// R* L* Fuß: u vor, h hoch, s nach außen. loc: 1 = Füße hängen am Körper statt am Boden. sx sy Schwanz, oh Ohren hoch, lid 0 offen 1 zu -1 weit, froh, sq strecken, zo Zopf
const NAMEN = "y z x nick dreh neig kn kd kz ra ro ri re rk la lo li le lk wp wo wy vp vo vy Ru Rh Rs Lu Lh Ls loc sx sy oh lid froh sq zo".split(" ");
export const KANAL = Object.fromEntries(NAMEN.map((n, i) => [n, i])); const N = NAMEN.length, K = KANAL;
export const TREFFER_BEI = .42;
export const DAUER = {
  schlag: .8, klecks: .75, gelb: 1.1, welle: 1, bogen: 1.5, deckel: .8, panzer: .9, stampfer: 1.1, fels: 1.3, moehre: .65, haken: .7, wirbel: 1.1, recht: 1, sternregen: 1.2, gong: 1.1, doppelsprung: 1,
  erschrecken: .9, treffer: .45, umfallen: 1.6, aufstehen: 1.5, schuetteln: .9,
};
// Überblendzeit beim Wechsel hinein
const WEICH = { sternregen: .08, gong: .08, doppelsprung: .06, rutschen: .2, schlag: .07, klecks: .08, moehre: .06, haken: .05, wirbel: .07, deckel: .07, stampfer: .09, treffer: .05, erschrecken: .06, umfallen: .12, sitzen: .4, schlafen: .7, liegen: .7, aufstehen: .2, rennen: .16, gehen: .18, tanzen: .3, klatschen: .3, staunen: .25, lachen: .3, zuhoeren: .35, winken: .25, stehen: .24, reiten: .25, angeln: .3 };

// ---------- Schlüsselbilder: [Zeitanteil, {Kanal: Wert}, Verlauf], fehlende Kanäle bleiben in der Ruhehaltung ----------
// Verlauf bis zu diesem Bild: 0 weich, 1 beschleunigt (Schlag), 2 abgebremst
const BENOMMEN = { y: -.32, z: -.12, nick: .12, ra: .75, ro: .1, re: .1, la: .75, lo: .1, le: .1, wp: 1.55, wo: .5, vp: 1.4, vo: .4, kn: .1, lid: .45, oh: -.7, Ru: .3, Rh: .04, Lu: .34, Lh: .04, Rs: .08, Ls: .08, sx: .3 };
const BILDER = {
  // Fröbelinchen, Funkenstab
  stab0: [[0, {}], [.27, { ra: 2.75, ro: .1, re: .55, wp: -.75, wo: .25, la: 1.2, lo: -.1, le: .5, dreh: -.38, nick: -.12, z: -.05, kd: .3, kn: -.1, Ru: -.1, Lu: .1, sq: .05, oh: .3 }, 2], [.42, { ra: 1.55, ro: -.35, re: .1, wp: 1.35, la: -.4, lo: .5, le: .5, dreh: .42, nick: .26, z: .14, y: -.05, kd: -.3, kn: -.1, Ru: -.12, Lu: .24, sq: -.03 }, 1], [.62, { ra: 1.05, ro: -.4, re: .1, wp: 1.75, la: -.5, lo: .5, le: .5, dreh: .5, nick: .22, z: .13, y: -.05, kd: -.35, Ru: -.12, Lu: .24 }, 2], [1, {}]],
  stab1: [[0, {}], [.27, { ra: .9, ro: 1.35, re: .5, wp: .2, wo: 1.25, la: .9, lo: .1, le: 1, dreh: -.75, z: -.03, nick: .05, kd: .6, Ru: -.14, Lu: .1, oh: .3 }, 2], [.42, { ra: 1.45, ro: -.3, re: .15, wp: 1.45, wo: .1, la: -.2, lo: .8, le: .4, dreh: .3, nick: .16, z: .12, y: -.04, kd: -.2, Ru: -.14, Lu: .2 }, 1], [.6, { ra: 1.3, ro: -1.05, re: .35, wp: 1.1, wo: -1.1, la: -.3, lo: .9, le: .4, dreh: .85, nick: .12, z: .1, kd: -.7, Ru: -.14, Lu: .2 }, 2], [1, {}]],
  klecks: [[0, {}], [.3, { ra: 2.2, ro: .75, re: 1.1, wp: -1.15, wo: .35, la: 1.5, lo: -.35, le: .1, dreh: -.6, nick: -.16, z: -.08, y: -.03, kd: .5, Ru: -.16, Lu: .08, lid: -.6, oh: .4 }, 2], [.42, { ra: 1.75, ro: -.35, re: 0, wp: 1.5, la: -.7, lo: .6, le: .3, dreh: .45, nick: .3, z: .18, y: -.05, kd: -.35, kn: -.15, Ru: -.2, Lu: .26, Rh: .03 }, 1], [.66, { ra: 1.6, ro: -.4, re: 0, wp: 1.65, la: -.8, lo: .7, le: .3, dreh: .5, nick: .26, z: .17, y: -.04, kd: -.4, kn: -.1, Ru: -.2, Lu: .26, Rh: .04, froh: .6 }, 2], [1, {}]],
  gelb: [[0, {}], [.3, { ra: 1.25, ro: -.6, re: 1.1, wp: .1, la: 1.3, lo: -.65, le: 1.3, nick: .2, y: -.09, kn: .35, lid: .7, froh: .6, oh: -.2 }], [.5, { ra: 2.85, ro: .1, re: .1, wp: -.05, wo: .1, la: 2.7, lo: .35, le: .1, nick: -.16, y: .02, kn: -.4, lid: .6, froh: .9, sq: .07, oh: .5 }, 2], [.8, { ra: 2.3, ro: .75, re: .15, wp: -.1, wo: .5, la: 2, lo: 1.1, le: .1, nick: -.1, kn: -.3, froh: 1, sq: .03, oh: .4 }], [1, {}]],
  welle: [[0, {}], [.3, { ra: 1.1, ro: 1.5, re: .3, wp: .3, wo: 1.3, la: .6, lo: 1.3, le: .4, dreh: -.95, y: -.08, nick: .1, kd: .75, Ru: -.12, Lu: .08, Rs: .06, Ls: .06 }, 2], [.55, { ra: 1.35, ro: -.1, re: .05, wp: 1.75, la: 1.3, lo: .5, le: .1, dreh: .3, y: -.13, nick: .26, z: .06, kd: -.15, Ru: -.14, Lu: .16, Rs: .06, Ls: .06 }], [.75, { ra: 1.3, ro: -.9, re: .1, wp: 1.6, wo: -1, la: 1, lo: 1.2, le: .1, dreh: .95, y: -.1, nick: .2, z: .05, kd: -.7, Ru: -.14, Lu: .16, Rs: .06, Ls: .06 }, 2], [1, {}]],
  bogen: [[0, {}], [.2, { ra: 1.1, ro: -.4, re: 1.2, wp: .1, la: 1.1, lo: -.4, le: 1.2, y: -.15, nick: .25, kn: .3, lid: .6 }], [.42, { ra: 2.95, ro: 0, re: 0, wp: 0, la: 2.4, lo: .9, le: 0, y: .34, nick: -.12, kn: -.35, froh: 1, loc: 1, Ru: -.1, Rh: .1, Lu: .08, Lh: .16, sq: .08, oh: .6, dreh: 3.14 }, 2], [.6, { ra: 2.9, ro: .2, re: 0, wp: 0, wo: .15, la: 2, lo: 1.2, le: 0, y: .22, nick: -.1, kn: -.3, froh: 1, loc: 1, Ru: -.06, Rh: .06, Lu: .06, Lh: .1, sq: .04, oh: .6, dreh: 5.6 }], [.7, { ra: 2.2, ro: .9, re: .1, wp: 0, wo: .8, la: 1.6, lo: 1.5, le: .1, y: -.12, nick: .1, froh: 1, sq: -.08, dreh: 6.283, Rs: .06, Ls: .06 }, 1], [1, { dreh: 6.283 }]],
  // Tupfenregen: Stab hoch, dreimal nach vorn tupfen (je ein Klecks)
  sternregen: [[0, {}], [.26, { ra: 2.85, ro: .35, re: .35, wp: -.5, wo: .3, la: 2.3, lo: .75, le: .15, nick: -.2, y: .05, kn: -.4, dreh: -.3, Ru: -.12, Lu: .1, sq: .07, froh: .5, oh: .5 }, 2], [.42, { ra: 1.75, ro: -.2, re: .05, wp: 1.25, la: 1.6, lo: .9, le: .2, nick: .26, z: .14, y: -.07, dreh: .3, kd: -.25, kn: -.3, Ru: -.14, Lu: .24, sq: -.05, froh: .5 }, 1], [.5, { ra: 2.45, ro: .1, re: .2, wp: .2, la: 1.9, lo: .9, le: .2, nick: 0, z: .1, y: .02, dreh: .05, kn: -.35, Ru: -.14, Lu: .24, sq: .04, froh: .8 }, 2], [.58, { ra: 1.7, ro: -.5, re: .05, wp: 1.3, wo: -.4, la: 1.5, lo: 1, le: .2, nick: .24, z: .14, y: -.07, dreh: .5, kd: -.4, kn: -.25, Ru: -.14, Lu: .24, sq: -.05, froh: .8 }, 1], [.66, { ra: 2.45, ro: .3, re: .2, wp: .2, la: 1.9, lo: .9, le: .2, nick: 0, z: .1, y: .02, dreh: 0, kn: -.35, Ru: -.14, Lu: .24, sq: .04, froh: 1 }, 2], [.74, { ra: 1.7, ro: .3, re: .05, wp: 1.3, wo: .4, la: 1.5, lo: .9, le: .2, nick: .28, z: .15, y: -.09, dreh: -.1, kd: .1, kn: -.25, Ru: -.14, Lu: .24, sq: -.07, froh: 1 }, 1], [.86, { ra: 1.5, ro: .2, re: .1, wp: 1.2, la: 1, lo: .7, le: .2, nick: .2, z: .1, y: -.05, froh: 1, Ru: -.12, Lu: .2 }], [1, {}]],
  // Leo, Topfdeckel und Kelle
  // Zu Tisch!: Deckel vorhalten, mit der Kelle anschlagen, nachzittern und rufen
  gong: [[0, {}], [.27, { la: 1.5, lo: -.35, le: .35, vy: .5, ra: 1.5, ro: 1.35, re: .7, wp: .1, wo: 1, dreh: -.45, nick: -.1, y: .02, kn: -.1, kd: .3, Rs: .06, Ls: .06, sq: .05, oh: .3 }, 2], [.42, { la: 1.5, lo: -.35, le: .4, vy: .5, ra: 1.5, ro: -.5, re: .5, wp: .7, wo: -.6, dreh: .2, nick: .1, y: -.05, kn: -.1, Rs: .08, Ls: .08, sq: -.05 }, 1], [.5, { la: 1.7, lo: -.2, le: .3, vy: .4, ra: 1.5, ro: .6, re: .6, wp: .2, wo: .5, nick: -.16, kn: -.35, kz: .12, y: .02, Rs: .09, Ls: .09, sq: .07, lid: -.5, froh: 1, oh: .5 }, 2], [.6, { la: 1.6, lo: -.3, le: .3, vy: .55, ra: 1.5, ro: .8, re: .7, wp: .1, wo: .6, nick: -.16, kn: -.4, kz: -.12, Rs: .09, Ls: .09, sq: .04, lid: .3, froh: 1 }], [.7, { la: 1.7, lo: -.2, le: .3, vy: .4, ra: 1.6, ro: .9, re: .6, wp: .1, wo: .6, nick: -.14, kn: -.4, kz: .1, Rs: .09, Ls: .09, sq: .05, froh: 1 }], [1, {}]],
  kelle0: [[0, {}], [.28, { ra: 2.7, ro: .3, re: 1, wp: -1, dreh: -.45, nick: -.1, z: -.05, kd: .35, la: 1.1, lo: 0, le: 1, vy: -.3, Ru: -.12, Lu: .08 }, 2], [.42, { ra: 1.35, ro: -.35, re: .1, wp: 1.6, dreh: .35, nick: .28, z: .14, y: -.05, kd: -.25, la: .4, lo: .7, le: 1.1, vy: -1.4, Ru: -.12, Lu: .22 }, 1], [.6, { ra: .8, ro: -.35, re: .15, wp: 2, dreh: .42, nick: .24, z: .13, y: -.05, kd: -.3, la: .3, lo: .8, le: 1.1, vy: -1.4, Ru: -.12, Lu: .22 }, 2], [1, {}]],
  kelle1: [[0, {}], [.28, { ra: 1.3, ro: -1.1, re: 1.3, wp: .3, wo: -1, dreh: .55, z: -.03, kd: -.45, la: .7, lo: .3, le: 1.1, Ru: .06, Lu: -.12 }, 2], [.42, { ra: 1.4, ro: .5, re: .1, wp: 1.3, wo: .7, dreh: -.4, nick: .15, z: .12, y: -.04, kd: .3, la: .6, lo: .4, le: 1.2, Ru: .2, Lu: -.14 }, 1], [.6, { ra: 1.2, ro: 1.2, re: .1, wp: 1, wo: 1.3, dreh: -.65, nick: .1, z: .1, kd: .5, la: .6, lo: .4, le: 1.2, Ru: .2, Lu: -.14 }, 2], [1, {}]],
  deckel: [[0, {}], [.28, { la: .5, lo: .55, le: 1.7, vy: -.8, ra: .8, ro: .6, re: 1, wp: -.4, dreh: .7, nick: .16, y: -.1, z: -.08, kd: -.55, Ru: .1, Lu: -.2 }, 2], [.42, { la: 1.6, lo: -.45, le: .05, vy: 0, vp: .05, ra: -.4, ro: .7, re: .8, wp: .6, dreh: -.45, nick: .24, z: .26, y: -.05, kd: .35, Ru: -.16, Lu: .28, sq: .03 }, 1], [.62, { la: 1.6, lo: -.45, le: .1, vy: 0, vp: .05, ra: -.4, ro: .7, re: .8, wp: .6, dreh: -.45, nick: .2, z: .24, y: -.05, kd: .35, Ru: -.16, Lu: .28 }, 2], [1, {}]],
  panzer: [[0, {}], [.3, { la: 1.3, lo: -.6, le: .9, vy: 0, ra: 1.3, ro: -.6, re: 1.6, wp: .2, wo: -.5, y: -.17, nick: .32, kn: .3, lid: .85, sq: -.1, Rs: .05, Ls: .05, oh: -.4 }, 2], [.45, { la: 1.35, lo: -.65, le: .8, vy: 0, ra: 1.35, ro: -.65, re: 1.6, wp: .2, wo: -.5, y: -.2, nick: .36, kn: .35, lid: 1, sq: -.14, Rs: .06, Ls: .06 }], [.72, { la: 1.35, lo: -.6, le: .8, vy: 0, ra: 1.2, ro: -.3, re: 1.4, wp: .3, y: -.1, nick: .15, kn: .1, lid: .3, Rs: .05, Ls: .05 }], [1, {}]],
  stampfer: [[0, {}], [.2, { y: -.14, nick: .22, ra: -.3, ro: .5, re: .6, la: -.3, lo: .5, le: .6 }], [.34, { y: .42, nick: -.12, ra: 2.5, ro: .5, re: .3, wp: -.3, la: 2.3, lo: .7, le: .3, loc: 1, Ru: .1, Rh: .16, Lu: .1, Lh: .16, sq: .08, lid: -.5, oh: .5 }, 2], [.44, { y: -.19, nick: .34, ra: 1, ro: .5, re: .2, wp: 1.2, wo: .3, la: .9, lo: .6, le: .5, Rs: .12, Ls: .12, sq: -.16, lid: .6, kn: -.2 }, 1], [.7, { y: -.15, nick: .3, ra: .9, ro: .6, re: .2, wp: 1.2, wo: .3, la: .8, lo: .7, le: .5, Rs: .12, Ls: .12, sq: -.04, kn: -.25 }, 2], [1, {}]],
  fels: [[0, {}], [.3, { y: -.1, nick: .1, ra: .9, ro: -.5, re: 1.7, wp: .1, la: .9, lo: -.5, le: 1.7, vy: -.2, kn: .3, lid: .9, Rs: .04, Ls: .04 }], [.5, { y: -.05, nick: -.2, ra: .2, ro: 1.15, re: 1.5, rk: .2, wp: -.2, wo: -.2, la: .2, lo: 1.15, le: 1.5, vy: -.5, kn: -.25, lid: .5, froh: .9, Rs: .1, Ls: .1, sq: .08 }, 2], [.8, { y: -.06, nick: -.16, ra: .2, ro: 1, re: 1.5, wp: -.2, wo: -.2, la: .2, lo: 1, le: 1.5, vy: -.5, kn: -.2, lid: .3, froh: 1, Rs: .1, Ls: .1, sq: .04 }], [1, {}]],
  // Rambo Rabbit, zwei Möhren
  // Hoppla: Absprung, Rolle vorwärts in der Luft, Landung mit beiden Möhren am Boden
  doppelsprung: [[0, {}], [.09, { y: -.2, nick: .4, ra: -.7, ro: .4, re: .4, la: -.7, lo: .4, le: .4, sq: -.12, oh: -.4 }, 2], [.22, { y: 1.25, nick: 1.7, ra: 1.5, ro: -.3, re: 1.2, wp: .5, la: 1.5, lo: -.3, le: 1.2, vp: .5, loc: 1, Ru: .22, Rh: .24, Lu: .22, Lh: .24, sq: .02, oh: -.6, froh: .8 }, 2], [.32, { y: 1.4, nick: 4.9, ra: 1.7, ro: -.3, re: 1, wp: .2, la: 1.7, lo: -.3, le: 1, vp: .2, loc: 1, Ru: .2, Rh: .24, Lu: .2, Lh: .24, oh: -.5, froh: 1 }], [.42, { y: -.2, nick: 6.7, ra: .9, ro: .45, re: .1, wp: 1.6, la: .9, lo: .45, le: .1, vp: 1.6, Rs: .13, Ls: .13, sq: -.18, kn: -.2, lid: .6, oh: .8 }, 1], [.62, { y: -.14, nick: 6.55, ra: .9, ro: .6, re: .2, wp: 1.5, la: .9, lo: .6, le: .2, vp: 1.5, Rs: .13, Ls: .13, sq: -.03, kn: -.3, froh: 1 }, 2], [1, { nick: 6.283 }]],
  hieb0: [[0, {}], [.25, { ra: 2.4, ro: .6, re: 1, wp: -.9, la: .9, lo: .1, le: 1, dreh: -.6, nick: -.05, z: -.04, kd: .5, Ru: -.12, Lu: .08, oh: .3 }, 2], [.42, { ra: 1.3, ro: -.5, re: .1, wp: 1.5, wo: -.3, la: -.3, lo: .7, le: 1.2, vp: .2, dreh: .55, nick: .28, z: .18, y: -.06, kd: -.45, Ru: -.16, Lu: .28 }, 1], [.6, { ra: .9, ro: -.8, re: .2, wp: 1.7, wo: -.7, la: -.4, lo: .7, le: 1.2, vp: .2, dreh: .7, nick: .24, z: .16, y: -.05, kd: -.55, Ru: -.16, Lu: .28 }, 2], [1, {}]],
  hieb1: [[0, {}], [.25, { la: 2.4, lo: .6, le: 1, vp: -.9, ra: .9, ro: .1, re: 1, dreh: .6, nick: -.05, z: -.04, kd: -.5, Lu: -.12, Ru: .08, oh: .3 }, 2], [.42, { la: 1.3, lo: -.5, le: .1, vp: 1.5, vo: -.3, ra: -.3, ro: .7, re: 1.2, wp: .2, dreh: -.55, nick: .28, z: .18, y: -.06, kd: .45, Lu: -.16, Ru: .28 }, 1], [.6, { la: .9, lo: -.8, le: .2, vp: 1.7, vo: -.7, ra: -.4, ro: .7, re: 1.2, wp: .2, dreh: -.7, nick: .24, z: .16, y: -.05, kd: .55, Lu: -.16, Ru: .28 }, 2], [1, {}]],
  moehre: [[0, {}], [.28, { ra: 2.7, ro: .5, re: .9, wp: -1, la: 2.7, lo: .5, le: .9, vp: -1, nick: -.24, z: -.06, y: .1, loc: .8, Ru: -.1, Rh: .1, Lu: .02, Lh: .08, sq: .07, oh: .5, lid: -.5 }, 2], [.42, { ra: 1.2, ro: -.55, re: .05, wp: 1.55, wo: -.35, la: 1.2, lo: -.55, le: .05, vp: 1.55, vo: -.35, nick: .42, z: .22, y: -.12, Ru: -.2, Lu: .26, sq: -.07, kn: -.25 }, 1], [.62, { ra: .7, ro: -.2, re: .1, wp: 1.9, la: .7, lo: -.2, le: .1, vp: 1.9, nick: .36, z: .2, y: -.1, Ru: -.2, Lu: .26, kn: -.25 }, 2], [1, {}]],
  haken: [[0, {}], [.16, { y: -.15, nick: .4, ra: -.6, ro: .4, re: .5, wp: .8, la: -.6, lo: .4, le: .5, vp: .8, Ru: -.2, Lu: .1 }], [.42, { y: .3, nick: .75, kn: -.6, ra: 2.2, ro: -.2, re: .1, wp: 1.6, la: -.7, lo: .5, le: .4, vp: 2.2, loc: 1, Ru: -.3, Rh: .12, Lu: .22, Lh: .2, sq: .09, oh: -.7, neig: -.2 }, 2], [.62, { y: -.16, nick: .35, ra: .9, ro: -.6, re: .1, wp: 1.9, la: -.4, lo: .8, le: .5, Ru: -.2, Lu: .28, z: .1, sq: -.12, kn: -.2 }, 1], [1, {}]],
  wirbel: [[0, {}], [.14, { dreh: -.6, y: -.12, ra: .8, ro: 1, re: .4, wo: .8, la: .8, lo: .6, le: .4, vo: .5 }], [.42, { dreh: 5.2, y: .1, nick: .06, ra: .35, ro: 1.35, re: 0, wp: .1, wo: 1.5, la: .35, lo: 1.35, le: 0, vp: .1, vo: 1.5, loc: 1, Ru: .04, Rh: .12, Lu: -.12, Lh: .05, oh: -.6, lid: .3, froh: .8 }, 1], [.78, { dreh: 11.6, y: .06, nick: .06, ra: .35, ro: 1.35, re: 0, wp: .1, wo: 1.5, la: .35, lo: 1.35, le: 0, vp: .1, vo: 1.5, loc: 1, Ru: -.1, Rh: .05, Lu: .06, Lh: .12, oh: -.6, lid: .3, froh: .8 }], [.88, { dreh: 12.566, y: -.12, ra: .5, ro: 1, re: .4, wp: .6, wo: .9, la: .5, lo: 1, le: .4, vp: .6, vo: .9, Rs: .1, Ls: .1, sq: -.06, froh: .8 }, 2], [1, { dreh: 12.566 }]],
  recht: [[0, {}], [.28, { y: -.16, nick: .35, kn: .3, ra: .9, ro: -.6, re: 1.5, wp: .3, wo: -.6, la: .9, lo: -.6, le: 1.5, vp: .3, vo: -.6, lid: .8, oh: -.4, sq: -.07 }], [.45, { y: .06, nick: -.24, kn: -.4, ra: 1.9, ro: 1.1, re: .9, wp: -.3, la: 1.9, lo: 1.1, le: .9, vp: -.3, lid: -.6, oh: .6, sq: .1, Rs: .1, Ls: .1 }, 2], [.8, { y: -.04, nick: -.16, kn: -.3, ra: 1.8, ro: 1.05, re: 1, wp: -.3, la: 1.8, lo: 1.05, le: 1, vp: -.3, lid: -.3, froh: .7, oh: .5, Rs: .1, Ls: .1 }], [1, {}]],
  // Alltag
  erschrecken: [[0, {}], [.2, { y: .2, nick: -.22, ra: 1.9, ro: .8, re: 1, la: 1.9, lo: .8, le: 1, lid: -1, kn: -.2, loc: .9, Rs: .08, Ls: .08, Rh: .05, Lh: .1, sq: .1, oh: .9 }, 2], [.42, { y: -.1, nick: -.14, z: -.12, ra: 1.5, ro: .2, re: 1.6, la: 1.5, lo: .2, le: 1.6, lid: -1, Ru: -.14, Lu: .06, sq: -.06, oh: .6 }, 1], [.75, { y: -.05, nick: -.1, z: -.1, ra: 1.3, ro: .1, re: 1.7, la: 1.3, lo: .1, le: 1.7, lid: -.8, Ru: -.14, Lu: .04, oh: .5 }], [1, {}]],
  treffer: [[0, {}], [.25, { nick: -.32, z: -.1, y: -.04, kn: .2, kz: .2, ra: .7, ro: .9, la: .6, lo: .9, re: .6, le: .6, lid: .9, Ru: -.16, sq: -.06, oh: -.5 }, 2], [1, {}]],
  // Schwindlig werden, torkeln und sich hinsetzen
  umfallen: [[0, {}], [.16, { nick: -.2, ra: .5, ro: .8, la: .5, lo: .8, kn: -.2, neig: .14, x: -.06, y: -.02, wp: .4, lid: -.5 }, 2], [.42, { y: -.1, nick: .14, neig: -.2, x: .08, ra: .7, ro: .9, re: .4, la: .9, lo: .9, le: .4, kn: .1, kz: .25, lid: .4, wp: .8, wo: .4, vp: .6, oh: -.5, Ru: .1, Lu: -.08, Rs: .06 }], [.68, { ...BENOMMEN, nick: -.12, lo: .35, ro: .35, kn: -.1, sq: -.09, oh: -1 }, 1], [1, BENOMMEN]],
  aufstehen: [[0, BENOMMEN], [.25, { ...BENOMMEN, nick: .05, ra: .4, ro: .4, re: .2, la: .4, lo: .4, le: .2, wp: 1.2, vp: 1, kn: -.1, kd: .4, lid: 0, oh: -.2 }], [.55, { y: -.2, nick: .5, ra: .6, re: .6, la: .6, le: .6, wp: .6, kn: -.35, Ru: -.06, Lu: .08 }], [.75, { y: .06, nick: -.12, ra: 2.3, ro: .7, re: .4, wp: -.2, la: 2.3, lo: .7, le: .4, froh: 1, sq: .07, oh: .6 }, 2], [1, {}]],
  wurf: [[0, {}], [.35, { ra: 2.8, ro: -.1, re: .9, wp: -1.2, la: 2.3, lo: -.5, le: 1.1, nick: -.18, dreh: -.2, Ru: -.14 }, 2], [.55, { ra: 1.4, ro: -.35, re: .2, wp: 1.1, la: 1.2, lo: -.6, le: .6, nick: .24, z: .08, Lu: .16, Ru: -.14 }, 1], [1, { ra: .9, ro: -.35, re: .8, wp: .95, la: .9, lo: -.65, le: 1, nick: .04 }]],
};
const FERTIG = {};
for (const [n, bilder] of Object.entries(BILDER)) FERTIG[n] = bilder.map(([u, p, e = 0]) => { const a = new Float32Array(N).fill(NaN); for (const k in p) { if (!(k in K)) throw new Error("Kanal " + k); a[K[k]] = p[k]; } return { u, a, e }; });
const VARIANTEN = { stab: ["stab0", "stab1", "stab0"], deckel: ["kelle0", "kelle1", "deckel"], moehren: ["hieb0", "hieb1", "moehre"], leer: ["hieb0", "hieb1", "hieb0"] };

// ---------- Hilfen ----------
const weich = (x) => { x = klemme(x, 0, 1); return x * x * (3 - 2 * x); };
const LEER = {}, Z = new Float32Array(N), Y = new Float32Array(N);
const BEINE = [K.Ru, K.Rh, K.Rs, K.Lu, K.Lh, K.Ls, K.loc];
const lage = (G) => G.bw ||= (() => {
  const hy = G.beinR.position.y, a = -G.knieR.position.y; let s = 0; for (const c of G.gruppe.uuid) s = (s * 31 + c.charCodeAt(0)) % 9973;
  return { hy, a, b: hy - a, m: hy / .4264, art: "", letzt: 0, P: new Float32Array(N), A: new Float32Array(N), ueber: 1, zeit: .01, saat: s / 97, uhr: s % 13, ph: 0, yv: null, fy: 0, fv: 0, st: 0, nr: 0, neu: true, kopf: G.hals || G.kopf };
})();
export function stoss(G, kraft = 1) { lage(G).st = kraft; }
// Sprung ohne Übergang, etwa nach dem Umsetzen der Figur
export function sofort(G) { const L = lage(G); L.neu = true; L.art = ""; }

function spiele(name, u) {
  const f = FERTIG[name]; let i = 1; while (i < f.length - 1 && u > f[i].u) i++;
  const a = f[i - 1], b = f[i]; let q = klemme((u - a.u) / (b.u - a.u), 0, 1); q = b.e === 1 ? q * q : b.e === 2 ? 1 - (1 - q) ** 2 : q * q * (3 - 2 * q);
  for (let k = 0; k < N; k++) { const x = a.a[k], y = b.a[k]; if (x !== x && y !== y) continue; const r = Z[k], v = x === x ? x : r; Z[k] = v + ((y === y ? y : r) - v) * q; }
}
// Ruhe: atmen, umschauen, Gewicht verlagern; dazu die Haltung der Waffen
function ruhe(L, halt, t, kraft, haltung) {
  Z.fill(0); const s = L.saat, at = sin(t * 2.1 + s), um = klemme(1.9 * sin(t * .43 + s * 3.1) * sin(t * .19 + s), -1, 1);
  Z[K.y] = -.012 + .006 * at; Z[K.sq] = .012 * at; Z[K.x] = .018 * sin(t * .61 + s); Z[K.neig] = -.025 * sin(t * .61 + s); Z[K.kd] = .5 * um * kraft; Z[K.kz] = .07 * sin(t * .37 + s * 2); Z[K.kn] = .03 * sin(t * .9 + s);
  Z[K.ra] = Z[K.la] = .06 + .03 * at; Z[K.ro] = Z[K.lo] = -.1 + .025 * at; Z[K.re] = Z[K.le] = .22; Z[K.sy] = .35 * sin(t * 1.7 + s) * (.4 + .6 * max(0, sin(t * .31 + s))); Z[K.froh] = .2; Z[K.oh] = .06 * sin(t * .8 + s) + 4.9 * max(0, sin(t * .53 + s * 5) - .93) * abs(sin(t * 11)); Z[K.zo] = .05 * sin(t * 1.3 + s);
  if (haltung === "hueften") { Z[K.ra] = Z[K.la] = -.12; Z[K.ro] = Z[K.lo] = .42; Z[K.re] = Z[K.le] = .25; Z[K.rk] = Z[K.lk] = 1.75; }
  else if (haltung === "verschraenkt") { Z[K.ra] = Z[K.la] = .75; Z[K.ro] = Z[K.lo] = -.28; Z[K.re] = 1.05; Z[K.le] = .85; Z[K.rk] = Z[K.lk] = 1.25; }
  else if (haltung === "hinten") { Z[K.ra] = Z[K.la] = -.65; Z[K.ro] = Z[K.lo] = -.05; Z[K.re] = Z[K.le] = .1; Z[K.rk] = Z[K.lk] = .8; Z[K.nick] = .05; }
  else if (haltung === "zettel") { Z[K.la] = .7; Z[K.lo] = -.35; Z[K.le] = 1.25; Z[K.lk] = .5; Z[K.ra] = .75 + .05 * sin(t * 7) * max(0, sin(t * .7 + s)); Z[K.ro] = -.45; Z[K.re] = 1.3; Z[K.rk] = .7; Z[K.kn] += .22; Z[K.kd] *= .5; }
  if (halt === "stab") { Z[K.ra] = .3; Z[K.ro] = .05; Z[K.re] = 1.2; Z[K.wp] = .06 + .02 * at; Z[K.wo] = .06; }
  else if (halt === "deckel") { Z[K.la] = .4; Z[K.lo] = .02; Z[K.le] = 1.1; Z[K.vy] = -.75; Z[K.ra] = .15; Z[K.ro] = 0; Z[K.re] = 1.15; Z[K.wp] = .35 + .03 * at; Z[K.wo] = .15; }
  else if (halt === "moehren") { Z[K.ra] = Z[K.la] = .1; Z[K.ro] = Z[K.lo] = 0; Z[K.re] = Z[K.le] = 1.2; Z[K.wp] = Z[K.vp] = .45 + .04 * at; Z[K.wo] = Z[K.vo] = .3; }
}
// Schritt: am Boden wandert der Fuß genau so schnell zurück, wie die Figur vorwärts kommt
function gang(L, v, dt, halt, aus) {
  const m = L.m, r = weich((v / m - 1.4) / 3.6), d = .57 - .29 * r, c = (.3 + .06 * klemme(v / m / 1.4, 0, 1) + .15 * r) * klemme(v / m / .7, .25, 1), S = c / d;
  L.ph = (L.ph + v / m / S * dt) % 1; const p = L.ph, w = p * 2 * PI - PI * d;
  for (let i = 0; i < 2; i++) { const q = (p + i * .5) % 1; let u, h = 0; if (q < d) u = c * (.5 - q / d); else { const g = (q - d) / (1 - d); u = c * (-.5 + weich(g)) - .1 * r * sin(g * PI); h = (.08 + .17 * r) * sin(PI * g ** .8); } aus[i ? K.Lu : K.Ru] = u; aus[i ? K.Lh : K.Rh] = h; aus[i ? K.Ls : K.Rs] = -.03 * r; }
  const tief = cos(2 * w), sw = cos(w), vorn = -sin(w);   // tief: Fuß steht mitten unter dem Körper, sw: Gewicht auf R, vorn: Bein R vorn
  aus[K.loc] = 0; aus[K.z] = 0; aus[K.y] = (1 - r) * (-.028 + .014 * tief) + r * (-.055 - .065 * tief); aus[K.nick] = .05 + .17 * r; aus[K.dreh] = -(.09 + .06 * r) * vorn; aus[K.neig] = .03 * sw; aus[K.x] = -.018 * sw * (1 - r);
  aus[K.kn] = -.03 - .1 * r + .03 * tief; aus[K.kd] = -aus[K.dreh] * .8; aus[K.sq] = -.03 * r * tief; aus[K.kz] = 0;
  const a = vorn * (.42 + .4 * r), e = .3 + .95 * r;
  aus[K.ra] = -a + .1 * r; aus[K.la] = a + .1 * r; aus[K.ro] = aus[K.lo] = -.08 + .06 * r; aus[K.re] = e - a * .2; aus[K.le] = e + a * .2; aus[K.rk] = aus[K.lk] = 0; aus[K.sx] = -.3 * r + .1 * tief; aus[K.sy] = .25 * sw; aus[K.oh] = -.3 * r + .1 * tief; aus[K.froh] = .25 + .2 * r; aus[K.zo] = .15 * sw;
  if (halt === "stab") { aus[K.ra] = .28 - .22 * a; aus[K.ro] = .12; aus[K.re] = 1.25; aus[K.wp] = .1 - .62 * r + .05 * tief; aus[K.wo] = .12 + .2 * r; }
  else if (halt === "deckel") { aus[K.la] = .35 + .3 * a; aus[K.lo] = .08; aus[K.le] = 1.2; aus[K.vy] = -.95; aus[K.vp] = .05 * tief; aus[K.ra] = -.6 * a; aus[K.re] = 1.25; aus[K.wp] = .35; aus[K.wo] = .25; }
  else if (halt === "moehren") { aus[K.ra] = -.9 * a; aus[K.la] = .9 * a; aus[K.re] = aus[K.le] = 1.35; aus[K.wp] = .5 - .2 * a; aus[K.vp] = .5 + .2 * a; aus[K.wo] = aus[K.vo] = .25; }
}
function sitzt(t, hoch, m) {                                                  // Sitzhöhe über dem Boden, 0 = im Gras
  const h = hoch / m; Z[K.y] = h - .32 + .006 * sin(t * 2); Z[K.nick] = -.04 + .015 * sin(t * 2); Z[K.x] = Z[K.neig] = 0;
  if (h < .12) { Z[K.Ru] = .33; Z[K.Lu] = .35; Z[K.Rh] = Z[K.Lh] = .05; Z[K.Rs] = Z[K.Ls] = .06; }
  else { Z[K.loc] = 1; const b = h > .3 ? 1 : 0; Z[K.Ru] = .22 + .06 * b * sin(t * 2.3); Z[K.Lu] = .22 + .06 * b * sin(t * 2.3 + 2.6); Z[K.Rh] = Z[K.Lh] = .24 - .02 * b; }
  Z[K.ra] = Z[K.la] = .55; Z[K.ro] = Z[K.lo] = -.3; Z[K.re] = Z[K.le] = .35;
}

// ---------- Bewegungen, die laufen, solange man will: (L, t, staerke, halt, opt) ----------
const LAUFEND = {
  stehen() {},
  kampf(L, t, k, o) { Z[K.y] = -.075 + .025 * abs(sin(t * 4)); Z[K.nick] = .13; Z[K.kn] = -.12; Z[K.kd] = .1; Z[K.Ru] = -.1; Z[K.Lu] = .12; Z[K.Rs] = Z[K.Ls] = .04; Z[K.x] = .02 * sin(t * 4); Z[K.dreh] = -.18; Z[K.oh] = .25;
    if (o === "stab") { Z[K.ra] = .7; Z[K.ro] = -.05; Z[K.re] = .95; Z[K.wp] = .5; Z[K.wo] = .1; Z[K.la] = .8; Z[K.lo] = -.05; Z[K.le] = .7; } else if (o === "deckel") { Z[K.la] = 1.1; Z[K.lo] = -.3; Z[K.le] = .7; Z[K.vy] = -.2; Z[K.ra] = .5; Z[K.ro] = .3; Z[K.re] = 1.4; Z[K.wp] = -.1; } else { Z[K.ra] = .8; Z[K.la] = 1; Z[K.re] = Z[K.le] = 1.2; Z[K.ro] = Z[K.lo] = .05; Z[K.wp] = .4; Z[K.vp] = .4; } },
  sitzen(L, t, k, h, o) { sitzt(t, o.hoch || 0, L.m); if (h) { Z[K.wp] = 1.2; Z[K.vp] = 1; Z[K.vy] = -1; } },
  schlafen(L, t, k, h, o) { const a = sin(t * 1.25), nick = max(0, sin(t * .42 + L.saat)) ** 6; if (o.steht) Z[K.y] = -.04; else sitzt(t, o.hoch || 0, L.m); Z[K.nick] = .1 + .035 * a + .1 * nick; Z[K.kn] = .36 + .07 * a + .2 * nick; Z[K.kd] = .1; Z[K.kz] = .22; Z[K.lid] = 1; Z[K.sq] = .02 * a; Z[K.ra] = Z[K.la] = .5; Z[K.ro] = Z[K.lo] = -.35; Z[K.re] = Z[K.le] = .5; Z[K.oh] = -.45; Z[K.sy] = 0; },
  liegen(L, t) { const a = sin(t * 1.25); Z[K.y] = -.17; Z[K.nick] = -1.42; Z[K.kn] = .1; Z[K.kd] = .35; Z[K.loc] = 1; Z[K.Rs] = Z[K.Ls] = .05; Z[K.Ru] = .03; Z[K.lid] = 1; Z[K.sq] = .02 * a; Z[K.ra] = .7; Z[K.ro] = -.5; Z[K.re] = 1; Z[K.la] = .1; Z[K.lo] = .6; Z[K.sy] = 0; Z[K.oh] = -.2; },
  reden(L, t, k, h, o) { const s = t * 1.15 + L.saat, a = max(0, sin(s)), b = max(0, sin(s * .73 + 2)), n = sin(t * 6.3); Z[K.kn] = .07 * n * (.5 + .5 * sin(t * 1.9)) - .03; Z[K.kd] *= .25; Z[K.kz] = .1 * sin(t * 1.3); Z[K.nick] = .04 + .03 * sin(t * 1.7); Z[K.froh] = .4; Z[K.sq] += .012 * n;
    if (!o.haltung) { if (!h || h === "stab") { Z[K.la] += .75 * b * k; Z[K.le] += (.75 + .15 * n) * b * k; Z[K.lo] += .25 * b * k; } if (!h) { Z[K.ra] += .8 * a * k; Z[K.re] += (.8 + .15 * n) * a * k; Z[K.ro] += .25 * a * k; } } },
  winken(L, t, k, h) { const w = sin(t * 9), l = h === "stab"; if (l) { Z[K.la] = .15; Z[K.lo] = 2.15 + .12 * w; Z[K.le] = 0; Z[K.lk] = .35 + .4 * w; } else { Z[K.ra] = .15; Z[K.ro] = 2.15 + .12 * w; Z[K.re] = 0; Z[K.rk] = .35 + .4 * w; Z[K.wp] = 0; Z[K.wo] = .2 * w; } Z[K.neig] = (l ? 1 : -1) * .07; Z[K.kz] = (l ? -1 : 1) * .12; Z[K.froh] = .9; Z[K.kd] = 0; Z[K.y] += .012 * abs(w); Z[K.oh] = .3; },
  jubeln(L, t, k) { const p = (t * 1.9) % 1, luft = max(0, sin(p * PI * 1.35 - .5)), w = sin(t * 15); Z[K.y] = (.3 * luft - .1 * (1 - min(1, luft * 4))) * k; Z[K.sq] = -.08 + .14 * min(1, luft * 3); Z[K.loc] = min(1, luft * 5); Z[K.Rh] = .1 * luft; Z[K.Lh] = .16 * luft; Z[K.Ru] = -.1 * luft; Z[K.Rs] = Z[K.Ls] = .06; Z[K.ra] = Z[K.la] = .3; Z[K.ro] = 2 + .16 * w; Z[K.lo] = 2 - .16 * w; Z[K.re] = Z[K.le] = .15; Z[K.wp] = Z[K.vp] = 0; Z[K.wo] = Z[K.vo] = .2; Z[K.kn] = -.22; Z[K.kd] = 0; Z[K.froh] = 1; Z[K.oh] = .5 * luft; Z[K.nick] = -.08; Z[K.sy] = .6 * w; },
  tanzen(L, t) { const w = t * 5.2, a = sin(w), b = sin(w * .5), h = abs(cos(w)); Z[K.y] = -.07 + .08 * h; Z[K.x] = .08 * b; Z[K.neig] = -.12 * b; Z[K.dreh] = .5 * sin(w * .25); Z[K.kz] = .16 * a; Z[K.kn] = .1 * h - .1; Z[K.kd] = -.2 * b; Z[K.ra] = .9 + .6 * a; Z[K.la] = .9 - .6 * a; Z[K.ro] = Z[K.lo] = .5 + .35 * b; Z[K.re] = Z[K.le] = 1; Z[K.wp] = Z[K.vp] = .2; Z[K.wo] = .3 * b; Z[K.vo] = -.3 * b; Z[K.Rh] = .1 * max(0, b) * h; Z[K.Lh] = .1 * max(0, -b) * h; Z[K.Rs] = Z[K.Ls] = .05; Z[K.sq] = .04 * (h - .5); Z[K.froh] = 1; Z[K.oh] = .3 * a; Z[K.sy] = .7 * a; },
  klatschen(L, t) { const c = abs(sin(t * 7.4)), w = sin(t * 3.7); Z[K.ra] = Z[K.la] = 1.2; Z[K.ro] = Z[K.lo] = -.62 + .5 * c; Z[K.re] = Z[K.le] = .7; Z[K.rk] = Z[K.lk] = 0; Z[K.y] = -.03 + .06 * abs(w); Z[K.neig] = .05 * w; Z[K.kz] = -.12 * w; Z[K.kn] = -.1; Z[K.kd] = 0; Z[K.froh] = 1; Z[K.sq] = .03 * abs(w); Z[K.oh] = .2 * abs(w); Z[K.sy] = .5 * w; },
  staunen(L, t) { const a = weich(t / .45), p = sin(klemme(t * 5, 0, PI)); Z[K.y] = .05 * p; Z[K.nick] = -.1 * a; Z[K.kn] = -.18 * a + .02 * sin(t * 1.3); Z[K.kd] = 0; Z[K.kz] = .05 * sin(t * .9); Z[K.lid] = -.6 * a; Z[K.froh] = .3 + .6 * a; Z[K.sq] = .05 * a + .01 * sin(t * 2.2); Z[K.oh] = .45 * a; Z[K.la] += (1.25 - Z[K.la]) * a; Z[K.lo] += (-.2 - Z[K.lo]) * a; Z[K.le] += (1.55 - Z[K.le]) * a; Z[K.vp] = .3 * a; Z[K.sy] = .15 * sin(t * 3); },
  lachen(L, t) { const s = sin(t * 13), l = .5 + .5 * sin(t * 1.1); Z[K.y] = -.03 + .02 * s; Z[K.nick] = .06 + .1 * l; Z[K.kn] = -.16 + .05 * s; Z[K.kd] = 0; Z[K.kz] = .12 * sin(t * 1.7); Z[K.sq] = .025 * s; Z[K.lid] = .6; Z[K.froh] = 1; Z[K.la] = .75; Z[K.lo] = -.5; Z[K.le] = 1; Z[K.oh] = .15 * s; Z[K.sy] = .4 * s; },
  // Zuhören: ab und zu zwei, drei Nicker, dazwischen leichtes Wiegen
  zuhoeren(L, t) { const s = t * .9 + L.saat, n = weich((sin(s) - .1) * 2) * sin(t * 6.2), w = sin(t * 1.5); Z[K.kn] = -.03 + .085 * n; Z[K.kd] = 0; Z[K.kz] = .09 * sin(t * .7 + L.saat); Z[K.neig] += .035 * w; Z[K.x] += .018 * w; Z[K.y] += .008 * n; Z[K.sq] += .008 * n; Z[K.froh] = .45; Z[K.oh] += .1 * max(0, sin(s)); },
  benutzen(L, t) { const w = sin(t * 9); Z[K.y] = -.12; Z[K.nick] = .55; Z[K.kn] = -.12; Z[K.kd] = 0; Z[K.ra] = .95 + .14 * w; Z[K.la] = .95 - .14 * w; Z[K.ro] = Z[K.lo] = -.55; Z[K.re] = .45 + .1 * w; Z[K.le] = .45 - .1 * w; Z[K.wp] = -.5; Z[K.wo] = .5; Z[K.vy] = -1.3; Z[K.Ru] = -.1; Z[K.Lu] = .08; Z[K.sx] = -.3; Z[K.sy] = .3 * w; },
  pfluecken(L, t) { const p = (t % 1.3) / 1.3, g = weich(p / .3) * (1 - weich((p - .5) / .3)); Z[K.y] = -.2; Z[K.nick] = .32 + .3 * g; Z[K.kn] = .1 * g; Z[K.kd] = -.12; Z[K.Ru] = -.14; Z[K.Lu] = .12; Z[K.la] = .5 + .6 * g; Z[K.lo] = -.35; Z[K.le] = 1.3 - 1.1 * g; Z[K.ra] = .3 + .8 * g; Z[K.ro] = -.3; Z[K.re] = 1.5 - 1.3 * g; Z[K.wp] = -.7; Z[K.wo] = .6; Z[K.vy] = -1.3; Z[K.sx] = -.25; },
  angeln(L, t, k, h, o) { Z[K.ra] = .8; Z[K.ro] = -.35; Z[K.re] = .85; Z[K.wp] = .95 + .02 * sin(t * 1.4); Z[K.wo] = 0; Z[K.la] = .85; Z[K.lo] = -.65; Z[K.le] = 1; Z[K.vp] = .95; Z[K.kd] *= .3; Z[K.kn] = .14; Z[K.Ru] = -.05; Z[K.Lu] = .08;
    if (o.phase === "wurf") spiele("wurf", min(1, t / .9)); else if (o.phase === "biss") { const w = sin(t * 24); Z[K.wp] = 1.25 + .07 * w; Z[K.nick] = .16; Z[K.z] = .04 + .01 * w; Z[K.lid] = -.8; Z[K.oh] = .7; Z[K.y] = -.05; } else if (o.phase === "einholen") { const w = sin(t * 10); Z[K.nick] = -.26 + .05 * w; Z[K.z] = -.05; Z[K.wp] = .25 + .1 * w; Z[K.ra] = 1.1; Z[K.la] = 1.1 + .2 * w; Z[K.y] = -.09; Z[K.Lu] = .16; Z[K.lid] = .25; } },
  tragen() { Z[K.ra] = Z[K.la] = .95; Z[K.ro] = Z[K.lo] = -.45; Z[K.re] = Z[K.le] = .85; Z[K.nick] = -.08; Z[K.wp] = Z[K.vp] = .3; Z[K.kd] *= .5; },
  zeigen(L, t, k, h) { const w = .06 * sin(t * 5); if (h === "stab") { Z[K.ra] = 1.45 + w; Z[K.ro] = -.35; Z[K.re] = .1; Z[K.wp] = 1.35; } else { Z[K.la] = 1.5 + w; Z[K.lo] = -.3; Z[K.le] = 0; } Z[K.nick] = .1; Z[K.kd] = 0; },
  rutschen(L, t) { const w = sin(t * 9), u = sin(t * 5.3); Z[K.loc] = 1; Z[K.Ru] = .3 + .03 * w; Z[K.Lu] = .3 - .03 * w; Z[K.Rh] = .2 + .03 * w; Z[K.Lh] = .2 - .03 * w; Z[K.Rs] = Z[K.Ls] = .1; Z[K.y] = -.3 + .02 * w; Z[K.nick] = -.28 + .04 * u; Z[K.neig] = .07 * u; Z[K.ra] = 2.75 + .12 * w; Z[K.la] = 2.75 - .12 * w; Z[K.ro] = Z[K.lo] = .35; Z[K.re] = Z[K.le] = .15; Z[K.kn] = .1; Z[K.lid] = -.4; Z[K.froh] = 1; Z[K.oh] = -.7; Z[K.sx] = .5; },
  reiten(L, t, v) { const w = t * 10, r = klemme(v / 8, 0, 1); Z[K.loc] = 1; Z[K.Ru] = Z[K.Lu] = .16; Z[K.Rh] = Z[K.Lh] = .13; Z[K.Rs] = Z[K.Ls] = .15; Z[K.y] = .02 * r * sin(w); Z[K.x] = Z[K.neig] = 0; Z[K.nick] = .06 + .22 * r + .03 * r * sin(w + 1); Z[K.kn] = -.12 * r; Z[K.la] = .75; Z[K.lo] = -.45; Z[K.le] = .45 + .06 * r * sin(w); Z[K.ra] = .7; Z[K.ro] = -.3; Z[K.re] = .7; Z[K.wp] = -.2 - .45 * r; Z[K.wo] = .4; Z[K.vy] = -1; Z[K.vp] = .3; Z[K.froh] = .4 + .5 * r; Z[K.oh] = -.45 * r; Z[K.sx] = -.3 * r; },
  panzerHalten(L, t) { Z[K.la] = 1.35; Z[K.lo] = -.6; Z[K.le] = .8; Z[K.vy] = 0; Z[K.ra] = 1.2; Z[K.ro] = -.55; Z[K.re] = 1.5; Z[K.wp] = .2; Z[K.y] = -.15 + .01 * sin(t * 5); Z[K.nick] = .28; Z[K.kn] = .1; Z[K.Rs] = Z[K.Ls] = .06; },
  umfallen(L, t, k, h, o) { const d = o.dauer || DAUER.umfallen, e = weich((t - d * .7) / .5), w = t * 3.4; spiele("umfallen", klemme(t / d, 0, 1)); Z[K.kn] += .2 * e * sin(w); Z[K.kz] += .24 * e * cos(w); Z[K.neig] += .05 * e * cos(w - .6); Z[K.nick] += .04 * e * sin(w - .6); Z[K.oh] += .15 * sin(w); },
  schuetteln(L, t, k, h, o) { const d = o.dauer || DAUER.schuetteln, e = sin(klemme(t / d, 0, 1) * PI), w = sin(t * 34); Z[K.y] = -.06 * e; Z[K.kz] = .3 * w * e; Z[K.dreh] = .22 * sin(t * 34 - .8) * e; Z[K.neig] = .08 * sin(t * 34 - 1.4) * e; Z[K.ro] += .5 * e; Z[K.lo] += .5 * e; Z[K.lid] = e; Z[K.oh] = .5 * w * e; Z[K.sy] = w * e; },
};
const ANDERS = { ruhe: "stehen", kaempft: "kampf", laufen: "rennen", lauf: "rennen", tot: "umfallen", benommen: "umfallen", bueck: "benutzen", tanz: "tanzen", jubel: "jubeln" };
export const ARTEN = [...new Set([...Object.keys(LAUFEND), "gehen", "rennen", "schlag", ...Object.keys(BILDER).filter((n) => !/\d|wurf/.test(n))])];

// ---------- Hauptfunktion ----------
export function bewege(G, art, t, dt, staerke, opt = LEER) {
  const L = lage(G), P = L.P, halt = opt.halt !== undefined ? opt.halt : G.halt; art = ANDERS[art] || art; dt = min(dt, .1); L.uhr += dt;
  const neu = art !== L.art || (t < L.letzt - .02 && art in DAUER); L.letzt = t;
  if (neu) { if (art === "schlag") L.nr++; L.art = art; L.A.set(P); L.A[K.dreh] = atan2(sin(P[K.dreh]), cos(P[K.dreh])); L.A[K.nick] = atan2(sin(P[K.nick]), cos(P[K.nick])); L.ueber = L.neu ? 1 : 0; L.zeit = WEICH[art] || .18; L.neu = false; }
  const laeuft = art === "gehen" || art === "rennen", k = staerke ?? 1, v = laeuft ? staerke ?? (art === "gehen" ? 1.5 : 5) : opt.tempo || 0;
  ruhe(L, halt, L.uhr, laeuft ? 0 : 1, opt.haltung);
  if (laeuft) gang(L, v, dt, halt, Z);
  else {
    const f = LAUFEND[art]; if (f) f(L, t, k, halt, opt);
    else { const n = art === "schlag" ? VARIANTEN[halt || "leer"][(opt.nr ?? L.nr) % 3] : art; if (FERTIG[n]) spiele(n, klemme(t / (opt.dauer || DAUER[art] || 1), 0, 1)); }
    if (v > .3 && art !== "reiten" && art !== "sitzen") { gang(L, v, dt, null, Y); const w = weich(v); for (const c of BEINE) Z[c] += (Y[c] - Z[c]) * w; Z[K.y] += (Y[K.y] - Z[K.y]) * w * .8; Z[K.nick] = Z[K.nick] * .7 + Y[K.nick] * w; Z[K.sq] *= .5; }
  }
  if (opt.blick !== undefined) Z[K.kd] = -klemme(opt.blick, -1.1, 1.1) - Z[K.dreh] * .5;
  if (opt.zusatz) for (const n in opt.zusatz) Z[K[n]] += opt.zusatz[n];
  // Überblenden von der letzten gezeigten Haltung
  if (L.ueber < 1) { L.ueber = min(1, L.ueber + dt / L.zeit); const e = weich(L.ueber), A = L.A; for (let i = 0; i < N; i++) P[i] = A[i] + (Z[i] - A[i]) * e; } else P.set(Z);
  setze(G, L, dt);
}
const Q = new T.Quaternion(), Q2 = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), H = new T.Vector3();
function setze(G, L, dt) {
  const P = L.P, m = L.m, B = G.koerper, st = L.st; L.st = st * exp(-dt * 7); if (L.st < .01) L.st = 0; const zuck = st * sin(min(1, st) * PI * .9 + .3);
  // Körper dreht und kippt um die Hüfte
  B.rotation.set(-P[K.nick] + .3 * zuck, -P[K.dreh], P[K.neig] + .1 * zuck, "YXZ"); const sq = P[K.sq] - .08 * zuck; B.scale.set(1 - sq * .5, 1 + sq, 1 - sq * .5);
  H.set(0, L.hy, 0).multiply(B.scale).applyEuler(B.rotation); B.position.set(P[K.x] * m - H.x, P[K.y] * m + L.hy - H.y, -P[K.z] * m - H.z + .06 * zuck); Q.copy(B.quaternion).invert();
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1, u = P[i ? K.Lu : K.Ru] * m, h = P[i ? K.Lh : K.Rh] * m, seit = s * P[i ? K.Ls : K.Rs] * m, bein = i ? G.beinL : G.beinR, knie = i ? G.knieL : G.knieR, X = bein.position.x, lo = P[K.loc];
    V.set(X + seit, h, -u).sub(B.position).applyQuaternion(Q).divide(B.scale).sub(bein.position);
    V.x += (seit - V.x) * lo; V.y += (h - L.hy - V.y) * lo; V.z += (-u - V.z) * lo;
    const a = L.a, b = L.b, l = V.length() || 1, d = klemme(l, abs(a - b) + .01, a + b - .0015), al = acos(klemme((a * a + d * d - b * b) / (2 * a * d), -1, 1)), ga = acos(klemme((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    bein.rotation.set(atan2(-V.z, -V.y) + al, 0, asin(klemme(V.x / l, -.9, .9))); knie.rotation.set(-(PI - ga), 0, 0);
    // Arm, danach die Waffe im Körperraum ausrichten
    const o = i ? K.la : K.ra, arm = i ? G.armL : G.armR, neig = i ? G.neigL : G.neigR, hand = i ? G.handL : G.handR, w = i ? G.waffeL : G.waffeR;
    arm.rotation.set(P[o] + .25 * zuck, -s * P[o + 2], s * (P[o + 1] + .5 * zuck)); hand.rotation.set(P[o + 3], 0, -s * P[o + 4]);
    if (w) { const p = i ? K.vp : K.wp; Q2.copy(arm.quaternion).multiply(neig.quaternion).multiply(hand.quaternion).invert(); E.set(-P[p], P[p + 2], -s * P[p + 1], "YXZ"); w.quaternion.setFromEuler(E).premultiply(Q2); }
  }
  // Kopf, Ohren und Schwanz schwingen nach
  L.kopf.rotation.set(-P[K.kn] - .25 * zuck, -P[K.kd], P[K.kz], "YXZ");
  const y = P[K.y] - P[K.nick] * .4, vy = dt > 0 ? klemme((y - (L.yv ?? y)) / dt, -4, 4) : 0; L.yv = y; const n = max(1, Math.ceil(dt / .02)), dd = dt / n; for (let i = 0; i < n; i++) { L.fv += (-(L.fy - vy * .13) * 190 - L.fv * 13) * dd; L.fy += L.fv * dd; } const f = klemme(L.fy, -.7, .7);
  if (G.ohrR) { const o = P[K.oh] - f - .4 * zuck; G.ohrR.rotation.set(f * .5, 0, -o); G.ohrL.rotation.set(f * .5, 0, o); }
  if (G.schwanz) G.schwanz.rotation.set(P[K.sx] + f * .8, P[K.sy], 0); if (G.zopf) G.zopf.rotation.set(-P[K.nick] * .5 - f * .8, 0, P[K.zo]);
  // Augen: Blinzeln alle paar Sekunden, manchmal doppelt
  const zp = (L.uhr + L.saat) % 3.7, bl = zp < .16 ? sin(zp / .16 * PI) : L.saat % 2 < 1 && zp > .26 && zp < .4 ? sin((zp - .26) / .14 * PI) : 0, lid = max(P[K.lid], bl, .9 * zuck);
  G.augen[0].scale.y = lid < -.1 ? 1.25 : 1 - klemme(lid, 0, 1) * .88; const e = G.eigen; if (e.uFroh) e.uFroh.value = klemme(P[K.froh], 0, 1); if (e.uBlick) e.uBlick.value.set(klemme(-P[K.kd] * .3, -.28, .28), klemme(-P[K.kn] * .2, -.15, .15));
}

// Fröbelinchens World – Zahlen und Kennungen für Kampf, Helden, Gegner und ihre Plätze (ohne three.js, läuft in Node).
// Kennungen stehen in Spielständen und ändern sich nie mehr.
import { QUELLEN, SELTENE } from "./orte-daten.js";
import { SELTENE2 } from "./orte-daten2.js";
import { ZWEI, FERTIG2 } from "./gebiet.js";
import { HOECHSTSTUFE2, ANGRIFFE2, GEGNER2, GRUPPEN2, TALENTSTUFEN2, TALENTE2, FAEHIGKEITEN2 } from "./werte2.js";
export const HOECHSTSTUFE = FERTIG2 ? HOECHSTSTUFE2 : 10;
export const TAKT = 1.6, GEGNERTAKT = 2, TEMPO = 6, BEMERKEN = 7, AUFGEBEN = 25, WIEDERKEHR = 60, VORLAUF = 1.2, PUFFER = .35, SPERRE = .8, HOECHSTENS = 3, REITTEMPO = 1.6;

// ---------- Formeln, L ist die Stufe ----------
export const heldLeben = (L) => 80 + 20 * L;
export const heldSchlag = (L) => 6 + 2 * L;
export const gegnerLeben = (L) => 30 + 14 * L;
export const gegnerSchlag = (L) => 4 + 1.5 * L;
export const epBis = (L) => 100 + 100 * (L - 1);                                 // von Stufe L zur nächsten
export const epQuest = (S) => 40 + 14 * S;
export const epGegner = (w) => Math.round((5 + 2 * w.stufe) * (GEGNER[w.art].ep ?? (w.boss ? 5 : w.selten ? 3 : 1)));

// ---------- Helden ----------
// leben und schaden sind Faktoren auf die Formeln, haut der Anteil des Schadens, der durchkommt (nur beim eigenen Helden), wut ist, wie sehr sich Gegner an diesem Helden festbeißen
export const HELDEN = {
  giraffe: { name: "Fröbelinchen", rolle: "heilt", text: "Trifft von weitem und heilt.", reichweite: 9, tempo: 6, leben: 1, schaden: 1, wut: 1, geschoss: "klecks", faehigkeiten: ["klecks", "gelb", "welle", "bogen"] },
  leo: { name: "Leo", rolle: "schützt", text: "Hält viel aus und stellt sich vor andere.", reichweite: 1.5, tempo: 6, leben: 1.12, schaden: .95, haut: .8, wut: 5, faehigkeiten: ["deckel", "panzer", "stampfer", "fels"] },
  hase: { name: "Rambo Rabbit", rolle: "greift an", text: "Schlägt schnell zu und denkt später nach.", reichweite: 1.5, tempo: 6, leben: .96, schaden: 1.05, wut: 1, faehigkeiten: ["moehre", "haken", "wirbel", "recht"] },
};
// art: schuss, hieb, sprung (brauchen ein Ziel) | umkreis | heilung | haltung. kraft = Vielfaches des Waffenschlags, heil = Anteil am vollen Leben
export const FAEHIGKEITEN = {
  klecks: { name: "Farbklecks", kurz: "Ein kräftiger Klecks auf das Ziel.", held: "giraffe", ab: 1, abkling: 4, art: "schuss", kraft: 1.3, reichweite: 11, dauer: .45 },
  gelb: { name: "Warmes Gelb", kurz: "Heilt dich oder den, der es nötiger hat.", held: "giraffe", ab: 2, abkling: 11, art: "heilung", heil: .27, dauer: .6 },
  welle: { name: "Blaue Welle", kurz: "Hält Gegner am Ziel 3 Sekunden fest.", held: "giraffe", ab: 4, abkling: 14, art: "schuss", kraft: .4, reichweite: 11, umkreis: 3.5, fest: 3, dauer: .5 },
  bogen: { name: "Regenbogen", kurz: "Trifft alle um dich herum und heilt dabei.", held: "giraffe", ab: 7, abkling: 18, art: "umkreis", kraft: 1.3, umkreis: 6, heil: .12, dauer: .8 },
  deckel: { name: "Deckelschlag", kurz: "Trifft hart, der Gegner geht auf dich los.", held: "leo", ab: 1, abkling: 4, art: "hieb", kraft: 1.3, reichweite: 1.8, spott: 5, dauer: .5 },
  panzer: { name: "Panzer zu", kurz: "6 Sekunden nur halber Schaden.", held: "leo", ab: 2, abkling: 16, art: "haltung", zeit: 6, dauer: .4 },
  stampfer: { name: "Stampfer", kurz: "Trifft alle um dich herum und betäubt kurz.", held: "leo", ab: 4, abkling: 12, art: "umkreis", kraft: 1.1, umkreis: 4.5, betaeubt: 1.5, spott: 4, dauer: .6 },
  fels: { name: "Fels in der Brandung", kurz: "Heilt dich über 8 Sekunden.", held: "leo", ab: 7, abkling: 20, art: "haltung", zeit: 8, heil: .32, dauer: .5 },
  moehre: { name: "Möhrenhieb", kurz: "Beide Möhren auf einmal.", held: "hase", ab: 1, abkling: 4, art: "hieb", kraft: 1.3, reichweite: 1.8, dauer: .4 },
  haken: { name: "Hakenschlag", kurz: "Springt zum Gegner und trifft ihn.", held: "hase", ab: 2, abkling: 8, art: "sprung", kraft: .9, reichweite: 12, dauer: .35 },
  wirbel: { name: "Wirbelwind", kurz: "Trifft alle um dich herum.", held: "hase", ab: 4, abkling: 10, art: "umkreis", kraft: 1.15, umkreis: 4, dauer: .6 },
  recht: { name: "Jetzt erst recht", kurz: "8 Sekunden schneller zuschlagen, Treffer heilen.", held: "hase", ab: 7, abkling: 22, art: "haltung", zeit: 8, eile: 1.6, saug: .035, dauer: .4 },
};
// Auf Stufe 5, 8 und 10 je eins von zweien. Die Wirkung steht in kampf.js.
export const TALENTSTUFEN = [5, 8, 10, ...(FERTIG2 ? TALENTSTUFEN2 : [])];
export const TALENTE = {
  giraffe: {
    5: [{ id: "spritzer", faehigkeit: "klecks", name: "Spritzer", text: "Der Farbklecks trifft auch zwei Gegner daneben, halb so stark." }, { id: "sonnencreme", faehigkeit: "gelb", name: "Sonnencreme", text: "Warmes Gelb fängt danach noch Schaden ab." }],
    8: [{ id: "tiefwasser", faehigkeit: "welle", name: "Tiefes Wasser", text: "Die Blaue Welle hält 5 statt 3 Sekunden fest." }, { id: "brecher", faehigkeit: "welle", name: "Brecher", text: "Die Blaue Welle trifft hart und schiebt Gegner weg." }],
    10: [{ id: "horizont", faehigkeit: "bogen", name: "Bis zum Horizont", text: "Der Regenbogen reicht 9 Meter und heilt doppelt." }, { id: "schauer", faehigkeit: "bogen", name: "Schauerwetter", text: "Der Regenbogen ist schon nach 11 Sekunden wieder da." }],
  },
  leo: {
    5: [{ id: "scheppern", faehigkeit: "deckel", name: "Scheppern", text: "Der Deckelschlag trifft alle direkt vor dir." }, { id: "gusseisen", faehigkeit: "panzer", name: "Gusseisen", text: "Wer auf den Panzer haut, tut sich selber weh." }],
    8: [{ id: "nachbeben", faehigkeit: "stampfer", name: "Nachbeben", text: "Der Stampfer betäubt 3 Sekunden." }, { id: "aufgetischt", faehigkeit: "stampfer", name: "Aufgetischt", text: "Der Stampfer heilt dich für jeden getroffenen Gegner." }],
    10: [{ id: "granit", faehigkeit: "fels", name: "Granit", text: "Als Fels steckst du ein Drittel weniger ein." }, { id: "lawine", faehigkeit: "fels", name: "Lawine", text: "Als Fels schlägst du anderthalbmal so fest." }],
  },
  hase: {
    5: [{ id: "scharf", faehigkeit: "moehre", name: "Scharf angespitzt", text: "Jeder zweite Möhrenhieb trifft doppelt." }, { id: "vitamine", faehigkeit: "moehre", name: "Vitamine", text: "Der Möhrenhieb heilt dich ein wenig." }],
    8: [{ id: "zickzack", faehigkeit: "haken", name: "Zickzack", text: "Hast du einen Gegner befreit, ist der Hakenschlag sofort wieder da." }, { id: "ohrfeige", faehigkeit: "haken", name: "Ohrfeige", text: "Der Hakenschlag betäubt anderthalb Sekunden." }],
    10: [{ id: "doppelt", faehigkeit: "wirbel", name: "Doppelt gedreht", text: "Der Wirbelwind dreht sich zweimal." }, { id: "dickkopf", faehigkeit: "recht", name: "Dickkopf", text: "Jetzt erst recht hält 13 Sekunden." }],
  },
};

if (FERTIG2) for (const h in TALENTE) Object.assign(TALENTE[h], TALENTE2[h]);
// Die fünfte Fähigkeit ab Stufe 15 steht nicht in HELDEN: stand.belegt nennt die vier, die am Daumenbogen liegen (fehlt = die ersten vier)
Object.assign(FAEHIGKEITEN, FAEHIGKEITEN2);

// ---------- Angriffe der Gegner ----------
// Felder: kreis r | linie l Länge, b halbe Breite, x/z Anfang | kegel r Länge, b halber Öffnungswinkel, x/z Spitze | ring r außen, b innen (Mitte frei), luecke halber Winkel der Öffnung
// wo: selbst (um den Gegner) | ziel (unter dem Helden) | vor (vom Gegner zum Helden) | raum (ganzer Raum, sicher nur in feld.sicher) | kreuz (zwei Linien)
// kraft = Anteil am vollen Leben dessen, der drin stehen bleibt. sturm: der Gegner rennt danach mit diesem Tempo ans Ende der Linie.
export const ANGRIFFE = {
  staubpuste: { name: "Staubpuste", form: "kreis", wo: "selbst", r: 2.3, kraft: .1, abkling: 9 },
  sturzflug: { name: "Sturzflug", form: "linie", wo: "vor", l: 8, b: .8, kraft: .12, abkling: 9, sturm: 16 },
  nebelspucke: { name: "Nebelspucke", form: "kreis", wo: "ziel", r: 2, kraft: .12, abkling: 9, zaeh: 2 },
  schnappen: { name: "Zuschnappen", form: "kegel", wo: "vor", r: 3.4, b: .6, kraft: .15, abkling: 9 },
  rammstoss: { name: "Rammstoß", form: "linie", wo: "vor", l: 9, b: .9, kraft: .15, abkling: 9, sturm: 15, schub: 2 },
  windbiss: { name: "Windbiss", form: "kegel", wo: "vor", r: 4.2, b: .5, kraft: .13, abkling: 8, schub: 3 },
  schattenstaub: { name: "Schattenstaub", form: "kreis", wo: "ziel", r: 2.3, kraft: .13, abkling: 9 },
  graustampfer: { name: "Schwerer Tritt", form: "kreis", wo: "selbst", r: 3.2, kraft: .17, abkling: 10 },
  // Bosse
  flusenregen: { name: "Flusenregen", form: "kreis", wo: "ziel", r: 2.6, kraft: .3, abkling: 7, vorlauf: 1.5 },
  flusenrolle: { name: "Dicke Rolle", form: "linie", wo: "vor", l: 11, b: 1.6, kraft: .3, abkling: 11, sturm: 13 },
  perlenregen: { name: "Perlenregen", form: "kreis", wo: "ziel", r: 2.2, kraft: .3, abkling: 2.2, vorlauf: 1.35 },
  wasserstrahl: { name: "Wasserstrahl", form: "linie", wo: "vor", l: 13, b: 1.2, kraft: .3, abkling: 6, schub: 3 },
  ranken: { name: "Rankenkreis", form: "ring", wo: "ziel", r: 6.5, b: 5.8, luecke: .62, kraft: .3, abkling: 11, vorlauf: 4.6 },
  dornenhieb: { name: "Dornenhieb", form: "kegel", wo: "vor", r: 6, b: .55, kraft: .3, abkling: 7 },
  anlauf: { name: "Anlauf", form: "linie", wo: "vor", l: 17, b: 1.4, kraft: .3, abkling: 7.5, vorlauf: 1.3, sturm: 22, schub: 4 },
  geweihstoss: { name: "Geweihstoß", form: "kegel", wo: "vor", r: 5, b: .6, kraft: .3, abkling: 9 },
  steinrollen: { name: "Steinrollen", form: "linie", wo: "vor", l: 14, b: 1.6, kraft: .3, abkling: 9, sturm: 14 },
  zermahlen: { name: "Zermahlen", form: "kreis", wo: "selbst", r: 4.4, kraft: .3, abkling: 11 },
  mehlstaub: { name: "Mehlstaub", form: "kreis", wo: "raum", r: 14, kraft: .45, abkling: 17, vorlauf: 4.2, licht: 2.6 },
  fluegelschlag: { name: "Flügelschlag", form: "kegel", wo: "vor", r: 6.5, b: .55, kraft: .3, abkling: 8, schub: 3 },
  mehlsack: { name: "Mehlsack", form: "kreis", wo: "ziel", r: 2.6, kraft: .3, abkling: 6.5, mehrfach: 2 },
  mahlgang: { name: "Mahlgang", form: "linie", wo: "kreuz", l: 24, b: 1.2, kraft: .3, abkling: 11, vorlauf: 1.6 },
  funkenmehl: { name: "Funkenmehl", form: "kreis", wo: "raum", r: 14, kraft: .45, abkling: 19, vorlauf: 4, licht: 2.6 },
};

// ---------- Gegner ----------
// leben und schlag sind Faktoren auf die Formeln, tempo in m/s, r Körperhalbmesser, hoehe für Bild und Trefferfläche
export const GEGNER = {
  fluse: { name: "Staubfluse", r: .5, hoehe: 1.1, tempo: 4, leben: 1.12, schlag: 1, reichweite: 1.3, angriffe: ["staubpuste"] },
  kraehe: { name: "Rostkrähe", r: .45, hoehe: 1.4, tempo: 4.8, leben: 1.07, schlag: 1, reichweite: 1.4, angriffe: ["sturzflug"] },
  molch: { name: "Nebelmolch", r: .55, hoehe: 1.1, tempo: 3.8, leben: 1.12, schlag: .95, reichweite: 5.5, geschoss: "nebel", angriffe: ["nebelspucke"] },
  muschel: { name: "Klappmuschel", r: .65, hoehe: 1, tempo: 2.6, leben: 1.12, schlag: 1.05, reichweite: 1.5, angriffe: ["schnappen"] },
  bock: { name: "Distelbock", r: .65, hoehe: 1.6, tempo: 4.8, leben: 1.17, schlag: 1, reichweite: 1.5, angriffe: ["rammstoss"] },
  beisser: { name: "Windbeißer", r: .55, hoehe: 1.4, tempo: 5.2, leben: 1.07, schlag: 1, reichweite: 1.5, angriffe: ["windbiss"] },
  motte: { name: "Schattenmotte", r: .5, hoehe: 1.8, tempo: 4.4, leben: 1.07, schlag: .95, reichweite: 5, geschoss: "schatten", angriffe: ["schattenstaub"] },
  waechter: { name: "Mühlenwächter", r: .75, hoehe: 2.3, tempo: 4, leben: 1.27, schlag: 1.05, reichweite: 1.8, angriffe: ["graustampfer"] },

  flusenkoenig: { name: "Flusenkönig", r: 1.5, hoehe: 3.2, tempo: 3.4, leben: 3.7, schlag: .75, reichweite: 1.8, boss: true, angriffe: ["flusenregen", "flusenrolle"] },
  klappe: { name: "Alte Klappe", r: 1.9, hoehe: 2.6, tempo: 1.6, leben: 4, schlag: 1, reichweite: 2.4, boss: true, angriffe: ["wasserstrahl", "perlenregen"] },
  distelkoenigin: { name: "Distelkönigin", r: 1.2, hoehe: 3.4, tempo: 3.2, leben: 5, schlag: 1, reichweite: 2.4, boss: true, angriffe: ["ranken", "dornenhieb"] },
  grauhirsch: { name: "Sternenhirsch", r: 1.2, hoehe: 3.6, tempo: 4.6, leben: 5, schlag: 1.2, reichweite: 2.2, boss: true, angriffe: ["anlauf", "geweihstoss"] },
  mahlsteinA: { name: "Oberer Mahlstein", r: 1.4, hoehe: 2.8, tempo: 3.4, leben: 6, schlag: 1, reichweite: 1.8, boss: true, ep: 2.5, angriffe: ["steinrollen", "zermahlen"] },
  mahlsteinB: { name: "Unterer Mahlstein", r: 1.4, hoehe: 2.8, tempo: 3.4, leben: 6, schlag: 1, reichweite: 1.8, boss: true, ep: 2.5, angriffe: ["steinrollen", "zermahlen"] },
  mehlmotte: { name: "Mehlmotte", r: 1.4, hoehe: 3.6, tempo: 3.6, leben: 12, schlag: 1.25, reichweite: 2.6, boss: true, angriffe: ["mehlstaub", "fluegelschlag"] },
  mueller: { name: "Müller Fahl", r: 1, hoehe: 3, tempo: 3.6, leben: 12, schlag: 1.35, reichweite: 2.2, boss: true, ep: 12, bleibt: true, angriffe: ["mehlsack", "mahlgang", "funkenmehl"] },

  goldfluse: { name: "Goldfluse", wie: "fluse", r: .7, hoehe: 1.5, tempo: 4.4, leben: 2.2, schlag: 1.15, reichweite: 1.4, selten: true, angriffe: ["staubpuste"] },
  opalmolch: { name: "Opalmolch", wie: "molch", r: .75, hoehe: 1.5, tempo: 4, leben: 2.2, schlag: 1.1, reichweite: 5.5, geschoss: "nebel", selten: true, angriffe: ["nebelspucke"] },
  sturmbeisser: { name: "Sturmbeißer", wie: "beisser", r: .75, hoehe: 1.9, tempo: 5.4, leben: 2.2, schlag: 1.15, reichweite: 1.6, selten: true, angriffe: ["windbiss"] },
  mondmotte: { name: "Mondmotte", wie: "motte", r: .7, hoehe: 2.3, tempo: 4.6, leben: 2.2, schlag: 1.1, reichweite: 5, geschoss: "schatten", selten: true, angriffe: ["schattenstaub"] },
};

// Überberg immer dazu, damit Quests und Sachen in beiden Gebieten ihre Gegner kennen
Object.assign(ANGRIFFE, ANGRIFFE2); Object.assign(GEGNER, GEGNER2);

// ---------- Wunschquellen: hier steht man wieder auf. Die im Dorf ist immer offen, die anderen, sobald man einmal dort war. ----------
export const FARBQUELLEN = QUELLEN;

// ---------- Aufstellung ----------
// [art, stufe, quest oder 0, [[x, z], …] je Gruppe, …]. Mit quest steht die Gruppe nur da, solange diese Quest läuft.
const GRUPPEN = ZWEI ? GRUPPEN2 : [
  // Hagebuttenhof und Knopfwiesen
  ["fluse", 1, 2, [[-6, 110]], [[6, 111]], [[0, 117]], [[-10, 101]], [[10, 98]], [[-6, 87]]],
  ["fluse", 1, 0, [[-36, 100], [-39, 102]], [[36, 98]], [[-16, 132], [-12, 134]], [[-30, 68]], [[16, 62]]],
  ["fluse", 2, 0, [[-52, 92], [-55, 94]], [[42, 66], [45, 63]], [[-20, 50], [-23, 48]], [[14, 44]], [[58, 92], [60, 95]], [[18, 138]]],
  ["fluse", 3, 0, [[6, 22], [9, 20]], [[-32, 16], [-35, 14]], [[-52, 40]]],
  ["kraehe", 2, 0, [[30, 128], [33, 131]], [[40, 116]], [[45, 122], [47, 125]], [[38, 134]], [[50, 132], [52, 129]], [[44, 112]]],
  ["kraehe", 3, 0, [[24, 6], [27, 4]], [[52, 36], [55, 34]], [[-40, -10], [-43, -8]]],
  ["flusenkoenig", 3, 10, [[-46, 128]]],
  // Perlmuttsee
  ["molch", 3, 0, [[-108, 42], [-110, 45]], [[-104, 48]], [[-92, 18], [-94, 15]], [[-88, 10]], [[-86, 26]], [[-99, 54], [-102, 57]]],
  ["molch", 4, 0, [[-107, 66]], [[-117, 66], [-120, 69]], [[-126, 62]], [[-84, -4], [-86, -7]]],
  ["muschel", 4, 0, [[-110, 86]], [[-90, 98]], [[-106, 101], [-109, 99]], [[-84, 97]], [[-98, 107]], [[-115, 96]], [[-104, 80]], [[-86, 90]]],
  ["klappe", 5, 18, [[-101, 92]]],
  // Lavendelhöhen
  ["kraehe", 5, 0, [[76, 40], [79, 42]], [[84, 6]], [[92, 58], [95, 60]]],
  ["bock", 6, 0, [[118, 52], [121, 54]], [[108, 44]], [[126, 64], [129, 66]], [[112, 66]], [[97, 38]], [[134, 72]], [[150, 66], [153, 64]], [[156, 44]]],
  ["distelkoenigin", 7, 27, [[142, 52]]],
  ["beisser", 6, 0, [[140, -24], [137, -21]], [[152, -36], [154, -33]], [[146, -40]], [[136, -34]], [[128, -18], [126, -21]], [[154, -22]], [[120, -30]], [[110, -18]]],
  // Leuchtwald
  ["motte", 7, 0, [[-28, -74], [-31, -76]], [[-9, -80]], [[4, -70]], [[-34, -92]], [[-40, -84]], [[24, -72], [27, -74]]],
  ["motte", 8, 0, [[-32, -112], [-35, -115]], [[-4, -100]], [[-44, -100]], [[-8, -126]], [[-50, -122], [-53, -120]], [[-34, -134]]],
  ["waechter", 8, 0, [[6, -106]], [[18, -128]], [[-78, -98]], [[-74, -122]], [[-60, -134]], [[22, -106]], [[0, -140]]],
  ["waechter", 9, 0, [[34, -110]], [[38, -134]]],
  ["grauhirsch", 9, 34, [[-22, -143]]],
];
// Flache Liste für den Kampf: { art, x, z, stufe, gruppe, quest, n }, n entscheidet, wer an funkelnden Orten wiederkommt
export const AUFSTELLUNG = GRUPPEN.flatMap(([art, stufe, quest, ...g], i) => g.flatMap((p, j) => p.map(([x, z], n) => ({ art, x, z, stufe, gruppe: i + "-" + j, quest, n: j + n }))))
  .concat(Object.entries(ZWEI ? SELTENE2 : SELTENE).map(([art, s]) => ({ art, x: s.orte[0][0], z: s.orte[0][1], stufe: s.stufe, gruppe: art, quest: 0, n: 0, kehrt: 6, orte: s.orte })));   // seltene wechseln nach jedem Sieg den Platz

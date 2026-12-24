// Personen: wo sie stehen, was sie tun, was sie nebenbei sagen (nur Daten).
// plausch: { nach: Questnummer oder 0, text }. Gesagt werden die jüngsten zwei Sätze, deren Quest fertig ist, im Wechsel.
// orte: Aufenthalt je nach Quest, der erste passende Eintrag gilt. wenn: { nr, z: [Zustände], ziel: so viele Ziele sind erledigt, gast: schon angesprochen, bis: gilt nur, solange diese Quest nicht fertig ist }
// laden: true oder "quest" (offen nach der ersten Quest mit dieser Person), Angebot in sachen-liste.js (LAEDEN)
// held: Diese Person ist ein Held und fehlt, wenn man ihn selbst spielt. ab: vorher ist die Person nicht da.
import { ZWEI, FERTIG2 } from "./gebiet.js";
import { PERSONEN2, PLAUSCH1 } from "./personen2.js";
const S = Math.PI, p = (nach, text) => ({ nach, text });
const fest = (x, z, w = S) => ({ wenn: { nr: 39, z: ["an", "bereit"] }, x, z, w });
const TOR = ["bereit", "fertig"];

const PERSONEN1 = {
  anke: { name: "Anke", figur: "anke", x: 0, z: 82, w: S, haltung: "liste", plausch: [
    p(0, "Ich habe eine Liste der Listen. Sie steht auf keiner Liste. Das lässt mir keine Ruhe."),
    p(6, "Kalle ist wach. Ich habe es abgehakt, bevor er wieder einschläft."),
    p(11, "Mimi hat den Empfang quittiert. Mit einem Pfotenabdruck. Ich lasse das gelten."),
    p(26, "Eine Mühle, die auf keiner meiner Listen steht? Dann hat sie auch keine Genehmigung."),
    p(39, "Ich habe eine leere Liste angefangen. Ganz oben steht: nichts. Schön, oder?")],
    orte: [fest(0, 82)] },
  anja: { name: "Anja", figur: "anja", x: 6, z: 100, w: S * .85, haltung: "lehrt", rolle: "talente", plausch: [
    p(0, "Ein Funke ist ein kleiner Wunsch, der noch keinen Besitzer hat. Nicht einatmen."),
    p(4, "Lass die Schultern locker. Funken mögen niemanden, der drückt."),
    p(10, "Das Mühlrad auf dem Säckchen? Das, äh, sieht aus wie ein Kuchen. Mit Zacken."),
    p(22, "Ein Müller? Welcher Müller? Oh, sieh mal, ein Vogel."),
    p(34, "Fröbelix soll aufhören zu reimen. Er trifft jedes Mal."),
    p(37, "Er singt wieder. Falsch wie früher. Zwölf Jahre habe ich auf diesen schiefen Ton gewartet."),
    p(39, "Du bist kein Lehrling mehr. Ich sage es nur einmal, sonst muss ich weinen.")],
    orte: [fest(5.5, 94), { wenn: { nr: 35, z: ["an"], ziel: 1 }, x: 57, z: -115.5, w: S }, { wenn: { nr: 35, z: TOR, bis: 38 }, x: 57, z: -115.5, w: S }] },
  paula: { name: "Paula", figur: "panda", x: -13.5, z: 97.5, w: S, haltung: "koecht", laden: true, rolle: "laden", plausch: [
    p(0, "Setz dich! Iss was! Erst essen, dann Rätsel, in dieser Reihenfolge."),
    p(3, "Heute gibt es Hagebuttenbrot. Morgen auch. Ich habe mich hineingesteigert."),
    p(7, "Die Krähen singen bei der Kürbisernte. Es klingt furchtbar, aber die Kürbisse wachsen schneller."),
    p(26, "Früher lag sonntags ein Sack Mehl vor der Tür. Kein Name dran. Ich hätte mal nachsehen sollen."),
    p(39, "Fahl backt jetzt dienstags bei mir. Ich sage nicht, dass sein Brot besser ist. Ich sage es nicht.")],
    orte: [fest(-8, 91)] },
  baylin: { name: "Baylin", figur: "baer", x: 14.5, z: 95.5, w: S, haltung: "schmiedet", laden: true, rolle: "laden", plausch: [
    p(0, "Kaufen, verkaufen oder im Licht stehen? Eins davon ist verboten."),
    p(5, "Ein Knopf mit Mühlrad. Lässt mich nicht los. Ist auch schlecht genäht."),
    p(10, "Ich hab die Krähen verdächtigt. War falsch. Hab mich entschuldigt. Auf Bärisch."),
    p(32, "Der Fuchs wollte mir drei Schlüssel verkaufen. Alle für dasselbe Schloss."),
    p(39, "Ich hab getanzt. Wenn du es weitersagst, gibt es keinen Rabatt. Gab es vorher auch nicht.")],
    orte: [fest(9.5, 95)] },
  aylin: { name: "Aylin", figur: "aylin", x: 16.5, z: 112.5, w: S, haltung: "ruehrt", laden: "quest", rolle: "faerben", plausch: [
    p(0, "Bitte nichts anfassen. Auch das nicht. Das erst recht nicht."),
    p(4, "Nein, ich habe die Funken nicht umgefüllt. Ich führe Buch über jeden Tropfen."),
    p(9, "Dein Rot war brauchbar. Das ist mein zweithöchstes Lob."),
    p(26, "Funkenmehl, Körnung null Komma eins. Wer so mahlt, hat das gelernt. Und zwar lange."),
    p(39, "Das Feuerwerk ging vier Sekunden zu spät los. Es war trotzdem schön. Vier Sekunden schöner.")],
    orte: [fest(10, 100, S * .8)] },
  momo: { name: "Momo", figur: "affe", x: 26, z: 91, w: S, haltung: "klettert", plausch: [
    p(0, "Von hier oben sehe ich alles! Außer das, was hinter mir ist. Was ist hinter mir?"),
    p(8, "Pflück nie die letzte Blume. Die macht nämlich die nächsten."),
    p(23, "Ein Ballon! Endlich was, das höher ist als ich. Ich bin nicht neidisch. Doch."),
    p(39, "Ich war beim Feuerwerk auf dem Gasthausdach. Eine Rakete hat mich gegrüßt.")],
    orte: [fest(-10, 101, S * 1.2)] },
  fips: { name: "Fips", figur: "mops", x: -17, z: 115, w: S, haltung: "schwaermt", plausch: [
    p(0, "Rennschnecken! Alle lachen. Und dann blinzeln sie, und die Schnecke ist weg. Fast."),
    p(18, "Blitz hat dich angesehen. Er sieht sonst nur Salat so an."),
    p(19, "Sechzig Prozent schneller! Womit ich verglichen habe? Mit langsamer."),
    p(39, "Die Regenbogenschnecke habe ich nie gezüchtet. Sie stand einfach da und hat gefunkelt.")],
    orte: [fest(-11, 95.5)] },
  kalle: { name: "Kalle", figur: "koala", x: -10, z: 78, w: S, haltung: "schlaeft", plausch: [
    p(0, "Chrrr … Halt … wer da … chrrr … Passwort …"),
    p(6, "Ich bin wach. Das hier ist eine sehr flache Form von wach."),
    p(26, "Der mit dem Karren hat mich zugedeckt. Diebe machen so was nicht. Hab ich nachgelesen."),
    p(39, "Ich hab dem Müller die Decke zurückgegeben. Er hat sie mir gleich wieder umgelegt.")],
    orte: [fest(-5.5, 86)] },
  mimi: { name: "Mimi", figur: "katze", x: -99, z: 26.5, w: S, haltung: "stolz", laden: "quest", plausch: [
    p(0, "Eine Kapitänin verlässt ihr Schiff nie. Sie steht nur gelegentlich woanders."),
    p(14, "Im Logbuch steht jetzt auch dein Name. Unter: ganz brauchbar."),
    p(18, "Das Leuchtfeuer brennt wieder. Ich habe ihm trotzdem die Meinung gesagt."),
    p(39, "Mein neues Schiff heißt Seerose Zwei. Die Zwei steht für: Diesmal passe ich auf.")],
    orte: [fest(-4.5, 92)] },
  pingo: { name: "Pingo", figur: "pinguin", x: -111, z: 30, w: S * .5, haltung: "angelt", laden: true, rolle: "laden", plausch: [
    p(0, "Hm."), p(13, "Biss."), p(17, "Vier Küken. Eins bei dir. Passt."), p(18, "Mimi redet. Ich angle. Gut so."), p(39, "Fest. Laut. Schön.")],
    orte: [fest(-8, 106)] },
  jensfant: { name: "Jensfant", figur: "elefant", x: 108, z: 17, w: S, haltung: "bange", laden: "quest", rolle: "ballon", plausch: [
    p(0, "Ich bin Ballonwart. Betonung auf Wart. Ich warte. Unten."),
    p(23, "Der Ballon war oben! Ich habe unten sehr mutig das Seil gehalten."),
    p(26, "Seit ich die Mühle gesehen habe, steige ich täglich auf den Hocker. Zweite Stufe."),
    p(39, "Ich bin zum Fest geflogen! Augen zu, vier Meter hoch. Es war die ganze Welt.")],
    orte: [fest(9, 105, S * .8)] },
  marlena: { name: "Marlena", figur: "marlena", x: 125, z: 32, w: S, haltung: "lauscht", laden: "quest", plausch: [
    p(0, "Nicht erschrecken. Die auf deiner Nase heißt Gerda, sie will nur gucken."),
    p(21, "Die Bienen tanzen den Weg zum Lavendel. Gerda tanzt immer den Umweg."),
    p(22, "Er brachte Blütenstaub, jeden Frühling einen Löffel für jeden Stock. Wer macht denn so was?"),
    p(38, "Fahl war hier. Die Bienen haben ihn sofort erkannt. Ich habe zehn Minuten länger gebraucht."),
    p(39, "Gerda hat beim Fest ins Feuerwerk getanzt. Es geht ihr gut. Sie erzählt es jedem.")],
    orte: [fest(3.5, 107)] },
  schnaeuzchen: { name: "Schnäuzchen", figur: "igel", x: -22, z: -105, w: S, haltung: "zittert", laden: "quest", plausch: [
    p(0, "Hast du das gehört? Das war ich. Ich hab mich vor mir erschreckt."),
    p(29, "Fünf Laternen! Ich hab ihnen Namen gegeben, damit sie sich nicht allein fühlen."),
    p(30, "Die Motten kommen jetzt abends vorbei. Ich les ihnen vor. Nichts Gruseliges."),
    p(39, "Ich bin im Dunkeln nach Hause gegangen. Mit Laterne. Und Motten. Und gesungen hab ich auch.")],
    orte: [fest(-3, 107)] },
  ferdi: { name: "Ferdi", figur: "fuchs", x: -48, z: -115.4, w: S, haltung: "heimlich", laden: true, rolle: "laden", ab: { nr: 28, z: ["bereit", "fertig"] }, plausch: [
    p(28, "Echte Funken im Glas! Fast echt. Es sind Glühwürmchen. Es ist ein Glas."),
    p(32, "Ein ehrliches Geschäft ist auch ein Geschäft. Nur halt ein kleineres."),
    p(39, "Ich hab dem Müller sein Geld zurückgegeben. Bitte nicht rumerzählen, ich hab einen Ruf.")],
    orte: [fest(12, 107, S * .8), { wenn: { nr: 28, z: ["bereit"] }, baum: true }] },
  froebelix: { name: "Fröbelix", figur: "pip", x: -18, z: -151, w: S, haltung: "schwebt", ab: { nr: 28, z: ["fertig"] }, plausch: [
    p(28, "Ich reime am Morgen, ich reime bei Nacht. Ein einziges Mal hab ich Prosa gemacht."),
    p(31, "Wer Pilzen gut zuhört, versteht auch den Rest. Wer keinem gut zuhört, sitzt einsam im Nest."),
    p(33, "Der Baum hat gelacht, und das tut er nicht oft. Zuletzt, als im Tal noch ein Müller gehofft."),
    p(39, "Ein Funke flog fort übern Berg, ganz allein. Wer ruft, wird gehört. Und wer hört, sagt nicht nein.")],
    orte: [fest(0.5, 110)] },
  mueller: { name: "Müller Fahl", figur: "mueller", x: 63.5, z: -115.5, w: S, haltung: "muede", ab: { nr: 37, z: ["bereit", "fertig"] }, plausch: [
    p(0, "Ich habe so leise gemahlen, wie es ging. Ich wollte ja niemanden wecken."),
    p(38, "Ein Fest. So einfach. Ich hätte es mir auf die Hand schreiben sollen."),
    p(39, "Die Mühle mahlt jetzt nur noch Mehl. Dienstags backe ich bei Paula. Komm vorbei, es wird warm.")],
    orte: [fest(0, 90)] },
  giraffe: { name: "Fröbelinchen", figur: "giraffe", held: "giraffe", x: 8, z: 85, w: S, haltung: "malt", plausch: [
    p(0, "Ich übe Regenbögen. Der hier ist noch etwas eckig."),
    p(10, "Du hast den Flusenkönig besiegt? Ich hab ihm einen Schal gestrickt. Er friert leicht."),
    p(26, "Wenn du zu der Mühle gehst, sag Bescheid. Ich hab schon Pflaster eingepackt."),
    p(39, "Dein Feuerwerk hatte jede Farbe. Ich hab nachgezählt, es waren sogar zwei neue dabei.")],
    orte: [fest(4.5, 89.5), { wenn: { nr: 35, z: ["an"], gast: true }, x: 56, z: -113.5, w: S }, { wenn: { nr: 35, z: TOR, bis: 38 }, x: 56, z: -113.5, w: S }] },
  leo: { name: "Leo", figur: "leo", held: "leo", x: -7, z: 89, w: S, haltung: "steht", plausch: [
    p(0, "Der Topfdeckel ist ein Schild. Der Schild ist ein Topfdeckel. Ich esse immer sicher."),
    p(10, "Hab gehört, du brauchst manchmal wen, der vorne steht. Ich stehe gern."),
    p(26, "Eine Mühle? Mühle heißt Mehl. Mehl heißt Kuchen. Ich bin dabei."),
    p(39, "Ich hab vor dem Buffet Wache gehalten. Von innen.")],
    orte: [fest(-6, 100), { wenn: { nr: 35, z: ["an"], gast: true }, x: 65, z: -112, w: S }, { wenn: { nr: 35, z: TOR, bis: 38 }, x: 65, z: -112, w: S }] },
  hase: { name: "Rambo Rabbit", figur: "hase", held: "hase", x: -8, z: 104, w: S, haltung: "zappelt", plausch: [
    p(0, "Ich hab heute schon gewonnen. Gegen wen, klär ich noch."),
    p(10, "Der Flusenkönig? Hätte ich auch geschafft. In der Hälfte. Mit einer Möhre."),
    p(26, "Geheime Mühle, hoher Felsen, keine Einladung. Wann gehen wir?"),
    p(39, "Ich habe beim Tanzen gewonnen! Es war kein Wettbewerb. Jetzt schon.")],
    orte: [fest(6.5, 109), { wenn: { nr: 35, z: ["an"], gast: true }, x: 60, z: -111, w: S }, { wenn: { nr: 35, z: TOR, bis: 38 }, x: 60, z: -111, w: S }] },
  // spricht nur aus der Flasche, keine Figur in der Welt
  flasche: { name: "Flaschenpost", figur: null, x: -98, z: 78, w: S, haltung: "liegt", plausch: [p(0, "Die Flasche ist leer. Sie riecht noch ein bisschen nach Fuchs.")], orte: [] },
};
if (FERTIG2) for (const id in PLAUSCH1) PERSONEN1[id].plausch.push(...PLAUSCH1[id]);
export const PERSONEN = ZWEI ? PERSONEN2 : PERSONEN1;
/** Namen aus beiden Gebieten, für Questbuch und Karten */
export const PERSONENNAMEN = Object.fromEntries(Object.entries({ ...PERSONEN1, ...PERSONEN2 }).map(([id, p]) => [id, p.name]));

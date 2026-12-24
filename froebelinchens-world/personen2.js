// Personen in Überberg (nur Daten, Format wie personen.js). Neue Figuren: dachs, murmel, schildkroete, otter, vorrat. Alle übrigen sind schon gebacken.
const S = Math.PI, p = (nach, text) => ({ nach, text });
const fest = (x, z, w = S) => ({ wenn: { nr: 76, z: ["an", "bereit"] }, x, z, w });
const treppe = (x, z, w = S) => ({ wenn: { nr: 73, z: ["an", "bereit", "fertig"], bis: 75 }, x, z, w });
const DA = ["offen", "an", "bereit", "fertig"];
export const PERSONEN2 = {
  grummel: { name: "Grummel", figur: "dachs", x: 0, z: 83, w: S, haltung: "stolz", laden: "quest", rolle: "laden", plausch: [
    p(0, "Kesselbrück hat eine Brücke aus einem Kochtopf. Der Topf war im Haushalt nicht vorgesehen."),
    p(44, "Ich bin nicht grummelig. Ich heiße so. Das ist ein Unterschied, und er steht im Protokoll."),
    p(50, "Das Rathaus steht wieder. Fast an derselben Stelle. Die Aussicht hat gewonnen."),
    p(59, "Eine Frau mit Schürze? Sie hat mir als Kind einen Keks gegeben. Ich habe es nie gemeldet."),
    p(76, "Ich habe heute vor dem Frühstück drei Sachen gewünscht. Zwei davon waren Frühstück.")],
    orte: [fest(0, 85)] },
  tilda: { name: "Tilda", figur: "igel", x: -13, z: 98, w: S, haltung: "koecht", laden: true, rolle: "laden", plausch: [
    p(0, "Im Gasthaus Zum Topf ist immer was im Topf. Was genau, steht leider auf dem falschen Etikett."),
    p(46, "Diese Handschrift. Runde Bögen, fester Druck. So schreibt man Rezepte, keine Drohbriefe."),
    p(49, "Kompott hält sich bei uns jetzt genau elf Minuten. Rekord war vier."),
    p(66, "Vierzigtausend Gläser. Wer spült das alles?"),
    p(76, "Tante Vorrat hilft jetzt in der Küche. Sie hat meine Gewürze sortiert. Ich finde nichts mehr. Es ist perfekt.")],
    orte: [fest(-9, 95)] },
  olga: { name: "Olga", figur: "elefant", x: 28, z: 88, w: S, haltung: "steht", plausch: [
    p(0, "Meine Bäume tragen Gold. Leider nur als Laub. Davon kann man keinen Kuchen backen, ich habe es probiert."),
    p(45, "Der Rechen redet wieder mit mir. Wir haben beide Fehler gemacht."),
    p(47, "Ein neuer roter Apfel! Ich habe ihm nichts gesagt. Er soll in Ruhe rot werden."),
    p(65, "Vom Glashaus kommt warmer Wind. Meine Birnen ziehen sich schon aus."),
    p(76, "Ich habe mir laut einen zweiten Rechen gewünscht. Der erste nimmt es sportlich.")],
    orte: [fest(9, 95)] },
  piet: { name: "Piet", figur: "mops", x: 9, z: 106, w: S, haltung: "zappelt", plausch: [
    p(0, "Ich bin fünf. Und ein halb. Das Halbe ist das Wichtige."),
    p(44, "Ich flüster meine Wünsche jetzt in den Schuh. Da guckt keiner rein."),
    p(48, "Herr Stroh hat einen Orden. Ich hab auch einen. Meiner ist aus Käse."),
    p(58, "Ein Heuschober mit Beinen? Will ich sehen! Will ich reiten! Will ich haben!"),
    p(76, "Ich hab mir gewünscht, dass ich mir jeden Tag was wünschen darf. Schlau, oder?")],
    orte: [fest(5, 104)] },
  resi: { name: "Resi", figur: "murmel", x: -112, z: 8, w: S, haltung: "schwaermt", laden: true, rolle: "laden", plausch: [
    p(0, "Stille Alm heißt das hier, weil alle still sind, wenn ich rede. Also immer."),
    p(51, "Hast du das Abendrot gesehen? Ich hab ihm heute schon alles erzählt. Es ist rot geworden."),
    p(54, "In der Gondel bitte nicht schaukeln. Also, nicht mehr als ich."),
    p(55, "Tante Burgl schnarcht jetzt im Sitzen. Sie sagt, sie denkt nach. Sie denkt sehr laut."),
    p(59, "Sie hat uns damals den ganzen Vorrat geschenkt. Und wir haben nicht mal das Glas zurückgebracht."),
    p(76, "Ich hab beim Essen elf Minuten geschwiegen. Theo hat mitgezählt. Er ist noch dabei.")],
    orte: [fest(-6, 88)] },
  theo: { name: "Theo", figur: "schildkroete", x: 104, z: 10, w: S, haltung: "muede", laden: true, rolle: "laden", plausch: [
    p(0, "Guten … jetzt ist es schon Abend. Dann guten Abend."),
    p(61, "Die Bohnen haben mir einen Hut wachsen lassen. Er schnappt nur noch … aus Spaß."),
    p(62, "Man kann durch das Dach die Sterne sehen. Einer hat … gewinkt. Es war Momo."),
    p(65, "Der Teich hat wieder geöffnet. Ich schwimme jeden Morgen eine Bahn. Bis zum … Abend."),
    p(76, "Die Leute sagen, ich sei langsam. Ich war beim Nachtisch der Erste. Ich saß noch … vom Mittag.")],
    orte: [fest(7, 88)] },
  onda: { name: "Onda", figur: "otter", x: 49, z: -80, w: S, haltung: "stolz", laden: true, rolle: "laden", plausch: [
    p(0, "Leuchtturm, Onda, was gibt's? Kurz bitte, die Flut hat Termine."),
    p(69, "Vier Farben! Rot heißt Vorsicht, Blau heißt Willkommen, Gelb heißt Abendbrot. Grün hab ich vergessen."),
    p(71, "Es gibt jetzt eine Klingel. Ich hab dreimal geklingelt und bin weggerannt. Mit zweiundvierzig."),
    p(72, "Die kleinen Quallen leuchten nachts mit. Ich hab sie angestellt. Bezahlt wird in Keksen."),
    p(76, "Endlich wieder Gäste auf dem Strandweg. Der Turm ist richtig aufgeblüht. Er steht gerader.")],
    orte: [fest(12, 100, S * .85)] },
  vorrat: { name: "Tante Vorrat", figur: "vorrat", x: 7, z: 90, w: S, haltung: "koecht", laden: true, rolle: "laden", ab: { nr: 75, z: ["bereit", "fertig"] }, plausch: [
    p(0, "Hast du gegessen? Das war keine Frage."),
    p(75, "Ich habe das Einkochen aufgehört. Bis auf Marmelade. Und Gurken. Und ein bisschen Dienstag."),
    p(76, "Jeden Morgen schraube ich ein Glas auf. Heute war es „Drachen steigen“. Der Drache wohnt jetzt bei Olga.")],
    orte: [{ wenn: { nr: 75, z: ["bereit"] }, x: -8, z: -85, w: S }, fest(3, 86)] },
  mueller: { name: "Müller Fahl", figur: "mueller", x: -7, z: 86, w: S, haltung: "steht", rolle: "talente", plausch: [
    p(43, "Anja hat mir beigebracht, wie man anderen etwas beibringt. Schultern locker, sagt sie. Ich übe noch."),
    p(50, "Ein Wunsch im Glas. Ich habe meine wenigstens gemahlen. Das macht es nicht besser, ich weiß."),
    p(59, "Sie hat sich nicht geirrt, damals. Sie hat nur nicht gemerkt, dass es vorbei war."),
    p(66, "Zwölf Jahre habe ich gedacht, die Quelle sei meinetwegen leer. Jetzt schlafe ich wieder auf dem Rücken."),
    p(76, "Dienstags backe ich bei Paula, donnerstags hier. Mittwochs fliege ich. Ich habe einen vollen Kalender!")],
    orte: [fest(-3, 86), treppe(-17, -84), { wenn: { nr: 65, z: ["fertig"], bis: 73 }, x: 99, z: 22, w: S }, { wenn: { nr: 58, z: ["fertig"], bis: 60 }, x: -115, z: -31, w: S }] },
  momo: { name: "Momo", figur: "affe", x: 14, z: 110, w: S, haltung: "klettert", ab: { nr: 43, z: ["an", "bereit", "fertig"] }, plausch: [
    p(43, "Ich habe unterwegs eine Wolke angefasst. Sie war nass und hat sich beschwert."),
    p(56, "Ich hab dem Echo einen Witz erzählt. Es hat an der falschen Stelle gelacht. Viermal."),
    p(63, "Bananen mit Dach drüber! Die Leute hier haben alles, sie wissen es nur nicht."),
    p(76, "Ein Glas, das sich von innen aufschraubt. Ich hab die ganze Nacht nicht geschlafen. Ich hing falsch herum.")],
    orte: [fest(-9, 103), treppe(-7, -82), { wenn: { nr: 54, z: ["fertig"], bis: 56 }, x: -152, z: 32, w: S }, { wenn: { nr: 56, z: ["fertig"], bis: 73 }, x: 112, z: 8, w: S }] },
  mimi: { name: "Mimi", figur: "katze", x: -58, z: -74, w: S, haltung: "stolz", laden: "quest", rolle: "laden", ab: { nr: 67, z: DA }, plausch: [
    p(67, "Die Seerose Zwei ist unsinkbar. Die Seerose Eins war das auch, aber die hier meint es ernst."),
    p(68, "Zweiundzwanzig neue Bullaugen. Sie sieht jetzt aus wie ein Sieb. Ein stolzes Sieb."),
    p(70, "Auf einem der Teller stand mein Name. Ich war noch nie hier. Woher wusste sie das?"),
    p(76, "Ich habe eine Tafel über den ganzen Hafen vorgeschlagen. Man muss auch gönnen können. Nächstes Jahr.")],
    orte: [fest(10, 91), treppe(-19, -78)] },
  ferdi: { name: "Ferdi", figur: "fuchs", x: 34, z: -79, w: S, haltung: "heimlich", laden: true, rolle: "laden", ab: { nr: 69, z: ["fertig"] }, plausch: [
    p(69, "Ein Fuchs braucht auch mal Seeluft. Und eine Küste ohne Baylin, der mir auf die Pfoten schaut."),
    p(71, "Fußmatten! Weißt du, was die Leute alles unter Fußmatten legen? Ich habe jetzt eine Karte davon."),
    p(76, "Sie hat mir einen Teller hingestellt. Mit Namen. Ich habe ihn NICHT eingesteckt. Ich wollte, dass du das weißt.")],
    orte: [fest(-12, 90), treppe(-21, -84)] },
};
/** Neue Plaudereien für Personen im Hagebuttental, hängt personen.js an die vorhandenen an. */
export const PLAUSCH1 = {
  anja: [p(43, "Ein Wind aus Überberg! Ich hatte vergessen, wie der riecht. Nach Äpfeln und nach Fernweh."), p(76, "Die Quelle läuft über. Vor Freude. Ich habe trotzdem einen Eimer hingestellt.")],
  jensfant: [p(43, "Der Ballon war drüben! Ich habe ihm von unten sehr tapfer zugesehen."), p(76, "Ein leeres Glas, von innen aufgeschraubt? Und warum schauen dabei alle MICH an?")],
  anke: [p(76, "Vierzigtausend beschriftete Gläser, alphabetisch. Ich möchte diese Frau kennenlernen.")],
  paula: [p(76, "Sie kocht mit Zimt UND mit Geduld. Ich bin nicht neidisch. Ich frage nur nach dem Rezept.")],
};

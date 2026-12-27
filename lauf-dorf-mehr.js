// „Fröbelinchen rennt“ – Fröbeldorf, zweiter Teil: Aufgaben der Bewohner, drei kleine Spiele (Riesenrutsche, Verstecken, Backen) und das eigene Haus.
// lauf-dorf.js ruft mehr(X) einmal auf und reicht seine Bauteile und Zustände in X herein.
// Gespeichert wird in konto.dorf: auf { tag, l: [{ a Art, id Sache, von, an, r Zufallszahl, s 0 offen · 1 angenommen · 2 zurückbringen · 3 fertig, g gesammelt (Bits) }] },
// zeiten { rutsche, versteck, backen } Bestzeiten in Sekunden, spielt { tag, … } heute schon belohnt, haus { k: { Platz: Nummer }, b: ["bett2", …], da: 1 }. Kennungen nie ändern.

const LOHN = 25, SPIELLOHN = 20;
import { setze, syHtml } from "./symbole/symbole.js?v=1";

export const SPIELE = { spielplatz: { art: "rutsche", name: "Riesenrutsche" }, baumhaus: { art: "versteck", name: "Verstecken" }, cafe: { art: "backen", name: "Backen" } };

// Möbel und Farben: aussen = am Haus, v = Auswahl mit Name, Preis und zwei Farben. Nummer 0 der festen Dinge ist geschenkt.
export const KATALOG = [
  { id: "wand", bild: "🏠", name: "Hauswand", aussen: 1, fest: 1, v: [["Sonnengelb", 0, "#ffd98a", "#ffeec2"], ["Himbeere", 60, "#f08aa0", "#ffc2cc"], ["Meerblau", 60, "#6fb8dc", "#b8e4f4"], ["Minze", 60, "#7cc9a4", "#c4efd8"]] },
  { id: "dach", bild: "🔺", name: "Dach", aussen: 1, fest: 1, v: [["Ziegelrot", 0, "#d9584c", "#ee8068"], ["Türkis", 80, "#2f9f98", "#5cc7b8"], ["Lila", 80, "#7c5cc4", "#a48ae4"], ["Gold", 150, "#e8a02c", "#ffcf6a"]] },
  { id: "vor", bild: "🌻", name: "Vorgarten", aussen: 1, v: [["Blumenbeet", 80, "#ff9ab4", "#ffd24a"], ["Zaun mit Briefkasten", 100, "#fff1d6", "#ee6a5c"], ["Gartenbank", 120, "#a8683f", "#35aaa2"], ["Flamingos", 180, "#ff8aa8", "#ffc2cc"]] },
  { id: "tapete", bild: "🎨", name: "Tapete", fest: 1, v: [["Creme", 0, "#fff0d6", "#f6dcb4"], ["Rosa Streifen", 50, "#ffd0d6", "#f7a9b6"], ["Blaue Punkte", 50, "#cfe9f6", "#86c3e4"], ["Sternennacht", 90, "#4a4a8c", "#ffd76a"]] },
  { id: "boden", bild: "🟫", name: "Boden", fest: 1, v: [["Holzdielen", 0, "#c98a54", "#dba36c"], ["Schachbrett", 60, "#fff4e2", "#58a8a4"], ["Rosa Fliesen", 60, "#ffd8dc", "#f2a4b2"], ["Dunkles Holz", 60, "#7d4c34", "#935e42"]] },
  { id: "teppich", bild: "🧶", name: "Teppich", v: [["Runder Teppich", 40, "#ee6a5c", "#fff1d6"], ["Stern", 60, "#ffbe45", "#fff1d6"], ["Regenbogen", 90, "#ff7a72", "#6fc4e8"], ["Blume", 60, "#ff9ab4", "#ffd24a"]] },
  { id: "bett", bild: "🛏️", name: "Bett", fest: 1, v: [["Holzbett", 0, "#d99a62", "#7fc4e4"], ["Himmelbett", 200, "#fff1d6", "#ff9ab4"], ["Rennauto", 260, "#e8483c", "#ffd24a"], ["Wolkenbett", 300, "#ffffff", "#a8d4ff"]] },
  { id: "sofa", bild: "🛋️", name: "Sofa", v: [["Rotes Sofa", 90, "#e0564c", "#ff8a78"], ["Grünes Sofa", 90, "#4a9f62", "#8fd68a"], ["Hängesessel", 160, "#d99a62", "#fff1d6"], ["Törtchensessel", 220, "#ff9ab4", "#fff1d6"]] },
  { id: "tisch", bild: "🍰", name: "Tisch", v: [["Teetisch", 60, "#fff1d6", "#35aaa2"], ["Maltisch", 80, "#ffbe45", "#ee6a5c"], ["Pilztisch", 120, "#e0483c", "#fff1d6"], ["Aquarium", 240, "#58c4e8", "#ff8a3c"]] },
  { id: "lampe", bild: "💡", name: "Lampe", v: [["Stehlampe", 50, "#ffe2a0", "#a8683f"], ["Mondlampe", 100, "#fff0b8", "#5a5aa0"], ["Lichterbaum", 140, "#ffd27a", "#3f9a55"], ["Lavalampe", 120, "#ff7a9c", "#8a6ad0"]] },
  { id: "regal", bild: "📚", name: "Regal", v: [["Bücherregal", 80, "#a8683f", "#ee6a5c"], ["Spielzeugregal", 110, "#fff1d6", "#6fc4e8"], ["Pokalregal", 200, "#7d4c34", "#ffd24a"], ["Klavier", 320, "#4a3a5a", "#fff4e2"]] },
  { id: "bildw", bild: "🖼️", name: "Bild", v: [["Sonnenuntergang", 40, "#ff9a5c", "#8a6ad0"], ["Herz", 40, "#ffe0e4", "#e2466c"], ["Goldener Stern", 90, "#4a4a8c", "#ffd24a"], ["Kuckucksuhr", 140, "#a8683f", "#fff1d6"]] },
];

export function mehr(X) {
  const { T, W, LK, K, D, F, M, konto, ton, handy, wurzel, leute, plaetze, stufe, boden, ui, blick, teile, ENDE, huelle } = X, { Bau, busch, sternForm } = F, { kiste, rzyl, kugel, dach, fenster, tuer, toertchen, stange } = teile;
  const { sin, cos, PI, min, max, hypot, abs, random, floor } = Math, wahl = (a) => a[floor(random() * a.length)], e = (dt, q) => 1 - Math.exp(-dt * q);
  const HOLZ = "#a8683f", HOLZ2 = "#d99a62", CREME = "#fff1d6", KORALLE = "#ee6a5c", GOLD = "#ffbe45", TUERKIS = "#35aaa2", LILA = "#8a6ad0", STEIN = "#c9b8b4", GRUEN = "#3f9a55", HELL = "#a9d957";
  const zahl = (n) => floor(n).toLocaleString("de-DE"), sek = (t) => t.toFixed(1).replace(".", ","), grund = (x, z) => max(boden(z), LK.hoehe(x, z));
  const G = new T.Group(); wurzel.add(G); D.zeiten ||= {}; D.haus ||= {}; D.haus.k ||= {}; D.haus.b ||= [];
  const v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), m4 = new T.Matrix4();
  const mischen = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Oberfläche ----------
  const kasten = document.createElement("div"); kasten.className = "ld-mehr";
  kasten.innerHTML = `<div class="ld-zeit" hidden><b></b><small></small></div><p class="ld-start" hidden></p>
    <div class="ld-back" hidden><div class="ld-bestellung"></div><div class="ld-zutaten"><button type="button"></button><button type="button"></button><button type="button"></button></div></div>
    <div class="ld-fertig tafel" hidden role="dialog" aria-label="Ergebnis"><p class="ld-name"></p><p class="ld-ergebnis"></p><p class="ld-best"></p><button type="button" class="pill ld-nochmal">Nochmal</button><button type="button" class="pill ghost ld-genug">Fertig</button></div>
    <div class="ld-raum" hidden><div class="ld-auswahl"></div><p class="ld-moebel"><b></b><button type="button" class="pill"></button></p><div class="ld-faecher"></div></div>`;
  ui.append(kasten); const $ = (s) => kasten.querySelector(s), uhrK = $(".ld-zeit"), startK = $(".ld-start"), backK = $(".ld-back"), fertigK = $(".ld-fertig"), raumK = $(".ld-raum");
  const auftragPin = X.pin("ld-auftrag"), hausPin = X.pin("ld-hauspin"); hausPin.textContent = "Dein Haus"; hausPin.addEventListener("click", () => zumHaus());
  auftragPin.addEventListener("click", () => { const w = pinBei; if (w) X.zuWem(w, () => tippen(w)); }); let pinBei = null;

  // ---------- Aufgaben der Bewohner: drei am Tag ----------
  const SACHEN = {
    ball: (b) => b.add(kugel(.3, 12, 8), KORALLE, { ao: 0, oben: "#ffd24a" }).add(new T.TorusGeometry(.3, .035, 5, 18), CREME, { ao: 0 }), muetze: (b) => b.add(rzyl(.3, .3, .14, .05, 12), CREME, { y: -.14, ao: 0 }).add(kugel(.28, 12, 8), TUERKIS, { y: -.04, sy: 1.1, oben: "#7fdccc" }).add(kugel(.1, 8, 6), CREME, { y: .3, ao: 0 }),
    buch: (b) => b.add(kiste(.46, .6, .14), LILA, { rz: .15 }).add(kiste(.42, .54, .15), CREME, { x: .03, rz: .15, ao: 0 }).add(sternForm(.13, .5, .03), GOLD, { z: .1, rz: .15, ao: 0 }), teddy: (b) => { b.add(kugel(.24, 10, 8), "#b9794a", { y: -.12, sy: 1.1 }).add(kugel(.2, 10, 8), "#c98a58", { y: .22 }).add(kugel(.09, 8, 6), "#f0cfa0", { y: .18, z: .16, ao: 0 }); for (const u of [-1, 1]) b.add(kugel(.08, 7, 5), "#b9794a", { x: u * .15, y: .38 }).add(kugel(.09, 7, 5), "#b9794a", { x: u * .22, y: -.02 }).add(kugel(.1, 7, 5), "#b9794a", { x: u * .13, y: -.34, z: .1 }).add(kugel(.028, 6, 4), "#33222a", { x: u * .07, y: .26, z: .18, ao: 0 }); return b; },
    toertchen: (b) => (toertchen(b, 0, -.3, 0, .8), b), moehre: (b) => b.add(new T.ConeGeometry(.15, .62, 9).rotateX(PI), "#ff8a3c", { rz: .3, ao: 0 }).add(kugel(.15, 8, 6), GRUEN, { x: -.1, y: .38, oben: HELL }), farbe: (b) => b.add(rzyl(.22, .2, .38, .03, 12), "#dfe4ee", {}).add(rzyl(.2, .2, .05, .01, 12), "#e23a48", { y: .2, ao: 0 }).add(kugel(.09, 7, 5), "#e23a48", { x: .2, y: .1, sy: 1.8, ao: 0 }),
    fernglas: (b) => { for (const u of [-1, 1]) b.add(rzyl(.11, .15, .42, .03, 10), "#4a4a6a", { x: u * .15, rx: PI / 2 }).add(rzyl(.12, .12, .03, .01, 10), "#8fd8ff", { x: u * .15, z: .22, rx: PI / 2, ao: 0 }); return b.add(kiste(.2, .1, .14), GOLD, { ao: 0 }); },
    blume: (b) => { b.add(rzyl(.03, .03, .4, .01, 5), GRUEN, { y: -.2 }); for (let i = 0; i < 6; i++) b.add(kugel(.12, 7, 5), i % 2 ? "#ff8ab0" : "#ffb0c8", { x: cos(i * PI / 3) * .17, y: .1 + sin(i * PI / 3) * .17, sz: .5, ao: 0 }); return b.add(kugel(.11, 8, 6), "#ffd24a", { y: .1, z: .04, ao: 0 }); },
    murmel: (b) => b.add(kugel(.22, 12, 8), "#4fb4e8", { ao: 0, oben: "#d8f6ff" }).add(new T.TorusGeometry(.14, .05, 5, 12).rotateX(.8), "#ff8a3c", { ao: 0, s: 1.25 }), brief: (b) => b.add(kiste(.56, .38, .05), CREME, { ao: 0 }).add(sternForm(.09, .5, .03), "#e2466c", { z: .04, ao: 0 }).add(new T.ConeGeometry(.28, .2, 3).rotateX(PI), "#f0d8ac", { y: .09, z: .025, sz: .12, ao: 0 }),
  }, sacheG = {}, sacheN = {};
  const sache = (id) => { sacheG[id] ||= SACHEN[id](new Bau()).geo(); const m = new T.Mesh(sacheG[id], M.matt); m.castShadow = !handy; return m; };
  const ringG = new Bau().add(new T.TorusGeometry(.62, .045, 5, 26).rotateX(PI / 2), "#ffd76a", { ao: 0 }).geo();
  const WAS = {
    such: [{ id: "ball", n: "den Ball", b: "⚽", satz: "Mein Ball ist weg. Hilfst du mir suchen?" }, { id: "muetze", n: "die Mütze", b: "🧢", satz: "Der Wind hat meine Mütze mitgenommen. Suchst du sie?" }, { id: "buch", n: "das Buch", b: "📖", satz: "Wo habe ich nur mein Buch gelassen? Hilf mir suchen!" }, { id: "teddy", n: "den Teddy", b: "🧸", satz: "Mein Teddy liegt irgendwo im Dorf. Findest du ihn?" }],
    bring: [{ id: "toertchen", ort: "cafe", n: "das Törtchen", b: "🧁", satz: "Holst du mir ein Törtchen aus dem Café?" }, { id: "moehre", ort: "garten", n: "die Möhre", b: "🥕", satz: "Holst du mir eine Möhre aus dem Garten?" }, { id: "farbe", ort: "werkstatt", n: "die Farbe", b: "🎨", satz: "Ich brauche rote Farbe aus der Malwerkstatt." }, { id: "fernglas", ort: "baumhaus", n: "das Fernglas", b: "🔭", satz: "Mein Fernglas liegt noch am Baumhaus. Holst du es?" }],
    sammel: [{ id: "blume", n: "Blumen", alle: "den Strauß", b: "🌸", satz: "Ich möchte einen Strauß. Pflückst du mir fünf Blumen?" }, { id: "murmel", n: "Murmeln", alle: "die Murmeln", b: "🔵", satz: "Meine fünf Murmeln sind davongerollt!" }],
    brief: [{ id: "brief", n: "den Brief", b: "💌", satz: "" }],
  };
  const wasVon = (a) => (WAS[a.a] || []).find((q) => q.id === a.id);
  // Verstecke auf der Wiese zwischen den Bauplätzen, von vorn nach hinten
  const ORTE = [[-6.6, 5.2], [-7, -6.5], [-9, -8.2], [7, -11.1], [9, -12.6], [-7, -19.5], [-9, -21.2], [7, -24.1], [9, -25.6], [-7, -32.5], [-9, -34.2], [7, -37.1], [9, -38.6], [-7, -45.5], [7, -50.1]];
  const weit = () => { let n = 7; for (const p of plaetze) if (stufe(p.g)) n = max(n, ORTE.filter(([, z]) => z > p.g.z - 8).length); return n; };
  let aufgabe = null, dinge = [], traegt = null, tippZeit = 0, warmZeit = 0, frisch = null;
  const offeneAufgabe = () => (D.auf && D.auf.tag === X.heute() ? D.auf.l.find((a) => a.s < 3) : null), nummer = () => D.auf.l.indexOf(aufgabe) + 1;
  function neuerTag() {
    const arten = ["such", ...mischen(["bring", "sammel", "brief"]).slice(0, 2)], alt = D.auf ? D.auf.l.map((a) => a.id) : [];
    D.auf = { tag: X.heute(), l: mischen(arten).map((a) => { let l = WAS[a].filter((q) => !q.ort || stufe(plaetze.find((p) => p.g.id === q.ort).g)); if (!l.length) { a = "sammel"; l = WAS.sammel; } const n = l.filter((q) => !alt.includes(q.id)); const q = wahl(n.length ? n : l); alt.push(q.id); return { a, id: q.id, von: "", an: "", r: floor(random() * 1000), s: 0, g: 0 }; }) }; K.speichern();
  }
  const geht = (w) => { const q = X.wer(); return w !== q.ich && w !== q.geschenk && w !== q.wunsch && w.tun !== "balkon" && w.tun !== "bahn"; };
  // Wer die Aufgabe stellt, muss heute im Dorf sein, sonst übernimmt jemand anders
  function person(id, ausser) {
    let w = leute.find((q) => q.id === id && geht(q)); if (w) return w; const da = leute.filter((q) => geht(q) && q.id !== ausser); let frei = da.filter((q) => (q.tun === "gehen" || q.tun === "stehen") && !q.will && !q.paar && abs(q.x) < 3.2); if (!frei.length) frei = da; const p = X.wer().ich;
    return frei.sort((a, b) => abs(a.z - (p ? p.z - 5 : 0)) - abs(b.z - (p ? p.z - 5 : 0)))[0] || null;
  }
  const geber = () => { const a = aufgabe; if (!a) return null; const w = person(a.von, a.an); if (w && w.id !== a.von) { a.von = w.id; } return w; };
  const empfaenger = () => { const a = aufgabe; if (!a) return null; if (a.a !== "brief" || !a.s) return geber(); const w = person(a.an, a.von); if (w) a.an = w.id; return w; };
  const zielPerson = () => (!aufgabe ? null : aufgabe.s === 0 ? geber() : aufgabe.s === 2 || aufgabe.a === "brief" ? empfaenger() : null);
  function auslegen() {
    for (const d of dinge) G.remove(d.o); dinge = []; if (traegt) { G.remove(traegt); traegt = null; } const a = aufgabe; if (!a || !a.s) return;
    if (a.s === 2 || a.a === "brief") { traegt = sache(a.id); traegt.scale.setScalar(.8); G.add(traegt); return; }
    const lege = (x, z, i, r = 1.2) => { const o = new T.Group(), m = sache(a.id), ring = new T.Mesh(ringG, M.licht); ring.position.y = .06; o.add(m, ring); o.position.set(x, grund(x, z), z); G.add(o); dinge.push({ o, m, i, x, z, r }); };
    if (a.a === "bring") { const p = plaetze.find((q) => q.g.id === wasVon(a).ort); p.o.localToWorld(v1.set(1.1, 0, 4.3)); lege(v1.x, v1.z, 0); }
    else if (a.a === "such") { const [x, z] = ORTE[a.r % weit()]; lege(x, z, 0); }
    else { const n = weit(), s = a.r % n; for (let i = 0; i < 5; i++) if (!(a.g >> i & 1)) { const [x, z] = ORTE[(s + i) % n]; lege(x, z, i); } }
  }
  function annehmen(w) {
    const a = aufgabe, q = wasVon(a); if (!a || a.s || !q) return; a.von = w.id; a.s = 1; let satz = q.satz;
    if (a.a === "brief") { const m = leute.filter((p) => geht(p) && p !== w); const z = m.filter((p) => p.tun === "gehen" || p.tun === "stehen" || p.tun === "tun").sort((p, r) => abs(r.z - w.z) - abs(p.z - w.z))[0] || m[0]; if (!z) { a.s = 0; return; } a.an = z.id; satz = `Bringst du ${K.name(z.id)} diesen Brief?`; }
    X.sagen(w, satz, 4.5); w.winken = 2; ton.ring(); K.speichern(); auslegen(); X.anzeigen();
  }
  function abgeben(w) {
    const a = aufgabe; a.s = 3; const n = D.auf.l.filter((q) => q.s === 3).length; aufgabe = null; auslegen(); frisch = 2.5; if (w.tun !== "sitzen") w.huepf = 1.35; X.belohnen(w, LOHN, n === D.auf.l.length ? "Danke! Für heute ist alles geschafft." : "Danke!"); X.zeichen(w, ["😄", "❤️"]);
  }
  function tippen(w) {                                    // Bewohner angetippt oder erreicht
    if (!w || !aufgabe || w !== zielPerson()) return false; if (aufgabe.s === 0) annehmen(w); else abgeben(w); return true;
  }
  const naechstes = () => { const p = X.wer().ich; return p && dinge.length ? dinge.reduce((a, b) => (hypot(a.x - p.x, a.z - p.z) < hypot(b.x - p.x, b.z - p.z) ? a : b)) : null; };
  const zuDing = (d) => X.hinlaufen(d.x, d.z);
  function aufgabenSchritt(dt, t) {
    const p = X.wer().ich; if (!p || X.erst() || X.warten()) return; if (frisch && (frisch -= dt) > 0) return; frisch = null;
    if (!D.auf || D.auf.tag !== X.heute()) { neuerTag(); aufgabe = null; }
    if (!aufgabe) { aufgabe = offeneAufgabe() || null; if (aufgabe) { if (!wasVon(aufgabe) || aufgabe.a === "bring" && !stufe(plaetze.find((q) => q.g.id === wasVon(aufgabe).ort).g)) { aufgabe.s = 3; aufgabe = null; return; } auslegen(); X.anzeigen(); } }
    if (!aufgabe) return;
    for (const d of dinge) { d.m.position.y = .75 + sin(t * 2.6 + d.i) * .12; d.m.rotation.y = t * 1.3 + d.i; const s = 1 + sin(t * 4) * .08; d.o.children[1].scale.set(s, 1, s); }
    if (traegt) { p.g.getWorldPosition(v1); traegt.visible = !raum && !spiel; traegt.position.set(v1.x, v1.y + 2.75 + sin(t * 3) * .06, v1.z); traegt.rotation.y = t * 1.2; }
    if (raum || spiel) return; tippZeit = max(0, tippZeit - dt);
    const d = naechstes(); if (d && hypot(d.x - p.x, d.z - p.z) < d.r) {
      G.remove(d.o); dinge.splice(dinge.indexOf(d), 1); K.funken(d.x, d.o.position.y + .8, d.z, ["#ffd24a", "#ffe9a0", "#ffffff"], 14); ton.stern(5 - dinge.length); if (aufgabe.a === "sammel") aufgabe.g |= 1 << d.i;
      if (!dinge.length) { aufgabe.s = 2; ton.booster(); p.huepf = .9; auslegen(); } p.ziele = []; K.speichern(); X.anzeigen(); return;
    }
    const w = zielPerson(); if (w && aufgabe.s && p.v > .4) { w.g.getWorldPosition(v1); if (hypot(v1.x - p.x, v1.z - p.z) < 1.5 && v1.y < p.g.position.y + 1.4) { p.ziele = []; p.dann = null; abgeben(w); return; } }
    if (aufgabe.a === "such" && aufgabe.s === 1 && (warmZeit -= dt) < 0) { warmZeit = .3; X.ziel(); }
  }
  // Zeile für die Leiste unten: [Bild, Text, Knopf, Aktion, Klasse, Anteil, Kleintext]
  function leisteAktiv() {
    const a = aufgabe; if (!a || !a.s) return null; const q = wasVon(a), w = zielPerson(), p = X.wer().ich;
    if (w) return [q.b, `Bring ${K.name(w.id)} ${q.alle || q.n}`, "Hinlaufen", () => { const z = zielPerson(); if (z) X.zuWem(z, () => tippen(z)); }, "da"];
    const d = naechstes(); if (!d || !p) return null; const weg = hypot(d.x - p.x, d.z - p.z);
    if (a.a === "such") return ["🔎", `Such ${q.n}`, "Tipp", () => { tippZeit = 4; }, "", 1 - min(1, weg / 34), weg < 4.5 ? "Heiß! Ganz nah" : weg < 10 ? "Warm" : weg < 18 ? "Lauwarm" : "Kalt"];
    if (a.a === "bring") return [q.b, `Hol ${q.n}`, "Hinlaufen", () => zuDing(d)];
    return [q.b, `Sammle fünf ${q.n}`, "Hinlaufen", () => { const z = naechstes(); if (z) zuDing(z); }, "", (5 - dinge.length) / 5, `${5 - dinge.length} von 5`];
  }
  function leisteAngebot() { const w = aufgabe && !aufgabe.s ? geber() : null; return w ? ["❗", `${K.name(w.id)} braucht Hilfe`, "Helfen", () => { const z = geber(); if (z) X.zuWem(z, () => tippen(z)); }, "da", -1, `Aufgabe ${nummer()} von ${D.auf.l.length} · ♥\uFE0E und ${LOHN} ★`] : null; }
  const pfeilZiel = () => { if (spiel) return spiel.hilfe || null; if (!aufgabe || !aufgabe.s) return null; const w = zielPerson(); if (w) return w; const d = naechstes(); return d && (aufgabe.a !== "such" || tippZeit > 0) ? d : null; };
  const wartet = (w) => w.tun !== "gast" && !!aufgabe && !spiel && w === zielPerson();

  // ---------- Kleine Spiele: gemeinsamer Rahmen ----------
  let spiel = null; const gaeste = [];
  const BAHN = { rutsche: () => rutscheAn(), versteck: () => versteckAn(), backen: () => backenAn() }, LAEUFT = { rutsche: (dt, t) => rutscheSchritt(dt, t), versteck: (dt, t) => versteckSchritt(dt, t), backen: (dt, t) => backenSchritt(dt, t) };
  function holen(n) {                                      // n Bewohner für ein Spiel ausleihen
    const q = X.wer(), rang = (w) => (geht(w) ? 0 : w.tun === "balkon" ? 1 : w.tun === "bahn" ? 4 : w === q.wunsch ? 2 : 3);   // reichen die freien nicht, kommen die vom Balkon, die mit Wunsch und Geschenk und zuletzt der Fahrgast dazu
    const l = leute.filter((w) => w !== q.ich).sort((a, b) => rang(a) - rang(b)).slice(0, n); for (const w of l) { X.trennen(w); X.aufstehen(w); X.absteigen(w); w.ziele = []; w.will = null; w.tun = "gast"; w.winken = 0; gaeste.push(w); } return l;
  }
  function freigeben() { for (const w of gaeste) if (w.tun === "gast") { w.tun = "stehen"; w.zeit = .5 + random() * 2; w.g.visible = true; } gaeste.length = 0; }
  function start(art) {
    X.schliessen(); X.aussteigen(); aufraeumen(); const p = X.wer().ich; if (!p) return; p.ziele = []; p.dann = null; p.tut = null; spiel = { art, t: 0, vor: 2.4, strafe: 0, zurueck: [p.x, p.z] }; ui.classList.add("spielt"); fertigK.hidden = true; uhrK.hidden = false; BAHN[art](); spiel.zahl = 0; uhr(); ton.ring();
  }
  const REGEL = { rutsche: "Wische zu den Sternen für mehr Tempo", versteck: "Lauf dorthin, wo es wackelt", backen: "Bau den Kuchen von unten nach oben nach" };   // steht beim Herunterzählen unter der Uhr
  function uhr() { uhrK.firstChild.textContent = sek(spiel.t); uhrK.lastChild.textContent = (spiel.vor > 0 || spiel.t < 1.5) && REGEL[spiel.art] || spiel.text || ""; }
  function spielSchritt(dt, t) {
    const s = spiel; if (!s) return;
    if (s.vor > 0) { s.vor -= dt; const n = Math.ceil(s.vor / .8); if (n !== s.zahl) { s.zahl = n; startK.hidden = false; startK.textContent = n > 0 ? n : "Los!"; startK.style.animation = "none"; void startK.offsetWidth; startK.style.animation = ""; ton[n > 0 ? "ring" : "booster"](); } if (s.vor <= 0) setTimeout(() => { startK.hidden = true; }, 550); }
    else if (!s.fertig) s.t += dt; LAEUFT[s.art](dt, t); if (spiel === s && !s.fertig) uhr();
  }
  function geschafft() {
    const s = spiel, alt = +D.zeiten[s.art] || 0, zeit = Math.round(s.t * 10) / 10, neu = !alt || zeit < alt; s.fertig = true; uhr(); if (neu) D.zeiten[s.art] = zeit; if (!D.spielt || D.spielt.tag !== X.heute()) D.spielt = { tag: X.heute() };
    const lohn = D.spielt[s.art] ? 0 : SPIELLOHN; if (lohn) { D.spielt[s.art] = 1; konto.sterne += lohn; } K.speichern(); ton[neu ? "rekord" : "booster"]();
    s.nach = setTimeout(() => { if (spiel !== s) return; uhrK.hidden = true; backK.hidden = true; $(".ld-fertig .ld-name").textContent = neu ? "Neue Bestzeit!" : "Geschafft!"; $(".ld-ergebnis").textContent = `${sek(zeit)} s`; $(".ld-best").textContent = [neu ? (alt ? `Vorher ${sek(alt)} s` : "") : `Bestzeit ${sek(D.zeiten[s.art])} s`, lohn ? `+${lohn} ★` : `Morgen wieder +${SPIELLOHN} ★`].filter(Boolean).join(" · "); fertigK.hidden = false; X.anzeigen(); }, 1300);
  }
  function aufraeumen() {
    const s = spiel; if (!s) return; clearTimeout(s.nach); spiel = null; for (const o of s.weg || []) G.remove(o); freigeben(); const p = X.wer().ich; if (p) { p.tun = "held"; p.vx = p.vz = p.v = 0; [p.x, p.z] = s.zurueck; p.g.rotation.set(0, p.yaw, 0); p.f.koerper.rotation.x = 0; }
    for (const q of [uhrK, startK, backK, fertigK]) q.hidden = true; ui.classList.remove("spielt"); if (rutsche) rutsche.g.visible = false; blick.neu = true; X.anzeigen();
  }
  $(".ld-nochmal").addEventListener("click", () => spiel && start(spiel.art)); $(".ld-genug").addEventListener("click", () => aufraeumen());

  // ---------- Riesenrutsche: zwei Runden hoch über dem Dorf, dann in Schlangenlinien durch den Regenbogen ins Tal ----------
  let rutsche = null; const RR = 1.25, stand = 1.2;
  function rutscheBauen() {
    const p = []; for (let i = 0; i <= 18; i++) { const a = i * PI / 4; p.push([9 * sin(a), 39 - i * .86, -7 + 9 * cos(a)]); }
    p.push([7.5, 21.5, -17], [-3, 19.3, -25.5], [-7.5, 17.4, -34], [2, 14.8, -43], [7.5, 12.8, -51], [1, 10.2, -60]); for (const [x, h, z] of [[-4, 6.8, -69], [-1, 3.6, -79], [0, 1.6, -88], [0, .9, -96]]) p.push([x, boden(z) + h, z]);
    const k = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q)), false, "centripetal"); k.arcLengthDivisions = 600; const L = k.getLength(), n = Math.round(L / stand), O = [], R = [], N = [], V = [];
    for (let i = 0; i <= n; i++) { const o = k.getPointAt(i / n), v = k.getTangentAt(i / n), r = new T.Vector3().crossVectors(v, v3.set(0, 1, 0)).normalize(); O.push(o); V.push(v); R.push(r); N.push(new T.Vector3().crossVectors(r, v).normalize()); }
    const b = new Bau(), farben = [KORALLE, GOLD, TUERKIS, LILA], m = 7, W0 = 1.3, punkt = (i, a, r) => v1.copy(O[i]).addScaledVector(R[i], sin(a) * r).addScaledVector(N[i], RR - cos(a) * r);
    for (let s = 0; s < n; s += 6) {                      // Schale innen und außen, alle sieben Meter eine andere Farbe
      const z = min(n, s + 6), pos = [], nor = [], ix = []; for (const [r, u] of [[RR, -1], [RR + .09, 1]]) { const b0 = pos.length / 3; for (let i = s; i <= z; i++) for (let j = 0; j <= m; j++) { const a = -W0 + 2 * W0 * j / m; punkt(i, a, r); pos.push(v1.x, v1.y, v1.z); v2.copy(R[i]).multiplyScalar(sin(a) * u).addScaledVector(N[i], -cos(a) * u); nor.push(v2.x, v2.y, v2.z); } for (let i = 0; i < z - s; i++) for (let j = 0; j < m; j++) { const q = b0 + i * (m + 1) + j, w = q + m + 1; if (u < 0) ix.push(q, q + 1, w, q + 1, w + 1, w); else ix.push(q, w, q + 1, q + 1, w, w + 1); } }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); b.add(g, farben[(s / 6) % 4], { ao: 0 });
    }
    for (const u of [-1, 1]) { const q = []; for (let i = 0; i <= n; i += 3) { punkt(min(i, n), u * W0, RR + .04); q.push([v1.x, v1.y, v1.z]); } b.add(F.rohr(q, .1, floor(n * .8), 5), CREME, { ao: 0 }); }
    for (let i = 8; i < n - 12; i += 15) for (const u of [-1, 1]) {   // Luftballons tragen die Bahn
      punkt(i, u * W0, RR); const [x, y, z] = [v1.x, v1.y, v1.z]; for (let j = 0; j < 3; j++) { const X_ = x + R[i].x * u * (.4 + j * .35) + (j - 1) * .3, Y = y + 2.5 + (j % 2) * .7, Z = z + R[i].z * u * (.4 + j * .35); b.add(kugel(.42, 9, 7), farben[(i + j) % 4], { x: X_, y: Y, z: Z, sy: 1.18, oben: "#ffffff", ao: 0 }); stange(b, [x, y, z], [X_, Y - .45, Z], .014, CREME, { n: 4, ao: 0 }); }
    }
    const g = new T.Group(), netz = b.netz(M.matt, false); netz.frustumCulled = false; g.add(netz); G.add(g);
    const sg = new Bau().add(sternForm(.36, .5, .12), "#ffc93a", { ao: 0 }).geo(), kg = new Bau().add(kugel(.5, 12, 8), "#ffffff", { sy: .7, ao: .15, oben: "#ffffff" }).add(kugel(.3, 9, 7), "#e8f2ff", { x: .3, y: .1 }).add(kugel(.28, 9, 7), "#e8f2ff", { x: -.32, y: .05 }).geo(), dinge = [];
    // Sterne bringen Tempo. Sie liegen nie ganz außen, wohin die Fliehkraft trägt: ohne Lenken dauert es rund 20 s, gut gelenkt 14 s
    let k_ = 0; for (let s = 16; s < L - 14; s += 8.2, k_++) { const a = sin(k_ * 2.1) * .68; for (let j = 0; j < 3; j++) dinge.push({ s: s + j * 1.7, a, stern: true }); if (k_ % 2) dinge.push({ s: s + 1.7, a: a > 0 ? a - 1.05 : a + 1.05, stern: false }); if (k_ > 8 && k_ % 3 === 0) dinge.push({ s: s + 5.2, a: a * .4, stern: false }); }
    for (const d of dinge) { d.o = new T.Mesh(d.stern ? sg : kg, d.stern ? M.licht : M.matt); g.add(d.o); }
    rutsche = { g, L, n, O, R, N, V, dinge };
  }
  // Lage auf der Bahn: s Meter, Querwinkel a, h über der Schale
  function lage(s, a, h, ziel) {
    const { O, R, N, V, n, L } = rutsche, u = max(0, min(.9999, s / L)) * n, i = floor(u), f = u - i, o = ziel.o.copy(O[i]).lerp(O[i + 1], f), r = ziel.r.copy(R[i]).lerp(R[i + 1], f).normalize(), nn = ziel.n.copy(N[i]).lerp(N[i + 1], f).normalize(); ziel.v.copy(V[i]).lerp(V[i + 1], f).normalize();
    ziel.kruemmung = v3.copy(V[i + 1]).sub(V[i]).dot(r) / stand; ziel.p.copy(o).addScaledVector(r, sin(a) * (RR - h)).addScaledVector(nn, RR - cos(a) * (RR - h)); return ziel;
  }
  const leer = () => ({ o: new T.Vector3(), r: new T.Vector3(), n: new T.Vector3(), v: new T.Vector3(), p: new T.Vector3(), kruemmung: 0 }), L1 = leer(), L2 = leer(), L3 = leer();
  function rutscheAn() {
    if (!rutsche || rutsche.y !== boden(-60)) { if (rutsche) G.remove(rutsche.g); rutscheBauen(); rutsche.y = boden(-60); } rutsche.g.visible = true;
    Object.assign(spiel, { s: 6, v: 0, a: 0, za: 0, wackel: 0, sterne: 0, folge: 0, k: 1 }); for (const d of rutsche.dinge) { d.weg = false; lage(d.s, d.a, d.stern ? .5 : .28, L1); d.o.position.copy(L1.p); d.o.rotation.y = Math.atan2(L1.v.x, L1.v.z); }
    X.wer().ich.tun = "bahn";
  }
  function rutscheSchritt(dt, t) {
    const s = spiel, p = X.wer().ich, B = rutsche; if (!p) return;
    if (s.vor <= 0 && !s.fertig) {
      const tz = X.tasten; if (tz.size) s.za += ((tz.has("ArrowRight") || tz.has("KeyD") ? 1 : 0) - (tz.has("ArrowLeft") || tz.has("KeyA") ? 1 : 0)) * dt * 3.2; const soll = 9 + 3 * s.s / B.L; s.v += (soll - s.v) * e(dt, s.v < soll ? 1.6 : .35);
      s.za -= L1.kruemmung * s.v * s.v * dt * .03; s.za = max(-1.12, min(1.12, s.za)); s.a += (s.za - s.a) * e(dt, 9); s.s += s.v * dt; s.wackel = max(0, s.wackel - dt * 1.6);
      for (const d of B.dinge) if (!d.weg && abs(d.s - s.s) < .5 + s.v * dt * .5 && abs(d.a - s.a) < (d.stern ? .42 : .34)) {
        d.weg = true; if (d.stern) { s.v = min(21, s.v + 1.15); s.sterne++; ton.stern(s.folge++ % 6); if (s.sterne % 3 === 0) K.funken(d.o.position.x, d.o.position.y, d.o.position.z, ["#ffd24a", "#ffffff"], 5, .5); } else { s.v *= .65; s.wackel = 1; s.folge = 0; K.puff(d.o.position.x, d.o.position.y, d.o.position.z); ton.spur(); if (navigator.vibrate) navigator.vibrate(30); }
      }
      s.text = `Noch ${max(0, Math.round(B.L - 3 - s.s))} m`; if (s.s >= B.L - 3) { s.s = B.L - 3; geschafft(); K.funken(L1.p.x, L1.p.y + 2, L1.p.z, ["#ff6a8c", "#ffd24a", "#6fd3c4", "#ffffff"], 40); p.winken = 3; }
    }
    for (const d of B.dinge) { const w = d.s - s.s; d.o.visible = !d.weg && w > -1.4 && w < 35; if (d.o.visible) d.o.scale.setScalar(max(.01, min(1, (35 - w) / 6))); if (d.stern && d.o.visible) d.o.rotation.y += dt * 3; }
    lage(s.s, s.a, 0, L1); const c = cos(s.a), si = sin(s.a); v1.copy(L1.r).multiplyScalar(c).addScaledVector(L1.n, si); v2.copy(L1.n).multiplyScalar(c).addScaledVector(L1.r, -si); v3.copy(L1.v).negate(); m4.makeBasis(v1, v2, v3); p.g.quaternion.setFromRotationMatrix(m4); p.g.rotateZ(sin(t * 22) * .16 * s.wackel - (s.za - s.a) * .25);
    p.g.position.copy(L1.p).addScaledVector(v2, .14 - p.f.huefte); p.f.fleck.visible = false; p.g.visible = true;
  }
  huelle.addEventListener("pointerdown", (ev) => { if (spiel && spiel.art === "rutsche") spiel.finger = [ev.pointerId, ev.clientX]; });
  addEventListener("pointermove", (ev) => { const s = spiel; if (!s || !s.finger || s.finger[0] !== ev.pointerId) return; if (s.vor <= 0) s.za = max(-1.12, min(1.12, s.za + (ev.clientX - s.finger[1]) * .013)); s.finger[1] = ev.clientX; });

  // ---------- Verstecken: vier Bewohner sitzen in Büschen, Kisten und Zelten ----------
  const VERSTECKE = [ORTE[0], ORTE[1], ORTE[3], ORTE[5], ORTE[7], ORTE[9], ORTE[11], [-8.8, -9.8], [8.9, -28]], VART = [
    (b) => { for (const [x, y, z, r] of [[0, .55, 0, .95], [-.65, .45, .2, .7], [.7, .5, .1, .72], [.1, 1.05, -.1, .68]]) b.add(busch(r, x * 3 + 1, 2, .2), GRUEN, { x, y, z, oben: HELL, art: 1 }); for (let i = 0; i < 7; i++) b.add(kugel(.1, 6, 5), ["#ff9ab4", CREME, GOLD][i % 3], { x: cos(i * 2.2) * .8, y: .6 + (i % 3) * .3, z: .55 + sin(i) * .2, ao: 0 }); },
    (b) => { b.add(kiste(1.5, 1.35, 1.5, .08), TUERKIS, { y: .68, oben: "#7fdccc" }).add(kiste(1.62, .26, 1.62, .06), "#58c4b4", { y: 1.42, ao: 0 }); for (const r of [0, PI / 2]) b.add(kiste(.28, 1.6, 1.66, .02), GOLD, { y: .8, ry: r, ao: 0 }); for (const u of [-1, 1]) b.add(new T.TorusGeometry(.26, .08, 6, 14), GOLD, { x: u * .24, y: 1.78, rz: u * .5, ao: 0 }); },
    (b) => { for (let i = 0; i < 8; i++) b.add(new T.ConeGeometry(1.1, 2, 1, 1, true, i * PI / 4, PI / 4), i % 2 ? CREME : KORALLE, { y: 1, ao: .1, art: 3 }); b.add(kugel(.12, 8, 6), GOLD, { y: 2.05, ao: 0 }); },
  ], vartG = [];
  function versteckAn() {
    const s = spiel, p = X.wer().ich; s.weg = []; s.plaetze = VERSTECKE.map(([x, z], i) => { const g = vartG[i % 3] ||= (() => { const b = new Bau(); VART[i % 3](b); return b.geo(); })(), o = new T.Mesh(g, M.matt); o.castShadow = o.receiveShadow = true; o.position.set(x, grund(x, z) - .05, z); o.rotation.y = x < 0 ? .7 : -.7; G.add(o); s.weg.push(o); return { x, z, o, w: null, offen: 0, wackel: 0 }; });
    const l = holen(4); mischen([...s.plaetze]).slice(0, l.length).forEach((q, i) => { q.w = l[i]; q.w.x = q.x; q.w.z = q.z; q.w.versteckt = true; }); s.n = l.length; s.da = 0; s.hinweis = 2; p.x = 0; p.z = -15; p.yaw = 0; blick.gier = 0; blick.neu = true; s.text = `0 von ${s.n} gefunden`;
  }
  function versteckSchritt(dt) {
    const s = spiel, p = X.wer().ich; if (s.vor > 0) { for (const w of gaeste) w.g.visible = false; return; }
    if (!s.fertig && (s.hinweis -= dt) < 0) { s.hinweis = 1.7; const l = s.plaetze.filter((q) => q.w && !q.offen); if (l.length) { const q = l[(s.runde = (s.runde || 0) + 1) % l.length]; q.wackel = 1; X.zeichen(q.w, ["🤭", "👀", "🤫"]); } }
    if ((s.seit = (s.seit || 0) + dt) > 8 && !s.fertig) { const l = s.plaetze.filter((q) => q.w && !q.offen); s.hilfe = l.sort((a, b) => hypot(a.x - p.x, a.z - p.z) - hypot(b.x - p.x, b.z - p.z))[0] || null; } else s.hilfe = null;   // acht Sekunden nichts gefunden: der Pfeil am Boden hilft
    for (const q of s.plaetze) {
      q.wackel = max(0, q.wackel - dt * .9); q.o.rotation.z = sin(q.wackel * 24) * .09 * q.wackel;
      if (!q.offen && !s.fertig && hypot(q.x - p.x, q.z - p.z) < 1.9) {
        q.offen = .001; K.puff(q.x, q.o.position.y + .8, q.z); if (q.w) { const w = q.w; w.versteckt = false; w.g.visible = true; w.huepf = 1.35; w.winken = 3; w.yaw = Math.atan2(w.x - p.x, w.z - p.z); s.da++; s.seit = 0; s.text = `${s.da} von ${s.n} gefunden`; ton.booster(); X.zeichen(w, ["😆", "🎉"]); K.funken(q.x, q.o.position.y + 1, q.z, undefined, 16); if (s.da >= s.n) { geschafft(); s.zurueck = [p.x, p.z]; for (const g of gaeste) { g.huepf = 1.35; g.winken = 3; } } } else ton.spur();
      }
      if (q.offen && q.offen < 1) { q.offen = min(1, q.offen + dt * 3.5); q.o.scale.setScalar(max(.001, 1 - q.offen * q.offen)); if (q.offen === 1) q.o.visible = false; }
    }
    for (const w of gaeste) { if (w.versteckt) { w.g.visible = false; w.f.fleck.visible = false; } }
  }

  // ---------- Backen: Schicht für Schicht den bestellten Kuchen nachbauen ----------
  const ZUTAT = { b: ["#f4c27a", "#7a4630", "#ff9ab4"], c: ["#fff6e8", "#8fdcc4", "#f0607e"], t: ["🍒", "⭐", "🕯️"] }, MENGE = [1, 1, 2, 2, 3]; let backTisch = null; const schichtG = {};
  const tortenBild = (l) => `<span class="ld-torte">${l.map(([a, i]) => (a === "t" ? `<i>${syHtml(ZUTAT.t[i])}</i>` : `<i class="${a === "b" ? "b" : "c"}" style="background:${ZUTAT[a][i]}"></i>`)).reverse().join("")}</span>`;
  function schicht(a, i) {
    const g = schichtG[a + i] ||= (() => {
      const b = new Bau(), f = ZUTAT[a][i]; if (a === "b") b.add(rzyl(.5, .5, .26, .04, 16), f, { y: .13, art: 6 });
      else if (a === "c") { b.add(rzyl(.54, .54, .1, .04, 16), f, { y: .05, ao: 0 }); for (let k = 0; k < 9; k++) b.add(kugel(.11, 7, 5), f, { x: cos(k * .7) * .47, y: .0 - (k % 3) * .035, z: sin(k * .7) * .47, sy: 1.3, ao: 0 }); }
      else if (i === 0) for (let k = 0; k < 5; k++) b.add(kugel(.11, 9, 7), "#e23a48", { x: cos(k * 1.257) * .28, y: .1, z: sin(k * 1.257) * .28, oben: "#ff8a7a", ao: 0 }); else if (i === 1) b.add(sternForm(.34, .5, .1), "#ffd24a", { y: .32, ao: 0 });
      else for (let k = 0; k < 3; k++) b.add(rzyl(.045, .045, .34, .01, 7), ["#6fc4e8", "#ffd24a", "#a9d957"][k], { x: (k - 1) * .2, y: .17, z: (k % 2) * .12, ao: 0 }).add(kugel(.06, 7, 5), "#ffb030", { x: (k - 1) * .2, y: .4, z: (k % 2) * .12, sy: 1.6, ao: 0 });
      return b.geo(); })(); const m = new T.Mesh(g, M.matt); m.castShadow = !handy; return m;
  }
  function backenAn() {
    const s = spiel, p = plaetze.find((q) => q.g.id === "cafe"), o = s.o = new T.Group(); p.o.localToWorld(v1.set(0, 0, 5.4)); o.position.set(v1.x, grund(v1.x, v1.z), v1.z); o.rotation.y = p.g.ry; G.add(o); s.weg = [o];
    if (!backTisch) { const b = new Bau(); b.add(kiste(2.5, .12, 1.3, .05), CREME, { y: .92, ao: 0 }).add(kiste(2.3, .8, 1.1, .06), "#ff9ab4", { y: .46, oben: "#ffc2cc" }); for (let i = 0; i < 6; i++) b.add(rzyl(.21, .21, .06, .02, 10), i % 2 ? CREME : KORALLE, { x: -1.04 + i * .415, y: .82, z: .62, rx: PI / 2, ao: 0 }); b.add(rzyl(.66, .6, .05, .02, 18), "#ffffff", { y: 1.0, z: .1, ao: 0 }); for (const u of [-1, 1]) b.add(rzyl(.17, .13, .22, .03, 10), u < 0 ? TUERKIS : GOLD, { x: u * .98, y: 1.09, z: -.2 }); backTisch = b.geo(); }
    const tm = new T.Mesh(backTisch, M.matt); tm.castShadow = tm.receiveShadow = true; o.add(tm); s.kunden = holen(3); s.kunden.forEach((w, i) => { w.yaw = p.g.ry + PI; w.platz = i; }); const ich = X.wer().ich; o.localToWorld(v1.set(1.75, 0, .5)); ich.x = v1.x; ich.z = v1.z; ich.yaw = p.g.ry + .9; ich.vx = ich.vz = ich.v = 0;
    s.torten = MENGE.map((n) => { const l = []; for (let i = 0; i < n; i++) l.push(["b", floor(random() * 3)], ["c", floor(random() * 3)]); return [...l, ["t", floor(random() * 3)]]; }); s.nr = 0; s.k = 1; backK.hidden = false; tortenStart();
  }
  function tortenStart() {
    const s = spiel; s.i = 0; s.h = 1.03; s.stapel = new T.Group(); s.o.add(s.stapel); s.pause = 0; s.text = `Kuchen ${s.nr + 1} von ${s.torten.length}`; $(".ld-bestellung").innerHTML = tortenBild(s.torten[s.nr]); zutaten();
    s.kunden.forEach((w, i) => { const q = (i - s.nr % s.kunden.length + s.kunden.length) % s.kunden.length; s.o.localToWorld(v1.set([0, -1.25, 1.25][q], 0, [-1.15, -1.8, -1.8][q])); w.x = v1.x; w.z = v1.z; });
  }
  function zutaten() { const s = spiel, [a] = s.torten[s.nr][s.i]; [...$(".ld-zutaten").children].forEach((k, i) => { k.innerHTML = tortenBild([[a, i]]); k.setAttribute("aria-label", { b: ["Heller Boden", "Schokoboden", "Erdbeerboden"], c: ["Sahne", "Minzcreme", "Himbeercreme"], t: ["Kirschen", "Stern", "Kerzen"] }[a][i]); }); [...$(".ld-bestellung").querySelectorAll("i")].reverse().forEach((q, i) => q.classList.toggle("jetzt", i === s.i)); }
  [...$(".ld-zutaten").children].forEach((k, i) => k.addEventListener("pointerdown", () => {
    const s = spiel; if (!s || s.art !== "backen" || s.vor > 0 || s.fertig || s.pause > 0) return; const l = s.torten[s.nr], [a, r] = l[s.i];
    if (i !== r) { s.t += 2; s.text = "Falsche Schicht: +2 Sekunden"; k.classList.remove("falsch"); void k.offsetWidth; k.classList.add("falsch"); ton.spur(); if (navigator.vibrate) navigator.vibrate(40); return; }
    const m = schicht(a, i); m.position.y = s.h + 1.4; m.userData.y = s.h; s.stapel.add(m); s.h += a === "b" ? .26 : a === "c" ? .1 : 0; s.i++; s.text = `Kuchen ${s.nr + 1} von ${s.torten.length}`; ton.stern(s.i); if (s.i < l.length) { zutaten(); return; }
    const w = s.kunden[s.nr % s.kunden.length]; if (w) { w.huepf = 1.35; w.winken = 1.2; X.zeichen(w, ["😋", "❤️"]); } s.o.localToWorld(v1.set(0, 1.6, .1)); K.funken(v1.x, v1.y, v1.z, ["#ff9ab4", "#ffd24a", "#ffffff"], 14, .5); ton.booster(); s.nr++; if (s.nr >= s.torten.length) geschafft(); else s.pause = .55;
  }));
  function backenSchritt(dt) {
    const s = spiel; if (s.stapel) for (const m of s.stapel.children) m.position.y += (m.userData.y - m.position.y) * e(dt, 16); if (s.pause > 0) { s.stapel.position.y += dt * 1.2; s.stapel.scale.multiplyScalar(1 - dt * 1.8); if ((s.pause -= dt) <= 0) { s.o.remove(s.stapel); tortenStart(); } }
  }

  // ---------- Eigenes Haus ----------
  const H = { x: 6.5, z: 6.6, ry: -.62 }, TUER = 2.35, haus = new T.Group(), innen = new T.Group(); G.add(haus, innen); innen.visible = false; let raum = null, rauch = 0, hausStand = "", raumStand = "", hausBox = new T.Box3();
  const welche = (id, probe) => { if (probe && probe.id === id) return probe.i; const s = KATALOG.find((q) => q.id === id), n = D.haus.k[id]; return n >= 0 && n < s.v.length ? n : s.fest ? 0 : -1; }, gehoert = (s, i) => s.v[i][1] === 0 || D.haus.b.includes(s.id + i), farbe = (id, i) => KATALOG.find((q) => q.id === id).v[i].slice(2);
  const draussen = (x, z, y = 0) => v1.set(x, y, z).applyAxisAngle(v3.set(0, 1, 0), H.ry).add(v2.set(H.x, 0, H.z));
  function hausBauen(probe) {
    const s = ["wand", "dach", "vor"].map((q) => welche(q, probe)), k = s.join(); if (k === hausStand) return; hausStand = k; X.weg(haus); for (const o of [...haus.children]) { haus.remove(o); o.traverse((m) => m.geometry.dispose()); }
    const b = new Bau(), l = new Bau(), [w1, w2] = farbe("wand", s[0]), [d1, d2] = farbe("dach", s[1]);
    b.add(kiste(4.3, .5, 3.5, .08), STEIN, { y: .02, oben: "#f3e6de", art: 5 }).add(kiste(3.9, 2.3, 3.1, .08), w1, { y: 1.35, oben: w2, art: 4 }); dach(b, 4.3, 3.5, 1.5, 2.45, d1, d2, w2); for (const x of [-1.93, 1.93]) for (const z of [-1.53, 1.53]) b.add(kiste(.18, 2.3, .18), CREME, { x, y: 1.35, z, ao: 0 });
    tuer(b, 0, .26, 1.56, .95, 1.65, d1); fenster(b, l, -1.25, 1.4, 1.56, .75, .85); fenster(b, l, 1.25, 1.4, 1.56, .75, .85); teile.blumenkasten(b, -1.25, .82, 1.75, .9); teile.blumenkasten(b, 1.25, .82, 1.75, .9);
    b.add(kiste(1.5, .16, .8, .05), STEIN, { y: .12, z: 2.0, oben: "#f3e6de", art: 5 }).add(kiste(.55, 1.3, .55, .05), "#c9705c", { x: 1.2, y: 3.75, z: -.5, art: 5 }).add(kiste(.68, .16, .68, .04), CREME, { x: 1.2, y: 4.42, z: -.5, ao: 0 }).add(sternForm(.32, .5, .09), GOLD, { y: 3.05, z: 1.72, ao: 0 });
    if (W.weihnachten) { b.add(new T.TorusGeometry(.26, .08, 6, 14), GRUEN, { y: 1.45, z: 1.72, oben: HELL, art: 1 }); for (let i = 0; i < 6; i++) b.add(kugel(.045, 6, 4), "#e23a48", { x: cos(i * 1.05) * .26, y: 1.45 + sin(i * 1.05) * .26, z: 1.8, ao: 0 }); }
    for (let i = 0; i < 4; i++) b.add(rzyl(.42, .46, .1, .03, 10), STEIN, { x: -.1 + sin(i * 2) * .22, y: .03, z: 2.95 + i * .95, oben: "#f3e6de", art: 5 });
    const [f1, f2] = s[2] < 0 ? [] : farbe("vor", s[2]);
    if (s[2] === 0) for (const u of [-1, 1]) { b.add(kiste(1.5, .2, .8, .06), HOLZ, { x: u * 1.75, y: .1, z: 2.75, art: 2 }); for (let i = 0; i < 8; i++) { const x = u * 1.75 - .55 + (i % 4) * .37, z = 2.55 + floor(i / 4) * .36; b.add(kugel(.13, 6, 5), GRUEN, { x, y: .3, z, oben: HELL, art: 1 }).add(kugel(.1, 7, 5), [f1, f2, CREME][i % 3], { x, y: .5, z, ao: 0 }); } }
    if (s[2] === 1) { for (const u of [-1, 1]) for (let i = 0; i < 6; i++) { const x = u * (.95 + i * .32); b.add(kiste(.16, .7, .07, .02), f1, { x, y: .35, z: 3.3, ao: 0 }).add(new T.ConeGeometry(.11, .14, 4), f1, { x, y: .77, z: 3.3, ry: PI / 4, sz: .5, ao: 0 }); if (i < 5) b.add(kiste(.34, .07, .05), f1, { x: x + u * .16, y: .45, z: 3.28, ao: 0 }); } b.add(rzyl(.05, .05, .9, .01, 6), HOLZ, { x: 1.05, y: .45, z: 3.75 }).add(kiste(.34, .3, .5, .06), f2, { x: 1.05, y: 1.0, z: 3.75, oben: "#ff9a8a" }).add(kiste(.03, .22, .06, .01), GOLD, { x: 1.24, y: 1.15, z: 3.75, ao: 0 }); }
    if (s[2] === 2) { for (let i = 0; i < 3; i++) b.add(kiste(1.5, .07, .15, .02), f1, { x: 1.75, y: .48, z: 2.6 + i * .18, art: 2 }).add(kiste(1.5, .13, .06, .02), f1, { x: 1.75, y: .68 + i * .18, z: 2.45, rx: -.15, art: 2 }); for (const u of [-.62, .62]) b.add(kiste(.09, .5, .5, .02), f2, { x: 1.75 + u, y: .25, z: 2.75 }); b.add(kugel(.2, 9, 6), GOLD, { x: 1.4, y: .66, z: 2.7, sy: .8, ao: 0 }); }
    if (s[2] === 3) for (const [x, z, r] of [[-1.7, 2.9, .4], [1.65, 2.75, -.5], [2.15, 3.45, .3]]) { b.add(rzyl(.025, .025, .8, .01, 5), "#e8788c", { x, y: .4, z }).add(kugel(.28, 10, 7), f1, { x, y: .95, z, sx: 1.3, sz: .8, ry: r, oben: f2 }); const q = (a) => [x + cos(r) * a, z - sin(r) * a], [ax, az] = q(.3), [bx, bz] = q(.5), [cx, cz] = q(.38); b.add(F.rohr([[ax, 1.0, az], [bx, 1.25, bz], [cx, 1.5, cz], [bx, 1.62, bz]], .055, 10, 6), f1, { ao: 0 }).add(kugel(.1, 7, 5), f1, { x: bx, y: 1.62, z: bz, ao: 0 }).add(new T.ConeGeometry(.05, .16, 6).rotateX(PI), "#4a3a4a", { x: q(.6)[0], y: 1.54, z: q(.6)[1], ao: 0 }); }
    haus.add(b.netz(M.matt), l.netz(M.licht, false)); X.schattenGrob(haus); X.abstufen(haus);
  }
  const RB = 2.35, RT = 2.3, RH = 2.75;                  // Zimmer: halbe Breite, halbe Tiefe, Höhe; vorn (+z) offen
  const MOEBEL = {
    tapete(b, l, i, [f, g]) {
      const w = (br, x, z, ry) => { b.add(kiste(br, RH, .12, .02), f, { x, y: RH / 2, z, ry, ao: .08 }).add(kiste(br, .18, .16, .02), CREME, { x, y: .09, z, ry, ao: 0 }).add(kiste(br + .1, .1, .18, .02), CREME, { x, y: RH, z, ry, ao: 0 });
        const c = cos(ry), s = sin(ry), an = (u, y, geo, farbe) => b.add(geo, farbe, { x: x + u * c + s * .075, y, z: z - u * s + c * .075, ry, ao: 0 }); if (i === 1) for (let u = -br / 2 + .2; u < br / 2; u += .42) an(u, RH / 2 + .05, new T.BoxGeometry(.17, RH - .3, .01), g); if (i > 1) for (let a = 0; a < 6; a++) for (let e_ = 0; e_ < 4; e_++) { const u = -br / 2 + .42 + a * (br - .84) / 5 + (e_ % 2 ? .18 : -.12), y = .55 + e_ * .58; if (i === 2) an(u, y, new T.CircleGeometry(.085, 10), g); else if ((a + e_) % 2) an(u, y, sternForm(.09, .5, .02), g); } };
      w(RB * 2, 0, -RT, 0); w(RT * 2, -RB, 0, PI / 2); w(RT * 2, RB, 0, -PI / 2); fenster(b, l, -1.2, 1.72, -RT + .1, .8, .85);
    },
    boden(b, l, i, [f, g]) { b.add(kiste(RB * 2 + .3, 1.9, RT * 2 + .3, .05), CREME, { y: -1, art: 4 }); if (i === 0 || i === 3) for (let k = 0; k < 9; k++) b.add(kiste(RB * 2, .06, RT * 2 / 9 - .015, .01), k % 2 ? f : g, { y: -.02, z: -RT + (k + .5) * RT * 2 / 9, art: 2, ao: 0 }); else for (let a = 0; a < 7; a++) for (let c = 0; c < 7; c++) b.add(new T.BoxGeometry(RB * 2 / 7 - .012, .06, RT * 2 / 7 - .012), (a + c) % 2 ? f : g, { x: -RB + (a + .5) * RB * 2 / 7, y: -.02, z: -RT + (c + .5) * RT * 2 / 7, ao: 0 }); },
    teppich(b, l, i, [f, g]) {
      const o = { x: .1, z: .85, ao: 0, art: 3 }, r = (R, y, c) => b.add(rzyl(R, R, .03, .01, 26), c, { ...o, y }); if (i === 0) [1.25, 1.0, .75, .5, .25].forEach((R, k) => r(R, .03 + k * .008, k % 2 ? g : f)); if (i === 1) { r(1.28, .03, g); b.add(sternForm(1.2, .52, .03), f, { ...o, y: .055, rx: -PI / 2 }); }
      if (i === 2) ["#ff7a72", "#ffb35c", "#ffe07a", "#8fd68a", "#6fc4e8", "#a893ea"].forEach((c, k) => r(1.3 - k * .2, .03 + k * .008, c)); if (i === 3) { for (let k = 0; k < 8; k++) b.add(rzyl(.42, .42, .03, .01, 14), k % 2 ? f : "#ffc2d0", { ...o, x: o.x + cos(k * PI / 4) * .8, y: .03 + (k % 2) * .006, z: o.z + sin(k * PI / 4) * .8 }); r(.6, .05, g); }
    },
    bett(b, l, i, [f, g]) {
      const x = -1.62, z = -1.15, o = { x, z }; const decke = (c, y = .5) => b.add(kiste(1.16, .2, 1.35, .09), c, { x, y, z: z + .3, oben: "#ffffff", art: 3 }).add(kiste(.8, .16, .42, .07), "#ffffff", { x, y: y + .02, z: z - .68, art: 3, ao: 0 });
      if (i === 0) { b.add(kiste(1.26, .34, 2.1, .05), f, { ...o, y: .24, art: 2 }).add(kiste(1.3, 1.0, .12, .05), f, { x, y: .55, z: z - 1.04, art: 2 }).add(kiste(1.3, .6, .1, .05), f, { x, y: .35, z: z + 1.04, art: 2 }); decke(g); }
      if (i === 1) { b.add(kiste(1.26, .34, 2.1, .05), f, { ...o, y: .24 }); decke(g); for (const u of [-1, 1]) for (const w of [-1, 1]) b.add(rzyl(.05, .05, 2.2, .01, 7), GOLD, { x: x + u * .6, y: 1.1, z: z + w * 1.0 }); b.add(kiste(1.36, .12, 2.2, .04), g, { ...o, y: 2.22, oben: "#ffd0dc", art: 3 }); for (let k = 0; k < 6; k++) b.add(rzyl(.18, .18, .05, .02, 9), k % 2 ? g : "#ffd0dc", { x: x + .68, y: 2.13, z: z - .92 + k * .37, rz: PI / 2, ao: 0 }); for (const w of [-1, 1]) b.add(kiste(.08, 1.9, .3, .04), "#ffd0dc", { x: x + .6, y: 1.2, z: z + w * .85, art: 3 }); }
      if (i === 2) { b.add(kiste(1.24, .42, 2.3, .16), f, { ...o, y: .36, oben: "#ff7a68" }).add(kiste(1.1, .3, .3, .08), f, { x, y: .6, z: z - 1.0 }).add(kiste(1.3, .08, .3, .03), g, { x, y: .95, z: z - 1.08, ao: 0 }); decke(g, .58); for (const u of [-1, 1]) for (const w of [-.68, .72]) b.add(rzyl(.27, .27, .16, .04, 14), "#3a3346", { x: x + u * .62, y: .27, z: z + w, rz: PI / 2, ao: 0 }).add(rzyl(.12, .12, .18, .02, 10), "#f0f0f6", { x: x + u * .63, y: .27, z: z + w, rz: PI / 2, ao: 0 }); for (const u of [-1, 1]) l.add(kugel(.11, 8, 6), "#fff0b0", { x: x + u * .36, y: .42, z: z + 1.13, ao: 0 }); }
      if (i === 3) { for (let k = 0; k < 13; k++) { const w = k * 2 * PI / 13; b.add(kugel(.34, 9, 7), f, { x: x + cos(w) * .5, y: .3, z: z + sin(w) * .95, oben: "#ffffff", ao: .15 }); } decke(g, .52); for (const [a, c, r] of [[-.35, 1.0, .3], [0, 1.15, .38], [.35, 1.0, .3]]) b.add(kugel(r, 9, 7), f, { x: x + a, y: c - .2, z: z - 1.0, ao: .1 }); }
    },
    sofa(b, l, i, [f, g]) {
      const x = 1.78, z = .1; if (i < 2) { b.add(kiste(.95, .36, 1.9, .1), f, { x, y: .3, z, art: 3 }).add(kiste(.3, .8, 1.9, .12), f, { x: x + .36, y: .65, z, oben: g, art: 3 }); for (const u of [-1, 1]) b.add(kiste(.95, .55, .26, .1), f, { x, y: .45, z: z + u * .95, oben: g, art: 3 }).add(kiste(.62, .16, .78, .06), g, { x: x - .08, y: .54, z: z + u * .4, art: 3, ao: 0 }); b.add(kiste(.16, .4, .4, .07), GOLD, { x: x + .12, y: .8, z: z + .5, rz: -.25, art: 3, ao: 0 }); }
      if (i === 2) { b.add(rzyl(.5, .56, .08, .02, 16), f, { x, y: .06, z }); b.add(F.rohr([[x + .45, .05, z], [x + .62, 1.2, z], [x + .4, 2.1, z], [x, 2.15, z]], .055, 18, 6), f, { ao: 0, art: 2 }); b.add(new T.SphereGeometry(.68, 14, 9, 0, PI * 2, PI * .42, PI * .58), g, { x, y: 1.05, z, ao: 0, art: 3 }).add(new T.TorusGeometry(.66, .07, 6, 20).rotateX(PI / 2), f, { x, y: 1.2, z, ao: 0, art: 2 }).add(kugel(.5, 10, 6), KORALLE, { x, y: .58, z, sy: .35, art: 3, ao: 0 }); for (let k = 0; k < 3; k++) stange(b, [x + cos(k * 2.1) * .6, 1.2, z + sin(k * 2.1) * .6], [x, 2.12, z], .015, CREME, { n: 4 }); }
      if (i === 3) { b.add(rzyl(.62, .5, .5, .06, 18), "#c98148", { x, y: .25, z, oben: "#f0b070", art: 6 }); for (let k = 0; k < 7; k++) { const w = -1.7 + k * .57; b.add(kugel(.27, 9, 7), f, { x: x + cos(w) * .48, y: .72, z: z + sin(w) * .48, oben: g }); } b.add(kugel(.5, 12, 7), g, { x: x - .04, y: .5, z, sy: .3, ao: 0 }).add(kugel(.14, 9, 7), "#e23a48", { x: x + .5, y: 1.08, z, ao: 0 }); }
    },
    tisch(b, l, i, [f, g]) {
      const x = .25, z = -.3; if (i === 0) { b.add(rzyl(.5, .5, .07, .03, 18), f, { x, y: .56, z, ao: 0 }).add(rzyl(.07, .2, .52, .02, 10), HOLZ, { x, y: .28, z }).add(kugel(.15, 9, 7), g, { x, y: .72, z, oben: "#8fe0d4" }).add(rzyl(.03, .02, .16, .01, 6), g, { x: x + .18, y: .74, z, rz: -.9, ao: 0 }); toertchen(b, x - .28, .6, z + .1, .24); b.add(rzyl(.07, .05, .09, .01, 8), "#ffffff", { x: x + .1, y: .64, z: z + .28, ao: 0 }); }
      if (i === 1) { b.add(kiste(1.05, .07, .72, .03), f, { x, y: .56, z, ao: 0 }); for (const u of [-1, 1]) for (const w of [-1, 1]) b.add(rzyl(.045, .035, .54, .01, 7), g, { x: x + u * .43, y: .27, z: z + w * .28 }); b.add(kiste(.42, .015, .32, .01), "#ffffff", { x: x - .15, y: .6, z, ry: .2, ao: 0 }).add(kugel(.07, 7, 5), "#6fc4e8", { x: x - .15, y: .61, z, sy: .15, ao: 0 }).add(kugel(.05, 7, 5), g, { x: x - .05, y: .61, z: z + .06, sy: .15, ao: 0 }); for (let k = 0; k < 4; k++) b.add(rzyl(.02, .02, .24, .01, 5), [KORALLE, TUERKIS, LILA, GRUEN][k], { x: x + .28 + k * .05, y: .72, z: z - .14, rz: (k - 1.5) * .12, ao: 0 }); b.add(rzyl(.1, .08, .15, .02, 9), LILA, { x: x + .35, y: .66, z: z - .14, ao: 0 }); }
      if (i === 2) { b.add(rzyl(.16, .24, .5, .04, 12), g, { x, y: .25, z }).add(new T.SphereGeometry(.62, 16, 6, 0, PI * 2, 0, PI / 2), f, { x, y: .46, z, sy: .32, oben: "#ff7a68", ao: 0 }); for (let k = 0; k < 6; k++) b.add(kugel(.08, 7, 5), "#ffffff", { x: x + cos(k * 1.05) * .4, y: .59, z: z + sin(k * 1.05) * .4, sy: .5, ao: 0 }); toertchen(b, x, .64, z, .24, "#bfe9d8"); }
      if (i === 3) { b.add(kiste(1.05, .4, .62, .04), HOLZ, { x, y: .2, z, art: 2 }).add(kiste(1.05, .05, .62, .02), HOLZ2, { x, y: 1.02, z, ao: 0 }); l.add(kiste(.98, .58, .54, .03), "#7fd4f0", { x, y: .7, z, oben: "#d0f6ff", ao: 0 }); for (const [a, c, h] of [[-.2, .28, .78], [.22, .28, .62], [.02, .285, .9]]) b.add(kugel(.075, 8, 6), g, { x: x + a, y: h, z: z + c, sx: 1.4, sz: .4, ao: 0 }).add(new T.ConeGeometry(.06, .09, 4), g, { x: x + a - .13, y: h, z: z + c, rz: -PI / 2, sz: .3, ao: 0 }); for (const a of [-.35, .38]) b.add(rzyl(.02, .04, .35, .01, 5), GRUEN, { x: x + a, y: .6, z: z + .28, rz: a * .4, ao: 0 }); }
    },
    lampe(b, l, i, [f, g]) {
      const x = .02, z = -1.95; if (i === 0) { b.add(rzyl(.2, .22, .06, .02, 12), g, { x, y: .03, z }).add(rzyl(.03, .03, 1.45, .01, 7), g, { x, y: .75, z }); l.add(rzyl(.17, .3, .36, .02, 14), f, { x, y: 1.6, z, ao: 0 }); } if (i === 1) { b.add(rzyl(.24, .28, .1, .03, 12), g, { x, y: .05, z }).add(rzyl(.035, .035, .95, .01, 7), g, { x, y: .5, z }); l.add(new T.TorusGeometry(.32, .12, 8, 18, PI * 1.35), f, { x, y: 1.35, z, rz: PI * .85, ao: 0 }).add(sternForm(.12, .5, .05), "#ffffff", { x: x + .12, y: 1.42, z: z + .05, ao: 0 }); }
      if (i === 2) { b.add(rzyl(.2, .15, .28, .03, 10), KORALLE, { x, y: .14, z }).add(rzyl(.04, .05, .4, .01, 7), HOLZ, { x, y: .4, z }); for (let k = 0; k < 3; k++) b.add(busch(.42 - k * .1, k + 2, 2, .15), g, { x, y: .75 + k * .36, z, oben: HELL, art: 1 }); for (let k = 0; k < 11; k++) l.add(kugel(.05, 6, 4), k % 2 ? f : "#ffffff", { x: x + cos(k * 2.4) * (.42 - k * .025), y: .55 + k * .1, z: z + sin(k * 2.4) * (.42 - k * .025), ao: 0 }); }
      if (i === 3) { b.add(rzyl(.13, .22, .34, .03, 12), g, { x, y: .17, z }).add(rzyl(.05, .12, .16, .02, 12), g, { x, y: 1.33, z }); l.add(rzyl(.11, .17, .95, .03, 14), f, { x, y: .8, z, oben: "#ffd0a0", ao: 0 }); for (const [y, r] of [[.55, .1], [.82, .075], [1.05, .06]]) l.add(kugel(r, 8, 6), "#fff0c0", { x: x + .02, y, z: z + .1, ao: 0 }); }
    },
    regal(b, l, i, [f, g]) {
      const x = 1.38, z = -2.0, bunt = [KORALLE, GOLD, TUERKIS, LILA, "#6fc4e8", "#ff9ab4", GRUEN]; if (i < 3) { for (const u of [-1, 1]) b.add(kiste(.08, 1.75, .42, .02), f, { x: x + u * .72, y: .88, z, art: 2 }); for (let k = 0; k < 4; k++) b.add(kiste(1.44, .07, .42, .02), f, { x, y: .1 + k * .54, z, art: 2, ao: 0 }); b.add(kiste(1.44, 1.7, .05, .01), f, { x, y: .88, z: z - .2, art: 2 });
        for (let k = 0; k < 3; k++) { const y = .14 + k * .54; if (i === 0) for (let c = 0; c < 9; c++) { const h = .3 + ((c * 7 + k * 5) % 4) * .035; b.add(kiste(.11, h, .26, .01), bunt[(c * 3 + k) % 7], { x: x - .6 + c * .145, y: y + h / 2, z, ao: 0 }); } if (i === 1) for (let c = 0; c < 3; c++) { const X_ = x - .45 + c * .45, q = (c + k) % 3; if (q === 0) b.add(kugel(.15, 10, 7), bunt[k + c], { x: X_, y: y + .15, z, oben: CREME, ao: 0 }); else if (q === 1) for (let a = 0; a < 3; a++) b.add(kiste(.15, .13, .15, .02), bunt[(k + a * 2) % 7], { x: X_ + (a % 2) * .03, y: y + .07 + a * .13, z, ry: a * .4, ao: 0 }); else b.add(kugel(.12, 8, 6), "#b9794a", { x: X_, y: y + .12, z }).add(kugel(.1, 8, 6), "#c98a58", { x: X_, y: y + .3, z }).add(kugel(.04, 6, 4), "#b9794a", { x: X_ - .08, y: y + .38, z }).add(kugel(.04, 6, 4), "#b9794a", { x: X_ + .08, y: y + .38, z }); }
          if (i === 2) for (let c = 0; c < 3; c++) { const X_ = x - .45 + c * .45, s = 1 + ((c + k) % 2) * .15; b.add(kiste(.18, .07, .16, .01), "#4a3a4a", { x: X_, y: y + .035, z, ao: 0 }).add(rzyl(.025, .05, .12, .01, 7), g, { x: X_, y: y + .12, z, ao: 0 }).add(rzyl(.13 * s, .06, .18, .02, 12), g, { x: X_, y: y + .26, z, oben: "#fff0a8", ao: 0 }); for (const u of [-1, 1]) b.add(new T.TorusGeometry(.055, .015, 4, 9), g, { x: X_ + u * .14, y: y + .27, z, ao: 0 }); } } }
      if (i === 3) { b.add(kiste(1.5, 1.15, .42, .05), f, { x, y: .6, z: z - .02 }).add(kiste(1.5, .1, .72, .03), f, { x, y: .66, z: z + .16 }).add(kiste(1.36, .05, .2, .01), g, { x, y: .73, z: z + .38, ao: 0 }).add(kiste(.5, .34, .03, .01), g, { x, y: 1.0, z: z + .22, rx: -.15, ao: 0 }); for (let k = 0; k < 9; k++) if (k % 7 !== 2 && k % 7 !== 6) b.add(kiste(.06, .05, .12, .01), "#2a2234", { x: x - .56 + k * .14, y: .77, z: z + .34, ao: 0 }); for (const u of [-1, 1]) b.add(kiste(.09, .62, .09, .02), f, { x: x + u * .66, y: .31, z: z + .44 }); b.add(rzyl(.22, .2, .08, .03, 12), KORALLE, { x, y: .46, z: z + .78, ao: 0 }).add(rzyl(.05, .13, .42, .01, 8), f, { x, y: .21, z: z + .78 }); }
    },
    bildw(b, l, i, [f, g]) {
      const x = -.12, y = 2.02, z = -RT + .1; if (i < 3) { b.add(kiste(.86, .68, .07, .03), i === 2 ? GOLD : HOLZ, { x, y, z, art: 2, ao: 0 }).add(kiste(.72, .54, .03, .01), f, { x, y, z: z + .04, ao: 0, oben: i === 0 ? "#ffd98a" : f }); if (i === 0) b.add(new T.CircleGeometry(.13, 16), "#fff0b0", { x, y: y + .02, z: z + .062, ao: 0 }).add(kiste(.72, .2, .02, .01), g, { x, y: y - .17, z: z + .06, ao: 0 }); if (i === 1) { for (const u of [-1, 1]) b.add(kugel(.12, 10, 7), g, { x: x + u * .085, y: y + .06, z: z + .06, sz: .25, ao: 0 }); b.add(new T.ConeGeometry(.185, .27, 12).rotateX(PI), g, { x, y: y - .1, z: z + .06, sz: .2, ao: 0 }); } if (i === 2) b.add(sternForm(.22, .5, .04), g, { x, y, z: z + .08, ao: 0 }); }
      else { b.add(kiste(.56, .6, .22, .04), f, { x, y: y - .05, z: z + .06, art: 2 }); for (const u of [-1, 1]) b.add(kiste(.48, .07, .32, .02), "#7d4c34", { x: x + u * .18, y: y + .34, z: z + .08, rz: -u * .62, ao: 0 }); b.add(rzyl(.18, .18, .03, .01, 16), g, { x, y: y - .08, z: z + .18, rx: PI / 2, ao: 0 }).add(kiste(.02, .13, .02, .005), "#33222a", { x, y: y - .03, z: z + .21, ao: 0 }).add(kiste(.1, .02, .02, .005), "#33222a", { x: x + .04, y: y - .08, z: z + .21, ao: 0 }).add(kugel(.07, 8, 6), GOLD, { x, y: y + .2, z: z + .2, ao: 0 }); for (const u of [-1, 1]) b.add(rzyl(.012, .012, .5, .005, 4), GOLD, { x: x + u * .1, y: y - .58, z: z + .08, ao: 0 }).add(new T.ConeGeometry(.05, .16, 7), "#7d4c34", { x: x + u * .1, y: y - .85 - u * .06, z: z + .08, ao: 0 }); }
    },
  };
  function raumBauen(probe) {
    const l = KATALOG.filter((s) => !s.aussen).map((s) => [s.id, welche(s.id, probe)]), k = l.join("|"); if (k === raumStand) return; raumStand = k; for (const o of [...innen.children]) { innen.remove(o); o.geometry.dispose(); }
    const huelle_ = new Bau(), moebel = new Bau(), licht = new Bau(); for (const [id, i] of l) if (i >= 0) MOEBEL[id](id === "tapete" || id === "boden" ? huelle_ : moebel, licht, i, farbe(id, i)); innen.add(huelle_.netz(M.matt, false), moebel.netz(M.matt)); if (licht.p.length) innen.add(licht.netz(M.licht, false));
  }
  const PLATZ = { bett: [-1.0, .62, -.8, PI / 2 + PI, true], sofa: [1.55, .62, .1, PI / 2, true] }, STEHT = [-.55, 0, 1.15, PI, false];   // wo die Figur hingeht: x, y, z, Blick (0 schaut nach hinten), sitzt
  function zumHaus() { const p = X.wer().ich; if (!p) return; draussen(0, 3.2); const x = v1.x, z = v1.z; if (hypot(p.x - x, p.z - z) < 2.4) { raumAuf(); return; } X.hinlaufen(x, z, raumAuf, p.z < 3 && abs(p.x) < 6 ? [[0, 8.4]] : []); }
  function raumAuf() {
    const p = X.wer().ich; if (!p || raum || spiel) return; X.schliessen(); X.aussteigen(); D.haus.da = 1; raum = { fach: KATALOG.find((q) => q.id === "bett"), probe: null, x: -.4, z: 2.0, y: 0, ziel: STEHT, sitzt: false }; p.ziele = []; p.dann = null; p.v = 0; ui.classList.add("wohnt"); raumK.hidden = false; raumBauen(); innen.visible = true; ton.spur(); K.speichern(); blick.neu = true; raumZeigen();
  }
  function raumZu() { if (!raum) return; const p = X.wer().ich; raum = null; hausBauen(); raumBauen(); innen.visible = false; haus.visible = true; raumK.hidden = true; ui.classList.remove("wohnt"); if (p) { draussen(0, 3.4); p.tun = "held"; p.x = v1.x; p.z = v1.z; p.yaw = H.ry + PI; p.v = p.vx = p.vz = 0; p.f.fleck.visible = true; } blick.gier = blick.auto = 0; blick.neu = true; X.anzeigen(); }
  const fachK = $(".ld-faecher"), wahlK = $(".ld-auswahl"), kaufK = $(".ld-moebel button");
  for (const s of KATALOG) { const k = document.createElement("button"); k.type = "button"; setze(k, s.bild); k.setAttribute("aria-label", s.name); k.addEventListener("click", () => { if (!raum) return; raum.fach = s; raum.probe = null; ton.spur(); nehmen(); }); fachK.append(k); }
  for (let i = 0; i < 4; i++) { const k = document.createElement("button"); k.type = "button"; k.innerHTML = "<i></i><small></small>"; k.addEventListener("click", () => raum && probieren(i)); wahlK.append(k); }
  function nehmen() { const r = raum; hausBauen(r.probe); raumBauen(r.probe); const i = welche(r.fach.id, r.probe); r.ziel = i >= 0 && PLATZ[r.fach.id] || STEHT; raumZeigen(); }
  function probieren(i) {
    const r = raum, s = r.fach; if (gehoert(s, i)) { if (!s.fest && welche(s.id) === i && !r.probe) D.haus.k[s.id] = -1; else D.haus.k[s.id] = i; r.probe = null; K.speichern(); ton.stern(i); } else { r.probe = { id: s.id, i }; ton.spur(); } nehmen();   // Eigenes noch einmal antippen räumt es weg
  }
  kaufK.addEventListener("click", () => {
    const r = raum; if (!r || !r.probe) return; const s = r.fach, i = r.probe.i, preis = s.v[i][1]; if (konto.sterne < preis) { K.laufen(); return; } konto.sterne -= preis; D.haus.b.push(s.id + i); D.haus.k[s.id] = i; r.probe = null; K.speichern(); ton.rekord(); if (navigator.vibrate) navigator.vibrate(30);
    draussen(0, .5); K.funken(v1.x, innen.position.y + 1.6, v1.z, [...s.v[i].slice(2), "#ffd24a", "#ffffff"], 26, .7); const p = X.wer().ich; if (p) { p.huepf = 1.35; p.winken = 2; } nehmen(); X.anzeigen(); X.plus();
  });
  function raumZeigen() {
    const r = raum, s = r.fach, i = welche(s.id, r.probe); [...fachK.children].forEach((k, n) => k.classList.toggle("an", KATALOG[n] === s)); [...wahlK.children].forEach((k, n) => { const v = s.v[n], da = gehoert(s, n); k.firstChild.style.background = `linear-gradient(135deg, ${v[2]} 52%, ${v[3]} 52%)`; setze(k.lastChild, da ? (welche(s.id) === n ? "✓" : "") : `${v[1]} ★`); k.classList.toggle("an", n === i); k.classList.toggle("da", da); k.setAttribute("aria-label", `${v[0]}${da ? "" : `, ${v[1]} Sterne`}`); });
    $(".ld-moebel b").textContent = i >= 0 ? s.v[i][0] : s.name; kaufK.hidden = !r.probe; if (r.probe) { const f = s.v[i][1] - konto.sterne; setze(kaufK, f > 0 ? `Noch ${zahl(f)} ★ holen` : `Kaufen · ${s.v[i][1]} ★`); }
  }
  function raumSchritt(dt, t) {
    const p = X.wer().ich, r = raum; if (!r || !p) return; const aussen = !!r.fach.aussen; innen.visible = !aussen; haus.visible = aussen; const [x, y, z, ry, sitzt] = aussen ? [-1.5, 0, 4.1, PI, false] : r.ziel, o = innen.position; if (r.war !== aussen) { r.war = aussen; r.x = aussen ? x : -.4; r.z = aussen ? z : 2.0; }
    const vor = sitzt ? [x + (x < 0 ? .75 : -.75), z] : [x, z]; if (r.da !== r.ziel) { r.da = r.ziel; r.sitzt = false; } const dx = vor[0] - r.x, dz = vor[1] - r.z, d = hypot(dx, dz), geht = !r.sitzt && d > .06; let yaw = ry;
    if (geht) { const s = min(d, 2.6 * dt); r.x += dx / d * s; r.z += dz / d * s; yaw = Math.atan2(-dx, -dz); p.v = 2.4; p.lauf += 2.4 * dt * 2.7; } else { p.v = 0; if (sitzt) r.sitzt = true; }
    p.tun = r.sitzt ? "bahn" : "held"; r.yaw = (r.yaw ?? PI) + Math.atan2(sin(yaw - (r.yaw ?? PI)), cos(yaw - (r.yaw ?? PI))) * e(dt, 10); const X_ = r.sitzt ? x : r.x, Z = r.sitzt ? z : r.z, hoch = p.huepf ? abs(sin(p.huepf * 7)) * .28 : 0; draussen(X_, Z); p.g.position.set(v1.x, (aussen ? grund(v1.x, v1.z) : o.y + .02) + (r.sitzt ? y - p.f.huefte + .1 : 0) + hoch, v1.z); p.g.rotation.set(0, H.ry + r.yaw, 0); p.f.fleck.visible = false; p.g.visible = true;
  }

  // ---------- Kamera für Spiele und Haus: füllt ort und ziel, liefert die Nachführung (0 = nicht zuständig) ----------
  function kamera(dt, hoch, ort, ziel) {
    if (raum) { const a = raum.fach.aussen; draussen(0, a ? (hoch ? 12.5 : 10) : hoch ? 10.4 : 8.6); ort.copy(v1); ort.y = innen.position.y + (a ? 3.6 : 4.9); draussen(0, a ? .6 : -.4); ziel.copy(v1); ziel.y = innen.position.y + (a ? .9 : .75); return e(dt, 6); }
    const s = spiel; if (!s) return 0;
    if (s.art === "rutsche") { s.k = min(1, (s.vor > 0 ? .06 : (s.kk = min(1, (s.kk || .1) + dt)))); if (s.fertig) { lage(rutsche.L - 3, 0, 0, L2); ort.copy(L2.p).addScaledVector(L2.v, 6.5).addScaledVector(L2.r, 1.5); ort.y += 2.3; ziel.copy(L2.p); ziel.y += 1; return e(dt, 3); } lage(s.s, s.a * .35, 0, L2); lage(max(0, s.s - 5), 0, 0, L3); ort.copy(L2.p).addScaledVector(L2.v, -5.4).lerp(L3.p, .4); ort.addScaledVector(L2.n, 3.2); ziel.copy(L2.p).addScaledVector(L2.v, 3.2).addScaledVector(L2.n, .7); return s.vor > 0 && s.t === 0 ? e(dt, 4) : 1; }
    if (s.art === "backen") { v1.set(0, hoch ? 3.3 : 2.9, hoch ? 5.6 : 4.8); s.o.localToWorld(v1); ort.copy(v1); s.o.localToWorld(v1.set(0, 1.35, -.6)); ziel.copy(v1); return e(dt, 5); }
    return 0;
  }

  const sperrt = () => !!raum || !!spiel && (spiel.art !== "versteck" || spiel.vor > 0 || !!spiel.fertig);
  return {
    sperrt, spielt: () => !!spiel || !!raum, rutscht: () => !!spiel && spiel.art === "rutsche", wohnt: () => !!raum, nah: () => !!raum, eng: () => !!raum || !!spiel && spiel.art === "backen", kamera, tippen, wartet, leisteAktiv, leisteAngebot, pfeilZiel, start, zumHaus,
    hausNeu: () => !D.haus.da && !X.erst(), hausNah: (w) => { draussen(0, 3.0); return hypot(v1.x - w.x, v1.z - w.z) < 2.3; }, hausBox: () => hausBox, hausZeigen: (z) => { haus.visible = z; }, haus: H,
    // Verdeckt die Rutsche das Bild? Nur im Spiel zeigen. Weg vom Haus: Umriss wie bei den Gebäuden
    anstossen(w) {
      const c = cos(H.ry), s = sin(H.ry), dx = w.x - H.x, dz = w.z - H.z; if (abs(dx) + abs(dz) > 7) return; let x = dx * c - dz * s, z = dx * s + dz * c; const B = 2.5, h = -2.1, v = 2.1; if (abs(x) > B || z < h || z > v) return;
      const a = B - abs(x), b = z - h, d = v - z; if (d <= a && d <= b) z = v; else if (a <= b) x = (x < 0 ? -1 : 1) * B; else z = h; w.x = H.x + x * c + z * s; w.z = H.z - x * s + z * c;
    },
    raus() { if (spiel) { aufraeumen(); return true; } if (raum) { raumZu(); return true; } return false; },
    auf() { const y = grund(H.x, H.z); haus.position.set(H.x, y, H.z); haus.rotation.y = H.ry; innen.position.set(H.x, y + 1.25, H.z); innen.rotation.y = H.ry; hausBox.min.set(H.x - 2.2, y, H.z - 2.2); hausBox.max.set(H.x + 2.2, y + 4.4, H.z + 2.2); hausBauen(); haus.visible = true; aufgabe = null; frisch = null; auslegen(); },
    zu() { if (raum) raumZu(); aufraeumen(); aufgabe = null; auslegen(); pinBei = null; },
    schritt(dt, t) {
      aufgabenSchritt(dt, t); spielSchritt(dt, t); raumSchritt(dt, t); if (rutsche && !(spiel && spiel.art === "rutsche")) rutsche.g.visible = false;
      if (!spiel && haus.visible && (rauch -= dt) < 0) { rauch = 1.1; draussen(1.2, -.5); K.puff(v1.x, haus.position.y + 4.6, v1.z); }
    },
    pins(kam, still) {
      const w = still || raum || spiel ? null : zielPerson(); pinBei = w; if (w) { const s = aufgabe.s ? wasVon(aufgabe).b : "!"; if (auftragPin.dataset.a !== s) { auftragPin.dataset.a = s; auftragPin.innerHTML = `<i>${syHtml(s)}</i>`; auftragPin.setAttribute("aria-label", aufgabe.s ? "Abgeben" : "Aufgabe annehmen"); } w.g.getWorldPosition(v1); X.setzePin(auftragPin, v1.x, v1.y + 1.9, v1.z, kam, w !== X.wer().redner); } else auftragPin.style.visibility = "hidden";
      const zeig = !still && !raum && !spiel && !D.haus.da && !X.erst(); X.setzePin(hausPin, H.x, haus.position.y + 4.6, H.z, kam, zeig);
    },
    lohnHeute: (art) => (D.spielt && D.spielt.tag === X.heute() && D.spielt[art] ? "" : `Heute +${SPIELLOHN} ★`),
    bestzeit: (art) => (D.zeiten[art] ? `Bestzeit ${sek(+D.zeiten[art])} s` : ""),
    pruefen: { get aufgabe() { return aufgabe; }, get dinge() { return dinge; }, get spiel() { return spiel; }, get raum() { return raum; }, get rutsche() { return rutsche; }, person: zielPerson, raumAuf, raumZu, nehmen, KATALOG },
  };
}

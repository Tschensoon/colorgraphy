// Fröbelinchens World – Anzeige, Menü, Gespräche, Läden. Kein three.js: gerechnet wird nur mit den Matrizen der Kamera.
// Seite: Leinwand #bild, Oberfläche #ui, Ladebild #laden (verschwindet beim ersten update).
//
// baueOberflaeche(R, tun). R darf anfangs null sein (Titelbild), update übernimmt immer das zuletzt gegebene R.
// tun setzt spiel.js um, jede Angabe darf fehlen, Rückgabe nur wo genannt:
//   start(platz, held)      platz 0–2; held = neues Spiel mit "giraffe"|"leo"|"hase", null = gespeicherten Stand fortsetzen
//   waehleHeld(held|null)   Heldenwahl zeigt diesen Helden im freien Fenster; null = Wahl verlassen, wieder Titelbild
//   pause(), weiter()       Menü, Laden oder Gespräch geht auf / alles wieder zu
//   figur(an) → boolean     Ausrüstung offen: Kamera vor den Helden, frei sind die oberen 44 % des Bilds. false = kein Bild möglich
//   zumTitel()              speichern und zurück; spiel.js ruft danach titel()
//   faehigkeit(id), trank(id), reiten()      Knöpfe im Spiel; fehlen sie, gehen die Aufrufe an R.wirke, R.sachen.trinke, R.reite
//   ziehen(e)               Daumen zieht auf einem Knopf weiter: e = { type: "pointerdown"|"pointermove"|"pointercancel", pointerId, clientX, clientY, timeStamp }; pointerdown trägt den Aufsetzpunkt, am Ende kommt immer pointercancel (kein Tippen)
//   spur()                  3 Sekunden Funkenspur zum Ziel
//   qualitaet("auto"|"schoen"|"sparsam"), ton({ musik, klang }), haende("rechts"|"links"), zahlen(an)   bei Änderung und einmal beim Aufbau
//   reise(ort)              kurz vor einer Ballonreise ("dorf"|"stegheim"|"hoehen"); versetzt wird danach über R.quests.waehle
//   gespraech(person|null)  Gespräch beginnt / ist ganz zu Ende
//   blase(wer, text)        diese Sprechblase beginnt (Kamera, Mund, ton.sprich); wer kann der Held oder "?" sein
//   szeneWeiter()           Szene überspringen
//   klang(name)             "tipp"|"auf"|"zu"|"nein"|"kauf"|"anlegen"
//   beruehrt()              erste Berührung, Ton darf starten
// Rückgabe von baueOberflaeche:
//   update(dt, R, kamera)   je Bild, auch im Titelbild
//   spiel(nr)               ohne Titelbild gleich in Platz nr weiter
//   titel()                 Titelbild zeigen (steht nach dem Aufbau schon da)
//   offen (boolean)         etwas liegt über dem Spiel, Regeln und Eingabe ruhen;  sicht: "titel"|"helden"|"spiel"|"gespraech"|"menue"|"szene";  platz 0–2
//   ring(anker, ort, an)    Daumenring, Punkte { x, y } in Bildpunkten
//   szene(an, blase|null)   schwarze Balken, Blase { wer, text }, Überspringen;  schwarz(an)  Blende .35 s
//   gespraech(d) → Promise  läuft von selbst bei bus "gespraech": Annehmen, Abgeben, Antworten, Laden, Kessel, Umlernen. Nicht zusätzlich aufrufen nötig
//   wahl(liste, { titel, text, zu }) → Promise<id|null>   liste = [{ id, text, symbol?, klein?, tipp? }]
//   menue(an, seite) → Promise   "karte"|"quests"|"ausruestung"|"faehigkeiten"|"einstellungen"|"home";  laden(person), faerben() → Promise
//   meldung(text, symbol), ansage(text, unter), zahl(x, y, wert, "schaden"|"krit"|"selbst"|"heil"|"ep"), aufstieg(stufe, neu, talent), kapitel(nr), fund(id)
//   aufBild(x, y, z) → { x, y, w, da }   Weltpunkt in Bildpunkten (ein Objekt, wird wiederverwendet);  einstellungen { musik, klang, hand, qualitaet, zahlen }
// Von selbst aus dem bus: treffer, heilung, ep, aufstieg, beute, knoepfe, beruf, gegend, quest, welle, meldung, tot, gespraech, szene (nur gemerkt, abspielen muss spiel.js).
// Von selbst aus R: Angeln (R.berufe.angeln), Fortschritt (R.tut), Frist (R.quests.uhr), Post (R.sachen.post nach dem Laden eines Stands).
import { bus } from "./bus.js";
import { boden, NAMEN, klemme } from "./karte.js";
import { symbol, dingbild, hatSymbol } from "./symbole.js";
import { maleKarte, karteVorbereiten, KARTENORTE } from "./kartenbild.js";
import { HELDEN, FAEHIGKEITEN, TALENTE, epBis, HOECHSTSTUFE } from "./werte.js";
import { DINGE, GUETE, PIGMENTE, RUF_RAENGE, zeilen, istTeil, rufRang } from "./sachen.js";
import { BERUFE, REZEPTE, HOECHSTPUNKTE } from "./berufe.js";
import { QUESTS, NUMMERN, KAPITEL } from "./quests.js";
import { PERSONEN, PERSONENNAMEN } from "./personen.js";
import { BALLONE, UEBERFAHRT } from "./orte-daten.js";
import { GONDELN2 } from "./orte-daten2.js";
import { ZWEI, FERTIG2 } from "./gebiet.js";
import * as STAND from "./stand.js";

const VOR = "froebelinchens-world-";
const lies = (k, sonst) => { try { return JSON.parse(localStorage.getItem(VOR + k)) ?? sonst; } catch { return sonst; } };
const merke = (k, v) => { try { localStorage.setItem(VOR + k, JSON.stringify(v)); } catch { /* privater Modus */ } };
const punkt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
const pz = (v) => String(Math.round(v * 1000) / 10).replace(".", ",");
const sicher = (t) => String(t ?? "").replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);
const bild = (s) => symbol(hatSymbol(s) ? s : "funke");
const STRICH = "M4 34C3 20 10 9 30 8 90 3 190 7 268 4c18 0 28 6 29 12-3 3-8 4-14 5 6 2 11 6 10 12-2 7-10 8-18 9 5 2 6 7 2 10-20 9-90 5-140 7-45 1-90 5-116-1C10 56 5 47 4 34Z";
const gemalt = (tu, text, mehr = "") => `<button type="button" class="gemalt" data-tu="${tu}" ${mehr}><svg class="strich" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><path d="${STRICH}" fill="url(#malfarbe)"/></svg><span>${text}</span></button>`;
const taste = (tu, text, kl = "", mehr = "") => `<button type="button" class="taste ${kl}" data-tu="${tu}" ${mehr}>${text}</button>`;
const leise = (tu, text) => `<button type="button" class="leise" data-tu="${tu}">${text}</button>`;
const schalter = (tu, text, an) => `<button type="button" role="switch" class="schalter" data-tu="${tu}" aria-checked="${!!an}"><span>${text}</span><i aria-hidden="true"></i></button>`;
const geld = (n) => `<span class="geld" aria-label="${n === 1 ? "1 Knopf" : n + " Knöpfe"}">${symbol("knopf")}${punkt(n)}</span>`;
const dreh = (tu, name, werte, ist) => `<div class="dreh">${name ? `<span>${name}</span>` : ""}<div role="group" aria-label="${name || "Auswahl"}">${werte.map(([w, t]) => `<button type="button" data-tu="${tu}:${w}" aria-pressed="${w === ist}">${t}</button>`).join("")}</div></div>`;
const PFEIL = symbol("hoch").replace('class="zeichen"', 'class="zeichen pfeil"');
const LICHTER = ["#ff5e7a", "#ffc93c", "#3fcfb4", "#ff9a4a", "#a98cff"];
// Lichterkette: n Lampen, davon an leuchtend. Zeichen des Spiels, zählt überall die erledigten Quests
export function lichterkette(n, an = n, schnur = "#2a2448") {
  const bogen = Math.max(1, Math.round(n / 5)), w = 400 / bogen; let d = "M0 6", t = "";
  for (let i = 0; i < bogen; i++) d += `Q${(i + .5) * w} 34 ${(i + 1) * w} 6`;
  for (let i = 0; i < n; i++) {
    const x = (i + .5) / n * 400, u = (x % w) / w, y = 6 + 56 * u * (1 - u), f = LICHTER[i % 5], l = i < an;
    t += `<g class="licht" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${l ? `<circle cy="9" r="13" fill="${f}" opacity=".3"/>` : ""}<path d="M-2.500 0h5v4h-5z" fill="${schnur}"/><path d="M0 3.500c4 1.500 5.500 5 4.500 8.500C3.500 15 1.500 17 0 18.500-1.500 17-3.500 15-4.500 12-5.500 8.500-4 5 0 3.500z" fill="${l ? f : "none"}" stroke="${l ? "#fff" : schnur}" stroke-width="${l ? .8 : 1.4}" opacity="${l ? 1 : .45}"/></g>`;
  }
  return `<svg class="kette" viewBox="0 0 400 44" aria-hidden="true"><path d="${d}" fill="none" stroke="${schnur}" stroke-width="1.800"/>${t}</svg>`;
}
const FREI = { tasche: ["ding-tasche", "8 Plätze mehr"], "tier:entenkueken": ["ente", "Entenküken"], "reittier:blitz": ["schnecke", "Blitz"], "reittier:regenbogen": ["regenbogenschnecke", "Regenbogenschnecke"], ballon: ["ballon", "Ballonreisen"], "karte:muehle": ["muehle", "Weg zur Mühle"], "rezept:mondtinktur": ["kessel", "Rezept Mondtinktur"], schluessel: ["schluessel", "Mühlenschlüssel"], gefaehrten: ["freunde", "Gefährten"], tagewerk: ["laterne", "Tägliche Aufträge"],
  ueberberg: ["ueberberg", "Ballon nach Überberg"], gondel: ["gondel", "Fahrten mit der Gondel"], rutsche: ["rutsche", "Rutsche von der Alm"], kellerschluessel: ["schluessel", "Kellerschlüssel"], keller_offen: ["keller", "Der Keller bleibt offen"] };
const GEBIETE = { 1: "Hagebuttental", 2: "Überberg" }, DRUEBEN = GEBIETE[ZWEI ? 1 : 2];
// Ruf: alle Gegenden beider Gebiete
const RUFE = [["wiesen", "haus", "Hagebuttenhof"], ["see", "schiff", "Perlmuttsee"], ["hoehen", "lavendel", "Lavendelhöhen"], ["wald", "laterne", "Leuchtwald"], ["laub", "apfel", "Goldlaubtal"], ["alm", "bimmler", "Stille Alm"], ["glas", "wunschglas", "Glashauswald"], ["kueste", "leuchtturm", "Scherbenküste"]];
const FARBE_F = { klecks: "#ff4f7f", gelb: "#ffb52e", welle: "#3f9cf0", bogen: "#a26cf0", deckel: "#ef3e5b", panzer: "#3fa857", stampfer: "#ff9a3c", fels: "#8f86c4", moehre: "#ff8a2e", haken: "#ff5e8a", wirbel: "#22b3a4", recht: "#ff5a4a", sternregen: "#ff7ac0", gong: "#ffc23c", doppelsprung: "#5fc26a" };
// Lage der Mitten: vom Rand der Hand und von unten
const LAGE = [[62, 72], [136, 62], [118, 132], [50, 145]], TRANKLAGE = [96, 206];
const PLATZNAME = { waffe: "Waffe", hut: "Hut", gewand: "Gewand", schuhe: "Schuhe", schmuck: "Schmuck", umhang: "Umhang", trank: "Zum Trinken und Essen", stoff: "Zum Färben und Verkaufen", quest: "Gehört zu einer Quest" };
const WERTTEXT = { leben: punkt, schaden: (v) => String(Math.round(v * 10)), heil: (v) => pz(v) + " %", tempo: (v) => pz(v) + " %", krit: (v) => pz(v) + " %" };
const SEITEN = ["karte", "quests", "ausruestung", "faehigkeiten", "einstellungen"], SEITENNAME = { karte: "Karte", quests: "Quests", ausruestung: "Ausrüstung", faehigkeiten: "Können", einstellungen: "Einstellungen" };
const LINKS = ["hut", "gewand", "schuhe"], RECHTS = ["waffe", "schmuck", "umhang"], LEERBILD = { hut: "ding-hut", gewand: "ding-gewand", schuhe: "ding-schuhe", waffe: "ding-pinsel", schmuck: "ding-ring", umhang: "ding-umhang" };
const UHR = '<span class="uhr"><i><u></u></i><i><u></u></i></span>', SCHWIMMER = '<svg viewBox="0 0 48 72" aria-hidden="true"><path d="M24 2v16M24 55v12" stroke="#2a2448" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="36" r="19" fill="#fffaf0"/><path d="M5 36a19 19 0 0 1 38 0z" fill="#ef3e5b"/><ellipse cx="17" cy="27" rx="5" ry="3" fill="#fff" opacity=".5" transform="rotate(-30 17 27)"/></svg>';

export function baueOberflaeche(R0, tun = {}) {
  let R = R0; const ui = document.getElementById("ui") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "ui" }));
  const E = { musik: true, klang: true, hand: "rechts", qualitaet: "auto", zahlen: true, ...lies("einstellungen", {}) }, klang = (n) => tun.klang?.(n);
  ui.innerHTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="malfarbe"><stop offset="0" stop-color="#ffc23c"/><stop offset="1" stop-color="#ff7a78"/></linearGradient></defs></svg>
<div id="hud">
  <div id="lebchen"></div>
  <div id="fortschritt" class="balken" aria-hidden="true"><i><u></u></i></div>
  <button type="button" id="weiser" data-h="spur" aria-label="Weg zum Ziel zeigen"><i></i>${symbol("funke")}</button>
  <button type="button" id="held" data-h="held" class="an" aria-label="Ausrüstung"><span class="kopf"><span class="hbild"></span><svg class="ring" viewBox="0 0 60 60" aria-hidden="true"><circle class="g" cx="30" cy="30" r="27"/><circle class="w" cx="30" cy="30" r="27" pathLength="100"/></svg><b></b></span><span class="balken"><i><u class="nach"></u><u class="voll"></u></i></span></button>
  <button type="button" id="auftrag" data-h="auftrag"><span class="s"></span><span class="n"></span></button>
  <div id="auftragtext" role="status"></div>
  <div id="ziel" aria-hidden="true"><div class="schild"><span></span><small></small></div><div class="balken"><i><u class="nach"></u><u class="voll"></u></i></div><div class="tat"></div><div class="hauch"></div></div>
  <div id="zeit" hidden></div>
  <div id="aufgabe" role="status"></div>
  ${LAGE.map(([x, y], i) => `<button type="button" class="fk" data-h="fk${i}" style="--x:${x};--y:${y}"><span></span><span class="b"></span>${UHR}</button>`).join("")}
  <button type="button" class="fk" id="trank" data-h="trank" aria-label="Trinken" style="--x:${TRANKLAGE[0]};--y:${TRANKLAGE[1]};--f:#ef3e5b"><span></span><span class="b"></span>${UHR}<small></small></button>
  <button type="button" id="reitknopf" class="rund" data-h="reiten" aria-label="Aufsteigen oder absteigen">${symbol("schnecke")}</button>
  <button type="button" id="menueknopf" class="rund an" data-h="menue" aria-label="Menü">${symbol("menue")}</button>
  <div id="daumen"></div><div id="daumenpunkt"></div><div id="handzeig" aria-hidden="true">${symbol("benutze")}</div>
  <div id="zahlen" aria-hidden="true"></div>
</div>
<section id="angeln" class="ansicht" aria-label="Angeln"><div class="rufen"></div><div class="teich"><div id="schwimmer">${SCHWIMMER}</div></div><div class="takt"></div><div class="fenster"></div>${taste("angelzu", "Aufhören", "", 'id="angelzu"')}</section>
<div id="gross" role="status"></div><div id="fund" role="status"></div>
<main id="titel" class="ansicht"></main>
<section id="helden" class="ansicht" aria-label="Heldenwahl"></section>
<section id="gespraech" class="ansicht" role="dialog" aria-label="Gespräch"></section>
<section id="menue" class="ansicht papier" role="dialog" aria-label="Menü"><div id="seite"></div><nav id="reiter"></nav></section>
<section id="szene" class="ansicht"></section>
<div id="meldungen" role="status"></div><div id="schwarz"></div><input type="file" id="datei" accept=".txt,text/plain" hidden>`;
  const $ = (s) => ui.querySelector(s), el = Object.fromEntries(["hud", "weiser", "held", "auftrag", "auftragtext", "ziel", "zeit", "aufgabe", "trank", "reitknopf", "menueknopf", "daumen", "daumenpunkt", "handzeig", "angeln", "gross", "meldungen", "fund", "titel", "helden", "gespraech", "menue", "seite", "reiter", "szene", "schwarz", "fortschritt", "datei"].map((n) => [n, $("#" + n)]));
  const setze = (e, t) => { if (e.textContent !== t) e.textContent = t; }, klasse = (e, k, an) => { if (e.classList.contains(k) !== !!an) e.classList.toggle(k, !!an); };
  const an = (e, ja) => { klasse(e, "da", ja); e.inert = !ja; };

  // ---------- Welche Ansicht ist offen: titel | helden | spiel | gespraech | menue | szene ----------
  let sicht = "", platz = -1, rufe = null;
  function zeige(n) {
    const vorher = sicht; sicht = n; for (const a of ["titel", "helden", "gespraech", "menue", "szene"]) an(el[a], a === n);
    klasse(el.hud, "da", n === "spiel"); el.hud.inert = n !== "spiel";
    if (n === "menue" && vorher === "spiel") for (const m of mReihe) m.t = 0;          // alte Meldungen verdecken sonst die Seite
    if (n === "szene") {                                                                // Szenen bleiben frei von Meldungen: Halbgelesenes kommt danach noch einmal
      for (const m of mReihe) { if (m.t > 1) wartend.push([m.text, m.sy, m.bildHtml]); m.p.remove(); } mReihe.length = 0; if (fundZeit > 1.5 && fundJetzt) fundReihe.unshift(fundJetzt);
    }
    if (n !== "spiel") { angelAlt = ""; an(el.angeln, false); ring(null, null, false); klasse(el.auftragtext, "da", false); klasse(el.fund, "da", false); fundZeit = 0; loslassen(); if (grossZeit > 0) { if (grossZeit > 1.5) grossReihe.unshift(grossJetzt); grossZeit = 0; klasse(el.gross, "da", false); } }
    else if (vorher !== n) { questAlt = null; questUhr = 0; grossWeiter(); }
  }
  const handeln = {};                                                                // data-tu "name:wert" → Funktion(wert)
  ui.addEventListener("click", (e) => { const k = e.target.closest("[data-tu]"); if (!k || k.disabled) return; const [n, ...w] = k.dataset.tu.split(":"); klang(/zu$/.test(n) ? "zu" : "tipp"); handeln[n]?.(w.join(":")); });
  ui.addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("pointerdown", () => tun.beruehrt?.(), { once: true, capture: true });
  addEventListener("keydown", (e) => { if (e.code !== "Escape") return; if (sicht === "menue") schliesse(); else if (sicht === "spiel") oeffne("karte"); });

  // ---------- Titelbild ----------
  let wahlPlatz = 0, loeschen = false;
  const fertigZahl = (s) => NUMMERN.filter((n) => s?.quests?.[n]?.z === "fertig").length, kette = (f, farbe) => lichterkette(20, f ? Math.max(1, Math.round(f / NUMMERN.length * 20)) : 0, farbe);
  const dauer = (sek) => { const m = Math.floor((sek || 0) / 60); return m < 60 ? m + " min" : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`; };
  function malTitel() {
    const st = STAND.plaetze(), s = st[wahlPlatz], voll = s && STAND.lade(wahlPlatz);
    el.titel.innerHTML = `<header><h1><span>Fröbelinchens</span><span>World</span></h1>${voll ? kette(Math.max(1, fertigZahl(voll)), "#0f0f3a") : lichterkette(20, 20, "#0f0f3a")}</header>
<div class="fuss"><div id="staende">${st.map((p, i) => `<button type="button" data-tu="platz:${i}" aria-pressed="${i === wahlPlatz}" ${p ? "" : 'class="leer"'} aria-label="${p ? `Spielstand ${i + 1}, ${HELDEN[p.held]?.name}, Stufe ${+p.stufe}` : `Neues Spiel auf Platz ${i + 1}`}">${p ? `${symbol("held-" + p.held)}<b>Stufe ${+p.stufe}</b><small>${dauer(+p.gespielt)}</small>` : `${symbol("plus")}<small>Neu</small>`}</button>`).join("")}</div>
${loeschen ? `<p class="frage">Diesen Spielstand wirklich löschen?</p><div class="zwei">${taste("loeschnein", "Behalten", "hell")}${taste("loeschja", "Löschen")}</div>` : gemalt("los", s ? `Weiterspielen${voll?.gebiet === 2 ? "<small>in Überberg</small>" : voll?.quests?.[43]?.z === "fertig" ? "<small>im Hagebuttental</small>" : ""}` : "Neues Spiel")}
${loeschen ? "" : `<p class="nebenan">${s ? leise("loeschfrage", "Spielstand löschen") : leise("einspielen", "Sicherung laden")}</p>`}<p class="nebenan"><a href="index.html">Colorgraphy</a><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></p></div>`;
  }
  handeln.platz = (i) => { wahlPlatz = +i; loeschen = false; malTitel(); };
  handeln.los = () => { platz = wahlPlatz; if (STAND.plaetze()[platz]) beginne(null); else { zeige("helden"); malHelden(); } };
  handeln.loeschfrage = () => { loeschen = true; malTitel(); }; handeln.loeschnein = () => { loeschen = false; malTitel(); };
  handeln.loeschja = () => { STAND.loesche(wahlPlatz); loeschen = false; malTitel(); };
  function leere() { schluss = null; rufe = null; redeNr++; offeneReden = 0; fundReihe.length = grossReihe.length = wartend.length = 0; grossZeit = 0; klasse(el.gross, "da", false); homeTipp = false; el.gespraech.innerHTML = ""; hA = {}; zA = {}; faehigAlt = trankAlt = ""; letzter = null; gegangen = 0; textZeit = 0; }
  function beginne(held) { leere(); postNeu = true; zeige("spiel"); tun.start?.(platz, held); }
  function titel() { leere(); const st = STAND.plaetze(); wahlPlatz = st[platz] ? platz : st[STAND.letzter()] ? STAND.letzter() : Math.max(0, st.findIndex(Boolean)); loeschen = false; malTitel(); zeige("titel"); }

  // ---------- Heldenwahl ----------
  const HIDS = Object.keys(HELDEN); let wahlHeld = HIDS[0], wischX = null;
  function malHelden() {
    const h = HELDEN[wahlHeld];
    el.helden.innerHTML = `<button type="button" id="heldzurueck" data-tu="heldzu" aria-label="Zurück">${symbol("zurueck")}</button><header><h2>${h.name}</h2><p>${h.text || ""}</p></header>
<div class="fuss"><div id="heldkoennen" aria-label="${h.faehigkeiten.map((f) => FAEHIGKEITEN[f].name).join(", ")}">${h.faehigkeiten.map((f) => `<span style="--f:${FARBE_F[f]}">${symbol(f)}</span>`).join("")}</div>
<div id="heldwahl" role="group">${HIDS.map((i) => `<button type="button" data-tu="held:${i}" aria-pressed="${i === wahlHeld}" aria-label="${HELDEN[i].name}">${symbol("held-" + i)}</button>`).join("")}</div>${gemalt("heldlos", "Losgehen")}</div>`;
    tun.waehleHeld?.(wahlHeld);
  }
  handeln.held = (i) => { wahlHeld = i; malHelden(); }; handeln.heldzu = () => { tun.waehleHeld?.(null); malTitel(); zeige("titel"); };
  handeln.heldlos = () => beginne(wahlHeld);
  el.helden.addEventListener("pointerdown", (e) => { wischX = e.clientX; });
  el.helden.addEventListener("pointerup", (e) => { const d = e.clientX - (wischX ?? e.clientX); wischX = null; if (Math.abs(d) > 45) { wahlHeld = HIDS[(HIDS.indexOf(wahlHeld) + (d < 0 ? 1 : HIDS.length - 1)) % HIDS.length]; malHelden(); } });

  // ---------- Gespräch, Questkarte, Auswahl ----------
  const personName = (w) => (w === "?" ? "" : PERSONEN[w]?.name || PERSONENNAMEN[w] || HELDEN[w]?.name || w || ""), istHeld = (w) => w === R.stand?.held;
  const warte = (malen) => new Promise((ok) => { rufe = ok; malen(); }), antworte = (w) => { const f = rufe; rufe = null; f?.(w); };
  const dingKachel = (id, n = 1) => `<span class="ding g${DINGE[id]?.guete ?? 0}">${dingbild(DINGE[id])}${n > 1 ? `<small>${n}</small>` : ""}</span>`;
  const vergleichHtml = (id) => { const t = Object.entries(R.sachen.vergleich(id) || {}).filter(([k, w]) => WERTTEXT[k] && w).map(([k, w]) => `<span class="${w > 0 ? "besser" : "schlechter"}">${symbol(k)}${w > 0 ? "+" : "−"}${WERTTEXT[k](Math.abs(w))}</span>`); return t.length ? `<div class="werte">${t.join("")}</div>` : ""; };
  const werteHtml = (id) => `<div class="werte">${zeilen(id).map((z) => `<span>${bild(z.art)}${sicher(z.text)}</span>`).join("")}</div>`;
  let redeKette = Promise.resolve(), offeneReden = 0, redeNr = 0, redeAlt = null, szeneKommt = false;
  // Derselbe Auftrag zweimal zählt einmal, Folgegespräche reihen sich an
  function gespraech(d) {
    if (d === redeAlt) return redeKette; redeAlt = d; const nr = redeNr; if (!offeneReden++) { if (sicht === "menue") schliesse(true); tun.pause?.(); tun.gespraech?.(d.person); }
    return redeKette = redeKette.catch(() => {}).then(async () => { if (nr !== redeNr) return null; try { return await fuehre(d); } finally { if (nr === redeNr && !--offeneReden) { el.gespraech.innerHTML = ""; if (sicht === "gespraech") zeige("spiel"); tun.gespraech?.(null); tun.weiter?.(); } } });
  }
  async function fuehre({ person, blasen = [], karte = null, wahl: w = null, rolle, laden: ladenAuf, tafel, fahrt }) {
    if (tafel === "faerben") { wareWahl = null; await oeffne("faerben", { person }); return null; }
    zeige("gespraech"); const kurz = w && (fahrt === "ueberfahrt" || !w.some((x) => x.id.startsWith("reise:"))), zeigen = kurz ? blasen.slice(0, -1) : blasen;
    for (let i = 0; i < zeigen.length; i++) {
      const b = zeigen[i], wer = b.wer || person; tun.blase?.(wer, b.text);
      await warte(() => { el.gespraech.innerHTML = `<button type="button" id="blase" data-tu="weiter" class="${istHeld(wer) ? "ich" : ""}"><b>${sicher(personName(wer))}</b><span>${sicher(b.text)}</span><i aria-hidden="true">${blasen.map((_, j) => `<u class="${j === i ? "jetzt" : ""}"></u>`).join("")}</i></button>`; });
    }
    if (karte) {
      const r = await questkarte(karte); szeneKommt = false;
      if (r.was === "annehmen") R.quests.nimm(karte.nr); else if (r.was === "abgeben") { R.quests.gibAb(karte.nr, r.wahl); if (!szeneKommt && R.quests.zeichen?.(person) === "neu") R.quests.sprich(person); }
      if (r.was !== "spaeter") return r;
    }
    if (w && !kurz) { const z = await oeffne("reise", { fahrt, ziele: w.filter((x) => x.id.startsWith("reise:")).map((x) => x.id.slice(6)) }); if (z) { tun.reise?.(z); R.quests.waehle("reise:" + z); } return z; }
    if (w) { const l = blasen[blasen.length - 1]; if (l) tun.blase?.(l.wer || person, l.text); const a = await wahl(w, { titel: personName(l?.wer || person), text: l?.text, zu: false }); if (a !== "nein") R.quests.waehle(a); return a; }
    const l = [ladenAuf && { id: "laden", text: "Zeig mal, was du hast", symbol: "knopf" }, rolle === "talente" && { id: "talente", text: "Ich will umlernen", symbol: "faehigkeiten" }, rolle === "faerben" && R.berufe?.hat("faerben") && { id: "faerben", text: "Darf ich an den Kessel?", symbol: "kessel" }].filter(Boolean);
    if (!l.length) return null; const a = await wahl(l, { titel: personName(person) }); if (a) { handel = "kaufen"; wareWahl = null; await oeffne(a, { person, umlernen: true }); } return a;
  }
  handeln.weiter = () => antworte(true); el.gespraech.addEventListener("click", (e) => { if (!e.target.closest("button,.blatt") && $("#blase")) { klang("tipp"); antworte(true); } });
  function lohnZeile(l) {
    const t = []; if (l.ep) t.push(`<span aria-label="Erfahrung">${symbol("funke")}${l.ep}</span>`); if (l.knoepfe) t.push(`<span aria-label="Knöpfe">${symbol("knopf")}${l.knoepfe}</span>`);
    for (const [id, n] of l.dinge || []) if (DINGE[id]) t.push(`<span>${dingKachel(id, n)}${DINGE[id].name}</span>`);
    for (const f of l.frei || []) { const [s, w] = FREI[f] || (f.startsWith("titel:") ? ["krone", `Titel „${f.slice(6)}“`] : f.startsWith("rezept:") && REZEPTE[f.slice(7)] ? ["kessel", `Rezept ${REZEPTE[f.slice(7)].name}`] : ["", ""]); if (w) t.push(`<span>${bild(s)}${sicher(w)}</span>`); } return t.join("");
  }
  async function questkarte(k) {
    const ab = k.was === "ab", l = k.lohn || R.quests.lohn(k.nr), moegl = l.wahl || []; let gewaehlt = moegl.length === 1 ? moegl[0] : null; zeige("gespraech");
    const mal = () => { el.gespraech.innerHTML = `<div class="blatt"><h2>${sicher(k.titel || QUESTS[k.nr].titel)}</h2>
${ab ? "" : `<ul class="ziele">${(k.ziele || QUESTS[k.nr].ziele).map((z) => `<li>${bild(z.symbol)}<span>${sicher(z.text)}</span>${z.n > 1 ? `<em>${z.n}</em>` : ""}</li>`).join("")}</ul>`}
${ab && moegl.length ? `<div class="auswahl">${moegl.map((id) => `<button type="button" data-tu="lohn:${id}" aria-pressed="${id === gewaehlt}">${dingKachel(id)}<span>${DINGE[id].name}</span>${vergleichHtml(id)}</button>`).join("")}</div>` : ""}
<div class="lohn">${lohnZeile(l)}${!ab && moegl.length ? `<span>${dingKachel(moegl[0])}${moegl.length > 1 ? "Such dir eins aus" : DINGE[moegl[0]].name}</span>` : ""}</div>
<div class="paar">${ab ? gemalt("karteja", moegl.length > 1 ? "Das nehme ich" : "Danke", moegl.length && !gewaehlt ? "disabled" : "") : `${leise("kartezu", "Später")}${gemalt("karteja", "Annehmen")}`}</div></div>`; };
    handeln.lohn = (id) => { gewaehlt = id; mal(); }; handeln.karteja = () => antworte(true); handeln.kartezu = () => antworte(false);
    const ja = await warte(mal); return { was: !ja ? "spaeter" : ab ? "abgeben" : "annehmen", wahl: gewaehlt, nr: k.nr };
  }
  function wahl(liste, { titel: t = "", text = "", zu = true } = {}) {
    zeige("gespraech"); handeln.waehle = (i) => antworte(liste[i].id); handeln.wahlzu = () => antworte(null);
    return warte(() => { el.gespraech.innerHTML = `<div class="blatt">${t ? `<h2>${sicher(t)}</h2>` : ""}${text ? `<p>${sicher(text)}</p>` : ""}<div class="wahlen">${liste.map((w, i) => `<button type="button" class="${w.tipp ? "tipp" : ""}" data-tu="waehle:${i}">${w.symbol ? bild(w.symbol) : ""}<span>${sicher(w.text)}${w.klein ? `<small>${sicher(w.klein)}</small>` : ""}</span></button>`).join("")}</div>${zu ? leise("wahlzu", "Bis später") : ""}</div>`; });
  }

  // ---------- Menü und Blätter ----------
  let seite = "karte", daten = null, schluss = null, dingWahl = null, auf = null, frage = "", handel = "kaufen", wareWahl = null, figurDa = null; const MALE = {};
  function reiter() { el.reiter.innerHTML = (SEITEN.includes(seite) ? SEITEN.map((s) => `<button type="button" data-tu="seite:${s}" aria-current="${s === seite}" aria-label="${SEITENNAME[s]}">${symbol(s)}</button>`).join("") : "") + `<button type="button" class="zuknopf" data-tu="menuezu" aria-label="Schließen">${symbol("zu")}</button>`; }
  const figurWeg = () => { if (figurDa) tun.figur?.(false); figurDa = null; };
  function oeffne(s = "karte", d = null) {
    if (s !== "ausruestung") figurWeg(); if (sicht === "spiel") { tun.pause?.(); klang("auf"); } seite = s; daten = d; dingWahl = null; frage = ""; auf = null; if (s === "ausruestung" && figurDa === null) figurDa = tun.figur ? tun.figur(true) !== false : false;
    zeige("menue"); mal(); el.seite.scrollTop = 0; const v = schluss; return new Promise((ok) => { schluss = v ? (r) => { v(r); ok(r); } : ok; });
  }
  function schliesse(still, wert = null) { if (sicht !== "menue") return; figurWeg(); const f = schluss; schluss = null; el.seite.innerHTML = ""; if (offeneReden) zeige("gespraech"); else { zeige("spiel"); if (!still) tun.weiter?.(); } f?.(wert); }
  function mal() { const o = el.seite.scrollTop, u = $("#unterteil")?.scrollTop; el.seite.className = seite; klasse(el.menue, "papier", seite !== "ausruestung"); klasse(el.menue, "fenster", seite === "ausruestung"); reiter(); MALE[seite](); el.seite.scrollTop = o; if (u) $("#unterteil")?.scrollTo(0, u); }
  handeln.menuezu = () => schliesse(); handeln.seite = (s) => oeffne(s);

  // Quests: einheitliche Sicht auf eine Nummer. { q, z: Stand, ziele: [{ symbol, text, n, ist, ort|wer }] }
  const alleTage = () => R.quests?.tagewerk?.() || [], laufende = () => NUMMERN.filter((n) => ["an", "bereit"].includes(R.stand.quests[n]?.z));
  function info(nr) {
    const q = QUESTS[nr]; if (!q) { const t = alleTage().find((x) => x.id === nr); return t ? { q: t, z: "an", ziele: [{ ...t.ziel, ist: Math.min(t.ziel.n, t.n) }] } : null; } const s = R.stand.quests[nr], zu = R.quests.abgabe?.(nr) || q.an, hin = (wer, t) => [{ symbol: "sprich", text: `${t} ${personName(wer)}`, n: 1, ist: 0, wer }];
    const d = drueben(+nr); if (!s) return { q, z: "offen", drueben: d, ziele: hin(q.von, "Sprich mit") }; if (s.z === "bereit") return { q, z: "bereit", drueben: d, ziele: hin(zu, "Zurück zu") };
    return { q, z: s.z, drueben: d, ziele: q.ziele.map((z, i) => ({ ...z, ist: Math.min(z.n, s.n?.[i] || 0) })).filter((z, i) => !z.dann || q.ziele.slice(0, i).every((y, j) => (s.n?.[j] || 0) >= y.n)) };
  }
  // Der nächste Schritt liegt im anderen Gebiet: dann führt alles zum Ballon
  const drueben = (nr) => typeof nr === "number" && !!QUESTS[nr] && R.quests.hier?.(nr) === false, HINUEBER = { symbol: "ballon", text: `Weiter geht es ${ZWEI ? "im" : "in"} ${DRUEBEN}`, n: 1, ist: 0, ort: { x: UEBERFAHRT.x, z: UEBERFAHRT.z, r: 4 } };
  const erstes = (i) => (i.drueben ? HINUEBER : i.ziele.find((z) => z.ist < z.n) || i.ziele[0]);

  // Karte
  const K = { x: 0, y: 0, s: 1, B: 1, H: 1, min: 1, finger: new Map(), weit: 0 }; let marken = [];
  MALE.karte = MALE.reise = () => {
    const reise = seite === "reise", gondel = reise && daten?.fahrt === "gondel", s = R.stand; el.seite.className = "karte"; el.seite.innerHTML = `<div id="kartenfeld"><div id="kartenblatt" style="width:1000px;height:1000px"><canvas></canvas></div><div id="kartenmarken"></div>${reise ? '<p id="kartenkopf">Wohin soll ' + (gondel ? "die Gondel" : "der Ballon") + '?</p>' : ""}<button type="button" id="kartenmitte" data-tu="mitte" aria-label="Zu mir">${symbol("mitte")}</button></div>`;
    const feld = $("#kartenfeld"), ebene = $("#kartenmarken"); maleKarte($("#kartenblatt canvas"), R); marken = [];
    const setz = (x, z, html, nach = 0) => { const m = document.createElement("div"); m.className = "marke"; m.innerHTML = html; ebene.append(m); marken.push({ m, x, z, nach }); };
    const offen = (nr) => ["bereit", "fertig"].includes(s.quests[nr]?.z);
    for (const o of gondel ? GONDELN2.map((g) => ({ ...g, gross: true })) : KARTENORTE) if (o.id === "muehle" ? offen(26) : !o.nach || offen(o.nach)) if (!reise || o.gross) setz(o.x, o.z, `<span class="name ${o.gross ? "gross" : ""}">${o.name}</span>`, reise ? 46 : 32);
    if (reise) for (const b of gondel ? GONDELN2 : BALLONE) { const hin = daten.ziele.includes(b.ziel); setz(b.x, b.z, `<button type="button" class="halt ${hin ? "" : "hier"}" ${hin ? "" : "disabled"} data-tu="reise:${b.ziel}" aria-label="${b.name}">${symbol(gondel ? "gondel" : "ballon")}</button>`); }
    else {
      const akt = R.quests?.aktuelle?.();
      for (const p of R.quests?.personen?.() || []) if (p.da && R.quests.zeichen(p.id) === "neu") setz(p.x, p.z, `<div class="platz">${symbol("sprich")}</div>`);
      let ballon = false;
      for (const nr of laufende().sort((a, b) => (b === akt) - (a === akt))) { const i = info(nr), z = erstes(i); if (i.drueben) { if (ballon) continue; ballon = true; } const o = z.wer ? R.quests.ort(z.wer) : z.ort; if (!o) continue; if (o.r > 9) setz(o.x, o.z, `<div class="kreisziel" data-r="${o.r}"></div>`); setz(o.x, o.z, `<div class="platz ${nr === akt ? "verfolgt" : ""}">${bild(z.symbol)}</div>`); }
      for (const t of alleTage()) if (!t.fertig && t.ziel.ort) setz(t.ziel.ort.x, t.ziel.ort.z, `<div class="platz ${t.id === akt ? "verfolgt" : ""}">${bild(t.ziel.symbol)}</div>`);
    }
    const h = R.held; setz(h.x, h.z, `<div class="ich">${symbol("held-" + s.held)}</div>`);
    K.B = feld.clientWidth; K.H = feld.clientHeight; const deck = Math.max(K.B, K.H) / 1000; K.min = reise ? K.B / 1000 : deck; K.s = reise ? K.min : deck * 1.05; K.finger.clear(); K.weit = 0; handeln.mitte();
    feld.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; K.finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); K.weit = 0; try { feld.setPointerCapture(e.pointerId); } catch { /* schon weg */ } });
    feld.addEventListener("pointermove", (e) => {
      const f = K.finger.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY;
      if (K.finger.size === 1) { K.x += dx; K.y += dy; } else { const [a, b] = [...K.finger.values()], w = Math.hypot(a.x - b.x, a.y - b.y); if (K.weit) zoome(w / K.weit, (a.x + b.x) / 2, (a.y + b.y) / 2); K.weit = w; } ordne();
    });
    for (const n of ["pointerup", "pointercancel"]) feld.addEventListener(n, (e) => { K.finger.delete(e.pointerId); K.weit = 0; });
    feld.addEventListener("wheel", (e) => { e.preventDefault(); zoome(e.deltaY < 0 ? 1.15 : .87, e.clientX, e.clientY); ordne(); }, { passive: false });
  };
  function zoome(f, mx, my) { const n = klemme(K.s * f, K.min, 2.2), q = n / K.s; K.x = mx - (mx - K.x) * q; K.y = my - (my - K.y) * q; K.s = n; }
  function ordne() {
    const g = 1000 * K.s, kl = (v, L) => (g <= L ? (L - g) / 2 : klemme(v, L - g, 0)); K.x = kl(K.x, K.B); K.y = kl(K.y, K.H); $("#kartenblatt").style.transform = `translate(${K.x}px,${K.y}px) scale(${K.s})`;
    for (const { m, x, z, nach } of marken) { m.style.transform = `translate(${(K.x + (x + 200) * 2.5 * K.s).toFixed(1)}px,${(K.y + (z + 200) * 2.5 * K.s + nach).toFixed(1)}px)`; const k = m.firstChild; if (k.dataset?.r) k.style.width = k.style.height = k.dataset.r * 5 * K.s + "px"; }
  }
  handeln.mitte = () => { const h = R.held; K.x = K.B / 2 - (h.x + 200) * 2.5 * K.s; K.y = K.H * .46 - (h.z + 200) * 2.5 * K.s; ordne(); };
  handeln.reise = (o) => schliesse(true, o);

  MALE.quests = () => {
    const s = R.stand, akt = R.quests.aktuelle(), leute = [...new Set(R.quests.personen().filter((p) => p.da && /^neu/.test(R.quests.zeichen(p.id) || "")).map((p) => personName(p.id)))], f = fertigZahl(s), tage = alleTage();
    const zeile = (kl, tu, sy, t, ziele, mehr = "") => `<button type="button" class="quest ${kl}" ${tu ? `data-tu="${tu}"` : "disabled"} ${mehr}>${bild(sy)}<h3>${sicher(t)}</h3><p>${ziele.map((z) => `<span class="${z.ist >= z.n ? "fertig" : ""}">${sicher(z.text)}${z.n > 1 ? ` <b>${z.ist}/${z.n}</b>` : ""}</span>`).join("")}</p></button>`;
    el.seite.innerHTML = `<div class="inhalt"><div class="kopfzeile"><h2>Quests</h2><span class="klein">${f} von ${NUMMERN.length} Lichtern an</span></div>${kette(f)}
<div class="liste">${laufende().map((nr) => { const i = info(nr); return zeile(`${i.z} ${nr === akt ? "verfolgt" : ""}${i.drueben ? " drueben" : ""}`, "verfolge:" + nr, erstes(i).symbol, i.q.titel, i.drueben ? [HINUEBER] : i.ziele, `aria-pressed="${nr === akt}"`); }).join("") || (tage.length ? "" : "<p>Gerade hast du nichts vor.</p>")}</div>
${leute.length ? `<p class="inzeile">${symbol("funke")}<span>Neues gibt es bei ${sicher(leute.join(", ").replace(/, ([^,]*)$/, " und $1"))}.</span></p>` : ""}
${tage.length ? `<h3>Heute</h3><div class="liste">${tage.map((t) => zeile(t.fertig ? "erledigt" : t.id === akt ? "verfolgt" : "", t.fertig ? "" : "verfolge:" + t.id, t.fertig ? "funke" : t.ziel.symbol, t.titel, [{ text: t.ziel.text, n: t.ziel.n, ist: t.n }], t.fertig ? "" : `aria-pressed="${t.id === akt}"`)).join("")}</div>` : ""}
<div class="kapitel">${KAPITEL.map((k) => { const q = NUMMERN.filter((n) => QUESTS[n].kapitel === k.nr), da = q.filter((n) => s.quests[n]); return da.length ? `<button type="button" data-tu="kapitel:${k.nr}" aria-expanded="${auf === k.nr}"><h3>${sicher(k.name)}</h3><span class="inzeile">${da.filter((n) => s.quests[n].z === "fertig").length}/${q.length}${symbol("runter")}</span></button>${auf === k.nr ? `<ul>${da.map((n) => `<li>${symbol(s.quests[n].z === "fertig" ? "funke" : "mitte")}${sicher(QUESTS[n].titel)}</li>`).join("")}</ul>` : ""}` : ""; }).join("")}</div></div>`;
  };
  handeln.verfolge = (nr) => { R.quests.verfolge(nr); questAlt = null; mal(); }; handeln.kapitel = (n) => { auf = auf === +n ? null : +n; mal(); };

  // Ausrüstung
  MALE.ausruestung = () => {
    const s = R.stand, S = R.sachen, W = S.werte(), quest = (x) => DINGE[x.id]?.platz === "quest", t = s.tasche.filter((x) => DINGE[x.id] && !quest(x)), qd = s.tasche.filter(quest), post = S.post?.() || [];
    const pl = (p) => { const d = DINGE[s.an[p]], b = p === "umhang" && d ? { ...d, bild: S.umhangBild || d.bild } : d; return `<button type="button" class="ding ${d ? "g" + d.guete : "leer"}" data-tu="ding:an:${p}" aria-label="${PLATZNAME[p]}: ${d ? d.name : "leer"}" aria-pressed="${dingWahl === "an:" + p}">${d ? dingbild(b) : symbol(LEERBILD[p], "#b9acd0", "#d8cfe6")}</button>`; };
    const kachel = (x, o) => { const d = DINGE[x.id]; return `<button type="button" class="ding g${d.guete}" data-tu="ding:${o}:${x.id}" aria-label="${d.name}" aria-pressed="${dingWahl === o + ":" + x.id}">${dingbild(d)}${x.n > 1 ? `<small>${x.n}</small>` : ""}${istTeil(d) && S.besser(x.id) ? PFEIL : ""}</button>`; };
    el.seite.innerHTML = `<div id="fenster" class="${figurDa ? "" : "ohne3d"}"><div>${LINKS.map(pl).join("")}</div>${figurDa ? "" : symbol("held-" + s.held)}<div>${RECHTS.map(pl).join("")}</div></div>
<div id="unterteil"><div class="inhalt"><div class="kopfzeile"><div class="werte"><span aria-label="Leben">${symbol("leben")}${punkt(R.held.max)}</span>${["schaden", "heil", "tempo", "krit"].filter((k) => W[k] > 0).map((k) => `<span>${symbol(k)}${WERTTEXT[k](W[k])}</span>`).join("")}</div>${geld(s.knoepfe)}</div>
${dingGenau()}<div class="gitter">${t.map((x) => kachel(x, "t")).join("")}${'<span class="ding leer"></span>'.repeat(Math.max(0, s.plaetze - t.length))}</div>
${post.length ? `<h3 class="inzeile">${symbol("brief")}Wartet auf Platz</h3><div class="gitter">${post.map((x) => dingKachel(x.id, x.n)).join("")}</div>` : ""}
${qd.length ? `<h3>Für Quests</h3><div class="gitter">${qd.map((x) => kachel(x, "q")).join("")}</div>` : ""}
${s.reittiere.length > 1 ? `<h3>Reittier</h3><div class="gitter">${s.reittiere.map((r) => `<button type="button" class="ding" data-tu="tier:${r}" aria-pressed="${(s.tier || s.reittiere.at(-1)) === r}" aria-label="${FREI["reittier:" + r]?.[1] || r}">${bild(FREI["reittier:" + r]?.[0])}</button>`).join("")}</div>` : ""}</div></div>`;
  };
  function dingGenau() {
    if (!dingWahl) return ""; const [o, i] = dingWahl.split(":"), id = o === "an" ? R.stand.an[i] : i, d = DINGE[id]; if (!d || (o !== "an" && !R.sachen.zahl(id))) return ""; const teil = istTeil(d), knopf = (tu, t, kl = "") => `<div class="tun">${taste(tu, t, kl)}</div>`;
    return `<div class="genau g${d.guete}">${dingKachel(id)}<div><h3>${d.name}</h3><span class="guete">${teil ? GUETE[d.guete].name + ", " : ""}${PLATZNAME[d.platz]}</span></div><p>${sicher(d.witz)}</p><div class="breit">${(o === "t" && teil && vergleichHtml(id)) || werteHtml(id)}</div>${o === "an" ? (i === "umhang" ? "" : knopf("ablegen:" + i, "Ablegen", "hell")) : teil ? (R.sachen.tragbar(id) ? knopf("anlegen:" + id, "Anziehen") : `<p class="schlechter">${d.stufe > R.stand.stufe ? `Passt dir ab Stufe ${d.stufe}` : "Das passt dir nicht"}</p>`) : d.wirkung ? knopf("trinke:" + id, /brot|kuchen|honig|suppe|keks/.test(id) ? "Essen" : "Trinken") : ""}</div>`;
  }
  handeln.ding = (w) => { dingWahl = dingWahl === w ? null : w; mal(); $("#unterteil").scrollTop = 0; }; handeln.tier = (r) => { R.stand.tier = r; R.sichern = true; mal(); };
  handeln.anlegen = (id) => { if (R.sachen.anlegen(id)) { klang("anlegen"); dingWahl = "an:" + DINGE[id].platz; } mal(); }; handeln.ablegen = (p) => { R.sachen.ablegen(p); dingWahl = null; mal(); }; handeln.trinke = (id) => { R.sachen.trinke(id); mal(); };

  // Können: Fähigkeiten, Talente, Berufe, Ruf. Bei Anja (daten.umlernen) sind die Talente frei änderbar
  MALE.faehigkeiten = MALE.talente = () => {
    const s = R.stand, h = HELDEN[s.held], um = !!daten?.umlernen;
    const tal = Object.entries(TALENTE[s.held] || {}).map(([st, zwei]) => { const da = s.stufe >= +st, g = s.talente[st], fest = g === 0 || g === 1; if (!da && um) return ""; return `<fieldset class="talente"><legend>${da && !fest ? "Such dir ein Talent aus" : `Talent ab Stufe ${st}`}</legend>${zwei.map((t, i) => `<button type="button" data-tu="talent:${st}:${i}" aria-pressed="${fest && g === i}" class="${!da || (fest && g !== i && !um) ? "matt" : ""}" ${!da || (fest && !um) ? "disabled" : ""}>${bild(t.faehigkeit)}<b>${sicher(t.name)}</b>${sicher(t.text)}</button>`).join("")}</fieldset>`; }).join("");
    if (um) { el.seite.innerHTML = `<div class="inhalt"><h2>Umlernen</h2><p>Kostet nichts. Du kannst so oft wechseln, wie du magst.</p>${tal || "<p>Dein erstes Talent gibt es auf Stufe 5.</p>"}</div>`; return; }
    const fuenfte = FERTIG2 && Object.keys(FAEHIGKEITEN).find((f) => FAEHIGKEITEN[f].held === s.held && FAEHIGKEITEN[f].ab === 15), vier = belegung(s), alle = fuenfte ? [...h.faehigkeiten, fuenfte] : h.faehigkeiten, ruht = fuenfte && s.stufe >= 15 ? alle.find((f) => !vier.includes(f)) : null;
    const reihe = (sy, n, r, w) => `<li class="stand">${bild(sy)}<span>${n}</span><small>${r}</small><i><u style="transform:scaleX(${klemme(w, 0, 1)})"></u></i></li>`;
    const ber = Object.keys(BERUFE).filter((b) => s.berufe[b]).map((b) => reihe(b, BERUFE[b].name, `${s.berufe[b]} von ${HOECHSTPUNKTE}`, s.berufe[b] / HOECHSTPUNKTE));
    const ruf = RUFE.filter(([g]) => s.ruf[g] > 0).map(([g, zeichen, name]) => { const r = rufRang(s, g), n = RUF_RAENGE[r + 1], a = RUF_RAENGE[r]; return reihe(zeichen, name, a?.name || "", n ? (s.ruf[g] - a.ab) / (n.ab - a.ab) : 1); });
    el.seite.innerHTML = `<div class="inhalt"><div class="kopfzeile"><h2>${h.name}</h2><span class="klein">${s.titel ? sicher(s.titel) + ", " : ""}${s.stufe >= HOECHSTSTUFE ? "höchste Stufe" : `noch ${punkt(epBis(s.stufe) - s.ep)} bis Stufe ${s.stufe + 1}`}</span></div>
${ruht ? `<p class="hinweis">Vier passen an den Daumen. ${FAEHIGKEITEN[ruht].name} macht gerade Pause.</p>` : ""}<ul class="koennen">${alle.map((f) => { const F = FAEHIGKEITEN[f], da = s.stufe >= F.ab; return `<li class="${da ? "" : "zu"}${f === ruht ? " ruht" : ""}"><span class="kreis" style="--f:${FARBE_F[f]}">${symbol(f)}</span><div><h3>${F.name}</h3><p>${da ? sicher(F.kurz) : `Ab Stufe ${F.ab}`}</p></div>${ruht && f !== ruht ? `<button type="button" class="tausch" data-tu="tausche:${f}" aria-label="${FAEHIGKEITEN[ruht].name} statt ${F.name}">${symbol(ruht)}<span>Tauschen</span></button>` : ""}</li>`; }).join("")}</ul>${tal}
${ber.length ? `<h3>Berufe</h3><ul class="liste">${ber.join("")}</ul>` : ""}${ruf.length ? `<h3>Wer dich mag</h3><ul class="liste">${ruf.join("")}</ul>` : ""}</div>`;
  };
  // Welche vier am Daumen liegen. Ab Stufe 15 ruht immer genau eine, Tauschen setzt sie an die Stelle der angetippten
  const belegung = (s) => { const alle = HELDEN[s.held].faehigkeiten, b = s.belegt; return s.stufe >= 15 && Array.isArray(b) && b.length === 4 && new Set(b).size === 4 && b.every((f) => FAEHIGKEITEN[f]?.held === s.held) ? b : alle; };
  handeln.tausche = (weg) => {
    const s = R.stand, vier = [...belegung(s)], neu = Object.keys(FAEHIGKEITEN).find((f) => FAEHIGKEITEN[f].held === s.held && FAEHIGKEITEN[f].ab <= s.stufe && !vier.includes(f)), i = vier.indexOf(weg); if (!neu || i < 0 || R.kampf.imKampf) return;
    vier[i] = neu; s.belegt = vier; R.kampf.werteNeu?.(); R.sichern = true; faehigAlt = ""; klang("anlegen"); mal();
  };
  handeln.talent = (w) => { const [st, i] = w.split(":"); R.stand.talente[st] = +i; R.kampf.werteNeu?.(); R.sichern = true; klang("anlegen"); mal(); };

  // Einstellungen
  const alsApp = navigator.standalone === true || matchMedia("(display-mode:standalone),(display-mode:fullscreen)").matches;
  MALE.einstellungen = () => {
    el.seite.innerHTML = `<div class="inhalt"><h2>Einstellungen</h2><div class="zeilen">${schalter("musik", "Musik", E.musik)}${schalter("klang", "Geräusche", E.klang)}${schalter("schaden", "Zahlen im Kampf", E.zahlen)}</div>
${dreh("hand", "Du spielst mit", [["links", "links"], ["rechts", "rechts"]], E.hand)}${dreh("guete", "Grafik", [["auto", "Von selbst"], ["schoen", "Schön"], ["sparsam", "Schlicht"]], E.qualitaet)}
<div class="liste"><h3>Spielstand</h3><p class="klein">Das Spiel speichert von selbst, aber nur in diesem Browser. Eine Datei kannst du aufheben und auf ein anderes Handy mitnehmen.</p>
${frage === "laden" ? `<p class="frage">Die Datei ersetzt deinen jetzigen Spielstand.</p><div class="zwei">${taste("fragezu", "Doch nicht", "hell")}${taste("einspielen", "Datei wählen")}</div>` : `<div class="zwei">${taste("sichern", symbol("sichern") + "Sichern")}${taste("einspielfrage", symbol("oeffnen") + "Laden", "hell")}</div>`}</div>
<div class="zeilen lose">${alsApp ? "" : leise("seite:home", "Auf den Home-Bildschirm legen")}${leise("nochmal", "Bedienung noch einmal zeigen")}${leise("titelzurueck", "Zum Titelbild")}</div></div>`;
  };
  MALE.home = () => { const ios = /iPhone|iPad|Macintosh/.test(navigator.userAgent); el.seite.innerHTML = `<div class="inhalt"><h2>Auf den Home-Bildschirm</h2><p>Dort läuft das Spiel ohne Browserleisten, und dein Spielstand liegt sicherer.</p><ol class="schritte"><li>Sichere deinen Spielstand als Datei. Auf dem iPhone zieht er nicht von allein mit um.</li><li>${ios ? "Tipp in Safari auf Teilen, das Quadrat mit dem Pfeil nach oben." : "Öffne im Browser das Menü mit den drei Punkten."}</li><li>Wähl „${ios ? "Zum Home-Bildschirm" : "Zum Startbildschirm hinzufügen"}“.</li><li>Starte das Spiel über das neue Symbol. Fehlt dein Spielstand, lade dort die Datei.</li></ol>${taste("sichern", symbol("sichern") + "Spielstand sichern")}</div>`; };
  const wende = () => { merke("einstellungen", E); klasse(ui, "links", E.hand === "links"); }, ton = () => tun.ton?.({ musik: E.musik, klang: E.klang }), um = (k, n, f) => { handeln[n] = () => { E[k] = !E[k]; wende(); f(); mal(); }; };
  um("musik", "musik", ton); um("klang", "klang", ton); um("zahlen", "schaden", () => tun.zahlen?.(E.zahlen));
  handeln.hand = (w) => { E.hand = w; wende(); tun.haende?.(w); mal(); }; handeln.guete = (w) => { E.qualitaet = w; wende(); tun.qualitaet?.(w); mal(); };
  handeln.nochmal = () => { gelernt = {}; gegangen = 0; nochmal = true; merke("einfuehrung", gelernt); meldung("Kommt, sobald du weiterläufst.", "benutze"); }; handeln.titelzurueck = () => { schliesse(true); tun.zumTitel ? tun.zumTitel() : titel(); };
  handeln.einspielfrage = () => { frage = "laden"; mal(); }; handeln.fragezu = () => { frage = ""; mal(); }; handeln.einspielen = () => el.datei.click();
  handeln.sichern = async () => {
    const name = `froebelinchens-world-stufe-${R.stand.stufe}.txt`, f = new File([STAND.alsText(R.stand)], name, { type: "text/plain" });
    try { if (matchMedia("(pointer:coarse)").matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (x) { if (x?.name === "AbortError") return; }
    const a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); meldung("Als Datei gesichert", "funke");
  };
  el.datei.addEventListener("change", async () => {
    const d = el.datei.files[0]; el.datei.value = ""; if (!d) return; let s = null; try { if (d.size < 2e6) s = STAND.ausText(await d.text()); } catch { /* unlesbar */ } if (!s) { meldung("In der Datei steckt kein Spielstand.", "zettel"); return; }
    const imTitel = sicht === "titel", p = imTitel ? wahlPlatz : platz; if (!STAND.speichere(p, s)) { meldung("Der Browser lässt gerade nichts speichern.", "zettel"); return; }
    platz = p; if (imTitel) malTitel(); else { schliesse(true); beginne(null); } meldung("Spielstand geladen", "funke");
  });

  // Laden: kaufen und verkaufen
  MALE.laden = () => {
    const p = daten?.person, S = R.sachen, s = R.stand, kauf = handel === "kaufen", l = kauf ? S.angebot(p) : [...new Set(s.tasche.map((t) => t.id))].filter((id) => S.verkaufspreis(id, p) > 0), rueck = kauf ? [] : S.rueckkauf();
    const zeile = (id, preis, zu = "") => {
      const d = DINGE[id], n = kauf ? 0 : S.zahl(id), w = wareWahl === id, arm = kauf && preis > s.knoepfe;
      return `<button type="button" class="ware ${arm ? "teuer" : ""} ${zu ? "zu" : ""}" ${zu ? "disabled" : ""} data-tu="ware:${id}" aria-pressed="${w}"><span class="ding g${d.guete}">${dingbild(d)}${n > 1 ? `<small>${n}</small>` : ""}${istTeil(d) && S.besser(id) ? PFEIL : ""}</span><h3>${d.name}</h3>${zu ? `<p>${sicher(zu)}</p>` : istTeil(d) ? vergleichHtml(id) || werteHtml(id) : d.wirkung ? werteHtml(id) : `<p>${sicher(d.witz)}</p>`}${geld(preis)}</button>${w ? `<div class="zwei">${kauf ? taste("kaufe:" + id, arm ? "Zu wenig Knöpfe" : "Kaufen", "", arm ? "disabled" : "") : taste("verkaufe:" + id, "Verkaufen")}${n > 1 ? taste("verkaufealle:" + id, "Alle " + n, "hell") : ""}</div>` : ""}`;
    };
    el.seite.innerHTML = `<div class="inhalt"><div class="kopfzeile"><h2>${sicher(personName(p))}</h2>${geld(s.knoepfe)}</div>${dreh("handel", "", [["kaufen", "Kaufen"], ["verkaufen", "Verkaufen"]], handel)}
${!kauf && l.some((id) => DINGE[id].kram) ? taste("kram", "Allen Kram verkaufen", "hell") : ""}<div class="liste">${l.map((id) => zeile(id, kauf ? S.preis(id, p) : S.verkaufspreis(id, p))).join("") || `<p>${kauf ? "Das Regal ist leer." : "Du hast nichts, was hier jemand haben will."}</p>`}${kauf ? S.spaeter(p).map((x) => zeile(x.id, S.preis(x.id, p), x.grund)).join("") : ""}</div>
${rueck.length ? `<h3>Zurückholen</h3><div class="liste">${rueck.map((r, i) => `<button type="button" class="ware" data-tu="zurueckkauf:${i}">${dingKachel(r.id, r.n)}<h3>${DINGE[r.id].name}</h3>${geld(r.preis)}</button>`).join("")}</div>` : ""}</div>`;
  };
  const gehandelt = (ok) => { klang(ok === false ? "nein" : "kauf"); if (handel === "verkaufen" && wareWahl && !R.sachen.zahl(wareWahl)) wareWahl = null; mal(); };
  handeln.handel = (w) => { handel = w; wareWahl = null; mal(); }; handeln.ware = (id) => { wareWahl = wareWahl === id ? null : id; mal(); };
  handeln.kaufe = (id) => gehandelt(R.sachen.kaufe(daten.person, id, 1)); handeln.verkaufe = (id) => gehandelt(R.sachen.verkaufe(id, 1, daten.person)); handeln.verkaufealle = (id) => gehandelt(R.sachen.verkaufe(id, R.sachen.zahl(id), daten.person));
  handeln.kram = () => gehandelt(R.sachen.verkaufeKram(daten.person)); handeln.zurueckkauf = (i) => gehandelt(R.sachen.kaufeZurueck(+i));

  // Färben
  MALE.faerben = () => {
    const B = R.berufe, S = R.sachen, z = (id) => `<div class="zutaten">${REZEPTE[id].zutaten.map(([p, n]) => `<span class="${S.zahl(p) >= n ? "" : "schlechter"}" aria-label="${DINGE[p].name}">${dingbild(DINGE[p])}${S.zahl(p)}/${n}</span>`).join("")}</div>`;
    const kopf = (id) => { const r = REZEPTE[id]; return r.umhang != null ? `<span class="ding">${symbol("ding-umhang", DINGE[PIGMENTE[r.umhang]].bild.farbe)}</span>` : dingKachel(r.ergibt[0], r.ergibt[1]); };
    el.seite.innerHTML = `<div class="inhalt"><div class="kopfzeile"><h2>${daten?.person === "tilda" ? "Tildas Töpfe" : "Färben"}</h2><span class="klein">${B.punkte("faerben")} von ${HOECHSTPUNKTE}</span></div>
<div class="liste">${B.rezepte().map((id) => { const w = wareWahl === id, g = B.warumNicht(id); return `<button type="button" class="ware" data-tu="ware:${id}" aria-pressed="${w}">${kopf(id)}<h3>${REZEPTE[id].name}</h3>${z(id)}${g ? "" : `<span class="geld">${symbol("gehakt")}</span>`}</button>${w ? `<div class="genau"><div class="breit">${REZEPTE[id].ergibt ? werteHtml(REZEPTE[id].ergibt[0]) : "<p>Färbt den Umhang, den du trägst.</p>"}</div>${g ? `<p class="schlechter">${sicher(g)}</p>` : ""}<div class="tun">${taste("ruehre:" + id, "Anrühren", "", g ? "disabled" : "")}</div></div>` : ""}`; }).join("")}
${B.spaeter().map((x) => `<div class="ware zu">${kopf(x.id)}<h3>${REZEPTE[x.id].name}</h3><p>${x.lernen ? "Das bringt dir jemand im Wald bei" : `Ab ${x.ab} Punkten`}</p></div>`).join("")}</div></div>`;
  };
  handeln.ruehre = (id) => { klang(R.berufe.ruehre(id) ? "kauf" : "nein"); mal(); };

  // ---------- Meldungen, große Ansagen, Funde ----------
  const mReihe = [], wartend = [], grossReihe = [], fundReihe = []; let grossZeit = 0, grossJetzt = null, fundZeit = 0, fundJetzt = null;
  function meldung(text, sy, bildHtml) {
    if (!text) return; if (sicht === "szene") { if (!wartend.some((x) => x[0] === text)) wartend.push([text, sy, bildHtml]); return; } const v = mReihe.find((m) => m.text === text && m.t > .3); if (v) { v.t = 2.6; return; }
    const p = document.createElement("p"); p.innerHTML = `${bildHtml || (sy ? bild(sy) : "")}<span>${sicher(text)}</span>`; el.meldungen.append(p); mReihe.push({ p, text, sy, bildHtml, t: 2.6 + text.length * .02 }); while (mReihe.length > 3) mReihe.shift().p.remove();
  }
  const ansage = (html, d = 3) => { grossReihe.push([html, d]); grossWeiter(); };
  function grossWeiter() { if (grossZeit > 0 || !grossReihe.length || sicht !== "spiel") return; const [h, d] = grossJetzt = grossReihe.shift(); grossZeit = d; el.gross.innerHTML = h; el.gross.style.setProperty("--d", d + "s"); el.gross.classList.remove("da"); void el.gross.offsetWidth; el.gross.classList.add("da"); }
  const aufstieg = (st, neu = [], talent) => ansage(`<div class="stern">${symbol("funke")}<b>${st}</b></div><h2>Stufe ${st}</h2>${neu.length || talent ? `<div class="neu">${neu.map((f) => `<span style="--f:${FARBE_F[f]}">${symbol(f)}</span>`).join("")}</div><p>${neu.length ? FAEHIGKEITEN[neu[0]].name : "Du darfst dir ein Talent aussuchen"}</p>` : ""}`, neu.length || talent ? 4 : 3);
  function kapitel(nr) { const k = KAPITEL.find((x) => x.nr === nr); if (k) ansage(`<p>${k.nr}. Kapitel</p><h2>${sicher(k.name)}</h2>${lichterkette(10, 10, "#fff")}`, 4); }
  function fund(id) { if (DINGE[id] && !fundReihe.includes(id)) fundReihe.push(id); }
  function fundZeigen() {
    const id = fundJetzt = fundReihe.shift(), d = DINGE[id]; if (!R.sachen.zahl(id)) return; fundZeit = 7; el.fund.className = "g" + d.guete;
    el.fund.innerHTML = `<span class="ding gross g${d.guete}">${dingbild(d)}</span><div><h3>${d.name}</h3><span class="guete">${GUETE[d.guete].name}</span>${vergleichHtml(id) || werteHtml(id)}</div><div class="knoepfe">${taste("fundzu", "Einstecken", "hell")}${R.sachen.tragbar(id) ? taste("fundan:" + id, "Anziehen") : ""}</div>`; void el.fund.offsetWidth; el.fund.classList.add("da");
  }
  handeln.fundzu = () => { fundZeit = 0; klasse(el.fund, "da", false); }; handeln.fundan = (id) => { if (R.sachen.anlegen(id)) klang("anlegen"); handeln.fundzu(); };

  // ---------- Umrechnen von Welt auf Bild ----------
  let B = innerWidth, H = innerHeight, kam = null; addEventListener("resize", () => { B = innerWidth; H = innerHeight; if (sicht === "menue" && (seite === "karte" || seite === "reise")) mal(); });
  const P = { x: 0, y: 0, w: 1, da: false };
  function aufBild(x, y, z) {
    const v = kam.matrixWorldInverse.elements, p = kam.projectionMatrix.elements, a = v[0] * x + v[4] * y + v[8] * z + v[12], b = v[1] * x + v[5] * y + v[9] * z + v[13], c = v[2] * x + v[6] * y + v[10] * z + v[14], w = p[3] * a + p[7] * b + p[11] * c + p[15], q = Math.abs(w) < 1e-4 ? 1e-4 : w;
    P.w = w; P.x = ((p[0] * a + p[4] * b + p[8] * c + p[12]) / q * .5 + .5) * B; P.y = (.5 - (p[1] * a + p[5] * b + p[9] * c + p[13]) / q * .5) * H; P.da = w > 0 && P.x > -20 && P.x < B + 20 && P.y > -20 && P.y < H + 20; return P;
  }
  // Aufsteigende Zahlen: fester Vorrat, die Bewegung macht der Browser
  const zVorrat = Array.from({ length: 16 }, () => { const s = document.createElement("span"); s.className = "zahl"; $("#zahlen").append(s); return s; }); let zNr = 0, zSeite = 1;
  function zahl(x, y, wert, art = "schaden") {
    if (!E.zahlen && art !== "ep") return; const s = zVorrat[zNr = (zNr + 1) % zVorrat.length], t = typeof wert === "number" ? (art === "heil" || art === "ep" ? "+" : "") + punkt(wert) : wert, k = "zahl " + art; if (s.className !== k) s.className = k; setze(s, t); zSeite = -zSeite; const dx = zSeite * (8 + zNr % 4 * 5), g = art === "krit" ? 1.25 : 1, q = (a, b, c) => `translate(${a.toFixed(1)}px,${b.toFixed(1)}px) scale(${c})`;
    s.animate([{ transform: q(x, y, .6 * g), opacity: 0 }, { transform: q(x + dx * .4, y - 16, 1.15 * g), opacity: 1, offset: .16 }, { transform: q(x + dx, y - 42, g), opacity: 1, offset: .65 }, { transform: q(x + dx, y - 58, g), opacity: 0 }], { duration: art === "krit" ? 1050 : 850, easing: "ease-out" });
  }
  const ueber = (w, wert, art) => { if (!kam || !w || sicht !== "spiel") return; const p = aufBild(w.x, boden(w.x, w.z) + (w.hoehe || 2) * .85, w.z); if (p.da) zahl(p.x, p.y, wert, art); };

  // ---------- Nachrichten aus dem Regelwerk ----------
  const hoere = (n, f) => bus.hoere(n, (d) => { if (R) f(d || {}); });
  hoere("gespraech", gespraech); hoere("szene", () => { szeneKommt = true; });
  hoere("treffer", (d) => { if (d.wert > 0) ueber(d.an, d.wert, d.an === R.held ? "selbst" : d.krit ? "krit" : "schaden"); });
  hoere("heilung", (d) => { if (d.wert >= 1) ueber(d.an, d.wert, "heil"); }); hoere("ep", (d) => ueber(R.held, d.wert, "ep"));
  hoere("aufstieg", (d) => aufstieg(d.stufe, d.neu, d.talent)); hoere("meldung", (d) => (d.teil ? textZeigen(2.5) : meldung(d.text, d.symbol)));
  hoere("gegend", (d) => { const n = NAMEN[d.name] || d.name; if (!n) return; if (R.kampf?.imKampf) meldung(n, "karte"); else ansage(`<h2>${sicher(n)}</h2>${lichterkette(10, 10, "#fff")}`, 2.6); });
  hoere("welle", (d) => ansage(d.boss ? "<h2>Jetzt wird es ernst</h2>" : `<h2>Welle ${d.nr}</h2><p>von ${d.von}</p>`, 2));
  hoere("beute", ({ id, n = 1, post }) => { const d = DINGE[id]; if (!d || post || (sicht === "menue" && (seite === "laden" || seite === "faerben"))) return; if (istTeil(d) && (d.guete >= 2 || R.sachen.besser(id))) fund(id); else meldung(n > 1 ? `${n} × ${d.name}` : d.name, "", dingbild(d)); });
  let kn = 0, knZeit = 0; hoere("knoepfe", (d) => { if (d.n > 0 && sicht !== "menue") { kn += d.n; knZeit = .5; } });
  hoere("beruf", (d) => { const b = BERUFE[d.beruf]?.name; if (d.neu) ansage(`<div class="stern">${symbol(d.beruf)}</div><h2>${b}</h2><p>Das kannst du jetzt</p>`, 3); else if (d.punkte % 5 === 0) meldung(`${b} ${d.punkte}`, d.beruf); });
  let homeTipp = false, postNeu = false;
  hoere("quest", ({ nr, was }) => {
    questUhr = 0; const q = QUESTS[nr]; if (was === "an") { if (q && NUMMERN.every((n) => n === nr || QUESTS[n].kapitel !== q.kapitel || !R.stand.quests[n])) kapitel(q.kapitel); textZeigen(4); }
    else if (was === "bereit") textZeigen(4); else if (was === "fertig" && q) { ansage(`<h2>${sicher(q.titel)}</h2>${lichterkette(10, 10, "#fff")}<p>Geschafft</p>`, 3); if (+nr === 11 && !alsApp && !lies("hometipp", false)) homeTipp = true; }
  });
  hoere("tot", () => ansage(`<h2>Kurz schwindelig</h2><p>Gleich geht es ${ZWEI ? "am Brunnen" : "an der Wunschquelle"} weiter</p>`, 3));

  // ---------- Knöpfe im Spiel: Tippen löst aus, Ziehen läuft weiter ----------
  const HTUN = {
    menue: () => oeffne("karte"), held: () => oeffne("ausruestung"), auftrag: () => { if (textZeit > 0) oeffne("quests"); else { klang("tipp"); textZeigen(4); } }, spur: () => { klang("tipp"); textZeigen(3); tun.spur?.(); },
    trank: () => { const id = R.sachen.heilmittel(); if (id) tun.trank ? tun.trank(id) : R.sachen.trinke(id); }, reiten: () => (tun.reiten ? tun.reiten() : R.reite?.()),
  };
  LAGE.forEach((_, i) => { HTUN["fk" + i] = () => { const id = fks[i].id; if (!id) return; if (!gelernt.koennen) lerne("koennen"); tun.faehigkeit ? tun.faehigkeit(id) : R.wirke ? R.wirke(id) : R.kampf.wirke(id); }; });
  const griffe = new Map(), gib = (type, e, x = e.clientX, y = e.clientY) => tun.ziehen?.({ type, pointerId: e.pointerId, clientX: x, clientY: y, timeStamp: e.timeStamp });
  function loslassen() { for (const g of griffe.values()) { griffe.delete(g.id); if (g.zieht) gib("pointercancel", { pointerId: g.id, clientX: g.x, clientY: g.y, timeStamp: performance.now() }); klasse(g.k, "druck", false); } }
  el.hud.addEventListener("pointerdown", (e) => { const k = e.target.closest("[data-h]"); if (!k || griffe.has(e.pointerId)) return; e.preventDefault(); griffe.set(e.pointerId, { k, id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, zieht: false }); klasse(k, "druck", true); try { k.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } });
  el.hud.addEventListener("pointermove", (e) => { const griff = griffe.get(e.pointerId); if (!griff) return; if (!griff.zieht && Math.hypot(e.clientX - griff.x, e.clientY - griff.y) > 12) { griff.zieht = true; klasse(griff.k, "druck", false); gib("pointerdown", e, griff.x, griff.y); } if (griff.zieht) gib("pointermove", e); });
  for (const n of ["pointerup", "pointercancel"]) el.hud.addEventListener(n, (e) => { const g = griffe.get(e.pointerId); if (!g) return; griffe.delete(e.pointerId); klasse(g.k, "druck", false); if (g.zieht) gib("pointercancel", e); else if (n === "pointerup" && e.timeStamp - g.t < 700) HTUN[g.k.dataset.h]?.(); });
  el.hud.addEventListener("keydown", (e) => { const k = e.target.closest("[data-h]"); if (k && (e.code === "Enter" || e.code === "Space")) { e.preventDefault(); HTUN[k.dataset.h]?.(); } });
  el.hud.addEventListener("touchstart", (e) => { if (e.target.closest("[data-h]")) e.preventDefault(); }, { passive: false });
  el.angeln.addEventListener("pointerdown", (e) => { if (!e.target.closest("button")) { e.preventDefault(); R.berufe.angeln.tipp(); } }); handeln.angelzu = () => R.berufe.angeln.abbruch();

  // ---------- Bild für Bild: nur transform und opacity, DOM nur bei Änderung ----------
  const kuehler = (k) => ({ k, id: null, b: k.querySelector(".b"), u: [...k.querySelectorAll(".uhr u")], rest: 0 }), fks = [...ui.querySelectorAll(".fk:not(#trank)")].map(kuehler), trankK = kuehler(el.trank);
  function kuehl(f, r) {
    if (r === f.rest || (r > 0 && Math.abs(r - f.rest) < .004)) return; if (r <= 0 && f.rest > 0) { f.k.classList.remove("bereit"); void f.k.offsetWidth; f.k.classList.add("bereit"); }
    f.rest = r; klasse(f.k, "kalt", r > 0); const a = (1 - r) * 360; f.u[0].style.transform = `rotate(${Math.min(180, a).toFixed(1)}deg)`; f.u[1].style.transform = `rotate(${Math.max(0, a - 180).toFixed(1)}deg)`;
  }
  const hEl = { bild: $("#held .hbild"), stufe: $("#held b"), ring: $("#held .ring .w"), voll: $("#held .voll"), nach: $("#held .nach") }, zEl = { name: $("#ziel .schild span"), stufe: $("#ziel .schild small"), voll: $("#ziel .voll"), nach: $("#ziel .nach"), tat: $("#ziel .tat") };
  const skala = (e, v, alt) => { v = Math.round(klemme(v, 0, 1) * 500) / 500; if (v !== alt) e.style.transform = `scaleX(${v})`; return v; };
  let hA = {}, zA = {}, nachH = 1, nachZ = 1, nachKampf = 0, questAlt = null, questUhr = 0, zielOrt = null, aktNr = null, textZeit = 0, textAlt = "", trankAlt = "", bereit = false, kampfDa = null, faehigAlt = "";
  const lebVorrat = Array.from({ length: 8 }, () => { const d = document.createElement("div"); d.className = "lebchen"; d.innerHTML = "<u></u>"; $("#lebchen").append(d); return { d, u: d.firstChild, v: -1, an: false }; });
  function balken(nr, x, y, z, v, gewaehlt, freund) { const p = aufBild(x, y, z); if (!p.da || p.w > 34) return false; const b = lebVorrat[nr]; if (!b.an) { b.an = true; b.d.style.visibility = "visible"; } b.d.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; b.v = skala(b.u, v, b.v); klasse(b.d, "wahl", gewaehlt); klasse(b.d, "freund", freund); return true; }
  function textZeigen(s) { textZeit = Math.max(textZeit, s); questUhr = 0; textMalen(); }
  function textMalen() { aktNr = R.quests?.aktuelle?.() ?? null; const i = aktNr && info(aktNr); if (!i) { textZeit = 0; return; } const h = `${sicher(erstes(i).text)}<small>${sicher(i.q.titel)}</small>`; if (h !== textAlt) el.auftragtext.innerHTML = textAlt = h; }
  function auftragMalen() {
    aktNr = R.quests?.aktuelle?.() ?? null; const i = aktNr ? info(aktNr) : null, z = i && erstes(i), s = i ? `${aktNr}|${i.z}|${z.symbol}|${z.ist}` : ""; if (s === questAlt) return; const huepf = questAlt?.split("|")[0] === String(aktNr); questAlt = s; klasse(el.auftrag, "an", !!i); if (!i) return;
    el.auftrag.firstChild.innerHTML = bild(z.symbol); el.auftrag.lastChild.innerHTML = z.n > 1 ? `${z.ist}/${z.n}` : i.z === "bereit" ? symbol("gehakt") : ""; el.auftrag.setAttribute("aria-label", `${z.text}${z.n > 1 ? `, ${z.ist} von ${z.n}` : ""}`); if (textZeit > 0) textMalen(); if (huepf) el.auftrag.animate([{ transform: "none" }, { transform: "scale(1.14)" }, { transform: "none" }], { duration: 320 });
  }
  // Wegweiser: Funke über dem Ziel oder am Bildrand, blasser nach 6 Sekunden in der richtigen Richtung
  const w = { gut: 0, d: 0, t: "", o: -1, bild: null };
  function weise(dt, h, kampf) {
    const z = zielOrt; let o = 0;
    if (z && z.x !== undefined && !kampf) {
      const d = Math.hypot(z.x - h.x, z.z - h.z); w.gut = d < w.d - dt * 1.2 ? w.gut + dt : Math.max(0, w.gut - dt * 2.5); w.d = d; o = d < klemme(z.r || 3, 3, 12) ? 0 : w.gut > 6 ? .3 : 1;
      if (o) {
        const p = aufBild(z.x, boden(z.x, z.z) + 3.4, z.z), l = 40, r = B - 40, ob = 190, un = H - 175, mx = B / 2, my = H * .48, drin = p.w > 0 && p.x > l && p.x < r && p.y > ob && p.y < un; let x = p.x, y = p.y, a = 0;
        if (!drin) { let dx = x - mx, dy = y - my; if (p.w <= 0) { dx = -dx; dy = Math.abs(dy) + H * .3; } const f = Math.min(dx > 0 ? (r - mx) / dx : dx < 0 ? (l - mx) / dx : 1e9, dy > 0 ? (un - my) / dy : dy < 0 ? (ob - my) / dy : 1e9); x = mx + dx * f; y = my + dy * f; a = Math.atan2(dy, dx) * 57.3; }
        const t = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (t !== w.t) { w.t = t; el.weiser.style.transform = t; if (!drin) el.weiser.firstChild.style.transform = `rotate(${a.toFixed(0)}deg)`; } if (drin !== w.bild) { w.bild = drin; klasse(el.weiser, "imbild", drin); }
      }
    } else w.gut = 0;
    if (o !== w.o) { w.o = o; el.weiser.style.opacity = o; klasse(el.weiser, "an", o > 0); }
  }
  // ---------- Einführung ohne Text: Hand zeigt, was zu tun ist, bis es einmal gelingt ----------
  let gelernt = lies("einfuehrung", {}), nochmal = false, stillZeit = 0, gegangen = 0, letzter = null, handArt = "", handT = ""; const lerne = (n) => { gelernt[n] = true; stillZeit = 0; merke("einfuehrung", gelernt); };
  function zeigeHand(art, x = 0, y = 0) { if (art !== handArt) { handArt = art; klasse(el.handzeig, "da", !!art); klasse(el.handzeig, "ziehen", art === "ziehen"); klasse(el.handzeig, "tippen", art === "tippen"); } if (art) { const t = `translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`; if (t !== handT) { handT = t; el.handzeig.style.transform = t; } } }
  function fuehreEin(dt, h, k) {
    const weg = letzter ? Math.hypot(h.x - letzter.x, h.z - letzter.z) : 0; letzter ||= { x: 0, z: 0 }; letzter.x = h.x; letzter.z = h.z; if (weg > .02) { stillZeit = 0; gegangen += Math.min(weg, 1); } else stillZeit += dt;
    klasse(fks[0].k, "zeig", !gelernt.koennen && k.imKampf && fks[0].rest <= 0);
    if (!gelernt.ziehen) { if (gegangen > 2.5) lerne("ziehen"); else { zeigeHand(stillZeit > 2 && !k.imKampf && fundZeit <= 0 ? "ziehen" : "", B / 2 - 30, H * .77); return; } }
    if (!gelernt.tippen) {
      if (!nochmal && Object.keys(R.stand.quests).length) lerne("tippen"); else { let best = null, bd = 9; for (const p of R.quests?.personen?.() || []) { const d = Math.hypot(p.x - h.x, p.z - h.z); if (p.da && d < bd && (nochmal || R.quests.zeichen(p.id) === "neu")) { bd = d; best = p; } } if (best && stillZeit > .6) { const p = aufBild(best.x, boden(best.x, best.z) + 1.1, best.z); if (p.da) { zeigeHand("tippen", p.x - 18, p.y); return; } } }
    }
    zeigeHand("");
  }
  hoere("gespraech", () => { if (!gelernt.tippen) { lerne("tippen"); nochmal = false; } });
  function ring(anker, ort, da) { klasse(el.daumen, "da", da); klasse(el.daumenpunkt, "da", da); if (!da || !anker) return; el.daumen.style.transform = `translate(${anker.x}px,${anker.y}px)`; const dx = ort.x - anker.x, dy = ort.y - anker.y, l = Math.hypot(dx, dy), f = l > 56 ? 56 / l : 1; el.daumenpunkt.style.transform = `translate(${anker.x + dx * f}px,${anker.y + dy * f}px)`; }
  const fEl = $("#fortschritt u"); let fAlt = false; function fortschritt(p) { const da = p !== null; if (da !== fAlt) { fAlt = da; el.fortschritt.style.visibility = da ? "visible" : "hidden"; } if (!da) return; const q = aufBild(R.held.x, boden(R.held.x, R.held.z) + 2.7, R.held.z); el.fortschritt.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)`; fEl.style.transform = `scaleX(${klemme(p, 0, 1).toFixed(3)})`; }
  let zeitAlt = ""; function uhr(sek) { const t = sek === null ? "" : `${Math.floor(sek / 60)}:${String(Math.floor(sek % 60)).padStart(2, "0")}`; if (t === zeitAlt) return; if (!zeitAlt || !t) { el.zeit.hidden = !t; el.zeit.innerHTML = symbol("uhr") + "<span></span>"; } zeitAlt = t; if (t) { el.zeit.lastChild.textContent = t; klasse(el.zeit, "knapp", sek < 20); } }
  // Was gerade zählt, als Zeichen statt Text: nachspielen, begleiten, beschützen, Wellen im Keller
  let aufAlt = "", aufV = -1, aufU = null, hauchNr = 0; const perlen = (n, voll, boss) => Array.from({ length: n }, (_, i) => `<i class="${i < voll ? "voll" : ""}${i === voll ? " jetzt" : ""}">${boss && i === n - 1 ? symbol("krone") : ""}</i>`).join("");
  hoere("wechsel", (d) => { hauchNr = d.nr; });
  function aufgabeMalen(a, ziel) {
    const w = R.instanz?.anzeige; let s = "", v = -1;
    if (w && !(w.boss && ziel?.boss)) s = `welle|${w.nr}|${w.von}`; else if (a?.art === "folge") s = `folge|${a.n}|${a.von}|${a.hoert}|${a.symbol}`; else if (a?.art === "geleit") { s = `geleit|${a.wer}|${!!a.wartet}`; v = a.t; } else if (ZWEI && a?.art === "wehre") { s = `wehre|${a.nr}|${a.von}|${a.ding.art}`; v = a.ding.d?.leben ?? 1; }
    if (s !== aufAlt) {
      aufAlt = s; aufV = -1; const strich = '<span class="balken"><i><u class="voll"></u></i></span>'; klasse(el.aufgabe, "da", !!s);
      if (s) el.aufgabe.innerHTML = s[0] === "f" ? `${bild(a.symbol)}<b>${a.hoert ? "Jetzt du" : "Hör zu"}</b><span class="perlen">${perlen(a.von, a.hoert ? a.n : -1)}</span>` : s[0] === "g" ? `${bild(a.wer)}${a.wartet ? `<b>${sicher(personName(a.wer))} wartet</b>` : strich}`
        : w && s.startsWith("welle") ? `<span class="perlen" aria-label="Welle ${w.nr} von ${w.von}">${perlen(w.von, w.nr - 1, true)}</span>` : `${bild(a.ding.art)}${strich}<span class="perlen">${perlen(a.von, a.nr - 1)}</span>`;
      klasse(el.aufgabe, "hoert", a?.art === "folge" && a.hoert); aufU = el.aufgabe.querySelector(".voll:not(i)");
    }
    if (v >= 0 && aufU) aufV = skala(aufU, v, aufV);
    const f = ziel?.hauch ? `${hauchNr}` : ""; if (f !== zA.hauch) { zA.hauch = f; const e = el.ziel.lastChild; klasse(e, "da", !!f); if (f) { e.style.background = ziel.hauch; setze(e, f === "0" ? "Weg da" : "Nah ran"); } }
  }
  let angelAlt = ""; const aEl = { rufen: $("#angeln .rufen"), takt: $("#angeln .takt") };
  function angle() {
    const l = R.berufe?.angeln?.lage, p = l?.phase || "ruhe", da = p !== "ruhe"; if (angelAlt !== p) { angelAlt = p; an(el.angeln, da); klasse(el.hud, "da", !da); klasse(el.angeln, "biss", p === "biss" || p === "drill"); klasse(el.angeln, "drill", p === "drill"); klasse(el.angeln, "ruft", /biss|drill|fang|weg/.test(p)); setze(aEl.rufen, p === "biss" ? "Jetzt!" : p === "fang" ? DINGE[l.fisch]?.name || "Hab ihn!" : p === "weg" ? "Weg ist er" : ""); }
    if (!da) return false; klasse(el.angeln, "zupft", l.zupft && p === "warten"); if (p === "drill") { aEl.takt.style.transform = `scale(${(1.5 - .5 * l.takt).toFixed(3)})`; setze(aEl.rufen, `${l.treffer} von ${l.noetig}`); } return true;
  }

  function update(dt, R1, kamera) {
    if (R1) R = R1; if (kamera) kam = kamera; if (!bereit) { bereit = true; document.getElementById("laden")?.classList.add("weg"); setTimeout(karteVorbereiten, 2500); }
    for (let i = mReihe.length - 1; i >= 0; i--) { const m = mReihe[i]; m.t -= dt; if (m.t < .3) klasse(m.p, "weg", true); if (m.t <= 0) { m.p.remove(); mReihe.splice(i, 1); } }
    if (wartend.length && sicht === "spiel" && mReihe.length < 2 && grossZeit <= 0) meldung(...wartend.shift());
    if (knZeit > 0 && sicht === "spiel" && (knZeit -= dt) <= 0) { meldung(kn === 1 ? "1 Knopf" : `${punkt(kn)} Knöpfe`, "knopf"); kn = 0; }
    if (grossZeit > 0 && (grossZeit -= dt) <= 0) { klasse(el.gross, "da", false); grossWeiter(); }
    if (sicht !== "spiel" || !R?.kampf || !R.stand || !kam) return; if (angle()) return; const h = R.held, s = R.stand, k = R.kampf;
    // Held
    if (hA.held !== s.held) { hA.held = s.held; hEl.bild.innerHTML = symbol("held-" + s.held); } if (hA.stufe !== h.stufe) { hA.stufe = h.stufe; hEl.stufe.textContent = h.stufe; }
    const e = h.stufe >= HOECHSTSTUFE ? 100 : Math.round((k.ep ?? s.ep) / epBis(h.stufe) * 100); if (e !== hA.ep) { hA.ep = e; hEl.ring.style.strokeDashoffset = 100 - e; }
    const l = h.leben / h.max; hA.l = skala(hEl.voll, l, hA.l); nachH = l > nachH ? l : Math.max(l, nachH - dt * .45); hA.n = skala(hEl.nach, nachH, hA.n); klasse(el.held, "wenig", l < .3);
    // Fähigkeiten: im Kampf und 3 s danach
    if (k.imKampf) nachKampf = 3; else if (nachKampf > 0) nachKampf -= dt; const kampf = k.imKampf || nachKampf > 0, bek = k.bekannt(), f = s.held + bek.join();
    if (f !== faehigAlt) { faehigAlt = f; fks.forEach((x, i) => { x.id = bek[i] || null; if (x.id) { x.b.innerHTML = symbol(x.id); x.k.style.setProperty("--f", FARBE_F[x.id]); x.k.setAttribute("aria-label", FAEHIGKEITEN[x.id].name); } }); kampfDa = null; }
    if (kampf !== kampfDa) { kampfDa = kampf; fks.forEach((x) => klasse(x.k, "an", kampf && x.id)); } if (kampf) for (const x of fks) if (x.id) kuehl(x, k.abkling(x.id));
    const mittel = l < .6 && h.zustand !== "tot" ? R.sachen.heilmittel() : null, ta = mittel ? mittel + R.sachen.zahl(mittel) : ""; if (ta !== trankAlt) { trankAlt = ta; klasse(el.trank, "an", !!mittel); if (mittel) { trankK.b.innerHTML = dingbild(DINGE[mittel]); el.trank.lastChild.textContent = R.sachen.zahl(mittel); } } if (mittel) kuehl(trankK, R.sachen.trankRest());
    klasse(el.reitknopf, "an", !kampf && s.reittiere.length > 0 && !R.instanz?.an); klasse(el.menueknopf, "an", !k.imKampf);
    // Ziel oder Boss
    const zeigbar = (x) => x && x.seite === "grau" && x.zustand !== "bunt" && x.zustand !== "weg"; let z = zeigbar(k.ziel) ? k.ziel : null; if (!z?.boss && k.imKampf) for (const x of k.wesen) if (x.boss && zeigbar(x) && x.zustand !== "ruhe" && x.zustand !== "heim") { z = x; break; }
    if (z !== zA.z) { zA.z = z; klasse(el.ziel, "da", !!z); if (z) { klasse(el.ziel, "boss", z.boss); setze(zEl.name, z.name); setze(zEl.stufe, String(z.stufe)); nachZ = z.leben / z.max; } }
    if (z) { const v = z.leben / z.max; zA.v = skala(zEl.voll, v, zA.v); nachZ = v > nachZ ? v : Math.max(v, nachZ - dt * .5); zA.n = skala(zEl.nach, nachZ, zA.n); const t = z.tat && z.tat.art !== "schlag" && z.tat.dauer ? klemme(z.tat.t / z.tat.dauer, 0, 1) : 0; if (t > 0 !== zA.t) { zA.t = t > 0; zEl.tat.style.opacity = t > 0 ? 1 : 0; } if (t > 0) zEl.tat.style.transform = `scaleX(${t.toFixed(2)})`; }
    // Balken über den Köpfen
    let nr = 0; const auf1 = R.quests?.anzeige?.(), baum = auf1?.art === "wehre" ? auf1.ding : R.quests?.lauf?.welle && R.dinge?.find((d) => d.id === "herzbaum"); if (baum && balken(0, baum.x, boden(baum.x, baum.z) + (baum.id === "herzbaum" ? 5 : 3.6), baum.z, baum.d.leben ?? 1, false, true)) nr++;
    for (const x of k.wesen) { if (nr >= 8) break; if (x === h || x.boss || x.zustand === "weg" || x.zustand === "bunt" || x.zustand === "tot" || (x.leben >= x.max && x !== k.ziel)) continue; if (balken(nr, x.x, boden(x.x, x.z) + (x.hoehe || 1.5) + .35, x.z, x.leben / x.max, x === k.ziel, x.seite !== "grau")) nr++; }
    for (; nr < 8; nr++) { const b = lebVorrat[nr]; if (b.an) { b.an = false; b.d.style.visibility = "hidden"; } }
    aufgabeMalen(auf1, z);
    // Quest, Weg, Handgriffe
    if ((questUhr -= dt) <= 0) { questUhr = .3; zielOrt = R.quests?.ziel?.() || null; auftragMalen(); const u = R.quests?.uhr?.(); uhr(u ? Math.max(0, u.frist - u.zeit) : null); if (postNeu) { postNeu = false; if (R.sachen.post?.().length) meldung("In der Post wartet etwas. Mach Platz in der Tasche.", "brief"); } }
    weise(dt, h, k.imKampf || !!h.rutscht); fortschritt(R.tut?.dauer > .25 ? R.tut.t / R.tut.dauer : null);
    if (textZeit > 0) textZeit -= dt; klasse(el.auftragtext, "da", textZeit > 0 && !z); const eng = !!z || textZeit > 0; klasse(el.aufgabe, "tief", eng); klasse(el.meldungen, "tief", textZeit > 0 && !z && !aufAlt); klasse(el.meldungen, "tiefer", eng && !!aufAlt);
    if (fundZeit > 0) { if ((fundZeit -= dt) <= 0) klasse(el.fund, "da", false); else if (kampf) { fundZeit = 0; klasse(el.fund, "da", false); } } else if (fundReihe.length && !kampf && grossZeit <= 0) fundZeigen();
    if (homeTipp && !kampf && grossZeit <= 0 && fundZeit <= 0 && !fundReihe.length && !offeneReden) { homeTipp = false; merke("hometipp", true); oeffne("home"); }
    fuehreEin(dt, h, k);
  }

  // ---------- Szene und Schwarzblende ----------
  function szene(ja, blase = null) { if (!ja) { if (sicht === "szene") zeige(offeneReden ? "gespraech" : "spiel"); return; } if (sicht !== "szene") { zeige("szene"); szeneSeit = performance.now(); } el.szene.innerHTML = `${blase?.text ? `<p>${personName(blase.wer) ? `<b>${sicher(personName(blase.wer))}</b>` : ""}${sicher(blase.text)}</p>` : ""}<button type="button" data-tu="szeneweiter" aria-label="Szene überspringen">${symbol("ueberspringen")}</button>`; }
  handeln.szeneweiter = () => tun.szeneWeiter?.();
  let szeneSeit = 0; el.szene.addEventListener("click", (e) => { if (!e.target.closest("button") && performance.now() - szeneSeit > 500) tun.szeneWeiter?.(); });   // Tippen aufs Bild schaltet weiter

  wende(); ton(); tun.qualitaet?.(E.qualitaet); tun.haende?.(E.hand); tun.zahlen?.(E.zahlen); titel();
  return {
    update, gespraech, wahl: async (l, o) => { const r = await wahl(l, o); el.gespraech.innerHTML = ""; if (!offeneReden) zeige("spiel"); return r; }, meldung: (t, s) => meldung(t, s), zahl, aufstieg, kapitel, fund, ring, szene, titel, ansage: (t, u = "") => ansage(`<h2>${sicher(t)}</h2>${u ? `<p>${sicher(u)}</p>` : ""}`),
    menue: (ja = true, s = "karte", d = null) => (ja ? oeffne(s, d) : Promise.resolve(schliesse())), laden: (person) => { handel = "kaufen"; wareWahl = null; return oeffne("laden", { person }); }, faerben: () => { wareWahl = null; return oeffne("faerben"); },
    schwarz: (ja) => klasse(el.schwarz, "da", ja), aufBild: (x, y, z) => (kam ? aufBild(x, y, z) : null), spiel(nr) { platz = nr; leere(); postNeu = true; zeige("spiel"); }, get offen() { return sicht !== "spiel"; }, get sicht() { return sicht; }, get platz() { return platz; }, einstellungen: E,
  };
}

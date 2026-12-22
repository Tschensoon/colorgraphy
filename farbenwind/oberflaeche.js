// Farbenwind – Anzeige im Spiel, Menü, Endekarte, Tagesziele und gespeicherte Werte.
import { U, LANDSCHAFTEN, bus, klemme } from "./kern.js";
import { ton } from "./ton.js";

// ---------- Speicher ----------
const VOR = "farbenwind-";
const lies = (k, sonst) => { try { const v = localStorage.getItem(VOR + k); return v === null ? sonst : v; } catch { return sonst; } };
const liesJson = (k, sonst) => { try { return JSON.parse(lies(k, "null")) ?? sonst; } catch { return sonst; } };
const merke = (k, v) => { try { localStorage.setItem(VOR + k, typeof v === "string" ? v : JSON.stringify(v)); } catch { /* privater Modus: Spiel läuft ohne Speicher */ } };
const zahlAus = (k) => Math.max(0, Math.floor(Number(lies(k, 0)) || 0));

// ---------- Kleine Helfer ----------
const zahl = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
const css = (f) => typeof f === "number" ? "#" + f.toString(16).padStart(6, "0")
  : typeof f === "string" ? (/^[0-9a-f]{6}$/i.test(f) ? "#" + f : f)
  : f && "r" in f ? `rgb(${Math.round(f.r * 255)} ${Math.round(f.g * 255)} ${Math.round(f.b * 255)})` : "#999";
const svg = (inhalt, box = "0 0 24 24", klasse = "zeichen") => `<svg class="${klasse}" viewBox="${box}" aria-hidden="true">${inhalt}</svg>`;
const TROPFEN = svg('<path d="M12 3.2c3.6 4.5 5.7 7.7 5.7 10.6a5.7 5.7 0 0 1-11.4 0C6.300 10.900 8.400 7.700 12 3.200Z" fill="currentColor"/>', undefined, "zeichen tropfen");
const BILD = {
  pause: svg('<path d="M9 6v12M15 6v12"/>'),
  ziele: svg('<path d="M5 19c4-1 5-4 7-7s4-6 7-7"/><path d="M12.500 5H19v6.500"/>'),
  regler: svg('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>'),
  hilfe: svg('<path d="M8.700 9.200a3.400 3.400 0 1 1 5 3c-1.200.7-1.700 1.300-1.700 2.600"/><path d="M12 18.200v.1"/>'),
  zu: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  haken: svg('<path d="M5 12.500c2 1 3.200 2.500 4.300 4.500C11.500 12 14.500 8.500 19 6"/>'),
};

// Gemalter Strich: weiche geschlossene Form, am Ende trocknet der Pinsel in einzelne Borsten aus
function strich(b, h, bogen, saat = 1) {
  const r = (i) => Math.sin(i * .55 + saat * 1.7) * .6 + Math.sin(i * 1.15 + saat * 4) * .4, mitteY = (t) => h / 2 + bogen * Math.sin(t * Math.PI * 1.7 + .4);
  const form = (von, bis, lage, dicke, spitzAn, spitzAus, n) => {
    const o = [], u = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = (von + (bis - von) * t) * b, d = dicke * Math.sqrt(Math.sin(Math.min(1, t / spitzAn) * 1.5708)) * Math.min(1, Math.pow((1 - t) / spitzAus, .55));
      o.push([x, mitteY(x / b) + lage - d * (.95 + .05 * r(i))]); u.push([x, mitteY(x / b) + lage + d * (.94 + .06 * r(i + 9))]);
    }
    const p = [...o, ...u.reverse()], k = (z) => z.toFixed(1); // durch die Mittelpunkte gelegt, damit keine Ecken bleiben
    let w = `M${k(p[0][0])} ${k(p[0][1])}`;
    for (let i = 1; i < p.length - 1; i++) w += `Q${k(p[i][0])} ${k(p[i][1])} ${k((p[i][0] + p[i + 1][0]) / 2)} ${k((p[i][1] + p[i + 1][1]) / 2)}`;
    return w + "Z";
  };
  const H = h / 2 - Math.abs(bogen);
  return form(0, .965, 0, H, .05, .07, 40) + form(.7, 1, -H * .42, H * .3, .3, .5, 8) + form(.72, .985, H * .5, H * .26, .3, .5, 8) + form(.02, .3, H * .62, H * .3, .4, .5, 8);
}
const LEISTE = strich(200, 18, 1.8, 1), FLECK = strich(300, 64, 1.5, 3), UNTER = strich(260, 12, 1.6, 2);
// Farben der Striche je Landschaft: Knopfverlauf (2) und Farbkraft (3), so gewählt, dass die Mitte nicht vergraut
const MALFARBEN = ["ffb545 ff6a8c ff5e8a ffb545 6fe0c8", "ffc93c ff7f94 ff6b8a ffc93c a6e05a", "ff7f68 ffd08a ff6f59 ffb27a ffe9b0", "5cffe0 8fc0ff ff7ad9 a59cff 5cffe0"].map((z) => z.split(" ").map((c) => "#" + c));
// Segel in den Farben der Figur, streifenweise
let segelNr = 0;
function segelBild(farben) {
  const f = (Array.isArray(farben) ? farben : [farben]).map(css), id = "segel" + segelNr++, b = 56 / f.length;
  return `<svg viewBox="0 0 64 40" aria-hidden="true"><clipPath id="${id}"><path d="M4 30C10 13 21 6 32 6s22 7 28 24c-8-6-18-9-28-9s-20 3-28 9Z"/></clipPath><g clip-path="url(#${id})">${f.map((c, i) => `<path fill="${c}" d="M${4 + i * b} 0h${b + .5}v40h-${b + .5}z"/>`).join("")}<path fill="#fff" opacity=".28" d="M4 30C10 13 21 6 32 6s22 7 28 24C53 17 43 11 32 11S11 17 4 30Z"/></g></svg>`;
}

// ---------- Tagesziele: aus dem Berliner Datum berechnet, für alle gleich ----------
const heute = () => { try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); } catch { return new Date().toISOString().slice(0, 10); } };
const ARTEN = { // summe: zählt über den Tag, sonst bester Wert einer Runde
  strecke: { w: [600, 1000, 1600], t: (n) => `Flieg ${zahl(n)} m in einer Runde` },
  kombo: { w: [3, 5, 7], t: (n) => `Erreiche Kombo ×${n}` },
  heil: { w: [300, 600, 1000], t: (n) => `Flieg ${zahl(n)} m, ohne einen Felsen zu berühren` },
  rundetropfen: { w: [30, 60, 100], t: (n) => `Sammle ${n} Tropfen in einer Runde` },
  tropfen: { w: [80, 150, 250], summe: 1, t: (n) => `Sammle heute ${n} Tropfen` },
  landung: { w: [8, 16, 30], summe: 1, t: (n) => `Lande heute ${n}-mal sauber im Hang` },
  ring: { w: [3, 6, 12], summe: 1, t: (n) => `Flieg heute durch ${n} Windringe` },
  kette: { w: [4, 8, 14], summe: 1, t: (n) => `Sammle heute ${n} Tropfenketten vollständig` },
  luft: { w: [30, 60, 120], summe: 1, t: (n) => `Bleib heute ${n} Sekunden in der Luft` },
};
const LOHN = [30, 50, 80];
function zieleFuer(tag) {
  let s = 0; for (const c of tag) s = (Math.imul(s, 31) + c.charCodeAt(0)) >>> 0;
  const z = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rest = Object.keys(ARTEN);
  return [0, 1, 2].map((stufe) => { const art = rest.splice(Math.floor(z() * rest.length), 1)[0], n = ARTEN[art].w[stufe]; return { art, n, lohn: LOHN[stufe], text: ARTEN[art].t(n) }; });
}

// ---------- Oberfläche ----------
export function baueOberflaeche(sp, tun, segel = []) {
  const ui = document.getElementById("ui") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "ui" }));
  const finger = matchMedia("(pointer:coarse)").matches, ruhig = matchMedia("(prefers-reduced-motion:reduce)");
  const knopf = (id, text) => `<button type="button" class="gemalt" id="${id}"><svg viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><path d="${FLECK}" fill="url(#malfarbe)"/></svg><span>${text}</span></button>`;
  const unterstrich = `<svg class="unterstrich" viewBox="0 0 260 12" aria-hidden="true"><path d="${UNTER}" fill="url(#malfarbe)"/></svg>`;
  const tonSchalter = (id) => `<button type="button" role="switch" class="schalter" id="${id}"><span>Ton</span><i aria-hidden="true"></i></button>`;
  ui.innerHTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="malfarbe"><stop offset="0" style="stop-color:var(--m1)"/><stop offset="1" style="stop-color:var(--m2)"/></linearGradient><linearGradient id="kraftfarbe"><stop offset="0" style="stop-color:var(--k1)"/><stop offset=".5" style="stop-color:var(--k2)"/><stop offset="1" style="stop-color:var(--k3)"/></linearGradient></defs></svg>
<div id="hud">
  <div id="stand"><div id="punkte" aria-label="Punkte">0</div>
    <div id="kraft" role="meter" aria-label="Farbkraft" aria-valuemin="0" aria-valuemax="100"><svg viewBox="0 0 200 18"><path class="grund" d="${LEISTE}"/></svg><svg viewBox="0 0 200 18" id="kraftvoll"><path d="${LEISTE}" fill="url(#kraftfarbe)"/></svg><span id="mal"></span></div></div>
  <button type="button" id="pauseknopf" aria-label="Pause">${BILD.pause}</button>
  <div id="boni" aria-hidden="true"></div>
  <div id="kombo" aria-hidden="true"><b></b><span></span></div>
  <div id="ort" role="status"></div>
  <div id="warnung" role="status"><div><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="grund" cx="32" cy="32" r="28"/><circle id="restring" cx="32" cy="32" r="28" pathLength="100"/></svg><b></b></div><span></span></div>
  <div id="hinweis" role="status"><span></span></div>
</div>
<div id="meldung" role="status"></div>
<main id="menue" class="ansicht">
  <header><h1>Farbenwind</h1>${unterstrich}<p id="rekordzeile"></p></header>
  <div id="unten">
    <p id="segelzeile"><span id="segelname"></span><span id="guthaben"></span></p>
    <div id="segelwahl" role="radiogroup" aria-label="Segel"></div>
    ${knopf("los", "Losfliegen")}
    <button type="button" class="leise" id="voll" data-blatt="vollbild" hidden>Ohne Browserleisten spielen</button>
    <nav><button type="button" data-blatt="ziele">${BILD.ziele}<span>Tagesziele</span></button><button type="button" data-blatt="regler">${BILD.regler}<span>Einstellungen</span></button><button type="button" data-blatt="hilfe">${BILD.hilfe}<span>Hilfe</span></button></nav>
    <p class="links"><a href="index.html">Colorgraphy</a><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a></p>
  </div>
</main>
<section id="pause" class="ansicht papier" role="dialog" aria-modal="true" aria-labelledby="pt"><div class="inhalt">
  <h2 id="pt">Pause</h2><ul class="ziele"></ul>${knopf("weiter", "Weiter")}
  <div class="reihe"><button type="button" class="leise" id="neustart">Neu starten</button><button type="button" class="leise" id="pmenue">Zum Menü</button></div>${tonSchalter("ptton")}
</div></section>
<section id="ende" class="ansicht papier" role="dialog" aria-modal="true" aria-labelledby="et"><div class="inhalt">
  <h2 id="et"></h2><div id="endpunkte"></div><div id="neurekord">Neuer Rekord${unterstrich}</div>
  <dl><div><dt>Strecke</dt><dd id="e1"></dd></div><div><dt>Tropfen</dt><dd id="e2"></dd></div><div><dt>Beste Kombo</dt><dd id="e3"></dd></div></dl>
  ${knopf("nochmal", "Nochmal")}<button type="button" class="leise" id="emenue">Zum Menü</button><ul class="ziele"></ul>
</div></section>
<section id="blatt" class="ansicht papier" role="dialog" aria-modal="true" aria-labelledby="bt"><button type="button" id="blattzu" aria-label="Schließen">${BILD.zu}</button><div class="inhalt">
  <h2 id="bt"></h2>
  <div data-teil="ziele"><p>Jeden Tag gibt es drei neue, für alle dieselben.</p><ul class="ziele"></ul></div>
  <div data-teil="regler">${tonSchalter("bton")}
    <fieldset><legend>Grafik</legend><div class="wahl">${[["auto", "Automatisch"], ["schoen", "Schön"], ["sparsam", "Sparsam"]].map(([w, t]) => `<label><input type="radio" name="qualitaet" value="${w}"><span>${t}</span></label>`).join("")}</div><p class="klein">Sparsam schont den Akku und hilft, wenn es ruckelt.</p></fieldset>
    <fieldset><legend>Lenkung</legend><div class="wahl">${[["sanft", "Sanft"], ["normal", "Normal"], ["flink", "Flink"]].map(([w, t]) => `<label><input type="radio" name="lenkung" value="${w}"><span>${t}</span></label>`).join("")}</div></fieldset>
    <button type="button" class="leise" id="einfneu">Einführung noch einmal zeigen</button></div>
  <div data-teil="vollbild"><p>Das iPhone blendet die Leisten oben und unten nur aus, wenn das Spiel auf dem Home-Bildschirm liegt. Das dauert eine halbe Minute und gilt dann für immer.</p>
    <ol class="schritte"><li>Öffne diese Seite in Safari. Aus einer anderen App kommst du über den Kompass unten rechts dorthin.</li><li>Tipp auf Teilen, das Quadrat mit dem Pfeil nach oben. Siehst du es nicht, steckt es hinter den drei Punkten.</li><li>Wähl „Zum Home-Bildschirm“ und lass „Als Web-App öffnen“ eingeschaltet.</li><li>Starte Farbenwind über das neue Symbol.</li></ol>
    <p class="klein">Rekord und Tropfen aus dem Browser kommen nicht mit, dort fängst du neu an.</p>
    ${knopf("ohnevoll", "Jetzt im Browser spielen")}</div>
  <div data-teil="hilfe"><dl class="hilfe">
    <dt>Lenken</dt><dd>${finger ? "Leg einen Daumen irgendwo aufs Bild und zieh ihn zur Seite. Fröbelinchen geht mit und bleibt dort, wo du aufhörst." : "Pfeiltasten links und rechts oder A und D, mit der Maus ziehen."}</dd>
    <dt>Fliegen</dt><dd>Geht von selbst: An jeder Kuppe hebst du ab.</dd>
    <dt>Boni</dt><dd>Sie stecken in großen Blasen. Der Magnet zieht acht Sekunden lang Tropfen an, die Schutzblase fängt einen Felsen ab, der Regenbogen lässt das ganze Tal blühen.</dd>
    <dt>Schwung</dt><dd>Kommt bergab von selbst. Landest du im Hang, der bergab führt, zählt die Landung als sauber.</dd>
    <dt>Farbkraft</dt><dd>Sie sinkt ständig. Tropfen, Windringe und saubere Landungen füllen sie auf. Felsen und Graunebel kosten Farbe.</dd>
    <dt>Kombo</dt><dd>Saubere Landungen, ganze Tropfenketten, Windringe und knappes Vorbeifliegen erhöhen sie. Ab ×5 blüht das ganze Tal.</dd></dl></div>
</div></section>`;
  const $ = (id) => ui.querySelector("#" + id), setze = (e, t) => { if (e.textContent !== t) e.textContent = t; };
  const el = Object.fromEntries(["hud", "punkte", "kraft", "kraftvoll", "mal", "kombo", "ort", "warnung", "boni", "restring", "hinweis", "meldung", "menue", "pause", "ende", "blatt", "segelwahl", "segelname", "guthaben", "rekordzeile", "endpunkte", "neurekord"].map((n) => [n, $(n)]));
  const komboZahl = el.kombo.children[0], komboWort = el.kombo.children[1], restZahl = el.warnung.querySelector("b"), restWort = el.warnung.querySelector("span"), hinweisText = el.hinweis.firstElementChild;
  const klick = (id, fn) => $(id).addEventListener("click", fn);

  // ---------- Gespeichertes ----------
  let rekord = zahlAus("rekord"), guthaben = zahlAus("guthaben"), stumm = lies("ton", "an") === "aus";
  let besitz = liesJson("segel", [0]); if (!Array.isArray(besitz)) besitz = [0]; if (!besitz.includes(0)) besitz.push(0);
  let aktiv = Number(lies("segel-aktiv", 0)) || 0; if (!segel[aktiv] || !besitz.includes(aktiv)) aktiv = 0;
  let schau = aktiv, qualitaet = lies("qualitaet", "auto"); if (!["auto", "schoen", "sparsam"].includes(qualitaet)) qualitaet = "auto";
  let einfuehrung = lies("einfuehrung", "") === "fertig5" ? 3 : 0;
  ton.stumm(stumm);

  // ---------- Tagesziele ----------
  let tag, ziele, stand;
  function ladeZiele() {
    const t = heute(); if (t === tag) return; tag = t; ziele = zieleFuer(t);
    const alt = liesJson("ziele", null);
    stand = alt && alt.tag === t && Array.isArray(alt.wert) && alt.wert.length === 3 && Array.isArray(alt.fertig) ? alt : { tag: t, wert: [0, 0, 0], fertig: [false, false, false] };
  }
  ladeZiele();
  function zielwert(art, v) { // Summenziele bekommen Zuwachs, die anderen den erreichten Wert
    for (let i = 0; i < 3; i++) if (ziele[i].art === art && !stand.fertig[i]) {
      stand.wert[i] = ARTEN[art].summe ? stand.wert[i] + v : Math.max(stand.wert[i], v);
      if (stand.wert[i] >= ziele[i].n) { stand.fertig[i] = true; guthaben += ziele[i].lohn; merke("guthaben", String(guthaben)); merke("ziele", stand); melde(`Tagesziel geschafft: ${ziele[i].lohn} Tropfen für dich`); ton.ziel(); }
    }
  }
  function zeigeZiele() {
    const h = ziele.map((z, i) => `<li class="${stand.fertig[i] ? "fertig" : ""}"><span>${z.text}</span><em>${stand.fertig[i] ? BILD.haken : TROPFEN + z.lohn}</em><i style="--w:${klemme(stand.wert[i] / z.n, 0, 1)}"></i><small>${stand.fertig[i] ? "Geschafft" : `${zahl(Math.floor(stand.wert[i]))} von ${zahl(z.n)}`}</small></li>`).join("");
    ui.querySelectorAll("ul.ziele").forEach((u) => { u.innerHTML = h; });
  }
  let meldeZeit = 0;
  function melde(t) { setze(el.meldung, t); el.meldung.classList.add("da"); meldeZeit = 3; }

  // ---------- Segel ----------
  segel.forEach((s, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.innerHTML = segelBild(s.farben) + "<small></small>";
    b.addEventListener("click", () => { schau = i; tun.setSegel(i); if (besitz.includes(i)) { aktiv = i; merke("segel-aktiv", String(i)); } ton.tipp(); zeigeSegel(); });
    b.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = el.segelwahl.children[(i + d + segel.length) % segel.length]; n.focus(); n.click(); });
    el.segelwahl.append(b);
  });
  function zeigeSegel() {
    [...el.segelwahl.children].forEach((b, i) => {
      const da = besitz.includes(i); b.setAttribute("aria-checked", i === schau); b.tabIndex = i === schau ? 0 : -1; b.classList.toggle("zu", !da);
      b.setAttribute("aria-label", segel[i].name + (da ? "" : `, ${segel[i].preis} Tropfen`)); b.lastElementChild.textContent = da ? "" : zahl(segel[i].preis);
    });
    const s = segel[schau], fehlt = s ? s.preis - guthaben : 0; el.guthaben.innerHTML = TROPFEN + zahl(guthaben); el.guthaben.setAttribute("aria-label", `${guthaben} Tropfen gesammelt`);
    if (!s) return;
    if (besitz.includes(schau)) setze(el.segelname, s.name);
    else if (fehlt > 0) setze(el.segelname, `${s.name}, dir fehlen noch ${zahl(fehlt)} Tropfen`);
    else {
      el.segelname.innerHTML = `<button type="button" class="leise">${s.name} für ${zahl(s.preis)} Tropfen holen</button>`;
      el.segelname.firstChild.addEventListener("click", () => {
        if (besitz.includes(schau) || guthaben < s.preis) return;
        guthaben -= s.preis; besitz.push(schau); aktiv = schau; merke("guthaben", String(guthaben)); merke("segel", besitz); merke("segel-aktiv", String(aktiv)); ton.ziel(); zeigeSegel(); el.segelwahl.children[schau].focus();
      });
    }
  }
  const eigenesSegel = () => { if (schau !== aktiv) { schau = aktiv; tun.setSegel(aktiv); } };

  // ---------- Ansichten ----------
  let sicht = "", offen = "", zurueck = null;
  const TITEL = { ziele: "Tagesziele", regler: "Einstellungen", hilfe: "So fliegst du", vollbild: "So wird es Vollbild" };
  function zeige(name) {
    sicht = name;
    for (const n of ["menue", "pause", "ende"]) { const an = n === name; el[n].classList.toggle("da", an); el[n].inert = !an || !!offen; }
    el.blatt.classList.toggle("da", !!offen); el.blatt.inert = !offen;
    el.hud.classList.toggle("da", name === "spiel"); el.hud.inert = name !== "spiel";
  }
  function oeffne(b) {
    offen = b; zurueck = document.activeElement; setze($("bt"), TITEL[b]); if (b === "ziele") { ladeZiele(); zeigeZiele(); }
    ui.querySelectorAll("[data-teil]").forEach((t) => { t.hidden = t.dataset.teil !== b; }); zeige(sicht); el.blatt.scrollTop = 0; $("blattzu").focus({ preventScroll: true });
  }
  function schliesse() { if (!offen) return; offen = ""; zeige(sicht); zurueck?.focus({ preventScroll: true }); }
  ui.querySelectorAll("[data-blatt]").forEach((b) => b.addEventListener("click", () => { ton.tipp(); oeffne(b.dataset.blatt); }));
  klick("blattzu", schliesse); el.blatt.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); schliesse(); } });
  const los = (fn) => () => { ton.an(); eigenesSegel(); document.activeElement?.blur(); fn(); };
  const abflug = los(() => { tun.tonAn(); vollbild().then(() => tun.start()); });
  // Auf dem iPhone kommt vor dem allerersten Flug die Anleitung fürs Vollbild
  klick("los", () => { if (!$("voll").hidden && lies("vollbild", "") !== "gezeigt") { merke("vollbild", "gezeigt"); ton.an(); ton.tipp(); oeffne("vollbild"); } else abflug(); });
  klick("ohnevoll", () => { schliesse(); abflug(); }); klick("nochmal", los(() => tun.neu())); klick("neustart", los(() => { sichern(); tun.neu(); })); klick("weiter", los(() => tun.weiter()));
  klick("pauseknopf", () => tun.pause()); klick("pmenue", () => { sichern(); tun.menue(); }); klick("emenue", () => tun.menue());
  for (const id of ["ptton", "bton"]) klick(id, () => { stumm = !stumm; merke("ton", stumm ? "aus" : "an"); ton.stumm(stumm); if (!stumm) { ton.an(); ton.tipp(); } zeigeRegler(); });
  function zeigeRegler() { for (const id of ["ptton", "bton"]) $(id).setAttribute("aria-checked", !stumm); ui.querySelectorAll('[name="qualitaet"]').forEach((r) => { r.checked = r.value === qualitaet; }); }
  ui.querySelectorAll('[name="qualitaet"]').forEach((r) => r.addEventListener("change", () => { qualitaet = r.value; merke("qualitaet", qualitaet); tun.setQualitaet(qualitaet); }));
  const lenkung = ["sanft", "flink"].includes(lies("lenkung", "")) ? lies("lenkung", "") : "normal";
  ui.querySelectorAll('[name="lenkung"]').forEach((r) => { r.checked = r.value === lenkung; r.addEventListener("change", () => { merke("lenkung", r.value); tun.setLenkung(r.value); }); });
  // Vollbild: Android und iPad können es direkt, das iPhone nur als Web-App vom Home-Bildschirm (dafür der Hinweis im Menü)
  const alsApp = navigator.standalone === true || matchMedia("(display-mode:standalone),(display-mode:fullscreen)").matches, kannVoll = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  $("voll").hidden = !finger || alsApp || kannVoll;
  function vollbild() {
    if (!finger || !kannVoll || document.fullscreenElement || document.webkitFullscreenElement) return Promise.resolve();
    const w = document.documentElement, auf = (async () => { try { await (w.requestFullscreen || w.webkitRequestFullscreen).call(w, { navigationUI: "hide" }); await screen.orientation?.lock?.("portrait"); } catch { /* geht hier nicht, dann eben ohne */ } })();
    return Promise.race([auf, new Promise((r) => setTimeout(r, 900))]);
  }
  klick("einfneu", () => { einfuehrung = 0; merke("einfuehrung", ""); setze($("einfneu"), "Kommt in der nächsten Runde"); });
  ui.addEventListener("contextmenu", (e) => e.preventDefault());

  // ---------- Rundenzähler ----------
  let maxKombo = 1, felsBei = 0, streckeAlt = 0, abgerechnet = true, grund = "", komboNeu = 0, komboZeit = 0, ortZeit = 0, hochzaehlen = -1, endwert = 0;
  function sichern() { merke("ziele", stand); }
  const auf = (n, fn) => bus.hoere(n, fn);
  auf("start", () => {
    ladeZiele(); maxKombo = 1; felsBei = 0; streckeAlt = 0; abgerechnet = false; komboZeit = 0; komboNeu = 0; tipp = 0; tippZeit = 0; tippTropfen = 0; lenkZeit = 0; anzeige = -1; hochzaehlen = -1;
    setze(el.punkte, "0"); if (einfuehrung >= 3) nenneOrt(LANDSCHAFTEN[sp.landschaft]?.name); $("einfneu").textContent = "Einführung noch einmal zeigen";
  });
  auf("landung", (d) => { if (d.gut) { grund = "Saubere Landung"; zielwert("landung", 1); } if (d.luft) zielwert("luft", d.luft); });
  auf("tropfen", () => { zielwert("tropfen", 1); tippTropfen++; });
  auf("kette", () => { grund = "Ganze Kette"; zielwert("kette", 1); });
  auf("ring", () => { grund = "Windring"; zielwert("ring", 1); });
  auf("beinahe", () => { grund = "Knapp vorbei"; });
  auf("fels", () => { felsBei = sp.strecke; });
  auf("kombo", (d) => { if (d.hoch) komboNeu = d.wert; maxKombo = Math.max(maxKombo, d.wert); zielwert("kombo", d.wert); });
  auf("rausch", (d) => { ui.classList.toggle("rausch", !!d.an); if (d.an && !d.bonus) grund = "Farbrausch"; });
  auf("bonus", (d) => nenneOrt(["Magnet: Tropfen fliegen zu dir", "Schutzblase: hält einen Felsen ab", "Regenbogen: Das Tal blüht"][d.sorte]));
  auf("blaseweg", () => nenneOrt("Die Blase hat dich geschützt"));
  auf("landschaft", (d) => { faerbe(d.index); if (sicht === "spiel") nenneOrt(d.name || LANDSCHAFTEN[d.index]?.name); });
  auf("ende", (d) => {
    if (abgerechnet) return; abgerechnet = true;
    const p = Math.round(d.punkte ?? sp.punkte), t = Math.round(d.tropfen ?? sp.tropfen), neu = p > rekord;
    rundenziele(); guthaben += t; merke("guthaben", String(guthaben)); if (neu) { rekord = p; merke("rekord", String(p)); } sichern();
    endwert = p; hochzaehlen = ruhig.matches ? 1 : 0; setze(el.endpunkte, ruhig.matches ? zahl(p) : "0");
    setze($("et"), neu ? "Punkte" : rekord > 0 ? `Punkte, dein Rekord ist ${zahl(rekord)}` : "Punkte"); el.neurekord.classList.toggle("da", neu && p > 0);
    setze($("e1"), zahl(d.strecke ?? sp.strecke) + " m"); setze($("e2"), zahl(t)); setze($("e3"), "×" + (d.maxKombo ?? maxKombo));
  });
  function rundenziele() { zielwert("strecke", sp.strecke); zielwert("heil", sp.strecke - felsBei); zielwert("rundetropfen", sp.tropfen); }
  function nenneOrt(name) { if (!name) return; setze(el.ort, name); el.ort.classList.add("da"); ortZeit = 2.8; }

  // ---------- Einführung: jeder Hinweis erst, wenn er gebraucht wird ----------
  let tipp = 0, tippZeit = 0, tippTropfen = 0, lenkZeit = 0, tippDa = false;
  function tippWeiter() { tipp++; tippZeit = 0; tippDa = false; el.hinweis.classList.remove("da"); if (tipp >= 3) { einfuehrung = 3; merke("einfuehrung", "fertig5"); } }
  function zeigeTipp(t) { if (!tippDa) { tippDa = true; tippZeit = 0; } setze(hinweisText, t); el.hinweis.classList.add("da"); }
  function fuehre(dt, sp) {
    if (einfuehrung >= 3 || tipp >= 3) return;
    tippZeit += dt;
    if (tipp === 0) {
      if (sp.zeit > .8) zeigeTipp(finger ? "Zieh den Daumen zur Seite, Fröbelinchen geht mit" : "Lenken: Pfeiltasten oder mit der Maus ziehen");
      if (Math.abs(sp.lenkung) > .25) lenkZeit += dt;
      if (tippDa && tippZeit > 1.6 && (lenkZeit > .5 || tippZeit > 7)) tippWeiter();
    } else if (tipp === 1) {
      if (!tippDa) { if (tippZeit < 1.2) return; let nah = sp.kraft < 65; for (const d of sp.dinge || []) if (d.an && d.art === "tropfen" && sp.pos.z - d.z > 4 && sp.pos.z - d.z < 45) { nah = true; break; } if (nah) { tippTropfen = 0; zeigeTipp("Tropfen halten die Farbe am Leben"); } }
      else if (tippZeit > 2.4 && (tippTropfen >= 2 || tippZeit > 7)) tippWeiter();
    } else if (!tippDa) { for (const d of sp.dinge || []) if (d.an && d.art === "bonus" && sp.pos.z - d.z > 4 && sp.pos.z - d.z < 60) { zeigeTipp("Flieg durch die Blase, darin steckt ein Bonus"); break; } }
    else if (tippZeit > 3.5) tippWeiter();
  }

  // ---------- Farben der Schrift: hell oder dunkel, je nach Himmel dahinter ----------
  function faerbe(i) { const f = MALFARBEN[i] || MALFARBEN[0]; ["m1", "m2", "k1", "k2", "k3"].forEach((n, j) => ui.style.setProperty("--" + n, f[j])); farbeIst = i; }
  let farbeIst = -1, dunkel = null, pruefZeit = 0;
  function pruefeHimmel() {
    const o = U.uOben.value, h = U.uHor.value, k = U.uKraft.value, m = .72;
    const l = .299 * (h.r + (o.r - h.r) * m) + .587 * (h.g + (o.g - h.g) * m) + .114 * (h.b + (o.b - h.b) * m), t = klemme((l - .1) / .85, 0, 1), g = .29 + .66 * t * t * (3 - 2 * t);
    const hell = g + (l - g) * k, neu = zustand === "verblasst" ? U.uNacht.value > .5 : hell < (dunkel ? .58 : .53); // blasser Himmel ist hell bewölkt
    if (neu !== dunkel) { dunkel = neu; ui.classList.toggle("dunkel", dunkel); }
  }

  // ---------- Bild für Bild ----------
  let bereit = false, zustand = "", kraftIst = 100, kraftZuletzt = -1, malZuletzt = 0, anzeige = -1, punkteZeit = 0, zielZeit = 0, restAlt = -1, boniAlt = "";
  function wechsle(z) {
    const vorher = zustand; zustand = z; pruefZeit = 0;
    if (z === "menue") {
      ladeZiele(); setze(el.rekordzeile, rekord ? `Rekord ${zahl(rekord)}` : "Bring die Farben zurück ins Tal"); zeigeSegel(); zeige("menue");
      el.segelwahl.children[schau]?.scrollIntoView({ block: "nearest", inline: "center" });
    } else if (z === "pause") { zeigeZiele(); zeige("pause"); $("weiter").focus({ preventScroll: true }); }
    else if (z === "ende") { zeigeZiele(); zeige("ende"); el.ende.scrollTop = 0; $("nochmal").focus({ preventScroll: true }); }
    else { if (offen) offen = ""; zeige("spiel"); if (vorher === "menue" || vorher === "ende") { kraftIst = sp.kraft; el.hinweis.classList.remove("da"); tippDa = false; } }
    el.warnung.classList.toggle("da", z === "verblasst"); ui.classList.toggle("blass", z === "verblasst");
  }
  zeigeRegler();
  return {
    update(dt, sp) {
      if (!bereit) { bereit = true; faerbe(sp.landschaft || 0); tun.setSegel(aktiv); tun.setQualitaet(qualitaet); document.getElementById("laden")?.classList.add("weg"); }
      if (sp.zustand !== zustand) wechsle(sp.zustand);
      if ((sp.landschaft || 0) !== farbeIst) faerbe(sp.landschaft || 0);
      if ((pruefZeit -= dt) <= 0) { pruefZeit = .25; pruefeHimmel(); }
      if (meldeZeit > 0 && (meldeZeit -= dt) <= 0) el.meldung.classList.remove("da");
      if (hochzaehlen >= 0 && hochzaehlen < 1 && zustand === "ende") { hochzaehlen = Math.min(1, hochzaehlen + dt / 1.1); setze(el.endpunkte, zahl(endwert * (1 - (1 - hochzaehlen) ** 3))); }
      if (zustand !== "spiel" && zustand !== "verblasst") return;

      if ((punkteZeit -= dt) <= 0) { punkteZeit = .07; const p = Math.round(sp.punkte); if (p !== anzeige) { anzeige = p; el.punkte.textContent = zahl(p); } }
      kraftIst += (sp.kraft - kraftIst) * (1 - Math.exp(-dt * 7));
      if (Math.abs(kraftIst - kraftZuletzt) > .25) {
        kraftZuletzt = kraftIst; const x = kraftIst; el.kraftvoll.style.clipPath = `polygon(0 0,${(x + 1.5).toFixed(1)}% 0,${(x - 1.5).toFixed(1)}% 100%,0 100%)`;
        el.kraft.classList.toggle("wenig", x < 25); el.kraft.setAttribute("aria-valuenow", Math.round(x));
      }
      if (sp.kombo !== malZuletzt) { malZuletzt = sp.kombo; el.mal.textContent = sp.kombo > 1 ? "×" + sp.kombo : ""; }
      const b = (sp.sog > 0 ? "Magnet " + Math.ceil(sp.sog) : "") + (sp.sog > 0 && sp.blase ? " · " : "") + (sp.blase ? "Schutzblase" : ""); if (b !== boniAlt) { boniAlt = b; el.boni.textContent = b; }
      if (komboNeu || grund === "Farbrausch") {
        komboZahl.textContent = "×" + (komboNeu || sp.kombo); komboWort.textContent = grund; komboNeu = 0; komboZeit = 1.1;
        el.kombo.classList.remove("da"); void el.kombo.offsetWidth; el.kombo.classList.add("da");
      }
      grund = "";
      if (komboZeit > 0 && (komboZeit -= dt) <= 0) el.kombo.classList.remove("da");
      if (ortZeit > 0 && (ortZeit -= dt) <= 0) el.ort.classList.remove("da");
      if (zustand === "verblasst") {
        el.restring.style.strokeDashoffset = (100 - klemme(sp.rest / 4, 0, 1) * 100).toFixed(1);
        const r = Math.max(0, Math.ceil(sp.rest)); if (r !== restAlt) { restAlt = r; restZahl.textContent = r; } setze(restWort, "Fang einen Tropfen");
      } else { restAlt = -1; fuehre(dt, sp); }
      if ((zielZeit -= dt) <= 0) { zielZeit = .5; rundenziele(); }
    },
  };
}

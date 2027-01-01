// Talentbaum von „Fröbelinchen rennt“: drei Äste mit je vier Talenten, bezahlt mit Sternen, gilt für alle Figuren.
// Stand in konto.talente { kennung: stufe }, das gewählte Meistertalent in konto.meister. Kennungen nie ändern, zusammengeführt wird in lauf-konto.js (talenteVereinen).
// Im Wettrennen sind alle Talente aus. Sterne, die nur ein Talent holt, zählen als Sterne, aber nicht als Punkte: die Bestenliste soll nicht am Sterne-Konto hängen.
export const AESTE = [["Sammeln", ["magnet", "griff", "glueck", "wind"]], ["Springen", ["kurve", "doppel", "flieger", "kraft"]], ["Schützen", ["schild", "ruhe", "landung", "engel"]]];
export const TALENTE = {
  magnet: { name: "Magnetkraft", bild: "magnet", preise: [300, 900, 2500], text: (n) => `Der Magnet hält beim Laufen ${2 * n} Sekunden länger.` },
  griff: { name: "Lange Arme", bild: "winken", preise: [800, 3000], text: (n) => n < 2 ? "Du erwischst hohe und tiefe Sterne auf deiner Spur." : "Du erwischst auch Sterne auf der Spur daneben." },
  glueck: { name: "Sternenglück", bild: "stern", preise: [1500, 3500, 7000], text: (n) => `${5 * n} von 100 Sternen zählen doppelt.` },
  wind: { name: "Sternenwind", bild: "wind", meister: true, preise: [10000], text: () => "Alle 25 Sekunden fliegen dir 4 Sekunden lang alle Sterne zu." },
  kurve: { name: "Kurvenblick", bild: "auge", preise: [300, 900, 2500], text: (n) => `Ecke verpasst? ${n === 1 ? "Einmal" : n === 2 ? "Zweimal" : "Dreimal"} pro Runde biegst du von selbst ab.` },
  doppel: { name: "Doppelsprung", bild: "doppelt", preise: [2000], text: () => "Wisch in der Luft noch einmal nach oben." },
  flieger: { name: "Überflieger", bild: "ballon", preise: [5000], text: () => "Mit dem Doppelsprung kommst du über Bauklötze." },
  kraft: { name: "Kraftsprung", bild: "knall", meister: true, preise: [10000], text: () => "Der Doppelsprung schützt dich 2 Sekunden, alle 15 Sekunden." },
  schild: { name: "Dicke Blase", bild: "schild", preise: [300, 900, 2500], text: (n) => `Das Schutzschild hält ${n} ${n === 1 ? "Sekunde" : "Sekunden"} länger.` },
  ruhe: { name: "Abgehängt", bild: "schnecke", preise: [800, 2000, 4000], text: (n) => `Nach dem Stolpern gibt die Jagd ${n} ${n === 1 ? "Sekunde" : "Sekunden"} früher auf.` },
  landung: { name: "Sanfte Landung", bild: "wolken", preise: [2500, 5000], text: (n) => `Nach jedem Bonuslevel bist du ${n < 2 ? 3 : 5} Sekunden geschützt.` },
  engel: { name: "Schutzengel", bild: "herz", meister: true, preise: [10000], text: () => "Einmal pro Runde wirst du gerettet und läufst weiter." },
};
const AST = {}; for (const [, l] of AESTE) l.forEach((id, i) => { AST[id] = { vor: l[i - 1], i }; });

// X: { konto, sichern(), aus() = Talente gerade abgeschaltet, symbol, symbolText, tausend, feld, knopf, klang: { tipp, kauf }, auf(), veraendert() }
export function talente(X) {
  const { konto, symbolText, tausend, feld } = X, $ = (s) => feld.querySelector(s);
  const stufe = (id) => Math.max(0, Math.min(TALENTE[id].preise.length, Math.floor(+(konto.talente && konto.talente[id]) || 0)));
  const meister = () => { const m = konto.meister; if (TALENTE[m] && TALENTE[m].meister && stufe(m)) return m; return Object.keys(TALENTE).find((id) => TALENTE[id].meister && stufe(id)) || null; };
  const hat = (id) => X.aus() ? 0 : TALENTE[id].meister && meister() !== id ? 0 : stufe(id);   // wirksame Stufe im Lauf
  const offen = (id) => !AST[id].vor || stufe(AST[id].vor) > 0, preis = (id) => TALENTE[id].preise[stufe(id)];
  const kaufbar = () => Object.keys(TALENTE).some((id) => offen(id) && preis(id) <= konto.sterne);
  let gewaehlt = null, frage = null; const knoten = {}, haupt = $(".ta-haupt");
  for (const [name, l] of AESTE) {
    const ast = document.createElement("div"), titel = document.createElement("b"); ast.className = "ta-ast"; titel.textContent = name; ast.append(titel);
    for (const id of l) {
      const t = TALENTE[id], k = document.createElement("button"), p = document.createElement("span"); k.type = "button"; k.className = "ta-knoten" + (t.meister ? " meister" : ""); k.dataset.talent = id; p.className = "ta-stufen";
      p.append(...t.preise.map(() => document.createElement("i"))); k.append(X.symbol(t.bild), p); ast.append(k); knoten[id] = k;
      k.addEventListener("click", () => { gewaehlt = id; frage = null; X.klang.tipp(); zeigen(); });
    }
    $(".ta-baum").append(ast);
  }
  function zeigen() {
    symbolText($(".ta-bank"), `★ ${tausend(konto.sterne)}`);
    const m = meister();
    for (const [id, k] of Object.entries(knoten)) {
      const n = stufe(id), t = TALENTE[id], auf = offen(id);
      k.classList.toggle("zu", !auf); k.classList.toggle("hat", n > 0); k.classList.toggle("voll", n === t.preise.length); k.classList.toggle("aktiv", id === m); k.classList.toggle("geht", auf && preis(id) <= konto.sterne);
      k.querySelectorAll(".ta-stufen i").forEach((p, i) => p.classList.toggle("an", i < n)); k.setAttribute("aria-pressed", String(id === gewaehlt));
      k.setAttribute("aria-label", `${t.name}, Stufe ${n} von ${t.preise.length}${auf ? "" : ", noch gesperrt"}`);
    }
    const t = gewaehlt && TALENTE[gewaehlt], n = t ? stufe(gewaehlt) : 0, voll = t && n === t.preise.length, p = t && preis(gewaehlt), fehlt = t && !voll ? p - konto.sterne : 0;
    $(".ta-name").textContent = t ? t.name : "Tipp ein Talent an";
    $(".ta-text").textContent = t ? t.text(Math.min(n + 1, t.preise.length)) : "Gilt für alle Figuren. Im Wettrennen laufen alle ohne Talente.";
    symbolText($(".ta-hinweis"), !t ? "" : !offen(gewaehlt) ? `Zuerst brauchst du „${TALENTE[AST[gewaehlt].vor].name}“.` : fehlt > 0 ? `Dir fehlen noch ${tausend(fehlt)} ★.` : t.meister ? "Von den unteren drei wirkt immer nur eins." : "");
    const wechseln = voll && t.meister && gewaehlt !== m; haupt.disabled = !!t && (!voll && (!offen(gewaehlt) || fehlt > 0));
    symbolText(haupt, !t || voll && !wechseln ? "Fertig" : wechseln ? "Aktivieren" : frage === gewaehlt ? `Für ${tausend(p)} ★ lernen?` : `${n ? "Verbessern" : "Lernen"} · ${tausend(p)} ★`);
    marke();
  }
  // Punkt am Menüknopf, solange noch nichts gelernt ist und das erste Talent bezahlbar wäre
  const marke = () => X.knopf.classList.toggle("neu", !Object.keys(TALENTE).some(stufe) && kaufbar());
  const zu = () => { feld.hidden = true; gewaehlt = frage = null; X.veraendert(); };
  haupt.addEventListener("click", () => {
    const id = gewaehlt, t = id && TALENTE[id]; if (!t) { zu(); return; }
    if (stufe(id) === t.preise.length) { if (!t.meister || meister() === id) { zu(); return; } konto.meister = id; X.klang.tipp(); X.sichern(); zeigen(); return; }
    const p = preis(id); if (!offen(id) || konto.sterne < p) return;
    if (frage !== id) { frage = id; zeigen(); return; }   // beim ersten Tippen fragt der Knopf nach
    konto.sterne -= p; konto.talente = { ...konto.talente, [id]: stufe(id) + 1 }; if (t.meister) konto.meister = id;
    frage = null; X.sichern(); X.klang.kauf(); zeigen();
    const k = knoten[id]; k.classList.remove("frisch"); void k.offsetWidth; k.classList.add("frisch");
  });
  $(".ta-x").addEventListener("click", zu);
  X.knopf.addEventListener("click", async () => { await X.auf(); zeigen(); feld.hidden = false; });
  marke();
  return { hat, stufe, zeigen: () => { if (!feld.hidden) zeigen(); else marke(); } };
}

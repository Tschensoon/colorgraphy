// Übergänge: Ladebild vor dem ersten Start, gemalte Wischblende, Titelkarte der Bonuslevel, Walze.
// Nichts hier hat eine eigene Spielzeit: Blende und Walze zeigen nur, was lauf.js je Bild vorgibt.
// Bilder: uebergang/*.webp, gebaut in studio/quellen/03 (szenen.py, uebergang.py). Aussehen: studio-uebergang.css
const V = "?v=1", ORT = new URL("./uebergang/", import.meta.url).href;
// Kennung: Name, Symbol, zwei Farben für die Walze, Ziel in einem Satz
export const LEVEL = {
  folie: ["Einpacken", "folie", "#ff8f6a", "#ffc08a", "Pack Fröbelinchen ein, bevor die Zeit um ist"],
  luft: ["Luftwelt", "luft", "#3f9bf5", "#a8dcff", "Flieg durch die Ringe"],
  pfeile: ["Pfeil-Duell", "pfeile", "#4fb85a", "#b4e68a", "Triff Aylin am Kopf"],
  wasser: ["Bootsfahrt", "wasser", "#2aa7e8", "#9fe3f5", "Sammle die Sterne auf dem Wasser"],
  duell: ["Kissenschlacht", "duell", "#8f6cf5", "#dcb4ff", "Tipp den Buchstaben im richtigen Moment"],
  buero: ["Ankes Büro", "buero", "#26b09c", "#a4ecd0", "Finde Fröbelinchen im Schrank"],
  pulli: ["Pulli-Werkstatt", "pulli", "#6a56d8", "#b9a8ff", "Schmück Aylins Pulli"],
  turm: ["Tortenturm", "turm", "#ff7fa8", "#ffd0b0", "Stapel die Torte hoch"],
  wolken: ["Wolkenhüpfen", "wolken", "#2f86ee", "#8fd0ff", "Hüpf so hoch du kannst"],
  wind: ["Farbenwind", "wind", "#7a6cf0", "#ffb8c8", "Sammle Farbtropfen und mal das Tal bunt"],
  knaeuel: ["Riesen-Wollknäuel", "knaeuel", "#e85a9c", "#ffc0a0", "Roll das Knäuel groß"],
  enten: ["Entenparade", "enten", "#54b84e", "#ffe58a", "Bring die Küken zum Teich"],
  burg: ["Burgen-Katapult", "burg", "#ff6f7f", "#ffcf90", "Hol alle Sterne aus der Burg"],
  schlitten: ["Schlittenfahrt", "schlitten", "#5a9ff0", "#d6ecff", "Fahr durch die Tore"],
};
const TIPPS = ["Wer stolpert, lockt Anja an.", "Im Dorf sammeln deine Gebäude Sterne für dich.", "Mit dem Magnet kommen die Sterne von selbst.", "Unterwegs dreht sich die Walze: Welches Sonderlevel kommt?"];
const klemme = (x) => x < 0 ? 0 : x > 1 ? 1 : x, weich = (x) => x * x * (3 - 2 * x), ruhig = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const el = (klasse, html = "", art = "div") => { const e = document.createElement(art); e.className = klasse; e.innerHTML = html; return e; };

export async function uebergang({ rahmen }) {
  await Promise.all(["studio-uebergang.css", "symbole/symbole.css"].map((n) => document.querySelector(`link[href*="${n}"]`) ? 0 : new Promise((ok) => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = new URL("./" + n + V, import.meta.url).href; l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 2500);
  })));

  // ---------- Schlüsselbilder, erst bei Bedarf ----------
  const bilder = {};
  function vorladen(id) {
    if (bilder[id] || !LEVEL[id]) return bilder[id];
    const b = bilder[id] = new Image(); b.alt = ""; b.decoding = "async"; b.src = ORT + id + ".webp" + V;
    b.decode().then(() => { b.da = true; }).catch(() => { delete bilder[id]; }); return b;
  }

  // ---------- Titelkarte ----------
  const titel = el("ue-titel", `<div class="ue-tb"><i></i></div><p class="ue-tn"></p><p class="ue-tz"></p>`); titel.setAttribute("aria-hidden", "true"); rahmen.append(titel);
  let fuer = null, gesetzt = null;
  function karte(id) {                                    // je Bild erlaubt; gilt für die laufende Blende
    if (fuer === id || !LEVEL[id]) return; fuer = id; vorladen(id);
  }
  function karteFuellen() {
    const [name, symbol, a, b, ziel] = LEVEL[fuer], bild = vorladen(fuer), t = titel.querySelector(".ue-tb");
    if (gesetzt !== fuer || (bild && bild.da && !t.querySelector("img"))) {
      t.replaceChildren(bild && bild.da ? bild.cloneNode() : el("sy sy-" + symbol, "", "i")); t.style.setProperty("--a", a); t.style.setProperty("--b", b);
      titel.querySelector(".ue-tn").textContent = name; titel.querySelector(".ue-tz").textContent = ziel; gesetzt = fuer;
    }
  }

  // ---------- Gemalte Blende ----------
  // Ersetzt das weiße Feld: `blende.style.opacity = 0..1` wie bisher. Steigt der Wert, malen Pinselstriche das Bild zu, fällt er, ziehen sie nach rechts ab.
  // blende.nebel(0..1) ist das schlichte Weiß für Wolken und Blitze.
  function strich(farben, saat) {
    const c = document.createElement("canvas"), w = c.width = 640, h = c.height = 230, x = c.getContext("2d"); let z = saat; const r = () => (z = (z * 16807) % 2147483647) / 2147483647;
    const g = x.createLinearGradient(0, 0, 0, h); farben.forEach((f, i) => g.addColorStop(i / (farben.length - 1), f));
    const p = [r(), r(), r(), r()].map((v) => v * 6.283), rand = (y, k) => 26 + 15 * Math.sin(y * .028 + p[k]) + 9 * Math.sin(y * .071 + p[k + 1]) + Math.pow(Math.abs(y / h * 2 - 1), 4) * 46;
    x.fillStyle = g; x.beginPath();                       // satter Kern, davor einzelne Borsten mit runden Enden
    for (let y = 6; y < h - 6; y += 2) x.rect(rand(y, 0) + 16, y, w - rand(y, 0) - rand(y, 2) - 32, 3); x.fill();
    for (let y = 5; y < h - 8;) { const d = 2.5 + r() * 5, l = rand(y, 0) - r() * r() * 26, q = rand(y, 2) - r() * r() * 26; x.beginPath(); x.roundRect(Math.max(1, l), y, w - Math.max(1, l) - Math.max(1, q), d, d / 2); x.fill(); y += d * .82 + (r() < .12 ? 1.5 : 0); }
    for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? "rgb(255 255 255 / .15)" : "rgb(190 90 70 / .06)"; const d = 1.5 + r() * 3; x.beginPath(); x.roundRect(70 + r() * 260, 10 + r() * (h - 24), 120 + r() * 220, d, d / 2); x.fill(); }
    return c;
  }
  const blende = el("ue-blende"), maler = el("ue-maler"), dunst = el("ue-dunst"), baender = []; blende.append(maler, dunst); let wert = 0, zu = true;
  for (let l = 0; l < 2; l++) for (let i = 0; i < 6; i++) {
    const c = strich(l ? ["#fffaf0", "#fbf1df", "#f3e4cb"] : [["#ffc35c", "#ff9a4c"], ["#ffa552", "#ff7d5c"], ["#ff8a66", "#ff6a8c"]][i % 3], 7 + l * 31 + i * 13);
    c.style.top = i * 16.2 - 3 + "%"; maler.append(c); baender.push({ c, l, i: [2, 0, 4, 1, 5, 3][i] });
  }
  function wischen(v) {
    v = klemme(+v || 0); if (v === wert) return;
    zu = v > wert;
    wert = v; blende.classList.toggle("an", v > 0);
    if (ruhig()) maler.style.opacity = v;
    else for (const { c, l, i } of baender) {
      const spaet = i * .06 + (zu ? l : 1 - l) * .16, p = weich(klemme(((zu ? v : 1 - v) - spaet) / .54));
      c.style.transform = `translate3d(${(zu ? p - 1 : p) * 104}%,0,0)`;
    }
    const zeigen = !!fuer && v > .5;
    if (zeigen) karteFuellen();
    titel.classList.toggle("an", zeigen); rahmen.classList.toggle("ue-karte", zeigen); rahmen.classList.toggle("ue-deckt", v > .55);
    if (v === 0) { fuer = null; nebel(0); }
  }
  let dunstWert = 0;
  function nebel(v) { v = klemme(v || 0); if (v !== dunstWert) { dunstWert = v; dunst.style.opacity = v; } }
  Object.defineProperty(blende, "style", { value: { get opacity() { return wert; }, set opacity(v) { wischen(v); } } });   // alle Stellen in lauf.js bleiben, wie sie sind
  blende.nebel = nebel;

  // ---------- Walze ----------
  const kasten = el("ue-walze", `<div class="ue-strahlen"></div><p class="ue-kopf">Sonderlevel!</p><div class="ue-kasten"><span class="ue-hebel"><i></i></span><div class="ue-fenster"><canvas></canvas><div class="ue-fund"></div><div class="ue-glas"></div></div><img class="ue-koerper" alt=""><div class="ue-lampen"></div><div class="ue-lampen zwei"></div><p class="ue-schild"><span></span></p></div>`);
  kasten.hidden = true;
  const feld = kasten.querySelector("canvas"), stift = feld.getContext("2d"), schild = kasten.querySelector(".ue-schild span"), fund = kasten.querySelector(".ue-fund"), koerper = kasten.querySelector(".ue-koerper");
  { // Lämpchen genau über den gebauten Kugeln
    const p = [[], []], e = [[-.79, -.8], [.79, -.8], [.79, .78], [-.79, .78]];
    for (let i = 0; i < 26; i++) { const t = i / 26 * 4, s = t | 0, u = t % 1, a = e[s], b = e[(s + 1) % 4], X = a[0] + (b[0] - a[0]) * u, Z = a[1] + (b[1] - a[1]) * u; p[i % 2].push([(480 + X * 342.9 - 135) / 690 * 100, (480 - (Z + .02) * 342.9 - 14) / 940 * 100]); }
    kasten.querySelectorAll(".ue-lampen").forEach((l, i) => { l.style.background = p[i].map(([x, y]) => `radial-gradient(circle at ${x.toFixed(1)}% ${y.toFixed(1)}%, #fffbe0 0, rgb(255 226 120 / .85) 1.6cqmin, transparent 4.2cqmin)`).join(","); });
  }
  let atlas = new Image(); let felder = null, reihe = [], fundDa = false;
  function walzeVorbereiten() {
    if (!koerper.src) { koerper.decoding = "async"; koerper.src = ORT + "walze.webp" + V; atlas.src = new URL("./symbole/symbole.webp" + V, import.meta.url).href;
      atlas.decode().then(() => createImageBitmap(atlas)).then((b) => { b.naturalWidth = b.width; atlas = b; }).catch(() => {});   // fertig ausgepackt: sonst packt das erste Bild der Walze erst aus und stockt
      setTimeout(() => { felder ||= Object.fromEntries(Object.keys(LEVEL).map((l) => [l, platzVon(LEVEL[l][1])])); }, 200); }
  }
  function platzVon(name) {                               // Lage im Atlas steht in symbole.css
    const i = el("sy sy-" + name, "", "i"); rahmen.append(i); const s = getComputedStyle(i), p = s.backgroundPosition.split(" ").map(parseFloat), n = parseFloat(s.backgroundSize) / 100 || 7; i.remove();
    return [Math.round(p[0] / 100 * (n - 1)), Math.round(p[1] / 100 * (n - 1)), n];
  }
  // Einmal fast unsichtbar zeichnen, solange frei() stimmt (Menü): sonst rastert der Browser die ganze Walze beim ersten Auftauchen, am Handy rund 0,4 s Stillstand
  let probt = 0;
  function walzeProbe(frei) {
    if (probt) return; if (!koerper.complete || !koerper.naturalWidth || !felder || atlas.nodeName || !frei()) return void setTimeout(walzeProbe, 700, frei);
    probt = 1; const n = Object.keys(LEVEL).slice(0, 5); reihe = n; schildText("Sonderlevel"); kasten.style.opacity = ".004"; kasten.classList.add("probe"); kasten.hidden = false; const b = feld.clientWidth || 240, r = Math.min(2, devicePixelRatio || 1); feld.width = feld.height = Math.round(b * r); walzeZeigen(2.4, 9);
    setTimeout(() => { if (probt === 1) { probt = 2; probeAus(); kasten.hidden = true; } }, 500);
  }
  function probeAus() { kasten.style.opacity = ""; kasten.classList.remove("probe"); }
  function walzeAuf(liste, zielId, text) {
    if (probt === 1) { probt = 2; probeAus(); } walzeVorbereiten(); vorladen(zielId); reihe = liste; felder = felder || Object.fromEntries(liste.map((l) => [l, platzVon(LEVEL[l][1])]));
    kasten.hidden = false; kasten.classList.remove("fertig"); fund.replaceChildren(); fundDa = false; kasten.style.setProperty("--b", LEVEL[zielId][3]); schildText(text);
    const r = Math.min(2, devicePixelRatio || 1), b = feld.clientWidth || 240; feld.width = feld.height = Math.round(b * r);
  }
  function schildText(t) { schild.textContent = t; schild.style.fontSize = ""; const p = schild.parentNode, f = p.clientWidth * .92 / (schild.offsetWidth || 1); if (f < 1) schild.style.fontSize = f + "em"; }
  // lage = laufende Nummer der Zeile in der Mitte (auch Bruchteile), tempo = Zeilen je Sekunde
  function walzeZeigen(lage, tempo) {
    const g = feld.width, x = stift, n = reihe.length, W = .66, R = g * .5 / Math.sin(1.13), hoch = R * W * .98; if (!g) return;
    const proben = ruhig() ? 1 : Math.min(7, 1 + Math.round(tempo * .45)), weg = Math.min(.3, tempo / 60);
    for (let q = 0; q < proben; q++) {                    // Bewegungsunschärfe: mehrere Lagen gemittelt
      x.globalAlpha = 1 / (q + 1); const p = lage - weg * (proben > 1 ? q / (proben - 1) : 0), m = Math.round(p);
      for (let j = m - 2; j <= m + 2; j++) {
        const w0 = (j - p) * W, a = Math.sin(Math.max(-1.5, w0 - W / 2)) * R + g / 2, b = Math.sin(Math.min(1.5, w0 + W / 2)) * R + g / 2; if (b < 0 || a > g) continue;
        const id = reihe[((j % n) + n) % n], [, , f1, f2] = LEVEL[id], v = x.createLinearGradient(0, a, 0, b); v.addColorStop(0, f2); v.addColorStop(1, f1);
        x.fillStyle = v; x.fillRect(0, a, g, b - a + 1); x.fillStyle = "rgb(255 255 255 / .5)"; x.fillRect(0, a, g, Math.max(1, g * .008)); x.fillStyle = "rgb(42 36 72 / .22)"; x.fillRect(0, b - g * .012, g, g * .012);
        const [sx, sy, sn] = felder[id], z = atlas.naturalWidth / sn, cy = (a + b) / 2, s = hoch * .86, k = (b - a) / hoch;
        if (z) { x.fillStyle = "rgb(255 255 255 / .28)"; x.beginPath(); x.ellipse(g / 2, cy, s * .58, s * .52 * k, 0, 0, 7); x.fill(); x.drawImage(atlas, sx * z, sy * z, z, z, g / 2 - s / 2, cy - s * k / 2, s, s * k); }
      }
    }
    x.globalAlpha = 1; const s = x.createLinearGradient(0, 0, 0, g);
    s.addColorStop(0, "rgb(42 28 92 / .5)"); s.addColorStop(.24, "rgb(42 28 92 / .05)"); s.addColorStop(.42, "rgb(255 255 255 / .1)"); s.addColorStop(.72, "rgb(42 28 92 / .05)"); s.addColorStop(1, "rgb(42 28 92 / .55)");
    x.fillStyle = s; x.fillRect(0, 0, g, g);
  }
  // nach dem Einrasten, t = Sekunden seither: überschwingen, dann das große Bild
  function walzeRast(lage, t) {
    const id = reihe[((lage % reihe.length) + reihe.length) % reihe.length];
    if (!kasten.classList.contains("fertig")) { kasten.classList.add("fertig"); schildText(LEVEL[id][0]); if (!ruhig()) sprudeln(); }
    if (t < .5 || !fundDa) walzeZeigen(lage + (ruhig() ? 0 : .15 * Math.exp(-7 * t) * Math.sin(18 * t)), 0);
    const b = bilder[id]; if (!fundDa && t > .22 && b && b.da) { fundDa = true; fund.append(b.cloneNode()); }
  }
  function sprudeln() {
    const k = kasten.querySelector(".ue-kasten"), g = k.clientWidth;
    for (let i = 0; i < 14; i++) {
      const s = el("sy ue-funke sy-" + ["stern", "stern", "herz", "stern"][i % 4], "", "i"), w = i / 14 * 6.283 + Math.random() * .4, r = g * (.58 + Math.random() * .3), m = .6 + Math.random() * .8; k.append(s);
      s.animate([{ transform: `translate(-50%,-50%) scale(.2)`, opacity: 1 }, { transform: `translate(-50%,-50%) translate(${Math.cos(w) * r}px,${Math.sin(w) * r * 1.1 - g * .08}px) scale(${m}) rotate(${(Math.random() - .5) * 160}deg)`, opacity: 1, offset: .6 }, { transform: `translate(-50%,-50%) translate(${Math.cos(w) * r * 1.12}px,${Math.sin(w) * r * 1.1 + g * .22}px) scale(0) rotate(${(Math.random() - .5) * 260}deg)`, opacity: 1 }], { duration: 850 + Math.random() * 200, easing: "cubic-bezier(.15,.7,.4,1)" }).onfinish = () => s.remove();
    }
  }

  // ---------- Ladebild ----------
  let laden = null, stand = 0, beob = null, uhr = 0;
  function fortschritt(v, dauer = .5) { if (!laden || v <= stand) return; stand = Math.min(1, v); const i = laden.querySelector(".ue-balken i"); i.style.transitionDuration = dauer + "s"; i.style.transform = `translateX(${(stand - 1) * 100}%)`; laden.querySelector(".ue-balken").setAttribute("aria-valuenow", Math.round(stand * 100)); }
  function ladenAn() {
    if (laden) return; stand = 0;
    laden = el("ue-laden", `<div class="ue-lbild"><img alt="" fetchpriority="high" src="${ORT}laden.webp${V}"></div><div class="ue-ltext"><p class="ue-lname">Fröbelinchen rennt</p><div class="ue-balken" role="progressbar" aria-label="Das Spiel lädt" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p class="ue-tipp"></p></div>`);
    rahmen.append(laden); const img = laden.querySelector("img"); img.decode().then(() => img.classList.add("da")).catch(() => {});
    let t = Math.floor(Math.random() * TIPPS.length); const tipp = laden.querySelector(".ue-tipp"), wechsel = () => { tipp.textContent = TIPPS[t++ % TIPPS.length]; tipp.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" }); };
    wechsel(); uhr = setInterval(wechsel, 3200); void laden.offsetWidth; fortschritt(.06);
    // Dateien zählen, die während des Ladens ankommen: rund 75 bis zum Aufbau
    let n = 0; try { beob = new PerformanceObserver((l) => { n += l.getEntries().length; fortschritt(.06 + .5 * Math.min(1, n / 75)); }); beob.observe({ type: "resource" }); } catch {}
  }
  function ladenAus() {
    if (!laden) return; const l = laden; fortschritt(1, .2); clearInterval(uhr); if (beob) beob.disconnect(); laden = null;
    l.classList.add("weg"); setTimeout(() => l.remove(), 600); setTimeout(walzeVorbereiten, 1200); setTimeout(() => vorladen("schlitten"), 6000);
  }

  return { blende, karte, vorladen, ladenAn, ladenAus, fortschritt, walze: { el: kasten, auf: walzeAuf, probe: walzeProbe, zeigen: walzeZeigen, rast: walzeRast } };
}

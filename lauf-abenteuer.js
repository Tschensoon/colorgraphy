// „Fröbelinchen rennt“ – Abenteuer: Karte mit festen Strecken, Endgegner und Filmszenen. Erste Welt: Kita-Garten.
// lauf.js ruft abenteuer(K) einmal auf (Abschnitt „Abenteuer“) und meldet Aufbau, Spielschritt, Bild und Zusammenstöße.
// Gespeichert wird in konto.abenteuer: k { Kennung der Strecke: Bits 1 im Ziel, 2 Aufgabe, 4 alle Ballons }, film (1 = Anfang gesehen, 2 = Schluss gesehen), filme { w2: 1|2, … } für die Welten 2 bis 8. Kennungen nie ändern.
// Welt 1 steht hier. Jede weitere Welt besteht aus abenteuer-w<N>.js (Strecken, Spielregeln, Endkampf) und abenteuer-w<N>-bild.js (Karteninsel, Filme, Endgegner), dazu modelle/abenteuer-w<N>.bin. Sie wird erst geladen, wenn man sie betritt.

import { rutschauto, wagenStand } from "./lauf-rutschauto.js?v=2";
import { modelle, vorladen } from "./studio-modell.js?v=2";
import { sy, setze as symbolText } from "./symbole/symbole.js?v=1";
import { insel, ORTE as ORTE1, BAD } from "./abenteuer-insel.js?v=2";
let MO = {}; export async function vorbereiten(T) {
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = new URL("./abenteuer.css?v=2", import.meta.url); const da = new Promise((ok) => { css.onload = css.onerror = ok; }); document.head.append(css);
  try {                                                   // die weiteste offene Welt gleich mitladen, ihre Karte geht als Erstes auf. Der Stand wird hier nur geschätzt, stimmt er nicht, lädt auf() die richtige
    const k = (JSON.parse(localStorage.getItem("froebelinchen-rennt-konto")) || {}).abenteuer.k; let i = 0; while (i + 1 < WELTEN.length && k[WELTEN[i].ende] & 1) i++; vorab(i);
  } catch { /* noch kein Stand */ }
  [MO] = await Promise.all([modelle(T, "abenteuer"), da]);
}   // vor abenteuer(K) abwarten

// laenge = Nummer des Abschnitts mit dem Ziel, typen = Hindernisse, seed = feste Strecke, lang = Länge jedes Abschnitts, luft = Meter zusätzlich zwischen zwei Hindernissen (sonst 5)
export const STRECKEN = [
  { id: "w1-tor", name: "Zum Gartentor", aufgabe: "Sammle 25 Törtchen", ziel: 25, laenge: 7, zone: 0, seed: 4711, typen: ["balken", "kloetze", "pfuetze", "stange", "kloetze"] },
  { id: "w1-wimpel", name: "Wimpel fürs Fest", aufgabe: "Hol 8 Wimpel im Sprung", ziel: 8, laenge: 7, zone: 0, seed: 137, luft: 2, typen: ["balken", "ball", "pfuetze", "kloetze", "ball", "balken", "pfuetze"] },
  { id: "w1-kueken", name: "Küken nach Hause", aufgabe: "Bring 5 Küken ins Ziel", ziel: 5, laenge: 7, zone: 0, seed: 160, luft: 3, typen: ["kloetze", "balken", "stange", "ball"] },
  { id: "w1-wasser", name: "Rasensprenger", aufgabe: "Komm trocken ins Ziel", ziel: 0, laenge: 6, zone: 0, seed: 122, luft: 3, typen: ["wasser", "balken", "wasser", "kloetze"] },
  { id: "w1-gas", name: "Anja gibt Gas", aufgabe: "Stolpere höchstens zweimal", ziel: 2, laenge: 6, zone: 0, seed: 5150, typen: ["balken", "stange", "pfuetze"], wagen: 17 },
  { id: "w1-anja", name: "Die Festtorte", aufgabe: "Triff das Rutschauto dreimal", ziel: 3, laenge: 1e6, zone: 0, seed: 31337, typen: [], lang: 70, wagen: 14, kampf: true, lied: 15 },
];
const LOHN = 20, BITS = [1, 2, 4];
// Jede Welt gibt dem Regenbogen eine Farbe zurück. ende = Kennung der Strecke, die die nächste Welt öffnet
export const WELTEN = [
  { nr: 1, name: "Kita-Garten", ende: "w1-anja" },
  { nr: 2, name: "Bauernhof", ende: "w2-boss", farbe: "#f2483f", wort: "Rot", spiel: () => import("./abenteuer-w2.js?v=1"), bild: () => import("./abenteuer-w2-bild.js?v=1") },
  { nr: 3, name: "Am See", ende: "w3-boss", farbe: "#ff9a2e", wort: "Orange", spiel: () => import("./abenteuer-w3.js?v=1"), bild: () => import("./abenteuer-w3-bild.js?v=1") },
  { nr: 4, name: "Herbstwald", ende: "w4-boss", farbe: "#ffd836", wort: "Gelb", spiel: () => import("./abenteuer-w4.js?v=1"), bild: () => import("./abenteuer-w4-bild.js?v=1") },
  { nr: 5, name: "Laternenfest", ende: "w5-boss", farbe: "#58c94a", wort: "Grün", spiel: () => import("./abenteuer-w5.js?v=1"), bild: () => import("./abenteuer-w5-bild.js?v=1") },
  { nr: 6, name: "Winterland", ende: "w6-boss", farbe: "#3fc8e8", wort: "Türkis", spiel: () => import("./abenteuer-w6.js?v=1"), bild: () => import("./abenteuer-w6-bild.js?v=1") },
  { nr: 7, name: "Dschungel", ende: "w7-boss", farbe: "#4a6cf0", wort: "Blau", spiel: () => import("./abenteuer-w7.js?v=1"), bild: () => import("./abenteuer-w7-bild.js?v=1") },
  { nr: 8, name: "Riff", ende: "w8-boss", farbe: "#a45be8", wort: "Violett", spiel: () => import("./abenteuer-w8.js?v=1"), bild: () => import("./abenteuer-w8-bild.js?v=1") },
];
// Ein Modul, das einmal ohne Netz nicht kam, gilt in Safari bis zum Neuladen als kaputt: beim nächsten Versuch eine andere Adresse nehmen
const fehlt = {}, wegVon = (w, art) => (/import\(\s*["'`](.+?)["'`]/.exec(String(w[art])) || [])[1]; async function datei(w, art) {
  const q = art + w.nr, n = fehlt[q] | 0, weg = n && wegVon(w, art);
  try { return await (weg ? import(new URL(`${weg}&neu=${n}`, import.meta.url)) : w[art]()); } catch (f) { fehlt[q] = n + 1; throw f; }
}
// Darum erst nachsehen, ob alle drei Dateien der Welt wirklich kommen (kurz nach dem Hochladen fehlen neue noch ein paar Sekunden), dann erst importieren. Je Welt einmal, nur ein Fehlschlag wird vergessen
const dreimal = async (f) => { for (let n = 1; ; n++) try { return await f(); } catch (x) { if (n > 2 || navigator.onLine === false) throw x; await new Promise((ok) => setTimeout(ok, 900 * n)); } };
const kommt = (w, url) => dreimal(async () => { const a = await fetch(url); if (!a.ok) throw new Error(`Welt ${w.nr}: ${a.status}`); await a.arrayBuffer(); });
const geprueft = {}, daWelt = (w) => geprueft[w.nr] ||= Promise.all([dreimal(async () => { if (!await vorladen("abenteuer-w" + w.nr)) throw new Error(`Modelle ${w.nr}`); }), ...["spiel", "bild"].map((art) => kommt(w, new URL(wegVon(w, art), import.meta.url)))]).catch((f) => { delete geprueft[w.nr]; throw f; });
// Dateien einer Welt im Hintergrund holen, damit sie beim Antippen schon da sind
function vorab(i) { const w = WELTEN[i]; if (w && w.spiel) daWelt(w).then(() => Promise.all([datei(w, "spiel"), datei(w, "bild")])).catch(() => {}); }

export function abenteuer(K) {
  K.kalt ||= () => {}; K.musik ||= () => {};              // ein Tab, der vor einer Veröffentlichung offen war, hat noch die lauf.js ohne diese beiden
  const { THREE: T, W, LK, S, SPUR, H, handy, konto, T: ton } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel, matrix } = SO;
  const { sin, cos, PI, min, max, hypot, abs, floor, sign } = Math, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), v1 = V(), v2 = V(), v3 = V(), C = new T.Color();
  const e = (dt, q) => 1 - Math.exp(-dt * q), weich = (t) => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, teil = (t, a, b) => max(0, min(1, (t - a) / (b - a)));
  const ding0 = (o) => !!o && typeof o === "object" && !Array.isArray(o), stand = () => { if (!ding0(konto.abenteuer)) konto.abenteuer = {}; const a = konto.abenteuer; if (!ding0(a.k)) a.k = {}; if (a.filme !== undefined && !ding0(a.filme)) delete a.filme; return a; };   // kaputte Stände dürfen die Karte nicht anhalten
  // Laufzeit der Welten: ST Strecken, ORTE Stationen, WM Spielregeln (null in Welt 1), BM Bilder (null in Welt 1)
  const WR = [{ ST: STRECKEN, WM: null, BM: null, PLAN: null, MW: null }]; let wi = 0, ST = STRECKEN, ORTE = ORTE1, WM = null, BM = null;
  const weltOffen = (i) => i === 0 || i > 0 && i < WELTEN.length && ((stand().k[WELTEN[i - 1].ende] | 0) & 1) > 0 && weltOffen(i - 1);
  const filmStand = () => wi ? ((stand().filme || {})["w" + WELTEN[wi].nr] | 0) : stand().film | 0, filmMerken = (n) => { const a = stand(); if (wi) { a.filme ||= {}; const q = "w" + WELTEN[wi].nr; a.filme[q] = max(a.filme[q] | 0, n); } else a.film = max(a.film | 0, n); };
  const kerzen = (i) => stand().k[ST[i].id] & 7, zahlVon = (b) => BITS.reduce((n, q) => n + (b & q ? 1 : 0), 0), offen = (i) => i === 0 || (kerzen(i - 1) & 1) > 0, BOSS = 5;
  const alleKerzen = () => ST.reduce((n, s, i) => n + (i < BOSS ? zahlVon(kerzen(i)) : 0), 0);
  const jagd = () => K.jagd(), sammelgut = W.weihnachten ? "Sterne" : "Törtchen"; STRECKEN[0].aufgabe = `Sammle ${STRECKEN[0].ziel} ${sammelgut}`;   // im Weihnachtslook liegen Sterne auf dem Weg

  // ---------- Bauteile ----------
  const BUNT = ["#f2604e", "#ffb93e", "#4fb79e", "#6a78e0", "#e277b4"];
  const wimpelForm = (b = .2, h = .42) => { const s = new T.Shape(); s.moveTo(-b, 0); s.lineTo(b, 0); s.quadraticCurveTo(b * .7, -h * .6, 0, -h); s.quadraticCurveTo(-b * .7, -h * .6, -b, 0); return new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false, curveSegments: 4 }); };
  function kette(b, a, z, durch, n, gr = 1) {             // Wimpelkette von a nach z, hängt in der Mitte um durch
    const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16; p.push([a[0] + (z[0] - a[0]) * t, a[1] + (z[1] - a[1]) * t - 4 * durch * t * (1 - t), a[2] + (z[2] - a[2]) * t]); }
    b.add(SO.rohr(p, .02 * gr, 16, 4), "#fff0d4", { ao: 0 }); const ry = -Math.atan2(z[2] - a[2], z[0] - a[0]);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.add(wimpelForm(.17 * gr, .38 * gr), BUNT[i % 5], { x: a[0] + (z[0] - a[0]) * t, y: a[1] + (z[1] - a[1]) * t - 4 * durch * t * (1 - t), z: a[2] + (z[2] - a[2]) * t, ry, ao: 0, art: 3 }); }
  }
  const torteNetz = (gr, fern) => { const m = new T.Mesh(fern ? MO["festtorte~fern"] || MO.festtorte : MO.festtorte, W.dingFarbe); m.scale.setScalar(gr); m.castShadow = m.receiveShadow = true; return m; };
  // Anja (oder Marlena) sitzt auf dem Auto, die Torte steht hinten drauf
  function gespann(fern = false) {
    const w = rutschauto(T, SO, false, fern), f = K.verfolgerBauen(), t = torteNetz(.78, fern); f.gruppe.position.set(0, .1, .18); w.k.add(f.gruppe); t.position.set(0, .95, 1.12); w.k.add(t);
    if (handy) { t.castShadow = false; f.gruppe.traverse((o) => { o.castShadow = false; }); }   // der Schatten des Autos reicht
    return { ...w, fahrer: f, torte: t, wer: f.wer };
  }

  // ---------- Haltungen: Figuren und Personen haben dieselben Gelenke ----------
  function haltung(f, art, t, staerke = 1) {
    const k = f.koerper || f.k, s = sin(t * 13), B = f.beine, A = f.arme || []; k.position.y = 0; k.rotation.set(0, 0, 0); if (f.hals && f.hals !== k) f.hals.rotation.set(0, 0, 0);
    B.forEach((b) => { b.oben.rotation.set(0, 0, 0); b.unten.rotation.set(0, 0, 0); }); A.forEach((a, i) => { const q = i ? 1 : -1; a.oben.rotation.set(0, 0, q * .12); a.unten.rotation.set(.15, 0, 0); });
    if (art === "lauf") { k.position.y = abs(cos(t * 13)) * .06; k.rotation.x = -.08; B.forEach((b, i) => { const w = i % 2 ? -s : s; b.oben.rotation.x = w * .85; b.unten.rotation.x = -max(0, -w) * 1.1 - .1; }); A.forEach((a, i) => { a.oben.rotation.set((i ? s : -s) * .75, 0, (i ? 1 : -1) * .2); a.unten.rotation.x = .9; }); }
    else if (art === "jubel") { k.position.y = abs(sin(t * 7)) * .22 * staerke; A.forEach((a, i) => { a.oben.rotation.z = (i ? 1 : -1) * (2.5 + sin(t * 14) * .25); a.unten.rotation.x = .2; }); B.forEach((b) => { b.unten.rotation.x = -.2 * abs(cos(t * 7)); }); }
    else if (art === "klatschen") { k.rotation.z = sin(t * 3) * .04; const w = abs(sin(t * 8)); A.forEach((a, i) => { a.oben.rotation.set(1.15, 0, (i ? -1 : 1) * (.32 - w * .3)); a.unten.rotation.x = .7; }); }
    else if (art === "schreck") { k.rotation.x = .12; k.position.y = max(0, sin(min(1, staerke) * PI)) * .3; A.forEach((a, i) => { a.oben.rotation.z = (i ? 1 : -1) * 2.1; a.unten.rotation.x = 1; }); }
    else if (art === "sitz") { k.rotation.x = -.08 + sin(t * 9) * .015; B.forEach((b, i) => { b.oben.rotation.set(1.42, 0, (i ? 1 : -1) * .34); b.unten.rotation.x = -.35; }); A.forEach((a, i) => { a.oben.rotation.set(1.12, 0, (i ? -1 : 1) * .12); a.unten.rotation.x = .35; }); }
    else if (art === "hoppt") { const h = staerke; k.rotation.x = -.12 * h; A.forEach((a, i) => { a.oben.rotation.set(.3, 0, (i ? 1 : -1) * (.3 + 1.7 * h)); a.unten.rotation.x = .3; }); B.forEach((b, i) => { b.oben.rotation.x = (i % 2 ? .75 : .35) * h; b.unten.rotation.x = -1.1 * h; }); }
    else if (art === "winkt") { k.rotation.z = sin(t * 4) * .03; const a = A[1]; if (a) { a.oben.rotation.set(.2, 0, 2.5 + sin(t * 11) * .3); a.unten.rotation.x = .3; } }
    else if (art === "hebt") { A.forEach((a, i) => { a.oben.rotation.set(2.55, 0, (i ? 1 : -1) * .1); a.unten.rotation.x = .25; }); B.forEach((b, i) => { b.oben.rotation.x = i ? -.12 : .12; }); k.rotation.z = sin(t * 5) * .04; }
    else if (art === "fliegt") { A.forEach((a, i) => { a.oben.rotation.set(sin(t * 20 + i * 2) * .5, 0, (i ? 1 : -1) * 2); }); B.forEach((b, i) => { b.oben.rotation.x = .8 + (i ? s : -s) * .4; b.unten.rotation.x = -.5; }); }
    else { k.rotation.z = sin(t * 1.8) * .025; }
  }
  // Höhe des Scheitels samt Hut über den Füßen: was über der Figur schwebt, muss auch über Zauberhut und Hasenohren bleiben
  let hutFuer = null, hutHoch = 0; const hutBox = new T.Box3(); function scheitel() {
    const s = K.spieler, hut = s.kopf ? s.kopf.children.find((k) => k.userData.ausstattung) : null, fuer = s.kopf && (hut || s.kopf); if (fuer === hutFuer) return hutHoch; hutFuer = fuer; hutHoch = 2.15; if (!s.kopf) return hutHoch;
    let y = 0; for (let o = s.kopf; o && o !== s.gruppe; o = o.parent) if (o !== s.koerper) y += o.position.y; for (const k of s.kopf.children) if (k.userData.ausstattung) k.traverse((m) => { if (!m.isMesh) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); hutBox.copy(m.geometry.boundingBox); hutHoch = max(hutHoch, y + k.position.y + hutBox.max.y * k.scale.y); }); return hutHoch;
  }
  const drehen = (g, ziel, k) => { g.rotation.y = K.winkel(g.rotation.y, ziel, k); };

  // ---------- Laufstrecke: was es nur im Abenteuer gibt ----------
  const L = new T.Group(); L.visible = false; K.szene.add(L);
  let an = null, dinge = [], fluege = [], herden = [], spur = [], fertigZeit = 0, wagen = null;
  const Z = { ballons: 3, wert: 0, nass: 0, stolper: 0, weg: 0, zuletzt: "kloetze" }, G = {};   // G: Zustand des Rutschautos und des Endkampfs
  const geteilt = {};
  const form = (n, f) => geteilt[n] ||= f(new Bau());
  const wimpelNetz = () => { const g = new T.Group(); g.add(new T.Mesh(form("wimpel", (b) => b.add(wimpelForm(.34, .72), "#ffb93e", { y: .36, oben: "#ff7a5c", ao: 0, art: 3 }).add(rzyl(.035, .035, .8, .01, 8), "#fff4e0", { y: .37, rz: PI / 2, ao: 0 }).add(SO.sternForm(.13, .5, .05), "#fff4e0", { y: .12, z: .04, ao: 0 }).add(kugel(.06, 8, 6), "#e8392f", { x: -.42, y: .37, ao: 0 }).add(kugel(.06, 8, 6), "#e8392f", { x: .42, y: .37, ao: 0 }).geo()), M.zwei)); return g; };
  const kuekenForm = () => form("kueken", (b) => {
    b.add(kugel(.2, 11, 8), "#ffb92e", { y: .22, sz: 1.22, sy: .92, oben: "#fff08a", ao: .25, art: 3 }).add(kugel(.145, 10, 8), "#ffc93c", { y: .45, z: -.13, oben: "#fff4a0", ao: .05, art: 3 }).add(kugel(.055, 8, 6), "#ff7a2e", { y: .43, z: -.275, sy: .5, sz: 1.25, ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.026, 7, 6), "#2a2448", { x: s * .075, y: .48, z: -.245, ao: 0 }).add(kugel(.1, 9, 7), "#ffb42a", { x: s * .175, y: .24, z: .02, sx: .4, sz: 1.3, rx: .25, oben: "#ffe676", ao: .1 }).add(kugel(.05, 7, 5), "#ff8a3a", { x: s * .08, y: .02, z: -.05, sy: .4, sz: 1.5, ao: 0 });
    return b.geo(); });
  const kuekenNetz = () => { const m = new T.Mesh(kuekenForm(), M.matt); m.castShadow = true; m.scale.setScalar(1.35); return m; };
  const ballForm = () => form("ball", (b) => b.add(kugel(.62, 24, 18), "#ffc21e", { oben: "#ffe676", ao: .2, fn: (f, o) => { if (abs(sin(Math.atan2(o.x, o.z) * 3)) < .16 || abs(o.y) < .05) f.lerp(C.set("#fff6dc"), .85); } }).geo());
  const ringForm = () => form("ring", () => new T.RingGeometry(.62, .82, 34).rotateX(-PI / 2));
  const ringMat = (farbe) => new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: .9, depthWrite: false, fog: false });
  const RING_ROT = ringMat("#ff5a4a"), RING_BLAU = ringMat("#5fc8ff"), RING_GOLD = ringMat("#ffe05a"), flaeche = () => form("flaeche", () => new T.CircleGeometry(.74, 26).rotateX(-PI / 2)), FL_ROT = ringMat("#7a2030"), FL_BLAU = ringMat("#3f9fe0"); FL_ROT.opacity = .4; FL_BLAU.opacity = .5;
  function marke(rand, mitte) { const g = new T.Group(), a = new T.Mesh(ringForm(), rand), b = new T.Mesh(flaeche(), mitte); g.add(a, b); a.renderOrder = b.renderOrder = 3; a.position.y = .012; return g; }
  const sprengerForm = () => form("sprenger", (b) => b.add(rzyl(.24, .2, .12, .04, 14), "#e8392f", { y: .06, oben: "#ff7a5c" }).add(rzyl(.06, .05, .55, .02, 9), "#ffd23f", { y: .36, ao: 0 }).add(kugel(.13, 12, 9), "#2f9fd8", { y: .66, oben: "#8fdcff", ao: 0 }).geo());
  // alle Wassertropfen in einem Netz
  const TROPFEN = handy ? 110 : 160; let wasserNetz = null, tropfenNr = 0; const o3 = new T.Object3D();
  function tropfen(x0, y0, z0, x1, y1, z1, t, n, breite) {
    for (let i = 0; i < n && tropfenNr < TROPFEN; i++) {
      const p = (i / n + t * 1.5) % 1, q = i * 2.4, w = breite * p; o3.position.set(x0 + (x1 - x0) * p + sin(q) * w, y0 + (y1 - y0) * p + 4 * 1.25 * p * (1 - p) + sin(q * 3) * .06, z0 + (z1 - z0) * p + cos(q) * w); o3.rotation.set(0, 0, 0); o3.scale.setScalar(.06 + .075 * p); o3.updateMatrix(); wasserNetz.setMatrixAt(tropfenNr++, o3.matrix);
    }
  }
  // Luftballons an der Figur: drei Netze, damit einer platzen kann
  const ballons = ["#ff5a5a", "#ffd23f", "#4fb0e8"].map((f, i) => { const b = new Bau().add(kugel(.19, 16, 12), f, { y: .62, sy: 1.18, oben: "#fff4ea", ao: .1, fn: (c) => c.lerp(C.set(f), .55) }).add(new T.ConeGeometry(.045, .06, 8), f, { y: .39, ao: 0 }).add(rzyl(.008, .008, .4, .002, 4), "#fff6e6", { y: .19, ao: 0 }), m = b.netz(M.glanz, false); m.userData.i = i; return m; });
  const ballonGruppe = new T.Group(); ballonGruppe.add(...ballons); L.add(ballonGruppe);

  function torBauen() {                                   // Zieltor: zwei Ringelpfosten, Bogen, Wimpelkette, Ballons
    return form("tor", (b) => {
      for (const s of [-1, 1]) { b.add(rzyl(.17, .15, 3.6, .04, 14), "#fff4e0", { x: s * (H + .45), y: 1.8, ao: .1, fn: (f, o) => { if (sin(o.y * 7 + Math.atan2(o.z, o.x - s * (H + .45)) * 1) > 0) f.lerp(C.set("#e8392f"), .9); } }).add(kugel(.26, 14, 10), "#ffd23f", { x: s * (H + .45), y: 3.72, oben: "#fff0a0", ao: 0 });
        [[.32, 4.35, "#ff5a5a"], [-.1, 4.6, "#4fb0e8"], [-.42, 4.2, "#8ad04a"]].forEach(([x, y, f]) => b.add(kugel(.24, 14, 10), f, { x: s * (H + .45) + x, y, sy: 1.2, oben: "#fff4ea", ao: 0, fn: (c) => c.lerp(C.set(f), .5) })); }
      b.add(rbox(3.4, .86, .12, .1, 2), "#fff4e0", { y: 3.75, ao: 0 }); for (const x of [-1.1, 0, 1.1]) b.add(SO.sternForm(.3, .5, .1), x ? "#ffb93e" : "#e8392f", { x, y: 3.75, z: .08, ao: 0 });
      kette(b, [-H - .4, 3.55, 0], [H + .4, 3.55, 0], .28, 14, 1.15); return b.geo(); });
  }

  function beginnen(strecke) {
    an = strecke; dinge = []; fluege = []; herden = []; spur = []; fertigZeit = 0; Object.assign(Z, { ballons: 3, wert: 0, fehler: 0, nass: 0, stolper: 0, zuletzt: "", takt: 0, tipp: 0, erfuellt: false, zielNr: strecke.laenge }); L.visible = true;
    for (const b of ballons) b.visible = true;
    if (an.typen.includes("wasser") && !wasserNetz) { wasserNetz = new T.InstancedMesh(kugel(1, 7, 5), new T.MeshBasicMaterial({ color: "#c8f0ff", transparent: true, opacity: .85, fog: false }), TROPFEN); wasserNetz.frustumCulled = false; L.add(wasserNetz); }
    if (wasserNetz) wasserNetz.count = 0;
    if (an.wagen) { if (!wagen || wagen.wer !== jagd()) { if (wagen) L.remove(wagen.g); wagen = gespann(true); L.add(wagen.g); K.waermen(wagen.g); } Object.assign(G, { abst: an.wagen - 9, soll: an.wagen, quer: 0, zq: 0, neu: true, warte: 2.4, runde: 0, welle: 0, ball: null, luecke: 0, treffer: 0, kreisel: 0, sieg: 0, hupe: 0, fehl: false }); wagen.torte.visible = true; wagen.k.rotation.set(0, 0, 0); wagen.k.position.set(0, 0, 0); }
    if (wagen) wagen.g.visible = !!an.wagen; if (an.wagen) { klotzBauen(); G.wackel = 0; } if (an.kampf) K.deko(.55); if (WM) { G.sieg = 0; WM.beginnen && WM.beginnen(an); }   // Bühne statt Dickicht: die Tribünen brauchen die Dreiecke
  }
  const HUEPF = ["balken", "pfuetze", "ball"];
  function verteilen(ab, setze) {
    if (!an || ab.nr > an.laenge) return;
    if (ab.nr === an.laenge) { const m = new T.Mesh(torBauen(), M.matt); m.castShadow = true; setze(m, 22, 0); dinge.push({ art: "ziel", nr: ab.nr, s: 22, mesh: m }); for (let i = 0; i < 6; i++) K.stern(ab, 10 + i * 1.6, 0); return; }
    if (an.kampf && WM) { WM.buehne && WM.buehne(ab, setze); return; }
    if (an.kampf) {                                       // Festbogen und Strohbanden mit Wimpeln an beiden Seiten
      if (MO.bogen) { const g = new T.Group(), m = new T.Mesh(MO.bogen, W.dingFarbe); m.scale.set(1.12, 1.18, 1.12); g.add(m); setze(g, 27, 0); }
      if (MO.bande) for (let s = 14; s < ab.L - 14; s += 9.5) for (const q of [-1, 1]) { const g = new T.Group(), m = new T.Mesh(MO.bande, W.dingFarbe), [, z0] = K.punkt(ab, s - 2, 0), [, z1] = K.punkt(ab, s + 2, 0); m.rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / 4); g.add(m); setze(g, s + (q > 0 ? 3 : 0), q * (H + 1.05)); }
      return;
    }
    const mindest = min(18, 9 + ab.nr * .5) * .95 + (an.luft || (an.wagen ? 13 : 5)); let s = ab.erster ? 30 : 14, erst = true;   // am Anfang Zeit, die Aufgabe zu lesen
    if (ab.erster && an.id === "w1-tor") for (let i = 0; i < 6; i++) K.stern(ab, 12 + i * 1.5 + (i > 2 ? 2 : 0), i > 2 ? 1 : 0);
    while (s < ab.L - 12) {
      let typ = an.typen[floor(K.zufall() * an.typen.length)]; if (typ === Z.zuletzt && typ !== "wasser") typ = an.typen[(an.typen.indexOf(typ) + 1) % an.typen.length]; if (an.id === "w1-wasser" && erst) typ = "wasser"; Z.zuletzt = typ;   // jeder Abschnitt beginnt mit einem Sprenger
      if (WM && WM.bauen && WM.bauen(typ, ab, s, setze)) ;   // eigenes Hindernis oder Fundstück der Welt
      else if (typ === "wasser") sprenger(ab, s, setze, ab.nr > 2 && K.zufall() < .55);
      else {
        const wimpel = an.id === "w1-wimpel" && HUEPF.includes(typ), hier = s, h = K.hindernis(ab, s, (m, bei, x, hoch, ...rest) => { if (bei === hier && hoch === undefined) dinge.push({ art: "modell", nr: ab.nr, s: hier, mesh: m }); return setze(m, bei, x, hoch, ...rest); }, typ, wimpel);
        if (wimpel) { const sp = h.spuren.length === 3 ? floor(K.zufall() * 3) - 1 : h.spuren[0], m = wimpelNetz(); setze(m, s, sp * SPUR, 2.15); dinge.push({ art: "wimpel", nr: ab.nr, s, spur: sp, mesh: m }); for (let i = 0; i < 3; i++) K.stern(ab, s + 4 + i * 1.4, sp); }
      }
      if (an.id === "w1-kueken" && s + 6 < ab.L - 12.5) { const sp = floor(K.zufall() * 3) - 1, m = kuekenNetz(); setze(m, s + 6, sp * SPUR, 0, PI * .8); dinge.push({ art: "kueken", nr: ab.nr, s: s + 6, spur: sp, mesh: m }); }
      if (WM && WM.dazu) WM.dazu(typ, ab, s, setze);
      erst = false; s += mindest + K.zufall() * 4;
    }
  }
  // Rasensprenger: der Strahl schwenkt, solange man weit weg ist. Kommt man näher, bleibt er auf seinen Spuren stehen, eine ist immer trocken.
  function sprenger(ab, s, setze, zwei) {
    const frei = floor(K.zufall() * 3) - 1, alle = [-1, 0, 1].filter(x => x !== frei), nass = zwei ? alle : [alle[floor(K.zufall() * 2)]], teile = nass.map((sp, i) => {
      const seite = zwei ? (i ? 1 : -1) : K.zufall() < .5 ? -1 : 1, m = new T.Mesh(sprengerForm(), M.glanz); m.castShadow = true; setze(m, s, seite * (H + .35)); const r = marke(RING_BLAU, FL_BLAU); setze(r, s, sp * SPUR, .07); return { sp, seite, ring: r, x: sp * SPUR, ph: K.zufall() * 6 }; });
    dinge.push({ art: "wasser", nr: ab.nr, ab, s, nass, teile }); const sp = frei; for (let i = 0; i < 3; i++) K.stern(ab, s - 1.4 + i * 1.4, sp);
  }

  const wo = (abst, quer) => { let ab = K.abschnitte.find(a => a.nr === S.idx), s = S.s + abst; while (ab && s > ab.L) { const n = K.abschnitte.find(a => a.nr === ab.nr + 1); if (!n) break; s -= ab.L; ab = n; } return { ab, s, quer }; };
  const ortVon = (o, y = 0, ziel = v1) => { const [x, z] = K.punkt(o.ab, o.s, o.quer); return ziel.set(x, LK.wegHoehe(z) + y, z); };

  // ---------- Rutschauto auf der Strecke ----------
  // Ein Wurf braucht eine Landestelle weit genug vor und hinter der Ecke, sonst wartet Anja damit
  function landeplatz(abst) { const o = wo(abst, 0); return o.ab && o.s > (an.kampf ? 14 : 9) && o.s < o.ab.L - 13 && !K.hindernisse.some(h => h.nr === o.ab.nr && abs(h.s - o.s) < 7.5) && !(o.ab.nr >= an.laenge) ? o : null; }
  // Warnstreifen auf der Spur, in die geworfen wird: Pfeile laufen auf die Figur zu, solange der Turm fliegt und kurz danach
  let streifenBild = null, streifen = [], klotz = null;
  function streifenStoff() {
    if (!streifenBild) {
      const c = document.createElement("canvas"); c.width = 64; c.height = 128; const g = c.getContext("2d"); g.fillStyle = "rgba(255,70,60,.42)"; g.fillRect(3, 0, 58, 128); g.fillStyle = "#fff2c8"; for (const y of [0, 64]) { g.beginPath(); g.moveTo(10, y + 14); g.lineTo(32, y + 38); g.lineTo(54, y + 14); g.lineTo(54, y + 30); g.lineTo(32, y + 54); g.lineTo(10, y + 30); g.fill(); }
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapT = T.RepeatWrapping; t.repeat.set(1, 2.6);
      streifenBild = { t, g: new T.PlaneGeometry(1.35, 8, 1, 1).rotateX(-PI / 2), m: new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: .9 }) };
    }
    return streifenBild;
  }
  function streifenLegen(o, sp) {
    streifenStoff(); const g = new T.Group(), m = new T.Mesh(streifenBild.g, streifenBild.m), [, z0] = K.punkt(o.ab, o.s - 8, 0), [, z1] = K.punkt(o.ab, o.s, 0); m.renderOrder = 2; m.rotation.x = Math.atan((LK.wegHoehe(z1) - LK.wegHoehe(z0)) / 8); g.add(m); K.setze(o.ab, g, o.s - 4.3, sp * SPUR, .1); streifen.push({ g, m, t: 1.7 });
  }
  function klotzBauen() { if (klotz && klotz.parent === wagen.k) return; klotz = W.hindernis("kloetze"); klotz.scale.setScalar(.5); klotz.visible = false; klotz.traverse((o) => { o.castShadow = false; }); wagen.k.add(klotz); }
  function werfen(spuren, o) {
    for (const sp of spuren) {
      const m = W.hindernis("kloetze"), r = marke(RING_ROT, FL_ROT); W.schattenSparen(m); K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR); const nach = m.position.clone(), von = wagen.torte.getWorldPosition(V()); von.y += .2; m.position.copy(von);
      fluege.push({ m, von, nach, t: 0, dauer: .6, hoch: 2.2, ring: r }); streifenLegen(o, sp);
    }
    K.hindernisse.push({ nr: o.ab.nr, ab: o.ab, s: o.s, typ: "kloetze", art: "block", hoehe: 0, tiefe: .55, spuren, mesh: null, bew: null, getroffen: false }); ton.spur(); G.wurf = .45;
  }
  const RUNDEN = [{ wellen: [1, 1, 1], pause: 1.25 }, { wellen: [1, 2, 1, 2], pause: 1.15 }, { wellen: [2, 1, 2, 2, 2], pause: 1.02 }];
  function gegner(dt) {
    G.abst += (G.soll - G.abst) * e(dt, G.sieg ? 1.4 : 1.1);
    if ((G.warte -= dt) > 0 || fertigZeit || G.sieg) return;
    if (an.kampf) {
      const r = RUNDEN[min(2, G.runde)];
      if (G.ball) { if (G.ball.nr < S.idx) verpasst(G.ball); return; }   // der Ball liegt, erst wird er geschossen oder verpasst
      if (G.welle >= r.wellen.length) { const o = landeplatz(G.soll + 1); if (!o) return; ballLegen(o); return; }
      const o = landeplatz(G.soll + 1); if (!o) return;
      const zwei = r.wellen[G.welle] === 2 && !G.fehl; let spuren;
      if (zwei) { const frei = max(-1, min(1, G.luecke + (Math.random() < .5 ? -1 : 1) * (Math.random() < .75 ? 1 : 0))); G.luecke = frei; spuren = [-1, 0, 1].filter(x => x !== frei); }
      else { const hier = max(-1, min(1, Math.round(S.x / SPUR))); spuren = [Math.random() < .7 ? hier : floor(Math.random() * 3) - 1]; G.luecke = spuren[0] !== hier ? hier : hier ? 0 : Math.random() < .5 ? -1 : 1; }   // die Törtchen zeigen auf die nächste freie Spur
      werfen(spuren, o); for (let i = 0; i < 2; i++) K.stern(o.ab, o.s + 1.5 + i * 1.4, G.luecke); G.welle++; G.warte = r.pause; G.zq = (Math.random() - .5) * 2.4;
    } else { const o = landeplatz(G.soll + 1); if (!o) return; werfen([Math.random() < .6 ? max(-1, min(1, Math.round(S.x / SPUR))) : floor(Math.random() * 3) - 1], o); G.warte = 1.9 + Math.random() * .8; G.zq = (Math.random() - .5) * 2.6; }
  }
  function verpasst(d) {                                  // ein einzelner Wurf, dann kommt der nächste Ball in die eigene Spur
    d.weg = true; d.ring.visible = false; G.ball = null; G.fehl = true; G.welle = RUNDEN[min(2, G.runde)].wellen.length - 1; G.warte = .4; K.meldung("Daneben!", "Gleich kommt noch ein Ball");
  }
  function ballLegen(o) {
    // erster Ball und der nach einem verpassten: eigene Spur, sonst eine Spur daneben
    const hier = max(-1, min(1, Math.round(S.x / SPUR))), sp = !G.sagte || G.fehl ? hier : hier ? 0 : Math.random() < .5 ? -1 : 1, m = new T.Mesh(ballForm(), M.glanz), r = marke(RING_GOLD, RING_GOLD); r.children[1].visible = false; m.castShadow = true; K.setze(o.ab, r, o.s, sp * SPUR, .07); K.setze(o.ab, m, o.s, sp * SPUR, .62);
    const nach = m.position.clone(), von = wagen.torte.getWorldPosition(V()); m.position.copy(von); fluege.push({ m, von, nach, t: 0, dauer: .7, hoch: 2.4, rollt: true }); G.ball = { art: "ball", nr: o.ab.nr, ab: o.ab, s: o.s, spur: sp, mesh: m, ring: r }; dinge.push(G.ball); G.warte = .2;
    if (!G.sagte) { G.sagte = true; K.meldung("Der gelbe Ball!", "Lauf hinein, dann fliegt er nach vorn"); } ton.ring();
  }
  function schuss(d) {
    d.weg = true; d.ring.visible = false; fluege = fluege.filter(f => f.m !== d.mesh); const m = d.mesh; L.attach(m); fluege.push({ m, von: m.position.clone(), nachWagen: true, t: 0, dauer: .5, hoch: 1.5, rollt: true, dann: treffer }); G.ball = null; G.warte = 3; ton.schubs(); K.wackeln(.18); K.freude(.6); K.F.stoss("schwung", m.position, { farbe: "#fff0a8", zahl: 3 }); K.F.stoss("stern", m.position, { farbe: ["#ffd23c", "#fff6c0"], zahl: 10, kraft: 1.3 }); K.F.stups(.5);
  }
  function treffer() {
    G.treffer = ++Z.wert; G.fehl = false; G.kreisel = 1; G.runde++; G.welle = 0; G.warte = 2.1; G.abst = max(8.5, G.abst - 4); ton.knall(); K.wackeln(.35); wagen.g.getWorldPosition(v2); v2.y += 1.2; K.F.stoss("strahl", v2, { farbe: ["#fff0a8", "#ffffff"], zahl: 10, kraft: 1.4 }); K.F.stoss("krume", v2, { farbe: ["#ee4f42", "#ffb52e", "#fff4e0"], zahl: 16, kraft: 1.6, gross: 1.4 }); K.F.stoss("stern", v2, { farbe: ["#ffd23c", "#ffffff"], zahl: 12, kraft: 1.3, gross: 1.3 }); K.F.ring({ x: v2.x, y: v2.y - .9, z: v2.z }, { farbe: "#ffe08a", von: .6, bis: 4.5, dauer: .6 }); K.F.ruck(Z.wert >= an.ziel ? .75 : .5); K.F.zeitlupe(.35, .3); G.wackel = 1; if (navigator.vibrate) navigator.vibrate(60);
    if (Z.wert >= an.ziel) { G.sieg = .001; K.schutz(20); K.jubel(1.5); ton.rekord(); G.soll = 9.5; G.zq = 0; K.meldung("Torte gerettet!", "", "ziel"); }
    else { K.meldung(Z.wert === 1 ? "Treffer!" : "Noch einer!", Z.wert === 1 ? `„Na warte!“` : `${jagd()} wird wild`); ton.anja(); }
  }
  function wagenBild(dt, t) {
    const lenk = G.zq - G.quer; G.quer += lenk * e(dt, 2.6); const o = wo(G.abst, G.quer + (G.runde > 1 ? sin(t * 2.6) * .8 : 0)); if (!o.ab) return; ortVon(o, 0, v1); const g = wagen.g, yaw = K.wegYaw(o.ab, o.s);
    if (G.neu) { g.position.copy(v1); g.rotation.y = yaw; G.neu = false; } else { v2.copy(g.position); g.position.lerp(v1, e(dt, 11)); drehen(g, yaw, e(dt, 6)); }
    G.kreisel = max(0, G.kreisel - dt / (G.sieg ? 2.4 : 1.1)); const kr = G.kreisel; wagen.k.rotation.set(sin(t * 17) * .012, (1 - weich(1 - kr)) * PI * (G.sieg ? 6 : 2), sin(t * 11) * .02 - lenk * .05 + sin(kr * PI) * .16); wagen.k.position.y = abs(sin(t * 13)) * .03 + sin(kr * PI) * .35;
    wagen.rollen(K.tempo * dt, max(-.45, min(.45, -lenk * .3))); haltung(wagen.fahrer, kr > .3 ? "fliegt" : "sitz", t); G.wurf = max(0, (G.wurf || 0) - dt);
    // Ausholen: kurz vor dem Wurf hebt Anja den Turm über den Kopf
    const holt = !G.sieg && !fertigZeit && kr < .3 && !G.ball && !(an.kampf && G.welle >= RUNDEN[min(2, G.runde)].wellen.length) && G.wurf <= 0 ? weich(1 - max(0, G.warte) / .55) : 0; if (klotz) { klotz.visible = holt > .05; klotz.position.set(0, 1.5 + .75 * holt, .3 + .35 * holt); klotz.rotation.set(-.25 * holt, .4, sin(t * 16) * .06); klotz.scale.setScalar(.2 + .3 * holt); } if (holt > .05) { wagen.fahrer.arme.forEach((q, i) => { q.oben.rotation.set(1.1 + 1.7 * holt, 0, (i ? 1 : -1) * .16); }); wagen.k.rotation.x -= .05 * holt; }
    // Mit jedem Treffer fährt das Auto wackliger und qualmt mehr
    const matt = an.kampf ? min(3, Z.wert) : 0; G.wackel = max(0, (G.wackel || 0) - dt * .7); if (matt) { wagen.k.rotation.z += sin(t * 9.5) * (.018 * matt + .07 * G.wackel); wagen.k.position.y += abs(sin(t * 12)) * .035 * matt; v3.set(.25, 1, -1.2).applyQuaternion(g.quaternion).add(g.position); K.F.spur("qualm", "rauch", v3, dt, 5 * matt, { farbe: ["#8a84b0", "#c8c0dc"], gross: .8 + .25 * matt, richtung: { x: 0, y: 1.6, z: 0 } }); if (G.wackel > .02 || G.sieg) { const w = t * 7; v3.set(cos(w) * .45, 2.35, .2 + sin(w) * .45).applyQuaternion(g.quaternion).add(g.position); K.F.spur("dusel", "stern", v3, dt, 16, { farbe: "#ffe05a", tempo: [0, .2], gross: .7 }); } }
    if (G.sieg) { G.knall = (G.knall || 0) - dt; if (G.knall < 0) { G.knall = .3; const s = Math.random() < .5 ? -1 : 1; v3.set(s * (2 + Math.random() * 2.5), 3.4 + Math.random() * 2.4, -4 - Math.random() * 5).applyQuaternion(g.quaternion).add(g.position); const f = BUNT[floor(Math.random() * 5)]; K.F.stoss("strahl", v3, { farbe: [f, "#ffffff"], zahl: 9, kraft: 1.5 }); K.F.stoss("stern", v3, { farbe: [f, "#fff4c0"], zahl: 14, kraft: 1.7, gross: 1.2 }); v3.set(s * 2.6, .6, 3).applyQuaternion(g.quaternion).add(g.position); K.F.konfetti(v3, { zahl: 14, kraft: 1.3 }); } }
    if (kr > .3) wagen.fahrer.beine.forEach((b) => { b.oben.rotation.x = 1.4; }); else if (G.wurf > 0) { const a = wagen.fahrer.arme[1]; a.oben.rotation.set(2.9 * sin(G.wurf / .45 * PI), 0, .2); }
    if (!G.sieg && (G.rauch = (G.rauch || 0) - dt) < 0) { G.rauch = .16; v3.set(0, .3, 1.7).applyQuaternion(g.quaternion).add(g.position); K.dampf(v3.x, v3.y, v3.z); }
  }

  // ---------- Spielschritt ----------
  function schritt(dt) {
    if (!an) return; const t = performance.now() / 1000, spurX = Math.round(S.x / SPUR);
    if (an.tipp && !an.kampf && Z.tipp < 2 && (Z.tipp += dt) >= 2) K.meldung("Tipp", an.tipp);   // nach der Aufgabe kurz der Kniff, noch vor dem ersten Hindernis bei rund 3 s (im Endkampf steht er gleich am Anfang)
    if (fertigZeit) { const hier = K.abschnitte.find(a => a.nr === S.idx); if (hier && hier.L - S.s < 10) S.abbiegen = hier.dreh; fertigZeit += dt; if (fertigZeit > 1.5) K.blende(min(1, (fertigZeit - 1.5) / .5)); if (fertigZeit > 2.05) { const s = an; aufraeumen(); K.schluss({ strecke: s, kerzen: Z.ergebnis, gewonnen: true }); } return; }
    for (const d of dinge) {
      if (d.weg || d.nr !== S.idx) continue; const vor = d.s - S.s;
      if (d.art === "gut") { if (abs(vor) < (d.weite || .9) && (d.spur === undefined || spurX === d.spur) && S.y >= (d.von ?? 0) && S.y < (d.bis ?? .8)) { d.weg = true; if (!(d.nimm && d.nimm(d)) && d.mesh) d.mesh.visible = false; if (d.zaehlt) Z.wert++; } else if (vor < -1.4 && !d.vorbei) { d.vorbei = true; d.verpasst && d.verpasst(d); } }
      else if (d.art === "wimpel") { if (abs(vor) < .9 && spurX === d.spur && S.y > .35) { d.weg = true; d.mesh.visible = false; Z.wert++; K.funkeln(d.mesh.position, "#ffb93e", 12); ton.ring(); K.freude(.5); } }
      else if (d.art === "kueken") { if (abs(vor) < .9 && spurX === d.spur && S.y < .8) { d.weg = true; einreihen(d.mesh); herden.push({ m: d.mesh, da: 0 }); Z.wert = herden.length; K.funkeln(d.mesh.position, "#ffe05a", 10); ton.stern(herden.length); K.freude(.5); } }
      else if (d.art === "wasser") { if (abs(vor) < .55 && !d.getroffen && d.nass.includes(spurX)) { d.getroffen = true; if (K.geschuetzt()) continue; if (!Z.nass++) K.meldung("Nass geworden!", `Trocken bleibst du bei den ${sammelgut === "Sterne" ? "Sternen" : sammelgut}`); v1.copy(K.spieler.gruppe.position); v1.y += 1; for (const f of ["#8fdcff", "#ffffff", "#5fb8f0"]) K.funkeln(v1, f, 10); K.stolpern(); } }
      else if (d.art === "ball") { if (abs(vor) < 1 && spurX === d.spur && S.y < 1) schuss(d); else if (vor < -1.5) verpasst(d); }
      else if (d.art === "ziel" && vor < .4) { d.weg = true; geschafft(); }
    }
    if (an && WM && WM.schritt) WM.schritt(dt, t, spurX);
    if (an && (SAMMELN.includes(an.id) || an.mass === "sammeln") && !Z.erfuellt && !fertigZeit && (an.id === "w1-tor" || an.sterne ? K.sterne : Z.wert) >= an.ziel) erfuellt();
    if (an.wagen) gegner(dt);
    if (G.sieg && an && an.kampf) { const hier = K.abschnitte.find(a => a.nr === S.idx); if (hier && hier.L - S.s < 10) S.abbiegen = hier.dreh; G.sieg += dt;   // nach dem letzten Treffer biegt sie selbst ab, sonst bliebe sie an der Ecke hängen
      if (G.sieg > 2.7) K.blende(min(1, (G.sieg - 2.7) / .45)); if (G.sieg > 3.2) { G.sieg = 0; Z.ergebnis = 1; const s = an; aufraeumen(); K.schluss({ strecke: s, kerzen: 1, gewonnen: true }); } }
  }
  // Strecken 1 bis 3: Aufgabe geschafft, das wird sofort gefeiert, und das Ziel rückt hinter die nächste Ecke
  const SAMMELN = ["w1-tor", "w1-wimpel", "w1-kueken"];
  function erfuellt() {
    Z.erfuellt = true; const p = K.spieler.gruppe.position, ab = K.abschnitte.find(a => a.nr === S.idx + 1); K.konfetti(p.x, p.y + 1.8, p.z, BUNT, 24, 1); K.jubel(1); ton.ring(); K.meldung("Aufgabe geschafft!", S.idx < Z.zielNr ? "Nach der nächsten Ecke ist das Ziel" : "Gleich bist du im Ziel");
    if (!ab || ab.nr >= an.laenge) return; const nr = Z.zielNr = ab.nr;
    for (let i = K.hindernisse.length - 1; i >= 0; i--) if (K.hindernisse[i].nr === nr) { const m = K.hindernisse[i].mesh; if (m) m.visible = false; K.hindernisse.splice(i, 1); }
    for (const d of dinge) if (d.nr === nr && !d.weg) { d.weg = true; if (d.mesh) d.mesh.visible = false; if (d.teile) for (const q of d.teile) q.ring.visible = false; }
    const m = new T.Mesh(torBauen(), M.matt); m.castShadow = true; K.setze(ab, m, 22, 0); dinge.push({ art: "ziel", nr, s: 22, mesh: m });
  }
  function geschafft() {
    fertigZeit = .001; const w = an.id === "w1-tor" || an.sterne ? K.sterne : Z.wert, ok = an.mass === "hoechstens" ? Z.fehler <= an.ziel : an.id === "w1-wasser" ? Z.nass === 0 : an.id === "w1-gas" ? Z.stolper <= 2 : Z.erfuellt || w >= an.ziel;
    Z.ergebnis = 1 | (ok ? 2 : 0) | (Z.ballons === 3 ? 4 : 0); K.schutz(5); K.jubel(1.5); ton.rekord(); const p = K.spieler.gruppe.position; K.konfetti(p.x, p.y + 1.8, p.z, BUNT, 30, 1.1);
    K.meldung("Im Ziel!", ok ? "Aufgabe geschafft" : an.mass === "hoechstens" ? `${Z.fehler}-mal ${an.wort}` : an.id === "w1-wasser" ? "Leider nass geworden" : an.id === "w1-gas" ? `${Z.stolper}-mal gestolpert` : `${w} von ${an.ziel} ${an.wem || { Sterne: "Sternen", Wimpel: "Wimpeln" }[sachen()] || sachen()}`);
  }
  const fertig = () => fertigZeit > 0 || G.sieg > 0;
  function aufraeumen() { if (an && an.kampf) K.deko(1); if (an && WM && WM.aufraeumen) WM.aufraeumen(); for (const q of streifen) if (q.g.parent) q.g.parent.remove(q.g); streifen = []; if (klotz) klotz.visible = false; an = null; L.visible = false; for (const f of fluege) if (f.m.parent) f.m.parent.remove(f.m); for (const h of herden) L.remove(h.m); for (const d of dinge) if (d.mesh && d.mesh.parent === L) L.remove(d.mesh); fluege = []; herden = []; dinge = []; G.sieg = 0; G.ball = null; fertigZeit = 0; }

  // Bauklötze oder Gebüsch: ein Ballon platzt, sie läuft weiter. Ohne Ballon ist die Strecke vorbei.
  function absturz(art) {
    if (!an || fertig()) return true;
    const b = ballons[Z.ballons - 1]; Z.ballons--; if (b) { b.visible = false; b.getWorldPosition(v1); v1.y += .5; K.funkeln(v1, ["#ff5a5a", "#ffd23f", "#4fb0e8"][b.userData.i], 12); }
    if (Z.ballons <= 0) return false;
    Z.stolper++; if (an.mass === "hoechstens" && !an.eigen) Z.fehler++; if (WM && WM.absturz) WM.absturz(art); ton.knall(); K.wackeln(.4); if (navigator.vibrate) navigator.vibrate(60); K.bremsen(.75); S.stolper = .5; K.schutz(2.2); K.komboWeg(); kuekenWeg();
    if (art === "hecke") { const ab = K.abschnitte.find(a => a.nr === S.idx); S.s = ab.L - .2; S.abbiegen = ab.dreh; }
    if (Z.ballons === 2) K.meldung("Ein Ballon ist weg!", "Beim dritten geht es von vorn los"); else K.meldung("Nur noch ein Ballon!", "Ist der weg, geht es von vorn los");
    return true;
  }
  function einreihen(m) { L.attach(m); m.updateMatrixWorld(true); const q = m.matrixWorld.elements; m.rotation.set(0, Math.atan2(q[8], q[10]), 0); }   // attach zerlegt die Drehung manchmal so, dass die Figur beim Drehen kopfüber steht
  function kuekenWeg() { if (Z.erfuellt) return; const h = herden.find(q => q === herden[herden.length - 1] && !q.flucht); if (!h) return; herden.pop(); Z.wert = herden.length; K.meldung(an.fort || "Ein Küken ist weg!", an.fort ? "Sammle schnell weiter" : "Sammle ein anderes ein"); const m = h.m, seite = Math.random() < .5 ? -1 : 1, yaw = K.wegYaw(K.abschnitte.find(a => a.nr === S.idx), S.s); fluege.push({ m, von: m.position.clone(), nach: m.position.clone().add(v1.set(cos(yaw) * seite * 5, 0, -sin(yaw) * seite * 5)), t: 0, dauer: 1.2, hoch: .5, huepft: true, ende: true }); }
  function gestolpert() { if (!an) return; Z.stolper++; if (an.mass === "hoechstens" && !an.eigen) Z.fehler++; if (WM && WM.gestolpert) WM.gestolpert(); if (an.id === "w1-kueken" || an.fort) kuekenWeg(); else if ((an.id === "w1-gas" ? Z.stolper : an.mass === "hoechstens" && !an.eigen ? Z.fehler : 0) === an.ziel + 1) K.meldung("Das war einmal zu viel", "Lauf trotzdem weiter ins Ziel"); }
  const sachen = () => an.wort ? an.wort : an.kampf ? "Treffer" : an.id === "w1-tor" ? sammelgut : an.id === "w1-kueken" ? "Küken" : "Wimpel";

  function anzeige() {
    if (!an) return ["", ""]; const n = Z.zielNr - S.idx, weit = n > 1 ? `noch ${n} Ecken` : n === 1 ? "noch 1 Ecke" : "gleich im Ziel";
    if (WM && WM.anzeige) { const q = WM.anzeige(weit); if (q) return q; }
    if (Z.erfuellt) return ["✓", weit];
    if (an.sterne) return [`${min(K.sterne, an.ziel)}/${an.ziel}`, `${sachen()} · ${weit}`];
    if (an.mass === "hoechstens") return [Z.fehler > an.ziel ? `${Z.fehler}×` : `${Z.fehler}/${an.ziel}`, `${an.wort} · ${weit}`];
    if (an.id === "w1-tor") return [`${min(K.sterne, an.ziel)}/${an.ziel}`, `${sammelgut} · ${weit}`];
    if (an.id === "w1-wasser") return [Z.nass ? `${Z.nass}×` : "💧", Z.nass ? `nass · ${weit}` : `trocken · ${weit}`];
    if (an.id === "w1-gas") return [Z.stolper > an.ziel ? `${Z.stolper}×` : `${Z.stolper}/${an.ziel}`, `gestolpert · ${weit}`];
    if (an.kampf) { const n = RUNDEN[min(2, G.runde)].wellen.length - G.welle; return [`${min(Z.wert, an.ziel)}/${an.ziel}`, G.sieg || Z.wert >= an.ziel ? "Treffer" : G.ball || n < 1 ? "Treffer · gelber Ball!" : `Treffer · Ball nach ${n} ${n > 1 ? "Würfen" : "Wurf"}`]; }
    return [`${min(Z.wert, an.ziel)}/${an.ziel}`, `${sachen()} · ${weit}`];
  }

  // je Bild im Lauf, nach Figur und vor Kamera
  function laufBild(dt, laeuft) {
    if (!an) return; const t = performance.now() / 1000, p = K.spieler.gruppe.position, yaw = K.spieler.gruppe.rotation.y;
    ballonGruppe.position.copy(p); ballonGruppe.rotation.y = yaw; ballons.forEach((b, i) => { b.position.set(.42 + i * .2, .95 + (i % 2) * .16, .12 + i * .12); b.rotation.set(-.35 - S.vy * .02 + sin(t * 3 + i * 2) * .09, 0, -.22 - i * .14 + sin(t * 2.3 + i) * .1); });
    if (streifen.length) { streifenBild.t.offset.y += dt * 1.6; streifenBild.m.opacity = .72 + .22 * sin(t * 18); streifen = streifen.filter((q) => { q.t -= dt; q.m.scale.x = min(1, q.t * 5, (1.7 - q.t) * 9); if (q.t > 0) return true; if (q.g.parent) q.g.parent.remove(q.g); return false; }); }
    tropfenNr = 0;
    for (const d of dinge) {
      if (d.weg || d.nr < S.idx || d.nr > S.idx + 1) continue;
      if (d.bild) d.bild(d, dt, t);
      else if (d.art === "wimpel") { d.mesh.rotation.y = K.wegYaw(K.abschnitte.find(a => a.nr === d.nr) || { h: 0 }) + sin(t * 2.4 + d.s) * .35; d.mesh.children[0].position.y = sin(t * 3 + d.s) * .08; }
      else if (d.art === "kueken") { d.mesh.children.length; d.mesh.position.y = LK.wegHoehe(d.mesh.position.z) + abs(sin(t * 7 + d.s)) * .14; }
      else if (d.art === "ball") { d.ring.scale.setScalar(1.45 + sin(t * 9) * .16); K.F.spur("ball", "glitzer", { x: d.ring.position.x, y: d.ring.position.y + .4 + Math.random() * 1.6, z: d.ring.position.z }, dt, 22, { farbe: ["#fff0a0", "#ffd23c"], gross: 1.5, weite: .7, richtung: { x: 0, y: 1.4, z: 0 } }); if (!fluege.some(f => f.m === d.mesh)) d.mesh.rotation.y += dt * 2; }
      else if (d.art === "wasser") {
        const weit = d.nr === S.idx ? d.s - S.s : 40; if (weit < -3 || weit > 34) { for (const q of d.teile) q.ring.visible = weit > 0; continue; }
        for (const q of d.teile) {
          const ruhe = 1 - weich((weit - 15) / 5), x = q.sp * SPUR * ruhe + sin(t * 2.3 + q.ph) * SPUR * 1.15 * (1 - ruhe); q.x = x; const [a, c] = K.punkt(d.ab, d.s, x), y = LK.wegHoehe(c); q.ring.position.set(a, y + .07, c); q.ring.visible = true;
          const [u, w] = K.punkt(d.ab, d.s, q.seite * (H + .35)); tropfen(u, LK.wegHoehe(w) + .72, w, a, y + .1, c, t + q.ph, handy ? 26 : 38, .34);
        }
      }
    }
    if (wasserNetz) { wasserNetz.count = tropfenNr; wasserNetz.instanceMatrix.needsUpdate = true; wasserNetz.visible = tropfenNr > 0; }
    // Küken laufen in der Spur der Figur hinterher
    if (herden.length && laeuft) {
      const q = spur[0]; if (!q || hypot(q.x - p.x, q.z - p.z) > .12) { spur.unshift({ x: p.x, z: p.z, yaw }); if (spur.length > 90) spur.pop(); }
      herden.forEach((h, i) => { const n = spur[min(spur.length - 1, 7 + i * 5)]; if (!n) return; h.da = min(1, h.da + dt * 3); const k = h.da < 1 ? e(dt, 9) : e(dt, 20); h.m.position.x += (n.x - h.m.position.x) * k; h.m.position.z += (n.z - h.m.position.z) * k; h.m.position.y = LK.wegHoehe(h.m.position.z) + abs(sin(t * 14 + i * 1.3)) * .13; drehen(h.m, n.yaw, e(dt, 10)); h.m.rotation.z = sin(t * 14 + i) * .1; });
    }
    fluege = fluege.filter((f) => {
      f.t = min(1, f.t + dt / f.dauer); const n = f.ziel ? f.ziel(v2) : f.nachWagen ? wagen.g.getWorldPosition(v2).setY(wagen.g.position.y + 1) : f.nach; f.m.position.lerpVectors(f.von, n, f.t); f.m.position.y += (f.huepft ? abs(sin(f.t * PI * 4)) * .4 : 4 * f.hoch * f.t * (1 - f.t)); if (f.rollt) { f.m.rotation.x -= dt * 12; } else if (!f.huepft) f.m.rotation.y += dt * 6 * (1 - f.t);
      if (f.t < 1) return true; if (f.ring) f.ring.visible = false; if (f.nachWagen || f.ende) { if (f.m.parent) f.m.parent.remove(f.m); } else if (!f.rollt && !f.still) { K.dampf(n.x, n.y + .2, n.z); K.F.stoss("krume", { x: n.x, y: n.y + .15, z: n.z }, { farbe: ["#e8c890", "#c89a6a"], zahl: 7, kraft: 1.1 }); K.F.ring({ x: n.x, y: n.y + .08, z: n.z }, { farbe: "#ffd0a0", von: .5, bis: 1.7, dauer: .35 }); if (!K.F.ruhig()) K.F.ruck(.14); if (n.distanceTo(p) < 22) ton.schritt(.8); } if (f.dann) f.dann(); return false;
    });
    if (an.wagen && wagen) wagenBild(dt, t);
    if (WM && WM.bild) WM.bild(dt, t, laeuft);
  }

  // ---------- Bühne: der Garten von oben, zugleich Schauplatz der Filmszenen ----------
  const B = new T.Group(); B.visible = false; K.szene.add(B); let gebaut = false, himmel = null, festplatz = null, gaeste = [], buehneAuto = null, buehneTorte = null, tischTorte = null;
  let I = null, WEG = null, himmel1 = null, himmelW = null, laedt = 0, ladeNr = 0; const B1 = new T.Group(); B.add(B1);   // B1: was nur zu Welt 1 gehört
  function bauen() {
    gebaut = true;
    himmel = himmel1 = SO.aussicht(new T.CylinderGeometry(80, 80, 170, 40, 1, true).translate(0, 40, 0), { ...SO.AUSSICHT.tag, nah: "#9fb2ea", fern: "#e8dcea", ort: [.2, .24] }); himmel.material.fragmentShader = himmel.material.fragmentShader.replace("float a = atan(d.x, -d.z), e", "float a = atan(d.x, -d.z); a += step(a, -2.356) * 6.28319; float e"); B1.add(himmel);   // Naht im Südwesten statt genau bei +z, dorthin schaut keine Einstellung
    const zw = new Bau(), b = new Bau();                  // Festplatz: Wimpelketten zwischen vier Pfosten
    for (const [x, z] of [[-3.3, 12.2], [3.3, 12.2], [-3.5, 16.2], [3.5, 16.2]]) b.add(rzyl(.09, .07, 2.7, .03, 10), "#f0d4b0", { x, y: 1.35, z, oben: "#fff4e0", art: 2 }).add(kugel(.14, 10, 8), "#ffb93e", { x, y: 2.76, z, oben: "#fff0a8", ao: 0 });
    kette(zw, [-3.3, 2.6, 12.2], [3.3, 2.6, 12.2], .45, 15, 1.1); kette(zw, [-3.5, 2.6, 16.2], [-3.3, 2.6, 12.2], .35, 9, 1.1); kette(zw, [3.5, 2.6, 16.2], [3.3, 2.6, 12.2], .35, 9, 1.1); festplatz = new T.Group(); festplatz.add(b.netz(M.matt), zw.netz(M.zwei, false)); B1.add(festplatz);
    tischTorte = torteNetz(.86); tischTorte.position.set(0, .87, 14.2); B1.add(tischTorte);
    buehneTorte = torteNetz(.86); buehneTorte.visible = false; B1.add(buehneTorte);
    B1.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.matrixAutoUpdate = true; }); for (const g of [himmel, festplatz, buehneTorte]) if (g) K.waermen(g);   // nur was erst im Film erscheint: das Aufwärmen zeichnet jedes Ding ein zweites Mal
  }
  // Weicher Bodenfleck unter den Gästen, am Handy statt eines gerechneten Schattens
  let fleckBild = null; function fleck() {
    if (!fleckBild) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), v = g.createRadialGradient(32, 32, 4, 32, 32, 32); v.addColorStop(0, "rgba(74,44,96,.62)"); v.addColorStop(.55, "rgba(74,44,96,.4)"); v.addColorStop(1, "rgba(74,44,96,0)"); g.fillStyle = v; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; fleckBild = [new T.PlaneGeometry(1.7, 1.3).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })]; }
    const m = new T.Mesh(...fleckBild); m.visible = false; m.renderOrder = 1; return m;
  }
  // Die Netze der Gäste entstehen vorher in Häppchen (ms je Aufruf, true = alle fertig), am Stück hielten sie den Filmanfang sekundenlang an
  const GAESTE = ["hase", "igel", "leo", "giraffe"], gastBau = {}, gastWahl = () => GAESTE.filter((id) => id !== K.figur()).slice(0, 3), gaesteNetze = (ms) => gastWahl().every((id) => gastBau[id] || W.formHappen(id, ms));
  function leute() {                                      // Gäste und Anja mit Auto erst bauen, wenn ein Film läuft
    for (const q of gaeste) { q.gruppe.visible = false; if (q.fleck) q.fleck.visible = false; } gaeste.length = 0;   // die gewählte Figur kann seit dem letzten Film gewechselt haben: sie darf nicht zugleich Gast sein
    for (const id of gastWahl()) { const f = gastBau[id] ||= (() => { const f = W.figurBauen(id); if (handy) { f.gruppe.traverse((o) => { o.castShadow = false; }); f.fleck = fleck(); B.add(f.fleck); } B.add(f.gruppe); return f; })(); f.gruppe.visible = false; f.gruppe.rotation.set(0, 0, 0); f.gruppe.scale.setScalar(1); gaeste.push(f); }
    if (!wi && (!buehneAuto || buehneAuto.wer !== jagd())) { if (buehneAuto) B1.remove(buehneAuto.g); buehneAuto = gespann(); buehneAuto.g.visible = false; B1.add(buehneAuto.g); }
  }

  // ---------- Shader vorab ----------
  // Übersetzen lassen, während der Vorhang zu ist: die Grafikkarte arbeitet nebenher, erst danach wird gezeichnet. Sonst wartet das erste Bild auf jeden Shader einzeln.
  let GL = null, ZIEL = null; { const alt = K.szene.onBeforeRender; K.szene.onBeforeRender = function (r, s, kam, ...x) { if (kam === K.kamera) { GL = r; ZIEL = r.getRenderTarget(); } return alt.call(this, r, s, kam, ...x); }; }
  async function uebersetzen(gruppen, frist) {
    if (!GL) return; const t0 = performance.now(), z = GL.getRenderTarget(); let m;
    try { GL.setRenderTarget(ZIEL); m = GL.compile({ traverse(f) { for (const g of gruppen) g.traverse((o) => { if (o.material && o.geometry) f(o); }); }, traverseVisible() {} }, K.kamera, K.szene); } catch (f) { console.warn("Abenteuer", f); return; } finally { GL.setRenderTarget(z); }
    const offen = () => [...m].some((q) => { const p = GL.properties.get(q).programs; return p && [...p.values()].some((o) => !o.isReady()); });
    while (offen() && performance.now() - t0 < frist) await new Promise((ok) => setTimeout(ok, 16));
  }
  // Was auf jeder Strecke vorkommt, aber erst beim ersten Wurf auftaucht
  let vorrat = false; function streckeWaermen() { if (vorrat) return; vorrat = true; const g = new T.Group(), bunt = new T.InstancedMesh(ballForm(), M.licht, 1); bunt.setColorAt(0, C.set("#ffffff")); g.add(bunt, marke(RING_ROT, FL_ROT), new T.Mesh(streifenStoff().g, streifenBild.m), new T.Mesh(ballForm(), M.licht), new T.InstancedMesh(ballForm(), M.licht, 1)); K.waermen(g); }

  // ---------- Welten ----------
  // Ein Fehler im Code einer Welt darf die Bildschleife nicht anhalten: einmal melden, dann geht es ohne diesen Schritt weiter. statt = Rückgabe im Fehlerfall, null beendet den Film
  const gemeldet = new Set(); function sicher(o, wo, statt) { for (const n in o) { const f = o[n]; if (typeof f === "function") o[n] = (...a) => { try { return f.apply(o, a); } catch (x) { const q = `${wo} ${n}`; if (!gemeldet.has(q)) { gemeldet.add(q); console.error("Abenteuer", q, x); } if (statt[n] === null && film) film.t = film.dauer; return statt[n]; } }; } return o; }
  async function weltHolen(i) {
    if (WR[i]) return WR[i]; const w = WELTEN[i]; modelle(T, "abenteuer-w" + w.nr); await daWelt(w);   // modelle() zuerst: packt zügig aus, weil jemand wartet
    const [s, b, m] = await Promise.all([datei(w, "spiel"), datei(w, "bild"), modelle(T, "abenteuer-w" + w.nr)]);
    if (WR[i]) return WR[i]; const alt = [X.MW, X.bauBoss], q = { ST: s.STRECKEN, PLAN: b.PLAN, MW: m };
    try { X.MW = m; q.BM = b.bild(X); X.bauBoss = q.BM.boss; q.WM = sicher(s.spiel(X), "Spiel " + w.nr, { bauen: true }); for (const f of Object.values(q.BM.filme)) sicher(f, "Film " + w.nr, { bild: null }); } finally { [X.MW, X.bauBoss] = alt; }   // bis zum Aufstellen gilt der Werkzeugkasten der alten Welt
    return WR[i] = q;
  }
  // Insel der Welt i aufstellen, die vorige gibt ihren Platz im Grafikspeicher frei
  function weltStellen(i) {
    if (I && wi === i) { I.gruppe.visible = true; return; } const q = WR[i]; if (!gebaut) bauen(); for (const g of gaeste) g.gruppe.visible = false;
    if (I) { B.remove(I.gruppe); K.kalt(I.gruppe); I.gruppe.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) if (m.map && m.map.isCanvasTexture) m.map.dispose(); }); } if (himmelW) { B.remove(himmelW); K.kalt(himmelW); himmelW.geometry.dispose(); himmelW = null; } if (BM && BM.weg) BM.weg();
    wi = i; ST = q.ST; WM = q.WM; BM = q.BM; X.MW = q.MW; X.bauBoss = BM && BM.boss; gewaehlt = 0; held = 0; ergebnis = null; feier = null; schnittNr = -1;
    I = insel(T, W, q.MW ? { ...MO, ...q.MW } : MO, { handy, F: K.F, plan: q.PLAN }); ORTE = I.ORTE; WEG = I.WEG; B.add(I.gruppe); B1.visible = !i;
    if (i) { const h = { ...SO.AUSSICHT.tag, nah: "#9fb2ea", fern: "#e8dcea", ort: [.2, .24], ...q.PLAN.himmel }; himmel = himmelW = SO.aussicht(new T.CylinderGeometry(80, 80, 170, 40, 1, true).translate(0, 40, 0), h); himmel.material.fragmentShader = himmel1.material.fragmentShader; himmel.visible = false; B.add(himmel); } else himmel = himmel1;
    for (const g of [himmel, I.gras]) if (g) K.waermen(g); if (BM && BM.stellen) BM.stellen(); if (K.stimmung) K.stimmung();   // Licht und Farben der neuen Welt
  }
  const merkWelt = () => { let n = 0; for (let i = 0; i < WELTEN.length; i++) if (weltOffen(i)) n = i; return n; };   // die weiteste offene Welt
  async function weltWechsel(i) {
    if (film || laedt || i < 0 || i >= WELTEN.length || i === wi && I) return;
    if (!weltOffen(i)) { const p = $(i > wi ? ".ab-nach" : ".ab-vor"); p.classList.remove("nein"); void p.offsetWidth; p.classList.add("nein"); hinweis(`${WELTEN[i].name}: erst „${ST[BOSS].name}“ schaffen`); return; }
    ton.spur(); await weltAuf(i);
  }
  // Vorhang zu (0,16 s), Welt holen und aufstellen, Vorhang auf
  async function weltAuf(i) {
    const nr = ++ladeNr; laedt = .001; hell = 0; hinweis(""); $(".ab-laden b").textContent = WELTEN[i].name; ui.classList.remove("gruss"); ui.classList.add("laedt"); let fort = true;
    try { await Promise.all([weltHolen(i), new Promise((ok) => setTimeout(ok, I ? 240 : 30))]); } catch (f) { console.warn("Abenteuer", f); fort = false; }
    if (nr !== ladeNr) return;                            // inzwischen geschlossen
    if (fort) try { weltStellen(i); const g = I.gruppe; g.visible = false; try { await uebersetzen([g, himmel], 2500); while (!filmStand() && nr === ladeNr && !gaesteNetze(20)) await new Promise((ok) => setTimeout(ok, 8)); } finally { g.visible = true; } if (nr !== ladeNr) return; } catch (f) { console.warn("Abenteuer", f); fort = false; WR[i] = i ? undefined : WR[0]; }
    if (!fort) { if (!I || wi === i) weltStellen(0); }
    streckeWaermen(); laedt = 0; ui.classList.remove("laedt"); K.musik(musik()); gruss = fort && i && !filmStand() ? .001 : 0; aufJetzt(null); if (!fort) hinweis("Diese Welt lädt gerade nicht. Hast du Internet?");
  }
  // Steht die Karte, kommen die Dateien der nächsten Welt nebenbei, sobald ihr Tor offen ist oder nur noch der Endgegner davor steht
  let holUhr = 0; const geholt = new Set(); function naechsteHolen() { clearTimeout(holUhr); const i = wi + 1; if (i >= WELTEN.length || WR[i] || geholt.has(i) || navigator.onLine === false || navigator.connection && navigator.connection.saveData || !(weltOffen(i) || offen(BOSS))) return; holUhr = setTimeout(() => { if (!WR[i] && !geholt.has(i)) { geholt.add(i); vorab(i); } }, 2500); }
  const musik = () => wi ? wi : 12;   // Karten der Welten 2 bis 8 klingen wie ihre Laufwelt

  // ---------- Karte ----------
  const ui = document.createElement("div"); ui.className = "ab-ui"; ui.hidden = true;
  ui.innerHTML = `<div class="ab-blick"></div><button type="button" class="panel-x ab-x" aria-label="Karte schließen"><i class="sy sy-zu" aria-hidden="true"></i></button><div class="ab-kopf"><div class="ab-welt"><button type="button" class="ab-vor" aria-label="Vorige Welt"><i aria-hidden="true"></i></button><p><b></b><span class="ab-bogen" aria-hidden="true">${WELTEN.slice(1).map((w) => `<i style="--f:${w.farbe}"></i>`).join("")}</span></p><button type="button" class="ab-nach" aria-label="Nächste Welt"><i aria-hidden="true">${sy("schloss")}</i></button></div><p class="ab-stand">${sy("kerze")}<b></b><small></small></p><p class="ab-hinweis" role="status"></p></div><div class="ab-laden" aria-hidden="true"><b></b></div><div class="ab-pins"></div>
    <div class="ab-karte tafel"><h3 class="ab-name band"></h3><p class="ab-grund" role="status"></p><ul class="ab-kerzen"></ul><div class="ab-tun"><button type="button" class="pill ghost ab-film">Film</button><button type="button" class="pill ghost ab-dorf">Ins Dorf</button><button type="button" class="pill ghost ab-wieder">Nochmal</button><button type="button" class="pill ab-los">Los</button></div></div>
    <button type="button" class="ab-weiter" hidden>Überspringen</button>`;
  K.rahmen.append(ui); const $ = (s) => ui.querySelector(s), pins = ORTE1.map((_, i) => { const p = document.createElement("button"); p.type = "button"; p.className = "ab-pin"; p.addEventListener("click", () => waehle(i)); $(".ab-pins").append(p); return p; });
  let hinweisUhr = 0; function hinweis(text) { clearTimeout(hinweisUhr); $(".ab-hinweis").textContent = text; $(".ab-kopf").classList.toggle("sagt", !!text); if (text) hinweisUhr = setTimeout(() => hinweis(""), 3600); }   // steht kurz an der Stelle des Kerzenzählers, verdeckt also nichts
  const KAM = { fov: 44, y: 25, z: -2, d: 28 }, feder = K.F.feder(230, 13); let basis = .35, letzterSatz = -1, blickX = 0;
  let gewaehlt = 0, held = 0, film = null, ergebnis = null, hell = 0, neuKamera = true; const kPos = V(), kZiel = V(), licht = { weit: 16, ort: [0, -1] };
  const naechste = () => { for (let i = 0; i < ST.length; i++) if (offen(i) && !(kerzen(i) & 1)) return i; for (let i = 0; i < BOSS; i++) if (zahlVon(kerzen(i)) < 3) return i; return BOSS; };
  const wegStelle = (i) => { let b = 0, d = 1e9; WEG.forEach((p, k) => { const q = hypot(p.x - ORTE[i][0], p.z - ORTE[i][1]); if (q < d) { d = q; b = k; } }); return b; };
  function waehle(i) { if (!offen(i)) { const p = pins[i]; p.classList.remove("nein"); void p.offsetWidth; p.classList.add("nein"); hinweis(`Erst Strecke ${1 + ST.findIndex((_, k) => !(kerzen(k) & 1))} schaffen`); return; } hinweis(""); if (gewaehlt !== i) { ergebnis = null; ton.spur(); } gewaehlt = i; zeigen(); }
  // nach einem Sieg führt der große Knopf sofort zur nächsten Strecke, „Nochmal“ steht klein daneben
  const weltNeu = () => ergebnis && ergebnis.gewonnen && ergebnis.strecke.kampf && weltOffen(wi + 1);   // nach dem Endgegner geht es in die nächste Welt
  const danach = () => { const i = ergebnis && ergebnis.gewonnen && !ergebnis.strecke.kampf ? naechste() : gewaehlt; return i === BOSS && kerzen(BOSS) & 1 ? gewaehlt : i; };
  function zeigen() {
    const s = ST[gewaehlt], k = kerzen(gewaehlt), nochmal = ergebnis && !ergebnis.gewonnen && ergebnis.grund;
    $(".ab-stand b").textContent = `${alleKerzen()}/${BOSS * 3}`; $(".ab-name").textContent = s.name; const auto = wi ? null : wagenStand(konto), welt = WELTEN[wi], weiter = weltNeu() || danach() !== gewaehlt; messen = true; $(".ab-welt b").textContent = welt.name; $(".ab-vor").disabled = !wi; $(".ab-nach").disabled = wi === WELTEN.length - 1; const frei = weltOffen(wi + 1), da = WELTEN[wi + 1]; $(".ab-nach").classList.toggle("zu", !frei); $(".ab-nach").classList.toggle("neu", frei && !(ding0(stand().filme) && stand().filme["w" + da.nr] | 0)); $(".ab-nach").setAttribute("aria-label", frei || !da ? "Nächste Welt" : `${da.name}, noch zu`);
    ui.querySelectorAll(".ab-bogen i").forEach((o, i) => { const { nr, ende } = WELTEN[i + 1]; o.classList.toggle("an", (stand().k[ende] & 1) > 0); o.classList.toggle("voll", (stand().k[ende] & 1) > 0 && [1, 2, 3, 4, 5].every((j) => (stand().k[`w${nr}-${j}`] & 7) === 7)); o.classList.toggle("neu", bogenNeu === i + 1); });
    $(".ab-stand small").textContent = wi ? alleKerzen() < BOSS * 3 ? `Alle ${BOSS * 3}: ${welt.wort} glitzert` : `${welt.wort} glitzert` : auto && auto.gold ? "" : alleKerzen() < BOSS * 3 ? `Alle ${BOSS * 3}: goldenes Rutschauto` : "Jetzt noch die Festtorte";
    symbolText($(".ab-grund"), ergebnis ? (ergebnis.gewonnen ? `${ergebnis.frisch && auto && auto.gold ? "Dein Rutschauto ist jetzt golden!" : "Geschafft!"} +${ergebnis.sterne + ergebnis.lohn} ★` : ergebnis.grund) : ""); $(".ab-grund").hidden = !$(".ab-grund").textContent;
    const zeilen = s.kampf ? [[1, s.aufgabe]] : [[1, "Komm ins Ziel"], [2, s.aufgabe], [4, "Behalte alle drei Ballons"]];
    $(".ab-kerzen").innerHTML = zeilen.map(([b, t]) => `<li class="${k & b ? "an" : "aus"}${ergebnis && ergebnis.frisch & b ? " neu" : ""}"><i class="ab-licht">${sy(k & b ? "kerze" : "kerzeaus")}</i><span>${t}</span>${!(k & b) || ergebnis && ergebnis.frisch & b ? `<em>+${s.kampf ? LOHN * 5 : LOHN} ${sy("stern")}</em>` : ""}</li>`).join("")
      + (s.kampf && wi ? `<li class="ab-preis"><i class="ab-farbe" style="--f:${welt.farbe}"></i><span>${k & 1 ? `${welt.wort} ist zurück im Regenbogen` : `${welt.wort} für den Regenbogen`}</span></li>` : s.kampf ? `<li class="ab-preis">${sy("geschenk")}<span>${!auto ? "Rutschauto für dein Dorf" : auto.gold ? "Goldenes Rutschauto im Dorf" : "Rutschauto steht im Dorf"}</span></li>` : "");
    $(".ab-wieder").hidden = !weiter; $(".ab-dorf").hidden = !(s.kampf && (auto || wi && k & 1)); $(".ab-los").textContent = weltNeu() ? "Nächste Welt" : weiter ? "Weiter" : nochmal || k & 1 ? "Nochmal" : "Los"; $(".ab-film").hidden = weiter || !((gewaehlt === 0 && filmStand()) || (s.kampf && filmStand() > 1));
    pins.forEach((p, i) => { const z = kerzen(i), frei = offen(i) && !(feier && feier.neu && feier.neu === i); p.className = `ab-pin${frei ? "" : " zu"}${i === gewaehlt ? " da" : ""}${z & 1 ? " fertig" : ""}`; p.setAttribute("aria-label", `${ST[i].name}${frei ? "" : ", noch zu"}`); p.innerHTML = `<b>${i === BOSS ? sy("turm") : frei ? i + 1 : sy("schloss")}</b>`; });
  }
  $(".ab-los").addEventListener("click", () => { if (film || laedt) return; if (weltNeu()) weltWechsel(wi + 1); else losGehts(danach()); }); $(".ab-vor").addEventListener("click", () => weltWechsel(wi - 1)); $(".ab-nach").addEventListener("click", () => weltWechsel(wi + 1)); $(".ab-wieder").addEventListener("click", () => { if (!film && !laedt) losGehts(gewaehlt); }); $(".ab-dorf").addEventListener("click", () => { if (!film) K.dorf(); }); $(".ab-x").addEventListener("click", () => K.zu()); $(".ab-film").addEventListener("click", () => filmAn(gewaehlt === BOSS ? "schluss" : "anfang")); $(".ab-weiter").addEventListener("click", () => film && filmAus());
  function losGehts(i) { zu(); K.blende(1); hell = 1; const s = ST[i]; if (WM && WM.vorher) WM.vorher(s); K.los(s); K.meldung(s.name, s.kampf ? s.tipp || "Weich aus und warte auf den gelben Ball" : s.aufgabe); aufhellen(); }
  function aufhellen() { let t0 = 0, n = 0; const f = () => { if (n++ < 2) { K.blende(1); requestAnimationFrame(f); return; } t0 ||= performance.now(); const w = 1 - (performance.now() - t0) / 450; if (an && fertig()) return; K.blende(max(0, w)); if (w > 0) requestAnimationFrame(f); else hell = 0; }; f(); }
  function werten(erg) {                                  // vor dem Zurückkehren auf die Karte: Kerzen eintragen
    const a = stand(), i = ST.indexOf(erg.strecke), alt = a.k[erg.strecke.id] | 0; erg.frisch = erg.kerzen & ~alt; erg.lohn = zahlVon(erg.frisch) * (erg.strecke.kampf ? LOHN * 5 : LOHN); a.k[erg.strecke.id] = alt | erg.kerzen; konto.sterne += erg.lohn; erg.i = i; if (an) aufraeumen();
  }
  function auf(erg) {
    B.visible = true; ui.hidden = false; if (erg && I) { aufJetzt(erg); return; }
    const i = I ? (weltOffen(wi) ? wi : 0) : merkWelt(); if (WR[i] && I) { weltStellen(i); aufJetzt(null); } else weltAuf(i);   // beim ersten Öffnen immer hinter dem Vorhang, auch Welt 1
  }
  function aufJetzt(erg) {
    neuKamera = true; ergebnis = erg && (erg.gewonnen || erg.grund) ? erg : null; hell = 1; K.blende(1);
    if (erg) { held = wegStelle(erg.i); gewaehlt = erg.gewonnen && !erg.strecke.kampf && erg.frisch & 1 ? erg.i : erg.i; } else { gewaehlt = naechste(); held = wegStelle(gewaehlt); }
    auftritt = 0; inselStand(erg && erg.frisch ? erg : null); zeigen(); naechsteHolen();
    if (erg && erg.gewonnen && erg.strecke.kampf && !(filmStand() > 1)) filmAn("schluss"); else if (!filmStand()) filmAn("anfang");
    else if (erg && erg.gewonnen) { if (erg.frisch) ton.rekord(); else ton.ende(); weiterTakt = .001; } else if (ergebnis) ton.ende();
  }
  // Was die Insel zeigt: erst der Stand von vorher, dann gehen die neuen Kerzen einzeln an, das Fähnchen steigt und die Wolken über der nächsten Station lösen sich auf
  let feier = null, auftritt = 1; const bitsVon = () => ST.map((_, i) => kerzen(i)), offenVon = (b) => ST.map((_, i) => i === 0 || (b[i - 1] & 1) > 0);
  function inselStand(erg) {
    const b = bitsVon(); feier = null; if (!erg) { I.stand(b, offenVon(b), true); return; }
    const alt = [...b], i = erg.i; alt[i] &= ~erg.frisch; I.stand(alt, offenVon(alt), true); if (!erg.strecke.kampf) feier = { t: 0, i, bits: alt, offen: offenVon(alt), rest: BITS.filter((q) => erg.frisch & q), neu: erg.frisch & 1 ? i + 1 : 0, n: 0 };
  }
  function feiern(dt) {
    const f = feier; f.t += dt; if (film) return;
    if (f.rest.length) { if (f.t < 1.15 + f.n * .38) return; const q = f.rest.shift(); f.bits[f.i] |= q; f.n++; I.stand(f.bits, f.offen, false); const o = I.kerze(f.i, BITS.indexOf(q)); o.y += .85; K.F.stoss("stern", o, { farbe: ["#ffd23c", "#fff0a8"], zahl: 7, gross: 1.5 }); K.F.stoss("schein", o, { farbe: "#ffc24a", zahl: 1, gross: 1.6 }); ton.stern(f.n * 2); f.t2 = f.t; if (!f.rest.length) { const [x, z] = ORTE[f.i]; K.F.konfetti({ x, y: 1.4, z }, { zahl: 34, kraft: 1.1 }); K.F.ring({ x, y: .4, z }, { farbe: "#ffe08a", von: .6, bis: 2.6, dauer: .7 }); ton.ring(); } return; }
    if (f.neu && f.neu < ST.length && f.t > f.t2 + .75) { f.offen = offenVon(f.bits); I.stand(f.bits, f.offen, false); const [x, z] = ORTE[f.neu]; K.F.stoss("rauch", { x, y: .9, z }, { farbe: ["#ffffff", "#e6dcff"], zahl: 14, gross: 2.6, weite: 1.6 }); K.F.stoss("glitzer", { x, y: 1.4, z }, { farbe: ["#fff4b0", "#ffffff"], zahl: 18, gross: 1.8, weite: 1.5 }); ton.spur(); const p = pins[f.neu]; p.classList.remove("auf"); void p.offsetWidth; p.classList.add("auf"); f.neu = 0; zeigen(); p.classList.add("auf"); }
    if (!f.neu && f.t > (f.t2 || 0) + 3) feier = null;
  }
  // Neue Welt: nach dem ersten Film jubelt die Figur, Konfetti über den Stationen
  let gruss = 0, bogenNeu = 0; function begruessen(dt) {
    const alt = gruss; gruss += dt; if (alt < .01) { ui.classList.add("gruss"); K.meldung(WELTEN[wi].name, "Neue Welt entdeckt"); ton.rekord(); }
    [.25, .6, .95].forEach((z, i) => { if (alt < z && gruss >= z) { const [x, y] = ORTE[i]; K.F.konfetti({ x, y: 1.6, z: y }, { zahl: 30, kraft: 1.1 }); K.F.ring({ x, y: .4, z: y }, { farbe: WELTEN[wi].farbe, von: .6, bis: 2.8, dauer: .8 }); } }); if (gruss > 3) { gruss = 0; ui.classList.remove("gruss"); }
  }
  // Wischen blättert durch die Welten, die Insel folgt dabei dem Finger ein Stück
  let finger = null, zug = 0, gewischt = -1e9; const aktiv = () => !ui.hidden && !film && !laedt;
  K.rahmen.addEventListener("pointerdown", (o) => { finger = aktiv() && o.isPrimary && o.button === 0 ? { id: o.pointerId, x: o.clientX, y: o.clientY, dx: 0, quer: false } : null; });
  addEventListener("pointermove", (o) => { const f = finger; if (!f || o.pointerId !== f.id) return; f.dx = o.clientX - f.x; if (!f.quer && hypot(f.dx, o.clientY - f.y) > 12) { if (abs(f.dx) > 1.2 * abs(o.clientY - f.y)) f.quer = true; else finger = null; } });
  addEventListener("pointerup", (o) => { const f = finger; finger = null; if (!f || o.pointerId !== f.id || !f.quer) return; gewischt = performance.now(); if (abs(f.dx) > 44 && aktiv()) weltWechsel(wi - sign(f.dx)); });
  addEventListener("pointercancel", () => { finger = null; });
  K.rahmen.addEventListener("click", (o) => { if (performance.now() - gewischt < 250) { gewischt = -1e9; o.stopPropagation(); o.preventDefault(); } }, true);   // ein Wisch über einen Knopf drückt ihn nicht
  addEventListener("keydown", (o) => { if (aktiv() && !o.repeat && (o.key === "ArrowLeft" || o.key === "ArrowRight")) weltWechsel(wi + (o.key === "ArrowLeft" ? -1 : 1)); });
  let weiterTakt = 0;                                     // sind alle Kerzen einer Strecke an, wandert die Figur von selbst zur nächsten
  function zu() { hutSchatten(true); B.visible = false; ui.hidden = true; laedt = 0; ladeNr++; ui.classList.remove("laedt"); if (film) { alleZeigen(); if (film.los && BM && BM.filme[film.art].ende) BM.filme[film.art].ende(); film = null; ui.classList.remove("film"); } for (const g of gaeste) g.gruppe.visible = false; if (buehneAuto) buehneAuto.g.visible = false; weiterTakt = 0; ergebnis = null; gruss = bogenNeu = 0; ui.classList.remove("gruss"); finger = null; hinweis(""); }

  // ---------- Filmszenen ----------
  function filmAn(art) {
    film = { art, t: 0, dauer: BM ? BM.filme[art].dauer : art === "anfang" ? 14.8 : 12, da: new Set() }; ui.classList.add("film"); $(".ab-weiter").hidden = false; neuKamera = true; hell = 1; ergebnis = art === "schluss" ? ergebnis : null; const f = film; f.warte = true; B.visible = false;
    if (gaesteNetze(0)) filmStellen(f); else (async () => { while (film === f && !gaesteNetze(20)) await new Promise((ok) => setTimeout(ok, 8)); if (film === f) filmStellen(f); })();
  }
  function filmStellen(f) {                               // Darsteller aufstellen. f.los: start() lief, also muss auch ende() laufen
    const { art } = f; leute(); f.los = true;
    gaeste.forEach((g) => { g.gruppe.visible = true; }); K.spieler.gruppe.scale.setScalar(1); K.F.leeren(); filmWarten(f); if (BM) { if (BM.filme[art].start) BM.filme[art].start(); return; } buehneAuto.g.visible = true; buehneTorte.visible = false; buehneTorte.rotation.set(0, 0, 0); tischTorte.visible = true;
    buehneAuto.fahrer.gruppe.position.set(0, .1, .18); buehneAuto.fahrer.gruppe.rotation.y = 0; buehneAuto.k.rotation.set(0, 0, 0); buehneAuto.k.position.set(0, 0, 0);
  }
  // Ein Film beginnt erst, wenn alles, was start() aufgestellt hat, übersetzt ist: so lange bleibt das Bild dunkel (höchstens 1,5 s)
  function filmWarten(f) { Promise.resolve().then(() => uebersetzen([B, K.spieler.gruppe], 1500)).catch(() => {}).then(() => { f.warte = false; if (film === f) B.visible = true; }); }
  function filmAus() {
    B.visible = true; const n = film.art === "anfang" ? 1 : 2, erst = filmStand() < n; bogenNeu = n === 2 && erst ? wi : 0; filmMerken(n); if (erst) K.speichern(); alleZeigen(); if (film.los && BM && BM.filme[film.art].ende) BM.filme[film.art].ende(); film = null; ui.classList.remove("film"); $(".ab-weiter").hidden = true; gaeste.forEach((g) => { g.gruppe.visible = false; }); if (buehneAuto) buehneAuto.g.visible = false; buehneTorte.visible = false; tischTorte.visible = true; neuKamera = true; hell = 1; auftritt = 0; const s = K.spieler; haltung(s, "steht", 0); s.gruppe.scale.setScalar(1); inselStand(null); zeigen();
  }
  const einmal = (n, t, f) => { if (film.t >= t && !film.da.has(n)) { film.da.add(n); f(); } };
  const schau = (g, x, z, k = 1) => drehen(g, Math.atan2(g.position.x - x, g.position.z - z), k);
  const kameraAuf = (p, z, u = 1) => { if (u >= 1) { kPos.set(...p); kZiel.set(...z); } else { kPos.lerp(v1.set(...p), u); kZiel.lerp(v1.set(...z), u); } };
  const mix3 = (a, b, u) => a.map((q, i) => q + (b[i] - q) * u);
  const PLATZ = [[-1.5, 14.75], [1.5, 14.75], [1.55, 13.5]];
  // Einstellungen eines Films: [Ende in s, Kamera von, nach, Blick von, nach, Bildwinkel von, nach]. Innerhalb fährt die Kamera weich, dazwischen wird hart geschnitten.
  function einstellung(liste, t) {
    let ab = 0; for (const [bis, a, b, c, d, f0, f1 = f0] of liste) { if (film.t < bis || bis === liste[liste.length - 1][0]) { film.nr = bis; const u = weich((film.t - ab) / (bis - ab)), n = .012; kPos.set(...mix3(a, b, u)); kZiel.set(...mix3(c, d, u)); kPos.x += sin(t * 1.3) * n + sin(t * 2.9) * n * .4; kPos.y += sin(t * 1.7 + 1) * n; film.fov = f0 + (f1 - f0) * u; return; } ab = bis; }
  }
  const staub = (x, y, z, dt, je = 26) => K.F.spur("staub", "rauch", { x, y, z }, dt, je, { farbe: ["#f6deb0", "#fff4dc"], gross: 1.5, weite: .7 });
  function anfang(dt, t) {
    const f = film.t, s = K.spieler, g = s.gruppe, A = buehneAuto, a = A.g, hoch = K.kamera.aspect < .8, w = hoch ? 1 : 0;
    // Gäste klatschen, erschrecken, schauen hinterher
    gaeste.forEach((q, i) => { const [x, z] = PLATZ[i]; q.gruppe.position.set(x, 0, z); q.gruppe.visible = f < 12.15 && !(i === 0 && f > 4.25); if (f < 3.3) { schau(q.gruppe, 0, 13.6); haltung(q, i === 1 ? "jubel" : "klatschen", t + i * .4, .5); } else if (f < 6.3) { schau(q.gruppe, a.position.x, a.position.z, e(dt, 6)); haltung(q, "steht", t + i); } else { schau(q.gruppe, a.position.x, a.position.z, e(dt, 5)); haltung(q, f < 8.4 ? "schreck" : "steht", t + i, teil(f, 6.3 + i * .1, 6.8 + i * .1)); } });
    // Auto: braust von rechts heran, bremst vor dem Tisch, fährt auf dem Weg davon
    a.visible = f > 3.2; if (f < 4.7) { const u = 1 - (1 - teil(f, 3.2, 4.6)) ** 2.1; a.position.set(8 - 6.8 * u, abs(sin(f * 16)) * .1 * (1 - u), 11.8); a.rotation.y = PI / 2; A.rollen(dt * 12 * (1 - u)); if (f > 3.2 && f < 4.6) staub(a.position.x + 1.5, .25, 11.8, dt, 40); }
    else if (f < 7.2) { a.position.set(1.2, 0, 11.8); a.rotation.y = PI / 2; }
    else { const u = (1 - (1 - teil(f, 7.2, 14.8)) ** 2) * .97, k = min(WEG.length - 2, floor(u * (WEG.length - 1))), p = WEG[k], n = WEG[k + 1], fr = u * (WEG.length - 1) - k; v2.set(p.x + (n.x - p.x) * fr, 0, p.z + (n.z - p.z) * fr); v2.y = I.gehen(v2.x, v2.z); if (f < 7.7) a.position.lerp(v2, e(dt, 6)); else a.position.copy(v2); drehen(a, Math.atan2(p.x - n.x, p.z - n.z), e(dt, 7)); A.rollen(dt * 7); v3.set(0, .25, 1.7).applyQuaternion(a.quaternion).add(a.position); staub(v3.x, v3.y, v3.z, dt, f < 9 ? 46 : 18); }
    // Vollbremsung: das Auto taucht vorn ein und federt zurück
    const br = f > 4.3 && f < 5.4 ? sin((f - 4.3) * 13) * Math.exp(-(f - 4.3) * 4.5) : 0; A.k.position.y = abs(sin(t * 13)) * .02; A.k.rotation.set(-br * .16 + (f > 7.2 && f < 7.8 ? .14 * sin(teil(f, 7.2, 7.8) * PI) : 0), 0, f > 7.6 ? sin(t * 9) * .02 : 0); haltung(A.fahrer, "sitz", t);
    if (f > 5 && f < 6.6) { A.fahrer.gruppe.rotation.y = PI / 2 * weich(teil(f, 5, 5.3)) * (1 - weich(teil(f, 6.2, 6.6))); A.fahrer.gruppe.position.y = .1 + .12 * sin(teil(f, 5.1, 6.4) * PI); A.fahrer.arme.forEach((q) => { q.oben.rotation.x = 1.5 + sin(teil(f, 5.1, 6.4) * PI) * .9; }); } else { A.fahrer.gruppe.rotation.y = 0; if (f > 7.2 && f < 9.6) { const q = A.fahrer.arme[1]; q.oben.rotation.set(.2, 0, 2.5 + sin(t * 13) * .3); } }   // winkt frech zurück
    // Torte: vom Tisch im Bogen auf die Ladefläche
    A.torte.visible = f > 6.3; tischTorte.visible = f < 5.4; buehneTorte.visible = f >= 5.4 && f <= 6.3; if (buehneTorte.visible) { const u = weich(teil(f, 5.4, 6.3)); A.torte.getWorldPosition(v2); buehneTorte.position.set(0, .87, 14.2).lerp(v2, u); buehneTorte.position.y += sin(u * PI) * 1.15; buehneTorte.rotation.set(sin(u * PI * 2) * .12, u * 2.4, sin(u * PI * 3) * .1); K.F.spur("beute", "glitzer", buehneTorte.position, dt, 30, { farbe: ["#ffe08a", "#ffffff"], weite: .6, gross: 1.2 }); }
    // eigene Figur: klatscht, erschrickt, stampft auf, läuft los
    if (f < 11) { g.position.set(-.85, 0, 13.05); if (f < 3.3) { schau(g, -.2, 15.5); haltung(s, "klatschen", t); } else if (f < 6.3) { schau(g, a.position.x, a.position.z + .6, e(dt, 7)); haltung(s, "steht", t); } else { schau(g, a.position.x, a.position.z, e(dt, 6)); haltung(s, f < 7.9 ? "schreck" : "steht", t, teil(f, 6.3, 6.8)); if (f > 9.8) { const v = abs(sin((f - 9.8) * 9)); g.position.y = v * .12; } } }
    else { const u = teil(f, 12.1, 14.8); if (f < 12.1) { haltung(s, "jubel", t, .7); } else { g.position.z = 13.05 - 6 * u * (1 + u * .4); g.position.x = -.85 - .5 * u; haltung(s, "lauf", t); schau(g, g.position.x + .15, g.position.z - 1, e(dt, 9)); staub(g.position.x, .1, g.position.z + .3, dt, 10); } }
    einmal("hupe", 2.7, () => ton.anja()); einmal("brems", 4.25, () => { ton.schubs(); K.F.ruck(.45); }); einmal("klau", 5.4, () => ton.ducken()); einmal("schreck", 6.35, () => ton.stolpern()); einmal("weg", 7.2, () => { ton.abflug(); K.F.ruck(.25); }); einmal("mut", 11, () => { ton.booster(); K.F.stoss("strahl", { x: -.85, y: 1.6, z: 13.1 }, { farbe: "#fff0a8", zahl: 9 }); });
    const ax = a.position.x, az = a.position.z;
    einstellung([
      [3.1, [-3.8, 9.5, 28], [-1.2, 2.1, 18.8 + w], [0, 1.2, 8], [-.1, 1.15, 14], 50, 46],            // Totale: Insel, dann zum Tisch
      [4.25, [-2.7, .6, 10.7], [-3.1, .7, 10.6], [max(ax, 0), .9, 11.7], [max(ax, 0), .9, 11.7], 54, 50],   // Auto kommt auf die Kamera zu
      [5, [-.6, 2.1, 18.4 + w], [-.5, 2, 18.1 + w], [.3, 1.05, 13], [.3, 1.05, 13], 48],                 // alle zusammen
      [6.35, [-2.5, 2.3, 15.9 + w * .5], [-2.2, 2.2, 15.5 + w * .5], [.75, 1.45, 12.2], [.8, 1.5, 12.2], 44, 39],                // Nah: Anja greift zu
      [7.25, [-1.5, 1.5, 9.5], [-1.4, 1.5, 10.1], [-.85, 1.4, 13.05], [-.85, 1.55, 13.05], 46, 38],          // Nah: Schreck
      [9.1, [2.9, .55, 13.1], [2.6, .8, 13.3], [ax, .85, az], [ax, .85, az], 52, 44],                        // flach über den Boden hinterher
      [11, [-1.2, 2.2, 16.8 + w], [-.9, 4.6, 17.2 + w], [ax * .6, 1, max(2, az)], [ax * .7, .4, max(-1, az)], 50],       // Kran über die Schulter
      [12.15, [-2.1, .5, 8.9], [-1.7, .7, 9.7], [-.85, 1.3, 13.05], [-.85, 1.5, 13.05], 46, 40],           // Held von unten
      [14.8, [-.5, 2, 16.6 + w], hoch ? [0, KAM.y * .8, KAM.z + KAM.d * .85] : [0, 17, 24], [g.position.x, 1, g.position.z], [0, 0, 2], 50, 46],   // los, und der Weg liegt vor ihr
    ], t);
  }
  function feuerwerk(dt, je) { if ((film.funke = (film.funke || 0) - dt) > 0) return; film.funke = je; const x = (Math.random() - .5) * 7, y = 4.4 + Math.random() * 2.4, f = BUNT[floor(Math.random() * 5)]; K.F.stoss("strahl", { x, y, z: 9.5 }, { farbe: [f, "#ffffff"], zahl: 10, kraft: 1.6, gross: 1.3 }); K.F.stoss("stern", { x, y, z: 9.5 }, { farbe: [f, "#fff4c0"], zahl: 14, kraft: 1.7, gross: 1.5 }); K.F.konfetti({ x: x * .5, y: 3.2, z: 13 }, { zahl: 12, kraft: .8 }); }
  function schluss(dt, t) {
    const f = film.t, s = K.spieler, g = s.gruppe, A = buehneAuto, a = A.g, w = K.kamera.aspect < .8 ? 1 : 0, F = A.fahrer.gruppe, [bx, bz] = BAD;
    if (f < 5.4) {                                        // am Planschbecken
      const u = teil(f, 0, 1.25), zx = bx - 2.7, zz = bz + 3.1; gaeste.forEach((q) => { q.gruppe.visible = false; }); tischTorte.visible = false; a.visible = true;
      a.position.set(bx - .2, 0, bz + 7.6 - 4.6 * (1 - (1 - u) ** 1.6)); a.rotation.y = 0; A.k.rotation.y = sin(u * PI * 2) * .5 * (1 - u); A.k.rotation.x = u >= 1 ? -.24 * sin(min(1, (f - 1.25) / .6) * PI) : 0; A.rollen(dt * 5 * (1 - u)); if (u < 1) staub(a.position.x, .2, a.position.z + 1.4, dt, 44);
      const flug = teil(f, 1.25, 2.15); if (f < 1.25) { haltung(A.fahrer, "sitz", t); F.position.set(0, .1, .18); F.rotation.set(0, 0, 0); } else { haltung(A.fahrer, flug < 1 ? "fliegt" : "sitz", t); F.position.set(.2 * flug, .1 + sin(flug * PI) * 1.9 + .02 * flug + (flug < 1 ? 0 : sin(t * 3) * .03), .18 - 3.05 * flug); F.rotation.set(flug < 1 ? sin(flug * PI) * .5 : 0, flug * PI, 0); if (flug >= 1) A.fahrer.arme.forEach((x, i) => { x.oben.rotation.set(sin(t * 6 + i) * .2, 0, (i ? 1 : -1) * 1); }); }
      A.torte.visible = f < 1.25; buehneTorte.visible = f >= 1.25;
      if (f >= 1.25) { const q = teil(f, 1.25, 3.5); buehneTorte.position.set(a.position.x + (zx - a.position.x) * q, 1 + (q < 1 ? 4 * 2.6 * q * (1 - q) : 0) + .92 * q, a.position.z + 1.1 + (zz - .25 - a.position.z - 1.1) * q); buehneTorte.rotation.set(0, q * 7, sin(q * PI) * .25); if (q < 1) K.F.spur("torte", "glitzer", buehneTorte.position, dt, 34, { farbe: ["#ffe08a", "#ffffff"], weite: .6, gross: 1.4 }); }
      const lauf = teil(f, .7, 2.9); g.visible = true; g.position.set(zx - .3 * (1 - lauf), 0, zz + 5 * (1 - lauf)); if (lauf < 1) { haltung(s, "lauf", t); g.rotation.y = 0; if (lauf > .55) s.arme && s.arme.forEach((x) => { x.oben.rotation.set(2.4, 0, 0); }); } else { drehen(g, PI * .92, e(dt, 7)); haltung(s, "hebt", t); const q = f - 3.5; if (q > 0) s.koerper.position.y = -.14 * Math.exp(-q * 5) * cos(q * 12); }
      einmal("rutsch", .1, () => ton.schubs()); einmal("hui", 1.25, () => { ton.sprung(); K.F.ruck(.35); });
      einmal("platsch", 2.12, () => { ton.knall(); K.F.ruck(.6); const o = { x: bx, y: .8, z: bz + .1 }; K.F.stoss("tropfen", o, { farbe: ["#ffffff", "#a8ecff", "#5fc4f4"], zahl: 40, kraft: 1.9, gross: 1.8, weite: .7 }); K.F.stoss("rauch", o, { farbe: "#e8faff", zahl: 4, gross: 1, weite: .9 }); K.F.ring({ x: bx, y: .6, z: bz }, { farbe: "#ffffff", von: .4, bis: 1.8, dauer: .7 }); });
      einmal("fang", 3.5, () => { ton.rekord(); K.F.ruck(.2); K.F.stoss("strahl", { x: zx, y: 2.4, z: zz - .4 }, { farbe: ["#fff0a8", "#ffffff"], zahl: 12, kraft: 1.4 }); K.F.stoss("stern", { x: zx, y: 2.6, z: zz - .6 }, { farbe: BUNT, zahl: 22, kraft: 1.4, gross: 1.3 }); });
      const fz = a.position.z + F.position.z, ty = 1.1 + 1.6 * sin(flug * PI), kt = buehneTorte.position.y;
      einstellung([
        [1.25, [bx - 2.9, .75, bz + 1.2], [bx - 2.6, .85, bz + 1.5], [bx - .3, .95, a.position.z - .4], [bx - .3, 1, a.position.z - .4], 56, 50],   // vom Beckenrand: das Auto rutscht heran
        [2.12, [bx + 4.7, 1.3, bz + 3.4], [bx + 4.4, 1.5, bz + 2.4], [bx - .1, ty, fz], [bx - .1, ty, fz], 48 + 6 * w],           // von der Seite mitgeschwenkt
        [3, [bx - 2.6, 1.9, bz + 4.1], [bx - 2.4, 1.75, bz + 3.7], [bx, 1, bz + .2], [bx, 1.05, bz + .2], 46, 41],            // Platsch
        [5.4, [zx - 1.1, .8, zz + 3.5 + w * .4], [zx - .8, 1.15, zz + 3.7 + w * .4], [zx, max(1.6, kt - .3), zz], [zx, 1.75, zz], 50, 46],   // gefangen
      ], t);
    } else {                                              // das Fest
      a.visible = true; if (!film.da.has("fest")) { film.da.add("fest"); film.nr = 99; hell = 1; ton.rekord(); a.position.set(-5.2, 0, 13.4); a.rotation.y = -.6; A.k.rotation.set(0, 0, 0); A.torte.visible = false; buehneTorte.visible = false; tischTorte.visible = true; F.position.set(0, 0, 0); F.rotation.set(0, 0, 0); s.koerper.position.y = 0; } A.rollen(0);
      gaeste.forEach((q, i) => { const [x, z] = PLATZ[i]; q.gruppe.visible = true; q.gruppe.position.set(i === 2 ? 2.7 : x, 0, i === 2 ? 14.3 : 12.75); schau(q.gruppe, x * .7, 20); haltung(q, "jubel", t + i * .5, .8); });
      a.updateMatrixWorld(); v2.set(-.72, 0, 12.6); a.worldToLocal(v2); F.position.copy(v2); F.rotation.y = PI - a.rotation.y; haltung(A.fahrer, "klatschen", t); g.position.set(.62, 0, 12.6); g.rotation.y = PI; haltung(s, "jubel", t);
      feuerwerk(dt, .42); K.F.spur("kerzen", "funke", { x: 0, y: 2.05, z: 14.2 }, dt, 9, { farbe: "#ffe08a", weite: .25, richtung: { x: 0, y: .8, z: 0 } });
      const v = f - 5.4; if (v < 3) { const q = weich(v / 3); kPos.set(...mix3([1.5, 1.6, 18.6 + w], [-.4, 1.9, 18.9 + w], q)); kZiel.set(...mix3([.2, 1.4, 13.6], [0, 1.4, 13.4], q)); film.fov = 50 - 3 * q; } else { const q = weich((v - 3) / 3.6); kPos.set(...mix3([-.4, 1.9, 18.9 + w], [0, 11, 33], q)); kZiel.set(...mix3([0, 1.4, 13.4], [0, 1.5, 8], q)); film.fov = 47; }
    }
  }

  // Im Film zeichnen nur Darsteller, die in der Einstellung zu sehen sind. Der Rand ist großzügig, damit Schatten nicht aufspringen.
  const sicht = new T.Frustum(), sichtM = new T.Matrix4(), huelle = new T.Sphere(); let versteckt = [];
  // Am Handy je Einstellung sparen, nur beim Schnitt umschalten: hintere Inselstreifen grob, Gäste mit weniger Fell
  const hutSchatten = (ja) => { if (handy) K.spieler.gruppe.traverse((m) => { if (!m.isMesh || m.isSkinnedMesh) return; if (!ja && m.castShadow) { m.userData.wirft = true; m.castShadow = false; } else if (ja && m.userData.wirft) { m.userData.wirft = false; m.castShadow = true; } }); };   // im Film werfen nur die Figuren selbst Schatten, nicht Hut und Rucksack
  let schnittNr = -1; function sparsam(kam) {
    const nr = film ? film.nr || 0 : -1; if (nr === schnittNr) return; schnittNr = nr; hutSchatten(!film); const c = new T.Vector3();
    const [, oz] = licht.ort; for (const m of I.streifen) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); m.castShadow = !film || !handy || oz + 6 > m.userData.von && oz - 6 < m.userData.bis; m.userData.fern = !!film && handy && c.copy(m.geometry.boundingSphere.center).distanceTo(kam.position) > 16.5; }
    for (const q of [...gaeste, ...(wi || !buehneAuto ? [] : [buehneAuto.fahrer]), K.spieler]) q.gruppe.traverse((m) => { if (!m.isSkinnedMesh || m.userData.film || !handy) return; m.userData.film = true; const vor = m.onBeforeRender, nach = m.onAfterRender; m.onBeforeRender = (a, b, k, ...x) => { vor.call(m, a, b, k, ...x); const U = m.geometry.userData, r = m.geometry.drawRange; if (film && U.halb && r.start === 0) { const d = c.setFromMatrixPosition(m.matrixWorld).distanceTo(k.position); if (U.duenn && d > (q === K.spieler ? 9 : 6.5)) m.geometry.setDrawRange(U.duenn[0], U.duenn[1]); else m.geometry.setDrawRange(0, Math.min(r.count, d > 3.3 ? U.haut : U.halb)); } }; m.onAfterRender = (...x) => nach.apply(m, x); });
  }
  function alleZeigen() { for (const m of versteckt) m.visible = true; versteckt = []; }
  function nurImBild(kam) {
    alleZeigen(); if (!film) return; sicht.setFromProjectionMatrix(sichtM.multiplyMatrices(kam.projectionMatrix, sichtM.copy(kam.matrixWorld).invert()));
    for (const [o, r, h] of [[K.spieler.gruppe, 1.05, 1], ...gaeste.map((q) => [q.gruppe, 1, .9]), ...(BM ? BM.darsteller ? BM.darsteller() : [] : [[buehneAuto.fahrer.gruppe, 1.3, 1], [buehneAuto.g, 2.1, .7], [tischTorte, .9, .5], [buehneTorte, .9, .5]])]) {
      if (!o || !o.visible) continue; o.updateWorldMatrix(true, false); huelle.center.setFromMatrixPosition(o.matrixWorld); huelle.center.y += h; huelle.radius = r; if (sicht.intersectsSphere(huelle)) continue;
      const fahrer = wi || !buehneAuto ? null : buehneAuto.fahrer.gruppe; (function rein(k) { if (o !== fahrer && k === fahrer) return; if (k.isMesh && k.visible) { versteckt.push(k); k.visible = false; return; } k.children.forEach(rein); })(o);
    }
  }
  // ---------- Bild der Bühne ----------
  // Alle sechs Schilder müssen zwischen Kopf und Tafel passen: wird es eng (kleines Handy, Rand oben, hohe Tafel), rückt die Kamera den Ausschnitt zurecht. Über dem obersten Schild bleibt Platz für die Figur
  let messen = true, passFuer = "", tafelOben = 1e9; const blick = { fov: KAM.fov, vy: .175, zf: KAM.fov, zv: .175 }, probe = new T.PerspectiveCamera();
  function einpassen(b, h, dt) {
    const fuer = b + "x" + h + "/" + wi; if (messen || fuer !== passFuer) {
      if (fuer !== passFuer) { passFuer = fuer; tafelOben = 1e9; } messen = false; const kopf = $(".ab-kopf"), tafel = $(".ab-karte"); tafelOben = min(tafelOben, tafel.offsetTop + $(".ab-name").offsetTop);
      const klein = h < 620, vy = klein ? .225 : .175, oben = kopf.offsetTop + kopf.offsetHeight + 56, unten = tafelOben - (klein ? 32 : 38);
      probe.fov = KAM.fov; probe.aspect = b / h; probe.updateProjectionMatrix(); probe.position.set(0, KAM.y, KAM.z + KAM.d); probe.lookAt(0, 0, KAM.z); probe.updateMatrixWorld();
      const y = ORTE.map((o) => v1.set(o[0], .2, o[1] + 1.05).project(probe).y), yo = max(...y), yu = min(...y), s = max(.64, min(1, (unten - oben) / (h * .5 * (yo - yu))));
      blick.zf = 2 * Math.atan(Math.tan(KAM.fov * PI / 360) / s) * 180 / PI; blick.zv = min(.5 - .5 * yo * s - oben / h, max(.5 - .5 * yu * s - unten / h, vy));
    }
    const u = neuKamera ? 1 : e(dt, 6); blick.fov += (blick.zf - blick.fov) * u; blick.vy += (blick.zv - blick.vy) * u;
  }
  function bild(dt, t, kam) {
    if (!I || laedt && (laedt += dt / .16) > 1) { K.spieler.gruppe.visible = false; K.blende(1); return; } if (film && film.warte) { K.spieler.gruppe.visible = false; K.blende(1); return; } K.spieler.gruppe.visible = true;
    const s = K.spieler, g = s.gruppe, hoch = kam.aspect < .8, b = K.huelle.clientWidth || 1, h = K.huelle.clientHeight || 1; let fov = 46, vx = 0, vy = 0;
    if (laedt) K.blende(laedt); else if (hell > 0) { hell = max(0, hell - dt / .45); K.blende(hell); }
    if (film) {
      film.t += min(dt, .05); if (BM) BM.filme[film.art].bild(film.t, dt, t, hoch); else (film.art === "anfang" ? anfang : schluss)(dt, t); fov = (film.fov || 46) * (hoch ? 1 : .8); const ort = film.licht || !BM && film.art === "schluss" && film.t < 5.4 ? [BAD[0] - 1, BAD[1] + 3] : [kZiel.x, kZiel.z]; licht.weit = 9; licht.ort = ort;
      if (film.t > film.dauer - .4) K.blende(min(1, (film.t - film.dauer + .4) / .4)); if (film.t >= film.dauer) filmAus();
    } else {
      if (!laedt && hell <= 0 && auftritt >= 1) gaesteNetze(6);
      // Die Figur hüpft in drei Sätzen von Station zu Station
      const ziel = wegStelle(gewaehlt), d = ziel - held, geht = abs(d) > .01, SATZ = 7.6; if (geht) held += sign(d) * min(abs(d), dt * 19); const k = max(0, min(WEG.length - 2, floor(held))), p = WEG[k], n = WEG[k + 1], fr = held - k, x = p.x + (n.x - p.x) * fr, z = p.z + (n.z - p.z) * fr;
      const rest = abs(ziel - held) / SATZ, u = geht ? 1 - (rest % 1) : 1, boden = ORTE.some((o) => hypot(o[0] - x, o[1] - z) < .8) ? .35 : I.gehen(x, z), satz = Math.ceil(rest); basis += (boden - basis) * e(dt, 16); g.position.set(x, basis + (geht ? 4 * .85 * u * (1 - u) : 0), z);
      if (satz !== letzterSatz) { if (letzterSatz >= 0 && satz < letzterSatz) { feder.v -= 4.6; ton.schritt(.9); K.F.stoss("rauch", { x, y: basis + .1, z }, { farbe: "#fff0d8", zahl: 5, gross: .9 }); } letzterSatz = satz; } feder.schritt(dt); const q = feder.x + (geht ? .07 * sin(u * PI) : 0); g.scale.set(1.3 * (1 - q * .5), 1.3 * (1 + q), 1.3 * (1 - q * .5));
      if (geht) { const v = d > 0 ? 1 : -1; drehen(g, Math.atan2((p.x - n.x) * v, (p.z - n.z) * v), e(dt, 10)); haltung(s, "hoppt", t, sin(u * PI)); } else { drehen(g, PI + .25 * sin(t * .5), e(dt, 6)); const w = t % 7; haltung(s, feier || gruss || ergebnis && ergebnis.gewonnen ? "jubel" : w < 1.7 ? "winkt" : "steht", t, .8); }
      if (weiterTakt && (weiterTakt += dt) > 4.2) { weiterTakt = 0; const i = naechste(); if (ergebnis && ergebnis.frisch & 1 && zahlVon(kerzen(gewaehlt)) === 3 && i !== gewaehlt) { gewaehlt = i; ergebnis = null; zeigen(); ton.spur(); } }
      auftritt = min(1, auftritt + dt / 1.5); const a = 1 - (1 - auftritt) ** 3, nah = .62 + .38 * a, mx = ORTE[gewaehlt][0] * .1; blickX += (mx - blickX) * e(dt, 2.5);   // beim Öffnen fährt die Kamera von der Figur zurück
      licht.weit = 17; licht.ort = [0, -1]; if (hoch) { einpassen(b, h, dt); fov = blick.fov; kZiel.set(blickX, 0, KAM.z); kPos.set(blickX * 2 + sin(t * .17) * .7, KAM.y, KAM.z + KAM.d); vy = blick.vy; } else { fov = 38; kPos.set(blickX + sin(t * .17) * .7, 22, 26); kZiel.set(blickX, 0, -1.6); vx = .2; }
      zug += ((finger && finger.quer ? max(-.5, min(.5, finger.dx / b)) * (weltOffen(wi - sign(finger.dx)) ? 9 : 3) : 0) - zug) * e(dt, 14); kPos.x -= zug; kZiel.x -= zug; if (gruss && !laedt && hell <= 0) begruessen(min(dt, .05));
      if (a < 1) { v1.set(x, .6, z + 1); kZiel.lerp(v1, (1 - a) * .8); kPos.sub(kZiel).multiplyScalar(nah).add(kZiel); }
    }
    if (gebaut) { I.schritt(dt, t, !!film); if (feier) feiern(dt); himmel.visible = !!film; if (!wi) { festplatz.visible = !!film; if (!film) tischTorte.visible = false; } }
    if (film) g.scale.setScalar(1);
    kam.position.copy(kPos); kam.fov = fov; if (vx || vy) kam.setViewOffset(b, h, vx * b, vy * h, b, h); else if (kam.view && kam.view.enabled) kam.clearViewOffset(); kam.updateProjectionMatrix(); kam.lookAt(kZiel); kam.updateMatrixWorld(); neuKamera = false; sparsam(kam); for (const q of gaeste) if (q.fleck) { q.fleck.visible = !!film && q.gruppe.visible; q.fleck.position.set(q.gruppe.position.x, .03, q.gruppe.position.z); } if (film) nurImBild(kam); else if (versteckt.length) alleZeigen();
    if (!film) pins.forEach((p, i) => { v1.set(ORTE[i][0], .2, ORTE[i][1] + 1.05).project(kam); p.style.transform = `translate(${((v1.x * .5 + .5) * b).toFixed(1)}px, ${((.5 - v1.y * .5) * h).toFixed(1)}px) translate(-50%, -30%)`; });
  }

  // ---------- Werkzeugkasten für die Welten 2 bis 8 (beschrieben in studio/ab-AUFTRAG.md) ----------
  const stueckForm = {}; function regenstueck(nr = 2) {   // ein Stück Regenbogen in der Farbe der Welt: 1 m breit, Mitte im Ursprung, leuchtet leicht
    const f = WELTEN[nr - 1].farbe, g = stueckForm[nr] ||= (() => {
      const P = [], N = [], C = [], A = [], I = [], n = 22, q = [[-.5, -.14], [-.42, -.2], [.42, -.2], [.5, -.14], [.5, .14], [.42, .2], [-.42, .2], [-.5, .14]], rein = new T.Color(f), hell = rein.clone().lerp(new T.Color("#ffffff"), .28), dunkel = rein.clone().lerp(new T.Color("#4a1f6c"), .2), c = new T.Color();
      for (let i = 0; i <= n; i++) { const u = i / n, w = (u - .5) * 2.15, br = .3 * (.72 + .28 * Math.sin(u * Math.PI)), R = .52; q.forEach(([a, b], j) => { const r = R + a * br, nx = abs(a) > .45 ? Math.sign(a) : 0, nz = abs(b) > .17 ? Math.sign(b) : 0, l = Math.hypot(nx, nz) || 1; P.push(Math.sin(w) * r, Math.cos(w) * r - R * .78, b * .34); N.push(Math.sin(w) * nx / l, Math.cos(w) * nx / l, nz / l); c.copy(rein).lerp(a > 0 ? hell : dunkel, abs(a) * 1.5); C.push(c.r, c.g, c.b); A.push(.3, .1, 0, -1); if (i) { const k = i * 8 + j, l2 = i * 8 + (j + 1) % 8; I.push(k - 8, l2 - 8, k, l2 - 8, l2, k); } }); }
      for (const s of [0, n * 8]) for (let j = 1; j < 7; j++) s ? I.push(s, s + j, s + j + 1) : I.push(s, s + j + 1, s + j);
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); g.setAttribute("art", new T.Float32BufferAttribute(A, 4)); g.setIndex(I); g.userData.geteilt = true; return g; })();
    return new T.Mesh(g, W.dingFarbe);
  }
  const MARKEN = { rot: [RING_ROT, FL_ROT], blau: [RING_BLAU, FL_BLAU], gold: [RING_GOLD, null] };
  const X = {
    K, T, W, LK, S, SO, M, Bau, SPUR, H, handy, ton, Z, G, BUNT, gut: sammelgut === "Sterne" ? "Sternen" : sammelgut, V, e, weich, teil, mix3, MO, MW: null, bauBoss: null, gruppe: L, buehne: B, gaeste, kPos, kZiel, kette, wimpelForm, form, haltung, drehen, wo, ortVon, landeplatz, tropfen: null,
    get an() { return an; }, get film() { return film; }, get insel() { return I; }, get dinge() { return dinge; }, get herden() { return herden; }, get fertig() { return fertig(); }, get held() { return K.spieler; }, get scheitel() { return scheitel(); },
    abschnitt: (nr = S.idx) => K.abschnitte.find((a) => a.nr === nr), spur: () => max(-1, min(1, Math.round(S.x / SPUR))),
    marke(art) { const [a, b] = MARKEN[art], m = marke(a, b || a); if (!b) m.children[1].visible = false; return m; },
    ding(d) { dinge.push({ art: "gut", ...d }); return dinge[dinge.length - 1]; }, flug(f) { f.t = 0; f.von ||= f.m.position.clone(); f.dauer ||= .6; f.hoch ??= 1.5; fluege.push(f); return f; },
    folgt(mesh) { einreihen(mesh); herden.push({ m: mesh, da: 0 }); Z.wert = herden.length; }, warnstreifen: streifenLegen, regenstueck,
    sperre(o, spuren, { art = "block", hoehe = 0, tiefe = .55, typ = "kloetze", mesh = null, grund = "" } = {}) { const h = { grund, nr: o.ab.nr, ab: o.ab, s: o.s, typ, art, hoehe, tiefe, spuren, mesh, bew: null, getroffen: false }; K.hindernisse.push(h); return h; },
    vorn(g, abst, quer, dt, hoch = 0) { const o = wo(abst, quer); if (!o.ab) return null; ortVon(o, hoch, v1); const yaw = K.wegYaw(o.ab, o.s); if (g.userData.neu !== an) { g.userData.neu = an; g.position.copy(v1); g.rotation.y = yaw; } else { g.position.lerp(v1, e(dt, 11)); drehen(g, yaw, e(dt, 6)); } return o; },
    fehler() { Z.fehler++; }, sieg(titel, unter = "") { if (G.sieg) return; G.sieg = .001; K.schutz(20); K.jubel(1.5); ton.rekord(); K.meldung(titel, unter, "ziel"); },
    einstellung, einmal, schau, staub, feuerwerk, schnitt() { hell = 1; film.nr = (film.nr || 0) + 100; }, blitz(s = 1) { hell = s; },
  };

  return { STRECKEN, WELTEN, get wi() { return wi; }, get ST() { return ST; }, get lied() { return musik(); }, get stimmung() { return WR[wi].PLAN && WR[wi].PLAN.stimmung; }, weltWechsel, X, hilfe: () => WM && WM.hilfe ? WM.hilfe() : null, beginnen, verteilen, schritt, laufBild, absturz, gestolpert, anzeige, fertig, werten, auf, zu, zeigen, standNeu() { zeigen(); if (I && !film && !feier && !laedt) inselStand(null); }, bild, licht, stand: () => ({ Z, G, gewaehlt, film, dinge, an, fertigZeit, B, L, I, KAM, licht }) };
}

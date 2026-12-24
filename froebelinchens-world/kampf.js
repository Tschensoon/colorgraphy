// Fröbelinchens World – Kampfregeln: Held, Gefährten, Gegner, Bodenfelder, Erfahrung (ohne three.js, läuft in Node).
// Rechnet in festen Schritten von 1/60 s. Nach schritt() stehen in x, z, w Zwischenstände zum Zeichnen;
// wer eine Figur von außen versetzt, schreibt einfach x und z (oder nimmt setze()), das wird beim nächsten Schritt übernommen.
import { bus } from "./bus.js";
import { gehe, begehbar, schiebe, weg, zufall, klemme } from "./karte.js";
import * as W from "./werte.js";
const { HELDEN, FAEHIGKEITEN, TALENTE, TALENTSTUFEN, GEGNER, ANGRIFFE } = W;
const { hypot, sin, cos, atan2, min, max, abs, PI, floor } = Math;
export const H = 1 / 60;
// Bosse haben mehr Leine (stelle): sie rennen selbst weite Strecken und standen sonst kurz vor dem Ende wieder mit vollem Leben da
const SCHEU = 3, FLUCHT = 4, FLUCHTWEG = 18;                                       // wer wegrennt, weckt nur noch auf 3 m; nach 4 s und 18 m lassen Verfolger ab
const FERN = 55, AN = 60, AB = 75, DREH = 600 * PI / 180, STEHT = 3.6;
export const lebt = (w) => w.zustand !== "tot" && w.zustand !== "weg" && w.zustand !== "bunt";
export const feindlich = (w) => w.seite === "grau" && lebt(w) && w.zustand !== "zurueck";
export const aktiv = (w) => w.seite === "grau" && (w.zustand === "jagt" || w.zustand === "kaempft");
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
const blick = (dx, dz) => atan2(-dx, -dz);                                       // Winkel, bei dem eine Figur nach (dx, dz) schaut
const winkel = (a) => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; };

// Freie Strecke zwischen zwei Punkten?
export function frei(ax, az, bx, bz, r = .45) {
  const l = hypot(bx - ax, bz - az), n = max(1, Math.ceil(l / .6)), p = { x: 0, z: 0 }, m = Math.ceil(l / .25);
  for (let i = 1; i <= m; i++) if (!begehbar(ax + (bx - ax) * i / m, az + (bz - az) * i / m)) return false;   // fein, sonst fällt der Spalt neben dem Steg durch
  for (let i = 1; i <= n; i++) { const x = p.x = ax + (bx - ax) * i / n, z = p.z = az + (bz - az) * i / n; if (!begehbar(x, z)) return false; if (schiebe(p, r) && hypot(p.x - x, p.z - z) > .08) return false; }
  return true;
}
// Weg mit wenigen Knicken; null, wenn es keinen gibt
export function strecke(ax, az, bx, bz) {
  if (hypot(bx - ax, bz - az) < 45 && frei(ax, az, bx, bz)) return [[bx, bz]];
  const w = weg(ax, az, bx, bz, 40000); if (!w) return null; if (!w.length) return [[bx, bz]];
  const aus = []; let x = ax, z = az, i = 0;
  while (i < w.length) { let j = min(w.length - 1, i + 12); while (j > i && !frei(x, z, w[j][0], w[j][1])) j--; aus.push(w[j]); [x, z] = w[j]; i = j + 1; }
  return aus;
}
// Nächster freier Stehplatz bei (x, z); um = Mitte, an der man sich notfalls orientiert
export function platz(x, z, um = { x, z }) {
  const p = { x, z }, gut = () => { if (!begehbar(p.x, p.z)) return false; schiebe(p, .5); return begehbar(p.x, p.z); }; if (gut()) return p;
  for (let r = 1.5; r < 9; r += .75) for (let i = 0; i < 16; i++) { p.x = um.x + sin(i * PI / 8) * r; p.z = um.z + cos(i * PI / 8) * r; if (gut()) return p; } return { x: um.x, z: um.z };
}
// Steht ein Punkt in einem Bodenfeld?
export function imFeld(f, x, z, r = 0) {
  if (f.sicher) for (const s of f.sicher) if (hypot(x - s.x, z - s.z) < s.r) return false;
  const dx = x - f.x, dz = z - f.z, d = hypot(dx, dz);
  if (f.form === "kreis" || f.form === "ring") return d < f.r + r;
  const vx = -sin(f.w), vz = -cos(f.w), v = dx * vx + dz * vz, q = dx * vz - dz * vx;
  if (f.form === "linie") return v > -r && v < f.l + r && abs(q) < f.b + r;
  return d < .6 + r || (d < f.r + r && abs(atan2(q, v)) < f.b + r / max(d, .5));
}

let kennung = 1;
export class Kampf {
  // umfeld: alles, was der Kampf von außen wissen muss, jede Angabe darf fehlen:
  // werte() talente() belegt() da(wesen) funkelt(x,z) gebraucht(art) quelle(x,z) besiegt(wesen)
  constructor({ held = "giraffe", stufe = 1, ep = 0, leben, x = 0, z = 86, saat = 20261224, umfeld = {} } = {}) {
    this.wesen = []; this.felder = []; this.ziel = null; this.imKampf = false; this.eingabe = { x: 0, z: 0 }; this.zeit = 0; this.rest = 0; this.ep = ep;
    this.umfeld = umfeld; this.zufall = zufall(saat); this.spaeter = []; this.puffer = null; this.warte = null; this.lauf = null; this.anlauf = false; this.ruheT = 9; this.stillT = 0;
    this.held = this.#neu(held, "held", x, z, stufe); this.wesen.push(this.held); this.werteNeu(); this.held.leben = leben > 0 ? min(leben, this.held.max) : this.held.max;
  }
  saat(n) { this.zufall = zufall(n); }
  #neu(art, seite, x, z, stufe) {
    const g = GEGNER[art], h = HELDEN[art];
    return { id: kennung++, art, name: (g || h).name, seite, x, z, w: PI, tempoIst: 0, stufe, leben: 1, max: 1, zustand: "ruhe", t: 0, tat: null, ziel: null, r: g ? g.r : .42, hoehe: g ? g.hoehe : 2, boss: !!g?.boss, selten: !!g?.selten,
      betaeubt: 0, fest: 0, zaeh: 0, schild: false, bunt: seite === "grau" ? 0 : 1, heim: { x, z }, phase: 1, vx: 0, vz: 0, tx: x, tz: z, tw: PI, px: x, pz: z, pw: PI, ax: x, az: z, aw: PI,
      takt: .4, abk: {}, wut: new Map(), haltung: { panzer: 0, fels: 0, recht: 0 }, schutz: 0, schutzT: 0, kraft: 1, sperre: 0, dran: false, denk: 0, jagdT: 0, route: null, routeT: 0, reitet: null };
  }

  // ---------- Werte ----------
  werteNeu() {
    const h = this.held, s = this.umfeld.werte?.() || {}, k = (v, m) => klemme(v || 0, 0, m), teil = h.leben / h.max;
    this.zusatz = { leben: k(s.leben, .25), schaden: k(s.schaden, .4), heil: k(s.heil, .25), tempo: k(s.tempo, .3), krit: k(s.krit, .2), schutz: k(s.schutz, .3) };
    h.max = Math.round(W.heldLeben(h.stufe) * HELDEN[h.art].leben * (1 + this.zusatz.leben)); h.leben = h.zustand === "tot" ? 0 : max(1, Math.round(teil * h.max));
    for (const f of this.gefaehrten()) { const t = f.leben / f.max; f.stufe = h.stufe; f.max = Math.round(W.heldLeben(f.stufe) * HELDEN[f.art].leben); f.leben = t * f.max; }
  }
  schlagwert(w) { return w.seite === "grau" ? W.gegnerSchlag(w.stufe) * GEGNER[w.art].schlag * w.kraft : W.heldSchlag(w.stufe) * HELDEN[w.art].schaden * w.kraft * (w === this.held ? 1 + this.zusatz.schaden : 1); }
  hat(w, id) { if (w !== this.held) return false; const t = this.umfeld.talente?.() || {}; for (const s of TALENTSTUFEN) if (w.stufe >= s && t[s] !== undefined && t[s] !== null && TALENTE[w.art][s][t[s]]?.id === id) return true; return false; }
  // Wert eines Talents aus den Daten (haken in werte2.js), 0 = nicht gewählt
  #haken(w, faehigkeit, k) { if (w !== this.held || w.stufe < 13) return 0; const t = this.umfeld.talente?.() || {}; for (const s of TALENTSTUFEN) { if (s < 13 || w.stufe < s) continue; const T = TALENTE[w.art][s][t[s]]; if (T?.faehigkeit === faehigkeit && T.haken?.[k]) return T.haken[k]; } return 0; }
  // Die vier am Daumenbogen: beim Helden so, wie er sie belegt hat
  vier(w = this.held) { const alle = HELDEN[w.art].faehigkeiten, b = w === this.held && w.stufe >= 15 && this.umfeld.belegt?.(); return Array.isArray(b) && b.length === 4 && new Set(b).size === 4 && b.every((id) => FAEHIGKEITEN[id]?.held === w.art) ? b : alle; }
  bekannt(w = this.held) { return this.vier(w).filter((id) => w.stufe >= FAEHIGKEITEN[id].ab); }
  dauerAbk(w, id) { return id === "bogen" && this.hat(w, "schauer") ? 11 : FAEHIGKEITEN[id].abkling + this.#haken(w, id, "abkling"); }
  abkling(id) { return klemme((this.held.abk[id] || 0) / this.dauerAbk(this.held, id), 0, 1); }
  gibEp(wert) {
    const h = this.held; wert = Math.round(wert); if (!(wert > 0)) return; bus.sende("ep", { wert }); if (h.stufe >= W.HOECHSTSTUFE) { this.ep = 0; return; }
    this.ep += wert;
    while (h.stufe < W.HOECHSTSTUFE && this.ep >= W.epBis(h.stufe)) {
      this.ep -= W.epBis(h.stufe); h.stufe++; this.werteNeu(); if (h.zustand !== "tot") h.leben = h.max;
      bus.sende("aufstieg", { stufe: h.stufe, neu: Object.keys(FAEHIGKEITEN).filter((id) => FAEHIGKEITEN[id].held === h.art && FAEHIGKEITEN[id].ab === h.stufe), talent: TALENTSTUFEN.includes(h.stufe) });
    }
    if (h.stufe >= W.HOECHSTSTUFE) this.ep = 0;
  }

  // ---------- Aufstellen ----------
  // { art, x, z, stufe, gruppe, quest, einmal, lauf:{x,z}, n, leben, schlag (Faktoren), leine, raum:{x,z,r,kegel}, sofort (greift gleich an), kehrt (Sekunden bis zur Wiederkehr) }
  stelle(o) {
    const w = this.#neu(o.art, "grau", o.x, o.z, o.stufe || 1), g = GEGNER[o.art];
    w.max = w.leben = Math.round(W.gegnerLeben(w.stufe) * g.leben * (o.leben || 1)); w.kraft = o.schlag || 1; w.mild = o.mild ?? 1; w.gruppe = o.gruppe ?? null; w.quest = o.quest || 0; w.einmal = !!o.einmal; w.n = o.n || 0; w.leine = o.leine || (w.boss ? 38 : W.AUFGEBEN); w.raum = o.raum || null; w.beschworen = !!o.beschworen;
    w.kehrt = o.kehrt ?? (w.quest && !w.boss ? 20 : W.WIEDERKEHR); w.w = w.tw = w.pw = w.aw = this.zufall() * 6.28; w.lauf = o.lauf || null; if (w.lauf) w.heim = { x: o.lauf.x, z: o.lauf.z }; w.warte = 1 + this.zufall() * 4; this.#abkStart(w);
    if (!w.einmal && this.umfeld.da && !this.umfeld.da(w)) w.zustand = "weg";
    this.wesen.push(w); this.nah?.push(w); if (o.sofort) this.bemerke(w, this.held, false); return w;
  }
  #abkStart(w) { GEGNER[w.art].angriffe.forEach((id, i) => { w.abk[id] = w.boss ? 3 + i * 4 + (w.art === "mahlsteinB" || w.art === "korkenB" ? 3 : 0) : 3 + this.zufall() * 3.5; }); w.luecke = 0; w.takt = .6 + this.zufall() * .5; w.offenT = 8; w.wackel = 0; w.schild = false; w.offen = false; w.ringe = 0; w.phase = 1; const G = GEGNER[w.art], M = G.muster; if (G.deckel) w.deckel = true; if (M?.ruft) w.rief = 0; if (M?.wechselt) { w.wechsel = 0; w.wechselT = M.wechselt.sek; w.hauch = M.wechselt.hauch[0]; } }
  entferne(w) { const i = this.wesen.indexOf(w); if (i >= 0) this.wesen.splice(i, 1); w.zustand = "weg"; w.fort = true; this.#felderWeg(w); if (this.ziel === w) this.ziel = null; }
  gefaehrte(art) { const h = this.held, w = this.#neu(art, "freund", h.x, h.z, h.stufe); w.kraft = .62; w.max = w.leben = Math.round(W.heldLeben(h.stufe) * HELDEN[art].leben); w.platz = this.gefaehrten().length; this.wesen.push(w); this.nah?.push(w); this.#neben(w); return w; }
  gefaehrten() { return this.wesen.filter((w) => w.seite === "freund"); }
  #neben(w) { const h = this.held, s = w.platz ? 1 : -1; for (const [a, b] of [[s * 1.8, 1.6], [s * -1.8, 1.6], [0, 2], [0, -2]]) if (frei(h.x, h.z, h.x + a, h.z + b)) { this.setze(w, h.x + a, h.z + b); return; } this.setze(w, h.x, h.z); }
  setze(w, x, z) { w.x = w.tx = w.px = w.ax = x; w.z = w.tz = w.pz = w.az = z; w.vx = w.vz = 0; w.route = null; if (w === this.held) { this.spur = null; this.fluchtT = 0; this.halt(); for (const f of this.gefaehrten()) this.#neben(f); } }

  // ---------- Befehle ----------
  waehle(w) {
    if (!w) { this.ziel = null; this.anlauf = false; this.warte = null; return null; }
    if (!feindlich(w) || this.held.zustand === "tot" || this.held.rutscht) return null; this.ziel = w; this.anlauf = true; this.lauf = null; return w;
  }
  // Hinlaufen und dann etwas tun. ziel: { x, z } (darf sich bewegen)
  laufe(ziel, abstand = .6, dann = null) {
    if (this.held.zustand === "tot" || this.held.rutscht) return false; const h = this.held; this.anlauf = false; this.warte = null; this.lauf = null; if (hypot(ziel.x - h.x, ziel.z - h.z) <= abstand) { this.#schau(h, ziel); dann?.(); return true; }
    const r = strecke(h.x, h.z, ziel.x, ziel.z); if (!r) return false; this.lauf = { ziel, abstand, dann, r, x: ziel.x, z: ziel.z, fest: 0 }; return true;
  }
  halt() { this.lauf = null; this.anlauf = false; this.warte = null; }
  reite(k) { const h = this.held; k = k || null; if (k && (this.imKampf || h.zustand === "tot")) return false; if (h.reitet === k) return true; h.reitet = k; bus.sende("reittier", { an: k }); return true; }
  bestesZiel(weit = 12, nurAktive = false) {
    const h = this.held; let best = null, wert = -1e9;
    for (const w of this.wesen) { if (!feindlich(w) || nurAktive && !aktiv(w)) continue; const d = dist(h, w) - w.r; if (d > weit) continue; const wi = abs(winkel(blick(w.x - h.x, w.z - h.z) - h.w)) / PI; let p = .6 * (1 - d / weit) + .4 * (1 - wi) + (aktiv(w) ? 1 : 0); if (w === this.ziel) p *= 1.25; if (w.schild) p -= .3; if (p > wert) { wert = p; best = w; } }
    return best;
  }
  wirke(id) {
    const h = this.held, F = FAEHIGKEITEN[id]; if (!F || h.zustand === "tot" || h.rutscht || !this.bekannt().includes(id)) return false; const a = max(h.abk[id] || 0, h.sperre); if ((h.abk[id] || 0) > W.PUFFER) return false;
    if (a > 0 || h.sprung || this.#beschaeftigt(h)) { this.puffer = { id, t: max(W.PUFFER, a) }; return true; }
    if (F.art === "schuss" || F.art === "hieb" || F.art === "sprung") {
      let z = this.ziel && feindlich(this.ziel) ? this.ziel : null; if (!z) { z = this.bestesZiel(F.reichweite + 4); if (z) this.ziel = z; } if (!z) return false;
      if (dist(h, z) - z.r > F.reichweite) { this.warte = { id, t: 2.5 }; this.anlauf = true; this.lauf = null; return true; }
      this.#fuehreAus(h, id, z); return true;
    }
    this.#fuehreAus(h, id, this.ziel); return true;
  }
  // Nur zeigen, ohne Gegner (Übungspuppe)
  uebe(id, ort) { const h = this.held, F = FAEHIGKEITEN[id]; if (!F || h.zustand === "tot" || (h.abk[id] || 0) > 0) return false; this.#schau(h, ort); h.abk[id] = 1.2; h.tat = { art: id, t: 0, dauer: F.dauer }; if (h.reitet) this.reite(null); bus.sende("wirken", { von: h, id, ziel: ort, x: ort.x, z: ort.z }); if (F.art === "schuss") this.#dann(.16, () => bus.sende("geschoss", { von: h, an: ort, art: id, dauer: max(.12, dist(h, ort) / 20) })); return true; }
  #beschaeftigt(w) { return w.sperre > 0; }

  // ---------- Fähigkeiten ----------
  #umkreis(x, z, r) { return this.wesen.filter((w) => feindlich(w) && hypot(w.x - x, w.z - z) - w.r < r); }
  #dann(t, fn) { this.spaeter.push({ t, fn }); }
  #schau(w, z) { if (z && z !== w) w.w = blick(z.x - w.x, z.z - w.z); }
  #fuehreAus(w, id, z) {
    const F = FAEHIGKEITEN[id], K = this.schlagwert(w); w.abk[id] = this.dauerAbk(w, id); w.sperre = W.SPERRE; w.tat = { art: id, t: 0, dauer: F.dauer }; if (F.treff) w.tat.treff = F.treff;
    if (this.#haken(w, id, "ladungen")) { if (w.zweitT > 0) w.zweitT = 0; else { w.zweitT = w.abk[id]; w.abk[id] = W.SPERRE; } }          // der zweite Sprung liegt schon bereit if (w === this.held) { this.puffer = this.warte = null; if (w.reitet) this.reite(null); }
    if (F.art !== "umkreis" && F.art !== "heilung" && F.art !== "haltung") this.#schau(w, z);
    const heil = (an, teil) => this.heile(an, teil * an.max * (w === this.held ? 1 + this.zusatz.heil : .75), w), hieb = (an, k, o = {}) => this.schaden(w, an, K * k, { art: id, ...o });
    let ort = z; if (F.art === "heilung") { ort = w; for (const f of this.wesen) if (f.seite !== "grau" && lebt(f) && dist(w, f) < 14 && f.leben / f.max < ort.leben / ort.max - .08) ort = f; }
    else if (F.art === "umkreis" || F.art === "haltung") ort = w;
    bus.sende("wirken", { von: w, id, ziel: ort, x: ort.x, z: ort.z });
    if (id === "sternregen") { const x = z.x, y = z.z; for (let i = 0; i < 3; i++) this.#dann(F.treff + i * .2, () => { for (const n of this.#umkreis(x, y, F.umkreis)) if (n === z || aktiv(n)) hieb(n, F.kraft); }); }   // drei Kleckse auf dieselbe Stelle
    else if (F.art === "schuss") {
      const d = max(.12, dist(w, z) / 20); this.#dann(.16, () => bus.sende("geschoss", { von: w, an: z, art: id, dauer: d }));
      this.#dann(.16 + d, () => {
        if (id === "klecks") { hieb(z, F.kraft); const jeder = this.#haken(w, id, "jeder"); if (jeder && (w.kleckse = (w.kleckse || 0) + 1) % jeder === 0) this.#dann(.12, () => { if (!feindlich(z)) return; const e = max(.12, dist(w, z) / 20); bus.sende("geschoss", { von: w, an: z, art: id, dauer: e }); this.#dann(e, () => hieb(z, F.kraft)); }); if (this.hat(w, "spritzer")) this.#umkreis(z.x, z.z, 4.5).filter((n) => n !== z && aktiv(n)).slice(0, 2).forEach((n) => hieb(n, F.kraft * .5)); return; }
        const hart = this.hat(w, "brecher"), lang = this.hat(w, "tiefwasser") ? 5 : F.fest;
        for (const n of this.#umkreis(z.x, z.z, F.umkreis)) if (n === z || aktiv(n)) { hieb(n, hart ? 1.3 : F.kraft); n.fest = max(n.fest, n.boss ? lang * .35 : lang); if (hart && !n.boss) this.#schub(n, w.x, w.z, 4); }
      });
    } else if (id === "deckel") this.#dann(.2, () => { const breit = this.hat(w, "scheppern") ? this.#umkreis(w.x, w.z, 2.6).filter((n) => n !== z && aktiv(n) && abs(winkel(blick(n.x - w.x, n.z - w.z) - w.w)) < 1.2) : []; for (const n of [z, ...breit]) { hieb(n, F.kraft); this.#spott(n, w, F.spott); } const s = this.#haken(w, id, "betaeubt"), g = this.#haken(w, id, "heil"); if (s) this.#betaeube(z, s); if (g) heil(w, g); });
    else if (id === "moehre") this.#dann(.16, () => { w.hiebe = (w.hiebe || 0) + 1; const um = this.#haken(w, id, "umkreis"), neben = um ? this.#umkreis(z.x, z.z, um).filter((n) => n !== z && aktiv(n)) : []; this.krit = false; hieb(z, F.kraft, { krit: this.hat(w, "scharf") && w.hiebe % 2 === 0 ? 2 : 0 }); if (this.krit) w.abk[id] = max(0, w.abk[id] + this.#haken(w, id, "kritAbkling")); for (const n of neben) hieb(n, F.kraft); if (this.hat(w, "vitamine")) heil(w, .05); });
    else if (id === "doppelsprung") {
      const d = dist(w, z), f = max(0, d - z.r - 1) / (d || 1); w.sprung = { x: w.x, z: w.z, nx: w.x + (z.x - w.x) * f, nz: w.z + (z.z - w.z) * f, t: 0, dauer: F.treff }; if (w === this.held) this.anlauf = true;
      this.#dann(F.treff, () => { for (const n of this.#umkreis(w.x, w.z, F.umkreis)) if (n === z || aktiv(n)) hieb(n, F.kraft); });
    } else if (id === "haken") {
      const d = dist(w, z), f = max(0, d - z.r - 1.1) / (d || 1); w.sprung = { x: w.x, z: w.z, nx: w.x + (z.x - w.x) * f, nz: w.z + (z.z - w.z) * f, t: 0, dauer: .26 };
      this.#dann(.27, () => { hieb(z, F.kraft); if (this.hat(w, "ohrfeige")) this.#betaeube(z, 1.5); const s = this.#haken(w, id, "ausweichen"); if (s) w.ausweicht = s; }); if (w === this.held) this.anlauf = true;
    } else if (F.art === "umkreis") {
      const weit = id === "bogen" && this.hat(w, "horizont") ? 9 : F.umkreis;
      const los = (k) => { const an = this.#umkreis(w.x, w.z, weit).filter((n) => aktiv(n) || n === z); for (const n of an) { hieb(n, k); if (F.betaeubt) { this.#betaeube(n, this.hat(w, "nachbeben") ? 3 : F.betaeubt); this.#spott(n, w, F.spott); } else if (F.spott) this.#spott(n, w, F.spott); } if (F.schutz && an.length) { w.schutz = max(w.schutz, w.max * F.schutz * min(3, an.length)); w.schutzT = F.spott; } if (id === "stampfer" && this.hat(w, "aufgetischt")) heil(w, min(.2, .06 * an.length)); };
      const sog = this.#haken(w, id, "sog"), echo = this.#haken(w, id, "echo"); if (sog) for (const n of this.#umkreis(w.x, w.z, sog)) if (aktiv(n) && !n.boss) { const d = dist(n, w) - n.r - w.r - .5; if (d > 0) { this.#schub(n, w.x, w.z, d); n.stoss.x *= -1; n.stoss.z *= -1; } }
      if (echo) this.#dann(echo, () => { if (w.zustand === "tot") return; const k = this.#haken(w, id, "kraft"); bus.sende("wirken", { von: w, id, ziel: w, x: w.x, z: w.z, klein: true }); this.#dann(.25, () => { for (const n of this.#umkreis(w.x, w.z, weit * .7)) if (aktiv(n)) hieb(n, F.kraft * k); heil(w, F.heil * k); }); });
      if (id === "wirbel" && this.hat(w, "doppelt")) { this.#dann(.2, () => los(F.kraft * .8)); this.#dann(.65, () => los(F.kraft * .8)); w.tat.dauer = 1; } else this.#dann(F.treff || .25, () => los(F.kraft * (w.haltung.fels > 0 && this.hat(w, "lawine") ? 1.5 : 1)));
      if (F.heil) { const teil = this.hat(w, "horizont") ? F.heil * 2 : F.heil; if (w.leben < w.max * this.#haken(w, id, "rettung")) this.heile(w, w.max, w); for (const f of this.wesen) if (f.seite !== "grau" && lebt(f) && dist(f, w) < weit) heil(f, teil); }
    } else if (id === "gelb") { heil(ort, F.heil); if (this.hat(w, "sonnencreme")) { ort.schutz = ort.max * .15; ort.schutzT = 10; } const s = this.#haken(w, id, "nach"); if (s) ort.nach = { t: s, uhr: 0, je: ort.max * this.#haken(w, id, "heil") / s * (1 + this.zusatz.heil), von: w }; }
    else { w.haltung[id] = id === "recht" && this.hat(w, "dickkopf") ? 13 : F.zeit + this.#haken(w, id, "zeit"); if (id === "fels") w.felsT = 0; }
  }
  #betaeube(w, s) { if (!feindlich(w)) return; w.betaeubt = max(w.betaeubt, w.boss ? s * .35 : s); if (!w.boss && w.tat && ANGRIFFE[w.tat.art]) { this.#felderWeg(w); w.tat = null; } }
  #spott(n, von, s) { if (!feindlich(n)) return; n.spott = { von, t: s }; n.ziel = von; }
  #schub(w, x, z, weit) { const d = hypot(w.x - x, w.z - z) || 1; w.stoss = { x: (w.x - x) / d, z: (w.z - z) / d, t: weit / 14 }; }

  // ---------- Schaden und Heilung ----------
  // opt: art, genau (keine Streuung), krit (Faktor, erzwingt kritisch), feld
  schaden(von, an, wert, o = {}) {
    if (!an || !lebt(an) || an.zustand === "zurueck" || an.rutscht) return 0; const h = this.held; let krit = false;
    if (an.schild) { bus.sende("treffer", { von, an, wert: 0, krit: false, art: o.art || "schlag" }); if (an.seite === "grau" && von) this.bemerke(an, von); return 0; }
    if (an.ausweicht > 0 && !o.feld) { bus.sende("treffer", { von, an, wert: 0, krit: false, art: o.art || "schlag", daneben: true }); return 0; }
    if (!o.genau) { wert *= .92 + .16 * this.zufall(); if (von && von.seite !== "grau") { krit = !!o.krit || this.zufall() < .05 + (von === h ? this.zusatz.krit : 0); if (krit) wert *= o.krit || 1.5; } }
    if (krit) this.krit = true;
    if (an.seite === "grau") { if (an.offen) wert *= 1.5; if (an.deckel) wert *= .5; if (von?.haltung.fels > 0 && (o.art || "schlag") === "schlag" && this.hat(von, "lawine")) wert *= 1.5; }
    else {
      if (an === h) wert *= (1 - this.zusatz.schutz) * (HELDEN[h.art].haut || 1); if (an.haltung.panzer > 0) { wert *= .5; if (von && !o.feld && this.hat(an, "gusseisen")) this.schaden(an, von, wert * .9, { art: "panzer", genau: true }); }
      if (an.haltung.fels > 0 && this.hat(an, "granit")) wert *= .67; if (an === h && von?.fest > 0) wert *= this.#haken(h, "welle", "schwach") || 1; if (an !== h && h.haltung.panzer > 0 && dist(an, h) < this.#haken(h, "panzer", "gruppe")) wert *= .5; if (an !== h && o.feld) wert *= .7;
      if (an.schutz > 0) { const s = min(an.schutz, wert); an.schutz -= s; wert -= s; }
    }
    if (an === h && h.haltung.recht > 0 && this.#haken(h, "recht", "unbeugsam")) wert = min(wert, h.leben - 1);
    wert = max(0, Math.round(wert)); an.leben = max(0, an.leben - wert); bus.sende("treffer", { von, an, wert, krit, art: o.art || "schlag" });
    if (von && an.seite === "grau") { if (von.haltung?.recht > 0) this.heile(von, von.max * FAEHIGKEITEN.recht.saug, von, true); this.bemerke(an, von); an.wut.set(von, (an.wut.get(von) || 0) + wert * (HELDEN[von.art]?.wut || 1)); if (an.deckel && an.leben <= an.max * GEGNER[an.art].deckel) { an.deckel = false; bus.sende("deckel", { wesen: an }); } }
    if (an === h) { if (h.reitet) this.reite(null); if (!this.ziel && von && feindlich(von)) this.ziel = von; }
    if (an.leben <= 0) an.seite === "grau" ? this.#faellt(an, von) : this.#umfallen(an); return wert;
  }
  heile(an, wert, von = null, still = false) {
    if (!an || !lebt(an) || !(wert > 0)) return 0; const vor = an.leben; an.leben = min(an.max, an.leben + wert); const g = an.leben - vor; if (g >= (still ? 3 : .5)) bus.sende("heilung", { an, wert: Math.round(g) });
    if (von) for (const w of this.wesen) if (aktiv(w) && w.wut.has(an)) w.wut.set(von, (w.wut.get(von) || 0) + g * .4); return g;
  }
  #umfallen(w) {
    w.leben = 0; w.zustand = "tot"; w.t = 0; w.tat = null; w.vx = w.vz = w.tempoIst = 0; w.schutz = 0; w.sprung = w.stoss = w.nach = null; w.ausweicht = 0; for (const k in w.haltung) w.haltung[k] = 0;
    for (const n of this.wesen) { n.wut.delete(w); if (n.spott?.von === w) n.spott = null; }
    if (w === this.held) { this.halt(); this.puffer = null; this.ziel = null; if (w.reitet) this.reite(null); bus.sende("tot", {}); }
  }
  #faellt(w, von) {
    if (w.partner && lebt(w.partner) && !(w.partner.wackel > 0)) {                // Mahlsteine: der zweite muss innerhalb von 10 s folgen
      w.leben = 1; w.wackel = 10; w.schild = true; w.sprung = null; w.tat = { art: "wackeln", t: 0, dauer: 10 }; this.#felderWeg(w); this.#phase(w, 2); if (this.ziel === w) { this.ziel = w.partner; this.anlauf = this.stillT > .1; } return;
    }
    const p = w.partner; if (p?.wackel > 0) { p.wackel = 0; p.schild = false; this.#befreie(p, von); }
    this.#befreie(w, von);
  }
  #befreie(w, von) {
    w.leben = 0; w.zustand = "bunt"; w.t = 0; w.tat = null; w.betaeubt = w.fest = 0; w.schild = w.offen = false; w.dran = false; w.fertig = true; w.wut.clear(); w.stoss = w.sprung = null; this.#felderWeg(w); const h = this.held;
    let a = blick(w.x - h.x, w.z - h.z); for (let i = 0; i < 9; i++) { const b = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .7; if (frei(w.x, w.z, w.x - sin(b) * 5, w.z - cos(b) * 5)) { a = b; break; } } w.flieht = a;
    if (this.ziel === w) { this.ziel = null; this.anlauf = false; const n = h.zustand === "tot" ? null : this.bestesZiel(14, true); if (n) { this.ziel = n; this.anlauf = this.stillT > .1; } }
    if (w.boss) for (const n of [...this.wesen]) if (n.herr === w && lebt(n)) this.#befreie(n, von);
    if (von && this.hat(von, "zickzack")) von.abk.haken = von.zweitT = 0;
    const ep = w.beschworen ? 0 : W.epGegner(w); bus.sende("besiegt", { wesen: w, ep }); if (ep) this.gibEp(ep); this.umfeld.besiegt?.(w);
  }

  // ---------- Bodenfelder ----------
  #felderWeg(w) { for (let i = this.felder.length - 1; i >= 0; i--) if (!w || this.felder[i].von === w) { const f = this.felder[i]; this.felder.splice(i, 1); f.weg = true; bus.sende("feldende", { feld: f, traf: [], ab: true }); } }
  #feld(w, id, o) { const A = ANGRIFFE[id], f = { id: kennung++, art: id, form: A.form, x: w.x, z: w.z, r: A.r || 0, w: w.w, l: A.l || 0, b: A.b || 0, t: 0, dauer: A.vorlauf || W.VORLAUF, von: w, ...o }; this.felder.push(f); bus.sende("feld", { feld: f }); return f; }
  #greifeAn(w, id, noch) {
    const A = ANGRIFFE[id], z = w.ziel; w.w = blick(z.x - w.x, z.z - w.z); let d = A.vorlauf || W.VORLAUF; w.abk[id] = A.abkling * (.9 + .2 * this.zufall());
    if (noch !== undefined) d = max(.95, d * .8); const f = { w: w.w, noch: noch ?? (A.mehrfach || 1) - 1 };
    if (id === "anlauf" && noch === undefined && w.leben < w.max * .5) f.noch = 1;
    if (A.wo === "ziel") { f.x = z.x; f.z = z.z; }
    if (A.form === "ring") { w.ringe++; d = max(2.4, d - .45 * (w.ringe - 1)); f.w = this.zufall() * 6.28; f.r0 = A.r; f.luecke = A.luecke; for (let i = 0; i < 12 && !frei(f.x, f.z, f.x - sin(f.w) * 8, f.z - cos(f.w) * 8); i++) f.w += .52; }
    if (A.wo === "raum") {
      const m = w.raum || { x: w.heim.x, z: w.heim.z, r: 12 }, n = w.art === "mueller" || GEGNER[w.art].muster?.phasen ? 2 : 3; f.x = m.x; f.z = m.z; f.r = max(A.r, m.r + 2); f.sicher = [];
      if (m.kegel) f.sicher = m.kegel.map(([x, y], nr) => ({ x, z: y, r: 2.3, nr })).sort((a, b) => dist(a, z) - dist(b, z)).slice(this.zufall() < .5 ? 0 : 1).slice(0, n);   // feste Lichtkegel, der nächste ist nicht immer an
      else for (let i = 0; i < n; i++) { let x, y, k = 0; do { const a = this.zufall() * 6.28, q = i ? 3 + this.zufall() * (m.r - 5) : 3 + this.zufall() * 4, o = i ? m : z; x = o.x + sin(a) * q; y = o.z + cos(a) * q; } while (++k < 30 && (hypot(x - m.x, y - m.z) > m.r - 2 || !begehbar(x, y))); if (k >= 30) { x = m.x; y = m.z; } f.sicher.push({ x, z: y, r: A.licht, nr: i }); }
    }
    f.dauer = d;
    if (A.wo === "kreuz") { const a = this.zufall() * 3.14; for (const b of [a, a + PI / 2]) this.#feld(w, id, { ...f, w: b, x: w.x + sin(b) * A.l / 2, z: w.z + cos(b) * A.l / 2 }); }
    else this.#feld(w, id, f);
    w.tat = { art: id, t: 0, dauer: d + .35, treff: d }; w.luecke = d + (w.boss ? 2 : 3.4);
  }
  #feldSchritt(f) {
    f.t += H; const w = f.von, A = ANGRIFFE[f.art];
    if (f.form === "ring") {
      const p = klemme(f.t / f.dauer, 0, 1); f.r = f.r0 * (1 - .7 * p); f.b = max(.3, f.r - .7);
      for (const h of this.nah) if (h.seite !== "grau" && lebt(h)) { const dx = h.x - f.x, dz = h.z - f.z, d = hypot(dx, dz); if (d > f.b - .1 && d < f.r + .2 && abs(winkel(blick(dx, dz) - f.w)) > f.luecke && this.zeit - (h.dornT || -9) > .9) { h.dornT = this.zeit; h.zaeh = .5; this.schaden(w, h, h.max * .07, { genau: true, art: f.art, feld: true }); } }
    }
    if (f.t < f.dauer || f.weg) return !!f.weg; const traf = [];
    for (const h of this.nah) if (h.seite !== "grau" && lebt(h) && !h.sprung && imFeld(f, h.x, h.z, f.sicher ? 0 : .15)) {
      traf.push(h); this.schaden(w, h, h.max * A.kraft * w.mild, { genau: true, art: f.art, feld: true }); if (A.schub && lebt(h)) this.#schub(h, w.x, w.z, A.schub); if (A.zaeh) h.zaeh = A.zaeh;
    }
    if (A.sturm && aktiv(w)) { const l = A.l - 1; w.sprung = { x: w.x, z: w.z, nx: w.x - sin(f.w) * l, nz: w.z - cos(f.w) * l, t: 0, dauer: l / A.sturm }; }
    if (f.art === "anlauf" && !traf.length && !f.noch) this.#dann(.75, () => { if (aktiv(w)) { w.betaeubt = 2.6; w.offen = true; w.tat = { art: "taumeln", t: 0, dauer: 2.6 }; } });
    if (f.noch > 0) this.#dann(A.sturm ? A.l / A.sturm + .15 : .1, () => { if (aktiv(w) && w.ziel && lebt(w.ziel)) this.#greifeAn(w, f.art, f.noch - 1); });
    f.weg = true; bus.sende("feldende", { feld: f, traf }); return true;
  }
  // Nächster Punkt, der in keinem Feld liegt (Gefährten, Prüfspieler); null = hier ist es gut
  sichererPunkt(w) {
    let ring = null, drin = false; for (const f of this.felder) if (imFeld(f, w.x, w.z, .4)) { drin = true; if (f.form === "ring") ring = f; } if (!drin) return null;
    if (ring) { const d = ring.r0 + 1.6; return { x: ring.x - sin(ring.w) * d, z: ring.z - cos(ring.w) * d }; }
    const gut = (x, z) => { for (const f of this.felder) if (imFeld(f, x, z, .5)) return false; return frei(w.x, w.z, x, z); };
    for (const f of this.felder) if (f.sicher) { let b = null, q = 1e9; for (const s of f.sicher) { const d = hypot(s.x - w.x, s.z - w.z); if (d < q) { q = d; b = s; } } return { x: b.x + (w.platz === undefined ? 0 : w.platz ? .8 : -.8), z: b.z }; }
    for (let d = .8; d < 7; d += .8) for (let i = 0; i < 12; i++) { const a = i * PI / 6 + d, x = w.x + sin(a) * d, z = w.z + cos(a) * d; if (gut(x, z)) return { x, z }; }
    return null;
  }

  // ---------- Bewegung ----------
  #ziehe(w, vx, vz, dreh = true) {                                                // Wunschtempo weich annehmen, dann gehen
    const halt = !vx && !vz, d = hypot(vx - w.vx, vz - w.vz), s = (halt ? AB : AN) * H; if (d <= s) { w.vx = vx; w.vz = vz; } else { w.vx += (vx - w.vx) / d * s; w.vz += (vz - w.vz) / d * s; }
    if (w.stoss) { const k = min(H, w.stoss.t); gehe(w, w.stoss.x * 14 * k, w.stoss.z * 14 * k, min(w.r, .6)); if ((w.stoss.t -= H) <= 0) w.stoss = null; }
    const l = hypot(w.vx, w.vz); w.tempoIst = l; if (l > .02) { gehe(w, w.vx * H, w.vz * H, min(w.r, .6)); if (dreh && l > .3) this.#drehe(w, blick(w.vx, w.vz)); }
  }
  #drehe(w, a) { const d = winkel(a - w.w), s = DREH * H; w.w = winkel(w.w + klemme(d, -s, s)); }
  // Läuft auf einen Punkt zu, notfalls über die Wegsuche; true = da
  #hin(w, x, z, nah, tempo) {
    const d = hypot(x - w.x, z - w.z); if (d <= nah) { w.route = null; this.#ziehe(w, 0, 0); return true; }
    w.routeT -= H; if (w.routeT <= 0) { w.routeT = .5 + this.zufall() * .25; const klemmt = hypot(w.x - (w.hx ?? 1e9), w.z - (w.hz ?? 1e9)) < tempo * .12 && d > nah + .5; if (klemmt || w.route && hypot(x - w.zx, z - w.zz) > 2) { w.route = strecke(w.x, w.z, x, z); w.zx = x; w.zz = z; if (!w.route) w.routeT = 3; } w.hx = w.x; w.hz = w.z; }
    let tx = x, tz = z; if (w.route) { while (w.route.length && hypot(w.route[0][0] - w.x, w.route[0][1] - w.z) < .7) w.route.shift(); if (w.route.length) [tx, tz] = w.route[0]; else w.route = null; }
    const e = hypot(tx - w.x, tz - w.z) || 1; this.#ziehe(w, (tx - w.x) / e * tempo, (tz - w.z) / e * tempo); return false;
  }
  #sprungSchritt(w) { const s = w.sprung; s.t += H; const a = klemme((s.t - H) / s.dauer, 0, 1), b = klemme(s.t / s.dauer, 0, 1); w.tempoIst = hypot(s.nx - s.x, s.nz - s.z) / s.dauer; gehe(w, (s.nx - s.x) * (b - a), (s.nz - s.z) * (b - a), min(w.r, .6)); if (b >= 1) { w.sprung = null; w.vx = w.vz = 0; } }

  // ---------- Held ----------
  #uhren(w) {
    if (w.sperre > 0) w.sperre = max(0, w.sperre - H); for (const k in w.abk) if (w.abk[k] > 0) w.abk[k] = max(0, w.abk[k] - H); if (w.tat && (w.tat.t += H) >= w.tat.dauer) w.tat = null; w.t += H; if (w.fest > 0) w.fest = max(0, w.fest - H); if (w.zaeh > 0) w.zaeh = max(0, w.zaeh - H); if (w.betaeubt > 0 && (w.betaeubt -= H) <= 0) { w.betaeubt = 0; w.offen = false; }
    if (w.seite === "grau") return; for (const k in w.haltung) if (w.haltung[k] > 0) { w.haltung[k] = max(0, w.haltung[k] - H); if (k === "fels" && !w.haltung.fels) { const s = this.#haken(w, k, "schub"); if (s) { for (const n of this.#umkreis(w.x, w.z, 5)) if (aktiv(n) && !n.boss) { this.#schub(n, w.x, w.z, s); n.fest = max(n.fest, .8); } bus.sende("stoss", { von: w, x: w.x, z: w.z, r: 5 }); } } }
    if (w.ausweicht > 0) w.ausweicht -= H; if (w.zweitT > 0) w.zweitT -= H; if (w.nach) { const N = w.nach; N.t -= H; if ((N.uhr += H) >= 1) { N.uhr -= 1; this.heile(w, N.je, N.von); } if (N.t <= -.01) w.nach = null; } if (w.schutz > 0 && (w.schutzT -= H) <= 0) w.schutz = 0;
    if (w.haltung.fels > 0 && (w.felsT = (w.felsT || 0) + H) >= 1) { w.felsT -= 1; this.heile(w, w.max * FAEHIGKEITEN.fels.heil / 8 * (w === this.held ? 1 + this.zusatz.heil : .75), w); const g = this.#haken(w, "fels", "gruppe"); if (g) for (const f of this.gefaehrten()) if (dist(f, w) < 14) this.heile(f, f.max * FAEHIGKEITEN.fels.heil / 8 * g, w); }
    if (!this.imKampf && this.ruheT > 1 && w.leben < w.max && w.zustand !== "tot") w.leben = min(w.max, w.leben + w.max * H / 10);
  }
  tempo(w = this.held) { return HELDEN[w.art].tempo * (w === this.held ? 1 + this.zusatz.tempo : 1.04) * (w.reitet ? W.REITTEMPO : 1) * (w.zaeh > 0 ? .55 : 1); }
  #schlage(w, z) {                                                                // Waffenschlag, wenn der Takt es hergibt
    const R = HELDEN[w.art]; if (w.takt > 0 || w.tat || !z || !feindlich(z) || dist(w, z) - z.r > R.reichweite + .25) return; w.takt += W.TAKT; w.tat = { art: "schlag", t: 0, dauer: .45, treff: .15 }; const k = this.schlagwert(w); if (w.reitet) this.reite(null);
    if (R.geschoss) { const d = max(.1, dist(w, z) / 20); this.#dann(.15, () => bus.sende("geschoss", { von: w, an: z, art: "schlag", dauer: d })); this.#dann(.15 + d, () => this.schaden(w, z, k)); } else this.#dann(.15, () => this.schaden(w, z, k));
  }
  #heldSchritt() {
    const w = this.held; this.#uhren(w); if (w.zustand === "tot") { if (w.t > STEHT) this.#aufstehen(); return; }
    if (w.rutscht) { this.ziel = null; this.halt(); w.vx = w.vz = w.tempoIst = 0; return; }                     // Fahrt auf der Heurutsche: questlauf.js setzt den Ort
    w.takt = max(0, w.takt - H * (w.haltung.recht > 0 ? FAEHIGKEITEN.recht.eile : 1));
    const e = this.eingabe, l = hypot(e.x, e.z), zieht = l > .04; this.stillT = zieht ? 0 : this.stillT + H; let z = this.ziel;
    if (z && (!feindlich(z) || dist(w, z) > W.AUFGEBEN)) { z = this.ziel = null; this.anlauf = false; }
    if (!z && this.imKampf) for (const n of this.nah) if (aktiv(n) && n.ziel === w && dist(n, w) < 9) { z = this.ziel = this.bestesZiel(12, true); break; }
    if (this.puffer) { const p = this.puffer; if ((w.abk[p.id] || 0) <= 0 && !w.sprung && !this.#beschaeftigt(w)) { this.puffer = null; this.wirke(p.id); } else if ((p.t -= H) < -.3) this.puffer = null; }
    if (w.sprung) { this.#sprungSchritt(w); return; }
    if (this.warte) { const F = FAEHIGKEITEN[this.warte.id]; if (!z || (this.warte.t -= H) <= 0) this.warte = null; else if (dist(w, z) - z.r <= F.reichweite) this.wirke(this.warte.id); }
    const v = this.tempo(w), weit = HELDEN[w.art].reichweite, d = z ? dist(w, z) - z.r : 99;
    if (zieht) { this.lauf = null; this.anlauf = false; const k = min(1, l) / l; this.#ziehe(w, e.x * k * v, e.z * k * v); }
    else if (this.lauf) this.#laufSchritt(w, v);
    else {
      if (z && !this.anlauf && this.imKampf && this.stillT > .25 && d > weit && d < weit + 4.5) this.anlauf = true;       // Nachrücken
      const nah = weit * .85 + (z ? z.r : 0), ganz = d + (z ? z.r : 0); let geht = false;
      if (z && this.anlauf && ganz > nah) { const f = (ganz - nah) / ganz, x = w.x + (z.x - w.x) * f, y = w.z + (z.z - w.z) * f; geht = !this.felder.some((q) => imFeld(q, x, y, .4) && !imFeld(q, w.x, w.z, .1)); }   // nie von selbst in ein Feld laufen
      if (geht) this.#hin(w, z.x, z.z, nah, v); else { this.#ziehe(w, 0, 0); if (z && w.tempoIst < .3 && d < weit + 3) this.#drehe(w, blick(z.x - w.x, z.z - w.z)); }
    }
    if (z && !this.lauf && (aktiv(z) || this.anlauf)) this.#schlage(w, z);
  }
  #laufSchritt(w, v) {
    const L = this.lauf, da = (extra) => { this.lauf = null; if (hypot(L.ziel.x - w.x, L.ziel.z - w.z) <= L.abstand + extra) { this.#schau(w, L.ziel); L.dann?.(); } this.#ziehe(w, 0, 0, false); };
    if (hypot(L.ziel.x - w.x, L.ziel.z - w.z) <= L.abstand) { da(0); return; }
    if (hypot(L.ziel.x - L.x, L.ziel.z - L.z) > 1.5) { const r = strecke(w.x, w.z, L.ziel.x, L.ziel.z); if (r) L.r = r; L.x = L.ziel.x; L.z = L.ziel.z; }
    while (L.r.length > 1 && hypot(L.r[0][0] - w.x, L.r[0][1] - w.z) < .6) L.r.shift(); const [x, z] = L.r[0], d = hypot(x - w.x, z - w.z); if (L.r.length === 1 && d < .25) { da(1.2); return; }
    const ax = w.x, az = w.z, f = L.r.length === 1 ? v * min(1, max(.35, (hypot(L.ziel.x - w.x, L.ziel.z - w.z) - L.abstand) / .5)) : v; this.#ziehe(w, (x - w.x) / d * f, (z - w.z) / d * f); if (hypot(w.x - ax, w.z - az) < v * H * .15) L.fest += H; else L.fest = max(0, L.fest - H);
    if (L.fest > .6) { L.fest = 0; L.neu = (L.neu || 0) + 1; const r = (L.neu > 1 ? weg : strecke)(w.x, w.z, L.ziel.x, L.ziel.z);   // hängt die geglättete Strecke an einer Hangkante, geht es Rasterpunkt für Rasterpunkt weiter
    if (!r || L.neu > 3) da(1.2); else L.r = r; }
  }
  #aufstehen() {
    const h = this.held; for (const w of [...this.wesen]) if (aktiv(w)) this.#heim(w); this.#felderWeg(null); const o = this.umfeld.quelle?.(h.x, h.z) || W.FARBQUELLEN.reduce((a, b) => dist(a, h) <= dist(b, h) ? a : b);
    h.zustand = "ruhe"; h.t = 0; h.leben = h.max; h.zaeh = 0; for (const f of this.gefaehrten()) { f.zustand = "ruhe"; f.leben = f.max; } const p = platz(o.x, o.z + (o.genau ? 0 : 2.6), o); this.setze(h, p.x, p.z); h.w = h.tw = h.aw = h.pw = PI; bus.sende("auferstanden", { x: h.x, z: h.z });
  }

  // ---------- Gefährten ----------
  #freundSchritt(w) {
    const h = this.held; this.#uhren(w); if (w.zustand === "tot") { if (!this.imKampf && this.ruheT > 1.5 && h.zustand !== "tot") { w.zustand = "ruhe"; w.t = 0; w.leben = w.max * .5; } return; }
    w.takt = max(0, w.takt - H * (w.haltung.recht > 0 ? FAEHIGKEITEN.recht.eile : 1)); if (w.sprung) { this.#sprungSchritt(w); return; } const v = this.tempo(w) * (h.reitet ? W.REITTEMPO : 1), kann = (id) => w.stufe >= FAEHIGKEITEN[id].ab && !(w.abk[id] > 0) && !w.tat && !(w.sperre > 0);
    if (!this.imKampf) {
      w.zustand = "ruhe"; w.ziel = null; w.flucht = null; const d = dist(w, h); if (d > 28) { this.#neben(w); return; } const s = w.platz ? 1 : -1, c = cos(h.w), q = sin(h.w), x = h.x + s * 1.7 * c + 1.5 * q, z = h.z - s * 1.7 * q + 1.5 * c;
      if (w.geht ? hypot(x - w.x, z - w.z) > .5 : d > 3.4) { w.geht = !this.#hin(w, x, z, .5, min(v * 1.15, max(2.5, d * 2.2))) && !(d < 2.2 && h.tempoIst < .1); } else { w.geht = false; this.#ziehe(w, 0, 0); } return;
    }
    w.zustand = "kaempft"; w.denk -= H;
    if (w.denk <= 0) {                                                            // vier Mal je Sekunde neu überlegen
      w.denk = .25; w.flucht = null; for (const f of this.felder) if (f.t > .3 && imFeld(f, w.x, w.z, .4)) { w.flucht = this.sichererPunkt(w); break; }
      const an = this.nah.filter(aktiv), offen = an.filter((n) => !n.schild), nah = (l) => l.reduce((a, b) => !a || dist(b, w) < dist(a, w) ? b : a, null); let z;
      if (w.art === "leo") z = nah(offen.filter((n) => n.ziel !== w)) || nah(offen); else z = this.ziel && aktiv(this.ziel) && !this.ziel.schild ? this.ziel : nah(offen);
      if (z?.partner && w.art !== "leo" && !z.partner.schild && aktiv(z.partner) && z.partner.leben > z.leben) z = z.partner; w.ziel = z || nah(an);   // Mahlsteine gleichmäßig bearbeiten
      if (w.art === "giraffe" && kann("gelb") && this.wesen.some((f) => f.seite !== "grau" && lebt(f) && f.leben < f.max * .68 && dist(f, w) < 14)) this.#fuehreAus(w, "gelb", w);
      else if (w.art === "leo") { if (w.leben < w.max * .7 && kann("panzer")) this.#fuehreAus(w, "panzer", w); else if (w.leben < w.max * .6 && kann("fels")) this.#fuehreAus(w, "fels", w); }
      else if (w.art === "hase" && w.leben < w.max * .75 && kann("recht")) this.#fuehreAus(w, "recht", w);
    }
    if (w.flucht) { this.#hin(w, w.flucht.x, w.flucht.z, .25, v); return; } const z = w.ziel; if (!z || !feindlich(z)) { this.#ziehe(w, 0, 0); return; }
    const weit = HELDEN[w.art].reichweite, nah = weit * .85 + z.r, d = dist(w, z), f = max(0, d - nah) / (d || 1), rot = this.felder.some((q) => imFeld(q, w.x + (z.x - w.x) * f, w.z + (z.z - w.z) * f, .4) && !imFeld(q, w.x, w.z, .1));
    if (d > nah && !rot) this.#hin(w, z.x, z.z, nah, v); else { this.#ziehe(w, 0, 0); this.#drehe(w, blick(z.x - w.x, z.z - w.z)); }
    if (d - z.r <= weit) { const [a, , c, e] = HELDEN[w.art].faehigkeiten, gruppe = this.#umkreis(w.x, w.z, 4).filter(aktiv).length; if (kann(a)) this.#fuehreAus(w, a, z); else if (w.art !== "giraffe" && kann(c) && gruppe > 1) this.#fuehreAus(w, c, z); else if (w.art === "giraffe" && kann(e) && this.wesen.some((f) => f.seite !== "grau" && lebt(f) && f.leben < f.max * .8)) this.#fuehreAus(w, e, z); }
    this.#schlage(w, z);
  }

  // ---------- Gegner ----------
  bemerke(w, wen, mitGruppe = true) {
    if (wen?.rutscht) return;
    if (aktiv(w)) { if (wen && !w.wut.has(wen)) w.wut.set(wen, .5); return; } if (!feindlich(w)) return;
    w.zustand = "jagt"; w.t = 0; w.ziel = wen; w.wut.set(wen, (w.wut.get(wen) || 0) + 1); w.jagdT = 0; w.route = null; this.#abkStart(w); bus.sende("bemerkt", { wesen: w });
    if (w.partner) this.bemerke(w.partner, wen, false); if (mitGruppe && w.gruppe !== null) for (const n of this.wesen) if (n !== w && n.gruppe === w.gruppe && feindlich(n) && !aktiv(n) && dist(n, w) < 14) this.bemerke(n, wen, false);
  }
  #heim(w) { if (w.herr) { this.entferne(w); return; } w.zustand = "zurueck"; w.t = 0; w.ziel = null; w.dran = false; w.wut.clear(); w.spott = null; w.tat = null; w.sprung = w.stoss = null; w.betaeubt = w.fest = 0; w.route = null; this.#felderWeg(w); this.#abkStart(w); if (this.ziel === w) this.ziel = null; if (w.boss) for (const n of [...this.wesen]) if (n.herr === w) this.entferne(n); if (w.partner && aktiv(w.partner)) this.#heim(w.partner); }
  #ruft(w, art, n, stufe) { w.tat = { art: "rufen", t: 0, dauer: .9 }; for (let i = 0; i < n; i++) { const a = i * 3.1 + this.zufall(), x = w.x + sin(a) * 2.6, z = w.z + cos(a) * 2.6, ok = frei(w.x, w.z, x, z), k = this.stelle({ art, x: ok ? x : w.x, z: ok ? z : w.z, stufe, leben: w.stufe < 5 ? .35 : .45, schlag: w.stufe < 5 ? .4 : .6, einmal: true, beschworen: true, leine: 99 }); k.herr = w; this.bemerke(k, w.ziel || this.held, false); } }
  #phase(w, p) { w.phase = p; bus.sende("bossphase", { wesen: w, phase: p }); }
  #boss(w) {                                                                      // Eigenheiten; true = in diesem Schritt kein normales Verhalten
    const teil = w.leben / w.max, M = GEGNER[w.art].muster; if (M && !(w.wackel > 0)) return this.#muster(w, M, teil);
    if (w.art === "flusenkoenig") { if (w.phase < 3 && !w.tat && teil < (w.phase === 1 ? .66 : .33)) { this.#phase(w, w.phase + 1); this.#ruft(w, "fluse", 2, max(1, w.stufe - 1)); } }
    else if (w.art === "klappe") {                                                // 8 s offen, 5 s zu; zu hilft kein Schlag, dafür regnet es Perlen
      if ((w.offenT -= H) <= 0 && !w.tat) { w.schild = !w.schild; w.offenT = w.schild ? 5 : 8; w.tat = { art: w.schild ? "zuklappen" : "aufklappen", t: 0, dauer: .6 }; this.#phase(w, w.schild ? 2 : 1); w.abk.perlenregen = .7; if (!w.schild) w.abk.wasserstrahl = 1.2; }
      if (w.schild) { this.#ziehe(w, 0, 0); if (!w.tat && w.abk.perlenregen <= 0 && w.offenT > 1.3) { this.#greifeAn(w, "perlenregen"); w.tat.dauer = .8; } return true; }
    } else if (w.art === "mehlmotte") { if (w.phase === 1 && !w.tat && teil < .5) { this.#phase(w, 2); this.#ruft(w, "motte", 2, w.stufe - 1); } }
    else if (w.art === "mueller") {
      if (w.tat?.art === "phase") { this.#ziehe(w, 0, 0); return true; } w.schild = false;
      if (w.phase < 3 && teil < (w.phase === 1 ? .66 : .33)) { this.#felderWeg(w); this.#phase(w, w.phase + 1); w.schild = true; w.sprung = null; w.tat = { art: "phase", t: 0, dauer: 2.5 }; w.abk.mehlsack = 6; w.abk[w.phase === 2 ? "mahlgang" : "funkenmehl"] = 2; w.luecke = 1; return true; }
      if (w.phase < 2) w.abk.mahlgang = 9; if (w.phase < 3) w.abk.funkenmehl = 9;
    } else if (w.wackel > 0) { if ((w.wackel -= H) <= 0) { w.wackel = 0; w.schild = false; w.leben = Math.round(w.max * .3 * (w.muede ? .65 ** (w.wach = (w.wach || 0) + 1, w.wach - 1) : 1)); w.tat = null; this.#phase(w, 1); } this.#ziehe(w, 0, 0); return true; }
    return false;
  }
  #muster(w, M, teil) {                                                           // dieselben Eigenheiten als Daten, für die Bosse aus werte2.js
    if (M.phasen) {
      const P = M.phasen, A = GEGNER[w.art].angriffe; if (w.tat?.art === "phase") { this.#ziehe(w, 0, 0); return true; } w.schild = false;
      if (w.phase <= P.bei.length && teil < P.bei[w.phase - 1]) { this.#felderWeg(w); this.#phase(w, w.phase + 1); w.schild = true; w.sprung = null; w.tat = { art: "phase", t: 0, dauer: P.ruhe }; w.abk[A[0]] = 6; for (const a in P.ab) if (P.ab[a] === w.phase) w.abk[a] = 2; w.luecke = 1; return true; }
      for (const a in P.ab) if (w.phase < P.ab[a]) w.abk[a] = 9;
    }
    if (M.ruft && !w.tat && w.rief < M.ruft.bei.length && teil < M.ruft.bei[w.rief]) { this.#phase(w, ++w.rief + 1); this.#ruft(w, M.ruft.art, M.ruft.n, w.stufe - 1); }
    if (M.wechselt) {
      if (w.tat?.art === "wechseln") { this.#ziehe(w, 0, 0); return true; }
      if ((w.wechselT -= H) <= 0 && !w.tat) { const X = M.wechselt; w.wechsel = (w.wechsel + 1) % X.gruppen.length; w.wechselT = X.sek; w.hauch = X.hauch[w.wechsel]; w.tat = { art: "wechseln", t: 0, dauer: .7 }; w.luecke = .5; X.gruppen[w.wechsel].forEach((a, i) => { w.abk[a] = i * 2; }); bus.sende("wechsel", { wesen: w, nr: w.wechsel, farbe: w.hauch }); }
    }
    return false;
  }
  #wen(w) {                                                                       // auf wen geht der Gegner los?
    if (w.spott) { if ((w.spott.t -= .3) > 0 && lebt(w.spott.von)) { w.ziel = w.spott.von; return; } w.spott = null; }
    let b = null, q = -1; for (const h of this.wesen) if (h.seite !== "grau" && lebt(h) && dist(h, w) < 34) { let v = (w.wut.get(h) || 0) + .1 / (1 + dist(h, w)); if (h === w.ziel) v *= 1.15; if (v > q) { q = v; b = h; } } w.ziel = b;
  }
  #grauSchritt(w) {
    const G = GEGNER[w.art], h = this.held; this.#uhren(w);
    if (w.zustand === "bunt") { w.bunt = min(1, w.t / .5); if (w.t < 1.2 || G.bleibt) { this.#ziehe(w, 0, 0); if (w.t < 4.2) return; } this.#ziehe(w, -sin(w.flieht) * 5.2, -cos(w.flieht) * 5.2); if (w.t > 4.2) { if (w.einmal) { this.entferne(w); return; } w.zustand = "weg"; w.t = 0; } return; }
    if (w.sprung) { this.#sprungSchritt(w); return; }
    if (w.zustand === "zurueck") { w.leben = min(w.max, w.leben + w.max * .35 * H); if (this.#hin(w, w.heim.x, w.heim.z, .6, 7) || w.t > 12) { if (w.t > 12) this.setze(w, w.heim.x, w.heim.z); w.zustand = "ruhe"; w.leben = w.max; w.t = 0; w.warte = 2; } return; }
    if (!aktiv(w)) {
      let wen = null, q = this.fluchtT > .5 ? SCHEU : (h.reitet ? 4.5 : W.BEMERKEN) + (w.boss ? 2 : 0); if (!w.taub) for (const n of this.nah) if (n.seite !== "grau" && lebt(n) && !n.rutscht) { const d = dist(n, w); if (d < q) { q = d; wen = n; } } if (wen) { this.bemerke(w, wen); return; }
      if (w.lauf) { w.zustand = "wandern"; if (this.#hin(w, w.lauf.x, w.lauf.z, 2.2 + w.r, G.tempo * .6)) { w.lauf = null; w.zustand = "ruhe"; w.t = 0; w.warte = 1e9; } return; }
      if (w.zustand === "ruhe") { this.#ziehe(w, 0, 0); if (w.t > w.warte && !w.boss) { const a = this.zufall() * 6.28, d = 1 + this.zufall() * 3; w.hinX = w.heim.x + sin(a) * d; w.hinZ = w.heim.z + cos(a) * d; if (frei(w.x, w.z, w.hinX, w.hinZ)) w.zustand = "wandern"; w.t = 0; } }
      else if (this.#hin(w, w.hinX ?? w.heim.x, w.hinZ ?? w.heim.z, .3, 1.3) || w.t > 5) { w.zustand = "ruhe"; w.t = 0; w.warte = 2 + this.zufall() * 4; } return;
    }
    if (h.rutscht || hypot(w.x - w.heim.x, w.z - w.heim.z) > w.leine) { this.#heim(w); return; }
    if ((w.denk -= H) <= 0) { w.denk = .3; this.#wen(w); } let z = w.ziel; if (!z || !lebt(z)) { this.#wen(w); if (!(z = w.ziel)) { this.#heim(w); return; } }
    if (w.luecke > 0) w.luecke -= H; if (w.boss && this.#boss(w)) return; if (w.betaeubt > 0) { this.#ziehe(w, 0, 0); return; }
    if (w.tat && (ANGRIFFE[w.tat.art] || w.tat.art === "rufen")) { this.#ziehe(w, 0, 0, false); return; }
    const d = dist(w, z), weit = G.reichweite + z.r + w.r * .6, v = G.tempo;
    if (!w.dran) { w.zustand = "jagt"; if (w.fest > 0) this.#ziehe(w, 0, 0); else if (d > 6.2) this.#hin(w, z.x, z.z, 5.5, v); else { const a = blick(z.x - w.x, z.z - w.z), s = w.id % 2 ? 1.1 : -1.1, r = d < 4.6 ? -1.6 : 0; this.#ziehe(w, cos(a) * s - sin(a) * r, -sin(a) * s - cos(a) * r, false); this.#drehe(w, a); } return; }
    if (w.luecke <= 0) for (const id of G.muster?.wechselt?.gruppen[w.wechsel] || G.angriffe) { const A = ANGRIFFE[id]; if (w.abk[id] > 0 || id === "perlenregen") continue; const gut = A.wo === "raum" || A.wo === "kreuz" ? 99 : A.wo === "ziel" ? 9 : A.form === "linie" ? A.l * .8 : A.r + .3; if (d < gut) { this.#greifeAn(w, id); return; } }
    w.takt = max(0, w.takt - H);
    if (d > weit) {
      w.zustand = "jagt"; w.jagdT += H; const eilt = !G.geschoss && w.jagdT % 4.5 > 2.2 && w.jagdT % 4.5 < 3.4; if (w.fest > 0) this.#ziehe(w, 0, 0); else this.#hin(w, z.x, z.z, weit * .92, eilt ? max(v, 7.6) : v);   // wer lange nur hinterherläuft, legt einen Spurt ein
    } else {
      w.zustand = "kaempft"; w.jagdT = 0; w.route = null; this.#ziehe(w, 0, 0); this.#drehe(w, blick(z.x - w.x, z.z - w.z));
      if (w.takt <= 0 && !w.tat) { w.takt = W.GEGNERTAKT; w.tat = { art: "schlag", t: 0, dauer: .5, treff: .25 }; const k = this.schlagwert(w); if (G.geschoss) { const f = max(.2, d / 11); bus.sende("geschoss", { von: w, an: z, art: G.geschoss, dauer: f }); this.#dann(f, () => this.schaden(w, z, k)); } else this.#dann(.25, () => { if (aktiv(w) && dist(w, z) < weit + 1) this.schaden(w, z, k); }); }
    }
  }
  #wieder(w) {                                                                    // Wiederkehr der festen Gegner, vier Mal je Sekunde
    w.t += .25; if (w.fertig && w.t < w.kehrt) return; const U = this.umfeld; if (w.einmal || U.da && !U.da(w) || hypot(this.held.x - w.heim.x, this.held.z - w.heim.z) < 6) return;
    if (w.fertig && w.n % 2 && !w.quest && !w.selten && U.funkelt?.(w.heim.x, w.heim.z) && !U.gebraucht?.(w.art)) return;
    this.setze(w, w.heim.x, w.heim.z); w.zustand = "ruhe"; w.t = 0; w.warte = 2 + this.zufall() * 3; w.leben = w.max; w.bunt = 0; w.fertig = false; w.ziel = null; w.wut.clear(); this.#abkStart(w);
  }
  #flucht() {                                                                     // vier Mal je Sekunde: rennt der Held geradewegs davon? Im Kreis laufen zählt nicht, eine Fähigkeit beendet es
    const h = this.held, s = this.spur ||= []; s.push([h.x, h.z]); if (s.length > 7) s.shift(); const [x, z] = s[0], d = hypot(h.x - x, h.z - z);
    if (this.imKampf && h.zustand !== "tot" && !(h.sperre > 0) && this.fluchtT >= 1.5) { const q = this.umfeld.quelle?.(h.x, h.z); if (q && hypot(q.x - h.x, q.z - h.z) < 5) { this.fluchtT = 0; this.#alleHeim(); return; } }   // wer sich an eine Farbquelle rettet, ist in Sicherheit
    if (!this.imKampf || h.zustand === "tot" || h.sperre > 0 || s.length < 4 || d < (s.length - 1) * .75) { this.fluchtT = 0; return; }
    if (!this.fluchtT) { this.fluchtX = x; this.fluchtZ = z; } this.fluchtT += .25;
    if (this.fluchtT >= FLUCHT && hypot(h.x - this.fluchtX, h.z - this.fluchtZ) > FLUCHTWEG) this.#alleHeim();
  }
  #alleHeim() { for (const w of [...this.wesen]) if (aktiv(w) && !w.raum && !w.lauf) this.#heim(w); }
  #ordne() {                                                                      // höchstens drei je Held greifen zugleich an
    for (const h of this.nah) { if (h.seite === "grau") continue; const l = this.nah.filter((w) => aktiv(w) && w.ziel === h); if (l.length > W.HOECHSTENS) l.sort((a, b) => (b.boss - a.boss) || (dist(a, h) - (a.dran ? 3 : 0)) - (dist(b, h) - (b.dran ? 3 : 0))); l.forEach((w, i) => { w.dran = i < W.HOECHSTENS; }); }
  }
  #draengle() {                                                                   // Figuren stehen nicht ineinander
    const l = this.nah, g = (w) => w === this.held ? .05 : w.boss ? .03 : 1; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], m = (a.r + b.r) * .95, dx = b.x - a.x, dz = b.z - a.z; if (abs(dx) > m || abs(dz) > m || !lebt(a) || !lebt(b) || a.sprung || b.sprung) continue; const d = hypot(dx, dz) || .01; if (d >= m) continue;
      const s = g(a) + g(b), k = min(m - d, .06); gehe(a, -dx / d * k * g(a) / s, -dz / d * k * g(a) / s, min(a.r, .6)); gehe(b, dx / d * k * g(b) / s, dz / d * k * g(b) / s, min(b.r, .6)); }
  }

  // ---------- Schritt ----------
  #rechne() {
    this.zeit += H; this.nr = (this.nr || 0) + 1; const h = this.held, viertel = this.nr % 15 === 1, halb = this.nr % 30 === 1;
    if (viertel) { this.nah = this.wesen.filter((w) => w.seite !== "grau" || w.zustand !== "weg" && (w.zustand !== "ruhe" && w.zustand !== "wandern" || w.lauf || dist(w, h) < FERN)); this.#ordne(); this.#flucht(); }
    for (let i = this.spaeter.length - 1; i >= 0; i--) { const s = this.spaeter[i]; if ((s.t -= H) <= 0) { this.spaeter.splice(i, 1); s.fn(); } }
    for (const f of [...this.felder]) if (!f.weg && this.#feldSchritt(f)) { const k = this.felder.indexOf(f); if (k >= 0) this.felder.splice(k, 1); }
    this.#heldSchritt();
    for (const w of [...this.nah]) if (w.seite === "freund") { if (!w.fort) this.#freundSchritt(w); } else if (w.seite === "grau" && !w.fort && w.zustand !== "weg") this.#grauSchritt(w);
    this.#draengle();
    if (viertel) for (const w of [...this.wesen]) if (w.seite === "grau") { if (w.zustand === "weg") this.#wieder(w); else if (halb && w.quest && !w.einmal && !aktiv(w) && lebt(w) && this.umfeld.da && !this.umfeld.da(w)) { w.zustand = "weg"; w.t = 0; if (this.ziel === w) this.ziel = null; } }
    let k = false; for (const w of this.nah) if (!w.fort && aktiv(w) && dist(w, h) < 45) { k = true; break; }
    if (k) { this.ruheT = 0; if (!this.imKampf) { this.imKampf = true; if (h.reitet) this.reite(null); bus.sende("kampfan", {}); } } else if ((this.ruheT += H) > .6 && this.imKampf) { this.imKampf = false; bus.sende("kampfaus", {}); }
    if (h.zustand !== "tot") h.zustand = this.imKampf ? "kaempft" : "ruhe";
  }
  schritt(dt) {
    for (const w of this.wesen) { if (w.x !== w.ax || w.z !== w.az) { w.tx = w.px = w.x; w.tz = w.pz = w.z; } else { w.x = w.tx; w.z = w.tz; } if (w.w === w.aw) w.w = w.tw; else w.pw = w.w; }
    this.rest += min(dt, .25);
    while (this.rest >= H - 1e-9) { this.rest = max(0, this.rest - H); for (const w of this.nah || this.wesen) { w.px = w.x; w.pz = w.z; w.pw = w.w; } this.#rechne(); }
    const a = this.rest / H; for (const w of this.wesen) { w.tx = w.x; w.tz = w.z; w.tw = w.w; if (hypot(w.x - w.px, w.z - w.pz) < 1.5) { w.x = w.px + (w.x - w.px) * a; w.z = w.pz + (w.z - w.pz) * a; w.w = w.pw + winkel(w.w - w.pw) * a; } w.ax = w.x; w.az = w.z; w.aw = w.w; }
  }
}

// Tasche, Ausrüstung, Tränke, Läden und Beute. Ohne three.js, läuft in Node. Die Listen stehen in sachen-liste.js.
import { bus } from "./bus.js";
import { DINGE, FUND, PLAETZE_AN, PIGMENTE, LAEDEN, RUF_RAENGE, BEUTE, fuer, grundLeben, grundSchlag } from "./sachen-liste.js";
export * from "./sachen-liste.js";

const STAPEL = 20, TRANKPAUSE = 20, RUECK = 5;
const FERDI_AUFSCHLAG = 1.5, VERKAUF = .25;
const CHANCE = { teil: .09, leuchtend: .015, kram: .4, knoepfe: .7, trank: .05 };
const PECH = { teil: 14, leuchtend: 60 };     // spätestens beim so vielten Gegner

export function rufRang(stand, gegend) { const p = stand.ruf?.[gegend] || 0; let r = 0; RUF_RAENGE.forEach((x, i) => { if (p >= x.ab) r = i; }); return r; }
export const istTeil = (d) => PLAETZE_AN.includes(d?.platz);
export const stapel = (id) => (istTeil(DINGE[id]) ? 1 : STAPEL);
const pz = (v) => String(Math.round(v * 1000) / 10).replace(".", ",");
const ZEILE = { leben: (v) => `+${v} Leben`, schaden: (v) => `+${Math.round(v * 10)} Kraft`, heil: (v) => `+${pz(v)} % Heilung`, tempo: (v) => `+${pz(v)} % Tempo`, krit: (v) => `+${pz(v)} % Volltreffer` };
/** Kurze Zeilen für die Anzeige: [{art, text}] */
export function zeilen(id) {
  const d = DINGE[id]; if (!d) return [];
  const z = Object.entries(d.werte).map(([art, v]) => ({ art, text: ZEILE[art](v) })), w = d.wirkung;
  if (w) {
    if (w.heil) z.push({ art: "heil", text: `Heilt ${pz(w.heil)} %` });
    if (w.schaden) z.push({ art: "schaden", text: `+${pz(w.schaden)} % Kraft, ${w.sek} s` });
    if (w.tempo) z.push({ art: "tempo", text: `+${pz(w.tempo)} % Tempo, ${w.sek} s` });
    if (w.schutz) z.push({ art: "schutz", text: `${pz(w.schutz)} % weniger Schaden, ${w.sek} s` });
  }
  return z;
}

export class Sachen {
  constructor(R, { zufall = Math.random } = {}) { this.R = R; this.zufall = zufall; this.pause = 0; }
  get s() { return this.R.stand; }
  get merk() { return (this.s.merk ||= {}); }
  _sag(text, symbol = "tasche") { bus.sende("meldung", { text, symbol }); }
  _sichern() { bus.sende("speichern", {}); }

  // ----- Tasche -----
  belegt() { let n = 0; for (const t of this.s.tasche) if (DINGE[t.id]?.platz !== "quest") n++; return n; }
  voll() { return this.belegt() >= this.s.plaetze; }
  zahl(id) { id = fuer(this.s.held, id); let n = 0; for (const t of this.s.tasche) if (t.id === id) n += t.n; return n; }
  hat(id) { id = fuer(this.s.held, id); return this.zahl(id) > 0 || Object.values(this.s.an).includes(id) || this.post().some((p) => p.id === id); }
  passt(id, n = 1) {
    id = fuer(this.s.held, id); const d = DINGE[id]; if (!d) return false; if (d.platz === "quest") return true;
    const m = stapel(id); let frei = Math.max(0, this.s.plaetze - this.belegt()) * m;
    for (const t of this.s.tasche) if (t.id === id) frei += Math.max(0, m - t.n);
    return frei >= n;
  }
  _leg(id, n) {
    const m = DINGE[id].platz === "quest" ? Infinity : stapel(id);
    for (const t of this.s.tasche) if (t.id === id && t.n < m) { const k = Math.min(n, m - t.n); t.n += k; n -= k; if (!n) return; }
    while (n > 0) { const k = Math.min(n, m); this.s.tasche.push({ id, n: k }); n -= k; }
  }
  _raus(id, n) {
    const t = this.s.tasche;
    for (let i = t.length - 1; i >= 0 && n > 0; i--) if (t[i].id === id) { const k = Math.min(n, t[i].n); t[i].n -= k; n -= k; if (!t[i].n) t.splice(i, 1); }
  }
  knoepfe(n) { n = Math.round(n); if (!n || !(this.s.knoepfe + n >= 0)) return false; this.s.knoepfe += n; bus.sende("knoepfe", { n }); this._sichern(); return true; }
  /** Ganz oder gar nicht: false, wenn nicht alles hineinpasst. "knoepfe" geht auch. */
  gib(id, n = 1) {
    if (!(n > 0)) return false;
    if (id === "knoepfe") return this.knoepfe(n);
    id = fuer(this.s.held, id); if (!DINGE[id]) { console.warn("Unbekanntes Ding", id); return false; }
    if (!this.passt(id, n)) { this._sag("Die Tasche ist voll."); return false; }
    this._leg(id, n); bus.sende("beute", { id, n }); this._sichern(); return true;
  }
  /** Geht nie verloren: Was nicht passt, wartet in der Nachsendekiste und kommt von selbst, sobald Platz ist. */
  lohne(id, n = 1) {
    if (id === "knoepfe") return this.knoepfe(n);
    id = fuer(this.s.held, id); if (!DINGE[id] || !(n > 0)) return false;
    if (this.passt(id, n)) return this.gib(id, n);
    const kiste = (this.merk.nachsende ||= []), da = kiste.find((p) => p.id === id); if (da) da.n += n; else kiste.push({ id, n });
    bus.sende("beute", { id, n, post: true }); this._sag("Tasche voll. Der Rest kommt mit der Post.", "brief"); this._sichern(); return true;
  }
  post() { return this.merk.nachsende || []; }
  holePost() {
    const kiste = this.post(); if (!kiste.length) return 0; let geholt = 0;
    for (const p of kiste) { let k = 0; while (p.n > 0 && this.passt(p.id)) { this._leg(p.id, 1); p.n--; k++; } if (k) bus.sende("beute", { id: p.id, n: k }); geholt += k; }
    this.merk.nachsende = kiste.filter((p) => p.n > 0); if (geholt) this._sichern(); return geholt;
  }
  nimmWeg(id, n = 1) {
    id = fuer(this.s.held, id); if (!(n > 0) || this.zahl(id) < n) return false; this._raus(id, n); this.holePost(); this._sichern(); return true;
  }
  /** Tasche vergrößern (Quest 14) */
  erweitere(plaetze) { if (plaetze > this.s.plaetze) this.s.plaetze = plaetze; this.holePost(); this._sichern(); }
  sortiere() {
    const r = (t) => { const d = DINGE[t.id]; return d.platz === "trank" ? 0 : istTeil(d) ? 1 : d.kram ? 3 : d.platz === "quest" ? 4 : 2; }, summe = {};
    for (const t of this.s.tasche) summe[t.id] = (summe[t.id] || 0) + t.n;
    this.s.tasche.length = 0; for (const id in summe) this._leg(id, summe[id]);
    this.s.tasche.sort((a, b) => r(a) - r(b) || DINGE[b.id].guete - DINGE[a.id].guete || DINGE[a.id].name.localeCompare(DINGE[b.id].name, "de")); this._sichern();
  }

  // ----- Ausrüstung -----
  _neuAn(platz, id) { this.R.kampf?.werteNeu?.(); bus.sende("anlegen", { platz, id }); this._sichern(); }
  /** Darf der Held das tragen? Eine Stufe darunter reicht, weil man Quests auch so früh annehmen darf. */
  tragbar(id) { const d = DINGE[fuer(this.s.held, id)]; return istTeil(d) && (!d.held || d.held === this.s.held) && (d.platz === "umhang" || d.stufe <= this.s.stufe + 1); }
  anlegen(id) {
    id = fuer(this.s.held, id); const d = DINGE[id]; if (!d || !this.zahl(id)) return false;
    if (!this.tragbar(id)) { if (istTeil(d)) this._sag(d.held && d.held !== this.s.held ? "Das passt jemand anderem." : `Erst ab Stufe ${d.stufe - 1}.`); return false; }
    const alt = this.s.an[d.platz]; this._raus(id, 1); if (alt) this._leg(alt, 1); this.s.an[d.platz] = id; if (!alt) this.holePost();
    this._neuAn(d.platz, id); return true;
  }
  ablegen(platz) {
    const id = this.s.an[platz]; if (!id) return false;
    if (!this.passt(id)) { this._sag("Die Tasche ist voll."); return false; }
    this._leg(id, 1); this.s.an[platz] = null; this._neuAn(platz, null); return true;
  }
  /** Summe als Anteile (.05 = 5 %). Ausrüstung je Wert höchstens 25 %, laufende Stärkungen kommen obendrauf. */
  werte() {
    const w = { leben: 0, schaden: 0, heil: 0, tempo: 0, krit: 0, schutz: 0 }, l = this.s.stufe;
    for (const p of PLAETZE_AN) { const d = DINGE[this.s.an[p]]; if (d) for (const k in d.werte) w[k] += d.werte[k]; }
    w.leben = Math.min(.25, w.leben / grundLeben(l)); w.krit = Math.min(.1, w.krit); w.schaden = Math.min(1.25 / (1 + w.krit * .5) - 1, w.schaden / grundSchlag(l));
    w.heil = Math.min(.25, w.heil); w.tempo = Math.min(.1, w.tempo);
    const s = this.merk.staerkung, x = s?.rest > 0 && DINGE[s.id]?.wirkung; if (x) { w.schaden += x.schaden || 0; w.tempo += x.tempo || 0; w.schutz += x.schutz || 0; }
    return w;
  }
  _punkte(id) { const w = DINGE[id]?.werte; if (!w) return 0; const l = this.s.stufe; return (w.leben || 0) / grundLeben(l) + 1.2 * (w.schaden || 0) / grundSchlag(l) + .5 * (w.heil || 0) + .4 * (w.tempo || 0) + .6 * (w.krit || 0); }
  /** Ist das Teil besser als das getragene? (Pfeil nach oben) */
  besser(id) { id = fuer(this.s.held, id); const d = DINGE[id]; return this.tragbar(id) && d.platz !== "umhang" && this._punkte(id) > this._punkte(this.s.an[d.platz]) + .001; }
  /** Unterschied zum getragenen Teil, je Wert: { leben: 6, schaden: -.4 } */
  vergleich(id) {
    id = fuer(this.s.held, id); const d = DINGE[id]; if (!istTeil(d)) return {}; const a = DINGE[this.s.an[d.platz]]?.werte || {}, r = {};
    for (const k of new Set([...Object.keys(d.werte), ...Object.keys(a)])) { const u = Math.round(((d.werte[k] || 0) - (a[k] || 0)) * 1000) / 1000; if (u) r[k] = u; } return r;
  }
  /** Bild des getragenen Umhangs samt Umfärbung, sonst null */
  umhangBild() { const id = this.s.an.umhang; if (!DINGE[id]) return null; const f = DINGE[PIGMENTE[this.merk.umhangfarbe?.[id]]]; return f ? { ...DINGE[id].bild, farbe: f.bild.farbe } : DINGE[id].bild; }

  // ----- Trinken und Essen -----
  /** Rest der Abklingzeit 0..1 */
  trankRest() { return this.pause / TRANKPAUSE; }
  /** Was der Trank-Knopf nimmt: das kleinste Mittel, das reicht, sonst das stärkste. */
  heilmittel() {
    const h = this.R.held, fehlt = h ? 1 - h.leben / h.max : 1; let best = null, b = 0;
    for (const t of this.s.tasche) { const v = DINGE[t.id]?.wirkung?.heil; if (v && (!best || (b < fehlt ? v > b : v >= fehlt && v < b))) { best = t.id; b = v; } }
    return best;
  }
  trinke(id) {
    const w = DINGE[id]?.wirkung, h = this.R.held; if (!w || !this.zahl(id) || h?.zustand === "tot") return false;
    if (w.heil && this.pause > 0) return false;
    if (w.heil && !w.sek && h && h.leben >= h.max) { this._sag("Du bist satt und munter.", "herz"); return false; }
    this._raus(id, 1);
    if (w.heil) { this.pause = TRANKPAUSE; if (h) this.R.kampf.heile(h, Math.round(w.heil * h.max)); }
    if (w.sek) { this.merk.staerkung = { id, rest: w.sek }; this.R.kampf?.werteNeu?.(); }
    this.holePost(); this._sichern(); return true;
  }
  schritt(dt) {
    if (this.pause > 0) this.pause = Math.max(0, this.pause - dt);
    const s = this.s.merk?.staerkung; if (s) { s.rest -= dt; if (!(s.rest > 0)) { delete this.s.merk.staerkung; this.R.kampf?.werteNeu?.(); } }
  }

  // ----- Läden -----
  offen(e) { return this.s.stufe >= (e.ab || 1) && (!e.ruf || rufRang(this.s, e.ruf[0]) >= e.ruf[1]) && (!e.nach || this.s.quests[e.nach]?.z === "fertig"); }
  angebot(person) { return (LAEDEN[person] || []).filter((e) => this.offen(e)).map((e) => fuer(this.s.held, e.id)); }
  /** Was dort noch verschlossen ist, mit Grund: [{id, grund}] */
  spaeter(person) {
    return (LAEDEN[person] || []).filter((e) => !this.offen(e)).map((e) => ({ id: fuer(this.s.held, e.id), grund: this.s.stufe < (e.ab || 1) ? `Ab Stufe ${e.ab}` : e.ruf && rufRang(this.s, e.ruf[0]) < e.ruf[1] ? `Ruf: ${RUF_RAENGE[e.ruf[1]].name}` : "Noch nicht vorrätig" }));
  }
  preis(id, person) { return Math.round(DINGE[fuer(this.s.held, id)].preis * (person === "ferdi" && id !== "wundertuete" ? FERDI_AUFSCHLAG : 1)); }
  /** Paula zahlt für Fisch mehr als die anderen. */
  verkaufspreis(id, person) { const d = DINGE[id]; if (!d || d.platz === "quest") return 0; return Math.max(1, Math.floor(d.preis * (d.kram ? 1 : d.fisch ? (person === "paula" ? 1 : .6) : VERKAUF))); }
  kaufe(person, id, n = 1) {
    id = fuer(this.s.held, id); n = Math.floor(n); if (!(n > 0) || !this.angebot(person).includes(id)) return false;
    const tuete = id === "wundertuete"; if (tuete) n = 1;
    const p = this.preis(id, person) * n; if (this.s.knoepfe < p) { this._sag("Dafür fehlen dir Knöpfe.", "knopf"); return false; }
    if (tuete) id = this._teil(this.s.stufe, this.zufall() < .25 ? 2 : 1);
    if (!id || !this.passt(id, n)) { this._sag("Die Tasche ist voll."); return false; }
    this.knoepfe(-p); return this.gib(id, n);
  }
  verkaufe(id, n = 1, person) {
    n = Math.floor(n); const p = this.verkaufspreis(id, person) * n; if (!(p > 0) || this.zahl(id) < n) return false;
    this._raus(id, n); this.knoepfe(p);
    const r = (this.merk.rueck ||= []); r.unshift({ id, n, preis: p }); r.length = Math.min(r.length, RUECK);
    this.holePost(); return true;
  }
  /** Verkauft allen Kram auf einmal, Rückgabe: Knöpfe */
  verkaufeKram() { const v = this.s.knoepfe; for (const id of new Set(this.s.tasche.map((t) => t.id))) if (DINGE[id].kram) this.verkaufe(id, this.zahl(id)); return this.s.knoepfe - v; }
  /** Die letzten fünf Verkäufe: [{id, n, preis}] */
  rueckkauf() { return this.merk.rueck || []; }
  kaufeZurueck(i) {
    const e = this.rueckkauf()[i]; if (!e) return false; if (this.s.knoepfe < e.preis) { this._sag("Dafür fehlen dir Knöpfe.", "knopf"); return false; }
    if (!this.passt(e.id, e.n)) { this._sag("Die Tasche ist voll."); return false; }
    this.merk.rueck.splice(i, 1); this.knoepfe(-e.preis); return this.gib(e.id, e.n);
  }

  // ----- Beute -----
  /** Würfeln mit Schutz vor Pech: Nach jedem Fehlschlag steigt die Chance. Auch für Questfunde: glueck("perle", .6) */
  glueck(name, chance, spaetestens = Math.ceil(2.5 / chance)) {
    const p = (this.merk.pech ||= {}), n = (p[name] || 0) + 1;
    if (n >= spaetestens || this.zufall() < chance * (1 + n / spaetestens)) { p[name] = 0; return true; } p[name] = n; return false;
  }
  /** Ein Fundstück nahe der Stufe, das der Held tragen kann, am liebsten eins, das er noch nicht hat. */
  _teil(stufe, guete) {
    const nah = (weit) => FUND.filter((id) => { const d = DINGE[id]; return (!d.held || d.held === this.s.held) && d.guete <= guete && Math.abs(d.stufe - stufe) <= weit && d.stufe <= this.s.stufe + 1; });
    let alle = nah(2); for (let w = 3; !alle.length && w <= 6; w++) alle = nah(w);   // für manche Stufen (13, 20) liegt nichts näher
    if (!alle.length) return null; const neu = alle.filter((id) => !this.hat(id)), topf = neu.length ? neu : alle;
    const hoch = Math.max(...topf.map((id) => DINGE[id].guete)), gut = guete > 1 ? topf.filter((id) => DINGE[id].guete === hoch) : topf;
    return gut[Math.floor(this.zufall() * gut.length)];
  }
  /** Würfelt einmal je Sieg: [[id, n]], auch ["knoepfe", n]. Danach gib() je Eintrag.
   *  Ausrüstung und Bosstränke, die nicht mehr passen, gehen gleich in die Nachsendekiste und stehen nicht in der Liste. */
  beute(wesen) {
    const b = BEUTE[wesen.art] || {}, l = wesen.stufe || 1, z = this.zufall, r = [], sicher = (id, n) => { if (this.passt(id, n)) r.push([id, n]); else this.lohne(id, n); };
    let t = null;
    if (b.eigen || wesen.boss || wesen.selten) t = (b.eigen || []).find((id) => !this.merk.eigen?.[id]) || this._teil(l, 2);
    else if (this.glueck("leuchtend", CHANCE.leuchtend, PECH.leuchtend)) t = this._teil(l, 2);
    else if (this.glueck("teil", CHANCE.teil, PECH.teil)) t = this._teil(l, 1);
    if (t) { if (b.eigen?.includes(t)) (this.merk.eigen ||= {})[t] = 1; sicher(t, 1); }
    if (b.trank) sicher(...b.trank); else if (!b.eigen && z() < CHANCE.trank) r.push([l < 5 ? "brot_hagebutte" : "rottinktur", 1]);
    if (b.knoepfe) r.push(["knoepfe", Math.round(b.knoepfe * (.9 + z() * .2))]); else if (z() < CHANCE.knoepfe) r.push(["knoepfe", 1 + Math.floor(z() * (1 + l / 2)) + Math.floor(l / 3)]);
    if (b.kram && z() < CHANCE.kram) r.push([b.kram, 1]);
    return r;
  }
}

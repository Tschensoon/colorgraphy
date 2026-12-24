// Berufe: Sammeln, Färben, Angeln, je 1 bis 50 Punkte. Ohne three.js, läuft in Node.
import { bus } from "./bus.js";
import { DINGE, PIGMENTE } from "./sachen-liste.js";
import { ZWEI, FERTIG2 } from "./gebiet.js";
import { REZEPTE2, GEWAESSER2 } from "./sachen2.js";

export const HOECHSTPUNKTE = 50;
export const BERUFE = {
  sammeln: { name: "Sammeln", text: "Pigmentblumen pflücken, vier Farben, je Gegend eine." },
  faerben: { name: "Färben", text: "Tinkturen anrühren und Umhänge umfärben." },
  angeln: { name: "Angeln", text: "Warten, tippen, im Takt einholen." },
};
// ab: Punkte im Färben · zutaten: [[id, n]] · ergibt: [id, n] · umhang: Nummer des Pigments, das den getragenen Umhang färbt
// lernen: true heißt, das Rezept muss in stand.rezepte stehen (Lohn einer Quest)
export const REZEPTE = {
  rottinktur: { name: "Rottinktur", ab: 1, zutaten: [["pigment0", 2]], ergibt: ["rottinktur", 1] },
  umhang_rot: { name: "Umhang in Rot", ab: 5, zutaten: [["pigment0", 4]], umhang: 0 },
  blautinktur: { name: "Blautinktur", ab: 8, zutaten: [["pigment1", 2]], ergibt: ["blautinktur", 1] },
  umhang_blau: { name: "Umhang in Blau", ab: 12, zutaten: [["pigment1", 4]], umhang: 1 },
  veilchentinktur: { name: "Veilchentinktur", ab: 16, zutaten: [["pigment2", 1], ["pigment1", 1]], ergibt: ["veilchentinktur", 1] },
  rottinktur_gross: { name: "Doppelrote Tinktur", ab: 20, zutaten: [["pigment0", 3], ["pigment2", 1]], ergibt: ["rottinktur_gross", 1] },
  umhang_lila: { name: "Umhang in Lila", ab: 24, zutaten: [["pigment2", 4]], umhang: 2 },
  goldtinktur: { name: "Goldtinktur", ab: 28, zutaten: [["pigment3", 1], ["pigment0", 2]], ergibt: ["goldtinktur", 1] },
  mondtinktur: { name: "Mondtinktur", ab: 1, lernen: true, zutaten: [["pigment3", 2], ["pigment1", 1], ["pigment2", 1]], ergibt: ["mondtinktur", 1] },
  umhang_gruen: { name: "Umhang in Glimmgrün", ab: 32, zutaten: [["pigment3", 4]], umhang: 3 },
  ...(FERTIG2 ? REZEPTE2 : {}),                                                                // Kompott, geht an jedem Kessel
};

// ---------- Angeln ----------
// Fischgründe im Perlmuttsee mit Gewicht je Fisch. Es gilt d.wasser des Angelplatzes, sonst der nächste Grund.
// Der Schillerwels geht überall, aber selten und erst ab 25 Punkten.
export const GEWAESSER = ZWEI ? GEWAESSER2 : {
  steg: { name: "Am Steg", x: -109, z: 24, fische: { silberling: 70, nebelkarpfen: 30 } },
  schilf: { name: "Im Schilf", x: -139.5, z: 15.5, fische: { silberling: 30, nebelkarpfen: 70 } },
  sued: { name: "Vor der Dorfseite", x: -114.5, z: 44.5, fische: { silberling: 40, knopfbarsch: 60 } },
  bach: { name: "Wo der Bach mündet", x: -92, z: 5, fische: { silberling: 30, lavendelforelle: 70 } },
  tief: { name: "Im tiefen Wasser", x: -146, z: 56, fische: { silberling: 25, nebelkarpfen: 15, laternenfisch: 60 } },
};
export function gewaesser(ding) {
  if (GEWAESSER[ding?.d?.wasser]) return ding.d.wasser; let best = Object.keys(GEWAESSER)[0], d = Infinity;
  for (const k in GEWAESSER) { const g = GEWAESSER[k], a = (g.x - ding.x) ** 2 + (g.z - ding.z) ** 2; if (a < d) { d = a; best = k; } } return best;
}
const FISCHART = { silberling: { takte: 2, dauer: 1.25 }, nebelkarpfen: { takte: 2, dauer: 1.15 }, knopfbarsch: { takte: 2, dauer: 1.15 }, lavendelforelle: { takte: 3, dauer: 1.1 }, laternenfisch: { takte: 3, dauer: 1.05 }, schillerwels: { takte: 3, dauer: .95 },
  abendsaibling: { takte: 2, dauer: 1.15 }, wolkenrenke: { takte: 2, dauer: 1.2 }, deckelscholle: { takte: 2, dauer: 1.1 }, korallenhecht: { takte: 3, dauer: 1 } };
const WURF = .8, FANG = 1.6, WEG = 1.4, NACHLAUF = .2;

/** Zustandsautomat: ruhe → wurf → warten → biss → drill → fang | weg → ruhe.
 *  lage = { phase, t, dauer, takt 0..1 (Ring schließt sich bis 1), treffer, noetig, zupft, fisch, gut, ding } wird jedes Mal weiterverwendet. */
export class Angeln {
  constructor(B) { this.B = B; this.lage = { phase: "ruhe", t: 0, dauer: 0, takt: 0, treffer: 0, noetig: 0, zupft: false, fisch: null, gut: null, ding: null }; }
  get aktiv() { return this.lage.phase !== "ruhe"; }
  _phase(phase, dauer = 0) { const l = this.lage; l.phase = phase; l.t = 0; l.dauer = dauer; l.takt = 0; l.zupft = false; l.gut = null; bus.sende("angeln", { phase, fisch: l.fisch }); }
  start(ding) {
    if (this.aktiv || !ding) return false;
    if (!this.B.hat("angeln")) { bus.sende("meldung", { text: ZWEI ? "Angeln lernst du bei Resi." : "Angeln lernst du bei Pingo.", symbol: "fisch" }); return false; }
    const l = this.lage; this.ding = l.ding = ding; l.treffer = 0; l.noetig = 0; l.fisch = null; this.patzer = 0; this.verpasst = 0; this._phase("wurf", WURF); return true;
  }
  abbruch() { if (this.aktiv) { this.lage.fisch = null; this._phase("ruhe"); } }
  _warten() { const z = this.B.zufall, p = this.B.punkte("angeln"); this._phase("warten", 2.2 + z() * (3.6 - p * .03)); this.zupfen = this.lage.dauer * (.35 + z() * .25); }
  _waehle() {
    const { zufall } = this.B, d = this.ding, p = this.B.punkte("angeln"), R = this.B.R;
    if (p >= 25 && R.sachen.glueck("schillerwels", .03 + (p - 25) * .001, 40)) return "schillerwels";
    // solange jemand Silberlinge oder Saiblinge braucht, beißen vor allem die
    const g = { ...GEWAESSER[gewaesser(d)].fische }, q = R.stand.quests; if (q?.["13"]?.z === "an" && g.silberling) g.silberling *= 6; if (q?.["57"]?.z === "an" && g.abendsaibling) g.abendsaibling *= 6;
    let s = 0; for (const k in g) s += g[k]; s *= zufall(); for (const k in g) if ((s -= g[k]) <= 0) return k; return Object.keys(g)[0];
  }
  /** Fenster um den Takt, in dem ein Tipp zählt, in Sekunden: weit, mit Übung noch weiter. */
  _fenster() { return .34 + this.B.punkte("angeln") * .002; }
  tipp() {
    const l = this.lage;
    if (l.phase === "warten") { l.dauer = Math.min(l.dauer + .4, 9); l.zupft = false; return false; }     // zu früh: kostet nur etwas Zeit
    if (l.phase === "biss") { l.fisch = this._waehle(); const a = FISCHART[l.fisch]; l.noetig = a.takte; l.treffer = 0; this.patzer = 0; this._phase("drill", a.dauer); return true; }
    if (l.phase !== "drill" || this.getippt) return false;
    this.getippt = true;
    if (l.t >= l.dauer - this._fenster()) { l.treffer++; l.gut = true; if (l.treffer >= l.noetig) this._fang(); else this._takt(); return true; }
    this._patzer(); return false;
  }
  _takt() { const l = this.lage; l.t = 0; l.takt = 0; this.getippt = false; bus.sende("angeln", { phase: "takt", gut: l.gut, treffer: l.treffer }); }
  // Zwei Patzer sind frei, erst beim dritten ist der Fisch weg
  _patzer() { const l = this.lage; l.gut = false; if (++this.patzer > 2) this._phase("weg", WEG); else this._takt(); }
  _fang() {
    const { B } = this, id = this.lage.fisch; this._phase("fang", FANG); this.getippt = false;
    if (B.nimmMit(id)) B.R.quests?.melde?.("nimm", id, 1);                                       // für einen Auftrag zählt er auch bei voller Tasche
    B.uebe("angeln", id === "schillerwels" ? 3 : 1);
  }
  schritt(dt) {
    const l = this.lage; if (l.phase === "ruhe") return; l.t += dt;
    if (l.phase === "wurf") { if (l.t >= l.dauer) this._warten(); }
    else if (l.phase === "warten") {
      l.zupft = l.t > this.zupfen && l.t < this.zupfen + .35;
      if (l.t >= l.dauer) { this.getippt = false; this._phase("biss", 1.4 + this.B.punkte("angeln") * .01); }
    } else if (l.phase === "biss") { if (l.t >= l.dauer) { if (++this.verpasst > 2) this._phase("weg", WEG); else this._warten(); } }   // verschlafen: er kommt noch zweimal wieder
    else if (l.phase === "drill") { l.takt = Math.min(1, l.t / l.dauer); if (l.t >= l.dauer + NACHLAUF) this._patzer(); }
    else if (l.t >= l.dauer) { l.fisch = null; this._phase("ruhe"); }
  }
}

export class Berufe {
  constructor(R, { zufall = Math.random } = {}) { this.R = R; this.zufall = zufall; this.angeln = new Angeln(this); this.uhr = 0; this.zuletzt = null; }
  get s() { return this.R.stand; }
  hat(b) { return this.s.berufe[b] > 0; }
  punkte(b) { return this.s.berufe[b] || 0; }
  lerne(b) { if (!BERUFE[b] || this.hat(b)) return false; this.s.berufe[b] = 1; bus.sende("beruf", { beruf: b, punkte: 1, neu: true }); bus.sende("speichern", {}); return true; }
  /** Punkte sammeln: anfangs bei jedem Mal, später seltener, höchstens 50 */
  uebe(b, n = 1, sicher = false) {
    const p = this.punkte(b); if (!p || p >= HOECHSTPUNKTE) return false;
    if (!sicher && this.zufall() > (p < 20 ? 1 : p < 35 ? .75 : .5)) return false;
    this.s.berufe[b] = Math.min(HOECHSTPUNKTE, p + n); bus.sende("beruf", { beruf: b, punkte: this.s.berufe[b] }); bus.sende("speichern", {}); return true;
  }

  // ----- Sammeln -----
  /** Quest 38 verlangt Pigmente, Sammeln ist aber freiwillig: Dann geht es auch ungelernt. */
  darfPfluecken() { const q = this.s.quests; return this.hat("sammeln") || q["8"]?.z === "an" || q["38"]?.z === "an"; }
  /** Einmal nach dem Pflücken rufen. Rückgabe: [[id, n]] */
  pfluecke(ding) {
    if (!ding || (this.zuletzt === ding && this.uhr < 1)) return []; this.zuletzt = ding; this.uhr = 0;
    const id = ding.d?.gibt || PIGMENTE[ding.d?.farbe ?? ding.farbe ?? 0]; if (!DINGE[id]) return [];
    const n = 1 + (this.hat("sammeln") && this.zufall() < .1 + this.punkte("sammeln") * .012 ? 1 : 0);
    const k = this.nimmMit(id, n); if (!k) return []; this.uebe("sammeln"); return [[id, k]];
  }
  /** In die Tasche damit, notfalls nur eins. Was ein Auftrag gerade braucht, passt auch in eine volle Tasche. Rückgabe: Anzahl, 0 wenn nichts ging. */
  nimmMit(id, n = 1) {
    const S = this.R.sachen; if (!S.passt(id, n)) n = 1; if (S.passt(id, n)) return S.gib(id, n) ? n : 0;
    if (!this.R.quests?.brauchtSache?.(id)) { bus.sende("meldung", { text: "Die Tasche ist voll. In jedem Laden wirst du etwas los.", symbol: "tasche" }); return 0; }
    S._leg(id, n); bus.sende("beute", { id, n }); bus.sende("speichern", {}); return n;
  }
  pflueckt(ding) { return this.pfluecke(ding); }

  // ----- Färben -----
  /** Bekannte Rezepte als Kennungen */
  rezepte() { if (!this.hat("faerben")) return []; return Object.keys(REZEPTE).filter((id) => { const r = REZEPTE[id]; return this.s.rezepte.includes(id) || (!r.lernen && this.punkte("faerben") >= r.ab); }); }
  /** Was noch kommt: [{id, ab}] oder [{id, lernen:true}] */
  spaeter() { const da = this.rezepte(); return Object.keys(REZEPTE).filter((id) => !da.includes(id)).map((id) => (REZEPTE[id].lernen ? { id, lernen: true } : { id, ab: REZEPTE[id].ab })); }
  /** null, wenn es geht, sonst der Grund als kurzer Satz */
  warumNicht(id) {
    const r = REZEPTE[id], S = this.R.sachen; if (!r || !this.rezepte().includes(id)) return "Das Rezept kennst du noch nicht.";
    if (r.umhang != null) { const u = this.s.an.umhang; if (!u) return "Dafür musst du einen Umhang tragen."; if (this.s.merk.umhangfarbe?.[u] === r.umhang) return "Der Umhang hat diese Farbe schon."; }
    for (const [z, n] of r.zutaten) if (S.zahl(z) < n) return `Es fehlt ${DINGE[z].name}.`;
    return null;
  }
  kann(id) { return this.warumNicht(id) === null; }
  ruehre(id) {
    const grund = this.warumNicht(id); if (grund) { bus.sende("meldung", { text: grund, symbol: "faerben" }); return false; }
    const r = REZEPTE[id], S = this.R.sachen; for (const [z, n] of r.zutaten) S.nimmWeg(z, n);
    if (r.umhang != null) { const u = this.s.an.umhang; (this.s.merk.umhangfarbe ||= {})[u] = r.umhang; bus.sende("anlegen", { platz: "umhang", id: u }); }
    else S.lohne(...r.ergibt);
    // Leichte Rezepte bringen Geübten nur noch manchmal etwas
    if (this.punkte("faerben") < r.ab + 18 || this.zufall() < .35) this.uebe("faerben");
    this.R.quests?.melde?.("benutze", id, 1); bus.sende("speichern", {}); return true;
  }
  /** Umhang wieder in der ursprünglichen Farbe, kostenlos */
  entfaerbe() { const u = this.s.an.umhang; if (this.s.merk.umhangfarbe?.[u] == null) return false; delete this.s.merk.umhangfarbe[u]; bus.sende("anlegen", { platz: "umhang", id: u }); bus.sende("speichern", {}); return true; }

  schritt(dt) { this.uhr += dt; this.angeln.schritt(dt); }
}

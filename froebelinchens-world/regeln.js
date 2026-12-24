// Fröbelinchens World – hält Stand, Kampf, Quests, Sachen, Berufe und die Mühle zusammen (ohne three.js, läuft in Node).
import { bus } from "./bus.js";
import { gegendName } from "./karte.js";
import { Kampf, platz } from "./kampf.js";
import { Instanz } from "./instanz.js";
import { Questlauf } from "./questlauf.js";
import { Sachen } from "./sachen.js";
import { Berufe } from "./berufe.js";
import { AUFSTELLUNG, FARBQUELLEN, HELDEN } from "./werte.js";
const { hypot } = Math;

export class Regeln {
  constructor(stand, { saat } = {}) {
    this.stand = stand; this.zeit = 0; this.dinge = []; this.tut = null; this.uhr = 0; this.seitSpeichern = 0; this.sichern = false; stand.merk ||= {}; stand.merk.quellen ||= []; stand.quests ||= {};
    this.kampf = new Kampf({
      held: stand.held, stufe: stand.stufe, ep: stand.ep, leben: stand.leben, x: stand.pos?.x ?? 0, z: stand.pos?.z ?? 86, saat, umfeld: {
        werte: () => this.sachen?.werte(), talente: () => this.stand.talente, belegt: () => this.stand.belegt, besiegt: (w) => this.#besiegt(w),
        da: (w) => !w.quest || !!this.quests && this.quests.status(w.quest) === "an" && (this.quests.braucht?.("besiege", w.art) ?? true),
        gebraucht: (art) => !!this.quests?.braucht?.("besiege", art), funkelt: (x, z) => this.funkelt(x, z), quelle: (x, z) => this.instanz.quelle() || this.quelle(x, z),
      },
    });
    this.sachen = new Sachen(this); this.berufe = new Berufe(this); this.instanz = new Instanz(this); this.quests = new Questlauf(this);
    const orte = stand.merk.selten ||= {}; for (const e of AUFSTELLUNG) { const o = e.orte?.[(orte[e.art] || 0) % e.orte.length], w = this.kampf.stelle(o ? { ...e, x: o[0], z: o[1] } : e); w.orte = e.orte; }
    this.kampf.werteNeu(); if (stand.leben > 0) this.held.leben = Math.min(stand.leben, this.held.max); else this.held.leben = this.held.max; const p = platz(this.held.x, this.held.z); this.kampf.setze(this.held, p.x, p.z); this.instanz.lade(); this.gegend = gegendName(p.x, p.z);
    this.ab = ["quest", "aufstieg", "beute", "knoepfe", "anlegen", "beruf", "auferstanden", "kampfaus"].map((n) => bus.hoere(n, () => { this.sichern = true; }));
    this.ab.push(bus.hoere("treffer", (d) => { if (d.an === this.held && d.wert) this.#brichAb(); }), bus.hoere("tot", () => this.#brichAb())); this.#gleicheAb();
  }
  ende() { for (const f of this.ab) f(); this.ab = []; this.quests.ende(); }                          // vor einem anderen Spielstand
  get held() { return this.kampf.held; }

  // ---------- Orte ----------
  funkelt(x, z) { for (const [a, b, r] of this.quests?.flaechen() || []) if (hypot(x - a, z - b) < r) return true; return false; }
  quellen() { return FARBQUELLEN.filter((q, i) => !i || this.stand.merk.quellen.includes(q.id)); }
  quelle(x, z) { return this.quellen().reduce((a, b) => (hypot(a.x - x, a.z - z) <= hypot(b.x - x, b.z - z) ? a : b)); }
  versetze(x, z) { const p = platz(x, z); this.#brichAb(); this.kampf.setze(this.held, p.x, p.z); this.#gleicheAb(); }

  // ---------- Handeln ----------
  wirke(id) {                                                                     // Fähigkeit; ohne Gegner in der Nähe übt man an der Strohpuppe
    this.#brichAb(); const h = this.held, p = !this.kampf.imKampf && this.dinge.find((d) => d.art === "puppe" && d.da !== false && hypot(d.x - h.x, d.z - h.z) <= d.r); if (p && !this.kampf.ziel && id === HELDEN[h.art].faehigkeiten[0]) return this.benutze(p); return this.kampf.wirke(id);
  }
  reite(an = !this.held.reitet) { const s = this.stand; if (!an) return this.kampf.reite(null); if (!s.reittiere?.length || this.instanz.an) return false; return this.kampf.reite(s.reittiere.includes(s.tier) ? s.tier : s.reittiere.at(-1)); }
  // Angetippt: Wesen, Person oder Ding. Läuft hin und handelt dort. false = geht nicht
  tippe(was) {
    if (!was || this.held.zustand === "tot") return false; this.#brichAb();
    if (was.seite) return was.seite === "grau" ? !!this.kampf.waehle(was) : false;
    if (was.art && HELDEN[was.art] === undefined && was.r !== undefined && was.figur === undefined) return this.benutzbar(was) ? this.kampf.laufe(was.d?.steh || was, was.d?.steh ? .6 : was.r * .85, () => this.benutze(was)) : false;
    const da = () => this.quests.personen().find((p) => p.id === was.id), p = da(); if (!p || p.da === false) return false;
    return this.kampf.laufe({ get x() { return (da() || p).x; }, get z() { return (da() || p).z; } }, 2.3, () => { if (!this.kampf.imKampf) this.quests.sprich(was.id); });
  }
  benutzbar(d) { return !!d && d.da !== false && d.d?.brauch !== false && (!d.benutzt || d.d?.brauch === true); }
  benutze(d) {
    const h = this.held; if (!this.benutzbar(d) || h.zustand === "tot" || this.kampf.imKampf || this.tut || hypot(d.x - h.x, d.z - h.z) > d.r + .4) return false;
    if (d.art === "puppe" && !this.kampf.uebe(HELDEN[h.art].faehigkeiten[0], d)) return false;
    if (!(d.dauer > 0)) { this.#fertig(d); return true; }
    this.kampf.halt(); this.tut = { ding: d, t: 0, dauer: d.dauer }; if (d.art !== "puppe") h.tat = { art: "benutzen", t: 0, dauer: d.dauer }; return true;
  }
  #brichAb() { if (!this.tut) return; this.tut = null; if (this.held.tat?.art === "benutzen") this.held.tat = null; }
  #fertig(d) { this.tut = null; if (d.art === "tor" && !this.instanz.betritt()) bus.sende("meldung", { text: "Das Tor rührt sich nicht. Noch nicht.", symbol: "tor" }); this.quests.benutzt(d); bus.sende("benutzt", { ding: d }); this.sichern = true; }
  #besiegt(w) {
    this.instanz.besiegt(w); if (!w.beschworen) for (const [id, n] of this.sachen.beute(w)) id === "knoepfe" ? this.sachen.knoepfe(n) : this.sachen.gib(id, n);
    if (w.orte) { const s = this.stand.merk.selten, i = s[w.art] = ((s[w.art] || 0) + 1) % w.orte.length; w.heim = { x: w.orte[i][0], z: w.orte[i][1] }; }
    this.quests.besiegt(w); this.sichern = true;
  }

  // ---------- Schritt ----------
  #gleicheAb() { const s = this.stand, h = this.held; s.stufe = h.stufe; s.ep = this.kampf.ep; s.leben = Math.round(h.leben); s.pos = { x: Math.round(h.x * 100) / 100, z: Math.round(h.z * 100) / 100 }; }
  schritt(dt, eingabe) {
    dt = Math.min(dt, .25); this.zeit += dt; this.stand.gespielt = (this.stand.gespielt || 0) + dt; const e = this.kampf.eingabe; e.x = eingabe?.x || 0; e.z = eingabe?.z || 0; if (this.tut && (hypot(e.x, e.z) > .04 || this.kampf.imKampf)) this.#brichAb();
    this.kampf.schritt(dt); if (this.tut && (this.tut.t += dt) >= this.tut.dauer) this.#fertig(this.tut.ding);
    this.instanz.schritt(dt); this.quests.schritt(dt); this.sachen.schritt(dt); this.berufe.schritt(dt); const s = this.stand, h = this.held; s.stufe = h.stufe; s.ep = this.kampf.ep; s.leben = Math.round(h.leben);
    if ((this.uhr += dt) >= .5) {
      this.uhr = 0; this.#gleicheAb(); const g = gegendName(h.x, h.z); if (g !== this.gegend) { this.gegend = g; bus.sende("gegend", { name: g }); }
      for (const q of FARBQUELLEN) if (hypot(q.x - h.x, q.z - h.z) < 9 && q !== FARBQUELLEN[0] && !this.stand.merk.quellen.includes(q.id)) { this.stand.merk.quellen.push(q.id); this.sichern = true; bus.sende("meldung", { text: q.name + " gefunden", symbol: "quelle" }); }
    }
    this.seitSpeichern += dt; if (this.sichern && this.seitSpeichern > 1 || this.seitSpeichern > 20) { this.sichern = false; this.seitSpeichern = 0; this.#gleicheAb(); bus.sende("speichern", {}); }
  }
}

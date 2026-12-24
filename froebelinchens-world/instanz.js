// Fröbelinchens World – die Wundermühle, in Überberg der Große Keller: drei Räume, Tore, Gefährten, Wellen und Bosse (ohne three.js).
// Fortschritt steht in stand.merk.muehle (Keller: merk.keller) = { an, raum (so viele Räume sind geschafft), lauf, stark } und wird nach jedem Boss gespeichert.
import { bus } from "./bus.js";
import { hindernis, rasterNeu } from "./karte.js";
import { HELDEN } from "./werte.js";
import { ZWEI } from "./gebiet.js";
import { RAEUME2, TORE2, INSTANZ2 } from "./werte2.js";
const { hypot, sin, cos, min, max } = Math;

export const RAEUME = ZWEI ? RAEUME2 : [
  { x: 62, z: -132, r: 12, ein: { x: 61, z: -122.5 }, boss: "mahlsteine", paar: ["mahlsteinA", "mahlsteinB"], wellen: [["waechter", "waechter"], ["fluse", "fluse", "fluse", "waechter"], ["waechter", "motte", "motte"]] },
  { x: 90, z: -146, r: 12, ein: { x: 79.5, z: -140.8 }, boss: "mehlmotte", wellen: [["motte", "motte", "motte"], ["waechter", "waechter", "motte"], ["waechter", "waechter", "waechter"]], kegel: [[84.5, -141.5], [95.5, -141.5], [84.5, -150.5], [95.5, -150.5]] },
  { x: 66, z: -161, r: 12, ein: { x: 75, z: -155.5 }, boss: "mueller", wellen: [["waechter", "waechter", "fluse", "fluse"], ["waechter", "motte", "waechter", "motte"], ["waechter", "waechter", "waechter", "fluse"]] },
];
// Torblätter gibt es nur einmal, auch wenn ein anderer Spielstand geladen wird. offen: 0..1, zu ist das Hindernis
const tor = (id, x, z, w) => ({ id, x, z, w, offen: 0, zu: hindernis({ x, z, b: 2.2, t: 1.3, w }) });
const TORE = (ZWEI ? TORE2 : [["eingang", 60, -119, 0], ["tor1", 76, -139, Math.atan2(28, -14)], ["tor2", 78, -153.5, Math.atan2(-24, -15)]]).map((t) => tor(...t));
// quest: welche Quest ein Boss abschließt · frei: ab dieser fertigen Quest darf man wiederholen · stufe der Gegner, bossstufe weicht ab, starkstufe gilt in Wiederholungen
export const PLAN = ZWEI ? INSTANZ2 : { quest: { mahlsteine: 36, mehlmotte: 36, mueller: 37 }, frei: 39, stufe: 9, bossstufe: { mueller: 10 }, starkstufe: 10, mitte: { x: 72, z: -146 }, merk: "muehle", fertig: "Die Wundermühle steht still." };
const NRN = [...new Set(Object.values(PLAN.quest))], LETZTE = PLAN.quest[RAEUME[2].boss];
// Gegner sind auf drei Helden ausgelegt; stark gilt für Wiederholungen nach dem Fest
const MASS = { welle: { leben: 2.3, schlag: 1.15 }, boss: { leben: 1.1, schlag: 1.3 }, stark: { leben: 1.35, schlag: 1.25 } };

export class Instanz {
  constructor(R) {
    this.R = R; this.gegner = []; this.pause = 0; this.welle = -1; this.bosse = null;
    this.tore = TORE;
  }
  get lage() { const m = (this.R.stand.merk ||= {}); return (m[PLAN.merk] ||= { an: false, raum: 0, lauf: 0, stark: false }); }
  get an() { return this.lage.an; }
  get gefaehrten() { return this.R.kampf.gefaehrten(); }
  get imRaum() { const r = RAEUME[this.lage.raum]; return this.an && !!r && hypot(this.R.held.x - r.x, this.R.held.z - r.z) < r.r + 1.5; }
  #status(nr) { return this.R.quests?.status(nr); }
  // Für die Anzeige: { nr, von, boss } der laufenden Welle oder null
  get anzeige() { const r = RAEUME[this.lage.raum]; return this.an && r && this.welle >= 0 ? { nr: this.welle + 1, von: r.wellen.length + 1, boss: this.bosse ? r.boss : null } : null; }
  darf() { return NRN.some((n) => this.#status(n) === "an") || this.#status(PLAN.frei) === "fertig"; }
  // Bis zu welchem Raum reicht der Auftrag?
  #offenBis() { if (this.lage.lauf > 0 || this.#status(PLAN.frei) === "fertig") return 3; return ["an", "bereit", "fertig"].includes(this.#status(LETZTE)) ? 3 : 2; }

  gefaehrtenAn(an = true) {
    const k = this.R.kampf, da = k.gefaehrten(); if (!an) { for (const f of da) k.entferne(f); return []; }
    if (!da.length) for (const id of Object.keys(HELDEN)) if (id !== this.R.stand.held) k.gefaehrte(id); return k.gefaehrten();
  }
  // Am Tor: true, wenn es aufgeht
  betritt() {
    const l = this.lage, neu = l.raum >= 3 && this.#status(PLAN.frei) === "fertig"; if (this.an && !neu) { this.gefaehrtenAn(); return true; } if (!this.darf()) return false;
    if (neu) { l.raum = 0; l.lauf = (l.lauf || 0) + 1; l.stark = true; } l.an = true; this.#raeume(); this.gefaehrtenAn(); bus.sende("speichern", {}); return true;
  }
  verlasse() { if (!this.an) return; this.lage.an = false; this.#raeume(); this.gefaehrtenAn(false); bus.sende("speichern", {}); }
  // Nach dem Laden eines Spielstands
  lade() { if (this.an) { const h = this.R.held; if (hypot(h.x - PLAN.mitte.x, h.z - PLAN.mitte.z) < 46) this.gefaehrtenAn(); else this.lage.an = false; } this.#tore(9); }
  // Wer hier umfällt, fängt am Eingang des Raums neu an, geschaffte Wellen bleiben geschafft
  quelle() { if (!this.an || !this.imRaum && !this.gegner.length) return null; const r = RAEUME[min(2, this.lage.raum)], w = this.welle; this.#raeume(); this.welle = max(-1, w - 1); this.lage.hilfe = min(4, (this.lage.hilfe || 0) + 1); return { ...r.ein, genau: true }; }
  #raeume() { for (const w of this.gegner) if (!w.fort) this.R.kampf.entferne(w); this.gegner = []; this.bosse = null; this.welle = -1; this.pause = 0; }

  #stelle(raum, arten, boss) {
    const mild = 1 - .1 * (this.lage.hilfe || 0);                                // wer im selben Raum öfter umfällt, bekommt es still etwas leichter
    const m = boss ? MASS.boss : MASS.welle, st = this.lage.stark ? MASS.stark : { leben: 1, schlag: 1 }, S = this.lage.stark ? PLAN.starkstufe : PLAN.bossstufe[boss] || PLAN.stufe, h = this.R.held, d = hypot(raum.x - h.x, raum.z - h.z) || 1;
    const vx = d > 2 ? (raum.x - h.x) / d : 0, vz = d > 2 ? (raum.z - h.z) / d : -1;                            // sie kommen von der anderen Seite des Raums
    return arten.map((art, i) => { const q = (i - (arten.length - 1) / 2) * 3.2, t = boss ? 3 : 6; const w = this.R.kampf.stelle({ art, x: raum.x + vx * t - vz * q, z: raum.z + vz * t + vx * q, stufe: S, gruppe: PLAN.merk, einmal: true, leben: m.leben * st.leben, schlag: m.schlag * st.schlag * mild, mild, leine: 30, raum, sofort: true }); this.gegner.push(w); return w; });
  }
  #naechste() {
    const l = this.lage, r = RAEUME[l.raum]; this.welle++;
    if (this.welle < r.wellen.length) { this.#stelle(r, r.wellen[this.welle]); bus.sende("welle", { nr: this.welle + 1, von: r.wellen.length + 1, raum: l.raum }); return; }
    this.bosse = this.#stelle(r, r.paar || [r.boss], r.boss); if (this.bosse.length > 1) { this.bosse[0].partner = this.bosse[1]; this.bosse[1].partner = this.bosse[0]; for (const b of this.bosse) b.muede = ZWEI || l.stark; }   // müde: steht jedes Mal mit weniger Leben auf, sonst findet ein Heiler allein kein Ende
    bus.sende("welle", { nr: this.welle + 1, von: r.wellen.length + 1, raum: l.raum, boss: r.boss });
  }
  besiegt(w) {
    const i = this.gegner.indexOf(w); if (i < 0) return; this.gegner.splice(i, 1); this.pause = 2.2;
    if (!this.bosse || !this.bosse.includes(w) || this.bosse.some((b) => b.zustand !== "bunt" && !b.fort)) return;
    const l = this.lage, r = RAEUME[l.raum]; l.raum++; l.hilfe = 0; this.welle = -1; this.bosse = null; if (this.#status(PLAN.quest[r.boss]) === "an") this.R.quests.melde("instanz", r.boss, 1, {}); if (l.raum >= 3) bus.sende("meldung", { text: PLAN.fertig, symbol: PLAN.symbol || "muehle" }); bus.sende("speichern", {});
  }
  #tore(dt) {
    const l = this.lage, bis = this.#offenBis(), auf = [this.an, l.raum > 0, l.raum > 1 && bis > 2]; let neu = false;
    this.tore.forEach((t, i) => { const a = auf[i] || (i && !this.an && l.raum >= 3); t.offen = max(0, min(1, t.offen + (a ? dt : -dt) / 1.4)); const zu = t.offen < .6; if (zu !== t.zu.an) { t.zu.an = zu; neu = true; } }); if (neu) rasterNeu();
  }
  schritt(dt) {
    this.#tore(dt); if (!this.an) return; const l = this.lage, h = this.R.held;
    if (hypot(h.x - PLAN.mitte.x, h.z - PLAN.mitte.z) > 50 && !this.R.kampf.imKampf) { this.verlasse(); return; } if (h.zustand === "tot") return;
    if (l.raum >= this.#offenBis() || l.raum >= 3 || this.gegner.length) return; const r = RAEUME[l.raum];
    if (!this.R.kampf.imKampf && hypot(h.x - r.x, h.z - r.z) < r.r - 3 && (this.pause -= dt) <= 0) this.#naechste();
  }
}

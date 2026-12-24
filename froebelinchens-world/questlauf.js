// Ablauf der Quests: Zustände, Zähler, Gespräche, Rätsel, Begleitung und alles, was die benutzbaren Dinge tun. Ohne three.js.
import { bus } from "./bus.js";
import { gehe, begehbar } from "./karte.js";
import { QUESTS, NUMMERN, KAPITEL, BRIEF, BAUMSPRUCH } from "./quests.js";
import { PERSONEN } from "./personen.js";
import { DINGPLAETZE, BALLONE, QUELLEN } from "./orte-daten.js";
import { TAGEWERKE, NACH_ID, auswahl, tagNummer } from "./tagewerk.js";
import { SZENEN } from "./szenen.js";
import { DINGE } from "./sachen.js";
import { epQuest, AUFSTELLUNG } from "./werte.js";

const { hypot, min, max } = Math, HELDEN = ["giraffe", "leo", "hase"], RUF_JE_QUEST = 9, RUF_JE_TAG = 5;
const BLEIBT = new Set(["glocke", "kiste", "lavendel", "laterne", "mehlspur"]);              // benutzt bleibt benutzt, auch nach der Quest
const STEHT = new Set(["glocke", "kiste", "lavendel", "laterne", "hohlbaum", "klangpilz", "bienenstock", "herzbaum", "feuerwerk", "entenmutter"]);   // immer zu sehen
const HAND = new Set(["nimm", "benutze", "lerne"]);                                          // Zielarten, die über Dinge zählen
const LATERNE_FRIST = 25, KUEKEN_WEIT = 13, BAUM_LEBEN = 20;                                 // Sekunden, die ein Gegner am Stamm rütteln darf
const WELLEN = [[["motte", 0], ["motte", 7]], [["motte", 0], ["waechter", 7], ["motte", 14]], [["waechter", 0], ["motte", 7], ["waechter", 14]]];
const TON = .75;                                                                             // Sekunden je Klangpilz

export class Questlauf {
  constructor(R, { zufall = Math.random, heute = () => tagNummer() } = {}) {
    this.R = R; this.zufall = zufall; this.heute = heute; this.zeit = 0; this.takt = 0; this.rede = {}; this.wuchs = new Map(); this.lauf = {};
    this.s.quests ||= {}; this.s.merk ||= {}; this.s.tag ||= {};
    for (const d of DINGPLAETZE) R.dinge.push({ was: d.art, quest: 0, dauer: 0, ...d, da: true, benutzt: false, d: { ...d.d, brauch: false } });
    this.ding = new Map(R.dinge.map((d) => [d.id, d]));
    this.ab = [bus.hoere("tot", () => this.abbruch())];
    this.heile(); this.frisch();
  }
  ende() { for (const f of this.ab) f(); }
  get s() { return this.R.stand; }
  get held() { return this.R.held; }

  // ---------- Zustand ----------
  /** Stände aus jeder Lage wieder brauchbar machen: fehlende Zähler, erfüllte, aber nicht gemeldete Quests, verwaiste Merker. */
  heile() {
    for (const k of Object.keys(this.s.quests)) {
      const q = QUESTS[k], e = this.s.quests[k]; if (!q) continue; e.d ||= {}; e.n = q.ziele.map((z, i) => min(z.n, max(0, +(e.n || [])[i] || 0)));
      if (e.z === "fertig") continue;
      for (const f of q.beiAnnahme || []) this.frei(f);
      if (+k === 19 && e.n[1]) this.frei("reittier:blitz");
      if (+k === 28 && !(e.d.baum >= 0)) e.d.baum = this.wuerfel(5);
      if (+k === 31 && e.d.folge?.length !== 4) e.d.folge = this.gemischt([0, 1, 2, 3]);
      if (+k === 29) e.n[0] = min(5, (e.d.weg || []).length);
      e.z = this.erfuellt(q, e) ? "bereit" : "an";
    }
    if (this.s.verfolgt && !this.laeuft(this.s.verfolgt) && !this.tagLaeuft(this.s.verfolgt)) this.s.verfolgt = null;
  }
  wuerfel(n) { return min(n - 1, Math.floor(this.zufall() * n)); }
  gemischt(l) { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = this.wuerfel(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }
  erfuellt(q, e) { return q.ziele.every((z, i) => e.n[i] >= z.n); }
  stand(nr) { return this.s.quests[nr]; }
  laeuft(nr) { const z = this.stand(nr)?.z; return z === "an" || z === "bereit"; }
  /** Fehlt nur noch die Stufe? Dann die nötige Stufe, sonst 0. */
  fehltStufe(nr) { const q = QUESTS[nr]; return !this.stand(nr) && this.vorher(q) && this.s.stufe < q.stufe - 1 ? q.stufe - 1 : 0; }
  vorher(q) { return q.nach.every((n) => this.stand(n)?.z === "fertig"); }
  status(nr) {
    const q = QUESTS[nr]; if (!q) return "zu"; const e = this.stand(nr); if (e) return e.z;
    return this.vorher(q) && this.s.stufe >= q.stufe - 1 ? "offen" : "zu";
  }
  /** Bei wem gibt man ab? Quest 32 hängt von der Entscheidung ab. */
  abgabe(nr) { return this.stand(nr)?.d?.an || QUESTS[nr].an; }
  fertige() { return NUMMERN.filter((n) => this.stand(n)?.z === "fertig"); }
  /** So viele Lichter schwimmen in der Wunschquelle. */
  lichter() { return this.fertige().length; }
  /** Was in der Welt schon lebendiger geworden ist: [{ nr, wirkung }] */
  wirkungen() { return this.fertige().map((nr) => ({ nr, wirkung: QUESTS[nr].wirkung })); }
  flaechen() { const r = []; for (const n of this.fertige()) r.push(...QUESTS[n].flaeche); for (const id of this.s.merk.schaetze || []) { const d = this.ding.get(id); if (d) r.push([d.x, d.z, 6]); } return r; }
  aktiv(q, e, i) { return e.z === "an" && e.n[i] < q.ziele[i].n && (!q.ziele[i].dann || q.ziele.slice(0, i).every((z, j) => e.n[j] >= z.n)); }
  *offeneZiele() {
    for (const nr of NUMMERN) { const e = this.stand(nr); if (e?.z !== "an") continue; const q = QUESTS[nr]; for (let i = 0; i < q.ziele.length; i++) if (this.aktiv(q, e, i)) yield { nr, q, e, i, z: q.ziele[i] }; }
    if (this.tagDa()) for (const e of this.s.tag.liste) { const t = NACH_ID[e.id]; if (t && !e.fertig) yield { nr: 0, tag: e, t, z: t.ziel }; }
  }
  passt(z, art, was) { return (z.art === art || HAND.has(z.art) && HAND.has(art)) && (z.was === was || z.was === "fisch" && !!DINGE[was]?.fisch); }
  braucht(art, was) { for (const o of this.offeneZiele()) if (this.passt(o.z, art, was)) return true; return false; }

  // ---------- Annehmen und Abgeben ----------
  nimm(nr) {
    nr = +nr; const q = QUESTS[nr]; if (!q || this.status(nr) !== "offen") return false;
    const e = this.s.quests[nr] = { z: "an", n: q.ziele.map(() => 0), d: {} };
    for (const f of q.beiAnnahme || []) this.frei(f);
    if (nr === 28) e.d.baum = this.wuerfel(5);
    if (nr === 30) e.n[0] = min(q.ziele[0].n - 1, this.s.merk.motten || 0);
    if (nr === 31) e.d.folge = this.gemischt([0, 1, 2, 3]);
    if (nr === 38) q.ziele.forEach((z, i) => { if (this.R.sachen?.zahl(z.was) > 0 && this.R.sachen.nimmWeg(z.was, 1) !== false) e.n[i] = 1; });
    if (nr === 40) q.ziele.forEach((z, i) => { if (this.s.merk.befreit?.[z.was]) e.n[i] = 1; });
    if (!q.frei || !this.s.verfolgt) this.s.verfolgt = nr;
    this.sendeQuest(nr, "an"); this.pruefe(nr); this.frisch(); return true;
  }
  pruefe(nr) {
    const e = this.stand(nr); if (e.z !== "an" || !this.erfuellt(QUESTS[nr], e)) return false;
    e.z = "bereit"; this.sendeQuest(nr, "bereit"); return true;
  }
  sendeQuest(nr, was) {
    bus.sende("quest", { nr, was });
    if (was !== "fort") { const sz = SZENEN.find((x) => x.wann.quest === nr && x.wann.was === was); if (sz) bus.sende("szene", { id: sz.id }); }
   
  }
  /** Lohn, wie ihn dieser Held bekommt: { ep, knoepfe, dinge, wahl, ruf, frei } */
  lohn(nr) {
    const q = QUESTS[nr], l = q.lohn, mein = (id) => !DINGE[id]?.held || DINGE[id].held === this.s.held, e = this.stand(nr), ruf = { [KAPITEL[q.kapitel - 1].gegend]: RUF_JE_QUEST };
    for (const g in l.ruf || {}) ruf[g] = (ruf[g] || 0) + l.ruf[g];
    let knoepfe = l.knoepfe || 0; if (l.zeit && e?.d.zeit) knoepfe = l.zeit.find(([t]) => e.d.zeit <= t)[1];
    return { ep: epQuest(q.stufe), knoepfe, dinge: (l.dinge || []).filter(([id]) => mein(id)), wahl: (l.wahl || []).filter(mein), ruf, frei: l.frei || [] };
  }
  gibAb(nr, wahl) {
    nr = +nr; const q = QUESTS[nr], e = this.stand(nr); if (!q || e?.z !== "bereit") return false;
    const l = this.lohn(nr); if (l.wahl.length && !l.wahl.includes(wahl)) return false;
    e.z = "fertig"; e.d = e.d.an ? { an: e.d.an } : {}; if (this.s.verfolgt === nr) this.s.verfolgt = null;
    if (l.knoepfe) this.knoepfe(l.knoepfe);
    for (const [id, n] of l.dinge) this.gib(id, n); if (l.wahl.length) this.gib(wahl, 1);
    for (const g in l.ruf) this.ruf(g, l.ruf[g]); for (const f of l.frei) this.frei(f);
    this.R.kampf?.gibEp?.(l.ep);
    for (const [x, z, r] of q.flaeche) bus.sende("farbe", { x, z, r });
    this.sendeQuest(nr, "fertig"); this.frisch(); return true;
  }
  gib(id, n) { const S = this.R.sachen; if (S?.lohne) S.lohne(id, n); else S?.gib(id, n); }
  knoepfe(n) { const S = this.R.sachen; if (S?.knoepfe) S.knoepfe(n); else { this.s.knoepfe += n; bus.sende("knoepfe", { n }); } }
  ruf(g, n) { this.s.ruf[g] = (this.s.ruf[g] || 0) + n; }
  frei(f) {
    const [art, id] = f.split(":"), s = this.s;
    if (art === "beruf") { if (s.berufe[id] === undefined) { if (this.R.berufe?.lerne) this.R.berufe.lerne(id); else s.berufe[id] = 1; } }
    else if (art === "reittier") { if (!s.reittiere.includes(id)) s.reittiere.push(id); }
    else if (art === "tier") s.tier = id;
    else if (art === "ballon") s.ballon = true;
    else if (art === "rezept") { if (!s.rezepte.includes(id)) s.rezepte.push(id); }
    else if (art === "titel") s.titel = id;
    else if (art === "tasche") { if (this.R.sachen?.erweitere) this.R.sachen.erweitere(24); else s.plaetze = max(24, s.plaetze); }
    else s.merk[f] = true;
  }

  // ---------- Zählen ----------
  zaehle(o, n = 1) {
    const { z } = o; if (o.tag) { o.tag.n = min(z.n, o.tag.n + n); if (o.tag.n >= z.n) this.tagFertig(o.tag, o.t); else bus.sende("quest", { nr: o.tag.id, was: "fort" }); return; }
    o.e.n[o.i] = min(z.n, o.e.n[o.i] + n); if (!this.pruefe(o.nr)) this.sendeQuest(o.nr, "fort"); this.neu = true;
  }
  /** Allgemeine Meldung. Dinge laufen über benutzt(), Gegner über besiegt(). */
  melde(art, was, n = 1, d = {}) {
    if (d.ding && !d.innen) return this.benutzt(d.ding); if (d.wesen && art === "besiege") return this.besiegt(d.wesen);
    let traf = false; for (const o of [...this.offeneZiele()]) if (this.passt(o.z, art, was)) { this.zaehle(o, n); traf = true; }
    if (this.neu) this.frisch(); return traf;
  }
  besiegt(w) {
    if (w.selten) (this.s.merk.befreit ||= {})[w.art] = true;
    if (w.art === "motte" && this.stand(29) && !this.stand(30)) this.s.merk.motten = (this.s.merk.motten || 0) + 1;
    for (const o of [...this.offeneZiele()]) {
      const { z } = o;
      if (z.art === "besiege" && (z.was === w.art || z.was === "selten" && w.selten)) this.zaehle(o);
      else if (z.aus?.includes(w.art)) {                                                     // getragene Teile: erster Gegner 50 %, zweiter sicher
        const pech = this.s.merk.pech ||= {}, k = o.tag ? o.tag.id : o.nr;
        if (pech[k] || this.zufall() < .5) { pech[k] = 0; this.zaehle(o); bus.sende("meldung", { text: z.text, symbol: z.symbol, teil: true }); } else pech[k] = 1;
      }
    }
    if (this.neu) this.frisch();
  }

  // ---------- Dinge ----------
  /** Setzt je Ding, ob es da, benutzt und gerade nützlich ist. Alles folgt aus dem Stand, darum übersteht es jedes Neuladen. */
  frisch() {
    this.neu = false; const s = this.s, merk = s.merk, ziele = [...this.offeneZiele()];
    for (const d of this.R.dinge) {
      if (d.eigen) continue;                                                                 // gehört einem anderen Modul
      const e = d.quest ? this.stand(d.quest) : null, weg = e?.d?.weg, gewachsen = !(this.wuchs.get(d.id) > this.zeit);
      let brauch = false; for (const o of ziele) if (this.gilt(o, d)) { brauch = true; break; }
      let benutzt = !gewachsen, da = true;
      if (BLEIBT.has(d.art) && d.quest !== 10) { benutzt = e?.z === "fertig" || e?.z === "bereit" || !!weg?.includes(d.id); brauch &&= !benutzt; }
      else if (weg?.includes(d.id)) { benutzt = true; brauch = false; }
      if (d.quest && !STEHT.has(d.art)) da = brauch && !benutzt; else if (d.quest === 10) da = brauch;
      switch (d.art) {
        case "quelle": case "kueche": case "reiseschild": brauch = d.art !== "kueche" || s.berufe.faerben !== undefined; benutzt = false; break;
        case "ballon": brauch = !!s.ballon; benutzt = false; break;
        case "tor": brauch = this.laeuft(36) && s.quests[36].z === "an" || s.quests[37]?.z === "an" || s.quests[39]?.z === "fertig"; benutzt = brauch || s.quests[36]?.z === "fertig"; break;
        case "pigment": da = gewachsen; brauch ||= s.berufe.sammeln !== undefined; brauch &&= gewachsen; break;
        case "angelplatz": brauch = s.berufe.angeln !== undefined; benutzt = false; break;
        case "schatz": benutzt = !!merk.schaetze?.includes(d.id); brauch = !benutzt; break;
        case "puppe": benutzt = false; break;
        case "ente": { const z = s.quests[17]?.z; da = !!z; benutzt = false; if (z !== "an") brauch = false; else brauch = !e.d.da?.includes(d.id) && this.kueken(d).z === "schilf"; break; }
        case "entenmutter": da = this.status(17) !== "zu"; benutzt = false; brauch = false; break;
        case "herzbaum": brauch &&= !this.lauf.welle; benutzt = e?.z === "fertig"; break;
      }
      if (d.id === "flaschenpost") { const z = this.status(16); da = z !== "zu"; benutzt = z === "fertig"; brauch = z === "offen" || z === "bereit" || z === "an" && s.quests[16].n[0] >= 3; }
      d.da = da; d.benutzt = benutzt; d.d.brauch = brauch;
    }
  }
  gilt(o, d) {
    const z = o.z; if (z.ding) return z.ding === d.art && (z.farbe === undefined || z.farbe === d.farbe);
    if (!HAND.has(z.art) && z.was !== d.was) return false;
    return z.was === d.was || z.art === "raetsel" && z.was === "brief" && d.id === "flaschenpost";
  }
  verbrauche(d, o) { if (d.neu) this.wuchs.set(d.id, this.zeit + d.neu); else if (o?.e) (o.e.d.weg ||= []).push(d.id); }
  zielMit(art, was) { for (const o of this.offeneZiele()) if (this.passt(o.z, art, was)) return o; return null; }
  /** Ein Ding wurde fertig benutzt. Gibt true zurück, wenn etwas geschah. */
  benutzt(d) {
    if (!d || !d.da) return false; const s = this.s; let o, ok = true;
    switch (d.art) {
      case "quelle": this.R.kampf?.heile?.(this.held, this.held.max); if (d.id === "quelle-dorf") this.melde("benutze", "quelle"); break;
      case "puppe": this.melde("lerne", "puppe"); break;
      case "pigment": {
        if (!d.d.brauch) { ok = false; break; } const id = "pigment" + d.farbe, fahl = [...this.offeneZiele()].some((x) => x.nr === 38 && x.z.was === id);
        if (this.R.berufe) this.R.berufe.pfluecke(d); else this.gib(id, 1); if (fahl) this.R.sachen?.nimmWeg(id, 1);
        this.wuchs.set(d.id, this.zeit + d.neu); this.melde("nimm", "pigment"); this.melde("nimm", id); break; }
      case "angelplatz": ok = s.berufe.angeln !== undefined; if (ok) this.R.berufe?.angeln.start(d); break;
      case "kueche": ok = s.berufe.faerben !== undefined; if (ok) this.sende("aylin", [], null, null, { tafel: "faerben" }); break;
      case "ballon": ok = this.ballon(d); break;
      case "reiseschild": bus.sende("meldung", { text: d.d.text, symbol: "schild" }); break;
      case "tor": break;                                                                      // regeln.js öffnet die Mühle
      case "schatz": {
        const l = s.merk.schaetze ||= []; if (l.includes(d.id)) { ok = false; break; } l.push(d.id); this.knoepfe(25 + 5 * s.stufe);
        bus.sende("meldung", { text: d.d.witz, symbol: "schatz" }); bus.sende("farbe", { x: d.x, z: d.z, r: 6 }); break; }
      case "ente": ok = this.lockeKueken(d); break;
      case "entenmutter": case "bienenstock-leer": ok = false; break;
      case "hohlbaum": ok = this.klopfe(d); break;
      case "klangpilz": ok = this.tippePilz(d); break;
      case "laterne": ok = this.zuende(d); break;
      case "herzbaum": ok = this.beginneWelle(); break;
      default:
        if (d.id === "flaschenpost") { this.sprich("flasche"); break; }
        o = this.zielMit("nimm", d.was); if (!o || !d.d.brauch) { ok = false; break; }
        this.verbrauche(d, o); this.melde("nimm", d.was);
        if (d.art === "flasche" && s.quests[16]?.n[0] >= 3) this.raetselBrief(true);
    }
    this.frisch(); return ok;
  }
  ballon(d) {
    if (!this.s.ballon) { bus.sende("meldung", { text: "Der Ballon hat Löcher. Jensfant weiß Bescheid.", symbol: "ballon" }); return false; }
    this.sende("jensfant", [{ wer: "jensfant", text: "Wohin soll es gehen? Ich halte solange den Boden fest." }], null, BALLONE.filter((b) => b.id !== d.id).map((b) => ({ id: "reise:" + b.ziel, text: b.name })).concat({ id: "nein", text: "Hierbleiben" })); return true;
  }
  reise(ziel) { const b = BALLONE.find((x) => x.ziel === ziel); if (!b || !this.s.ballon || this.R.kampf?.imKampf) return false; this.R.versetze(b.x, b.z + 3.2); bus.sende("reise", { nach: ziel, x: this.held.x, z: this.held.z }); return true; }

  // Quest 28: Ferdi sitzt in einem zufälligen Baum
  klopfe(d) {
    const e = this.stand(28); if (e?.z !== "an") return false; const i = +d.id.split("-")[1] - 1;
    if (i === e.d.baum) { e.d.baumOrt = i; this.melde("raetsel", "ferdi"); this.sprich("ferdi"); return true; }
    (e.d.weg ||= []).push(d.id); bus.sende("meldung", { text: BAUMSPRUCH[(e.d.weg.length - 1) % BAUMSPRUCH.length], symbol: "baum" }); return true;
  }
  // Quest 29: Motten pusten, wenn man sie lässt
  zuende(d) {
    const e = this.stand(29); if (e?.z !== "an" || e.d.weg?.includes(d.id)) return false;
    (e.d.weg ||= []).push(d.id); e.n[0] = e.d.weg.length; if (this.pruefe(29)) { this.motteWeg(); return true; } this.sendeQuest(29, "fort");
    const [dx, dz] = this.freierPunkt(d.x, d.z, 6), w = this.R.kampf?.stelle?.({ art: "motte", x: dx, z: dz, stufe: 7, einmal: true, lauf: { x: d.x, z: d.z } });
    if (w) (this.lauf.motten ||= []).push({ w, id: d.id, t: 0 }); return true;
  }
  motteWeg() { for (const m of this.lauf.motten || []) if (this.lebt(m.w)) this.R.kampf.entferne(m.w); this.lauf.motten = []; }
  lebt(w) { return w && w.leben > 0 && w.zustand !== "bunt" && w.zustand !== "weg"; }
  freierPunkt(x, z, r, a0 = this.zufall() * 6.28) { for (let i = 0; i < 12; i++) { const a = a0 + i * .52, p = x + Math.sin(a) * r, q = z + Math.cos(a) * r; if (begehbar(p, q)) return [p, q]; } return [x, z + 2]; }
  // Quest 31: Klangpilze
  spielePilze() { this.lauf.klang = { t: 0, i: -1, hoert: false, ruhe: 0 }; const e = this.stand(31); if (e.n[0]) e.n[0] = 0; }
  tippePilz(d) {
    const e = this.stand(31), k = this.lauf.klang; if (e?.z !== "an") { bus.sende("klang", { id: d.id }); return true; } if (!k) { this.spielePilze(); return true; } if (!k.hoert) return false;
    bus.sende("klang", { id: d.id }); k.ruhe = 0; const i = +d.id.split("-")[1] - 1;
    if (e.d.folge[e.n[0]] === i) { this.melde("raetsel", "klang"); if (e.z !== "an") this.lauf.klang = null; return true; }
    e.d.fehler = (e.d.fehler || 0) + 1; bus.sende("meldung", { text: e.d.fehler >= 2 ? "Der richtige Pilz wippt jetzt mit." : "Falscher Ton. Hör noch einmal zu.", symbol: "klangpilz" }); this.spielePilze(); k.t = 0; return true;
  }
  pilzSchritt(dt) {
    const e = this.stand(31); if (e?.z !== "an") { this.lauf.klang = null; return; } const nah = hypot(this.held.x + 64, this.held.z + 107), k = this.lauf.klang;
    if (nah > 22) { this.lauf.klang = null; return; } if (!k) { if (nah < 10) this.spielePilze(); return; }
    k.t += dt; if (!k.hoert) { const i = Math.floor((k.t - .8) / TON); if (i !== k.i && i >= 0) { k.i = i; if (i < 4) bus.sende("klang", { id: "klangpilz-" + (e.d.folge[i] + 1) }); else { k.hoert = true; k.t = 0; } } return; }
    k.ruhe += dt; if (e.d.fehler >= 2 && k.t > 1.6) { k.t = 0; bus.sende("klang", { id: "klangpilz-" + (e.d.folge[e.n[0]] + 1), leise: true }); }
    if (k.ruhe > 14) this.spielePilze();
  }
  // Quest 16: Briefteile der Reihe nach wählen
  raetselBrief(neu) {
    const e = this.stand(16); if (e?.z !== "an" || e.n[0] < 3) return false; if (neu || !this.lauf.brief) this.lauf.brief = { i: 0, rest: this.gemischt([0, 1, 2]) };
    const L = this.lauf.brief, hilfe = (e.d.fehler || 0) >= 2, blasen = [{ wer: "flasche", text: (L.falsch ? (hilfe ? BRIEF.hilfe : BRIEF.falsch) + " " : "") + BRIEF.frage[L.i] }]; L.falsch = false;
    this.sende("flasche", blasen, null, L.rest.map((k) => ({ id: "brief:" + k, text: BRIEF.teile[k], tipp: hilfe && k === L.i }))); return true;
  }
  legeBrief(k) {
    const e = this.stand(16), L = this.lauf.brief; if (e?.z !== "an" || !L || !L.rest.includes(k)) return false;
    if (k !== L.i) { e.d.fehler = (e.d.fehler || 0) + 1; this.lauf.brief = { i: 0, rest: this.gemischt([0, 1, 2]), falsch: true }; return this.raetselBrief(false); }
    L.i++; L.rest = L.rest.filter((x) => x !== k); if (L.i < 3) return this.raetselBrief(false);
    this.lauf.brief = null; this.melde("raetsel", "brief"); this.sprich("flasche"); return true;
  }
  // Quest 17: Küken laufen in einer Kette hinterher, warten bei zu großem Abstand und scheitern nie
  kueken(d) { return (this.lauf.kueken ||= {})[d.id] ||= { z: "schilf", hx: d.x, hz: d.z, fest: 0 }; }
  lockeKueken(d) { const e = this.stand(17); if (e?.z !== "an" || e.d.da?.includes(d.id)) return false; const k = this.kueken(d); if (k.z === "folgt") return false; k.z = "folgt"; const l = this.lauf.kette ||= []; if (!l.includes(d)) l.push(d); bus.sende("meldung", { text: "Piep!", symbol: "ente" }); return true; }
  entenSchritt(dt) {
    const e = this.stand(17); if (!e) return; const mutter = this.ding.get("entenmutter"), h = this.held;
    const daheim = (d, i) => { const a = i * 1.05 + this.zeit * .25; d.x = mutter.x + Math.sin(a) * 1.9; d.z = mutter.z + Math.cos(a) * 1.9; };
    const alle = this.enten ||= this.R.dinge.filter((d) => d.art === "ente");
    if (e.z !== "an") { alle.forEach((d, i) => { if (e.z === "fertig" && i === 4) d.da = false; else daheim(d, i); }); return; }
    let vor = h, i = 0;
    for (const d of alle) { if (e.d.da?.includes(d.id)) daheim(d, alle.indexOf(d)); else if (this.kueken(d).z === "schilf" && hypot(h.x - d.x, h.z - d.z) < 4.5) { this.lockeKueken(d); d.d.brauch = false; } }
    for (const d of (this.lauf.kette || []).slice()) {
      const k = this.kueken(d), weit = hypot(h.x - d.x, h.z - d.z);
      if (k.z === "wartet") { if (weit < 5) { k.z = "folgt"; d.d.wartet = false; } else continue; }
      if (weit > KUEKEN_WEIT + i) { k.z = "wartet"; d.d.wartet = true; bus.sende("meldung", { text: "Piep? Die Küken warten auf dich.", symbol: "ente" }); continue; }
      if (hypot(mutter.x - d.x, mutter.z - d.z) < 7) { this.lauf.kette.splice(this.lauf.kette.indexOf(d), 1); (e.d.da ||= []).push(d.id); this.melde("begleite", "ente"); if (e.z !== "an") return; continue; }
      const dx = vor.x - d.x, dz = vor.z - d.z, l = hypot(dx, dz), abst = i ? .8 : 1.5;
      if (l > abst) { const v = min(l - abst, dt * (6.5 + max(0, l - 2) * 1.5)), x = d.x, z = d.z; gehe(d, dx / l * v, dz / l * v, .2); k.fest = hypot(d.x - x, d.z - z) < v * .3 ? k.fest + dt : 0; if (k.fest > 1.5) { d.x = vor.x; d.z = vor.z; k.fest = 0; } }
      vor = d; i++;
    }
  }
  // Quest 33: Wellen am Herzbaum
  beginneWelle() { const e = this.stand(33); if (e?.z !== "an" || this.lauf.welle) return false; this.lauf.welle = { nr: e.n[0], t: 0, rein: 0, leben: BAUM_LEBEN, wesen: [] }; bus.sende("welle", { nr: e.n[0] + 1, von: WELLEN.length }); return true; }
  baumGetroffen(wert) {
    const L = this.lauf.welle; L.leben -= wert; this.ding.get("herzbaum").d.leben = max(0, L.leben / BAUM_LEBEN);
    if (L.leben <= 0) { this.raeumeWelle(); bus.sende("meldung", { text: "Der Herzbaum schüttelt sich. Leg ihm noch einmal die Hand auf.", symbol: "herzbaum" }); this.frisch(); }
  }
  raeumeWelle() { const L = this.lauf.welle; if (!L) return; this.lauf.welle = null; for (const w of L.wesen) if (this.lebt(w)) this.R.kampf.entferne(w); this.ding.get("herzbaum").d.leben = 1; }
  wellenSchritt(dt) {
    const L = this.lauf.welle, e = this.stand(33); if (!L) return; if (e?.z !== "an") { this.raeumeWelle(); return; }
    if (hypot(this.held.x + 22, this.held.z + 148) > 45) { this.raeumeWelle(); bus.sende("meldung", { text: "Zu weit weg. Der Herzbaum wartet auf dich.", symbol: "herzbaum" }); this.frisch(); return; }
    L.t += dt; const plan = WELLEN[L.nr];
    while (L.rein < plan.length && L.t >= plan[L.rein][1]) { const [x, z] = this.freierPunkt(-22, -146, 13, L.rein * 2.1 + L.nr - 1.2), w = this.R.kampf?.stelle?.({ art: plan[L.rein][0], x, z, stufe: 8, einmal: true, lauf: { x: -22, z: -152 } }); if (w) L.wesen.push(w); L.rein++; }
    let nagt = 0; for (const w of L.wesen) if (this.lebt(w) && (w.zustand === "ruhe" || w.zustand === "wandern") && hypot(w.x + 22, w.z + 152) < 5.5) nagt++;
    if (nagt) { this.baumGetroffen(nagt * dt); if (!this.lauf.welle) return; }
    if (L.rein < plan.length || L.wesen.some((w) => this.lebt(w))) return;
    this.lauf.welle = null; this.melde("wehre", "herzbaum"); if (e.z === "an") { this.lauf.pause = 3; } this.frisch();
  }
  abbruch() { if (this.lauf.welle) { this.raeumeWelle(); this.frisch(); } this.motteWeg(); }

  // ---------- Gespräche ----------
  sende(person, blasen, karte = null, wahl = null, mehr = {}) { this.rede = { person, blasen, karte, wahl }; bus.sende("gespraech", { person, blasen, karte, wahl, rolle: PERSONEN[person]?.rolle, laden: this.laden(person), ...mehr }); return this.rede; }
  karteFuer(nr, was) { const q = QUESTS[nr]; return { nr, was, titel: q.titel, ziele: q.ziele.map(({ symbol, text, n }) => ({ symbol, text, n })), lohn: this.lohn(nr) }; }
  schluss(nr) { const q = QUESTS[nr], w = q.zuWenn?.[this.abgabe(nr)]; return w || q.sage.zu; }
  /** Hat die Person gerade einen Laden offen? Manche erst nach ihrer ersten Quest. */
  laden(id) { const l = PERSONEN[id]?.laden; return l === "quest" ? NUMMERN.some((nr) => (QUESTS[nr].von === id || QUESTS[nr].an === id) && this.stand(nr)?.z === "fertig") : !!l; }
  da(id) { const p = this.personen().find((x) => x.id === id); return p?.da; }
  /** Person ansprechen: Ziel, Abgabe, Entscheidung, neue Quest, Erinnerung, Plauderei, in dieser Reihenfolge. */
  sprich(id) {
    const P = PERSONEN[id]; if (!P || id !== "flasche" && !this.da(id)) return null; let vor = [];
    for (const o of [...this.offeneZiele()]) {
      const { z } = o; if (z.art !== "sprich") continue; const wer = z.wer ? z.wer.includes(id) : z.was === id; if (!wer) continue;
      if (z.wer) { const l = o.e.d.wer ||= []; if (l.includes(id)) continue; l.push(id); }
      vor = z.sagt?.[id] || vor; if (o.nr === 19) this.frei("reittier:blitz"); this.zaehle(o);
    }
    if (this.neu) this.frisch();
    if (vor.length) return this.sende(id, vor);
    for (const nr of NUMMERN) if (this.stand(nr)?.z === "bereit" && this.abgabe(nr) === id) return this.sende(id, this.schluss(nr), this.karteFuer(nr, "ab"));
    if (id === "flasche" && this.raetselBrief(false)) return this.rede;
    for (const { nr, q, z } of this.offeneZiele()) if (z.art === "wahl" && z.wer.includes(id)) { const f = q.frage[id]; return this.sende(id, f.blasen, null, [{ id: `wahl:${nr}:${id}`, text: f.ja }, { id: "nein", text: f.nein }]); }
    const offen = NUMMERN.filter((nr) => QUESTS[nr].von === id && this.status(nr) === "offen").sort((a, b) => !!QUESTS[a].frei - !!QUESTS[b].frei || a - b);
    if (offen.length) return this.sende(id, QUESTS[offen[0]].sage.an, this.karteFuer(offen[0], "an"));
    for (const nr of NUMMERN) if (this.stand(nr)?.z === "an" && (QUESTS[nr].von === id || QUESTS[nr].an === id && !QUESTS[nr].ziele.some((z) => z.was === id))) return this.sende(id, QUESTS[nr].von === id ? QUESTS[nr].sage.unterwegs : [this.plausch(id)]);
    const st = NUMMERN.find((nr) => QUESTS[nr].von === id && this.fehltStufe(nr)); if (st) return this.sende(id, [this.plausch(id), { wer: id, text: `Ich hätte da was für dich. Ab Stufe ${this.fehltStufe(st)}. Üb noch ein bisschen.` }]);
    return this.sende(id, [this.plausch(id)]);
  }
  plausch(id) { const l = PERSONEN[id].plausch.filter((p) => !p.nach || this.stand(p.nach)?.z === "fertig").slice(-2), k = (this.lauf.plausch ||= {}); k[id] = (k[id] || 0) + 1; return { wer: id, text: l[k[id] % l.length].text }; }
  /** Antwort auf eine Auswahl im Gespräch (id aus wahl). */
  waehle(id) {
    const [art, a, b] = id.split(":"); if (art === "brief") return this.legeBrief(+a); if (art === "reise") return this.reise(a);
    if (art === "wahl") {
      const nr = +a, q = QUESTS[nr], o = [...this.offeneZiele()].find((x) => x.nr === nr && x.z.art === "wahl"); if (!o || !o.z.wer.includes(b)) return false;
      o.e.d.an = b; this.s.merk.schluesselBei = b; const f = q.entscheidung[b]; if (f.knoepfe) this.knoepfe(f.knoepfe); for (const g in f.ruf || {}) this.ruf(g, f.ruf[g]);
      this.zaehle(o); this.frisch(); this.sprich(b); return true;
    }
    return false;
  }
  vonPerson(id) { return NUMMERN.filter((nr) => QUESTS[nr].von === id || this.abgabe(nr) === id).map((nr) => ({ nr, status: this.status(nr) })); }
  zeichenRoh(id) {
    let r = null;
    for (const nr of NUMMERN) if (this.stand(nr)?.z === "bereit" && this.abgabe(nr) === id) return "bereit";
    for (const { z, e } of this.offeneZiele()) if (z.art === "sprich" && (z.wer ? z.wer.includes(id) && !e?.d.wer?.includes(id) : z.was === id) || z.art === "wahl" && z.wer.includes(id)) r = "laeuft";
    if (r) return r;
    for (const nr of NUMMERN) if (QUESTS[nr].von === id && this.status(nr) === "offen") { if (!QUESTS[nr].frei) return "neu"; r = "neu-klein"; }
    if (r) return r;
    for (const nr of NUMMERN) if (QUESTS[nr].von === id && this.stand(nr)?.z === "an") return "laeuft";
    return null;
  }
  /** Zeichen über dem Kopf. Im Dorf höchstens drei neue zugleich, Hauptquests zuerst. */
  zeichen(id) { if (!this.schilder || this.schilderT !== this.takt) this.maleSchilder(); return this.schilder[id] || null; }
  maleSchilder() {
    const r = {}, neu = []; for (const id in PERSONEN) { const z = this.zeichenRoh(id); if (!z) continue; if ((z === "neu" || z === "neu-klein") && hypot(PERSONEN[id].x, PERSONEN[id].z - 98) < 45) neu.push([id, z]); else r[id] = z; }
    neu.sort((a, b) => a[1].length - b[1].length || this.ersteNr(a[0]) - this.ersteNr(b[0])); for (const [id, z] of neu.slice(0, 3)) r[id] = z; this.schilder = r; this.schilderT = this.takt;
  }
  ersteNr(id) { return NUMMERN.find((nr) => QUESTS[nr].von === id && this.status(nr) === "offen") || 99; }

  // ---------- Personen ----------
  gast(id) { const e = this.stand(35); return !!e?.d.wer?.includes(id); }
  trifft(w, id) { const z = this.nachfest && w.nr === 39 ? "an" : this.status(w.nr);   // nachfest: Bis die Schlussszene vorbei ist, bleiben alle auf dem Platz
    return w.z.includes(z) && (!w.bis || this.status(w.bis) !== "fertig") && (!w.ziel || (this.stand(w.nr)?.n || []).filter((n, i) => n >= QUESTS[w.nr].ziele[i].n).length >= w.ziel) && (!w.gast || this.gast(id)); }
  personen() {
    const s = this.s, l = this.leute ||= Object.keys(PERSONEN).filter((id) => PERSONEN[id].figur).map((id) => ({ id, figur: PERSONEN[id].figur })), drin = this.R.instanz?.gefaehrten?.length > 0;
    for (const p of l) {
      const P = PERSONEN[p.id]; p.da = P.held !== s.held && !(P.held && drin) && (!P.ab || P.ab.z.includes(this.status(P.ab.nr))); p.x = P.x; p.z = P.z; p.w = P.w; p.haltung = P.haltung;
      for (const o of P.orte) if (this.trifft(o.wenn, p.id)) { if (o.baum) { const b = this.ding.get("hohlbaum-" + ((this.stand(28).d.baum ?? 0) + 1)); p.x = b.x + 1; p.z = b.z + .6; p.w = Math.PI; } else { p.x = o.x; p.z = o.z; p.w = o.w; } break; }
    }
    return l;
  }

  // ---------- Wegweiser ----------
  verfolge(nr) { this.s.verfolgt = NACH_ID[nr] ? nr : +nr || null; return true; }
  /** Täglicher Auftrag von heute, der noch offen ist */
  tagLaeuft(id) { return this.tagDa() && this.s.tag.liste.some((e) => e.id === id && !e.fertig); }
  /** Ohne eigene Wahl zeigt der Wegweiser immer die Hauptgeschichte. */
  aktuelle() {
    const s = this.s; if (s.verfolgt && (this.laeuft(s.verfolgt) || this.tagLaeuft(s.verfolgt))) return s.verfolgt; const haupt = NUMMERN.filter((n) => !QUESTS[n].frei);
    return haupt.find((n) => this.stand(n)?.z === "bereit") || haupt.find((n) => this.stand(n)?.z === "an") || haupt.find((n) => this.status(n) === "offen") || NUMMERN.find((n) => this.laeuft(n)) || NUMMERN.find((n) => this.status(n) === "offen") || null;
  }
  ort(id) { if (id === "flasche") return { x: PERSONEN.flasche.x, z: PERSONEN.flasche.z, r: 3 }; const p = this.personen().find((x) => x.id === id); return p && p.da ? { x: p.x, z: p.z, r: 3 } : null; }
  ziel() {
    const nr = this.aktuelle(), tag = !!NACH_ID[nr]; if (!nr || tag) { const o = [...this.offeneZiele()].find((x) => x.tag && (!tag || x.tag.id === nr)); return o ? { ...this.zielOrt(o), nr: o.tag.id } : null; }
    const st = this.status(nr); if (st === "bereit") return { ...this.ort(this.abgabe(nr)), nr }; if (st === "offen") return { ...(this.ort(QUESTS[nr].von) || {}), nr };
    const o = [...this.offeneZiele()].find((x) => x.nr === nr); return o ? { ...this.zielOrt(o), nr } : null;
  }
  zielOrt(o) {
    const { z, e } = o, h = this.held; if (z.art === "ritt") { const [x, y] = z.punkte[min(e.n[o.i], z.punkte.length - 1)]; return { x, z: y, r: 5 }; }
    if (z.art === "sprich" || z.art === "wahl") { let best = null; for (const id of z.wer || [z.was]) { if (e?.d.wer?.includes(id)) continue; const p = this.ort(id), d = p && hypot(p.x - h.x, p.z - h.z); if (p && (!best || d < best.d)) best = { ...p, d }; } return best ? { x: best.x, z: best.z, r: 3 } : z.ort; }
    if (z.was === "ente" && (this.lauf.kette?.length === z.n - e.n[0])) { const m = this.ding.get("entenmutter"); return { x: m.x, z: m.z, r: 6 }; }
    let best = null, bd = 1e9; const nimm = (x, y, r) => { const d = hypot(x - h.x, y - h.z); if (d < bd) { bd = d; best = { x, z: y, r }; } };
    for (const d of this.R.dinge) if (d.da && d.d.brauch && this.gilt(o, d)) nimm(d.x, d.z, d.r);
    const arten = z.art === "besiege" ? [z.was] : z.aus; let lebend = 0; if (arten) for (const w of this.R.kampf?.wesen || []) if ((arten.includes(w.art) || z.was === "selten" && w.selten) && this.lebt(w)) { lebend++; nimm(w.x, w.z, 4); }
    if (z.art === "besiege" && !lebend) for (const a of AUFSTELLUNG) if (a.art === z.was) nimm(a.x, a.z, 6);
    return best || { ...z.ort };
  }
  /** Laufende Frist (Quest 25): { zeit, frist } oder null */
  uhr() { const e = this.stand(25); return e?.z === "an" ? { zeit: e.d.zeit || 0, frist: QUESTS[25].frist } : null; }

  // ---------- Tägliche Aufträge ----------
  tagDa() { return this.status(39) === "fertig" && !!this.s.tag.liste; }
  tagesWechsel() { if (this.status(39) !== "fertig") return; const t = this.heute(); if (this.s.tag.tag === t && this.s.tag.liste?.every((e) => NACH_ID[e.id])) return; this.s.tag = { tag: t, liste: auswahl(t).map((id) => ({ id, n: 0, fertig: false })) }; this.frisch(); }
  tagewerk() { return this.tagDa() ? this.s.tag.liste.map((e) => ({ ...NACH_ID[e.id], n: e.n, fertig: e.fertig })) : []; }
  tagFertig(e, t) { e.fertig = true; this.knoepfe(t.knoepfe); this.ruf(t.gegend, RUF_JE_TAG); if (this.s.tag.liste.every((x) => x.fertig)) this.gib("wundertuete", 1); bus.sende("quest", { nr: e.id, was: "fertig" }); bus.sende("meldung", { text: t.titel + ": erledigt", symbol: t.ziel.symbol }); this.neu = true; }

  // ---------- Je Schritt ----------
  schritt(dt) {
    this.zeit += dt; const h = this.held; if (!h) return;
    const e25 = this.stand(25); if (e25?.z === "an") e25.d.zeit = (e25.d.zeit || 0) + dt;
    this.entenSchritt(dt); this.pilzSchritt(dt); this.wellenSchritt(dt);
    if (this.lauf.pause > 0 && (this.lauf.pause -= dt) <= 0) this.beginneWelle();
    for (const m of (this.lauf.motten || []).slice()) {
      if (!this.lebt(m.w)) { this.lauf.motten.splice(this.lauf.motten.indexOf(m), 1); continue; } if (m.w.zustand !== "kaempft" && m.w.zustand !== "jagt") m.t += dt;
      if (m.t > LATERNE_FRIST) { this.lauf.motten.splice(this.lauf.motten.indexOf(m), 1); this.R.kampf.entferne(m.w); const e = this.stand(29); if (e?.z === "an") { e.d.weg = e.d.weg.filter((x) => x !== m.id); e.n[0] = e.d.weg.length; bus.sende("meldung", { text: "Pff! Eine Motte hat eine Laterne ausgepustet.", symbol: "laterne" }); this.neu = true; } }
    }
    if ((this.uhrT = (this.uhrT || 0) + dt) < .25) return; this.uhrT = 0; this.takt++;
    for (const o of [...this.offeneZiele()]) {
      const { z } = o;
      if (z.hin && hypot(h.x - z.ort.x, h.z - z.ort.z) < z.ort.r) this.zaehle(o);
      else if (z.art === "ritt" && h.reitet) { const [x, y] = z.punkte[o.e.n[o.i]]; if (hypot(h.x - x, h.z - y) < 6) this.zaehle(o); }
    }
    this.tagesWechsel(); this.frisch();
  }
}
export { QUESTS, PERSONEN, TAGEWERKE, QUELLEN };

// Spielstände: drei Plätze im localStorage, jeder doppelt abgelegt. Ohne three.js, läuft auch in Node (dann im Arbeitsspeicher).
// Je Platz gibt es zwei Fassungen a und b mit Laufnummer und Prüfsumme. Geschrieben wird immer die ältere, danach gegengelesen.
// Bricht das Schreiben ab oder ist eine Fassung kaputt, gilt die andere. Dazu alle zehn Spielminuten eine Sicherung c.
import { DINGE, FASSUNG, HELDEN_IDS, PLAETZE_AN } from "./sachen-liste.js";
import { HOECHSTSTUFE } from "./werte.js";
import { FERTIG2 } from "./gebiet.js";

// Fassung 2 kennt Überberg. Ein altes, noch zwischengespeichertes Spiel lässt solche Stände in Ruhe, statt sie auf Stufe 10 zu kürzen.
export const VERSION = FERTIG2 ? 2 : 1, ANZAHL = 3;
const PRAEFIX = "froebelinchens-world-", KOPF = "FW1", SICHERUNG = 600;
const gegenden = ["hoehen", "wiesen", "see", "wald", ...(FERTIG2 ? ["laub", "alm", "glas", "kueste"] : [])];

// ---------- Ablage ----------
const speicher = new Map();                       // Ersatz, wenn der Browser nichts ablegen lässt
function ablage() { try { return globalThis.localStorage || null; } catch { return null; } }
const lies = (k) => { try { const w = ablage()?.getItem(PRAEFIX + k); if (w != null) return w; } catch { /* gesperrt */ } return speicher.get(k) ?? null; };
function schreib(k, w) { let ok = false; try { const a = ablage(); if (a) { a.setItem(PRAEFIX + k, w); ok = a.getItem(PRAEFIX + k) === w; } } catch { /* voll oder gesperrt */ } if (ok) speicher.delete(k); else speicher.set(k, w); return ok; }
function weg(k) { speicher.delete(k); try { ablage()?.removeItem(PRAEFIX + k); } catch { /* gesperrt */ } }
/** Bleibt der Stand nach dem Schließen erhalten? Im privaten Modus nicht immer. */
export function dauerhaft() { const ok = schreib("probe", "1"); weg("probe"); return ok; }

/** Prüfsumme, 53 Bit, als kurzer Text */
export function summe(t) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

// ---------- Neuer Stand, Umwandlung ----------
export function neu(held) {
  if (!HELDEN_IDS.includes(held)) held = HELDEN_IDS[0];
  return {
    v: VERSION, gebiet: 1, held, stufe: 1, ep: 0, leben: 100, knoepfe: 0, pos: { x: 0, z: 89 }, quests: {}, verfolgt: 0,
    tasche: [{ id: "brot_hagebutte", n: 2 }], plaetze: 16, an: { waffe: FASSUNG.waffe_start[held], hut: null, gewand: null, schuhe: null, schmuck: null, umhang: null },
    talente: {}, berufe: {}, rezepte: [], ruf: Object.fromEntries(gegenden.map((g) => [g, 0])), reittiere: [], tier: null, ballon: false, merk: {}, tag: {}, gespielt: 0,
  };
}
// Ältere Fassungen Schritt für Schritt anheben: UMWANDELN[1] macht aus v1 eine v2
const UMWANDELN = { 1: (s) => s };
const zahl = (w, ersatz, von = -Infinity, bis = Infinity) => (typeof w === "number" && Number.isFinite(w) ? Math.min(bis, Math.max(von, w)) : ersatz);
const objekt = (w) => (w && typeof w === "object" && !Array.isArray(w) ? w : {});
const liste = (w) => (Array.isArray(w) ? w : []);
const kennungen = (w) => [...new Set(liste(w).filter((x) => typeof x === "string"))];
const zahlen = (w) => Object.fromEntries(Object.entries(objekt(w)).filter(([, v]) => typeof v === "number" && Number.isFinite(v)));
/** Listen und Zahlen in den Merkfeldern der Quests und des Talstands, an denen das Spiel sonst beim Laden hängen bliebe */
function questfeld(d) { d = { ...objekt(d) }; for (const k of ["weg", "wer", "da"]) if (k in d) d[k] = kennungen(d[k]); if ("folge" in d && !(Array.isArray(d.folge) && d.folge.length === 4 && [0, 1, 2, 3].every((i) => d.folge.includes(i)))) delete d.folge; return d; }
function merkfeld(m) {
  for (const k of ["quellen", "schaetze"]) if (k in m) m[k] = kennungen(m[k]); for (const k of ["pech", "selten", "eigen"]) if (k in m) m[k] = zahlen(m[k]); if ("motten" in m) m.motten = zahl(m.motten, 0, 0);
  if ("umhangfarbe" in m && m.umhangfarbe !== objekt(m.umhangfarbe)) delete m.umhangfarbe; if ("staerkung" in m && !(DINGE[m.staerkung?.id] && zahl(m.staerkung.rest, 0) > 0)) delete m.staerkung;
}
const kennung = (w) => typeof w === "string" && /^[\w-]{1,40}$/.test(w);

/** Hebt alte Stände an und bringt fehlende oder verbogene Felder in Ordnung. null, wenn nichts zu retten ist oder der Stand aus einer neueren Fassung stammt. */
export function wandle(roh) {
  if (!roh || typeof roh !== "object" || !HELDEN_IDS.includes(roh.held)) return null;
  let s; try { s = JSON.parse(JSON.stringify(roh)); } catch { return null; }
  s.v = zahl(s.v, 1, 1); if (s.v > VERSION) return null;
  while (s.v < VERSION) { s = UMWANDELN[s.v]?.(s) || s; s.v++; }
  const n = neu(s.held);
  s.gebiet = FERTIG2 && s.gebiet === 2 ? 2 : 1; s.stufe = Math.floor(zahl(s.stufe, 1, 1, HOECHSTSTUFE)); s.ep = zahl(s.ep, 0, 0); s.leben = zahl(s.leben, n.leben, 0); s.knoepfe = Math.floor(zahl(s.knoepfe, 0, 0));
  const p = objekt(s.pos); s.pos = { ...p, x: zahl(p.x, n.pos.x, -200, 200), z: zahl(p.z, n.pos.z, -200, 200) };
  const q = objekt(s.quests); s.quests = {};
  for (const k in q) if (kennung(k) && ["an", "bereit", "fertig"].includes(q[k]?.z)) s.quests[k] = { ...q[k], n: liste(q[k].n).map((w) => zahl(w, 0, 0)), d: questfeld(q[k].d) };
  s.verfolgt = kennung(s.verfolgt) ? s.verfolgt : zahl(s.verfolgt, 0, 0);
  s.merk = objekt(s.merk); merkfeld(s.merk); s.tag = objekt(s.tag); s.talente = objekt(s.talente);
  // Dinge, die diese Fassung nicht kennt, gehen nicht verloren, sondern warten in merk.unbekannt
  const alle = [...liste(s.tasche), ...liste(s.merk.unbekannt)], fremd = []; s.tasche = [];
  for (const t of alle) { const m = Math.floor(zahl(t?.n, 0, 0)); if (m && kennung(t.id)) (DINGE[t.id] ? s.tasche : fremd).push({ id: t.id, n: m }); }
  s.plaetze = Math.floor(zahl(s.plaetze, 16, 16, 99));
  const an = objekt(s.an); s.an = {}; for (const pl of PLAETZE_AN) { const id = an[pl]; s.an[pl] = DINGE[id]?.platz === pl ? id : null; if (id && !s.an[pl] && kennung(id)) (DINGE[id] ? s.tasche : fremd).push({ id, n: 1 }); }
  if (fremd.length) s.merk.unbekannt = fremd; else delete s.merk.unbekannt;
  const nach = liste(s.merk.nachsende).filter((t) => DINGE[t?.id] && t.n > 0); if (nach.length) s.merk.nachsende = nach; else delete s.merk.nachsende;
  s.merk.rueck = liste(s.merk.rueck).filter((t) => DINGE[t?.id] && t.n > 0 && t.preis >= 0);
  const b = objekt(s.berufe); s.berufe = {}; for (const k of ["sammeln", "faerben", "angeln"]) if (zahl(b[k], 0) > 0) s.berufe[k] = Math.floor(zahl(b[k], 1, 1, 50));
  s.rezepte = [...new Set(liste(s.rezepte).filter(kennung))]; s.reittiere = [...new Set(liste(s.reittiere).filter(kennung))]; s.tier = kennung(s.tier) ? s.tier : null; s.ballon = !!s.ballon;
  const r = objekt(s.ruf); s.ruf = { ...r }; for (const g of gegenden) s.ruf[g] = zahl(r[g], 0, 0);
  s.gespielt = zahl(s.gespielt, 0, 0); return s;
}

// ---------- Lesen und Schreiben ----------
const auf = {};                                    // je Platz: höchste Laufnummer und Fassung, die zuletzt geschrieben wurde
/** Eine Fassung lesen: { n, stand, neuer } oder null */
function fassung(platz, art) {
  const t = lies(`platz${platz}-${art}`); if (!t) return null;
  const m = /^(\d+)\|([0-9a-z]+)\|/.exec(t); if (!m) return null; const text = t.slice(m[0].length); if (summe(text) !== m[2]) return null;
  let roh; try { roh = JSON.parse(text); } catch { return null; }
  if (roh?.v > VERSION) return { n: +m[1], stand: null, neuer: true };
  const stand = wandle(roh); return stand && { n: +m[1], stand, neuer: false };
}
/** Beste Fassung eines Platzes; c ist nur der letzte Halt */
function beste(platz) {
  const a = fassung(platz, "a"), b = fassung(platz, "b"), f = a && b ? (a.n >= b.n ? a : b) : a || b; auf[platz] = { n: Math.max(a?.n || 0, b?.n || 0), art: f && f === b ? "b" : "a", leer: !f };
  return f || fassung(platz, "c");
}
const gueltig = (p) => Number.isInteger(p) && p >= 0 && p < ANZAHL;

/** Platz 0 bis 2, null wenn leer oder nicht lesbar */
export function lade(platz) { return gueltig(platz) ? beste(platz)?.stand || null : null; }

/** Schreibt sofort. false, wenn der Stand unbrauchbar ist, aus einer neueren Fassung stammt oder nicht dauerhaft abgelegt werden konnte. */
export function speichere(platz, stand) {
  if (!gueltig(platz) || !stand || !HELDEN_IDS.includes(stand.held) || !(stand.stufe >= 1) || !Number.isFinite(stand.ep) || !Array.isArray(stand.tasche)) return false;
  const f = beste(platz); if (f?.neuer) return false;                       // alter Programmstand darf keinen neueren Spielstand überschreiben
  if (offen?.platz === platz && offen.stand !== stand) offen = null;          // ein eingespielter Stand gilt, der alte wird nicht mehr nachgeschrieben
  let text; try { text = JSON.stringify(stand); } catch { return false; }
  const n = auf[platz].n + 1, art = auf[platz].leer || auf[platz].art === "b" ? "a" : "b", ok = schreib(`platz${platz}-${art}`, `${n}|${summe(text)}|${text}`);
  const c = fassung(platz, "c"); if (!c || Math.abs((stand.gespielt || 0) - c.stand?.gespielt) > SICHERUNG || c.stand?.held !== stand.held) schreib(`platz${platz}-c`, `${n}|${summe(text)}|${text}`);
  if (ok) schreib("letzter", String(platz)); return ok;
}

let offen = null, uhr = 0;
/** Gebündelt speichern: Viele Aufrufe kurz hintereinander schreiben einmal. Der Stand wird erst beim Schreiben gelesen. */
export function merke(platz, stand, warte = 600) { if (offen && offen.platz !== platz) sofort(); offen = { platz, stand }; if (!uhr) { uhr = setTimeout(sofort, warte); uhr.unref?.(); } }
/** Ausstehendes jetzt schreiben (beim Verlassen, vor dem Laden eines anderen Platzes) */
export function sofort() { clearTimeout(uhr); uhr = 0; const o = offen; offen = null; return o ? speichere(o.platz, o.stand) : true; }
if (globalThis.document) { addEventListener("pagehide", sofort); document.addEventListener("visibilitychange", () => { if (document.hidden) sofort(); }); }

/** Zuletzt gespielter Platz für die Vorauswahl im Titelbild, -1 wenn unbekannt */
export function letzter() { const t = lies("letzter"), p = t ? +t : -1; return gueltig(p) ? p : -1; }
/** Kurzfassung für die Auswahl: je Platz { held, stufe, gespielt, quests, gebiet } oder null, { neuer:true } bei einem Stand aus einer neueren Fassung */
export function plaetze() {
  return Array.from({ length: ANZAHL }, (_, p) => { const f = beste(p); if (!f) return null; if (f.neuer) return { neuer: true }; const s = f.stand; return { held: s.held, stufe: s.stufe, gespielt: s.gespielt, gebiet: s.gebiet, quests: Object.values(s.quests).filter((q) => q.z === "fertig").length, an: s.an }; });
}
export function loesche(platz) { if (!gueltig(platz)) return; if (offen?.platz === platz) { clearTimeout(uhr); uhr = 0; offen = null; } for (const a of "abc") weg(`platz${platz}-${a}`); delete auf[platz]; }

// ---------- Sichern als Text ----------
const zuText = (t) => { let s = ""; for (const b of new TextEncoder().encode(t)) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const vonText = (t) => new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
/** Spielstand als Text zum Kopieren oder als Datei: FW1.<Inhalt>.<Prüfsumme> */
export function alsText(stand) { const t = JSON.stringify(stand); return `${KOPF}.${zuText(t)}.${summe(t)}`; }
/** { stand } oder { grund } mit einem Satz für die Anzeige. Leerzeichen und Umbrüche im Text stören nicht. */
export function pruefText(text) {
  const t = String(text ?? "").replace(/\s+/g, "").split("."); if (t.length !== 3 || t[0] !== KOPF) return { grund: "Das ist keine Sicherung aus Fröbelinchens World." };
  let roh; try { const j = vonText(t[1]); if (summe(j) !== t[2]) throw 0; roh = JSON.parse(j); } catch { return { grund: "Die Sicherung ist unvollständig. Bitte den ganzen Text einfügen." }; }
  if (roh?.v > VERSION) return { grund: "Die Sicherung stammt aus einer neueren Fassung. Bitte die Seite neu laden." };
  const stand = wandle(roh); return stand ? { stand } : { grund: "Mit dieser Sicherung stimmt etwas nicht." };
}
/** Spielstand oder null */
export function ausText(text) { return pruefText(text).stand || null; }

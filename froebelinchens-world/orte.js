// Lädt die Ortsmodule; fehlt eins, läuft das Spiel trotzdem.
import { ZWEI } from "./gebiet.js";
import { rasterNeu } from "./karte.js";
export const TEILE = ZWEI ? ["dorf2", "alm", "glas", "kueste", "keller"] : ["dorf", "see", "hoehen", "wald", "muehle"];
// Zweiter Versuch mit neuer Adresse, weil Safari sich einen gescheiterten Import merkt. null: Die Datei gibt es nicht. Wirft nur bei Netzfehlern.
async function hole(n) {
  try { return await import(`./orte-${n}.js`); } catch { await new Promise((f) => setTimeout(f, 1200)); }
  try { return await import(`./orte-${n}.js?n=2`); } catch (e) { const a = await fetch(new URL(`./orte-${n}.js`, import.meta.url)); console.error("Ort " + n, e); if (a.ok || a.status === 404) return null; throw e; }
}
export async function baueOrte(szene, q = {}, warten = () => {}) {
  const o = {}, geholt = TEILE.map((n) => { const m = hole(n); m.catch(() => {}); return m; });      // alle zugleich holen, der Reihe nach bauen
  for (const [i, n] of TEILE.entries()) { const m = await geholt[i]; try { if (m) o[n] = m.baue(szene, q); } catch (e) { console.error("Ort " + n, e); } await warten(); }
  rasterNeu(); const alle = Object.values(o);
  return { ...o, update(dt, R, k) { for (const a of alle) a.update(dt, R, k); }, deko(d) { for (const a of alle) a.deko?.(d); } };
}

// Lädt die Ortsmodule; fehlt eins, läuft das Spiel trotzdem.
import { ZWEI } from "./gebiet.js";
import { rasterNeu } from "./karte.js";
export const TEILE = ZWEI ? ["dorf2", "alm", "glas", "kueste", "keller"] : ["dorf", "see", "hoehen", "wald", "muehle"];
export async function baueOrte(szene, q = {}, warten = () => {}) {
  const o = {}; for (const n of TEILE) import(`./orte-${n}.js`).catch(() => {});                // alle zugleich holen, der Reihe nach bauen
  for (const n of TEILE) { try { o[n] = (await import(`./orte-${n}.js`)).baue(szene, q); } catch (e) { console.error("Ort " + n, e); } await warten(); }
  rasterNeu(); const alle = Object.values(o);
  return { ...o, update(dt, R, k) { for (const a of alle) a.update(dt, R, k); }, deko(d) { for (const a of alle) a.deko?.(d); } };
}

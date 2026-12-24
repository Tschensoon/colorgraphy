// Welches Gebiet läuft: 1 Hagebuttental, 2 Überberg. Steht beim Laden fest, ein Wechsel lädt die Seite neu. Ohne Importe, läuft auch in Node.
import "./fassung.js";
const VOR = "froebelinchens-world-", adr = new URLSearchParams(globalThis.location?.search || "");
/** Ist Überberg freigegeben? Bis dahin endet das Spiel nach Quest 40. Zum Testen ?g2=1 in der Adresse, in Node globalThis.FW_G2 oder FW_GEBIET setzen. */
const FREIGABE = false;
export const FERTIG2 = FREIGABE || adr.get("g2") === "1" || !!globalThis.FW_G2 || globalThis.FW_GEBIET === 2;
function lies() { for (const s of ["sessionStorage", "localStorage"]) { try { const w = +globalThis[s].getItem(VOR + "gebiet"); if (w) return w; } catch { /* gesperrt */ } } return 1; }
const probe = adr.has("test") && +adr.get("gebiet");                              // ?test=1&g2=1&gebiet=2
export const GEBIET = FERTIG2 && (globalThis.FW_GEBIET || probe || lies()) === 2 ? 2 : 1;
export const ZWEI = GEBIET === 2;
/** Merkt das Gebiet für das nächste Laden. false, wenn nichts abgelegt werden kann: dann nicht neu laden, sonst dreht es sich im Kreis. */
export function merke(g) {
  let ok = false; for (const s of ["sessionStorage", "localStorage"]) { try { const a = globalThis[s]; a.setItem(VOR + "gebiet", g); if (a.getItem(VOR + "gebiet") === String(g)) ok = true; } catch { /* gesperrt */ } }
  if (ok && adr.has("gebiet")) { try { adr.delete("gebiet"); history.replaceState(null, "", "?" + adr); } catch { return false; } } return ok;
}

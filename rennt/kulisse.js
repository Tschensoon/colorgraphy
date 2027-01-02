// Kulisse je Welt in eigenen Paketen (modelle/welt0.bin … welt7.bin): vor dem Start lädt nur die erste, die übrigen kommen im Menü und beim Laufen nach.
// Bis ein Paket da ist, steht der gerechnete Besatz aus welt-formen.js.
import { T } from "./kern.js?v=1";
import { ARTEN, BESATZ, festlich } from "./welt-formen.js?v=1";
import { FORMEN_A, BESATZ_A } from "./welt-a.js?v=1";
import { FORMEN_B, BESATZ_B, bauB } from "./welt-b.js?v=1";
import { bauAus } from "./blender-form.js?v=1";
import { vorladen, sofort } from "../studio-modell.js?v=2";

const M = {}, NEU = { ...BESATZ_A, ...BESATZ_B }, da = new Set();
export const paket = (z) => vorladen("welt" + z);
// Alle Arten einer Welt samt Begleitern
export function artenIn(z) {
  const n = new Set(); for (const l of Object.values(BESATZ[z] || {})) if (Array.isArray(l)) for (const e of l) n.add(e[0]); else if (typeof l === "string") n.add(l);
  for (const a of n) for (const e of ARTEN[a]?.dabei || []) n.add(e[0]);      // wächst beim Durchgehen: auch Begleiter von Begleitern
  return n;
}
// Neuen Besatz einer Welt einsetzen, wenn alle Formen da sind. true: hat sich etwas geändert
export const steht = (z) => da.has(z) || !NEU[z];
export function einziehen(z, fest) {
  if (da.has(z) || !NEU[z]) return false; Object.assign(M, sofort(T, "welt" + z));
  const neu = {}, offen = new Set(); for (const l of Object.values(NEU[z])) if (Array.isArray(l)) for (const e of l) offen.add(e[0]);
  for (const n of offen) {
    const A = FORMEN_A[n], B = FORMEN_B[n], F = A || B; if (!F) { if (!ARTEN[n]) return false; continue; }
    const g = M[(A ? A.aus : B.form) || n]; if (!g) return false; neu[n] = { ...F, bau: A ? bauAus(g) : bauB(g) }; for (const e of F.dabei || []) offen.add(e[0]);
  }
  Object.assign(ARTEN, neu); BESATZ[z] = NEU[z]; if (z === 4) { ARTEN.laterne.licht = 2.6; ARTEN.laterne.lichtVor = 0; } if (fest) festlich(z); da.add(z); return true;
}

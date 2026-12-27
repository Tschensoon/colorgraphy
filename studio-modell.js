// Modelle aus Blender: lädt modelle/<gruppe>.bin (gebaut mit studio/quellen/modell/werkstatt.py) und macht daraus BufferGeometry.
//   const m = await modelle(THREE, "gruppe");   →  { name: BufferGeometry, … }, bei Fehlern {} (dann alte Form nehmen)
//   vorladen("gruppe") holt nur die Daten, sofort(THREE, "gruppe") gibt danach ohne Warten dasselbe zurück ({} falls noch nicht da)
// Attribute: position, normal, color (linear), art (x Eigenleuchten, y Glanz, z Pendeln in m, w Phase oder -Oberfläche), dazu eigene.
// Gibt es „name~fern“, steht sie auch in geometry.userData.fern (passt zu W.stufen). Geteilte Formen: nie dispose() aufrufen.
import * as DREI from "./vendor/three/three.module.min.js";
const roh = {}, da = {}, formen = {}, teil = {};
let imSpiel = false; addEventListener("spiel-bereit", () => { imSpiel = true; }, { once: true });
const pause = () => new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok, 0)); setTimeout(ok, 120); });

export const vorladen = (gruppe) => roh[gruppe] ||= holen(gruppe).then((d) => da[gruppe] = d).then((d) => imSpiel ? gemach(gruppe, d) : d).catch((e) => { console.warn("Modelle", gruppe, e && e.message); return da[gruppe] = null; });
// Läuft das Spiel schon, wird in kleinen Portionen ausgepackt (höchstens gut 3 ms je Bild), damit nichts ruckt
async function gemach(gruppe, d) {
  const { kopf, bytes } = d, aus = teil[gruppe] = {}; let t = performance.now();
  for (const n in kopf) { if (performance.now() - t > 3) { await pause(); t = performance.now(); } if (formen[gruppe]) return d; aus[n] ||= form(DREI, kopf[n], bytes); }
  sofort(DREI, gruppe); return d;
}
export const modelle = (T, gruppe) => vorladen(gruppe).then(() => sofort(T, gruppe));
export function sofort(T, gruppe) {
  if (formen[gruppe]) return formen[gruppe]; if (!da[gruppe]) return {};
  const aus = teil[gruppe] || {}, { kopf, bytes } = da[gruppe];
  try { for (const n in kopf) aus[n] ||= form(T, kopf[n], bytes); } catch (e) { console.warn("Modelle", gruppe, e.message); return formen[gruppe] = {}; }
  for (const n in aus) { const f = aus[n + "~fern"]; if (f) { aus[n].userData.fern = f; f.userData.fern = f; f.userData.nah = aus[n]; } }
  da[gruppe] = null; return formen[gruppe] = aus;
}

async function holen(gruppe) {
  const a = await fetch(new URL(`./modelle/${gruppe}.bin?v=1`, import.meta.url)); if (!a.ok) throw new Error(a.status);
  let b = await a.arrayBuffer(); const k = new Uint8Array(b, 0, 2);
  if (k[0] === 0x1f && k[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const l = new DataView(b).getUint32(0, true); return { kopf: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), bytes: new Uint8Array(b, 4 + l) };
}

function form(T, k, B) {
  let p = k.ab; const g = new T.BufferGeometry();
  const spalten = (n, z, breit, tun) => {                  // Unterschiede aufsummieren, Spalte für Spalte
    for (let c = 0; c < z; c++) {
      let v = 0; const a = p + c * n, h = a + n * z;
      for (let i = 0; i < n; i++) { if (breit === 1) v = v + B[a + i] & 255; else { const u = B[a + i] | B[h + i] << 8; v = v + (u & 1 ? -(u + 1 >> 1) : u >> 1) & 65535; } tun(i, c, v); }
    }
    p += n * z * breit;
  };
  for (const [name, z, breit, lo, sp, quadrat] of k.l) {
    const f = new Float32Array(k.n * z), m = breit === 1 ? 255 : 65535;
    spalten(k.n, z, breit, (i, c, v) => { v /= m; f[i * z + c] = lo[c] + sp[c] * (quadrat ? v * v : v); }); g.setAttribute(name, new T.BufferAttribute(f, z));
  }
  const ix = new Uint16Array(k.i), d = k.i / 3; let neu = 0;                // 0 = der nächste neue Punkt, sonst Abstand zurück
  for (let i = 0; i < k.i; i++) { const q = p + (i / 3 | 0) + i % 3 * d, z = B[q] | B[q + k.i] << 8; ix[i] = neu - z; if (!z) neu++; }
  g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.geteilt = true; return g;
}

// Modelle aus Blender: lädt modelle/<gruppe>.bin (gebaut mit studio/quellen/modell/werkstatt.py) und macht daraus BufferGeometry.
//   const m = await modelle(THREE, "gruppe");   →  { name: BufferGeometry, … }, bei Fehlern {} (dann alte Form nehmen)
//   vorladen("gruppe") holt nur die Daten, sofort(THREE, "gruppe") gibt danach ohne Warten dasselbe zurück ({} falls noch nicht da)
// Attribute: position, normal, color (linear), art (x Eigenleuchten, y Glanz, z Pendeln in m, w Phase oder -Oberfläche), dazu eigene.
// Gibt es „name~fern“, steht sie auch in geometry.userData.fern (passt zu W.stufen). Geteilte Formen: nie dispose() aufrufen.
import * as DREI from "./vendor/three/three.module.min.js";
const roh = {}, da = {}, formen = {}, teil = {}, eilig = {};
let imSpiel = false; addEventListener("spiel-bereit", () => { imSpiel = true; }, { once: true });
const pause = () => new Promise((ok) => { requestAnimationFrame(() => setTimeout(ok, 0)); setTimeout(ok, 120); });

export const vorladen = (gruppe) => roh[gruppe] ||= holen(gruppe).then((d) => da[gruppe] = d).then((d) => imSpiel ? gemach(gruppe, d) : d).catch((e) => { console.warn("Modelle", gruppe, e && e.message); delete roh[gruppe]; return da[gruppe] = null; });   // ohne Netz nicht merken, der nächste Aufruf versucht es neu
// Läuft das Spiel schon, wird in kleinen Portionen ausgepackt (höchstens gut 3 ms je Bild, 24 ms, sobald jemand mit modelle() darauf wartet), damit nichts ruckt
async function gemach(gruppe, d) {
  const { kopf, bytes } = d, aus = teil[gruppe] = {}; let t = performance.now();
  for (const n in kopf) { if (performance.now() - t > (eilig[gruppe] ? 24 : 3)) { await pause(); t = performance.now(); } if (formen[gruppe]) return d; aus[n] ||= form(DREI, kopf[n], bytes); }
  sofort(DREI, gruppe); return d;
}
export const modelle = (T, gruppe) => (eilig[gruppe] = true, vorladen(gruppe)).then(() => sofort(T, gruppe));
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
  if (k[0] === 0x1f && k[1] === 0x8b) b = typeof DecompressionStream === "function" ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer() : auspacken(new Uint8Array(b));
  const l = new DataView(b).getUint32(0, true); return { kopf: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), bytes: new Uint8Array(b, 4 + l) };
}

// gzip von Hand auspacken, nur für Browser ohne DecompressionStream (Safari bis 16.3)
function auspacken(q) {
  let p = 10, o = 0, bits = 0, zahl = 0, letzter = 0; const f = q[3], n = q.length;
  if (f & 4) p += 2 + (q[p] | q[p + 1] << 8); for (const k of [8, 16]) if (f & k) while (q[p++]); if (f & 2) p += 2;
  const aus = new Uint8Array((q[n - 4] | q[n - 3] << 8 | q[n - 2] << 16 | q[n - 1] << 24) >>> 0);
  const lies = (k) => { while (zahl < k) { if (p >= n) throw new Error("gzip zu kurz"); bits |= q[p++] << zahl; zahl += 8; } const w = bits & (1 << k) - 1; bits >>>= k; zahl -= k; return w; };
  const baum = (l) => { const z = new Uint16Array(16), ab = new Uint16Array(16), s = new Uint16Array(l.length); for (const x of l) z[x]++; z[0] = 0; for (let i = 1; i < 16; i++) ab[i] = ab[i - 1] + z[i - 1]; l.forEach((x, i) => { if (x) s[ab[x]++] = i; }); return { z, s }; };
  const zeichen = ({ z, s }) => { let c = 0, e = 0, i = 0; for (let l = 1; l < 16; l++) { c |= lies(1); if (c - z[l] < e) return s[i + c - e]; i += z[l]; e = e + z[l] << 1; c <<= 1; } throw new Error("gzip kaputt"); };
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const WB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  while (!letzter) {
    letzter = lies(1); const art = lies(2);
    if (!art) { bits = zahl = 0; const l = q[p] | q[p + 1] << 8; p += 4; aus.set(q.subarray(p, p + l), o); o += l; p += l; continue; }
    let L, W; if (art === 1) { L = baum(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); W = baum(new Array(30).fill(5)); }
    else {
      const a = lies(5) + 257, b = lies(5) + 1, c = lies(4) + 4, k = new Array(19).fill(0), l = []; for (let i = 0; i < c; i++) k[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = lies(3); const K = baum(k);
      while (l.length < a + b) { const s = zeichen(K); if (s < 16) { l.push(s); continue; } const w = s === 16 ? l[l.length - 1] : 0; for (let i = s === 16 ? 3 + lies(2) : s === 17 ? 3 + lies(3) : 11 + lies(7); i; i--) l.push(w); }
      L = baum(l.slice(0, a)); W = baum(l.slice(a, a + b));
    }
    for (let s; (s = zeichen(L)) !== 256;) { if (s < 256) { aus[o++] = s; continue; } let l = LB[s - 257] + lies(LX[s - 257]); const d = zeichen(W), weg = WB[d] + lies(d < 4 ? 0 : (d >> 1) - 1); for (; l; l--, o++) aus[o] = aus[o - weg]; }
  }
  return aus.buffer;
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

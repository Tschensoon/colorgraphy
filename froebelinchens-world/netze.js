// Vorgerechnete Figurennetze (figuren/*.bin, gepackt). Fehlt eine Datei, rechnet figur-*.js das Netz selbst.
import { T } from "./kern.js";
const nah = new Map(), fern = new Map(), laeuft = new Map();
export const fertig = (id) => nah.get(id) || null, fertigFern = (id) => fern.get(id) || null;
const FELD = { position: [3, "i16"], normal: [3, "i8"], aOrt: [3, "i16"], aRuhe: [3, "i8"], aStoff: [0, "stoff"], aFa: [3, "u8"], aFb: [3, "u8"], skinIndex: [4, "si"], skinWeight: [4, "sw"] };
export function packe(g) {
  const n = g.attributes.position.count, namen = Object.keys(FELD).filter((k) => g.attributes[k]), teile = [], kopf = { n, i: g.index.count, namen, s: g.attributes.aStoff.itemSize };
  for (const k of namen) { const a = g.attributes[k], v = Float32Array.from(a.array), art = FELD[k][1];
    if (art === "i16") teile.push(new Int16Array(v.map((x) => Math.round(x * 12000)))); else if (art === "i8") teile.push(new Int8Array(v.map((x) => Math.round(x * 127))));
    else if (art === "stoff") teile.push(new Int16Array(v.map((x, i) => Math.round(Math.max(-3.2, Math.min(3.2, i % kopf.s ? x : x / 10)) * 10000)))); else if (art === "sw") teile.push(new Uint8Array(v.map((x) => Math.round(x * 255)))); else teile.push(new Uint8Array(v)); }
  teile.push(new Uint16Array(g.index.array)); return { kopf, teile };
}
export function binaer(liste) {                                                  // [{kopf, teile}] → Bytes, jedes Feld auf 4 ausgerichtet
  const auf = (x) => (x + 3) & ~3, t = new TextEncoder().encode(JSON.stringify(liste.map((l) => l.kopf))); let len = auf(4 + t.length); for (const l of liste) for (const a of l.teile) len += auf(a.byteLength);
  const b = new Uint8Array(len); new DataView(b.buffer).setUint32(0, t.length, true); b.set(t, 4); let o = auf(4 + t.length); for (const l of liste) for (const a of l.teile) { b.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), o); o += auf(a.byteLength); } return b;
}
function lies(buf) {
  const auf = (x) => (x + 3) & ~3, tl = new DataView(buf).getUint32(0, true), koepfe = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, tl))); let o = auf(4 + tl);
  return koepfe.map((k) => {
    const g = new T.BufferGeometry(), hol = (A, n) => { const a = new A(buf, o, n); o += auf(a.byteLength); return a; };
    for (const f of k.namen) { const [z0, art] = FELD[f], z = z0 || k.s, n = k.n * z;
      if (art === "i16") { const q = hol(Int16Array, n), v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = q[i] / 12000; g.setAttribute(f, new T.BufferAttribute(v, z)); }
      else if (art === "i8") g.setAttribute(f, new T.BufferAttribute(new Int8Array(hol(Int8Array, n)), z, true));
      else if (art === "stoff") { const q = hol(Int16Array, n), v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = q[i] / 10000 * (i % z ? 1 : 10); g.setAttribute(f, new T.BufferAttribute(v, z)); }
      else if (art === "si") g.setAttribute(f, new T.BufferAttribute(new Uint8Array(hol(Uint8Array, n)), z)); else g.setAttribute(f, new T.BufferAttribute(new Uint8Array(hol(Uint8Array, n)), z, true)); }
    g.setIndex(new T.BufferAttribute(new Uint16Array(hol(Uint16Array, k.i)), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.9); g.boundingBox = new T.Box3(new T.Vector3(-.6, 0, -.7), new T.Vector3(.6, 2.3, .6)); g.userData = { geteilt: true }; return g;
  });
}
// Dritte Stufe für die Ferne: gleiche Punkte, aber nur ein Vertreter je Zelle und Farbe. Teilt alle Felder, kostet nur einen kurzen Index
const GROB = new WeakMap();
export function grob(g, zelle = .1) {
  let r = GROB.get(g); if (r) return r; const p = g.attributes.position, n = p.count, wer = new Map(), v = new Uint32Array(n), f = g.attributes.aFa || g.attributes.farb, i0 = g.index.array, aus = [], da = new Set();
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) / zelle) + "," + Math.round(p.getY(i) / zelle) + "," + Math.round(p.getZ(i) / zelle) + (f ? "," + (f.getX(i) * 3 | 0) + (f.getY(i) * 3 | 0) + (f.getZ(i) * 3 | 0) : ""); let j = wer.get(k); if (j === undefined) wer.set(k, j = i); v[i] = j; }
  for (let i = 0; i < i0.length; i += 3) { const a = v[i0[i]], b = v[i0[i + 1]], c = v[i0[i + 2]]; if (a === b || b === c || a === c) continue; const s = [a, b, c].sort((x, y) => x - y).join(); if (da.has(s)) continue; da.add(s); aus.push(a, b, c); }
  r = new T.BufferGeometry(); for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); r.setIndex(n < 65536 ? new T.BufferAttribute(new Uint16Array(aus), 1) : new T.BufferAttribute(new Uint32Array(aus), 1)); r.boundingSphere = g.boundingSphere; r.boundingBox = g.boundingBox; r.userData = { geteilt: true }; GROB.set(g, r); return r;
}
export function lade(id) {
  if (!laeuft.has(id)) laeuft.set(id, (async () => { try {
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 20000); const r = await fetch(new URL(`./figuren/${id}.bin?v=1`, import.meta.url), { signal: ab.signal }); if (!r.ok) throw 0; const b = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); clearTimeout(uhr);
    const [a, f] = lies(b); nah.set(id, a); fern.set(id, f);
  } catch { /* dann rechnet die Figur selbst */ } })());
  return laeuft.get(id);
}

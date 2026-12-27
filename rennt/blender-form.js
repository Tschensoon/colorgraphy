// Modelle aus Blender (studio-modell.js) als Form für ARTEN in welt-formen.js: ausBlender(M.name) hat fertig() wie Form und liest sich auch über p, n, d, f, i.
// Farbe: linear → Ausgabewert. Ohne eigene Angaben gilt „gemalt“ (daten.x 0, daten.w 3), art.x über .2 leuchtet (3).
// Eigene Angaben je Teil in Blender über extra: typ (daten.x), wert (daten.w), wind (daten.z). pendel/phase aus Blender: daten.z = -(phase*4 + pendel).
import { T } from "./kern.js?v=1";

const hell = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
export function ausBlender(g) {
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, a = g.attributes.art, { typ, wert, wind } = g.attributes, N = p.count, F = { p: p.array, n: n.array, d: new Float32Array(N * 4), f: new Float32Array(N * 3), i: g.index.array };
  for (let i = 0; i < N; i++) {
    const t = typ ? Math.round(typ.getX(i)) : a.getX(i) > .2 ? 3 : 0, pe = a.getZ(i);
    F.d.set([t, 1, pe > .002 ? -(Math.round(a.getW(i)) * 4 + pe) : wind ? wind.getX(i) : 0, wert ? wert.getX(i) : t ? 0 : 3], i * 4);
    F.f.set([hell(c.getX(i)), hell(c.getY(i)), hell(c.getZ(i))], i * 3);
  }
  F.fertig = () => {
    const b = new T.InstancedBufferGeometry(), dazu = (k, v, z) => b.setAttribute(k, new T.BufferAttribute(v, z));
    dazu("position", F.p, 3); dazu("normal", F.n, 3); dazu("daten", F.d, 4); dazu("farb", F.f, 3); b.setIndex(new T.BufferAttribute(F.i, 1)); return b;
  };
  return F;
}
// bau(nah) für ARTEN: nah die feine, sonst die Fernfassung
export const bauAus = (g) => (nah) => ausBlender(nah ? g : g.userData.fern || g);

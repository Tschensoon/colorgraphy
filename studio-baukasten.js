// Modelle aus Blender (studio-modell.js) für die Materialien der Sonderlevel (stil-sonder.js: M.matt, M.glanz, M.zwei).
// Dort steht in art nur die Oberfläche (0 Lack, 1 Laub, 2 Holz, 3 Stoff, 5 Stein, 6 Pappe), im Modell steckt sie in art.w.
//   sonderForm(T, geo)            → BufferGeometry mit position, normal, color, art (dazu eigene Attribute, index gemeinsam)
//   insBau(T, bau, geo, matrix, farbe) mischt ein Modell in einen Bau (ein Netz für alles), farbe wird malgenommen
const OBER = { 0: 0, 1: 0, 2: 2, 3: 3, 4: 0, 5: 5, 6: 6, 7: 2, 11: 1 }, fertig = new WeakMap();
const oberflaeche = (geo) => { const a = geo.attributes.art, o = new Float32Array(a.count); for (let i = 0; i < a.count; i++) o[i] = a.getZ(i) ? 0 : OBER[Math.round(-a.getW(i))] ?? 0; return o; };
export function sonderForm(T, geo) {
  if (!geo) return null; if (fertig.has(geo)) return fertig.get(geo);
  const g = new T.BufferGeometry(); for (const n in geo.attributes) if (n !== "art") g.setAttribute(n, geo.attributes[n]);
  g.setAttribute("art", new T.BufferAttribute(oberflaeche(geo), 1)); g.setIndex(geo.index); g.boundingSphere = geo.boundingSphere; g.boundingBox = geo.boundingBox; g.userData.geteilt = true; fertig.set(geo, g); return g;
}
export function insBau(T, bau, geo, m, farbe) {
  if (!geo) return bau;
  const g = sonderForm(T, geo), { position: p, normal: n, color: c, art: a } = g.attributes, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m), b = bau.p.length / 3, f = farbe ? new T.Color(farbe) : { r: 1, g: 1, b: 1 };
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); bau.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); bau.n.push(v.x, v.y, v.z); bau.c.push(c.getX(i) * f.r, c.getY(i) * f.g, c.getZ(i) * f.b); bau.a.push(a.getX(i)); }
  for (let i = 0; i < g.index.count; i++) bau.i.push(b + g.index.getX(i)); return bau;
}

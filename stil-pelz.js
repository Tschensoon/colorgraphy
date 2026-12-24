// Fell in Schichten: die Felldreiecke liegen mehrfach leicht nach außen versetzt im selben Netz (ein Zeichenaufruf, ein Programm),
// in jeder Schicht bleiben nur die Härchen stehen. aPelz: 0 Haut, 1 Haarspitzen.
import * as T from "./vendor/three/three.module.min.js";
export function pelz(g, istFell, lagen = 2) {
  const st = g.attributes.aStoff, ix = g.index.array, n0 = st.count, tri = []; for (let i = 0; i < ix.length; i += 3) if (istFell(st.getX(ix[i])) && istFell(st.getX(ix[i + 1])) && istFell(st.getX(ix[i + 2]))) tri.push(ix[i], ix[i + 1], ix[i + 2]);
  const neu = new Map(), alt = []; for (const i of tri) if (!neu.has(i)) { neu.set(i, alt.length); alt.push(i); }
  const m = alt.length, aus = [...ix], P = new Float32Array(n0 + m * lagen); if (!lagen) P.fill(-1);   // Schildkröte und Elefant bleiben glatt
 
  for (let l = 0; l < lagen; l++) { P.fill((l + 1) / lagen, n0 + l * m, n0 + (l + 1) * m); for (const i of tri) aus.push(n0 + l * m + neu.get(i)); }
  for (const [name, a] of Object.entries(g.attributes)) {
    const s = a.itemSize, d = new a.array.constructor((n0 + m * lagen) * s); d.set(a.array);
    for (let l = 0; l < lagen; l++) alt.forEach((q, k) => { for (let c = 0; c < s; c++) d[(n0 + l * m + k) * s + c] = a.array[q * s + c]; });
    g.setAttribute(name, new T.BufferAttribute(d, s, a.normalized));
  }
  g.setAttribute("aPelz", new T.BufferAttribute(P, 1)); g.setIndex(aus); g.userData.haut = ix.length; return g;
}
// Schatten nur von der Haut werfen lassen
export function pelzSchatten(netz) { const g = netz.geometry, n = g.userData.haut; if (!n) return; netz.onBeforeShadow = () => g.setDrawRange(0, n); netz.onAfterShadow = () => g.setDrawRange(0, Infinity); }
export const PELZ_V = "attribute float aPelz;varying float vPelz;\n", PELZ_VERSATZ = "#include <begin_vertex>\n vPelz=aPelz;if(aPelz>0.)transformed+=normalize(normal+vec3(0.,-.45,.12))*aPelz*(abs(aStoff.x-2.)<.4?.005:.010);";
export const PELZ_F = "varying float vPelz;\n";
// kurz vor der Farbe: Härchen aussieben, unten dunkler als an den Spitzen
export const PELZ_SIEB = " float haar=texture(uFell,R*vec3(6.4,1.5,6.4)+vec3(R.y*.9,.13,R.y*.6)).g*.65+texture(uFell,R*vec3(9.1,2.6,9.1)+.37).g*.35;haar=mix(haar,.55,smoothstep(.010,.030,fwidth(R.x)+fwidth(R.y)+fwidth(R.z)));if(vPelz>0.&&haar<.30+.33*vPelz)discard;\n";

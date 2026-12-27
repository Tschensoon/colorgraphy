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
  g.setAttribute("aPelz", new T.BufferAttribute(P, 1));
  // hinten im selben Index zwei grobe Fassungen aus denselben Punkten: für die Ferne und für den Schatten. drawRange wählt aus, gezeichnet wird sonst nur bis `ganz`
  const U = g.userData; U.haut = ix.length; U.halb = ix.length + (lagen ? tri.length : 0); U.ganz = aus.length;
  for (const [name, raster] of [["duenn", .032], ["dunkel", .055]]) { const l = grob(g.attributes.position, ix, raster); U[name] = [aus.length, l.length]; for (const i of l) aus.push(i); }
  g.setIndex(aus); g.setDrawRange(0, U.ganz); return g;
}
// Punkte im Raster zusammenlegen (der erste vertritt die anderen), zusammengefallene und doppelte Dreiecke weglassen
function grob(P, ix, raster) {
  const zu = new Uint32Array(P.count), platz = new Map(), da = new Set(), aus = [];
  for (let i = 0; i < P.count; i++) { const s = (Math.round(P.getX(i) / raster) + 512) * 1048576 + (Math.round(P.getY(i) / raster) + 512) * 1024 + Math.round(P.getZ(i) / raster) + 512; let k = platz.get(s); if (k === undefined) platz.set(s, k = i); zu[i] = k; }
  for (let i = 0; i < ix.length; i += 3) {
    const a = zu[ix[i]], b = zu[ix[i + 1]], c = zu[ix[i + 2]]; if (a === b || b === c || a === c) continue;
    const s = [a, b, c].sort((x, y) => x - y).join(); if (!da.has(s)) { da.add(s); aus.push(a, b, c); }
  }
  return aus;
}
// Schatten aus der groben Fassung. Im Bild: nah das ganze Fell, ab HALB eine Lage, ab HAUT nur die Haut, ab FERN die grobe Fassung
const HALB = 7, HAUT = 13, FERN = 24, ort = new T.Vector3(), auge = new T.Vector3();
export function pelzSchatten(netz) {
  if (!netz.geometry.userData.haut) return; const ganz = () => { const g = netz.geometry; g.setDrawRange(0, g.userData.ganz || Infinity); };
  netz.onBeforeShadow = () => { const g = netz.geometry, s = g.userData.dunkel; if (s) g.setDrawRange(s[0], s[1]); else g.setDrawRange(0, g.userData.haut || Infinity); }; netz.onAfterShadow = ganz;
  netz.onBeforeRender = (r, sz, kam) => {
    const g = netz.geometry, U = g.userData; if (!U.duenn) return;
    const d = ort.setFromMatrixPosition(netz.matrixWorld).distanceTo(auge.setFromMatrixPosition(kam.matrixWorld));
    if (d > FERN) g.setDrawRange(U.duenn[0], U.duenn[1]); else g.setDrawRange(0, d > HAUT ? U.haut : d > HALB ? U.halb : U.ganz);
  };
  netz.onAfterRender = ganz;
}
export const PELZ_V = "attribute float aPelz;varying float vPelz;\n", PELZ_VERSATZ = "#include <begin_vertex>\n vPelz=aPelz;if(aPelz>0.)transformed+=normalize(normal+vec3(0.,-.45,.12))*aPelz*(abs(aStoff.x-2.)<.4?.005:.010);";
export const PELZ_F = "varying float vPelz;\n";
// kurz vor der Farbe: Härchen aussieben, unten dunkler als an den Spitzen
export const PELZ_SIEB = " float haar=texture(uFell,R*vec3(6.4,1.5,6.4)+vec3(R.y*.9,.13,R.y*.6)).g*.65+texture(uFell,R*vec3(9.1,2.6,9.1)+.37).g*.35;haar=mix(haar,.55,smoothstep(.010,.030,fwidth(R.x)+fwidth(R.y)+fwidth(R.z)));if(vPelz>0.&&haar<.30+.33*vPelz)discard;\n";

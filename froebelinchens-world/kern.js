// Fröbelinchens World – Kern: Paletten und Licht aus Farbenwind, Gelände und Farbmaske als Texturen einer festen Karte.
import "./fassung.js";
import * as T from "../vendor/three/three.module.min.js";
import { ZWEI } from "./gebiet.js";
import { HALB, N, HOEHE, KAHL, gegend, klemme } from "./karte.js";
export { T, klemme };
export const farbe = (hex) => new T.Color().setHex(parseInt(hex.replace("#", ""), 16), T.LinearSRGBColorSpace);
const F = ["oben", "hor", "nebel", "sonne", "hell", "dunkel", "a1", "a2", "a3"];
const pal = (name, hoehe, nacht, farben) => ({ name, hoehe, nacht, ...Object.fromEntries(farben.split(" ").map((h, i) => [F[i], farbe(h)])) });
export const LANDSCHAFTEN = ZWEI ? [
  pal("Almabendrot", .13, 0, "4A4FC0 FF9C78 EE9FA6 FFC67E A8CF58 2F6464 FF6F91 5FE0D0 FFD75A"),
  pal("Goldlaubmorgen", .17, 0, "3A93E0 FFE0A6 F8D6A0 FFD67E F0B234 8C3A3A E8402E FFC21E 7A4BD8"),
  pal("Scherbenmorgen", .24, 0, "129AD2 FFEBCB B4E8E0 FFEAB0 9CD45C 2A7F8A FF5A6E 12B5A8 B06CF0"),
  pal("Dschungeldampf", .21, 0, "1C9CC4 FFF2B4 BCECC0 FFEE9C 6CCB42 11584A FF4FA0 3FE0C0 FFB02E"),
] : [                                                    // Reihenfolge wie GEGENDEN in karte.js
  pal("Lavendelabend", .09, 0, "3A2590 FF8A52 F08A78 FFC46E A56BE8 432C86 FFA52E FF4A7E 4FE0C4"),
  pal("Morgenwiese", .17, 0, "2F86DC FFDDA0 F3D8A2 FFE39A 86C93C 156347 FF4F78 FFBE1E 6B45E0"),
  pal("Lagunendünen", .22, 0, "0E8FC8 F6E6B4 9FDCCB FFE7A4 F2BE66 A8553A FF5340 079C98 FFFFFF"),
  pal("Leuchtnacht", .2, 1, "070C3C 2F5CC0 2349A0 DCE8FF 2488A0 0B1A56 4CF5E0 FF6FD0 FFD75A"),
];
export const U = {
  uOben: { value: new T.Color() }, uHor: { value: new T.Color() }, uNebel: { value: new T.Color() }, uSonne: { value: new T.Color() },
  uHell: { value: new T.Color() }, uDunkel: { value: new T.Color() }, uA1: { value: new T.Color() }, uA2: { value: new T.Color() }, uA3: { value: new T.Color() },
  uSun: { value: new T.Vector3(.12, .1, -1).normalize() }, uNacht: { value: 0 }, uZeit: { value: 0 }, uKraft: { value: 1 },
  uDichte: { value: .0075 }, uAbfall: { value: .09 }, uBasis: { value: 0 },
  uMaske: { value: null }, uGrund: { value: null }, uZonen: { value: null }, uSpieler: { value: new T.Vector3() }, uHimmelA: { value: 1 },
};
const ZIEL = { uOben: "oben", uHor: "hor", uNebel: "nebel", uSonne: "sonne", uHell: "hell", uDunkel: "dunkel", uA1: "a1", uA2: "a2", uA3: "a3" };
// Mischt die vier Paletten nach Gewicht
export function stimmung(g) {
  let nacht = 0, sh = 0; for (const u in ZIEL) { const c = U[u].value.setRGB(0, 0, 0, T.LinearSRGBColorSpace); for (let i = 0; i < 4; i++) { const q = LANDSCHAFTEN[i][ZIEL[u]]; c.r += q.r * g[i]; c.g += q.g * g[i]; c.b += q.b * g[i]; } }
  for (let i = 0; i < 4; i++) { nacht += LANDSCHAFTEN[i].nacht * g[i]; sh += LANDSCHAFTEN[i].hoehe * g[i]; }
  U.uNacht.value = nacht; U.uSun.value.set(.12, sh, -1).normalize();
}
// ---------- Texturen ----------
{ const d = new Uint16Array(N * N * 4), h = T.DataUtils.toHalfFloat, L = (i, j) => HOEHE[klemme(j, 0, N - 1) * N + klemme(i, 0, N - 1)];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, nx = L(i - 1, j) - L(i + 1, j), nz = L(i, j - 1) - L(i, j + 1), l = Math.hypot(nx, 2, nz); d[k * 4] = h(HOEHE[k]); d[k * 4 + 1] = h(nx / l); d[k * 4 + 2] = h(nz / l); d[k * 4 + 3] = h(KAHL[k]); }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uGrund.value = t; }
{ const n = 128, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) gegend((i + .5) / n * 400 - HALB, (j + .5) / n * 400 - HALB).forEach((v, k) => { d[(j * n + i) * 4 + k] = v * 255; });
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uZonen.value = t; }

export const GLSL = /* glsl */`
uniform vec3 uOben,uHor,uNebel,uSonne,uHell,uDunkel,uA1,uA2,uA3,uSun,uSpieler;
uniform float uNacht,uZeit,uKraft,uDichte,uAbfall,uBasis;uniform sampler2D uMaske,uZonen;uniform highp sampler2D uGrund;
vec4 grund(vec2 p){return texture2D(uGrund,(p+200.5)/401.);}
float hoehe(vec2 p){return grund(p).r;}
vec3 normale(vec2 p){vec2 n=grund(p).gb;return vec3(n.x,sqrt(max(1.-dot(n,n),0.)),n.y);}
vec4 land(vec2 p){return texture2D(uZonen,(p+200.)/400.);}
float maskeW(vec2 p){return 1.;}                                  // die Welt ist überall bunt
float funkelW(vec2 p){return texture2D(uMaske,(p+200.)/400.).r;}  // 1 = hier funkelt es schon
vec3 farblos(vec3 c){float l=dot(c,vec3(.299,.587,.114));return mix(vec3(.27,.29,.40),vec3(.98,.95,.90),smoothstep(.1,.95,l));}
vec3 himmelFarbe(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uOben,1.-exp(-h*8.5));float s=max(dot(d,uSun),0.);
 c+=uSonne*(.26*pow(s,14.)+.28*pow(s,90.))*(1.-c*.6);return c;}
vec3 nebel(vec3 c,vec3 w){vec3 r=w-cameraPosition;float t=length(r);vec3 d=r/t;float k=d.y*uAbfall;k=abs(k)<1e-4?1e-4:k;
 float a=uDichte*exp(-max(cameraPosition.y-uBasis,0.)*uAbfall)*(1.-exp(clamp(-k*t,-20.,20.)))/k;
 float f=(1.-exp(-min(max(a,0.),8.)-t*t*.00004))*smoothstep(4.,40.,t);
 vec3 n=mix(uNebel,uSonne,.48*pow(max(dot(d,uSun),0.),10.));return mix(c,n,f);}
`;
// ---------- Maske über die ganze Karte, 256 × 256 Zellen: wo es funkelt (früher Farbe) ----------
const M = 256, Z = 400 / M;
export class Farbmaske {
  constructor() { this.ist = new Float32Array(M * M); this.daten = new Uint8Array(M * M); this.wellen = []; const t = this.tex = new T.DataTexture(this.daten, M, M, T.RedFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; U.uMaske.value = t; }
  leeren() { this.ist.fill(0); this.daten.fill(0); this.wellen.length = 0; this.tex.needsUpdate = true; }
  male(x, z, r) {
    const i0 = Math.max(0, Math.floor((x - r + HALB) / Z)), i1 = Math.min(M - 1, Math.ceil((x + r + HALB) / Z)), j0 = Math.max(0, Math.floor((z - r + HALB) / Z)), j1 = Math.min(M - 1, Math.ceil((z + r + HALB) / Z)), saum = Math.min(9, r * .4) + .01;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const px = (i + .5) * Z - HALB, pz = (j + .5) * Z - HALB, d = Math.hypot(px - x, pz - z) + 2.2 * Math.sin(px * .31 + pz * .17) + 1.6 * Math.sin(pz * .43), v = klemme((r - d) / saum, 0, 1), k = j * M + i; if (v > this.ist[k]) { this.ist[k] = v; this.daten[k] = v * 255; } }
    this.tex.needsUpdate = true;
  }
  welle(x, z, r) { this.wellen.push({ x, z, r, t: 0 }); }
  update(dt) { for (const w of this.wellen) { w.t = Math.min(1, w.t + dt / 3.2); this.male(w.x, w.z, w.r * (1 - (1 - w.t) ** 2)); } this.wellen = this.wellen.filter((w) => w.t < 1); }
  bei(x, z) { const i = klemme(Math.floor((x + HALB) / Z), 0, M - 1), j = klemme(Math.floor((z + HALB) / Z), 0, M - 1); return this.ist[j * M + i]; }
}
export { bus } from "./bus.js";
export const VORAB = new Set();   // Datentexturen, die sich je Bild ändern: effekte.js lädt sie vor dem Zeichnen hoch

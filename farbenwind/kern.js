// Farbenwind – gemeinsamer Kern: Paletten, Uniforms, Gelände, Farbmaske, Ereignisse.
// Farben werden unverändert ausgegeben (LinearSRGBColorSpace, kein Tonemapping).
import * as T from "../vendor/three/three.module.min.js";
export { T };

export const farbe = (hex) => new T.Color().setHex(parseInt(hex, 16), T.LinearSRGBColorSpace);

// Reihenfolge der Farben: oben, hor, nebel, sonne, hell, dunkel, a1, a2, a3
const F = ["oben", "hor", "nebel", "sonne", "hell", "dunkel", "a1", "a2", "a3"];
const pal = (name, hoehe, nacht, farben) => ({ name, hoehe, nacht, ...Object.fromEntries(farben.split(" ").map((h, i) => [F[i], farbe(h)])) });
export const LANDSCHAFTEN = [
  pal("Lavendelabend", .09, 0, "3B2A7A FF9E7A E79AB0 FFD59A B98AE8 4A3A96 FFB545 FF5E8A 6FE0C8"),
  pal("Morgenwiese", .17, 0, "3E8FD0 FFE3B8 F6D9C0 FFF3C4 A6D65A 2F8A62 FF6B8A FFC93C 7C5CE0"),
  pal("Lagunendünen", .22, 0, "0A86D0 B4F0EC 78D4E0 FFF1C6 F9D08A CF6F4E FF6250 0E9F98 FFFFFF"),
  pal("Leuchtnacht", .2, 1, "17106A 7A62E8 4A4AC0 E6F0FF 2CC0A8 1C3088 5CFFE0 FF7AD9 FFE66B"),
];

// ---------- Uniforms (alle Materialien teilen sich diese Objekte) ----------
export const U = {
  uOben: { value: new T.Color() }, uHor: { value: new T.Color() }, uNebel: { value: new T.Color() }, uSonne: { value: new T.Color() },
  uHell: { value: new T.Color() }, uDunkel: { value: new T.Color() }, uA1: { value: new T.Color() }, uA2: { value: new T.Color() }, uA3: { value: new T.Color() },
  uSun: { value: new T.Vector3(.22, .1, -1).normalize() },
  uNacht: { value: 0 },          // 0 Tag, 1 Leuchtnacht (Sterne, Leuchten)
  uZeit: { value: 0 },
  uKraft: { value: 1 },          // 0..1 Sättigung von Himmel, Nebel und Ferne
  uDichte: { value: .0082 }, uAbfall: { value: .09 }, uBasis: { value: 0 },
  uMaske: { value: null },
  uTinte: { value: 1 },          // 0..1: Farbe läuft wie Tinte über Himmel und Berge (Anfang des Levels), danach 1
  uSpieler: { value: new T.Vector3() },
};
const ZIEL = { uOben: "oben", uHor: "hor", uNebel: "nebel", uSonne: "sonne", uHell: "hell", uDunkel: "dunkel", uA1: "a1", uA2: "a2", uA3: "a3" };
// Mischt Landschaft a nach b (t 0..1) in die Uniforms.
export function setzeLandschaft(a, b = a, t = 0) {
  const A = LANDSCHAFTEN[a], B = LANDSCHAFTEN[b];
  for (const u in ZIEL) U[u].value.copy(A[ZIEL[u]]).lerp(B[ZIEL[u]], t);
  U.uNacht.value = A.nacht + (B.nacht - A.nacht) * t;
  U.uSun.value.set(.22, A.hoehe + (B.hoehe - A.hoehe) * t, -1).normalize();
}

// ---------- Gelände: Tal, das nach -z abfällt. JS und GLSL müssen gleich bleiben. ----------
const s = Math.sin;
export const TAL = 17;           // halbe Breite des bespielbaren Tals
export const mitte = (z) => 13 * s(z * .013) + 6 * s(z * .031 + 1.7);
export function hoehe(x, z) {
  const d = Math.max(Math.abs(x - mitte(z)) - TAL, 0);
  const huegel = 3.6 * s(z * .085 + .6 * s(x * .035)) + 1.5 * s(z * .037 + 2.1) + .7 * s(x * .16 + z * .05);
  return z * .13 + huegel + 26 * (1 - Math.exp(-d * d * .0011)) + d * .12 * s(z * .06 + x * .05);
}
export function normale(x, z, ziel) {
  const e = .3;
  return ziel.set(hoehe(x - e, z) - hoehe(x + e, z), 2 * e, hoehe(x, z - e) - hoehe(x, z + e)).normalize();
}

// ---------- GLSL-Vorspann für alle Shader ----------
export const GLSL = /* glsl */`
uniform vec3 uOben,uHor,uNebel,uSonne,uHell,uDunkel,uA1,uA2,uA3,uSun,uSpieler;
uniform float uNacht,uZeit,uKraft,uTinte,uDichte,uAbfall,uBasis;uniform sampler2D uMaske;
float mitte(float z){return 13.*sin(z*.013)+6.*sin(z*.031+1.7);}
float hoehe(vec2 p){float d=max(abs(p.x-mitte(p.y))-17.,0.);
 float h=3.6*sin(p.y*.085+.6*sin(p.x*.035))+1.5*sin(p.y*.037+2.1)+.7*sin(p.x*.16+p.y*.05);
 return p.y*.13+h+26.*(1.-exp(-d*d*.0011))+d*.12*sin(p.y*.06+p.x*.05);}
vec3 normale(vec2 p){vec2 e=vec2(.3,0.);return normalize(vec3(hoehe(p-e.xy)-hoehe(p+e.xy),.6,hoehe(p-e.yx)-hoehe(p+e.yx)));}
float maske(vec2 p){return texture2D(uMaske,p/192.).r;}
// ungemalt: helles Skizzenpapier, in dem die Farbe schon ganz zart zu ahnen ist
vec3 farblos(vec3 c){float l=dot(c,vec3(.299,.587,.114));return mix(vec3(.24,.27,.50),vec3(.96,.92,.86),smoothstep(.04,.95,l))*.30+c*.68+(c-l)*.22;}
// Tinte: x Deckung 0..1, y leuchtender Rand. r = Abstand vom Ausgangspunkt (0..2), n = Rauschen 0..1
vec2 tinte(float r,float n){float q=uTinte*3.6-r-n*1.25;return vec2(smoothstep(0.,.16,q),uTinte>.999?0.:smoothstep(-.05,.02,q)*(1.-smoothstep(.02,.42,q)));}
vec3 himmelBunt(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uOben,1.-exp(-h*3.2));float s=max(dot(d,uSun),0.);
 c+=uSonne*(.35*pow(s,8.)+.25*pow(s,90.))*(1.-c*.6);return c;}
vec3 himmelFarbe(vec3 d){vec3 c=himmelBunt(d);return mix(farblos(c),c,uKraft);}
vec3 nebel(vec3 c,vec3 w){vec3 r=w-cameraPosition;float t=length(r);vec3 d=r/t;float k=d.y*uAbfall;k=abs(k)<1e-4?1e-4:k;
 float a=uDichte*exp(-max(cameraPosition.y-uBasis,0.)*uAbfall)*(1.-exp(clamp(-k*t,-20.,20.)))/k;
 float f=1.-exp(-min(max(a,0.),8.)-t*t*.00004);
 vec3 n=mix(uNebel,uSonne,.6*pow(max(dot(d,uSun),0.),8.));return mix(c,mix(farblos(n),n,uKraft),f);}
`;
// Material mit gemeinsamen Uniforms; eigene über extra
export const material = (vert, frag, extra = {}, opt = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...extra }, vertexShader: GLSL + vert, fragmentShader: GLSL + frag, ...opt });

// ---------- Farbmaske: 128×128 Zellen über 192 m, läuft als Ring mit ----------
const N = 128, ZELLE = 192 / N;
export class Farbmaske {
  constructor() {
    this.ziel = new Float32Array(N * N); this.ist = new Float32Array(N * N); this.zier = new Float32Array(N * N); this.daten = new Uint8Array(N * N);
    this.tex = new T.DataTexture(this.daten, N, N, T.RedFormat);
    this.tex.magFilter = this.tex.minFilter = T.LinearFilter; this.tex.wrapS = this.tex.wrapT = T.RepeatWrapping;
    this.tex.needsUpdate = true; U.uMaske.value = this.tex; this.vorn = 0; this.neu = 0;
  }
  leeren(z = 0) { this.ziel.fill(0); this.zier.fill(0); this.ist.fill(0); this.vorn = Math.floor((z - 150) / ZELLE); this.neu = 0; }
  // Kreis färben, Rand weich; gibt die neu gefärbte Fläche in m² zurück. feld = this.zier färbt nur fürs Auge (zählt keine Punkte)
  male(x, z, r, staerke = 1, feld = this.ziel) {
    const i0 = Math.floor((x - r) / ZELLE), i1 = Math.ceil((x + r) / ZELLE), j0 = Math.floor((z - r) / ZELLE), j1 = Math.ceil((z + r) / ZELLE);
    let neu = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + .5) * ZELLE - x, dz = (j + .5) * ZELLE - z, d = Math.sqrt(dx * dx + dz * dz);
      const v = Math.min(1, Math.max(0, (r - d) / (r * .35 + .01))) * staerke, k = (j & 127) * N + (i & 127);
      if (v > feld[k]) { neu += v - feld[k]; feld[k] = v; }
    }
    return neu * ZELLE * ZELLE;
  }
  // z = Spielerposition; löscht Zeilen weit vorn, lässt Farbe weich einlaufen
  update(dt, z) {
    const vorn = Math.floor((z - 150) / ZELLE);
    while (this.vorn > vorn) { this.vorn--; const k = (this.vorn & 127) * N; this.ziel.fill(0, k, k + N); this.zier.fill(0, k, k + N); this.ist.fill(0, k, k + N); }
    const f = 1 - Math.exp(-dt * 5);
    for (let k = 0; k < N * N; k++) { this.ist[k] += (Math.max(this.ziel[k], this.zier[k]) - this.ist[k]) * f; this.daten[k] = this.ist[k] * 255; }
    this.tex.needsUpdate = true;
  }
}

// ---------- Ereignisse ----------
const hoerer = {};
export const bus = {
  hoere(name, fn) { (hoerer[name] ||= []).push(fn); },
  sende(name, daten = {}) { for (const fn of hoerer[name] || []) fn(daten); },
};
export const klemme = (v, a, b) => Math.min(b, Math.max(a, v));

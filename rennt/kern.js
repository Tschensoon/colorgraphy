// „Fröbelinchen rennt“ – Kern der Landschaft (angepasste Kopie aus farbenwind/kern.js): Paletten, Uniforms, Gelände, Strecke.
// Farben werden unverändert ausgegeben (LinearSRGBColorSpace, kein Tonemapping).
import * as T from "../vendor/three/three.module.min.js";
export { T };

export const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
export const farbe = (hex) => new T.Color().setHex(parseInt(hex, 16), T.LinearSRGBColorSpace);

// Reihenfolge der Farben: oben, hor, nebel, sonne, hell, dunkel, a1, a2, a3, weg
const F = ["oben", "hor", "nebel", "sonne", "hell", "dunkel", "a1", "a2", "a3", "weg"];
// boden: Anteile [Pflanzreihen, Wiese, Sand, Leuchten]; menge: [Gras, Grashöhe, Blumen, Schnee]; berge: [weich, sanfte Hügel, Inseln, spitz]; fern: [Meer am Horizont, unter Wasser]
// huegel: Höhe der Hänge links und rechts (1 voll, negativ: fällt ins Wasser ab); eis: Wasser gefroren; wetter: [Blätter, Schnee, Blasen, Glühwürmchen]; dichte: Dunst
const pal = (name, hoehe, nacht, farben, mehr) => ({ name, hoehe, nacht, boden: [0, 1, 0, 0], menge: [1, 1, 1, 0], berge: [0, 1, 0, 0], fern: [0, 0], huegel: [1, 1], eis: 0, wetter: [0, 0, 0, 0], dichte: .010, ...mehr, ...Object.fromEntries(farben.split(" ").map((h, i) => [F[i], farbe(h)])) });
// Index = Zone aus lauf-welt.js (ZONEN)
export const LANDSCHAFTEN = [
  pal("Garten", .17, 0, "2A7FD0 FFDFB4 CBE2D4 FFEDB8 93D44A 1C7A5C FF5F86 FFC22E 7A55E0 F0BE7C", { wetter: [.5, 0, 0, 0] }),
  pal("Bauernhof", .19, 0, "3E8FE0 FFDE9C F0D09C FFE8A0 F2BC3E A05A34 E8402F FFD24A 4C7BE0 DDA468", { boden: [1, 0, 0, 0], berge: [.8, .2, 0, 0], menge: [1, 1.1, .7, 0] }),
  pal("See", .2, 0, "1273B8 C4F0E4 8CCFD8 FFF1C4 86CF6A 14707A FF7E6B 12A5B0 FFFFFF E8CC98", { berge: [.2, 0, .8, 0], fern: [1, 0], huegel: [.8, -1] }),
  pal("Herbst", .12, 0, "47479C FFAE76 E09A88 FFD488 E8982F 7A3350 E23E2A FFB020 A82C6A C4896A", { berge: [.6, .4, 0, 0], wetter: [1, 0, 0, 0] }),
  pal("Laternennacht", .2, 1, "0A0F3C 4A5CB8 2C4290 E6F0FF 2F93A6 191150 5CFFE0 FF7AD9 FFC65B 7C6EC4", { boden: [0, 0, 0, 1], berge: [0, .3, 0, .7], wetter: [0, 0, 0, 1], dichte: .012 }),
  pal("Winter", .13, 0, "3C80D2 FFCFC2 C0D0F0 FFE9CC EEF5FF 6C88D2 FF6A7A 58C4EA FFFFFF B4C8EC", { menge: [.45, .7, .25, 1], berge: [0, 0, 0, 1.1], huegel: [-.8, 1], eis: 1, wetter: [0, 1, 0, 0] }),
  pal("Dschungel", .2, 0, "0F7E8A E4F0A0 86C48C FFF0A0 72C63C 0A5248 FF4F70 FFB020 A050E8 B57A4C", { menge: [1, 1.25, 1.2, 0], berge: [.5, .5, 0, 0], wetter: [0, 0, 0, .3], dichte: .013 }),
  pal("Riff", .3, 0, "0848A0 5FD8E4 2C9CC4 D8FFF2 E6CF94 23789E FF6A5E FFC040 A866FF EAD6A2", { boden: [0, .35, .65, 0], menge: [.7, 1.5, .5, 0], berge: [.2, 0, 0, .8], fern: [0, 1], wetter: [0, 0, 1, 0], dichte: .017 }),
];
// Weihnachtslook: Schnee liegt überall außer im Riff
export function winterlich() { LANDSCHAFTEN.forEach((l, i) => { if (i === 7 || i === 5) return; l.menge = [l.menge[0] * .85, l.menge[1] * .85, l.menge[2] * .6, .62]; l.wetter = [l.wetter[0] * .4, .8, 0, l.wetter[3]]; }); }

// ---------- Uniforms (alle Materialien teilen sich diese Objekte) ----------
export const U = {
  uOben: { value: new T.Color() }, uHor: { value: new T.Color() }, uNebel: { value: new T.Color() }, uSonne: { value: new T.Color() },
  uHell: { value: new T.Color() }, uDunkel: { value: new T.Color() }, uA1: { value: new T.Color() }, uA2: { value: new T.Color() }, uA3: { value: new T.Color() },
  uSun: { value: new T.Vector3(.22, .1, -1).normalize() },
  uNacht: { value: 0 },          // 0 Tag, 1 Leuchtnacht (Sterne, Leuchten)
  uZeit: { value: 0 },
  uKraft: { value: 1 },          // 0..1 Sättigung von Himmel, Nebel und Ferne
  uDichte: { value: .010 }, uAbfall: { value: .09 }, uBasis: { value: 0 },
  uMaske: { value: null }, uVoll: { value: 1 },   // uVoll 1: alles farbig, 0: nur wo die Farbmaske es sagt
  uStrecke: { value: null },
  uWeg: { value: farbe("F0BE7C") },   // helle Wegfarbe der Welt
  uSpieler: { value: new T.Vector3() },
  uTon: { value: new T.Color(1, 1, 1) },       // Tageszeit auf fest gemalten Farben (Bäume, Schnee)
  uGrenze: { value: -1e6 }, uGel: { value: new T.Vector4(1, 1, 1, 1) },   // Lage des Weltwechsels; Hanghöhe links/rechts davor und dahinter
};
const ZIEL = { uOben: "oben", uHor: "hor", uNebel: "nebel", uSonne: "sonne", uHell: "hell", uDunkel: "dunkel", uA1: "a1", uA2: "a2", uA3: "a3", uWeg: "weg" };
// Mischt Landschaft a nach b (t 0..1), darüber liegt die Tageszeit (nacht, abendrot je 0..1).
const GRUND = Object.fromEntries(Object.keys(ZIEL).map((u) => [u, new T.Color()])), MIX = { nacht: 0, dichte: .01, n: 0, r: 0 };
const NACHT = { uOben: farbe("0B1240"), uHor: farbe("4A62B0"), uNebel: farbe("2C4282"), uSonne: farbe("DCE6FF") }, ABEND = { uOben: farbe("5A4A9A"), uHor: farbe("FF9A6A"), uNebel: farbe("E28A84"), uSonne: farbe("FFC070") };
const tonN = new T.Color(.36, .45, .84), tonR = new T.Color(1.04, .84, .80), weiss = new T.Color(1, 1, 1), nachtBlau = farbe("3A50A8");
function mischen() {
  const n = MIX.n * (1 - MIX.nacht), r = MIX.r * (1 - MIX.nacht) * .8; U.uTon.value.copy(weiss).lerp(tonR, r).lerp(tonN, n);
  for (const u in ZIEL) { const c = U[u].value.copy(GRUND[u]); if (NACHT[u]) c.lerp(ABEND[u], r).lerp(NACHT[u], n * .92); else if (u === "uHell" || u === "uDunkel" || u === "uWeg") c.multiply(U.uTon.value).lerp(nachtBlau, n * (u === "uDunkel" ? .3 : .38)); }
  U.uNacht.value = Math.max(MIX.nacht, n); U.uDichte.value = MIX.dichte;
}
export function setzeLandschaft(a, b = a, t = 0) {
  const A = LANDSCHAFTEN[a], B = LANDSCHAFTEN[b], m = (x, y) => x + (y - x) * t;
  for (const u in ZIEL) GRUND[u].copy(A[ZIEL[u]]).lerp(B[ZIEL[u]], t);
  MIX.nacht = m(A.nacht, B.nacht); MIX.dichte = m(A.dichte, B.dichte); U.uSun.value.set(.22, m(A.hoehe, B.hoehe), -1).normalize(); mischen();
}
export function tageszeit(nacht, rot) { if (nacht === MIX.n && rot === MIX.r) return; MIX.n = nacht; MIX.r = rot; mischen(); }

// ---------- Strecke: Ring aus 512 Stützstellen im Abstand von 1 m ----------
// Je Stelle vier Werte: r Mittellinie, g Mittellinie des falschen Asts an der Gabelung, b dessen halbe Breite (0: keiner), a Ebenheit um ihn herum
// Alle Abschnitte liegen hintereinander in Richtung -z. ab.az = Lage des Anfangs, ab.h = Seite (-1, 0, 1), ab.dreh = Abbiegerichtung.
// An jeder Ecke schwingt der Weg um BOGEN Meter zur Abbiegeseite. BOGEN_VOR m davor beginnt der Bogen, nach BOGEN_LANG m ist er fertig
// (dort stehen nie Hindernisse, siehe hindernisseVerteilen).
const s = Math.sin, RING = 512, BOGEN = 13, BOGEN_VOR = 8, BOGEN_LANG = 21, FALSCH = 8;   // FALSCH: so weit schwingt der falsche Ast zur anderen Seite
export const TAL = 12;           // halbe Breite des ebenen Tals
export const WEG = 2.9;          // halbe Wegbreite, wie H in lauf.js
const ziel = new Float32Array(RING * 4), ist = new Float32Array(RING * 4);
const linie = new T.DataTexture(ist, RING, 1, T.RGBAFormat, T.FloatType);
linie.minFilter = linie.magFilter = T.NearestFilter; linie.needsUpdate = true; U.uStrecke.value = linie;
let gleitet = 0;
const lies = (feld, z, k = 0) => { const i = Math.floor(z), f = z - i, a = feld[(i & 511) * 4 + k], b = feld[((i + 1) & 511) * 4 + k]; return a + (b - a) * f; };
const schwingung = (z) => .8 * s(z * .05) + .5 * s(z * .021 + 1);
const bogen = (t) => { t = klemme(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };
// Lage, wenn man an der Ecke des Abschnitts geradeaus liefe, und Mitte des falschen Asts
export const geradeaus = (ab, z) => ab.h * BOGEN + schwingung(z);
export const falscherAst = (ab, z) => geradeaus(ab, z) - ab.dreh * FALSCH * bogen((ab.az - ab.L + BOGEN_VOR - z) / BOGEN_LANG);
// Nach jedem neuen Abschnitt aufrufen. sofort: Neustart, sonst gleitet nur das ferne, noch unbekannte Ende weich nach.
export function streckeSetzen(abschnitte, sofort) {
  const a0 = abschnitte[0]; if (!a0) return;
  const oben = Math.floor(a0.az) + 130;
  for (let n = 0; n < RING; n++) {
    const z = oben - n; let v = a0.h * BOGEN, g = 0, breit = 0, eben = 0;
    for (const ab of abschnitte) {
      let t = (ab.az - ab.L + BOGEN_VOR - z) / BOGEN_LANG; if (t <= 0) break;
      const d = z - (ab.az - ab.L);                      // Meter vor (+) oder hinter (-) der Ecke
      if (d > -26) { g = v - ab.dreh * FALSCH * bogen(t); breit = d > 0 ? 2.8 : 2.8 * Math.sqrt(Math.max(0, 1 + d / 8.5)); eben = klemme((d + 26) / 11, 0, 1); }
      v += ab.dreh * BOGEN * bogen(t);
    }
    const k = (z & 511) * 4; ziel[k] = v + schwingung(z); ziel[k + 1] = (eben ? g : v) + schwingung(z); ziel[k + 2] = breit; ziel[k + 3] = eben;
  }
  if (sofort) { ist.set(ziel); gleitet = 0; } else gleitet = 2.5;
  linie.needsUpdate = true;
}
export function streckeSchritt(dt) {
  if (gleitet <= 0) return;
  gleitet -= dt; const f = gleitet <= 0 ? 1 : 1 - Math.exp(-dt * 3);
  for (let i = 0; i < RING * 4; i++) ist[i] += (ziel[i] - ist[i]) * f;
  linie.needsUpdate = true;
}
export const mitte = (z) => lies(ist, z);
// Für Dinge auf dem Weg: endgültige Lage, auch wenn das Bild noch nachgleitet
export const mitteFest = (z) => lies(ziel, z);
// Bereich einer Gabelung: hier darf nichts Großes stehen, sonst verdeckt es Äste und Wegweiser
export function gabelNah(x, z) {
  for (const d of [0, -14, 9]) {
    if (lies(ziel, z + d, 3) <= 0) continue;
    const a = lies(ziel, z), b = lies(ziel, z, 1); if (x > Math.min(a, b) - 6.5 && x < Math.max(a, b) + 6.5) return true;
  }
  return false;
}
// Abstand zum nächsten Ast, für Kleines am Wegrand
export function wegAbstand(x, z) {
  const m = mitte(z), a = Math.abs(x - m) / Math.hypot(1, mitte(z + .5) - mitte(z - .5)), b = lies(ist, z, 2); if (b <= .01) return a;
  return Math.min(a, Math.abs(x - lies(ist, z, 1)) / Math.hypot(1, lies(ist, z + .5, 1) - lies(ist, z - .5, 1)) + 2.9 - b);
}
export const richtungBei = (z) => Math.atan2(mitteFest(z + 1.5) - mitteFest(z - 1.5), 3);   // rotation.y in Laufrichtung

// ---------- Gelände. JS und GLSL müssen gleich bleiben. Der Weg selbst ist quer eben und steigt längs höchstens um 10 %. ----------
export const wegHoehe = (z) => z * .035 + .8 * s(z * .047) + .9 * s(z * .021 + 2.1);
// Hanghöhe g > 0: Hügel, g < 0: das Ufer fällt nach gut 5 m ins Wasser ab
export const wasserHoehe = (z) => z * .035 - 2.4;
export const hang = (seite, z) => { const g = U.uGel.value; let t = klemme((z - U.uGrenze.value + 22) / 44, 0, 1); t = t * t * (3 - 2 * t); const n = seite < 0 ? g.z : g.w; return n + ((seite < 0 ? g.x : g.y) - n) * t; };
const huegel = (d, g, u) => (g > 0 ? 24 * g * (1 - Math.exp(-d * d * .0011)) : 7 * g * (1 - Math.exp(-u * u * .03)));
export function hoehe(x, z) {
  const i = Math.floor(z), f = z - i, A = (i & 511) * 4, B = ((i + 1) & 511) * 4, e = ist[A + 3] + (ist[B + 3] - ist[A + 3]) * f;
  let q = Math.abs(x - (ist[A] + (ist[B] - ist[A]) * f)); if (e > 0) q = Math.min(q, Math.abs(x - (ist[A + 1] + (ist[B + 1] - ist[A + 1]) * f)) + (1 - e) * 26);
  const d = Math.max(q - TAL, 0); let r = klemme((q - 3.6) / 8, 0, 1); r = r * r * (3 - 2 * r);
  return wegHoehe(z) + r * (.8 * s(x * .16 + z * .05) + .9 * s(z * .085 + x * .06) + .35) + (q > 5.5 ? huegel(d, hang(x - ist[A], z), q - 5.5) + d * .12 * s(z * .06 + x * .05) * klemme(hang(x - ist[A], z), .15, 1) : 0);
}
export function normale(x, z, ziel) {
  const e = .3;
  return ziel.set(hoehe(x - e, z) - hoehe(x + e, z), 2 * e, hoehe(x, z - e) - hoehe(x, z + e)).normalize();
}

// ---------- GLSL-Vorspann für alle Shader ----------
export const GLSL = /* glsl */`
uniform vec3 uOben,uHor,uNebel,uSonne,uHell,uDunkel,uA1,uA2,uA3,uSun,uSpieler,uWeg,uTon;
uniform float uNacht,uZeit,uKraft,uDichte,uAbfall,uBasis,uVoll,uGrenze;uniform vec4 uGel;uniform sampler2D uMaske;uniform highp sampler2D uStrecke;
vec2 strecke(float z){float i=floor(z);int n=int(i)&511;float a=texelFetch(uStrecke,ivec2(n,0),0).r,b=texelFetch(uStrecke,ivec2((n+1)&511,0),0).r;return vec2(a+(b-a)*(z-i),b-a);}
float mitte(float z){return strecke(z).x;}
vec4 gabel(float z,out vec2 st){float i=floor(z);int n=int(i)&511;vec4 a=texelFetch(uStrecke,ivec2(n,0),0),b=texelFetch(uStrecke,ivec2((n+1)&511,0),0);st=b.xy-a.xy;return mix(a,b,z-i);}
// Abstand quer zum Weg, auch im Bogen; der falsche Ast der Gabelung zählt mit und wird zum Ende hin schmal
float wegAbstand(vec2 p){vec2 m;vec4 g=gabel(p.y,m);float a=abs(p.x-g.x)/sqrt(1.+m.x*m.x);if(g.z<=.01)return a;return min(a,abs(p.x-g.y)/sqrt(1.+m.y*m.y)+2.9-g.z);}
// Weg: festgetretener Boden in der Farbe der Welt. l Licht 0..1, wa Abstand zur Mitte, a/b grobes und feines Rauschen
vec3 wegFarbe(float l,float wa,vec4 a,vec4 b){
 vec3 tief=mix(uWeg*.66,uDunkel,.26);vec3 c=mix(tief,uWeg,clamp(l,0.,1.));
 c=mix(c,mix(uWeg,uHell,.5)*.92,smoothstep(.5,.74,a.g)*.42);              // grüne Schleier wie auf der Wiese
 c=mix(c,tief*.92,smoothstep(.52,.78,b.r)*.2);                             // dunkle Trittstellen
 c*=1.-.16*smoothstep(1.3,2.7,wa);c+=uSonne*.09*smoothstep(.56,.8,b.g)*l;   // zum Rand hin satter, helle Körner
 return mix(c,mix(uNebel,c,.55),.4*uNacht);}
float hoehe(vec2 p){vec2 st;vec4 g=gabel(p.y,st);float q=abs(p.x-g.x);if(g.w>0.)q=min(q,abs(p.x-g.y)+(1.-g.w)*26.);float d=max(q-12.,0.);
 vec2 hg=mix(uGel.zw,uGel.xy,smoothstep(uGrenze-22.,uGrenze+22.,p.y));float h=p.x<g.x?hg.x:hg.y;
 return p.y*.035+.8*sin(p.y*.047)+.9*sin(p.y*.021+2.1)+smoothstep(3.6,11.6,q)*(.8*sin(p.x*.16+p.y*.05)+.9*sin(p.y*.085+p.x*.06)+.35)+(h>0.?24.*h*(1.-exp(-d*d*.0011)):7.*h*(1.-exp(-pow(max(q-5.5,0.),2.)*.03)))+d*.12*sin(p.y*.06+p.x*.05)*clamp(h,.15,1.);}
vec3 normale(vec2 p){vec2 e=vec2(.3,0.);return normalize(vec3(hoehe(p-e.xy)-hoehe(p+e.xy),.6,hoehe(p-e.yx)-hoehe(p+e.yx)));}
float maske(vec2 p){return texture2D(uMaske,p/192.).r;}
vec3 farblos(vec3 c){float l=dot(c,vec3(.299,.587,.114));return mix(vec3(.27,.29,.40),vec3(.98,.95,.90),smoothstep(.1,.95,l));}
vec3 himmelFarbe(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uOben,1.-exp(-h*3.2));float s=max(dot(d,uSun),0.);
 c+=uSonne*(.35*pow(s,8.)+.25*pow(s,90.))*(1.-c*.6);return mix(farblos(c),c,uKraft);}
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
    this.ziel = new Float32Array(N * N); this.ist = new Float32Array(N * N); this.daten = new Uint8Array(N * N);
    this.tex = new T.DataTexture(this.daten, N, N, T.RedFormat);
    this.tex.magFilter = this.tex.minFilter = T.LinearFilter; this.tex.wrapS = this.tex.wrapT = T.RepeatWrapping;
    this.tex.needsUpdate = true; U.uMaske.value = this.tex; this.vorn = 0; this.neu = 0;
  }
  leeren(z = 0) { this.ziel.fill(0); this.ist.fill(0); this.vorn = Math.floor((z - 150) / ZELLE); this.neu = 0; }
  // Kreis färben, Rand weich; gibt die neu gefärbte Fläche in m² zurück
  male(x, z, r, staerke = 1) {
    const i0 = Math.floor((x - r) / ZELLE), i1 = Math.ceil((x + r) / ZELLE), j0 = Math.floor((z - r) / ZELLE), j1 = Math.ceil((z + r) / ZELLE);
    let neu = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + .5) * ZELLE - x, dz = (j + .5) * ZELLE - z, d = Math.sqrt(dx * dx + dz * dz);
      const v = Math.min(1, Math.max(0, (r - d) / (r * .35 + .01))) * staerke, k = (j & 127) * N + (i & 127);
      if (v > this.ziel[k]) { neu += v - this.ziel[k]; this.ziel[k] = v; }
    }
    return neu * ZELLE * ZELLE;
  }
  // z = Spielerposition; löscht Zeilen weit vorn, lässt Farbe weich einlaufen
  update(dt, z) {
    const vorn = Math.floor((z - 150) / ZELLE);
    while (this.vorn > vorn) { this.vorn--; const k = (this.vorn & 127) * N; this.ziel.fill(0, k, k + N); this.ist.fill(0, k, k + N); }
    const f = 1 - Math.exp(-dt * 5);
    for (let k = 0; k < N * N; k++) { this.ist[k] += (this.ziel[k] - this.ist[k]) * f; this.daten[k] = this.ist[k] * 255; }
    this.tex.needsUpdate = true;
  }
}

// ---------- Ereignisse ----------
const hoerer = {};
export const bus = {
  hoere(name, fn) { (hoerer[name] ||= []).push(fn); },
  sende(name, daten = {}) { for (const fn of hoerer[name] || []) fn(daten); },
};

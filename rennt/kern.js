// „Fröbelinchen rennt“ – Kern der Landschaft (angepasste Kopie aus farbenwind/kern.js): Paletten, Uniforms, Gelände, Strecke.
// Farben werden unverändert ausgegeben (LinearSRGBColorSpace, kein Tonemapping).
import * as T from "../vendor/three/three.module.min.js";
export { T };

export const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
export const farbe = (hex) => new T.Color().setHex(parseInt(hex, 16), T.LinearSRGBColorSpace);

// Reihenfolge der Farben: oben, hor, nebel, sonne, hell, dunkel, a1, a2, a3, weg, stein (Pflaster), schatt, tonT, tonL
// schatt: damit wird Boden im Schlagschatten malgenommen (kühl, nie grau); tonT/tonL: Farbstich der Tiefen und der Lichter im fertigen Bild, 808080 = neutral
const F = ["oben", "hor", "nebel", "sonne", "hell", "dunkel", "a1", "a2", "a3", "weg", "stein", "schatt", "tonT", "tonL"];
// boden: Anteile [Pflanzreihen, Wiese, Sand, Leuchten]; menge: [Gras, Grashöhe, Blumen, Schnee]; berge: [weich, sanfte Hügel, Inseln, spitz]; fern: [Meer am Horizont, unter Wasser]
// huegel: Höhe der Hänge links und rechts (1 voll, negativ: fällt ins Wasser ab); eis: Wasser gefroren; wetter: [Blätter, Schnee, Blasen, Glühwürmchen]; dichte: Dunst; pflaster: [Schnee bleibt im Weihnachtslook liegen (0 = Belag ist schon Schnee), frei, Glanz, Leuchten der Fugen]
const pal = (name, hoehe, nacht, farben, mehr) => ({ name, hoehe, nacht, boden: [0, 1, 0, 0], menge: [1, 1, 1, 0], berge: [0, 1, 0, 0], fern: [0, 0], huegel: [1, 1], eis: 0, himmel: [.9, .9, .3, 0], mal: "FFFFFF", wetter: [0, 0, 0, 0], pflaster: [.8, .7, .5, 0], dichte: .010, ...mehr, ...Object.fromEntries(farben.split(" ").map((h, i) => [F[i], farbe(h)])) });
// himmel: [Wolkentürme, ihre Höhe, Schleier, Nordlicht (nachts Milchstraße)]; mal: Dachfarbe des Wahrzeichens am Horizont (Bild ferne.jpg, Feld = Zone)
// Index = Zone aus lauf-welt.js (ZONEN)
export const LANDSCHAFTEN = [
  pal("Garten", .17, 0, "2A7FD0 FFD6AC D6E0D0 FFE4A4 A2D84A 1E7C58 FF5F86 FFC22E 7A55E0 F2BC78 FADCAE 7A80B8 7C7E90 88827A", { himmel: [.9, .95, .35, 0], mal: "FF8FB0", pflaster: [.86, .8, .55, 0], wetter: [.5, 0, 0, 0] }),
  pal("Bauernhof", .19, 0, "3E8FE0 FFD892 F2CE9E FFDC8C F6C644 94682E E8402F FFD24A 4C7BE0 E2B074 F6D6A2 8076A8 7A7C92 88827A", { himmel: [1, 1.2, .3, 0], mal: "C8452E", pflaster: [.62, .25, .45, 0], boden: [1, 0, 0, 0], berge: [.8, .2, 0, 0], menge: [1, 1.1, .7, 0] }),
  pal("See", .2, 0, "0C74C4 BEF0EC 8CD2E0 FFF6DC 7ED08A 0E7488 FF7E6B 12A5B0 FFFFFF EED8AC E6E6DE 6C8CC0 768196 84827C", { himmel: [.55, .7, .3, 0], mal: "E8503C", pflaster: [.8, .5, .8, 0], berge: [.2, 0, .8, 0], fern: [1, 0], huegel: [.8, -1] }),
  pal("Herbst", .12, 0, "4A4AA6 FFB27C E2A096 FFC878 F0A436 7E3E5C E23E2A FFB020 A82C6A D09870 EDB898 7C68AC 7A7692 8A807A", { himmel: [.5, .75, 1, 0], mal: "B03A4A", pflaster: [.86, .3, .7, 0], berge: [.6, .4, 0, 0], wetter: [1, 0, 0, 0] }),
  pal("Laternennacht", .2, 1, "0A0F3C 4A5CB8 2C4290 E6F0FF 2F93A6 191150 5CFFE0 FF7AD9 FFC65B 7C6EC4 9C98E6 5058A8 747896 867F84", { himmel: [.35, .7, .15, .8], mal: "7A4AC8", pflaster: [.92, .1, .9, 1], boden: [0, 0, 0, 1], berge: [0, .3, 0, .7], wetter: [0, 0, 0, 1], dichte: .012 }),
  pal("Winter", .13, 0, "3C80D2 FFC8B4 C4CCF0 FFDDB4 EAEDFF 5C78CC FF6A7A 58C4EA FFFFFF BCCAEC B4C4EC 7C90D8 767E98 86817C", { himmel: [.45, .7, .12, 1], mal: "9CDCFF", pflaster: [0, 0, .7, 0], menge: [.45, .7, .25, 1], berge: [0, 0, 0, 1.1], huegel: [-.8, 1], eis: 1, wetter: [0, 1, 0, 0] }),
  pal("Dschungel", .2, 0, "0F7E8A E4F0A0 86C48C FFF0A0 72C63C 0A5248 FF4F70 FFB020 A050E8 BE8654 C6C89A 5C8898 6C8886 8A8676", { himmel: [1, 1.3, .5, 0], mal: "3E9A54", pflaster: [.9, 1, .75, 0], menge: [1, 1.25, 1.2, 0], berge: [.5, .5, 0, 0], wetter: [0, 0, 0, .3], dichte: .013 }),
  pal("Riff", .3, 0, "0848A0 5FD8E4 2C9CC4 D8FFF2 E6CF94 23789E FF6A5E FFC040 A866FF EAD6A2 F6E2C8 5C8CC4 6E8296 82847E", { himmel: [0, 0, 0, 0], mal: "FF7A6E", pflaster: [.5, .2, .5, 0], boden: [0, .35, .65, 0], menge: [.7, 1.5, .5, 0], berge: [.2, 0, 0, .8], fern: [0, 1], wetter: [0, 0, 1, 0], dichte: .017 }),
];
// Naturfarben: Grün und Sonne wie auf einem Foto, nicht wie aus dem Farbkasten (Nacht und Riff bleiben, wie sie sind)
{ const h = {}, DUNST = farbe("C4DDF2"); LANDSCHAFTEN.forEach((l, i) => { if (i === 4 || i === 7) return; for (const [n, s, d] of [["hell", .76, .94], ["dunkel", .78, .92], ["sonne", .62, 1], ["hor", .70, 1], ["oben", .9, 1], ["nebel", .75, 1]]) { const c = l[n]; if (!c) continue; c.getHSL(h, T.LinearSRGBColorSpace); c.setHSL(h.h, h.s * s, h.l * d, T.LinearSRGBColorSpace); if (i !== 3 && (n === "hor" || n === "nebel")) c.lerp(DUNST, n === "hor" ? .5 : .4); } }); }
// Weihnachtslook: Schnee liegt überall außer im Riff
// Hügel niedriger als früher, damit Himmel, Berge und Wahrzeichen frei stehen
{ const G = [.46, .46, .55, .40, .48, .6, .5, .5]; LANDSCHAFTEN.forEach((l, i) => { l.huegel = l.huegel.map((h) => (h > 0 ? h * G[i] : h)); }); }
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
  uSeg: { value: Array.from({ length: 6 }, () => new T.Vector4(1e6, 1e6, 0, 0)) }, uVor: { value: [0, 0, 0, 0, 0, 0] },   // Abschnitte der Strecke, siehe unten
  uVorn: { value: new T.Vector2(0, -1) }, uWegT: { value: 0 },   // Laufrichtung (weich) und Lage der Kamera entlang der Strecke
  uWeg: { value: farbe("F0BE7C") },   // helle Wegfarbe der Welt
  uStein: { value: farbe("F3D6B4") }, uPfl: { value: new T.Vector4(.86, .8, .55, 0) },   // Pflaster der Welt, siehe pflaster oben
  uLaub: { value: null }, uWolken: { value: null }, uBlatt: { value: null }, uGrund: { value: null }, uBau: { value: null }, uFerne: { value: null }, uGipfel: { value: null },   // gemalte Kacheln (malen.js)
  uSpieler: { value: new T.Vector3() },
  uPiste: { value: 0 },          // 1: Skipiste der Schlittenfahrt (steiler Hang, gewalzter Schnee), sonst 0
  uBelag: { value: new T.Vector4(1, 1, 1, 1) },   // Farbton und Sättigung des Wegbelags, im Dorf wärmer (lauf.js, dorfAuf)
  uSchatt: { value: farbe("7382B8") }, uTonT: { value: farbe("808080") }, uTonL: { value: farbe("808080") },   // Schattenfarbe am Boden, Farbstich von Tiefen und Lichtern
  uTon: { value: new T.Color(1, 1, 1) },       // Tageszeit auf fest gemalten Farben (Bäume, Schnee)
  uGrenze: { value: -1e6 }, uGrR: { value: new T.Vector2(0, 1) }, uGel: { value: new T.Vector4(1, 1, 1, 1) },   // Lage des Weltwechsels; Hanghöhe links/rechts davor und dahinter
};
const ZIEL = { uOben: "oben", uHor: "hor", uNebel: "nebel", uSonne: "sonne", uHell: "hell", uDunkel: "dunkel", uA1: "a1", uA2: "a2", uA3: "a3", uWeg: "weg", uStein: "stein", uSchatt: "schatt", uTonT: "tonT", uTonL: "tonL" };
// Mischt Landschaft a nach b (t 0..1), darüber liegt die Tageszeit (nacht, abendrot je 0..1).
const GRUND = Object.fromEntries(Object.keys(ZIEL).map((u) => [u, new T.Color()])), MIX = { nacht: 0, dichte: .01, n: 0, r: 0 };
const NACHT = { uOben: farbe("0B1240"), uHor: farbe("5674CC"), uNebel: farbe("3E5AB2"), uSonne: farbe("E2EAFF"), uSchatt: farbe("5C64A8"), uTonT: farbe("7A7C8E"), uTonL: farbe("867F84") }, ABEND = { uOben: farbe("5A4A9A"), uHor: farbe("FF9A6A"), uNebel: farbe("E28A84"), uSonne: farbe("FFC070"), uSchatt: farbe("7C68AC"), uTonT: farbe("787494"), uTonL: farbe("8E8076") };
const tonN = new T.Color(.56, .65, 1.02), tonR = new T.Color(1.04, .84, .80), weiss = new T.Color(1, 1, 1), nachtBlau = farbe("3A50A8");
function mischen() {
  const n = MIX.n * (1 - MIX.nacht), r = MIX.r * (1 - MIX.nacht) * .8; U.uTon.value.copy(weiss).lerp(tonR, r).lerp(tonN, n);
  for (const u in ZIEL) { const c = U[u].value.copy(GRUND[u]); if (NACHT[u]) c.lerp(ABEND[u], r).lerp(NACHT[u], n * .92); else if (u === "uHell" || u === "uDunkel" || u === "uWeg" || u === "uStein") c.multiply(U.uTon.value).lerp(nachtBlau, n * (u === "uDunkel" ? .3 : .38)); }
  U.uNacht.value = Math.max(MIX.nacht, n); U.uDichte.value = MIX.dichte;
}
export function setzeLandschaft(a, b = a, t = 0) {
  const A = LANDSCHAFTEN[a], B = LANDSCHAFTEN[b], m = (x, y) => x + (y - x) * t;
  for (const u in ZIEL) GRUND[u].copy(A[ZIEL[u]]).lerp(B[ZIEL[u]], t);
  MIX.nacht = m(A.nacht, B.nacht); MIX.dichte = m(A.dichte, B.dichte); sonnenHoehe = m(A.hoehe, B.hoehe); sonne(sonnenYaw); mischen();
}
// Die Sonne steht immer vor der Figur und dreht an der Ecke weich mit
let sonnenHoehe = .1, sonnenYaw = 0;
export function sonne(yaw) { sonnenYaw = yaw; const a = Math.sin(yaw), b = Math.cos(yaw); U.uSun.value.set(.22 * b - a, sonnenHoehe, -b - .22 * a).normalize(); U.uVorn.value.set(-a, -b); }
export function tageszeit(nacht, rot) { if (nacht === MIX.n && rot === MIX.r) return; MIX.n = nacht; MIX.r = rot; mischen(); }

// ---------- Strecke: gerade Abschnitte mit rechtwinkligen Ecken ----------
// ab.ax/az = Anfang, ab.h = Richtung (0 nach -z, 1 nach +x, -1 nach -x), ab.L = Länge, ab.dreh = Abbiegerichtung, ab.t0 = Lage entlang der ganzen Strecke
// (t nimmt in Laufrichtung ab). Der Weg reicht an jeder Ecke STUMMEL Meter über sie hinaus: das ist der falsche Ast der T-Kreuzung.
const s = Math.sin, N_SEG = 6;
export const STUMMEL = 8, TAL = 12, WEG = 2.9;   // TAL: halbe Breite des ebenen Tals, WEG: halbe Wegbreite, wie H in lauf.js
let liste = [], seg = [], waechst = false;
export const yawVon = (h) => -h * Math.PI / 2;     // rotation.y in Laufrichtung
function segmente() {
  waechst = false; seg = liste.slice(0, N_SEG).map((a, i) => { const w = a.wuchs * a.wuchs * (3 - 2 * a.wuchs); if (w < 1) waechst = true; return { ax: a.ax, az: a.az, h: a.h, L: a.L * w, v: i ? STUMMEL * w : 200 }; });
  for (let i = 0; i < N_SEG; i++) { const a = seg[i]; if (a) { U.uSeg.value[i].set(a.ax, a.az, a.h, a.L); U.uVor.value[i] = a.v; } else { U.uSeg.value[i].set(1e6, 1e6, 0, 0); U.uVor.value[i] = 0; } }
}
// Nach jedem neuen Abschnitt aufrufen. sofort: Neustart, sonst wächst das ferne, neue Stück weich ins Gelände.
export function streckeSetzen(abschnitte, sofort) {
  let vor = null; for (const a of abschnitte) { if (a.t0 === undefined) a.t0 = vor ? vor.t0 - vor.L : 0; if (sofort) a.wuchs = 1; else a.wuchs ??= 0; vor = a; }
  liste = abschnitte; segmente();
}
export function streckeSchritt(dt) { if (!waechst) return; for (const a of liste) a.wuchs = Math.min(1, a.wuchs + dt / 1.5); segmente(); }
// Punkt an der Streckenlage t, w Meter rechts der Mitte. aus: dort ist die Strecke noch nicht bekannt. ecke: Abstand zur nächsten Ecke
export function ort(t, w, o) {
  let a = liste[0]; o.aus = !a; if (!a) return o;
  for (const b of liste) { a = b; if (b.t0 - t <= b.L) break; }
  const l = a.t0 - t, h = a.h; o.aus = l > a.L; o.h = h; o.ecke = Math.min(a === liste[0] ? 1e3 : l, a.L - l);
  if (h) { o.x = a.ax + h * l; o.z = a.az + h * w; } else { o.x = a.ax + w; o.z = a.az - l; } return o;
}
// Abstand Q zum nächsten Stück Weg und Seite (-1 links, 1 rechts der Strecke)
let Q = 0, SEITE = 1;   // SEITE läuft am freien Ende der Strecke weich von -1 nach 1
function lage(x, z) {
  let q = 1e12, b = 1e12, s1 = 0;
  for (let i = 0; i < seg.length; i++) {
    const a = seg[i], rx = x - a.ax, rz = z - a.az, al = a.h ? a.h * rx : -rz, qu = a.h ? a.h * rz : rx, vorn = Math.max(al - a.L, 0), d = Math.max(-a.v - al, vorn), e = i ? Math.max(-al, vorn) : d;
    q = Math.min(q, d * d + qu * qu); const f = e * e + qu * qu; if (f < b * .98 - .001 || (f < b * 1.02 + .001 && Math.abs(qu) > Math.abs(s1))) { b = Math.min(b, f); s1 = qu; }
  }
  Q = Math.sqrt(q); SEITE = klemme(s1 / (Math.sqrt(b) * .5 + .001), -1, 1);
}
export function wegAbstand(x, z) { lage(x, z); return Q; }
// Bereich einer Ecke: hier darf nichts Großes stehen, sonst verdeckt es Wege und Wegweiser
export function gabelNah(x, z) { for (let i = 1; i < seg.length; i++) if (Math.hypot(x - seg[i].ax, z - seg[i].az) < 11.5) return true; return false; }

// ---------- Gelände. JS und GLSL müssen gleich bleiben. Der Weg selbst ist fast eben, er neigt sich höchstens um 7 %. ----------
export const wegHoehe = (z) => z * .035 + .5 * s(z * .047) + .6 * s(z * .021 + 2.1) + U.uPiste.value * (z * .27 + 2.1 * s(z * .037));   // Piste: rund 17 Grad mit Kanten
// Hanghöhe g > 0: Hügel, g < 0: das Ufer fällt nach gut 5 m ins Wasser ab
export const wasserHoehe = (z) => z * .035 - 2.4;
export const hang = (seite, x, z) => { const g = U.uGel.value, r = U.uGrR.value; let t = klemme((x * r.x + z * r.y - U.uGrenze.value + 22) / 44, 0, 1); t = t * t * (3 - 2 * t); const u = seite * .5 + .5, n = g.z + (g.w - g.z) * u; return n + (g.x + (g.y - g.x) * u - n) * t; };
const huegel = (d, g, u) => (g > 0 ? 24 * g * (1 - Math.exp(-d * d * .0011)) : 7 * g * (1 - Math.exp(-u * u * .03)));
export function hoehe(x, z) {
  lage(x, z); const q = Q, d = Math.max(q - TAL, 0); const P = U.uPiste.value; let r = klemme((q - 3.6 - 5.4 * P) / (8 - 2 * P), 0, 1); r = r * r * (3 - 2 * r); const g = q > 5.5 ? hang(SEITE, x, z) : 0;
  return wegHoehe(z) + r * (.8 * s(x * .16 + z * .05) + .9 * s(z * .085 + x * .06) + .35) + (q > 5.5 ? huegel(d, g, q - 5.5) + d * .12 * s(z * .06 + x * .05) * klemme(g, .15, 1) : 0);
}
export function normale(x, z, ziel) {
  const e = .3;
  return ziel.set(hoehe(x - e, z) - hoehe(x + e, z), 2 * e, hoehe(x, z - e) - hoehe(x, z + e)).normalize();
}

// ---------- GLSL-Vorspann für alle Shader ----------
export const GLSL = /* glsl */`
uniform vec3 uOben,uHor,uNebel,uSonne,uHell,uDunkel,uA1,uA2,uA3,uSun,uSpieler,uWeg,uTon,uStein,uSchatt;uniform vec4 uPfl;uniform sampler2D uLaub,uWolken,uBlatt,uGrund,uBau;
uniform vec4 uBelag;uniform float uPiste,uNacht,uZeit,uKraft,uDichte,uAbfall,uBasis,uVoll,uGrenze;uniform vec4 uGel;uniform vec2 uGrR,uVorn;uniform float uWegT;uniform vec4 uSeg[6];uniform float uVor[6];uniform sampler2D uMaske;
// x Abstand zum nächsten Stück Weg (samt falschem Ast), y Abstand quer zur Strecke mit Vorzeichen (rechts +), zw Richtung nach rechts
vec4 lage(vec2 p){float q=1e12,b=1e12;vec4 r=vec4(0.,0.,1.,0.);
 for(int i=0;i<6;i++){vec4 g=uSeg[i];vec2 o=p-g.xy;float k=abs(g.z),al=g.z*o.x-(1.-k)*o.y,qu=(1.-k)*o.x+g.z*o.y,vo=max(al-g.w,0.),d=max(-uVor[i]-al,vo),e=i==0?d:max(-al,vo);
  q=min(q,d*d+qu*qu);float f=e*e+qu*qu;if(f<b*.98-.001||(f<b*1.02+.001&&abs(qu)>abs(r.y))){b=min(b,f);r.y=qu;r.zw=vec2(1.-k,g.z);}}
 r.x=sqrt(q);return r;}
// Wert für links/rechts, am freien Ende der Strecke weich gemischt
float seite(vec4 g,vec2 h){return mix(h.x,h.y,clamp(g.y/max(g.x,.01),-.5,.5)+.5);}
float wegAbstand(vec2 p){float q=1e12;for(int i=0;i<6;i++){vec4 g=uSeg[i];vec2 o=p-g.xy;float k=abs(g.z),al=g.z*o.x-(1.-k)*o.y,qu=(1.-k)*o.x+g.z*o.y,d=max(max(-uVor[i]-al,al-g.w),0.);q=min(q,d*d+qu*qu);}return sqrt(q);}
float grenzLage(vec2 p){return dot(p,uGrR)-uGrenze;}   // Meter vor (+) oder hinter (-) dem Weltwechsel
// Licht auf der Bühne: heller Kegel um Figur und nächste Meter, dahinter ruhiger, ab 45 m wieder offen. Malt über lichtfleck() Boden, Gras und Pflanzen.
float buehnenLicht(vec2 p){vec2 d=p-uSpieler.xz;float v=dot(d,uVorn)-5.,q=dot(d,vec2(-uVorn.y,uVorn.x));float k=exp(-(q*q*.045+v*v*(v>0.?.0075:.028)));
 return mix(mix(.86,1.09+.10*uNacht,k),1.,max(smoothstep(24.,62.,v),uPiste));}
vec3 mitVorn(vec3 w){vec2 d=w.xz-cameraPosition.xz;w.xz=cameraPosition.xz+vec2(-uVorn.y,uVorn.x)*d.x-uVorn*d.y;return w;}   // dreht etwas, das für den Blick nach -z gebaut ist, in die Laufrichtung
// Weg: festgetretener Boden in der Farbe der Welt. l Licht 0..1, wa Abstand zur Mitte, a/b grobes und feines Rauschen
vec3 wegFarbe(float l,float wa,vec4 a,vec4 b){
 vec3 tief=mix(uWeg*.66,uDunkel,.26);vec3 c=mix(tief,uWeg,clamp(l,0.,1.));
 c=mix(c,mix(uWeg,uHell,.5)*.92,smoothstep(.5,.74,a.g)*.42);              // grüne Schleier wie auf der Wiese
 c=mix(c,tief*.92,smoothstep(.52,.78,b.r)*.2);                             // dunkle Trittstellen
 c*=1.-.16*smoothstep(1.3,2.7,wa);c+=uSonne*.09*smoothstep(.56,.8,b.g)*l;   // zum Rand hin satter, helle Körner
 return mix(c,mix(uNebel,c,.55),.4*uNacht);}
float hoehe(vec2 p){vec4 g=lage(p);float q=g.x,d=max(q-12.,0.);
 vec2 hg=mix(uGel.zw,uGel.xy,smoothstep(-22.,22.,grenzLage(p)));float h=seite(g,hg);
 return p.y*.035+.5*sin(p.y*.047)+.6*sin(p.y*.021+2.1)+uPiste*(p.y*.27+2.1*sin(p.y*.037))+smoothstep(3.6+5.4*uPiste,11.6+3.4*uPiste,q)*(.8*sin(p.x*.16+p.y*.05)+.9*sin(p.y*.085+p.x*.06)+.35)+(h>0.?24.*h*(1.-exp(-d*d*.0011)):7.*h*(1.-exp(-pow(max(q-5.5,0.),2.)*.03)))+d*.12*sin(p.y*.06+p.x*.05)*clamp(h,.15,1.);}
vec3 normale(vec2 p){vec2 e=vec2(.3,0.);return normalize(vec3(hoehe(p-e.xy)-hoehe(p+e.xy),.6,hoehe(p-e.yx)-hoehe(p+e.yx)));}
// Laub mit einzelnen Blättern: o Lage am Busch, N wird geneigt. Rückgabe: Licht im Blattwerk, Zufallswert je Blatt
vec2 blattwerk(vec3 o,inout vec3 N,float stark){vec3 g=abs(N);g*=g;g*=g;g/=g.x+g.y+g.z;vec4 a=texture2D(uLaub,o.zy),b=texture2D(uLaub,o.xz),c=texture2D(uLaub,o.xy);
 vec3 d=g.x*vec3(0.,a.g-.5,a.r-.5)+g.y*vec3(b.r-.5,0.,b.g-.5)+g.z*vec3(c.r-.5,c.g-.5,0.);N=normalize(N+d*2.*stark);return a.ba*g.x+b.ba*g.y+c.ba*g.z;}
float maske(vec2 p){return texture2D(uMaske,p/192.).r;}
vec3 farblos(vec3 c){float l=dot(c,vec3(.299,.587,.114));return mix(vec3(.27,.29,.40),vec3(.98,.95,.90),smoothstep(.1,.95,l));}
vec3 himmelFarbe(vec3 d){float h=max(d.y,0.);vec3 c=mix(uHor,uOben,1.-exp(-h*4.6));float s=max(dot(d,uSun),0.);
 c+=uSonne*(.15*pow(s,8.)+.20*pow(s,70.))*(1.-c*.6);return mix(farblos(c),c,uKraft);}
vec3 nebel(vec3 c,vec3 w){vec3 r=w-cameraPosition;float t=length(r);vec3 d=r/t;float k=d.y*uAbfall;k=abs(k)<1e-4?1e-4:k;
 float a=uDichte*exp(-max(cameraPosition.y-uBasis,0.)*uAbfall)*(1.-exp(clamp(-k*t,-20.,20.)))/k;
 float f=1.-exp(-min(max(a,0.),8.)*smoothstep(-6.,34.,t)-t*t*.00004-.24*smoothstep(38.,130.,t)*exp(-max(w.y-uBasis-4.,0.)*.10));   // vorn klar, Talnebel in der Tiefe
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

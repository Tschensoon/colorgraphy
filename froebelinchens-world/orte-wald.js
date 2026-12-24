// Leuchtwald: Laternenlichtung mit Laternenhäuschen, Wurzelbrücken, hohle Bäume mit Pilzkreis und Marktkarren, Herzbaum.
import { T, farbe } from "./kern.js";
import { hoehe, hindernis } from "./karte.js";
import { mat } from "./welt.js";
import { Bau, Bodenbild, roden, HOLZ, HOLZ2, tuer, kiste, fass, fels, dingMat } from "./bau.js";
const { sin, cos, PI, max, min, hypot, exp, sqrt, abs, round } = Math;
export const HOHLE = [[-77, -105, .3], [-74, -115, 1.7], [-66, -119.5, 3.1], [-57, -118, 4.4], [-52.5, -102, 5.2]];
const RINDE = "#6a4f8e", RINDE2 = "#9a78c4", MOOS = "#4cc79a", LAUB = ["#2f9f98", "#46c9a8", "#2a86ac", "#5a78d8"], BUNT = ["#ff7ad9", "#6fffe0", "#ffd95a", "#ff8a5c", "#a88bff"], WARM = "#ffbe55";

// ---------- Werkzeug, auch für die Mühle ----------
export const klotz = (B, b, h, t, f, o = {}) => B.dazu(new T.BoxGeometry(b, h, t), f, { ...o, y: (o.y || 0) + (o.mitte ? 0 : h / 2) });
// Ast, Wurzel, Balken: Rohr, das sich verjüngt und leicht knorrig ist
export function ast(B, q, r0, r1, f, o = {}) {
  const k = new T.CatmullRomCurve3(q.map((v) => new T.Vector3(...v))), l = o.l || q.length * 3, F = k.computeFrenetFrames(l), P = []; for (let i = 0; i <= l; i++) P.push(k.getPoint(i / l));
  return B.flaeche((u, v) => { const i = round(v * l), a = u * 2 * PI, r = (r0 + (r1 - r0) * v) * (1 + (o.knorr ?? .14) * sin(a * 3 + v * 7)), c = cos(a) * r, s = sin(a) * r, p = P[i], n = F.normals[i], b = F.binormals[i]; return [p.x + n.x * c + b.x * s, p.y + n.y * c + b.y * s, p.z + n.z * c + b.z * s]; }, o.n || 8, l, f, { art: 1, ...o });
}
// Leuchtendes in einem Aufruf. Arten: 0 Lichthof, 1 Lichtnetz, 2 Lichtkegel, 3 Glühwürmchen, 4 Lichtfleck am Boden, 5 Zauberkreis, 6 schwebender Funke, 7 Lichthof, der mit uDuck verlischt
export class Schein {
  constructor() { this.p = []; this.e = []; this.f = []; this.d = []; this.i = []; }
  viereck(P, E, f, d) { const a = this.p.length / 3, c = farbe(f); for (let k = 0; k < 4; k++) { this.p.push(...P[k]); this.e.push(...E[k]); this.f.push(c.r, c.g, c.b); this.d.push(...d); } this.i.push(a, a + 1, a + 2, a, a + 2, a + 3); return this; }
  hof(x, y, z, r, f, art = 0, ph = abs(x * 7.3 + z * 3.1) % 6.28, st = 1) { const p = [x, y, z]; return this.viereck([p, p, p, p], [[-1, -1], [1, -1], [1, 1], [-1, 1]], f, [art, r, ph, st]); }
  kegel(x, y, z, h, r, f, nr = 0, st = 1) { const u = [x, y, z], o = [x, y + h, z]; this.viereck([u, u, o, o], [[-1, 0], [1, 0], [1, 1], [-1, 1]], f, [2, r, nr, st]); return this.fleck(x, y + .07, z, r * 1.2, f, 4, nr, st); }
  fleck(x, y, z, r, f, art = 4, nr = 0, st = 1) { return this.viereck([[x - r, y, z + r], [x + r, y, z + r], [x + r, y, z - r], [x - r, y, z - r]], [[-1, -1], [1, -1], [1, 1], [-1, 1]], f, [art, r, nr, st]); }
  netzwerk(a, b, c, d, f) { return this.viereck([a, b, c, d], [[-1, -1], [1, -1], [1, 1], [-1, 1]], f, [1, 1, a[0], 1]); }
  netz() {
    const g = new T.BufferGeometry(), A = (n, v, k) => g.setAttribute(n, new T.Float32BufferAttribute(v, k)); A("position", this.p, 3); A("ecke", this.e, 2); A("farb", this.f, 3); A("info", this.d, 4); g.setIndex(this.i); g.computeBoundingSphere(); g.boundingSphere.radius += 5;
    const m = mat(`attribute vec2 ecke;attribute vec3 farb;attribute vec4 info;varying vec3 w,fa;varying vec2 e;varying vec4 v;varying float ke;uniform vec4 uKegel;uniform float uDuck;
void main(){vec3 p=position;e=ecke;v=info;fa=farb;vec3 re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),ho=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float A=info.x;
 ke=info.z<.5?uKegel.x:info.z<1.5?uKegel.y:info.z<2.5?uKegel.z:uKegel.w;
 if(A>2.5&&A<3.5){float t=uUhr*.35+info.z*9.;p+=vec3(sin(t+info.z)*1.6,sin(t*1.7)*.5,cos(t*.8+info.z*3.)*1.6);}
 if(A>5.5&&A<6.5){float t=fract(uUhr*.045+info.z*.159);p+=vec3(sin(uUhr*.5+info.z*5.)*.7,t*5.,cos(uUhr*.37+info.z*3.)*.7);v.w*=sin(t*3.1416);}
 if(A>6.5)v.w*=1.-uDuck;
 if(A<.5||(A>2.5&&A<3.5)||A>5.5)p+=(re*ecke.x+ho*ecke.y)*info.y;
 else if(A>1.5&&A<2.5)p+=normalize(vec3(re.x,0.,re.z))*ecke.x*mix(info.y,.25,ecke.y);
 w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `varying vec3 w,fa;varying vec2 e;varying vec4 v;varying float ke;uniform float uStark;
void main(){float A=v.x,r=length(e),a=0.;
 if(A<.5||A>6.5){a=pow(max(1.-r,0.),2.2)*(.62+.1*sin(uUhr*2.3+v.z)+.05*sin(uUhr*7.1+v.z*3.));}
 else if(A<1.5){float k=atan(e.y,e.x),s=k*14./6.2832,f=abs(fract(s)-.5)*2.,bo=r*(1.+.09*cos((fract(s)-.5)*6.283)),ri=abs(fract(bo*7.)-.5)*2.,fw=max(fwidth(bo*7.)*2.,.05),fs=max(.035/max(r,.05),fwidth(e.x)*8./max(r,.05));
  a=max(smoothstep(1.-fw*1.4,1.,ri)*.75,smoothstep(1.-fs,1.,f)*.8)*(1.-smoothstep(.86,1.,r));float gl=smoothstep(.93,1.,sin(k*3.+r*6.-uUhr*1.1));a*=.42+.9*gl;}
 else if(A<2.5){float n=texture2D(uRausch,vec2(e.x*.2+w.x*.05+uUhr*.008,e.y*.35-uUhr*.02)).r;a=(1.-smoothstep(.25,1.,abs(e.x)))*(.16+.5*e.y*e.y+.16*(1.-e.y))*(.55+.8*n)*ke;}
 else if(A<3.5){a=(pow(max(1.-r,0.),2.)+smoothstep(.3,.1,r))*smoothstep(-.1,.7,sin(uUhr*1.3+v.z*17.));}
 else if(A<4.5){a=(1.-smoothstep(.1,1.,r))*.34*ke;}
 else if(A<5.5){float k=atan(e.y,e.x)+uUhr*.06,q=smoothstep(.022,.0,abs(r-.9))+smoothstep(.016,.0,abs(r-.74))+smoothstep(.75,1.,sin(k*12.))*smoothstep(.05,.03,abs(r-.82));a=q*.55+.12*(1.-smoothstep(.2,1.,r));}
 else a=pow(max(1.-r,0.),2.)+smoothstep(.28,.08,r);
 gl_FragColor=vec4(fa*a*v.w*uStark*mix(.72,1.,uNacht)*dunst(w).a,1.);}`, { uKegel: { value: new T.Vector4(1, 1, 1, 1) }, uStark: { value: 1 }, uDuck: { value: 0 } }, { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
    const n = new T.Mesh(g, m); n.renderOrder = 24; return n;
  }
}
// Stein mit bemoostem Kopf und schlafendem Gesicht nach Süden
export function moosgesicht(B, x, z, s, ry = 0, saat = 1) {
  B.hin(x, hoehe(x, z), z, ry, s, (B) => { fels(B, 0, .55, 0, 1, "#9a93c8", saat); B.kugel(.86, MOOS, { y: .98, z: -.12, sy: .55, art: 6, n: 10, unten: false });
    for (const k of [-1, 1]) B.dazu(new T.TorusGeometry(.17, .035, 4, 8, PI), "#2b2550", { x: k * .33, y: .72, z: .97, rz: PI, unten: false }).kugel(.09, "#ff9fd0", { x: k * .55, y: .5, z: .88, sz: .4, n: 6, unten: false });
    B.kugel(.13, "#b7b0de", { y: .56, z: 1.04, n: 7, unten: false }).dazu(new T.TorusGeometry(.13, .03, 4, 7, PI), "#2b2550", { y: .4, z: 1, rz: PI, unten: false }); });
  hindernis({ x, z, r: s * .95 });
}
export function farn(B, x, z, s = 1, saat = 0, f = "#1f8f8a", f2 = "#7dffe2") {
  B.hin(x, hoehe(x, z) - .03, z, saat, s, (B) => { for (let i = 0; i < 6; i++) { const a = i * PI / 3 + .3 * sin(saat + i * 2), l = 1 + .3 * sin(saat * 3 + i), ca = cos(a), sa = sin(a); B.flaeche((u, v) => { const q = (u - .5) * .42 * sin(PI * min(1, v * .93 + .07)), r = l * v; return [ca * r - sa * q, l * (1.05 * v - .8 * v * v) + abs(u - .5) * .12, sa * r + ca * q]; }, 2, 4, f, { f2, art: 6, wind: .15, glut: .22, unten: false }); } });
}
export const leuchtpilz = (B, x, y, z, s, f = "#ff7ad9") => { B.rad(.09 * s, .06 * s, .42 * s, "#d9d2ff", { x, y, z, n: 6, unten: false }).dreh([[.3, 0], [.27, .13], [.14, .23], [0, .26]].map(([a, b]) => [a * s, b * s]), f, { x, y: y + .36 * s, z, art: 7, glut: .55, n: 9, unten: false }); };
const krone = (B, x, y, z, r, f, o = {}) => { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; g.deleteAttribute("uv"); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .13 * sin(a * 4 + x) * cos(c * 4.3 + z) + .08 * sin(b * 7 + x); p.setXYZ(i, a * k, b * k * (b < 0 ? .45 : .72), c * k); g.attributes.normal.setXYZ(i, a, b, c); } B.dazu(g, f, { x, y, z, s: r, art: 6, unten: false, ...o }); };
const PT = new T.Vector3();
export const lampion = (B, S, x, y, z, s = 1, f = WARM) => { B.dreh([[0, 0], [.13, .02], [.2, .18], [.15, .36], [0, .4]].map(([a, b]) => [a * s, b * s]), f, { x, y: y - .4 * s, z, art: 7, glut: 1, n: 8, unten: false }).rad(.09 * s, .05 * s, .07 * s, "#3b3358", { x, y, z, n: 6, unten: false }); PT.set(x, y - .2 * s, z).applyMatrix4(B.m); S.hof(PT.x, PT.y, PT.z, 1.25 * s, f); };
// Schnur mit Lampions zwischen zwei Punkten
export function lampenschnur(B, S, a, b, n, durch = .8, f = [WARM, "#ff8fc0", "#8affe6", "#ffd95a"]) { const P = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - durch * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; B.rohr([0, .25, .5, .75, 1].map(P), .022, "#3b3358", { n: 3, l: 10, unten: false }); for (let i = 1; i <= n; i++) { const p = P(i / (n + 1)); lampion(B, S, p[0], p[1] - .06, p[2], .85, f[i % f.length]); } }
// Kleine Schale der Wunschquelle
export function schale(B, S, x, z) {
  const y = hoehe(x, z); B.hin(x, y, z, 0, 1, (B) => { B.dreh([[.75, -.1], [.7, .12], [.34, .3], [.3, .62], [.62, .78], [1, 1.02], [1.06, 1.16], [.94, 1.16], [.8, 1.02]], "#d8c2f2", { n: 16, art: 4 }).rad(.86, .86, .02, "#7fe9ff", { y: 1.05, n: 16, art: 7, glut: .8, unten: false }).ring(1.0, .05, "#ffcf6a", { y: 1.16, rx: PI / 2, n: 18, unten: false }); });
  S.hof(x, y + 1.5, z, 1.7, "#8fefff").hof(x, y + 1.2, z, 2.6, WARM, 0, 1, .5); for (let i = 0; i < 3; i++) S.hof(x + .3 * sin(i * 2), y + 1, z + .3 * cos(i * 2), .13, "#fff0a8", 6, i * 2.1); hindernis({ x, z, r: .95 });
}

// ---------- Die Orte ----------
function haeuschen(B, S) {                                                       // Haus in Form einer großen Laterne
  const X = -25, Z = -109, y = hoehe(X, Z), R = 2.25;
  B.hin(X, y, Z, 0, 1, (B) => {
    B.rad(2.75, 2.6, .35, "#b09ad8", { n: 6, ry: PI / 6, art: 4 }).rad(2.3, 2.2, .95, "#8a5a4a", { n: 6, y: .3, ry: PI / 6, art: 1 });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; B.hin(0, 0, 0, a, 1, (B) => {
      const d = R * .866; if (i) { klotz(B, 1.95, 1.5, .06, "#ffd27a", { y: 1.25, z: d, art: 7, glut: .85, unten: false }); for (const k of [-.33, .33]) klotz(B, .07, 1.5, .1, HOLZ2, { x: k, y: 1.25, z: d + .03, art: 1, unten: false }); klotz(B, 2, .07, .1, HOLZ2, { y: 1.95, z: d + .03, art: 1, unten: false }); }
      else { klotz(B, 2, 2.4, .1, "#a8704e", { y: .35, z: d, art: 1 }); tuer(B, 0, d + .04, 0, "#2f9f98"); klotz(B, .7, .4, .08, "#ffd27a", { y: 2.28, z: d + .06, art: 7, glut: .85, unten: false }); }
      klotz(B, 2.35, .2, .22, "#5a3b52", { y: 1.15, z: d, art: 1 }); klotz(B, 2.35, .24, .24, "#5a3b52", { y: 2.72, z: d, art: 1, unten: false }); });
      const b = a + PI / 6; B.rad(.17, .14, 2.75, "#5a3b52", { x: sin(b) * R, z: cos(b) * R, y: .1, n: 6, art: 1 }); }
    // geschwungener Hut mit Tragering
    B.flaeche((u, v) => { const a = u * 2 * PI, r = 3.15 * (1 - v) ** 1.35 + .16, q = .16 * cos(a * 6) * (1 - v) ** 3; return [sin(a) * (r + q), 2.72 + 2.5 * v ** .9 - .28 * (1 - v) ** 5, cos(a) * (r + q)]; }, 24, 9, "#7a4fd0", { f2: "#e07ad8", art: 3, uu: 26, vv: 8, unten: false });
    B.flaeche((u, v) => { const a = u * 2 * PI, r = 3.1 * (1 - v) + 1.9 * v; return [sin(a) * r, 2.42 + .3 * v, cos(a) * r]; }, 18, 1, "#5a3b52", { unten: false, ao: .6 });
    B.kugel(.22, "#ffcf6a", { y: 5.3, n: 8, art: 7, glut: .6, unten: false }).ring(.42, .07, "#ffcf6a", { y: 5.85, n: 14, unten: false });
    for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6; lampion(B, S, sin(a) * 3.05, 2.4, cos(a) * 3.05, .8, i % 2 ? "#ff8fc0" : WARM); }
    B.box(1.5, .1, .45, HOLZ, { x: -1.75, y: .45, z: 2.65, ry: -.5, art: 1 }); for (const k of [-1, 1]) klotz(B, .12, .45, .35, HOLZ2, { x: -1.75 + k * .5, z: 2.65 + k * .27, ry: -.5, art: 1 });
    kiste(B, 2.1, 0, 2.5, .62, .4); lampion(B, S, 2.1, 1.05, 2.5, 1);
  });
  S.hof(X, y + 2, Z + 1.2, 5, "#ffb95a", 0, 1, .6); hindernis({ x: X, z: Z, r: 2.6 });
}
function bruecke(B, S, x, z, w, sp, h) {                                         // Wurzelbogen quer über den Weg
  const y = hoehe(x, z), c = cos(w), s = sin(w), P = (u, v, t = 0) => [x + c * u + s * t, y + v, z - s * u + c * t], yl = (u) => hoehe(x + c * u, z - s * u) - y;
  ast(B, [P(-sp - .9, yl(-sp) - .6), P(-sp, 1.4), P(-sp * .62, h * .84), P(0, h, .3), P(sp * .6, h * .8), P(sp, 1.2), P(sp + .7, yl(sp) - .6)], .62, .42, RINDE, { l: 22, n: 9, unten: false, f2: RINDE2 });
  ast(B, [P(-sp - .3, yl(-sp) - .5, .8), P(-sp * .8, 2.1, .5), P(-sp * .3, h * .93, -.4), P(sp * .35, h * .96, .5), P(sp * .86, 2, -.3), P(sp + .1, yl(sp) - .5, -.8)], .28, .24, RINDE2, { l: 20, n: 7, unten: false });
  for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, u = (t * 2 - 1) * sp * .8, v = h * (1 - .42 * (t * 2 - 1) ** 2) + .1, p = P(u, v); B.kugel(.62 + .16 * (i % 3), MOOS, { x: p[0], y: p[1] + .3, z: p[2] + .1, sy: .5, art: 6, n: 8, unten: false }); if (i % 2) leuchtpilz(B, ...P(u + .3, v + .55, .2), .9, BUNT[i % 5]); }
  for (const [u, l, f] of [[-sp * .42, .9, WARM], [sp * .1, .55, "#ff8fc0"], [sp * .5, .8, WARM]]) { const p = P(u, h * .84 - l * .4); B.rad(.014, .014, l, "#3b3358", { x: p[0], y: p[1], z: p[2], n: 3, unten: false }); lampion(B, S, p[0], p[1], p[2], .95, f); }
  S.netzwerk(P(-sp * .98, h * .36), P(-sp * .42, h * .42), P(-sp * .4, h * .86), P(-sp * .9, h * .8), "#bff6ff"); S.netzwerk(P(sp * .45, h * .46), P(sp * .97, h * .34), P(sp * .9, h * .76), P(sp * .48, h * .84), "#ffd0f4");
  hindernis({ x: P(-sp - .1, 0)[0], z: P(-sp - .1, 0)[2], r: .75 }); hindernis({ x: P(sp + .1, 0)[0], z: P(sp + .1, 0)[2], r: .65 });
}
function hohlbaum(B, S, x, z, saat) {
  B.hin(x, hoehe(x, z), z, sin(saat * 5) * .16, 1, (B) => {
    const H = 5.2 + .8 * sin(saat * 3), loch = (a, y) => { const d = hypot(a / .62, (y - 1.25) / 1.12); return 1 - min(1, max(0, (d - .8) / .28)); };
    B.flaeche((u, v) => { const a = (u - .5) * 2 * PI, y = H * v ** 1.25 - .25, r = (1.35 + .95 * exp(-y * 1.3) * (1 + .4 * cos(a * 5 + saat)) - .1 * y + .09 * sin(a * 7 + y)) * (1 - .55 * loch(a, y)), b = .5 * sin(y * .6 + saat) - .5 * sin(saat); return [sin(a) * r + b * min(1, y / 3), y + (v > .99 ? .5 * sin(a * 3 + saat) : 0), cos(a) * r]; }, 28, 13, RINDE, { art: 1, f2: RINDE2 });
    // Höhle: dunkle Schale und wulstiger Rand
    const E = (t, s) => [sin(t) * .64 * s, 1.25 + cos(t) * 1.02 * s]; B.flaeche((u, v) => { const [a, b] = E(u * 2 * PI, v); return [a, b, .78 + .62 * v ** 3]; }, 16, 4, "#1a0f33", { unten: false, ao: .1 });
    ast(B, Array.from({ length: 11 }, (_, i) => { const [a, b] = E(i / 10 * 2 * PI + PI, 1.08); return [a, b, 1.42 - .12 * abs(a) + (b < .5 ? .22 : 0)]; }), .16, .15, "#b795dc", { l: 22, n: 6 });
    for (let i = 0; i < 3; i++) { const a = saat + i * 2.1, l = 2.2 + .5 * sin(i * 3 + saat), y = H - .5 - i * .35, ex = sin(a) * l, ez = cos(a) * l * .7 - .6; ast(B, [[0, y - .5, 0], [ex * .5, y + .4, ez * .5], [ex, y + 1.1, ez]], .34, .1, RINDE, { l: 6, n: 6, unten: false }); krone(B, ex, y + 1.5, ez, 1.35 + .3 * sin(i + saat), LAUB[(i + round(saat)) % 4]); }
    krone(B, 0, H + 1.1, -.2, 1.7, LAUB[round(saat) % 4]);
    for (let i = 0; i < 5; i++) { const a = 1.0 + .3 * i, y = 1.1 + i * .62, r = 1.55 - .1 * y; B.dreh([[.34, 0], [.28, .1], [0, .15]], BUNT[(i + round(saat)) % 5], { x: sin(a) * r, y, z: cos(a) * r, art: 7, glut: .5, n: 8, unten: false }); }
    for (let i = 0; i < 5; i++) { const a = saat * 2 + i * 1.256; ast(B, [[sin(a) * 1.3, .5, cos(a) * 1.3], [sin(a) * 2.1, .22, cos(a) * 2.1], [sin(a + .2) * 3, -.2, cos(a + .2) * 3]], .3, .1, RINDE, { l: 5, n: 6 }); }
    B.rad(.014, .014, .8, "#3b3358", { x: -1.35, y: 2.7, z: 1.15, n: 3, unten: false }); ast(B, [[-.8, 3.3, .6], [-1.2, 3.6, 1], [-1.4, 3.5, 1.2]], .12, .06, RINDE2, { l: 5, n: 5, unten: false }); lampion(B, S, -1.35, 2.7, 1.15, 1);
  });
  hindernis({ x, z, r: 1.55 }); S.hof(x + 1.4, hoehe(x, z) + 2.3, z + 1, 1.5, "#6fffe0");
}
function karren(B, S) {                                                          // Ferdis Marktkarren
  const X = -48, Z = -118, y = hoehe(X, Z);
  B.hin(X, y, Z, -.08, 1, (B) => {
    B.box(3.1, .16, 1.5, HOLZ, { y: .82, art: 1 }).box(3.1, .55, .1, "#d9483f", { y: .45, z: .74, art: 1 }).box(3.1, .5, .1, HOLZ2, { y: .95, z: -.72, art: 1 });
    for (const k of [-1, 1]) { B.ring(.56, .08, "#ffc04a", { x: k * 1.05, y: .58, z: .92, n: 16 }).kugel(.14, "#ffcf6a", { x: k * 1.05, y: .58, z: .95, n: 7 }); for (let i = 0; i < 4; i++) klotz(B, .06, 1.08, .06, HOLZ, { x: k * 1.05, y: .58, z: .92, rz: i * PI / 4, mitte: 1, art: 1 }); for (const q of [-.68, .68]) B.rad(.055, .05, 2.5, HOLZ2, { x: k * 1.45, z: q, n: 6, art: 1 }); }
    for (let i = 0; i < 8; i++) B.flaeche((u, v) => { const q = v * 2 - 1; return [-1.8 + (i + u) * .45, 2.95 - .5 * q * q - (v === 1 ? .12 * sin(u * PI) : 0), q * 1.15]; }, 3, 6, i % 2 ? "#ffe9c9" : "#ff7a3a", { art: 5, unten: false });
    for (let i = 0; i < 6; i++) { const f = ["#ff6b8a", "#ffc93c", "#6fe0c8", "#7c5ce0", "#ff9e4a", "#5cffe0"][i]; B.dreh([[0, 0], [.13, .02], [.15, .2], [.07, .3], [.07, .38], [0, .4]], f, { x: -1.25 + i * .32, y: .98, z: .42 - .16 * (i % 2), art: 7, glut: .45, n: 8, unten: false }); }
    kiste(B, .95, .98, -.1, .55, .3); B.kugel(.3, "#7c5ce0", { x: 1.1, y: 1.62, z: -.1, sy: .7, n: 8, art: 5, unten: false }).box(.5, .7, .3, "#4fa39a", { x: -1.1, y: .98, z: -.35, rz: .12, art: 5 });
    fass(B, 2.25, 0, .1, 1); B.dreh([[0, 0], [.34, .05], [.42, .4], [.2, .72], [.1, .8], [.16, .9]], "#e0b87a", { x: -2.25, z: .3, art: 5, n: 10 });
    klotz(B, 1.2, .55, .07, "#ffe9c9", { y: 2.02, z: 1.12, rz: -.06, art: 1, unten: false }); B.kugel(.13, "#ff7a3a", { x: -.1, y: 2.28, z: 1.17, sz: .3, n: 8, unten: false }); for (const k of [-1, 1]) B.rad(.07, 0, .14, "#ff7a3a", { x: -.1 + k * .09, y: 2.36, z: 1.17, n: 4, unten: false });
    B.kugel(.09, "#ffc93c", { x: .3, y: 2.28, z: 1.17, sz: .3, n: 7, unten: false }); lampion(B, S, -1.6, 2.4, 1, .9); lampion(B, S, 1.6, 2.4, 1, .9, "#ff8fc0");
  });
  hindernis({ x: X, z: Z, b: 1.75, t: .95, w: -.08 }); hindernis({ x: X + 2.25, z: Z + .3, r: .45 }); hindernis({ x: X - 2.25, z: Z + .2, r: .45 });
}
const HK = (t) => [sin(t) ** 3, (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16];   // Herzkurve
function herzbaum(B, S) {
  const X = -22, Z = -157, y0 = hoehe(X, Z), H = 9, R = (a, y) => 1.62 - .05 * y + 1.7 * exp(-max(y, 0) * .85) * (1 + .4 * cos(a * 6 + .6)) + .1 * sin(a * 9 + y * .8);
  B.hin(X, y0, Z, 0, 1, (B) => {
    const drin = (a, y) => { const d = hypot(a / .78, (y - 3.35) / 1.3); return 1 - min(1, max(0, (d - .75) / .3)); };
    B.flaeche((u, v) => { const a = (u - .5) * 2 * PI, y = H * v ** 1.2 - .3, r = R(a, y) * (1 - .52 * drin(a, y)); return [sin(a) * r + .5 * sin(y * .35), y, cos(a) * r - .02 * y * y]; }, 44, 18, "#74529a", { art: 1, f2: "#a98ae0" });
    const zr = (x) => sqrt(max(.2, 1.72 ** 2 - x * x)) + .02, D = (t, s) => { const [a, b] = HK(t); return [a * 1.18 * s + .45, 3.4 + b * 1.22 * s]; };
    B.flaeche((u, v) => { const [a, b] = D(u * 2 * PI, v); return [a, b, .72 + (zr(a - .45) - .72) * v ** 3]; }, 28, 5, "#4a1050", { unten: false, ao: .2 });
    ast(B, Array.from({ length: 21 }, (_, i) => { const [a, b] = D(i / 20 * 2 * PI + PI, 1.05); return [a, b, zr(a - .45) + .06]; }), .19, .19, "#ffc46a", { l: 44, n: 7, unten: false });
    for (let i = 0; i < 9; i++) { const a = .75 + i * (2 * PI - 1.5) / 8, l = 5 + 1.6 * sin(i * 2.3), q = .3 * sin(i * 4); ast(B, [[sin(a) * 1.7, 1.3, cos(a) * 1.7], [sin(a + q * .5) * 3, .55, cos(a + q * .5) * 3], [sin(a + q) * l * .8, .3, cos(a + q) * l * .8], [sin(a + q) * l, -.35, cos(a + q) * l]], .55, .14, "#74529a", { l: 9, n: 7 }); }
    // zwei Wurzelbögen rahmen den Platz
    for (const k of [-1, 1]) { ast(B, [[k * 1.5, 2, .2], [k * 3.6, 4.1, 1.8], [k * 6.2, 4.3, 3.9], [k * 8.4, 2.3, 5.6], [k * 9.4, -.4, 6.6]], .6, .4, "#74529a", { l: 18, n: 9, unten: false, f2: RINDE2 }); ast(B, [[k * 1.9, 1.1, .6], [k * 4.2, 3.2, 1.9], [k * 6.6, 3.5, 4.5], [k * 8.8, 1.2, 5.2], [k * 8.9, -.4, 5]], .28, .2, RINDE2, { l: 16, n: 6, unten: false });
      for (let i = 0; i < 4; i++) { const y = 4.45 + .25 * sin(i * 1.4) - (i > 2 ? .6 : 0); B.kugel(.7, MOOS, { x: k * (3.4 + i * 1.3), y: y + .12, z: 1.7 + i * .85, sy: .4, art: 6, n: 8, unten: false }); leuchtpilz(B, k * (3.6 + i * 1.3), y + .35, 1.9 + i * .85, 1, BUNT[(i + (k > 0 ? 2 : 0)) % 5]); }
      for (const i of [0, 1, 2]) { const x = k * (4 + i * 1.5), l = .7 + .4 * (i % 2); B.rad(.014, .014, l, "#3b3358", { x, y: 3.95 - l, z: 2.2 + i, n: 3, unten: false }); lampion(B, S, x, 3.95 - l, 2.2 + i, 1, i % 2 ? "#ff8fc0" : WARM); } }
    // Krone
    for (let i = 0; i < 8; i++) { const a = i * PI / 4 + .2, l = 4.2 + 1.2 * sin(i * 2.6), y = 9.6 + 1.5 * sin(i * 1.9), ex = sin(a) * l, ez = cos(a) * l * .9 - 1.4; ast(B, [[.3 * sin(a), 6.4, -.8], [ex * .45, 8.3, ez * .5], [ex, y, ez]], .62, .16, "#8565b4", { l: 8, n: 7, unten: false }); krone(B, ex, y + .9, ez, 2.5 + .4 * sin(i * 5), LAUB[i % 4]); krone(B, ex * 1.35, y + .1, ez * 1.3, 1.5, i % 3 ? "#ff8fe0" : "#ffb86a"); const q = 1.4 + .8 * abs(sin(i * 3)); B.rohr([[ex * 1.2, y, ez * 1.2], [ex * 1.22, y - q * .5, ez * 1.2 + .1], [ex * 1.2, y - q, ez * 1.2]], .03, "#8affe6", { n: 4, l: 4, art: 7, glut: .7, unten: false }); lampion(B, S, ex * 1.2, y - q, ez * 1.2, 1.1, i % 2 ? "#ffe07a" : "#8affe6"); }
    krone(B, .2, 13, -1.6, 3.4, LAUB[1]); krone(B, -1.6, 12, .4, 2.2, "#ff8fe0"); krone(B, 2.2, 11.8, .2, 2, LAUB[0]);
  });
  S.hof(X + .45, y0 + 3.4, Z + 1.9, 4.6, "#ff4fb0", 0, 1, .42).fleck(X + .3, y0 + .1, Z + 4.6, 5.5, "#ff7ad9", 4, 0, .7).netzwerk([X + 2.2, y0 + 2.1, Z + .9], [X + 5.8, y0 + 1.9, Z + 3.4], [X + 5.6, y0 + 4, Z + 3.4], [X + 2.8, y0 + 3.6, Z + 1.2], "#bff6ff").netzwerk([X - 6, y0 + 1.7, Z + 3.7], [X - 2.4, y0 + 2, Z + 1], [X - 2.9, y0 + 3.6, Z + 1.3], [X - 5.8, y0 + 4, Z + 3.6], "#ffd0f4");
  hindernis({ x: X, z: Z, r: 2.7 }); for (const k of [-1, 1]) hindernis({ x: X + k * 9.2, z: Z + 6.2, r: .8 });
  const G = new Bau(); G.flaeche((u, v) => { const [a, b] = HK(u * 2 * PI), s = sin(v * PI); return [a * .82 * s, b * .85 * s, -cos(v * PI) * .36]; }, 28, 10, "#ff4fae", { f2: "#ffb0ea", art: 7, glut: .72, unten: false });
  const h = G.netz(dingMat()); h.position.set(X + .45, y0 + 3.4, Z + 1.3); return h;
}
export function baue(szene, q = {}) {
  const gruppe = new T.Group(); gruppe.name = "leuchtwald"; szene.add(gruppe); const S = new Schein(), A = new Bau(), C = new Bau(), D = new Bau(), L = new Bodenbild(-86, -166, 80, 98);
  haeuschen(A, S); L.schatten(-25, -109, 2.6, 2.6, 0, 3).licht(-25, -105.5, 4.5, .9).pflaster(-24, -104.6, 1.4, 2.2, .3); schale(A, S, -14, -95); L.schatten(-14, -95, 1, 1, 0, 1).licht(-14, -94, 2.6).pflaster(-14, -95, 1.9);
  bruecke(A, S, -20, -77, .05, 4.4, 5.2); L.licht(-20, -76.5, 3.4, .8);
  { const P = [[-29.5, -100.5], [-27.6, -91.5], [-11, -90], [-11.2, -103]], h = 3.4; for (const [x, z] of P) { const y = hoehe(x, z); ast(A, [[x, y - .3, z], [x + .1, y + h * .5, z], [x, y + h, z]], .13, .08, "#6b4660", { l: 5, n: 6 }); A.kugel(.13, "#ffcf6a", { x, y: y + h + .08, z, n: 7, unten: false }); hindernis({ x, z, r: .22 }); }
    const O = (i) => [P[i][0], hoehe(...P[i]) + h, P[i][1]]; lampenschnur(A, S, O(0), O(1), 4, .5); lampenschnur(A, S, O(2), O(3), 5, .6); lampenschnur(A, S, O(0), [-27.6, hoehe(-25, -109) + 2.8, -107.3], 3, .4); L.licht(-28.4, -95.5, 3.4, .7).licht(-11.4, -97, 3.4, .7); }
  for (const [x, z, s, r, k] of [[-9.6, -99, .8, -.4, 1], [-31.5, -96, .7, .5, 2], [-15.5, -106.5, .55, -.2, 3]]) { moosgesicht(A, x, z, s, r, k); L.schatten(x, z, s * .8, s * .8, 0, s); }
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 10.6 + 1.5 * sin(i * 3), x = -20 + sin(a) * r, z = -98 + cos(a) * r; if (abs(x + 20) > 3.4 && hypot(x + 25, z + 109) > 4) farn(A, x, z, 1 + .3 * sin(i), i); }
  for (const [x, z] of [[-16.5, -87.5], [-23.8, -95.5], [-16.8, -104.5], [-24.5, -81]]) { for (let i = 0; i < 4; i++) leuchtpilz(A, x + .55 * sin(i * 2.4), hoehe(x, z), z + .55 * cos(i * 2.4), 1.1 - .18 * i, BUNT[(i + round(abs(x))) % 5]); S.hof(x, hoehe(x, z) + .5, z, 1.4, "#ff9fe6"); }
  // hohle Bäume, Pilzkreis, Karren
  for (const h of HOHLE) { hohlbaum(C, S, ...h); L.schatten(h[0], h[1], 1.7, 1.7, 0, 3).licht(h[0] - 1.2, h[1] + 2, 2.6, .7); }
  karren(C, S); L.schatten(-48, -118, 1.8, 1, -.08, 2).licht(-48, -115.8, 3.6, .9).pflaster(-48, -115.6, 2.4, 1.3);
  { const y = hoehe(-64, -107); S.fleck(-64, y + .12, -107, 4.6, "#8affe6", 5).hof(-64, y + 1, -107, 5, "#7a5cff", 0, 1, .35); }
  for (let i = 0; i < 10; i++) { const a = i * PI / 5 + .3, x = -64 + sin(a) * 4.9, z = -107 + cos(a) * 4.9; if (x > -60.5 && z > -110 && z < -105) continue; fels(C, x, hoehe(x, z) + .05, z, .24 + .06 * sin(i * 3), "#b7b0de", i); }
  moosgesicht(C, -71, -98, .9, .3, 4); moosgesicht(C, -60.5, -96.5, .7, -.2, 5); L.schatten(-71, -98, .8, .8, 0, 1).schatten(-60.5, -96.5, .6, .6, 0, 1);
  for (let i = 0; i < 12; i++) { const a = i * 2.4 + .5, r = 9.5 + 2 * sin(i * 2), x = -64 + sin(a) * r, z = -107 + cos(a) * r; if (!HOHLE.some((h) => hypot(h[0] - x, h[1] - z) < 2.6) && abs(z + 110) > 2) farn(C, x, z, 1 + .3 * sin(i * 2), i, i % 3 ? "#1f8f8a" : "#8a3f9c", i % 3 ? "#7dffe2" : "#ff9fe6"); }
  S.netzwerk([-72.6, hoehe(-72, -115) + 1.2, -114.6], [-67.4, hoehe(-68, -119) + 1.3, -118.4], [-67.2, hoehe(-68, -119) + 4.2, -118.4], [-72.6, hoehe(-72, -115) + 4, -114.6], "#bff6ff");
  // Herzbaum und Weg dorthin
  const herz = herzbaum(D, S); L.schatten(-22, -157, 3, 3, 0, 4).pflaster(-22, -151.5, 2.4, 1.6); bruecke(D, S, -15.2, -130.5, .42, 4.3, 5); L.licht(-15.2, -130, 3.2, .8); for (const k of [-1, 1]) L.licht(-22 + k * 6, -152.5, 3.4, .8);
  for (const [x, z, s, r, k] of [[-33.5, -145, 1.15, .45, 6], [-10.5, -146.5, 1, -.45, 7], [-30, -135, .7, .3, 8], [-34, -154, .8, .5, 9]]) { moosgesicht(D, x, z, s, r, k); L.schatten(x, z, s * .8, s * .8, 0, s); }
  for (let i = 0; i < 16; i++) { const a = i * PI / 8 + .15, r = 11.6 + 1.4 * sin(i * 2.7), x = -22 + sin(a) * r, z = -148 + cos(a) * r; if (hypot(x + 18, z + 136) > 4 && hypot(x + 22, z + 157) > 4.2) farn(D, x, z, 1.1 + .35 * sin(i * 3), i, i % 4 ? "#1f8f8a" : "#8a3f9c", i % 4 ? "#7dffe2" : "#ff9fe6"); }
  for (let i = 0; i < 9; i++) { const a = -1.9 + i * .47, x = -22 + sin(a) * 3.9, z = -157 + cos(a) * 3.9; if (abs(a) > .5) leuchtpilz(D, x, hoehe(x, z) - .03, z, 1 + .3 * sin(i * 4), BUNT[i % 5]); }
  // Lichtstrahlen durch die Kronen, Glühwürmchen
  for (const [x, z, h, r, f] of [[-23.5, -99, 11, 2.2, "#7fb4ff"], [-12, -112, 12, 1.8, "#9fd0ff"], [-70, -108, 11, 2, "#8affe6"], [-58, -103, 12, 1.7, "#b79bff"], [-28, -149, 13, 2.2, "#ffb0ea"], [-15, -152, 13, 2, "#9fd0ff"]]) S.kegel(x, hoehe(x, z), z, h, r, f, 0, .45);
  for (const [x, z, r, n] of [[-20, -98, 9, 14], [-64, -107, 11, 14], [-22, -149, 10, 18], [-16, -125, 7, 8]]) for (let i = 0; i < n; i++) { const a = i * 2.39996, d = r * sqrt((i + .5) / n), px = x + sin(a) * d, pz = z + cos(a) * d; S.hof(px, hoehe(px, pz) + 1 + 1.8 * ((i * .618) % 1), pz, .15, i % 3 ? "#ffe66b" : "#8affe6", 3, (i * .37) % 1); }
  // Festschmuck am Herzbaum, erscheint nach Quest 33
  const F = new Bau(), SF = new Schein(), y1 = hoehe(-22, -150); { const O = [[-34, -146], [-31, -139], [-10, -139.5], [-9.5, -149]]; for (const [x, z] of O) { const y = hoehe(x, z); ast(F, [[x, y - .3, z], [x + .1, y + 1.9, z], [x, y + 3.6, z]], .13, .08, "#6b4660", { l: 5, n: 6 }); F.kugel(.2, "#ffd95a", { x, y: y + 3.7, z, n: 7, art: 7, glut: .8, unten: false }); }
    const E = ([x, z], h = 3.6) => [x, hoehe(x, z) + h, z]; lampenschnur(F, SF, E(O[0]), E(O[1]), 4, .5); lampenschnur(F, SF, E(O[2]), E(O[3]), 5, .5); lampenschnur(F, SF, E(O[0]), [-28.2, y1 + 4.4, -153.1], 4, .4); lampenschnur(F, SF, E(O[3]), [-15.8, y1 + 4.4, -153.1], 4, .4);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 3 + 6 * ((i * .618) % 1); SF.hof(-22 + sin(a) * r, y1 + .3, -149 + cos(a) * r, .16, BUNT[i % 5], 6, i * 1.7); } }
  roden([[-25, -109, 2.9], [-48, -118, 2.2], [-14, -95, 1.5], ...HOHLE.map((h) => [h[0], h[1], 2]), [-22, -157, 4]]);
  const netze = [A, C, D].map((b) => b.netz()), schein = S.netz(), grund = L.netz(), fest = new T.Group(); fest.add(F.netz(), SF.netz()); fest.visible = false; for (const n of netze) { n.matrixAutoUpdate = false; gruppe.add(n); } gruppe.add(grund, schein, herz, fest);
  let uhr = 0, stoss = 0, weit = 115; const M = [[-22, -95], [-62, -110], [-20, -147]];
  return { gruppe, x: -36, z: -122, r: 60,
    stoss(v = 1) { stoss = v; },                                                 // Herz leuchtet kurz auf (Welle, Treffer)
    fest(v) { fest.visible = v > 0; }, deko(d) { weit = 70 + 45 * d; },
    update(dt, R, k) {
      uhr += dt; const kx = k.position.x, kz = k.position.z; let da = false; for (let i = 0; i < 3; i++) { const v = hypot(kx - M[i][0], kz - M[i][1]) < weit + (i === 2 ? 25 : 0); netze[i].visible = v; da ||= v; }
      gruppe.visible = da; if (!da) return; if (R?.quests?.status) fest.visible = R.quests.status(33) === "fertig";
      stoss = max(0, stoss - dt * 1.6); herz.visible = netze[2].visible; const t = uhr * 1.15 % 1, p = exp(-t * 7) + .6 * exp(-abs(t - .28) * 14), s = .94 + .07 * p + .12 * stoss; herz.scale.set(s, s, s); herz.rotation.y = .22 * sin(uhr * .6); herz.material.uniforms.uBlitz.value = .08 * p + .3 * stoss;
    } };
}

// Baukasten für Häuser, Geräte und Dinge: viele weiche Grundformen werden zu einem Netz mit gemaltem Licht verschmolzen.
import { T, U, farbe, klemme } from "./kern.js";
import { W, mat } from "./welt.js";
import { hoehe, KAHL, N as RN, HALB } from "./karte.js";
const PI = Math.PI;
export const ART = { glatt: 0, holz: 1, putz: 2, schindel: 3, stein: 4, stoff: 5, laub: 6, licht: 7 };
function rundbox(b, h, t, r, grob) {                                             // Quader mit gefasten, weich beleuchteten Kanten: 44 Dreiecke, dünne Leisten 12
  const H = [b / 2, h / 2, t / 2], e = Math.min(r, H[0] * .95, H[1] * .95, H[2] * .95);
  if (grob || e < .012 || Math.min(b, h, t) < .1 || Math.max(b, h, t) < .3) { const g = new T.BoxGeometry(b, h, t), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, n.getX(i) + Math.sign(p.getX(i)) * .25, n.getY(i) + Math.sign(p.getY(i)) * .25, n.getZ(i) + Math.sign(p.getZ(i)) * .25); return g; }
  const p = [], n = [], ix = [], E = [-1, 1], id = (s, a) => ((s[0] > 0) * 4 + (s[1] > 0) * 2 + (s[2] > 0)) * 3 + a;
  for (const x of E) for (const y of E) for (const z of E) for (let a = 0; a < 3; a++) { const s = [x, y, z]; p.push(...s.map((c, k) => c * (H[k] - (k === a ? 0 : e)))); n.push(...s.map((c, k) => (k === a ? c : 0))); }
  const drei = (...q) => { const P = q.map((i) => new T.Vector3().fromArray(p, i * 3)), m = new T.Vector3(); q.forEach((i) => m.add(new T.Vector3().fromArray(n, i * 3))); const f = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])); ix.push(...(f.dot(m) < 0 ? [q[0], q[2], q[1]] : q)); }, vier = (a, b, c, d) => { drei(a, b, c); drei(b, d, c); };
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3, S = (i, j, k) => { const s = [0, 0, 0]; s[a] = i; s[u] = j; s[v] = k; return s; };
    for (const i of E) vier(id(S(i, -1, -1), a), id(S(i, 1, -1), a), id(S(i, -1, 1), a), id(S(i, 1, 1), a));
    for (const j of E) for (const k of E) vier(id(S(-1, j, k), u), id(S(1, j, k), u), id(S(-1, j, k), v), id(S(1, j, k), v)); }
  for (const x of E) for (const y of E) for (const z of E) drei(id([x, y, z], 0), id([x, y, z], 1), id([x, y, z], 2));
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
export class Bau {
  // fern: Teile unter dieser Größe (m) fallen weg, alle Formen werden gröber. 0 = volle Fassung
  constructor({ fern = 0 } = {}) { this.fern = fern; this.p = []; this.n = []; this.f = []; this.d = []; this.u = []; this.i = []; this.stapel = [new T.Matrix4()]; this.boden = null; }
  get m() { return this.stapel[this.stapel.length - 1]; }
  hin(x, y, z, ry = 0, s = 1, fn) { const m = new T.Matrix4().makeRotationY(ry); m.scale(new T.Vector3(s, s, s)); m.setPosition(x, y, z); this.stapel.push(this.m.clone().multiply(m)); fn(this); this.stapel.pop(); return this; }
  dazu(g, f, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, sz = 1, art = 0, ao = 1, glut = 0, wind = 0, f2 = null, unten = true, uu = 1, vv = 1 } = {}) {
    if (this.fern) { g.computeBoundingBox(); const q = g.boundingBox; if (Math.max((q.max.x - q.min.x) * sx, (q.max.y - q.min.y) * sy, (q.max.z - q.min.z) * sz) * s < this.fern) return this; }
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), new T.Vector3(sx * s, sy * s, sz * s)); m.premultiply(this.m);
    const nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), c = farbe(f), c2 = f2 ? farbe(f2) : c, P = g.attributes.position, Q = g.attributes.normal, uv = g.attributes.uv, a = this.p.length / 3; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = g.boundingBox.max.y - y0 || 1, null0 = this.m.elements[13], sk = this.m.getMaxScaleOnAxis();
    for (let i = 0; i < P.count; i++) { const t = (P.getY(i) - y0) / yh; v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); const hoch = (v.y - null0) / sk; this.d.push(ao * (unten ? .58 + .42 * Math.min(1, Math.max(0, hoch / 1.1)) : 1), art, glut, typeof wind === "function" ? wind(P.getX(i), P.getY(i), P.getZ(i)) : wind * Math.max(0, hoch)); v.fromBufferAttribute(Q, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.f.push(c.r + (c2.r - c.r) * t, c.g + (c2.g - c.g) * t, c.b + (c2.b - c.b) * t); this.u.push(uv ? uv.getX(i) * uu : 0, uv ? uv.getY(i) * vv : 0); }
    if (g.index) for (const i of g.index.array) this.i.push(a + i); else for (let i = 0; i < P.count; i++) this.i.push(a + i); return this;
  }
  box(b, h, t, f, o = {}) { return this.dazu(rundbox(b, h, t, o.rund ?? .06, this.fern), f, { ...o, y: (o.y || 0) + (o.mitte ? 0 : h / 2) }); }
  rad(r0, r1, h, f, o = {}) { const g = new T.CylinderGeometry(r1, r0, h, this.fern ? Math.min(6, o.n || 6) : o.n || 12, o.hs || 1); return this.dazu(g, f, { ...o, y: (o.y || 0) + (o.mitte ? 0 : h / 2) }); }
  dreh(prof, f, o = {}) { return this.dazu(new T.LatheGeometry(prof.map((q) => new T.Vector2(...q)), this.fern ? Math.min(8, o.n || 8) : o.n || 16), f, o); }
  kugel(r, f, o = {}) { const n = this.fern ? Math.min(6, o.n || 6) : o.n || 14; return this.dazu(new T.SphereGeometry(r, n, Math.round(n * .7)), f, o); }
  rohr(q, r, f, o = {}) { return this.dazu(new T.TubeGeometry(new T.CatmullRomCurve3(q.map((v) => new T.Vector3(...v)), !!o.zu), this.fern ? Math.min(q.length + 1, o.l || 99) : o.l || q.length * 4, r, this.fern ? 4 : o.n || 7, !!o.zu), f, o); }
  ring(R, r, f, o = {}) { return this.dazu(new T.TorusGeometry(R, r, this.fern ? 4 : o.nr || 6, this.fern ? 8 : o.n || 20, o.bogen || PI * 2), f, o); }
  // Fläche aus einer Funktion (u, v in 0..1) → [x, y, z], beidseitig
  flaeche(fn, nu, nv, f, o = {}) {
    if (this.fern) { nu = Math.ceil(nu / 3); nv = nv > 1 ? 2 * Math.ceil(nv / 6) : 1; }
    const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu * (o.uu || 1), j / nv * (o.vv || 1)); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; ix.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return this.dazu(g, f, { ...o, uu: 1, vv: 1 });
  }
  // Verbiegt alles, was fn baut, im örtlichen Raum: fv(v) ändert den Punkt
  krumm(fv, fn) { const a = this.p.length / 3; fn(this); const v = new T.Vector3(), m = this.m, inv = m.clone().invert(); for (let i = a; i < this.p.length / 3; i++) { v.fromArray(this.p, i * 3).applyMatrix4(inv); fv(v); v.applyMatrix4(m).toArray(this.p, i * 3); } return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("farb", new T.Float32BufferAttribute(this.f, 3)); g.setAttribute("daten", new T.Float32BufferAttribute(this.d, 4)); g.setAttribute("fl", new T.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
  netz(m = bauMat()) { const n = new T.Mesh(this.geo(), m); n.matrixAutoUpdate = true; n.renderOrder = 3; return n; }
}
export const LICHT = /* glsl */`
vec3 malLicht(vec3 a,vec3 N,vec3 V,float ao,float dab){
 vec3 sch=mix(a*mix(vec3(.9,.78,.72),vec3(.62,.6,.74),uNacht),mix(uDunkel,uOben,.35),.1+.1*uNacht);float so=dot(N,uSun);float l=smoothstep(.05,.95,N.y*.46+so*.3+max(dot(N,normalize(V+vec3(-.4,.5,0.))),0.)*.34+.3+dab*.34)*(.42+.58*ao);
 vec3 c=mix(sch,a*mix(vec3(1.),mix(uHor,uSonne,.5)*1.12,.36),l);float ra=1.-abs(dot(N,V));
 c+=mix(uSonne,a,.3)*ra*ra*ra*smoothstep(-.6,.5,so+N.y*.3)*.55*(1.-.45*uNacht);return c;}`;
let MAT = null;
const V = /* glsl */`attribute vec3 farb;attribute vec4 daten;attribute vec2 fl;varying vec3 w,n,o,fa;varying vec4 v;varying vec2 uf;
void main(){vec3 q=position;vec4 z=modelMatrix*vec4(q,1.);float bg=wind(z.xz,.3);z.xz+=vec2(.05,.025)*bg*daten.w;w=z.xyz;n=mat3(modelMatrix)*normal;o=position;fa=farb;v=daten;uf=fl;gl_Position=projectionMatrix*viewMatrix*z;}`;
export const FRAG = /* glsl */`varying vec3 w,n,o,fa;varying vec4 v;varying vec2 uf;uniform float uBlitz,uBunt;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n);
 // Was zwischen Kamera und Figur steht, wird löchrig durchsichtig
 vec3 zu=uSpieler+vec3(0.,1.1,0.)-cameraPosition;float q=dot(r,zu)/dot(zu,zu),ab=length(r-zu*q);
 if(q<.9){float d=smoothstep(.7,2.1,ab/(.35+.8*q))+smoothstep(.8,.9,q);float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(d<.995&&d<ig+.02)discard;}
 if(!gl_FrontFacing)N=-N;float A=v.y;vec3 a=fa;
 float dab=texture2D(uRausch,o.xy*.13+o.z*.071).r+texture2D(uRausch,o.zy*.31+o.x*.13).g-1.,nah=1.-smoothstep(14.,46.,t);
 if(A>.5&&A<1.5){float g=texture2D(uRausch,vec2((o.x+o.z)*1.1,o.y*.22)).g;a*=.86+.3*g;a*=1.-.22*nah*smoothstep(.62,.68,texture2D(uRausch,vec2((o.x+o.z)*2.2,o.y*.14+.3)).g);}
 else if(A<2.5&&A>1.5){a*=.93+.16*texture2D(uRausch,o.xy*.4+o.z*.3).g;}
 else if(A<3.5&&A>2.5){vec2 p=uf;float re=floor(p.y);p.x+=mod(re,2.)*.5+.13*sin(re*7.);vec2 f=fract(p);float ku=length(vec2((f.x-.5)*1.05,max(f.y-.42,0.)*1.35));float zi=fract(sin(dot(floor(p),vec2(12.99,78.23)))*4375.5);a*=mix(1.,.8+.34*zi,.85);a*=1.-(.42*smoothstep(.4,.56,ku)+.2*(1.-smoothstep(0.,.3,f.y)))*nah*.8;N=normalize(N+vec3((f.x-.5)*.5,0.,0.)*nah);}
 else if(A<4.5&&A>3.5){vec2 p=abs(n.y)>.7?o.xz*1.5:vec2(o.x+o.z,o.y*1.25)*1.5;p+=.18*sin(p.yx*2.3);float re=floor(p.y);p.x+=mod(re,2.)*.5;vec2 f=fract(p)-.5;float zi=fract(sin(dot(floor(p),vec2(12.99,78.23)))*4375.5);a*=.8+.36*zi;a=mix(a,mix(a*.5,uDunkel,.3),smoothstep(.36,.49,max(abs(f.x),abs(f.y)))*nah*.75);}
 else if(A<5.5&&A>4.5){a*=.94+.1*sin(uf.x*60.)*nah;}
 else if(A<6.5&&A>5.5){float bl=texture2D(uRausch,o.xy*.9+o.z*.6).g+texture2D(uRausch,o.zy*1.7+o.x*.8).r-1.;a=mix(a,uHell,.1)*(1.+.7*bl*nah);dab*=1.7;}
 vec3 c=malLicht(a,N,V,v.x,dab);if(A>4.5&&A<6.5)c+=a*uSonne*pow(max(dot(-V,uSun),0.),3.)*.35;
 float fl=.9+.1*sin(uUhr*5.+o.x*3.)*sin(uUhr*3.1);c=mix(c,fa*1.24*fl+vec3(.1,.05,0.),v.z*(.86+.14*uNacht));
 c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12)+uBlitz;gl_FragColor=vec4(nebel(c,w),1.);}`;
export function bauMat() { return MAT ||= mat(V, LICHT + FRAG, { uBlitz: { value: 0 }, uBunt: { value: 0 } }, { side: T.DoubleSide }); }
export function dingMat() { return mat(V, LICHT + FRAG, { uBlitz: { value: 0 }, uBunt: { value: 0 } }, { side: T.DoubleSide }); }

// ---------- Größere Teile ----------
export const HOLZ = "#9a6a44", HOLZ2 = "#85533a", CREME = "#fbeed6", STEIN = "#b9b2b4";
export function dach(B, b, h, t, y, f, o = {}) {                                 // durchhängendes Satteldach, First entlang x, Überstand vorn und hinten
  const ue = .55, L = b / 2 + ue, D = t / 2 + ue, du = o.durch ?? .22, fn = (dick) => (u, v) => { const x = (u * 2 - 1) * L, q = v * 2 - 1, a = Math.abs(q), z = q * D; return [x * (1 - .04 * (1 - a)), y + h * (1 - a ** 1.12) + .16 * a ** 5 * 1.6 - du * (1 - (u * 2 - 1) ** 2) * (1 - a * .5) - dick, z]; };
  const n = Math.round(D * 2 / .29), m = Math.round(L * 2 / .4);
  B.flaeche(fn(0), 10, 14, f, { art: o.art ?? 3, uu: m * (o.dicht || 1), vv: n, unten: false, f2: o.f2 }).flaeche(fn(.17), 6, 8, HOLZ2, { art: 1, unten: false, ao: .7 });
  for (const s of [-1, 1]) B.rohr(Array.from({ length: 9 }, (_, i) => { const p = fn(.08)(s > 0 ? 1 : 0, i / 8); return p; }), .11, HOLZ2, { art: 1, n: 6, l: 16, unten: false });
  B.rohr(Array.from({ length: 5 }, (_, i) => { const p = fn(-.03)(i / 4, .5); return p; }), .13, o.first || f, { n: 7, l: 10, unten: false });
}
export function fenster(B, x, y, z, ry, o = {}) { const b = o.b || .7, h = o.h || .85; B.hin(x, y, z, ry, 1, (B) => { B.box(b + .2, h + .2, .12, HOLZ2, { art: 1, mitte: 1, unten: false }).box(b, h, .1, "#ffc866", { z: .04, mitte: 1, art: 7, glut: .95, rund: .04, unten: false }).box(.06, h, .06, HOLZ2, { z: .1, mitte: 1, unten: false }).box(b, .06, .06, HOLZ2, { z: .1, mitte: 1, unten: false });
  for (const s of [-1, 1]) B.box(.3, h + .1, .07, o.laden || "#4fa39a", { x: s * (b / 2 + .27), z: .05, ry: s * -.25, mitte: 1, art: 1, unten: false });
  if (o.blumen !== false) { B.box(b + .3, .2, .26, HOLZ, { y: -h / 2 - .22, z: .18, art: 1, unten: false }); for (let i = 0; i < 6; i++) B.kugel(.1 + .03 * (i % 3), ["#ff6b8a", "#ffc93c", "#ff8fb0"][i % 3], { x: (i / 5 - .5) * (b + .1), y: -h / 2 + .06 + .04 * (i % 2), z: .22, n: 5, unten: false }); B.kugel(.16, "#5da65a", { y: -h / 2, z: .18, sx: 2.8, art: 6, unten: false, n: 8 }); } }); }
export function tuer(B, x, z, ry, f = "#c8553d") { B.hin(x, 0, z, ry, 1, (B) => { B.box(1.25, 2.05, .16, HOLZ2, { art: 1, rund: .3 }).box(1, 1.85, .16, f, { art: 1, rund: .28, z: .06 }).kugel(.06, "#ffd36a", { x: .32, y: .95, z: .17, n: 8 }); B.box(1.5, .14, .6, STEIN, { z: .35, art: 4 }); }); }
export function haus(B, { b = 5, t = 4.2, h = 2.7, dh = 2.6, wand = CREME, dachf = "#d9604f", dach2 = null, laden, tuerf, stein = .7, schlot = true, giebel = true, wandArt = 2, dachArt, dicht, tueran = true, fensteran = true, streben = true, durch } = {}) {
  B.box(b + .25, stein, t + .25, STEIN, { art: 4, rund: .12 }).box(b, h, t, wand, { art: wandArt, rund: .1, y: .1 });
  // Giebelwände
  if (giebel) for (const s of [-1, 1]) B.flaeche((u, v) => { const q = u * 2 - 1, z = q * t / 2; return [s * (b / 2 - .04), h + v * dh * .93 * (1 - Math.abs(q) ** 1.12), z]; }, 10, 2, wand, { art: wandArt, unten: false });
  for (const s of [-1, 1]) for (const z of [-1, 1]) B.box(.24, h, .24, HOLZ2, { x: s * (b / 2 - .02), z: z * (t / 2 - .02), art: 1 });
  B.box(b + .15, .22, .2, HOLZ2, { y: h - .2, z: t / 2, art: 1 }).box(b + .15, .22, .2, HOLZ2, { y: h - .2, z: -t / 2, art: 1 }); for (const s of [-1, 1]) B.box(.2, .22, t, HOLZ2, { x: s * b / 2, y: h - .2, art: 1 });
  if (streben) for (const s of [-1, 1]) B.box(.16, h * .92, .16, HOLZ2, { x: s * b * .33, y: h * .1, z: t / 2 + .01, rz: s * .32, art: 1 });
  dach(B, b, dh, t, h - .12, dachf, { f2: dach2, art: dachArt, dicht, durch }); if (tueran) tuer(B, 0, t / 2 + .02, 0, tuerf);
  if (fensteran) { for (const s of [-1, 1]) if (b > 4.4) fenster(B, s * b * .34, 1.55, t / 2 + .06, 0, { laden }); fenster(B, b / 2 + .06, 1.55, 0, PI / 2, { laden }); fenster(B, -b / 2 - .06, 1.55, 0, -PI / 2, { laden }); }
  if (schlot) B.box(.62, 1.7, .62, "#b98a78", { x: b * .28, y: h + dh * .35, z: -t * .2, art: 4, rz: .05, unten: false }).box(.78, .2, .78, STEIN, { x: b * .28 - .08, y: h + dh * .35 + 1.7, z: -t * .2, unten: false });
  return B;
}
export const zaun = (B, q, f = HOLZ) => { for (let i = 1; i < q.length; i++) { const [ax, ay, az] = q[i - 1], [bx, by, bz] = q[i], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.5)), ry = Math.atan2(-(bz - az), bx - ax); for (let k = 0; k < n + (i === q.length - 1 ? 1 : 0); k++) { const s = k / n; B.box(.14, 1.02 + .1 * ((k * 7) % 3), .14, f, { x: ax + (bx - ax) * s, y: ay + (by - ay) * s - .15, z: az + (bz - az) * s, art: 1, rz: .05 * ((k % 3) - 1) }); } for (const y of [.38, .72]) B.box(l + .1, .1, .07, f, { x: (ax + bx) / 2, y: (ay + by) / 2 + y, z: (az + bz) / 2, ry, rz: Math.atan2(by - ay, l), art: 1 }); } };
export const fass = (B, x, y, z, s = 1) => { B.dreh([[0, 0], [.32, 0], [.4, .25], [.42, .48], [.4, .7], [.32, .95], [0, .95]].map(([a, b]) => [a * s, b * s]), HOLZ, { x, y, z, art: 1, n: 12 }); for (const h of [.22, .74]) B.ring(.41 * s, .025 * s, "#59606e", { x, y: y + h * s, z, rx: PI / 2, n: 12, nr: 4 }); };
export const kiste = (B, x, y, z, s = .7, ry = 0) => { B.box(s, s, s, "#b98a58", { x, y, z, ry, art: 1, rund: .04 }); for (const k of [-1, 1]) B.box(s + .05, .1, s + .05, HOLZ2, { x, y: y + (k > 0 ? s - .1 : 0), z, ry, art: 1, rund: .02 }); };
export const laterne = (B, x, y, z, h = 2.6, an = 1) => { B.rohr([[x, y - .2, z], [x + .05, y + h * .5, z], [x, y + h, z], [x + .32, y + h + .22, z], [x + .5, y + h, z]], .06, "#4a4256", { n: 6, l: 9 }); B.dreh([[0, 0], [.13, 0], [.2, .2], [.17, .4], [0, .5]], "#ffcf6a", { x: x + .5, y: y + h - .5, z, art: 7, glut: an, n: 8, unten: false }).dreh([[.24, 0], [.02, .2]], "#4a4256", { x: x + .5, y: y + h - .08, z, n: 8, unten: false }); };
export const fels = (B, x, y, z, s, f = "#a9a2ae", saat = 1) => { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), r = 1 + .18 * Math.sin(a * 3.1 + saat * 2) * Math.cos(c * 2.7 + saat) + .1 * Math.sin(b * 6 + saat * 5 + a * 4); p.setXYZ(i, a * r, b * r * .78, c * r); } g.deleteAttribute("uv"); g.computeVertexNormals(); const q = p.array, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const l = Math.hypot(q[i * 3], q[i * 3 + 1] * 1.4, q[i * 3 + 2]); nn.setXYZ(i, nn.getX(i) * .4 + q[i * 3] / l * .6, nn.getY(i) * .4 + q[i * 3 + 1] * 1.4 / l * .6, nn.getZ(i) * .4 + q[i * 3 + 2] / l * .6); } B.dazu(g, f, { x, y, z, s, ry: saat * 2.1, art: 4, ao: 1 }); };

// ---------- Boden unter Gebäuden ----------
// Nimmt Gras und Blumen weg: [x, z, Halbmesser] oder [x, z, halbe Breite, halbe Tiefe, Drehung]
export function roden(liste, wert = 1) {
  const t = U.uGrund.value, d = t.image.data, H = T.DataUtils.toHalfFloat;
  for (const [x, z, b, q, w = 0] of liste) { const r = q === undefined ? b : Math.hypot(b, q), c = Math.cos(w), s = Math.sin(w);
    for (let j = Math.max(0, Math.floor(z - r - 1 + HALB)); j <= Math.min(RN - 1, z + r + 2 + HALB); j++) for (let i = Math.max(0, Math.floor(x - r - 1 + HALB)); i <= Math.min(RN - 1, x + r + 2 + HALB); i++) {
      const dx = i - HALB - x, dz = j - HALB - z, a = q === undefined ? Math.hypot(dx, dz) - r : Math.max(Math.abs(dx * c - dz * s) - b, Math.abs(dx * s + dz * c) - q), k = j * RN + i, v = wert * klemme(.8 - a, 0, 1); if (v > KAHL[k]) { KAHL[k] = v; d[k * 4 + 3] = H(v); } } }
  t.needsUpdate = true;
}
// Gemalter Boden über einem Kartenstück in einem Aufruf: weiche Schatten, Pflaster, Acker und warme Lichtflecken
export class Bodenbild {
  constructor(x, z, b, t, fein = .25) { this.x = x; this.z = z; this.nb = Math.round(b / fein); this.nt = Math.round(t / fein); this.fein = fein; this.d = new Uint8Array(this.nb * this.nt * 4); }
  mal(k, x, z, b, t, w, weich, st) { const r = Math.hypot(b, t) + weich, c = Math.cos(w), s = Math.sin(w), F = this.fein, rund = b === t && w === 0;
    for (let j = Math.max(1, Math.floor((z - r - this.z) / F)); j < Math.min(this.nt - 1, (z + r - this.z) / F); j++) for (let i = Math.max(1, Math.floor((x - r - this.x) / F)); i < Math.min(this.nb - 1, (x + r - this.x) / F); i++) {
      const dx = this.x + (i + .5) * F - x, dz = this.z + (j + .5) * F - z, u = Math.abs(dx * c - dz * s) - b, v = Math.abs(dx * s + dz * c) - t, a = rund ? Math.hypot(dx, dz) - b : Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0), q = klemme(.5 - a / weich, 0, 1), e = (j * this.nb + i) * 4 + k; this.d[e] = Math.max(this.d[e], q * q * (3 - 2 * q) * st * 255); }
    return this; }
  // Schatten fällt nach Süden, weil die Sonne im Norden steht; h = Höhe des Dings
  schatten(x, z, b, t = b, w = 0, h = 1, st = .8) { const l = Math.min(1.6, h * .38); return this.mal(0, x - .2 * l, z + l * .75, b + .15, t + l * .6, w, .7 + l * .5, st); }
  pflaster(x, z, b, t = b, w = 0, st = 1) { return this.mal(1, x, z, b, t, w, 1.6, st); }
  acker(x, z, b, t = b, w = 0, st = 1) { return this.mal(2, x, z, b, t, w, 1.4, st); }
  licht(x, z, r, st = .8) { return this.mal(3, x, z, r * .35, r * .35, 0, r * 1.5, st); }
  netz() {
    const tex = new T.DataTexture(this.d, this.nb, this.nt, T.RGBAFormat); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
    const p = [], ix = [], G = 2, z = Math.round(G / this.fein), nr = new Map(), punkt = (i, j) => { const k = i * 4096 + j; let n = nr.get(k); if (n === undefined) { n = p.length / 3; nr.set(k, n); const x = this.x + i * G, y = this.z + j * G; p.push(x, hoehe(x, y) + .035, y); } return n; };
    for (let j = 0; j < Math.ceil(this.nt / z); j++) for (let i = 0; i < Math.ceil(this.nb / z); i++) { let voll = false; for (let v = Math.max(0, j * z - 1); v <= Math.min(this.nt - 1, j * z + z) && !voll; v++) for (let u = Math.max(0, i * z - 1); u <= Math.min(this.nb - 1, i * z + z); u++) { const e = (v * this.nb + u) * 4; if (this.d[e] | this.d[e + 1] | this.d[e + 2] | this.d[e + 3]) { voll = true; break; } } if (!voll) continue; const a = punkt(i, j), b = punkt(i, j + 1), c = punkt(i + 1, j), d = punkt(i + 1, j + 1); ix.push(a, b, c, c, b, d); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeBoundingSphere();
    const m = mat("varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}", /* glsl */`varying vec3 w;uniform sampler2D uBild;uniform vec4 uOrt;uniform float uLicht;
vec2 zf(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
void main(){vec4 b=texture2D(uBild,(w.xz-uOrt.xy)/uOrt.zw);float t=length(w-cameraPosition),nah=1.-smoothstep(16.,48.,t);vec3 ra=texture2D(uRausch,w.xz*.11).rgb;
 float sh=b.r*.62;vec3 tief=mix(uDunkel,uOben,.3)*.55;
 // Pflaster: unregelmäßige runde Steine, am Rand lückig
 vec2 q=w.xz*1.75,g=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=g;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 o=vec2(float(i),float(j)),h=o+.5+(zf(g+o)-.5)*.62-f;float d=dot(h,h);if(d<d1){d2=d1;d1=d;id=g+o;}else if(d<d2)d2=d;}
 float fu=smoothstep(.02,.16,sqrt(d2)-sqrt(d1)),z=zf(id).x,da=smoothstep(.28,.5,b.g+(z-.5)*.45);
 vec3 st=mix(mix(vec3(.98,.84,.68),vec3(.86,.66,.62),z),uSonne,.18)*(.84+.18*zf(id).y+.2*(ra.r-.5));st=mix(st,mix(uDunkel,uOben,.4),.3*uNacht);vec3 ps=mix(mix(mix(uDunkel,uHell,.5),vec3(.6,.42,.34),.45),st,mix(.8,fu,nah));
 // Acker: Furchen von West nach Ost
 float re=.5+.5*sin(w.z*3.927+ra.g*1.5),ac=smoothstep(.22,.5,b.b+(ra.b-.5)*.4),fr=smoothstep(.72,.95,b.b);vec3 fe=.5*texture2D(uRausch,w.xz*.53).rgb+.5*texture2D(uRausch,mat2(.8,.6,-.6,.8)*w.xz*.83+.4).gbr;vec3 er=mix(mix(vec3(.86,.66,.44),vec3(.74,.52,.34),ra.r*.8+fe.g*.4-.1),mix(vec3(.45,.27,.19),vec3(.74,.49,.32),re*.75+ra.r*.3),fr)*(.86+.28*fe.r*nah+.07*(1.-nah));er=mix(er,uDunkel,.08+.3*uNacht);
 vec3 c=mix(er,ps,da*step(.01,b.g));float a=max(da*mix(1.,.55+.45*fu,nah),ac*.92);
 c=mix(c,tief,sh*(a>.01?.75:1.));a=a+(1.-a)*sh;
 float li=b.a*b.a*uLicht*.62;c=mix(c,c*vec3(1.35,1.05,.6)+vec3(.34,.17,.02),li);c=mix(vec3(1.,.72,.34),c,a/max(a+(1.-a)*li,.001));a=a+(1.-a)*li*.75;if(a<.01)discard;
 gl_FragColor=vec4(nebel(c,w),a);}`, { uBild: { value: tex }, uLicht: { value: 1 }, uOrt: { value: new T.Vector4(this.x, this.z, this.nb * this.fein, this.nt * this.fein) } }, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const n = new T.Mesh(g, m); n.renderOrder = 2; return n;
  }
}

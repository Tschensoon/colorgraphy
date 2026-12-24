// Überberg, Goldlaubtal: Kesselbrück mit Kesselbrunnen, Rathaus, Gasthaus Zum Topf und Topfhäusern, Kochtopfbrücke, Obstgarten, Mühlwehr, Kürbisacker, Ballonplatz.
// Oben stehen Dunst, Nass und Sperren, die auch orte-alm.js benutzt. Benutzbare Dinge zeichnet dinge2.js.
import { T, farbe } from "./kern.js";
import { mat } from "./welt.js";
import { hoehe, hindernis, rasterNeu, zufall, STEGE } from "./karte.js";
import { bachSpiegel } from "./karte2.js";
import { dingMat, HOLZ, HOLZ2, STEIN, dach, fenster, tuer, haus, zaun, fass, kiste, laterne, roden } from "./bau.js";
import { Werk, Regung, Orte, fertig, kreis, eck, seil, falter, bank, fahne, windrad, blumen } from "./orte-see.js";
import { szenisch } from "./orte-glas.js";
const PI = Math.PI, { sin, cos, abs, max, min, hypot, atan2 } = Math, H = 3.2;
export const BUNT = ["#ff5f7a", "#ffc436", "#3fb8a8", "#8b6cf0", "#ff914d", "#4aa8ee"], LAMP = ["#ff7a6a", "#ffc93c", "#ff9ed0", "#8fb0ff", "#7fe0b8"];
const KUPFER = "#d9743c", KUPFER2 = "#ffb27a", GRIFF = "#8a4a34";
export const MARM = "#e0284f";

// ---------- Dunst: Lichthöfe, Dampf, Funken, Flocken und Tropfen eines Ortes in einem Aufruf ----------
// art 0 Lichthof, 1 Dampf, 2 Funke steigt, 3 Flocke schwebt, 4 Tropfen fällt; wann = Quest, nach der es erscheint (0 = immer)
export class Dunst {
  constructor() { this.l = []; this.uAn = { value: new Float32Array(37) }; this.uAn.value[0] = 1; this.erst = true; }
  dazu(art, x, y, z, r, f, { wann = 0, takt = 1, weg = 1 } = {}) { this.l.push({ art, x, y, z, r, f, wann: wann ? wann - 40 : 0, takt, weg }); return this; }
  dampf(x, y, z, r = .9, n = 5, o = {}) { for (let i = 0; i < n; i++) this.dazu(1, x, y, z, r, o.f || "#fff4ea", { takt: 1.3, ...o }); return this; }
  netz() {
    const L = this.l, n = L.length, g = new T.InstancedBufferGeometry(), A = new Float32Array(n * 4), F = new Float32Array(n * 4), D = new Float32Array(n * 4); let mx = 0, mz = 0; for (const q of L) { mx += q.x / n; mz += q.z / n; }
    g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    L.forEach((q, i) => { const c = farbe(q.f); A.set([q.x, q.y, q.z, q.r], i * 4); F.set([c.r, c.g, c.b, q.wann], i * 4); D.set([q.art, (i * .61803) % 1, q.takt, q.weg], i * 4); });
    g.setAttribute("ort", new T.InstancedBufferAttribute(A, 4)); g.setAttribute("fb", new T.InstancedBufferAttribute(F, 4)); g.setAttribute("da", new T.InstancedBufferAttribute(D, 4)); g.instanceCount = n;
    const m = mat(/* glsl */`attribute vec4 ort,fb,da;uniform float uAn[37];varying vec2 q;varying vec4 c;varying vec3 w;varying float ar;
void main(){float a=da.x,s=da.y,t=fract(uUhr*da.z*.1+s);vec3 p=ort.xyz;float r=ort.w;ar=a;c=vec4(fb.rgb,1.);vec2 st=vec2(1.);
 if(a<.5)c.a=.17*(.88+.12*sin(uUhr*2.3+s*40.));
 else if(a<1.5){p+=vec3(.9*t+.35*sin(t*5.+s*9.),4.2*t*da.w,-.3*t);r*=.35+1.25*t;c.a=.85*smoothstep(0.,.12,t)*(1.-t)*(1.-t*.4);}
 else if(a<2.5){float wi=s*44.+t*4.5,ra=(.2+.8*fract(s*7.3))*da.w;p+=vec3(cos(wi)*ra,4.6*pow(t,.85),sin(wi)*ra);c.a=smoothstep(0.,.08,t)*smoothstep(1.,.6,t)*(.8+.4*sin(uUhr*9.+s*70.));r*=1.1-.6*t;}
 else if(a<3.5){float k=uUhr*.3*da.z+s*20.;p+=vec3(1.8*sin(k)+.6*sin(k*2.3),.7*sin(k*1.7),1.5*cos(k*.8))*da.w;c.a=.45+.55*pow(.5+.5*sin(uUhr*1.5+s*30.),2.);}
 else{float u=fract(t*3.);p.y-=max(0.,u-.35)*max(0.,u-.35)*da.w*2.37;st=vec2(.75,1.2+.7*u);c.a=smoothstep(0.,.25,u);r*=.5+.5*smoothstep(0.,.35,u);}
 q=position.xy;c.a*=uAn[int(fb.w+.5)];vec4 z=viewMatrix*vec4(p,1.);z.xy+=position.xy*r*st;w=p;gl_Position=c.a<.004?vec4(2.,2.,2.,1.):projectionMatrix*z;
 if(a<.5){vec4 v=projectionMatrix*(z+vec4(0.,0.,r,0.));gl_Position.z=v.z/v.w*gl_Position.w;}}`, /* glsl */`varying vec2 q;varying vec4 c;varying vec3 w;varying float ar;
void main(){float d=dot(q,q);if(d>1.)discard;vec3 e;float a;
 if(ar>.5&&ar<1.5){float l=smoothstep(.2,.85,.5+.5*(q.y*.55+sqrt(1.-d)*.3-q.x*.2));vec3 k=c.rgb*mix(vec3(.72,.62,.8),vec3(1.),l);a=c.a*smoothstep(1.,.45,d);e=mix(k,nebel(k,w),.35)*a;}
 else if(ar>3.5){a=c.a*smoothstep(1.,.75,d);e=(c.rgb+vec3(.5)*smoothstep(.25,.0,length(q-vec2(-.3,.35))))*a;}
 else{float k=exp(-d*(ar<.5?4.5:7.))-.011,kern=ar<.5?0.:exp(-d*42.);e=(c.rgb*k+vec3(1.,.95,.8)*kern)*c.a;a=ar<.5?0.:kern*c.a*.6;}
 gl_FragColor=vec4(e,a);}`, { uAn: this.uAn }, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
    this.me = new T.Mesh(g, m); this.me.renderOrder = 6; let rad = 0; for (const q of L) rad = max(rad, hypot(q.x - mx, q.z - mz)); g.boundingSphere = new T.Sphere(new T.Vector3(mx, L[0].y, mz), rad + 8); this.x = mx; this.z = mz; this.rad = rad; return this.me;
  }
  update(dt, R) { const A = this.uAn.value, h = R?.held; if (!R?.stand) return; if (h) this.me.visible = hypot(h.x - this.x, h.z - this.z) < this.rad + 60; for (let i = 1; i < 37; i++) { const s = fertig(R, 40 + i) ? 1 : 0; A[i] = this.erst ? s : A[i] + max(-dt, min(dt, s - A[i])); } this.erst = false; }
}
// ---------- Nass: Wasserspiegel und fallendes Wasser eines Ortes in einem Aufruf ----------
export class Nass {
  constructor() { this.p = []; this.q = []; this.i = []; }
  scheibe(x, y, z, r, n = 24) { const a = this.p.length / 3; this.p.push(x, y, z); this.q.push(0, 0, 0); for (let i = 0; i <= n; i++) { const w = i / n * 2 * PI; this.p.push(x + cos(w) * r, y, z + sin(w) * r); this.q.push(cos(w), sin(w), 0); if (i) this.i.push(a, a + i + 1, a + i); } return this; }
  // fn(u, v) → [x, y, z], v läuft mit dem Wasser abwärts
  fall(fn, nu, nv, lang = 1) { const a = this.p.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { this.p.push(...fn(i / nu, j / nv)); this.q.push(i / nu, j / nv, lang); if (i && j) { const c = a + j * (nu + 1) + i; this.i.push(c, c - 1, c - nu - 1, c - 1, c - nu - 2, c - nu - 1); } } return this; }
  netz() {
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("q", new T.Float32BufferAttribute(this.q, 3)); g.setIndex(this.i); g.computeBoundingSphere();
    const m = new T.Mesh(g, mat("attribute vec3 q;varying vec3 w,a;void main(){a=q;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}", /* glsl */`varying vec3 w,a;
void main(){vec3 V=normalize(cameraPosition-w);vec3 tief=vec3(.05,.52,.70),hell=vec3(.45,.95,.92),c;float al;
 if(a.z<.01){float r=length(a.xy),n=texture2D(uRausch,w.xz*.17+vec2(uUhr*.03,-uUhr*.02)).r,k=texture2D(uRausch,w.zx*.3-uUhr*.035).g,ri=sin(r*11.-uUhr*3.2+k*5.);c=mix(tief,hell,smoothstep(.3,.8,n+.12*ri));c+=smoothstep(.66,.74,k+.06*ri)*.5+smoothstep(.86,1.,r)*.3;c+=uSonne*pow(1.-max(V.y,0.),3.)*.35;al=.95;}
 else{float s=texture2D(uRausch,vec2(a.x*1.7,a.y*.3*a.z-uUhr*.42)).r,f=texture2D(uRausch,vec2(a.x*4.,a.y*.5*a.z-uUhr*.6)).g,e=smoothstep(.72,1.,a.y);al=smoothstep(.3,.5,s+e*.2)*(.86-.2*a.y)+e*.3*f;c=mix(mix(tief,hell,.75),vec3(1.),smoothstep(.5,.75,f)*.8+e*.4);}
 gl_FragColor=vec4(nebel(c,w),min(al,1.));}`, {}, { transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 4; return m;
  }
}
// Hindernisse, die erst ab einer Quest im Weg stehen; schau(R) → bool
export class Sperren { constructor() { this.l = []; } dazu(schau, liste) { for (const o of liste) o.an = false; this.l.push({ schau, liste, an: false }); } update(R) { let neu = false; for (const s of this.l) { const an = !!s.schau(R); if (an !== s.an) { s.an = an; for (const o of s.liste) o.an = an; neu = true; } } if (neu) rasterNeu(); } }

// ---------- Kleinteile ----------
export const wimpelkette = (B, a, b, n = 9, tief = .5, s = 1) => { seil(B, a, b, tief, .018, "#fff0d2"); const L = hypot(b[0] - a[0], b[2] - a[2]), ex = (b[0] - a[0]) / L, ez = (b[2] - a[2]) / L; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t, y = a[1] + (b[1] - a[1]) * t - tief * 3.92 * t * (1 - t); B.flaeche((u, v) => { const q = (u - .5) * .42 * s * (1 - v); return [x + ex * q, y - v * .48 * s, z + ez * q]; }, 1, 2, BUNT[i % 6], { art: 5, unten: false }); } };
// Sparsamer Lampion: im Dorf hängen über siebzig davon
export const lampion = (R, x, y, z, f, s = 1, ph = 0) => R.regt(x, y, z, [0, .1, 1], { pendel: .13, ph }, (R) => R.dreh([[.1, -.28], [.24, -.2], [.29, 0], [.24, .2], [.1, .28]], f, { x, y: y - .56 * s, z, s, n: 8, art: 7, glut: .88, unten: false }).rad(.12 * s, .1 * s, .07 * s, "#ffe2a0", { x, y: y - .3 * s, z, n: 5, unten: false }).rad(.02, .05, .24 * s, "#ff6b5c", { x, y: y - 1.08 * s, z, n: 3, unten: false }));
export const lampions = (R, a, b, n, tief, farben, s = 1) => { seil(R, a, b, tief, .02, "#6a5148"); for (let i = 1; i < n; i++) { const t = i / n; lampion(R, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - tief * 3.9 * t * (1 - t), a[2] + (b[2] - a[2]) * t, farben[i % farben.length], s, i * 1.3); } };
const nieten = (B, r, y, n, f = "#ffe0a8") => { for (let i = 0; i < n; i++) { const w = (i + .5) * 2 * PI / n; B.kugel(.06, f, { x: cos(w) * r, y, z: sin(w) * r, n: 4, unten: false }); } };
const rund = (B, a, r, y, fn) => B.hin(sin(a) * r, y, cos(a) * r, a, 1, fn);
export const kleckse = (B, r, y, f, n, saat = 1) => { const q = zufall(saat * 97 + 5); for (let i = 0; i < n; i++) { const w = i * 6.283 / n + .3 * q(), l = .25 + .55 * q(), c = cos(w), s = sin(w); B.rohr([[c * (r - .12), y + .02, s * (r - .12)], [c * (r + .05), y - .05, s * (r + .05)], [c * (r + .05), y - l, s * (r + .05)]], .085, f, { l: 4, n: 5, unten: false }).kugel(.13, f, { x: c * (r + .05), y: y - l, z: s * (r + .05), sy: 1.3, n: 6, unten: false }); } };
const kuerbis = (B, x, y, z, s, f = "#ff8a2a", f2 = "#ffb84a", ry = 0) => B.hin(x, y, z, ry, s, (B) => { B.flaeche((u, v) => { const w = u * 2 * PI, a = v * PI, r = sin(a) ** .8 * (.5 + .055 * abs(cos(w * 4))); return [cos(w) * r, .4 - cos(a) * .4 - (v > .85 ? (v - .85) * .8 : 0), sin(w) * r]; }, 16, 6, f, { f2 }).rohr([[0, .7, 0], [.03, .88, 0], [.13, .98, .04]], .06, "#5f8f3a", { l: 3, n: 5, unten: false }); });
const ranken = (B, x, z, w, l, saat) => { const q = zufall(saat * 71 + 3), P = Array.from({ length: 5 }, (_, i) => { const t = i / 4 * l, s = .5 * sin(i * 2.1 + saat), X = x + cos(w) * t - sin(w) * s, Z = z + sin(w) * t + cos(w) * s; return [X, hoehe(X, Z) + .07, Z]; }); B.rohr(P, .045, "#4f9a3a", { l: 10, n: 4 }); for (let i = 0; i < 7; i++) { const p = P[(i * 3) % 5], a = q() * 6.28, d = .3 + .35 * q(), s = .26 + .12 * q(); B.flaeche((u, v) => { const g = u * 2 * PI, r = v * s * (.8 + .16 * cos(g * 5)); return [p[0] + cos(a) * d + cos(g) * r, p[1] + .22 + .1 * v * v, p[2] + sin(a) * d + sin(g) * r]; }, 15, 1, "#4fae3e", { f2: "#7fc84a", art: 5 }); } };
export const korb = (B, x, y, z, fa, s = 1) => B.hin(x, y, z, 0, s, (B) => { B.dreh([[0, 0], [.34, 0], [.44, .34], [.48, .36], [.44, .4], [.36, .32], [0, .3]], "#d99a52", { n: 10, art: 5 }); B.ring(.4, .035, HOLZ2, { y: .4, n: 10, nr: 4, bogen: PI, unten: false }); for (let i = 0; i < 9; i++) { const w = i * 2.4, r = .1 * Math.sqrt(i); B.kugel(.13, fa[i % fa.length], { x: cos(w) * r, y: .42 + .1 * (1 - i / 9), z: sin(w) * r, n: 5, unten: false }); } });
export const mitte = ([a, b, c, d]) => [(a + c) / 2, (b + d) / 2, hypot(c - a, d - b) / 2, atan2(-(d - b), c - a)];
export const zaunzug = (B, L, f = "#f0c08a") => { zaun(B, L.map(([x, z]) => [x, hoehe(x, z), z]), f); for (let i = 1; i < L.length; i++) { const [x, z, l, w] = mitte([...L[i - 1], ...L[i]]); eck(x, z, l, .14, w); } };
export const licht = (B, x, z, h = 2.5) => { laterne(B, x, hoehe(x, z), z, h); kreis(x, z, .14); };

// ---------- Häuser aus Töpfen ----------
function topfhaus(B, { f = KUPFER, f2 = KUPFER2, deckel = "#3fb8a8", deckel2 = "#a8f0d8", tf = "#7a4bd8", laden = "#ffc436", r = 2.35, h = 2.75, punkte = null } = {}) {
  B.rad(r + .18, r + .1, .4, STEIN, { n: 18, art: 4 }).dreh([[r - .2, .3], [r, .55], [r + .05, h - .2], [r + .18, h - .1], [r + .18, h + .06], [r - .1, h + .06]], f, { n: 22, f2 });
  B.dreh([[r + .26, h + .02], [r + .2, h + .3], [r * .86, h + .92], [r * .5, h + 1.5], [.3, h + 1.75], [0, h + 1.76]], deckel, { f2: deckel2, n: 22, unten: false }).ring(r + .22, .09, "#fff0d2", { y: h + .1, rx: PI / 2, n: 22, nr: 5, unten: false }).dreh([[.22, 0], [.15, .25], [.4, .5], [.34, .75], [0, .84]], "#ffd36a", { y: h + 1.7, n: 10, unten: false });
  for (const s of [-1, 1]) B.ring(.52, .11, GRIFF, { x: s * (r + .2), y: h * .66, rx: .25, n: 12, nr: 6 });
  nieten(B, r + .1, h - .42, 12); if (punkte) for (let i = 0; i < 14; i++) { const w = i * 2.4, y = .8 + (i * .37 % 1) * (h - 1.5); if (sin(w) > .8) continue; B.kugel(.2, punkte, { x: cos(w) * (r + .02), y, z: sin(w) * (r + .02), ry: -w, sx: .25, n: 7, unten: false }); }
  tuer(B, 0, r + .02, 0, tf); B.rohr([[-.85, 2.15, r + .1], [0, 2.55, r + .45], [.85, 2.15, r + .1]], .08, HOLZ2, { l: 8, n: 5, unten: false }); for (const a of [-.86, .86]) rund(B, a, r + .04, 1.55, (B) => fenster(B, 0, 0, 0, 0, { b: .62, h: .72, laden }));
}
function kannenhaus(B, { f = "#4aa8ee", f2 = "#bfe8ff", tf = "#ff5f7a" } = {}) {
  B.rad(2.1, 2, .4, STEIN, { n: 18, art: 4 }).dreh([[1.8, .3], [2.35, .9], [2.55, 1.7], [2.35, 2.6], [1.75, 3.2], [1.5, 3.3]], f, { f2, n: 22 }).dreh([[1.7, 3.25], [1.6, 3.5], [1, 3.95], [.25, 4.15], [0, 4.16]], "#ff914d", { f2: "#ffd36a", n: 20, unten: false }).ring(1.66, .09, "#fff0d2", { y: 3.32, rx: PI / 2, n: 20, nr: 5, unten: false }).kugel(.3, "#ff5f7a", { y: 4.35, n: 9, unten: false });
  B.rohr([[2.1, 1.2, 0], [3, 1.5, 0], [3.35, 2.4, 0], [3.75, 3.1, 0]], .36, f, { f2, l: 10, n: 9 }).ring(.38, .08, "#ffd36a", { x: 3.76, y: 3.12, rx: PI / 2 - .2, n: 10, unten: false });
  B.rohr([[-2, 2.9, 0], [-3.1, 3, 0], [-3.5, 2, 0], [-2.4, 1.1, 0]], .17, "#ffd36a", { l: 12, n: 7 }); for (let i = 0; i < 12; i++) { const w = i * PI / 6; B.kugel(.17, i % 2 ? "#fff7e6" : "#ffd36a", { x: cos(w) * 2.45, y: 2.42, z: sin(w) * 2.45, n: 6, unten: false }); }
  tuer(B, 0, 2.34, 0, tf); for (const a of [-.8, .8]) rund(B, a, 2.5, 1.6, (B) => fenster(B, 0, 0, 0, 0, { b: .6, h: .7, laden: "#fff0d2" }));
}
function gasthaus(B) {
  B.krumm((v) => { v.x += .03 * v.y * sin(v.y * .7 + .4); }, (B) => {
    haus(B, { b: 6.6, t: 4.2, h: 3.7, dh: 2.7, wand: "#ffe2b4", dachf: "#d8412f", dach2: "#ff9a4e", laden: "#3fb8a8", tuerf: "#3f8f9c", schlot: false, durch: .3 }); for (const x of [-2.2, 0, 2.2]) fenster(B, x, 3, 2.16, 0, { laden: "#3fb8a8", h: .7 });
    B.flaeche((u, v) => [(u - .5) * 2.4, 2.55 - .35 * v - .14 * abs(u - .5), 2.2 + .9 * v], 6, 2, "#ffc436", { f2: "#ff914d", art: 5, unten: false });
    // Der Topf, nach dem alles heißt: sitzt auf dem First und kocht über
    B.hin(1.5, 5.3, 0, 0, 1, (B) => { B.dreh([[0, 0], [.9, .05], [1.12, .4], [1.16, 1.25], [1.3, 1.32], [1.28, 1.44], [1.08, 1.42], [1.06, 1.2], [0, 1.2]], KUPFER, { f2: KUPFER2, n: 18, unten: false }).rad(1.07, 1.07, .06, MARM, { y: 1.24, n: 16, unten: false }); for (const s of [-1, 1]) B.ring(.3, .07, GRIFF, { x: s * 1.28, y: .85, n: 10, unten: false }); kleckse(B, 1.27, 1.42, MARM, 9, 3); B.rohr([[.3, 1.1, .2], [.75, 2.3, .3], [.9, 2.75, .32]], .07, HOLZ, { l: 4, n: 5, unten: false }); });
  });
  B.hin(3.9, 0, 2.3, -.1, 1, (B) => { B.box(.16, 3.2, .16, HOLZ2, { art: 1 }).box(1.4, .12, .12, HOLZ2, { x: .5, y: 2.95, art: 1, unten: false }); for (const k of [.2, .95]) B.box(.03, .25, .03, "#4a4256", { x: k, y: 2.72, unten: false }); B.hin(.58, 2.22, 0, 0, 1, (B) => { B.rad(.62, .62, .1, HOLZ2, { rx: PI / 2, n: 16, mitte: 1, unten: false }).rad(.53, .53, .12, "#fff0cf", { rx: PI / 2, n: 16, mitte: 1, unten: false }).dreh([[0, -.22], [.24, -.2], [.27, .08], [.32, .1]], KUPFER, { z: .08, sz: .35, n: 10, unten: false }).kugel(.25, MARM, { y: .1, z: .08, sy: .3, sz: .4, n: 8, unten: false }); }); });
  fass(B, -2.9, 0, 2.7); fass(B, -3.6, 0, 2.3, .8); korb(B, 2.3, 0, 2.6, [MARM, "#ff914d", "#ffc436"]);
}
function rathaus(B) {
  B.krumm((v) => { v.x += .012 * v.y * v.y * sin(v.y * .5); }, (B) => {
    for (const s of [-1, 1]) B.hin(s * 3.35, 0, 0, 0, 1, (B) => { B.box(3.2, .7, 4.7, STEIN, { art: 4, rund: .12 }).box(3, 3.1, 4.4, "#ffcf8a", { art: 2, rund: .1 }); for (const x of [-1.42, 1.42]) B.box(.24, 3.1, .24, HOLZ2, { x, z: 2.2, art: 1 }); fenster(B, 0, 1.75, 2.26, 0, { b: 1, h: 1.1, laden: "#e8402e" }); });
    for (const z of [2.24, -2.24]) B.rohr(Array.from({ length: 9 }, (_, i) => { const w = PI * i / 8; return [cos(w) * 1.72, 1.45 + sin(w) * 1.62, z]; }), .17, "#ffe8c0", { l: 14, n: 6, art: 4, unten: false });
    B.box(10, .26, 5, HOLZ2, { y: 3.05, art: 1, unten: false }).box(9.7, 2.3, 4.6, "#ffe6bc", { y: 3.3, art: 2, unten: false }); for (let i = 0; i < 6; i++) { B.box(.2, 2.3, .16, HOLZ2, { x: -4.75 + i * 1.9, y: 3.3, z: 2.32, art: 1, unten: false }); }
    for (const x of [-3.8, -1.9, 1.9, 3.8]) fenster(B, x, 4.5, 2.36, 0, { b: .7, h: .9, laden: "#8b6cf0" }); for (const s of [-1, 1]) B.flaeche((u, v) => { const q = u * 2 - 1; return [s * 4.8, 5.6 + v * 2.4 * (1 - abs(q) ** 1.12), q * 2.3]; }, 8, 1, "#ffe6bc", { art: 2, unten: false });
    dach(B, 9.7, 2.6, 4.6, 5.5, "#1f9c94", { f2: "#7fe0c0", durch: .28 });
    // Uhrturm: Topfdeckel als Dach, Kochlöffel als Wetterfahne
    B.box(2.7, 3.1, 2.7, "#ffb87a", { y: 6.4, art: 2, unten: false }); for (const x of [-1.3, 1.3]) B.box(.2, 3.1, .2, HOLZ2, { x, y: 6.4, z: 1.33, art: 1, unten: false }); B.box(2.95, .22, 2.95, HOLZ2, { y: 9.4, art: 1, unten: false }).dreh([[2.15, 0], [2, .28], [1.3, .95], [.4, 1.4], [0, 1.45]], KUPFER, { f2: KUPFER2, y: 9.6, n: 18, unten: false }).kugel(.26, "#ffd36a", { y: 11.2, n: 8, unten: false }).rad(.04, .04, 1.3, "#ffe8c0", { y: 11.3, n: 5, unten: false });
    B.rad(1, 1, .14, "#e8402e", { y: 8.05, z: 1.4, rx: PI / 2, n: 20, mitte: 1, unten: false }).rad(.86, .86, .16, "#fff7e0", { y: 8.05, z: 1.42, rx: PI / 2, n: 20, mitte: 1, art: 7, glut: .45, unten: false }); for (let i = 0; i < 12; i++) B.kugel(.06, i % 3 ? "#8b6cf0" : "#e8402e", { x: sin(i * PI / 6) * .7, y: 8.05 + cos(i * PI / 6) * .7, z: 1.52, n: 4, unten: false }); B.box(.09, .6, .05, "#4a3560", { y: 8.05, z: 1.54, rz: -.6, unten: false }).box(.09, .42, .05, "#4a3560", { y: 8.05, z: 1.55, rz: 1.5, unten: false });
  });
}
const loeffel = (R) => R.regt(0, 12.3, 0, [0, 1, 0], { pendel: .5 }, (R) => R.rad(.045, .045, 1.7, HOLZ, { y: 12.3, rz: -PI / 2, n: 5, mitte: 1, unten: false }).kugel(.3, HOLZ, { x: 1.05, y: 12.3, sy: .35, sx: 1.3, n: 8, art: 1, unten: false }));

// ---------- Kesselbrunnen ----------
function kesselbrunnen(B) {
  B.dreh([[2.72, 0], [2.78, .16], [2.45, .22], [2.4, .62], [2.62, .74], [2.6, .9], [2.3, .92], [2.2, .5], [0, .45]], "#ffd8b0", { n: 28, art: 4 }); for (let i = 0; i < 3; i++) { const w = i * 2.094 + PI / 6; B.rohr([[cos(w) * .75, 1.3, sin(w) * .75], [cos(w) * 1.05, .9, sin(w) * 1.05], [cos(w) * .95, .4, sin(w) * .95]], .13, GRIFF, { l: 5, n: 6, unten: false }); }
  B.dreh([[0, .95], [.6, 1], [1.05, 1.4], [1.15, 1.9], [1.02, 2.35], [1.18, 2.48], [1.12, 2.6], [.95, 2.56], [0, 2.4]], KUPFER, { f2: KUPFER2, n: 22, unten: false }); for (const s of [-1, 1]) B.ring(.32, .075, GRIFF, { x: s * 1.22, y: 2, n: 12, unten: false }); nieten(B, 1.1, 2.2, 12);
  B.rohr([[.35, 2.4, -.1], [.85, 3.4, -.25], [1.05, 3.85, -.3]], .08, "#ffe0a8", { l: 5, n: 6, unten: false }).ring(.14, .04, "#ffe0a8", { x: 1.1, y: 3.98, z: -.31, n: 8, unten: false }); for (let i = 0; i < 9; i++) { const w = (i + .5) * PI / 4.5; B.kugel(.22, BUNT[i % 6], { x: 2.6 * cos(w), y: .52, z: 2.6 * sin(w), sy: 1.15, n: 8, unten: false }); }
  for (let i = 0; i < 12; i++) { const w = i * PI / 6; blumen(B, 3 * cos(w), 0, 3 * sin(w), .32, 5, ["#ff914d", "#ffc436", "#ff5f7a"], i + 1); }
}
const brunnenwasser = (N, x, y, z) => { N.scheibe(x, y + .78, z, 2.32).scheibe(x, y + 2.52, z, 1); for (const [w0, w1] of [[.25, 1.3], [1.85, 2.9], [3.6, 5.8]]) N.fall((u, v) => { const w = w0 + (w1 - w0) * u, r = 1.08 + .72 * Math.sqrt(v); return [x + cos(w) * r, y + 2.56 + .1 * sin(v * PI) - 1.8 * v * v, z + sin(w) * r]; }, 9, 5, 1.6); };

// ---------- Kesselbrück: x, z, Drehung ----------
const O = { gast: [-14.5, 94.4, .1], topf1: [13.4, 79.6, -.15], haus1: [-11, 78.2, .12], kanne: [18.6, 94.6, -.2], topf2: [22.6, 102.6, -.25], topf3: [-21.8, 101.2, .25] };
const MASTEN = [-62, -118, 4, 177, 107, 60, 138].map((w) => [cos(w * PI / 180) * 10.2, 98 + sin(w * PI / 180) * 10.2]);
const LATERNEN = [[-6.3, 88.8], [6, 88.6], [-17.4, 90], [15.2, 86.6], [-12, 109.2], [11.4, 107.4], [-3.4, 73], [3, 73]];
const LANG = [-2, 111.4, .06], HUF = [[-6, 101.8], [-6, 96], [-3, 93], [3, 93], [6, 96], [6, 101.8]];
const setz = (B, o, f) => B.hin(o[0], H, o[1], o[2], 1, f);
function platz(B, R) {
  B.hin(0, H, 98, 0, 1, kesselbrunnen); kreis(0, 98, 2.8); B.hin(0, H, 78, 0, 1, rathaus); R.hin(0, H, 78, 0, 1, loeffel); for (const s of [-1, 1]) eck(s * 3.35, 78, 1.6, 2.35);
  MASTEN.forEach(([x, z], i) => { const y = hoehe(x, z); B.rad(.09, .06, 4.1, "#fff0d2", { x, y: y - .1, z, n: 6 }).kugel(.15, BUNT[i % 6], { x, y: y + 4.05, z, n: 7, unten: false }); kreis(x, z, .15); fahne(R, x, y + 3.6, z, BUNT[(i + 2) % 6], i, .9, .5); });
  for (const i of [0, 1, 6, 7]) licht(B, ...LATERNEN[i], 2.6);
  for (const [x, z, f, i] of [[-5.6, 82.6, "#3fb8a8", 1], [5.6, 82.6, "#ff914d", 2], [-2.7, 81.3, "#8b6cf0", 3], [2.7, 81.3, "#ff5f7a", 4]]) { B.hin(x, H, z, 0, 1, (B) => { B.dreh([[.3, 0], [.42, .5], [.47, .52], [.45, .6], [0, .54]], f, { n: 10 }); blumen(B, 0, .52, 0, .4, 9, BUNT, i); }); kreis(x, z, .45); }
}
function westen(B, R) {
  setz(B, O.gast, gasthaus); eck(O.gast[0], O.gast[1], 3.4, 2.25, O.gast[2]); kreis(-17.5, 97.1, .7); kreis(-10.4, 96.5, .2);
  setz(B, O.haus1, (B) => B.krumm((v) => { v.x -= .035 * v.y; }, (B) => haus(B, { b: 4.7, t: 3.8, h: 2.7, dh: 2.9, wand: "#ffd0c0", dachf: "#8b5fe0", dach2: "#d0a0ff", laden: "#ffc436", tuerf: "#3fb8a8" }))); eck(O.haus1[0], O.haus1[1], 2.45, 2, O.haus1[2]);
  setz(B, O.topf3, (B) => topfhaus(B, { f: "#ff6f7f", f2: "#ffc0b0", deckel: "#ffc436", deckel2: "#fff0a8", tf: "#3f8f9c", laden: "#3fb8a8", punkte: "#fff7e6" })); kreis(O.topf3[0], O.topf3[1], 2.7);
  for (const i of [2, 4]) licht(B, ...LATERNEN[i], 2.6);
  B.am(-25.4, 96, .4, 1, (B) => { B.box(1.7, .5, .6, HOLZ, { art: 1 }); for (let i = 0; i < 9; i++) B.rad(.16, .16, .8, ["#c98a52", "#d99a5c"][i % 2], { x: -.6 + (i % 5) * .3 + (i > 4 ? .15 : 0), y: .66 + (i > 4 ? .27 : 0), rx: PI / 2, n: 7, mitte: 1, art: 1, unten: false }); }); kreis(-25.4, 96, .9);
  windrad(B, R, -26, 104.4, 2.4, ["#ff5f7a", "#ffc436"], 1); windrad(B, R, -27.2, 103.4, 1.8, ["#3fb8a8", "#fff6ea"], 2.2, .85); kreis(-26.4, 104, .3);
}
function osten(B, R) {
  setz(B, O.topf1, (B) => topfhaus(B)); kreis(O.topf1[0], O.topf1[1], 2.7); setz(B, O.kanne, kannenhaus); kreis(O.kanne[0], O.kanne[1], 2.65); kreis(O.kanne[0] + 3, O.kanne[1] + .6, .5); kreis(O.kanne[0] - 2.9, O.kanne[1] - .6, .5);
  setz(B, O.topf2, (B) => topfhaus(B, { f: "#8b6cf0", f2: "#d8c0ff", deckel: "#ff914d", deckel2: "#ffd98a", tf: "#e8402e", laden: "#7fe0b8", punkte: "#ffe08a" })); kreis(O.topf2[0], O.topf2[1], 2.7);
  for (const i of [3, 5]) licht(B, ...LATERNEN[i], 2.6);
  // Olgas Obststand
  B.am(31.6, 87.4, -.2, 1, (B) => { B.box(2.8, .85, 1, "#d99a5c", { art: 1 }); for (const s of [-1, 1]) B.rad(.06, .06, 2.5, HOLZ2, { x: s * 1.35, z: -.45, n: 5, art: 1 }).rad(.06, .06, 2.1, HOLZ2, { x: s * 1.35, z: .8, n: 5, art: 1 }); for (let i = 0; i < 6; i++) B.flaeche((u, v) => [-1.6 + (i + u) * .53, 2.62 - v * .5 - .1 * sin(v * PI) - (v > .8 ? .2 * sin(u * PI) : 0), -.65 + v * 1.7], 3, 5, i % 2 ? "#fff6e6" : "#e8402e", { art: 5, unten: false }); [["#e8402e", "#ff7a5c"], ["#ffc436", "#ffe07a"], ["#8fcf4a", "#c8e87a"]].forEach((f, i) => korb(B, -.85 + i * .85, .82, .15, f, .85)); }); eck(31.6, 87.5, 1.5, .8, -.2);
  B.am(28.6, 79.4, .5, 1, (B) => { for (const s of [-1, 1]) B.ring(.5, .07, HOLZ2, { x: s * .72, y: .5, ry: PI / 2, n: 12, art: 1 }); B.box(1.25, .5, 1.9, "#3fb8a8", { y: .5, art: 1 }); for (let i = 0; i < 14; i++) B.kugel(.19, ["#e8402e", "#ffb43c", "#ff914d"][i % 3], { x: -.42 + .28 * (i % 4), y: 1.02 + .12 * ((i * 3) % 2), z: -.7 + .42 * (i >> 2), n: 6, unten: false }); }); kreis(28.6, 79.4, 1);
}
const wiesenrand = (B, R) => { for (let i = 0; i < 4; i++) falter(R, -8 + i * 7, H + 1.6 + .3 * (i % 2), 104 + 2 * (i % 3), 1.4, LAMP[i], i * 1.7); };
const bodenDorf = { feld: [-34, 66, 74, 58], mal: (G) => {
  G.pflaster(0, 98, 7.6).pflaster(0, 83.5, 2.2, 9.5, 0).pflaster(-13, 90.6, 9.6, 1.5, -.49).pflaster(14, 91, 9.6, 1.5, .46).pflaster(10.6, 104.8, 7, 1.5, -.57).pflaster(-11.5, 105.7, 8, 1.5, .59).pflaster(-13, 98.6, 3.4, 1.6, 0).pflaster(18, 110.5, 3.6).pflaster(-20, 104.6, 2.6, 1.4, 0).pflaster(20.4, 98.6, 3, 1.4, -.3);
  for (const [o, b, t, h] of [[O.gast, 3.4, 2.2, 4], [O.haus1, 2.4, 2, 3.4]]) G.schatten(o[0], o[1], b, t, o[2], h); for (const o of [O.topf1, O.topf2, O.topf3, O.kanne]) G.schatten(o[0], o[1], 2.5, 2.5, 0, 3); for (const s of [-1, 1]) G.schatten(s * 3.35, 78, 1.6, 2.4, 0, 4); G.schatten(0, 98, 2.8, 2.8, 0, 1.4, .7).schatten(31.6, 87.6, 1.5, .8, -.2, 2).schatten(28.6, 79.4, .9).schatten(18, 113.4, 1.6, 1.6, 0, 1.6, .7);
  for (const [x, z] of LATERNEN) G.licht(x + .5, z + .3, 2.8); G.licht(-13, 98, 3, .8).licht(0, 82, 3, .7).licht(0, 98, 4.4, .6); } };

// ---------- Schmuck, der mit den Quests dazukommt ----------
const fremdlicht = (R) => R.regt(1.5, H + .95, 99, [1, 0, .4], { pendel: .12, hub: .07 }, (R) => { for (let k = 0; k < 7; k++) R.kugel(.24, "#8b6cf0", { x: 1.5 + cos(k * .9) * .28, y: H + .95, z: 99 + sin(k * .9) * .28, ry: -k * .9, rz: .5, sy: .35, sz: .6, n: 6, glut: .3, unten: false }); R.kugel(.2, "#7fffe0", { x: 1.5, y: H + 1.18, z: 99, n: 8, art: 7, glut: 1.4, unten: false }); });
function lampionfest(R) {
  const P = MASTEN.map(([x, z]) => [x, H + 3.9, z]), ord = [1, 3, 6, 4, 5, 2, 0]; for (let i = 1; i < ord.length; i++) lampions(R, P[ord[i - 1]], P[ord[i]], 6, .75, LAMP); lampions(R, P[1], [-3.2, H + 5.2, 80.6], 4, .5, LAMP); lampions(R, P[0], [3.2, H + 5.2, 80.6], 4, .5, LAMP);
  for (const [o, r, y, d] of [[O.topf1, 2.7, 2.5, 1.5], [O.topf2, 2.7, 2.5, 1.5], [O.topf3, 2.7, 2.5, 1.5], [O.kanne, 2.75, 2.75, 1.45], [O.gast, 2.7, 2.6, 1.6], [O.haus1, 2.3, 2.5, 1.3]]) for (const s of [-1, 1]) lampion(R, o[0] + cos(o[2]) * s * d + sin(o[2]) * r * .86, H + y, o[1] - sin(o[2]) * s * d + cos(o[2]) * r * .86 + .25, LAMP[(s + 1 + (o[0] | 0) + 50) % 5], .7, o[0] + s);
}
function etikettenwand(R) { R.hin(-20, H, 95.4, .15, 1, (R) => { for (const s of [-1, 1]) R.box(.15, 2.8, .15, HOLZ2, { x: s * 1.5, art: 1 }); R.box(2.95, 1.9, .1, "#c98a52", { y: .7, art: 1 }); dach(R, 2.8, .4, .3, 2.65, "#3fb8a8", { f2: "#a8f0d8" }); const F = ["#fffaf0", "#fff0b8", "#ffd9e0", "#d8f4ff"]; for (let i = 0; i < 15; i++) { const x = -1.18 + .59 * (i % 5), y = 2.2 - .58 * ((i / 5) | 0); R.box(.44, .3, .03, F[(i * 3) % 4], { x, y: y - .1, z: .07, rz: .09 * ((i % 3) - 1), unten: false }).box(.3, .03, .01, "#7a4a6a", { x, y: y + .08, z: .095, unten: false }).box(.22, .03, .01, "#7a4a6a", { x, y, z: .095, unten: false }).kugel(.07, LAMP[i % 5], { x: x + .22, y: y + .22, z: .12, n: 5, art: 7, glut: 1.2, unten: false }); } }); }
function langtisch(R) { R.hin(LANG[0], hoehe(LANG[0], LANG[1]), LANG[1], LANG[2], 1, (R) => { R.box(6.4, .1, 1.1, "#d99a5c", { y: .78, art: 1, unten: false }).box(6.5, .04, .62, "#ff7f6a", { y: .87, art: 5, unten: false }); for (const x of [-2.7, 0, 2.7]) R.box(.14, .78, .9, HOLZ2, { x, art: 1 }); for (const z of [-1, 1]) { R.box(6, .08, .34, "#c98a52", { y: .42, z: z * .95, art: 1, unten: false }); for (const x of [-2.4, 2.4]) R.box(.1, .42, .3, HOLZ2, { x, z: z * .95, art: 1 }); } for (let i = 0; i < 3; i++) R.dreh([[0, 0], [.22, .02], [.3, .16], [.3, .34], [.34, .36], [.26, .34], [0, .3]], [KUPFER, "#4aa8ee", "#ffc436"][i], { x: -2 + i * 2, y: .9, n: 12, unten: false }).rad(.26, .26, .03, ["#ff9a3a", MARM, "#c85aa0"][i], { x: -2 + i * 2, y: 1.2, n: 10, unten: false }); for (let i = 0; i < 8; i++) R.rad(.15, .2, .05, "#fff7e6", { x: -2.7 + (i >> 1) * 1.8, y: .9, z: i % 2 ? .36 : -.36, n: 9, unten: false }); }); }
// Tafel für das große Auftischen (76): Hufeisen durch die sechs Gedeckplätze, Platte .85 m
function tafel(R) {
  R.hin(0, H, 0, 0, 1, (R) => { for (let i = 1; i < HUF.length; i++) { const [x, z, l, w] = mitte([...HUF[i - 1], ...HUF[i]]); R.box(l * 2 + .5, .1, 1.1, "#d99a5c", { x, y: .74 - .004 * i, z, ry: w, art: 1, unten: false }).box(l * 2 + .52, .035, 1.16, i % 2 ? "#fff3dc" : "#ffe0c8", { x, y: .815 - .004 * i, z, ry: w, art: 5, unten: false }); R.hin(x, 0, z, w, 1, (R) => { for (const s of [-1, 1]) { R.flaeche((u, v) => [(u - .5) * 2 * (l + .2), .83 - v * (.28 + .07 * cos(u * l * 9)), s * (.585 + .03 * v)], Math.round(l * 7), 1, "#ff7f8a", { f2: "#ffd0b0", art: 5, unten: false }); R.box(.12, .76, .7, HOLZ2, { x: s * l * .75, art: 1 }); } }); }
    for (const [x, z, k] of [[-6, 98.6, 0], [6, 98.6, 1], [0, 93, 2], [-4.5, 94.5, 3], [4.5, 94.5, 4]]) R.hin(x, .84, z, k, 1, (R) => { if (k === 2) R.dreh([[.42, 0], [.42, .28], [0, .28]], "#fff0d8", { n: 14, unten: false }).dreh([[.3, .28], [.3, .52], [0, .52]], "#ff9ab0", { n: 14, unten: false }).dreh([[.18, .52], [.18, .72], [0, .72]], "#fff0d8", { n: 12, unten: false }).kugel(.09, "#e8402e", { y: .78, n: 6, unten: false }); else R.dreh([[0, 0], [.2, .02], [.27, .14], [.27, .3], [.31, .32], [0, .28]], BUNT[k], { n: 12, unten: false }).kugel(.22, ["#ffb43c", MARM, "", "#8fcf4a", "#ff914d"][k], { y: .27, sy: .4, n: 8, unten: false }); });
    for (const [x, z] of [[-6, 97.4], [6, 97.4], [-1.5, 93], [1.5, 93], [-6, 100], [6, 100]]) R.rad(.05, .05, .2, "#fff7e6", { x, y: .84, z, n: 6, unten: false }).kugel(.06, "#ffd36a", { x, y: 1.1, z, sy: 1.7, n: 5, art: 7, glut: 1.5, unten: false });
    R.rad(.62, .62, .09, "#d99a5c", { y: .76, z: 90.5, n: 16, art: 1, unten: false }).rad(.3, .14, .76, HOLZ2, { z: 90.5, n: 8, art: 1 }); });
  for (const s of [-1, 1]) { wimpelkette(R, [s * 4.6, H + 6, 80.8], [s * 10.2, H + 3.95, 98.6], 14, .9); wimpelkette(R, [s * 3, H + 5.4, 80.6], [s * 4.9, H + 3.95, 106.9], 18, 1.1, .9); }
}

// ---------- Kochtopfbrücke: ein liegender Kupfertopf, der Bach läuft hindurch ----------
const BR = { x: -38, z: 69, l: 4, t: 1.7, h: 1.25 }, bogen = (q) => BR.h * max(0, 1 - q * q), brY = () => (hoehe(BR.x - BR.l, BR.z) + hoehe(BR.x + BR.l, BR.z)) / 2;
function bruecke(B) {
  B.hin(BR.x, brY(), BR.z, 0, 1, (B) => {
    const L = BR.l + .1; B.flaeche((u, v) => { const q = u * 2 - 1; return [q * L, bogen(q) - .1, (v - .5) * 2 * BR.t]; }, 18, 1, KUPFER2, { f2: KUPFER, unten: false }); // Topfwand
    for (let i = 0; i < 17; i++) { const q = (i + .5) / 8.5 - 1; B.box(.47, .08, BR.t * 1.72, ["#c98a52", "#d99a5c", "#b87a46"][i % 3], { x: q * L, y: bogen(q) - .06, rz: Math.atan(-2 * BR.h * q / L), art: 1, rund: .02, unten: false }); }
    for (const s of [-1, 1]) { const z = s * BR.t; // Stirnseiten mit Öffnung, Rand und Griff als Geländer
      B.flaeche((u, v) => { const q = u * 2 - 1, x = q * L, o = abs(x) < 1.35 ? Math.sqrt(1.35 ** 2 - x * x) * .62 : -1.2, a = bogen(q) - .06; return [x, o + (a - o) * v, z]; }, 40, 1, "#c8622e", { f2: KUPFER2, unten: false });
      B.rohr(Array.from({ length: 11 }, (_, i) => { const q = i / 5 - 1; return [q * L, bogen(q), z]; }), .13, "#ffd09a", { l: 20, n: 6, unten: false }).rohr([[-1.4, -.9, z], ...Array.from({ length: 9 }, (_, i) => { const w = PI * (1 - i / 8); return [cos(w) * 1.4, sin(w) * .88 - .05, z + s * .04]; }), [1.4, -.9, z]], .1, GRIFF, { l: 18, n: 6, unten: false });
      B.rohr([[-2.7, bogen(.67) - .1, z], [-2.5, 1.35, z + s * .05], [-1.2, 2.12, z + s * .1], [1.2, 2.12, z + s * .1], [2.5, 1.35, z + s * .05], [2.7, bogen(.67) - .1, z]], .12, GRIFF, { l: 18, n: 7, unten: false }); for (const x of [-2.7, 2.7, -1.6, 1.6]) B.kugel(.14, "#ffe0a8", { x, y: bogen(x / L) - .12, z: z + s * .1, n: 6, unten: false }); }
    // Der Deckel lehnt daneben
    B.kipp(4.8, .95, -2.7, -.32, -.35, 0, (B) => { B.dreh([[1.5, -.12], [1.42, .1], [.8, .42], [.2, .52], [0, .52]], "#3fb8a8", { rx: PI / 2, f2: "#a8f0d8", n: 18, unten: false }).kugel(.24, "#ffd36a", { z: .66, n: 8, unten: false }); });
  });
  for (const s of [-1, 1]) eck(BR.x, BR.z + s * (BR.t + .02), 2.7, .14); kreis(-33.2, 66.3, 1.1); licht(B, -33.2, 72.6); licht(B, -43.2, 66);
  const q = zufall(12); for (const [x, z, s] of [[-41, 73, .5], [-34.6, 74.4, .42], [-40.4, 77, .38], [-33.6, 79, .5], [-41, 63.6, .5], [-34.9, 62.8, .4], [-41, 58.6, .45], [-35, 56.6, .36]]) { B.stein(x, hoehe(x, z) + .08, z, s, ["#ffc9a0", "#e8a890", "#f0d0a8"][(q() * 3) | 0], x); if (s > .44) blumen(B, x + .6, hoehe(x + .6, z), z + .3, .35, 6, BUNT, z | 0); }
}

// ---------- Obstgarten ----------
const BAEUME = [[44.7, 70.2, 1, 0], [52, 86.4, 1.1, 1], [60, 64.4, .95, 2], [64, 82.4, 1.15, 0], [40, 80.4, .95, 1], [72, 78.4, 1, 2], [56, 94.4, 1.05, 0], [44, 98.4, 1, 2], [66, 102.4, 1.1, 1], [50, 58.4, 1, 0]];
const LAUBF = [["#e8762a", "#ffd04a"], ["#d8402e", "#ff9a4a"], ["#f0a028", "#ffe67a"]];
function apfelbaum(B, x, z, s, k) { B.am(x, z, x * 2.1, s, (B) => {
  B.rohr([[0, -.3, 0], [.08, .9, .05], [-.05, 1.7, 0], [.1, 2.5, 0]], .2, "#8a5a44", { l: 7, n: 7, art: 1 }).rohr([[0, 1.4, 0], [.6, 2, .2], [1, 2.6, .3]], .1, "#8a5a44", { l: 4, n: 5, art: 1 }).rohr([[0, 1.5, 0], [-.6, 2.1, -.1], [-1, 2.6, -.1]], .1, "#8a5a44", { l: 4, n: 5, art: 1 }); const [f, f2] = LAUBF[k];
  for (const [X, Y, Z, r] of [[0, 3.4, 0, 1.15], [1.05, 2.95, .3, .85], [-1.05, 2.95, -.05, .9], [.2, 2.9, .85, .8], [-.1, 2.95, -.9, .8]]) B.kugel(r, f, { f2, x: X, y: Y, z: Z, sy: .85, n: 9, art: 6, unten: false, wind: .12 });
  for (let i = 0; i < 9; i++) { const w = i * 2.4, r = 1.1 + .5 * ((i * .37) % 1); B.kugel(.14, i % 3 ? "#ff3a2e" : "#ffd23c", { x: cos(w) * r, y: 2.45 + .75 * ((i * .61) % 1), z: sin(w) * r * .8 + .35, n: 6, unten: false, wind: .12 }); } }); kreis(x, z, .34 * s); }
const ALT = [71.8, 64.2];
function altbaum(B, R) { const [x, z] = ALT, K = "#93604a"; B.am(x, z, 0, 1, (B) => { // der alte Baum mit Gesicht, sein Ast hält den letzten roten Apfel über 70, 66.6
  B.rohr([[.1, -.5, 0], [0, 1, .05], [-.25, 2.2, 0], [.15, 3.6, -.1], [.5, 4.8, 0]], .72, K, { l: 12, n: 10, art: 1 }); for (let i = 0; i < 6; i++) { const w = i * 1.05; B.rohr([[cos(w) * .4, .7, sin(w) * .4], [cos(w) * 1, .15, sin(w) * 1], [cos(w + .3) * 1.7, -.2, sin(w + .3) * 1.7]], .2, K, { l: 5, n: 5, art: 1 }); }
  B.rohr([[-.2, 2.6, .2], [-.9, 3.1, 1], [-1.5, 2.8, 1.9], [-1.8, 2.2, 2.4]], .15, K, { l: 9, n: 6, art: 1, unten: false }).rohr([[.1, 3, 0], [1.6, 3.8, .4], [2.6, 4.6, .3]], .24, K, { l: 6, n: 6, art: 1, unten: false }).rohr([[.1, 3.3, 0], [-1.4, 4.2, -.4], [-2.3, 5, -.5]], .22, K, { l: 6, n: 6, art: 1, unten: false });
  for (const s of [-1, 1]) B.kugel(.17, "#fff7e0", { x: -.12 + s * .28, y: 1.95, z: .68, sz: .5, n: 9, unten: false }).kugel(.09, "#4a2a3a", { x: -.12 + s * .28, y: 1.93, z: .77, sz: .5, n: 7, unten: false }).rohr([[-.12 + s * .45, 2.24, .62], [-.12 + s * .28, 2.32, .72], [-.12 + s * .12, 2.24, .74]], .05, "#6a3f34", { l: 4, n: 4, unten: false }); B.kugel(.15, "#a8704f", { x: -.1, y: 1.68, z: .78, sy: 1.2, n: 8, unten: false }).rohr([[-.42, 1.38, .72], [-.1, 1.24, .84], [.2, 1.4, .76]], .05, "#6a3040", { l: 6, n: 4, unten: false });
  for (const [X, Y, Z, r, k] of [[.4, 6, 0, 1.9, 0], [2.6, 5.2, .2, 1.5, 2], [-2.3, 5.5, -.4, 1.6, 1], [.8, 5.2, 1.2, 1.3, 2], [-.8, 5.4, -1.2, 1.4, 0], [1.4, 6.9, -.3, 1.2, 1], [-1.2, 6.8, .1, 1.2, 2]]) B.kugel(r, LAUBF[k][0], { f2: LAUBF[k][1], x: X, y: Y, z: Z, sy: .82, n: 11, art: 6, unten: false, wind: .08 });
  for (const s of [-1, 1]) B.rohr([[1.6 + s * .25, 0, 1.4], [1.1 + s * .2, 3.4, .3]], .05, "#ffc436", { l: 1, n: 5, art: 1 }); for (let i = 0; i < 8; i++) B.rohr([[1.3 - i * .055, .35 + i * .4, 1.29 - i * .13], [1.78 - i * .055, .35 + i * .4, 1.29 - i * .13]], .035, "#ffc436", { l: 1, n: 4, unten: false }); }); kreis(x, z, .95); kreis(x + 1.6, z + 1.4, .3);
  R.am(x, z, 0, 1, (R) => R.regt(2.3, 4.4, .3, [1, 0, 0], { pendel: .16 }, (R) => { for (const s of [-1, 1]) R.rohr([[2.3 + s * .35, 4.4, .3], [2.3 + s * .35, .75, .3]], .025, "#e2c88f", { l: 1, n: 3, unten: false }); R.box(.95, .07, .34, "#e8402e", { x: 2.3, y: .72, z: .3, art: 1, unten: false }); })); kreis(x + 2.3, z + .3, .5); }
function garten(B, R) { for (const b of BAEUME) apfelbaum(B, ...b); altbaum(B, R);
  for (const [x, z, f] of [[48.4, 77.4, 0], [61.4, 71.4, 1], [58.4, 87, 2]]) { B.am(x, z, f, 1, (B) => { for (const s of [-1, 1]) for (const k of [-1, 1]) B.rohr([[s * .4, 0, k * .55], [s * .16, 2.3, 0]], .05, HOLZ, { l: 1, n: 4, art: 1 }); for (let i = 0; i < 4; i++) B.box(.7 - i * .1, .06, .1, HOLZ2, { y: .4 + i * .45, z: .45 - i * .11, art: 1, unten: false }); }); kreis(x, z, .5); }
  for (const [x, z] of [[54, 79.6], [48.6, 91.6], [65.6, 95.4]]) { B.am(x, z, x, 1, (B) => { kiste(B, 0, 0, 0, .75, 0); kiste(B, .85, 0, .15, .6, .4); for (let i = 0; i < 5; i++) B.kugel(.15, ["#ff3a2e", "#ffc436"][i % 2], { x: -.22 + (i % 3) * .22, y: .82, z: -.12 + .24 * (i % 2), n: 6, unten: false }); }); kreis(x + .3, z, .75); }
  for (const [a, b] of [[36, 90.6], [38.4, 103.2]]) { windrad(B, R, a, b, 2.2, ["#e8402e", "#ffd04a"], a % 2 + 1); kreis(a, b, .15); } zaunzug(B, [[37, 107], [44, 110.4], [52, 112], [60, 111]]); }
const obstlichter = (R) => BAEUME.forEach(([x, z, s], i) => { const y = hoehe(x, z); for (const [a, b] of [[-1.1, .9], [1, 1.1]]) lampion(R, x + a * s, y + 2.55 * s, z + b * s, LAMP[(i + (a > 0 ? 2 : 0)) % 5], .75, i + a); korb(R, x + 1.3, hoehe(x + 1.3, z + .5), z + .5, [["#ff3a2e", "#ff7a5c"], ["#ffc436", "#ffe07a"], ["#8fcf4a", "#ff3a2e"]][i % 3], 1.05); });
const neuerApfel = (R) => { const y = hoehe(...ALT) + 1.75; R.regt(70, y + .55, 66.6, [0, .1, 1], { pendel: .14 }, (R) => R.kugel(.4, "#ff2f2a", { f2: "#ff7a4a", x: 70, y, z: 66.6, sy: .92, n: 11, art: 7, glut: .75, unten: false }).rohr([[70, y + .3, 66.6], [70.04, y + .55, 66.6]], .035, "#7a4a34", { l: 2, n: 4, unten: false }).kugel(.17, "#7fd04a", { x: 70.18, y: y + .46, z: 66.6, sy: .3, sx: 1.2, rz: .4, n: 6, unten: false })); };

// ---------- Mühlwehr ----------
const wehrfall = (N) => { const c = cos(-.52), s = -sin(-.52), y = hoehe(-54, 119); N.fall((u, v) => { const q = (u - .5) * 3, d = .16 + .5 * Math.sqrt(v); return [-54 + c * q - s * d, y + .8 + .06 * sin(v * PI) - .8 * v * v, 119 + s * q + c * d]; }, 8, 5, 1); };
function wehr(B, R) {
  B.am(-54, 119, -.52, 1, (B) => { for (let i = 0; i < 9; i++) B.box(.5, 1.15 + .06 * (i % 2) + (abs(i - 4) > 3 ? .35 : 0), .16, ["#b87a46", "#c98a52"][i % 2], { x: -2 + i * .5, y: -.35, art: 1, rund: .03 }); B.box(4.5, .16, .3, HOLZ2, { y: .28, z: -.12, art: 1 }); for (const s of [-1, 1]) B.box(.34, 2.2, .34, HOLZ2, { x: s * 2.3, y: -.4, art: 1 }).kugel(.2, "#ffd36a", { x: s * 2.3, y: 1.92, n: 7, unten: false }).stein(s * 2.9, .3, .3, .62, "#f0c0a0", s + 3).stein(s * 2.7, .2, 1.2, .45, "#e8a890", s + 5); }); eck(-54, 119, 1.6, .25, -.52);
  // Alte Mühle, blau und golden, mit Rad am Bach
  B.am(-43.6, 110.6, -.1, 1, (B) => { B.krumm((v) => { v.x += .03 * v.y; }, (B) => haus(B, { b: 4.8, t: 4, h: 3, dh: 2.8, stein: 1.1, wand: "#ffe2a8", dachf: "#3f7fd0", dach2: "#8fd0ff", laden: "#ff914d", tuerf: "#e8402e", streben: false })); fass(B, 2.9, 0, 1.6); }); eck(-43.6, 110.6, 2.5, 2.1, -.1); kreis(-40.7, 112.4, .5);
  const X = -47.4, y = hoehe(X, 110.9) + 1.25; B.rad(.12, .12, 1.7, HOLZ2, { x: -46.8, y, z: 110.9, rz: PI / 2, n: 6, mitte: 1, unten: false }); R.regt(X, y, 110.9, [1, 0, 0], { tempo: .55 }, (R) => { for (const s of [-.32, .32]) R.ring(1.65, .08, "#d99a5c", { x: X + s, y, z: 110.9, ry: PI / 2, n: 20, nr: 4, art: 1, unten: false }); for (let i = 0; i < 10; i++) { const w = i * PI / 5; R.box(.8, .08, .5, ["#ff914d", "#ffc436"][i % 2], { x: X, y: y + sin(w) * 1.62, z: 110.9 + cos(w) * 1.62, rx: -w, mitte: 1, art: 1, unten: false }).rohr([[X, y, 110.9], [X, y + sin(w) * 1.6, 110.9 + cos(w) * 1.6]], .05, HOLZ2, { l: 1, n: 4, unten: false }); } }); kreis(X, 110.9, 1.3);
  for (const [x, z, i] of [[-34, 116.6, 1], [-37, 138, 2], [-54, 136, 3]]) { B.am(x, z, i, 1, (B) => { for (let k = 0; k < 5; k++) B.kugel(.75 - .08 * k, LAUBF[k % 3][0], { f2: LAUBF[k % 3][1], x: cos(k * 1.3) * .5, y: .15 + .1 * k, z: sin(k * 1.3) * .5, sy: .6, n: 8, art: 6 }); B.rohr([[.9, 0, .3], [.5, 1.4, .1]], .05, HOLZ, { l: 1, n: 5 }).box(.7, .1, .1, "#e8402e", { x: .5, y: 1.4, z: .1, unten: false }); }); kreis(x, z, 1); }
  licht(B, -39, 114.4); for (const [x, z, f] of [[-40, 114.6, 1], [-58.8, 120, 2], [-54.6, 125.8, 3]]) blumen(B, x, hoehe(x, z), z, .5, 9, BUNT, f);
}
const bodenWehr = { feld: [-60, 106, 28, 34], mal: (G) => { G.acker(-46, 126, 6, 6, 0, .3).pflaster(-42.6, 114, 2.4, 1.2, 0); G.schatten(-43.6, 110.8, 2.4, 2, -.1, 3.4).schatten(-34, 116.6, .9).schatten(-37, 138, .9).licht(-38.5, 114.7, 2.8); } };
const papierlichter = (R, liste) => liste.forEach(([x, z], i) => { const y = bachSpiegel(x, z)[1] + .07; R.regt(x, y, z, [1, 0, .5], { pendel: .09, hub: .05, ph: i + x }, (R) => R.box(.62, .07, .62, HOLZ, { x, y: y - .05, z, unten: false }).rad(.2, .27, .5, LAMP[i % 5], { x, y, z, n: 4, art: 7, glut: 1.05, unten: false })); });

// ---------- Kürbisacker, die Mitte bleibt frei für Herrn Stroh ----------
const KUERBISSE = Array.from({ length: 26 }, (_, i) => { const w = i * .79 + .2 * sin(i * 3), r = 4.6 + 5 * ((i * .618) % 1); return [38 + cos(w) * r, 124 + sin(w) * r * .95, .75 + .7 * ((i * .37) % 1), i]; }).filter(([x, z]) => !(abs(x - 34) < 3.2 && z < 122));
function acker(B, R) {
  for (const [x, z, s, i] of KUERBISSE) kuerbis(B, x, hoehe(x, z) - .05, z, s, ["#ff8a2a", "#ffa63a", "#f06a24"][i % 3], ["#ffb84a", "#ffd86a", "#ff9a4a"][i % 3], i); for (let i = 0; i < 9; i++) { const w = i * .7 + .3; ranken(B, 38 + cos(w) * 5.4, 124 + sin(w) * 5.4, w + .5, 3.4, i + 1); }
  B.am(45, 112.8, -.3, 1, (B) => { kuerbis(B, 0, -.25, 0, 4.7, "#f0742a", "#ffb04a"); tuer(B, 0, 2.42, 0, "#4f9a3a"); for (const a of [-.72, .72]) rund(B, a, 2.44, 1.7, (B) => fenster(B, 0, 0, 0, 0, { b: .6, h: .65, laden: "#ffd36a" })); B.rad(.24, .2, 1.4, "#7a9f4a", { x: .95, y: 3.1, z: .2, rz: -.2, n: 8, unten: false }); }); kreis(45, 112.8, 2.6);
  zaunzug(B, [[50, 116], [52, 122], [51, 130], [46, 136], [38, 138]]);
  B.am(29.4, 116.8, .6, 1, (B) => { B.box(1.6, .45, 1, "#4aa8ee", { y: .35, art: 1 }).ring(.38, .07, HOLZ2, { y: .38, z: .56, n: 12 }).ring(.38, .07, HOLZ2, { y: .38, z: -.56, n: 12 }); for (const s of [-1, 1]) B.rohr([[-.7, .6, s * .4], [-1.7, .85, s * .4]], .05, HOLZ2, { l: 1, n: 5 }); kuerbis(B, -.2, .72, 0, .9); kuerbis(B, .45, .72, .1, .7, "#ffa63a", "#ffd86a"); }); kreis(29.4, 116.8, .95); licht(B, 34, 112.6); windrad(B, R, 48.6, 118, 2, ["#ff8a2a", "#fff0c0"], .6);
}
const bodenAcker = { feld: [24, 108, 32, 34], mal: (G) => { G.acker(38, 124, 10.4); G.schatten(45, 113.2, 2.5, 2.5, 0, 3).schatten(29.4, 116.8, .9); for (const [x, z, s] of KUERBISSE) G.schatten(x, z, .4 * s, .4 * s, 0, .6, .6); G.licht(34.5, 113, 2.8).licht(45, 116.2, 2.6, .8); } };
const kuerbislichter = (R) => { for (const [x, z, s, i] of KUERBISSE) { if (i % 2) continue; R.hin(x, hoehe(x, z) - .05, z, .3 * sin(i), s, (R) => { const G = { art: 7, glut: 1.35, unten: false }; for (const k of [-1, 1]) R.rad(.1, .1, .05, "#ffe46a", { x: k * .19, y: .54, z: .5, rx: PI / 2, n: 3, mitte: 1, ...G }); R.flaeche((u, v) => { const a = (u - .5) * 1.5; return [sin(a) * .55, .34 - .1 * cos(a) + (v - .5) * .12 * (1 + .6 * cos(u * 25)), cos(a) * .56 + .02]; }, 10, 1, "#ffd04a", G); }); } };

// ---------- Ballon nach Hause ----------
const KORB = 1.05, BP = { x: 18, z: 113.4 }, huell = (t) => { const w = t * PI * .93 + .12; return [max(.02, 3.7 * sin(w) ** .85 * (t < .3 ? .52 + 1.6 * t : 1)), 2.9 + 7.4 * (1 - cos(t * PI)) / 2]; };
function baueBallon(szene) {
  const m = dingMat(), K = new Werk(), F = new Werk(), gruppe = new T.Group(), BA = ["#ff6b6b", "#ffc93c", "#38b8b0", "#ff9ed0", "#7c6cf0", "#ffa04c", "#5fc46a", "#5fa8f0"]; gruppe.name = "ballon2"; m.uniforms.uBunt.value = 1;
  K.box(1.9, .12, 1.9, HOLZ2, { y: .1, art: 1 }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const f = i % 2 ? "#d99a5c" : "#c07f48", y = .2 + i * .17; K.box(2, .18, .14, f, { y, z: -.95, art: 5, rund: .07 }).box(.14, .18, 2, f, { x: s * .95, y, art: 5, rund: .07 }).box(.6, .18, .14, f, { x: s * .7, y, z: .95, art: 5, rund: .07 }); }
  for (const s of [-1, 1]) { K.box(.22, .16, 2.15, "#ff7a5c", { x: s * .97, y: KORB, art: 5, rund: .08 }).box(.7, .16, .22, "#ff7a5c", { x: s * .7, y: KORB, z: .97, art: 5, rund: .08 }); for (const z of [-1, 1]) K.rad(.045, .045, 1.75, "#ffd36a", { x: s * .9, y: KORB, z: z * .9, n: 5, unten: false }).box(.12, .52, .34, BUNT[s + z + 2], { x: s * 1.12, y: .42, z: z * .5, rund: .1, unten: false }).rad(.05, .05, .12, "#fff0d2", { x: s * 1.12, y: .92, z: z * .5, n: 6, unten: false }); } // dazu die vier Wärmflaschen
  K.box(2.15, .16, .22, "#ff7a5c", { y: KORB, z: -.97, art: 5, rund: .08 }).ring(.62, .05, "#ffd36a", { y: 2.76, rx: PI / 2, n: 14, unten: false }).rad(.2, .26, .34, "#8f9fd0", { y: 2.3, n: 9, unten: false }).box(.8, .16, .4, HOLZ, { z: 1.3, art: 1 }); for (let i = 0; i < 4; i++) K.rohr([[i % 2 ? .9 : -.9, 2.78, i > 1 ? .9 : -.9], [0, 2.42, 0]], .03, "#ffd36a", { l: 2, n: 4, unten: false });
  for (let i = 0; i < 16; i++) K.flaeche((u, v) => { const [r0, y] = huell(v), w = (i + u) * PI / 8, r = r0 * (1 + .035 * sin(u * PI)); return [cos(w) * r, y, sin(w) * r]; }, 2, 11, BA[i % 8], { art: 5, unten: false, glut: .16 }); for (let i = 0; i < 16; i++) { const w = i * PI / 8 + .196, [r, y] = huell(.36); K.kugel(.14, "#ffe27a", { x: cos(w) * r * 1.04, y: y - .1, z: sin(w) * r * 1.04, n: 5, art: 7, glut: 1, unten: false }); } for (let i = 0; i < 8; i++) { const w = i * PI / 4, [r, y] = huell(.06); K.rohr([[cos(w) * .62, 2.76, sin(w) * .62], [cos(w) * r, y, sin(w) * r]], .02, "#fff1d8", { l: 1, n: 3, unten: false }); }
  K.rad(.04, .04, 1.3, "#fff1d8", { y: 10.2, n: 4, unten: false }).flaeche((u, v) => [u * 1.5, 11.25 + (v - .5) * .7 * (1 - u), .15 * sin(u * 6)], 5, 1, "#ff5f7a", { art: 5, unten: false });
  F.dreh([[0, 0], [.17, .1], [.12, .42], [0, .85]], "#ff9a3c", { n: 8, art: 7, glut: 1.4, unten: false }); const flamme = F.netz(m); flamme.position.y = 2.6; gruppe.add(K.netz(m), flamme); szene.add(gruppe);
  const y0 = hoehe(BP.x, BP.z), zu = kreis(BP.x, BP.z, 1.35), B = { gruppe, sitz: new T.Vector3(), fliegt: null, uhr: 0,
    /** Heimfahrt ins Hagebuttental über den Bergkamm im Westen. Gibt die Dauer in Sekunden zurück, 0 bei anderen Zielen. */
    reise(nach, dauer = 8) { if (nach !== "hoehen" || B.fliegt) return 0; zu.an = false; B.fliegt = { t: 0, dauer }; return dauer; },
    update(dt, R) {
      B.uhr += dt; const h = R?.held; let t = 0; if (B.fliegt) { const f = B.fliegt; f.t += dt / f.dauer; if (f.t > 1.25) { B.fliegt = null; zu.an = true; } else { const q = min(1, f.t); t = q * q * (1.6 - .6 * q); } } // lädt die Seite nicht neu, steht er danach wieder da
      const x = BP.x - 120 * t, z = BP.z - 30 * t; gruppe.position.set(x, max(y0 + 46 * t ** .7, t ? hoehe(x, z) + 3 * min(1, t * 9) : y0), z); gruppe.rotation.set(.014 * sin(B.uhr * .63 + 1), 0, .018 * sin(B.uhr * .8));
      flamme.visible = !!B.fliegt || sin(B.uhr * .7) > .55; flamme.scale.set(1, .8 + .3 * sin(B.uhr * 23) * sin(B.uhr * 9), 1); B.sitz.set(x, gruppe.position.y + .22, z); gruppe.visible = !!B.fliegt || !h || hypot(BP.x - h.x, BP.z - h.z) < 120;
    } }; B.update(0); return B;
}
function ballonplatz(B) { for (let i = 0; i < 14; i++) { const w = i * 2 * PI / 14 + .2; if (sin(w) > .85) continue; const x = BP.x + cos(w) * 2.3, z = BP.z + sin(w) * 2.3; B.stein(x, hoehe(x, z) + .03, z, .27, i % 2 ? "#ff8a7a" : "#fff1d8", i + 1, .6); } B.am(22, 112, -.3, 1, (B) => { kiste(B, 0, 0, 0, .75, .2); kiste(B, .1, .75, 0, .5, .6); }); kreis(22, 112, .55); B.am(13.6, 113.6, .5, 1, (B) => bank(B, "#ff914d")); kreis(13.6, 113.6, .8); }
const BM = [[13.4, 118.4], [23, 116.6]], ballonschmuck = (R) => { BM.forEach(([x, z], i) => { const y = hoehe(x, z); R.rad(.06, .05, 3.5, "#fff1d8", { x, y: y - .1, z, n: 5 }); fahne(R, x, y + 3.1, z, BUNT[i], i, 1.2, .7); }); wimpelkette(R, [BM[0][0], hoehe(...BM[0]) + 3.3, BM[0][1]], [BM[1][0], hoehe(...BM[1]) + 3.3, BM[1][1]], 10, .5); };

export function baue(szene) {
  { const y = brY(), n = 20; for (let i = 0; i < n; i++) { const a = (i / n * 2 - 1) * BR.l, b = ((i + 1) / n * 2 - 1) * BR.l; STEGE.push(Object.assign([BR.x + a, BR.x + b, BR.z - BR.t, BR.z + BR.t, y + bogen((a + b) / 2 / BR.l) + .03], { dorf: true })); } } // Brückenbogen begehbar
  roden([[0, 98, 8], [0, 78, 5.2, 2.7, 0], [O.gast[0], O.gast[1], 3.7, 2.6, O.gast[2]], [O.haus1[0], O.haus1[1], 2.8, 2.3, O.haus1[2]], ...[O.topf1, O.topf2, O.topf3, O.kanne].map(([x, z]) => [x, z, 2.9]), [31.6, 87.5, 1.7, 1, -.2], [28.6, 79.4, 1.2], [BP.x, BP.z, 2.6], [BR.x, BR.z, 4.6, 1.8, 0], [-43.6, 110.6, 2.8, 2.4, -.1], [-54, 119, 2.6, .5, -.52], [45, 112.8, 2.8], [38, 124, 10], [...ALT, 1.4], [LANG[0], LANG[1], 3.4, 1.3, 0], [-20, 95.4, 1.6, .4, .15], ...BAEUME.map(([x, z]) => [x, z, .6])]);
  const Q = new Orte(szene, "ort-dorf2"), pl = Q.ort(0, 92, 7, platz, bodenDorf), we = Q.ort(-17, 94, 4, westen), os = Q.ort(19, 92, 5, osten), br = Q.ort(BR.x, 70, 6, bruecke), ga = Q.ort(57, 82, 14, garten), wh = Q.ort(-47, 120, 8, wehr, bodenWehr), ac = Q.ort(38, 122, 6, acker, bodenAcker), ba = Q.ort(18, 114, 4, ballonplatz); Q.ort(0, 104, 8, wiesenrand);
  const N = new Nass(), N2 = new Nass(); brunnenwasser(N, 0, H, 98); pl.g.add(N.netz()); wehrfall(N2); wh.g.add(N2.netz());
  Q.leben(pl, 41, fremdlicht); Q.leben(ba, 43, ballonschmuck); Q.leben(pl, 44, lampionfest); Q.leben(ga, 45, obstlichter); Q.leben(we, 46, etikettenwand); Q.leben(ga, 47, neuerApfel); Q.leben(ac, 48, kuerbislichter); Q.leben(pl, 49, langtisch);
  Q.leben(br, 50, (R) => papierlichter(R, [[-38, 58], [-38, 63], [-37.8, 73.4], [-37, 78], [-35.6, 84], [-35.4, 90], [-38, 97]])); Q.leben(wh, 50, (R) => papierlichter(R, [[-41, 103], [-45, 107], [-51.6, 114.8], [-56, 122.6], [-58.4, 127.6], [-60, 133], [-61, 138]]));
  const TR = new Regung(); tafel(TR); const tisch = TR.netz(); tisch.visible = false; pl.g.add(tisch); const deckt = (R) => ["an", "bereit", "fertig"].includes(R?.stand?.quests?.[76]?.z);
  const D = new Dunst(), o = (q, x, y, z) => [q[0] + cos(q[2]) * x + sin(q[2]) * z, H + y, q[1] - sin(q[2]) * x + cos(q[2]) * z], p = o(O.gast, 1.7, 6.9, 0);
  D.dampf(...p, 1.1, 7); for (let i = 0; i < 4; i++) D.dazu(4, p[0] - 1.1 + i * .75, p[1] - .75, p[2] + .9 + .3 * sin(i * 2), .12, MARM, { takt: 1.1, weg: 3.2 });
  D.dampf(...o(O.kanne, 3.8, 3.2, 0), .7, 5, { takt: 1.7 }).dampf(...o(O.haus1, 1.2, 5.4, -.7), .8, 5).dampf(...o(O.topf1, 0, 5.2, 0), .55, 3).dampf(...o(O.topf3, 0, 5.2, 0), .55, 3).dampf(0, H + 2.6, 98, .7, 4, { f: "#e8fbff", weg: .6 }).dampf(-42.2, hoehe(-43.6, 110.6) + 5.6, 109.8, .8, 4);
  for (const [x, z] of [...LATERNEN, [-33.2, 72.6], [-43.2, 66], [-39, 114.4], [34, 112.6]]) D.dazu(0, x + .5, hoehe(x, z) + 2.35, z, 1.4, "#ffb450"); D.dazu(0, 1.5, H + 1.2, 99, 1.8, "#7fffe0", { wann: 41 }).dazu(0, 0, H + 8.05, 80, 2, "#ffd080");
  for (let i = 0; i < 26; i++) D.dazu(2, 0, H + 1, 98, .15, ["#ffcf5a", "#7fffe0", "#ff9ab0"][i % 3], { wann: i < 8 ? 41 : 44, weg: 2.2 }); for (let i = 0; i < 40; i++) D.dazu(2, 0, H + 1.5, 94, .2, LAMP[i % 5], { wann: 76, takt: .8, weg: 9 }); for (let i = 0; i < 3; i++) D.dampf(-4 + i * 2, hoehe(-2, 111) + 1.2, 111.4, .5, 3, { wann: 49, weg: .5 });
  const q = zufall(31); for (let i = 0; i < 26; i++) { const w = q() * 6.283, r = 7 + q() * 17; D.dazu(3, cos(w) * r, H + .8 + 1.5 * q(), 98 + sin(w) * r, .15, i % 3 ? "#ffe07a" : "#ffb0c8", { wann: 44 + (i % 7), takt: .6 + q() }); }
  const dunst = D.netz(); Q.gruppe.add(dunst);
  const S = new Sperren(), E = (x, z, b, t, w) => hindernis({ x, z, b, t, w }), K = (x, z, r) => hindernis({ x, z, r }); S.dazu((R) => fertig(R, 43), BM.map(([x, z]) => K(x, z, .12))); S.dazu((R) => fertig(R, 46), [E(-20, 95.4, 1.6, .2, .15)]); S.dazu((R) => fertig(R, 49), [E(LANG[0], LANG[1], 3.2, 1.1, LANG[2])]); S.dazu(deckt, [...HUF.slice(1).map((p, i) => { const [x, z, l, w] = mitte([...HUF[i], ...p]); return E(x, z, l + .1, .55, w); }), K(0, 90.5, .6)]);
  const ballon = baueBallon(szene), SZ = szenisch({ "etiketten-flattern": 46, "tafel-leuchtet": 76, "funken-regnen": 76 }); // Schmuck erscheint schon in der Szene
  return { gruppe: Q.gruppe, ballon, x: 0, z: 98, r: 60, quelle: { x: 0, y: H + 2.6, z: 98 }, update(dt, R0, k) { const R = SZ.R(R0, dt); Q.update(dt, R); D.update(dt, R); S.update(R); ballon.update(dt, R, k); tisch.visible = deckt(R); }, deko(d) { Q.deko(d); dunst.geometry.instanceCount = d > .4 ? D.l.length : Math.round(D.l.length * .7); } };
}

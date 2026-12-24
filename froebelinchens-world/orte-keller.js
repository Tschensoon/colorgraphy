// Der Große Keller: Treppe, Tür in der Klippe, drei Räume und das oberste Regal, das man schon vom Dorf aus sieht.
import { grob } from "./netze.js";
import { T, bus } from "./kern.js";
import { hoehe, hindernis } from "./karte.js";
import { mat } from "./welt.js";
import { Bau, LICHT, roden, dingMat, bauMat, HOLZ, HOLZ2, kiste, fass } from "./bau.js";
import { Schein, klotz } from "./orte-wald.js";
import { kette } from "./orte-see.js";
import { Glaeser, GLASFARBEN, szenisch, aufstieg } from "./orte-glas.js";
import { RAEUME2, TORE2 } from "./werte2.js";
const { sin, cos, PI, max, min, hypot, abs, atan2, ceil, round } = Math, Y = 15, R = 13.3, Z2 = 2 * PI;
const GOLD = "#ffc44d", TON = "#ee9a72", CREME = "#fff0d8", ROT = "#f0485a", PETROL = "#2fb0a4", BUNT = ["#ff6f8f", "#ffc93c", "#38c8b8", "#9a7cff", "#ff9a5c", "#5ab8ff"];
const [A, BB, C] = RAEUME2.map((r) => [r.x, r.z]), TOR = [TORE2[0][1], TORE2[0][2]], KEGEL = RAEUME2[1].kegel, RX = -6, RZ = -177.2;   // RX, RZ: das Riesenregal
const stufe = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, ort = (c, a, r = R) => [c[0] + sin(a) * r, c[1] + cos(a) * r], wk = (c, p) => atan2(p[0] - c[0], p[1] - c[1]);

// Bau, dessen gekennzeichnete Teile sich auf eine Höhe ducken, wenn man drinnen steht
class Duck extends Bau {
  constructor(o) { super(o); this.a = []; }
  duck(h, fn) { while (this.a.length < this.p.length / 3) this.a.push(999); fn(this); while (this.a.length < this.p.length / 3) this.a.push(h); return this; }
  netz(m) { while (this.a.length < this.p.length / 3) this.a.push(999); const g = this.geo(); g.setAttribute("duckt", new T.Float32BufferAttribute(this.a, 1)); const n = new T.Mesh(g, m); n.renderOrder = 3; n.matrixAutoUpdate = false; return n; }
}
function duckMat() { const m = dingMat(); m.uniforms.uDuck = { value: 0 }; const v = m.vertexShader, i = v.lastIndexOf("void main(){"); m.vertexShader = v.slice(0, i) + "attribute float duckt;uniform float uDuck;void main(){vec3 PO=position;PO.y=mix(PO.y,min(PO.y,duckt),uDuck);" + v.slice(i + 12).replace(/\bposition\b/g, "PO"); m.fragmentShader = m.fragmentShader.replace("nebel(c,w),1.)", "mix(nebel(c,w),mix(c,uNebel,.34),.62*smoothstep(70.,170.,length(w-cameraPosition))),1.)"); return m; }

// Mauer aus warmem Ton mit Zuckergusskante; Hindernisse dicker als gemalt und überlappend, sonst rutscht die Wegsuche (2-m-Raster) hindurch
function mauer(B, pts, h, mitte) {
  const n = pts.length - 1, d = .42, N = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), Q = [[-1.25, 0], [-1.05, .5], [-1, 1], [1, 1], [1.05, .5], [1.25, 0]], K = [[-1.3, -.05], [-1.5, .14], [-.9, .36], [.9, .36], [1.5, .14], [1.3, -.05]];
  B.flaeche((u, v) => { const i = round(v * n), [a, b] = Q[round(u * 5)]; return [pts[i][0] + N[i][0] * a * d, Y + (b === 0 ? -.4 : h[i] * b), pts[i][1] + N[i][1] * a * d]; }, 5, n, "#e88f6c", { art: 2, f2: "#ffc79a", unten: false }).flaeche((u, v) => { const i = round(v * n), [a, b] = K[round(u * 5)]; return [pts[i][0] + N[i][0] * a * d, Y + h[i] + b, pts[i][1] + N[i][1] * a * d]; }, 5, n, CREME, { unten: false });
  for (let i = 0; i < n; i += 2) { const a = pts[i], b = pts[min(n, i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz), s = ((a[0] + b[0]) / 2 - mitte[0]) * -dz + ((a[1] + b[1]) / 2 - mitte[1]) * dx > 0 ? .8 : -.8, e0 = i > 0 ? 1.1 : .05, e1 = i + 2 < n ? 1.1 : .05, m = (e1 - e0) / 2; hindernis({ x: (a[0] + b[0]) / 2 - dz / l * s + dx / l * m, z: (a[1] + b[1]) / 2 + dx / l * s + dz / l * m, b: (l + e0 + e1) / 2, t: 1.36, w: atan2(-dz, dx) }); }
}
function boeden() {
  const p = [], d = [], ix = []; [A, BB, C].forEach(([x, z], k) => { const a = p.length / 3, n = 44; p.push(x, Y + .03, z); d.push(0, 0, k); for (let i = 0; i <= n; i++) { const w = i / n * Z2; p.push(x + sin(w) * 13.2, Y + .03, z + cos(w) * 13.2); d.push(sin(w) * 13.2, cos(w) * 13.2, k); if (i) ix.push(a, a + i, a + i + 1); } });
  for (const [[ax, az], [bx, bz]] of [[A, BB], [BB, C]]) { const l = hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, a = p.length / 3; for (const [s, q] of [[12.6, -2.2], [12.6, 2.2], [l - 12.6, 2.2], [l - 12.6, -2.2]]) { p.push(ax + ux * s - uz * q, Y + .025, az + uz * s + ux * q); d.push(s, q, 3); } ix.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("lage", new T.Float32BufferAttribute(d, 3)); g.setIndex(ix); g.computeBoundingSphere();
  const m = new T.Mesh(g, mat("attribute vec3 lage;varying vec3 w,l;void main(){w=position;l=lage;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}", LICHT + /* glsl */`varying vec3 w,l;
float hz(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*4375.5);}
// Raum 0: Tonfliesen mit Marmelade, 1: Schachbrett mit Stern, 2: Regalbretter mit Häkeldeckchen, 3: Durchgang
void main(){vec2 p=l.xy;float k=l.z,r=length(p),t=length(w-cameraPosition),nah=1.-smoothstep(14.,44.,t),an=atan(p.x,p.y);vec3 a;float gl=0.;vec2 ra=texture2D(uRausch,w.xz*.11).rg;
 if(k<.5){vec2 q=vec2(p.x+p.y,p.x-p.y)*.62,id=floor(q),f=abs(fract(q)-.5);float s=hz(id);a=mix(vec3(.98,.62,.42),vec3(1.,.76,.55),s);a=mix(a,vec3(1.,.93,.80),step(.5,mod(id.x+id.y,2.))*.75);float fu=smoothstep(.44,.48,max(f.x,f.y));a=mix(a,vec3(.72,.36,.30),fu*(.35+.45*nah));
  float ring=smoothstep(.16,.1,abs(r-9.6));a=mix(a,vec3(.20,.70,.64),ring);
  vec2 u=p-vec2(-8.2,-5.2),u2=p-vec2(5.2,-9.2);float ma=min(length(u*vec2(.8,1.1))-2.6,length(u2)-1.3)+(ra.r-.5)*2.6+.35*sin(atan(u.x,u.y)*5.);float in1=smoothstep(.06,-.06,ma);a=mix(a,mix(vec3(.93,.12,.30),vec3(1.,.32,.42),smoothstep(-.1,-1.4,ma)),in1);gl=in1*(.3+smoothstep(-.35,-.12,ma)*smoothstep(.02,-.1,ma));}
 else if(k<1.5||k>2.5){vec2 q=p*(k>2.5?.9:.62),id=floor(q),f=abs(fract(q)-.5);float c=mod(id.x+id.y,2.);a=mix(vec3(1.,.93,.80),vec3(.36,.76,.72),c);a*=.93+.12*hz(id);a=mix(a,vec3(.62,.42,.50),smoothstep(.46,.49,max(f.x,f.y))*.6*nah);
  if(k<2.){float st=r-3.6*(.72+.28*cos(an*8.));a=mix(a,vec3(1.,.72,.28),smoothstep(.06,-.06,st));a=mix(a,vec3(1.,.45,.56),smoothstep(.06,-.06,r-1.5));a=mix(a,vec3(1.,.45,.56),smoothstep(.2,.14,abs(r-10.6)));}}
 else{float b=1.25,id=floor(p.y/b),x=p.x+id*3.7,f=abs(fract(p.y/b)-.5);float ma=texture2D(uRausch,vec2(x*.05,p.y*.45+id*.3)).g;a=mix(vec3(.84,.50,.30),vec3(1.,.72,.46),ma*.7+.4*hz(vec2(id,2.)));a*=1.-.5*smoothstep(.465,.49,f)*(.4+.6*nah)-.35*smoothstep(.02,.01,abs(fract(x/6.5)-.5))*nah;
  float z=8.4+.5*abs(sin(an*12.)),in2=smoothstep(.05,-.05,r-z);float lo=0.;if(r<8.9){float ri=r/1.1,n=floor(ri)*8.+8.;vec2 q=vec2((fract(an/6.2832*n+.5*mod(floor(ri),2.))-.5)*6.2832*r/n,(fract(ri)-.5)*1.1);lo=smoothstep(.04,-.04,length(q)-.33)*(1.-smoothstep(.04,-.04,abs(abs(q.x)-abs(q.y))-.03)*step(length(q),.3))*step(1.1,r);}
  a=mix(a,mix(vec3(1.,.95,.88),vec3(1.,.62,.70),lo*.75),in2);a*=1.-.25*smoothstep(.35,.0,abs(r-z-.12))*step(z,r);}
 vec3 V=normalize(cameraPosition-w);a*=1.-.38*smoothstep(11.4,13.2,k>2.5?0.:r);vec3 c=malLicht(a*(.92+.16*ra.g),vec3(0.,1.,0.),V,1.,0.);
 c+=gl*vec3(1.,.8,.8)*(.12+.5*pow(max(dot(reflect(-V,normalize(vec3(ra.r-.5,2.2,ra.g-.5))),normalize(vec3(-.3,.7,-.6))),0.),14.));gl_FragColor=vec4(nebel(c,w),1.);}`)); m.renderOrder = 4; m.matrixAutoUpdate = false; return m;
}
// Großer Löffel, Stiel unten
const loeffel = (B, x, y, z, h, f, rz = 0) => B.hin(x, y, z, 0, 1, (B) => B.rad(.1, .07, h, f, { rz, n: 6, unten: false }).kugel(.36, f, { x: -sin(rz) * (h + .3), y: cos(rz) * (h + .3), sy: 1.35, sz: .4, rz, n: 9, unten: false }).kugel(.25, CREME, { x: -sin(rz) * (h + .3), y: cos(rz) * (h + .3), z: .08, sy: 1.35, sz: .35, rz, n: 8, unten: false }));

export function baue(szene, q = {}) {
  const gruppe = new T.Group(); gruppe.name = "keller"; szene.add(gruppe);
  roden([...[A, BB, C].map((r) => [r[0], r[1], 13.8]), [4, -139, 3], [6, -153.5, 3], [RX, RZ, 10, 3], [TOR[0], -116, 8], [-8, -83, 4]]);   // zuletzt: Tante Vorrat am Fuß der Treppe (Quest 75)
  const M = duckMat(), D = new Duck(), DG = new Glaeser(), DS = new Schein(), B = new Duck(), G = new Glaeser(), S = new Schein();   // D: immer zu sehen, B: nur aus der Nähe

  // ---------- Treppe und Fassade ----------
  for (let i = 0; i < 55; i++) { const z = -79.4 - i * .64; klotz(D, 5.4 + .3 * (i % 2), .5, .66, i % 2 ? "#ffd9b4" : "#ffc295", { x: TOR[0], y: max(hoehe(-14.4, z), hoehe(-13, z), hoehe(TOR[0], z), hoehe(-11, z), hoehe(-9.6, z)) - .39, z, art: 2, unten: false }); }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = -81 - i * 5.4, x = TOR[0] + s * 3.35, y = hoehe(x, z), f = GLASFARBEN[(i * 2 + (s > 0)) % 8]; D.rad(.36, .3, .7, TON, { x, y: y - .25, z, n: 8, art: 4 }).rad(.42, .4, .12, CREME, { x, y: y + .42, z, n: 8, unten: false }); DG.glas(x, y + .53, z, .78, f, { deckel: (i + (s > 0)) % 4 }); DS.hof(x, y + .9, z, 1.5, f, 0, i, .7); hindernis({ x, z, r: .4 }); }
  // Felsen links und rechts der Tür, entlang der Mauer des ersten Raums
  const aT = wk(A, TOR); D.duck(Y + 1, (D) => {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = aT + s * (.29 + i * .19), hh = [6.6, 7.4, 6.4, 5.2, 3.8, 2.4][i] + .4 * s, [x, z] = ort(A, a, 14.6 + .2 * i); D.hin(x, Y, z, a, 1, (D) => { D.flaeche((u, v) => { const w = (u - .5) * PI * 1.15, e = 1 - .34 * v ** 1.6, b = 1 + .07 * sin(w * 5 + i * 2) + .05 * sin(v * 9 + i); return [sin(w) * 1.95 * e * b, v * hh - .5, cos(w) * 1.35 * e * b - .3]; }, 12, 7, ["#e98a6c", "#f2a07a", "#dd7a72"][i % 3], { f2: "#ffcf9a", art: 2 }); D.kugel(1.5, "#5fbf5a", { y: hh - .55, z: -.3, sy: .42, sz: .8, art: 6, n: 8, unten: false }); for (let j = 0; j < 3; j++) D.kugel(.2, BUNT[(i + j * 2) % 6], { x: -.8 + j * .8, y: hh - .1 + .1 * j, z: .7, n: 6, unten: false }); }); }
    // Torbogen aus Tonsteinen, darüber Markise und Deckelschild
    D.hin(TOR[0], Y, TOR[1], 0, 1, (D) => {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) klotz(D, .95, .62, 1.25, i % 2 ? CREME : "#ff9f80", { x: s * 2.72, y: i * .6, z: .1, art: 2 });
      for (let i = 0; i < 11; i++) { const a = -PI / 2 + (i + .5) * PI / 11; klotz(D, .92, .86, 1.25, i % 2 ? CREME : "#ff9f80", { x: sin(a) * 2.72, y: 2.35 + cos(a) * 1.75, z: .1, rz: -a, mitte: 1, art: 2, unten: false }); }
      D.flaeche((u, v) => { const w = (u - .5) * PI, r = 2.25 + v * 5; return [sin(w) * r * .82, 2.35 + cos(w) * (1.32 + v * 3.9), -.5]; }, 14, 3, "#d9786a", { art: 2, unten: false });
      for (let i = 0; i < 12; i++) D.flaeche((u, v) => { const x = -3.9 + (i + u) * .65; return [x, 5.35 - v * 1 - .22 * (v > .95 ? abs(sin(u * PI)) : 0) - .012 * x * x, .45 + v * 1.75]; }, 4, 4, i % 2 ? CREME : ROT, { art: 5, unten: false });
      D.rad(1.25, 1.25, .3, GOLD, { y: 6.7, z: .75, rx: PI / 2, mitte: 1, n: 24, unten: false }).ring(1.12, .12, "#ffe08a", { y: 6.7, z: .92, n: 24, unten: false }).kugel(.42, ROT, { x: -.27, y: 6.86, z: .92, sz: .4, n: 10, art: 7, glut: .5, unten: false }).kugel(.42, ROT, { x: .27, y: 6.86, z: .92, sz: .4, n: 10, art: 7, glut: .5, unten: false }).box(.62, .62, .3, ROT, { y: 6.56, z: .92, rz: PI / 4, mitte: 1, art: 7, glut: .5, unten: false });
    }); });
  for (const s of [-1, 1]) { hindernis({ x: TOR[0] + s * 2.75, z: TOR[1], r: .8 }); const x = TOR[0] + s * 5.1, z = -115.9, f = s < 0 ? "#ff7fd0" : "#ffb52e"; DG.glas(x, Y, z, 2.3, f, { wunsch: s < 0 ? 1 : 0, deckel: s < 0 ? 1 : 3 }); DS.hof(x, Y + 1.1, z, 4, f, 0, s, .8).fleck(x, Y + .09, z + .5, 3.2, f); hindernis({ x, z, r: .88 }); }
  DS.hof(TOR[0], Y + 3, TOR[1] + 1.5, 7, "#ffc46a", 7, 0, .5).hof(TOR[0], Y + 3, TOR[1] + 1, 15, "#ff9a5a", 7, 2, .28);
  // Brunnen: ein Glas läuft über
  D.hin(-9.5, Y, -115.5, 0, 1, (B) => { B.dreh([[1, -.2], [.98, .4], [1.08, .5], [.94, .53], [.86, .4], [0, .36]], "#ffb48c", { n: 18, art: 4 }).rad(.9, .9, .03, "#5fe6ee", { y: .4, n: 16, art: 7, glut: .7, unten: false }).rad(.34, .3, .35, CREME, { y: .4, n: 9 }); for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; B.rohr([[sin(a) * .2, 1.72, cos(a) * .2], [sin(a) * .5, 1.7, cos(a) * .5], [sin(a) * .66, .42, cos(a) * .66]], .035, "#d4fbff", { n: 3, l: 6, art: 7, glut: .8, unten: false }); } }); DG.glas(-9.5, Y + .75, -115.5, 1.2, "#46d8ff", { wunsch: 9, deckel: 0 }); DS.hof(-9.5, Y + 1.2, -115.5, 1.8, "#7fe8ff"); hindernis({ x: -9.5, z: -115.5, r: 1.1 });

  // ---------- Kellerfenster in der Klippe ----------
  const FE = []; for (const [x, h, r] of [[-27, 9.6, 1], [-22, 6.2, 1.2], [-20.4, 11.4, .9], [-3.4, 11.2, 1], [1.5, 7, 1.25], [6.5, 11, 1.1], [11, 6.6, .95], [15.5, 10, 1.15]]) { let z = -84; while (z > -126 && hoehe(x, z) < h) z -= .25; if (z <= -126) continue; const nx = hoehe(x - .6, z) - hoehe(x + .6, z), nz = hoehe(x, z - .6) - hoehe(x, z + .6), ry = max(-.7, min(.7, atan2(nx, nz))); FE.push([x, h, z, r, ry]);
    D.hin(x, h + .2, z + .25, ry, 1, (D) => { D.rad(r + .25, r + .25, 1.2, CREME, { rx: PI / 2, mitte: 1, n: 14, art: 4, z: -.35, unten: false }).ring(r + .08, .13, GOLD, { z: .28, n: 14, nr: 4, unten: false }); for (let i = 0; i < 6; i++) D.flaeche((u, v) => { const a = (i + u) / 6 * Z2; return [sin(a) * r * v, cos(a) * r * v, .27]; }, 3, 1, BUNT[i], { art: 7, glut: .55, unten: false }); for (let i = 0; i < 3; i++) klotz(D, .08, r * 2, .08, GOLD, { rz: i * PI / 3, z: .3, mitte: 1, unten: false }); }); }

  // ---------- Das oberste Regal: sechzehn Meter hoch, unter offenem Himmel ----------
  const RB = 17, bretter = [2.7, 7.1, 11]; D.hin(RX, Y, RZ, 0, 1, (D) => {
    D.box(RB, 3.4, 3, "#d98a54", { y: -1, art: 1, rund: .1 }); for (let i = 0; i < 5; i++) { const x = (i - 2) * 3.25; D.box(2.9, 1.7, .2, "#eda56a", { x, y: .55, z: 1.5, art: 1, rund: .08, unten: false }).kugel(.24, GOLD, { x, y: 1.4, z: 1.75, n: 8, unten: false }); }
    klotz(D, RB - .4, 14, .3, "#a5505c", { y: .5, z: -1.3, unten: false, art: 1 }); for (const s of [-1, 1]) D.box(.75, 14.6, 2.8, "#c98052", { x: s * (RB / 2 - .2), art: 1, rund: .1 }).kugel(.62, GOLD, { x: s * (RB / 2 - .2), y: 15.1, n: 12, unten: false });
    for (const y of [...bretter, 14.4]) D.box(RB + (y > 14 ? .8 : 0), .42, 3.1, "#eda56a", { y: y - .42, z: .05, art: 1, rund: .08, unten: false });
    for (const y of bretter) D.flaeche((u, v) => { const x = (u - .5) * (RB - 1.2); return [x, y - .06 - v * (.5 + .32 * abs(sin(u * PI * 13))), 1.63]; }, 78, 1, CREME, { f2: "#ffd0dc", art: 5, unten: false });
    D.flaeche((u, v) => { const x = (u - .5) * RB; return [x, 14.3 + v * (.5 + 2.2 * cos(x / RB * PI) ** 2 + .3 * cos(x * 1.9)), .9]; }, 34, 1, "#eda56a", { art: 1, unten: false }).kugel(.7, ROT, { x: -.45, y: 15.9, z: 1, sz: .35, n: 10, art: 7, glut: .45, unten: false }).kugel(.7, ROT, { x: .45, y: 15.9, z: 1, sz: .35, n: 10, art: 7, glut: .45, unten: false }).box(1.04, 1.04, .45, ROT, { y: 15.38, z: 1, rz: PI / 4, mitte: 1, art: 7, glut: .45, unten: false });
    for (const s of [-.55, .55]) D.rohr([[5.4 + s, 0, 4.1], [5.4 + s, 7.6, 1.95]], .11, HOLZ, { l: 2, n: 6, unten: false }); for (let i = 1; i < 14; i++) D.rad(.06, .06, 1.1, HOLZ2, { x: 5.4, y: i * .54, z: 4.1 - i * .153, rz: PI / 2, mitte: 1, n: 5, unten: false });   // Leiter
  });
  // Das helle, leere Glas in der Mitte ist das aus dem Schlussbild
  bretter.forEach((y, j) => { const n = [5, 6, 6][j], s = [3.7, 3.2, 2.8][j]; for (let i = 0; i < n; i++) { const x = RX + (i - (n - 1) / 2) * (RB - 1.6) / n, ruf = j === 1 && i === 2, f = ruf ? "#bfeaff" : GLASFARBEN[(i * 3 + j * 2) % 8]; DG.glas(x, Y + y, RZ + .15, s * (ruf ? .95 : .92 + .08 * sin(i * 3 + j)), f, { wunsch: ruf ? 9 : (i * 3 + j * 5) % 8, deckel: ruf ? 0 : 1 + (i + j) % 3, seg: 14 }); DS.hof(x, Y + y + s * .42, RZ + 1.4, s * (ruf ? 1.4 : .95), ruf ? "#fff2c0" : f, 0, i + j, ruf ? 1 : .5); } });
  hindernis({ x: RX, z: RZ, b: RB / 2 + .4, t: 1.7 });

  // ---------- Mauern der drei Räume, innen Regalwände voller Gläser ----------
  const l1 = 2.45 / R, lt = 3.05 / R, aB = wk(A, BB), bA = wk(BB, A), bC = wk(BB, C), cB = wk(C, BB);
  const bogen = (c, von, bis, hN) => { if (bis < von) bis += Z2; const n = 2 * ceil((bis - von) * R / 2.4), P = [], h = []; for (let i = 0; i <= n; i++) { const a = von + (bis - von) * i / n; P.push(ort(c, a)); h.push(1.05 + (hN - 1.05) * stufe(.1, -.75, cos(a))); } mauer(B, P, h, c);
    if (hN < 3) return; let W = [], H = []; const zu = () => { if (W.length > 1) G.wand(W, Y + .05, H, { an: .9 }); W = []; H = []; }; for (let i = n; i >= 0; i--) { const a = von + (bis - von) * i / n; if (cos(a) > -.12) { zu(); continue; } W.push(ort(c, a, 12.55)); H.push(h[i] - .08); } zu(); };
  bogen(A, aT + lt, aB - l1, 3.9); bogen(A, aB + l1, aT - lt, 3.9); bogen(BB, bA + l1, bC - l1 + (bC < bA ? Z2 : 0), 4.8); bogen(BB, bC + l1, bA - l1, 4.8); bogen(C, cB + l1, cB - l1, 1.7);
  for (const [c, d, a, b, h] of [[A, BB, aB, bA, 2], [BB, C, bC, cB, 2.2]]) for (const k of [-1, 1]) { const p = ort(c, a + k * l1), e = ort(d, b - k * l1), sued = p[1] + e[1] > c[1] + d[1], m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2], H = sued ? 1.05 : h, f = GLASFARBEN[k > 0 ? 1 : 5]; mauer(B, [p, m, e], [H, H, H], [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]);
    const hp = sued ? 1 : 3; B.hin(m[0], Y, m[1], 0, 1, (B) => B.rad(.62, .55, .4, CREME, { n: 8, art: 4 }).rad(.44, .38, hp, "#ff9f80", { n: 8, art: 4, y: .3 }).rad(.6, .56, .2, CREME, { n: 10, y: hp + .25, unten: false })); G.glas(m[0], Y + hp + .44, m[1], 1.1, f, { schild: false }); S.hof(m[0], Y + hp + .95, m[1], 2.2, f); hindernis({ x: m[0], z: m[1], r: .58 }); }

  // ---------- Raum 1: Marmeladengang ----------
  const steh = (x, z, s, f, o = {}) => { G.glas(x, Y, z, s, f, { seg: s > 1.5 ? 14 : 10, ...o }); hindernis({ x, z, r: s * .39 }); S.hof(x, Y + s * .45, z, s * 1.7, f, 0, x, .8).fleck(x, Y + .09, z + .4, s * 1.5, f); };
  { const [x, z] = [-19.6, -139]; B.box(1.6, .5, 1.6, HOLZ, { x, y: Y, z, art: 1 }); G.glas(x - 1.3, Y + .95, z - .2, 2.9, ROT, { kipp: -1.12, wunsch: 9, deckel: 0, schild: false }); S.hof(x, Y + 1.5, z + .5, 3.6, "#ff5f7f", 0, 1, .7); hindernis({ x, z, r: 1.55 }); }
  steh(-5.2, -142.4, 1.6, "#ff8340", { wunsch: 3 }); steh(-7.2, -143, 1.1, "#9ad84a", { wunsch: 7 }); steh(-21.4, -128.6, 1.3, "#ff7fd0", { wunsch: 1 }); steh(.9, -128.2, 1.2, "#8a6bff", { wunsch: 2 });
  fass(B, -2.4, Y, -124.8, 1.1); hindernis({ x: -2.4, z: -124.8, r: .48 }); kiste(B, -20, Y, -125.4, .9, .5); kiste(B, -20, Y + .9, -125.4, .6, .9); hindernis({ x: -20, z: -125.4, r: .62 }); loeffel(B, -13, Y, -143.9, 3.4, GOLD, .12); loeffel(B, -10.6, Y, -144.2, 3, "#ff9f80", -.14);

  // ---------- Raum 2: Einmachhalle, vier Riesengläser als Schutzorte ----------
  KEGEL.forEach(([x, z], i) => { const f = ["#ff5f8f", "#46a8ff", "#ffb52e", "#35cdb8"][i], zz = z - 1.75; B.rad(1.25, 1.15, .22, CREME, { x, y: Y, z: zz, n: 18, art: 4 }).ring(1.17, .07, GOLD, { x, y: Y + .2, z: zz, rx: PI / 2, n: 20, nr: 4, unten: false }); G.glas(x, Y + .2, zz, 3, f, { wunsch: [1, 4, 0, 7][i], deckel: [1, 3, 2, 3][i], gruppe: i || 4, seg: 16 }); hindernis({ x, z: zz, r: 1.12 }); S.kegel(x, Y, z, 7, 2.3, "#ffe0a0", i, .7).fleck(x, Y + .1, z, 2.6, f, 4, i, .9).hof(x, Y + 1.5, zz + .3, 3.6, f, 0, i, .55); });
  // Kupferkessel an der Nordwand
  { const z = -157.2; B.hin(18, Y, z, 0, 1, (B) => { B.rad(1.7, 1.5, .5, TON, { n: 14, art: 4 }).dreh([[.4, .7], [1.4, .9], [1.75, 1.6], [1.6, 2.5], [1.72, 2.65], [1.5, 2.65], [1.35, 2.3], [0, 2.25]], "#ff9a5a", { n: 20, unten: false }).rad(1.38, 1.38, .05, "#ff4f78", { y: 2.32, n: 18, art: 7, glut: .7, unten: false }).ring(1.66, .08, GOLD, { y: 2.62, rx: PI / 2, n: 22, nr: 5, unten: false }); for (const s of [-1, 1]) B.ring(.4, .09, GOLD, { x: s * 1.75, y: 1.9, n: 12, unten: false }); for (let i = 0; i < 7; i++) B.kugel(.24, i % 2 ? "#ffd24a" : "#ff8a3a", { x: sin(i * .9) * .9, y: .62, z: cos(i * .9) * .9, sy: 1.7, n: 6, art: 7, glut: 1.1, unten: false }); }); loeffel(B, 18.5, Y + 2.1, z, 2, HOLZ, -.35); S.hof(18, Y + 2.8, z + .6, 3.4, "#ff6f8f").fleck(18, Y + .1, z + 2.4, 3, "#ffab5a"); hindernis({ x: 18, z, r: 1.8 }); }
  steh(28.6, -152.4, 1.4, "#ff8340", { wunsch: 5 }); steh(27.8, -138.2, 1.1, "#8a6bff", { wunsch: 6 }); steh(7.6, -152.6, 1.2, "#9ad84a", { wunsch: 3 });

  // ---------- Raum 3: am Fuß des Riesenregals ----------
  for (const [a, s, i, w] of [[PI - .62, 2.1, 5, 4], [PI + .55, 1.8, 0, 1], [PI + .8, 1.3, 1, 0], [PI - 1.2, 1.4, 7, 7], [-1.35, 1.5, 3, 2], [PI + 1.25, 1.2, 4, 5]]) { const p = ort(C, a, 11.7); steh(p[0], p[1], s, GLASFARBEN[i], { wunsch: w }); }
  for (const [a, f] of [[-.9, ROT], [-.35, GOLD], [.25, PETROL]]) { const [x, z] = ort(C, a, 11.9); B.rad(.8, .74, .42, f, { x, y: Y, z, n: 16 }).ring(.72, .07, CREME, { x, y: Y + .4, z, rx: PI / 2, n: 16, nr: 4, unten: false }); hindernis({ x, z, r: .8 }); }
  [A, BB, C].forEach(([x, z], k) => { for (let i = 0; i < 24; i++) { const a = i * 2.39996 + k, r = 12 * Math.sqrt((i + .5) / 24); S.hof(x + sin(a) * r, Y + .2, z + cos(a) * r, .1 + .05 * (i % 3), ["#ffe08a", "#ffb0d8", "#9affe0"][i % 3], 6, i * 1.13 + k); } });

  // ---------- Tore: Löffel mit Herz ----------
  const T1 = new Bau(); for (let i = -3; i < 4; i++) { const h = 2.3 + .4 * cos(i * .5); T1.rad(.09, .09, h, i % 2 ? CREME : GOLD, { x: i * .62, n: 6, unten: false }).kugel(.25, i % 2 ? CREME : GOLD, { x: i * .62, y: h + .2, sy: 1.35, sz: .4, n: 8, unten: false }); } for (const y of [.35, 2]) klotz(T1, 4.1, .18, .16, "#ff8f70", { y, unten: false }); T1.kugel(.4, ROT, { x: -.26, y: 1.45, z: .12, sz: .4, n: 9, art: 7, glut: .6, unten: false }).kugel(.4, ROT, { x: .26, y: 1.45, z: .12, sz: .4, n: 9, art: 7, glut: .6, unten: false }).box(.6, .6, .28, ROT, { y: 1.16, z: .12, rz: PI / 4, mitte: 1, art: 7, glut: .6, unten: false });
  const gg = T1.geo(), gitter = TORE2.slice(1).map(([id, x, z, w]) => { const m = new T.Mesh(gg, bauMat()); m.position.set(x, Y, z); m.rotation.y = w; m.renderOrder = 3; m.userData = { id, offen: 0, soll: 0 }; return m; });

  // ---------- Was nach den Quests 74, 75 und 76 dazukommt ----------
  const L = new Schein(); FE.forEach(([x, h, z, r, ry], i) => { const f = BUNT[i % 6], c = [sin(ry), cos(ry)]; L.hof(x + c[0], h + .3, z + c[1], r * 3.2, f, 0, i, .95).hof(x + c[0] * .8, h + .3, z + c[1] * .8, r * 1.3, "#ffe2a0", 0, i, .8); for (const k of [2.6, 4.6]) L.fleck(x + c[0] * k, hoehe(x + c[0] * k, z + c[1] * k) + .35, z + c[1] * k, r * 1.9, f, 4, 0, 1.1); });
  const LI = new Schein(); for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 4 + 30 * ((i * .618) % 1); LI.hof(-4 + sin(a) * r, Y + 6 + 46 * ((i * .381) % 1), -146 + cos(a) * r, .5 + .35 * (i % 3), GLASFARBEN[i % 8], 3, i * .37, 2.2); } const lichter = LI.netz(), hebe = lichter.material.uniforms.uHebe = { value: 0 }; lichter.material.vertexShader = lichter.material.vertexShader.replace("vec3 p=position;", "vec3 p=position+vec3(0.,uHebe,0.);").replace("void main(){", "uniform float uHebe;void main(){"); lichter.visible = false;
  const F = new Duck(), FS = new Schein(), mast = (p, h) => F.rad(.1, .08, h, HOLZ2, { x: p[0], y: Y, z: p[1], n: 6, unten: false }).kugel(.22, GOLD, { x: p[0], y: Y + h + .1, z: p[1], n: 8, unten: false });
  const schnur = (a, b, n, tief) => { kette(F, a, b, n, tief, BUNT, .17); for (let i = 1; i < n; i++) { const t = i / n; FS.hof(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - tief * 4 * t * (1 - t) - .17, a[2] + (b[2] - a[2]) * t, .9, BUNT[i % 6], 0, i, .8); } };
  for (const [c, u, v] of [[A, -2.3, -1.2], [A, 2.9, 2.35], [BB, 1.3, 2.4], [BB, 2.5, 3.6], [C, -1.2, -2.2], [C, 1.9, 2.6]]) { const a = ort(c, u), b = ort(c, v), h = 5.4; mast(a, h); mast(b, h); schnur([a[0], Y + h, a[1]], [b[0], Y + h, b[1]], 7, .8); for (let i = 1; i < 11; i++) { const t = i / 11, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, w = atan2(-(b[1] - a[1]), b[0] - a[0]); F.flaeche((p, q) => [x + (p - .5) * .5 * (1 - q) * cos(w), Y + h - .5 - 2 * t * (1 - t) - q * .65, z - (p - .5) * .5 * (1 - q) * sin(w)], 1, 1, BUNT[i % 6], { art: 5, glut: .15, unten: false }); } }
  for (const s of [-1, 1]) schnur([RX, Y + 17, RZ + 1.2], [RX + s * 22, Y + 4.8, RZ + 14], 10, 1.4); for (let i = 0; i < 24; i++) FS.hof(TOR[0] + 7 * sin(i * 2.4), Y + .4, TOR[1] + 5 + 4 * cos(i * 2.4), .18, GLASFARBEN[i % 8], 6, i * 1.3);

  // ---------- Szenen ----------
  const SZ = szenisch({ "alle-deckel-springen": 75, "funken-steigen": 75 }), QU = []; bretter.forEach((y, j) => { const n = [5, 6, 6][j]; for (let i = 0; i < n; i++) QU.push([RX + (i - (n - 1) / 2) * (RB - 1.6) / n, Y + y + [3.3, 2.9, 2.5][j], RZ + 1.9]); }); for (let i = 0; i < 10; i++) { const [x, z] = ort(C, PI - 1.35 + i * .3, 11.4); QU.push([x, Y + 1, z]); }
  const wunschflug = aufstieg(QU, 6, { gr: .5, hoch: 7, weit: 2.4, streu: 1.6 }), tisch = aufstieg([[0, hoehe(0, 90.5) + 1.7, 90.5]], 80, { gr: .24, hoch: 5.5, weit: 2.8, streu: 3 }), himmel = aufstieg(Array.from({ length: 40 }, (_, i) => { const a = i * 2.39996, d = 3 + 24 * ((i * .618) % 1); return [-2 + sin(a) * d, Y + 2, -146 + cos(a) * d]; }), 5, { gr: 1.15, hoch: 27, weit: 7, streu: 1.5 });
  const leer = new Glaeser().glas(-7, Y, -163, 1.1, "#bfeaff", { wunsch: 9, deckel: 0 }).netz(); leer.visible = false;
  const immer = new T.Group(), nah = new T.Group(), fest = new T.Group(), dg = DG.netz(), ds = DS.netz(), g = G.netz(), s = S.netz(), neu = L.netz(); dg.material.uniforms.uFern.value = .7; g.material.uniforms.uAn.value.set(1, 1, 1, 1);
  neu.visible = false; const huelle = D.netz(M), voll = huelle.geometry, fern = grob(voll, .4), dgVoll = dg.geometry, dgFern = grob(dgVoll, .3); immer.add(huelle, dg, ds, neu, lichter, wunschflug.m, tisch.m, himmel.m); nah.add(leer); fest.add(F.netz(M), FS.netz()); fest.visible = false; nah.add(B.netz(M), boeden(), g, s, ...gitter, fest); gruppe.add(immer, nah);
  const kegel = (nr, v) => { s.material.uniforms.uKegel.value.setComponent(nr, v); g.material.uniforms.uAn.value.setComponent(nr, .15 + .85 * min(1, v)); };   // die Riesengläser gehen mit ihrem Lichtkegel an und aus
  let hand = null, weit = 84, frisch = true, quests = null; const tore = (n) => { hand = n; gitter[0].userData.soll = n > 1 ? 1 : 0; gitter[1].userData.soll = n > 2 ? 1 : 0; };
  bus.hoere("szenenbild", ({ was }) => { if (was === "alle-deckel-springen") wunschflug.los(); if (was === "funken-steigen") { hebe.value = -60; himmel.los(); } if (was === "altes-glas-offen") tisch.los(); });
  // Bei „Licht aus“ brennen nur die Riesengläser, unter denen man sicher steht
  const licht = [1, 1, 1, 1], ziel = [1, 1, 1, 1], schutz = (dt, felder) => { ziel.fill(1); if (felder) for (const f of felder) if (f.sicher?.length && f.sicher[0].nr !== undefined && hypot(f.x - BB[0], f.z - BB[1]) < 6) { ziel.fill(0); for (const o of f.sicher) ziel[o.nr] = 1.25; } for (let i = 0; i < 4; i++) if (abs(licht[i] - ziel[i]) > .004) { licht[i] += (ziel[i] - licht[i]) * min(1, dt * 7); kegel(i, licht[i]); } };
  for (const n of ["quest", "speichern"]) bus.hoere(n, () => { frisch = true; });
  return { gruppe, x: 0, z: -146, r: 40, kegel, tore, deko(d) { weit = 62 + 22 * d; },
    update(dt, Rg, k) {
      const x = k.position.x, z = k.position.z, weg = hypot(x, z + 146), da = weg < weit; nah.visible = da; huelle.geometry = weg > 125 ? fern : voll; dg.geometry = weg > 125 ? dgFern : dgVoll; const b = SZ.bild, w = b.was, RV = SZ.R(Rg, dt); ds.visible = weg < 175 || w === "kellertuer-leuchtet"; lichter.visible = RV?.stand?.quests?.[75]?.z === "fertig" && w !== "alle-deckel-springen"; hebe.value += -hebe.value * min(1, dt * .9); wunschflug.takt(dt); tisch.takt(dt); himmel.takt(dt);
      ds.material.uniforms.uStark.value = w === "kellertuer-leuchtet" ? 1.5 + 4 * sin(min(1, b.t / 3) * PI) : w === "alle-deckel-springen" ? 1.8 : 1; dg.material.uniforms.uSprung.value = w === "alle-deckel-springen" ? b.t : -1; dg.material.uniforms.uBlitz.value = w === "keller-klirrt" ? .16 * abs(sin(b.t * 23)) : 0; leer.visible = w === "leeres-glas"; leer.material.uniforms.uSprung.value = b.t % 2.6;
      if (Rg?.quests?.status && (frisch || quests !== Rg.quests)) { frisch = false; quests = Rg.quests; const f = (n) => quests.status(n) === "fertig"; neu.visible = f(74); fest.visible = f(76); }
      // Fassade und Bogen ducken sich, sobald die Figur drinnen steht
      const u = M.uniforms.uDuck, soll = z < -110.6 && z > -190 && abs(x) < 40 ? 1 : 0; u.value += (soll - u.value) * min(1, dt * 6); ds.material.uniforms.uDuck.value = u.value; if (!da) return; schutz(dt, Rg?.kampf?.felder);
      const TT = Rg?.instanz?.tore; if (TT && hand === null) for (const t of TT) for (const m of gitter) if (m.userData.id === t.id) m.userData.soll = t.offen;
      for (const m of gitter) { const e = m.userData; e.offen += (e.soll - e.offen) * min(1, dt * 5); m.position.y = Y - 3.2 * e.offen; m.visible = e.offen < .98; }
    } };
}

// Wundermühle: Tor, drei Räume mit Mosaikböden, Zahnräder, Mahlwerk und der Turm mit den bemalten Flügeln (nah und fern).
import { grob } from "./netze.js";
import { T, bus } from "./kern.js";
import { hoehe, hindernis } from "./karte.js";
import { mat } from "./welt.js";
import { Bau, Bodenbild, roden, HOLZ, HOLZ2, kiste, fass, dingMat, bauMat } from "./bau.js";
import { Schein, klotz, ast, lampion, lampenschnur, leuchtpilz, schale } from "./orte-wald.js";
const { sin, cos, PI, max, min, hypot, abs, atan2, ceil, round } = Math, Y = 15, R = 13.3;
export const RAEUME = [[62, -132], [90, -146], [66, -161]], TOR = [60, -119], KEGEL = [[84.5, -141.5], [95.5, -141.5], [84.5, -150.5], [95.5, -150.5]];
const TX = 69, TZ = -182, NABE = [TX, 31, -176.3];
const GOLD = "#ffc44d", LILA = "#8a5fd6", MAUER = "#c9a2ea", GLAS = ["#ff5f9e", "#ffc93c", "#35d6c0", "#7c6bff", "#ff8a3c", "#4fb4ff"], SACK = ["#ffb35c", "#ff7fa8", "#7fd8c8", "#b79aff"];

// Bau mit beweglichen Teilen: je Ecke (a, b, Tempo, Art); Art 0 dreht um (x, y), 1 um (x, z), 2 duckt sich auf Höhe b
class Dreh extends Bau {
  constructor(o) { super(o); this.a = []; }
  voll(w) { while (this.a.length < this.p.length / 3 * 4) this.a.push(...w); }
  teil(a, b, tempo, art, fn) { this.voll([0, 0, 0, 0]); fn(this); this.voll([a, b, tempo, art]); return this; }
  netz(m) { this.voll([0, 0, 0, 0]); const g = this.geo(); g.setAttribute("achse", new T.Float32BufferAttribute(this.a, 4)); const n = new T.Mesh(g, m); n.renderOrder = 3; n.matrixAutoUpdate = false; g.boundingSphere.radius += 6; return n; }
}
function drehMat() {                                                             // Baumaterial plus Drehung; ferne Mühle bleibt im Dunst erkennbar
  const m = dingMat(); m.uniforms.uDreh = { value: 0 }; m.uniforms.uDuck = { value: 0 };
  const v = m.vertexShader, i = v.lastIndexOf("void main(){"); m.vertexShader = v.slice(0, i) + "attribute vec4 achse;uniform float uDreh,uDuck;" + "void main(){vec3 PO=position,NO=normal;if(achse.w>1.5)PO.y=mix(PO.y,min(PO.y,achse.y),uDuck);else if(achse.z!=0.){float dw=uDreh*achse.z,dc=cos(dw),ds=sin(dw);mat2 dm=mat2(dc,ds,-ds,dc);if(achse.w<.5){PO.xy=achse.xy+dm*(PO.xy-achse.xy);NO.xy=dm*NO.xy;}else{PO.xz=achse.xy+dm*(PO.xz-achse.xy);NO.xz=dm*NO.xz;}}" + v.slice(i + 12).replace(/\bposition\b/g, "PO").replace(/\bnormal\b/g, "NO");
  m.fragmentShader = m.fragmentShader.replace("nebel(c,w),1.)", "mix(nebel(c,w),mix(c,uNebel,.34),.62*smoothstep(70.,170.,length(w-cameraPosition))),1.)"); return m;
}
// Mauer zwischen zwei Winkeln eines Raums; Winkel 0 = Süden (+z), steigend nach Osten
const ort = (c, a, r = R) => [c[0] + sin(a) * r, c[1] + cos(a) * r];
function mauer(B, pts, h, mitte, dicke = .42) {                                  // pts: [x, z][], h: Höhe je Punkt, mitte: Punkt auf der Innenseite
  const n = pts.length - 1, N = pts.map((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const Q = [[-1.25, 0], [-1.05, .5], [-1, 1], [1, 1], [1.05, .5], [1.25, 0]], K = [[-1.3, 0], [-1.45, .16], [-.9, .34], [.9, .34], [1.45, .16], [1.3, 0]];
  B.hin(0, Y, 0, 0, 1, (B) => {
    B.flaeche((u, v) => { const i = round(v * n), [a, b] = Q[round(u * 5)]; return [pts[i][0] + N[i][0] * a * dicke, b === 0 ? -.4 : h[i] * b, pts[i][1] + N[i][1] * a * dicke]; }, 5, n, MAUER, { art: 4, f2: "#e8b9dc" });
    B.flaeche((u, v) => { const i = round(v * n), [a, b] = K[round(u * 5)]; return [pts[i][0] + N[i][0] * a * dicke, h[i] - .04 + b, pts[i][1] + N[i][1] * a * dicke]; }, 5, n, "#6a45b8", { f2: LILA, unten: false });
  });
  for (let i = 0; i < n; i += 2) { const a = pts[i], b = pts[min(n, i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, s = (x - mitte[0]) * -dz + (z - mitte[1]) * dx > 0 ? .8 : -.8;
    // nach außen dicker als gemalt, sonst rutscht die Wegsuche (2-m-Raster) durch die Mauer
    // und mit Überlappung, damit an den Stößen keine Lücke bleibt; an den Enden der Mauer nicht
    const e0 = i > 0 ? 1.1 : .05, e1 = i + 2 < n ? 1.1 : .05, m = (e1 - e0) / 2; hindernis({ x: x - dz / l * s + dx / l * m, z: z + dx / l * s + dz / l * m, b: (l + e0 + e1) / 2, t: 1.36, w: atan2(-dz, dx) }); }
}
function pfosten(B, S, x, z, h, licht = 1) { B.hin(x, Y, z, 0, 1, (B) => { B.rad(.62, .55, .4, "#e8b9dc", { n: 8, art: 4 }).rad(.44, .38, h, MAUER, { n: 8, art: 4, y: .3 }).rad(.6, .5, .26, GOLD, { n: 8, y: h + .2, unten: false }); if (licht) lampion(B, S, 0, h + 1.22, 0, 1.7); else B.kugel(.34, GOLD, { y: h + .72, n: 9, unten: false }); }); hindernis({ x, z, r: .58 }); }
// Rosettenfenster aus buntem Glas in einer Ebene mit Blick nach ry
function rosette(B, S, x, y, z, r, ry, k = 12, licht = 1) {
  B.hin(x, y, z, ry, 1, (B) => { for (let j = 0; j < 3; j++) for (let i = 0; i < k; i++) { const r0 = r * [0, .36, .7][j], r1 = r * [.34, .68, .96][j]; B.flaeche((u, v) => { const a = (i + .04 + .92 * u + (j % 2) * .5) / k * 2 * PI, q = r0 + (r1 - r0) * v; return [sin(a) * q, cos(a) * q, .06]; }, 2, 1, GLAS[(i * (j + 1) + j * 2) % 6], { art: 7, glut: .85, unten: false }); }
    B.dazu(new T.CircleGeometry(r, 20), "#3a2466", { z: .02, unten: false }); for (const q of [.35, .69, 1]) B.ring(r * q, q === 1 ? .16 : .05, q === 1 ? GOLD : "#4a2f80", { z: .06, n: q === 1 ? 20 : 14, nr: q === 1 ? 5 : 3, unten: false }); });
  if (licht) S.hof(x + sin(ry) * .4, y, z + cos(ry) * .4, r * 2.3, "#ff9ad0", 0, 1, .4);
}
function zahnrad(B, x, y, z, r, zz, tempo, f, f2) {
  B.teil(x, y, tempo, 0, (B) => { B.ring(r * .82, r * .1, f, { x, y, z, n: 26, nr: 5, unten: false }).rad(r * .24, r * .24, .4, f2, { x, y, z, rx: PI / 2, mitte: 1, n: 10, unten: false }).kugel(r * .15, GOLD, { x, y, z: z + .2, n: 8, unten: false });
    for (let i = 0; i < 3; i++) klotz(B, r * .13, r * 1.6, .14, f2, { x, y, z, rz: i * PI / 3, mitte: 1, art: 1, unten: false }); for (let i = 0; i < zz; i++) { const a = i / zz * 2 * PI; klotz(B, r * .17, r * .2, .3, f, { x: x + sin(a) * r * .97, y: y + cos(a) * r * .97, z, rz: -a, mitte: 1, unten: false }); } });
}
function sack(B, x, z, s, f, y = 0, kipp = 0) { B.hin(x, Y + y, z, x * 3, s, (B) => { B.dreh([[0, 0], [.42, .02], [.5, .25], [.46, .6], [.22, .86], [.13, .92], [.24, 1.08], [0, 1.02]], f, { art: 5, n: 10, rz: kipp }).ring(.17, .045, GOLD, { y: .92, rx: PI / 2, n: 8, nr: 4, unten: false }); }); }
function mehl(B, S, x, z, r) { B.dreh([[r, -.05], [r * .72, r * .22], [r * .4, r * .5], [r * .12, r * .72], [0, r * .74]], "#ffce6e", { x, y: Y, z, n: 14, art: 7, glut: .32, unten: false, f2: "#fff3c0" }); S.hof(x, Y + r * .5, z, r * 1.9, "#ffc24d", 0, 1, .7); for (let i = 0; i < 4; i++) S.hof(x + sin(i * 2.4) * r * .6, Y + .3, z + cos(i * 2.4) * r * .6, .14, "#ffe9a0", 6, i * 1.9 + x); }

// ---------- Turm und Flügel ----------
function turm(B, S, fern) {
  const y0 = hoehe(TX, TZ + 5) - .6, H = 17.5, rad = (v) => 5.1 - 2.1 * v ** .8 + .35 * sin(v * PI), krumm = (y) => .7 * sin((y - 1) / H * 2.6);
  B.hin(TX, y0, TZ, 0, 1, (B) => {
    B.krumm((v) => { v.x += krumm(v.y); }, (B) => {
      B.flaeche((u, v) => { const a = (u - .5) * 2 * PI, r = rad(v * .14) + .5 * (1 - v); return [sin(a) * r, v * 2.6, cos(a) * r]; }, 26, 2, "#a57ad8", { art: 4 });
      B.flaeche((u, v) => { const a = (u - .5) * 2 * PI, r = rad(.14 + v * .86); return [sin(a) * r, 2.6 + v * (H - 2.6), cos(a) * r]; }, 26, 9, "#ffd9e6", { art: 2, f2: "#d9b8ff", unten: false });
      for (const [v, f, d] of [[.15, GOLD, .16], [.62, GOLD, .13], [.985, GOLD, .22]]) B.ring(rad(v) + .04, d, f, { y: v * H, rx: PI / 2, n: 26, nr: 5, unten: false });
      // gemalte Rautenbordüre
      if (!fern) for (let i = 0; i < 20; i++) { const a = (i / 20 - .5) * 2 * PI * .7, r = rad(.7) + .05; klotz(B, .6, .6, .08, GLAS[i % 6], { x: sin(a) * r, y: H * .7, z: cos(a) * r, ry: a, rz: PI / 4, mitte: 1, unten: false }); }
      // Umgang mit Geländer
      const G = H * .4, gr = rad(.4) + 1.15; B.rad(gr - .7, gr, .35, HOLZ2, { y: G - .3, n: 20, art: 1, unten: false }).ring(gr - .05, .07, GOLD, { y: G + .95, rx: PI / 2, n: 24, nr: 4, unten: false }); if (!fern) for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI; klotz(B, .1, .95, .1, HOLZ, { x: sin(a) * (gr - .05), y: G, z: cos(a) * (gr - .05), ry: a, unten: false }); }
      if (S) for (let i = -3; i < 4; i++) lampion(B, S, sin(i * .42) * gr, G - .35, cos(i * .42) * gr, 1.5, i % 2 ? "#ff8fc0" : undefined);
      // Zwiebelhaube
      B.flaeche((u, v) => { const a = u * 2 * PI, r = 3.75 * (1 - v) ** .62 * (1 + .34 * sin(v * PI) * (1 - v)) + .1; return [sin(a) * r + 1.1 * v ** 3, H - .1 + 6.4 * v ** 1.15, cos(a) * r]; }, 24, 12, "#6a3fc8", { f2: "#ff8fd0", art: 3, uu: 30, vv: 14, unten: false });
      B.kugel(.42, GOLD, { x: 1.1, y: H + 6.5, n: 10, art: 7, glut: .5, unten: false }).ring(.7, .13, GOLD, { x: 1.1, y: H + 7.6, n: 14, nr: 5, bogen: PI * 1.45, rz: -PI * .2, unten: false });
      // Fenster: Augen und Rosette, Tür als Mund
      const F = S || new Schein(); for (const k of [-1, 1]) { const a = k * .42, r = rad(.52) + .05; rosette(B, F, sin(a) * r, H * .53, cos(a) * r, 1.02, a, 8, 0); }
      const zr = rad(.2) + .1; B.dazu(new T.CircleGeometry(1.75, 18, 0, PI), "#3a2466", { y: 2.3, z: zr - .02, unten: false }).box(3.5, 2.4, .3, "#3a2466", { z: zr - .17 }).box(2.7, 2.6, .3, "#ff9e4a", { z: zr, art: 1, rund: .1 }).ring(1.7, .2, GOLD, { y: 2.35, z: zr + .12, bogen: PI, n: 14, nr: 5, unten: false });
      if (!fern) for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3, v = .16 + i * .05, r = rad(v) + .1; leuchtpilz(B, sin(a) * r, H * v, cos(a) * r, 1.5, GLAS[i % 6]); }
    });
    // zwei Seitentürmchen
    for (const k of [-1, 1]) { const x = k * 6.1, h = k > 0 ? 7.5 : 6; B.rad(1.75, 1.4, h, "#e8c4ff", { x, z: 1, n: 14, art: 2 }).ring(1.45, .14, GOLD, { x, y: h, z: 1, rx: PI / 2, n: 16, nr: 5, unten: false }); B.flaeche((u, v) => { const a = u * 2 * PI, r = 2 * (1 - v) ** 1.25 + .05; return [x + sin(a) * r, h - .1 + 3.6 * v, 1 + cos(a) * r]; }, 14, 6, k > 0 ? "#ff6f9e" : "#2fb8a8", { f2: GOLD, art: 3, uu: 14, vv: 7, unten: false }); klotz(B, .7, 1.2, .1, "#ffd27a", { x, y: h - 2.2, z: 2.52, art: 7, glut: .9, unten: false }); }
  });
  // Welle und Flügel
  const [X, Yn, Z] = NABE; B.rad(.45, .45, 4.4, HOLZ2, { x: X, y: Yn, z: Z - 2.2, rx: PI / 2, mitte: 1, n: 8, art: 1, unten: false });
  B.teil(X, Yn, .32, 0, (B) => { B.kugel(.85, GOLD, { x: X, y: Yn, z: Z + .15, sz: .6, n: 12, unten: false });
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + .35, c = cos(a), s = sin(a), P = (q, l, d = 0) => [X + c * q + s * l, Yn - s * q + c * l, Z + d], f = [["#ff5f8f", "#ffd1dc"], ["#ffb52e", "#fff0c0"], ["#22c2b0", "#d0fff2"], ["#6f5cf0", "#e2d6ff"]][k];
      klotz(B, .34, 11.6, .26, HOLZ, { x: X + s * 5.9, y: Yn + c * 5.9, z: Z, rz: -a, mitte: 1, art: 1, unten: false });
      for (let i = 0; i < 6; i++) B.flaeche((u, v) => { const l = 2.2 + (i + v) * 1.55, q = .15 + u * 2.7; return P(q, l, .1 + .4 * sin(u * PI) * .8); }, 3, 1, f[i % 2], { art: 5, glut: .12, unten: false });
      if (!fern) { for (let i = 0; i < 7; i++) klotz(B, 2.9, .11, .12, HOLZ2, { x: P(1.5, 2.2 + i * 1.55)[0], y: P(1.5, 2.2 + i * 1.55)[1], z: Z, rz: -a, mitte: 1, art: 1, unten: false }); }
      for (let i = 0; i < (fern ? 1 : 3); i++) { const p = P(1.5, 4.5 + i * 2.6, .5); B.kugel(.5, GOLD, { x: p[0], y: p[1], z: p[2], sz: .25, n: 8, unten: false }); }
      const p = P(0, 11.9, .1); B.kugel(.3, "#fff0a8", { x: p[0], y: p[1], z: p[2], n: 8, art: 7, glut: 1, unten: false }); } });
}
// ---------- Mosaikböden: drei Scheiben in einem Aufruf ----------
function boeden() {
  const p = [], d = [], ix = []; RAEUME.forEach(([x, z], k) => { const a = p.length / 3, n = 48; p.push(x, Y + .03, z); d.push(0, 0, k); for (let i = 0; i <= n; i++) { const w = i / n * 2 * PI; p.push(x + sin(w) * 13.2, Y + .03, z + cos(w) * 13.2); d.push(sin(w) * 13.2, cos(w) * 13.2, k); if (i) ix.push(a, a + i, a + i + 1); } });
  // Durchgänge
  for (const [[ax, az], [bx, bz]] of [[RAEUME[0], RAEUME[1]], [RAEUME[1], RAEUME[2]]]) { const l = hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, a = p.length / 3; for (const [s, q] of [[12.6, -2.2], [12.6, 2.2], [l - 12.6, 2.2], [l - 12.6, -2.2]]) { p.push(ax + ux * s - uz * q, Y + .025, az + uz * s + ux * q); d.push(s, q, 3); } ix.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("lage", new T.Float32BufferAttribute(d, 3)); g.setIndex(ix); g.computeBoundingSphere();
  const m = mat("attribute vec3 lage;varying vec3 w,l;void main(){w=position;l=lage;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}", `varying vec3 w,l;uniform float uFest;
float hz(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*4375.5);}
vec3 farbW(float k,float t){vec3 gold=vec3(1.,.77,.3),creme=vec3(1.,.93,.8);
 if(k<.5)return t<.5?creme:t<1.5?vec3(1.,.62,.36):t<2.5?vec3(.2,.72,.66):gold;
 if(k<1.5)return t<.5?vec3(.93,.72,.95):t<1.5?vec3(.52,.36,.86):t<2.5?vec3(1.,.47,.66):gold;
 return t<.5?vec3(.30,.27,.72):t<1.5?vec3(.18,.18,.5):t<2.5?vec3(.25,.66,.86):gold;}
void main(){vec2 p=l.xy;float k=l.z,r=length(p),a=atan(p.x,p.y),t=length(w-cameraPosition),nah=1.-smoothstep(14.,42.,t);vec2 id,f;float n=1.,so=0.;
 if(k>2.5){vec2 q=p*1.6;id=floor(q);f=fract(q);so=mod(id.x+id.y,2.)<.5?0.:1.;k=1.;}
 else{float b=.82,ri=floor(r/b);n=max(6.,floor(6.283*(ri+.5)));float u=(a/6.2832+.5)*n+mod(ri,2.)*.5;id=vec2(mod(floor(u),n),ri);f=vec2(fract(u),fract(r/b));
  float wm=(floor(u)+.5-mod(ri,2.)*.5)/n*6.2832,rm=(ri+.5)*b;
  float st=k<.5?abs(sin(wm*6.)):k<1.5?abs(fract(wm*8./6.2832+rm*.09)-.5)*2.:abs(fract(wm*5./6.2832)-.5)*2.;
  float za=k<.5?3.4+3.6*st:k<1.5?st*9.5:2.2+7.*(1.-st)*(1.-st)+1.;
  so=k>.5&&k<1.5?(st>.52?1.:0.):(rm<za?3.:0.);if(k>1.5&&rm<za*.62)so=2.;if(k<.5&&rm<za*.6)so=1.;
  if(rm>9.4&&rm<10.6)so=2.;if(rm>10.6&&rm<11.5)so=3.;if(rm>11.5)so=1.;if(k>.5&&k<1.5&&rm<2.)so=3.;}
 float z=hz(id+k*17.);vec3 c=farbW(k,so)*(.8+.32*z);
 float e=min(min(f.x,1.-f.x)*(k>2.5?1.:1.),min(f.y,1.-f.y)),fu=smoothstep(.03,.1,e);c=mix(c*mix(1.,.86,nah),c,1.);c=mix(mix(uDunkel,vec3(.35,.2,.45),.6),c,mix(.86,fu,nah));
 vec3 V=normalize(cameraPosition-w),N=normalize(vec3((hz(id+3.)-.5)*.16,1.,(hz(id+7.)-.5)*.16));float gl=pow(max(dot(reflect(-V,N),normalize(uSun+vec3(0.,.25,0.))),0.),14.);
 float li=.62+.3*texture2D(uRausch,w.xz*.05+.2).r;c*=mix(vec3(1.),mix(uHor,uSonne,.6),.35)*li;c+=vec3(1.,.8,.5)*gl*.5;
 c+=vec3(1.,.75,.35)*step(.9,z)*(.22+.2*sin(uUhr*1.4+z*300.))*(so>2.5?1.:.35);
 c*=1.-.5*smoothstep(11.4,13.2,r)*step(l.z,2.5);c+=vec3(1.,.6,.25)*.13*(1.-smoothstep(2.,12.,r));
 gl_FragColor=vec4(nebel(c,w),1.);}`, { uFest: { value: 0 } }, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, side: T.DoubleSide });
  const n = new T.Mesh(g, m); n.renderOrder = 2; n.matrixAutoUpdate = false; return n;
}
const stufe = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export function baue(szene, q = {}) {
  const gruppe = new T.Group(); gruppe.name = "wundermuehle"; szene.add(gruppe);
  const M = drehMat(), B = new Dreh(), S = new Schein(), L = new Bodenbild(44, -178, 62, 72), [A, BB, C] = RAEUME;
  roden([...RAEUME.map((r) => [r[0], r[1], 13.8]), [76, -139, 3], [78, -153.5, 3], [TX, TZ + 1, 7]]);
  turm(B, S, false); hindernis({ x: TX, z: TZ, r: 5.4 }); for (const k of [-1, 1]) hindernis({ x: TX + k * 6.1, z: TZ + 1, r: 1.9 });
  // Mauern mit Lücken für Tor und Durchgänge
  const wk = (c, p) => atan2(p[0] - c[0], p[1] - c[1]), l1 = 2.45 / R, lt = 3.05 / R, aT = wk(A, TOR), aB = wk(A, BB), bA = wk(BB, A), bC = wk(BB, C), cB = wk(C, BB), z2 = 2 * PI;
  const bogen = (c, von, bis, hN) => { if (bis < von) bis += z2; const n = 2 * ceil((bis - von) * R / 2.4), P = [], h = []; for (let i = 0; i <= n; i++) { const a = von + (bis - von) * i / n; P.push(ort(c, a)); h.push(1.15 + (hN - 1.15) * stufe(.1, -.75, cos(a))); } mauer(B, P, h, c); };
  bogen(A, aT + lt, aB - l1, 2.5); bogen(A, aB + l1, aT - lt, 2.5); bogen(BB, bA + l1, bC - l1 + (bC < bA ? z2 : 0), 4.6); bogen(BB, bC + l1, bA - l1, 4.6); bogen(C, cB + l1, cB - l1, 4.6);
  // Seitenwände der Durchgänge, dazu je zwei Pfosten
  for (const [c, d, a, b, h] of [[A, BB, aB, bA, 1.9], [BB, C, bC, cB, 2.2]]) for (const k of [-1, 1]) { const p = ort(c, a + k * l1), e = ort(d, b - k * l1), sued = p[1] + e[1] > c[1] + d[1]; mauer(B, [p, [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2], e], [sued ? 1.2 : h, sued ? 1.2 : h, sued ? 1.2 : h], [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2]); pfosten(B, S, (p[0] + e[0]) / 2, (p[1] + e[1]) / 2, sued ? .9 : 3, !sued); }
  // Eingangstor: Pfosten, Bogen mit Sonnenrad, der sich wegduckt, wenn man drinnen steht
  for (const k of [-1, 1]) { const x = TOR[0] + k * 2.75; B.hin(x, Y, TOR[1], 0, 1, (B) => { B.rad(.95, .85, .6, "#e8b9dc", { n: 8, art: 4 }).rad(.68, .58, 3.3, MAUER, { n: 8, art: 4, y: .5 }).rad(.85, .7, .3, GOLD, { n: 8, y: 3.75, unten: false }); }); hindernis({ x, z: TOR[1], r: .8 }); L.schatten(x, TOR[1], .8, .8, 0, 3).licht(x, TOR[1] + 1.6, 3); S.hof(x, Y + 2.2, TOR[1] + 1, 2, "#ffbe55", 7, k, .5); }
  B.teil(0, Y - 1, 0, 2, (B) => B.hin(TOR[0], Y, TOR[1], 0, 1, (B) => {
    ast(B, [[-2.75, 3.9, 0], [-2.3, 5.2, 0], [0, 6.1, 0], [2.3, 5.2, 0], [2.75, 3.9, 0]], .42, .42, LILA, { l: 16, n: 8, unten: false, knorr: 0, art: 4 }); ast(B, [[-2.75, 4.4, .1], [-2.3, 5.75, .1], [0, 6.65, .1], [2.3, 5.75, .1], [2.75, 4.4, .1]], .14, .14, GOLD, { l: 16, n: 6, unten: false, knorr: 0, art: 0 });
    rosette(B, S, 0, 6.9, .1, 1.05, 0, 10, 0); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI; B.rad(.17, 0, .7, GOLD, { x: sin(a) * 1.5, y: 6.9 + cos(a) * 1.5, z: .1, rz: -a, mitte: 1, n: 4, unten: false }); }
    for (const k of [-1, 1]) B.kugel(.42, GOLD, { x: k * 2.75, y: 4.35, n: 10, unten: false }); }));
  const vorher = S.d.length; for (const [x, l] of [[-1.5, .5], [0, .9], [1.5, .5]]) B.teil(0, Y - 1, 0, 2, (B) => lampion(B, S, TOR[0] + x, Y + 5.6 - l, TOR[1] + .1, 1.3, x ? "#ff8fc0" : undefined)); for (let i = vorher; i < S.d.length; i += 4) S.d[i] = 7;
  schale(B, S, 53, -114); L.schatten(53, -114, 1, 1, 0, 1).licht(53, -113, 2.6).pflaster(53, -114, 1.9).pflaster(60, -116, 2.6, 3).pflaster(56.5, -114.5, 2.6, 1);
  // Lampenpfosten auf den Mauern
  const auf = (c, a, h, f) => { const [x, z] = ort(c, a); B.rad(.12, .1, .9, "#6a45b8", { x, y: Y + h, z, n: 6, unten: false }); lampion(B, S, x, Y + h + 1.45, z, 1.5, f); };
  for (const [c, a, h] of [[A, -2, 2.1], [A, 1, 1.2], [A, -.9, 1.3], [A, 2.75, 2.7], [BB, 1.1, 1.35], [BB, 2, 3.4], [BB, .1, 1.3], [C, -1.1, 1.3], [C, -.2, 1.3], [C, -2, 3.4]]) auf(c, a, h + .2);
  // Raum 1: Kornhof
  for (const [x, z, h, f] of [[47.6, -138.2, 6.2, "#ff6f9e"], [50.8, -145.6, 7.6, "#2fb8a8"]]) { B.hin(x, Y, z, 0, 1, (B) => { B.rad(1.9, 1.7, h, "#ffe0b8", { n: 14, art: 1 }); for (const y of [.9, h * .55, h - .3]) B.ring(1.85, .09, GOLD, { y, rx: PI / 2, n: 16, nr: 4, unten: false }); B.flaeche((u, v) => { const a = u * 2 * PI, r = 2.4 * (1 - v) ** 1.2 + .05; return [sin(a) * r, h - .1 + 3 * v, cos(a) * r]; }, 14, 6, f, { f2: GOLD, art: 3, uu: 16, vv: 7, unten: false }); klotz(B, .8, .8, .1, "#ffd27a", { y: h - 1.6, z: 1.72, art: 7, glut: .9, unten: false }); }); hindernis({ x, z, r: 2 });
    const a = wk(A, [x, z]), e = ort(A, a, 12.1), o = [x + (e[0] - x) * .28, z + (e[1] - z) * .28], n = [cos(a), -sin(a)]; for (const k of [-1, 0, 1]) { B.flaeche((u, v) => { const g = k ? .42 * u : 0, s = k ? k * .5 : (u - .5); return [o[0] + (e[0] - o[0]) * v + n[0] * s, Y + 4.6 - 3.7 * v ** .8 + g, o[1] + (e[1] - o[1]) * v + n[1] * s]; }, 1, 5, k ? HOLZ2 : HOLZ, { art: 1, unten: false }); }
    mehl(B, S, e[0] + sin(a) * -.3, e[1] + cos(a) * -.3, 1.05); }
  { const P = [[-2.45, 0], [-2.35, .2], [-2.6, 0], [2.35, 0], [2.6, 1], [2.5, 0], [.75, 0], [.85, 1], [-.62, 0], [-.72, 0]]; P.forEach(([a, st], i) => { const [x, z] = ort(A, a, 12.35), s = .95 + .2 * sin(i * 3); sack(B, x, z, s, SACK[i % 4], 0, .08 * sin(i * 5)); if (st === 1) sack(B, x + .1, z - .1, .8, SACK[(i + 1) % 4], .95, .12); }); for (const a of [-2.47, 2.5, .8, -.67]) { const [x, z] = ort(A, a, 12.5); hindernis({ x, z, r: .75 }); } }
  { const [x, z] = ort(A, 1.15, 12.2); fass(B, x, Y, z, 1.1); hindernis({ x, z, r: .45 }); const [u, v] = ort(A, -1.35, 12.2); kiste(B, u, Y, v, .9, .4); kiste(B, u, Y + .9, v, .6, .9); hindernis({ x: u, z: v, r: .6 }); }
  // Raum 2: Mahlwerk an der Nordwand
  { const z = -158.35; zahnrad(B, 90, Y + 3.9, z, 2.7, 18, .4, GOLD, "#ff7f5c"); zahnrad(B, 86.1, Y + 5.2, z + .05, 1.5, 10, -.72, "#ff7fb0", "#7c5ce0"); zahnrad(B, 94, Y + 4.9, z + .05, 1.6, 10.0, -.72, "#46d0c0", "#3a7fd0"); zahnrad(B, 96.9, Y + 3.1, z + 1.95, 1.2, 8, .92, GOLD, "#8a5fd6"); zahnrad(B, 83.2, Y + 3.3, z + 1.95, 1.25, 8, .9, GOLD, "#2fa39a");
    rosette(B, S, 80.6, Y + 3.5, -155.2, 1.25, .77); rosette(B, S, 99.4, Y + 3.5, -155.2, 1.25, -.77); for (const k of [-1, 1]) S.fleck(90 + k * 6.3, Y + .08, -152.6, 2.4, k > 0 ? "#ff8a3c" : "#ff5fc0", 4, 0, .6);
    KEGEL.forEach(([x, z], i) => { S.kegel(x, Y, z, 7.5, 2.3, "#ffd98a", i, .8); }); mehl(B, S, 90, -157, 1.1); mehl(B, S, 101.4, -150, .8); mehl(B, S, 79.2, -152.2 + 9, .6); }
  // Raum 3: Dachstuhl mit dem Mahlwerk des Müllers
  { const [cx, cz] = C; for (let i = 0; i < 6; i++) { const a = PI - 1.35 + i * .54, p = ort(C, a, 13.4), o = ort(C, a, 11.4), t = ort(C, a, 7.8); if (abs(a - PI) < .1) continue; ast(B, [[p[0], Y + 2.5, p[1]], [p[0], Y + 6.2, p[1]], [o[0], Y + 8.3, o[1]], [t[0], Y + 9.4, t[1]]], .3, .2, HOLZ, { l: 12, n: 6, unten: false, knorr: .06 }); ast(B, [[p[0], Y + 5, p[1]], [o[0], Y + 6.6, o[1]], [o[0], Y + 8.2, o[1]]], .16, .14, HOLZ2, { l: 6, n: 5, unten: false }); const m = ort(C, a, 9.6); B.rad(.015, .015, 2.2, "#4a2f80", { x: m[0], y: Y + 6.6, z: m[1], n: 3, unten: false }); lampion(B, S, m[0], Y + 6.6, m[1], 1.6, ["#ffbe55", "#ff8fc0", "#8affe6"][i % 3]); }
    for (const [r, y] of [[13, 6.4], [10.4, 8.7]]) B.rohr(Array.from({ length: 9 }, (_, i) => { const p = ort(C, PI - 1.4 + i * .35, r); return [p[0], Y + y, p[1]]; }), .15, HOLZ2, { l: 18, n: 5, art: 1, unten: false });
    const X = cx, Z = -173.6; B.rad(2.2, 2.05, .8, "#a57ad8", { x: X, y: Y, z: Z, n: 16, art: 4 }).rad(1.95, 1.95, .5, "#ffe2c0", { x: X, y: Y + .8, z: Z, n: 18, art: 4, unten: false }); B.teil(X, Z, .8, 1, (B) => { B.rad(1.85, 1.75, .55, "#ff9fc4", { x: X, y: Y + 1.38, z: Z, n: 18, art: 4, unten: false }); for (let i = 0; i < 6; i++) klotz(B, .34, .1, 1.2, GOLD, { x: X + sin(i * PI / 3) * 1.05, y: Y + 1.9, z: Z + cos(i * PI / 3) * 1.05, ry: i * PI / 3, unten: false }); });
    B.dreh([[.28, 0], [.34, .25], [1.25, 1.5], [1.35, 1.62], [1.15, 1.55]], GOLD, { x: X, y: Y + 2.4, z: Z, n: 14, unten: false }).kugel(1.1, "#ffe08a", { x: X, y: Y + 3.9, z: Z, sy: .35, n: 12, art: 7, glut: .6, unten: false }).rad(.13, .22, .6, "#ffe9a0", { x: X, y: Y + 1.95, z: Z, n: 7, art: 7, glut: 1, unten: false }); for (const k of [-1, 1]) B.rad(.14, .14, 3.6, HOLZ2, { x: X + k * 1.7, y: Y + .6, z: Z - .5, n: 6, art: 1 }); klotz(B, 3.7, .2, .2, HOLZ2, { x: X, y: Y + 3.6, z: Z - .5, art: 1, unten: false });
    S.hof(X, Y + 3, Z + 1, 4, "#ffc24d", 0, 2, .7).fleck(X, Y + .09, Z + 3, 3.6, "#ffc24d", 4, 0, .8); hindernis({ x: X, z: Z, r: 2.1 }); zahnrad(B, X - 3.4, Y + 3.9, Z + .3, 1.5, 10, .8, GOLD, "#ff7f5c"); zahnrad(B, X + 3.4, Y + 3.9, Z + .3, 1.5, 10, -.8, "#ff7fb0", "#7c5ce0");
    // Regale mit Wunschgläsern
    for (const [a, n] of [[PI - .62, 6], [PI + .62, 6], [PI - 1.02, 4], [PI + 1.02, 4]]) { const p = ort(C, a, 12.62), t = [cos(a), -sin(a)]; for (const y of [1.25, 2.35]) { klotz(B, n * .5, .09, .5, HOLZ, { x: p[0], y: Y + y, z: p[1], ry: a, art: 1, unten: false }); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * .47, f = GLAS[(i + round(y) + n) % 6]; B.dreh([[0, 0], [.16, .02], [.18, .34], [.1, .46], [.1, .52], [0, .53]], f, { x: p[0] + t[0] * u, y: Y + y + .09, z: p[1] + t[1] * u, art: 7, glut: .75, n: 7, unten: false }); if (i % 2) S.hof(p[0] + t[0] * u, Y + y + .35, p[1] + t[1] * u, .75, f); } } }
    rosette(B, S, ...((p) => [p[0], Y + 3.1, p[1]])(ort(C, PI - 1.5, 12.7)), 1.2, PI - 1.5 + PI); rosette(B, S, ...((p) => [p[0], Y + 3.1, p[1]])(ort(C, PI + 1.5, 12.7)), 1.2, PI + 1.5 + PI); mehl(B, S, ort(C, PI - .3, 12)[0], ort(C, PI - .3, 12)[1], .9); mehl(B, S, ort(C, PI + .3, 12)[0], ort(C, PI + .3, 12)[1], .8); }
  // schwebendes Funkenmehl
  RAEUME.forEach(([x, z], k) => { for (let i = 0; i < 30; i++) { const a = i * 2.39996 + k, r = 12 * Math.sqrt((i + .5) / 30); S.hof(x + sin(a) * r, Y + .2, z + cos(a) * r, .1 + .05 * (i % 3), i % 5 ? "#ffd36a" : "#ffb0e0", 6, i * 1.13 + k); } });
  L.schatten(TX, TZ + 2, 5, 4, 0, 4).schatten(47.6, -138.2, 1.8, 1.8, 0, 3).schatten(50.8, -145.6, 1.8, 1.8, 0, 3); for (const k of [-4, 0, 4]) L.licht(TX + k, -175.6, 3, .6);
  // Gitter der inneren Durchgänge
  const G = new Bau(); for (let i = -3; i < 4; i++) { G.rad(.09, .09, 2.7 + .35 * cos(i * .5), GOLD, { x: i * .62, n: 6, unten: false }); G.rad(.15, 0, .35, "#ff8fd0", { x: i * .62, y: 2.7 + .35 * cos(i * .5), n: 6, unten: false }); } for (const y of [.35, 1.35, 2.35]) klotz(G, 4.1, .16, .14, LILA, { y, unten: false }); G.ring(.62, .1, "#ff8fd0", { y: 1.4, z: .05, n: 16, nr: 5, unten: false }).kugel(.3, "#ffe08a", { y: 1.4, z: .08, sz: .5, n: 9, art: 7, glut: .9, unten: false });
  const gg = G.geo(), gitter = [[76, -139, 1], [78, -153.5, 2]].map(([x, z, r]) => { const m = new T.Mesh(gg, bauMat()), a = RAEUME[r - 1], b = RAEUME[r]; m.position.set(x, Y, z); m.rotation.y = atan2(b[0] - a[0], b[1] - a[1]); m.renderOrder = 3; m.userData.offen = 0; m.userData.soll = 0; return m; });
  // Festschmuck: Schnüre, Wimpel und Bänder an den Flügeln
  const F = new Dreh(), SF = new Schein(); { const T0 = [TX, 27, -178.4], Z = [[49, 23.5, -145], [56, 21.6, -174.2], [82, 22, -175], [60, 21.4, -119]];
    for (const z of Z.slice(0, 3)) lampenschnur(F, SF, T0, z, 7, 1.6); for (const [a, b] of [[ort(A, -2.2), ort(A, -1.1)], [ort(A, 2.9), ort(A, 2.45)], [ort(BB, 1.3), ort(BB, 2.3)], [ort(C, -1.2), ort(C, -2.1)]]) lampenschnur(F, SF, [a[0], Y + 4.2, a[1]], [b[0], Y + 4.6, b[1]], 5, .8);
    for (const p of [ort(A, -2.2), ort(A, -1.1), ort(A, 2.9), ort(A, 2.45), ort(BB, 1.3), ort(BB, 2.3), ort(C, -1.2), ort(C, -2.1)]) { F.rad(.1, .08, 4.6, "#6a45b8", { x: p[0], y: Y, z: p[1], n: 6, unten: false }).kugel(.2, GOLD, { x: p[0], y: Y + 4.7, z: p[1], n: 8, unten: false }); }
    const [X, Yn, ZN] = NABE; F.teil(X, Yn, .32, 0, (F) => { for (let k = 0; k < 4; k++) { const a = k * PI / 2 + .35, c = cos(a), s = sin(a); for (let j = 0; j < 3; j++) F.flaeche((u, v) => { const l = 12 - j * .5 + .22 * sin(v * 9 + j), q = -v * (3 - .5 * j) - .1; return [X + c * q + s * (l + (u - .5) * .3), Yn - s * q + c * (l + (u - .5) * .3), ZN + .3 + .25 * sin(v * 6 + j)]; }, 1, 8, GLAS[(k + j * 2) % 6], { art: 5, glut: .35, unten: false }); } });
    for (const [x, z] of [[62, -128], [90, -146], [66, -160]]) for (let i = 0; i < 10; i++) SF.hof(x + 9 * sin(i * 2.4), Y + .4, z + 9 * cos(i * 2.4), .2, GLAS[i % 6], 6, i * 1.3); }
  const nah = new T.Group(), fest = new T.Group(), rumpf = B.netz(M), boden = boeden(), schein = S.netz(), grund = L.netz(); fest.add(F.netz(M), SF.netz()); fest.visible = false; nah.add(rumpf, boden, grund, schein, ...gitter, fest);
  const W = new Dreh({ fern: .9 }); turm(W, null, true); for (const c of [A, C]) { const v = Array.from({ length: 13 }, (_, i) => ort(c, .9 + i * .37)); W.flaeche((u, t) => { const p = v[round(t * 12)]; return [p[0], Y - .5 + u * 3, p[1]]; }, 1, 12, MAUER, { unten: false, f2: "#e8b9dc" }); }
  const fern = W.netz(M); gruppe.add(nah, fern); const bau = nah.children.reduce((a, o) => (o.isMesh && (o.geometry.index?.count || 0) > (a?.geometry.index.count || 0) ? o : a), null), voll = bau.geometry, mittel = grob(voll, .32); let weit = 100, handToren = null;
  const kegel = (nr, v) => schein.material.uniforms.uKegel.value.setComponent(nr, v), glanz = (v) => { fest.visible = v > 0; schein.material.uniforms.uStark.value = 1 + .3 * v; };
  const tore = (n) => { handToren = n; gitter[0].userData.soll = n > 1 ? 1 : 0; gitter[1].userData.soll = n > 2 ? 1 : 0; };   // 1 Eingang, 2 und 3 innere Durchgänge offen
  let quests = null, neu = true; for (const n of ["quest", "speichern"]) bus.hoere(n, () => { neu = true; });
  return { gruppe, x: 72, z: -150, r: 40, kegel, tore, bunt: glanz, deko(d) { weit = 78 + 22 * d; },
    update(dt, Rg, k) {
      const d = hypot(k.position.x - 72, k.position.z + 146), da = d < weit; nah.visible = da; fern.visible = !da; bau.geometry = d > 62 ? mittel : voll; M.uniforms.uDreh.value = (M.uniforms.uDreh.value + dt) % (PI * 200);
      if (Rg?.quests?.status && (neu || quests !== Rg.quests)) { neu = false; quests = Rg.quests; glanz(quests.status(38) === "fertig" ? 1 : quests.status(37) === "fertig" ? .6 : 0); }
      if (!da) return; const T3 = Rg?.instanz?.tore; if (T3 && handToren === null) for (const t of T3) { if (t.id === "tor1") gitter[0].userData.soll = t.offen; else if (t.id === "tor2") gitter[1].userData.soll = t.offen; }
      for (const g of gitter) { const u = g.userData; u.offen += (u.soll - u.offen) * min(1, dt * 5); g.position.y = Y - 3.4 * u.offen; g.visible = u.offen < .98; }
      // Torbogen duckt sich, sobald er zwischen Kamera und Figur ins Bild ragt
      const z = k.position.z, x = k.position.x, u = M.uniforms.uDuck, soll = z > -118.6 && z < -111.2 && abs(x - 60) < 7 ? 1 : 0; u.value += (soll - u.value) * min(1, dt * 6); schein.material.uniforms.uDuck.value = u.value;
    } };
}

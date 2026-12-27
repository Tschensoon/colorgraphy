// Fröbelinchen aus Farbenwind für „Fröbelinchen rennt“: dieselben Formen, Farben und dasselbe Licht (farbenwind/figur.js),
// aber an den Gelenk-Gruppen des Laufspiels. Quelle ist im Farbenwind-Modellraum gebaut (Blick +z, Arme zur Seite), MASS und Drehung unten.
import { pelz, pelzSchatten, PELZ_V, PELZ_VERSATZ, PELZ_F, PELZ_SIEB } from "./stil-pelz.js?v=1";
import { T as T3, U, farbe, klemme } from "./rennt/kern.js?v=1";
const T = T3, { sin, cos, abs, min, max, sqrt, exp, hypot, PI } = Math;

export const ell = (cx, cy, cz, rx, ry, rz) => (x, y, z) => {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz, k0 = sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = sqrt(d * d + e * e + f * f);
  return k1 < 1e-6 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1;
};
export const kap = (ax, ay, az, bx, by, bz, r1, r2 = r1) => {
  const dx = bx - ax, dy = by - ay, dz = bz - az, q = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const t = klemme(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / q, 0, 1), a = x - ax - dx * t, b = y - ay - dy * t, c = z - az - dz * t;
    return sqrt(a * a + b * b + c * c) - (r1 + (r2 - r1) * t);
  };
};
export const weichMin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; };
export const weichMax = (a, b, k) => -weichMin(-a, -b, k);
export const glatt = (a, b, x) => { x = klemme((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// Gelenke: Elternteil und Drehpunkt
const GELENKE = {
  huefte: [null, 0, .6, 0], brust: ["huefte", 0, .84, 0], hals: ["brust", 0, 1.3, 0], kopf: ["hals", 0, 1.6, 0],
  ohrL: ["kopf", .3, 2.08, -.02], ohrR: ["kopf", -.3, 2.08, -.02],
  armL: ["brust", .32, 1.17, 0], handL: ["armL", .56, 1.15, 0], armR: ["brust", -.32, 1.17, 0], handR: ["armR", -.56, 1.15, 0],
  beinL: ["huefte", .18, .52, 0], knieL: ["beinL", .18, .32, 0], fussL: ["knieL", .18, .13, 0],
  beinR: ["huefte", -.18, .52, 0], knieR: ["beinR", -.18, .32, 0], fussR: ["knieR", -.18, .13, 0],
  schwanz: ["huefte", 0, .7, -.33], quaste: ["schwanz", 0, .62, -.5], hornL: ["kopf", .13, 2.26, 0], hornR: ["kopf", -.13, 2.26, 0],
};
const NAMEN = Object.keys(GELENKE), NR = Object.fromEntries(NAMEN.map((n, i) => [n, i]));

// Einzelteile des Körpers, jedes hängt an einem Gelenk
export const TEILE = [
  ["huefte", ell(0, .62, 0, .345, .22, .31), .1],
  ["brust", ell(0, .87, .03, .43, .4, .4), .1],
  ["brust", kap(0, 1, 0, 0, 1.16, 0, .31, .27), .12],
  ["hals", kap(0, 1.2, 0, 0, 1.68, .01, .2, .225), .1],
  ["kopf", ell(0, 1.96, .01, .345, .33, .335), .14],
  ["schwanz", kap(0, .7, -.27, 0, .62, -.5, .042, .034), .06],
  ["quaste", ell(0, .575, -.55, .07, .095, .07), .04],
];
for (const [s, m] of [["L", 1], ["R", -1]]) TEILE.push(
  ["bein" + s, kap(.175 * m, .52, 0, .18 * m, .32, 0, .15, .13), .1],
  ["knie" + s, kap(.18 * m, .32, 0, .18 * m, .14, 0, .128, .12), .05],
  ["fuss" + s, ell(.185 * m, .105, .055, .148, .105, .205), .04],
  ["arm" + s, kap(.26 * m, 1.17, 0, .56 * m, 1.15, 0, .12, .095), .09],
  ["hand" + s, kap(.56 * m, 1.15, 0, .78 * m, 1.14, 0, .092, .09), .05],
  ["hand" + s, ell(.84 * m, 1.135, 0, .13, .12, .125), .04],
  ["hand" + s, ell(.785 * m, 1.215, .055, .055, .062, .055), .08]);
const koerperForm = (x, y, z) => { let d = 9; for (const t of TEILE) { const e = t[1](x, y, z); d = d > 8 ? e : weichMin(d, e, t[2]); } return d; };
const rumpf = (x, y, z) => weichMin(weichMin(TEILE[0][1](x, y, z), TEILE[1][1](x, y, z), .1), TEILE[2][1](x, y, z), .14);
const armKap = kap(.2, 1.17, 0, .56, 1.15, 0, .135, .112);
export const pulli = (x, y, z) => {
  const r = rumpf(x, y, z) - .035, ar = armKap(abs(x), y, z) - .012;
  let d = weichMax(r, .64 - y, .05); d = weichMin(d, weichMax(ar, abs(x) - .535, .03), .09);
  d = weichMin(d, hypot(r + .012, y - .665) - .046, .02);
  return weichMin(d, hypot(max(ar, -.1) + .008, abs(x) - .525) - .034, .02);
};
const halsForm = TEILE[3][1], knoten = ell(-.13, 1.36, -.29, .085, .09, .075);
const schal = (x, y, z) => {
  const n = halsForm(x, y, z);
  const a = hypot((n - .055) * .9, y - 1.315 - x * .16 + z * .1) - .078, b = hypot((n - .04) * .9, y - 1.425 + x * .13 + z * .12) - .066;
  return weichMin(weichMin(a, b, .03), knoten(x, y, z), .03);
};
const nase = ell(0, 1.875, .44, .325, .18, .265), kiefer = ell(0, 1.632, .35, .225, .085, .205), zunge = ell(0, 1.695, .37, .225, .05, .225);
const loch = (x, y, z) => hypot(abs(x) - .088, (y - 2.0) * .9, z - .628) - .03;
const maul = (x, y, z) => { const yb = y - 1.05 * x * x; return weichMax(weichMin(nase(x, y, z), kiefer(x, yb, z), .025), -loch(x, y, z), .035); };
const mund = (x, y, z) => zunge(x, y - 1.05 * x * x, z);
const ohrA = ell(0, 0, 0, .19, .112, .05), ohrB = ell(.02, 0, .07, .145, .078, .075), OC = cos(.3), OS = sin(.3);
const ohr = (x, y, z) => {
  const X = abs(x) - .45, Y = y - 2.13, a = X * OC + Y * OS, b = -X * OS + Y * OC;
  return weichMax(ohrA(a, b, z + .02), -ohrB(a, b, z + .02), .025);
};
const hornA = kap(.128, 2.2, -.01, .15, 2.42, -.02, .052, .042), hornB = ell(.155, 2.475, -.02, .092, .09, .09);
const horn = (x, y, z) => weichMin(hornA(abs(x), y, z), hornB(abs(x), y, z), .035);
const auge = ell(.142, 2.145, .27, .14, .155, .125);
const alles = (x, y, z) => min(koerperForm(x, y, z), pulli(x, y, z), maul(x, y, z), schal(x, y, z), auge(abs(x), y, z));

// ---------- Netz aus Abstandsfunktion (Surface Nets), Punkte danach auf die Fläche gezogen ----------
export function netz(...a) { const s = netzSchritte(...a); let r; while (!(r = s.next()).done); return r.value; }
// Dasselbe in Portionen: gibt nach gut 3 ms kurz ab
export function* netzSchritte(f, lo, hi, h) {
  let zeit = performance.now(); const satt = () => performance.now() - zeit > 3;
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const w = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], N = [];
  const K = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { if (satt()) { yield; zeit = performance.now(); } for (let i = 0; i < nx; i++) w[K(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); }
  let sx, sy, sz, n;
  const kante = (i, j, k, a, b, c, d, e, g) => {
    const u = w[K(i + a, j + b, k + c)], v = w[K(i + d, j + e, k + g)];
    if (u < 0 === v < 0) return;
    const t = u / (u - v); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c + (g - c) * t; n++;
  };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    if (!i && satt()) { yield; zeit = performance.now(); }
    sx = sy = sz = n = 0;
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { kante(i, j, k, 0, a, b, 1, a, b); kante(i, j, k, a, 0, b, a, 1, b); kante(i, j, k, a, b, 0, a, b, 1); }
    if (!n) continue;
    let x = lo[0] + (i + sx / n) * h, y = lo[1] + (j + sy / n) * h, z = lo[2] + (k + sz / n) * h;
    for (let r = 0; r < 3; r++) {
      const e = .004, d = f(x, y, z), gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), q = max(gx * gx + gy * gy + gz * gz, 1e-9);
      const s = d * 2 * e / q; x -= klemme(gx * s, -h, h); y -= klemme(gy * s, -h, h); z -= klemme(gz * s, -h, h);
    }
    id[K(i, j, k)] = P.length / 3; P.push(x, y, z);
    const e = .006, a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1;
    N.push(a / l, b / l, c / l);
  }
  const viereck = (a, b, c, d, um) => { if (um) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = w[K(i, j, k)] < 0;
    if (o !== w[K(i + 1, j, k)] < 0) viereck(id[K(i, j - 1, k - 1)], id[K(i, j, k - 1)], id[K(i, j, k)], id[K(i, j - 1, k)], !o);
    if (o !== w[K(i, j + 1, k)] < 0) viereck(id[K(i - 1, j, k - 1)], id[K(i - 1, j, k)], id[K(i, j, k)], id[K(i, j, k - 1)], !o);
    if (o !== w[K(i, j, k + 1)] < 0) viereck(id[K(i - 1, j - 1, k)], id[K(i, j - 1, k)], id[K(i, j, k)], id[K(i - 1, j, k)], !o);
  }
  return { P, N, I };
}

function baueNetz() {
  const pos = [], nor = [], extra = [], gi = [], gw = [], index = [];
  // weg = Punkte, die unter einem anderen Teil verschwinden, werden gar nicht erst gezeichnet
  const dazu = ({ P, N, I }, stoff, gewicht, weg) => {
    const m = P.length / 3, start = pos.length / 3, tot = new Uint8Array(m), benutzt = new Uint8Array(m), neu = new Uint32Array(m), rest = [];
    if (weg) for (let i = 0; i < m; i++) tot[i] = weg(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    for (let i = 0; i < I.length; i += 3) if (!(tot[I[i]] && tot[I[i + 1]] && tot[I[i + 2]])) { rest.push(I[i], I[i + 1], I[i + 2]); benutzt[I[i]] = benutzt[I[i + 1]] = benutzt[I[i + 2]] = 1; }
    let n = 0;
    for (let i = 0; i < m; i++) {
      if (!benutzt[i]) continue;
      neu[i] = start + n++;
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3], b = N[i * 3 + 1], c = N[i * 3 + 2];
      pos.push(x, y, z); nor.push(a, b, c);
      let ao = 0; for (const [r, g] of [[.05, .4], [.12, .35], [.25, .25]]) ao += g * klemme(alles(x + a * r, y + b * r, z + c * r) / r, 0, 1);
      extra.push(stoff, ao);
      const w = gewicht(x, y, z).sort((p, q) => q[1] - p[1]).slice(0, 4); while (w.length < 4) w.push([0, 0]);
      const su = w[0][1] + w[1][1] + w[2][1] + w[3][1];
      for (const e of w) { gi.push(e[0]); gw.push(e[1] / su); }
    }
    for (const i of rest) index.push(neu[i]);
  };
  const haut = (x, y, z) => {
    const je = {};
    for (const [g, f] of TEILE) je[g] = max(je[g] || 0, 1 / (max(f(x, y, z), 0) + .035) ** 4);
    return Object.entries(je).map(([g, w]) => [NR[g], w]);
  };
  const kopf = () => [[NR.kopf, 1]];
  dazu(netz(koerperForm, [-1.02, -.05, -.7], [1.02, 2.36, .46], .05), 0, haut, (x, y, z) => pulli(x, y, z) < -.02 || maul(x, y, z) < -.03);
  dazu(netz(pulli, [-.64, .54, -.54], [.64, 1.52, .56], .047), 1, haut);
  dazu(netz(schal, [-.46, 1.12, -.48], [.46, 1.6, .44], .037), 6, haut, (x, y, z) => koerperForm(x, y, z) < -.02);
  dazu(netz(maul, [-.4, 1.46, .08], [.4, 2.14, .78], .036), 2, kopf, (x, y, z) => koerperForm(x, y, z) < -.03);
  dazu(netz(mund, [-.32, 1.56, .08], [.32, 1.88, .7], .034), 7, kopf, (x, y, z) => maul(x, y, z) < -.02);
  for (const [s, m] of [["L", 1], ["R", -1]]) {
    dazu(netz(ohr, [m > 0 ? .2 : -.72, 1.92, -.14], [m > 0 ? .72 : -.2, 2.36, .12], .027), 4, (x) => { const w = glatt(.27, .36, abs(x)); return [[NR["ohr" + s], w + 1e-4], [NR.kopf, 1 - w]]; }, (x, y, z) => koerperForm(x, y, z) < -.02);
    dazu(netz(horn, [m > 0 ? .03 : -.31, 2.14, -.18], [m > 0 ? .31 : -.03, 2.64, .15], .032), 5, (x, y) => { const w = glatt(2.2, 2.4, y); return [[NR["horn" + s], w + 1e-4], [NR.kopf, 1 - w]]; }, (x, y, z) => koerperForm(x, y, z) < -.02);
    // Auge
    const k = new T.SphereGeometry(1, 22, 14), P = [...k.attributes.position.array], N = [], C = [.142 * m, 2.145, .27], R = [.14, .155, .125];
    for (let i = 0; i < P.length; i += 3) { const v = [0, 1, 2].map((a) => P[i + a] / R[a]), l = hypot(...v); for (let a = 0; a < 3; a++) { N.push(v[a] / l); P[i + a] = C[a] + P[i + a] * R[a]; } }
    dazu({ P, N, I: [...k.index.array] }, 3, kopf, (x, y, z) => koerperForm(x, y, z) < -.02);
    // Lidstrich mit zwei Wimpern
    const strich = (punkte, dick, n) => {
      const kurve = new T.CatmullRomCurve3(punkte), r = new T.TubeGeometry(kurve, n, 1, 6), p = r.attributes.position.array, q = r.attributes.normal.array, c = new T.Vector3();
      for (let i = 0; i <= n; i++) { kurve.getPointAt(i / n, c); const d = dick * (.25 + .75 * sqrt(sin(PI * (.06 + .88 * i / n)))); for (let j = 0; j < 7; j++) { const o = (i * 7 + j) * 3; p[o] = c.x + q[o] * d; p[o + 1] = c.y + q[o + 1] * d; p[o + 2] = c.z + q[o + 2] * d; } }
      dazu({ P: [...p], N: [...q], I: [...r.index.array] }, 8, kopf);
    };
    const aufAuge = (w, b) => new T.Vector3(C[0] + m * cos(w) * R[0] * 1.05 * cos(b), C[1] + sin(w) * R[1] * 1.05 * cos(b), C[2] + sin(b) * R[2] * 1.1);
    strich([.06, .25, .5, .75, .93].map((t) => aufAuge(t * PI, .42)), .0145, 12);
    for (const w of [.12, .34]) { const a = aufAuge(w, .42), b = a.clone().add(new T.Vector3(m * cos(w + .25) * .062, sin(w + .25) * .062 + .012, .01)); strich([a, a.clone().lerp(b, .5).add(new T.Vector3(0, -.006, 0)), b], .011, 4); }
  }
  const g = new T.BufferGeometry(), dran = (name, a, n) => g.setAttribute(name, new T.Float32BufferAttribute(a, n));
  dran("position", pos, 3); dran("normal", nor, 3); dran("aStoff", extra, 2); g.userData = { gi, gw };
  g.setIndex(index);
  return g;
}


export const LICHT = /* glsl */`uniform vec3 fOben,fHor,fDunkel,fSonne,fSun;uniform float fNacht,fZeit;
// Tageslicht der Landschaft, aber so gemischt, dass die Figur immer farbig und gut lesbar bleibt
vec3 licht(vec3 alb,vec3 N,vec3 V,float ao,float flaum){
 vec3 himmel=mix(vec3(1.),mix(fHor,fOben,.35)*1.25,.38),boden=mix(vec3(.62,.56,.66),fDunkel*1.3,.35);
 vec3 l=mix(boden,himmel,N.y*.5+.5)*mix(.52,.58,fNacht);
 vec3 F=normalize(V+vec3(-.45,.75,0.));
 l+=mix(vec3(1.,.96,.9),vec3(.72,.82,1.),fNacht)*.72*pow(max(dot(N,F)*.5+.5,0.),2.8);
 float s=dot(N,fSun);l+=fSonne*.42*smoothstep(-.35,1.,s);
 l*=mix(vec3(.50,.40,.50),vec3(1.),ao);
 vec3 c=alb*l;float r=1.-max(dot(N,V),0.);
 float gegen=smoothstep(-.7,.3,s);
 c+=(alb*.6+.06)*pow(r,1.7)*flaum*.42*ao;
 c+=fSonne*gegen*(pow(r,2.8)*.95+pow(r,1.3)*.14)*mix(.75,1.,flaum)*(.35+.65*ao);
 return c;}
`;
const KOERPER = LICHT + /* glsl */`
uniform highp sampler3D uFell;uniform float uLid,uFroh,fSchal,sAusgabe;uniform float uSchiel,uMund;uniform vec2 uBlick;uniform vec3 uSchal,uSchal2;
varying vec3 vR,vN,vV,vRN,vVR;varying vec2 vS;
float kante(float a,float x){float w=fwidth(x)*.8+1e-4;return smoothstep(a-w,a+w,x);}
// Maschen: kleine V-Formen, verschwinden in der Ferne
float maschen(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));float x=fract(p.x)-.5;float y=fract(p.y+abs(x)*1.1);
 float m=smoothstep(0.,.35,y)*smoothstep(1.,.65,y)*smoothstep(.02,.16,abs(x))*smoothstep(.5,.36,abs(x));return mix(m,.42,smoothstep(.22,.6,w));}
vec3 figurFarbe(){
 if(vS.x>5.5&&vS.x<6.5&&fSchal<.5)discard;
 vec3 N=normalize(vN),V=normalize(vV),R=vR,c;float ao=vS.y,fl=1.,st=vS.x+.5,ax=abs(R.x),glanz=0.;
 float fein=texture(uFell,R*vec3(3.1,2.2,3.1)).g*.6+texture(uFell,R.zxy*6.3).g*.4;
${PELZ_SIEB} const vec3 BRAUN=vec3(.60,.27,.105),DUNKEL=vec3(.44,.17,.06),CREME=vec3(.985,.92,.80),SAND=vec3(.87,.63,.33);
 if(st<1.){ // Fell; dunkler, wo es im Schal verschwindet
  ao*=mix(.62,1.,smoothstep(1.36,1.56,R.y)+step(R.y,1.2)+step(.3,ax));
  float d=texture(uFell,(R+vec3(.03,.11,.07))*vec3(.9,.86,.9)).r*.5;
  float f=smoothstep(.052,.088,d+(fein-.5)*.012);
  c=mix(CREME,mix(BRAUN*1.12,DUNKEL,smoothstep(.1,.42,d)),f);
  float voll=max(max(1.-kante(.185,R.y),kante(.745,ax)),kante(.40,-R.z)*(1.-kante(.75,R.y)));
  c=mix(c,mix(DUNKEL,BRAUN*1.06,.65),voll);
  c*=.86+.28*fein;
 }else if(st<2.){ // Strickpulli
  bool arm=ax>.41&&R.y>1.;float h=arm?ax:R.y;
  vec2 m=arm?vec2(atan(R.z,R.y-1.16)*4.5,ax*30.):vec2(atan(R.x,R.z)*16.,R.y*30.);
  float k=maschen(m);c=vec3(.985,.945,.86);
  const vec3 r1=vec3(.93,.33,.36),r2=vec3(1.,.70,.22),r3=vec3(.16,.66,.63),r4=vec3(.49,.38,.80);
  if(arm){c=mix(c,r3,kante(.435,h)*(1.-kante(.462,h)));c=mix(c,r2,kante(.468,h)*(1.-kante(.492,h)));c=mix(c,r1,kante(.497,h));}
  else{
   float z=abs(fract(m.x*.5)-.5)*.045;
   c=mix(c,r1,1.-kante(.712,h));
   c=mix(c,r2,kante(.742,h)*(1.-kante(.775,h)));
   c=mix(c,r3,kante(.80+z,h)*(1.-kante(.842+z,h)));
   c=mix(c,r4,kante(.882,h)*(1.-kante(.922,h)));
   vec2 q=vec2(fract(m.x*.25+.5)-.5,(h-.985)*7.);float t=length(q)-.17; // Tropfenreihe
   t=min(t,max(abs(q.x)*1.5+q.y-.42,-q.y));c=mix(c,mix(r1,r2,step(.5,fract(m.x*.125+.25))),1.-smoothstep(-.02,.05,t));
   c=mix(c,r4,kante(1.062,h)*(1.-kante(1.085,h)));
   c=mix(c,r3,kante(1.105+z,h)*(1.-kante(1.14+z,h)));
   c=mix(c,r2,kante(1.178,h)*(1.-kante(1.206,h)));
  }
  float rip=(!arm&&h<.712)||(arm&&h>.497)?.5+.5*sin(m.x*6.283):k*1.2;
  c*=.70+.38*rip+.07*fein;fl=.75;
 }else if(st<3.){ // Schnauze
  c=vec3(.99,.955,.90);float o=R.y+.16*ax*ax+(fein-.5)*.006;
  c=mix(c,vec3(.90,.68,.40),smoothstep(1.945,1.965,o));
  float l=length(vec3(ax-.088,(R.y-2.)*.9,R.z-.635));c=mix(vec3(.36,.15,.07),c,smoothstep(.030,.042,l));
  c=mix(c,vec3(1.,.60,.55),.55*(1.-smoothstep(.02,.1,length(vec3(ax-.262,R.y-1.875,(R.z-.53)*.6)))));
  c*=.93+.13*fein;float mo=R.y-1.05*R.x*R.x;c=mix(c,vec3(.30,.05,.09),smoothstep(.05,.3,uMund)*smoothstep(1.66,1.685,mo)*smoothstep(1.745,1.72,mo)*step(R.z,.63)*step(.2,R.z));
 }else if(st<4.){ // Augen; q ist auf beiden Seiten gespiegelt gleich (x nach außen)
  vec3 q=normalize(vec3((ax-.142)/.14,(R.y-2.145)/.155,(R.z-.27)/.125));
  float sx=sign(R.x);vec3 g=normalize(vec3(uBlick.x*sx-.13-uSchiel,uBlick.y-.02,1.)),vr=normalize(vVR);vr.x*=sx;
  float a0=acos(clamp(dot(q,g),-1.,1.)),w=fwidth(a0)*1.1;
  // Hornhaut: der Blickstrahl bricht und trifft die Iris erst dahinter, dadurch liegt sie in der Tiefe
  vec3 d=refract(-vr,q,.72);float tief=max(dot(q,g)-.70,0.)/max(-dot(d,g),.25);vec3 h=q+d*tief,hq=h-g*dot(h,g);float a=mix(a0,length(hq)*1.12,1.-smoothstep(.62,.78,a0));
  float lid=mix(1.25,-.55,uLid),o=q.y+.22*q.z*(1.-uLid),u=mix(-1.3,-.35,uFroh)-.25*q.x*q.x;
  float schatten=smoothstep(.62,-.05,lid-.12-o);   // Schatten unter Lid und Wimpern
  c=mix(vec3(.74,.74,.86),vec3(1.,.995,.98),1.-smoothstep(.75,1.7,a0));c=mix(c,vec3(1.,.80,.76),.45*smoothstep(-.35,-.95,q.x));
  float wi=atan(hq.y,hq.x),faser=texture(uFell,vec3(cos(wi)*1.9,sin(wi)*1.9,a*.55)).g*.65+texture(uFell,vec3(cos(wi)*4.3,sin(wi)*4.3,a*.8+.4)).g*.35;
  vec3 iris=mix(vec3(.90,.52,.17),vec3(.42,.17,.06),smoothstep(.46,.70,a));iris*=.62+.78*smoothstep(.25,.75,faser);
  iris+=vec3(.95,.58,.20)*smoothstep(-.02,-.42,hq.y)*smoothstep(.72,.58,a)*(.35+.5*faser);   // Licht sammelt sich unten in der Iris
  iris*=mix(1.,.30,smoothstep(.60,.70,a));
  c*=1.-.35*smoothstep(.84,.70,a0);c=mix(iris,c,smoothstep(.70-w,.70+w,a));c=mix(vec3(.035,.02,.045),c,smoothstep(.43-w,.47+w,a));
  c*=mix(vec3(1.),vec3(.50,.42,.56),schatten*.85);
  vec3 e=q-g;e.x*=sx;vec2 e1=e.xy-vec2(-.17,.25);e1=vec2(e1.x*.94+e1.y*.34,-e1.x*.34+e1.y*.94)*vec2(1.,.84);float g1=length(e1),g2=length(e.xy-vec2(.20,-.20));
  c=mix(vec3(1.),c,smoothstep(.135-w,.135+w,g1));c=mix(vec3(1.,.97,.92),c,.35+.65*smoothstep(.05-w,.075+w,g2));
  c+=vec3(.55,.62,.75)*.35*smoothstep(.30,.0,abs(length(e.xy)-.50))*smoothstep(.1,.45,e.y)*(1.-smoothstep(.62,.72,a0));   // Himmel spiegelt sich als weicher Bogen
  vec3 haut=mix(BRAUN,SAND,.45)*(.9+.2*fein);haut*=mix(1.12,.72,smoothstep(.0,.5,o-lid)*(1.-uLid));
  float zu=max(kante(lid,o),1.-kante(u,q.y));
  c=mix(c,vec3(1.),.55*smoothstep(.07,.03,abs(q.y-u-.05))*step(.05,uFroh)*(1.-smoothstep(.5,.8,abs(q.x))));   // feuchter Rand am Unterlid
  c=mix(c,vec3(.10,.05,.05),kante(lid-.09,o)*smoothstep(0.,.1,uLid));c=mix(c,haut,zu);glanz=1.-zu;fl=zu;ao=mix(ao,1.,.65);
 }else if(st<5.){ // Ohren
  vec2 p=vec2(ax-.45,R.y-2.13);p=vec2(p.x*.955+p.y*.296,-p.x*.296+p.y*.955)-vec2(.015,0.);
  float d=length(p/vec2(.148,.080));c=mix(BRAUN,SAND,.8);
  if(vRN.z>.0)c=mix(mix(vec3(1.,.80,.74),vec3(.99,.93,.86),smoothstep(.2,.85,d)),c,smoothstep(.90,1.0,d));c*=.88+.24*fein;
 }else if(st<6.){c=mix(SAND,mix(DUNKEL,BRAUN,.6),smoothstep(2.385,2.40,R.y))*(.86+.28*fein);
 }else if(st<7.){ // Schal am Hals
  float a=atan(R.x,R.z);float k=maschen(vec2(R.y*26.,a*9.));c=mix(uSchal,uSchal2,smoothstep(.42,.46,abs(fract(a*1.6)-.5)))*(.68+.48*k+.05*fein);fl=.8;
 }else if(st<8.){c=mix(vec3(.86,.36,.44),vec3(1.,.62,.66),smoothstep(1.70,1.77,R.y));fl=.2;glanz=.15;ao=mix(ao,1.,.6);
 }else{c=vec3(.09,.05,.06);fl=.1;}
 if(st<1.||(st>2.&&st<3.)||(st>4.&&st<6.)){c*=mix(.93,1.04,vPelz)*(.70+.56*haar);fl*=.5;}
 N=normalize(N+(fein-.5)*.16*fl);
 c=licht(c,N,V,ao,fl*(.55+.9*fein));
 if(glanz>0.){vec3 h=normalize(V+normalize(vec3(-.4,.9,.35)));c+=glanz*.35*pow(max(dot(N,h),0.),60.);}
 return c;}`;
const N_SCHAL = 9;
const SCHAL_V = /* glsl */`uniform float fZeit;
uniform float uMass;
uniform vec3 uKette[${N_SCHAL * 2}];varying vec2 vP;varying vec3 vN,vV;
void main(){float s=position.x*float(${N_SCHAL - 2}),i=min(floor(s),float(${N_SCHAL - 3})),f=s-i;int k=int(i)+int(position.z)*${N_SCHAL};
 vec3 a=uKette[k],b=uKette[k+1],c=uKette[k+2],m0=(a+b)*.5,m1=(b+c)*.5;
 vec3 p=mix(mix(m0,b,f),mix(b,m1,f),f),t=normalize(mix(b-m0,m1-b,f)+1e-5);
 float dreh=.75+position.z*.5+.9*sin(position.x*3.2-fZeit*5.+position.z*2.)*position.x;
 vec3 q=normalize(cross(t,vec3(sin(dreh),cos(dreh),.15)));vec3 n=cross(q,t);
 float br=uMass*mix(.062,.105,smoothstep(0.,.35,position.x));p+=q*position.y*br+n*.02*uMass*(1.-position.y*position.y);
 vP=position.xy;vN=n+q*position.y*.45;vV=p-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const SCHAL_F = /* glsl */`uniform float uDeck;
uniform vec3 fOben,fHor,fDunkel,fSonne,fSun;uniform float fNacht,fZeit;
// Tageslicht der Landschaft, aber so gemischt, dass die Figur immer farbig und gut lesbar bleibt
vec3 licht(vec3 alb,vec3 N,vec3 V,float ao,float flaum){
 vec3 himmel=mix(vec3(1.),mix(fHor,fOben,.35)*1.25,.38),boden=mix(vec3(.62,.56,.66),fDunkel*1.3,.35);
 vec3 l=mix(boden,himmel,N.y*.5+.5)*mix(.52,.58,fNacht);
 vec3 F=normalize(V+vec3(-.45,.75,0.));
 l+=mix(vec3(1.,.96,.9),vec3(.72,.82,1.),fNacht)*.72*pow(max(dot(N,F)*.5+.5,0.),2.8);
 float s=dot(N,fSun);l+=fSonne*.42*smoothstep(-.35,1.,s);
 l*=mix(vec3(.50,.40,.50),vec3(1.),ao);
 vec3 c=alb*l;float r=1.-max(dot(N,V),0.);
 float gegen=smoothstep(-.7,.3,s);
 c+=(alb*.6+.06)*pow(r,1.7)*flaum*.42*ao;
 c+=fSonne*gegen*(pow(r,2.8)*.95+pow(r,1.3)*.14)*mix(.75,1.,flaum)*(.35+.65*ao);
 return c;}
uniform vec3 uSchal,uSchal2;varying vec2 vP;varying vec3 vN,vV;
void main(){float s=vP.x;if(s>.92&&abs(fract(vP.y*3.5)-.5)>.34)discard;
 float w=fwidth(s*9.);float b=smoothstep(.30-w,.30+w,abs(fract(s*5.)-.5));vec3 c=mix(uSchal,uSchal2,b);
 float x=fract(vP.y*4.)-.5,y=fract(s*42.+abs(x));c*=mix(.82+.28*smoothstep(0.,.4,y)*smoothstep(1.,.6,y),.93,smoothstep(.1,.5,w));
 vec3 V=-normalize(vV),N=normalize(vN);if(dot(N,V)<0.)N=-N;
 c=licht(c,N,V,1.,.7)+c*fSonne*.22*pow(max(dot(-V,fSun),0.),3.);gl_FragColor=vec4(c,uDeck);
 if(sAusgabe<.5){gl_FragColor.rgb=pow(c,vec3(2.2))*1.25;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }}`;

const MASS = .82, HY = 1.107;
export const LICHTWERTE = { fOben: U.uOben, fHor: U.uHor, fDunkel: U.uDunkel, fSonne: U.uSonne, fSun: U.uSun, fNacht: U.uNacht, fZeit: U.uZeit };
const FARBEN = { uSchal: { value: farbe("EF3E5B") }, uSchal2: { value: farbe("FFD27A") } };
// Gelenke des Laufspiels: [Eltern, x, y, z, Drehung z]. R liegt bei x < 0 (Blick nach -z).
const GEL = { koerper: [null, 0, 0, 0], hals: ["koerper", 0, HY, 0], halsAnker: ["hals", 0, -.14, -.02], kopf: ["hals", 0, 1.625 - HY, .01], gesicht: ["hals", 0, 2.145 * MASS - HY - .08, -.108], schwanz: ["koerper", 0, .7 * MASS, .33 * MASS] };
for (const [n, s] of [["R", -1], ["L", 1]]) {
  GEL["ohr" + n] = ["hals", s * .3 * MASS, 2.08 * MASS - HY, .02 * MASS];
  GEL["arm" + n] = ["koerper", s * .32 * MASS, 1.17 * MASS, 0]; GEL["neig" + n] = ["arm" + n, 0, 0, 0, s * .5]; GEL["hand" + n] = ["neig" + n, 0, -.24 * MASS, 0];
  GEL["bein" + n] = ["koerper", s * .18 * MASS, .52 * MASS, 0]; GEL["knie" + n] = ["bein" + n, 0, -.2 * MASS, 0];
}
const KNOCHEN = ["koerper", "hals", "schwanz", "ohrR", "ohrL", "neigR", "handR", "neigL", "handL", "beinR", "knieR", "beinL", "knieL"];
// Gelenk in Farbenwind → Knochen hier (links und rechts tauschen durch die halbe Drehung)
const ZU = { huefte: "koerper", brust: "koerper", hals: "hals", kopf: "hals", hornL: "hals", hornR: "hals", ohrL: "ohrR", ohrR: "ohrL", armL: "neigR", handL: "handR", armR: "neigL", handR: "handL", beinL: "beinR", knieL: "knieR", fussL: "knieR", beinR: "beinL", knieR: "knieL", fussR: "knieL", schwanz: "schwanz", quaste: "schwanz" };
let NETZ = null, BAND = null;
function vorbereiten() {
  const g = baueNetz(), { gi, gw } = g.userData, p = g.attributes.position, n = g.attributes.normal, m = p.count, si = new Uint16Array(m * 4), sw = new Float32Array(m * 4), P = new Float32Array(m * 3), N = new Float32Array(m * 3);
  for (let i = 0; i < m; i++) {
    P.set([-p.getX(i) * MASS, p.getY(i) * MASS, -p.getZ(i) * MASS], i * 3); N.set([-n.getX(i), n.getY(i), -n.getZ(i)], i * 3);
    const je = new Map(); for (let k = i * 4; k < i * 4 + 4; k++) if (gw[k] > 0) { const z = KNOCHEN.indexOf(ZU[NAMEN[gi[k]]]); je.set(z, (je.get(z) || 0) + gw[k]); }
    let o = i * 4; for (const [z, w] of je) { si[o] = z; sw[o++] = w; }
  }
  g.setAttribute("aOrt", p); g.setAttribute("aRuhe", n); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3));
  g.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4)); g.userData = { geteilt: true };
  const M = MASS, d = (x, y, w) => new T.Matrix4().makeRotationZ(w).multiply(new T.Matrix4().makeTranslation(-x * M, -y * M, 0)), frei = {};
  for (const [k, [e, x, y, z]] of Object.entries(GEL)) { const v = new T.Vector3(x, y, z); if (e) v.add(frei[e]); frei[k] = v; }
  const inv = KNOCHEN.map((k) => { const s = k.endsWith("R") ? -1 : 1; return /^neig/.test(k) ? d(s * .32, 1.17, -s * PI / 2) : /^hand/.test(k) ? d(s * .56, 1.15, -s * PI / 2) : new T.Matrix4().makeTranslation(...frei[k].clone().negate().toArray()); });
  const a = new T.PlaneGeometry(1, 2, 24, 4); a.translate(.5, 0, 0); const b = a.clone().translate(0, 0, 1); BAND = new T.BufferGeometry();
  BAND.setAttribute("position", new T.Float32BufferAttribute([...a.attributes.position.array, ...b.attributes.position.array], 3));
  BAND.setIndex([...a.index.array, ...[...a.index.array].map((i) => i + a.attributes.position.count)]);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.6); g.boundingBox = new T.Box3(new T.Vector3(-.5, 0, -.65), new T.Vector3(.5, 2.12, .5));
  NETZ = { g: pelz(g, (s) => s < .5 || s === 2 || (s > 3.5 && s < 5.5)), inv };
}
// Unterkiefer klappt um die Mundwinkel nach unten, die Zunge folgt halb
const MUND_V = `
 if(aStoff.x>1.5&&aStoff.x<2.5||aStoff.x>6.5&&aStoff.x<7.5){float zg=aStoff.x>6.5?1.:0.,kl=smoothstep(.12,.50,aOrt.z)*(zg>.5?.55:smoothstep(1.735,1.665,aOrt.y-1.05*aOrt.x*aOrt.x)*step(aOrt.z,.60))*uMund;transformed.y-=kl*.125*${.82};transformed.z+=kl*.035;}`;
function stoff(STIL, fell) {
  const eigen = { uLid: { value: .13 }, uFroh: { value: .2 }, uBlick: { value: new T.Vector2() }, uSchiel: { value: 0 }, uMund: { value: 0 }, fSchal: { value: 1 } }, m = new T.MeshBasicMaterial(), ur = m.clone;
  m.onBeforeCompile = (sh) => {
    STIL.haken(sh); Object.assign(sh.uniforms, LICHTWERTE, FARBEN, eigen, { uFell: fell });
    sh.vertexShader = PELZ_V + "uniform float uMund;attribute vec3 aOrt,aRuhe;attribute vec2 aStoff;varying vec3 vR,vN,vV,vRN,vVR;varying vec2 vS;\n" + sh.vertexShader.replace("#include <begin_vertex>", PELZ_VERSATZ + MUND_V).replace("#include <fog_vertex>", `#include <fog_vertex>
      vR=aOrt;vRN=aRuhe;vS=aStoff;vN=inverseTransformDirection(transformedNormal,viewMatrix);vV=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;
      vVR=(transpose(mat3(modelMatrix*skinMatrix))*vV)*vec3(-1.,1.,-1.);`);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", PELZ_F + KOERPER.replace(",sAusgabe;", ";") + "\nvoid main() {\nvec3 fC=figurFarbe()*.95;{vec3 h=max(fC-.72,0.);fC=min(fC,vec3(.72))+.25*(1.-exp(-h/.25));}")
      .replace("#include <opaque_fragment>", "outgoingLight=pow(max(fC,0.),vec3(2.2))*1.25;\n#include <opaque_fragment>")
      .replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\nif(sAusgabe>.5)gl_FragColor.rgb=fC;");
  };
  m.customProgramCacheKey = () => "froebelinchen";
  m.clone = function () { const n = ur.call(this); n.onBeforeCompile = this.onBeforeCompile; n.customProgramCacheKey = this.customProgramCacheKey; n.clone = this.clone; return n; };
  return { m, eigen };
}
export const netzVorab = () => { if (!NETZ) vorbereiten(); };
export function froebelinchen(_, STIL, fell) {
  if (!NETZ) vorbereiten();
  const G = { gruppe: new T.Group() };
  for (const [n, [e, x, y, z, rz = 0]] of Object.entries(GEL)) { const g = G[n] = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz; (e ? G[e] : G.gruppe).add(g); }
  const { m, eigen } = stoff(STIL, fell), k = new T.SkinnedMesh(NETZ.g, m), gel = KNOCHEN.map((n) => G[n]), sk = new T.Skeleton(gel, NETZ.inv), neu = sk.update.bind(sk);
  // Ausgeblendete Gliedmaßen (Boot, Cockpit) schrumpfen auf ihr Gelenk
  sk.update = () => { neu(); gel.forEach((g, i) => { for (let o = g; o && o !== G.gruppe; o = o.parent) if (!o.visible) { const b = sk.boneMatrices, w = o.matrixWorld.elements; b.fill(0, i * 16, i * 16 + 16); b[i * 16 + 12] = w[12]; b[i * 16 + 13] = w[13]; b[i * 16 + 14] = w[14]; b[i * 16 + 15] = 1; } }); };
  k.bind(sk, new T.Matrix4()); k.boundingBox = NETZ.g.boundingBox; k.boundingSphere = NETZ.g.boundingSphere; k.frustumCulled = false; k.castShadow = true; pelzSchatten(k); k.raycast = () => {}; G.gruppe.add(k);
  // Schalenden: zwei Ketten in Weltkoordinaten, vom Fahrtwind getragen (Rechnung wie in Farbenwind)
  const kette = Array.from({ length: N_SCHAL * 2 }, () => new T.Vector3()), alt = kette.map(() => new T.Vector3()), bu = { ...LICHTWERTE, ...FARBEN, uKette: { value: kette }, uMass: { value: MASS }, uDeck: { value: 1 } };
  const band = new T.Mesh(BAND, new T.ShaderMaterial({ uniforms: bu, vertexShader: SCHAL_V, fragmentShader: SCHAL_F, side: T.DoubleSide }));
  band.frustumCulled = false; band.raycast = () => {}; G.gruppe.add(band);
  const an = new T.Vector3(), vor = new T.Vector3(), tempo = new T.Vector3(), mitte = new T.Vector3(), roh = new T.Vector3(); let zuletzt = 0, zeit = 0;
  band.onBeforeRender = (r, s, kam, geo, mat) => {
    const jetzt = performance.now(), M = G.koerper.matrixWorld.getMaxScaleOnAxis() * MASS; let dt = (jetzt - zuletzt) / 1000;
    mat.uniforms.uKette.value = kette; mat.uniforms.uMass.value = M; mat.uniforms.uDeck.value = mat.opacity; mat.uniformsNeedUpdate = true; if (dt < .004) return;
    zuletzt = jetzt; an.set(.13 * MASS, 1.36 * MASS - HY, .33 * MASS).applyMatrix4(G.hals.matrixWorld); mitte.set(0, 1.05 * MASS, 0).applyMatrix4(G.koerper.matrixWorld);
    if (dt > .4 || an.distanceTo(vor) > 2.5) { for (let i = 0; i < kette.length; i++) { const j = i % N_SCHAL; alt[i].copy(kette[i].set(an.x + j * .02, an.y - j * .06, an.z + j * .08)); } vor.copy(an); tempo.set(0, 0, 0); return; }
    dt = min(dt, .05); tempo.lerp(roh.copy(an).sub(vor).divideScalar(dt).clampLength(0, 20), 1 - exp(-dt * 8));
    const tw = min(tempo.length() / 16, 1.2), n = Math.ceil(dt / .0125), d = dt / n, zug = 1 - exp(-d * 3.2), glied = .135 * M;
    for (let q = 1; q <= n; q++) {
      zeit += d; roh.lerpVectors(vor, an, q / n); const wx = tempo.x * .12 + .5 * sin(zeit * .8), wy = tempo.y * .3, wz = tempo.z * .12 + .3;
      for (let c = 0; c < 2; c++) for (let i = 0; i < N_SCHAL; i++) {
        const p = kette[c * N_SCHAL + i], a = alt[c * N_SCHAL + i]; if (!i) { p.copy(roh); p.x += c * .05 * M; a.copy(p); continue; }
        const t = zeit * (5 + tw * 5) - i * .85 + c * 1.7, bo = .35 + tw * 1.3; let ux = (p.x - a.x) / d, uy = (p.y - a.y) / d, uz = (p.z - a.z) / d; a.copy(p);
        ux += (wx + bo * sin(t) - ux) * zug; uy += (wy + bo * .8 * cos(t * .83) + 2.6 * tw - uy) * zug - 6.5 * d; uz += (wz - uz) * zug;
        const l = hypot(ux, uy, uz), g = l > 24 ? 24 / l : 1; p.x += ux * g * d; p.y += uy * g * d; p.z += uz * g * d;
        const dx = p.x - mitte.x, dy = (p.y - mitte.y) * .62, dz = p.z - mitte.z, e = hypot(dx, dy, dz), R = .52 * M; if (e < R) { const s = (R - e) / (e || 1); p.x += dx * s; p.y += dy * s; p.z += dz * s; }
        const o = kette[c * N_SCHAL + i - 1], ex = p.x - o.x, ey = p.y - o.y, ez = p.z - o.z, h = glied / (hypot(ex, ey, ez) || 1); p.set(o.x + ex * h, o.y + ey * h, o.z + ez * h);
      }
    }
    vor.copy(an);
  };
  G.schal = (an) => { eigen.fSchal.value = an ? 1 : 0; band.visible = an; };
  G.schal.enden = (an) => { if (an) band.layers.enable(0); else band.layers.disable(0); };   // beim Einpacken stecken die Enden unter dem Papier
  G.blick = (x, y, schiel = 0) => { eigen.uBlick.value.set(-x, y); eigen.uSchiel.value = schiel; }; G.froh = (v) => { eigen.uFroh.value = v; }; G.mund = (v) => { eigen.uMund.value = v; };
  // lauf.js blinzelt über scale.y (1 offen, .12 zu, 1.25 erschrocken)
  let wert = 1; G.augen = [{ userData: { y: 1 }, scale: { get y() { return wert; }, set y(v) { wert = v; eigen.uLid.value = v > 1 ? 0 : klemme(.13 + (1 - v) / .88 * .87, 0, 1); } } }];
  return G;
}

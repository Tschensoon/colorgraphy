// Fröbelinchens Freunde: alle übrigen Figuren im selben Stil wie Fröbelinchen aus Farbenwind (stil-froebelinchen.js):
// ein Netz aus weichen Formen, große Augen, Strickpulli, dasselbe Licht. Modellraum wie dort: Blick +z, Arme zur Seite.
import { T, U, GLSL, farbe as hex, klemme } from "./kern.js";
import { fertig } from "./netze.js";
import { ell, kap, weichMin, weichMax, glatt, TEILE, netz, LICHT, LICHTWERTE } from "./figur-giraffe.js";
const { sin, cos, abs, min, max, sqrt, hypot, PI } = Math;
const fc = {}, F = (h) => fc[h] ||= hex(h.replace("#", "")).toArray();
const V = (k, ...p) => (x, y, z) => { let d = p[0](x, y, z); for (let i = 1; i < p.length; i++) d = weichMin(d, p[i](x, y, z), k); return d; };
const ohne = (a, b, k) => (x, y, z) => weichMax(a(x, y, z), -b(x, y, z), k);
const spiegel = (f) => (x, y, z) => f(abs(x), y, z);
const kette = (k, ...q) => V(k, ...q.slice(1).map((b, i) => kap(q[i][0], q[i][1], q[i][2], b[0], b[1], b[2], q[i][3], b[3])));

// ---------- Stoffe im Shader ----------
export const STOFFE = { STRICK: 1, GLATT: 2, JEANS: 5, HAAR: 9 };
const FELL = 0, STRICK = 1, GLATT = 2, AUGE = 3, HAUT = 4, JEANS = 5, SCHAL = 6, MUND = 7, STRICH = 8, HAAR = 9, TUCH = 10, RINGEL = 11, KARO = 12, PUNKTE = 13, STEPP = 14, BLUMEN = 15;
const STOFF_F = LICHT + /* glsl */`
uniform highp sampler3D uFell;uniform float uLid,uFroh,fSchal,uMotiv,uFarbe,uBlitz;uniform vec3 uSchal,uSchal2,uP[5];
varying vec3 vR,vN,vV,vA,vB;varying vec3 vS;
float kante(float a,float x){float w=fwidth(x)*.8+1e-4;return smoothstep(a-w,a+w,x);}
float maschen(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));float x=fract(p.x)-.5;float y=fract(p.y+abs(x)*1.1);
 float m=smoothstep(0.,.35,y)*smoothstep(1.,.65,y)*smoothstep(.02,.16,abs(x))*smoothstep(.5,.36,abs(x));return mix(m,.42,smoothstep(.22,.6,w));}
vec3 figurFarbe(){
 float st=vS.x+.5;if(st>6.&&st<7.&&fSchal<.5)discard;
 vec3 N=normalize(vN),V=normalize(vV),R=vR,c;float ao=vS.y,d=vS.z,fl=1.,ax=abs(R.x),glanz=0.;
 float fein=texture(uFell,R*vec3(3.1,2.2,3.1)).g*.6+texture(uFell,R.zxy*6.3).g*.4;
 if(st<1.){c=mix(vA,vB,smoothstep(-.012,.012,d+(fein-.5)*.035))*(.86+.28*fein);
 }else if(st<2.){
  bool arm=ax>.41&&R.y>1.;float h=arm?ax:R.y;
  vec2 m=arm?vec2(atan(R.z,R.y-1.16)*4.5,ax*30.):vec2(atan(R.x,R.z)*16.,R.y*30.);
  float k=maschen(m);c=uP[0];
  if(arm){c=mix(c,uP[3],kante(.435,h)*(1.-kante(.462,h)));c=mix(c,uP[2],kante(.468,h)*(1.-kante(.492,h)));c=mix(c,uP[1],kante(.497,h));}
  else{
   float z=abs(fract(m.x*.5)-.5)*.045;
   c=mix(c,uP[1],1.-kante(.712,h));
   c=mix(c,uP[2],kante(.742,h)*(1.-kante(.775,h)));
   if(uMotiv<2.5)c=mix(c,uP[3],kante(.80+z,h)*(1.-kante(.842+z,h)));
   c=mix(c,uP[4],kante(.882,h)*(1.-kante(.922,h)));
   vec2 q=vec2(fract(m.x*.25+.5)-.5,(h-.985)*7.);float t;
   if(uMotiv<.5){t=length(q)-.17;t=min(t,max(abs(q.x)*1.5+q.y-.42,-q.y));}                       // Tropfen
   else if(uMotiv<1.5){vec2 p=vec2(abs(q.x),q.y+.05);t=max(p.x+abs(p.y)-.3,-1.);t=min(t,length(p-vec2(.13,.13))-.16);t=max(t,q.y-.32);} // Herzen
   else if(uMotiv<2.5){t=abs(q.x)*1.25+abs(q.y)-.36;}                                                // Rauten
   else t=length(q)-.24;                                                                            // Punkte
   c=mix(c,mix(uP[1],uP[2],step(.5,fract(m.x*.125+.25))),1.-smoothstep(-.02,.05,t));
   c=mix(c,uP[4],kante(1.062,h)*(1.-kante(1.085,h)));
   if(uMotiv<2.5)c=mix(c,uP[3],kante(1.105+z,h)*(1.-kante(1.14+z,h)));
   c=mix(c,uP[2],kante(1.178,h)*(1.-kante(1.206,h)));
  }
  float rip=(!arm&&h<.712)||(arm&&h>.497)?.5+.5*sin(m.x*6.283):k*1.2;
  c*=.80+.25*rip+.05*fein;fl=.75;
 }else if(st<3.){c=mix(vA,vB,smoothstep(-.008,.008,d))*(.95+.1*fein);fl=.25;glanz=.8;
 }else if(st<4.){ // R ist hier der Punkt auf der Einheitskugel, x nach außen
  vec3 q=normalize(R),g=normalize(vec3(-.13,-.02,1.));
  float a=acos(clamp(dot(q,g),-1.,1.)),w=fwidth(a);
  c=mix(vec3(.80,.80,.88),vec3(1.),1.-smoothstep(.9,2.,a));
  vec3 iris=mix(vA*1.05,vA*.45,smoothstep(.45,.70,a));iris=mix(iris,min(vA*1.5+.08,vec3(1.)),smoothstep(-.05,-.5,q.y-g.y)*.7);
  c=mix(iris,c,smoothstep(.70-w,.70+w,a));c=mix(vec3(.05,.03,.05),c,smoothstep(.46-w,.46+w,a));
  vec3 e=q-g;e.x*=d;float g1=length(e.xy-vec2(-.17,.24)),g2=length(e.xy-vec2(.19,-.19));
  c=mix(vec3(1.),c,smoothstep(.135-w,.135+w,g1));c=mix(vec3(1.),c,.25+.75*smoothstep(.065-w,.065+w,g2));
  float lid=mix(1.25,-.55,uLid),o=q.y+.22*q.z*(1.-uLid),u=mix(-1.3,-.35,uFroh)-.25*q.x*q.x;
  float zu=max(kante(lid,o),1.-kante(u,q.y));
  c=mix(c,vec3(.10,.05,.05),kante(lid-.09,o)*smoothstep(0.,.1,uLid));c=mix(c,vB*(.9+.2*fein),zu);glanz=1.-zu;fl=zu;ao=mix(ao,1.,.65);
 }else if(st<5.){c=mix(vA,vB,smoothstep(-.05,.05,d)*.6)*(.98+.04*fein);fl=.35;ao=mix(ao,1.,.25);
 }else if(st<6.){float w=max(fwidth(R.x),fwidth(R.y))*60.;c=mix(vA,vB,kante(0.,d))*(.93+.14*fein+(.5-smoothstep(.2,.8,fract((R.y+atan(R.z,ax-.1)*.05)*38.)))*.09*(1.-clamp(w,0.,1.)));fl=.5;
 }else if(st<7.){float a=atan(R.x,R.z);float k=maschen(vec2(R.y*26.,a*9.));c=mix(uSchal,uSchal2,smoothstep(.42,.46,abs(fract(a*1.6)-.5)))*(.78+.34*k);fl=.8;
 }else if(st<8.){c=mix(vA,vB,smoothstep(0.,.07,d));fl=.2;glanz=.15;ao=mix(ao,1.,.6);
 }else if(st<9.){c=vA;fl=.1;
 }else if(st>10.){ // gewebte Stoffe: Muster laufen um Rumpf und Ärmel
  bool arm=ax>.41&&R.y>1.;vec2 m=arm?vec2(atan(R.z,R.y-1.16)*.13,ax):vec2(atan(R.x,R.z)*.42,R.y);fl=.4;
  float w=max(fwidth(m.y),.0015);
  if(st<11.)c=mix(vA,vB,smoothstep(-.006,.006,d));
  else if(st<12.){float s=abs(fract(m.y/.115)-.5)*.115;c=mix(vA,vB,smoothstep(.030-w,.030+w,s));}
  else if(st<13.){vec2 q=abs(fract(m/.15)-.5)*.15;float u=smoothstep(.038-w,.038+w,q.x),v=smoothstep(.038-w,.038+w,q.y);c=mix(vA,vB,(u+v)*.5);
   float l=min(q.x,q.y);c=mix(c,vec3(1.,.93,.80),.55*(1.-smoothstep(.004,.004+w,l)));}
  else if(st<14.){vec2 q=m/.105;q.x+=.5*mod(floor(q.y),2.);float l=length(fract(q)-.5)*.105;c=mix(vB,vA,smoothstep(.024-w,.024+w,l));}
  else if(st<15.){float s=fract(m.y/.125),k=sin(s*3.1416);c=mix(vA,vB,smoothstep(-.006,.006,d))*(.62+.46*pow(k,.45));N=normalize(N+vec3(0.,(s-.5)*.9,0.));glanz=.45;fl=.15;}
  else{vec2 q=m/.2;q.x+=.5*mod(floor(q.y),2.);vec2 p=(fract(q)-.5)*.2;float a=atan(p.y,p.x)+floor(q.y)*1.3,l=length(p),b=.052+.022*cos(a*5.);
   c=mix(vB,vA,smoothstep(b-w,b+w,l));c=mix(vec3(1.,.80,.25),c,smoothstep(.02-w,.02+w,l));}
  c*=.93+.13*fein;
 }else{float s=texture(uFell,vec3(R.x*3.6+R.z*1.5,R.y*.35,R.z*3.6-R.x*1.5)).g;c=mix(vA,vB,smoothstep(.2,.85,s)*.6)*(.96+.08*fein);fl=.55;glanz=.22;ao=mix(ao,1.,.3);}
 N=normalize(N+(fein-.5)*.16*fl);
 c=licht(c,N,V,ao,fl*(.55+.9*fein));
 if(glanz>0.){vec3 h=normalize(V+normalize(vec3(-.4,.9,.35)));c+=glanz*.35*pow(max(dot(N,h),0.),60.);}
 return c;}`;
function stoff(STIL, fell, P) {
  const p = P.pulli || ["fbf1db", "ee545c", "ffb338", "29a8a1", "7d61cc"], s = P.schal || ["EF3E5B", "FFD27A"];
  const eigen = { uLid: { value: .13 }, uFroh: { value: .2 }, fSchal: { value: 1 }, uFarbe: { value: 1 }, uBlitz: { value: 0 } }, fest = { uMotiv: { value: P.motiv || 0 }, uSchal: { value: hex(s[0]) }, uSchal2: { value: hex(s[1]) }, uP: { value: p.map((h) => hex(h)) } };
  const m = new T.MeshBasicMaterial(), ur = m.clone;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, LICHTWERTE, fest, eigen, { uFell: fell });
    sh.vertexShader = "attribute vec3 aOrt,aStoff,aFa,aFb;varying vec3 vR,vN,vV,vA,vB,vS;\n" + sh.vertexShader.replace("#include <fog_vertex>", `#include <fog_vertex>
      vR=aOrt;vS=aStoff;vA=aFa;vB=aFb;vN=inverseTransformDirection(transformedNormal,viewMatrix);vV=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", GLSL + STOFF_F + "\nvoid main() {\nvec3 fC=figurFarbe()*.95;{vec3 h=max(fC-.72,0.);fC=min(fC,vec3(.72))+.25*(1.-exp(-h/.25));}")
      .replace("#include <opaque_fragment>", "outgoingLight=pow(max(fC,0.),vec3(2.2))*1.25;\n#include <opaque_fragment>")
      .replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\ngl_FragColor.rgb=nebel(mix(mix(farblos(fC),vec3(.8,.79,.8),.18),fC,uFarbe)+uBlitz,cameraPosition-vV);");
  };
  m.customProgramCacheKey = () => "freunde";
  m.clone = function () { const n = ur.call(this); n.onBeforeCompile = this.onBeforeCompile; n.customProgramCacheKey = this.customProgramCacheKey; n.clone = this.clone; return n; };
  return { m, eigen };
}

// ---------- Netz ----------
// teile: { f, lo, hi, h, st, an (Gelenk oder Funktion → [[Gelenk, Gewicht]]), a, b, d (Farben und Grenze: d > 0 heißt b), ort, weg } oder { roh: {P,N,I,O}, … }
function bauen(plan, knochen) {
  const pos = [], nor = [], ort = [], sto = [], fa = [], fb = [], si = [], sw = [], idx = [], M = plan.mass, huellen = plan.teile.filter((t) => t.f && !t.leicht);
  const alles = (x, y, z, r) => { let d = r; for (const t of huellen) { if (x < t.lo[0] - r || x > t.hi[0] + r || y < t.lo[1] - r || y > t.hi[1] + r || z < t.lo[2] - r || z > t.hi[2] + r) continue; d = min(d, t.f(x, y, z)); if (d <= 0) return 0; } return d; };
  for (const t of plan.teile) {
    const { P, N, I, O } = t.roh || netz(t.f, t.lo, t.hi, t.h || .045), m = P.length / 3, tot = new Uint8Array(m), neu = new Int32Array(m).fill(-1);
    if (t.weg) for (let i = 0; i < m; i++) tot[i] = t.weg(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) ? 1 : 0;
    for (let i = 0; i < I.length; i += 3) {
      if (tot[I[i]] && tot[I[i + 1]] && tot[I[i + 2]]) continue;
      for (let j = 0; j < 3; j++) { const k = I[i + j]; if (neu[k] < 0) {
        neu[k] = pos.length / 3; const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], a = N[k * 3], b = N[k * 3 + 1], c = N[k * 3 + 2];
        pos.push(-x * M, y * M, -z * M); nor.push(-a, b, -c); ort.push(...(O ? [O[k * 3], O[k * 3 + 1], O[k * 3 + 2]] : t.ort ? t.ort(x, y, z) : [x, y, z]));
        let ao = 0; for (const [r, g] of [[.05, .4], [.12, .35], [.25, .25]]) ao += g * alles(x + a * r, y + b * r, z + c * r, r) / r;
        sto.push(t.st, ao, t.je ? (t.je[k] - .62) * .06 : typeof t.d === "function" ? t.d(x, y, z, a, b, c) : t.d ?? -1);
        const A = F(typeof t.a === "function" ? t.a(x, y, z) : t.a || "#ffffff"), B = F(typeof t.b === "function" ? t.b(x, y, z) : t.b || "#ffffff"); fa.push(A[0] * 255, A[1] * 255, A[2] * 255); fb.push(B[0] * 255, B[1] * 255, B[2] * 255);
        const w = (typeof t.an === "function" ? t.an(x, y, z) : [[t.an, 1]]).sort((p, q) => q[1] - p[1]).slice(0, 4), s = w.reduce((p, q) => p + q[1], 0);
        for (let q = 0; q < 4; q++) { si.push(w[q] ? knochen.indexOf(w[q][0]) : 0); sw.push(w[q] ? w[q][1] / s : 0); }
      } idx.push(neu[k]); }
    }
  }
  const g = new T.BufferGeometry(), dran = (n, a, z) => g.setAttribute(n, new T.Float32BufferAttribute(a, z));
  dran("position", pos, 3); dran("normal", nor, 3); dran("aOrt", ort, 3); dran("aStoff", sto, 3); dran("skinWeight", sw, 4);
  g.setAttribute("aFa", new T.Uint8BufferAttribute(fa, 3, true)); g.setAttribute("aFb", new T.Uint8BufferAttribute(fb, 3, true)); g.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, 4)); g.setIndex(idx);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.7); g.boundingBox = new T.Box3(new T.Vector3(-.5, 0, -.55), new T.Vector3(.5, plan.hoch * M, .5)); g.userData.geteilt = true;
  return g;
}
const naehe = (liste) => (x, y, z) => { const je = {}; for (const [n, f] of liste) je[n] = max(je[n] || 0, 1 / (max(f(x, y, z), 0) + .035) ** 4); return Object.entries(je); };
// Augenpaar mit Lidstrich: Mitte C (x > 0), Halbmesser R
function augen(C, R, iris, haut, { wimpern = 2, an = "hals", strich = "#170d0f", dick = .0145 } = {}) {
  const teile = [];
  for (const m of [1, -1]) {
    const k = new T.SphereGeometry(1, 22, 14), P = [], N = [], O = [], q = k.attributes.position.array;
    for (let i = 0; i < q.length; i += 3) { const v = [0, 1, 2].map((a) => q[i + a] / R[a]), l = hypot(...v); P.push(C[0] * m + q[i] * R[0], C[1] + q[i + 1] * R[1], C[2] + q[i + 2] * R[2]); N.push(v[0] / l, v[1] / l, v[2] / l); O.push(q[i] * m, q[i + 1], q[i + 2]); }
    teile.push({ roh: { P, N, O, I: [...k.index.array] }, st: AUGE, an, a: iris, b: haut, d: m, weg: (x, y, z) => (z - C[2]) / R[2] < -.75 });
    const aufAuge = (w, b) => [(C[0] + cos(w) * R[0] * 1.05 * cos(b)) * m, C[1] + sin(w) * R[1] * 1.05 * cos(b), C[2] + sin(b) * R[2] * 1.1];
    teile.push(linie([.05, .22, .42, .62, .79].map((t) => aufAuge(t * PI, .42)), dick, an, strich, 12));
    for (const w of [.12, .34].slice(0, wimpern)) { const a = aufAuge(w, .42), g = R[0] * .44, b = [a[0] + m * cos(w + .25) * g, a[1] + sin(w + .25) * g + .012, a[2] + .01]; teile.push(linie([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .006, (a[2] + b[2]) / 2], b], dick * .76, an, strich, 4)); }
  }
  return teile;
}
function linie(p, dick, an, farbe, n = 10) {
  const kurve = new T.CatmullRomCurve3(p.map((v) => new T.Vector3(...v))), r = new T.TubeGeometry(kurve, n, 1, 6), P = [...r.attributes.position.array], N = [...r.attributes.normal.array], c = new T.Vector3();
  for (let i = 0; i <= n; i++) { kurve.getPointAt(i / n, c); const d = dick * (.25 + .75 * sqrt(sin(PI * (.06 + .88 * i / n)))); for (let j = 0; j < 7; j++) { const o = (i * 7 + j) * 3; P[o] = c.x + N[o] * d; P[o + 1] = c.y + N[o + 1] * d; P[o + 2] = c.z + N[o + 2] * d; } }
  return { roh: { P, N, I: [...r.index.array] }, st: STRICH, an, a: farbe };
}
// Auf der Fläche f den vordersten Punkt bei x, y
const vorn = (f, x, y) => { let z = 1.2; for (let i = 0; i < 80; i++) { const d = f(x, y, z); if (d < .001) break; z -= max(d * .7, .002); } return z; };

const KM = 1.755;                                                   // Kopfmitte
const nie = () => -1, AUGE_N = [.158, KM + .075, .265, .13, .15, .12], weichSchnitt = (f, g, k) => (x, y, z) => weichMax(f(x, y, z), g(x, y, z), k);
const kopfRund = (a, b, c) => [["kopf", ell(0, KM, 0, a, b, c), .1], ["kopf", ell(0, KM - .12, .06, a * .92, b * .66, c * .85), .1]];
const rundohr = (x, y, r, aussen, innen) => { const o = ell(0, 0, 0, r, r, r * .5), i = ell(0, -r * .04, r * .62, r * .72, r * .72, r * .62); return { an: [x, KM + y, -.02], f: { f: ohne(o, i, .02), d: (a, b, z) => z > 0 ? -i(a, b, z) + .012 : -1 }, a: () => aussen, b: innen, lo: [-r - .04, -r - .04, -r], hi: [r + .04, r + .04, r] }; };
const spitzohr = (h, r, aussen, innen) => { const dr = (x, y) => [x * .96 - y * .28, x * .28 + y * .96], o = (x, y, z) => { const t = klemme(y / h, 0, 1), R = r * (1 - t * .82) * (1 + .2 * sin(t * PI)); return (hypot(x, z * 2, y > h ? y - h : y < 0 ? y : 0) - R) * .6; }, i = ell(0, h * .36, .085, r * .52, h * .46, .07); return { an: [.2, KM + .2, -.02], f: { f: (x, y, z) => { const [a, b] = dr(x, y); return ohne(o, i, .02)(a, b, z); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 ? -i(a, b, z) + .012 : -1; } }, a: () => aussen, b: innen, lo: [-.22, -.1, -.13], hi: [.4, h + .1, .13] }; };
// Dicke, weiche Stacheln: dunkler Fuß, helle Spitze, nach hinten gekämmt
function stacheln(c, rad, n, wo, l, r) {
  const P = [], N = [], I = [], O = [], gold = PI * (3 - sqrt(5)), d = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), o = new T.Vector3(), q = new T.Vector3(), seg = 6, hell = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, rr = sqrt(1 - y * y), w = i * gold, dx = cos(w) * rr, dz = sin(w) * rr; if (!wo(dx, y, dz)) continue;
    const z = abs(sin(i * 12.9898) * 43758.5453) % 1; d.set(dx / rad[0], y / rad[1], dz / rad[2]).normalize(); o.set(c[0] + dx * rad[0], c[1] + y * rad[1], c[2] + dz * rad[2]).addScaledVector(d, -.03);
    d.add(q.set(0, .12, -.55)).normalize(); u.set(d.y, -d.x, 0).normalize(); v.crossVectors(d, u); const L = l * (.85 + z * .35), s0 = P.length / 3;
    for (const [t, b] of [[0, 1], [.45, .8], [.8, .42], [.97, .12]]) for (let j = 0; j < seg; j++) { const a = j / seg * PI * 2; q.set(0, 0, 0).addScaledVector(u, cos(a)).addScaledVector(v, sin(a)); N.push(q.x + d.x * .25, q.y + d.y * .25, q.z + d.z * .25); P.push(o.x + d.x * L * t + q.x * r * b, o.y + d.y * L * t + q.y * r * b, o.z + d.z * L * t + q.z * r * b); hell.push(t); }
    for (let k = 0; k < 3; k++) for (let j = 0; j < seg; j++) { const a = s0 + k * seg + j, b = s0 + k * seg + (j + 1) % seg; I.push(a, a + seg, b, b, a + seg, b + seg); }
    I.push(s0 + 18, s0 + 22, s0 + 20, s0 + 18, s0 + 20, s0 + 19, s0 + 18, s0 + 23, s0 + 22, s0 + 20, s0 + 22, s0 + 21);
  }
  return { roh: { P, N, I }, st: FELL, an: c[1] > 1.4 ? "hals" : "koerper", je: hell, a: "#6b4124", b: "#f6cf90" };
}

// ---------- Kleider der Tiere ----------
// Jede Figur hat ihre eigene Garderobe (S.kleid), den Strickpulli trägt nur Fröbelinchen. R = Rumpf der Figur, form = ganzer Körper.
const AERMEL = kap(.2, 1.17, 0, .56, 1.15, 0, .135, .112), HOSENBEIN = spiegel(V(.06, kap(.175, .52, 0, .18, .32, 0, .15, .13), kap(.18, .32, 0, .18, .14, 0, .128, .12)));
const SCHNITT = {
  oben: (R, { saum = .64, lang = .53, dick = .035, weit = 0, arm = 0, offen = 0, v = 0, bund = .028 }) => (x, y, z) => {
    const r = R(x, max(y, .66), z) - dick - weit * max(0, .8 - y); let d = weichMax(r, saum - y, .03); if (bund) d = weichMin(d, hypot(r + .012, y - saum - .02) - bund, .02);
    if (lang) { const a = AERMEL(abs(x), y, z) - .012 - arm; d = weichMin(d, weichMax(a, abs(x) - lang, .03), .09); if (bund) d = weichMin(d, hypot(max(a, -.1) + .008, abs(x) - lang + .01) - bund, .02); }
    return (offen || v) && z > 0 ? weichMax(d, offen + max(0, y - .85) * v - abs(x), .02) : d;
  },
  hose: (R, { oben = .8, unten = .2, dick = .03, weit = .022 }) => (x, y, z) => {
    let d = weichMin(weichMax(R(x, y, z) - dick, y - oben, .02), weichMax(HOSENBEIN(x, y, z) - weit, unten - y, .02), .05);
    return weichMin(d, hypot(max(HOSENBEIN(x, y, z) - weit, -.1) + .01, y - unten - .02) - .026, .015);
  },
  latz: (R, { breit = .22, hoch = 1.1, dick = .058 }) => (x, y, z) => {
    const r = R(x, y, z), b = z > 0 ? weichMax(weichMax(r - dick, abs(x) - breit, .03), max(y - hoch, .72 - y), .03) : 9;
    return min(b, max(r - dick - .004, abs(abs(x) - .175) - .04, .76 - y));
  },
  schuerze: (R, { breit = .3, dick = .05 }) => (x, y, z) => { const r = R(x, max(y, .62), z) - dick - max(0, .75 - y) * .12, b = z > -.05 ? weichMax(weichMax(r, abs(x) - breit * (y > .9 ? 1 - (y - .9) * 1.3 : 1), .03), max(y - 1.2, .36 - y), .03) : 9; return min(b, max(r - .004, abs(y - .82) - .03)); },
  kapuze: () => V(.07, (x, y, z) => hypot(hypot(x, (z + .02) * 1.02) - .285, y - 1.36 + z * .28) - .075, ell(0, 1.3, -.33, .27, .19, .14)),
  kragen: (R, { breit = .05 }) => (x, y, z) => weichMax(hypot(hypot(x, z * 1.02) - .272, (y - 1.37 + z * .14) * .62) - breit, z > 0 ? .05 + (1.42 - y) * .3 - abs(x) : -1, .02),
};
function kleider(S, R, form, haut) {
  const aus = [], h = .05;
  for (const [art, o] of S.kleid || []) {
    if (art === "knoepfe") { for (const y of o.y) for (const x of o.x || [0]) { const z = vorn(R, x, y) + (o.dick || .045); aus.push({ f: ell(x, y, z, .027, .027, .018), lo: [x - .05, y - .05, z - .05], hi: [x + .05, y + .05, z + .05], h: .017, st: GLATT, an: "koerper", a: o.a, leicht: true }); } continue; }
    if (art === "naht") { aus.push(linie(o.p.map(([x, y]) => [x, y, vorn(R, x, y) + (o.dick || .042)]), o.r || .011, "koerper", o.a, 14)); continue; }
    if (art === "tasche") { const f = (x, y, z) => { const r = R(x, y, z) - (o.dick || .07), q = weichMax(max(abs(abs(x) - (o.x || 0)) - o.b, 0) || abs(abs(x) - (o.x || 0)) - o.b, abs(y - o.y) - o.h, .04); return z > 0 ? weichMax(r, q, .02) : 9; }, X = (o.x || 0) + o.b + .04; aus.push({ f, lo: [-X, o.y - o.h - .04, .02], hi: [X, o.y + o.h + .04, .62], h: .04, st: o.st || TUCH, an: haut, a: o.a, b: o.b2, d: o.d }); continue; }
    aus.push({ f: SCHNITT[art](R, o), lo: art === "kapuze" ? [-.42, 1.04, -.54] : [-.66, max(-.02, (o.saum ?? o.unten ?? .3) - .08), -.62], hi: [.66, 1.56, .66], h: art === "kragen" ? .036 : h, st: o.st || TUCH, an: haut, a: o.a, b: o.b, d: o.d, huelle: true });
  }
  // Halsschmuck: verschwindet, sobald ein Schal aus dem Shop dazukommt
  if (S.hals === "tuch") aus.push({ f: V(.03, (x, y, z) => hypot(hypot(x, z * 1.03) - .27, (y - 1.37 + z * .14) * .8) - .056, (x, y, z) => z > 0 ? weichMax(R(x, y, z) - .075, max(abs(x) - (y - .98) * .72, y - 1.4), .02) : 9, ell(0, 1.38, -.33, .07, .06, .05), kap(.02, 1.36, -.35, .1, 1.18, -.42, .035, .05), kap(-.02, 1.36, -.35, -.1, 1.2, -.42, .035, .045)), lo: [-.42, .92, -.52], hi: [.42, 1.52, .6], h: .038, st: SCHAL, an: haut, weg: (x, y, z) => form(x, y, z) < -.02 });
  if (S.hals === "fliege") { const y0 = 1.32, z0 = max(vorn(form, 0, y0), .3) + .05; aus.push({ f: V(.02, (x, y, z) => weichMax(weichMax(abs(x) - .2, abs(y - y0) - .035 - abs(x) * .42, .03), abs(z - z0 + x * x * 1.2) - .035, .03), ell(0, y0, z0 + .01, .05, .05, .05)), lo: [-.25, y0 - .17, z0 - .14], hi: [.25, y0 + .17, z0 + .09], h: .028, st: SCHAL, an: "koerper" }); }
  return aus;
}
const dehne = (f, a, b) => a === 1 && b === 1 ? f : (x, y, z) => f(x / a, y, z / b) * min(a, b);

// ---------- Tiere: Fröbelinchens Körper, eigener Kopf ----------
const TIERE = {
  baer: () => { const A = "#a5662f", H = "#f6d7a8"; return { a: A, b: H, kopf: kopfRund(.385, .35, .34), grenze: nie, auge: AUGE_N, iris: "#8a4a1e", ohr: rundohr(.27, .27, .15, A, H),
    maul: { nase: ell(0, KM - .12, .34, .2, .13, .19), lach: [.175, .1, .045], a: H }, nase: { f: ell(0, KM - .045, .515, .068, .048, .04), a: "#3a2016" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.4, .095, .095, .09)]], a: A }, gross: 1.08, dick: [1.14, 1.1], kleid: [["oben", { st: KARO, a: "#d8392f", b: "#5a1f26", lang: .52 }], ["hose", { st: JEANS, a: "#3d6cb0", b: "#a9c6ea", unten: .14, oben: .84, d: (x, y) => .2 - y }], ["latz", { st: JEANS, a: "#3d6cb0" }], ["tasche", { y: .98, b: .11, h: .075, dick: .085, st: JEANS, a: "#5a8ccc" }], ["knoepfe", { a: "#f7c84a", x: [-.175, .175], y: [1.09], dick: .075 }]], fuss: H, hand: H, hoch: 2.35 }; },
  panda: () => { const A = "#fffaf2", D = "#31313f"; return { a: A, b: D, lid: "#454556", kopf: kopfRund(.39, .35, .34), grenze: (x, y, z) => z < .06 ? -1 : .165 - hypot((abs(x) - .2) * 1.08 + (y - KM - .03) * .4, (y - KM - .02) * .74), auge: AUGE_N, iris: "#6a4528", ohr: rundohr(.27, .27, .145, D, "#565668"),
    maul: { nase: ell(0, KM - .135, .33, .165, .11, .17), lach: [.175, .085, .04], a: A }, nase: { f: ell(0, KM - .075, .485, .058, .04, .036), a: "#20202a" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.4, .1, .1, .09)]], a: A }, gross: 1.02, dick: [1.08, 1.06], kleid: [["oben", { st: GLATT, a: "#ffc928", saum: .42, weit: .22, arm: .02, lang: .56 }], ["kapuze", { st: GLATT, a: "#ffc928" }], ["naht", { p: [[0, 1.22], [0, 1], [0, .8], [0, .68]], a: "#e59a12", dick: .044, r: .014 }], ["knoepfe", { a: "#2f4a7a", x: [.06], y: [1.14, .96, .78], dick: .05 }], ["tasche", { x: .24, y: .68, b: .085, h: .06, st: GLATT, a: "#f2b414" }]], fuss: D, hand: D, bein: D, hoch: 2.35 }; },
  koala: () => { const A = "#a3a5ae", H = "#f6f2ec"; return { a: A, b: H, kopf: kopfRund(.38, .345, .335), grenze: (x, y, z) => min(KM - .13 - y, z - .08), auge: AUGE_N, iris: "#6a4528", ohr: rundohr(.36, .17, .2, A, "#fff0ee"),
    maul: { nase: ell(0, KM - .15, .3, .15, .1, .15), lach: [.2, .075, .035], a: H }, nase: { f: ell(0, KM - .05, .41, .075, .11, .06), a: "#2f3140" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.39, .09, .09, .08)]], a: A }, gross: .94, kleid: [["oben", { st: PUNKTE, a: "#6f63c4", b: "#ffe28a", saum: .58, weit: .1, lang: .56 }], ["hose", { st: PUNKTE, a: "#6f63c4", b: "#ffe28a", unten: .14, oben: .7 }], ["kragen", { a: "#8d82dc" }], ["knoepfe", { a: "#fff4d6", y: [1.12, .94, .76] }]], fuss: "#565c70", hand: "#565c70", hoch: 2.3 }; },
  katze: () => { const A = "#e8994c", D = "#b4571f", H = "#fff6ea", an = (y, x) => sin(y * 44 + abs(x) * 6) * .05 - .012; return { a: A, b: D, kopf: kopfRund(.375, .33, .33), grenze: (x, y, z) => z > .12 ? (y > KM + .16 ? .028 - min(abs(x), abs(abs(x) - .1)) : -1) : an(y, x), streifen: (x, y) => an(y, 0), auge: AUGE_N, iris: "#5aa83a", ohr: spitzohr(.3, .15, A, "#ffc2bd"),
    maul: { nase: V(.05, ell(.078, KM - .13, .33, .115, .09, .115), ell(-.078, KM - .13, .33, .115, .09, .115)), lach: [.165, .08, .035], a: H }, nase: { f: ell(0, KM - .06, .435, .04, .028, .028), a: "#ff7f8e" },
    schwanz: { teile: [["schwanz", kette(.05, [0, .66, -.3, .06], [0, .6, -.5, .058], [0, .78, -.68, .055], [0, 1.05, -.72, .052], [0, 1.24, -.62, .05])]], a: A, b: D, d: (x, y, z) => sin((y - z) * 26) * .05 - .01, lo: [-.14, .46, -.86], hi: [.14, 1.36, -.2] },
    gross: .98, dick: [.88, .9], schal: ["e2333f", "d42a38"], hals: "tuch", kleid: [["oben", { st: RINGEL, a: "#27407e", b: "#fffaf0", saum: .66, lang: .54 }]], fuss: H, hand: H, hoch: 2.35,
    mehr: () => [1, -1].flatMap((m) => [-.03, .02].map((d) => linie([[m * .17, KM - .12 + d * .5, .38], [m * .29, KM - .11 + d, .37], [m * .42, KM - .13 + d * 2.2, .3]], .007, "hals", "#fffaf0", 6))) }; },
  mops: () => { const A = "#eec58c", D = "#40302d"; return { a: A, b: D, kopf: kopfRund(.38, .34, .335), grenze: (x, y, z) => z < .1 ? -1 : max(.02 - abs(y - KM - .235 - x * x * .6) + (abs(x) > .11 ? -.05 : 0), .25 - hypot(x * .9, (y - KM + .13) * 1.35)), auge: [.165, KM + .06, .265, .135, .15, .12], iris: "#8a5226",
    ohr: { an: [.29, KM + .24, -.02], f: { f: V(.05, ell(.03, .02, 0, .09, .06, .07), ell(.085, -.075, .02, .075, .12, .05)), d: () => -1 }, a: () => D, b: D, lo: [-.1, -.24, -.1], hi: [.2, .12, .12] },
    maul: { nase: V(.05, ell(.09, KM - .135, .31, .13, .115, .13), ell(-.09, KM - .135, .31, .13, .115, .13)), kiefer: ell(0, KM - .265, .27, .13, .055, .14), zunge: V(.02, ell(0, KM - .225, .29, .12, .04, .15), ell(0, KM - .27, .43, .055, .06, .025)), a: D }, nase: { f: ell(0, KM - .05, .42, .062, .042, .035), a: "#171013" },
    schwanz: { teile: [["schwanz", kette(.02, [0, .66, -.32, .06], [0, .74, -.45, .055], [.07, .84, -.44, .05], [.08, .82, -.36, .045], [0, .78, -.38, .035])]], a: A, lo: [-.12, .56, -.56], hi: [.18, .94, -.2] }, gross: .88, dick: [1.2, 1.2], schal: ["d8323e", "c42836"], hals: "fliege", kleid: [["oben", { st: KARO, a: "#3c7f5c", b: "#1f4a3a", lang: 0, offen: .03, v: .42, saum: .58, dick: .045 }], ["knoepfe", { a: "#f7c84a", x: [.08], y: [.82, .68], dick: .055 }]], fuss: A, hand: A, hoch: 2.3 }; },
  affe: () => { const A = "#8f532e", H = "#f8d7ac"; return { a: A, b: H, lid: "#d29a6c", kopf: kopfRund(.375, .345, .33), grenze: (x, y, z) => z < .08 ? -1 : .215 - min(hypot(abs(x) - .15, (y - KM - .06) * .95), hypot(x * .72, y - KM + .13)), auge: AUGE_N, iris: "#8a4a1e", ohr: rundohr(.4, .03, .135, A, H),
    maul: { nase: ell(0, KM - .13, .31, .22, .12, .16), lach: [.185, .13, .055], a: H }, nase: { f: spiegel(ell(.03, KM - .075, .46, .016, .012, .014)), a: "#5a2f1a" },
    schwanz: { teile: [["schwanz", kette(.05, [0, .66, -.3, .058], [0, .6, -.46, .056], [0, .64, -.62, .055], [0, .78, -.74, .054], [0, .95, -.78, .052], [0, 1.09, -.72, .05], [0, 1.13, -.6, .048], [0, 1.05, -.54, .046])]], a: A, lo: [-.12, .48, -.9], hi: [.12, 1.26, -.2] },
    gross: .97, dick: [.92, .94], kleid: [["oben", { st: BLUMEN, a: "#16a394", b: "#ff6f7d", lang: .42, arm: .025, offen: .05, v: .3, saum: .58, dick: .05, weit: .15 }], ["kragen", { a: "#fff1d8" }], ["hose", { a: "#ffb52e", unten: .3, oben: .72, weit: .03 }]], fuss: H, hand: H, hoch: 2.3,
    mehr: () => [{ f: V(.03, kap(0, KM + .32, 0, .05, KM + .47, -.03, .055, .018), kap(.05, KM + .31, .02, .13, KM + .42, 0, .05, .016), kap(-.05, KM + .31, .02, -.09, KM + .43, -.02, .05, .016)), lo: [-.17, KM + .22, -.12], hi: [.2, KM + .52, .12], h: .03, st: FELL, an: "hals", a: A }] }; },
  pinguin: () => { const A = "#343846", H = "#fdf9f2", O = "#ff9a2a"; return { a: A, b: H, lid: "#4a4f60", kopf: kopfRund(.385, .355, .345), grenze: (x, y, z) => z < .06 ? -1 : .25 - min(hypot(abs(x) - .15, (y - KM - .03) * .9), hypot(x * .7, y - KM + .13)), auge: AUGE_N, iris: "#3f68b0",
    schnabel: { f: V(.02, ell(0, KM - .1, .4, .12, .06, .15), ell(0, KM - .16, .36, .09, .04, .12)), a: "#ffb13a", b: "#e87314", d: (x, y) => KM - .135 - y },
    schwanz: { teile: [["schwanz", kap(0, .66, -.3, 0, .6, -.5, .1, .04)]], a: A, lo: [-.16, .5, -.6], hi: [.16, .82, -.2] }, gross: .9, dick: [1.16, 1.14], bauch: "#fdf9f2", schal: ["ee3f4e", "d92f40"], hals: "fliege", fuss: O, hand: A, bein: A, hoch: 2.25,
    mehr: () => [{ f: V(.02, kap(0, KM + .33, 0, .05, KM + .46, .03, .045, .014), kap(-.02, KM + .33, .01, -.07, KM + .43, .04, .04, .013)), lo: [-.13, KM + .24, -.08], hi: [.12, KM + .5, .11], h: .028, st: FELL, an: "hals", a: A }] }; },
  elefant: () => { const A = "#9aa2b4", H = "#ffb3c2"; return { a: A, b: H, kopf: kopfRund(.4, .37, .35), grenze: (x, y, z) => z < .1 ? -1 : .055 - hypot(abs(x) - .3, y - KM + .1), auge: [.17, KM + .09, .275, .125, .145, .115], iris: "#4f86c8",
    ohr: { an: [.34, KM + .06, -.04], f: (() => { const o = V(.08, ell(.24, .04, 0, .27, .28, .055), ell(.2, -.17, 0, .18, .2, .05)), i = V(.08, ell(.25, .03, .07, .21, .22, .07), ell(.2, -.16, .07, .13, .15, .06)); return { f: ohne(o, i, .02), d: (x, y, z) => z > -.01 ? -i(x, y, z) + .012 : -1 }; })(), b: H, lo: [-.1, -.42, -.12], hi: [.58, .38, .12] },
    schnabel: { st: FELL, h: .04, f: kette(.05, [0, KM - .06, .28, .14], [0, KM - .17, .46, .115], [0, KM - .33, .55, .098], [0, KM - .44, .66, .088], [0, KM - .4, .78, .082]), a: A, b: H, d: (x, y, z) => .055 - hypot(x, y - KM + .385, z - .86), lo: [-.18, KM - .58, .1], hi: [.18, KM + .12, .92] }, laecheln: [.17, .15, .05],
    schwanz: { teile: [["schwanz", kap(0, .68, -.32, 0, .5, -.5, .034, .024)], ["schwanz", ell(0, .45, -.53, .05, .075, .05)]], a: A, b: "#5a6072", d: (x, y) => .5 - y, lo: [-.09, .34, -.62], hi: [.09, .76, -.24] }, gross: 1.12, dick: [1.2, 1.16], kleid: [["oben", { st: TUCH, a: "#ffcf33", b: "#2f62c8", lang: 0, saum: .6, d: (x, y) => .035 - abs(y - .78) }], ["hose", { a: "#2f62c8", b: "#ffcf33", unten: .27, oben: .7, weit: .035, d: (x, y, z) => .03 - abs(z) - (y > .56 ? 1 : 0) }], ["naht", { p: [[-.07, 1.08], [.07, 1.08], [.0, .88]], a: "#2f62c8", r: .022 }]], fuss: "#f4ede0", hand: A, hoch: 2.3 }; },
  leo: () => { const A = "#8ed064", H = "#d6f0a8", punkte = []; for (let i = 0; i < 34; i++) { const y = 1 - 2 * (i + .5) / 34, r = sqrt(1 - y * y), w = i * PI * (3 - sqrt(5)); punkte.push([cos(w) * r, y, sin(w) * r]); }
    const C = [0, .98, -.27], R = [.48, .5, .33], schale = weichSchnitt(ell(...C, ...R), (x, y, z) => z + .16, .05);
    return { a: A, b: H, lid: "#6fbb4a", kopf: kopfRund(.375, .345, .335), grenze: (x, y, z) => min(KM - .1 - y, z - .1), auge: AUGE_N, iris: "#c07a22", laecheln: [.17, .14, .055],
      nase: { f: spiegel(ell(.032, KM - .06, .345, .014, .011, .012)), a: "#4a7a36" }, schwanz: { teile: [["schwanz", kap(0, .62, -.4, 0, .55, -.62, .07, .025)]], a: A, lo: [-.12, .46, -.7], hi: [.12, .74, -.28] },
      gross: .95, dick: [1.06, 1], bauch: "#eaf3b4", schal: ["ff8a3a", "f57a28"], hals: "tuch", fuss: H, hand: H, hoch: 2.2, wangen: true,
      mehr: () => [{ f: schale, lo: [-.55, .42, -.66], hi: [.55, 1.54, -.08], h: .05, st: GLATT, an: "koerper", a: "#3fa857", b: "#1f6d3c", d: (x, y, z) => { const a = (x - C[0]) / R[0], b = (y - C[1]) / R[1], c = (z - C[2]) / R[2], l = hypot(a, b, c) || 1; let p = 9, q = 9; for (const v of punkte) { const e = hypot(a / l - v[0], b / l - v[1], c / l - v[2]); if (e < p) { q = p; p = e; } else if (e < q) q = e; } return (.075 - (q - p)) * .35; } },
        { f: (x, y, z) => hypot(hypot(x / 1, (y - .98) * .96) - .475, z + .165) - .052, lo: [-.56, .42, -.25], hi: [.56, 1.54, -.08], h: .04, st: GLATT, an: "koerper", a: "#f2dc8c" }] }; },
  pip: () => { const A = "#ffd02e", O = "#ff9a5a", c = cos(.4), s = sin(.4); const flach = ell(.21, 0, 0, .215, .036, .125), blatt = (x, y, z) => { const a = x * c + y * s, b = -x * s + y * c; return flach(a, b - .06 * sin(klemme(a / .42, 0, 1) * PI), z) * .8; };
    return { a: A, b: O, lid: "#f5b91e", kopf: kopfRund(.41, .375, .37), grenze: (x, y, z) => z < .1 ? -1 : .06 - hypot(abs(x) - .27, y - KM + .1), auge: [.15, KM + .02, .3, .125, .14, .11], iris: "#7a5420", laecheln: [.165, .14, .06],
      ohr: { an: [.01, KM + .5, 0], f: { f: blatt, d: (x, y) => .012 - abs((-x * s + y * c) - .05 * sin(klemme((x * c + y * s) / .4, 0, 1) * PI)) }, a: () => "#6cc244", b: "#b4ea68", lo: [-.06, -.16, -.16], hi: [.46, .36, .16] },
      schwanz: { teile: [["schwanz", ell(0, .66, -.38, .07, .07, .07)]], a: A }, gross: .86, dick: [1.08, 1.06], bauch: "#fff0a0", kleid: [["oben", { st: STEPP, a: "#ee5a3c", lang: 0, offen: .04, v: .2, dick: .075, saum: .6, bund: 0 }]], fuss: "#ffb52a", hand: "#ffb52a", hoch: 2.4, wangen: true,
      mehr: () => { const k = ell(0, KM, 0, .41, .375, .37), by = KM + .25, bz = vorn(k, 0, by), dose = (a, b, d, r) => (x, y, z) => { const X = abs(x) - a + r, Y = abs(y - by) - b + r, Z = abs(z - bz) - d + r; return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
        return [{ f: kap(0, KM + .33, 0, 0, KM + .53, 0, .04, .028), lo: [-.08, KM + .26, -.08], hi: [.08, KM + .6, .08], h: .028, st: FELL, an: "hals", a: "#5aa83a" },
          { f: (x, y, z) => hypot(max(k(x, y, z) - .012, 0), max(abs(y - by + z * .1) - .035, 0)) - .012, lo: [-.46, KM + .1, -.44], hi: [.46, KM + .38, .44], h: .034, st: GLATT, an: "hals", a: "#22b3c9" },
          { f: dose(.21, .08, .05, .045), lo: [-.25, KM + .12, bz - .1], hi: [.25, KM + .38, bz + .1], h: .026, st: GLATT, an: "hals", a: "#313a55" }, { f: dose(.175, .053, .066, .035), lo: [-.22, KM + .15, bz - .1], hi: [.22, KM + .35, bz + .11], h: .022, st: GLATT, an: "hals", a: "#ffb84a", b: "#ff5f7a", d: (x, y) => .02 - (y - by) - x * .25 }]; } }; },
  igel: () => { const A = "#a87a52", H = "#ffe9cb", D = "#54331e"; return { a: H, b: A, lid: "#b98a62", kopf: kopfRund(.36, .33, .32), grenze: (x, y, z) => max(.14 - z, y - KM - .2), auge: AUGE_N, iris: "#8a5226", ohr: rundohr(.33, .17, .095, A, "#ffb3b6"),
    maul: { nase: kap(0, KM - .11, .22, 0, KM - .13, .46, .15, .07), lach: [.19, .06, .03], a: H }, nase: { f: ell(0, KM - .1, .53, .06, .05, .048), a: "#2c1c1c" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.38, .06, .06, .06)]], a: A }, gross: .86, dick: [1.1, 1.08], bauch: "#ffe9cb", kleid: [["schuerze", { a: "#3f8f4e" }], ["tasche", { y: .66, b: .15, h: .085, dick: .085, a: "#66b36a" }]], fuss: H, hand: H, beinA: A, hoch: 2.3,
    mehr: () => [stacheln([0, KM, -.01], [.35, .325, .31], 190, (x, y, z) => z < .22 - max(0, .75 - y) * .32 && !(y < -.75), .17, .05)] }; },
  hase: () => {
    const A = "#c9a98a", H = "#fff4e6", ro = "#f6a7a6";
    return { a: A, b: H, kopf: [["kopf", ell(0, KM, 0, .37, .35, .34), .1], ["kopf", ell(0, KM - .12, .1, .33, .22, .26), .1]], grenze: (x, y, z) => max(.09 - y, min(.33 - hypot(x * .95, (y - KM + .13) * 1.25, z - .36), .1)),
      auge: [.158, KM + .075, .27, .13, .155, .12], iris: "#8a5a34", wimpern: 2,
      maul: { nase: V(.05, ell(.09, KM - .125, .36, .135, .105, .13), ell(-.09, KM - .125, .36, .135, .105, .13)), kiefer: ell(0, KM - .25, .3, .12, .06, .12), zunge: ell(0, KM - .205, .32, .115, .04, .125), a: H },
      nase: { f: ell(0, KM - .045, .475, .052, .036, .035), a: "#ee7f8b" },
      ohr: { an: [.15, KM + .28, -.02], f: (() => { const dr = (x, y) => [x * .97 - y * .24, x * .24 + y * .97], o = ell(0, .34, 0, .115, .36, .055), i = ell(0, .33, .06, .078, .29, .055); return { f: (x, y, z) => { const [a, b] = dr(x, y); return ohne(o, i, .02)(a, b, z); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 ? -i(a, b, z) + .012 : -1; } }; })(), b: ro, lo: [-.1, -.08, -.1], hi: [.36, .76, .1] },
      schwanz: { teile: [["schwanz", ell(0, .66, -.4, .12, .12, .11), .03]], a: H }, zaehne: [KM - .205, .43], gross: 1.02, dick: [.88, .9], kleid: [["oben", { a: "#8fd8c0", b: "#ffffff", saum: .64, lang: .55, arm: .015, dick: .045 }], ["kapuze", { a: "#8fd8c0" }], ["tasche", { y: .8, b: .2, h: .1, dick: .07, a: "#74c4aa" }], ["hose", { a: "#ff7f8e", unten: .3, oben: .7, weit: .03 }]], hoch: 2.75 };
  },
  fuchs: () => {
    const A = "#e0702a", H = "#fff3e2", D = "#4a2820";
    const schn = kap(0, KM - .1, .2, 0, KM - .135, .56, .17, .072);
    return { a: A, b: H, dunkel: D, kopf: [["kopf", ell(0, KM, 0, .37, .33, .33), .1], ["kopf", ell(.2, KM - .1, .06, .2, .17, .2), .08], ["kopf", ell(-.2, KM - .1, .06, .2, .17, .2), .08]], grenze: (x, y, z) => min(KM - .035 - y + abs(x) * .22 - max(0, .16 - abs(x)) * .55, z - .02 + abs(x) * .1),
      auge: [.155, KM + .075, .255, .125, .145, .115], iris: "#c98a1e", wimpern: 2,
      maul: { nase: schn, kiefer: kap(0, KM - .25, .2, 0, KM - .25, .42, .1, .055), zunge: kap(0, KM - .215, .2, 0, KM - .215, .46, .09, .04), a: A, b: H, d: (x, y) => KM - .085 - y - max(0, .1 - abs(x)) * .35 },
      nase: { f: ell(0, KM - .085, .62, .056, .045, .045), a: "#2a1a1c" },
      ohr: { an: [.2, KM + .2, -.02], f: (() => { const dr = (x, y) => [x * .96 - y * .28, x * .28 + y * .96], o = (x, y, z) => { const t = klemme(y / .36, 0, 1), r = .165 * (1 - t * .82) * (1 + .2 * sin(t * PI)); return (hypot(x, z * 2, y > .36 ? y - .36 : y < 0 ? y : 0) - r) * .6; }, i = ell(0, .13, .085, .085, .17, .07); return { f: (x, y, z) => { const [a, b] = dr(x, y); return ohne(o, i, .02)(a, b, z); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 && b < .27 ? -i(a, b, z) + .012 : -1; } }; })(), a: (x, y) => y > .27 ? D : A, b: "#ffe2c8", lo: [-.22, -.1, -.13], hi: [.4, .46, .13] },
      schwanz: { teile: [["schwanz", kette(.06, [0, .66, -.3, .06], [0, .56, -.5, .12], [0, .66, -.74, .165], [0, .92, -.88, .13], [0, 1.12, -.86, .04]), .03]], d: (x, y, z) => y - .93 + sin(Math.atan2(x, z + .85) * 5) * .025, lo: [-.24, .36, -1.1], hi: [.24, 1.22, -.2] },
      gross: 1.04, dick: [.88, .92], schal: ["2f9e8f", "FFE3A0"], hals: "schal", kleid: [["oben", { st: JEANS, a: "#2c3a66", b: "#2c3a66", saum: .3, weit: .34, lang: .55, dick: .045 }], ["naht", { p: [[0, 1.15], [0, .95], [0, .75], [0, .66]], a: "#1b2444", dick: .052, r: .012 }], ["knoepfe", { a: "#e9b65a", x: [-.09, .09], y: [1.06, .88, .7], dick: .055 }]], schal: ["2f9e8f", "FFE3A0"], hoch: 2.4 };
  },
  // Überberg: Bürgermeister Dachs, Gondelwartin Murmeltier, Gärtner Schildkröte, Leuchtturmwärterin Otter
  dachs: () => { const A = "#6a4a6e", H = "#fff3de"; return { a: A, b: H, lid: "#7d5a80", kopf: [["kopf", ell(0, KM, 0, .365, .35, .335), .1], ["kopf", ell(0, KM - .13, .07, .33, .22, .28), .1]],
    grenze: (x, y, z) => { const t = klemme((y - KM + .1) / .4, 0, 1), s = .078 - abs(abs(x) - .1 - .1 * sin(t * 2.6)) * .95; return min(z + .02, y > KM - .12 ? -s : .1); }, auge: AUGE_N, iris: "#c9781e", wimpern: 0, ohr: rundohr(.285, .235, .11, A, H),
    maul: { nase: V(.05, kap(0, KM - .1, .2, 0, KM - .125, .45, .155, .085), ell(0, KM - .16, .32, .17, .09, .13)), lach: [.215, .1, .02], a: H }, nase: { f: ell(0, KM - .075, .525, .066, .05, .045), a: "#2c1a2c" },
    schwanz: { teile: [["schwanz", kap(0, .68, -.34, 0, .6, -.52, .1, .06)]], a: H, lo: [-.16, .46, -.64], hi: [.16, .84, -.22] }, gross: 1.03, dick: [1.16, 1.14], schal: ["e23b52", "ffc93c"], hals: "fliege",
    kleid: [["oben", { a: "#fff8ea", saum: .62, lang: .55 }], ["oben", { st: KARO, a: "#1f8f86", b: "#0f5c6a", lang: 0, offen: .02, v: .38, saum: .56, dick: .062 }], ["knoepfe", { a: "#ffcf4a", x: [.07], y: [.94, .8, .67], dick: .075 }], ["hose", { a: "#8a3f5c", b: "#ffcf4a", unten: .16, oben: .72, d: (x, y, z) => .014 - abs(z) }]], fuss: "#4a3050", hand: "#4a3050", hoch: 2.35 }; },
  murmel: () => { const A = "#c98544", H = "#ffe6bd", ZY = KM - .235; return { a: A, b: H, lid: "#a9682f", kopf: [["kopf", ell(0, KM, 0, .38, .345, .335), .1], ["kopf", ell(.17, KM - .14, .08, .22, .18, .21), .08], ["kopf", ell(-.17, KM - .14, .08, .22, .18, .21), .08]], grenze: (x, y, z) => min(KM - .05 - y + abs(x) * .12, z - .06), auge: [.155, KM + .085, .265, .132, .152, .12], iris: "#7a4420", ohr: rundohr(.3, .255, .092, A, "#ffb9a0"),
    maul: { nase: V(.05, ell(.085, KM - .125, .33, .125, .1, .13), ell(-.085, KM - .125, .33, .125, .1, .13)), a: H }, nase: { f: ell(0, KM - .04, .435, .062, .042, .038), a: "#4a2418" },
    schwanz: { teile: [["schwanz", kette(.05, [0, .66, -.32, .07], [0, .62, -.5, .1], [0, .74, -.62, .07])]], a: A, b: "#6a3a1c", d: (x, y, z) => -.5 - z, lo: [-.2, .46, -.76], hi: [.2, .9, -.2] }, gross: .92, dick: [1.14, 1.12], hals: "tuch", schal: ["2f8fe0", "fff3d0"],
    kleid: [["oben", { st: RINGEL, a: "#ffd34a", b: "#fffaf0", lang: .53 }], ["hose", { st: JEANS, a: "#e2403c", b: "#ff9a8a", unten: .15, oben: .84, d: (x, y) => .205 - y }], ["latz", { st: JEANS, a: "#e2403c", breit: .24 }], ["tasche", { y: .97, b: .11, h: .075, dick: .085, st: JEANS, a: "#ff6a5a" }], ["knoepfe", { a: "#ffd34a", x: [-.175, .175], y: [1.09], dick: .075 }]], fuss: "#7a4a2a", hand: "#7a4a2a", hoch: 2.3,
    mehr: () => [{ f: spiegel((x, y, z) => { const a = max(abs(x - .031) - .02, abs(y - ZY) - .05, abs(z - .425) - .008); return a - .01; }), lo: [-.09, ZY - .09, .38], hi: [.09, ZY + .08, .47], h: .016, st: GLATT, an: "hals", a: "#fffdf2", leicht: true }] }; },
  schildkroete: () => { const A = "#a5d968", H = "#eaf8b4", C = [0, .98, -.27], R = [.52, .55, .4], kuppel = weichSchnitt(ell(...C, ...R), (x, y, z) => z + .16, .05);
    return { a: A, b: H, lid: "#86bf4f", kopf: kopfRund(.375, .345, .335), grenze: (x, y, z) => min(KM - .09 - y, z - .1), auge: [.155, KM + .075, .265, .13, .148, .12], iris: "#2fae5a", laecheln: [.17, .15, .05], wimpern: 0,
      nase: { f: spiegel(ell(.032, KM - .06, .345, .014, .011, .012)), a: "#4a7a36" }, schwanz: { teile: [["schwanz", kap(0, .62, -.45, 0, .52, -.7, .07, .025)]], a: A, lo: [-.12, .43, -.78], hi: [.12, .74, -.33] },
      gross: 1, dick: [1.08, 1.04], bauch: "#f4f7c4", hals: "tuch", schal: ["ff7a4a", "fff0c8"], fuss: "#c9ea94", hand: "#c9ea94", hoch: 2.2, wangen: true, kleid: [["schuerze", { a: "#e8743c", breit: .32 }], ["tasche", { y: .66, b: .17, h: .09, dick: .085, a: "#ffb45a" }]],
      // Panzer als Gewächshaus: Scheiben zwischen weißen Sprossen, unten wächst es schon
      mehr: () => [{ f: kuppel, lo: [-.6, .36, -.74], hi: [.6, 1.6, -.08], h: .046, st: GLATT, an: "koerper", a: (x, y, z) => { const w = Math.atan2(x, -(z + .16)), k = y + .05 * sin(w * 9) + .035 * sin(w * 17 + 2); return k < .8 ? "#3fae52" : k < .93 ? "#7fd35c" : y > 1.3 ? "#d8fbff" : "#93e4ea"; }, b: "#fffbe8", d: (x, y, z) => { const w = Math.atan2(x, -(z + .16)) / .56, q = (y - .5) / .31; return .022 - min(abs(w - Math.round(w)) * .3 * (.35 + max(0, 1.5 - y)), abs(q - Math.round(q)) * .31); } },
        { f: (x, y, z) => hypot(hypot(x / 1.02, (y - .98) * .95) - .515, z + .165) - .055, lo: [-.62, .36, -.26], hi: [.62, 1.62, -.08], h: .042, st: GLATT, an: "koerper", a: "#c9743a" },
        ...[["#ff6f9f", .2, .78, -.62], ["#ffd23f", -.16, .72, -.64], ["#ff6f9f", -.36, .84, -.48], ["#ffd23f", .4, .74, -.46], ["#ffffff", .02, .9, -.665]].map(([f, x, y, z]) => ({ f: ell(x, y, z, .045, .045, .035), lo: [x - .08, y - .08, z - .08], hi: [x + .08, y + .08, z + .08], h: .024, st: GLATT, an: "koerper", a: f, leicht: true }))] }; },
  otter: () => { const A = "#9c5630", H = "#ffe9cb"; return { a: A, b: H, lid: "#7f4526", kopf: [["kopf", ell(0, KM, 0, .385, .325, .33), .1], ["kopf", ell(0, KM - .12, .07, .37, .22, .28), .1]], grenze: (x, y, z) => min(KM - .045 - y - abs(x) * .1, z - .03), auge: [.16, KM + .08, .262, .128, .146, .118], iris: "#2f8fb8", ohr: rundohr(.345, .175, .085, A, "#ffbfa0"),
    maul: { nase: V(.05, ell(.1, KM - .125, .33, .145, .1, .135), ell(-.1, KM - .125, .33, .145, .1, .135)), lach: [.17, .11, .045], a: H }, nase: { f: ell(0, KM - .045, .45, .082, .05, .042), a: "#33181a" },
    schwanz: { teile: [["schwanz", (() => { const k = kette(.06, [0, .62, -.3, .13], [0, .42, -.52, .16], [0, .26, -.78, .16], [0, .24, -1.02, .1]); return (x, y, z) => k(x * .72, y, z) * .8; })()]], a: A, lo: [-.32, .04, -1.2], hi: [.32, .86, -.14] }, gross: .97, dick: [.98, .98], hals: "schal", schal: ["ef3e5b", "fff6e6"],
    kleid: [["oben", { st: GLATT, a: "#ffc928", saum: .44, weit: .24, arm: .02, lang: .56, b: "#fff3c0", d: (x, y) => .035 - abs(y - .56) }], ["naht", { p: [[0, 1.18], [0, 1], [0, .8], [0, .7]], a: "#e59a12", dick: .046, r: .014 }], ["knoepfe", { a: "#2f5fa8", x: [.07], y: [1.06, .9, .74], dick: .052 }], ["hose", { a: "#2f5fa8", unten: .16, oben: .6 }]], fuss: "#6a3a20", hand: "#6a3a20", hoch: 2.3,
    mehr: () => [1, -1].flatMap((m) => [-.03, .02].map((d) => linie([[m * .19, KM - .12 + d * .5, .4], [m * .3, KM - .11 + d, .385], [m * .42, KM - .13 + d * 2.2, .31]], .007, "hals", "#fffaf0", 6))) }; },
};
function tierPlan(id) {
  const S = TIERE[id](), M0 = MT * (S.gross || 1), [db, dt] = S.dick || [1, 1], glied = TEILE.filter(([n]) => !["hals", "kopf", "schwanz", "quaste"].includes(n)).map(([n, f, k]) => [ZU[n], n === "huefte" || n === "brust" ? dehne(f, db, dt) : f, k]);
  const R = (x, y, z) => weichMin(weichMin(glied[0][1](x, y, z), glied[1][1](x, y, z), .1), glied[2][1](x, y, z), .14);
  const liste = [...glied, ["hals", kap(0, 1.15, 0, 0, 1.6, 0, .23, .24), .1], ...S.kopf.map(([, f, k]) => ["hals", f, k])];
  const form = (x, y, z) => { let d = 9; for (const [, f, k] of liste) { const e = f(x, y, z); d = d > 8 ? e : weichMin(d, e, k); } return d; }, kopf = (x, y, z) => { let d = 9; for (const [, f, k] of S.kopf) { const e = f(x, y, z); d = d > 8 ? e : weichMin(d, e, k); } return d; };
  const haut = naehe(liste), M = S.maul, teile = [], imKopf = (x, y, z) => kopf(x, y, z) < -.03, arm = (x, y) => abs(x) > .5 && y > .9, fuss = S.fuss || S.dunkel || S.b, hand = S.hand || S.dunkel || S.b, glieda = S.bein || S.beinA || S.a, garderobe = kleider(S, R, form, haut), huellen = garderobe.filter((t) => t.huelle).map((t) => t.f), bauch = (y) => S.bauch && y > .24 && y < 1.25;
  teile.push({ f: form, lo: [-1.02, -.05, -.62], hi: [1.02, KM + .42, .5], h: .05, st: FELL, an: haut, a: (x, y, z) => arm(x, y) || y < (S.beinA && z < .06 ? 1.55 : 1.25) ? glieda : S.a, b: (x, y) => arm(x, y) ? hand : bauch(y) ? S.bauch : y < 1.25 ? (S.streifen && y > .2 ? S.b : fuss) : S.b, d: (x, y, z) => arm(x, y) ? abs(x) - .71 : bauch(y) ? (z > 0 ? .29 * db - hypot(x, (y - .84) * .78) : -1) : y < 1.25 ? S.streifen && y > .2 ? S.streifen(x, y) : .185 - y : S.grenze(x, y, z), weg: (x, y, z) => huellen.some((f) => f(x, y, z) < -.022) || !!M && M.nase(x, y, z) < -.03 });
  teile.push(...garderobe);
  if (S.hals === "schal") { const ring = (r, y0, d) => (x, y, z) => hypot(hypot(x, z * 1.03) - r, y - y0 - x * .1 + z * .1) - d, s = V(.03, ring(.265, 1.33, .078), ring(.245, 1.43, .066), ell(.17, 1.33, .27, .085, .09, .07), kap(.18, 1.3, .32, .2, .98, .43, .06, .075)); teile.push({ f: s, lo: [-.44, .86, -.42], hi: [.44, 1.58, .55], h: .038, st: SCHAL, an: haut, weg: (x, y, z) => form(x, y, z) < -.02 }); }
  if (M && M.lach) { const [y0, b, h] = M.lach, an = (x, y) => [x, y, vorn(M.nase, x, y) + .006]; teile.push(linie([-1, -.6, 0, .6, 1].map((v) => an(v * b, KM - y0 + h * v * v)), .013, "hals", "#4a2620", 14)); if (S.nase) teile.push(linie([0, .5, 1].map((v) => an(0, KM - y0 + .06 * v)), .009, "hals", "#4a2620", 4)); }
  if (M) teile.push({ f: M.kiefer ? V(.02, M.nase, M.kiefer) : M.nase, lo: [-.32, KM - .4, .02], hi: [.32, KM + .1, .72], h: .036, st: FELL, an: "hals", a: M.a, b: M.b, d: M.d, weg: imKopf },
    M.zunge && { f: M.zunge, lo: [-.24, KM - .36, .02], hi: [.24, KM - .1, .6], h: .03, st: MUND, an: "hals", a: "#c4485c", b: "#ff9aa6", d: (x, y) => y - KM + .24, leicht: true });
  if (M && !M.zunge) teile.pop();
  if (S.nase) teile.push({ f: S.nase.f, lo: [-.09, KM - .18, .3], hi: [.09, KM + .08, .7], h: .02, st: GLATT, an: "hals", a: S.nase.a });
  if (S.schnabel) teile.push({ lo: [-.16, KM - .26, .2], hi: [.16, KM + .02, .62], h: .032, st: GLATT, an: "hals", weg: imKopf, ...S.schnabel });
  if (S.laecheln) { const [y0, b, h] = S.laecheln; teile.push(linie([-1, -.6, 0, .6, 1].map((v) => { const x = v * b, y = KM - y0 - .02 + h * v * v; return [x, y, vorn(kopf, x, y) + .008]; }), .013, "hals", "#5a2c24", 14)); }
  if (S.zaehne) teile.push({ f: spiegel((x, y, z) => { const a = max(abs(x - .024) - .016, abs(y - S.zaehne[0]) - .028, abs(z - S.zaehne[1]) - .008); return a - .007; }), lo: [-.07, S.zaehne[0] - .06, S.zaehne[1] - .04], hi: [.07, S.zaehne[0] + .06, S.zaehne[1] + .04], h: .013, st: GLATT, an: "hals", a: "#fffdf6", leicht: true });
  const [ax, ay, az, rx, ry, rz] = S.auge; teile.push(...augen([ax, ay, az], [rx, ry, rz], S.iris, S.lid || S.a, { wimpern: S.wimpern }));
  const O = S.ohr, [ox, oy, oz] = O ? O.an : [.3, KM, 0];
  if (O) for (const m of [1, -1]) teile.push({ f: (x, y, z) => O.f.f(x * m - ox, y - oy, z - oz), lo: [m > 0 ? ox + O.lo[0] : -ox - O.hi[0], oy + O.lo[1], oz + O.lo[2]], hi: [m > 0 ? ox + O.hi[0] : -ox - O.lo[0], oy + O.hi[1], oz + O.hi[2]], h: .03, st: FELL, an: (x, y, z) => { const w = glatt(-.02, .08, kopf(x, y, z)); return [[m > 0 ? "ohrR" : "ohrL", w + 1e-4], ["hals", 1 - w]]; }, a: O.a ? (x, y) => O.a(x * m - ox, y - oy) : S.a, b: O.b, d: (x, y, z) => O.f.d(x * m - ox, y - oy, z - oz), weg: (x, y, z) => kopf(x, y, z) < -.02 });
  const W = S.schwanz; teile.push({ f: V(.05, ...W.teile.map((t) => t[1])), lo: W.lo || [-.2, .5, -.56], hi: W.hi || [.2, .84, -.24], h: .045, st: FELL, an: "schwanz", a: W.a || S.a, b: W.b || S.b, d: W.d });
  if (S.mehr) teile.push(...S.mehr());
  const HY = 1.3 * M0, g = { koerper: [null, 0, 0, 0], hals: ["koerper", 0, HY, 0], halsAnker: ["hals", 0, -.1, -.02], kopf: ["hals", 0, KM * M0 - HY - .05, 0], gesicht: ["hals", 0, ay * M0 - HY - .08, -(az - .27) * M0 - .108], schwanz: ["koerper", 0, .66 * M0, .3 * M0] };
  for (const [n, s] of [["R", -1], ["L", 1]]) { g["ohr" + n] = ["hals", s * ox * M0, oy * M0 - HY, -oz * M0]; glieder(g, n, s, M0, .32, 1.17, .24, .18, .52, .2, .5); }
  return { mass: M0, gross: S.gross || 1, tief: dt, hoch: S.hoch, gelenke: g, teile, arm: [.32, 1.17, .56, 1.15], stoff: S };
}
const MT = .82;
const ZU = { huefte: "koerper", brust: "koerper", armL: "neigR", handL: "handR", armR: "neigL", handR: "handL", beinL: "beinR", knieL: "knieR", fussL: "knieR", beinR: "beinL", knieR: "knieL", fussR: "knieL" };
function glieder(g, n, s, M, ax, ay, al, bx, by, bl, neig) {
  g["arm" + n] = ["koerper", s * ax * M, ay * M, 0]; g["neig" + n] = ["arm" + n, 0, 0, 0, s * neig]; g["hand" + n] = ["neig" + n, 0, -al * M, 0];
  g["bein" + n] = ["koerper", s * bx * M, by * M, 0]; g["knie" + n] = ["bein" + n, 0, -bl * M, 0];
}

// ---------- Menschen ----------
const LEUTE = {
  anja: { haut: "#fbc8b0", rot: "#f7857f", haar: "#f7b53f", haar2: "#ffe79a", iris: "#3f93d6", hose: "#3f6fb8", umschlag: "#9dbce8", schuh: "#fff7ee", sohle: "#ee5a7c", jacke: "#f0508a", streif: "#fff6fa", zopf: true },
  marlena: { haut: "#fccdb4", rot: "#f7857f", haar: "#f3bd58", haar2: "#ffeeb0", iris: "#4aa37c", hose: "#fff1d6", umschlag: "#ffe07a", schuh: "#fff7ee", sohle: "#8059b4", kleid: "#8059b4", tupfen: "#ffe07a", lang: true },
  frau: { haut: "#f3bd98", rot: "#ee7f72", haar: "#4a2c20", haar2: "#8a5a3c", braue: "#3a2218", iris: "#4f8a5a", hose: "#3d4a63", umschlag: "#7f8fb0", schuh: "#c8643c", sohle: "#6a3420", blazer: "#d9a566", revers: "#b98042", bluse: "#fff7ea", saum: .34, lang: true },
  aylin: { haut: "#dea079", rot: "#d8685c", haar: "#2e1d1b", haar2: "#6b4334", braue: "#22130f", iris: "#6a3c1c", hose: "#33324a", umschlag: "#5a5878", schuh: "#e2404f", sohle: "#fff7ee", lippe: "#a83240", blazer: "#4a7fc4", revers: "#8db4e6", bluse: "#fffaf0", bluseB: "#e2404f", saum: .66, lang: true, welle: true, ohrring: true },
  anke: { haut: "#fbc5a8", rot: "#f27c74", haar: "#dba85a", haar2: "#ffe0a0", iris: "#4f86c8", hose: "#3b3a52", umschlag: "#3b3a52", schuh: "#4a3046", sohle: "#2c1c2c", lippe: "#b83c50", blazer: "#6a50ae", revers: "#8a70cc", bluse: "#fff4e6", breit: 1.42, mass: .88, bob: true, pulli: ["fff4e6", "fff4e6", "fff4e6", "fff4e6", "fff4e6"], motiv: 3 },
};
LEUTE.mueller = { ...LEUTE.anke, mass: 1.12, haut: "#f3cbb0", haar: "#f4efe6", haar2: "#ffffff", braue: "#d8d0c4", iris: "#6f8fa8", lippe: null, blazer: "#e9ddc8", revers: "#cbb694", bluse: "#7aa0c4", bluseB: "#f4f0e4", hose: "#7a6248", umschlag: "#5f4a36", schuh: "#4a3524", sohle: "#2c1e14", ohrring: false, breit: 1.45 };
LEUTE.anjaBuero = { ...LEUTE.anja, blazer: "#38507e", revers: "#5570a4", bluse: "#fff4ea", hose: "#2f3a55", umschlag: "#2f3a55", schuh: "#38507e", sohle: "#1c2438" };
LEUTE.vorrat = { ...LEUTE.anke, mass: 1.02, haut: "#fbcdb2", rot: "#f7776f", haar: "#dcdcf4", haar2: "#ffffff", braue: "#b9b4d8", iris: "#3f9a6a", lippe: "#d8485a", blazer: null, bob: false, dutt: true, kleid: "#2aa39a", tupfen: "#fff3d0", hose: "#fff0d8", umschlag: "#fff0d8", stiefel: "#ffc12e", schuh: "#ffc12e", sohle: "#fff6e0", schuerze: "#e63946", breit: 1.55 };
LEUTE.aylinPulli = { ...LEUTE.aylin, blazer: null, hose: "#34507e", umschlag: "#7d9ccc", pulli: ["fff3e0", "fff3e0", "fff3e0", "fff3e0", "fff3e0"], motiv: 3 };
function menschPlan(wer) {
  const P = LEUTE[wer], B = P.breit || 1, dx = (B - 1) * .16, K = 1.545, teile = [], links = (f) => (x, y, z) => f(-x, y, z);
  const huefte = ell(0, .68, 0, .19 * B, .13, .155 * B), brust = ell(0, .9, .005 + dx * .3, .18 * B, .22, .148 * B), schulter = ell(0, 1.08, -.005, .185 * (B * .5 + .5), .11, .13 * (B * .5 + .5)), rumpf = V(.1, huefte, brust, schulter);
  const bein = kap(.1 + dx * .4, .6, 0, .105 + dx * .3, .33, 0, .107 + dx * .4, .088 + dx * .3), knie = kap(.105 + dx * .3, .33, 0, .105 + dx * .3, .12, 0, .087 + dx * .3, .08 + dx * .2), arm = kap(.15, 1.1, 0, .42, 1.09, 0, .072 + dx * .25, .06 + dx * .15), hand = kap(.42, 1.09, 0, .6, 1.085, 0, .052, .043);
  const w = naehe([["koerper", rumpf], ["hals", kap(0, 1.24, 0, 0, 1.4, 0, .07, .07)], ["neigR", arm], ["neigL", links(arm)], ["handR", V(.03, hand, ell(.68, 1.08, 0, .07, .055, .065))], ["handL", links(V(.03, hand, ell(.68, 1.08, 0, .07, .055, .065)))], ["beinR", bein], ["beinL", links(bein)], ["knieR", knie], ["knieL", links(knie)]].map(([n, f]) => [n === "hals" ? "kopf" : n, f]));
  const hose = V(.05, huefte, spiegel(bein), spiegel(knie)), hoseF = (x, y, z) => weichMax(hose(x, y, z) - .012 + max(0, y - .6) * .35, .1 - y, .02);
  teile.push({ f: hoseF, lo: [-.27 * B, .06, -.22 * B], hi: [.27 * B, .86, .22 * B], h: .04, st: JEANS, an: w, a: P.hose, b: P.umschlag, d: (x, y) => .16 - y, weg: (x, y) => y > .715 });
  const schuh = spiegel(V(.04, ell(.11 + dx * .3, .07, .05, .088, .075, .165), ell(.108 + dx * .3, .11, -.03, .075, .08, .085))), sohle = (x, y, z) => weichMax(schuh(x, .07, z) - .008, abs(y - .018) - .02, .015);
  teile.push({ f: (x, y, z) => min(weichMax(schuh(x, y, z), .02 - y, .01), sohle(x, y, z)), lo: [-.29, -.09, -.2], hi: [.29, .23, .3], h: .032, st: GLATT, an: (x) => [[x > 0 ? "knieR" : "knieL", 1]], a: P.schuh, b: P.sohle, d: (x, y) => .04 - y });
  if (P.stiefel) teile.push({ f: spiegel((x, y, z) => { const m = .108 + dx * .3; return min(weichMax(hypot(x - m, z + .01) - .108 - dx * .3 - max(0, y - .3) * .12, max(y - .39, .08 - y), .02), hypot(hypot(x - m, z + .01) - .115 - dx * .3, y - .385) - .02); }), lo: [-.36, .04, -.24], hi: [.36, .44, .24], h: .034, st: GLATT, an: (x) => [[x > 0 ? "knieR" : "knieL", 1]], a: P.stiefel, b: P.sohle, d: (x, y) => y - .355 });
  // Pulli: Maße auf Fröbelinchens Muster umgerechnet
  const shirt = (x, y, z) => { let d = weichMax(rumpf(x, y, z) - .032, .68 - y, .04); d = weichMin(d, weichMax(arm(abs(x), y, z) - .02, abs(x) - .4, .02), .06); d = weichMin(d, weichMax(hand(abs(x), y, z) - .026, abs(x) - .53, .02), .02); d = weichMin(d, hypot(rumpf(x, y, z) - .022, y - .695) - .034, .02); d = weichMin(d, hypot(max(hand(abs(x), y, z), -.1) - .012, abs(x) - .525) - .024, .015); return weichMin(d, hypot(hypot(x, z) - .092, y - 1.205 + z * .15) - .036, .03); };
  if (P.blazer) {
    // Offener Blazer über der Bluse, Revers eine Spur heller
    const saum = P.saum || .56, aus = (x, y) => abs(x) - (y > .84 ? .016 + (y - .84) * .3 : .016 + (.84 - y) * .35), jacke = (x, y, z) => { let d = weichMax(rumpf(x, y, z) - .05, saum - y, .03); if (saum < .6) d = weichMin(d, weichMax(V(.05, huefte, brust)(x, max(y, .68), z) - .056 - max(0, .62 - y) * .25, max(saum - y, y - .74), .02), .03); d = weichMin(d, weichMax(V(.03, arm, hand)(abs(x), y, z) - .034, abs(x) - .53, .02), .05); return z > 0 ? weichMax(d, .0 - aus(x, y), .012) : d; };
    teile.push({ f: jacke, lo: [-.6, min(.5, saum - .06), -.36], hi: [.6, 1.28, .38], h: .036, st: JEANS, an: w, a: P.blazer, b: P.revers, d: (x, y, z) => z > .02 && y > .84 ? .055 - aus(x, y) : -1 });
    teile.push({ f: (x, y, z) => weichMax(rumpf(x, y, z) - .022, abs(x) - .2, .02), lo: [-.24, .6, 0], hi: [.24, 1.26, .3], h: .036, st: P.bluseB ? RINGEL : JEANS, an: w, a: P.bluse, b: P.bluseB, weg: (x, y, z) => z < .02 });
    for (const y of [.8, .7]) teile.push({ f: ell(.045, y, vorn(rumpf, .045, y) + .056, .017, .017, .01), lo: [.015, y - .03, vorn(rumpf, .045, y) + .03], hi: [.075, y + .03, vorn(rumpf, .045, y) + .08], h: .011, st: GLATT, an: "koerper", a: "#f2c25e", leicht: true });
  } else if (P.jacke) {                                            // Trainingsjacke: Reißverschluss, Streifen an den Ärmeln
    teile.push({ f: shirt, lo: [-.6, .6, -.3], hi: [.6, 1.29, .3], h: .036, st: TUCH, an: w, a: P.jacke, b: P.streif, d: (x, y) => abs(x) > .3 ? abs(x) - .5 : .715 - y });
    teile.push(linie([.72, .86, 1, 1.14, 1.2].map((y) => [0, y, vorn(shirt, 0, y) + .002]), .011, "koerper", P.streif, 12));
    for (const m of [1, -1]) for (const v of [-.026, .026]) teile.push({ ...linie([.2, .28, .36, .44, .5].map((x) => { let y = 1.3; for (let i = 0; i < 60 && shirt(x, y, v) > .001; i++) y -= max(shirt(x, y, v) * .7, .002); return [x * m, y + .002, v]; }), .011, "koerper", P.streif, 12), an: w });
  } else if (P.kleid) {                                            // Tupfenkleid mit Puffärmeln
    const rock = (x, y, z) => weichMax((hypot(x, z * 1.08) - .19 - max(0, .8 - y) * .42 - sin(Math.atan2(x, z) * 9) * .1 * max(0, .7 - y)) * .8, max(.4 - y, y - .82), .02);
    teile.push({ f: V(.05, (x, y, z) => weichMax(rumpf(x, y, z) - .03, .74 - y, .03), rock, spiegel(ell(.27, 1.1, 0, .095, .105, .1))), lo: [-.42, .34, -.42], hi: [.42, 1.28, .42], h: .038, st: PUNKTE, an: w, a: P.kleid, b: P.tupfen });
    teile.push({ f: (x, y, z) => hypot(rumpf(x, y, z) - .034, (y - .82) * .8) - .022, lo: [-.26, .76, -.24], hi: [.26, .88, .26], h: .03, st: TUCH, an: "koerper", a: P.tupfen });
    teile.push({ f: weichSchnitt(spiegel(arm), (x) => .26 - abs(x), .02), lo: [-.52, 1, -.1], hi: [.52, 1.19, .1], h: .034, st: HAUT, an: w, a: P.haut, weg: (x) => abs(x) > .485 });
    if (P.schuerze) {                                              // Latzschürze mit Tupfen über dem Kleid, hinten gebunden
      const kl = (x, y, z) => min(rumpf(x, y, z) - .036, rock(x, max(y, .43), z)), br = (y) => y > .84 ? .17 - (y - .84) * .12 : .25 + (.84 - y) * .2;
      teile.push({ f: (x, y, z) => { const r = kl(x, y, z) - .022; return min(z > -.02 ? weichMax(weichMax(r, abs(x) - br(y), .02), max(y - 1.14, .42 - y), .02) : 9, max(r - .006, abs(y - .83) - .032)); }, lo: [-.48, .36, -.46], hi: [.48, 1.2, .48], h: .034, st: PUNKTE, an: w, a: P.schuerze, b: "#fffaf0" });
      teile.push({ f: V(.02, ...[1, -1].map((m) => ell(m * .1, .85, -.33, .1, .06, .035)), ...[1, -1].map((m) => kap(m * .02, .82, -.33, m * .09, .62, -.39, .03, .035))), lo: [-.24, .52, -.46], hi: [.24, .96, -.26], h: .03, st: PUNKTE, an: "koerper", a: P.schuerze, b: "#fffaf0" });
    }
  } else teile.push({ f: shirt, lo: [-.6, .6, -.3], hi: [.6, 1.29, .3], h: .036, st: STRICK, an: w, ort: (x, y, z) => abs(x) > .2 && y > .95 ? [Math.sign(x) * (.415 + (abs(x) - .2) * .26), 1.16 + (y - 1.09) * 1.5, z * 1.5] : [x, min(.655 + (y - .68) * 1.07, 1.35), z] });
  teile.push({ f: spiegel(V(.03, hand, ell(.665, 1.08, .0, .068, .05, .062), kap(.63, 1.09, .03, .67, 1.12, .075, .024, .021))), lo: [-.78, .98, -.12], hi: [.78, 1.2, .14], h: .032, st: HAUT, an: w, a: P.haut, weg: (x) => abs(x) < .47 });
  teile.push({ f: kap(0, 1.1, 0, 0, 1.36, .0, .074, .07), lo: [-.12, 1.08, -.12], hi: [.12, 1.4, .12], h: .035, st: HAUT, an: "kopf", a: P.haut });
  const schaedel = V(.09, ell(0, K + .02, 0, .275, .28, .265), ell(0, K - .1, .045, .235 + dx * .35, .18, .215 + dx * .2)), ohrF = spiegel(ell(.275, K - .03, -.01, .04, .062, .045)), kopf = V(.02, schaedel, ohrF);
  teile.push({ f: kopf, lo: [-.37, K - .33, -.32], hi: [.37, K + .35, .33], h: .042, st: HAUT, an: "kopf", a: P.haut, b: P.rot, d: (x, y, z) => z > .05 ? .065 - hypot(abs(x) - .17, (y - K + .1) * 1.15) : -1 });
  teile.push({ f: ell(0, K - .055, vorn(schaedel, 0, K - .055) + .008, .036, .032, .036), lo: [-.07, K - .12, .2], hi: [.07, K, .36], h: .02, st: HAUT, an: "kopf", a: P.haut, b: P.rot, d: .02, leicht: true });
  const ez = vorn(schaedel, .11, K + .03) - .028; teile.push(...augen([.112, K + .035, ez], [.083, .1, .062], P.iris, P.haut, { an: "kopf", dick: .011 }));
  for (const m of [1, -1]) teile.push(linie([[.055, .165], [.115, .19], [.175, .168]].map(([x, y]) => [x * m, K + y, vorn(schaedel, x, K + y) + .006]), .0125, "kopf", P.braue || "#b07a34", 8));
  // Offenes Lachen
  const my = K - .135, mz = vorn(schaedel, 0, my), mund = (x, y, z) => max(ell(0, my + .012, mz - .012, .085, .062, .03)(x, y, z), y - my - .012 - x * x * 2.2);
  teile.push({ f: mund, lo: [-.12, my - .08, mz - .06], hi: [.12, my + .06, mz + .04], h: .016, st: MUND, an: "kopf", a: "#8c2f3c", b: "#ff8f98", d: (x, y) => (my - .02 - y) * 2.2, leicht: true });
  teile.push(linie([-.092, -.05, 0, .05, .092].map((x) => [x, my + .014 + x * x * 2.2, vorn(schaedel, x, my + .014) + .008]), P.lippe ? .012 : .009, "kopf", P.lippe || "#a8434a", 10));
  // Haare: Kappe ohne Gesicht, Pony, Zopf
  const gesicht = V(.06, ell(0, K - .08, .25, .225, .27, .23), ell(0, K - .3, 0, .4, .16, .4)), kappe = V(.03, ohne(ell(0, K + .05, -.025, .318, .318, .308), gesicht, .03), kette(.045, [.07, K + .325, .1, .05], [-.05, K + .272, .225, .066], [-.17, K + .185, .232, .056], [-.255, K + .06, .165, .042], [-.285, K - .1, .11, .036], [-.262, K - .235, .12, .012]), kette(.045, [.08, K + .325, .1, .05], [.17, K + .245, .19, .056], [.25, K + .11, .16, .044], [.285, K - .06, .11, .036], [.268, K - .2, .12, .012]));
  teile.push({ f: kappe, lo: [-.36, K - .26, -.36], hi: [.36, K + .4, .32], h: .038, st: HAAR, an: "kopf", a: P.haar, b: P.haar2, weg: (x, y, z) => schaedel(x, y, z) < -.02 });
  if (P.lang || P.bob) {
    const w = P.welle ? (x, y, z) => sin(y * 24 + abs(x) * 9) * .013 : () => 0, unten = P.bob ? .2 : .52, rest = P.bob
      ? V(.07, ell(0, K - .06, -.13, .335, .25, .23), spiegel(ell(.27, K - .09, .02, .085, .17, .12)))
      : V(.08, ell(0, K - .1, -.15, .325, .32, .19), ell(0, K - .37, -.215, .27, .23, .115), spiegel(kette(.05, [.27, K + .05, .04, .07], [.29, K - .16, .06, .072], [.25, K - .36, .1, .06], [.2, K - unten, .13, .025])));
    teile.push({ f: (x, y, z) => ohne(rest, V(.05, ell(0, K - .06, .2, .235, .26, .22), kap(0, 1.1, .03, 0, 1.4, .05, .12, .12)), .03)(x, y, z) + w(x, y, z), lo: [-.42, K - .66, -.4], hi: [.42, K + .28, .24], h: .042, st: HAAR, an: "kopf", a: P.haar, b: P.haar2, weg: (x, y, z) => schaedel(x, y, z) < -.02 });
  }
  if (P.dutt) {                                                    // hochgesteckt: Nacken und Knoten
    teile.push({ f: (x, y, z) => weichMax(schaedel(x, y, z) - .034, max(z + .01 + max(0, K - .05 - y) * .35, K - .27 - y), .03), lo: [-.36, K - .34, -.36], hi: [.36, K + .2, .06], h: .038, st: HAAR, an: "kopf", a: P.haar, b: P.haar2, weg: (x, y, z) => schaedel(x, y, z) < -.02 });
    teile.push({ f: V(.03, ell(0, K + .43, -.06, .185, .15, .175), (x, y, z) => hypot(hypot(x, z + .06) - .12, y - K - .335) - .045), lo: [-.24, K + .24, -.3], hi: [.24, K + .63, .18], h: .034, st: HAAR, an: "kopf", a: P.haar, b: P.haar2 });
  }
  if (P.ohrring) teile.push({ f: spiegel((x, y, z) => hypot(hypot(y - K + .16, z - .1) - .03, x - .285) - .008), lo: [-.31, K - .21, .05], hi: [.31, K - .11, .15], h: .013, st: GLATT, an: "kopf", a: "#ffc84a", leicht: true });
  if (P.zopf) {
    teile.push({ f: (x, y, z) => weichMax(schaedel(x, y, z) - .032, max(z + .02 + max(0, K - .05 - y) * .35, K - .27 - y), .03), lo: [-.36, K - .34, -.36], hi: [.36, K + .2, .06], h: .038, st: HAAR, an: "kopf", a: P.haar, b: P.haar2, weg: (x, y, z) => schaedel(x, y, z) < -.02 });
    teile.push({ f: (x, y, z) => hypot(hypot(x, (y - K - .17) * .8 + (z + .3) * .6) - .045, (z + .3) * .8 - (y - K - .17) * .6) - .026, lo: [-.09, K + .07, -.4], hi: [.09, K + .27, -.2], h: .022, st: STRICK, an: "zopf", ort: () => [0, .7, .3] });
    teile.push({ f: kette(.05, [0, K + .2, -.29, .06], [0, K + .23, -.41, .1], [.01, K + .07, -.53, .125], [.03, K - .15, -.54, .11], [.07, K - .36, -.44, .03]), lo: [-.16, K - .44, -.7], hi: [.18, K + .38, -.2], h: .036, st: HAAR, an: "zopf", a: P.haar, b: P.haar2 });
  }
  const g = { koerper: [null, 0, 0, 0], kopf: ["koerper", 0, K * (P.mass || 1), 0], zopf: ["kopf", 0, .17, .3], gesicht: ["kopf", 0, 0, 0] };
  for (const [n, s] of [["R", -1], ["L", 1]]) glieder(g, n, s, P.mass || 1, .15, 1.1, .27, .1, .6, .27, .12);
  return { mass: P.mass || 1, hoch: 1.9, gelenke: g, teile, arm: [.15, 1.1, .42, 1.09], stoff: P };
}

// ---------- Figur ----------
const lager = {};
export function freund(id, STIL, fell) {
  const L = lager[id] ||= (() => {
    const p = TIERE[id] ? tierPlan(id) : menschPlan(id), M = p.mass, frei = {}, [ax, ay, hx, hy] = p.arm;
    for (const [k, [e, x, y, z]] of Object.entries(p.gelenke)) { const v = new T.Vector3(x, y, z); if (e) v.add(frei[e]); frei[k] = v; }
    const kn = Object.keys(p.gelenke).filter((k) => !/^(arm|halsAnker|gesicht)/.test(k)), quer = (x, y, w) => new T.Matrix4().makeRotationZ(w).multiply(new T.Matrix4().makeTranslation(-x * M, -y * M, 0));
    const inv = kn.map((k) => { const s = k.endsWith("R") ? -1 : 1; return /^neig/.test(k) ? quer(s * ax, ay, -s * PI / 2) : /^hand/.test(k) ? quer(s * hx, hy, -s * PI / 2) : new T.Matrix4().makeTranslation(-frei[k].x, -frei[k].y, -frei[k].z); });
    return { g: fertig(id) || bauen(p, kn), kn, inv, gelenke: p.gelenke, stoff: p.stoff };
  })(), G = { gruppe: new T.Group() };
  for (const [n, [e, x, y, z, rz = 0]] of Object.entries(L.gelenke)) { const g = G[n] = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz; (e ? G[e] : G.gruppe).add(g); }
  const { m, eigen } = stoff(STIL, fell, L.stoff), k = new T.SkinnedMesh(L.g, m), gel = L.kn.map((n) => G[n]), sk = new T.Skeleton(gel, L.inv), neu = sk.update.bind(sk);
  // Ausgeblendete Gliedmaßen (Boot, Cockpit) schrumpfen auf ihr Gelenk
  sk.update = () => { neu(); gel.forEach((g, i) => { for (let o = g; o && o !== G.gruppe; o = o.parent) if (!o.visible) { const b = sk.boneMatrices, w = o.matrixWorld.elements; b.fill(0, i * 16, i * 16 + 16); b[i * 16 + 12] = w[12]; b[i * 16 + 13] = w[13]; b[i * 16 + 14] = w[14]; b[i * 16 + 15] = 1; } }); };
  k.bind(sk, new T.Matrix4()); k.boundingBox = L.g.boundingBox; k.boundingSphere = L.g.boundingSphere; k.frustumCulled = false; k.castShadow = true; G.gruppe.add(k); G.netz = k; G.eigen = eigen;
  G.gross = L.stoff.gross || 1; G.tief = (L.stoff.dick || [1, 1])[1] + (Array.isArray(L.stoff.kleid) && L.stoff.kleid.some(([a]) => a === "kapuze") ? .4 : 0);
  G.schal = L.stoff.schal ? (an) => { eigen.fSchal.value = an ? 1 : 0; } : null;
  let wert = 1; G.augen = [{ userData: { y: 1 }, scale: { get y() { return wert; }, set y(v) { wert = v; eigen.uLid.value = v > 1 ? 0 : klemme(.13 + (1 - v) / .88 * .87, 0, 1); } } }];
  return G;
}

export function rohNetz(id) { const p = TIERE[id] ? tierPlan(id) : menschPlan(id), kn = Object.keys(p.gelenke).filter((k) => !/^(arm|halsAnker|gesicht)/.test(k)); return bauen(p, kn); }

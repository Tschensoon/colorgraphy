// Fröbelinchens Freunde: alle übrigen Figuren im selben Stil wie Fröbelinchen aus Farbenwind (stil-froebelinchen.js):
// ein Netz aus weichen Formen, große Augen, Strickpulli, dasselbe Licht. Modellraum wie dort: Blick +z, Arme zur Seite.
import { pelz, pelzSchatten, PELZ_V, PELZ_VERSATZ, PELZ_F, PELZ_SIEB } from "./stil-pelz.js?v=1";
import { T, farbe as hex, klemme } from "./rennt/kern.js?v=1";
import { ell, kap, weichMin, weichMax, glatt, TEILE, netz, netzSchritte, LICHT, LICHTWERTE } from "./stil-froebelinchen.js?v=5";
import { frisur } from "./stil-haare.js?v=1";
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
uniform highp sampler3D uFell;uniform float uLid,uFroh,fSchal,uMotiv;uniform vec2 uBlick,uSchraeg;uniform vec3 uSchal,uSchal2,uP[5];
varying vec3 vR,vN,vV,vA,vB;varying vec3 vS;
float kante(float a,float x){float w=fwidth(x)*.8+1e-4;return smoothstep(a-w,a+w,x);}
float maschen(vec2 p){float w=max(fwidth(p.x),fwidth(p.y));float x=fract(p.x)-.5;float y=fract(p.y+abs(x)*1.1);
 float m=smoothstep(0.,.35,y)*smoothstep(1.,.65,y)*smoothstep(.02,.16,abs(x))*smoothstep(.5,.36,abs(x));return mix(m,.42,smoothstep(.22,.6,w));}
vec3 figurFarbe(){
 float st=vS.x+.5;if(st>6.&&st<7.&&fSchal<.5)discard;
 vec3 N=normalize(vN),V=normalize(vV),R=vR,c;float ao=vS.y,d=vS.z,fl=1.,ax=abs(R.x),glanz=0.;
 float fein=texture(uFell,R*vec3(3.1,2.2,3.1)).g*.6+texture(uFell,R.zxy*6.3).g*.4;
${PELZ_SIEB} if(st<1.){c=mix(vA,vB,smoothstep(-.012,.012,d+(fein-.5)*.035))*(.86+.28*fein);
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
  vec3 q=normalize(R),g=normalize(vec3(-.13+uBlick.x*d,-.02+uBlick.y,1.));
  float a=acos(clamp(dot(q,g),-1.,1.)),w=fwidth(a);
  c=mix(vec3(.80,.80,.88),vec3(1.),1.-smoothstep(.9,2.,a));
  vec3 iris=mix(vA*1.05,vA*.45,smoothstep(.45,.70,a));iris=mix(iris,min(vA*1.5+.08,vec3(1.)),smoothstep(-.05,-.5,q.y-g.y)*.7);
  c=mix(iris,c,smoothstep(.70-w,.70+w,a));c=mix(vec3(.05,.03,.05),c,smoothstep(.46-w,.46+w,a));
  vec3 e=q-g;e.x*=d;float g1=length(e.xy-vec2(-.17,.24)),g2=length(e.xy-vec2(.19,-.19));
  c=mix(vec3(1.),c,smoothstep(.135-w,.135+w,g1));c=mix(vec3(1.),c,.25+.75*smoothstep(.065-w,.065+w,g2));
  float lid=mix(1.25,-.55,uLid),o=q.y+.22*q.z*(1.-uLid),u=mix(-1.3,-.35,uFroh)-.25*q.x*q.x;lid+=.5*(d>0.?uSchraeg.x:uSchraeg.y)*(q.x+.1);
  float zu=max(kante(lid,o),1.-kante(u,q.y));
  c*=mix(vec3(1.),vec3(.56,.52,.68),smoothstep(lid-.55,lid-.02,o)*.8);                             // Schatten des Oberlids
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
 }else{ // Strähnen: quer, Lage, Zufall
  float s=texture(uFell,vec3(R.x*.62+R.z*3.7,R.y*.16+R.z,R.z*1.3)).g,w=1.-R.x*R.x,g=(R.y-.36+(s-.5)*.10)*6.;
  c=mix(vA*vec3(.60,.52,.56),vA,smoothstep(0.,.75,w)*smoothstep(-.1,.28,R.y));
  c=mix(c,vB,clamp(smoothstep(.42,.72,s)*.40+smoothstep(.5,1.,R.y)*.35,0.,1.)*(.35+.65*w));
  c+=(vB+.06)*exp(-g*g)*w*w*.42;fl=.45;glanz=.12;ao=mix(ao,1.,.15);}
 if(st>5.&&st<6.||st>10.){ // Falten: Taille, Ellbogen, Knie, darunter ein weicher Verlauf
  float a=atan(R.x,abs(R.z)+.02),A=step(.41,ax)*step(1.,R.y),t=(R.y-.77)/.13,e=(ax-.40)/.075,k=(R.y-.34)/.09;
  float p1=R.y*44.+sin(a*2.3+1.)*2.2+a*1.7,p2=ax*62.+R.z*16.,p3=R.y*56.+a*2.4;
  float f=sin(p1)*exp(-t*t)*(1.-A)*.8+sin(p2)*exp(-e*e)*step(.95,R.y)+sin(p3)*exp(-k*k)*.7;
  float h=cos(p1)*exp(-t*t)*(1.-A)*.8+cos(p3)*exp(-k*k)*.7;
  c*=1.+.10*f;N=normalize(N-vec3(0.,h*.34,0.));
  if(d>-.9&&st<6.){float q=max(abs(R.x),R.y)*52.+R.z*30.;c=mix(c,c*1.35+.05,(1.-smoothstep(.0028,.0050,abs(abs(d)-.016)))*smoothstep(.2,.3,abs(fract(q*.5)-.5)));}
 }
 if(st<3.||st>5.&&st<7.||st>9.5)c*=mix(vec3(.86,.83,.92),vec3(1.06,1.03,.98),smoothstep(.05,1.5,R.y));   // unten satter und kühler, oben wärmer
 if(st<1.&&vPelz>-.5){c*=mix(.93,1.04,vPelz)*(.70+.56*haar);fl*=.5;}
 N=normalize(N+(fein-.5)*.16*fl);
 c=licht(c,N,V,ao,fl*(.55+.9*fein));
 if(glanz>0.){vec3 h=normalize(V+normalize(vec3(-.4,.9,.35)));c+=glanz*.35*pow(max(dot(N,h),0.),60.);}
 return c;}`;
function stoff(STIL, fell, P) {
  const p = P.pulli || ["fbf1db", "ee545c", "ffb338", "29a8a1", "7d61cc"], s = P.schal || ["EF3E5B", "FFD27A"];
  const eigen = { uLid: { value: .13 }, uFroh: { value: .2 }, uBlick: { value: new T.Vector2() }, uSchraeg: { value: new T.Vector2() }, fSchal: { value: 1 } }, fest = { uMotiv: { value: P.motiv || 0 }, uSchal: { value: hex(s[0]) }, uSchal2: { value: hex(s[1]) }, uP: { value: p.map((h) => hex(h)) } };
  const m = new T.MeshBasicMaterial(), ur = m.clone;
  m.onBeforeCompile = (sh) => {
    STIL.haken(sh); Object.assign(sh.uniforms, LICHTWERTE, fest, eigen, { uFell: fell });
    sh.vertexShader = PELZ_V + "attribute vec3 aOrt,aStoff,aFa,aFb;varying vec3 vR,vN,vV,vA,vB,vS;\n" + sh.vertexShader.replace("#include <begin_vertex>", PELZ_VERSATZ).replace("#include <fog_vertex>", `#include <fog_vertex>
      vR=aOrt;vS=aStoff;vA=aFa;vB=aFb;vN=inverseTransformDirection(transformedNormal,viewMatrix);vV=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", PELZ_F + STOFF_F + "\nvoid main() {\nvec3 fC=figurFarbe()*.95;{vec3 h=max(fC-.72,0.);fC=min(fC,vec3(.72))+.25*(1.-exp(-h/.25));}")
      .replace("#include <opaque_fragment>", "outgoingLight=pow(max(fC,0.),vec3(2.2))*1.25;\n#include <opaque_fragment>")
      .replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\nif(sAusgabe>.5)gl_FragColor.rgb=fC;");
  };
  m.customProgramCacheKey = () => "freunde";
  m.clone = function () { const n = ur.call(this); n.onBeforeCompile = this.onBeforeCompile; n.customProgramCacheKey = this.customProgramCacheKey; n.clone = this.clone; return n; };
  return { m, eigen };
}

// ---------- Netz ----------
// teile: { f, lo, hi, h, st, an (Gelenk oder Funktion → [[Gelenk, Gewicht]]), a, b, d (Farben und Grenze: d > 0 heißt b), ort, weg } oder { roh: {P,N,I,O}, … }
function* bauen(plan, knochen) {
  const pos = [], nor = [], ort = [], sto = [], fa = [], fb = [], si = [], sw = [], idx = [], M = plan.mass, huellen = plan.teile.filter((t) => t.f && !t.leicht), W = plan.weite || ((x, y, z) => [x, y, z]);
  const alles = (x, y, z, r) => { let d = r; for (const t of huellen) { if (x < t.lo[0] - r || x > t.hi[0] + r || y < t.lo[1] - r || y > t.hi[1] + r || z < t.lo[2] - r || z > t.hi[2] + r) continue; d = min(d, t.f(x, y, z)); if (d <= 0) return 0; } return d; };
  for (const t of plan.teile) {
    yield;
    const { P, N, I, O } = t.roh || (yield* netzSchritte(t.f, t.lo, t.hi, t.h || .045)), m = P.length / 3, tot = new Uint8Array(m), neu = new Int32Array(m).fill(-1);
    if (t.weg) for (let i = 0; i < m; i++) tot[i] = t.weg(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) ? 1 : 0;
    let zeit = performance.now();
    for (let i = 0; i < I.length; i += 3) {
      if (performance.now() - zeit > 3) { yield; zeit = performance.now(); }
      if (tot[I[i]] && tot[I[i + 1]] && tot[I[i + 2]]) continue;
      for (let j = 0; j < 3; j++) { const k = I[i + j]; if (neu[k] < 0) {
        neu[k] = pos.length / 3; const x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], a = N[k * 3], b = N[k * 3 + 1], c = N[k * 3 + 2];
        const w3 = W(x, y, z); pos.push(-w3[0] * M, w3[1] * M, -w3[2] * M); nor.push(-a, b, -c); ort.push(...(O ? [O[k * 3], O[k * 3 + 1], O[k * 3 + 2]] : t.ort ? t.ort(x, y, z) : [x, y, z]));
        let ao = 0; for (const [r, g] of [[.05, .4], [.12, .35], [.25, .25]]) ao += g * alles(x + a * r, y + b * r, z + c * r, r) / r;
        sto.push(t.st, ao, t.je ? (t.je[k] - .62) * .06 : typeof t.d === "function" ? t.d(x, y, z, a, b, c) : t.d ?? -1);
        const A = F(typeof t.a === "function" ? t.a(x, y, z) : t.a || "#ffffff"), B = F(typeof t.b === "function" ? t.b(x, y, z) : t.b || "#ffffff"); fa.push(A[0] * 255, A[1] * 255, A[2] * 255); fb.push(B[0] * 255, B[1] * 255, B[2] * 255);
        const w = (typeof t.an === "function" ? t.an(x, y, z) : [[t.an, 1]]).sort((p, q) => q[1] - p[1]).slice(0, 4), s = w.reduce((p, q) => p + q[1], 0);
        for (let q = 0; q < 4; q++) { si.push(w[q] ? knochen.indexOf(w[q][0]) : 0); sw.push(w[q] ? w[q][1] / s : 0); }
      } idx.push(neu[k]); }
    }
  }
  yield;
  const g = new T.BufferGeometry(), dran = (n, a, z) => g.setAttribute(n, new T.Float32BufferAttribute(a, z));
  dran("position", pos, 3); dran("normal", nor, 3); dran("aOrt", ort, 3); dran("aStoff", sto, 3); dran("skinWeight", sw, 4);
  g.setAttribute("aFa", new T.Uint8BufferAttribute(fa, 3, true)); g.setAttribute("aFb", new T.Uint8BufferAttribute(fb, 3, true)); g.setAttribute("skinIndex", new T.Uint16BufferAttribute(si, 4)); g.setIndex(idx);
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 1.9); g.boundingBox = new T.Box3(new T.Vector3(-.5, 0, -.55), new T.Vector3(.5, W(0, plan.hoch, 0)[1] * M, .5)); g.userData.geteilt = true;
  yield; return pelz(g, (s) => s < .5, plan.kahl ? 0 : 2);
}
const naehe = (liste) => (x, y, z) => { const je = {}; for (const [n, f] of liste) je[n] = max(je[n] || 0, 1 / (max(f(x, y, z), 0) + .035) ** 4); return Object.entries(je); };
// Augenpaar mit Lidstrich: Mitte C (x > 0), Halbmesser R
function augen(C, R, iris, haut, { wimpern = 0, an = "hals", strich = "#170d0f", dick = .0145 } = {}) {
  const teile = [];
  for (const m of [1, -1]) {
    const k = new T.SphereGeometry(1, 20, 12), P = [], N = [], O = [], q = k.attributes.position.array;
    for (let i = 0; i < q.length; i += 3) { const v = [0, 1, 2].map((a) => q[i + a] / R[a]), l = hypot(...v); P.push(C[0] * m + q[i] * R[0], C[1] + q[i + 1] * R[1], C[2] + q[i + 2] * R[2]); N.push(v[0] / l, v[1] / l, v[2] / l); O.push(q[i] * m, q[i + 1], q[i + 2]); }
    teile.push({ roh: { P, N, O, I: [...k.index.array] }, st: AUGE, an, a: iris, b: haut, d: m, weg: (x, y, z) => (z - C[2]) / R[2] < -.75 });
    const aufAuge = (w, b) => [(C[0] + cos(w) * R[0] * 1.05 * cos(b)) * m, C[1] + sin(w) * R[1] * 1.05 * cos(b), C[2] + sin(b) * R[2] * 1.1];
    teile.push(linie([.05, .22, .42, .62, .79].map((t) => aufAuge(t * PI, .42)), dick * (wimpern ? 1 : .85), an, strich, 12));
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

const dunkel = (h, k = .55) => "#" + new T.Color(h).multiplyScalar(k).getHexString();
// Kopf (alles über dem Hals) um M = [breit, hoch, tief] vergrößern; y0 Halsansatz, y1 ab hier voll
const kopfWeite = (M, y0, y1) => (x, y, z) => { const w = glatt(y0, y1, y), c = y0 + .1; return [x * (1 + (M[0] - 1) * w), y > y0 ? c + (y - c) * (1 + (M[1] - 1) * w) : y, z * (1 + (M[2] - 1) * w)]; };
const KM = 1.755;                                                   // Kopfmitte
const nie = () => -1, AUGE_N = [.158, KM + .075, .265, .13, .15, .12], weichSchnitt = (f, g, k) => (x, y, z) => weichMax(f(x, y, z), g(x, y, z), k);
const kopfRund = (a, b, c) => [["kopf", ell(0, KM, 0, a, b, c), .1], ["kopf", ell(0, KM - .12, .06, a * .92, b * .66, c * .85), .1]];
const rundohr = (x, y, r, aussen, innen) => { const o = ell(0, 0, 0, r, r, r * .5), i = ell(0, -r * .04, r * .62, r * .72, r * .72, r * .62); return { an: [x, KM + y, -.02], f: { f: ohne(o, i, .02), d: (a, b, z) => z > 0 ? -i(a, b, z) + .012 : -1 }, a: () => aussen, b: innen, lo: [-r - .04, -r - .04, -r], hi: [r + .04, r + .04, r] }; };
const spitzohr = (h, r, aussen, innen) => { const dr = (x, y) => [x * .96 - y * .28, x * .28 + y * .96], o = (x, y, z) => { const t = klemme(y / h, 0, 1), R = r * (1 - t * .82) * (1 + .2 * sin(t * PI)); return (hypot(x, z * 2, y > h ? y - h : y < 0 ? y : 0) - R) * .6; }, i = ell(0, h * .36, .085, r * .52, h * .46, .07); return { an: [.2, KM + .2, -.02], f: { f: (x, y, z) => { const [a, b] = dr(x, y); return ohne(o, i, .02)(a, b, z); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 ? -i(a, b, z) + .012 : -1; } }, a: () => aussen, b: innen, lo: [-.22, -.1, -.13], hi: [.4, h + .1, .13] }; };
// Dicke, weiche Stacheln: dunkler Fuß, helle Spitze, nach hinten gekämmt
function stacheln(c, rad, n, wo, l, r) {
  const P = [], N = [], I = [], O = [], gold = PI * (3 - sqrt(5)), d = new T.Vector3(), u = new T.Vector3(), v = new T.Vector3(), o = new T.Vector3(), q = new T.Vector3(), seg = 5, hell = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - 2 * (i + .5) / n, rr = sqrt(1 - y * y), w = i * gold, dx = cos(w) * rr, dz = sin(w) * rr; if (!wo(dx, y, dz)) continue;
    const z = abs(sin(i * 12.9898) * 43758.5453) % 1; d.set(dx / rad[0], y / rad[1], dz / rad[2]).normalize(); o.set(c[0] + dx * rad[0], c[1] + y * rad[1], c[2] + dz * rad[2]).addScaledVector(d, -.03);
    d.add(q.set(0, .12, -.55)).normalize(); u.set(d.y, -d.x, 0).normalize(); v.crossVectors(d, u); const L = l * (.85 + z * .35), s0 = P.length / 3;
    for (const [t, b] of [[0, 1], [.5, .78], [1, .07]]) for (let j = 0; j < seg; j++) { const a = j / seg * PI * 2; q.set(0, 0, 0).addScaledVector(u, cos(a)).addScaledVector(v, sin(a)); N.push(q.x + d.x * .25, q.y + d.y * .25, q.z + d.z * .25); P.push(o.x + d.x * L * t + q.x * r * b, o.y + d.y * L * t + q.y * r * b, o.z + d.z * L * t + q.z * r * b); hell.push(t); }
    for (let k = 0; k < 2; k++) for (let j = 0; j < seg; j++) { const a = s0 + k * seg + j, b = s0 + k * seg + (j + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); }
  }
  return { roh: { P, N, I }, st: TUCH, matt: true, an: c[1] > 1.4 ? "hals" : "koerper", d: -1, a: (x, y, z) => { const k = klemme((hypot((x - c[0]) / rad[0], (y - c[1]) / rad[1], (z - c[2]) / rad[2]) - 1.02) / .42, 0, 1); return k < .3 ? "#4e2c1c" : k < .7 ? "#8a5230" : "#ffdc9c"; } };
}

// Haarwirbel auf dem Scheitel, nach hinten gestrichen
const wirbel = (a, g) => ({ f: V(.03, kap(0, KM + .29, .10, .03, KM + .41 * g + .03, -.02, .06, .018), kap(.05, KM + .29, .02, .12, KM + .39 * g + .02, -.09, .06, .018), kap(-.05, KM + .29, .03, -.08, KM + .40 * g + .02, -.10, .06, .018)), lo: [-.16, KM + .2, -.17], hi: [.18, KM + .5, .18], h: .038, st: FELL, an: "hals", a });
// Backenbart: zwei Fellspitzen, die seitlich abstehen
const backen = (x0, x1, y) => [1, -1].map((m) => ["kopf", kap(m * x0, y + .02, .06, m * x1, y - .05, -.02, .13, .018), .07]);

// ---------- Kleider der Tiere ----------
// Jede Figur hat ihre eigene Garderobe (S.kleid), den Strickpulli trägt nur Fröbelinchen. R = Rumpf der Figur, form = ganzer Körper.
const AERMEL = kap(.2, 1.17, 0, .56, 1.15, 0, .135, .112), HOSENBEIN = spiegel(V(.06, kap(.175, .52, 0, .18, .32, 0, .15, .13), kap(.18, .32, 0, .18, .14, 0, .128, .12)));
// Säume sind eine Rolle von .044: dünner als die Rasterweite der Netze (.05) franst die Kante aus
const SCHNITT = {
  oben: (R, { saum = .64, lang = .53, dick = .035, weit = 0, arm = 0, offen = 0, v = 0, bund = .044 }) => (x, y, z) => {
    const r = R(x, max(y, .66), z) - dick - weit * max(0, .8 - y); let d = weichMax(r, saum - y, .05); if (bund) d = weichMin(d, hypot(r + .027, y - saum - .034) - bund, .03);
    if (lang) { const a = AERMEL(abs(x), y, z) - .012 - arm; d = weichMin(d, weichMax(a, abs(x) - lang, .05), .09); if (bund) d = weichMin(d, hypot(max(a, -.1) + .024, abs(x) - lang + .026) - bund, .03); }
    return (offen || v) && z > 0 ? weichMax(d, offen + max(0, y - .85) * v - abs(x), .02) : d;
  },
  hose: (R, { oben = .8, unten = .2, dick = .03, weit = .022 }) => (x, y, z) => {
    let d = weichMin(weichMax(R(x, y, z) - dick, y - oben, .02), weichMax(HOSENBEIN(x, y, z) - weit, unten - y, .04), .05);
    return weichMin(d, hypot(max(HOSENBEIN(x, y, z) - weit, -.1) + .026, y - unten - .034) - .043, .025);
  },
  latz: (R, { breit = .22, hoch = 1.1, dick = .058 }) => (x, y, z) => {
    const r = R(x, y, z), b = z > 0 ? weichMax(weichMax(r - dick, abs(x) - breit, .03), max(y - hoch, .72 - y), .03) : 9;
    return min(b, weichMax(weichMax(r - dick - .012, abs(abs(x) - (z > 0 ? .175 : .175 * klemme(abs(y - .97) / .2, 0, 1))) - .064, .05), .76 - y, .03));   // Träger, hinten gekreuzt
  },
  schuerze: (R, { breit = .3, dick = .05 }) => (x, y, z) => { const r = R(x, max(y, .62), z) - dick - max(0, .75 - y) * .12, b = z > -.05 ? weichMax(weichMax(r, abs(x) - breit * (y > .9 ? 1 - (y - .9) * 1.3 : 1), .03), max(y - 1.2, .36 - y), .03) : 9; return min(b, max(r - .004, abs(y - .82) - .03)); },
  kapuze: () => V(.07, (x, y, z) => hypot(hypot(x, (z + .02) * 1.02) - .285, y - 1.36 + z * .28) - .075, ell(0, 1.3, -.33, .27, .19, .14)),
  kragen: (R, { breit = .05 }) => (x, y, z) => weichMax(hypot(hypot(x, z * 1.02) - .272, (y - 1.37 + z * .14) * .62) - breit, z > 0 ? .05 + (1.42 - y) * .3 - abs(x) : -1, .02),
};
const hinten = (f) => (x, y, z) => f(x, y, -z);
function kleider(S, R, form, haut) {
  const aus = [], h = .053;
  for (const [art, o] of S.kleid || []) {
    if (art === "knoepfe") { for (const y of o.y) for (const x of o.x || [0]) { const g = o.r || .03, z = (vorn(o.rueck ? hinten(R) : R, x, y) + (o.dick || .045)) * (o.rueck ? -1 : 1); aus.push({ f: ell(x, y, z, g, g, .018), lo: [x - g - .02, y - g - .02, z - .05], hi: [x + g + .02, y + g + .02, z + .05], h: g * .62, st: GLATT, an: "koerper", a: o.a, leicht: true }); } continue; }
    if (art === "naht") { aus.push(linie(o.p.map(([x, y]) => [x, y, (vorn(o.rueck ? hinten(R) : R, x, y) + (o.dick || .042)) * (o.rueck ? -1 : 1)]), o.r || .011, "koerper", o.a, o.n || 14)); continue; }
    if (art === "tasche") { const f = (x, y, z) => { const r = R(x, y, z) - (o.dick || .07), q = weichMax(max(abs(abs(x) - (o.x || 0)) - o.b, 0) || abs(abs(x) - (o.x || 0)) - o.b, abs(y - o.y) - o.h, .04); return z > 0 ? weichMax(r, q, .02) : 9; }, X = (o.x || 0) + o.b + .04; aus.push({ f, lo: [-X, o.y - o.h - .04, .02], hi: [X, o.y + o.h + .04, .62], h: .04, st: o.st || TUCH, an: haut, a: o.a, b: o.b2, d: o.d }); continue; }
    aus.push({ f: SCHNITT[art](R, o), lo: art === "kapuze" ? [-.42, 1.04, -.54] : [-.66, max(-.02, (o.saum ?? o.unten ?? .3) - .08), -.62], hi: [.66, 1.56, .66], h: art === "kragen" ? .038 : art === "latz" ? .043 : o.lang === 0 ? .050 : h, st: o.st || TUCH, an: haut, a: o.a, b: o.b, d: o.d, huelle: true });
  }
  // was unter einem anderen Kleidungsstück liegt, wird nicht gebaut
  const lagen = aus.filter((t) => t.huelle); for (const t of lagen) { const rest = lagen.filter((q) => q !== t); if (rest.length) t.weg = (x, y, z) => rest.some((q) => q.f(x, y, z) < -.004); }
  // Halsschmuck: verschwindet, sobald ein Schal aus dem Shop dazukommt
  if (S.hals === "tuch") aus.push({ f: V(.03, (x, y, z) => hypot(hypot(x, z * 1.03) - .27, (y - 1.37 + z * .14) * .8) - .056, (x, y, z) => z > 0 ? weichMax(R(x, y, z) - .075, max(abs(x) - (y - .98) * .72, y - 1.4), .02) : 9, ell(0, 1.38, -.33, .07, .06, .05), kap(.02, 1.36, -.35, .1, 1.18, -.42, .035, .05), kap(-.02, 1.36, -.35, -.1, 1.2, -.42, .035, .045)), lo: [-.42, .92, -.52], hi: [.42, 1.52, .6], h: .038, st: SCHAL, an: haut, weg: (x, y, z) => form(x, y, z) < -.02 });
  if (S.hals === "fliege") { const y0 = 1.32, z0 = max(vorn(form, 0, y0), .3) + .05; aus.push({ f: V(.02, (x, y, z) => weichMax(weichMax(abs(x) - .2, abs(y - y0) - .035 - abs(x) * .42, .03), abs(z - z0 + x * x * 1.2) - .035, .03), ell(0, y0, z0 + .01, .05, .05, .05)), lo: [-.25, y0 - .17, z0 - .14], hi: [.25, y0 + .17, z0 + .09], h: .028, st: SCHAL, an: "koerper" }); }
  return aus;
}
const dehne = (f, a, b) => a === 1 && b === 1 ? f : (x, y, z) => f(x / a, y, z / b) * min(a, b);

// ---------- Tiere: Fröbelinchens Körper, eigener Kopf ----------
const TIERE = {
  baer: () => { const A = "#a5662f", H = "#f6d7a8"; return { a: A, b: H, kopf: kopfRund(.405, .35, .345), grenze: nie, auge: AUGE_N, iris: "#8a4a1e", ohr: rundohr(.3, .27, .17, A, H),
    maul: { nase: ell(0, KM - .12, .34, .2, .13, .19), lach: [.175, .1, .045], a: H }, nase: { f: ell(0, KM - .045, .515, .068, .048, .04), a: "#3a2016" },
    schwanz: { teile: [["schwanz", ell(0, .66, -.42, .12, .12, .11)]], a: A }, gross: 1.1, dick: [1.2, 1.12], kleid: [["oben", { st: KARO, a: "#d8392f", b: "#5a1f26", lang: .52 }], ["hose", { st: JEANS, a: "#3d6cb0", b: "#a9c6ea", unten: .14, oben: .84, d: (x, y) => .2 - y }], ["latz", { st: JEANS, a: "#3d6cb0" }], ["tasche", { y: .98, b: .11, h: .075, dick: .085, st: JEANS, a: "#5a8ccc" }], ["knoepfe", { a: "#f7c84a", x: [-.175, .175], y: [1.09], dick: .075 }]], fuss: H, hand: H, hoch: 2.35, mehr: () => [wirbel(A, 1)] }; },
  panda: () => { const A = "#fffaf2", D = "#31313f"; return { a: A, b: D, lid: "#454556", kopf: kopfRund(.39, .35, .34), grenze: (x, y, z) => z < .06 ? -1 : .165 - hypot((abs(x) - .2) * 1.08 + (y - KM - .03) * .4, (y - KM - .02) * .74), auge: AUGE_N, iris: "#6a4528", ohr: rundohr(.29, .27, .165, D, "#565668"),
    maul: { nase: ell(0, KM - .135, .33, .165, .11, .17), lach: [.175, .085, .04], a: A }, nase: { f: ell(0, KM - .075, .485, .058, .04, .036), a: "#20202a" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.4, .1, .1, .09)]], a: A }, gross: 1.02, dick: [1.08, 1.06], kleid: [["oben", { st: GLATT, a: "#ffc928", b: "#f4f8ff", saum: .42, weit: .22, arm: .02, lang: .56, d: (x, y) => abs(x) > .5 ? -1 : .036 - abs(y - .60) }], ["kapuze", { st: GLATT, a: "#ffc928" }], ["naht", { p: [[0, 1.22], [0, 1], [0, .8], [0, .68]], a: "#e59a12", dick: .044, r: .014 }], ["knoepfe", { a: "#2f4a7a", x: [.06], y: [1.14, .96, .78], dick: .05 }], ["tasche", { x: .24, y: .68, b: .085, h: .06, st: GLATT, a: "#f2b414" }]], fuss: D, hand: D, bein: D, hoch: 2.35 }; },
  koala: () => { const A = "#a3a5ae", H = "#f6f2ec"; return { a: A, b: H, kopf: kopfRund(.38, .345, .335), grenze: (x, y, z) => min(KM - .13 - y, z - .08), auge: AUGE_N, iris: "#6a4528", ohr: rundohr(.39, .15, .235, A, "#fff0ee"),
    maul: { nase: ell(0, KM - .15, .3, .15, .1, .15), lach: [.2, .075, .035], a: H }, nase: { f: ell(0, KM - .05, .41, .075, .11, .06), a: "#2f3140" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.39, .09, .09, .08)]], a: A }, gross: .94, kleid: [["oben", { st: PUNKTE, a: "#6f63c4", b: "#ffe28a", saum: .58, weit: .1, lang: .56 }], ["hose", { st: PUNKTE, a: "#6f63c4", b: "#ffe28a", unten: .14, oben: .7 }], ["kragen", { a: "#8d82dc" }], ["naht", { rueck: true, a: "#ffd45a", r: .045, dick: .035, n: 12, p: [[.07, 1.13], [-.05, 1.09], [-.10, .98], [-.05, .87], [.07, .83]] }], ["knoepfe", { a: "#fff4d6", y: [1.12, .94, .76] }]], fuss: "#565c70", hand: "#565c70", hoch: 2.3 }; },
  katze: () => { const A = "#e8994c", D = "#b4571f", H = "#fff6ea", an = (y, x) => sin(y * 44 + abs(x) * 6) * .05 - .012; return { a: A, b: D, wimpern: 2, kopf: [...kopfRund(.375, .33, .33), ...backen(.27, .47, KM - .15)], grenze: (x, y, z) => z > .12 ? (y > KM + .16 ? .028 - min(abs(x), abs(abs(x) - .1)) : -1) : an(y, x), streifen: (x, y) => an(y, 0), auge: AUGE_N, iris: "#5aa83a", ohr: spitzohr(.37, .165, A, "#ffc2bd"),
    maul: { nase: V(.05, ell(.078, KM - .13, .33, .115, .09, .115), ell(-.078, KM - .13, .33, .115, .09, .115)), lach: [.165, .08, .035], a: H }, nase: { f: ell(0, KM - .06, .435, .04, .028, .028), a: "#ff7f8e" },
    schwanz: { teile: [["schwanz", kette(.05, [0, .66, -.3, .07], [0, .6, -.52, .072], [0, .78, -.72, .076], [0, 1.08, -.78, .08], [0, 1.32, -.66, .075])]], a: A, b: D, d: (x, y, z) => sin((y - z) * 26) * .05 - .01, lo: [-.14, .46, -.92], hi: [.14, 1.46, -.2] },
    gross: .98, dick: [.88, .9], schal: ["e2333f", "d42a38"], hals: "tuch", kleid: [["oben", { st: RINGEL, a: "#27407e", b: "#fffaf0", saum: .66, lang: .54 }]], fuss: H, hand: H, hoch: 2.35,
    mehr: () => [1, -1].flatMap((m) => [-.03, .02].map((d) => linie([[m * .17, KM - .12 + d * .5, .38], [m * .29, KM - .11 + d, .37], [m * .42, KM - .13 + d * 2.2, .3]], .007, "hals", "#fffaf0", 6))) }; },
  mops: () => { const A = "#eec58c", D = "#40302d"; return { a: A, b: D, kopfMass: [1.2, 1.08, 1.13], kopf: kopfRund(.385, .34, .335), grenze: (x, y, z) => z < .1 ? -1 : max(.02 - abs(y - KM - .235 - x * x * .6) + (abs(x) > .11 ? -.05 : 0), .25 - hypot(x * .9, (y - KM + .13) * 1.35)), auge: [.165, KM + .06, .265, .135, .15, .12], iris: "#8a5226",
    ohr: { an: [.29, KM + .24, -.02], f: { f: V(.05, ell(.03, .02, 0, .09, .06, .07), ell(.085, -.075, .02, .075, .12, .05)), d: () => -1 }, a: () => D, b: D, lo: [-.1, -.24, -.1], hi: [.2, .12, .12] },
    maul: { nase: V(.05, ell(.09, KM - .135, .31, .13, .115, .13), ell(-.09, KM - .135, .31, .13, .115, .13)), kiefer: ell(0, KM - .265, .27, .13, .055, .14), zunge: V(.02, ell(0, KM - .225, .29, .12, .04, .15), ell(0, KM - .27, .43, .055, .06, .025)), a: D }, nase: { f: ell(0, KM - .05, .42, .062, .042, .035), a: "#171013" },
    schwanz: { teile: [["schwanz", kette(.02, [0, .66, -.36, .075], [0, .76, -.52, .072], [.09, .88, -.51, .066], [.10, .85, -.41, .055], [0, .8, -.43, .045])]], a: A, lo: [-.12, .54, -.64], hi: [.2, 1, -.2] }, gross: .9, dick: [1.24, 1.2], schal: ["d8323e", "c42836"], hals: "fliege", kleid: [["oben", { st: KARO, a: "#3c7f5c", b: "#1f4a3a", lang: 0, offen: .03, v: .42, saum: .58, dick: .045 }], ["naht", { rueck: true, a: "#1f4a3a", r: .036, dick: .068, p: [[-.26, .84], [-.12, .82], [0, .815], [.12, .82], [.26, .84]] }], ["knoepfe", { rueck: true, a: "#f7c84a", x: [0], y: [.815], dick: .105, r: .042 }], ["knoepfe", { a: "#f7c84a", x: [.08], y: [.82, .68], dick: .055 }]], fuss: A, hand: A, hoch: 2.3 }; },
  affe: () => { const A = "#8f532e", H = "#f8d7ac"; return { a: A, b: H, lid: "#d29a6c", kopf: kopfRund(.375, .345, .33), grenze: (x, y, z) => z < .08 ? -1 : .215 - min(hypot(abs(x) - .15, (y - KM - .06) * .95), hypot(x * .72, y - KM + .13)), auge: AUGE_N, iris: "#8a4a1e", ohr: rundohr(.42, .03, .17, A, H),
    maul: { nase: ell(0, KM - .13, .31, .22, .12, .16), lach: [.185, .13, .055], a: H }, nase: { f: spiegel(ell(.03, KM - .075, .46, .016, .012, .014)), a: "#5a2f1a" },
    schwanz: { teile: [["schwanz", kette(.05, [0, .66, -.3, .07], [0, .58, -.5, .07], [0, .64, -.7, .07], [0, .84, -.84, .068], [0, 1.07, -.87, .066], [0, 1.25, -.78, .064], [0, 1.27, -.63, .062], [0, 1.15, -.57, .06])]], a: A, lo: [-.12, .46, -.98], hi: [.12, 1.38, -.2] },
    gross: .97, dick: [.92, .94], kleid: [["oben", { st: BLUMEN, a: "#16a394", b: "#ff6f7d", lang: .42, arm: .025, offen: .05, v: .3, saum: .58, dick: .05, weit: .15 }], ["kragen", { a: "#fff1d8" }], ["hose", { a: "#ffb52e", unten: .3, oben: .72, weit: .03 }]], fuss: H, hand: H, hoch: 2.3,
    mehr: () => [{ f: V(.03, kap(0, KM + .30, 0, .06, KM + .52, -.05, .085, .022), kap(.06, KM + .29, .04, .18, KM + .44, .02, .07, .02), kap(-.06, KM + .29, .02, -.13, KM + .45, -.03, .07, .02), kap(0, KM + .24, -.14, .02, KM + .38, -.24, .08, .02)), lo: [-.2, KM + .14, -.3], hi: [.24, KM + .57, .16], h: .036, st: FELL, an: "hals", a: A }] }; },
  pinguin: () => { const A = "#2b4274", H = "#fdf9f2", O = "#ff9a2a"; return { a: A, b: H, lid: "#3d5890", fluegel: true, braue: false, kopf: kopfRund(.385, .355, .345), grenze: (x, y, z) => z < .06 ? -1 : .25 - min(hypot(abs(x) - .15, (y - KM - .03) * .9), hypot(x * .7, y - KM + .13)), auge: AUGE_N, iris: "#3f68b0",
    schnabel: { f: V(.02, ell(0, KM - .1, .42, .13, .065, .18), ell(0, KM - .165, .37, .1, .045, .14)), a: "#ffb13a", b: "#e87314", d: (x, y) => KM - .135 - y },
    schwanz: { teile: [["schwanz", kap(0, .62, -.3, 0, .44, -.56, .13, .05)]], a: A, lo: [-.18, .34, -.66], hi: [.18, .82, -.14] }, gross: .92, dick: [1.22, 1.18], bauch: "#fdf9f2", schal: ["ee3f4e", "d92f40"], hals: "fliege", fuss: O, hand: A, bein: A, hoch: 2.25,
    mehr: () => [{ f: V(.03, kap(0, KM + .31, 0, .06, KM + .47, -.05, .07, .02), kap(-.03, KM + .31, .01, -.10, KM + .44, -.02, .06, .018)), lo: [-.16, KM + .22, -.12], hi: [.14, KM + .52, .11], h: .032, st: FELL, an: "hals", a: A },
      ...[1, -1].flatMap((m) => [[.02, 0, .052], [-.05, -.03, .044], [-.12, .03, .036]].map(([h, v, r]) => linie([[m * .07, KM + .262, .27], [m * .23, KM + .295 + h * .2, .19], [m * .37, KM + .25 + h * .6, .02 + v * .4], [m * .47, KM + .13 + h * 1.4, -.13 + v]], r, "hals", "#ffc53a", 8)))] }; },
  elefant: () => { const A = "#9aa2b4", H = "#ffb3c2"; return { a: A, b: H, kopf: kopfRund(.4, .37, .35), grenze: (x, y, z) => z < .1 ? -1 : .055 - hypot(abs(x) - .3, y - KM + .1), auge: [.17, KM + .09, .275, .125, .145, .115], iris: "#4f86c8",
    ohr: { an: [.34, KM + .06, -.04], f: (() => { const o = V(.08, ell(.24, .04, 0, .27, .28, .055), ell(.2, -.17, 0, .18, .2, .05)), i = V(.08, ell(.25, .03, .07, .21, .22, .07), ell(.2, -.16, .07, .13, .15, .06)); return { f: ohne(o, i, .02), d: (x, y, z) => z > -.01 ? -i(x, y, z) + .012 : -1 }; })(), b: H, lo: [-.1, -.42, -.12], hi: [.58, .38, .12] },
    schnabel: { st: FELL, h: .04, f: kette(.05, [0, KM - .06, .28, .14], [0, KM - .17, .46, .115], [0, KM - .33, .55, .098], [0, KM - .44, .66, .088], [0, KM - .4, .78, .082]), a: A, b: H, d: (x, y, z) => .055 - hypot(x, y - KM + .385, z - .86), lo: [-.18, KM - .58, .1], hi: [.18, KM + .12, .92] }, laecheln: [.17, .15, .05],
    schwanz: { teile: [["schwanz", kap(0, .68, -.32, 0, .5, -.5, .034, .024)], ["schwanz", ell(0, .45, -.53, .05, .075, .05)]], a: A, b: "#5a6072", d: (x, y) => .5 - y, lo: [-.09, .34, -.62], hi: [.09, .76, -.24] }, gross: 1.12, dick: [1.2, 1.16], kleid: [["oben", { st: TUCH, a: "#ffcf33", b: "#2f62c8", lang: 0, saum: .6, d: (x, y) => .035 - abs(y - .78) }], ["hose", { a: "#2f62c8", b: "#ffcf33", unten: .27, oben: .7, weit: .035, d: (x, y, z) => .03 - abs(z) - (y > .56 ? 1 : 0) }], ["naht", { p: [[-.07, 1.08], [.07, 1.08], [.0, .88]], a: "#2f62c8", r: .022 }], ["naht", { rueck: true, dick: .035, p: [[.12, 1.12], [.02, 1.13], [-.11, 1.12]], a: "#2f62c8", r: .038 }], ["naht", { rueck: true, dick: .035, p: [[-.11, 1.12], [-.05, 1.0], [.02, .86]], a: "#2f62c8", r: .038 }]], fuss: "#f4ede0", hand: A, hoch: 2.3 }; },
  leo: () => { const A = "#8ed064", H = "#d6f0a8", punkte = []; for (let i = 0; i < 34; i++) { const y = 1 - 2 * (i + .5) / 34, r = sqrt(1 - y * y), w = i * PI * (3 - sqrt(5)); punkte.push([cos(w) * r, y, sin(w) * r]); }
    const C = [0, .98, -.27], R = [.54, .55, .40], schale = weichSchnitt(ell(...C, ...R), (x, y, z) => z + .16, .05);
    return { a: A, b: H, lid: "#6fbb4a", kopf: kopfRund(.375, .345, .335), grenze: (x, y, z) => min(KM - .1 - y, z - .1), auge: AUGE_N, iris: "#c07a22", laecheln: [.17, .14, .055],
      nase: { f: spiegel(ell(.032, KM - .06, .345, .014, .011, .012)), a: "#4a7a36" }, schwanz: { teile: [["schwanz", kap(0, .62, -.4, 0, .55, -.62, .07, .025)]], a: A, lo: [-.12, .46, -.7], hi: [.12, .74, -.28] },
      gross: .95, dick: [1.06, 1], bauch: "#eaf3b4", schal: ["ff8a3a", "f57a28"], hals: "tuch", fuss: H, hand: H, hoch: 2.2, wangen: true,
      mehr: () => [{ f: schale, lo: [-.61, .36, -.74], hi: [.61, 1.6, -.08], h: .05, st: GLATT, an: "koerper", a: (x, y, z) => { const a = (x - C[0]) / R[0], b = (y - C[1]) / R[1], c = (z - C[2]) / R[2], l = hypot(a, b, c) || 1; let p = 9; for (const v of punkte) p = min(p, hypot(a / l - v[0], b / l - v[1], c / l - v[2])); return "#" + new T.Color("#8fdc5c").lerp(new T.Color("#2f9a55"), Math.round(klemme(p / .26, 0, 1) * 10) / 10).getHexString(); }, b: "#1a5f3a", d: (x, y, z) => { const a = (x - C[0]) / R[0], b = (y - C[1]) / R[1], c = (z - C[2]) / R[2], l = hypot(a, b, c) || 1; let p = 9, q = 9; for (const v of punkte) { const e = hypot(a / l - v[0], b / l - v[1], c / l - v[2]); if (e < p) { q = p; p = e; } else if (e < q) q = e; } return (.075 - (q - p)) * .35; } },
        { f: (x, y, z) => hypot(hypot(x, (y - .98) * .97) - .53, z + .165) - .062, lo: [-.64, .34, -.26], hi: [.64, 1.62, -.06], h: .04, st: GLATT, an: "koerper", a: "#f2dc8c" }] }; },
  pip: () => { const A = "#ffd02e", O = "#ff9a5a", c = cos(.4), s = sin(.4); const flach = ell(.21, 0, 0, .215, .036, .125), blatt = (x, y, z) => { const a = x * c + y * s, b = -x * s + y * c; return flach(a, b - .06 * sin(klemme(a / .42, 0, 1) * PI), z) * .8; };
    return { a: A, b: O, lid: "#f5b91e", braue: false, wimpern: 1, kopfMass: [1.15, 1.15, 1.13], kopf: kopfRund(.41, .375, .37), grenze: (x, y, z) => z < .1 ? -1 : .06 - hypot(abs(x) - .27, y - KM + .1), auge: [.15, KM + .02, .3, .125, .14, .11], iris: "#7a5420", laecheln: [.165, .14, .06],
      ohr: { an: [.01, KM + .5, 0], f: { f: (x, y, z) => blatt(x / 1.35, y / 1.35, z / 1.35) * 1.35, d: (x, y) => .012 - abs((-x * s + y * c) / 1.35 - .05 * sin(klemme((x * c + y * s) / .54, 0, 1) * PI)) }, a: () => "#6cc244", b: "#b4ea68", lo: [-.08, -.2, -.21], hi: [.61, .48, .21] },
      schwanz: { teile: [["schwanz", ell(0, .66, -.38, .07, .07, .07)]], a: A }, gross: .86, dick: [1.08, 1.06], bauch: "#fff0a0", kleid: [["oben", { st: STEPP, a: "#ee5a3c", lang: 0, offen: .04, v: .2, dick: .075, saum: .6, bund: 0 }]], fuss: "#ffb52a", hand: "#ffb52a", hoch: 2.4, wangen: true,
      mehr: () => { const k = ell(0, KM, 0, .41, .375, .37), by = KM + .25, bz = vorn(k, 0, by), dose = (a, b, d, r) => (x, y, z) => { const X = abs(x) - a + r, Y = abs(y - by) - b + r, Z = abs(z - bz) - d + r; return hypot(max(X, 0), max(Y, 0), max(Z, 0)) + min(max(X, Y, Z), 0) - r; };
        return [{ f: kap(0, KM + .33, 0, 0, KM + .53, 0, .04, .028), lo: [-.08, KM + .26, -.08], hi: [.08, KM + .6, .08], h: .028, st: FELL, an: "hals", a: "#5aa83a" },
          { f: (x, y, z) => hypot(max(k(x, y, z) - .012, 0), max(abs(y - by + z * .1) - .035, 0)) - .012, lo: [-.46, KM + .1, -.44], hi: [.46, KM + .38, .44], h: .034, st: GLATT, an: "hals", a: "#22b3c9" },
          { f: dose(.21, .08, .05, .045), lo: [-.25, KM + .12, bz - .1], hi: [.25, KM + .38, bz + .1], h: .026, st: GLATT, an: "hals", a: "#313a55" }, { f: dose(.175, .053, .066, .035), lo: [-.22, KM + .15, bz - .1], hi: [.22, KM + .35, bz + .11], h: .022, st: GLATT, an: "hals", a: "#ffb84a", b: "#ff5f7a", d: (x, y) => .02 - (y - by) - x * .25 }]; } }; },
  igel: () => { const A = "#a87a52", H = "#ffe9cb", D = "#54331e"; return { a: H, b: A, lid: "#b98a62", kopf: kopfRund(.36, .33, .32), grenze: (x, y, z) => max(.14 - z, y - KM - .2), auge: AUGE_N, iris: "#8a5226", ohr: rundohr(.33, .17, .095, A, "#ffb3b6"),
    maul: { nase: kap(0, KM - .11, .22, 0, KM - .13, .46, .15, .07), lach: [.19, .06, .03], a: H }, nase: { f: ell(0, KM - .1, .53, .06, .05, .048), a: "#2c1c1c" },
    schwanz: { teile: [["schwanz", ell(0, .68, -.38, .06, .06, .06)]], a: A }, gross: .86, dick: [1.1, 1.08], bauch: "#ffe9cb", kleid: [["schuerze", { a: "#3f8f4e" }], ["tasche", { y: .66, b: .15, h: .085, dick: .085, a: "#66b36a" }]], fuss: H, hand: H, beinA: A, hoch: 2.3,
    mehr: () => [stacheln([0, KM, -.01], [.35, .325, .31], 120, (x, y, z) => z < .24 - max(0, .75 - y) * .32 && !(y < -.75), .20, .072), stacheln([0, .86, -.03], [.42, .44, .40], 150, (x, y, z) => z < -.12 && abs(x) < .93 && y > -.72, .19, .072)] }; },
  hase: () => {
    const A = "#c9a98a", H = "#fff4e6", ro = "#f6a7a6";
    return { a: A, b: H, kopf: [["kopf", ell(0, KM, 0, .37, .35, .34), .1], ["kopf", ell(0, KM - .12, .1, .33, .22, .26), .1]], grenze: (x, y, z) => max(.09 - y, min(.33 - hypot(x * .95, (y - KM + .13) * 1.25, z - .36), .1)),
      auge: [.158, KM + .075, .27, .13, .155, .12], iris: "#8a5a34",
      maul: { nase: V(.05, ell(.09, KM - .125, .36, .135, .105, .13), ell(-.09, KM - .125, .36, .135, .105, .13)), kiefer: ell(0, KM - .25, .3, .12, .06, .12), zunge: ell(0, KM - .205, .32, .115, .04, .125), a: H },
      nase: { f: ell(0, KM - .045, .475, .052, .036, .035), a: "#ee7f8b" },
      ohr: { an: [.15, KM + .28, -.02], knick: (() => {      // linkes Ohr klappt um
        const dr = (x, y) => [x * .97 - y * .24, x * .24 + y * .97], o = ell(0, .34, 0, .13, .38, .06), i = ell(0, .33, .06, .088, .30, .055), C = cos(2.25), S = sin(2.25);
        return { f: (x, y, z) => { const [a, b] = dr(x, y), q = b - .38, A = a * C - q * S, B = a * S + q * C + .38; return weichMin(weichMax(ohne(o, i, .02)(a, b, z), b - .42, .03), weichMax(o(A, B, z - .02), .36 - B, .03), .05); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 && b < .36 ? -i(a, b, z) + .012 : -1; }, lo: [-.14, -.08, -.12], hi: [.64, .64, .14] }; })(),
      f: (() => { const dr = (x, y) => [x * .97 - y * .24, x * .24 + y * .97], o = ell(0, .34, 0, .13, .38, .06), i = ell(0, .33, .06, .088, .30, .055); return { f: (x, y, z) => { const [a, b] = dr(x, y); return ohne(o, i, .02)(a, b, z); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 ? -i(a, b, z) + .012 : -1; } }; })(), b: ro, lo: [-.12, -.08, -.1], hi: [.38, .8, .1] },
      schwanz: { teile: [["schwanz", ell(0, .66, -.43, .16, .16, .15), .03]], a: H }, zaehne: [KM - .205, .43], kopfMass: [1.1, 1.08, 1.1], gross: 1.02, dick: [.88, .9], kleid: [["oben", { a: "#8fd8c0", b: "#ffffff", saum: .64, lang: .55, arm: .015, dick: .045 }], ["kapuze", { a: "#8fd8c0" }], ["tasche", { y: .8, b: .2, h: .1, dick: .07, a: "#74c4aa" }], ["hose", { a: "#ff7f8e", unten: .3, oben: .7, weit: .03 }]], hoch: 2.75, mehr: () => [wirbel(A, .9)] };
  },
  fuchs: () => {
    const A = "#e0702a", H = "#fff3e2", D = "#4a2820";
    const schn = kap(0, KM - .1, .2, 0, KM - .135, .56, .17, .072);
    return { a: A, b: H, dunkel: D, kopf: [["kopf", ell(0, KM, 0, .37, .33, .33), .1], ["kopf", ell(.2, KM - .1, .06, .2, .17, .2), .08], ["kopf", ell(-.2, KM - .1, .06, .2, .17, .2), .08], ...backen(.28, .52, KM - .17)], grenze: (x, y, z) => min(KM - .035 - y + abs(x) * .22 - max(0, .16 - abs(x)) * .55, z - .02 + abs(x) * .1),
      auge: [.155, KM + .075, .255, .125, .145, .115], iris: "#c98a1e",
      maul: { nase: schn, kiefer: kap(0, KM - .25, .2, 0, KM - .25, .42, .1, .055), zunge: kap(0, KM - .215, .2, 0, KM - .215, .46, .09, .04), a: A, b: H, d: (x, y) => KM - .085 - y - max(0, .1 - abs(x)) * .35 },
      nase: { f: ell(0, KM - .085, .62, .056, .045, .045), a: "#2a1a1c" },
      ohr: { an: [.2, KM + .2, -.02], f: (() => { const dr = (x, y) => [x * .96 - y * .28, x * .28 + y * .96], o = (x, y, z) => { const t = klemme(y / .42, 0, 1), r = .175 * (1 - t * .82) * (1 + .2 * sin(t * PI)); return (hypot(x, z * 2, y > .42 ? y - .42 : y < 0 ? y : 0) - r) * .6; }, i = ell(0, .15, .085, .085, .17, .07); return { f: (x, y, z) => { const [a, b] = dr(x, y); return ohne(o, i, .02)(a, b, z); }, d: (x, y, z) => { const [a, b] = dr(x, y); return z > 0 && b < .31 ? -i(a, b, z) + .012 : -1; } }; })(), a: (x, y) => y > .31 ? D : A, b: "#ffe2c8", lo: [-.22, -.1, -.13], hi: [.42, .53, .13] },
      schwanz: { teile: [["schwanz", kette(.06, [0, .66, -.3, .075], [0, .55, -.54, .15], [0, .70, -.82, .205], [0, 1.02, -.98, .165], [0, 1.30, -.93, .045]), .03]], d: (x, y, z) => y - 1.0 + sin(Math.atan2(x, z + .93) * 5) * .03, lo: [-.28, .32, -1.22], hi: [.28, 1.42, -.2] },
      gross: 1.04, dick: [.88, .92], schal: ["2f9e8f", "FFE3A0"], hals: "schal", kleid: [["oben", { st: JEANS, a: "#2c3a66", b: "#2c3a66", saum: .3, weit: .34, lang: .55, dick: .045 }], ["naht", { p: [[0, 1.15], [0, .95], [0, .75], [0, .66]], a: "#1b2444", dick: .052, r: .012 }], ["naht", { rueck: true, a: "#3d4f8a", r: .04, dick: .05, p: [[-.24, .92], [-.12, .905], [0, .90], [.12, .905], [.24, .92]] }], ["knoepfe", { rueck: true, a: "#e9b65a", x: [-.17, .17], y: [.91], dick: .09, r: .034 }], ["knoepfe", { a: "#e9b65a", x: [-.09, .09], y: [1.06, .88, .7], dick: .055 }]], schal: ["2f9e8f", "FFE3A0"], hoch: 2.4 };
  },
};
function tierPlan(id) {
  const S = TIERE[id](), M0 = MT * (S.gross || 1), [db, dt] = S.dick || [1, 1], glied = TEILE.filter(([n]) => !["hals", "kopf", "schwanz", "quaste"].includes(n)).filter((t, i, a) => !/^hand/.test(t[0]) || a.findIndex((q) => q[0] === t[0]) === i)   // von der Hand nur der Unterarm, die Pfote kommt unten dazu
    .map(([n, f, k]) => [ZU[n], n === "huefte" || n === "brust" ? dehne(f, db, dt) : S.fluegel && /^(arm|hand)/.test(n) ? (x, y, z) => f(x, 1.15 + (y - 1.15) * 1.7, z * .82) * .6 : f, k]);
  const pfote = S.fluegel ? (x, y, z) => ell(.80, 1.14, 0, .22, .05, .135)(abs(x), y, z)
    : (x, y, z) => { x = abs(x); let d = kap(.70, 1.145, 0, .80, 1.14, 0, .096, .108)(x, y, z); for (const [q, l] of [[-.078, .90], [0, .935], [.078, .90]]) d = weichMin(d, kap(.80, 1.14, q * .9, l, 1.125, q * 1.12, .058, .05)(x, y, z), .018); return weichMin(d, kap(.76, 1.18, .05, .81, 1.245, .10, .056, .046)(x, y, z), .035); };
  const R = (x, y, z) => weichMin(weichMin(glied[0][1](x, y, z), glied[1][1](x, y, z), .1), glied[2][1](x, y, z), .14);
  const liste = [...glied, ["hals", kap(0, 1.15, 0, 0, 1.6, 0, .23, .24), .1], ...S.kopf.map(([, f, k]) => ["hals", f, k])];
  const form = (x, y, z) => { let d = 9; for (const [, f, k] of liste) { const e = f(x, y, z); d = d > 8 ? e : weichMin(d, e, k); } return d; }, kopf = (x, y, z) => { let d = 9; for (const [, f, k] of S.kopf) { const e = f(x, y, z); d = d > 8 ? e : weichMin(d, e, k); } return d; };
  const haut = naehe(liste), M = S.maul, teile = [], imKopf = (x, y, z) => kopf(x, y, z) < -.03, arm = (x, y) => abs(x) > .5 && y > .9, fuss = S.fuss || S.dunkel || S.b, hand = S.hand || S.dunkel || S.b, glieda = S.bein || S.beinA || S.a, garderobe = kleider(S, R, form, haut), huellen = garderobe.filter((t) => t.huelle).map((t) => t.f), bauch = (y) => S.bauch && y > .24 && y < 1.25;
  teile.push({ f: form, lo: [-1.02, -.13, -.62], hi: [1.02, KM + .42, .5], h: .055, st: FELL, an: haut, a: (x, y, z) => arm(x, y) || y < (S.beinA && z < .06 ? 1.55 : 1.25) ? glieda : S.a, b: (x, y) => arm(x, y) ? hand : bauch(y) ? S.bauch : y < 1.25 ? (S.streifen && y > .2 ? S.b : fuss) : S.b, d: (x, y, z) => arm(x, y) ? abs(x) - .71 : bauch(y) ? (z > 0 ? .29 * db - hypot(x, (y - .84) * .78) : -1) : y < 1.25 ? S.streifen && y > .2 ? S.streifen(x, y) : .185 - y : S.grenze(x, y, z), weg: (x, y, z) => huellen.some((f) => f(x, y, z) < -.026) || abs(x) > .775 && y > .9 || !!M && M.nase(x, y, z) < -.03 });
  teile.push({ f: pfote, lo: [-1.04, 1, -.2], hi: [1.04, 1.32, .2], h: .042, st: FELL, an: haut, a: hand, weg: (x) => abs(x) < .735 });
  const sohle = TEILE.find(([n]) => n === "fussL")[1]; if (!S.fluegel) for (const m of [1, -1]) for (const q of [-.048, .048]) teile.push(linie([.165, .125, .08].map((y) => [m * .185 + q, y, vorn(sohle, .185 + q * m, y) + .009]), .011, m > 0 ? "knieR" : "knieL", dunkel(fuss, .42), 4));
  teile.push(...garderobe);
  if (S.hals === "schal") { const ring = (r, y0, d) => (x, y, z) => hypot(hypot(x, z * 1.03) - r, y - y0 - x * .1 + z * .1) - d, s = V(.03, ring(.265, 1.33, .078), ring(.245, 1.43, .066), ell(.17, 1.33, .27, .085, .09, .07), kap(.18, 1.3, .32, .2, .98, .43, .06, .075)); teile.push({ f: s, lo: [-.44, .86, -.42], hi: [.44, 1.58, .55], h: .038, st: SCHAL, an: haut, weg: (x, y, z) => form(x, y, z) < -.02 }); }
  if (M && M.lach) { const [y0, b, h] = M.lach, an = (x, y) => [x, y, vorn(M.nase, x, y) + .006]; teile.push(linie([-1, -.6, 0, .6, 1].map((v) => an(v * b, KM - y0 + h * v * v)), .014, "mund", "#4a2620", 14)); if (S.nase) teile.push(linie([0, .5, 1].map((v) => an(0, KM - y0 + .06 * v)), .009, "hals", "#4a2620", 4)); }
  if (M) teile.push({ f: M.kiefer ? V(.02, M.nase, M.kiefer) : M.nase, lo: [-.32, KM - .4, .02], hi: [.32, KM + .1, .72], h: .036, st: FELL, an: "hals", a: M.a, b: M.b, d: M.d, weg: imKopf },
    M.zunge && { f: M.zunge, lo: [-.24, KM - .36, .02], hi: [.24, KM - .1, .6], h: .03, st: MUND, an: "hals", a: "#c4485c", b: "#ff9aa6", d: (x, y) => y - KM + .24, leicht: true });
  if (M && !M.zunge) teile.pop();
  if (S.nase) teile.push({ f: S.nase.f, lo: [-.09, KM - .18, .3], hi: [.09, KM + .08, .7], h: .02, st: GLATT, an: "hals", a: S.nase.a });
  if (S.schnabel) teile.push({ lo: [-.16, KM - .26, .2], hi: [.16, KM + .02, .62], h: .032, st: GLATT, an: "hals", weg: imKopf, ...S.schnabel });
  if (S.laecheln) { const [y0, b, h] = S.laecheln; teile.push(linie([-1, -.6, 0, .6, 1].map((v) => { const x = v * b, y = KM - y0 - .02 + h * v * v; return [x, y, vorn(kopf, x, y) + .008]; }), .015, "mund", "#5a2c24", 14)); }
  if (S.zaehne) teile.push({ f: spiegel((x, y, z) => { const a = max(abs(x - .024) - .016, abs(y - S.zaehne[0]) - .028, abs(z - S.zaehne[1]) - .008); return a - .007; }), lo: [-.07, S.zaehne[0] - .06, S.zaehne[1] - .04], hi: [.07, S.zaehne[0] + .06, S.zaehne[1] + .04], h: .013, st: GLATT, an: "hals", a: "#fffdf6", leicht: true });
  const [ax, ay, az, rx, ry, rz] = S.auge; teile.push(...augen([ax, ay, az], [rx, ry, rz], S.iris, S.lid || S.a, { wimpern: S.wimpern }));
  // Brauen am eigenen Gelenk
  const BY = ay + ry + .045, BZ = vorn(kopf, ax, BY); if (S.braue !== false) for (const m of [1, -1]) teile.push(linie([[-.085, -.012], [-.03, .018], [.035, .02], [.09, -.014]].map(([x, y]) => [m * (ax + x), BY + y, max(vorn(kopf, ax + x, BY + y), .13) + .012]), .026, m > 0 ? "braueR" : "braueL", S.braue || dunkel(S.lid || S.a, .34), 8));
  const O = S.ohr, [ox, oy, oz] = O ? O.an : [.3, KM, 0];
  if (O) for (const m of [1, -1]) { const Q = m < 0 && O.knick || O.f, lo = Q.lo || O.lo, hi = Q.hi || O.hi; teile.push({ f: (x, y, z) => Q.f(x * m - ox, y - oy, z - oz), lo: [m > 0 ? ox + lo[0] : -ox - hi[0], oy + lo[1], oz + lo[2]], hi: [m > 0 ? ox + hi[0] : -ox - lo[0], oy + hi[1], oz + hi[2]], h: .034, st: FELL, an: (x, y, z) => { const w = glatt(-.02, .08, kopf(x, y, z)); return [[m > 0 ? "ohrR" : "ohrL", w + 1e-4], ["hals", 1 - w]]; }, a: O.a ? (x, y) => O.a(x * m - ox, y - oy) : S.a, b: O.b, d: (x, y, z) => Q.d(x * m - ox, y - oy, z - oz), weg: (x, y, z) => kopf(x, y, z) < -.02 }); }
  const W = S.schwanz; teile.push({ f: V(.05, ...W.teile.map((t) => t[1])), lo: W.lo || [-.2, .44, -.66], hi: W.hi || [.2, .9, -.2], h: .057, st: FELL, an: "schwanz", a: W.a || S.a, b: W.b || S.b, d: W.d });
  if (S.mehr) teile.push(...S.mehr());
  const KG = S.kopfMass || [1.13, 1.12, 1.12], weite = kopfWeite(KG, 1.3, 1.6), wy = (y) => weite(0, y, 0)[1], mundY = KM - (S.maul && S.maul.lach || S.laecheln || [.17])[0];
  const HY = 1.3 * M0, g = { koerper: [null, 0, 0, 0], hals: ["koerper", 0, HY, 0], halsAnker: ["hals", 0, -.1, -.02], kopf: ["hals", 0, wy(KM) * M0 - HY - .05, 0], gesicht: ["hals", 0, wy(ay) * M0 - HY - .08, (-(az - .27) * M0 - .108) * KG[2]], mund: ["hals", 0, wy(mundY) * M0 - HY, -vorn(S.maul ? S.maul.nase : kopf, 0, mundY) * KG[2] * M0], schwanz: ["koerper", 0, .66 * M0, .3 * M0] };
  for (const [n, s] of [["R", -1], ["L", 1]]) { { const o = weite(ox, oy, oz), b = weite(ax, BY, BZ); g["ohr" + n] = ["hals", s * o[0] * M0, o[1] * M0 - HY, -o[2] * M0]; g["braue" + n] = ["hals", s * b[0] * M0, b[1] * M0 - HY, -b[2] * M0]; } glieder(g, n, s, M0, .32, 1.17, .24, .18, .52, .2, .5); }
  S.kopfS = KG[0]; return { weite, mass: M0, gross: S.gross || 1, tief: dt, hoch: S.hoch, gelenke: g, teile, arm: [.32, 1.17, .56, 1.15], stoff: S };
}
const MT = .82;
const ZU = { huefte: "koerper", brust: "koerper", armL: "neigR", handL: "handR", armR: "neigL", handR: "handL", beinL: "beinR", knieL: "knieR", fussL: "knieR", beinR: "beinL", knieR: "knieL", fussR: "knieL" };
function glieder(g, n, s, M, ax, ay, al, bx, by, bl, neig) {
  g["arm" + n] = ["koerper", s * ax * M, ay * M, 0]; g["neig" + n] = ["arm" + n, 0, 0, 0, s * neig]; g["hand" + n] = ["neig" + n, 0, -al * M, 0];
  g["bein" + n] = ["koerper", s * bx * M, by * M, 0]; g["knie" + n] = ["bein" + n, 0, -bl * M, 0];
}

// ---------- Menschen ----------
const LEUTE = {
  anja: { haut: "#fbc8b0", rot: "#f7857f", haar: "#f7b53f", haar2: "#ffe79a", iris: "#3f93d6", hose: "#3f6fb8", umschlag: "#9dbce8", schuh: "#fff7ee", sohle: "#ee5a7c", jacke: "#f0508a", streif: "#fff6fa", zopf: true, mimik: "frech", mundart: "frech", sprossen: true, pfeife: true, braue: "#8f5f2a" },
  marlena: { haut: "#fccdb4", rot: "#f7857f", haar: "#f3bd58", haar2: "#ffeeb0", iris: "#4aa37c", hose: "#fff1d6", umschlag: "#ffe07a", schuh: "#fff7ee", sohle: "#8059b4", kleid: "#8059b4", tupfen: "#ffe07a", lang: true, reif: "#8059b4", wange: 1.04, mimik: "froh", braue: "#9a6a24" },
  frau: { haut: "#f3bd98", rot: "#ee7f72", haar: "#4a2c20", haar2: "#8a5a3c", braue: "#3a2218", iris: "#4f8a5a", hose: "#3d4a63", umschlag: "#7f8fb0", schuh: "#c8643c", sohle: "#6a3420", blazer: "#d9a566", revers: "#b98042", bluse: "#fff7ea", saum: .34, dutt: true, brille: "#7a2f2a", guertel: true, wange: .95 },
  aylin: { haut: "#dea079", rot: "#d8685c", haar: "#2e1d1b", haar2: "#6b4334", braue: "#22130f", iris: "#6a3c1c", hose: "#33324a", umschlag: "#5a5878", schuh: "#e2404f", sohle: "#fff7ee", lippe: "#a83240", blazer: "#4a7fc4", revers: "#8db4e6", bluse: "#fffaf0", bluseB: "#e2404f", saum: .66, lang: true, welle: true, wange: .98, ohrring: true },
  anke: { haut: "#fbc5a8", rot: "#f27c74", haar: "#dba85a", haar2: "#ffe0a0", iris: "#4f86c8", hose: "#3b3a52", umschlag: "#3b3a52", schuh: "#4a3046", sohle: "#2c1c2c", lippe: "#b83c50", blazer: "#6a50ae", revers: "#8a70cc", bluse: "#fff4e6", breit: 1.42, mass: .88, bob: true, wange: 1.08, braue: "#8e6226", kette: "#ffd96a", pulli: ["fff4e6", "fff4e6", "fff4e6", "fff4e6", "fff4e6"], motiv: 3 },
};
LEUTE.anjaBuero = { ...LEUTE.anja, pfeife: false, jacke: null, blazer: "#38507e", revers: "#5570a4", bluse: "#fff4ea", hose: "#2f3a55", umschlag: "#2f3a55", schuh: "#38507e", sohle: "#1c2438" };
LEUTE.aylinPulli = { ...LEUTE.aylin, blazer: null, hose: "#34507e", umschlag: "#7d9ccc", pulli: ["fff3e0", "fff3e0", "fff3e0", "fff3e0", "fff3e0"], motiv: 3 };
// vier Finger an die Handfläche f setzen, leicht gekrümmt
const finger = (f) => { const F4 = [[-.054, .735], [-.018, .765], [.018, .76], [.053, .73]].map(([z, l]) => [kap(.655, 1.085, z * .92, (l + .66) / 2 + .01, 1.082, z, .026, .025), kap((l + .66) / 2 + .01, 1.082, z, l, 1.058, z * 1.05, .025, .021)]); return (x, y, z) => { x = abs(x); let d = f(x, y, z); if (x > .58) for (const [a, b] of F4) d = weichMin(d, min(a(x, y, z), b(x, y, z)), .012); return d; }; };
function menschPlan(wer) {
  const P = LEUTE[wer], B = P.breit || 1, dx = (B - 1) * .16, K = 1.545, teile = [], links = (f) => (x, y, z) => f(-x, y, z);
  const huefte = ell(0, .68, 0, .19 * B, .13, .155 * B), brust = ell(0, .9, .005 + dx * .3, .18 * B, .22, .148 * B), schulter = ell(0, 1.08, -.005, .185 * (B * .5 + .5), .11, .13 * (B * .5 + .5)), rumpf = V(.1, huefte, brust, schulter);
  const bein = kap(.1 + dx * .4, .6, 0, .105 + dx * .3, .33, 0, .114 + dx * .4, .094 + dx * .3), knie = kap(.105 + dx * .3, .33, 0, .105 + dx * .3, .12, 0, .094 + dx * .3, .092 + dx * .2), arm = kap(.15, 1.1, 0, .42, 1.09, 0, .086 + dx * .25, .074 + dx * .15), hand = kap(.42, 1.09, 0, .6, 1.085, 0, .066, .054);
  const w = naehe([["koerper", rumpf], ["hals", kap(0, 1.24, 0, 0, 1.4, 0, .07, .07)], ["neigR", arm], ["neigL", links(arm)], ["handR", V(.03, hand, ell(.68, 1.08, 0, .07, .055, .065))], ["handL", links(V(.03, hand, ell(.68, 1.08, 0, .07, .055, .065)))], ["beinR", bein], ["beinL", links(bein)], ["knieR", knie], ["knieL", links(knie)]].map(([n, f]) => [n === "hals" ? "kopf" : n, f]));
  // Jedes Bein ist eine eigene Hülle, sonst spannt sich beim Laufen eine Haut dazwischen
  const hose = V(.05, huefte, bein, knie), nurSeite = (m) => (x, y, z) => w(x, y, z).filter(([n]) => !(m > 0 ? /^(bein|knie)L/ : /^(bein|knie)R/).test(n));
  for (const m of [1, -1]) teile.push({ f: (x, y, z) => { x *= m; return weichMax(weichMax(hose(x, y, z) - .010 + max(0, y - .6) * .35, .1 - y, .02), .004 - x, .03); }, lo: [m > 0 ? -.05 : -.27 * B, .04, -.22 * B], hi: [m > 0 ? .27 * B : .05, .86, .22 * B], h: .042, st: JEANS, an: nurSeite(m), a: P.hose, b: P.umschlag, d: (x, y) => .16 - y, weg: (x, y) => y > .715 });
  const schuh = V(.04, ell(.122 + dx * .3, .08, .07, .102, .092, .198), ell(.115 + dx * .3, .13, -.03, .09, .1, .1)), sohle = (x, y, z) => weichMax(schuh(x, .08, z) - .012, abs(y - .02) - .026, .015);
  for (const m of [1, -1]) teile.push({ f: (x, y, z) => min(weichMax(schuh(x * m, y, z), .02 - y, .01), sohle(x * m, y, z)), lo: [m > 0 ? -.05 : -.33, -.09, -.22], hi: [m > 0 ? .33 : .05, .28, .34], h: .041, st: GLATT, an: m > 0 ? "knieR" : "knieL", a: P.schuh, b: P.sohle, d: (x, y) => .044 - y });
  for (const m of [1, -1]) for (const [y0, w] of [[.155, .052], [.135, .058]]) { const X = .113 + dx * .3; teile.push(linie([-1, 0, 1].map((v) => { let z = .32; const x = X + v * w, y = y0 - abs(v) * .012; for (let i = 0; i < 40 && schuh(x, y, z) > .002; i++) z -= max(schuh(x, y, z) * .7, .002); return [m * x, y, z + .004]; }), .013, m > 0 ? "knieR" : "knieL", P.sohle === "#2c1c2c" || P.blazer && !P.bluseB ? P.sohle : "#ffffff", 4)); }
  // Pulli: Maße auf Fröbelinchens Muster umgerechnet
  const shirt = (x, y, z) => { let d = weichMax(rumpf(x, y, z) - .032, .68 - y, .04); d = weichMin(d, weichMax(arm(abs(x), y, z) - .02, abs(x) - .4, .02), .06); d = weichMin(d, weichMax(hand(abs(x), y, z) - .026, abs(x) - .53, .02), .02); d = weichMin(d, hypot(rumpf(x, y, z) - .022, y - .695) - .034, .02); d = weichMin(d, hypot(max(hand(abs(x), y, z), -.1) - .012, abs(x) - .525) - .024, .015); return weichMin(d, hypot(hypot(x, z) - .092, y - 1.205 + z * .15) - .036, .03); };
  if (P.blazer) {
    // Offener Blazer über der Bluse, Revers eine Spur heller
    const saum = P.saum || .56, aus = (x, y) => abs(x) - (y > .84 ? .016 + (y - .84) * .3 : .016 + (.84 - y) * .35), jacke = (x, y, z) => { let d = weichMax(rumpf(x, y, z) - .05, saum - y, .03); if (saum < .6) d = weichMin(d, weichMax(V(.05, huefte, brust)(x, max(y, .68), z) - .056 - max(0, .62 - y) * .25, max(saum - y, y - .74), .02), .03); d = weichMin(d, weichMax(V(.03, arm, hand)(abs(x), y, z) - .034, abs(x) - .53, .02), .05); return z > 0 ? weichMax(d, .0 - aus(x, y), .012) : d; };
    teile.push({ f: jacke, lo: [-.6, min(.5, saum - .06), -.36], hi: [.6, 1.28, .38], h: .043, st: JEANS, an: w, a: P.blazer, b: P.revers, d: (x, y, z) => z > .02 && y > .84 ? .055 - aus(x, y) : -1 });
    teile.push({ f: (x, y, z) => weichMax(rumpf(x, y, z) - .022, abs(x) - .2, .02), lo: [-.24, .6, 0], hi: [.24, 1.26, .3], h: .045, st: P.bluseB ? RINGEL : JEANS, an: w, a: P.bluse, b: P.bluseB, weg: (x, y, z) => z < .02 });
    for (const y of [.8, .7]) teile.push({ f: ell(.045, y, vorn(rumpf, .045, y) + .056, .017, .017, .01), lo: [.015, y - .03, vorn(rumpf, .045, y) + .03], hi: [.075, y + .03, vorn(rumpf, .045, y) + .08], h: .011, st: GLATT, an: "koerper", a: "#f2c25e", leicht: true });
    if (P.guertel) { teile.push({ f: (x, y, z) => hypot(rumpf(x, y, z) - .062, (y - .80) * .62) - .02, lo: [-.32, .74, -.3], hi: [.32, .87, .32], h: .032, st: TUCH, an: "koerper", a: P.revers });
      teile.push({ f: (x, y, z) => { const a = abs(x - .02), b = abs(y - .80); return hypot(max(abs(max(a - .036, b - .036)) - .006, 0), max(abs(z - vorn(rumpf, 0, .8) - .078) - .006, 0)) - .007; }, lo: [-.06, .72, .16], hi: [.1, .88, .34], h: .018, st: GLATT, an: "koerper", a: "#f2c25e", leicht: true }); }
    if (P.kette) teile.push(linie([[-.105, 1.2], [-.075, 1.12], [0, 1.075], [.075, 1.12], [.105, 1.2]].map(([x, y]) => [x, y, max(vorn(rumpf, x, y), .06) + .036]), .013, "koerper", P.kette, 14));
  } else if (P.jacke) {                                            // Trainingsjacke: Reißverschluss, Streifen an den Ärmeln
    teile.push({ f: shirt, lo: [-.6, .6, -.3], hi: [.6, 1.29, .3], h: .043, st: TUCH, an: w, a: P.jacke, b: P.streif, d: (x, y, z) => abs(x) > .3 ? abs(x) - .5 : z > .05 && y > 1.02 ? (y - 1.04) * .55 - abs(x) : .715 - y });
    teile.push(linie([.72, .82, .92, 1.0, 1.045].map((y) => [0, y, vorn(shirt, 0, y) + .003]), .012, "koerper", "#ffd05a", 10));
    // Stehkragen, vorn offen, und zwei Streifen quer über Brust und Rücken
    teile.push({ f: (x, y, z) => weichMax(hypot(max(abs(hypot(x, z * 1.05) - .125 - (y - 1.2) * .35) - .012, 0), max(abs(y - 1.235 - z * .1) - .045, 0)) - .018, z > 0 ? .055 + (y - 1.16) * .55 - abs(x) : -1, .012), lo: [-.22, 1.12, -.22], hi: [.22, 1.34, .22], h: .034, st: TUCH, an: "koerper", a: P.jacke, b: P.streif, d: (x, y) => y - 1.262 });
    for (const y of [.985, .935]) teile.push(linie(Array.from({ length: 13 }, (_, i) => { const w = (i / 12 * 2 - 1) * PI + PI + .0001, X = sin(w), Z = cos(w); let r = .4; for (let k = 0; k < 40; k++) r -= max((weichMax(rumpf(X * r, y, Z * r) - .032, -1, .01)) * .7, 0); return [X * r, y, Z * r]; }), .012, "koerper", P.streif, 17));
    for (const m of [1, -1]) for (const v of [-.03, .03]) teile.push({ ...linie([.2, .28, .36, .44, .5].map((x) => { let y = 1.3; for (let i = 0; i < 60 && shirt(x, y, v) > .001; i++) y -= max(shirt(x, y, v) * .7, .002); return [x * m, y + .002, v]; }), .012, "koerper", P.streif, 7), an: w });
  } else if (P.kleid) {                                            // Tupfenkleid mit Puffärmeln
    const rock = (x, y, z) => weichMax((hypot(x, z * 1.08) - .19 - max(0, .8 - y) * .42 - sin(Math.atan2(x, z) * 9) * .1 * max(0, .7 - y)) * .8, max(.4 - y, y - .82), .02);
    teile.push({ f: V(.05, (x, y, z) => weichMax(rumpf(x, y, z) - .03, .74 - y, .03), rock, spiegel(ell(.27, 1.1, 0, .095, .105, .1))), lo: [-.42, .34, -.42], hi: [.42, 1.28, .42], h: .041, st: PUNKTE, an: w, a: P.kleid, b: P.tupfen });
    teile.push({ f: (x, y, z) => hypot(rumpf(x, y, z) - .034, (y - .82) * .8) - .022, lo: [-.26, .76, -.24], hi: [.26, .88, .26], h: .03, st: TUCH, an: "koerper", a: P.tupfen });
    teile.push({ f: weichSchnitt(spiegel(arm), (x) => .26 - abs(x), .02), lo: [-.52, 1, -.1], hi: [.52, 1.19, .1], h: .034, st: HAUT, an: w, a: P.haut, weg: (x) => abs(x) > .485 });
  } else teile.push({ f: shirt, lo: [-.6, .6, -.3], hi: [.6, 1.29, .3], h: .036, st: STRICK, an: w, ort: (x, y, z) => abs(x) > .2 && y > .95 ? [Math.sign(x) * (.415 + (abs(x) - .2) * .26), 1.16 + (y - 1.09) * 1.5, z * 1.5] : [x, min(.655 + (y - .68) * 1.07, 1.35), z] });
  teile.push({ f: finger(V(.03, hand, ell(.645, 1.082, .0, .066, .052, .07), kap(.615, 1.095, .04, .665, 1.12, .098, .030, .025))), lo: [-.84, .96, -.13], hi: [.84, 1.2, .15], h: .031, st: HAUT, an: w, a: P.haut, weg: (x) => abs(x) < .47 });
  teile.push({ f: kap(0, 1.1, 0, 0, 1.36, .0, .074, .07), lo: [-.12, 1.08, -.12], hi: [.12, 1.4, .12], h: .035, st: HAUT, an: "kopf", a: P.haut });
  const WG = P.wange || 1, schaedel = V(.09, ell(0, K + .02, 0, .275, .28, .265), ell(0, K - .1, .045, .232 * WG + dx * .35, .175, .212 + dx * .2), ell(0, K - .235, .115, .085, .055, .085), spiegel(ell(.135, K - .105, .135, .085, .075, .085))), ohrF = spiegel(ell(.275, K - .03, -.01, .04, .062, .045)), kopf = V(.02, schaedel, ohrF);
  teile.push({ f: kopf, lo: [-.37, K - .33, -.32], hi: [.37, K + .35, .33], h: .042, st: HAUT, an: "kopf", a: P.haut, b: P.rot, weg: (x, y, z) => y > K + .23 || z < -.1 && y > K - .06, d: (x, y, z) => z > .05 ? .062 - hypot(abs(x) - .175, (y - K + .095) * 1.2) : -1 });
  teile.push({ f: V(.03, ell(0, K - .05, vorn(schaedel, 0, K - .05) + .012, .032, .027, .034), spiegel(ell(.024, K - .056, vorn(schaedel, .024, K - .056) + .004, .018, .017, .02)), kap(0, K - .04, vorn(schaedel, 0, K - .04) + .004, 0, K + .035, vorn(schaedel, 0, K + .035) - .006, .018, .012)), lo: [-.07, K - .12, .2], hi: [.07, K + .07, .36], h: .018, st: HAUT, an: "kopf", a: P.haut, b: P.rot, d: (x, y, z) => -.02 - (y - K + .05) * .6, leicht: true });
  const ez = vorn(schaedel, .11, K + .03) - .032; teile.push(...augen([.112, K + .035, ez], [.086, .1, .058], P.iris, P.lid || dunkel(P.haut, .86), { an: "kopf", dick: .0125, wimpern: 2 }));
  for (const m of [1, -1]) teile.push(linie([[.04, .158], [.075, .176], [.125, .187], [.185, .160]].map(([x, y]) => [x * m, K + y, vorn(schaedel, x, K + y) + .008]), .016, m > 0 ? "braueR" : "braueL", P.braue || "#b07a34", 8));
  if (P.sprossen) for (const [x, y] of [[.10, -.075], [.128, -.06], [.155, -.078], [-.10, -.075], [-.128, -.06], [-.155, -.078]]) teile.push({ f: ell(x, K + y, vorn(schaedel, x, K + y), .0085, .0085, .005), lo: [x - .02, K + y - .02, vorn(schaedel, x, K + y) - .018], hi: [x + .02, K + y + .02, vorn(schaedel, x, K + y) + .018], h: .011, st: STRICH, an: "kopf", a: "#dc8a62", leicht: true });
  if (P.brille) { const bz = ez + .068; for (const m of [1, -1]) { teile.push({ ...linie(Array.from({ length: 13 }, (_, i) => [m * .114 + cos(i / 12 * PI * 2) * .108, K + .03 + sin(i / 12 * PI * 2) * .100, bz - .10 * max(0, cos(i / 12 * PI * 2) * m) ** 2]), .013, "kopf", P.brille, 20), glatt: 1 }); teile.push(linie([[m * .22, K + .045, bz - .10], [m * .275, K + .05, .1], [m * .29, K + .02, 0]], .013, "kopf", P.brille, 6)); } teile.push(linie([[-.03, K + .055, bz + .006], [0, K + .066, bz + .012], [.03, K + .055, bz + .006]], .013, "kopf", P.brille, 4)); }
  // Offenes Lachen
  const my = K - .135, mz = vorn(schaedel, 0, my), mund = (x, y, z) => max(ell(0, my + .012, mz - .012, .085, .062, .03)(x, y, z), y - my - .012 - x * x * 2.2);
  teile.push({ f: mund, lo: [-.12, my - .08, mz - .06], hi: [.12, my + .06, mz + .04], h: .016, st: MUND, an: "mund", a: "#7a2434", b: "#ff8f98", d: (x, y) => (my - .02 - y) * 2.2, leicht: true });
  teile.push(linie([-.092, -.05, 0, .05, .092].map((x) => [x, my + .014 + x * x * 2.2, vorn(schaedel, x, my + .014) + .008]), P.lippe ? .013 : .010, "mund", P.lippe || "#a8434a", 10));
  teile.push(linie([-.066, -.034, 0, .034, .066].map((x) => [x, my - .008 + x * x * 2.4, vorn(schaedel, x, my) + .004]), .0165, "mund", "#fffdf6", 8));   // Zahnreihe
  // Haare als geformte Strähnen (stil-haare.js)
  for (const t of frisur(P, K, HAAR, schaedel)) teile.push(t.reif ? linie(t.reif, .030, "kopf", P.reif, 16) : t);
  if (P.ohrring) teile.push({ f: spiegel((x, y, z) => hypot(hypot(y - K + .16, z - .1) - .03, x - .285) - .008), lo: [-.31, K - .21, .05], hi: [.31, K - .11, .15], h: .013, st: GLATT, an: "kopf", a: "#ffc84a", leicht: true });
  if (P.zopf) teile.push({ f: (x, y, z) => { const a = (y - K - .245) * .72 - (z + .262) * .69, b = (y - K - .245) * .69 + (z + .262) * .72; return hypot(hypot(x, b) - .052, a) - .036; }, lo: [-.11, K + .13, -.38], hi: [.11, K + .37, -.15], h: .028, st: GLATT, an: "zopf", a: P.jacke || "#f0508a" });
  if (P.pfeife) {                                                  // Trillerpfeife am Band
    const z0 = vorn(shirt, 0, .90) + .03; teile.push(linie([[-.11, 1.2], [-.075, 1.08], [0, .925], [.075, 1.08], [.11, 1.2]].map(([x, y]) => [x, y, vorn(shirt, x, y) + .008]), .0125, "koerper", "#2f6fd8", 14));
    teile.push({ f: V(.012, ell(.012, .885, z0, .036, .036, .024), kap(.0, .905, z0, -.055, .908, z0, .017, .015)), lo: [-.09, .83, z0 - .05], hi: [.07, .94, z0 + .05], h: .018, st: GLATT, an: "koerper", a: "#ffc62e", leicht: true });
  }
  const M1 = P.mass || 1, KG = P.kopfMass || [1.08, 1.07, 1.08], weite = kopfWeite(KG, 1.2, 1.38), dran = (x, y, z) => { const a = weite(x, y, z), b = weite(0, K, 0); return ["kopf", -a[0] * M1, (a[1] - b[1]) * M1, -a[2] * M1]; };
  const g = { koerper: [null, 0, 0, 0], kopf: ["koerper", 0, weite(0, K, 0)[1] * M1, 0], zopf: ["kopf", 0, .17, .3], gesicht: ["kopf", 0, 0, 0], mund: dran(0, my, mz), braueR: dran(.12, K + .18, .22), braueL: dran(-.12, K + .18, .22) };
  for (const [n, s] of [["R", -1], ["L", 1]]) glieder(g, n, s, P.mass || 1, .15, 1.1, .27, .1, .6, .27, .12);
  return { weite, mass: P.mass || 1, hoch: 1.95, gelenke: g, teile, arm: [.15, 1.1, .42, 1.09], stoff: P };
}

// ---------- Mimik ----------
// [Oberlid, Unterlid, Lidschräge rechts, links, Braue hoch r, l, Braue drehen r, l, Mund breit, hoch, drehen, seitlich]; drehen > 0: Brauen innen tief
const MIMIK = {
  ruhe: [.13, .2, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0],
  froh: [.10, .52, 0, 0, .55, .55, -.12, -.12, 1.14, 1.2, 0, 0],
  angestrengt: [.27, .5, .45, .45, -.75, -.75, .38, .38, 1.08, .55, 0, 0],
  schreck: [0, 0, 0, 0, 1.5, 1.5, -.3, -.3, .62, 1.45, 0, 0],
  frech: [.25, .40, .45, .12, -.6, 1.1, .32, -.08, .92, .92, .20, .4],
};
function mimik(G, eigen, grund = "ruhe", sk) {
  const ist = [...MIMIK[grund]], teile = ["braueR", "braueL", "mund"].map((n) => G[n]), fest = teile.map((o) => o && o.position.clone()), hoch = G.brauenHub || .03;
  let ziel = MIMIK[grund], wert = 1, froh = null, mund = null, zuletzt = 0, fertig = false;
  const setzen = () => {
    const auf = wert > 1 ? klemme((wert - 1) / .25, 0, 1) : 0, z = auf ? ist.map((v, i) => v + (MIMIK.schreck[i] - v) * auf) : ist;
    eigen.uLid.value = wert < 1 ? klemme(z[0] + (1 - wert) / .88 * (1 - z[0]), 0, 1) : z[0]; eigen.uFroh.value = froh === null ? z[1] : max(froh, 0); eigen.uSchraeg.value.set(z[2], z[3]).multiplyScalar(klemme((wert - .2) / .8, 0, 1));
    for (const i of [0, 1]) if (teile[i]) { const s = i ? 1 : -1; teile[i].position.set(fest[i].x, fest[i].y + (z[4 + i] - (wert < 1 ? (1 - wert) * .35 : 0)) * hoch, fest[i].z); teile[i].rotation.z = s * z[6 + i]; }
    if (teile[2]) { const o = mund === null ? 1 : .55 + mund; teile[2].scale.set(z[8], G.mundWeich ? 1 + (z[9] * o - 1) * .25 : z[9] * o, 1); teile[2].rotation.z = z[10] * (G.mundWeich ? .6 : 1); teile[2].position.x = fest[2].x + z[11] * hoch; }
  };
  G.mimik = (name, k = 1, sofort) => { const m = MIMIK[name] || MIMIK[grund], b = MIMIK[grund]; ziel = k === 1 ? m : m.map((v, i) => b[i] + (v - b[i]) * k); fertig = false; if (sofort) { ziel.forEach((v, i) => { ist[i] = v; }); fertig = true; setzen(); } };
  G.blick = (x, y) => eigen.uBlick.value.set(klemme(x, -.4, .4), klemme(y, -.4, .4)); G.froh = (v) => { froh = v; setzen(); }; G.mund = (v) => { mund = v; setzen(); };
  const neu = sk.update; sk.update = () => { if (!fertig) { const t = performance.now(), k = 1 - Math.exp(-klemme((t - zuletzt) / 1000, 0, .1) / .05); zuletzt = t; fertig = true; ziel.forEach((v, i) => { ist[i] += (v - ist[i]) * k; if (abs(v - ist[i]) > .004) fertig = false; }); setzen(); } neu(); };
  G.augen = [{ userData: { y: 1 }, scale: { get y() { return wert; }, set y(v) { if (v !== wert) { wert = v; setzen(); } } } }];
  G.gruppe.userData.mimik = G.mimik; setzen();
}

// ---------- Figur ----------
const lager = {};
// Netz einer Figur berechnen, in Portionen (formHappen) oder am Stück
const angefangen = {};
function* form(id) {
  const p = TIERE[id] ? tierPlan(id) : menschPlan(id); p.kahl = /^(leo|elefant)$/.test(id); const M = p.mass, frei = {}, [ax, ay, hx, hy] = p.arm;
  for (const [k, [e, x, y, z]] of Object.entries(p.gelenke)) { const v = new T.Vector3(x, y, z); if (e) v.add(frei[e]); frei[k] = v; }
  const kn = Object.keys(p.gelenke).filter((k) => !/^(arm|halsAnker|gesicht)/.test(k)), quer = (x, y, w) => new T.Matrix4().makeRotationZ(w).multiply(new T.Matrix4().makeTranslation(-x * M, -y * M, 0));
  const inv = kn.map((k) => { const s = k.endsWith("R") ? -1 : 1; return /^neig/.test(k) ? quer(s * ax, ay, -s * PI / 2) : /^hand/.test(k) ? quer(s * hx, hy, -s * PI / 2) : new T.Matrix4().makeTranslation(-frei[k].x, -frei[k].y, -frei[k].z); });
  return { tier: !!TIERE[id], g: yield* bauen(p, kn), kn, inv, gelenke: p.gelenke, stoff: p.stoff };
}
const weiter = (id) => { const r = (angefangen[id] ||= form(id)).next(); if (r.done) { lager[id] = r.value; delete angefangen[id]; } return r.done; };
function formVon(id) { while (!lager[id] && !weiter(id)); return lager[id]; }
export const formHappen = (id, ms = 0) => { if (!TIERE[id] && !LEUTE[id]) return true; const t = performance.now(); while (!lager[id]) { if (weiter(id)) break; if (performance.now() - t >= ms) return false; } return true; };   // true: fertig
export const formVorab = (id) => { if (TIERE[id] || LEUTE[id]) formVon(id); };
export function freund(id, STIL, fell) {
  const L = formVon(id), G = { gruppe: new T.Group() };
  for (const [n, [e, x, y, z, rz = 0]] of Object.entries(L.gelenke)) { const g = G[n] = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz; (e ? G[e] : G.gruppe).add(g); }
  const { m, eigen } = stoff(STIL, fell, L.stoff), k = new T.SkinnedMesh(L.g, m), gel = L.kn.map((n) => G[n]), sk = new T.Skeleton(gel, L.inv), neu = sk.update.bind(sk);
  // Ausgeblendete Gliedmaßen (Boot, Cockpit) schrumpfen auf ihr Gelenk
  sk.update = () => { neu(); gel.forEach((g, i) => { for (let o = g; o && o !== G.gruppe; o = o.parent) if (!o.visible) { const b = sk.boneMatrices, w = o.matrixWorld.elements; b.fill(0, i * 16, i * 16 + 16); b[i * 16 + 12] = w[12]; b[i * 16 + 13] = w[13]; b[i * 16 + 14] = w[14]; b[i * 16 + 15] = 1; } }); };
  k.bind(sk, new T.Matrix4()); k.boundingBox = L.g.boundingBox; k.boundingSphere = L.g.boundingSphere; k.frustumCulled = false; k.castShadow = true; pelzSchatten(k); G.gruppe.add(k); G.netz = k;
  G.kopfS = L.stoff.kopfS || 1; G.mundWeich = L.tier; G.brauenHub = L.tier ? .034 : .026; G.gross = L.stoff.gross || 1; G.tief = (L.stoff.dick || [1, 1])[1] + (Array.isArray(L.stoff.kleid) && L.stoff.kleid.some(([a]) => a === "kapuze") ? .4 : 0);
  G.schal = L.stoff.schal ? (an) => { eigen.fSchal.value = an ? 1 : 0; } : null;
  mimik(G, eigen, L.stoff.mimik, sk);
  return G;
}

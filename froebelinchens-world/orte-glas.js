// Glashauswald: Theos Garten mit Gewächshäusern, Dampfteich, Haus Sieben. Die Heurutsche zeichnet orte-alm.js.
// Oben stehen die Bauhilfen für ganz Überberg: Glaeser (leuchtende Einmachgläser), Scheiben (getöntes Glas).
import { T, farbe, bus } from "./kern.js";
import { hoehe } from "./karte.js";
import { mat } from "./welt.js";
import { LICHT, HOLZ, HOLZ2, kiste, fass, roden } from "./bau.js";
import { Schein } from "./orte-wald.js";
import { Orte, fertig, kreis, eck, kette, lampion, lampions, falter, bank, blumen, wedel, palme, seil } from "./orte-see.js";
const { sin, cos, PI, max, min, hypot, abs, floor } = Math;

// ---------- Einmachgläser: beliebig viele in einem Aufruf ----------
export const GLASFARBEN = ["#ff5f8f", "#ffb52e", "#35cdb8", "#8a6bff", "#ff8340", "#46a8ff", "#ff7fd0", "#9ad84a"];
export const WUNSCH = { stern: 0, herz: 1, mond: 2, ballon: 3, boot: 4, drachen: 5, haus: 6, blume: 7, leer: 9 };
const KOERPER = [[0, 0], [.29, 0], [.355, .05], [.37, .16], [.37, .54], [.335, .65], [.27, .72], [.27, .77]], KLEIN = [[.31, 0], [.37, .08], [.365, .57], [.27, .74]];
const BLECH = [[.27, .74], [.315, .75], [.32, .86], [.29, .9], [0, .92]], TUCH = [[.45, .66], [.36, .76], [.32, .83], [.3, .895], [0, .925]], DKLEIN = [[.32, .74], [.32, .87], [0, .92]];
export class Glaeser {
  constructor() { this.p = []; this.n = []; this.l = []; this.m = []; this.f = []; this.q = []; this.i = []; }
  // s: Höhe in Metern · wunsch: Bild im Glas · an: Leuchtkraft 0..1 · gruppe: 0 immer an, 1 bis 4 über glut() · deckel: 0 Goldblech, 1 rot kariert, 2 kariert in Glasfarbe, 3 getupft · schild: Etikett nach ry
  glas(x, y, z, s, f, { wunsch = floor(abs(x * 7.7 + z * 3.3)) % 8, an = 1, ry = 0, gruppe = 0, deckel = floor(abs(x * 3.1 + z * 5.7 + y)) % 4, seg = s < .8 ? 7 : s < 1.6 ? 12 : 18, kipp = 0, schild = true } = {}) {
    const c = farbe(f), klein = seg < 9, ph = abs(x * 1.7 + z * 2.9 + y) % 6.28, cy = cos(ry), sy = sin(ry), ck = cos(kipp), sk = sin(kipp);
    const teil = (P, te) => { const a = this.p.length / 3, k = P.length; for (let j = 0; j < k; j++) for (let i = 0; i <= seg; i++) {
      const w = i / seg * 2 * PI, ru = te && deckel && !klein && j < 2 ? 1 + .09 * (1 - j) * cos(w * 7) : 1, r = P[j][0] * ru, h = P[j][1], u = P[max(0, j - 1)], v = P[min(k - 1, j + 1)], L = hypot(v[0] - u[0], v[1] - u[1]) || 1, nr = (v[1] - u[1]) / L, nh = -(v[0] - u[0]) / L;
      const X = sin(w) * r, Z = cos(w) * r, d = (a, b, c) => { const A = a * ck - b * sk, B = a * sk + b * ck; return [A * cy + c * sy, B, -A * sy + c * cy]; }, q = d(X, h, Z), n = d(sin(w) * nr, nh, cos(w) * nr);
      this.p.push(x + q[0] * s, y + q[1] * s, z + q[2] * s); this.n.push(...n); this.l.push(X, h, Z, te); this.m.push(x, y, z, s); this.f.push(c.r, c.g, c.b); this.q.push(wunsch + (schild && !klein ? 0 : 20), ph, an, deckel + 10 * gruppe); }
      for (let j = 0; j < k - 1; j++) for (let i = 0; i < seg; i++) { const e = a + j * (seg + 1) + i, g = e + seg + 1; if (P[j][0]) this.i.push(e, e + 1, g); if (P[j + 1][0]) this.i.push(e + 1, g + 1, g); } };
    teil(klein ? KLEIN : KOERPER, 0); teil(klein ? DKLEIN : deckel ? TUCH : BLECH, 1); return this;
  }
  // Gemalte Regalwand voller Gläser: Punkte [x, z] am Boden, hoehen eine Zahl oder je Punkt eine
  wand(pts, y0, hoehen, { an = 1, gruppe = 0 } = {}) {
    const a = this.p.length / 3, n = pts.length; let weg = 0; pts.forEach(([x, z], i) => { if (i) weg += hypot(x - pts[i - 1][0], z - pts[i - 1][1]); const u = pts[max(0, i - 1)], v = pts[min(n - 1, i + 1)], L = hypot(v[0] - u[0], v[1] - u[1]) || 1, N = [(u[1] - v[1]) / L, 0, (v[0] - u[0]) / L], H = hoehen.length ? hoehen[i] : hoehen;
      for (const h of [0, H]) { this.p.push(x, y0 + h, z); this.n.push(...N); this.l.push(weg, h, H, 2); this.m.push(x, y0, z, 1); this.f.push(1, 1, 1); this.q.push(0, 0, an, 10 * gruppe); } if (i) { const e = a + i * 2; this.i.push(e - 2, e, e - 1, e, e + 1, e - 1); } }); return this;
  }
  netz() {
    const g = new T.BufferGeometry(), A = (n, d, k) => g.setAttribute(n, new T.Float32BufferAttribute(d, k)); A("position", this.p, 3); A("normal", this.n, 3); A("lok", this.l, 4); A("mitte", this.m, 4); A("farb", this.f, 3); A("info", this.q, 4); g.setIndex(this.i); g.computeBoundingSphere();
    const n = new T.Mesh(g, mat(/* glsl */`attribute vec4 lok,mitte,info;attribute vec3 farb;uniform float uSprung;varying vec3 w,n,fa;varying vec4 l,mi,q;
void main(){w=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;l=lok;mi=vec4((modelMatrix*vec4(mitte.xyz,1.)).xyz,mitte.w*length(modelMatrix[1].xyz));if(lok.w>.5&&lok.w<1.5){float t=uSprung-fract(info.y*1.7)*1.2;if(t>0.&&t<1.7){w.y+=mi.w*(1.5*t-.882*t*t);w.z+=mi.w*.75*sin(t*1.848);}}fa=farb;q=info;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, LICHT + /* glsl */`
varying vec3 w,n,fa;varying vec4 l,mi,q;uniform vec4 uAn;uniform float uFern,uBlitz;
float hz(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*4375.5);}
vec3 bunt(float k){k*=8.;return k<1.?vec3(1.,.33,.52):k<2.?vec3(1.,.70,.18):k<3.?vec3(.20,.80,.70):k<4.?vec3(.55,.40,1.):k<5.?vec3(1.,.50,.22):k<6.?vec3(.26,.64,1.):k<7.?vec3(1.,.48,.80):vec3(.62,.86,.30);}
// Bilder der Wünsche, Einheit rund 0,6; unter 0 ist innen
float form(float k,vec2 p){float r=length(p),a=atan(p.x,p.y);
 if(k<.5)return r-.56*(.76+.24*cos(a*5.));
 if(k<1.5){float x=abs(p.x);return length(vec2(x*1.05,p.y+.1-.62*sqrt(x+.001)))-.55;}
 if(k<2.5)return max(r-.6,.5-length(p-vec2(.3,.13)));
 if(k<3.5)return min(length((p-vec2(0.,.2))*vec2(1.08,.95))-.43,max(abs(p.x)-.14,abs(p.y+.47)-.1));
 if(k<4.5)return min(max(abs(p.y+.36)-.15,abs(p.x)-.62-(p.y+.36)*.9),min(max(max(p.x+.05,-p.y-.14),p.y-.62-p.x*1.7),max(max(.04-p.x,-p.y-.14),p.y-.42+p.x*1.6)));
 if(k<5.5)return min(abs(p.x)*1.25+abs(p.y-.14)*.95-.48,max(abs(p.x-.1*sin(p.y*14.))-.035,abs(p.y+.55)-.2));
 if(k<6.5)return min(max(abs(p.x)-.38,abs(p.y+.22)-.32),max(p.y-.62+abs(p.x)*.95,.06-p.y));
 return r-.56*(.74+.26*cos(a*6.));}
vec3 regal(vec2 p,float H,float an,float nah){                                     // Regalwand: Bretter, Gläser, Schein
 float zh=H/max(1.,floor(H/.8+.5));vec2 c=vec2(floor(p.x/.47),floor(p.y/zh)),f=vec2((fract(p.x/.47)-.5)*.47,fract(p.y/zh)*zh);float z=hz(c),z2=hz(c+7.3),z3=hz(c+3.1);
 vec3 holz=mix(vec3(.62,.36,.24),vec3(.80,.52,.32),texture2D(uRausch,vec2(p.x*.5,p.y*3.)).g),rueck=vec3(.34,.15,.27),g=bunt(z);float s=.5+.16*z2,y=(f.y-.09)/s,x=(f.x+(z3-.5)*.05)/s;
 vec3 b=rueck+g*an*.34*exp(-dot(vec2(x,y-.45),vec2(x,y-.45))*2.2);b*=.72+.28*smoothstep(0.,.25,zh-f.y);
 float da=step(.05,z3),ko=max(abs(x)-mix(.37,.27,smoothstep(.55,.74,y)),max(-y,y-.75)),kd=1.-smoothstep(-.012,.012,ko);vec2 e=vec2(x,y-.40)/.31;
 float d=form(floor(z2*7.99),e*1.2);vec3 gl=g*(.42+.35*y)+(g*.45+vec3(.08,.05,.01))*exp(-dot(e,e)*1.5)*an;gl=mix(gl,vec3(1.,.95,.78),(1.-smoothstep(-.05,.05,d))*mix(.3,.92,an));gl+=.45*smoothstep(.05,.0,abs(x+.25))*smoothstep(.1,.2,y)*smoothstep(.62,.5,y)*nah+g*.35*smoothstep(-.07,-.01,ko);
 b=mix(b,gl,kd*da);float de=max(abs(x)-.33,abs(y-.82)-.085);vec3 df=z3<.5?vec3(1.,.77,.32):mix(vec3(1.,.95,.88),z2<.5?vec3(.94,.28,.32):g,.5*(step(.5,fract(x*7.))+step(.5,fract(y*9.))));b=mix(b,df*(.8+.5*(y-.75)),(1.-smoothstep(-.012,.012,de))*da);
 b+=g*an*da*.5*pow(max(0.,sin(uUhr*1.1+z*40.)),18.);
 b=mix(b,holz*(1.05-.35*smoothstep(.09,.0,f.y)),1.-smoothstep(.08,.095,f.y));float st=abs(fract(p.x/3.76)-.5)*3.76;b=mix(b,holz*.95,smoothstep(1.80,1.81,st));return b;}
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n),zu=uSpieler+vec3(0.,1.1,0.)-cameraPosition;float k=dot(r,zu)/dot(zu,zu),ab=length(r-zu*k);
 if(k<.9){float d=smoothstep(.7,2.1,ab/(.35+.8*k))+smoothstep(.8,.9,k);float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(d<.995&&d<ig+.02)discard;}
 if(dot(N,V)<0.)N=-N;float gr=floor(q.w*.1+.01),dk=q.w-10.*gr,an=q.z*(gr<.5?1.:gr<1.5?uAn.y:gr<2.5?uAn.z:gr<3.5?uAn.w:uAn.x),nah=1.-smoothstep(16.,50.,t);vec3 c;
 if(l.w>1.5){c=regal(l.xy,l.z,an,nah)*(.72+.28*max(an,.4));}
 else if(l.w>.5){vec3 a;float gl=0.;if(dk<.5){a=vec3(1.,.76,.30);gl=1.;}else{vec3 f=dk<1.5?vec3(.93,.25,.30):fa;vec2 u=l.y<.8?vec2(atan(l.x,l.z)*2.2,l.y*7.):l.xz*7.;if(dk<2.5){vec2 s=step(.5,fract(u));a=mix(vec3(1.,.96,.88),f,(s.x+s.y)*.5);}else a=mix(f,vec3(1.,.97,.88),1.-smoothstep(.2,.26,length(fract(u*1.1)-.5)));}
  c=malLicht(a,N,V,1.,0.);c+=gl*vec3(1.,.9,.6)*pow(max(dot(reflect(-V,N),normalize(vec3(-.5,.8,.6))),0.),12.)*.7;c=mix(c,c+fa*.3*an,smoothstep(.8,.7,l.y));}
 else{float s=mi.w;vec2 cs=normalize(cameraPosition.xz-mi.xz);float nn=dot(r.xz,cs),tt=dot(mi.xz-cameraPosition.xz,cs)/(abs(nn)<1e-3?-1e-3:nn);vec3 h=cameraPosition+r*tt;vec2 re=vec2(cs.y,-cs.x),p=vec2(dot(h.xz-mi.xz,re),h.y-mi.y)/s;p=(p-vec2(0.,.41))/.31;
  float wu=mod(q.x,20.),ph=q.y;vec3 lf=mix(vec3(1.,.9,.66),uSonne,.3);
  c=mix(fa*.50+uDunkel*.12,fa*.88,smoothstep(-1.2,1.,p.y));c+=(fa*.40+lf*.07)*exp(-dot(p,p)*1.25)*an;
  if(wu<8.5){float wa=.13*sin(uUhr*.9+ph);vec2 u=p-vec2(.06*sin(uUhr*.6+ph*2.),.08*sin(uUhr*1.2+ph));u=mat2(cos(wa),sin(wa),-sin(wa),cos(wa))*u;float d=form(wu,u*1.12),fw=max(fwidth(d),.02);c+=(fa*.30+.03)*exp(-max(d,0.)*5.)*an;c=mix(c,mix(vec3(1.,.96,.80),fa,.16*smoothstep(-.02,-.3,d)),(1.-smoothstep(-fw,fw,d))*mix(.4,1.,an));}
  if(t<34.)for(int i=0;i<4;i++){float j=float(i),y=fract(uUhr*.06+j*.27+ph);vec2 o=vec2(sin(ph*3.+j*2.1+uUhr*.5)*.7,y*2.1-1.1);c+=lf*smoothstep(.085,.0,length(p-o))*sin(y*3.1416)*an;}
  float voll=smoothstep(.60,.57,l.y);vec3 hi=himmelFarbe(normalize(-V+N*.5+vec3(0.,.35,0.)));c=mix(mix(c,hi*.8+fa*.2,.55),c,voll);c+=.16*smoothstep(.03,.0,abs(l.y-.585));
  float fr=1.-max(dot(N,V),0.);c*=1.-.42*smoothstep(.5,.74,fr)*(1.-smoothstep(.76,.95,fr));c=mix(c,himmelFarbe(reflect(-V,N)),.05+.6*fr*fr*fr);
  float nx=dot(N.xz,re),gz=smoothstep(.07,.15,l.y)*smoothstep(.62,.54,l.y);c+=vec3(1.,.98,.92)*(.72*smoothstep(.09,.03,abs(nx+.55))+.28*smoothstep(.05,.0,abs(nx-.68)))*gz;c+=(fa*.4+.18)*smoothstep(.055,.0,l.y);
  if(q.x<19.){float a=atan(l.x,l.z);vec2 e=vec2(a*.37,l.y-.125);float pa=1.-smoothstep(-.004,.006,max(abs(e.x)-.2,abs(e.y)-.062));vec3 pf=vec3(1.,.95,.82)*(.82+.25*max(dot(N,normalize(vec3(-.3,.6,.7))),0.));float ze=(e.y+.062)/.036,st=step(.3,fract(ze))*step(fract(ze),.62)*step(.32,hz(vec2(floor(e.x*70.),floor(ze)+floor(ph*9.))))*step(abs(e.x),.165);c=mix(c,mix(pf,vec3(.45,.22,.35),st*nah*.8),pa);}
 }
 c+=uBlitz;vec3 ne=nebel(c,w);gl_FragColor=vec4(mix(ne,c,uFern*smoothstep(50.,150.,t)),1.);}`, { uAn: { value: new T.Vector4(1, 0, 0, 0) }, uFern: { value: 0 }, uBlitz: { value: 0 }, uSprung: { value: -1 } }, { side: T.DoubleSide }));
    n.renderOrder = 3; return n;
  }
}
/** Schaltet eine Gruppe von Gläsern (1 bis 4) weich auf soll (0 bis 1) */
export const glut = (n, gruppe, soll, dt) => { const u = n.material.uniforms.uAn.value, g = gruppe % 4, v = u.getComponent(g); u.setComponent(g, v + (soll - v) * min(1, dt * 1.6)); };

// ---------- Getöntes Glas in einem Aufruf ----------
export class Scheiben {
  constructor() { this.p = []; this.n = []; this.f = []; this.e = []; this.i = []; }
  flaeche(fn, nu, nv, f) { const c = farbe(f), a = this.p.length / 3, g = new T.BufferGeometry(), p = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); this.f.push(c.r, c.g, c.b); this.e.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); this.p.push(...p); this.n.push(...g.attributes.normal.array); for (const k of ix) this.i.push(a + k); return this; }
  netz() {
    const g = new T.BufferGeometry(), A = (n, d, k) => g.setAttribute(n, new T.Float32BufferAttribute(d, k)); A("position", this.p, 3); A("normal", this.n, 3); A("farb", this.f, 3); A("ecke", this.e, 2); g.setIndex(this.i); g.computeBoundingSphere();
    const m = new T.Mesh(g, mat("attribute vec3 farb;attribute vec2 ecke;varying vec3 w,n,fa;varying vec2 e;void main(){w=position;n=normal;fa=farb;e=ecke;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}", /* glsl */`varying vec3 w,n,fa;varying vec2 e;uniform float uKlar;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n);if(dot(N,V)<0.)N=-N;float fr=1.-dot(N,V);vec3 hi=himmelFarbe(reflect(-V,N));float st=smoothstep(.10,.0,abs(fract((e.x+e.y*.6)*1.1+.2)-.5)-.08);
 float be=texture2D(uRausch,w.xy*.22+w.z*.13).g*.7+texture2D(uRausch,w.zy*.6).r*.3;vec3 c=mix(fa*1.02,hi,.10+.4*fr);float a=.34+.30*fr*fr+.18*st;c+=vec3(1.,.96,.85)*st*.35;
 float tr=(1.-uKlar)*smoothstep(.25,.7,be);c=mix(c,mix(vec3(.93,.96,.86),fa,.55),tr);a=mix(a,.6,tr);a=mix(a,a*1.25+.04,uKlar);
 vec3 zu=uSpieler+vec3(0.,1.1,0.)-cameraPosition;float k=dot(r,zu)/dot(zu,zu);if(k<.95)a*=smoothstep(.6,2.2,length(r-zu*k)/(.35+.8*k));gl_FragColor=vec4(nebel(c,w),a);}`, { uKlar: { value: 0 } }, { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }));
    m.renderOrder = 12; m.matrixAutoUpdate = false; return m;
  }
}
// ---------- Szenen ----------
// Belebung, die schon in der Szene kommt und nicht erst beim Abschluss der Quest: { Stichwort: Questnummer }
export function szenisch(worte) {
  const bild = { was: null, t: 0 }, vor = new Set(), nrn = Object.values(worte), RV = { held: null, stand: { quests: {} } }; let stand = null;
  bus.hoere("szenenbild", ({ was }) => { bild.was = was; bild.t = 0; if (worte[was]) vor.add(worte[was]); });
  return { bild, R(R, dt) {
    bild.t += dt; const s = R?.stand; if (!s) return R; if (s !== stand) { stand = s; vor.clear(); for (const n of nrn) if (s.quests?.[n]?.z === "bereit") vor.add(n); }
    RV.held = R.held; for (const n in RV.stand.quests) if (!s.quests[n]) RV.stand.quests[n] = undefined; for (const n in s.quests) RV.stand.quests[n] = s.quests[n]; for (const n of vor) if (s.quests[n]?.z === "bereit") RV.stand.quests[n] = DA; return RV;
  } };
}
const DA = { z: "fertig" };
// Wünsche fliegen aus ihren Gläsern: quellen [x, y, z, Farbe], je n Stück, ein Aufruf. los() startet, takt(dt) bewegt
export function aufstieg(quellen, n, { gr = .3, hoch = 5, weit = 1.6, streu = .8, formen = 8 } = {}) {
  const p = [], e = [], v = [], f = [], d = [], ix = []; quellen.forEach(([x, y, z, fa], i) => { for (let j = 0; j < n; j++) { const k = i * n + j, a = k * 2.39996, r = weit * (.3 + .7 * ((k * .618) % 1)), c = farbe(fa || GLASFARBEN[k % 8]), b = p.length / 3; for (const [q, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(x, y, z); e.push(q, w); v.push(sin(a) * r, hoch * (.45 + .55 * ((k * .381) % 1)), cos(a) * r); f.push(c.r, c.g, c.b); d.push(k % formen, streu * ((k * .754) % 1), gr * (.7 + .6 * ((k * .27) % 1))); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
  const g = new T.BufferGeometry(), A = (m, q, k) => g.setAttribute(m, new T.Float32BufferAttribute(q, k)); A("position", p, 3); A("ecke", e, 2); A("flug", v, 3); A("farb", f, 3); A("info", d, 3); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += hoch + weit;
  const m = new T.Mesh(g, mat(`attribute vec2 ecke;attribute vec3 flug,farb,info;uniform float uT;varying vec3 w,fa;varying vec2 e;varying vec2 q;void main(){float t=max(uT-info.y,0.),k=1.-exp(-1.3*t);vec3 p=position+flug*k+vec3(sin(t*2.+info.y*20.)*.25*k,.25*t,0.);float s=info.z*smoothstep(0.,.35,t)*(1.-smoothstep(2.2,3.4,t));vec3 re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),ho=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);p+=(re*ecke.x+ho*ecke.y)*s*1.6;w=p;fa=farb;e=ecke*1.6;q=vec2(info.x,t);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, `varying vec3 w,fa;varying vec2 e;varying vec2 q;
float form(float k,vec2 p){float r=length(p),a=atan(p.x,p.y);if(k<.5)return r-.56*(.76+.24*cos(a*5.));if(k<1.5){float x=abs(p.x);return length(vec2(x*1.05,p.y+.1-.62*sqrt(x+.001)))-.55;}if(k<2.5)return max(r-.6,.5-length(p-vec2(.3,.13)));if(k<4.5)return r-.3;if(k<6.5)return r-.56*(.76+.24*cos(a*5.));return r-.56*(.74+.26*cos(a*6.));}
void main(){float wa=.3*sin(q.y*3.+q.x);vec2 p=mat2(cos(wa),sin(wa),-sin(wa),cos(wa))*e;float d=form(q.x,p),fw=max(fwidth(d),.03),i=1.-smoothstep(-fw,fw,d),h=exp(-max(d,0.)*4.)*(1.-smoothstep(1.,1.6,length(e)));vec3 c=mix(fa,vec3(1.,.97,.82),i*smoothstep(.05,-.3,d)*.75);gl_FragColor=vec4(c,max(i,h*.6));}`, { uT: { value: 99 } }, { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }));
  m.renderOrder = 26; m.matrixAutoUpdate = false; m.visible = false; const u = m.material.uniforms.uT; return { m, los() { u.value = 0; m.visible = true; }, takt(dt) { if (m.visible && (u.value += dt) > 5) m.visible = false; } };
}
const TON = ["#8ff0d8", "#ffd27a", "#ff9fc8", "#a9c8ff", "#c9f08a", "#d2b0ff"], BLUETE = ["#ff5fa2", "#ffc93c", "#ff8a4a", "#b07cff", "#ff8fd0"];
export const oben = (x, z, h = 0) => [x, hoehe(x, z) + h, z];

// ---------- Gewächshaus: gemauerter Sockel, Tonnendach aus getöntem Glas, Giebel nach Süden ----------
function gewaechshaus(B, G, x, z, b, t, h, rahmen, saat) {
  const y = hoehe(x, z), R = b / 2, H = R * .92, zs = t / 2, bo = (w, r = R) => [sin(w) * r, h + cos(w) * H * r / R];
  B.hin(x, y, z, 0, 1, (B) => {
    B.box(b + .3, .75, t + .3, "#e8a07c", { art: 4, rund: .1, y: -.1 }).box(b + .42, .13, t + .42, "#fff1d8", { y: .62, rund: .04 });
    const nr = max(2, Math.round(t / 1.5)); for (let i = 0; i <= nr; i++) { const q = -zs + t * i / nr; B.rohr([[-R, .7, q], [-R, h * .8, q], ...[-1.25, -.8, -.4, 0, .4, .8, 1.25].map((w) => [...bo(w), q]), [R, h * .8, q], [R, .7, q]], i % nr ? .05 : .09, rahmen, { l: 20, n: 5, unten: false }); }
    for (const w of [-1.45, -.75, 0, .75, 1.45]) { const [u, v] = bo(w); B.brett(.09, .09, t, w ? rahmen : "#ffc44d", { x: u, y: v, art: 0, unten: false }); }
    for (const s of [-1, 1]) B.kugel(.17, "#ffc44d", { x: 0, y: h + H + .16, z: s * zs, n: 8, unten: false }).rad(.09, 0, .5, "#ffc44d", { y: h + H + .25, z: s * zs, n: 5, unten: false });
    // Giebel: Sonnenrad, Tür mit Rahmen
    for (const w of [-.95, -.5, .5, .95]) B.rohr([[sin(w) * R * .32, h + cos(w) * H * .32, zs], [...bo(w), zs]], .035, rahmen, { l: 2, n: 4, unten: false });
    B.rohr(Array.from({ length: 7 }, (_, i) => { const w = -PI / 2 + i * PI / 6; return [sin(w) * R * .32, h + cos(w) * H * .32, zs]; }), .05, rahmen, { l: 10, n: 4, unten: false }); B.brett(b, .1, .1, rahmen, { y: h, z: zs, art: 0, unten: false });
    B.box(1.35, h - .05, .14, rahmen, { z: zs + .1, rund: .05 }).box(1.05, h - .3, .16, "#2f9f8f", { z: zs + .13, art: 1, rund: .06 }).box(.72, .8, .1, "#ffe6a0", { y: 1.05, z: zs + .2, art: 7, glut: .5, unten: false }).brett(.72, .05, .06, "#2f9f8f", { y: 1.45, z: zs + .26, unten: false }).brett(.05, .8, .06, "#2f9f8f", { y: 1.45, z: zs + .26, unten: false }).kugel(.06, "#ffd36a", { x: .4, y: .95, z: zs + .25, n: 6 });
    B.box(1.7, .12, .7, "#f0c89a", { z: zs + .5, art: 4 });
    // drinnen: dicke Pflanzen bis unters Dach
    const n = floor(b * t / 3.4); for (let i = 0; i < n; i++) { const u = (((i * .618 + saat * .3) % 1) - .5) * (b - 1.2), v = (((i * .382 + saat * .7) % 1) - .5) * (t - 1), q = .9 + 1.5 * ((i * .73 + saat) % 1); B.rad(.05, .04, q, "#4f9a4a", { x: u, z: v, y: .6, n: 4, unten: false }).kugel(.62, ["#46b45a", "#7ccf4e", "#2f9f78"][i % 3], { x: u, y: .7 + q, z: v, sy: .8, art: 6, n: 8, unten: false }); for (let j = 0; j < 3; j++) B.kugel(.15, i % 2 ? "#ff5140" : BLUETE[(i + j) % 5], { x: u + .5 * sin(j * 2.1 + i), y: .6 + q + .3 * cos(j * 3), z: v + .5 * cos(j * 2.1 + i), n: 6, unten: false }); }
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) B.hin(s * (R * .55 + .1) + s * i * .5, 0, zs + .55 + .1 * i, 0, .8, (B) => B.dreh([[0, 0], [.24, 0], [.34, .5], [.38, .5], [.38, .6], [0, .56]], "#e0704a", { n: 9 }).kugel(.36, "#5fc060", { y: .8, art: 6, n: 7, unten: false }).kugel(.13, BLUETE[(i + saat) % 5], { x: .12, y: 1.08, z: .2, n: 5, unten: false }).kugel(.12, BLUETE[(i + saat + 2) % 5], { x: -.2, y: .95, z: .24, n: 5, unten: false }));
  });
  if (G) { const X = (u) => x + u, Y = (v) => y + v, wi = [-PI / 2, -1.05, -.35, .35, 1.05, PI / 2];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const auf = i === 3 && j === 0; G.flaeche((u, v) => { const w = wi[i] + (wi[i + 1] - wi[i]) * u, [p, q] = bo(w), k = auf ? (1 - u) * .9 : 0; return [X(p), Y(q + k), z - zs + t * (j + v) / 2]; }, 3, 1, TON[(i + j * 2 + saat) % 6]); }   // ein Fenster steht offen
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) G.flaeche((u, v) => [X(s * R), Y(.75 + (h - .75) * v), z - zs + t * (j + u) / 2], 1, 1, TON[(j + saat + 1) % 6]);
    for (const s of [-1, 1]) G.flaeche((u, v) => [X(s * (.7 + (R - .7) * u)), Y(.75 + (h - .75) * v), z + zs], 1, 1, TON[(saat + 3 + s) % 6]);
    const we = [-PI / 2, -.95, -.5, .5, .95, PI / 2]; for (let i = 0; i < 5; i++) G.flaeche((u, v) => { const w = we[i] + (we[i + 1] - we[i]) * u, r = R * (.32 + .68 * v), [p, q] = bo(w, r); return [X(p), Y(q), z + zs]; }, 3, 1, TON[(i + saat) % 6]); G.flaeche((u, v) => { const [p, q] = bo(-PI / 2 + PI * u, R * .32 * v); return [X(p), Y(q), z + zs]; }, 6, 1, "#ffd27a"); }
  eck(x, z, b / 2 + .2, t / 2 + .25);
}
// Gießkannenbrunnen: große Kanne gießt in eine Schale
function kannenbrunnen(B, x, z) {
  B.am(x, z, 0, 1, (B) => { B.dreh([[1.15, -.2], [1.12, .3], [1.22, .42], [1.05, .44], [.98, .3], [0, .28]], "#f0b48c", { n: 18, art: 4 }).rad(1, 1, .03, "#5fe6e0", { y: .32, n: 16, art: 7, glut: .7, unten: false });
    B.hin(-.5, .95, -.75, .5, 1, (B) => B.box(.9, 1.3, .8, "#c98f6a", { y: -1.3, art: 4, rund: .15 }).kipp(0, 0, 0, 0, 0, -.42, (B) => B.rad(.52, .42, .85, "#2fb8a0", { n: 14, unten: false }).ring(.44, .05, "#ffd36a", { y: .85, rx: PI / 2, n: 14, nr: 4, unten: false }).rohr([[.4, .2, 0], [.85, .55, 0], [1.15, .95, 0]], .09, "#2fb8a0", { n: 6, unten: false }).rad(.09, .22, .22, "#ffd36a", { x: 1.12, y: .92, rz: -.75, n: 9, unten: false }).rohr([[-.42, .15, 0], [-.85, .35, 0], [-.75, .85, 0], [-.35, .8, 0]], .06, "#ffd36a", { n: 5, unten: false }).kugel(.16, "#ff7fb0", { y: .45, z: .45, sz: .4, n: 7, unten: false })));
    for (let i = 0; i < 4; i++) B.rohr([[.42 + .08 * i, 1.35, -.95 + .12 * i], [.5 + .1 * i, 1, -.7 + .16 * i], [.45 + .09 * i, .34, -.55 + .2 * i]], .022, "#c9fff6", { n: 3, l: 5, art: 7, glut: .8, unten: false }); }); kreis(x, z, 1.15);
}
const riesenblume = (B, x, y, z, h, s, f, saat) => { B.rohr([[x, y - .2, z], [x + .15 * sin(saat), y + h * .5, z + .1], [x, y + h, z]], .08 * s, "#3f9a52", { n: 5, l: 5, art: 6 }); B.hin(x, y + h, z, saat, s, (B) => { for (let i = 0; i < 7; i++) { const w = i * PI * 2 / 7; B.flaeche((u, v) => { const q = (u - .5) * 1.05 * sin(PI * min(1, v * .85 + .12)), r = 1.25 * v, a = [cos(w), sin(w)]; return [a[0] * r - a[1] * q, .45 * v - .75 * v * v * v + .1 * abs(u - .5), a[1] * r + a[0] * q]; }, 2, 4, f, { f2: "#fff0c8", glut: .18, unten: false }); } B.kugel(.28, "#ffd24a", { y: .12, sy: .7, n: 8, art: 7, glut: .7, unten: false }); }); };
function papageien(R, x, y, z, r, f, f2, ph) { R.regt(x, y, z, [0, 1, 0], { tempo: .42, hub: .8, ph }, (R) => { for (const d of [0, .9]) { const X = x + r + d, Z = z + d * .8, F = d ? f2 : f; R.kugel(.17, F, { x: X, y, z: Z, sy: .8, sz: 1.8, n: 7, unten: false }).kugel(.13, F, { x: X, y: y + .1, z: Z - .32, n: 6, unten: false }).rad(.06, .01, .15, "#ffb52e", { x: X, y: y + .08, z: Z - .42, rx: -PI / 2, n: 4, unten: false }).brett(.09, .03, .5, "#46a8ff", { x: X, y, z: Z + .5, art: 0, unten: false }); for (const s of [-1, 1]) R.flaeche((u, v) => [X + s * u * .75, y + .07 + .28 * sin(u * 2.4), Z + (v - .5) * .42 * (1 - u * .7) + u * u * .22], 4, 1, F, { f2: "#ffd24a", unten: false }); } }); }

// Mitte, Breite, Tiefe, Wandhöhe, Rahmenfarbe
const HAEUSER = [[106.5, 3.3, 7, 5.4, 2.3, "#fff1e0"], [89.6, 19.3, 4.4, 2.6, 1.9, "#ffd9e6"], [116.5, 31.2, 5, 3.2, 1.9, "#fff1e0"], [100, 30.8, 5, 3.2, 1.9, "#d9fff0"], [130, 3.2, 4.5, 2.6, 1.8, "#ffd9e6"], [141, 24.6, 4.5, 2.8, 1.8, "#d9fff0"]];
const [HX, HZ] = [150, -15.8], TEICH = [139, 36, 8.5, 5.5, 6.15];                  // Haus Sieben · Mulde von welt.js: Mitte, Halbachsen, Spiegel

export function baue(szene, q = {}) {
  const O = new Orte(szene, "glashauswald"), SZ = szenisch({ "dampf-lichtet-sich": 65, "etikett-hagebuttental": 66 });
  // ---------- Theos Garten ----------
  const G = new Scheiben(), S = new Schein(), E = new Glaeser(); let erst = true;
  const garten = O.ort(106, 16, 24, (B, R) => {
    HAEUSER.forEach(([x, z, b, t, h, f], i) => gewaechshaus(B, erst ? G : null, x, z, b, t, h, f, i)); erst = false;
    kannenbrunnen(B, 98, 12);
    // Frühbeete, Karren, Bank
    for (const [x, z, w] of [[111, -6, .05], [100.5, -1.5, 1.35], [121.5, 14.5, -.6]]) { B.am(x, z, w, 1, (B) => { B.box(3, .55, 1.5, HOLZ, { art: 1 }).box(2.8, .1, 1.3, "#6a4030", { y: .5, unten: false }); for (let i = 0; i < 7; i++) B.kugel(.24, ["#7ccf4e", "#46b45a"][i % 2], { x: -1.2 + i * .4, y: .66, z: .25 * (i % 2 ? 1 : -1), sy: .8, art: 6, n: 7, unten: false }).kugel(.09, BLUETE[i % 5], { x: -1.2 + i * .4, y: .88, z: .25 * (i % 2 ? 1 : -1), n: 5, unten: false }); }); eck(x, z, 1.55, .8, w); }
    B.am(94.2, 24.6, .5, 1, (B) => { B.box(1.3, .5, .8, "#38b0a6", { y: .35, art: 1 }).ring(.3, .07, "#ff7a5c", { x: .95, y: .3, n: 12 }); for (const s of [-1, 1]) B.rohr([[.9, .3, s * .1], [-.4, .5, s * .4], [-1.5, .75, s * .42]], .05, HOLZ, { n: 4, l: 4 }); for (let i = 0; i < 6; i++) B.kugel(.24, ["#ff8a2e", "#ff5140", "#ffc93c"][i % 3], { x: -.4 + .32 * (i % 4), y: .95 + .1 * (i % 2), z: -.18 + .36 * (i % 2), n: 7, unten: false }); }); kreis(94.2, 24.6, .8);
    B.am(108.2, 24.8, PI + .3, 1, (B) => bank(B, "#ff9f6a")); eck(108.2, 24.8, .95, .35, .3);
    // Blütenbogen über dem Weg nach Norden
    { const x = 98.7, z = -.5, w = .33, y = hoehe(x, z), c = cos(w), s = sin(w); B.rohr([[-2.5, -.3], [-2.4, 2.2], [-1.4, 3.6], [0, 4.05], [1.4, 3.6], [2.4, 2.2], [2.5, -.3]].map(([u, v]) => [x + c * u, y + v, z - s * u]), .14, "#8a5a44", { l: 18, n: 6, art: 1, unten: false }); for (let i = 0; i < 15; i++) { const a = -1.45 + i * .207, u = sin(a) * 2.55, v = 1.55 + cos(a) * 2.5; B.kugel(.36 + .1 * (i % 3), i % 2 ? "#3f9f62" : "#76c653", { x: x + c * u, y: y + v, z: z - s * u, sy: .8, art: 6, n: 7, unten: false }).kugel(.18, BLUETE[i % 5], { x: x + c * u, y: y + v + .1, z: z - s * u + .32, n: 6, unten: false }); } for (const k of [-2.5, 2.5]) kreis(x + c * k, z - s * k, .3); }
    for (const [x, z, h] of [[95.4, 6.2, 5.4], [113.3, 1, 6], [84.2, 25.5, 5.6], [124.4, 9.5, 6.2], [109.5, 33.6, 5.2]]) palme(B, x, z, h, .6, 8);
    for (const [x, z, r, i] of [[101.6, 7.6, .5, 1], [115.2, 13.2, .55, 2], [95.6, 20.2, .5, 3], [112.5, 27.5, .5, 4], [121, 22.5, .6, 5], [104, 27.6, .5, 6]]) blumen(B, x, hoehe(x, z), z, r, 9, BLUETE, i);
    kiste(B, 101.9, hoehe(102, 5), 5.3, .7, .3); fass(B, 111, hoehe(111, 7), 7, .9); kreis(101.9, 5.3, .5); kreis(111, 7, .42);
    kette(R, oben(103, 6.2, 2.9), oben(110, 6.2, 2.9), 9, .35);
    for (let i = 0; i < 5; i++) falter(R, 100 + i * 3.4, hoehe(104, 14) + 1.4 + .3 * (i % 3), 14 + 3 * sin(i * 2), .8 + .3 * (i % 2), BLUETE[i % 5], i * 1.7);
  }, { feld: [82, -12, 54, 50], mal: (L) => { for (const [x, z, b, t] of HAEUSER) if (x < 134) L.schatten(x, z, b / 2, t / 2, 0, 2.6).pflaster(x, z + t / 2 + 1.2, 1.4, 1.1, 0); L.schatten(98, 12, 1.2, 1.2, 0, 1).pflaster(98, 12.6, 2.2).pflaster(104, 13, 4.5, 3.4, 0); } });
  // Theos Wegweiser: Gläser zwischen den Beeten
  [[102.4, 7.3, .9, 7], [110.7, 9, .7, 3], [92.6, 20.3, .8, 1], [113.2, 33.4, .8, 0], [103.4, 32.5, .75, 6], [126.9, 5.4, .75, 2]].forEach(([x, z, s, w], i) => { E.glas(x, hoehe(x, z), z, s, GLASFARBEN[i], { wunsch: w, ry: .2 * sin(i) }); S.hof(x, hoehe(x, z) + s * .45, z, s * 1.9, GLASFARBEN[i], 0, i, .7).fleck(x, hoehe(x, z) + .07, z + .2, s * 1.8, GLASFARBEN[i], 4, 0, .7); });
  HAEUSER.forEach(([x, z, b, t], i) => { for (const k of [-1, 0, 1]) S.fleck(x + k * b * .3, hoehe(x, z + t / 2 + 2) + .09, z + t / 2 + 1.9 + .5 * (k & 1), 1.25, TON[(i + k + 6) % 6], 4, 1, .8); });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 3 + 15 * ((i * .618) % 1), x = 105 + sin(a) * r, z = 15 + cos(a) * r; S.hof(x, hoehe(x, z) + .3, z, .1, i % 3 ? "#ffe9a0" : "#9affd8", 6, i * 1.3); }
  const glasG = G.netz(), scheinG = S.netz(); scheinG.material.uniforms.uKegel.value.set(1, 0, 0, 0); garten.g.add(glasG, scheinG, E.netz());
  O.leben(garten, 61, (R) => { for (const [x, z, h, s, i] of [[100.3, 24.2, 3.4, 1.3, 0], [111.5, 25.8, 3, 1.1, 1], [113.6, 14.7, 3.6, 1.4, 2], [94.7, 9.4, 3.2, 1.2, 3], [122.4, 17.5, 3.4, 1.3, 4], [96.2, 2.2, 3.5, 1.3, 1]]) riesenblume(R, x, hoehe(x, z), z, h, s, BLUETE[i], i * 1.3); });
  O.leben(garten, 63, (R) => { const a = oben(113.3, 1, 5.4), b = oben(124.4, 9.5, 5.5), c = oben(95.4, 6.2, 4.9); lampions(R, a, b, 6, 1, ["#ff8fc0", "#ffd76a", "#7ff0d8"], .9); lampions(R, c, oben(103, 6, 4.6), 4, .6, ["#ffd76a", "#ff9f7a"], .9); for (const s of [-.45, .45]) R.rohr([[a[0] + 1, a[1] - .6, a[2] + .8 + s], [118.8, a[1] - 2, 5.3 + s], [b[0] - .7, b[1] - .6, b[2] - .6 + s]], .05, "#c2936a", { l: 10, n: 4, unten: false }); for (let i = 1; i < 14; i++) { const t = i / 14; R.brett(.5, .06, 1.1, i % 2 ? "#e2a45e" : "#ff9f6a", { x: a[0] + 1 + (b[0] - a[0] - 1.7) * t, y: a[1] - .6 - 5.4 * t * (1 - t) * .98 + (b[1] - a[1]) * t, z: a[2] + .8 + (b[2] - a[2] - 1.4) * t, ry: -.65, unten: false }); } });
  O.leben(garten, 64, (R) => { papageien(R, 104, hoehe(104, 12) + 5.2, 10, 5, "#ff4f5f", "#2fb8f0", 0); papageien(R, 118, hoehe(118, 22) + 5, 20, 4, "#35c86a", "#ff9a2e", 2.4); });

  // ---------- Rund um den Dampfteich ----------
  const [TX, TZ, TB, TT, TY] = TEICH, rand = (a, k = 1) => [TX + sin(a) * TB * k, TZ + cos(a) * TT * k];
  const bad = O.ort(138, 40, 16, (B, R) => {
    for (let i = 0; i < 30; i++) { const [x, z] = rand(i / 30 * 2 * PI, 1.1 + .04 * sin(i * 3)); B.stein(x, hoehe(x, z), z, .3 + .16 * abs(sin(i * 5)), ["#ffcfa8", "#f2a99a", "#d9b0e0", "#ffe0b8"][i % 4], i + 1, .42); }
    // Teekannenfels: aus der Tülle läuft das warme Wasser
    B.am(133.8, 27.6, 0, 1, (B) => { B.dreh([[1.5, -.3], [2.1, .5], [2.25, 1.3], [1.9, 2.2], [1.1, 2.75], [1.15, 2.95], [0, 2.95]], "#ff9f8a", { n: 20, art: 2, f2: "#ffd0a0" }).dreh([[1.2, 2.9], [.9, 3.3], [.3, 3.55], [0, 3.6]], "#38b8a8", { n: 16, unten: false }).kugel(.3, "#ffd24a", { y: 3.8, n: 9, unten: false }).rohr([[1.4, .9, 1.1], [2, 1.2, 2.2], [2.2, 2.1, 2.6], [2.5, 2.6, 3.1]], .32, "#ff9f8a", { l: 10, n: 8, unten: false }).rohr([[-1.6, 2.3, 0], [-2.9, 2.5, 0], [-3, 1.2, 0], [-2, .7, 0]], .2, "#38b8a8", { l: 10, n: 7, unten: false }); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; B.kugel(.24, BLUETE[i % 5], { x: sin(a) * 2.22, y: 1.3 + .2 * sin(i * 2), z: cos(a) * 2.22, sz: .5, sx: .8, n: 7, unten: false }); } for (let i = 0; i < 4; i++) B.rohr([[2.4 + i * .1, 2.62, 3.1], [2.8 + i * .08, 1.8, 4 + .1 * i], [2.85 + i * .1, -.5, 4.4 + .12 * i]], .07, "#b8fff0", { n: 4, l: 7, art: 7, glut: .75, unten: false }); }); kreis(133.8, 27.6, 2.5);
    for (const [x, z, h] of [[124.5, 42, 5.6], [153, 41, 6.2], [147.5, 27.4, 5.2], [126, 56.5, 5], [152.5, 55, 5.4]]) palme(B, x, z, h, x < 138 ? .9 : -.9, 9);
    // Badehäuschen, Handtuchleine
    B.am(151.4, 34.4, -.35, 1, (B) => { for (let i = 0; i < 6; i++) B.brett(.36, 2.3, .12, i % 2 ? "#fff3e0" : "#ff7f9e", { x: -.9 + i * .36, y: 1.15, z: .95, art: 1 }); B.box(2.2, 2.3, 1.8, "#ffd9b8", { art: 1 }); B.flaeche((u, v) => { const a = u * 2 * PI, r = 1.9 * (1 - v) + .06; return [sin(a) * r, 2.25 + 1.5 * v ** .85, cos(a) * r]; }, 12, 3, "#38b8a8", { art: 5, f2: "#ffd24a", unten: false }).kugel(.17, "#ffd24a", { y: 3.85, n: 7, unten: false }); }); eck(151.4, 34.4, 1.2, 1.1, -.35);
    { const a = oben(145.6, 28.6, 2.2), b = oben(149.8, 30, 2.2); for (const p of [a, b]) { B.rad(.07, .06, 2.4, HOLZ, { x: p[0], y: p[1] - 2.3, z: p[2], n: 5, art: 1 }); kreis(p[0], p[2], .15); } seil(B, a, b, .15); for (let i = 0; i < 3; i++) R.regt(a[0] + 1 + i, a[1] - .1, a[2] + .33 * (i + 1), [.95, 0, .32], { pendel: .14, ph: i }, (R) => R.flaeche((u, v) => [a[0] + .7 + i + u * .75, a[1] - .14 - v * 1.05, a[2] + .33 * (i + .7) + .25 * u], 2, 2, ["#ff9fc8", "#ffd76a", "#8fe8d8"][i], { art: 5, unten: false })); }
    for (const a of [.9, 1.5, 2.3, 3.6, 4.5, 5.2]) { const [x, z] = rand(a, 1.3); if (hypot(x - 133.8, z - 27.6) < 3.6) continue; for (let k = 0; k < 6; k++) wedel(B, x, hoehe(x, z), z, k * 1.05 + a, 1.5, .9, "#1f9a6a", "#9be86a"); }
  }, { feld: [122, 20, 36, 26], mal: (L) => { L.schatten(133.8, 27.6, 2.2, 2.2, 0, 3).schatten(151.4, 34.4, 1.2, 1, -.35, 2).pflaster(151, 36.8, 1.6, 1.2).schatten(141, 24.6, 2.3, 1.4, 0, 2.6).pflaster(141, 27.2, 1.4, 1.1); } });
  const D = new Schein(); for (let i = 0; i < 7; i++) { const [x, z] = rand(i * .9 + .5, .68); D.fleck(x, TY + .06, z, 1.7, BLUETE[i % 5], 4, 1, .9); D.hof(x, TY + .2, z, .13, "#ffe9a0", 6, i * 1.7); }
  const lichter = D.netz(); lichter.material.uniforms.uKegel.value.set(1, 0, 0, 0); bad.g.add(lichter);
  O.leben(bad, 65, (R) => { const P = [[128.4, 34], [130.6, 30.4], [138, 29.6], [145, 30.6], [149.6, 37]].map(([x, z]) => oben(x, z, 3.1)); for (const p of P) R.rad(.09, .07, 3.3, "#c2784a", { x: p[0], y: p[1] - 3.2, z: p[2], n: 5, art: 1 }).kugel(.14, "#ffd24a", { x: p[0], y: p[1] + .1, z: p[2], n: 7, unten: false }); for (let i = 1; i < 5; i++) lampions(R, P[i - 1], P[i], 5, .6, ["#ff8fc0", "#ffd76a", "#9a8cff", "#7ff0d8"], .85); for (let i = 0; i < 6; i++) { const [x, z] = rand(i * 1.05 + .4, .82); R.regt(x, TY, z, [0, 1, 0], { pendel: .2, hub: .03, ph: i }, (R) => { R.flaeche((u, v) => { const w = .3 + u * 5.7; return [x + cos(w) * .55 * v, TY + .05 + .05 * v, z + sin(w) * .55 * v]; }, 10, 1, "#3fc88a", { unten: false }).dreh([[0, 0], [.13, 0], [.15, .28], [0, .3]], "#ffe08a", { x, y: TY + .08, z, n: 7, art: 7, glut: 1, unten: false }); }); } });

  // ---------- Haus Sieben ----------
  const hy = hoehe(HX, HZ), H = new Glaeser(), K = new Schein(), G7 = new Scheiben(), bo7 = (w) => [sin(w) * 5.7, 2.5 + cos(w) * 3.5];
  const sieben = O.ort(HX, HZ, 12, (B, R) => {
    B.hin(HX, hy, HZ, 0, 1, (B) => {
      for (const z of [-4.8, -1.6, 1.6, 4.8]) B.rohr([[-5.7, 0, z], [-5.7, 1.8, z], ...[-1.3, -.85, -.42, 0, .42, .85, 1.3].map((w) => [...bo7(w), z]), [5.7, 1.8, z], [5.7, 0, z]], abs(z) > 4 ? .15 : .08, z > 4 ? "#ffc44d" : "#fff1e0", { l: 26, n: 6, unten: false });
      for (const w of [-1.45, -.75, 0, .75, 1.45]) { const [u, v] = bo7(w); B.brett(.1, .1, 9.6, "#fff1e0", { x: u, y: v, art: 0, unten: false }); }
      for (const s of [-1, 1]) { B.box(.4, .8, 9.6, "#e8a07c", { x: s * 5.7, art: 4, rund: .1 }).box(.5, .12, 9.7, "#fff1d8", { x: s * 5.7, y: .8, rund: .04 }); B.box(3.4, .7, .35, "#e8a07c", { x: s * 4.05, z: 4.8, art: 4, rund: .1 }).box(3.5, .12, .5, "#fff1d8", { x: s * 4.05, y: .7, z: 4.8, rund: .04 }); for (let i = 0; i < 6; i++) B.kugel(.23, i % 2 ? "#5fc060" : BLUETE[i % 5], { x: s * (2.7 + i * .5), y: .95, z: 4.8, art: i % 2 ? 6 : 0, n: 7, unten: false }); }
      B.box(11.4, .8, .4, "#e8a07c", { z: -4.9, art: 4, rund: .1 });
      // Regal an der Rückwand
      B.box(9.9, .14, .75, "#c98652", { y: 3.02, z: -4.25, art: 1, unten: false }).box(10, .5, .6, "#c98652", { y: 0, z: -4.2, art: 1 }); for (let i = -2; i < 3; i++) B.brett(.16, 3, .7, "#b5713f", { x: i * 2.44, y: 1.5, z: -4.3 }); B.flaeche((u, v) => { const x = (u - .5) * 9.9; return [x, 3.12 + v * (.35 + .75 * cos(x * .3) ** 4), -4.05]; }, 16, 1, "#c98652", { art: 1, unten: false }).kugel(.3, "#ff6f8f", { y: 3.72, z: -3.95, sz: .4, n: 9, unten: false });
      for (const [y, d] of [[.5, .85], [1.32, .6], [2.14, .6]]) B.brett(9.8, .08, d, "#d99a62", { y, z: -4.05, unten: false });
      // Tisch mit Deckchen
      B.rad(.16, .13, .72, HOLZ2, { z: -1.2, n: 7, art: 1 }).rad(.75, .75, .08, "#c98652", { y: .7, z: -1.2, n: 18, art: 1, unten: false }).flaeche((u, v) => { const a = u * 2 * PI, r = v < .6 ? v / .6 * .76 : .77 + (v - .6) * .1; return [sin(a) * r, .85 - (v < .6 ? 0 : (v - .6) * (.55 + .18 * cos(a * 9))), -1.2 + cos(a) * r]; }, 36, 4, "#fff6ea", { art: 5, f2: "#ffd9e6", unten: false });
      // Schild mit der Sieben
      B.rad(.8, .8, .14, "#fff3dc", { y: 6.5, z: 4.85, rx: PI / 2, mitte: 1, n: 20, unten: false }).ring(.8, .09, "#ffc44d", { y: 6.5, z: 4.9, n: 22, unten: false }).box(.76, .17, .12, "#e8484f", { x: 0, y: 6.8, z: 4.98, unten: false }).box(.17, .95, .12, "#e8484f", { x: .12, y: 6.02, z: 4.98, rz: -.42, unten: false });
      // Sessel, Kisten, runder Teppich
      B.box(1.3, .5, 1.1, "#ff8a9e", { x: -4, y: .1, z: 1.4, ry: 1.1, art: 5, rund: .2 }).box(1.3, 1.1, .35, "#ff8a9e", { x: -4.5, y: .2, z: 1.65, ry: 1.1, art: 5, rund: .16 }); kiste(B, 4.4, 0, .6, .8, .2); kiste(B, 4.5, .8, .6, .6, .6); kiste(B, 4.2, 0, 1.7, .7, -.2);
      for (let k = 0; k < 4; k++) B.dreh([[3.2 - k * .8, .05 + k * .006], [2.4 - k * .8, .055 + k * .006]], ["#ff8fb0", "#fff3dc", "#38b8a8", "#ffc93c"][k], { z: .8, n: 26, art: 5, unten: false });
    });
    eck(HX, HZ - 4.4, 5.2, .75); eck(HX - 5.7, HZ, .3, 4.9); eck(HX + 5.7, HZ, .3, 4.9); eck(HX - 4.05, HZ + 4.8, 1.75, .3); eck(HX + 4.05, HZ + 4.8, 1.75, .3); kreis(HX, HZ - 1.2, .78); kreis(HX - 4.2, HZ + 1.5, .85); eck(HX + 4.35, HZ + 1.1, .55, 1);
    for (const x of [-3, 3]) lampion(R, HX + x, hy + 5, HZ - 1.6, x < 0 ? "#ff9fc8" : "#ffd76a", 1.3, x);
    for (const [x, z, i] of [[142.4, -9.4, 1], [157.6, -9.2, 2]]) { blumen(B, x, hoehe(x, z), z, .7, 11, BLUETE, i); palme(B, x + (x < 150 ? -1.4 : 1.4), z - 1.2, 5.4, x < 150 ? -.7 : .7, 8); }
  }, { feld: [138, -24, 24, 20], mal: (L) => { L.pflaster(HX, HZ, 5.6, 4.9).pflaster(148.5, -9, 1.8, 2.4, .5).schatten(HX, HZ - 4, 5, .8, 0, 1.4).schatten(HX, HZ - 1.2, .8, .8, 0, 1).licht(HX, HZ - 1, 5, .8); } });
  H.wand([[HX - 4.9, HZ - 4.38], [HX + 4.9, HZ - 4.38]], hy + .5, 2.45, { gruppe: 1 });
  for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) { if ((i * 5 + j * 3) % 7 === 0 || i === 3 || i === 9) continue; H.glas(HX - 4.5 + i * .75 + .1 * sin(i * 4 + j), hy + [.54, 1.36, 2.18][j], HZ - 3.95, .56 + .08 * ((i + j) % 3), GLASFARBEN[(i * 3 + j * 5) % 8], { gruppe: (i + j) % 3 ? 1 : 0, ry: .3 * sin(i * 3) }); }
  for (const [x, z, s, i] of [[-4.85, -2.6, 1.25, 0], [4.85, -2.4, 1.4, 5], [2.3, 5.6, 1, 2], [-2.3, 5.6, 1, 6]]) { H.glas(HX + x, hy, HZ + z, s, GLASFARBEN[i], { wunsch: [1, 3, 0, 7][i % 4], deckel: 1 + i % 3 }); kreis(HX + x, HZ + z, s * .38); K.hof(HX + x, hy + s * .45, HZ + z, s * 1.9, GLASFARBEN[i]).fleck(HX + x, hy + .08, HZ + z + .3, s * 1.5, GLASFARBEN[i]); }
  for (let i = -2; i < 3; i++) K.fleck(HX + i * 2, hy + .09, HZ - 2.6, 1.8, i & 1 ? "#ffb95a" : "#ff8fc0", 4, 1, .9); K.hof(HX, hy + 1.5, HZ - 3.2, 4.6, "#ffb95a", 0, 0, .35); for (let i = 0; i < 12; i++) K.hof(HX + 4.5 * sin(i * 2.4), hy + .3, HZ + 3.5 * cos(i * 2.4), .11, i % 2 ? "#ffe9a0" : "#ffb0d8", 6, i * 1.7);
  { const w = [-1.45, -.75, 0, .75, 1.45]; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if (j === 2 && (i === 1 || i === 2)) continue; G7.flaeche((u, v) => { const [p, r] = bo7(w[i] + (w[i + 1] - w[i]) * u); return [HX + p, hy + r, HZ - 4.8 + 3.2 * (j + v)]; }, 3, 1, TON[(i + j) % 6]); } }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) G7.flaeche((u, v) => [HX + s * 5.7, hy + .9 + 1.8 * v, HZ - 4.8 + 3.2 * (j + u)], 1, 1, TON[(j * 2 + s + 1) % 6]);
  const regal = H.netz(), kerzen = K.netz(), glas7 = G7.netz(); regal.material.uniforms.uAn.value.set(1, .25, 0, 0); kerzen.material.uniforms.uKegel.value.set(1, .2, 0, 0); glas7.material.uniforms.uKlar.value = 1; sieben.g.add(regal, kerzen, glas7);
  O.leben(sieben, 66, (R) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = HX - 4.1 + i * 1.6 + .3 * (j % 2), y = hy + [.54, 1.36, 2.18][j]; R.rad(.09, .1, .2, "#dffcff", { x, y, z: HZ - 3.68, n: 7, art: 7, glut: .35, unten: false }).rad(.045, .045, .15, "#fff6e0", { x, y: y + .1, z: HZ - 3.62, n: 5, unten: false }).kugel(.06, "#ffd24a", { x, y: y + .33, z: HZ - 3.62, sy: 1.7, n: 6, art: 7, glut: 1.2, unten: false }); } });
  roden([...HAEUSER.map(([x, z, b, t]) => [x, z, b / 2 + .3, t / 2 + .5]), [98, 12, 1.5], [HX, HZ, 5.9, 5], [133.8, 27.6, 2.6], [151.4, 34.4, 1.5]]);

  let k62 = 0, k65 = 0, k66 = .25; const zu = (v, s, dt) => v + (s - v) * min(1, dt * 1.2);
  return { gruppe: O.gruppe, x: 118, z: 12, r: 60, deko(d) { O.deko(d); }, update(dt, RG, k) {
    const R = SZ.R(RG, dt); O.update(dt, R); if (garten.g.visible) { k62 = zu(k62, fertig(R, 62) ? 1 : 0, dt); glasG.material.uniforms.uKlar.value = k62; scheinG.material.uniforms.uKegel.value.y = k62; }
    if (bad.g.visible) { k65 = zu(k65, fertig(R, 65) ? 1 : 0, dt); lichter.material.uniforms.uKegel.value.y = k65; }
    if (sieben.g.visible) { const s = fertig(R, 66) ? 1 : .25; k66 = zu(k66, s, dt); glut(regal, 1, s, dt); kerzen.material.uniforms.uKegel.value.y = k66; }
  } };
}

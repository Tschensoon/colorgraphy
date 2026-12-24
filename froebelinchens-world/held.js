// Fröbelinchens World – die drei Helden im Bild: Figur, Ausrüstung, Umhang, Reittier und alle Bewegungen.
//   baueHeld(szene, R) → { update(dt, R, kamera), tu(art, sekunden), puppe, bereit }   zeigt R.held und alle Gefährten (seite "freund")
//   gefaehrte(id)      → Puppe zum Selbstführen (zeige(dt, wesen))
//   vorschau(id)       → { gruppe, bereit, update(dt), spiele(art), trage(an) } für die Heldenauswahl
import { T, U, GLSL, farbe, bus, klemme } from "./kern.js";
import { boden } from "./karte.js";
import { mat } from "./welt.js";
import { lade, grob } from "./netze.js";
import { fell } from "./fell.js";
import { froebelinchen, LICHT, LICHTWERTE } from "./figur-giraffe.js";
import { freund } from "./figur-freunde.js";
import { bewege, stoss, sofort, DAUER, TREFFER_BEI } from "./bewegung.js";
import { kleide, rumpf, MASSE, KNOCHEN, Zeug, zeugStoff } from "./zeug.js";
import { reittier } from "./reittier.js";
import { DINGE } from "./sachen.js";
import { schnitt } from "./regie.js";
const { sin, cos, abs, min, max, exp, hypot, atan2, PI } = Math;
export { FORMEN } from "./zeug.js";
export const HALT = { giraffe: "stab", leo: "deckel", hase: "moehren" };
// Was Gefährten und die Heldenauswahl tragen
const FESTLICH = {
  giraffe: { waffe: { form: "pinsel", farbe: "#ff9a3c", farbe2: "#ff4f9e", guete: 1 }, umhang: { form: "sterne", farbe: "#5a3fd0", farbe2: "#ffe070", guete: 1 } },
  leo: { waffe: { form: "deckel", farbe: "#e8453c", farbe2: "#ffd050", guete: 1 }, hut: { form: "topf", farbe: "#3f8fe0", farbe2: "#ffd860", guete: 1 }, umhang: { form: "saum", farbe: "#f08a28", farbe2: "#fff0c0", guete: 1 } },
  hase: { waffe: { form: "moehre", farbe: "#ff8a2c", farbe2: "#4fae3f", guete: 1 }, gewand: { form: "schaerpe", farbe: "#7a3fd8", farbe2: "#ffd84a", guete: 1 }, umhang: { form: "flicken", farbe: "#e8385a", farbe2: "#ffc23c", guete: 1 } },
};

// ---------- Umhang: weicher Stoff, im Vertexshader über den Rücken gelegt ----------
const STUFEN = 9, MUSTER = { glatt: 0, saum: 1, flicken: 2, sterne: 3, federn: 4, tafel: 5, streifen: 6 };
const UMHANG_V = /* glsl */`uniform vec3 uH[${STUFEN}];uniform vec4 uWind;uniform float fZeit,uFuss;varying vec2 vP;varying vec3 vN,vW;
vec3 ort(vec2 q){float f=q.y*float(${STUFEN - 1}),i=min(floor(f),float(${STUFEN - 2}));int k=int(i);f-=i;f=f*f*(3.-2.*f)*.35+f*.65;vec3 h=mix(uH[k],uH[k+1],f);
 float v=q.y,w=q.x*2.*mix(1.5,1.12,smoothstep(0.,.7,v)),fa=v*v*(.022+.03*uWind.x)*sin(w*7.+sin(fZeit*1.3)*.6);
 vec3 p=vec3(sin(w)*(h.x+fa),h.y,cos(w)*(h.z+fa));float l=uH[0].y-h.y,a=uWind.x*smoothstep(0.,1.,v)*(1.+.12*sin(fZeit*3.1+q.x*3.));
 float we=v*(.012+.07*uWind.x);p.z+=l*sin(a)*.95+we*sin(v*7.-fZeit*(3.+7.*uWind.x)+q.x*4.);p.y+=l*(1.-cos(a))+we*.5*cos(v*6.-fZeit*(3.+7.*uWind.x));
 p.x+=v*v*(uWind.y+.02*sin(fZeit*1.1));p.y+=uWind.z*v*v;return p;}
void main(){vec2 q=vec2(position.x,position.y);vec3 p=ort(q),a=ort(q+vec2(.02,0.))-ort(q-vec2(.02,0.)),b=ort(q+vec2(0.,.02))-ort(q-vec2(0.,.02));
 vec4 w=modelMatrix*vec4(p,1.);w.y=max(w.y,uFuss+.03);vP=vec2(q.x+.5,q.y);vN=normalize(mat3(modelMatrix)*cross(b,a));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const UMHANG_F = GLSL + LICHT + /* glsl */`uniform vec3 uF,uF2;uniform float uMuster,uGuete,uBlitz;varying vec2 vP;varying vec3 vN,vW;
float stern(vec2 p,float r){float a=atan(p.x,p.y),k=6.2832/5.;a=abs(mod(a+k*.5,k)-k*.5);float l=length(p);return l*cos(a)+l*sin(a)*.75-r*.62;}
void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec2 m=vec2((vP.x-.5)*1.5,vP.y);vec3 c=uF;float w=fwidth(m.y)+1e-4,glut=0.,naht=0.;
 float rand=min(1.-vP.y,min(vP.x,1.-vP.x)*1.4);
 if(uMuster<.5){c*=mix(1.08,.9,vP.y);c=mix(uF2,c,smoothstep(.028-w,.028+w,rand));}
 else if(uMuster<1.5){c=mix(uF2,c,smoothstep(.1-w,.1+w,rand));naht=1.-smoothstep(.008,.008+w,abs(rand-.13));c=mix(c,uF2,naht);float z=abs(fract(m.x*8.)-.5)*.05;c=mix(c,uF,(1.-smoothstep(.012,.012+w,abs(1.-vP.y-.04-z)))*.9);}
 else if(uMuster<2.5){vec2 q=vec2(m.x*4.6,m.y*4.6),i=floor(q),f=fract(q);float r=fract(sin(dot(i,vec2(12.99,78.23)))*4375.5);c=mod(i.x+i.y,2.)<.5?uF:uF2;c=mix(c,mix(uF,uF2,.5)*1.08,step(.62,r));
  float d=length(f-.5);if(r<.3)c=mix(mix(uF2,vec3(1.),.4),c,smoothstep(.16,.19,d));vec2 e=min(f,1.-f);float k=min(e.x,e.y);c*=.86+.14*smoothstep(0.,.06,k);naht=(1.-smoothstep(.02,.05,abs(k-.09)))*step(.5,fract((e.x<e.y?f.y:f.x)*7.));c=mix(c,vec3(1.,.95,.84),naht*.6);c=mix(uF2,c,smoothstep(.02-w,.02+w,rand));}
 else if(uMuster<3.5){c*=mix(1.15,.85,vP.y);for(int k=0;k<2;k++){float g=k==0?4.5:8.;vec2 q=m*g+float(k)*.37,i=floor(q);float r=fract(sin(dot(i+float(k)*7.,vec2(12.99,78.23)))*4375.5),r2=fract(r*57.);if(r>.35){float s=stern(fract(q)-.5-vec2(r2-.5,fract(r*91.)-.5)*.4,.24);float a=1.-smoothstep(-.02,.03,s);a*=.75+.25*sin(fZeit*2.5+r*40.);c=mix(c,uF2,a);glut=max(glut,a);}}c=mix(uF2,c,smoothstep(.03-w,.03+w,rand));}
 else if(uMuster<4.5){vec2 q=vec2(m.x*6.,m.y*6.5);float r=floor(q.y);vec2 f=vec2(fract(q.x+.5*mod(r-1.,2.))-.5,q.y-r);float in1=1.-length(vec2(f.x*1.9,max(f.y,0.)*1.15)),re=r-1.;if(in1<0.){re=r;f=vec2(fract(q.x+.5*mod(r,2.))-.5,f.y-1.);in1=.5;}
  float k=mod(re+floor(q.x+.5*mod(re,2.))*2.,3.);c=k<.5?uF:k<1.5?vec3(1.,.77,.2):uF2;c*=.8+.32*smoothstep(0.,.35,in1);c=mix(c,vec3(1.,.96,.84),(1.-smoothstep(.02,.05,abs(f.x)))*.5);}
 else if(uMuster<5.5){float a=step(.5,fract(m.x*4.5)),b=step(.5,fract(m.y*4.5));c=mix(uF,uF2,(a+b)*.42);for(int k=0;k<5;k++){float n=float(k);vec2 z=vec2(fract(n*.618+.2)*1.1-.55,.25+.62*fract(n*.37+.1));float d=length((m-z)*vec2(1.,1.+.2*sin(n*3.)))+.012*sin(atan(m.y-z.y,m.x-z.x)*5.+n);vec3 s=k==0?vec3(.93,.5,.12):k==1?vec3(.55,.2,.62):k==2?vec3(.35,.68,.25):k==3?vec3(.85,.2,.2):vec3(.98,.76,.2);c=mix(s,c,smoothstep(.045,.055,d));}float z=abs(fract(m.x*9.)-.5)*.06;c=mix(uF2,c,smoothstep(.05-w,.05+w,rand-z*.6));}
 else{c=mix(uF,uF2,smoothstep(.5-w*3.,.5+w*3.,abs(fract(m.y*2.6+.12)-.5)*2.));naht=1.-smoothstep(.01,.01+w,abs(rand-.05));c=mix(c,vec3(1.,.97,.88),naht);float s=length(m-vec2(0.,.36));c=mix(c,vec3(1.,.97,.88),1.-smoothstep(.125,.13,s));c=mix(c,vec3(.94,.27,.3),1.-smoothstep(.095,.1,s));c=mix(c,vec3(1.,.97,.88),(1.-smoothstep(.012,.017,abs(m.y-.36-abs(m.x)*.7+.02)))*(1.-smoothstep(.07,.075,abs(m.x))));}
 float web=sin(vP.x*420.)*sin(vP.y*330.)*(1.-smoothstep(.2,.8,fwidth(vP.y)*330.));c*=.97+.05*web;
 float ao=mix(.72,1.,smoothstep(0.,.25,vP.y));vec3 l=licht(c,N,V,ao,.8)+c*fSonne*.26*pow(max(dot(-V,fSun),0.),3.);l=mix(l,uF2*1.12,glut*.6);
 float r=1.-max(dot(N,V),0.);if(uGuete>1.5){vec3 s=uGuete>2.5?clamp(.62+.42*cos(6.2832*(r*.8+vP.y*.9+vP.x*.4-fZeit*.2+vec3(0.,.33,.67))),0.,1.):uF*1.3+.12;l=mix(l,s,(uGuete>2.5?.18+.5*r*r:.45*r*r));}
 l*=.95;vec3 h=max(l-.72,0.);l=min(l,vec3(.72))+.25*(1.-exp(-h/.25));gl_FragColor=vec4(nebel(l+uBlitz,vW),1.);}`;
let TUCH = null;
const HUELLE = {};
function huelle(id) {                                                           // Halbmesser des Rumpfs samt Panzer in neun Höhen
  if (HUELLE[id]) return HUELLE[id]; const m = MASSE[id], R = rumpf(id, true), a = m.aus + .075, o = []; let bx = 0, bz = 0;
  const weit = (y, dx, dz) => { let r = .95; for (let i = 0; i < 60 && r > .1; i++) { const d = R(dx * r, y, dz * r) - a; if (d < .002) break; r -= d * .7; } return max(.1, r); };
  for (let i = 0; i < STUFEN; i++) { const y = (m.schale ? 1.47 : 1.31) - i / (STUFEN - 1) * (m.schale ? 1.19 : 1.03), q = max(y, .62); let nx = weit(q, 1, 0), nz = weit(q, 0, -1), s = 1; if (i > 2 && !m.schale) nz += .1;   // Platz fürs Schwänzchen
    for (let j = 1; j < 9; j++) { const w = j * .16, e = 1 / hypot(sin(w) / nx, cos(w) / nz); s = max(s, weit(q, sin(w), -cos(w)) / e); }
    bx = max(bx + (i > 4 ? .012 : 0), nx * s); bz = max(bz + (i > 4 ? .022 : 0), nz * s); o.push(new T.Vector3(bx * m.M, y * m.M, bz * m.M)); }
  return HUELLE[id] = o;
}
function umhang(id, eigen) {
  if (!TUCH) { TUCH = new T.PlaneGeometry(1, 1, 18, 14); TUCH.translate(0, .5, 0); }
  const uni = { ...U, ...LICHTWERTE, uH: { value: huelle(id) }, uWind: { value: new T.Vector4() }, uFuss: { value: -99 }, uF: { value: farbe("#e04038") }, uF2: { value: farbe("#ffd860") }, uMuster: { value: 0 }, uGuete: { value: 0 }, uBlitz: eigen.uBlitz };
  const n = new T.Mesh(TUCH, new T.ShaderMaterial({ uniforms: uni, vertexShader: UMHANG_V, fragmentShader: UMHANG_F, side: T.DoubleSide })); n.frustumCulled = false; n.visible = false; return { n, uni, w: 0, wv: 0, s: 0 };
}

// ---------- Weicher Schatten am Boden ----------
let FLECK = null;
function schatten() {
  FLECK ||= new T.PlaneGeometry(2, 2, 6, 6); const u = { uOrt: { value: new T.Vector4() } };
  const n = new T.Mesh(FLECK, mat(/* glsl */`uniform vec4 uOrt;varying vec2 u;varying vec3 w;void main(){u=position.xy;vec2 s=-normalize(uSun.xz),q=vec2(-s.y,s.x),p=uOrt.xy+(s*(u.y*.95+.38)+q*u.x*.62)*uOrt.w;w=vec3(p.x,max(hoehe(p),uOrt.z)+.05,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=.0006*gl_Position.w;}`,
    /* glsl */`varying vec2 u;varying vec3 w;void main(){float a=1.-smoothstep(.1,1.,length(u));gl_FragColor=vec4(nebel(uDunkel*.55,w),a*a*.62*(1.-.3*uNacht));}`, u, { transparent: true, depthWrite: false })); n.frustumCulled = false; n.renderOrder = 22; return { n, u: u.uOrt.value };
}

// ---------- Eine Figur mit allem, was sie trägt ----------
export class Puppe {
  constructor(id, { mitSchatten = true } = {}) {
    this.id = id; this.gruppe = new T.Group(); this.gruppe.name = "held-" + id; this.G = null; this.zug = null; this.letzte = null; this.extra = null; this.w = null; this.v = 0; this.px = this.pz = null; this.y = 0; this.dreh = 0; this.still = 0; this.uhr = 0; this.weg = 0; this.blitz = 0; this.tier = null; this.hoehe = 0; this.schluessel = ""; this.warte = null; this.opt = { zusatz: { neig: 0 } }; this.mitSchatten = mitSchatten; this.steckt = "";
    this.bereit = lade(id).then(() => this.#baue());
  }
  #baue() {
    const G = this.G = this.id === "giraffe" ? froebelinchen(null, null, fell()) : freund(this.id, null, fell()); G.halt = HALT[this.id]; this.gruppe.add(G.gruppe);
    for (const s of ["R", "L"]) { const w = G["waffe" + s] = new T.Group(); w.position.set(0, -.23 * MASSE[this.id].M / .82, 0); G["hand" + s].add(w); }
    // Knochen des Ausrüstungsnetzes: Waffen im Handraum, der Rest in Ruhelage der Figur
    const ruhe = (g) => { const o = new T.Vector3(); for (let e = g; e && e !== G.gruppe; e = e.parent) o.add(e.position); return o; };
    const inv = KNOCHEN.map((k) => { if (/^waffe/.test(k)) return new T.Matrix4(); const o = ruhe(G[k]); return new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z); });
    this.gestell = new T.Skeleton(KNOCHEN.map((k) => G[k]), inv); this.stoff = zeugStoff(G.eigen); this.zeug = null;
    this.umhang = umhang(this.id, G.eigen); G.koerper.add(this.umhang.n);
    if (this.mitSchatten) { this.fleck = schatten(); this.gruppe.add(this.fleck.n); }
    if (this.warte) this.trage(this.warte);
  }
  /** an: { waffe, hut, gewand, schuhe, umhang } als { form, farbe, farbe2, guete } oder null */
  trage(an) {
    if (!this.G) { this.warte = an; return; } const s = JSON.stringify([an.waffe, an.hut, an.gewand, an.schuhe]);
    if (s !== this.schluessel) {
      this.schluessel = s; const g = kleide(this.id, an); this.fein(true); this.istFein = undefined; if (this.zeug) { this.zeug.geometry.dispose(); this.zeug.removeFromParent(); this.zeug = null; }
      if (g) { const n = this.zeug = new T.SkinnedMesh(g, this.stoff); n.bind(this.gestell, new T.Matrix4()); n.frustumCulled = false; n.boundingSphere = g.boundingSphere; n.raycast = () => {}; this.G.gruppe.add(n); }
    }
    const u = an.umhang, m = this.umhang; m.n.visible = !!u; if (u) { m.uni.uF.value.copy(farbe(u.farbe)); m.uni.uF2.value.copy(farbe(u.farbe2 || "#ffd860")); m.uni.uMuster.value = MUSTER[u.form] ?? 0; m.uni.uGuete.value = u.guete || 0; }
  }
  /** false: gröbere Netze, wenn die Figur in einer Szene weit hinten steht */
  fein(an) {
    if (!this.G || an === this.istFein) return; this.istFein = an;
    for (const n of [this.G.netz, this.zeug]) if (n) { const voll = n.userData.voll || n.geometry; n.userData.voll = voll; n.geometry = an ? voll : grob(voll, .04); }
  }
  /** einmalige Bewegung von außen, etwa benutzen oder jubeln */
  tu(art, dauer) { this.extra = art ? { art, t: 0, dauer: dauer ?? DAUER[art] ?? 1.6 } : null; }
  setze() { this.px = null; if (this.G) sofort(this.G); }
  treffer(k) { if (this.G) { stoss(this.G, k); this.blitz = .3; } }
  aufsitzen(art) {
    if ((this.tier?.name || null) === (art || null)) return; if (this.tier) { this.tier.weg(); this.tier = null; }
    if (art) { this.tier = reittier(art); this.tier.name = art; this.gruppe.add(this.tier.netz); } this.sprung = 1;
  }
  /** Blick zu einem Punkt { x, y?, z }: Körper mit (kam: höchstens .85 rad von der Kamera weg), Rest macht der Kopf */
  #blick(w, b, kam, dreht) {
    const wink = (a) => atan2(sin(a), cos(a)), dx = w.x - b.x, dz = w.z - b.z, d = hypot(dx, dz); if (d < .4) return w.w; const zum = atan2(dx, dz); let ziel = dreht ? zum : this.w;
    if (dreht && kam) { const k = atan2(w.x - kam.x, w.z - kam.z); ziel = k + klemme(wink(zum - k), -.85, .85); } this.opt.blick = klemme(wink(zum - this.w), -.5, .5);
    this.opt.zusatz.kn = b.y === undefined ? 0 : -klemme(atan2(b.y - this.y - 1.6, d) * .6, -.12, .4); return ziel;
  }
  /** führt die Figur einem Wesen nach; lage: { kampf, angeln, arbeit, film: { tut, t, ort, kamera } | null, hoert: { x, z } | null } */
  zeige(dt, w, lage = NICHTS) {
    const G = this.G; if (!G || dt <= 0) return; this.uhr += dt; const kl = (r) => 1 - exp(-dt * r);
    if (this.px === null || hypot(w.x - this.px, w.z - this.pz) > 8) { this.px = w.x; this.pz = w.z; this.y = boden(w.x, w.z); this.w = w.w; this.v = 0; }
    const v = min(16, hypot(w.x - this.px, w.z - this.pz) / dt); this.px = w.x; this.pz = w.z; this.v += (v - this.v) * kl(v < this.v ? 18 : 14); const b = w.rutscht ? w.rutscht.y : boden(w.x, w.z); if (w.rutscht) this.y = b; this.y += (b - this.y) * kl(18); if (this.y < b - .25) this.y = b - .25;
    this.opt.blick = undefined; this.opt.zusatz.kn = 0; const film = lage.film && w.zustand !== "tot" && !w.rutscht ? lage.film : null, schau = film || lage.hoert && w.zustand !== "tot" ? this.#blick(w, film ? film.ort : lage.hoert, film?.kamera, !w.reitet) : w.w;
    let d = schau - this.w; d = atan2(sin(d), cos(d)); const dw = d * kl(13); this.w += dw; this.dreh += (klemme(dw / dt, -6, 6) - this.dreh) * kl(8);
    this.aufsitzen(w.zustand === "tot" || w.rutscht ? null : w.reitet); const T1 = this.tier, tempo = this.v; this.still = tempo < .25 && !lage.kampf ? this.still + dt : 0;
    // Welche Bewegung?
    if (w.tat !== this.letzte) { this.letzte = w.tat; if (w.tat) { const D = (DAUER[w.tat.art] || .7) * .9; this.zug = { art: w.tat.art, t: 0, dauer: D, treff: w.tat.treff ?? min(.24, D * TREFFER_BEI) }; } }
    let art = "stehen", t = this.uhr, k = 1; const o = this.opt; o.tempo = 0; o.phase = undefined; o.dauer = undefined; o.zusatz.neig = klemme(this.dreh * tempo * .009, -.22, .22); let steckt = false;
    if (w.zustand === "tot") { art = "umfallen"; t = w.t; this.zug = this.extra = null; this.lag = true; }
    else if (w.rutscht) { art = "rutschen"; steckt = true; this.zug = this.extra = null; }
    else if (T1) { art = "reiten"; k = tempo; this.zug = null; }
    else if (this.zug) {                                                         // Treffer sitzt, wenn die Regeln ihn zählen
      const z = this.zug; z.t += dt; art = z.art; const u = z.t < z.treff ? z.t / z.treff * TREFFER_BEI : TREFFER_BEI + (z.t - z.treff) / (z.dauer - z.treff) * (1 - TREFFER_BEI); t = min(u, 1) * (DAUER[art] || 1); o.tempo = art === "haken" || art === "doppelsprung" || art === "bogen" || art === "stampfer" ? 0 : tempo; if (u >= 1) this.zug = null;
    }
    else if (film && tempo < 1) { this.extra = null; this.still = 0; art = film.tut || "stehen"; t = film.t; if (art === "tanzen") { const p = t % 7.4; art = p < 3.6 ? "tanzen" : p < 5.4 ? "klatschen" : "jubeln"; if (art === "jubeln") k = .7; } steckt = art === "klatschen" || art === "lachen" || this.id !== "giraffe" && (art === "staunen" || art === "winken"); }
    else if (this.extra) { const e = this.extra; e.t += dt; art = e.art; t = e.t; o.dauer = DAUER[art] ? e.dauer : undefined; steckt = art === "benutzen" || art === "pfluecken"; if (e.t >= e.dauer || (tempo > 1 && e.t > .3 && art !== "aufstehen")) this.extra = null; }
    else if (lage.angeln) { art = "angeln"; steckt = true; const p = lage.angeln.phase; t = lage.angeln.t; o.phase = p === "drill" ? "einholen" : p === "weg" ? "warten" : p; if (p !== "wurf") t = this.uhr; if (p === "fang") { art = "jubeln"; } }
    else if (lage.arbeit && tempo < .4) { art = lage.arbeit; steckt = true; }
    else if (w.haltung?.panzer > 0 && w.haltung.panzer < 5.7) { art = "panzerHalten"; o.tempo = tempo; }
    else if (tempo > .25) { art = tempo > 2.6 ? "rennen" : "gehen"; k = tempo; }
    else if (lage.hoert) { art = "zuhoeren"; this.still = 0; }
    else if (lage.kampf) art = "kampf";
    else if (this.still > 45) { art = "sitzen"; steckt = true; }
    if (this.lag && w.zustand !== "tot") { this.lag = false; if (!this.extra) this.tu("aufstehen"); }
    bewege(G, art, t, dt, k, o);
    // Waffe wegstecken, wenn die Hände gebraucht werden
    this.weg += ((steckt ? 1 : 0) - this.weg) * kl(12); const s = max(.001, 1 - this.weg); G.waffeR.scale.setScalar(s); G.waffeL.scale.setScalar(s); this.#rute(lage.angeln && art === "angeln" ? lage.angeln : null);
    // Ort, Reittier, Schatten
    const g = G.gruppe, sitz = T1 ? T1.sitz : null; let hy = this.y; if (this.sprung > 0) this.sprung = max(0, this.sprung - dt * 3.2);
    if (T1) { const q = T1.zeige(dt, tempo); T1.netz.position.set(w.x, this.y, w.z); T1.netz.rotation.set(0, this.w, -o.zusatz.neig * .5); hy += sitz.y - .33 * MASSE[this.id].M + q + .5 * sin(this.sprung * PI); g.position.set(w.x + sin(this.w) * sitz.z, hy, w.z + cos(this.w) * sitz.z); } else g.position.set(w.x, hy + (this.sprung ? .35 * sin(this.sprung * PI) : 0), w.z);
    g.rotation.y = this.w; this.hoehe = hy; if (this.fleck) this.fleck.u.set(w.x, w.z, this.y - .02, T1 ? 1.75 : 1);
    this.#stoffe(dt, tempo, art, T1); this.#schwindel(art === "umfallen" && t > .5, dt);
    this.blitz *= exp(-dt * 9); G.eigen.uBlitz.value = this.blitz < .01 ? 0 : this.blitz;
  }
  #stoffe(dt, tempo, art, tier) {                                                 // Fahrtwind, Nachschwingen, Drehen
    const m = this.umhang; if (!m.n.visible) return; const dreht = art === "wirbel" || art === "bogen" ? .7 : 0, soll = min(.95, tempo * (tier ? .085 : .125)) + dreht + .05, yk = this.G.koerper.position.y, vy = m.yk === undefined ? 0 : klemme((yk - m.yk) / dt, -3, 3); m.yk = yk;
    const n = Math.ceil(dt / .02), h = dt / n; for (let i = 0; i < n; i++) { m.wv += ((soll - vy * .16 - m.w) * 60 - m.wv * 9) * h; m.w += m.wv * h; } m.s += (klemme(this.dreh * .045, -.2, .2) - m.s) * (1 - exp(-dt * 6));
    m.uni.uWind.value.set(klemme(m.w, 0, 1.25), -m.s, 0, 0); m.uni.uFuss.value = tier ? this.y + .35 : this.gruppe.parent ? this.G.gruppe.getWorldPosition(P1).y : 0;
  }
  #schwindel(an, dt) {                                                            // kreisende Sternchen über dem Kopf
    if (an && !this.sterne) { const q = new Zeug(); for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; q.stern(i % 2 ? .075 : .1, .025, ["#ffd83f", "#ff7ac0", "#ffe98a", "#7ae0ff", "#ffb03f"][i], { x: sin(w) * .42, y: .05 * sin(w * 2), z: cos(w) * .42, ry: w, art: 4 }); } this.sterne = new T.Mesh(q.geo(), zeugStoff()); this.sterne.frustumCulled = false; this.sternG = 0; this.gruppe.add(this.sterne); }
    if (!this.sterne) return; this.sternG += ((an ? 1 : 0) - this.sternG) * (1 - exp(-dt * 8)); this.sterne.visible = this.sternG > .03; if (!this.sterne.visible) return;
    P1.set(0, MASSE[this.id].kopf[0] - this.G.hals.position.y + .22, 0).applyMatrix4(this.G.hals.matrixWorld); this.gruppe.worldToLocal(P1); this.sterne.position.copy(P1); this.sterne.scale.setScalar(this.sternG); this.sterne.rotation.set(.18 * sin(this.uhr * 2), this.uhr * 2.6, .18 * cos(this.uhr * 2));
  }
  #rute(l) {                                                                      // Angelrute, Schnur und Schwimmer in einem Netz: Knochen 0 Rute, 1 Schwimmer
    if (l && !this.rute) {
      const q = new Zeug(), S = [0, 1.65, -.05]; q.rohr([[0, -.3, 0], [0, .5, 0], [0, 1.2, .01], S], (t) => .026 - .019 * t, "#c98a4a", { art: 1, l: 14, n: 7 }); q.rohr([[0, -.22, 0], [0, .1, 0]], .036, "#e8453c", { art: 2, l: 4 }); q.dreh([[.05, -.02], [.06, 0], [.05, .02], [0, .025]], "#ffd050", { x: .05, y: .16, rz: -PI / 2, art: 3, n: 12 });
      q.k = 1; q.kugel(.09, "#ff4a3c", { art: 0, f2: "#fffaf0", d: (x, y) => -y }).rohr([[0, .06, 0], [0, .2, 0]], .014, "#ffd050", { art: 0, l: 2 });
      const f = farbe("#ffffff"), r = .007, a = q.P.length / 3; for (let e = 0; e < 2; e++) for (let k = 0; k < 4; k++) { const w = k * PI / 2, c = cos(w), d = sin(w); q.k = e; q.punkt(c * r, (e ? .2 : S[1]) + (e ? d * r : 0), (e ? 0 : S[2]) + d * r, c, 0, d, f, f, 4, 1, -1); } for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; q.I.push(a + k, a + n, a + 4 + k, a + n, a + 4 + n, a + 4 + k); }
      this.griff = new T.Bone(); this.griff.position.copy(this.G.waffeR.position); this.G.handR.add(this.griff); this.schwimmer = new T.Bone(); this.gruppe.add(this.schwimmer); this.rute = new T.SkinnedMesh(q.geo(), zeugStoff()); this.rute.bind(new T.Skeleton([this.griff, this.schwimmer], [new T.Matrix4(), new T.Matrix4()]), new T.Matrix4()); this.rute.frustumCulled = false; this.rute.raycast = () => {}; this.gruppe.add(this.rute);
    }
    if (!this.rute) return; this.rute.visible = !!l; if (!l) return; this.griff.quaternion.copy(this.G.waffeR.quaternion); this.griff.updateWorldMatrix(true, false);
    P1.set(0, 1.65, -.05).applyMatrix4(this.griff.matrixWorld); const z = l.ding || this, r = l.phase === "wurf" ? min(1, max(0, l.t / (l.dauer || .9) - .5) * 2) : 1, zx = z.x ?? this.px - sin(this.w) * 4, zz = z.z ?? this.pz - cos(this.w) * 4, biss = l.phase === "biss" || l.phase === "drill" || l.zupft, zy = max(0, boden(zx, zz)) + .03 + .02 * sin(this.uhr * 2) - (biss ? .09 + .06 * sin(this.uhr * 17) : 0);
    this.schwimmer.position.set(P1.x + (zx - P1.x) * r, P1.y - .5 + (zy - P1.y + .5) * r + 1.2 * sin(r * PI), P1.z + (zz - P1.z) * r);
  }
  entferne() { this.gruppe.removeFromParent(); this.G?.gruppe.traverse((o) => { if (o.isSkinnedMesh) { o.skeleton.dispose(); o.material.dispose(); } }); this.gestell?.dispose(); this.umhang?.n.material.dispose(); this.fleck?.n.material.dispose(); this.sterne?.geometry.dispose(); this.rute?.geometry.dispose(); this.zeug?.geometry.dispose(); this.stoff?.dispose(); this.tier?.weg(); }
}
const NICHTS = {}, P1 = new T.Vector3();

// Kennungen aus stand.an in Bilder übersetzen
function kleidung(R) {
  const an = R.stand.an || NICHTS, o = {}; for (const p of ["waffe", "hut", "gewand", "schuhe", "umhang"]) { const d = DINGE[an[p]]; o[p] = d?.bild ? { ...d.bild, guete: d.guete || 0 } : null; }
  const u = o.umhang && R.sachen?.umhangBild?.(); if (u) Object.assign(o.umhang, u); o.waffe ||= { ...FESTLICH[R.held.art].waffe, guete: 0 }; return o;
}
/** Begleiter in der Mühle, wer ihn selbst führen will: p.zeige(dt, wesen, { kampf }) und p.gruppe in die Szene */
export function gefaehrte(id) { const p = new Puppe(id); p.trage(FESTLICH[id]); return p; }

export function baueHeld(szene, R) {
  const freunde = new Map(), lage = { kampf: false, angeln: null, arbeit: null, film: null, hoert: null }, lageF = { kampf: false }; let p = null, neu = true, r = R;
  const hol = () => { if (p?.id === r.held.art) return; p?.entferne(); p = new Puppe(r.held.art); szene.add(p.gruppe); neu = true; }; hol();
  const wessen = (w) => (w === r.held ? p : freunde.get(w));
  // Szenen und Gespräche: was die eigene Figur tut, steht in regie.js (selbst, sonst wie alle)
  let F = null; const TUT = { tanzt: "tanzen", staunt: "staunen", winkt: "winken", klatscht: "klatschen", lacht: "lachen", zeigt: "zeigen" }, film = { tut: null, t: 0, ort: null, kamera: null };
  bus.hoere("szenenbild", (d) => {
    F = schnitt(d); if (!F) return; film.t = 0; film.tut = TUT[F.regie.selbst || F.regie.alle] || null; film.kamera = F.kamera; F.rede = null; if (!F.wer) return;
    const o = F.regie.platz?.[F.wer], p = o ? null : (r.quests?.personen?.() || []).find((q) => q.id === F.wer && q.da !== false); F.rede = o ? { x: o[0], z: o[1] } : p ? { x: p.x, z: p.z } : null;
  });
  bus.hoere("zuhoeren", (d) => { lage.hoert = d.an ? { x: d.x, z: d.z } : null; });
  function imFilm(dt) {
    if (!F) return null; const h = r.held; film.t += dt; if (hypot(h.x - F.blick.x, h.z - F.blick.z) > 40) return null;
    const s = F.rede; film.ort = s && film.t > .9 && film.t < F.sek + .4 && hypot(s.x - h.x, s.z - h.z) < 25 ? s : film.tut === "tanzen" || hypot(h.x - F.blick.x, h.z - F.blick.z) < 1.5 ? F.kamera : F.blick; return film;
  }
  bus.hoere("anlegen", () => { neu = true; }); bus.hoere("treffer", ({ an, wert }) => { const q = wessen(an); if (q) q.treffer(klemme(.25 + (wert || 0) / (an.max || 100) * 3, .25, 1)); });
  bus.hoere("aufstieg", () => p.tu("jubeln", 2.4)); bus.hoere("quest", (d) => { if (d.was === "fertig") p.tu("jubeln", 1.7); }); bus.hoere("auferstanden", () => { p.setze(); p.lag = false; p.tu("aufstehen"); });
  // Gefährten kosten beim Bauen ein langes Bild je Figur. Sie entstehen darum, sobald die Instanz offen ist, einzeln und nicht erst am Tor. Nach dem Verlassen warten sie versteckt
  const warten = new Map(); let vorabUhr = 0;
  const vorabEiner = () => { if (r.instanz?.darf?.()) for (const id in HALT) if (id !== r.held.art && id !== r.stand?.held && !warten.has(id) && ![...freunde.keys()].some((w) => w.art === id)) { const q = gefaehrte(id); q.gruppe.visible = false; warten.set(id, q); szene.add(q.gruppe); return true; } return false; };
  return {
    get puppe() { return p; }, get bereit() { return p.bereit; }, async vorab(R2) { r = R2; while (vorabEiner()) await [...warten.values()].at(-1).bereit.catch(() => {}); }, tu: (art, dauer) => p.tu(art, dauer),
    update(dt, R2 = r) {
      r = R2; hol(); if (neu) { neu = false; p.trage(kleidung(r)); }
      lage.kampf = !!r.kampf?.imKampf; const a = r.berufe?.angeln; lage.angeln = a?.aktiv ? a.lage : null; const b = r.tut || r.arbeit; lage.arbeit = b ? (/hagebutte|lavendel|pigment|salat|knopf|schluessel/.test(b.ding?.art) ? "pfluecken" : "benutzen") : null;
      lage.film = imFilm(dt); p.zeige(dt, r.held, lage); p.fein(!F || hypot(F.kamera.x - r.held.x, F.kamera.z - r.held.z) < 7); lageF.kampf = lage.kampf; for (const q of freunde.values()) q.da = false;
      for (const w of r.kampf?.wesen || []) if (w.seite === "freund" && HALT[w.art]) { let q = freunde.get(w); if (!q) { q = warten.get(w.art); if (q) { warten.delete(w.art); q.gruppe.visible = true; q.setze(); q.lag = false; } else { q = gefaehrte(w.art); szene.add(q.gruppe); } freunde.set(w, q); } q.da = true; q.zeige(dt, w, lageF); }
      for (const [w, q] of freunde) if (!q.da) { freunde.delete(w); if (warten.has(w.art)) q.entferne(); else { q.gruppe.visible = false; warten.set(w.art, q); } }
      if ((vorabUhr += dt) > .8) { vorabUhr = 0; if (!lage.kampf) vorabEiner(); }
    },
  };
}
/** Für die Heldenauswahl: steht im Ursprung der eigenen Gruppe, Blick nach -z */
export function vorschau(id) {
  const p = new Puppe(id, { mitSchatten: false }); p.trage(FESTLICH[id]); let art = "stehen", t = 0;
  return { gruppe: p.gruppe, bereit: p.bereit, puppe: p, trage: (an) => p.trage(an), spiele(a) { art = a; t = 0; },
    update(dt) { if (!p.G) return; t += dt; if (art !== "stehen" && t > (DAUER[art] || 2)) { art = "stehen"; t = 0; } bewege(p.G, art, t, dt); p.w = 0; const m = p.umhang; m.w += (.06 - m.w) * min(1, dt * 4); m.uni.uWind.value.x = m.w + (art === "wirbel" || art === "bogen" ? .6 * sin(min(1, t) * PI) : 0); m.uni.uFuss.value = p.gruppe.getWorldPosition(P1).y; } };
}

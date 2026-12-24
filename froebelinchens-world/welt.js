// Fröbelinchens World – die Landschaft aus Farbenwind auf einer festen Karte: Himmel, Berge, Boden, Wasser, Gras, Blumen, Bäume, Vögel.
// Alles wächst an festen Orten der Karte. Gras, Blumen, Beiwerk und Bodennetz werden auf der CPU nach dem Blickfeld ausgesiebt,
// nur wenn sich die Kamera merklich bewegt hat. Licht: tiefe Sonne im Norden, Lichtflecken unter Laub, goldener Dunst in der Ferne.
import { T, U, GLSL } from "./kern.js";
import { ZWEI } from "./gebiet.js";
import * as W2 from "./welt2.js";
import { hoehe, kahl, gegend, hindernis, zufall, steg, WASSER, PLAETZE, WEGE, STEGE, schiebe } from "./karte.js";

const PI = Math.PI, G2 = W2.GL2, z2 = (a, b = "") => (ZWEI ? a : b);   // z2: Shaderstück nur in Überberg, sonst b
let samen = 7; // fester Zufall für die Formen, damit sie bei jedem Start gleich gut aussehen
const zf = () => { samen = (samen * 16807) % 2147483647; return samen / 2147483647; };

// ---------- Eigene Uniforms ----------
export const W = {
  uRausch: { value: null },
  uLjetzt: { value: new T.Vector4(1, 0, 0, 0) }, // zeitlich überblendet, für Himmel und Berge
  uUhr: { value: 0 }, uBlick: { value: 0 }, uBildH: { value: 1688 },
};

const VOR = GLSL + /* glsl */`
uniform sampler2D uRausch;uniform vec4 uLjetzt;uniform float uUhr,uBlick,uBildH;
// 1 = Pflanzen dürfen wachsen: nicht auf Wegen, nicht im Wasser, nicht am nassen Ufer
float wuchs(vec4 g){return (1.-smoothstep(.12,.5,g.a))*smoothstep(.25,.8,g.r);}
vec3 zeig(vec3 c,float m){return c;}                                               // Schnittstelle aus der Zeit der grauen Welt
float feder(float m){return 1.;}
float wind(vec2 p,float s){return sin(uUhr*1.5+p.x*.16+p.y*.22)+.45*sin(uUhr*3.3+p.x*.5+s*6.3)+.25*sin(uUhr*.6+p.y*.05);}
// Sonnenflecken unter Laub: 0 Schatten, 1 Licht
float lichtfleck(vec2 p){return smoothstep(.38,.60,texture2D(uRausch,p*.037+vec2(uUhr*.0011111,0.)).g*.62+texture2D(uRausch,p*.0117).r*.38);}
vec3 beleuchte(vec3 c,float f){return c*mix(mix(${z2("vec3(.64,.58,.74)", "vec3(.54,.60,.78)")},vec3(.50,.56,.86),uNacht),mix(vec3(1.10,1.02,.84),vec3(1.04,1.06,1.12),uNacht),f);}
// Heller Hof um die Figur, nachts wie von einer Laterne: sie hebt sich vom Boden ab
vec3 heldLicht(vec3 c,vec2 p){vec2 d=p-uSpieler.xz;float q=exp(-dot(d,d)*.075);return c*(1.+q*mix(.22,.42,uNacht))+uNacht*q*vec3(.30,.15,.03)*(1.-min(c,1.));}
${z2(G2.vor)}vec3 bodenBunt(vec2 p,vec3 N,vec4 L){
 vec4 gr=grund(p),a=texture2D(uRausch,p*.0085),b=texture2D(uRausch,p*.049+.37);
 float l=dot(N*vec3(1.,.42,1.),uSun)*1.9+.5+(a.r-.5)*.7+(b.g-.5)*.3;
 float reihe=${z2("1.", ".5+.5*cos(p.x*3.4907)")};                        // Lavendelreihen, alle 1,8 m
 l-=L.x*(1.-reihe)*.3;
 l+=L.z*.11*sin(p.y*1.5+p.x*.55+a.g*16.+b.r*3.);          // Dünenwellen
 vec3 c=mix(uDunkel,${z2("wiese(uHell,L,a.b)", "uHell")},clamp(l,0.,1.));
 c=mix(c,mix(uA2,uHell,.45),smoothstep(.52,.8,a.b)*(.3-.2*L.z));
 c=mix(c,mix(uA3,uHell,.4),smoothstep(.56,.85,a.g)*.16);
 c=mix(c,mix(vec3(.42,.66,.22),uA2,.18)*(.75+.4*clamp(l,0.,1.)),L.z*smoothstep(.9,1.9,gr.r+(b.g-.5)*1.2)*.62);
 float ufer=1.-smoothstep(.12,.95,gr.r+(b.r-.5)*.5);c=mix(c,vec3(1.,.86,.58),ufer*.85);
 c*=1.-vec3(.42,.34,.24)*(1.-smoothstep(-.1,.32,gr.r+(b.r-.5)*.12));
 return c;}
vec4 dunst(vec3 w){vec3 n=nebel(vec3(0.),w);return vec4(n,nebel(vec3(1.),w).r-n.r);} // c*a+rgb
`;
export const mat = (vert, frag, extra = {}, opt = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...W, ...extra }, vertexShader: VOR + vert, fragmentShader: VOR + frag, ...opt });
const PV = "gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);";

let RD = null; // Rauschdaten für die CPU
const rausch = (u, v, c) => RD[(((v * 256) & 255) * 256 + ((u * 256) & 255)) * 4 + c] / 255;
// ---------- Rauschtextur: R weich, G feiner, B großflächig, A Wolkenballen ----------
function rauschen() {
  const N = 256, d = new Uint8Array(N * N * 4), k = new Float32Array(N * N);
  const kanal = (c, basis, okt, saat) => {
    k.fill(0); let amp = 1;
    for (let o = 0, f = basis; o < okt; o++, f *= 2, amp *= .5) {
      const g = new Float32Array(f * f); samen = saat + o * 131; zf(); for (let i = 0; i < g.length; i++) g[i] = zf();
      for (let y = 0; y < N; y++) {
        const v = y / N * f, y0 = v | 0, y1 = (y0 + 1) % f; let t = v - y0; t = t * t * t * (t * (t * 6 - 15) + 10);
        for (let x = 0; x < N; x++) {
          const u = x / N * f, x0 = u | 0, x1 = (x0 + 1) % f; let s = u - x0; s = s * s * s * (s * (s * 6 - 15) + 10);
          k[y * N + x] += amp * ((g[y0 * f + x0] * (1 - s) + g[y0 * f + x1] * s) * (1 - t) + (g[y1 * f + x0] * (1 - s) + g[y1 * f + x1] * s) * t);
        }
      }
    }
    let a = 1e9, b = -1e9; for (const v of k) { a = Math.min(a, v); b = Math.max(b, v); }
    for (let i = 0; i < k.length; i++) d[i * 4 + c] = (k[i] - a) / (b - a) * 255;
  };
  kanal(0, 4, 5, 11); kanal(1, 6, 5, 977); kanal(2, 3, 3, 4711);
  k.fill(0); samen = 99;
  for (let i = 0; i < 260; i++) {
    const r = 8 + 30 * zf() ** 2.2, cx = zf() * N, cy = zf() * N, h = .45 + r / 70;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const q = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (q <= 0) continue;
      const j = (y & 255) * N + (x & 255); k[j] = Math.max(k[j], Math.sqrt(q) * h);
    }
  }
  for (let i = 0; i < k.length; i++) d[i * 4 + 3] = Math.min(1, k[i]) * 255;
  RD = d; const t = new T.DataTexture(d, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// ---------- Himmel und vier Bergketten in einem Netz ----------
function himmel() {
  const kugel = new T.SphereGeometry(1, 28, 18), S = 180, K = 4, pos = [...kugel.attributes.position.array], idx = [...kugel.index.array];
  for (let k = K - 1; k >= 0; k--) for (let i = 0; i <= S; i++) { // z = 2 unten, 3 oben: daran erkennt der Shader die Berge
    const b = pos.length / 3; pos.push(i - S / 2, k, 2, i - S / 2, k, 3); if (i < S) idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(/* glsl */`varying float vh,vk,vg,vu;varying vec3 vd;varying vec2 vo;
void main(){vh=vg=vu=0.;vk=-1.;vo=vec2(0.);if(position.y>-1.5&&position.z>1.5){float st=.0092,k=position.y;float a=uBlick+(position.x)*st;float q=a+cameraPosition.x*(.0011-.00022*k);float ph=cameraPosition.z*(.00016-.00003*k)+k*3.7;
 float f=1.+.18*k;
 float weich=.5+.26*sin(q*4.3*f+ph)+.2*sin(q*9.7*f-ph*1.4+k)+.07*sin(q*23.*f+ph*2.);
 float spitz=1.-abs(sin(q*5.1*f+ph))*.72+.0;spitz=spitz*.72+.24*(1.-abs(sin(q*12.7*f-ph)))+.05*(1.-abs(sin(q*31.*f+ph)));
 float insel=max(0.,sin(q*3.7*f+ph*1.2)*.7+sin(q*8.9+k*2.)*.42-.12);insel=smoothstep(0.,.55,insel)*(.62+.2*sin(q*17.+k)+.1*sin(q*39.));
 float hoch=${z2(G2.berge, "dot(uLjetzt,vec4(weich,weich*.6+spitz*.45,insel*.85,spitz*1.12))")};
 float az=uSun.x/-uSun.z;float frei=1.-.5*exp(-16.*(a-az)*(a-az));
 float lag=uLjetzt.z;float unten=mix(-.2+.045*k,-.004,lag);float gr=mix(-.105+.044*k,0.,lag)+mix(.075+.02*k,.03+.022*k,lag)*hoch*frei;
 float e=mix(unten,gr,(position.z-2.));vh=(position.z-2.);vk=k;vg=gr;vu=unten;vo=vec2(q,e);
 vd=vec3(sin(a),e,-cos(a));float r=300.+70.*k;vec4 c=projectionMatrix*viewMatrix*vec4(cameraPosition+vd*r,1.);gl_Position=c;}
 else{vd=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*300.,1.);gl_Position=p.xyww;gl_Position.z*=.99999;}}`, /* glsl */`
varying float vh,vk,vg,vu;varying vec3 vd;varying vec2 vo;uniform float uHimmelA;
vec4 wolke(vec2 p){return textureLod(uRausch,p,0.);}   // feste Stufe: in Zweigen und Schleifen sind Ableitungen nicht verlässlich
float streu(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 berg(){vec3 d=normalize(vd);float s=max(dot(d,uSun),0.);float f=vk/3.;
 vec3 bf=mix(mix(uDunkel,uOben,.35),mix(uOben,uHor,.6),.2+f*.68);
 vec3 n=mix(uNebel,uHor,.35);n=mix(n,uSonne,.5*pow(s,8.));
 float t=texture2D(uRausch,vo*vec2(2.2,7.)+vk*.3).r;
 bf+=(t-.5)*.13*(1.-f*.6);${z2(G2.gluehen)}
 vec3 c=mix(n,bf,smoothstep(vu*.75+vg*.25-.01,vg+.004,vo.y)*(.8-.42*f${z2("+.2*uLjetzt.x")}));
 float kante=smoothstep(vg-.006,vg,vo.y);c+=uSonne*kante${z2("*(1.-.6*uLjetzt.x)")}*(.1+.42*pow(s,6.))*(1.-.35*f);
 return c;}
void main(){if(vk>-.5){gl_FragColor=vec4(berg(),1.);return;}   // vk ist je Dreieck fest, die Ableitungen bleiben gültig
 vec3 d=normalize(vd);float el=d.y,s=max(dot(d,uSun),0.);
 vec3 c=himmelFarbe(d);
 float az=atan(d.x,-d.z)*.1591549;
 if(uNacht>.01){vec2 g=vec2(az*330.,asin(clamp(el,-1.,1.))*52.);vec2 z=floor(g);float h=streu(z);
  vec2 v=(vec2(streu(z+7.),streu(z+3.))-.5)*.7;float st=(1.-smoothstep(0.,.05+.13*fract(h*37.),length(fract(g)-.5-v)))*step(.62,h);
  st*=.65+.35*sin(uUhr*(1.+h*2.)+h*60.);c+=vec3(.85,.92,1.)*st*uNacht*smoothstep(.04,.25,el)*(.35+.65*fract(h*91.))*(1.-smoothstep(.96,.995,s));}
 vec3 licht=mix(mix(uSonne,vec3(1.),.4),uHor,.24),schatten=mix(uHor,uOben,.42);
 licht=mix(licht,mix(uHor,uSonne,.45),uNacht*.75);
 if(el>-.02){
  // hohe Schleier, perspektivisch zum Horizont gezogen
  vec2 p=d.xz/(el+.16);
  float a=wolke(p*vec2(.075,.034)+vec2(uUhr*.0016,0.)).r,b=wolke(p*vec2(.21,.08)+vec2(uUhr*.003,.4)).g;
  float f=a*.72+b*.36;float di=smoothstep(.5,.86,f)*smoothstep(.05,.24,el)*(1.-.45*uNacht);
  vec3 w=mix(schatten,licht,smoothstep(.45,.95,f+s*s*.25));w+=uSonne*pow(s,14.)*.3;
  c=mix(c,(w),di*.62);
  // zwei gemalte Wolkenbänke über dem Horizont
  for(int i=0;i<2;i++){float q=float(i);
   vec2 u=vec2(az*(11.-q*4.)+uUhr*(.0011+q*.0009)+q*.37,el*(2.9-.9*q)+q*.31);
   float g=wolke(vec2(az*(9.-q*4.)+q*.53+uUhr*.0008,.21+q*.4)).r-.3*smoothstep(.86,.995,s);
   float gr=.03+.13*q+(.17+.07*q)*smoothstep(.46,.9,g);float fuss=.02+.13*q;
   float ball=wolke(u).a,fein=wolke(u*2.7).a;
   float hh=(gr-el)*15.+ball*.95+fein*.34-.95;
   float dw=smoothstep(0.,.16,hh)*smoothstep(.44,.56,g)*smoothstep(fuss-.03,fuss+.035,el+.02*ball);
   float ob=clamp(ball*.95+fein*.45-.2+(el-fuss)/(gr-fuss+.03)*.6-.42,0.,1.);
   vec3 wf=mix(schatten,licht,ob);wf+=uSonne*(pow(s,10.)*.2+(1.-smoothstep(0.,.5,hh))*.22*(.3+s));
   c=mix(c,(wf),dw*(.86-.22*q)*(1.-.35*uNacht));}
 }
 // Sonne oder Mond mit Lichthof
 float sch=smoothstep(.99835,.99875,s);vec3 sf=mix(uSonne,vec3(1.),.82);
 if(uNacht>.01){vec3 r=normalize(cross(uSun,vec3(0.,1.,0.)));vec2 mp=vec2(dot(d,r),el-uSun.y)*9.;
  sf=mix(sf,mix(uSonne,uHor,.12)*(.84+.3*texture2D(uRausch,mp*.32+.2).r),uNacht);}
 c=mix(c,(mix(uSonne,uHor,.12+.5*uNacht)),.55*smoothstep(.955,.9985,s));
 c=mix(c,(sf),sch);
 // unter dem Horizont: Dunstmeer, in der Lagune Wasser mit Sonnenstraße
 if(el<.004){vec3 n=mix(uNebel,uSonne,.6*pow(s,8.));float t=clamp(-el*7.,0.,1.);
  float lag=uLjetzt.z;vec3 meer=mix(mix(uHor,uOben,.45),uOben*.92+uA2*.12,t);
  vec2 mp=d.xz/max(-el,.004);float gl=wolke(mp*vec2(.02,.006)+vec2(0.,uUhr*.01)).r+wolke(mp*vec2(.05,.013)-vec2(uUhr*.012,0.)).g;
  float str=exp(-pow(abs(d.x/-d.z-uSun.x/-uSun.z)*(7.-3.*t),2.));
  meer+=(gl-1.)*.16;meer=mix(meer,mix(uSonne,vec3(1.),.6),smoothstep(.92,1.2,gl+str*.35)*(.2+.8*str));
  c=mix(c,(mix(n,meer,lag)),(1.-smoothstep(-.003,.004,el)));}
 c+=(streu(gl_FragCoord.xy)-.5)*.008;
 gl_FragColor=vec4(c,uHimmelA);}`, {}, { side: T.DoubleSide })); // Alpha 0 = freier Himmel, daraus macht effekte.js die Lichtstrahlen
  m.frustumCulled = false; m.renderOrder = 20; return m;
}

// ---------- Blickfeld: siebt feste Rasterplätze und Netzzellen aus ----------
const FELD = { x: 0, y: 0, z: 0, rx: 0, rz: -1, qu: .3, tief: 5, e: new Float32Array(12) };
// Abstand zu den Ebenen rechts, links, unten; > -rand heißt sichtbar
function imFeld(x, y, z, rand) { const e = FELD.e; return e[0] * x + e[1] * y + e[2] * z + e[3] > -rand && e[4] * x + e[5] * y + e[6] * z + e[7] > -rand && e[8] * x + e[9] * y + e[10] * z + e[11] > -rand; }

// ---------- Boden mit Wegen ----------
const BODEN_F = /* glsl */`
varying vec3 w,n;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
// Kiesel: x Deckung, y Licht (Nordseite hell), z Schatten nach Süden, w Zufall
vec4 kiesel(vec2 p,float mass,float anteil,float px){vec2 q=p*mass,z=floor(q),a=h2(z);float k=h1(z+17.),r=.13+.21*k,da=1.-step(anteil,h1(z+5.));
 vec2 d=fract(q)-.5-(a-.5)*(.9-2.*r);d.x*=.7+.3*a.y;float e=length(d)/r,aa=max(px*mass/r,.06);
 return vec4((1.-smoothstep(1.-aa,1.+aa,e))*da,clamp(.5-d.y/r*.5,0.,1.),(1.-smoothstep(.6,1.6,length(d-vec2(0.,.4*r))/r))*da*(1.-smoothstep(.36,.5,max(abs(fract(q.x)-.5),abs(fract(q.y)-.5)))),k);}
${z2(G2.blatt)}void main(){vec3 N=normalize(n),r=w-cameraPosition;float t=length(r);vec3 V=-r/t;vec2 p=w.xz,fw=fwidth(p);float px=max(fw.x,fw.y);
 vec4 L=land(p),gr=grund(p),f=texture2D(uRausch,p*.31),fe=texture2D(uRausch,p*1.37+.3),gg=texture2D(uRausch,p*.049+.37),ad=texture2D(uRausch,p*.021);
 float nah=1.-smoothstep(8.,46.,t),scharf=1.-smoothstep(.05,.2,px),fl=lichtfleck(p);
 vec3 c=bodenBunt(p,N,L);
 c*=1.+(f.g-.5)*.5*nah;c=mix(c,mix(uDunkel*.8,uHell*.62,.45*L.x),.34*nah*(1.-L.z)*(1.-smoothstep(0.,.3,gr.a)));
 float dorf=1.-smoothstep(21.,25.,length(p-vec2(0.,98.))+(f.r-.5)*6.),mue=1.-smoothstep(36.,41.,length(p-vec2(${z2("0.", "72.")},-146.))+(f.r-.5)*5.);
 c*=1.+L.z*(1.-dorf)*scharf*.13*sin(p.y*6.2+p.x*1.2+gg.g*11.+f.r*2.5)*smoothstep(.1,.5,gr.r);              // Wellenrippen
 if(gr.a>.015){
  vec4 G=L*(1.-dorf)*(1.-mue);float k=gr.a+((f.g-.5)*.6+(fe.r-.5)*.3)*(1.-.65*smoothstep(.26,.45,gr.a)),weg=smoothstep(.22,.48,k);
  vec3 erde=${z2(G2.erde, "G.y*vec3(.86,.64,.38)+G.z*vec3(.88,.68,.42)+G.x*vec3(.86,.62,.60)+G.w*vec3(.13,.17,.36)+dorf*vec3(.42,.46,.24)+mue*vec3(.22,.18,.42)")};
  erde*=.72+.5*f.r+.3*(fe.g-.5)*scharf+.16*gg.r;
  if(dorf<.5&&mue<.5){
   vec4 a=kiesel(p,2.7,.36-.3*G.z,px),b=kiesel(p+3.7,6.3,.42-.3*G.z,px);
   vec3 st=mix(${z2("vec3(.84,.62,.52)", "vec3(.66,.60,.58)")},vec3(1.,.90,.74),a.w);st=mix(st,mix(${z2("vec3(.46,.44,.24),vec3(.88,.72,.46)", "vec3(.20,.26,.52),vec3(.32,.42,.66)")},a.w),G.w);
   erde*=1.-(.42*a.z+.25*b.z)*scharf;erde=mix(erde,st*(.55+.65*a.y),a.x*scharf);erde=mix(erde,st*(.6+.55*b.y),b.x*scharf*.9);
   vec4 m=kiesel(p+9.,1.9,${z2(".42", ".13")}*G.z,px);vec3 mf=${z2("scherbe(fract(m.w*5.3))*1.12", "m.w<.4?vec3(1.,.96,.90):m.w<.7?vec3(1.,.62,.55):vec3(.98,.80,.92)")};          // Muscheln
   erde*=1.-.4*m.z*step(.01,G.z);erde=mix(erde,mf*(.72+.4*m.y)*${z2("(.94+.5*smoothstep(.62,.95,m.y)*scharf)", "(.88+.12*sin(fract(p.x*1.9+m.w)*90.)*scharf)")},m.x);
  }
  // Saum: unter dem Grasrand liegt Schatten, auf den Höhen violett, im Wald moosig
  float saum=smoothstep(.02,.22,k)*(1.-smoothstep(.30,.60,k));vec3 sf=${z2(G2.saum, "G.x*vec3(.42,.20,.62)+(G.y+dorf)*vec3(.16,.34,.10)+G.z*vec3(.62,.50,.24)+G.w*vec3(.05,.24,.34)+mue*vec3(.16,.10,.36)")};
  c=mix(c,erde,weg);c=mix(c,sf,saum*.62);
  if(dorf>.01){ // Pflaster in Bögen um die Quelle, einzelne Steine lösen sich am Rand auf
   vec2 q=p-vec2(0.,98.);float R=length(q)+.05;q/=R;float rr=R+(f.b-.5)*.12,ri=floor(rr/.6),rm=(ri+.5)*.6,nn=floor(rm*9.2+.5),ve=h1(vec2(ri,3.))*nn,an=(atan(q.y,q.x)*.1591549+.5)*nn+ve,si=floor(an);
   vec2 hv=h2(vec2(ri,mod(si,nn))),d=vec2(fract(an)-.5,fract(rr/.6)-.5),b=vec2(.40+.06*hv.x,.38+.06*hv.y);
   float e=length(max(abs(d)-b+.24,0.))-.24,aa=max(px*1.2,.03),w0=((si+.5-ve)/nn-.5)*6.2831853;
   float da=smoothstep(.30,.40,grund(vec2(0.,98.)+rm*vec2(cos(w0),sin(w0))).a+(hv.y-.5)*.3)*dorf,ko=(1.-smoothstep(-aa,aa,e))*da;
   float ny=d.x*q.x+d.y*q.y,ku=smoothstep(0.,-.22,e+.0001);ku=1.-ku;
   vec3 st=mix(mix(vec3(.80,.62,.50),${z2("vec3(.92,.58,.46)", "vec3(.70,.66,.72)")},hv.x),vec3(1.,.84,.62),hv.y*hv.y)*(.84+.24*f.g);
   st*=.92+(ku*.85+.12)*(-ny)*1.1;c=mix(c,c*.5,(1.-smoothstep(-.02,.13,e))*da*.9);c=mix(c,st,ko);}
  if(mue>.01){ // gebrochene Platten, Moos in den Fugen
   vec2 q=p*.78+(f.rb-.5)*.16,z=floor(q),fr=fract(q),be=vec2(0.),id=vec2(0.);float d1=9.,d2=9.;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),o=g+.12+.76*h2(z+g)-fr;float d=dot(o,o);if(d<d1){d2=d1;d1=d;be=o;id=z+g;}else if(d<d2)d2=d;}
   float e=sqrt(d2)-sqrt(d1),aa=max(px,.02);vec2 hv=h2(id+31.);float ri=abs(dot(be,vec2(cos(hv.x*6.3),sin(hv.x*6.3)))+(f.g-.5)*.5);
   float ko=smoothstep(.05,.05+aa*2.,e)*smoothstep(.25,.45,k+.2*(hv.y-.5))*mue;vec3 st=mix(${z2("vec3(.72,.40,.38),vec3(.96,.70,.46)", "vec3(.27,.25,.50),vec3(.50,.40,.60)")},hv.y)*(.75+.5*f.r);
   st*=1.-.5*(1.-smoothstep(.012,.02+aa,ri))*step(.45,hv.x)*scharf;st*=1.+.35*(1.-smoothstep(.05,.2,e))*(be.y>0.?1.:-1.)*scharf;
   c=mix(c,mix(${z2("vec3(.36,.15,.24),vec3(.44,.40,.14)", "vec3(.10,.09,.28),vec3(.08,.34,.36)")},smoothstep(.4,.6,gg.g)),mue*weg*.8);c=mix(c,st,ko);}
 }
 float hang=1.-smoothstep(.66,.82,N.y);if(hang>.01){vec3 fe2=${z2(G2.hang, "mix(mix(vec3(.50,.40,.42),uDunkel,.55),uHell,.12+.35*gg.r)*(.92+.10*sin(w.y*1.1+gg.g*5.))")};c=mix(c,fe2,hang*.8);}   // geschichteter Fels am Steilhang
${z2(G2.streu)} c=beleuchte(c,fl);c=heldLicht(c,p);
 c+=uSonne*.2*pow(1.-max(dot(N,V),0.),4.)*fl;
 // wenige feine Leuchtadern im Nachtwald
 float ab=abs(ad.g-.5),wo=${z2("0.*")}smoothstep(.56,.72,ad.r)*L.w*(1.-mue)*(1.-smoothstep(26.,60.,t))*smoothstep(.8,.95,N.y);
 c+=uA1*wo*((1.-smoothstep(.0,.010,ab))*.55+(1.-smoothstep(0.,.05,ab))*.14)*(.8+.2*sin(uUhr*1.1+p.x*.4));
 // wo es funkelt: Goldstaub auf dem Boden
 float fu=funkelW(p)*scharf;if(fu>.01){vec2 z=floor(p*3.);float h=h1(z);c+=vec3(1.,.72,.3)*fu*step(.93,h)*(1.-smoothstep(.0,.16,length(fract(p*3.)-.5)))*(.5+.5*sin(uUhr*2.+h*400.));}
 gl_FragColor=vec4(nebel(c,w),1.);}`;
// Netz aus Rasterzellen, dessen Indexliste nur die sichtbaren Zellen enthält
function zellnetz(xs, zs, m, nass) {
  const b = xs.length, pos = new Float32Array(b * zs.length * 3), g = new T.BufferGeometry(), idx = new T.BufferAttribute(new Uint16Array((b - 1) * (zs.length - 1) * 6), 1);
  zs.forEach((z, j) => xs.forEach((x, i) => { pos[(j * b + i) * 3] = x; pos[(j * b + i) * 3 + 2] = z; }));
  idx.setUsage(T.DynamicDrawUsage); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(idx); const me = new T.Mesh(g, m); me.frustumCulled = false;
  me.userData.siebe = (ox, oz) => {
    let n = 0; const I = idx.array;
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < b - 1; i++) {
      const x = (xs[i] + xs[i + 1]) / 2 + ox, z = (zs[j] + zs[j + 1]) / 2 + oz, gr = Math.max(Math.abs(xs[i + 1] - xs[i]), Math.abs(zs[j + 1] - zs[j]));
      if (nass && !nass(x, z, gr) || !imFeld(x, nass ? 0 : hoehe(x, z), z, gr * 1.25 + 1.2)) continue;
      const a = j * b + i; I[n++] = a; I[n++] = a + b; I[n++] = a + 1; I[n++] = a + 1; I[n++] = a + b; I[n++] = a + b + 1;
    }
    idx.clearUpdateRanges(); idx.addUpdateRange(0, n); idx.needsUpdate = true; g.setDrawRange(0, n); me.visible = n > 0;
  };
  return me;
}
function boden() {
  const reihe = (g) => { const o = [0]; let w = 0; for (const [bis, s] of g) while (w < bis) { w += s; o.push(w); } return o; };
  const X = reihe([[21, 1.5], [45, 3], [90, 6], [150, 12]]), xs = [...X.slice(1).reverse().map((v) => -v), ...X], zs = [...reihe([[60, 1.5], [90, 3], [138, 6], [234, 12]]).map((v) => 12 - v)].reverse();
  const m = zellnetz(xs, zs, mat(`uniform vec2 uRast;varying vec3 w,n;void main(){w=position;w.xz+=uRast;vec4 g=grund(w.xz);w.y=g.r;n=vec3(g.g,sqrt(max(1.-dot(g.gb,g.gb),0.)),g.b);${PV}}`, BODEN_F, { uRast: { value: new T.Vector2() } }));
  m.renderOrder = 5; return m;
}

// ---------- Streuer: feste, leicht verwackelte Plätze; im Puffer steht nur, was man sieht ----------
function streuer(m, { zelle, von, bis, max, rand = .6, saat = 1, platz }) {
  const ort = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); ort.setUsage(T.DynamicDrawUsage); m.geometry.setAttribute("ort", ort); m.geometry.instanceCount = 0;
  m.frustumCulled = false; const aus = { x: 0, z: 0 };
  m.userData.siebe = (dichte) => {
    const F = FELD, A = ort.array, ax = F.x + F.rx * von, az = F.z + F.rz * von, bx = F.x + F.rx * bis, bz = F.z + F.rz * bis, h = F.qu * (bis + F.tief) + 1.5, v = F.qu * (von + F.tief) + 1.5, qx = Math.abs(F.rz), qz = Math.abs(F.rx); let n = 0;
    const i0 = Math.floor(Math.min(ax - v * qx, bx - h * qx) / zelle), i1 = Math.ceil(Math.max(ax + v * qx, bx + h * qx) / zelle), j0 = Math.floor(Math.min(az - v * qz, bz - h * qz) / zelle), j1 = Math.ceil(Math.max(az + v * qz, bz + h * qz) / zelle), v2 = Math.max(0, von - .6) ** 2, b2 = (bis + .6) ** 2;
    for (let j = j1; j >= j0; j--) for (let i = i0; i <= i1; i++) {
      let q = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ saat; q = Math.imul(q ^ (q >>> 13), 1274126177); q ^= q >>> 16; const a = (q & 1023) / 1024, b = (q >>> 10 & 1023) / 1024, c = (q >>> 20 & 1023) / 1024; q = Math.imul(q ^ (q >>> 15), 1911520717); const d = (q >>> 8 & 4095) / 4096;
      if ((q >>> 20 & 255) / 256 >= dichte) continue;
      aus.x = (i + .04 + .92 * a) * zelle; aus.z = (j + .04 + .92 * b) * zelle; const ex = aus.x - F.x, ez = aus.z - F.z, e2 = ex * ex + ez * ez; if (e2 < v2 || e2 > b2) continue;
      const y = hoehe(aus.x, aus.z); if (y < .28 || !imFeld(aus.x, y, aus.z, rand + .02 * Math.sqrt(e2)) || kahl(aus.x, aus.z) > .6) continue;
      if (platz && !platz(aus, c, d)) continue; if (n >= max) { j = j0 - 1; break; }
      const o = n++ * 4; A[o] = aus.x; A[o + 1] = aus.z; A[o + 2] = c; A[o + 3] = d;
    }
    ort.clearUpdateRanges(); ort.addUpdateRange(0, n * 4); ort.needsUpdate = true; m.geometry.instanceCount = n; m.visible = n > 0;
  };
  return m;
}
const zone = (x, z, k) => { const t = U.uZonen.value.image, i = Math.min(127, Math.max(0, (x + 200) / 400 * 128 | 0)), j = Math.min(127, Math.max(0, (z + 200) / 400 * 128 | 0)); return t.data[(j * 128 + i) * 4 + k] / 255; };
const funkel = (x, z) => { const t = U.uMaske.value?.image; if (!t) return 0; const n = t.width, i = Math.min(n - 1, Math.max(0, (x + 200) / 400 * n | 0)), j = Math.min(n - 1, Math.max(0, (z + 200) / 400 * n | 0)); return t.data[j * n + i] / 255; };

// ---------- Gras: Büschel aus gebogenen Halmen ----------
function gras(halme, stufen, streuung, gross, breite, feld) {
  const g = new T.InstancedBufferGeometry(), pos = [], halm = [], idx = [];
  for (let h = 0; h < halme; h++) {
    const w = h * 2.4 + zf(), r = Math.sqrt((h + .3) / halme), b = pos.length / 3;
    const hh = [Math.cos(w) * r, Math.sin(w) * r, w + zf() * .6 - .3, (1.05 - .5 * r) * (.7 + .3 * zf())];
    for (let s = 0; s < stufen; s++) { const t = s / stufen; pos.push(-1, t, zf(), 1, t, zf()); halm.push(...hh, ...hh); if (s) idx.push(b + s * 2 - 2, b + s * 2 - 1, b + s * 2, b + s * 2, b + s * 2 - 1, b + s * 2 + 1); }
    pos.push(0, 1, 0); halm.push(...hh); idx.push(b + stufen * 2 - 2, b + stufen * 2 - 1, b + stufen * 2);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("halm", new T.Float32BufferAttribute(halm, 4)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 halm,ort;uniform vec4 uBand;uniform float uStreu,uGross,uBreite;
varying vec3 vf;
void main(){vec2 p=ort.xy+halm.xy*uStreu;vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz),dq=length(ort.xy-cameraPosition.xz);
 float rand=smoothstep(uBand.x,uBand.y,dq)*(1.-smoothstep(uBand.z,uBand.w,dq));
 float t=position.y;vec4 L=land(p),a=texture2D(uRausch,p*.02),gr=grund(p);
 float g=(.24+.46*halm.w)*(.5+a.r)*rand*uGross;
 g*=1.-L.z*((1.-smoothstep(.38,.62,a.g))*.6+.1);g*=1.-.2*L.x;g*=wuchs(gr)*smoothstep(.70,.84,1.-dot(gr.gb,gr.gb)*.5);
 vec3 N=vec3(gr.g,sqrt(max(1.-dot(gr.gb,gr.gb),0.)),gr.b);
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.7,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-gr.r));
 g*=1.-.55*na;
 vec2 dir=vec2(cos(halm.z+ort.w*6.28),sin(halm.z+ort.w*6.28));float bg=wind(p,ort.z);
 float kw=a.b*5.+a.g*2.5;vec2 bieg=dir*(.62-.3*halm.w)+vec2(cos(kw),sin(kw))*.42+vec2(.34,.12)*(bg*.6+.2)+normalize(ab+.001)*na*1.6;
 vec2 sv=normalize(vec2(-r.z,r.x)+dir*.55*dist*.4);
 float br=max(.012+.011*halm.w,dist*uBreite)*(.62+1.7*t-2.2*t*t)*step(.02,g);
 vec3 w=vec3(p.x,gr.r,p.y);w.xz+=sv*position.x*br+bieg*t*t*g;w.y+=t*g*(1.-.3*t*length(bieg))-.02;
 vec3 bod=bodenBunt(p,N,L);float nahF=(1.-smoothstep(8.,46.,dist))*(1.-L.z),fl=lichtfleck(p);
 vec3 sp=mix(${z2("wiese(uHell,L,a.b)", "uHell")},uSonne,.04+.22*halm.w*fl)*(.92+.2*ort.z);sp=mix(sp,mix(vec3(.46,.70,.20),uHell,.45*ort.z),L.z);${z2(G2.halm, `sp=mix(sp,mix(uHell,uA2,.42),L.x*smoothstep(.45,.8,a.b)*.8);
 sp=mix(sp,mix(uHell,uA1,.28),L.w*(.2+.6*halm.w));`)}
 vec3 c=mix(mix(bod,uDunkel*.72,.55*nahF),sp,min(1.,t*(.7+.35*t))*(uBreite>.0018?.7:1.));
 c=beleuchte(c,fl);
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),6.);c+=mix(uSonne,uHell,.35)*geg*t*(.18+.5*fl);
 c+=uSonne*max(bg-.7,0.)*t*.12*fl;c+=${z2("0.*")}uA1*L.w*t*t*t*.2;c=heldLicht(c,p);
 vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`,
    { uBand: { value: new T.Vector4(...feld.band) }, uStreu: { value: streuung }, uGross: { value: gross }, uBreite: { value: breite } }, { side: T.DoubleSide }));
  m.renderOrder = 2; return streuer(m, { von: feld.band[0], bis: feld.band[3], rand: streuung + .5, ...feld });
}

// ---------- Blumen mit runden Blütenblättern, dazu Rispen (Lavendel, Lupinen, Leuchthalme) ----------
const BLUME_KOPF = /* glsl */`attribute vec4 teil,ort;varying vec3 vf;`, BLUME_BIS = 34;
function blumen() {
  const g = new T.InstancedBufferGeometry(), pos = [], teil = [], idx = [];
  const P = (x, y, z, art, hell, t = 0, s = 0) => { pos.push(x, y, z); teil.push(art, hell, t, s); return pos.length / 3 - 1; };
  // teil.x: 0 Stiel, 1 Blütenblatt, 2 Mitte, 3 Laubblatt
  const B = 5;
  for (let b = 0; b < B; b++) {
    const w = b / B * 2 * PI, c = Math.cos(w), s = Math.sin(w), hoch = b % 2 ? .05 : 0;
    const q = [[.12, 0, .02], [.5, -.37, .15], [1, -.27, .18], [1, .27, .18], [.5, .37, .15]].map(([r, v, h], i) => P(c * r - s * v, h + hoch, s * r + c * v, 1, i ? .72 + r * .3 : .5));
    const m = P(c * .62, .09 + hoch, s * .62, 1, .86);
    for (let i = 0; i < 5; i++) idx.push(m, q[i], q[(i + 1) % 5]);
  }
  const top = P(0, .22, 0, 2, 1.15), ring = []; for (let i = 0; i < 5; i++) ring.push(P(Math.cos(i * PI * .4) * .24, .1, Math.sin(i * PI * .4) * .24, 2, .8));
  for (let i = 0; i < 5; i++) idx.push(top, ring[i], ring[(i + 1) % 5]);
  const st = [P(-1, 0, 0, 0, .5, 0), P(1, 0, 0, 0, .5, 0), P(-1, 0, 0, 0, .9, 1), P(1, 0, 0, 0, .9, 1)]; idx.push(st[0], st[1], st[2], st[2], st[1], st[3]);
  for (const s of [-1, 1]) { const a = P(0, 0, 0, 3, .55, .12, s), b = P(.5, .11, 0, 3, .9, .3, s), c = P(.5, -.11, 0, 3, .7, .3, s), d = P(1, 0, 0, 3, 1, .34, s); idx.push(a, b, c, b, d, c); }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("teil", new T.Float32BufferAttribute(teil, 4)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(BLUME_KOPF + /* glsl */`
void main(){vec2 p=ort.xy;vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz);
 vec4 L=land(p),a=texture2D(uRausch,p*.017),gr=grund(p);
 float g=wuchs(gr)*(1.-smoothstep(${BLUME_BIS - 7}.,${BLUME_BIS}.,dist))*mix(1.,smoothstep(.1,.8,funkelW(p)),step(.62,ort.z));   // ein Teil blüht erst auf, wo es funkelt
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.5,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-gr.r));
 float z=fract(ort.z*7.31),h=(.34+.42*ort.w)*g*(1.-.5*na),k=(.085+.075*z*z)*g*(1.+dist*.03);
 float bg=wind(p,z);vec2 bi=(vec2(cos(z*40.),sin(z*40.))*.25+vec2(.3,.1)*bg*.6)*h+normalize(ab+.001)*na*.4;
 vec3 fuss=vec3(p.x,gr.r,p.y),w;float t=teil.z;vec2 sv=normalize(vec2(-r.z,r.x));
 vec3 zu=normalize(vec3(-r.x,0.,-r.z));
 vec3 oben=normalize(vec3(bi.x*1.2,.8,bi.y*1.2)+zu*.75+vec3(sin(ort.w*50.),0.,cos(ort.w*50.))*.3);
 vec3 sx=normalize(cross(oben,vec3(.13,.2,1.))),sz=cross(sx,oben);float dr=z*20.,cd=cos(dr),sd=sin(dr);
 vec3 kopf=fuss+vec3(bi.x,h,bi.y);
 if(teil.x<.5){w=fuss+vec3(bi.x*t*t,h*t,bi.y*t*t);w.xz+=sv*position.x*max(.011,dist*.0009)*step(.01,g);}
 else if(teil.x>2.5){w=fuss+vec3(bi.x*t*t,h*t,bi.y*t*t);w.xz+=(sv*teil.w*position.x+zu.xz*.2*position.x)*h*.55;w.y+=position.y*h*.8+position.x*h*.16;}
 else{vec3 o=position;o.xz=mat2(cd,sd,-sd,cd)*o.xz;w=kopf+(sx*o.x+oben*o.y+sz*o.z)*k;}
 float wahl=fract(z*.5+a.b*2.6+a.r);
 vec3 bl=wahl<.2?uA1:wahl<.38?uA2:wahl<.52?uA3:wahl<.64?vec3(.96,.22,.16):wahl<.76?vec3(.25,.45,.98):wahl<.88?vec3(.98,.46,.12):vec3(1.,.97,.90);bl=mix(bl,mix(bl,uA1,.6),L.w*.5);
 vec3 mi=wahl<.38||wahl>.88?mix(uA2,uSonne,.25):mix(uSonne,uA1,.12);
 vec3 gn=mix(uDunkel,uHell,.65);gn=mix(gn,vec3(.36,.58,.2),L.z);
 vec3 c=teil.x<.5||teil.x>2.5?gn*teil.y:teil.x>1.5?mi*teil.y:mix(bl*bl,bl,teil.y)*(.84+.22*teil.y);
 c=mix(beleuchte(c,lichtfleck(p)),c,.45);
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),5.);c+=(teil.x>.5?mix(bl,uSonne,.45):uSonne*.5)*geg*.36;
 if(teil.x>.5&&teil.x<2.5)c+=bl*L.w*.1;
 c*=1.-.22*L.w;vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.renderOrder = 1;
  return streuer(m, { zelle: 1.2, von: 2.4, bis: BLUME_BIS, max: 2200, saat: 77, rand: .8, platz: (o, c, d) => { // in Nestern, am Wegrand immer
    const a = rausch(o.x * .017, o.z * .017, 1), k = kahl(o.x, o.z), L = zone(o.x, o.z, 2); if (k > .3 || L > .5 && d > .5) return false;
    if (c > .62 && funkel(o.x, o.z) < .06) return false; return a > .47 || k > .015 || (c * 53) % 1 > .72; } });
}
function rispen() {
  const g = new T.InstancedBufferGeometry(), pos = [], teil = [], idx = [];
  // Stiel und fünf Quirle, jeder ein nach oben offener Kelch mit heller Mitte
  const P = (x, h, hell) => { pos.push(x, h, 0); teil.push(h, hell, 0, 0); return pos.length / 3 - 1; };
  { const a = P(-.05, 0, 1), b = P(.05, 0, 1), c = P(-.04, .39, 1), d = P(.04, .39, 1); idx.push(a, b, c, c, b, d); }
  for (let i = 4; i >= 0; i--) {
    const y = .43 + i * .115, b = [.3, .4, .38, .3, .19][i], h = .17 - i * .012;
    const m = P(0, y + h * .5, 1.16), u = P(0, y - .02, .6), l = P(-b, y + h * .62, .8), r = P(b, y + h * .66, .98), li = P(-b * .42, y + h * 1.12, 1.02), re = P(b * .42, y + h * 1.12, 1.12);
    idx.push(m, u, r, m, re, li, m, r, re, m, li, l, m, l, u);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("teil", new T.Float32BufferAttribute(teil, 4)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(BLUME_KOPF + /* glsl */`
void main(){vec2 p=ort.xy;vec4 L=land(p),gr=grund(p);
 vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz),z=fract(ort.z*7.31);
 float g=wuchs(gr)*(1.-smoothstep(${BLUME_BIS - 8}.,${BLUME_BIS}.,dist));
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.5,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-gr.r));
 float h=(.55+.35*z+.15*L.x+.35*L.y+.75*L.z+.45*L.w)*g*(1.-.5*na),t=teil.x;
 float bg=wind(p,z);vec2 bi=(vec2(cos(z*40.),sin(z*40.))*.28+vec2(.3,.1)*bg*.6)*h+normalize(ab+.001)*na*.4;${z2("if(L.x>.5)t=t<.4?t*1.9:.72+(t-.43)*.36;")}
 vec3 w=vec3(p.x,gr.r,p.y);vec2 sv=normalize(vec2(-r.z,r.x));
 w.xz+=bi*t*t+sv*${z2("(L.x>.5&&teil.x>.4?sign(position.x)*step(.06,abs(position.x))*sqrt(max(0.,1.-pow(abs(teil.x-.745)/.36,2.)))*.44:position.x)", "position.x")}*(.13+.05*L.x+dist*.0042)*g;w.y+=t*h;
 vec3 bl=mix(uDunkel,uHell,.36+.5*t)+vec3(.05,-.05,.12);bl=mix(bl,mix(uA2,uHell,.35),smoothstep(.7,1.,t)*.35*step(.5,ort.w));
 vec3 lu=ort.w<.3?uA3:ort.w<.55?uA1:ort.w<.8?vec3(.28,.42,.96):vec3(1.,.55,.15);
 bl=bl*L.x+lu*L.y*(.85+.3*t)+mix(uHell,vec3(1.),.4)*L.z+mix(uA1,uA2,step(.8,ort.w))*(.6+.6*t)*L.w;
 vec3 c=t<.4?mix(uDunkel,uHell,.4)*.9:bl*teil.y;c=mix(beleuchte(c,lichtfleck(p)),c,.35);${z2(G2.wolle)}
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),6.);c+=mix(uSonne,uHell,.3)*geg*t*.4;
 c=heldLicht(c,p);vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.renderOrder = 1;
  return streuer(m, { zelle: 1, von: 2.8, bis: BLUME_BIS, max: 2600, saat: 191, rand: .8, platz: (o, c, d) => {
    const lx = zone(o.x, o.z, 0); if (kahl(o.x, o.z) > .3) return false;
    if (ZWEI && lx > .5) return rausch(o.x * .021, o.z * .021, 0) > .44 ? d > .3 : d > .88;                                // Wollgras in Flecken
    if (lx > .5) { o.x = Math.floor(o.x / 1.8 + .5) * 1.8 + (c - .5) * .6; return kahl(o.x, o.z) < .3; }                   // Lavendel in Reihen
    if (zone(o.x, o.z, 2) > .5) return d > .9; if (zone(o.x, o.z, 3) > .5) return d > .82; return (c * 37) % 1 > .8 && rausch(o.x * .013 + .2, o.z * .013 + .2, 0) > .47; } });
}

// ---------- Formen für Bäume ----------
// daten: x Art des Teils (0 Stamm, 1 Krone, 2 Blatt/Akzent, 3 Leuchtendes), y Verschattung, z Wind, w Aufblühen; mit = Mittelpunkt fürs Aufblühen
class Form {
  constructor() { this.p = []; this.n = []; this.d = []; this.m = []; this.i = []; }
  v(p, n, d, m) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.d.push(d[0], d[1], d[2], d[3]); this.m.push(m[0], m[1], m[2]); return this.p.length / 3 - 1; }
  // Rohr entlang einer weichen Kurve
  rohr(punkte, r0, r1, seiten, teile, art = 0, ao = [.75, 1], fuss = 0) {
    const k = new T.CatmullRomCurve3(punkte.map((q) => new T.Vector3(...q))), basis = this.p.length / 3, P = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3();
    for (let i = 0; i <= teile; i++) {
      const u = i / teile; k.getPoint(u, P); k.getTangent(u, t); a.set(1, 0, .01).addScaledVector(t, -t.x).normalize(); b.crossVectors(t, a).normalize();
      const r = r0 + (r1 - r0) * u + fuss * Math.exp(-u * teile * 1.1);
      for (let j = 0; j < seiten; j++) { const w = j / seiten * 2 * PI, c = Math.cos(w), s = Math.sin(w), n = [a.x * c + b.x * s, a.y * c + b.y * s, a.z * c + b.z * s]; this.v([P.x + n[0] * r, P.y + n[1] * r, P.z + n[2] * r], n, [art, ao[0] + (ao[1] - ao[0]) * u, P.y * .03, 0], [0, 0, 0]); }
      if (i) for (let j = 0; j < seiten; j++) { const q = basis + (i - 1) * seiten, x = q + j, y = q + (j + 1) % seiten; this.i.push(x, x + seiten, y, y, x + seiten, y + seiten); }
    }
    return this;
  }
  // Krone aus mehreren Ballen: eine geschlossene, weich verschmolzene Haut
  krone(baelle, fein, { art = 1, streck = 1, blaetter = 0, blattGr = .5, wind = 1 } = {}) {
    let sx = 0, sy = 0, sz = 0, sr = 0, R = 0;
    for (const [x, y, z, r] of baelle) { const g = r ** 3; sx += x * g; sy += y * g; sz += z * g; sr += g; }
    const c = [sx / sr, sy / sr, sz / sr];
    for (const [x, y, z, r] of baelle) R = Math.max(R, Math.hypot(x - c[0], y - c[1], z - c[2]) + r);
    const feld = (x, y, z, g) => {
      let f = 0; if (g) g[0] = g[1] = g[2] = 0;
      for (const q of baelle) { const dx = x - q[0], dy = y - q[1], dz = z - q[2], d2 = dx * dx + dy * dy + dz * dz + 1e-6, v = q[3] * q[3] / d2, e = v * v * v; f += e; if (g) { const h = 6 * e / d2; g[0] += dx * h; g[1] += dy * h; g[2] += dz * h; } }
      return f;
    };
    const roh = new T.IcosahedronGeometry(1, fein).attributes.position, karte = new Map(), basis = this.p.length / 3, G = [0, 0, 0], erste = basis;
    for (let i = 0; i < roh.count; i++) {
      const x = roh.getX(i), y = roh.getY(i), z = roh.getZ(i), key = Math.round(x * 4e3) + "," + Math.round(y * 4e3) + "," + Math.round(z * 4e3);
      let id = karte.get(key);
      if (id === undefined) {
        const l = Math.hypot(x, y * streck, z), d = [x / l, y * streck / l, z / l]; let t = R * 1.35; const st = R * .03;
        while (t > .05 * R && feld(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t) < 1) t -= st;
        let a = t, b = t + st; for (let k = 0; k < 8; k++) { const h = (a + b) / 2; feld(c[0] + d[0] * h, c[1] + d[1] * h, c[2] + d[2] * h) < 1 ? b = h : a = h; }
        const p = [c[0] + d[0] * a, c[1] + d[1] * a, c[2] + d[2] * a]; feld(...p, G); const gl = Math.hypot(...G) || 1, n = [G[0] / gl, G[1] / gl, G[2] / gl], q = R * .16;
        const eng = feld(p[0] + n[0] * q, p[1] + n[1] * q, p[2] + n[2] * q), ao = Math.min(1, Math.max(.0, 1.28 - eng * 1.25));
        id = this.v(p, n, [art, ao, wind, 1], c); karte.set(key, id);
      }
      this.i.push(id);
    }
    const zahl = this.p.length / 3 - erste;
    for (let b = 0; b < blaetter; b++) { // Blättchen am Rand lockern den Umriss auf
      const q = erste + Math.floor(zf() * zahl), P = this.p.slice(q * 3, q * 3 + 3), N = this.n.slice(q * 3, q * 3 + 3), ao = this.d[q * 4 + 1];
      const r = [zf() - .5, zf() - .5, zf() - .5], dt = r[0] * N[0] + r[1] * N[1] + r[2] * N[2]; let t = r.map((v, k) => v - N[k] * dt); const tl = Math.hypot(...t) || 1; t = t.map((v) => v / tl);
      const s = [N[1] * t[2] - N[2] * t[1], N[2] * t[0] - N[0] * t[2], N[0] * t[1] - N[1] * t[0]], g = blattGr * (.6 + .8 * zf()), hin = .25 + zf() * .7;
      const pt = (u, v, h) => this.v([0, 1, 2].map((k) => P[k] + (t[k] * u + s[k] * v + N[k] * h) * g), N, [2, Math.min(1, ao + .25), wind * 1.3, 1], c);
      const A = pt(0, 0, -.05), B = pt(.5, .3, hin * .5), C = pt(.5, -.3, hin * .5), D = pt(1, 0, hin * .8); this.i.push(A, B, C, B, D, C);
    }
    return this;
  }
  // Drehkörper aus [radius, höhe]-Punkten
  dreh(prof, seiten, ort, art, ao = 1, bl = 0, achse = null, wind = .4, mit = ort) {
    const basis = this.p.length / 3, A = achse ? new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...achse).normalize()) : null, V = new T.Vector3();
    prof.forEach(([r, h, a2], i) => {
      const [ra, ha] = prof[Math.max(0, i - 1)], [rb, hb] = prof[Math.min(prof.length - 1, i + 1)], l = Math.hypot(hb - ha, rb - ra) || 1, nr = (hb - ha) / l, nh = -(rb - ra) / l;
      for (let j = 0; j < seiten; j++) {
        const w = j / seiten * 2 * PI, c = Math.cos(w), s = Math.sin(w); V.set(c * r, h, s * r); if (A) V.applyQuaternion(A); const p = [V.x + ort[0], V.y + ort[1], V.z + ort[2]];
        V.set(c * nr, nh, s * nr); if (A) V.applyQuaternion(A); this.v(p, [V.x, V.y, V.z], [a2 ?? art, ao, wind, bl], mit);
      }
      if (i) for (let j = 0; j < seiten; j++) { const q = basis + (i - 1) * seiten, x = q + j, y = q + (j + 1) % seiten; this.i.push(x, x + seiten, y, y, x + seiten, y + seiten); }
    });
    return this;
  }
  // Palmwedel: gebogene Rippe mit Fiederblättchen
  wedel(ort, w, lang, hoch, n) {
    const c = Math.cos(w), s = Math.sin(w), P = (t) => [ort[0] + c * lang * (t - .12 * t * t), ort[1] + hoch * t * 1.9 - lang * .78 * t * t, ort[2] + s * lang * (t - .12 * t * t)];
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
      const t = .1 + .9 * i / n, a = P(t), b = P(Math.min(1.05, t + 1.25 / n)), l = lang * .33 * Math.sin(PI * (.16 + .8 * t)) + .08, v = P(Math.min(1.1, t + .2));
      const sp = [v[0] - s * q * l, v[1] - l * .42, v[2] + c * q * l], mi = [(a[0] + b[0]) / 2 * .4 + sp[0] * .6, (a[1] + b[1]) / 2 * .4 + sp[1] * .6 + l * .16, (a[2] + b[2]) / 2 * .4 + sp[2] * .6];
      const N = [-s * q * .35, .93, c * q * .35], ao = .62 + .38 * t, A = this.v(a, N, [2, ao * .8, t * 1.6, 1], ort), B = this.v(b, N, [2, ao, t * 1.6, 1], ort), M = this.v(mi, N, [2, ao, t * 2, 1], ort), S = this.v(sp, N, [2, 1, t * 2.4, 1], ort);
      this.i.push(A, B, M, M, B, S);
    }
    return this;
  }
  fertig() {
    const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute("daten", new T.Float32BufferAttribute(this.d, 4)); g.setAttribute("mit", new T.Float32BufferAttribute(this.m, 3)); g.setIndex(this.i); return g;
  }
}
const kranz = (n, y, R, r, dy = .3, w0 = 0) => Array.from({ length: n }, (_, i) => { const w = w0 + i / n * 2 * PI; return [Math.cos(w) * R, y + (zf() - .5) * dy * 2, Math.sin(w) * R, r * (.85 + .3 * zf())]; });

// Baumarten in echter Größe (Meter). nah = viele Dreiecke, sonst schlank.
const ARTEN = [
  { r: 3.6, h: 11, mitte: 7, bau: (n) => { // runder Laubbaum
    const f = new Form().rohr([[0, -.6, 0], [.15, 2, 0], [0, 5, .1], [0, 7, 0]], .42, .25, n ? 8 : 5, n ? 5 : 2, 0, [.6, .8], .35);
    if (n) f.rohr([[.05, 3.4, 0], [1, 4.8, .3], [1.8, 6, .5]], .18, .1, 5, 3).rohr([[.05, 3.8, 0], [-.9, 5, -.2], [-1.7, 6, -.4]], .16, .1, 5, 3);
    return f.krone([[0, 7.8, 0, 2.5], ...kranz(5, 6.7, 2.05, 1.5), ...kranz(4, 8.7, 1.45, 1.35, .3, .5), [.2, 9.9, 0, 1.15]], n ? 7 : 3, { blaetter: n ? 90 : 0, blattGr: .55 }); } },
  ZWEI ? { r: 2.3, h: 9.4, mitte: 5, bau: (n) => W2.kiefer(Form, n) } : { r: 1.4, h: 13, mitte: 6.5, bau: (n) => new Form().rohr([[0, -.5, 0], [0, .8, 0], [0, 2, 0]], .28, .22, n ? 7 : 4, 2, 0, [.6, .7], .15) // Zypresse
    .krone([[0, 1.35, 0, .75], [0, 2.2, 0, .95], [.1, 3.8, .1, 1.2], [-.1, 5.5, 0, 1.22], [.1, 7.2, -.05, 1.08], [0, 8.8, .05, .85], [.04, 10.2, 0, .62], [0, 11.4, 0, .4], [0, 12.3, 0, .22], [.5, 4.6, .4, .8], [-.55, 3.1, -.3, .75], [.4, 6.4, -.4, .7]], n ? 6 : 3, { streck: 3.6, blaetter: n ? 70 : 0, blattGr: .42, wind: .7 }) },
  { r: 4.2, h: 9, mitte: 6, bau: (n) => { // Blütenbaum, schirmförmig
    const f = new Form().rohr([[0, -.6, 0], [.35, 1.4, .1], [-.1, 3, 0], [.2, 4.8, 0]], .45, .24, n ? 8 : 5, n ? 6 : 3, 0, [.6, .8], .3);
    for (let i = 0; i < 4; i++) { const w = i * PI / 2 + .4, c = Math.cos(w), s = Math.sin(w); f.rohr([[0, 2.8, 0], [c * 1.2, 4, s * 1.2], [c * 2.6, 5.2, s * 2.6]], .2, .09, n ? 5 : 3, n ? 3 : 1); }
    return f.krone([[0, 6.6, 0, 2.1], ...kranz(6, 5.8, 2.75, 1.3, .35), ...kranz(4, 7.2, 1.6, 1.25, .2, .6)], n ? 7 : 3, { streck: .6, blaetter: n ? 130 : 0, blattGr: .42 }); } },
  { r: 2.2, h: 12.5, mitte: 7.5, bau: (n) => { // Birke
    const f = new Form().rohr([[0, -.5, 0], [.1, 3, 0], [-.15, 7, 0], [0, 10.5, 0]], .23, .07, n ? 7 : 4, n ? 6 : 3, 0, [.85, 1], .12);
    if (n) for (let i = 0; i < 5; i++) { const w = i * 2.4, y = 4.2 + i * .9; f.rohr([[0, y, 0], [Math.cos(w) * .9, y + 1, Math.sin(w) * .9], [Math.cos(w) * 1.5, y + 1.5, Math.sin(w) * 1.5]], .07, .03, 4, 2); }
    return f.krone([[0, 10, 0, 1.4], [.9, 8.4, .4, 1.15], [-.95, 8, -.2, 1.15], [.1, 7.7, .9, 1.05], [.8, 6.5, -.5, .85], [-.7, 6.1, .5, .8], [0, 7.2, -.8, 1.1], [.1, 11.4, 0, .8]], n ? 6 : 3, { streck: 1.6, blaetter: n ? 150 : 0, blattGr: .34, wind: 1.5 }); } },
  { r: 4.2, h: 11, mitte: 8, bau: (n) => { // Palme
    const f = new Form().rohr([[0, -.6, 0], [.5, 2.5, 0], [1.5, 5.8, .1], [1.7, 9, .1]], .34, .2, n ? 8 : 5, n ? 9 : 4, 0, [.7, 1], .28), k = [1.7, 9, .1];
    for (let i = 0; i < (n ? 11 : 8); i++) f.wedel(k, i * 2.4, 3.7 + .8 * zf(), 1.1 + 1.5 * (i / 11), n ? 12 : 6);
    for (let i = 0; i < 3; i++) f.dreh([[.02, -.24], [.22, -.1], [.24, .06], [.02, .24]], n ? 6 : 4, [1.7 + Math.cos(i * 2.1) * .3, 8.75, .1 + Math.sin(i * 2.1) * .3], 0, .8);
    return f; } },
  { r: 21, h: 24, mitte: 9, bau: (n) => { // Sandsteinbogen, Beine bei ±17 m
    const f = new Form(), S = n ? 14 : 9, K = n ? 30 : 24, b = 0;
    for (let i = 0; i <= K; i++) {
      const w = PI * (1 - i / K) , c = Math.cos(w), s = Math.sin(w), bein = 1 - s, cx = c * (17.5 + 1.2 * bein), cy = Math.pow(s, .8) * 18.5 - 4 * (1 - Math.pow(s, .35)), dick = 2.5 + 2.2 * bein ** 2 + .45 * Math.sin(i * 1.3) + .3 * Math.sin(i * 2.9);
      for (let j = 0; j < S; j++) { const v = j / S * 2 * PI, cv = Math.cos(v), sv = Math.sin(v), r = dick * (1 + .1 * Math.sin(v * 3 + i * .5) + .05 * Math.sin(v * 5 - i)), nx = c * cv, ny = s * cv; f.v([cx + nx * r, cy + ny * r, sv * r * 1.05], [nx, ny, sv], [1, .72 + .28 * (cv * .5 + .5), 0, 0], [0, 0, 0]); }
      if (i) for (let j = 0; j < S; j++) { const q = b + (i - 1) * S, x = q + j, y = q + (j + 1) % S; f.i.push(x, y, x + S, y, y + S, x + S); }
    }
    return f; } },
  ZWEI ? { r: 3.2, h: 4.6, mitte: 2.6, bau: (n) => W2.banane(Form, n) } : { r: 4, h: 10, mitte: 6, bau: (n) => { // Leuchtpilz mit kleinem Nachbarn
    const f = new Form(), S = n ? 18 : 12;
    for (const [x, z, g] of n ? [[0, 0, 1], [2.3, .8, .42], [-1.7, 1.2, .3]] : [[0, 0, 1]]) {
      f.rohr([[x, -.6, z], [x + .25 * g, 2.6 * g, z], [x - .1 * g, 5 * g, z], [x, 7.1 * g, z]], .62 * g, .34 * g, n ? 9 : 5, n ? 7 : 3, 0, [.65, .95], .5 * g);
      const o = [x, 6.7 * g, z];
      f.dreh([[.3, .25, 3], [1.5, .1, 3], [2.9, -.35, 3], [3.55, -.72, 3], [3.75, -.66, 1], [3.72, -.35, 1], [3.45, .45, 1], [2.75, 1.45, 1], [1.75, 2.15, 1], [.8, 2.5, 1], [.01, 2.58, 1]].map(([r, h, a]) => [r * g, h * g, a]), S, o, 1, 1, 1);
      if (n || g === 1) for (let i = 0; i < (n ? 11 : 6); i++) { const w = i * 2.4, q = i % 3, r = [3.2, 2.3, 1.1][q], h = [.88, 1.78, 2.4][q], nn = [[.86, .5], [.6, .8], [.25, .97]][q], a = [Math.cos(w) * nn[0], nn[1], Math.sin(w) * nn[0]], k = (.24 + .24 * zf()) * g; f.dreh([[k, -.04 * g], [k * .75, k * .3], [.01, k * .42]], n ? 6 : 4, [o[0] + Math.cos(w) * r * g, o[1] + h * g, o[2] + Math.sin(w) * r * g], 3, 1, 1, a, .4, o); }
    }
    return f; } },
  { r: 4, h: 11, mitte: 6, bau: (n) => { // Laternenbaum
    const f = new Form().rohr([[0, -.6, 0], [.5, 2, .2], [-.35, 4.4, 0], [.2, 7, 0], [0, 8.6, 0]], .5, .16, n ? 8 : 5, n ? 9 : 4, 0, [.6, .9], .45);
    for (let i = 0; i < 6; i++) {
      const w = i * PI / 3 + .3, c = Math.cos(w), s = Math.sin(w), y = 4.6 + (i % 3) * 1.1, L = 2.7 + (i % 2) * .7, e = [c * L, y + .5, s * L], t = e[1] - 1.1 - (i % 3) * .35;
      f.rohr([[0, y, 0], [c * L * .5, y + 1.25, s * L * .5], e], .16, .06, n ? 5 : 3, n ? 5 : 1).rohr([e, [e[0], t + .4, e[2]]], .025, .025, 3, 1);
      f.dreh(n ? [[.02, -.52], [.26, -.42], [.42, -.1], [.4, .16], [.24, .4], [.02, .47]] : [[.02, -.52], [.36, -.3], [.38, .2], [.02, .47]], n ? 7 : 5, [e[0], t, e[2]], 3, 1, .8, null, 1.4);
      f.krone([[c * L * .78, y + 1.25, s * L * .78, .95], [c * L * .4, y + 1.6, s * L * .4, .75], [c * L * 1.02, y + .95, s * L * 1.02, .6]], n ? 2 : 0, { streck: .7, blaetter: n ? 14 : 0, blattGr: .45 });
    }
    return f.krone([[0, 9, 0, 1.3], [.9, 8.6, .3, .9], [-.8, 8.7, -.4, .9]], n ? 4 : 2, { streck: .8, blaetter: n ? 25 : 0, blattGr: .45 }); } },
  { r: 6.5, h: 27, mitte: 13, bau: (n) => { // uralter Riese: dicker Stamm mit Wurzelfüßen, Krone meist über dem Bildrand
    const f = new Form(), S = n ? 15 : 8, Y = n ? [-.8, 0, .5, 1.2, 2.6, 5, 9, 14, 20] : [-.8, .3, 1.6, 6, 20], b = 0;
    Y.forEach((y, i) => { for (let j = 0; j < S; j++) {
      const w = j / S * 2 * PI, c = Math.cos(w), s = Math.sin(w), fu = Math.exp(-Math.max(y, 0) * .95), r = 1.25 - .035 * y + fu * (.55 + .75 * Math.max(0, Math.cos(w * 5 + .6)) ** 2) + .07 * Math.sin(w * 3 + y * .4), bx = .5 * Math.sin(y * .13), l = Math.hypot(1, .7 * fu);
      f.v([c * r + bx, y, s * r], [c / l, .7 * fu / l, s / l], [0, Math.min(1, .5 + y * .16), 0, 0], [0, 0, 0]); }
      if (i) for (let j = 0; j < S; j++) { const q = b + (i - 1) * S, x = q + j, y2 = q + (j + 1) % S; f.i.push(x, x + S, y2, y2, x + S, y2 + S); } });
    for (const [w, y, L] of n ? [[.9, 9.2, 3.6], [3.4, 11, 4], [5.2, 8.4, 3]] : [[.9, 9.2, 3.6]]) { const c = Math.cos(w), s = Math.sin(w); // tiefe Äste mit Laub rahmen das Bild
      f.rohr([[c * .8, y - 1, s * .8], [c * L * .6, y + .3, s * L * .6], [c * L, y + .2, s * L]], .34, .12, n ? 5 : 3, n ? 3 : 1);
      f.krone([[c * L, y + .1, s * L, 1.3], [c * (L + 1.1), y - .5, s * (L + 1.1), .95], [c * L * .75 - s, y + .5, s * L * .75 + c, .9]], n ? 3 : 2, { streck: .75, blaetter: n ? 60 : 0, blattGr: .5 }); }
    if (ZWEI) W2.lianen(f, n);
    return f.krone([[0, 21, 0, 4.2], ...kranz(5, 18.6, 3.6, 2.3), ...kranz(3, 23.4, 1.8, 2.1, .3, .5)], 2); } }, // Wipfel nah wie fern gleich grob, er liegt meist über dem Bildrand
];
const PAARE = [[0, 1], [2, 3], [4, 5], [6, 7]];

const baumMat = (art) => mat(/* glsl */`attribute vec4 daten,ort,sorte;attribute vec3 mit;uniform float uArt;varying vec3 w,n,o,fa,fs;varying vec4 v;
void main(){float wd=daten.z;vec4 L=land(ort.xz);
 vec3 q=position;${z2("if(daten.x>3.5)q=mix(mit,q,step(.5,L.w));")}float bg=wind(ort.xz,sorte.y);q.xz+=vec2(.16,.07)*bg*wd*(q.y*.06)+.035*wd*sin(uUhr*2.6+position.yx*2.3+position.z);
 float c=cos(sorte.x),s=sin(sorte.x);q.xz=mat2(c,s,-s,c)*q.xz;n=normal;n.xz=mat2(c,s,-s,c)*n.xz;
 w=ort.xyz+q*ort.w;o=position;
 float f=sorte.z;vec3 a=vec3(1.),st=vec3(.36,.21,.15);float gl=0.;
 if(uArt<.5)a=f<.42?uA1:f<.7?uA2:f<.86?mix(uA3,uHell,.25):mix(uHell,uA2,.3);
 else if(uArt<1.5)a=mix(vec3(.10,.40,.34),uHell,.08+.26*f);
 else if(uArt<2.5){a=f<.5?mix(uA1,vec3(1.),.22):f<.72?mix(uHell,uDunkel,.2):f<.88?uA2:mix(uA3,vec3(1.),.25);st=vec3(.30,.17,.14);}
 else if(uArt<3.5){a=mix(uHell,uA2,.05+.45*f);st=vec3(.95,.93,.89);}
 else if(uArt<4.5){a=mix(vec3(.08,.44,.28),vec3(.36,.64,.16),f);st=vec3(.62,.40,.25);}
 else if(uArt<5.5)a=mix(uHell,uDunkel,.32);
 else if(uArt<6.5){a=f<.4?uA2:f<.62?vec3(1.,.42,.22):f<.82?mix(uA1,uDunkel,.2):mix(uA3,uA2,.35);st=mix(uHor,vec3(.9,.92,1.),.4);}
 else if(uArt<7.5){a=mix(uHell,uDunkel,.25);st=vec3(.2,.15,.32);}
 else{a=mix(uDunkel,uHell,.3+.4*f)*(1.-L.z)+mix(uA2,vec3(.33,.6,.2),.6)*L.z;a=mix(a,mix(vec3(.95,.42,.2),uA1,f),L.x*.7);st=mix(vec3(.33,.20,.15),vec3(.16,.15,.36),L.w*.75+.2*L.x);}
${z2(G2.baum)} if(daten.x<.5)fa=st;else if(daten.x>2.5){gl=1.;fa=uArt>6.5?vec3(1.,.70,.30):f<.5?mix(uA2,vec3(1.),.35):mix(uA1,vec3(1.),.3);}
 else{fa=a;if(daten.x>1.5)fa=mix(fa,uSonne,uArt>3.5&&uArt<4.5?.05:.12+.14*fract(position.x*7.3));}
 if(uArt>5.5&&uArt<6.5&&daten.x>.5)gl=max(gl,.32);${z2(G2.baumNach)}
 fs=mix(fa*fa*.55,mix(uDunkel,uOben,.35)*.75,.42);if(daten.x<.5)fs=mix(fa*.36,mix(uDunkel,uOben,.3)*.5,.42);
 v=vec4(daten.y,sorte.w,gl,daten.x<.5?1.:0.);
 ${PV}}`, /* glsl */`uniform float uArt;varying vec3 w,n,o,fa,fs;varying vec4 v;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n);
 float dab=texture2D(uRausch,o.xy*.105+o.z*.063).r+texture2D(uRausch,o.zy*.24+o.x*.11).g-1.;
 vec4 ri=texture2D(uRausch,vec2(atan(n.x,n.z)*(uArt>7.5?.72:.09),o.y*(uArt>7.5?.045:.42)));
 vec3 a=fa,sch=fs;
 if(uArt>2.5&&uArt<3.5&&v.w>.5)a=mix(a,vec3(.2,.17,.22),smoothstep(.6,.68,ri.g));
 if(uArt>4.5&&uArt<5.5){float st=sin(o.y*2.1+dab*2.6+o.x*.12);a=mix(a,mix(uHell,uSonne,.3),.5+.5*st);a*=.93+.1*sin(o.y*6.3+dab*3.);}
 if(uArt>3.5&&uArt<4.5&&v.w>.5)a*=.84+.2*sin(o.y*8.);
 if(uArt>7.5&&v.w>.5){float fu=smoothstep(.36,.62,ri.g);a*=.45+.95*fu;sch*=.55+.7*fu;float mo=smoothstep(.52,.72,ri.b+dab*.5+.16*exp(-o.y*.5));a=mix(a,mix(uDunkel,uHell,.55),mo*.75);sch=mix(sch,uDunkel*.6,mo*.5);}  // tiefe Borke mit Moos
 if(v.w<.5&&uArt!=5.&&v.z<.3){float la=texture2D(uRausch,o.xy*.83+o.z*.47).g+texture2D(uRausch,o.zy*1.9+o.x*.7).r-1.;a*=1.+la*1.1*(1.-smoothstep(22.,60.,t));}   // Laubballen
 float so=dot(N,uSun);
 float l=N.y*.56+so*.42+.36+dab*.6*(1.-.6*v.w);l=smoothstep(.08,.95,l)*(.4+.6*v.x);
 vec3 c=mix(sch,a*mix(vec3(1.),vec3(1.12,1.02,.86),1.-uNacht),l);c*=.74+.3*v.x;
 float ra=1.-abs(dot(N,V));
 c+=mix(uSonne,a,.25)*(uArt>3.5&&uArt<${z2("6.5&&(uArt<4.5||uArt>5.5)", "4.5")}?.35:1.)*ra*ra*ra*smoothstep(-.55,.5,so+N.y*.35)*mix(.8,.45,uNacht);
 c+=(a*.6+uSonne*.4)*pow(max(dot(-V,uSun),0.),5.)*.34*(1.-v.w*.7)*(.4+l);
 c=mix(c,fa*(1.04+.12*sin(uUhr*1.3+o.x)),v.z*(.45+.5*uNacht));
 if(uArt>5.5&&v.z>.9&&uArt<6.5)c*=.86+.18*sin(atan(o.z,o.x)*26.)*step(N.y,0.);
 c*=1.-.62*uNacht*smoothstep(38.,95.,t);   // nachts werden ferne Bäume zu Schattenrissen
 gl_FragColor=vec4(nebel(c,w),1.);}`, { uArt: { value: art } }, { side: art === 4 || art === 5 || ZWEI && (art === 6 || art === 8) ? T.DoubleSide : T.FrontSide });

// ---------- Weiche Schlagschatten der Bäume zur Kamera hin und warme Lichthöfe, ein Aufruf ----------
// ort: x, z, Halbmesser, Höhe (Schatten); Höhe −1 warmer, −2 türkiser Lichthof. Vormultipliziert: Licht hat Deckung 0.
const MISCHEN = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
function schatten(max) {
  const g = new T.InstancedBufferGeometry(), pos = [], idx = [];
  for (let i = 0; i <= 7; i++) for (let j = 0; j <= 3; j++) { pos.push(j / 1.5 - 1, i / 7, 0); if (i && j) { const a = i * 4 + j; idx.push(a, a - 1, a - 4, a - 4, a - 1, a - 5); } }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ort = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); ort.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.instanceCount = 0;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;varying vec3 w;varying vec3 u;
void main(){vec2 s=-normalize(uSun.xz),q=vec2(-s.y,s.x);u=vec3(position.xy,ort.w);float L=min(ort.w,14.)*2.1;
 vec2 p=ort.w<0.?ort.xy+vec2(u.x,u.y*2.-1.)*ort.z:ort.xy+s*(u.y*(L+ort.z)-ort.z*.6)+q*u.x*ort.z*1.1;w=vec3(p.x,hoehe(p)+.1,p.y);${PV}gl_Position.z-=.0006*gl_Position.w;}`, /* glsl */`
varying vec3 w,u;
void main(){float t=length(w-cameraPosition),ra=texture2D(uRausch,w.xz*.12).r,fern=1.-smoothstep(32.,75.,t);
 if(u.z<0.){float e=length(vec2(u.x,u.y*2.-1.)),q=max(1.-e*e,0.);gl_FragColor=vec4((u.z<-1.5?vec3(.06,.55,.55):vec3(.95,.46,.11))*q*q*(.7+.6*ra)*mix(.4,1.,uNacht)*fern,0.);return;}
 float kr=1.-smoothstep(.25,1.,length(vec2(u.x,(u.y-.66)*2.9)));float br=u.z>20.?.26:.13;float st=(1.-smoothstep(br*.4,br,abs(u.x)))*(1.-smoothstep(.40,.62,u.y))*smoothstep(0.,.05,u.y)*.85;
 float a=max(kr*smoothstep(.25,.6,ra+.25*kr),st)*.6*fern*(1.-.3*uNacht);
 gl_FragColor=vec4(mix(uDunkel*.4,uOben*.3,.35)*a,a);}`, {}, MISCHEN));
  m.frustumCulled = false; m.renderOrder = 21; m.userData.ort = ort; return m;
}

// ---------- Bodenschatten für Figuren: setze(i, x, y, z, r, staerke), anzahl(n) ----------
export function figurSchatten(szene, max = 24) {
  const g = new T.InstancedBufferGeometry(), pos = [], idx = [];
  for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { pos.push(j / 2 - 1, 0, i / 2 - 1); if (i && j) { const a = i * 5 + j; idx.push(a, a - 5, a - 1, a - 5, a - 6, a - 1); } }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ort = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), kraft = new T.InstancedBufferAttribute(new Float32Array(max), 1); ort.setUsage(T.DynamicDrawUsage); kraft.setUsage(T.DynamicDrawUsage);
  g.setAttribute("ort", ort); g.setAttribute("kraft", kraft); g.instanceCount = 0;
  // Fester Kern unter den Füßen, dazu ein weicher Schweif nach Süden (die Sonne steht im Norden). Auf Stegen bleibt der Schatten flach.
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;attribute float kraft;varying vec3 u;
void main(){vec2 q=position.xz*ort.w*1.9;q.y=q.y*1.35+ort.w*.75;vec2 p=ort.xz+q;float h=hoehe(ort.xz),e=ort.y-h>.15?0.:clamp(hoehe(p)-h,-ort.w,ort.w);
 u=vec3(q/ort.w,kraft);vec3 w=vec3(p.x,ort.y+e+.05,p.y);${PV}gl_Position.z-=.0012*gl_Position.w;}`, /* glsl */`varying vec3 u;
void main(){vec2 k=u.xy*vec2(1.,1.25);float a=(1.-smoothstep(.15,1.05,length(k)))*.62,s=1.-smoothstep(.2,1.,length(vec2(u.x*.95,(u.y-1.1)*.52)));
 a=max(a,s*.42*(1.-.35*uNacht))*u.z;gl_FragColor=vec4(mix(uDunkel*.3,uOben*.22,.4)*a,a);}`, {}, MISCHEN));
  m.frustumCulled = false; m.renderOrder = 21; m.visible = false; szene.add(m);
  return { netz: m,
    setze(i, x, y, z, r, staerke = 1) { if (i >= max) return; const o = i * 4, a = ort.array; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = r; kraft.array[i] = staerke; ort.needsUpdate = kraft.needsUpdate = true; },
    anzahl(n) { g.instanceCount = Math.min(max, n); m.visible = n > 0; } };
}

// ---------- Lichtpunkte: Goldfunken und Glühwürmchen (wandern mit), dazu Lichterketten an festen Orten ----------
// saat: x Zufall, y Art (0 Funke, 1 Lichterkette), z Größe
function punkte(n, kette) {
  const g = new T.BufferGeometry(), k = kette.length / 6, p = new Float32Array((n + k) * 3), s = new Float32Array((n + k) * 3), idx = new T.BufferAttribute(new Uint32Array(n + k), 1);
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) p[i * 3 + c] = zf(); s[i * 3] = zf(); idx.array[i] = i; }
  for (let i = 0; i < k; i++) { for (let c = 0; c < 3; c++) p[(n + i) * 3 + c] = kette[i * 6 + c]; s[(n + i) * 3] = kette[i * 6 + 3]; s[(n + i) * 3 + 1] = kette[i * 6 + 4]; s[(n + i) * 3 + 2] = kette[i * 6 + 5]; }
  g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("saat", new T.BufferAttribute(s, 3)); idx.setUsage(T.DynamicDrawUsage); g.setIndex(idx);
  const m = new T.Points(g, mat(/* glsl */`attribute vec3 saat;varying vec4 vf;varying float vd;${z2("varying float va,vr;")}
void main(){float s=saat.x;vec3 w,c;float gr,bl,t;
 if(saat.y<.5){vec3 L=vec3(26.,9.,44.),C=cameraPosition+vec3(sin(uBlick)*20.,0.,-cos(uBlick)*20.);
  vec3 q=position*L;q+=vec3(uUhr*.5+sin(uUhr*.7+s*40.)*.9,uUhr*(.12-.2*step(.5,s))+sin(uUhr*.9+s*20.)*.5,sin(uUhr*.5+s*30.)*.8);
  w.xz=C.xz+mod(q.xz-C.xz+L.xz*.5,L.xz)-L.xz*.5;w.y=hoehe(w.xz)+.3+mod(q.y,L.y)*mix(.8,.5,uNacht);
  t=length(w-cameraPosition);vec4 la=land(w.xz);float fu=funkelW(w.xz);
  c=mix(vec3(1.,.74,.32),vec3(1.,.90,.62),fract(s*7.));c=mix(c,mix(vec3(1.,.66,.25),uA1,step(.62,s)),la.w);
  gr=(.035+.05*fract(s*13.))*(1.+1.3*la.w+.5*fu);bl=.15+.85*pow(.5+.5*sin(uUhr*1.7+s*50.),2.);
  vf=vec4(c,bl*(.75+.25*fu)*step(fract(s*31.),.55+.45*fu)*smoothstep(1.5,4.,t)*(1.-smoothstep(28.,42.,t)));vd=1.;${z2(G2.treiben)}
 }else{w=position;w.xz+=vec2(.05,.02)*wind(w.xz,s);t=length(w-cameraPosition);
  c=saat.y<1.5?mix(vec3(1.,.70,.30),vec3(1.,.86,.55),fract(s*9.)):s<.25?vec3(1.,.36,.26):s<.5?vec3(1.,.76,.25):s<.75?vec3(.35,.86,1.):vec3(.75,.95,.4);
  gr=saat.z*4.6;bl=(.78+.22*sin(uUhr*(1.+s)+s*60.))*(1.-smoothstep(60.,85.,t));vf=vec4(c,bl);vd=0.;${z2("va=vr=0.;" + G2.dampf)}}
 ${PV}gl_PointSize=clamp(gr*uBildH*.83/t,2.,${z2("va>2.5?uBildH*.2:46.", "46.")})*step(.001,vf.a);}`, `varying vec4 vf;varying float vd;${z2("varying float va,vr;")}void main(){${z2(G2.punktF)}vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 float a=(exp(-r*6.)*.6+(1.-smoothstep(mix(.03,.02,vd),mix(.09,.10,vd),r)))*(1.-smoothstep(.75,1.,r));vec3 c=mix(vf.rgb,vec3(1.,.95,.80),(1.-vd)*(1.-smoothstep(.02,.16,r)));gl_FragColor=vec4(c*vf.a*a*(1.6-.6*vd),vf.a*a*.35);}`, {}, MISCHEN));
  m.frustumCulled = false; m.renderOrder = 30; m.userData.fest = n; m.userData.idx = idx; return m;
}

// ---------- Vogelschwarm (nachts nicht zu sehen) und Schmetterlinge, die dort fliegen, wo es funkelt ----------
function voegel(n, falter) {
  const g = new T.InstancedBufferGeometry(), o = new Float32Array((n + falter) * 4);
  // x quer, y Flügelanteil, z längs
  g.setAttribute("position", new T.Float32BufferAttribute([0, 0, -.62, .09, 0, 0, -.09, 0, 0, 0, 0, .5, .55, .5, -.16, .5, .5, .16, 1.25, 1, .12, -.55, .5, -.16, -.5, .5, .16, -1.25, 1, .12, .06, 0, -.24, -.06, 0, -.24], 3));
  g.setIndex([0, 2, 1, 1, 2, 3, 10, 1, 4, 4, 1, 5, 4, 5, 6, 11, 7, 2, 7, 8, 2, 7, 9, 8]);
  for (let i = 0; i < n; i++) { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1; o[i * 4] = s * r * 2.3 + zf(); o[i * 4 + 1] = r * 2.0 + zf(); o[i * 4 + 2] = zf(); }
  for (let i = n; i < n + falter; i++) { o[i * 4] = zf(); o[i * 4 + 1] = zf(); o[i * 4 + 2] = zf(); o[i * 4 + 3] = 1; }
  g.setAttribute("ort", new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n + falter;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;varying vec3 vf;
void main(){vec3 q=position,w;
 if(ort.w<.5){float b=mod(uUhr*.011,1.);vec3 M=cameraPosition+vec3(mix(-60.,60.,b),16.+4.*sin(uUhr*.13),-82.+8.*sin(uUhr*.09));
 float fl=sin(uUhr*6.+ort.z*6.3)*smoothstep(-.3,.4,sin(uUhr*.5+ort.z*4.));q.y=abs(q.x)*(.25+.75*fl)*.8*(1.-.35*position.y);
 q=vec3(q.z*-.94-q.x*.34,q.y,q.z*-.34+q.x*.94);
 w=M+vec3(-ort.y,sin(uUhr*.8+ort.z*6.)*.5+ort.y*.12,ort.x)+q*1.15*(1.-smoothstep(.3,.6,uNacht));
 vec3 c=mix(mix(uDunkel,uOben,.4),mix(uSonne,vec3(1.),.5),position.y*.55);vf=mix(c,uHor,.22);}
 else{vec2 L=vec2(17.,22.),C=cameraPosition.xz+vec2(sin(uBlick),-cos(uBlick))*15.,z=ort.xy*L;z+=vec2(sin(uUhr*.31+ort.z*30.)*2.4+sin(uUhr*.9+ort.z*9.)*.6,cos(uUhr*.27+ort.z*20.)*2.4);z=C+mod(z-C+L*.5,L)-L*.5;
 float s=ort.z*40.,da=step(fract(s*1.7),.22+.78*funkelW(z)),wi=.9*abs(sin(uUhr*9.+s))+.12;q.x*=.62;q.z*=1.25;q=vec3(q.x*cos(wi*1.3),abs(q.x)*sin(wi*1.3),q.z);
 float k=sin(uUhr*.31+ort.z*30.)*1.5+s;q.xz=mat2(cos(k),sin(k),-sin(k),cos(k))*q.xz;
 w=vec3(z.x,max(hoehe(z),0.)+.9+.6*sin(uUhr*1.3+s)+.25*sin(uUhr*4.+s),z.y)+q*.30*da;
 vec3 c=ort.z<.25?uA1:ort.z<.5?uA2:ort.z<.75?vec3(.3,.55,1.):vec3(1.,.5,.15);vf=mix(vec3(.12,.08,.16),c*(1.1+.5*uNacht),step(.2,position.y)*(1.-.5*step(.9,position.y)));}
 ${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 12; return m;
}

// ---------- Wasser: Perlmuttsee, im Westen offen zum Meer ----------
// lauf: 1 = Teich oder Bach im Land (Spiegel w.y, vl: quer, längs, Gefälle)
const wasserF = (lauf) => /* glsl */`
varying vec3 w;${lauf ? "varying vec3 vl;" : ""}
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t;float h=${lauf ? "grund(w.xz).r-w.y" : z2("w.z>-199.?grund(w.xz).r:-3.", "max(abs(w.x),abs(w.z))<199.?grund(w.xz).r:-3.")};float tief=clamp(-h/2.2,0.,1.);
 vec2 p=w.xz;${lauf ? "if(vl.y>0.)p=vec2(vl.x*2.6,vl.y-uUhr*2.2);" : ""}float a=texture2D(uRausch,p*.045+vec2(uUhr*.012,uUhr*.008)).g,b=texture2D(uRausch,p*.11-vec2(uUhr*.017,-uUhr*.011)).g,n=a+b-1.;
 vec3 N=normalize(vec3(n*.32,1.,(a-b)*.32));float s=max(dot(reflect(-V,N),uSun),0.),fr=pow(1.-max(dot(N,V),0.),3.);
 vec3 flach=mix(${z2("vec3(.07,.71,.66)", "uA2")},vec3(.35,.95,.80),.45),satt=mix(uOben,${z2("vec3(.07,.71,.66)", "uA2")},.3)*.86;vec3 c=mix(flach,satt,smoothstep(.1,1.,tief+n*.3));c=mix(c,mix(uHor,uSonne,.25),fr*${z2(".38", ".7")});
 float netz=1.-smoothstep(.0,.07,abs(texture2D(uRausch,p*.16+n*.06+uUhr*.006).g-.5));c+=vec3(.55,.75,.5)*netz*.3*(1.-tief)*(1.-smoothstep(14.,45.,t));   // Lichtnetz im Flachen
 c+=vec3(1.,.80,.45)*(pow(s,30.)*${z2(".32", ".9")}+smoothstep(.985,1.,s)*.7)*(1.-smoothstep(120.,260.,t));
 c=mix(c,vec3(1.,.97,.88),smoothstep(.36,.5,n+.1*sin(uUhr*.7+p.x*.3))*${z2(".16", ".25")}*(1.-tief*.5));
 float saum=-h+n*.22,k=smoothstep(.0,.05,saum)*(1.-smoothstep(.09,.2,saum+.05*sin(uUhr*1.3+p.x*.6)));c=mix(c,vec3(1.,.99,.95),k*.85);${lauf ? "if(vl.y>0.){float ge=min(vl.z*4.,1.),sch=texture2D(uRausch,p*vec2(.30,.055)).g;c=mix(c,vec3(1.,.99,.95),smoothstep(.62-.3*ge,.80,sch)*(.35+.6*ge));}" : ""}
 float al=smoothstep(-.01,.05,saum)*mix(.66,.96,max(tief,fr));gl_FragColor=vec4(nebel(c,w),al);}`;
function wasser() {
  const xs = [], zs = []; for (let x = -320; x <= (ZWEI ? 320 : -60); x += ZWEI ? 20 : 13) xs.push(x); for (let z = ZWEI ? -324 : -108; z <= (ZWEI ? -72 : 132); z += ZWEI ? 14 : 12) zs.push(z);
  const m = zellnetz(xs, zs, mat(/* glsl */`varying vec3 w;void main(){w=position;w.y=${WASSER.toFixed(2)};${PV}}`, wasserF(0), {}, { transparent: true, depthWrite: false }),
    (x, z, gr) => (ZWEI ? z < -190 : x < -196 || Math.abs(z) > 196) || Math.min(hoehe(x, z), hoehe(x - gr / 2, z - gr / 2), hoehe(x + gr / 2, z - gr / 2), hoehe(x - gr / 2, z + gr / 2), hoehe(x + gr / 2, z + gr / 2)) < .25);
  m.renderOrder = 22; return m;
}

// ---------- Beiwerk: Farne, Büsche, Pilze, Schilf, Felsen und Seerosen, alle in einem Netz mit wechselnder Indexliste ----------
// daten: Art, Verschattung, Wind, Zufall. Arten: 0 Fels, 1 Blatt, 2 Farnwedel, 3 Busch, 4 Fliegenpilzhut, 5 Stiel, 6 Leuchthut, 7 Rohrkolben, 8 Seerosenblatt, 9 Seerose
class Muster {
  constructor() { this.p = []; this.n = []; this.d = []; this.f = []; this.i = []; }
  v(x, y, z, nx, ny, nz, art, ao = 1, wind = 0, u = 0, v = 0) { const l = Math.hypot(nx, ny, nz) || 1; this.p.push(x, y, z); this.n.push(nx / l, ny / l, nz / l); this.d.push(art, ao, wind); this.f.push(u, v); return this.p.length / 3 - 1; }
  dreh(prof, S, x0, z0, art, k = 1, wind = 0) { const b = this.p.length / 3, m = prof.length; prof.forEach(([r, h, ao = 1], i) => { const [ra, ha] = prof[Math.max(0, i - 1)], [rb, hb] = prof[Math.min(m - 1, i + 1)]; for (let j = 0; j <= S; j++) { const w = j / S * 2 * PI, c = Math.cos(w), s = Math.sin(w); this.v(x0 + c * r * k, h * k, z0 + s * r * k, c * (hb - ha), ra - rb, s * (hb - ha), art, ao, wind, j / S, i / (m - 1)); } if (i) for (let j = 0; j < S; j++) { const a = b + (i - 1) * (S + 1) + j; this.i.push(a, a + S + 1, a + 1, a + 1, a + S + 1, a + S + 2); } }); return this; }
  // gebogenes Blattband; u quer −1..1, v längs
  blatt(x, z, w, lang, hoch, breit, fall, teile, art, wind = 1, ao = .45) { const c = Math.cos(w), s = Math.sin(w), b = this.p.length / 3; for (let i = 0; i <= teile; i++) { const t = i / teile, r = lang * t, h = hoch * (t * 1.6 - fall * t * t), br = art === 2 ? breit : breit * Math.sin(PI * Math.min(1, t * .9 + .1)), ny = 1, nr = -(hoch * (1.6 - 2 * fall * t)) / Math.max(lang, .1); for (const q of [-1, 1]) this.v(x + c * r - s * q * br, h, z + s * r + c * q * br, c * nr - s * q * .25, ny, s * nr + c * q * .25, art, ao + (1 - ao) * t, wind * t, q * .5 + .5, t); if (i) { const a = b + i * 2 - 2; this.i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } } return this; }
  ball(x, y, z, r, fein, art, beule, flach = 1, wind = 0, saat = 0) { const g = new T.IcosahedronGeometry(1, fein).attributes.position, k = new Map(); for (let i = 0; i < g.count; i++) { const a = g.getX(i), b = g.getY(i), c = g.getZ(i), q = Math.round(a * 999) + "," + Math.round(b * 999) + "," + Math.round(c * 999); let id = k.get(q); if (id === undefined) { const e = r * (1 + beule * (Math.sin(a * 3.7 + saat) + Math.sin(b * 4.3 + saat * 2) + Math.sin(c * 3.9 + saat * 3)) / 2); id = this.v(x + a * e, y + b * e * flach, z + c * e, a, b / flach, c, art, .5 + .5 * Math.min(1, Math.max(0, b * .6 + .55)), wind); k.set(q, id); } this.i.push(id); } return this; }
}
const pilzhut = [[.2, 1.02, .5], [1.02, .86, .75], [1.12, .98], [.98, 1.3], [.58, 1.62], [0, 1.76]], stielform = [[.3, -.1, .6], [.21, .45, .8], [.19, 1.1, .7]];
function muster() {
  const m = () => new Muster(), M = {};
  const laub = (f) => { const n = f.p.length / 3; for (let i = 0; i < 46; i++) { const q = zf() * n | 0, [x, y, z] = f.p.slice(q * 3, q * 3 + 3), [a, b, c] = f.n.slice(q * 3, q * 3 + 3); if (y < .15) continue; const w = zf() * 6.3, s = .12 + .1 * zf(), u = [Math.cos(w), .3 * Math.sin(w * 3), Math.sin(w)], v = [b * u[2] - c * u[1], c * u[0] - a * u[2], a * u[1] - b * u[0]], P = (e, g, h) => f.v(x + (u[0] * e + v[0] * g + a * h) * s, y + (u[1] * e + v[1] * g + b * h) * s, z + (u[2] * e + v[2] * g + c * h) * s, a, b + .3, c, 1, .9, .3); const A = P(0, 0, -.1), B = P(1, .45, .5), C = P(1, -.45, .5), D = P(2, 0, .8); f.i.push(A, C, B, B, C, D); } return f; }; // Blättchen lockern den Umriss
  M.farn = [0, 1].map((k) => { const f = m(); for (let i = 0; i < 9; i++) f.blatt(0, 0, i * 2.4 + k, .75 + .4 * zf(), .55 + .35 * (1 - i / 9), .17, 1.15 + .2 * zf(), 4, 2, .5); return f; });
  M.staude = [0, 1].map((k) => { const f = m(); for (let i = 0; i < 8; i++) f.blatt(0, 0, i * 2.4 + k, .5 + .3 * zf(), .7 - .05 * i, .13, .95, 3, 1, .5); return f; });
  M.schilf = [0, 1, 2].map((k) => { const f = m(); for (let i = 0; i < 11; i++) f.blatt((zf() - .5) * .9, (zf() - .5) * .9, i * 2.4 + k, .25 + .45 * zf(), .95 + .55 * zf(), .05, .72, 2, 1, .8, .35); for (let i = 0; i < 3; i++) { const x = (zf() - .5) * .8, z = (zf() - .5) * .8, h = 1.5 + .5 * zf(); f.dreh([[.018, 0, .5], [.014, h]], 3, x, z, 1, 1, .8).dreh([[.0, h - .02], [.065, h + .04], [.065, h + .34], [0, h + .42]], 5, x, z, 7, 1, .9); } return f; });
  M.busch = [0, 1, 2].map((k) => laub(m().ball(0, .5, 0, .85, 2, 3, .13, .8, .3, k * 2).ball(.7, .35, .25, .52, 1, 3, .1, .85, .3, k + 1).ball(-.62, .33, .3, .5, 1, 3, .1, .85, .3, k + 4)));
  M.fliege = [0, 1].map((k) => { const f = m(); for (const [x, z, s] of k ? [[0, 0, 1], [.95, .45, .5], [-.8, .55, .36]] : [[0, 0, .9], [-.95, .3, .55]]) f.dreh(stielform, 6, x, z, 5, s).dreh(pilzhut, s > .8 ? 12 : 8, x, z, 4, s); return f; });
  M.leucht = [0, 1].map((k) => { const f = m(); for (let i = 0; i < 5; i++) { const w = i * 2.4 + k, r = .18 + .13 * i, s = .16 + .16 * zf(); f.dreh([[.16, -.1, .6], [.12, .75]], 4, Math.cos(w) * r, Math.sin(w) * r, 5, s).dreh([[.15, .7, .8], [.95, .62], [.8, 1], [0, 1.3]], 6, Math.cos(w) * r, Math.sin(w) * r, 6, s); } return f; });
  M.fels = [0, 1, 2].map((k) => m().ball(0, .22, 0, .8, 2, 0, .2, .72, 0, k * 3.3 + 1).ball(.8, .06, .35, .38, 1, 0, .2, .8, 0, k + 2));
  M.rose = [0, 1].map((k) => { const f = m(); for (let i = 0; i < 4; i++) { const w = i * 2.1 + k, r = .15 + .3 * i, s = .26 + .16 * zf(), x = Math.cos(w) * r, z = Math.sin(w) * r, c = f.v(x, .03, z, 0, 1, 0, 8, 1, 0, 0, 0); let l = 0; for (let j = 0; j <= 9; j++) { const q = w + .25 + j / 9 * 5.8, e = f.v(x + Math.cos(q) * s, .045, z + Math.sin(q) * s, 0, 1, 0, 8, .9, 0, 1, j / 9); if (j) f.i.push(c, e, l); l = e; } }
    for (let r = 0; r < 2; r++) for (let j = 0; j < 7; j++) f.blatt(.12, .1, j * .9 + r * .45, .24 - .09 * r, .12 + .09 * r, .055, .5, 1, 9, 0, .8); return f; });
  if (ZWEI) W2.muster2(M, m, zf);
  return M;
}
class Beiwerk {
  constructor() { this.M = muster(); this.stueck = []; this.ketten = []; this.nv = this.ni = 0; }
  dazu(name, x, z, s, zuf, o = {}) { const V = this.M[name], m = V[(zuf * 97 | 0) % V.length], st = { name, x, z, y: o.y ?? hoehe(x, z), s, zuf, dreh: zuf * 61, m, weit: o.weit || 40, da: true, v0: this.nv, i0: this.ni, n: m.i.length, k0: 0, kn: 0, hof: o.hof || 0, hofr: o.hofr || 0, block: null }; this.nv += m.p.length / 3; this.ni += m.i.length; this.stueck.push(st); return st; }
  // Lichterkette in Weltkoordinaten; art 1 gold, 2 bunt
  kette(st, punkte, art, gr = .055) { st.k0 = this.ketten.length / 6; for (const [x, y, z] of punkte) this.ketten.push(x, y, z, zf(), art, gr); st.kn = punkte.length; }
  netz() {
    const n = this.nv, P = new Float32Array(n * 3), N = new Int8Array(n * 4), D = new Uint8Array(n * 4), F = new Uint8Array(n * 2), Mi = new Float32Array(n * 4), g = new T.BufferGeometry(); this.I = new Uint32Array(this.ni);
    for (const t of this.stueck) { const m = t.m, c = Math.cos(t.dreh), s = Math.sin(t.dreh), a = m.p.length / 3; for (let k = 0; k < a; k++) { const o = t.v0 + k, x = m.p[k * 3], z = m.p[k * 3 + 2], nx = m.n[k * 3], nz = m.n[k * 3 + 2];
      P[o * 3] = t.x + (x * c - z * s) * t.s; P[o * 3 + 1] = t.y + m.p[k * 3 + 1] * t.s; P[o * 3 + 2] = t.z + (x * s + z * c) * t.s; N[o * 4] = (nx * c - nz * s) * 127; N[o * 4 + 1] = m.n[k * 3 + 1] * 127; N[o * 4 + 2] = (nx * s + nz * c) * 127;
      D[o * 4] = m.d[k * 3]; D[o * 4 + 1] = m.d[k * 3 + 1] * 255; D[o * 4 + 2] = m.d[k * 3 + 2] * 255; D[o * 4 + 3] = t.zuf * 255; F[o * 2] = m.f[k * 2] * 255; F[o * 2 + 1] = m.f[k * 2 + 1] * 255; Mi[o * 4] = t.x; Mi[o * 4 + 1] = t.y; Mi[o * 4 + 2] = t.z; Mi[o * 4 + 3] = t.weit; }
      for (let k = 0; k < t.n; k++) this.I[t.i0 + k] = t.v0 + m.i[k]; t.m = null; }
    g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 4, true)); g.setAttribute("daten", new T.BufferAttribute(D, 4)); g.setAttribute("fl", new T.BufferAttribute(F, 2, true)); g.setAttribute("mit", new T.BufferAttribute(Mi, 4));
    this.idx = new T.BufferAttribute(new Uint32Array(90000), 1); this.idx.setUsage(T.DynamicDrawUsage); g.setIndex(this.idx); this.g = g;
    const me = new T.Mesh(g, mat(/* glsl */`attribute vec4 daten,mit;attribute vec2 fl;varying vec3 w,n,o,fa;varying vec4 v;varying vec2 uf;
void main(){float A=daten.x,f=daten.w/255.,wi=daten.z/255.,d=length(mit.xz-cameraPosition.xz),g=1.-smoothstep(mit.w*.86,mit.w,d);
 vec3 q=position-mit.xyz;o=q;vec2 ab=position.xz-uSpieler.xz;float na=(1.-smoothstep(.2,1.3,length(ab)))*wi;
 q.xz+=vec2(.12,.05)*wind(mit.xz,f)*wi*q.y+normalize(ab+.001)*na*.35;q.y*=1.-.3*na;w=mit.xyz+q*g;n=normal;
 vec4 L=land(mit.xz);vec3 gn=mix(uDunkel,uHell,.34+.34*f);gn=mix(gn,mix(vec3(.10,.42,.30),vec3(.42,.68,.22),f),L.z);gn=mix(gn,A>2.5?mix(vec3(.52,.20,.56),vec3(.36,.46,.24),step(.6,f)):mix(vec3(.30,.48,.26),uHell,.15+.3*f),L.x);gn=mix(gn,mix(vec3(.06,.32,.40),vec3(.16,.58,.50),f),L.w);${z2(G2.gruen)}
 if(A<.5)fa=${z2(G2.stein, "mix(vec3(.56,.50,.52),mix(vec3(.66,.52,.66),vec3(.34,.38,.66),L.w),L.x+L.w)*(.85+.3*f)")};
 else if(A<3.5)fa=gn;else if(A<4.5)fa=f<.75?vec3(.92,.10,.07):vec3(1.,.44,.08);else if(A<5.5)fa=vec3(1.,.93,.82);
 else if(A<6.5)fa=f<.55?vec3(1.,.50,.14):mix(uA1,vec3(.3,.95,.9),.5);else if(A<7.5)fa=vec3(.42,.22,.12);else if(A<8.5)fa=mix(vec3(.16,.55,.34),vec3(.45,.72,.26),f);else fa=f<.5?vec3(1.,.55,.72):vec3(1.,.94,.86);
${z2(G2.dinge)} v=vec4(daten.y/255.,A,f,lichtfleck(mit.xz));uf=fl;${PV}}`, /* glsl */`varying vec3 w,n,o,fa;varying vec4 v;varying vec2 uf;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){float A=v.y;
 if(A>1.5&&A<2.5){float x=abs(uf.x*2.-1.),y=uf.y,q=fract(y*13.-x*1.3);if(x>.07&&(x>sin(3.14159*min(1.,y*.86+.14))*(1.-abs(q-.45)*.5)||abs(q-.45)>.40-.22*x))discard;}   // Fiederblättchen
 vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n);if(!gl_FrontFacing&&A<2.6&&A>.5)N=-N;
 float dab=texture2D(uRausch,o.xy*.42+o.z*.23).r+texture2D(uRausch,o.zy*.9+o.x*.31).g-1.;vec3 a=fa;float gl=0.;
 if(A<.5){a*=.8+.5*dab;a=mix(a,mix(uDunkel,uHell,.6),smoothstep(.45,.8,N.y+dab*.6)*.8);}
 else if(A>2.5&&A<3.5){vec3 q=o*3.4,z=floor(q);float h=h3(z+floor(v.z*40.));float e=length(fract(q)-.5-(vec3(h,fract(h*7.),fract(h*13.))-.5)*.4);
  vec3 q2=o*8.+dab*1.3,z2=floor(q2);float h2=h3(z2);a*=(.86+.28*h2)*(.64+.62*(1.-smoothstep(.12,.62,length(fract(q2)-.5-(vec3(h2,fract(h2*7.),fract(h2*13.))-.5)*.35))));if(h>.45){float k=1.-smoothstep(.24,.33,e);a=mix(a,(h<.6?uA1:h<.75?uA2:h<.88?vec3(.95,.2,.2):vec3(1.,.95,.88))*1.1,k);}}
 else if(A>3.5&&A<4.5){float y=uf.y*5.,ze=floor(y),m=9.-ze*1.6;vec2 q=vec2((fract(uf.x*floor(m)+ze*.37)-.5)*6.28*sin(max(.2,(5.-y)*.32))/m*2.6,(fract(y)-.5));
  a*=.82+.3*uf.y;a=mix(a,vec3(1.,.96,.88),(1.-smoothstep(.24,.32,length(q)))*step(1.2,y));if(uf.y<.22)a=vec3(1.,.90,.76)*.85;}
 else if(A>5.5&&A<6.5)gl=.5+.35*uNacht;else if(A>7.5&&A<8.5)a*=.8+.3*uf.x;${z2(G2.dingeF)}
 float so=dot(N,uSun),l=smoothstep(.05,.95,N.y*.5+so*.36+.4+dab*.35)*(.35+.65*v.x);
 vec3 sch=mix(a*a*.6,mix(uDunkel,uOben,.35)*.7,.4),c=mix(sch,a*mix(vec3(1.),vec3(1.12,1.03,.86),1.-uNacht),l*(.62+.38*v.w));
 float ra=1.-abs(dot(N,V));if(A>2.5||A<.5)c+=mix(uSonne,a,.3)*ra*ra*ra*smoothstep(-.5,.5,so+N.y*.3)*.6;
 c+=a*uSonne*pow(max(dot(-V,uSun),0.),3.)*(A>.5&&A<3.5?.55:.2)*l;${z2(G2.glanz)}if(gl>0.)c=mix(c,fa*1.25,gl*(.8+.2*sin(uUhr*1.2+v.z*30.)));
 c=mix(c,heldLicht(c,w.xz),.6);gl_FragColor=vec4(nebel(c,w),1.);}`, {}, { side: T.DoubleSide })); me.frustumCulled = false; me.renderOrder = 4; return this.me = me;
  }
  siebe(deko, licht, hof) { // hof(x, z, r, art) meldet Lichthöfe
    let n = 0, l = licht.userData.fest; const I = this.idx.array, Q = licht.userData.idx.array, F = FELD;
    for (const t of this.stueck) { if (!t.da) continue; const dx = t.x - F.x, dz = t.z - F.z, d2 = dx * dx + dz * dz; const w = t.kn ? 85 : t.weit; if (d2 > w * w || !imFeld(t.x, t.y + t.s * .6, t.z, t.s * 1.4 + 1 + .02 * Math.sqrt(d2))) continue;
      if (d2 < t.weit * t.weit && t.zuf * 7 % 1 < .4 + .6 * deko && n + t.n < I.length) { I.set(this.I.subarray(t.i0, t.i0 + t.n), n); n += t.n; }
      if (t.kn) l = this.lichter(t, Q, l); if (t.hof && d2 < 3000) hof(t.x, t.z, t.hofr, t.hof); }
    this.idx.clearUpdateRanges(); this.idx.addUpdateRange(0, n); this.idx.needsUpdate = true; this.g.setDrawRange(0, n); this.me.visible = n > 0; return l;
  }
  // brennende Lichter eines Stücks: anfangs gut die Hälfte, wo es funkelt alle
  lichter(t, Q, l) { const f = .55 + .45 * funkel(t.x, t.z), b = Q.length - l; let k = 0; for (let i = 0; i < t.kn && k < b; i++) if (i * .618 % 1 < f) { Q[l++] = this.fest + t.k0 + i; k++; } return l; }
}

// ---------- Zusammenbau ----------
// Hier stehen Bauten anderer Module: keine Bäume, kein Beiwerk (x, z, r)
const FREI = ZWEI ? W2.FREI2 : [[-22, -157, 14], [-25, -109, 6], [-48, -117, 6], [-77, -105, 5], [-74, -115, 5], [-66, -119.5, 5], [-57, -118, 5], [-52.5, -102, 5], [72, -181, 13], [-16.5, -84, 2.5], [-23.5, -91, 2.5], [-13.5, -110, 2.5], [-18.5, -122, 2.5], [-13.5, -134, 2.5], [-120, 60, 11], [60, -119, 7], [72, -146, 34]];
const gesperrt = (x, z, r) => { for (const f of FREI) if (Math.hypot(x - f[0], z - f[1]) < f[2] + r) return true; for (const [a, b, c, d] of STEGE) if (x > a - 1.5 - r && x < b + 1.5 + r && z > c - 1.5 - r && z < d + 1.5 + r) return true; return false; };
const platzNah = (x, z, r) => PLAETZE.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + r);

export function baueWelt(szene, q = {}) {
  W.uRausch.value = rauschen(); samen = 4242;
  const gruppe = new T.Group(); gruppe.name = "welt"; szene.add(gruppe);
  const bod = boden(), bl = blumen(), ri = rispen(), vo = voegel(9, 26), wa = wasser(),
    wiese = [gras(7, 3, .26, .9, .0013, { zelle: .43, band: [.5, 1.4, 12.5, 15.5], max: 2400, saat: 3 }), gras(6, 2, .38, 1.02, .0017, { zelle: .6, band: [12, 15, 25.5, 30], max: 5000, saat: 5 }), gras(6, 1, .72, 1.25, .0024, { zelle: 1.02, band: [24, 29.5, 54, 62], max: 6000, saat: 9 })];
  gruppe.add(himmel(), bod, ...wiese, bl, ri, vo, wa);
  const land = ZWEI ? W2.binnenwasser({ T, mat, WF: wasserF(1) }) : []; if (ZWEI) { gruppe.add(...land); hindernis({ x: W2.SEE.x, z: W2.SEE.z, r: W2.SEE.r - .2 }); }   // Himmelssee: nicht hineinlaufen

  // ---------- Bäume auf festen Plätzen; jedes Bild kommen nur die sichtbaren in die Puffer ----------
  const MAX = 90, NAH = 25, baeume = [], rnd = zufall(20261), LX = 6.4, probe = { x: 0, z: 0 };
  const gegen = (x, z, r) => { probe.x = x; probe.z = z; return schiebe(probe, r); };
  const setze = (art, x, z, g, o = {}) => { if (ZWEI && art !== 5 && (W2.imBlick(x, z, ARTEN[art].r * g * .8, ARTEN[art].h * g) || W2.schneise(x, z, art === 8))) return null; const b = { x, z, y: hoehe(x, z) - .15, g, dreh: 0, saat: .5, farbe: .3, art, weg: 0, deko: 0, stamm: null, k0: 0, kn: 0, ...o }; baeume.push(b); if (art !== 5) b.stamm = hindernis({ x, z, r: (art === 8 ? 1.5 : art === 6 ? .75 : .5) * g }); return b; };
  // zuerst die alten Riesen: sie stehen wie Tore links und rechts der Wege
  const RW = (G, R) => G[0] * R[0] + G[1] * R[1] + G[2] * R[2] + G[3] * R[3];
  const r2 = zufall(777), riese = (x, z, g) => { if (Math.max(Math.abs(x), Math.abs(z)) > 178 || kahl(x, z) > .02 || hoehe(x, z) < .9 || platzNah(x, z, 3.5) || gesperrt(x, z, 1.5) || gegen(x, z, 2.6)) return; for (const b of baeume) if (Math.hypot(b.x - x, b.z - z) < 8) return; setze(8, x, z, g, { dreh: r2() * 6.283, saat: r2(), farbe: r2() }); };
  for (const w of WEGE) for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], [bx, bz] = w[i], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l;
    for (let s = 4; s < l; s += 9) for (const k of [-1, 1]) { const d = 5.4 + 3.4 * r2(), t = s + 5 * r2(), x = ax + (bx - ax) * t / l + nx * d * k, z = az + (bz - az) * t / l + nz * d * k, G = gegend(x, z), u = r2(), g = .72 + .42 * r2(); if (u < (ZWEI ? RW(G, W2.RIESE_WEG) : G[0] * .26 + G[1] * .34 + G[2] * .1 + G[3] * .85)) riese(x, z, g); } }
  for (let k = 0; k < 420; k++) { const x = r2() * 340 - 170, z = r2() * 340 - 170, G = gegend(x, z), u = r2(), g = .8 + .5 * r2(); if (u < (ZWEI ? RW(G, W2.RIESE_WILD) : G[3] * .55 + G[1] * .16 + G[0] * .1)) riese(x, z, g); }
  for (let j = -30; j < 30; j++) for (let i = -30; i < 30; i++) {
    const x = (i + .15 + .7 * rnd()) * LX, z = (j + .15 + .7 * rnd()) * LX, u = rnd(), saat = rnd(), f = rnd(), dreh = rnd() * 6.283, gr = rnd(), dk = rnd(), G = gegend(x, z), l = G.indexOf(Math.max(...G)), h = hoehe(x, z);
    const hain = Math.sin(x * .07 + 1.7) * Math.sin(z * .063 + .6) + .5 * Math.sin(x * .19 + z * .15), am = Math.max(Math.abs(x), Math.abs(z)) > 165;
    if (u > (am ? (ZWEI ? .44 : .6) : (ZWEI ? W2.DICHTE2 : [.17, .2, .13, .34])[l] + (hain > .25 ? .3 : 0)) || kahl(x, z) > .02 || kahl(x + 2, z) + kahl(x - 2, z) + kahl(x, z + 2) + kahl(x, z - 2) > .2 || h < .9) continue;
    if (platzNah(x, z, 3.5) || gesperrt(x, z, 1.2) || gegen(x, z, 2.6)) continue;
    const art = ZWEI ? W2.baumArt(l, saat) : PAARE[l][l === 2 ? 0 : saat < [.4, .3, 0, .4][l] ? 1 : 0], g = (.62 + .4 * gr) * (art === 6 && !ZWEI ? .75 + .5 * gr * gr : 1); setze(art, x, z, g, { dreh, saat, farbe: f, deko: dk });
  }
  for (const [art, x, z, g, farbe, dreh] of ZWEI ? W2.FEST2 : [[0, 9.5, 112, .95, .5, 0], [2, -12, 116, .8, .3, 0], [3, 24, 98, .8, .3, 0], [0, -27, 97, .9, .1, 0], [4, -106, 47, .9, .3, 0], [4, -89, 21, .85, .7, 2], [4, -112, 84, 1, .2, 1], [4, -88, 98, .9, .6, 3]]) if (!gegen(x, z, .7)) setze(art, x, z, g, { farbe, dreh });
  if (ZWEI) for (const [x, z, g, dreh] of W2.BOEGEN2) setze(5, x, z, g, { y: -2.8, dreh, saat: .4, farbe: .5 }); else setze(5, -112, 104, .3, { y: -.8, dreh: .2, saat: .4, farbe: .5 });
  const satz = ARTEN.map((a, i) => { const m = baumMat(i); return [true, false].map((nah) => {
    const g = a.bau(nah).fertig(), n = i === 5 ? 4 : MAX, ort = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), sorte = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    ort.setUsage(T.DynamicDrawUsage); sorte.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("sorte", sorte); g.instanceCount = 0;
    const me = new T.Mesh(g, m); me.frustumCulled = false; me.visible = false; me.renderOrder = 3; me.name = "baum" + i + (nah ? "nah" : "fern"); gruppe.add(me); return { me, g, ort, sorte, n: 0, max: n };
  }); });

  // ---------- Beiwerk ----------
  const B = new Beiwerk(), r3 = zufall(5150), rf = (a, b) => a + (b - a) * r3();
  const ballonlicht = (st, r, h, n, art) => B.kette(st, Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, w = i * 2.4, y = Math.sin(t * 1.35), c = Math.cos(t * 1.35); return [st.x + Math.cos(w) * r * c * 1.06, st.y + .12 + h * y, st.z + Math.sin(w) * r * c * 1.06]; }), art);
  const dampf = (st, n, gr, r) => B.kette(st, Array.from({ length: n }, () => [st.x + rf(-r, r), st.y + .1, st.z + rf(-r, r)]), 3, gr);
  function pflanze2(x, z, amWeg) { // Überberg: Tabellen aus welt2.js
    const h = hoehe(x, z), ufer = h < .55; if (Math.max(Math.abs(x), Math.abs(z)) > 176 || steg(x, z) > -50 || gesperrt(x, z, .6) || h < -1.3) return;
    if (!ufer && (kahl(x, z) > .06 || platzNah(x, z, amWeg ? -1 : .5)) || ufer && platzNah(x, z, 0) || gegen(x, z, .7) || Math.hypot(hoehe(x + 1, z) - hoehe(x - 1, z), hoehe(x, z + 1) - hoehe(x, z - 1)) > 1.5) return;
    const G = gegend(x, z), l = G.indexOf(Math.max(...G)), u = l === 2 && h > 2.4 ? .6 + .4 * r3() : r3(), f = r3(), s = r3(), [, name, a, b, weit] = (ufer ? W2.UFER2 : W2.PFLANZEN2[l]).find((q) => u <= q[0]), g = rf(a, b); if (W2.imBlick(x, z, .8 * g, 1.2 * g)) return;
    const st = B.dazu(name, x, z, g, f, { weit });
    if (name === "busch" && s < W2.KETTENBUSCH[l]) { ballonlicht(st, .85 * g, 1.1 * g, 26, s < .08 ? 2 : 1); st.hof = -1; st.hofr = 2.6; }
    else if (name === "leucht") { st.hof = f < .55 ? -1 : -2; st.hofr = 2.4; }
    else if (name === "farn" && s < .5) B.dazu("farn", x + rf(-1.1, 1.1), z + rf(-1.1, 1.1), rf(.6, 1.1), s, { weit: 36 });
    else if (name === "scherbe" && s < .6) B.dazu("scherbe", x + rf(-1, 1), z + rf(-1, 1), rf(.5, 1), s, { weit: 40 });
    else if (name === "fels") { if (g > .7) hindernis({ x, z, r: .75 * g }); if (l === 3 && s < .3) dampf(st, 9, 1.9, .3); }
  }
  function pflanze(x, z, amWeg) { if (ZWEI) return pflanze2(x, z, amWeg); // eine passende Pflanze der Gegend
    const h = hoehe(x, z); if (Math.max(Math.abs(x), Math.abs(z)) > 176 || steg(x, z) > -50 || gesperrt(x, z, .6)) return;
    const G = gegend(x, z), l = G.indexOf(Math.max(...G)), u = r3(), f = r3(), s = r3();
    if (h < .5) { if (G[2] < .4 || h < -1.5 || platzNah(x, z, -2)) return;
      if (h < -.4) { if (u < .5) B.dazu("rose", x, z, rf(1, 1.7), f, { y: WASSER, weit: 45 }); }
      else if (u < .62) { B.dazu("schilf", x, z, rf(.85, 1.25), f, { weit: 48 }); if (s < .7) B.dazu("schilf", x + rf(-1, 1), z + rf(-.9, .9), rf(.7, 1.1), s, { weit: 48 }); }
      else if (u < .78) B.dazu("fels", x, z, rf(.4, 1), f, { weit: 60 }); return; }
    if (kahl(x, z) > .06 || platzNah(x, z, amWeg ? -1 : .5) || gegen(x, z, .7)) return;
    const P = [ // Summenwahrscheinlichkeiten: busch, farn, staude, fliege, leucht, fels
      [.34, .40, .62, .70, .73, .95], [.36, .56, .72, .88, .89, 1], [.16, .26, .76, .82, .82, 1], [.24, .56, .58, .70, .94, 1]][l];
    if (u < P[0]) { const g = rf(.75, 1.25), st = B.dazu("busch", x, z, g, f, { weit: 55, hof: 0 }); if (s < [.3, .3, .2, .75][l]) { ballonlicht(st, .85 * g, 1.1 * g, 26, s < .06 ? 2 : 1); st.hof = -1; st.hofr = 2.6; } }
    else if (u < P[1]) { B.dazu("farn", x, z, rf(.9, 1.5), f, { weit: 42 }); if (s < .55) B.dazu("farn", x + rf(-1.1, 1.1), z + rf(-1.1, 1.1), rf(.6, 1.1), s, { weit: 36 }); }
    else if (u < P[2]) B.dazu("staude", x, z, rf(.7, 1.3), f, { weit: 36 });
    else if (u < P[3]) B.dazu("fliege", x, z, rf(.55, s > .85 ? 1.7 : 1), f, { weit: 60 });
    else if (u < P[4]) B.dazu("leucht", x, z, rf(.8, 1.4), f, { weit: 48, hof: f < .55 ? -1 : -2, hofr: 2.4 });
    else if (u < P[5]) { const g = rf(.35, 1.15); B.dazu("fels", x, z, g, f, { weit: 60 }); if (g > .7) hindernis({ x, z, r: .75 * g }); } }
  for (const w of WEGE) for (let i = 1; i < w.length; i++) { const [ax, az] = w[i - 1], [bx, bz] = w[i], l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l; for (let s = 0; s < l; s += 1.7) for (const k of [-1, 1]) { const d = rf(2.7, 4.6), t = s + rf(0, 1.7); pflanze(ax + (bx - ax) * t / l + nx * d * k, az + (bz - az) * t / l + nz * d * k, true); } }
  for (let j = -36; j < 36; j++) for (let i = -36; i < 36; i++) { const x = (i + r3()) * 4.8, z = (j + r3()) * 4.8, h = hoehe(x, z); if (r3() < (h < .6 ? .85 : ZWEI && gegend(x, z)[3] > .5 ? .72 : .42)) pflanze(x, z, false); }
  if (ZWEI) { // Dampf über dem Teich im Glashauswald, Seerosen auf allen dreien
    const D = W2.TEICHE[1]; for (const [x, z] of [[-7.8, -4.2], [8.2, -3.4], [.6, -5.9]]) dampf(B.dazu("fels", D.x + x, D.z + z, rf(.7, 1), r3(), { weit: 60 }), 18, 4.6, 3.4);
    for (const t of W2.TEICHE) for (let k = 0; k < 9; k++) { const w = k * 2.4 + r3(), d = .45 + .35 * r3(); B.dazu("rose", t.x + Math.cos(w) * t.a * d, t.z + Math.sin(w) * t.b * d, rf(.8, 1.5), r3(), { y: t.h, weit: 48 }); }
  }
  for (const b of baeume) if (b.art === 8) for (let k = 0; k < 3; k++) { const w = 1.6 + (k - 1) * 1.1 + rf(-.3, .3), d = rf(2.3, 3.1) * b.g, x = b.x + Math.cos(w) * d, z = b.z + Math.sin(w) * d, u = r3(), f = r3(); // am Fuß der Riesen, auf der sichtbaren Südseite
    if (kahl(x, z) > .06 || gesperrt(x, z, 0) || hoehe(x, z) < .6) continue; u < .5 ? B.dazu("farn", x, z, rf(1, 1.6), f, { weit: 46 }) : u < .72 ? B.dazu("fliege", x, z, rf(.6, 1.2), f, { weit: 60 }) : B.dazu("leucht", x, z, rf(.9, 1.5), f, { weit: 50, hof: f < .55 ? -1 : -2, hofr: 2.6 }); }
  // Lichterketten in einigen Bäumen: Spirale um die Krone, bei Riesen um den Stamm
  for (const b of baeume) { const nahWeg = kahl(b.x + 6, b.z) + kahl(b.x - 6, b.z) + kahl(b.x, b.z + 6) + kahl(b.x, b.z - 6) > .3; if (!(ZWEI ? [0, 1, 2, 3, 4, 8] : [0, 2, 3, 8]).includes(b.art) || r3() > (nahWeg ? .6 : .14)) continue;
    if (b.art === 1 || b.art === 4) { // Bergkiefer als Kegel, Palme um den Stamm (Drehung wie im Baumshader)
      const q1 = [], kie = b.art === 1, c = Math.cos(b.dreh), s = Math.sin(b.dreh);
      for (let i = 0; i < 48; i++) { const t = (i + .5) / 48, w = t * (kie ? 34 : 24), r = kie ? 2.15 * Math.pow(1 - t, .8) + .12 : .42 - .12 * t, m = kie ? 0 : 1.7 * t * t * (3 - 2 * t), x = m + Math.cos(w) * r, z = Math.sin(w) * r; q1.push([b.x + (c * x - s * z) * b.g, b.y + (kie ? 1.7 + 7.7 * t : .4 + 8.2 * t) * b.g, b.z + (s * x + c * z) * b.g]); }
      B.kette(b, q1, r3() < .4 ? 2 : 1, .075); continue; }
    const [ym, rh, rv, n] = b.art === 0 ? [7.6, 3.5, 3.2, 54] : b.art === 2 ? [6.4, 4, 1.9, 60] : b.art === 3 ? [8.4, 2.1, 3.6, 46] : [0, 0, 0, 44], q2 = [];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (b.art === 8) { const w = t * 22, y = 1.6 + t * 9.5, r = 1.42 - .035 * y + Math.exp(-y * .95) * .9; q2.push([b.x + Math.cos(w) * r * b.g, b.y + y * b.g, b.z + Math.sin(w) * r * b.g]); } else { const e = -.75 + 1.6 * t, w = t * 30, c = Math.sqrt(1 - e * e); q2.push([b.x + Math.cos(w) * rh * c * b.g, b.y + (ym + rv * e) * b.g, b.z + Math.sin(w) * rh * c * b.g]); } }
    B.kette(b, q2, r3() < .25 ? 2 : 1, .075); }
  gruppe.add(B.netz());
  const licht = punkte(170, B.ketten); B.fest = licht.userData.fest; B.ketten = null; gruppe.add(licht);
  const sch = schatten(MAX + 60); gruppe.add(sch); const hoefe = []; for (let i = 0; i < 60; i++) hoefe.push([0, 0, 0, 0]); let nh = 0;
  const hof = (x, z, r, art) => { if (nh < 60) { const h = hoefe[nh++]; h[0] = x; h[1] = z; h[2] = r; h[3] = art; } };

  // ---------- Je Bild ----------
  let deko = 1, dicht = 1, ns = 0, weit = 150, neu = true, nMaske = -1, warte = 0; const alt = { x: 1e9, y: 0, z: 0, rx: 0, ry: 0, qu: 0 };
  const fr = new T.Frustum(), pm = new T.Matrix4(), ku = new T.Sphere(), ri3 = new T.Vector3();
  function zeige(b, k, sp, dt) {
    const A = ARTEN[b.art], dx = b.x - k.position.x, dz = b.z - k.position.z, d2 = dx * dx + dz * dz; if (d2 > weit * weit) return; const d = Math.sqrt(d2);
    ku.center.set(b.x, b.y + A.mitte * b.g, b.z); ku.radius = Math.max(A.h * .62, A.r) * b.g * 1.1; if (!fr.intersectsSphere(ku)) return;
    // Bäume zwischen Kamera und Figur ducken sich weg
    const lx = sp.x - k.position.x, lz = sp.z - k.position.z, l2 = lx * lx + lz * lz || 1, t = (dx * lx + dz * lz) / l2, ab = Math.hypot(dx - lx * t, dz - lz * t), breit = b.art === 8 ? (t < .1 ? 5 : 2.4) : A.r * .8, stoert = b.art !== 5 && t > -.35 && t < 1.05 && ab < breit * b.g + 1.1 ? 1 : 0;
    const war = b.weg > .3; b.weg += (stoert - b.weg) * Math.min(1, dt * 7); if (war !== b.weg > .3 && b.kn) neu = true; if (b.weg > .97) return; const g = b.g * (1 - b.weg);
    const s = satz[b.art][d < (b.art === 5 ? 90 : b.art === 8 ? 34 : NAH) ? 0 : 1]; if (s.n >= s.max) return;
    const o = s.n * 4, a = s.ort.array, c = s.sorte.array; a[o] = b.x; a[o + 1] = b.y; a[o + 2] = b.z; a[o + 3] = g; c[o] = b.dreh; c[o + 1] = b.saat; c[o + 2] = b.farbe; c[o + 3] = b.weg; s.n++;
    if (b.art !== 5 && ns < MAX && d < 90) { const f = sch.userData.ort.array, j = ns++ * 4; f[j] = b.x; f[j + 1] = b.z; f[j + 2] = A.r * g; f[j + 3] = A.h * g; }
  }
  function setDeko(d) { deko = Math.min(1, Math.max(0, d)); weit = 86 + 38 * deko; sch.visible = deko > .2; neu = true; }
  setDeko(q.deko ?? 1);
  // Räumt Bäume und Beiwerk in einem Kreis weg (für Bauten, die nach baueWelt dazukommen)
  function raeume(x, z, r) { for (let i = baeume.length - 1; i >= 0; i--) { const b = baeume[i]; if (Math.hypot(b.x - x, b.z - z) < r) { if (b.stamm) b.stamm.an = false; baeume.splice(i, 1); } } for (const t of B.stueck) if (Math.hypot(t.x - x, t.z - z) < r) t.da = false; neu = true; }
  function siebe(k) { // Blickfeld übernehmen und alle Listen neu füllen
    const F = FELD, P = fr.planes; [P[0], P[1], P[2]].forEach((p, i) => { F.e[i * 4] = p.normal.x; F.e[i * 4 + 1] = p.normal.y; F.e[i * 4 + 2] = p.normal.z; F.e[i * 4 + 3] = p.constant; });
    F.x = k.position.x; F.y = k.position.y; F.z = k.position.z; F.rx = ri3.x; F.rz = ri3.z; F.qu = Math.tan(k.fov * PI / 360) * k.aspect; F.tief = Math.max(2, k.position.y - hoehe(k.position.x, k.position.z)) * .5;
    const f = (.35 + .65 * deko) * dicht, R = bod.material.uniforms.uRast.value; R.set(Math.round(F.x / 12) * 12, Math.round(F.z / 12) * 12); bod.userData.siebe(R.x, R.y); wa.userData.siebe(0, 0);
    for (const m of land) { const c = m.geometry.boundingSphere; m.visible = Math.hypot(c.center.x - F.x, c.center.z - F.z) < c.radius + 85; }
    for (const m of wiese) m.userData.siebe(f); bl.userData.siebe(f); ri.userData.siebe(f);
    nh = 0; let l = B.siebe(deko, licht, hof); const Q = licht.userData.idx.array;
    for (const b of baeume) if (b.kn && b.weg < .3) { const dx = b.x - F.x, dz = b.z - F.z; if (dx * dx + dz * dz < 7200 && imFeld(b.x, b.y + 5 * b.g, b.z, 7)) { l = B.lichter(b, Q, l); hof(b.x, b.z + 1.2, (b.art === 8 ? 4.2 : 3.4) * b.g, -1); } }
    licht.userData.idx.clearUpdateRanges(); licht.userData.idx.addUpdateRange(0, l); licht.userData.idx.needsUpdate = true; licht.geometry.setDrawRange(0, l);
  }
  function update(dt, sp, k, G) {
    k.updateMatrixWorld(); W.uUhr.value = (W.uUhr.value + dt) % 5400; U.uSpieler.value.copy(sp); W.uLjetzt.value.set(...G); U.uBasis.value = 1.5;
    k.getWorldDirection(ri3); const hy = ri3.y; ri3.y = 0; ri3.normalize(); W.uBlick.value = Math.round(Math.atan2(ri3.x, -ri3.z) / .0092) * .0092;
    pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    for (const s of satz) { s[0].n = 0; s[1].n = 0; } ns = 0;
    for (const b of baeume) if (b.deko <= .4 + .6 * deko) zeige(b, k, sp, dt);
    for (const [a, b] of satz) if (b.n && b.n < 3 && a.n && a.n + b.n <= a.max) { for (let i = 0; i < b.n * 4; i++) { a.ort.array[a.n * 4 + i] = b.ort.array[i]; a.sorte.array[a.n * 4 + i] = b.sorte.array[i]; } a.n += b.n; b.n = 0; } // spart einen Aufruf
    for (const p of satz) for (let i = 0; i < 2; i++) { const s = p[i]; s.me.visible = s.n > 0; s.g.instanceCount = s.n; if (s.n) for (const a of [s.ort, s.sorte]) { a.clearUpdateRanges(); a.addUpdateRange(0, s.n * 4); a.needsUpdate = true; } }
    // Aussieben erst, wenn sich die Kamera merklich bewegt hat; die Ränder sind breit genug
    warte -= dt; const v = U.uMaske.value?.version ?? 0, qu = k.fov * k.aspect; if (v !== nMaske && warte <= 0) { nMaske = v; neu = true; warte = .25; }
    if (neu || Math.abs(k.position.x - alt.x) + Math.abs(k.position.z - alt.z) + Math.abs(k.position.y - alt.y) > .5 || Math.abs(ri3.x - alt.rx) > .015 || Math.abs(hy - alt.ry) > .015 || Math.abs(qu - alt.qu) > .4) { neu = false; siebe(k); alt.x = k.position.x; alt.y = k.position.y; alt.z = k.position.z; alt.rx = ri3.x; alt.ry = hy; alt.qu = qu; }
    const f = sch.userData.ort.array; let n = ns; for (let i = 0; i < nh; i++, n++) f.set(hoefe[i], n * 4);
    sch.geometry.instanceCount = n; sch.userData.ort.needsUpdate = true;
  }
  return { update, setDeko, setDichte(v) { if (v !== dicht) { dicht = v; neu = true; } }, raeume, groesse(h) { W.uBildH.value = h; neu = true; }, gruppe, baeume };
}

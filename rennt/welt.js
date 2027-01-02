// „Fröbelinchen rennt“ (angepasste Kopie aus farbenwind/welt.js) – die Landschaft: Himmel, Berge, Boden, Gras, Blumen, Bäume, Vordergrund, Vögel, Glühwürmchen.
// Alles läuft endlos mit: Gras und Blumen wickeln sich im Vertexshader um die Kamera, Bäume werden vorn neu gesetzt.
import { laub } from "./malen.js?v=1";
import { T, U, GLSL, farbe, LANDSCHAFTEN, hoehe, ort, yawVon, gabelNah, wegAbstand, klemme, wasserHoehe, winterlich } from "./kern.js?v=1";
import { wegBild, wegRaeumen, wegVorrat } from "./bilder.js?v=2";
import { ARTEN, BESATZ, festlich } from "./welt-formen.js?v=1";
import { paket, artenIn, einziehen, steht } from "./kulisse.js?v=2";

const PI = Math.PI, rnd = Math.random;
let samen = 7; // fester Zufall für die Formen, damit sie bei jedem Start gleich gut aussehen
const zf = () => { samen = (samen * 16807) % 2147483647; return samen / 2147483647; };

// ---------- Eigene Uniforms ----------
export const WELT = {
  uRausch: { value: null },
  uLalt: { value: new T.Vector4(0, 1, 0, 0) }, uLneu: { value: new T.Vector4(0, 1, 0, 0) }, // Boden diesseits/jenseits der Grenze: Reihen, Wiese, Sand, Leuchten
  uMalt: { value: new T.Vector4(1, 1, 1, 0) }, uMneu: { value: new T.Vector4(1, 1, 1, 0) }, // Gras, Grashöhe, Blumen, Schnee
  uBerg: { value: new T.Vector4(0, 1, 0, 0) }, uFern: { value: new T.Vector4(0, 0, 0, 0) }, uWetter: { value: new T.Vector4(0, 0, 0, 0) }, // zeitlich überblendet: Bergform; Meer am Horizont, unter Wasser; Blätter, Schnee, Blasen, Glühwürmchen
  uHimmel: { value: new T.Vector4(.9, .9, .3, 0) }, uMal: { value: new T.Vector4(0, 0, 0, 0) }, uMalF: { value: new T.Color(1, 1, 1) },   // Himmel siehe kern.js; Wahrzeichen: Feld im Bild, aufgetaucht 0..1
  uUhr: { value: 0 }, uBlick: { value: 0 }, uBildH: { value: 1688 },
};

const W = WELT;
const VOR = GLSL + /* glsl */`
uniform sampler2D uRausch;uniform vec4 uLalt,uLneu,uMalt,uMneu,uBerg,uFern,uWetter,uHimmel;uniform float uUhr,uBlick,uBildH;
vec4 land(vec2 p){return mix(uLneu,uLalt,smoothstep(-15.,15.,grenzLage(p)));}
vec4 menge(vec2 p){return mix(uMneu,uMalt,smoothstep(-15.,15.,grenzLage(p)));}
// Die Maske wiederholt sich alle 192 m; außerhalb des gültigen Fensters ist nichts gefärbt.
float maskeW(vec2 p){if(uVoll>.5)return 1.;vec2 d=p-uSpieler.xz;return maske(p)*(1.-smoothstep(82.,94.,abs(d.x)))*smoothstep(-150.,-138.,d.y)*(1.-smoothstep(32.,40.,d.y));}
vec3 zeig(vec3 c,float m){return mix(farblos(c),c,m);}
float feder(float m){float g=smoothstep(.12,.88,m);return 1.-pow(1.-g,1.5)*cos(g*4.7);}
float lichtfleck(vec2 p){return mix(mix(.76,1.05,smoothstep(.38,.58,texture2D(uRausch,p*.0062+vec2(uUhr*.0035,0.)).r)),1.,max(uNacht*.6,max(uFern.y,uPiste)))*buehnenLicht(p);}   // Wolkenschatten ziehen über das Land
float wind(vec2 p,float s){return sin(uUhr*1.5+p.x*.16+p.y*.22)+.45*sin(uUhr*3.3+p.x*.5+s*6.3)+.25*sin(uUhr*.6+p.y*.05);}
vec3 bodenBunt(vec2 p,vec3 N,vec4 L){
 vec4 a=texture2D(uRausch,p*.0085),b=texture2D(uRausch,p*.049+.37);
 float l=dot(N*vec3(1.,.42,1.),uSun)*1.9+.56+(a.r-.5)*.6+(b.g-.5)*.22;
 float dx=lage(p).y;
 float reihe=.5+.5*cos(dx*3.4907);                         // Lavendelreihen, alle 1,8 m
 l-=L.x*(1.-reihe)*.26*(1.-smoothstep(20.,34.,abs(dx)));
 l+=L.z*.11*sin(p.y*1.5+p.x*.55+a.g*16.+b.r*3.);          // Rippel im Sand
 vec3 c=mix(uDunkel,uHell,clamp(l,0.,1.));
 c=mix(c,mix(uA2,uHell,.45),smoothstep(.52,.8,a.b)*(.34-.2*L.z));
 c=mix(c,mix(uA3,uHell,.4),smoothstep(.56,.85,a.g)*.24);
 vec2 s=normalize(uSun.xz);float q=texture2D(uRausch,vec2(dot(p,vec2(-s.y,s.x))*.03,dot(p,s)*.0045+uUhr*.002)).r;
 c+=uSonne*smoothstep(.55,.78,q)*.22*clamp(l+.2,0.,1.)*(1.-.6*uNacht);
 float sn=menge(p).w,sm=smoothstep(1.02-sn,1.3-sn,a.r*.45+b.g*.45+.12);vec3 schnee=mix(mix(uDunkel,vec3(.52,.62,.94)*uTon,.7),vec3(.98,.98,1.)*uTon,clamp(l*1.05,0.,1.));
 c=mix(c,schnee,sm*(1.-.5*L.z));
 // der Weg: heller, weicher Sandpfad mit ausgefranstem Rand und zarten Trittspuren
 float wa=wegAbstand(p),fr=texture2D(uRausch,p*.21).g-.5;float weg=1.-smoothstep(2.75,3.45,wa+fr*.9);
 vec4 w1=texture2D(uRausch,p*vec2(.33,.12)),w2=texture2D(uRausch,p*.43+.2);
 vec3 sand=wegFarbe(l*.5+.42+(b.r-.5)*.5+(w1.r-.5)*.5,wa,b,w2);
 c=mix(c,mix(uDunkel,c,.6),.5*smoothstep(4.3,3.2,wa)*(1.-weg));
 sand=mix(sand,schnee,min(sn,.7)*(.18+.6*smoothstep(1.7,2.9,wa+fr*1.4)));
 if(uPiste>.5){                                             // Skipiste: gewalzter Schnee mit feinen Rillen, Walzbahnen und Carvingspuren
  float x=p.x,rand=8.8+(fr*.9)+.5*sin(p.y*.09),in1=1.-smoothstep(rand-.35,rand+.25,abs(x)),t=length(p-cameraPosition.xz);
  float li=clamp(.30+dot(N*vec3(1.6,.3,1.),uSun)*1.0+(a.r-.5)*.9+(b.g-.5)*.14,0.,1.);
  vec3 blau=mix(vec3(.47,.63,.95),uDunkel,.08)*uTon,hell=mix(vec3(.95,.965,1.),uSonne,.26)*uTon;
  // lange blaue Schatten der Bäume quer über die Piste, dazwischen Sonne
  vec2 sq=vec2(p.x*.035+p.y*.02,p.y*.105-p.x*.055);float schat=smoothstep(.50,.60,texture2D(uRausch,sq).r+.10*(texture2D(uRausch,sq*4.1).g-.5))*.56;li=clamp(li*1.12-schat,0.,1.);
  float rille=sin(x*22.)*smoothstep(26.,5.,t),bahn=fract((x+.2*sin(p.y*.05))/4.4),naht=smoothstep(.035,.0,min(bahn,1.-bahn));
  vec3 pis=mix(blau,hell,clamp(li*.84+.10+rille*(.10+.09*li)-naht*.26+(step(1.,mod((x+.2*sin(p.y*.05))/4.4+20.,2.))-.5)*.07,0.,1.));
  float cs=0.;for(int i=0;i<4;i++){float f=float(i),cx=(f-1.5)*4.1+(1.5+.3*f)*sin(p.y*(.16+.023*f)+f*2.3);cs+=smoothstep(.10+t*.002,.03,abs(abs(x-cx)-.16))*(.6+.4*sin(p.y*.05+f));}
  pis=mix(pis,blau*.93,min(cs,1.)*.5*smoothstep(75.,30.,t));
  vec3 tief=mix(blau,hell,clamp(li*.9+.12+(b.r-.5)*.5+(w2.g-.5)*.25,0.,1.));
  c=mix(tief,pis,in1);c=mix(c,blau*.9,.45*smoothstep(.5,.0,abs(abs(x)-rand-.1)));
  c+=vec3(1.,.97,.9)*step(.80,texture2D(uRausch,p*5.3).g*.6+texture2D(uRausch,p*7.7+.4).r*.5)*(.35+.65*sin(uUhr*3.+p.x*9.+p.y*7.))*(.25+.5*li)*smoothstep(22.,5.,t);}
 else{float lf=lichtfleck(p);c=mix(c,sand,weg)*mix(vec3(lf),vec3(1.),vec3(0.,.05,.16)*step(lf,1.));}
 return c;}
float amWeg(vec2 p){return smoothstep(2.78,3.6,wegAbstand(p));} // 0 auf dem Weg: keine Pflanzen
float amWegRand(vec2 p){return 1.-smoothstep(2.6,4.,wegAbstand(p));}
vec2 wickel(vec2 s,vec2 C,vec2 L){return C+mod(s*L-C+L*.5,L)-L*.5;}
vec4 dunst(vec3 w){vec3 n=nebel(vec3(0.),w);return vec4(n,nebel(vec3(1.),w).r-n.r);} // c*a+rgb
`;
export const mat = (vert, frag, extra = {}, opt = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...W, ...extra }, vertexShader: VOR + vert, fragmentShader: VOR + frag, ...opt });
const PV = "gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);";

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
  const t = new T.DataTexture(d, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

// ---------- Himmel ----------
function himmel() {
  const m = new T.Mesh(new T.SphereGeometry(1, 28, 18), mat(`varying vec3 vd;void main(){vd=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*300.,1.);gl_Position=p.xyww;gl_Position.z*=.99999;}`, /* glsl */`
varying vec3 vd;uniform vec4 uMal;
float streu(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(vd);float el=d.y,s=max(dot(d,uSun),0.);
 vec3 c=himmelFarbe(d);
 float az=atan(d.x,-d.z)*.1591549;
 if(uNacht>.01){vec2 g=vec2(az*330.,asin(clamp(el,-1.,1.))*52.);vec2 z=floor(g);float h=streu(z);
  vec2 v=(vec2(streu(z+7.),streu(z+3.))-.5)*.7;float st=smoothstep(.05+.13*fract(h*37.),.0,length(fract(g)-.5-v))*step(.62,h);
  st*=.65+.35*sin(uUhr*(1.+h*2.)+h*60.);c+=vec3(.85,.92,1.)*st*uNacht*smoothstep(.04,.25,el)*(.35+.65*fract(h*91.))*(1.-smoothstep(.96,.995,s));}
 if(uFern.y>.01){float wi=atan(dot(d.xz,normalize(vec2(-uSun.z,uSun.x))),abs(el-uSun.y-.35)+.12);float st=texture2D(uRausch,vec2(wi*.22+uUhr*.004,.3)).r*texture2D(uRausch,vec2(wi*.41-uUhr*.006,.7)).g;
  vec2 ob=d.xz/(el+.22);float we=1.-abs(texture2D(uRausch,ob*.09+uUhr*.006).r-texture2D(uRausch,ob*.11-uUhr*.005).g)*4.;c+=uSonne*uFern.y*(smoothstep(.2,.42,st)*.34*smoothstep(-.1,.35,el)+pow(max(we,0.),4.)*.3*smoothstep(.18,.6,el));}
 vec3 licht=mix(mix(uSonne,vec3(1.),.4),uHor,.24),schatten=mix(uHor,uOben,.42);
 licht=mix(licht,mix(uHor,uSonne,.45),uNacht*.75);
 if(el>-.02){
  // hohe Schleier, perspektivisch zum Horizont gezogen
  vec2 p=d.xz/(el+.16);
  float a=texture2D(uRausch,p*vec2(.06,.021)+vec2(uUhr*.0016,0.)).r,b=texture2D(uRausch,p*vec2(.19,.05)+vec2(uUhr*.003,.4)).g;
  float f=a*.72+b*.36;float di=(1.-uFern.y)*uHimmel.z*smoothstep(.46,.80,f)*smoothstep(.02,.16,el)*(1.-.45*uNacht);
  c=mix(c,zeig(mix(schatten,licht,smoothstep(.40,.85,f+s*s*.3))+uSonne*pow(s,14.)*.3,uKraft),di*.8);
  // Nordlicht (Winter), nachts dasselbe Band als Milchstraße
  if(uHimmel.w>.01){float n1=texture2D(uRausch,vec2(az*3.+uUhr*.0016,.2)).r,ba=.10+.16*(n1-.4)+.05*(texture2D(uRausch,vec2(az*9.-uUhr*.002,.6)).g-.5),ho=el-ba,st=texture2D(uRausch,vec2(az*17.+n1*1.6,uUhr*.006)).g;
   float vh=smoothstep(-.02,.045,ho)*exp(-max(ho,0.)*9.)*smoothstep(.25,.7,st+.25*n1);c+=mix(vec3(.10,.80,.58),vec3(.55,.36,.95),smoothstep(.02,.16,ho))*vh*uHimmel.w*(1.-uFern.y)*mix(.42,.62,uNacht);}
  // gemalte Haufenwolken: erst die fernen kleinen am Horizont, davor die Türme (wolken.jpg: Licht, Deckung, Lichtkante)
  for(int i=0;i<2;i++){float q=float(i),fu=mix(-.012,mix(-.22,.012,uHimmel.x),q),hh=mix(.135,.315*max(uHimmel.y,.1),q);
   vec2 u=vec2(az*mix(9.,5.,q)+uUhr*mix(.0005,.0011,q)+q*.31+uMal.x*.17,(el-fu)/hh);
   if(u.y<0.||u.y>1.)continue;vec3 k=texture2D(uWolken,u).rgb;float dw=k.g*(1.-uFern.y)*step(.01,uHimmel.x);
   float gl=pow(s,6.);vec3 dk=mix(schatten,mix(uOben,uDunkel,.25),.28*(1.-k.r)),wf=mix(dk,licht*mix(1.,.95,q),smoothstep(.08,.86,k.r));
   wf+=uSonne*k.b*(.16+.75*gl)*(1.-.5*uNacht)+uSonne*gl*(1.-k.r)*.16;
   wf=mix(wf,mix(uHor,uSonne,.25),mix(.45,.55*smoothstep(.55,.02,u.y),q));c=mix(c,zeig(wf,uKraft),dw*mix(.85,.97,q)*(1.-.35*uNacht));}
 }
 // Sonne: kleiner heißer Kern in weichem, warmem Hof. Mond: große Scheibe mit Kratern und Schattenrand
 float wi=acos(min(s,.999999)),sicht=1.-.85*uFern.y;
 c+=zeig(mix(uSonne,vec3(1.,.76,.40),.30*(1.-uNacht)),uKraft)*(.46*exp(-wi*17.)+.07*exp(-wi*6.)*(1.-.7*uWetter.y))*sicht*(1.-.55*min(c,1.))*mix(1.,.6,uNacht);
 float kern=(1.-smoothstep(.0165,.0265,wi))*(1.-uNacht),mond=(1.-smoothstep(.0545,.0575,wi))*uNacht;
 c=mix(c,mix(vec3(1.,.99,.93),mix(uSonne,vec3(1.,.80,.42),.34),smoothstep(.002,.030,wi))*1.2,kern*sicht);
 if(mond>.001){vec3 r=normalize(cross(uSun,vec3(0.,1.,0.)));vec2 mp=vec2(dot(d,r),el-uSun.y)/.056;float kr=texture2D(uRausch,mp*.13+.37).r,k2=texture2D(uRausch,mp*.31+.1).g;
  vec3 mf=mix(vec3(.84,.86,.97),vec3(1.,.985,.93),smoothstep(.36,.56,kr*.75+k2*.25));mf*=.80+.24*smoothstep(-1.1,.5,dot(mp,vec2(.6,.6)));c=mix(c,mf,mond*sicht);}
 // unter dem Horizont: Dunstmeer, in der Lagune Wasser mit Sonnenstraße
 if(el<.004){vec3 n=mix(uNebel,uSonne,.6*pow(s,8.));float t=clamp(-el*7.,0.,1.);
  float lag=uFern.x;vec3 meer=mix(mix(uHor,uOben,.45),uOben*.92+uA2*.12,t);
  vec2 mp=d.xz/max(-el,.004);float gl=texture2D(uRausch,mp*vec2(.02,.006)+vec2(0.,uUhr*.01)).r+texture2D(uRausch,mp*vec2(.05,.013)-vec2(uUhr*.012,0.)).g;
  float str=exp(-pow(abs(atan(dot(d.xz,vec2(-uSun.z,uSun.x)),dot(d.xz,uSun.xz)))*(7.-3.*t),2.));
  meer+=(gl-1.)*.16;meer=mix(meer,mix(uSonne,vec3(1.),.6),smoothstep(.92,1.2,gl+str*.35)*(.2+.8*str));
  c=mix(c,zeig(mix(n,meer,lag),uKraft),smoothstep(.004,-.003,el));}
 c+=(streu(gl_FragCoord.xy)-.5)*.008;
 gl_FragColor=vec4(c,0.);}`, {}, { side: T.BackSide, depthWrite: false }));
  m.frustumCulled = false; m.renderOrder = 20; return m;
}

// ---------- Vier Bergketten ----------
function berge() {
  const S = 260, K = 4, pos = [], idx = [];
  for (let k = 0; k < K; k++) for (let i = 0; i <= S; i++) {
    const b = pos.length / 3; pos.push(i - S / 2, k, 0, i - S / 2, k, 1);
    if (i < S) idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(/* glsl */`varying float vh,vk,vg,vu,vs,vp;varying vec2 vo,vb;varying vec3 vd;
float form(float q,float ph,float k,float f){
 float weich=.5+.26*sin(q*4.3*f+ph)+.2*sin(q*9.7*f-ph*1.4+k)+.07*sin(q*23.*f+ph*2.);
 float spitz=1.-abs(sin(q*5.1*f+ph))*.72;spitz=spitz*.72+.24*(1.-abs(sin(q*12.7*f-ph)))+.06*(1.-abs(sin(q*31.*f+ph)));
 float insel=max(0.,sin(q*3.7*f+ph*1.2)*.7+sin(q*8.9+k*2.)*.42-.12);insel=smoothstep(0.,.55,insel)*(.62+.2*sin(q*17.+k)+.1*sin(q*39.));
 return dot(uBerg,vec4(weich,weich*.6+spitz*.45,insel*.85,spitz*1.12));}
void main(){float st=.0092,k=position.y;float a=uBlick+position.x*st;float q=a+cameraPosition.x*(.0011-.00022*k);float ph=cameraPosition.z*(.00016-.00003*k)+k*3.7;
 float f=1.+.18*k,hoch=form(q,ph,k,f);
 // Welten mit Gipfeln (uBerg.y, uBerg.w) zeigen das Bild gipfel.jpg, die übrigen die gerechneten Hügel. Beim Wechsel sinkt die eine Form weg, dann steigt die andere auf
 float p=smoothstep(.55,.75,uBerg.y+uBerg.w);vp=step(.5,p);hoch=mix(hoch,1.18,vp)*abs(p*2.-1.);vs=(form(q+.012,ph,k,f)-form(q-.012,ph,k,f))*42.;
 float az=atan(uSun.x,-uSun.z);float frei=1.-.35*exp(-pow((a-az)*4.,2.));
 float lag=uFern.x;float unten=mix(-.2+.045*k,-.004,lag);float gr=mix(-.105+.050*k,0.,lag)+mix(.075+.022*k,.03+.022*k,lag)*hoch*frei;
 float e=mix(unten,gr,position.z);vh=position.z;vk=k;vg=gr;vu=unten;vo=vec2(q,e);
 vb=vec2(q*(1.22+.10*k)+k*.37,(e-(gr-(.15+.012*k)))/(.15+.012*k));
 vd=vec3(sin(a),e,-cos(a));float r=300.+70.*k;vec4 c=projectionMatrix*viewMatrix*vec4(cameraPosition+vd*r,1.);c.z=c.w*(.99975+.00005*k);gl_Position=c;}`, /* glsl */`
uniform sampler2D uGipfel;varying float vh,vk,vg,vu,vs,vp;varying vec2 vo,vb;varying vec3 vd;
void main(){vec3 gb=texture2D(uGipfel,vec2(vb.x,1.-clamp(vb.y,.01,.99))).rgb;if(vp>.5&&gb.g<.5)discard;
 vec3 d=normalize(vd);float s=max(dot(d,uSun),0.),f=vk/3.,tief=(vg-vo.y)*22.;   // tief: Tiefe unter dem Grat
 // Flanken: Sonne von rechts, Rippen laufen vom Grat herab. Große Flächen mit klarer Kante, nach hinten blasser
 float tt=max(tief,0.),n1=texture2D(uRausch,vec2(vo.x*1.9+vk*.37,vo.y*2.1)).r-.5;vec2 gx=vec2(vo.x*1.7+vk*.29,.31+vk*.21),gy=vec2(.008+.080*tt,.020*tt);
 float gr1=texture2D(uRausch,gx+gy).r-texture2D(uRausch,gx+gy*vec2(-1.,1.)).r,gr2=texture2D(uRausch,gx*2.3+gy).g-texture2D(uRausch,gx*2.3+gy*vec2(-1.,1.)).g;   // gespiegelt verschobenes Rauschen gibt Grate, die schräg vom Gipfel laufen
 float li=smoothstep(-.20,.20,gr1*1.25+gr2*.30-vs*.55*exp(-tt*1.1)+.05);li=mix(li,smoothstep(.12,.92,gb.r),vp);
 float sn=max(uWetter.y,step(.99,uBerg.w));vec3 dk=mix(mix(mix(uDunkel,uOben,.42),uNebel,.22),mix(uOben,uHor,.35),f*(1.-.4*sn)),hl=mix(mix(uHell,uSonne,.22),mix(uHor,uSonne,.35),.30+.45*f);hl=mix(dk,hl,.80);
 float kap=sn*(1.-smoothstep(-.10,.10,tt-.85-n1*1.8-gr1*2.2));kap=mix(kap,sn*gb.b,vp);
 dk=mix(dk,mix(vec3(.42,.55,.92),uOben,.25)*uTon,kap);hl=mix(hl,mix(vec3(1.,.98,.97),uSonne,.18)*uTon,kap);
 vec3 berg=mix(dk,hl,li*(.85-.25*f));berg+=uSonne*.10*(1.-vp)*exp(-max(tief,0.)*2.2)*(.4+pow(s,4.));
 vec3 n=mix(uNebel,uHor,.4);n=mix(n,uSonne,.45*pow(s,8.));
 float fuss=smoothstep(vu*.55+vg*.45,vg,vo.y);fuss=mix(fuss,smoothstep(.0,.62,vb.y),vp);
 gl_FragColor=vec4(zeig(mix(n,berg,fuss*(.90-(.46-.16*sn)*f)),uKraft),1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 15; return m;
}

// ---------- Wahrzeichen am Horizont: eine Karte links der Sonne, zwischen der zweiten und dritten Bergkette ----------
function wahrzeichen() {
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.5, 1, 0, .5, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
  const m = new T.Mesh(g, mat(/* glsl */`uniform vec4 uMal;varying vec2 u;varying float ve;
void main(){float az=atan(uSun.x,-uSun.z)-.345,a=az+position.x*.185,y=position.y*.222-.004-.25*(1.-smoothstep(0.,1.,uMal.y));u=position.xy+vec2(.5,0.);ve=y;
 vec4 c=projectionMatrix*viewMatrix*vec4(cameraPosition+vec3(sin(a),y,-cos(a))*400.,1.);c.z=c.w*.999825;gl_Position=c;}`, /* glsl */`uniform sampler2D uFerne;uniform vec4 uMal;uniform vec3 uMalF;varying vec2 u;varying float ve;
void main(){float i=floor(uMal.x+.5);vec2 q=(vec2(mod(i,4.),floor(i*.25))+vec2(clamp(u.x,.006,.994),clamp(1.-u.y,.006,.994)))*vec2(.25,.5);
 vec3 k=texture2D(uFerne,q).rgb;if(k.g<.02)discard;
 float ak=smoothstep(.25,.45,k.b)*(1.-smoothstep(.62,.8,k.b)),gl=smoothstep(.7,.92,k.b),li=smoothstep(.02,.95,k.r);
 vec3 dk=mix(uDunkel,uOben,.5),hl=mix(vec3(1.,.96,.90),uSonne,.45)*uTon;hl=mix(hl,mix(hl,uHor,.4),uFern.y);
 vec3 c=mix(dk,hl,li),d=mix(uMalF*mix(dk,vec3(.6),.45),mix(uMalF,uSonne,.18)*1.06*uTon,li);c=mix(c,d,ak);
 vec3 n=mix(uNebel,uHor,.4);c=mix(c,n,mix(.20,.85,smoothstep(.085,.0,ve)));c=mix(c,vec3(1.,.86,.46)*mix(1.,1.25,uNacht),gl*mix(.65,1.,uNacht));
 gl_FragColor=vec4(zeig(c,uKraft),k.g);}`, {}, { transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 15; return m;
}

// ---------- Boden ----------
const SCHATTEN = { uSchBild: { value: null }, uSchMat: { value: new T.Matrix4() }, uSchAn: { value: 0 }, uSchPx: { value: new T.Vector2() } };
const ECKEN = { uEcken: { value: null }, uEckenF: { value: new T.Vector4() }, uEckenAn: { value: 0 } };   // Kontaktschatten der Häuser im Fröbeldorf (lauf-dorf.js)
const wegLeer = (() => { const t = new T.DataTexture(new Uint8Array([206, 180, 144, 255]), 1, 1); t.needsUpdate = true; return t; })(), WEGE = { uWegA: { value: wegLeer }, uWegB: { value: wegLeer }, uWegG: { value: [1e6, 1e6, 1e6, 1e6, 1e6, 1e6] } };   // Wegbelag diesseits und jenseits der Weltgrenze; uWegG: Meter vom Anfang jedes Abschnitts bis zur Grenze (die Halbebene uGrenze trifft auch frühere Wegstücke)
function boden() {
  const xs = [], zs = [];
  for (let i = -24; i <= 24; i++) { const a = Math.abs(i); xs.push(Math.sign(i) * (a <= 15 ? a * 3 : a * 3 + 3 * Math.round((a - 15) ** 2 * .43))); }
  for (let z = 18; z >= -159; z -= 3) zs.push(z);
  const pos = [], idx = [], b = xs.length;
  for (const z of zs) for (const x of xs) pos.push(x, 0, z);
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < b - 1; i++) { const a = j * b + i; idx.push(a, a + 1, a + b, a + 1, a + b + 1, a + b); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(`uniform vec4 uRast;varying vec3 w,n;void main(){w=position;w.xz=uRast.xy+vec2(-uRast.w,uRast.z)*position.x-uRast.zw*position.z;w.y=hoehe(w.xz);n=normale(w.xz);${PV}}`, /* glsl */`
varying vec3 w,n;uniform sampler2D uSchBild;uniform mat4 uSchMat;uniform float uSchAn;uniform vec2 uSchPx;
uniform sampler2D uEcken;uniform vec4 uEckenF;uniform float uEckenAn;
// Schlagschatten von Figur und Hindernissen aus der Schattenkarte von three.js
float schTief(vec2 u){return dot(textureLod(uSchBild,u,0.),vec4(255./256./16777216.,255./256./65536.,255./256./256.,255./256.));}
// Erst sieben weite Proben: sie finden den Werfer, seine Höhe über dem Boden (71 m Tiefe) und den Kontaktschatten. Nur am Rand eines Schattens folgen zwölf feine, je höher der Werfer, desto weicher.
// x Schlagschatten, y Kontakt dicht über dem Boden
vec2 schlag(vec3 p){if(uSchAn<.5)return vec2(0.);vec4 q=uSchMat*vec4(p,1.);q.xyz/=q.w;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return vec2(0.);
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,z=q.z-.0016,n=0.,h=0.,k=0.,s=0.;
 for(int i=0;i<7;i++){float f=float(i),a=g+f*2.4;float d=(z-schTief(q.xy+vec2(cos(a),sin(a))*sqrt((f+.5)/7.)*.0115))*71.;if(d>0.){n+=1.;h+=d;k+=exp(-d*1.6);}}
 if(n<.5)return vec2(0.);h/=n;float r=clamp(.0022+h*.0026,.0022,.0105);
 for(int i=0;i<12;i++){float f=float(i),a=g+1.3+f*2.4;s+=step(schTief(q.xy+vec2(cos(a),sin(a))*sqrt((f+.5)/12.)*r),z);}
 vec2 e=abs(q.xy-.5)*2.;return vec2(s/12.,k/7.)*(1.-smoothstep(.85,.98,max(e.x,e.y)));}
uniform sampler2D uWegA,uWegB;uniform float uWegG[6];
// Lage auf dem Wegstück: x quer (rechts +), y längs. xy das jüngste Stück an dieser Stelle, zw das davor (nur an der Kreuzung, sonst weit weg)
vec4 pfad(vec2 p,out vec2 h,out vec2 gr){vec4 r=vec4(9.,0.,9.,0.);h=vec2(0.);gr=vec2(1e6);for(int i=0;i<6;i++){vec4 g=uSeg[i];vec2 o=p-g.xy;float k=abs(g.z),al=g.z*o.x-(1.-k)*o.y,qu=(1.-k)*o.x+g.z*o.y;if(abs(qu)<3.7&&al<g.w+.3&&al>-uVor[i]-3.6){r=vec4(qu,al,r.xy);h=vec2(g.z,h.x);gr=vec2(uWegG[i]-al,gr.x);}}return r;}
vec2 dreh(float h,vec2 d){return vec2((1.-abs(h))*d.x+h*d.y,(1.-abs(h))*d.y-h*d.x)/vec2(7.2,14.4);}
vec4 belag(vec2 q,float h,vec2 gx,vec2 gy,float neu){vec2 u=vec2(q.x/7.2+.5,-q.y/14.4);gx=dreh(h,gx);gy=dreh(h,gy);return neu<.01?textureGrad(uWegA,u,gx,gy):neu>.99?textureGrad(uWegB,u,gx,gy):mix(textureGrad(uWegA,u,gx,gy),textureGrad(uWegB,u,gx,gy),neu);}
void main(){vec3 N=normalize(n),r=w-cameraPosition;float t=length(r);vec3 V=-r/t;
 vec4 L=land(w.xz);vec2 gx=dFdx(w.xz),gy=dFdy(w.xz);vec3 bunt=bodenBunt(w.xz,N,L);
 vec4 f=texture2D(uRausch,w.xz*.31);float nah=1.-smoothstep(8.,46.,t);
 vec3 gd=texture2D(uGrund,w.xz*.37).rgb;bunt*=1.+(f.g-.5)*(.34-.26*uPiste)*nah;float wa=wegAbstand(w.xz);bunt*=1.+(mix(gd.r,gd.g,smoothstep(3.7,2.9,wa))-.5)*.38*nah*(1.-uPiste);bunt*=1.+((texture2D(uGrund,w.xz*.085).r-.5)*.5+(texture2D(uGrund,w.xz*.021+.3).g-.5)*.5)*(1.-nah)*(1.-uPiste);float wiese=smoothstep(2.95,3.75,wa);bunt=mix(bunt,uDunkel,.16*nah*(1.-L.z)*wiese*(1.-uPiste));
 if(wa<3.7&&uPiste<.5){                                       // gemalter Wegbelag der Welt, liegt in Laufrichtung. Licht und Rand sind im Bild
  vec2 hh,gr;vec4 ab=pfad(w.xz,hh,gr);gr=smoothstep(-1.2,1.2,(f.g-.5)*3.-gr);float fl=lichtfleck(w.xz);
  vec4 b=belag(ab.xy,hh.x,gx,gy,gr.x);float k=smoothstep(2.1,2.9,abs(ab.x))*(1.-smoothstep(2.2,2.9,abs(ab.z)));if(k>.003)b=mix(b,belag(ab.zw,hh.y,gx,gy,gr.y),k);   // Kreuzung: Rand weicht dem ankommenden Weg
  b*=1.-smoothstep(3.25,3.6,wa);float hell=dot(b.rgb,vec3(.35,.5,.15));
  vec3 p=max(mix(vec3(hell),b.rgb,uBelag.w),0.)*uBelag.rgb*uTon*fl*(1.+(f.g-.5)*.16*nah);
  float sn=menge(w.xz).w*step(.01,uPfl.x),de=smoothstep(.60,.40,hell+(f.r-.5)*.8+.3-sn*.35)*sn*b.a;p=mix(p,vec3(.80,.85,.95)*uTon*fl,de);
  p+=(b.rgb*uPfl.w)*smoothstep(.10,.34,max(b.g-b.r,b.r-b.g*1.28))*(.42+.30*sin(uUhr*.9+w.z*.5+w.x*.4));   // Laternenfest: die Fugen glimmen
  float grenze=(1.-b.a)*b.a*4.;bunt=mix(bunt,mix(uDunkel,bunt,.55),.5*smoothstep(3.7,3.0,wa)*(1.-L.z*.6));
  bunt=bunt*(1.-b.a)+p;bunt*=1.-.10*grenze;
  vec3 M=normalize(N+vec3(f.r-.5,0.,f.g-.5)*.22),R=reflect(-V,M);float gl=pow(max(dot(R,normalize(uSun+vec3(0.,.10,0.))),0.),22.);bunt+=mix(uSonne,vec3(1.),.15)*gl*uPfl.z*b.a*smoothstep(.35,.75,hell)*fl*.22;
  bunt=mix(bunt,himmelFarbe(vec3(R.x,abs(R.y),R.z)),pow(1.-max(dot(V,M),0.),4.)*uPfl.z*.13*b.a);}
 {float hg=w.y-w.z*.035,hw=smoothstep(12.,24.,wa)*(1.-uPiste)*(1.-uFern.y*.6);bunt*=mix(vec3(1.),mix(vec3(.78,.84,.98),vec3(1.16,1.09,.98),smoothstep(0.,15.,hg+(f.r-.5)*2.)),hw);}   // Hänge: unten kühl, oben im Licht
 bunt+=uSonne*(.16+.5*pow(max(dot(-V,uSun),0.),6.))*pow(1.-max(dot(N,V),0.),4.);
 if(uFern.y>.01){vec2 kp=w.xz*.13+(f.rg-.5)*.12;float ka=1.-abs(texture2D(uRausch,kp+uUhr*.011).r-texture2D(uRausch,kp*1.17-uUhr*.009+.4).g)*5.;bunt+=uSonne*uFern.y*pow(max(ka,0.),2.)*mix(.13,.28,smoothstep(2.6,3.8,wa))*nah;}
 if(uEckenAn>.5){vec2 q=vec2(w.x-uEckenF.x,uEckenF.y-w.z)*uEckenF.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){float e=textureLod(uEcken,q,0.).r;bunt*=mix(vec3(1.),vec3(.40,.25,.42),e);}}
 {vec2 sl=schlag(w);bunt*=mix(vec3(1.),uSchatt,sl.x*.92)*mix(vec3(1.),uSchatt*.9,min(sl.y*1.25,1.)*.55);}
 float m=maskeW(w.xz),mr=m+(f.r-.5)*.34*step(.004,m)*(1.-m);
 mr=smoothstep(.12,.72,mr);
 float rand=smoothstep(.02,.4,m)*(1.-smoothstep(.45,.95,m));
 vec3 g=farblos(bunt);g=mix(g,mix(vec3(.985,.955,.9),vec3(.50,.54,.70),uNacht),.42);
 vec3 c=mix(g,bunt,mr);
 vec3 rf=mix(uA1,mix(uSonne,vec3(1.),.4),.45+.55*f.g);
 c+=rf*rand*(.4+.5*smoothstep(.55,.8,f.r));
 // nachts glimmen Adern im gefärbten Boden
 c+=uA1*L.w*(1.-amWegRand(w.xz))*m*smoothstep(.06,.0,abs(texture2D(uRausch,w.xz*.021).g-.5))*.35;
 gl_FragColor=vec4(nebel(c,w),1.);}`, { uRast: { value: new T.Vector4(0, 0, 0, -1) }, ...SCHATTEN, ...ECKEN, ...WEGE }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}

// ---------- Gras: Büschel aus gebogenen Halmen ----------
function gras(anzahl, halme, stufen, nah, streuung, gross, breite) {
  const g = new T.InstancedBufferGeometry(), pos = [], halm = [], idx = [];
  for (let h = 0; h < halme; h++) {
    const w = h * 2.4 + zf(), r = Math.sqrt((h + .3) / halme), b = pos.length / 3;
    const hh = [Math.cos(w) * r, Math.sin(w) * r, w + zf() * .6 - .3, (1.05 - .5 * r) * (.7 + .3 * zf())];
    for (let s = 0; s < stufen; s++) { const t = s / stufen; pos.push(-1, t, zf(), 1, t, zf()); halm.push(...hh, ...hh); if (s) idx.push(b + s * 2 - 2, b + s * 2 - 1, b + s * 2, b + s * 2, b + s * 2 - 1, b + s * 2 + 1); }
    pos.push(0, 1, 0); halm.push(...hh); idx.push(b + stufen * 2 - 2, b + stufen * 2 - 1, b + stufen * 2);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("halm", new T.Float32BufferAttribute(halm, 4)); g.setIndex(idx);
  const o = new Float32Array(anzahl * 3); // gleichmäßig streuen (R2-Folge)
  for (let i = 0; i < anzahl; i++) { o[i * 3] = (i * .7548776662 + .1) % 1; o[i * 3 + 1] = (i * .569840291 + .4) % 1; o[i * 3 + 2] = zf(); }
  g.setAttribute("ort", new T.InstancedBufferAttribute(o, 3)); g.instanceCount = anzahl;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 halm;attribute vec3 ort;uniform vec2 uKachel,uMittel,uNah;uniform float uStreu,uGross,uBreite;
varying vec3 vf;
void main(){vec2 q=wickel(ort.xy,uMittel,uKachel);vec2 p=q+halm.xy*uStreu;vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz);
 vec2 e=abs(q-uMittel)/(uKachel*.5);float rand=(1.-smoothstep(.84,1.,max(e.x,e.y)))*smoothstep(uNah.x,uNah.y,dist);
 float t=position.y,m=maskeW(p);vec4 L=land(p),M=menge(p);vec4 a=texture2D(uRausch,p*.02);
 float g=(.2+.42*halm.w)*(.55+.9*a.r)*mix(.42,1.,feder(m))*rand*uGross*(1.-.92*smoothstep(12.,22.,wegAbstand(p))*(1.-uFern.y));   // Hänge bleiben ruhige Flächen
 g*=1.-L.z*(smoothstep(.62,.38,a.g)*.85+.1);g*=1.-.2*L.x;g*=amWeg(p)*M.y*smoothstep(M.x+.04,M.x-.12,fract(ort.z*7.3)*.96);
 vec3 N=normale(p);
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.7,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-hoehe(p)));
 g*=1.-.55*na;
 vec2 dir=vec2(cos(halm.z),sin(halm.z));float bg=wind(p,ort.z);
 float kw=a.b*5.+a.g*2.5;vec2 bieg=dir*(.62-.3*halm.w)+vec2(cos(kw),sin(kw))*.42+vec2(.34,.12)*(bg*.6+.2)+normalize(ab+.001)*na*1.6;
 vec2 sv=normalize(vec2(-r.z,r.x)+dir*.55*dist*.4);
 float br=max(.012+.011*halm.w,dist*uBreite)*(.62+1.7*t-2.2*t*t)*step(.02,g);
 vec3 w=vec3(p.x,hoehe(p),p.y);w.xz+=sv*position.x*br+bieg*t*t*g;w.y+=t*g*(1.-.3*t*length(bieg))-.02;
 vec3 bod=bodenBunt(p,N,L);float nahF=(1.-smoothstep(8.,46.,dist))*(1.-L.z);
 vec3 sp=mix(uHell*mix(vec3(.72,.80,.62),vec3(1.10,1.0,.82),fract(ort.z*11.+halm.w*3.)),uSonne,.04+.18*halm.w)*(.84+.24*ort.z)*lichtfleck(p);sp=mix(sp,mix(uA3,uHell,.5),L.y*.0+L.z*(.15+.55*halm.w));sp=mix(sp,mix(uHell,uA2,.42),L.x*smoothstep(.45,.8,a.b)*.8);
 sp=mix(sp,mix(uHell,uA1,.55),L.w*(.3+.7*halm.w));sp=mix(sp,mix(vec3(.16,.62,.50),vec3(.62,.86,.42),halm.w),uFern.y);sp=mix(sp,vec3(.93,.96,1.)*uTon,min(M.w*1.1,.85));
 vec3 c=mix(mix(bod,uDunkel,.46*nahF),sp,min(1.,t*(.75+.3*t))*(uBreite>.0018?.7:1.));
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),7.);c+=uSonne*geg*t*.42;
 c+=uSonne*max(bg-.7,0.)*t*.12;c+=uA1*L.w*t*t*t*.28;
 float mr=smoothstep(.12,.72,m);vec3 gr=mix(farblos(c),mix(vec3(.985,.955,.9),vec3(.50,.54,.70),uNacht),.42);c=mix(gr,c,mr);
 c+=mix(uA1,uSonne,.6)*m*(1.-m)*1.1*t;
 vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`,
    { uKachel: { value: new T.Vector2(20, 26) }, uMittel: { value: new T.Vector2() }, uNah: { value: new T.Vector2(...nah) }, uStreu: { value: streuung }, uGross: { value: gross }, uBreite: { value: breite } }, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 2; m.userData.voll = anzahl; return m;
}

// ---------- Blumen mit runden Blütenblättern, dazu Rispen (Lavendel, Lupinen, Leuchthalme) ----------
const BLUME_KOPF = /* glsl */`attribute vec4 teil;attribute vec4 ort;uniform vec2 uKachel,uMittel;varying vec3 vf;`;
function streu(g, n) {
  const o = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { o[i * 4] = (i * .7548776662 + .33) % 1; o[i * 4 + 1] = (i * .569840291 + .71) % 1; o[i * 4 + 2] = zf(); o[i * 4 + 3] = zf(); }
  g.setAttribute("ort", new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
}
function blumen(anzahl) {
  const g = new T.InstancedBufferGeometry(), pos = [], teil = [], idx = [];
  const P = (x, y, z, art, hell, t = 0, s = 0) => { pos.push(x, y, z); teil.push(art, hell, t, s); return pos.length / 3 - 1; };
  // teil.x: 0 Stiel, 1 Blütenblatt, 2 Mitte, 3 Laubblatt
  const B = 5;
  for (let b = 0; b < B; b++) {
    const w = b / B * 2 * PI, c = Math.cos(w), s = Math.sin(w), hoch = b % 2 ? .05 : 0;
    const q = [[.12, 0, .02], [.46, -.35, .14], [.82, -.39, .2], [1.05, -.16, .16], [1.05, .16, .16], [.82, .39, .2], [.46, .35, .14]].map(([r, v, h], i) => P(c * r - s * v, h + hoch, s * r + c * v, 1, i ? .72 + r * .3 : .5));
    const m = P(c * .62, .09 + hoch, s * .62, 1, .86);
    for (let i = 0; i < 7; i++) idx.push(m, q[i], q[(i + 1) % 7]);
  }
  const top = P(0, .22, 0, 2, 1.15); const ring = []; for (let i = 0; i < 6; i++) ring.push(P(Math.cos(i * PI / 3) * .24, .1, Math.sin(i * PI / 3) * .24, 2, .8));
  for (let i = 0; i < 6; i++) idx.push(top, ring[i], ring[(i + 1) % 6]);
  const st = [P(-1, 0, 0, 0, .5, 0), P(1, 0, 0, 0, .5, 0), P(-1, 0, 0, 0, .7, .5), P(1, 0, 0, 0, .7, .5), P(-1, 0, 0, 0, .9, 1), P(1, 0, 0, 0, .9, 1)];
  idx.push(st[0], st[1], st[2], st[2], st[1], st[3], st[2], st[3], st[4], st[4], st[3], st[5]);
  for (const s of [-1, 1]) { const a = P(0, 0, 0, 3, .55, .12, s), b = P(.5, .11, 0, 3, .9, .3, s), c = P(.5, -.11, 0, 3, .7, .3, s), d = P(1, 0, 0, 3, 1, .34, s); idx.push(a, b, c, b, d, c); }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("teil", new T.Float32BufferAttribute(teil, 4)); g.setIndex(idx); streu(g, anzahl);
  const m = new T.Mesh(g, mat(BLUME_KOPF + /* glsl */`
void main(){vec2 p=wickel(ort.xy,uMittel,uKachel);vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz);
 vec2 e=abs(p-uMittel)/(uKachel*.5);float m=maskeW(p);vec4 L=land(p),a=texture2D(uRausch,p*.017);
 float da=smoothstep(.32,.5,a.g)+step(.6,ort.z);da=min(da,1.)*(1.-.5*L.z*step(.5,ort.w))*step(ort.w*.98,menge(p).z);
 float g=amWeg(p)*feder(m)*da*(1.-smoothstep(.85,1.,max(e.x,e.y)))*smoothstep(1.4,2.6,dist);
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.5,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-hoehe(p)));
 float h=(.34+.4*ort.w)*g*(1.-.5*na),k=(.075+.07*ort.z*ort.z)*g*(1.+dist*.03);
 float bg=wind(p,ort.z);vec2 bi=(vec2(cos(ort.z*40.),sin(ort.z*40.))*.25+vec2(.3,.1)*bg*.6)*h+normalize(ab+.001)*na*.4;
 vec3 fuss=vec3(p.x,hoehe(p),p.y),w;float t=teil.z;vec2 sv=normalize(vec2(-r.z,r.x));
 vec3 zu=normalize(vec3(-r.x,0.,-r.z));
 vec3 oben=normalize(vec3(bi.x*1.2,.8,bi.y*1.2)+zu*.75+vec3(sin(ort.w*50.),0.,cos(ort.w*50.))*.3);
 vec3 sx=normalize(cross(oben,vec3(.13,.2,1.))),sz=cross(sx,oben);float dr=ort.z*20.,cd=cos(dr),sd=sin(dr);
 vec3 kopf=fuss+vec3(bi.x,h,bi.y);
 if(teil.x<.5){w=fuss+vec3(bi.x*t*t,h*t,bi.y*t*t);w.xz+=sv*position.x*max(.011,dist*.0009)*step(.01,g);}
 else if(teil.x>2.5){w=fuss+vec3(bi.x*t*t,h*t,bi.y*t*t);w.xz+=(sv*teil.w*position.x+zu.xz*.2*position.x)*h*.55;w.y+=position.y*h*.8+position.x*h*.16;}
 else{vec3 o=position;o.xz=mat2(cd,sd,-sd,cd)*o.xz;w=kopf+(sx*o.x+oben*o.y+sz*o.z)*k;}
 float wahl=fract(ort.z*.42+a.b*2.6+a.r);
 vec3 bl=wahl<.36?uA1:wahl<.7?uA2:uA3;bl=mix(bl,mix(uSonne,vec3(1.),.6),step(.8,ort.w)*.75);
 vec3 mi=wahl<.36||ort.w>.8?mix(uA2,uSonne,.35):mix(uSonne,uA1,.25);
 vec3 gr=mix(uDunkel,uHell,.8)*1.05;
 vec3 c=teil.x<.5||teil.x>2.5?gr*teil.y*1.05:teil.x>1.5?mi*teil.y:mix(mix(bl,uDunkel,.35),bl,teil.y)*(.86+.2*teil.y);
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),6.);c+=(teil.x>.5?mix(bl,uSonne,.6):uSonne*.5)*geg*.4;
 if(teil.x>.5&&teil.x<2.5)c+=bl*L.w*.4;
 c=zeig(c,smoothstep(.1,.6,m));vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`,
    { uKachel: { value: new T.Vector2(20, 26) }, uMittel: { value: new T.Vector2() } }, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 1; m.userData.voll = anzahl; return m;
}
function rispen(anzahl) {
  const g = new T.InstancedBufferGeometry(), pos = [], teil = [], idx = [];
  // Stiel und fünf Quirle, jeder ein nach oben offener Kelch mit heller Mitte
  const P = (x, h, hell) => { pos.push(x, h, 0); teil.push(h, hell, 0, 0); return pos.length / 3 - 1; };
  { const a = P(-.05, 0, 1), b = P(.05, 0, 1), c = P(-.04, .39, 1), d = P(.04, .39, 1); idx.push(a, b, c, c, b, d); }
  for (let i = 4; i >= 0; i--) {
    const y = .43 + i * .115, b = [.3, .4, .38, .3, .19][i], h = .17 - i * .012;
    const m = P(0, y + h * .5, 1.16), u = P(0, y - .02, .66), l = P(-b, y + h * .62, .84), r = P(b, y + h * .66, .98), li = P(-b * .42, y + h * 1.12, 1.02), re = P(b * .42, y + h * 1.12, 1.12);
    idx.push(m, u, r, m, r, re, m, re, li, m, li, l, m, l, u);
  }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("teil", new T.Float32BufferAttribute(teil, 4)); g.setIndex(idx); streu(g, anzahl);
  const m = new T.Mesh(g, mat(BLUME_KOPF + /* glsl */`
void main(){vec2 p=wickel(ort.xy,uMittel,uKachel);vec4 L=land(p);
 vec4 la=lage(p);float dx=la.y;float rx=(floor(dx/1.8+.5))*1.8+(ort.z-.5)*.62;p+=la.zw*(rx-dx)*step(.5,L.x);
 vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz);vec4 a=texture2D(uRausch,p*.013+.2);
 vec2 e=abs(wickel(ort.xy,uMittel,uKachel)-uMittel)/(uKachel*.5);float m=maskeW(p);
 float da=dot(L,vec4(1.,step(.8,ort.w)*smoothstep(.45,.55,a.r),step(.86,ort.w),step(.72,ort.w)));
 float g=amWeg(p)*mix(.3,1.,feder(m))*da*mix(step(ort.z*.98,menge(p).z),1.,L.x)*(1.-smoothstep(.85,1.,max(e.x,e.y)))*smoothstep(1.4,2.8,dist);
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.5,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-hoehe(p)));
 float h=(.5+.35*ort.z+.35*L.y+.75*L.z+.45*L.w)*g*(1.-.5*na),t=teil.x;
 float bg=wind(p,ort.z);vec2 bi=(vec2(cos(ort.z*40.),sin(ort.z*40.))*.28+vec2(.3,.1)*bg*.6)*h+normalize(ab+.001)*na*.4;
 vec3 w=vec3(p.x,hoehe(p),p.y);vec2 sv=normalize(vec2(-r.z,r.x));
 w.xz+=bi*t*t+sv*position.x*(.13+dist*.0042)*g;w.y+=t*h;
 vec3 bl=mix(uDunkel,uHell,.45+.6*t);bl=mix(bl,mix(uA2,uSonne,.4),smoothstep(.6,1.,t)*.45);bl=mix(bl,vec3(.95,.97,1.)*uTon,menge(p).w*.7*t);
 bl=bl*L.x+mix(uA3,uA1,step(.9,ort.w)*.9)*L.y*(.85+.3*t)+mix(uHell,vec3(1.),.5)*L.z+mix(uA1,uA2,step(.88,ort.w))*(.7+.6*t)*L.w;
 vec3 c=t<.4?mix(uDunkel,uHell,.5)*.95:bl*teil.y;
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),6.);c+=mix(uSonne,uHell,.3)*geg*t*.4;
 float mr=smoothstep(.12,.7,m);vec3 gr=mix(farblos(c),mix(vec3(.985,.955,.9),vec3(.50,.54,.70),uNacht),.3);c=mix(gr,c,mr);
 vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`,
    { uKachel: { value: new T.Vector2(20, 26) }, uMittel: { value: new T.Vector2() } }, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 1; m.userData.voll = anzahl; return m;
}

// ---------- Vordergrund: große Blattpflanzen links und rechts dicht an der Kamera ----------
function vordergrund(n) {
  const g = new T.InstancedBufferGeometry(), pos = [], halm = [], idx = [];
  for (let h = 0; h < 8; h++) {
    const w = h * 2.4, b = pos.length / 3, hh = [w, .6 + .4 * zf(), zf()], S = 7;
    for (let s = 0; s <= S; s++) { const t = s / S, br = Math.sin(PI * Math.min(1, t * .93 + .07) ** .8); for (const x of [-1, 0, 1]) { pos.push(x * br, t, x ? 0 : 1); halm.push(...hh); } if (s) { const a = b + s * 3; idx.push(a - 3, a - 2, a, a, a - 2, a + 1, a - 2, a - 1, a + 1, a + 1, a - 1, a + 2); } }
  }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("halm", new T.Float32BufferAttribute(halm, 3)); g.setIndex(idx); streu(g, n);
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec3 halm;attribute vec4 ort;uniform vec2 uKachel,uMittel;varying vec3 vf;
void main(){vec2 p=wickel(ort.xy,uMittel,uKachel);vec3 r=vec3(p.x,0.,p.y)-cameraPosition;
 vec2 e=abs(p-uMittel)/(uKachel*.5);float m=maskeW(p);vec4 L=land(p);
 float tief=max(-r.z,0.);
 float frei=smoothstep(1.7+tief*.05,2.5+tief*.09,abs(p.x-uSpieler.x))*smoothstep(1.2,2.4,abs(r.x)+.1*tief)*(r.z>0.?smoothstep(6.,8.,r.z):1.);
 float g=frei*smoothstep(3.9,5.2,wegAbstand(p))*(1.-smoothstep(.8,1.,max(e.x,e.y)))*mix(.5,1.,feder(m))*(.95+.7*ort.z)*(1.-.35*L.z);
 float t=position.y;vec2 dir=vec2(cos(halm.x+ort.w*6.3),sin(halm.x+ort.w*6.3));float bg=wind(p,ort.w);
 float lg=g*halm.y;vec3 w=vec3(p.x,hoehe(p)-.05,p.y);
 vec2 au=dir*(.75*t+.35*t*t)*lg+vec2(.3,.1)*bg*t*t*.22*lg;w.xz+=au+vec2(-dir.y,dir.x)*position.x*.115*g;
 w.y+=lg*(1.45*t-.85*t*t)-position.z*.03*g;
 vec3 gr=mix(uDunkel,uHell,.18+.5*t+.14*halm.z);gr=mix(gr,mix(uA3,uDunkel,.4),.25*L.z+.3*L.x*halm.z);
 gr*=position.z>.5?.82:1.06;
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),3.);gr+=uSonne*(geg*.35+.12*abs(position.x))*t;
 gr+=uA1*L.w*.4*t*t;
 vec3 c=zeig(gr,smoothstep(.1,.7,m));vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`,
    { uKachel: { value: new T.Vector2(16, 22) }, uMittel: { value: new T.Vector2() } }, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 0; m.userData.voll = n; return m;
}

// ---------- Ein Material für alle Pflanzen, Tiere und Bauten (Formen und Farben: welt-formen.js) ----------
// ort: Lage und Größe, sorte: Drehung und Farbton der Instanz. daten.x = Art der Ecke, siehe welt-formen.js
export const dingMat = () => mat(/* glsl */`attribute vec4 daten,ort,sorte;attribute vec3 farb;varying vec3 w,n,o,fa,fs;varying vec4 v;varying float sn;
void main(){float m=maskeW(ort.xz),ty=daten.x,wd=(ty>10.5?0.:max(daten.z,0.))*(1.+1.5*uFern.y),saat=fract(sorte.x*3.7);
 vec3 q=position;n=normal;
 if(ty>4.5&&ty<5.5){float a=uUhr*.55+saat*6.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));q.y-=daten.w;q.xy=r*q.xy;q.y+=daten.w;n.xy=r*n.xy;}
 float bg=wind(ort.xz,saat);q.xz+=vec2(.16,.07)*bg*wd*(q.y*.06)+.035*wd*sin(uUhr*mix(2.6,1.3,uFern.y)+position.yx*2.3+position.z);
 float c=cos(sorte.x),s=sin(sorte.x);
 if(ty>10.5){vec2 zu=uSpieler.xz-ort.xz;float ab=length(zu);zu=vec2(c*zu.x+s*zu.y,c*zu.y-s*zu.x);
  if(ty<11.5){float g=smoothstep(30.,20.,ab),a=mix(.3*sin(uUhr*.7+saat*6.),clamp(atan(zu.y,zu.x-daten.w*ort.w),-1.3,1.3),g);mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));q.x-=daten.w;q.xz=r*q.xz;q.x+=daten.w;n.xz=r*n.xz;}   // Kopf schaut zur Figur
  else{float e=daten.w,p=1.-smoothstep(7.,15.+4.*e,ab),f=min(1.,p*7.),l=abs(daten.z),u=e*40.+saat*6.;q+=vec3(l*f,l*f*.9*sin(uUhr*26.+u),daten.z*f);q+=vec3(cos(e*17.)*5.,7.,sin(e*17.)*5.)*pow(p,1.4);q.y+=(1.-f)*.07*max(0.,sin(uUhr*5.+u)*sin(uUhr*.9+u));}   // Vogel fliegt auf
  ty=0.;}
 if(daten.z<0.&&daten.x<10.5){float b=floor(-daten.z*.25),l=-daten.z-b*4.,ph=saat*6.3,na=1.-smoothstep(5.,14.,distance(uSpieler.xz,ort.xz));   // eigene Bewegung: 0 pendeln, 1 hüpfen, 2 flügeln, 3 ducken, 4 auftauchen, 5 schweben
  if(b<.5)q.x+=l*sin(uUhr*1.7+ph+position.y*.35);
  else if(b<1.5)q.y+=l*mix(.45*max(0.,sin(uUhr*4.7+ph)*sin(uUhr*.8+ph)),abs(sin(uUhr*5.2+ph)),na);
  else if(b<2.5)q.y+=l*mix(.6*sin(uUhr*1.7+ph),sin(uUhr*11.+ph),na*(1.-uFern.y));
  else if(b<3.5)q.y+=l*(.07*sin(uUhr*1.9+ph)-na);
  else if(b<4.5)q.y+=l*(na+.07*sin(uUhr*1.9+ph));
  else q.y+=l*sin(uUhr*1.4+ph-position.x*.7);}
 q.xz=mat2(c,s,-s,c)*q.xz;n.xz=mat2(c,s,-s,c)*n.xz;
 w=ort.xyz+q*ort.w;o=position;if(ty>8.5&&ty<9.5){float ze=floor(daten.w*.25),ec=daten.w-ze*4.;o=vec3((vec2(step(.5,ec)*step(ec,2.5),step(1.5,ec))+vec2(mod(ze,2.),floor(ze*.5)))*.5,0.);}if((ty>.5&&ty<1.5)||ty>9.5){o.xz=mat2(c,s,-s,c)*o.xz;o*=ort.w;}fa=farb;float gl=0.;sn=menge(ort.xz).w;
 bool laub=(ty>.5&&ty<2.5)||(ty>7.5&&ty<9.5);if(laub){fa*=sorte.yzw;fa=mix(vec3(dot(fa,vec3(.3,.59,.11))),fa,.80);}if(ty>1.5&&ty<2.5)fa=mix(fa,uSonne*sorte.yzw,.10+.12*fract(position.x*7.3));
 if(ty>2.5&&ty<3.5)gl=1.;else if(ty>6.5&&ty<7.5){gl=1.;fa*=1.12+.3*sin(uUhr*2.4+daten.w*6.283);}else if(ty>7.5&&ty<8.5)gl=.75;
 if(gl>0.||(ty>5.5&&ty<8.5))sn=0.;else fa*=uTon*mix(lichtfleck(ort.xz),1.,.4);
 fs=mix(fa*fa*.74,mix(uDunkel,uOben,.4),.2);if(ty<.5||ty>9.5)fs=mix(fa*.76,uDunkel,.13);if(ty<.5&&(daten.w>2.5||daten.x>10.5))fs=mix(fa*.9,uDunkel,.10);if(ty>.5&&ty<2.5&&daten.w>.5)fs=mix(fa*mix(vec3(.62,.70,.80),vec3(1.),fa),uDunkel,.12);
 v=vec4(daten.y,smoothstep(.08,.75,m),gl,ty<.5?(daten.x>10.5?.3:daten.w*.1):ty);fa+=uSonne*m*(1.-m)*1.3*step(.5,ty);
 ${PV}}`, /* glsl */`varying vec3 w,n,o,fa,fs;varying vec4 v;varying float sn;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n);float fest=v.w<.5||(v.w>3.5&&v.w<8.5)||v.w>9.5?1.:0.,karte=0.,blk=1.;
 if(v.w>8.5&&v.w<9.5){vec3 q=texture2D(uBlatt,o.xy).rgb;if(q.b<mix(.5,.26,smoothstep(12.,60.,t)))discard;karte=1.;blk=q.r;fest=q.g;}
 float dab=texture2D(uRausch,o.xy*.105+o.z*.063).r+texture2D(uRausch,o.zy*.24+o.x*.11).g-1.;
 vec3 a=fa,sch=fs;float tief=0.;
 if(karte>.5){tief=(blk-.80)*1.6;a*=.62+.62*fest;a=mix(a,a*a*1.1+uSonne*.12,step(.8,fest)*.3);fest=0.;dab=0.;}
 if(v.w>.25&&v.w<.5)dab*=.22;
 if(v.w<.25){vec3 an=abs(N);float x=step(an.z,an.x),fl=step(max(an.x,an.z)*.9,an.y);vec2 q=mix(vec2(mix(o.x,o.z,x),-o.y),o.xz,fl);float ri;   // Putz und Fels, Holz, Dachziegel
  if(v.w<.05)ri=texture2D(uBau,q*.23).b*.75+texture2D(uBau,q*.61+.3).b*.25;
  else if(v.w<.15)ri=texture2D(uBau,q*vec2(.7,.33)).r;
  else ri=mix(texture2D(uBau,vec2(o.z,abs(o.x)*.7-o.y*.75)*.42).g,texture2D(uBau,q*.6).r,step(.8,an.z));
  a*=.30+1.36*ri;sch*=.45+1.06*ri;dab*=.35;}
 if(v.w>9.5){float ri=mix(texture2D(uGrund,o.xy*vec2(.55,.34)).b,texture2D(uGrund,o.zy*vec2(.55,.34)).b,smoothstep(.35,.65,abs(N.x)));a*=.45+1.1*ri;sch*=.55+.9*ri;dab*=.3;}
 if(v.w>.5&&v.w<1.5){vec2 bw=blattwerk(o*.55,N,1.4*(1.-smoothstep(30.,80.,t)));tief=(bw.x-.52)*(1.-smoothstep(50.,110.,t));a*=.86+.30*bw.y;a=mix(a,a*a*1.1+uSonne*.12,step(.8,bw.y)*.35);dab*=.2;}
 if(v.w>3.5&&v.w<4.5){float ri=texture2D(uRausch,vec2(atan(n.x,n.z)*.09,o.y*.42)).g;a=mix(a,vec3(.2,.17,.22),smoothstep(.6,.68,ri));}
 if(v.w>5.5&&v.w<6.5){float st=texture2D(uRausch,vec2(o.z*.3,o.y*.045+uUhr*.3)).g*.6+texture2D(uRausch,vec2(o.z*.7,o.y*.09+uUhr*.5)).r*.5;a=mix(mix(uOben,vec3(.45,.8,.88),.7),vec3(1.),smoothstep(.38,.7,st));sch=a*.85;}
 float weiss=sn*smoothstep(.32,.72,N.y+dab*.45)*mix(1.,smoothstep(.45,.85,blk),karte);a=mix(a,vec3(.97,.98,1.)*uTon,weiss);sch=mix(sch,vec3(.60,.69,.95)*uTon,weiss);
 float so=dot(N,uSun);
 float l=N.y*.56+so*.34+.44+dab*.52*(1.-.65*fest)+tief*.95;l=smoothstep(.08,.95,l)*(.45+.55*v.x);
 vec3 c=mix(sch,a,l);c*=.8+.24*v.x;
 float ra=1.-abs(dot(N,V));
 c+=mix(uSonne,a,.4)*ra*ra*ra*smoothstep(-.55,.5,so+N.y*.35)*.58*(1.-.5*uNacht)*(1.-.5*fest);
 c+=(a*.6+uSonne*.4)*pow(max(dot(-V,uSun),0.),5.)*.24*(1.-fest*.7)*(.4+l);
 c=mix(c,fa*(1.04+.10*sin(uUhr*1.3+o.x)),v.z*(.62+.38*uNacht));
 vec3 g=mix(farblos(c),mix(vec3(.96,.93,.88),vec3(.48,.52,.68),uNacht),.28);
 gl_FragColor=vec4(nebel(mix(g,c,v.y),w),1.);}`, {}, { side: T.DoubleSide });

// ---------- Wasser: See am Hang, im Winter zugefroren. Liegt nur dort hoch, wo das Ufer abfällt ----------
function wasser() {
  const pos = [], idx = [], Z = 46; const X = [-175, -90, -45, -24, -12, 0, 12, 24, 45, 90, 175], B = X.length; for (let i = 0; i <= Z; i++) for (let j = 0; j < B; j++) { const b = pos.length / 3; pos.push(X[j], 0, 14 - i * 4); if (i && j) idx.push(b - B - 1, b - B, b - 1, b - 1, b - B, b); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(/* glsl */`uniform vec4 uRast;varying vec3 w;void main(){w=vec3(0.);w.xz=uRast.xy+vec2(-uRast.w,uRast.z)*position.x-uRast.zw*position.z;vec2 h=mix(uGel.zw,uGel.xy,smoothstep(-22.,22.,grenzLage(w.xz)));
 w.y=w.z*.035-2.4-9.*smoothstep(-.35,.0,seite(lage(w.xz),h));${PV}}`, /* glsl */`varying vec3 w;uniform float uEis;
void main(){float ti=w.y-hoehe(w.xz);if(ti<-.05)discard;vec3 r=w-cameraPosition;float t=length(r);vec3 V=r/t;
 vec2 p=w.xz;float a=texture2D(uRausch,p*vec2(.05,.11)+vec2(uUhr*.012,uUhr*.02)).r,b=texture2D(uRausch,p*vec2(.13,.31)-vec2(uUhr*.018,uUhr*.012)).g;
 vec3 N=normalize(vec3((a-.5)*.22+(b-.5)*.16,1.,(b-.5)*.3)*vec3(1.-.8*uEis,1.,1.-.8*uEis));
 vec3 R=reflect(V,N);R.y=abs(R.y);vec3 sp=himmelFarbe(normalize(R));float fr=.25+.75*pow(1.-max(dot(-V,N),0.),3.);
 vec3 flach=mix(uA2,uHell,.30),mitte=mix(uA2,uOben,.45),grund=mix(uOben,uDunkel,.30+.3*uNacht);float tk=ti+(a-.5)*1.2;
 vec3 tief=mix(mix(flach,mitte,smoothstep(.25,1.5,tk)),grund,smoothstep(1.5,5.,tk));vec3 c=mix(tief,sp,fr*mix(.42,.34,smoothstep(10.,90.,t)));
 float bahn=pow(max(dot(normalize(vec3(R.x,.08,R.z)),normalize(vec3(uSun.x,.08,uSun.z))),0.),18.);c+=uSonne*(smoothstep(.70,.80,a*.5+b*.5+.20*bahn)*.75+.10*bahn);
 c+=vec3(.10,.13,.13)*smoothstep(.05,.0,abs(a-.52)-.012)*(1.-.6*uNacht);   // weiche Wellenlinien
 float wl=ti+(b-.5)*.4+.10*sin(uUhr*1.2+p.y*.3),s=max(smoothstep(.40,.05,wl),.6*smoothstep(.12,.04,abs(wl-.85-.12*sin(uUhr*.8))));vec3 schaum=mix(vec3(1.),uSonne,.2)*uTon;
 vec3 eis=mix(vec3(.56,.76,.95),vec3(.86,.94,1.),smoothstep(.3,.75,a))*uTon;eis=mix(eis,sp,.35*fr);eis+=smoothstep(.035,.0,abs(texture2D(uRausch,p*.035).g-.5))*.35;eis=mix(eis,vec3(.97,.98,1.)*uTon,smoothstep(.55,.72,texture2D(uRausch,p*.02+.3).r));
 c=mix(mix(c,schaum,s*.8),mix(eis,vec3(.97,.98,1.)*uTon,smoothstep(1.,.1,ti)),uEis);
 float m=maskeW(p);gl_FragColor=vec4(nebel(mix(farblos(c),c,smoothstep(.1,.7,m)),w),1.);}`, { uRast: { value: new T.Vector4(0, 0, 0, -1) }, uEis: { value: 0 } }, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 6; m.visible = false; return m;
}

// ---------- Weiche Schlagschatten der Bäume, zur Kamera hin ----------
function schatten(max) {
  const g = new T.InstancedBufferGeometry(), pos = [], idx = [];
  for (let i = 0; i <= 9; i++) for (let j = 0; j <= 2; j++) { pos.push(j - 1, i / 9, 0); if (i && j) { const a = i * 3 + j; idx.push(a, a - 1, a - 3, a - 3, a - 1, a - 4); } }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ort = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); ort.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.instanceCount = 0;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;varying vec3 w;varying vec2 u;varying float vm,li;
void main(){vec2 s=-normalize(uSun.xz),q=vec2(-s.y,s.x);u=position.xy;float L=ort.w*2.1;
 vec2 p=ort.xy+s*(u.y*(L+ort.z)-ort.z*.6)+q*u.x*ort.z*1.1;li=step(ort.w,0.);if(li>.5){u.y=u.y*2.-1.;p=ort.xy+(s*u.y+q*u.x)*ort.z;}w=vec3(p.x,hoehe(p)+.1,p.y);vm=maskeW(p);${PV}gl_Position.z-=.0006*gl_Position.w;}`, /* glsl */`
varying vec3 w;varying vec2 u;varying float vm,li;
void main(){if(li>.5){float r=1.-min(1.,length(u));gl_FragColor=vec4(vec3(1.,.56,.24)*r*r*(3.-2.*r)*(.12+.26*uNacht)*(.75+.5*texture2D(uRausch,w.xz*.3).g)*vm*(1.-smoothstep(45.,90.,length(w-cameraPosition))),0.);return;}   // warmer Lichtfleck vor Laternen und Fenstern
 float kr=1.-smoothstep(.25,1.,length(vec2(u.x,(u.y-.66)*2.9)));float st=(1.-smoothstep(.04,.2,abs(u.x)))*step(u.y,.62)*smoothstep(0.,.05,u.y)*.75;
 float a=max(kr,st)*.4*(.7+.6*texture2D(uRausch,w.xz*.12).r);float t=length(w-cameraPosition);
 a*=(1.-smoothstep(45.,110.,t))*(1.-.35*uNacht);gl_FragColor=vec4(zeig(uDunkel*.8,vm)*a,a);}`, {}, { transparent: true, depthWrite: false, premultipliedAlpha: true }));
  m.frustumCulled = false; m.renderOrder = 21; m.userData.ort = ort; return m;
}

// ---------- Schwebeteilchen: Pollen, Blütenblätter, Glühwürmchen ----------
function teilchen(n) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = zf(); p[i * 3 + 1] = zf(); p[i * 3 + 2] = zf(); s[i] = zf(); }
  g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("saat", new T.BufferAttribute(s, 1));
  const m = new T.Points(g, mat(/* glsl */`attribute float saat;varying vec4 vf;varying vec3 vd;varying float vr;
void main(){vec3 L=vec3(26.,11.,44.),C=cameraPosition+vec3(sin(uBlick)*20.,0.,-cos(uBlick)*20.);
 vec4 W4=uWetter;float ruhe=1.-max(max(W4.x,W4.y),max(W4.z,W4.w));bool schn=saat<W4.y,bla=!schn&&fract(saat*13.)<W4.x,bas=W4.z>.5&&!schn,glu=!schn&&!bas&&fract(saat*29.)<W4.w;
 float fall=schn?1.5+saat:bla?.9:bas?-1.1-saat:glu?.12:.35;
 vec3 q=position*L;q+=vec3(uUhr*(schn?.5:.7)+sin(uUhr*.7+saat*40.)*(bla?1.6:.9),-uUhr*fall+sin(uUhr*.9+saat*20.)*.5,sin(uUhr*.5+saat*30.)*.8);
 vec3 w=vec3(0.);w.xz=C.xz+mod(q.xz-C.xz+L.xz*.5,L.xz)-L.xz*.5;w.y=hoehe(w.xz)+.3+mod(q.y,L.y)*(glu?.5:1.);
 float t=length(w-cameraPosition),m=maskeW(w.xz);
 vec3 c=mix(uSonne,vec3(1.),.5);if(schn)c=mix(vec3(1.),uTon,.4);else if(bla)c=mix(fract(saat*7.)<.45?uA1:fract(saat*7.)<.85?uA2:uA3,uSonne,.12);else if(bas)c=vec3(.85,1.,1.);else if(glu)c=saat<.5?vec3(1.,.88,.45):uA1;
 float gr=schn?.075+.07*saat:bla?.12+.09*saat:bas?.08+.16*saat*saat:(.05+.05*saat)*(glu?2.8:1.);
 float bl=schn?.92:bla?.95:bas?.7:glu?.15+.85*pow(.5+.5*sin(uUhr*1.7+saat*50.),2.):.7;
 vf=vec4(zeig(c,max(m,.15)),bl*(.25+.75*m)*smoothstep(1.5,4.,t)*(1.-smoothstep(28.,42.,t)));
 float dr=uUhr*2.+saat*30.;vd=vec3(bla?.35+.65*abs(sin(dr*1.3)):0.,glu?1.:0.,bas?1.:0.);vr=bla?dr*.7:0.;
 ${PV}gl_PointSize=clamp(gr*uBildH*.83/t,1.5,max(46.,uBildH*.036));}`, `varying vec4 vf;varying vec3 vd;varying float vr;void main(){vec2 p=gl_PointCoord*2.-1.;p=mat2(cos(vr),sin(vr),-sin(vr),cos(vr))*p;p.y*=1.+vd.x*1.6;float r=dot(p,p);
 float a=mix(smoothstep(1.,.45,r),exp(-r*5.)*.75+smoothstep(.1,.03,r),vd.y)*smoothstep(1.,.8,r);if(vd.z>.5)a=smoothstep(1.,.86,r)*(.16+.84*smoothstep(.55,.86,r))+.8*smoothstep(.09,.03,dot(p-vec2(-.35,-.35),p-vec2(-.35,-.35)));vec3 c=vf.rgb;if(vd.x>.01){float b=.95*(1.-p.x*p.x);a=smoothstep(b,b-.3,abs(p.y))*step(abs(p.x),1.);c*=.84+.26*step(0.,p.y)-.18*smoothstep(.16,.05,abs(p.y));}   // Blatt: spitz an beiden Enden, zwei Hälften, Mittelrippe
 gl_FragColor=vec4(c,vf.a*a);}`, {}, { transparent: true, depthWrite: false }));
  m.frustumCulled = false; m.renderOrder = 30; m.userData.voll = n; return m;
}

// ---------- Vogelschwarm (nachts nicht zu sehen) ----------
function voegel(n) {
  const g = new T.InstancedBufferGeometry(), o = new Float32Array(n * 3);
  // x quer, y Flügelanteil, z längs
  g.setAttribute("position", new T.Float32BufferAttribute([0, 0, -.62, .09, 0, 0, -.09, 0, 0, 0, 0, .5, .55, .5, -.16, .5, .5, .16, 1.25, 1, .12, -.55, .5, -.16, -.5, .5, .16, -1.25, 1, .12, .06, 0, -.24, -.06, 0, -.24], 3));
  g.setIndex([0, 2, 1, 1, 2, 3, 10, 1, 4, 4, 1, 5, 4, 5, 6, 11, 7, 2, 7, 8, 2, 7, 9, 8]);
  for (let i = 0; i < n; i++) { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1; o[i * 3] = s * r * 2.3 + zf(); o[i * 3 + 1] = r * 2.0 + zf(); o[i * 3 + 2] = zf(); }
  g.setAttribute("ort", new T.InstancedBufferAttribute(o, 3)); g.instanceCount = n;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec3 ort;varying vec3 vf;
void main(){float b=mod(uUhr*.011,1.);vec3 M=cameraPosition+vec3(mix(-60.,60.,b),16.+4.*sin(uUhr*.13),-82.+8.*sin(uUhr*.09));
 float fl=sin(uUhr*6.+ort.z*6.3)*smoothstep(-.3,.4,sin(uUhr*.5+ort.z*4.));vec3 q=position;q.y=abs(q.x)*(.25+.75*fl)*.8*(1.-.35*position.y);
 q=vec3(q.z*-.94-q.x*.34,q.y,q.z*-.34+q.x*.94);
 vec3 w=M+vec3(-ort.y,sin(uUhr*.8+ort.z*6.)*.5+ort.y*.12,ort.x)+q*1.15*(1.-smoothstep(.3,.6,uNacht));w=mitVorn(w);
 vec3 c=mix(mix(uDunkel,uOben,.4),mix(uSonne,vec3(1.),.5),position.y*.55);vf=mix(zeig(c,uKraft),zeig(uHor,uKraft),.22);${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 12; return m;
}

// ---------- Falter neben dem Weg und Fischschwärme im Riff ----------
function falter(n) {
  const g = new T.InstancedBufferGeometry(), o = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) o[i] = zf();
  g.setAttribute("position", new T.Float32BufferAttribute([0, 0, -.1, .34, 0, -.34, .42, 0, .02, 0, 0, .1, .26, 0, .3, -.34, 0, -.34, -.42, 0, .02, -.26, 0, .3], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 0, 6, 5, 0, 3, 6, 3, 7, 6]);
  g.setAttribute("ort", new T.InstancedBufferAttribute(o, 3)); g.instanceCount = n;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec3 ort;varying vec3 vf;
void main(){float t=uUhr*.35+ort.x*40.;float se=ort.x>.5?1.:-1.;vec2 p=cameraPosition.xz+uVorn*(7.+mod(ort.z*30.+uWegT,30.)+cos(t*1.3)*1.2)+vec2(-uVorn.y,uVorn.x)*(se*(4.2+4.*ort.y)+sin(t*1.7)*1.2);
 float fl=sin(uUhr*13.+ort.z*30.);vec3 q=position;q.y=abs(q.x)*(.5+.9*fl);q.x*=1.-.35*abs(fl);float a=t*2.+ort.y*6.;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
 vec3 w=vec3(p.x,hoehe(p)+1.1+.6*sin(t*3.1)+ort.y,p.y)+q*.62;vec3 c=ort.y<.4?uA1:ort.y<.7?uA2:uA3;vf=mix(c*.8,mix(c,vec3(1.),.45),min(1.,length(position.xz)*2.));vf=zeig(vf,maskeW(p));${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 4; return m;
}
function fische(n) {
  const g = new T.InstancedBufferGeometry(), o = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) o[i] = zf();
  // Körper längs x (Kopf +x), Schwanzflosse, Rücken- und Bauchflosse
  g.setAttribute("position", new T.Float32BufferAttribute([.6, 0, 0, .15, .26, 0, .1, 0, .13, .15, -.24, 0, .1, 0, -.13, -.45, 0, 0, -.85, .26, 0, -.72, 0, 0, -.85, -.26, 0, -.15, .42, 0, -.25, .1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3, 0, 4, 1, 0, 3, 4, 5, 2, 1, 5, 3, 2, 5, 1, 4, 5, 4, 3, 5, 6, 7, 5, 7, 8, 1, 9, 10]);
  g.setAttribute("ort", new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;varying vec3 vf;
void main(){float k=floor(ort.x*4.),ri=mod(k,2.)<.5?1.:-1.;float b=mod(uUhr*(.022+.006*k)+k*.27,1.);vec2 p;float tz=cameraPosition.z-(k<1.5?13.+4.*k:26.+7.*k);
 vec3 M=vec3(cameraPosition.x+ri*mix(-24.,24.,b),0.,tz);M.y=cameraPosition.y+(k<.5?2.6:k<1.5?-.2:k<2.5?5.:8.)+sin(uUhr*.5+k*2.)*.7;
 vec3 q=position*(k<.5?.62:k<1.5?.5:1.05);q.z+=sin(uUhr*7.+ort.y*30.-position.x*3.)*.11*(.6-position.x);q.x*=ri;q.xz+=vec2(0.,0.);
 vec3 w=M+vec3((ort.y-.5)*7.,(ort.z-.5)*2.6+sin(uUhr*1.1+ort.y*20.)*.2,(ort.w-.5)*4.)+q;w=mitVorn(w);
 vec3 c=k<.5?uA2:k<1.5?uA1:k<2.5?mix(uA3,vec3(1.),.25):mix(uA2,uA1,.5);c=mix(c*.62,mix(c,vec3(1.),.35),smoothstep(-.25,.3,position.y));if(position.x>.0&&position.x<.2)c=mix(c,vec3(1.),.45);
 vec4 d=dunst(w);vf=c*d.a+d.rgb;${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 4; m.visible = false; return m;
}

// ---------- Zusammenbau ----------
// q: deko 0..1, weihnachten, tafeln (Fröbel-Tafeln aus lauf-welt.js, Vorderseite +z)
export function baueWelt(szene, q = {}) {
  W.uRausch.value = rauschen(); U.uLaub.value ??= laub(); samen = 4242; if (q.weihnachten) { winterlich(); BESATZ.forEach((_, i) => festlich(i)); } einziehen(0, q.weihnachten);
  const gruppe = new T.Group(); gruppe.name = "welt"; szene.add(gruppe);
  const bod = boden(), grasNah = gras(320, 8, 3, [.6, 2], .24, 1.05, .0013), grasMitte = gras(650, 7, 2, [8, 11.5], .38, 1.12, .0015), grasFern = gras(1150, 6, 1, [25, 31], .7, 1.25, .0021), bl = blumen(170), ri = rispen(270), vg = vordergrund(10), tl = teilchen(q.weihnachten ? 130 : 100), vo = voegel(9), wa = wasser(), fa = falter(7), fi = fische(44);
  gruppe.add(himmel(), berge(), wahrzeichen(), bod, grasNah, grasMitte, grasFern, bl, ri, vg, tl, vo, wa, fa, fi);

  // Jede Art zweimal (nah und fern) mit eigenem Puffer; gezeichnet wird nur, was gerade im Bild ist
  const MAX = 48, LANG = 176, satz = {}, m = dingMat(), satzListe = [];
  function satzBauen(name) {
    const A = ARTEN[name]; if (satz[name]) return satz[name];
    return satz[name] = [true, false].map((nah) => {
      const g = A.bau(nah).fertig(), n = nah ? 20 : MAX, ort = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), sorte = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
      ort.setUsage(T.DynamicDrawUsage); sorte.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("sorte", sorte); g.instanceCount = 0;
      const me = new T.Mesh(g, m); me.name = name + (nah ? "" : "~fern"); me.frustumCulled = false; me.visible = false; me.renderOrder = 3; gruppe.add(me); const e = { me, g, ort, sorte, n: 0, max: n }; satzListe.push(e); return e;
    });
  }
  for (const n of artenIn(0)) satzBauen(n);
  // Die übrigen Welten kommen nach dem Start: Paket holen, dann je Bild höchstens eine Art bauen, die gerade gebrauchte Welt zuerst
  const wartet = [1, 2, 3, 4, 5, 6, 7, 8], zuBauen = []; let unterwegs = false, bauTakt = 0, offen = false; addEventListener("spiel-bereit", () => { offen = true; }, { once: true });
  const vorziehen = (z) => { const i = wartet.indexOf(z); if (i > 0) wartet.unshift(...wartet.splice(i, 1)); };
  const geholt = new Set();   // manche Welt leiht sich Formen aus dem Paket einer anderen: dann klappt das Einsetzen erst, wenn auch die da ist
  const neuSetzen = (z) => { if (z !== alt && z !== neu) return; for (const b of plaetze) if (landBei(b.t) === z) setze(b, b.t); for (const b of feste) b.ab = null; };
  function nachbauen(dt) {
    if (!offen || (bauTakt -= dt) > 0) return; bauTakt = .05; while (zuBauen.length) { const n = zuBauen.shift(); if (!satz[n]) { satzBauen(n); return; } }
    if (unterwegs || !wartet.length) return; const z = wartet.shift(); unterwegs = true;
    (z < 8 ? paket(z) : Promise.resolve()).then(() => { if (einziehen(z, q.weihnachten)) neuSetzen(z); zuBauen.push(...artenIn(z));
      if (z < 8) { geholt.add(z); for (const v of [...geholt]) if (!steht(v)) { if (v !== z && einziehen(v, q.weihnachten)) { neuSetzen(v); zuBauen.unshift(...artenIn(v)); } else if (geholt.size > 6) console.error("Kulisse unvollständig", v); } } }).catch((e) => console.error("Kulisse", z, e)).finally(() => { unterwegs = false; });
  }
  const sch = schatten(MAX); gruppe.add(sch);

  // Plätze je Gruppe: Zahl und Länge der Strecke, auf der sie sich vorn neu füllen
  const GRUPPEN = { baum: [58, LANG], busch: [54, 104], gross: [4, 184], weg: [14, 112], wasser: [16, 136], schwebt: [9, 126], tor: [1, 230] };
  const VORN = new Set(["kita", "scheune", "muehle", "huette", "sonnenblumen", "faecher", "riesenbluete", "christbaum", "segelboot", "gartenbusch"]), GERADE = new Set(["laterne", "zuckerstange"]);
  const plaetze = []; for (const art in GRUPPEN) for (let i = 0; i < GRUPPEN[art][0]; i++) plaetze.push({ gr: art, i, lang: GRUPPEN[art][1], t: 0, x: 0, y: 0, z: 0, w: 0, g: 1, dreh: 0, dreh0: 0, aus: true, ton: [1, 1, 1], name: null, seite: 1, deko: 0, hoch: 0 });
  // Feste Plätze je Abschnitt der Strecke, immer dieselbe Folge: Blickfang geradeaus hinter der Ecke (ziel, am See zielSee), Szenen nah am Weg (szene, zum See hin szeneSee), hohe Tore über dem Weg (tore)
  const FEST = ["ziel", "links", "rechts", "tore"], feste = []; for (let i = 0; i < 7; i++) for (const gr of FEST) feste.push({ gr, i, nr: null, zone: -1, ab: null, x: 0, y: 0, z: 0, g: 1, dreh: 0, aus: true, ton: [1, 1, 1], name: null });
  let alt = 0, neu = 0, rampe = 1, zurueck = 0, deko = 1, letztesZ = null, zaehler = 0;
  let grenzT = -1e9; const landBei = (t) => (t < grenzT ? neu : alt), O = {}, O2 = {};
  const wahl = (liste) => { let s = 0; for (const e of liste) s += e[1]; s *= rnd(); for (const e of liste) if ((s -= e[1]) <= 0) return e; return liste[0]; };
  function platz(b) {   // jedes Bild: ferne Abschnitte wachsen noch ins Gelände
    const A = ARTEN[b.name], o = ort(b.t, b.w, O), yaw = yawVon(o.h); b.aus = o.aus || (b.gr === "tor" && o.ecke < 19); if (b.aus) return;
    b.x = o.x; b.z = o.z; b.dreh = (A.laengs ? (b.w > 0 ? 0 : PI) : b.gr === "tor" ? 0 : b.dreh0) - yaw; const wasser = A.wasser || A.steg;
    if (b.gr === "tor") { ort(b.t, -17, O2); const l = hoehe(O2.x, O2.z); ort(b.t, 17, O2); b.y = Math.min(l, hoehe(O2.x, O2.z)) - 1.5; return; }
    const h = hoehe(b.x, b.z); if (wasser && (h > wasserHoehe(b.z) + (A.steg ? 2.2 : .1) || wegAbstand(b.x, b.z) < 9)) { b.aus = true; return; }
    b.y = A.wasser ? wasserHoehe(b.z) + .02 + .05 * Math.sin(W.uUhr.value + b.hoch) : A.steg ? wasserHoehe(b.z) + .75 : h - .08 * b.g + (A.schwebt ? b.hoch + .5 * Math.sin(W.uUhr.value * .5 + b.hoch * 9) : 0);
  }
  function setze(b, t) {
    b.t = t; const zone = landBei(t), L = LANDSCHAFTEN[zone], B = BESATZ[zone]; b.name = null; let liste = B[b.gr]; if (b.gr === "tor") liste = B.tor ? [[B.tor, 1, 1, 1]] : null; if (!liste) return;
    let seite = b.gr === "gross" ? (b.i % 2 ? 1 : -1) : zaehler++ % 2 ? 1 : -1; const see = L.huegel[0] < 0 ? -1 : L.huegel[1] < 0 ? 1 : 0;
    let e = b.gr === "gross" ? liste[(b.i + (zaehler++ & 1)) % liste.length] : wahl(liste), A = ARTEN[e[0]]; b.weit = B.gruppen ? 98 : 1e9; if (B.gruppen && b.gr === "baum" && rnd() < .14) return;
    if (B.gruppen && (b.gr === "baum" || b.gr === "busch")) {   // Gruppen statt Streuung: zur Mitte der Zelle rücken, je Zelle meist dieselbe Sorte
      const m = B.gruppen, c = Math.floor(t / m + (seite > 0 ? .5 : 0)), mitte = (c + (seite > 0 ? 0 : .5)) * m, h = Math.abs(Math.sin(c * 12.99 + seite * 4.1 + (b.gr === "busch" ? 7.7 : 0)) * 437.58) % 1; b.t = mitte + (t - mitte) * .5;
      if (rnd() < .65) { let s = 0; for (const f of liste) s += f[1]; s *= h; for (const f of liste) if ((s -= f[1]) <= 0) { e = f; break; } A = ARTEN[e[0]]; }
    }
    const g = b.g = e[2] + (e[3] - e[2]) * rnd(), R = A.r * g;
    if (see && b.gr === "gross") seite = A.steg ? see : -see;
    const amSee = seite === see;
    if (b.gr === "baum") { if ((amSee && rnd() < .8) || (B.dichte && rnd() > B.dichte)) return; b.w = 6.4 + R + (amSee ? rnd() * 2 : rnd() < .5 ? rnd() * 4 : 3 + 32 * rnd() ** 1.4); }
    else if (b.gr === "busch") b.w = 4 + R * .8 + rnd() ** 1.6 * (amSee ? 3 : 6.5);
    else if (b.gr === "gross") b.w = A.steg ? 10.5 : 13 + R * .75 + rnd() * 6;
    else if (b.gr === "weg") b.w = 4.4;
    else if (b.gr === "wasser") { if (!see) return; seite = see; b.w = A.r > 2.5 ? 26 + rnd() * 45 : 11 + rnd() * 12; }
    else if (b.gr === "schwebt") { b.w = 5 + 20 * rnd(); }
    else b.w = 0;
    if (L.frei) b.w += L.frei[seite < 0 ? 0 : 1];           // Skigebiet: breite Piste, links daneben die Gondelbahn
    b.w *= seite; if (L.sperre && L.sperre(b.w, t)) return; b.seite = seite; b.hoch = A.schwebt ? 5.5 + 9 * rnd() : rnd() * 6; b.deko = b.gr === "gross" || b.gr === "tor" ? 0 : rnd(); b.name = e[0];
    b.dreh0 = VORN.has(e[0]) ? seite * (.2 + .45 * rnd()) : GERADE.has(e[0]) ? (seite > 0 ? PI : 0) : A.zumWeg ? (seite > 0 ? PI - .75 : .75) : A.steg ? (seite > 0 ? 0 : PI) : rnd() * 6.283;
    const F = A.toene; b.ton = F ? F[Math.floor(rnd() * F.length)] : EINS;
  }
  const EINS = [1, 1, 1];
  function festSetzen(strecke) {
    for (const b of feste) b.da = false;
    if (strecke) for (const ab of strecke) { const k = ((ab.nr % 7) + 7) % 7; for (let j = 0; j < 4; j++) { const b = feste[k * 4 + j]; b.da = true; if (b.ab !== ab) festNeu(b, ab); } }
    for (const b of feste) if (!b.da) { b.name = null; b.ab = null; }
  }
  function festNeu(b, ab) {
    b.ab = ab; b.name = null; if (ab.zone === undefined || ab.nr === undefined) return; const L = LANDSCHAFTEN[ab.zone], B = BESATZ[ab.zone], see = L.huegel[0] < 0 ? -1 : L.huegel[1] < 0 ? 1 : 0, seite = b.gr === "links" ? -1 : 1;
    const amSee = b.gr === "ziel" ? see === -ab.dreh && see : see === seite, liste = b.gr === "ziel" ? (amSee ? B.zielSee : B.ziel) : b.gr === "tore" ? B.tore : amSee ? B.szeneSee : B.szene; if (!liste || (b.gr === "tore" && ab.nr % 2 !== 1)) return;
    const lauf = b.gr === "tore" ? ab.nr >> 1 : b.gr === "ziel" ? (see ? ab.nr >> 1 : ab.nr) : ab.nr * (amSee ? 1 : see ? 1 : 2) + (b.gr === "rechts" && !see ? 1 : 0), e = liste[lauf % liste.length], A = ARTEN[e[0]]; if (!A) return;
    b.g = e[2] + (e[3] - e[2]) * rnd(); b.ton = A.toene ? A.toene[lauf % A.toene.length] : EINS; b.name = e[0]; b.see = amSee; b.seite = seite; const R = A.r * b.g;
    if (b.gr === "ziel") { b.l = ab.L + 10.5 + R * .85; b.w = -ab.dreh * (A.seitlich || 0); b.dreh0 = 0; } else if (b.gr === "tore") { b.l = ab.L * .5; b.w = 0; b.dreh0 = 0; }
    else { b.l = 13 + R * .4 + (ab.L - 26 - R * .8) * (seite < 0 === (ab.nr % 2 === 0) ? .22 : .8); b.w = seite * (3.75 + (A.innen ?? A.r) * b.g); b.dreh0 = seite * .42; }
  }
  function festPlatz(b) {
    const a = b.ab, h = a.h, A = ARTEN[b.name]; b.x = h ? a.ax + h * b.l : a.ax + b.w; b.z = h ? a.az + h * b.w : a.az - b.l; b.dreh = b.dreh0 - yawVon(h);
    if (b.gr === "tore") { const w = 4.6 * b.g; b.y = Math.min(hoehe(b.x + (h ? 0 : w), b.z + (h ? w : 0)), hoehe(b.x - (h ? 0 : w), b.z - (h ? w : 0))) - .1; }
    else if (b.see && A.wasserhoch !== undefined) { b.y = wasserHoehe(b.z) + A.wasserhoch; b.aus = hoehe(b.x, b.z) > b.y - A.wasserhoch + .9; } else b.y = hoehe(b.x, b.z) - .06;
  }
  function alles(z) { for (const b of plaetze) setze(b, z + 8 + zurueck - (b.i + rnd() * .7) * b.lang / GRUPPEN[b.gr][0] - (b.gr === "tor" ? 80 : b.gr === "gross" ? 18 : 0)); }

  // Fröbel-Tafeln: stehen einzeln am Wegrand, weit auseinander
  const tafeln = (q.tafeln || []).map((o, i) => { gruppe.add(o); o.visible = false; return { o, w: (i % 2 ? 1 : -1) * 6.6, t: 1e9 }; }), TAFEL_ABSTAND = 74;

  const fr = new T.Frustum(), pm = new T.Matrix4(), ku = new T.Sphere(), ri3 = new T.Vector3(); let ns = 0;
  function zeige(b, k) {                                   // Weg, Gabelung und Figur bleiben frei
    if (b.aus) return; const A = ARTEN[b.name], d = Math.hypot(b.x - k.position.x, b.z - k.position.z), R = A.r * b.g;
    ku.center.set(b.x, b.y + A.m * b.g, b.z); ku.radius = Math.max(A.h * .62, A.r) * b.g * 1.1; if (!fr.intersectsSphere(ku)) return;
    if (b.gr !== "tor" && !A.schwebt && !A.wasser) { const klein = b.gr === "busch" || b.gr === "weg"; if (klein ? wegAbstand(b.x, b.z) < 3.3 + (b.gr === "busch" ? R * .8 : .2) : gabelNah(b.x, b.z)) return; const f = wegAbstand(b.x, b.z) - R; if (b.gr === "weg" ? false : b.gr === "busch" ? f < 2.8 : f < 4.6) return; }
    if (b.gr === "busch" && d > (BESATZ[landBei(b.t)].fernBusch || (b.weit < 1e8 ? 50 : 56)) || b.gr === "baum" && d > b.weit) return;
    const s = (satz[b.name] || satzBauen(b.name))[d < (A.nah || 24) * .8 ? 0 : 1]; if (s.n >= s.max) return;
    for (const f of feste) if (f.name && f.gr !== "tore") { const r = R * .7 + ARTEN[f.name].r * f.g * .85, dx = f.x - b.x, dz = f.z - b.z; if (dx * dx + dz * dz < r * r) return; }
    malen(b, s, A, R, d);
  }
  const BEGL = { gr: "dabei" };
  function festZeigen(b, k) {
    const A = ARTEN[b.name], d = Math.hypot(b.x - k.position.x, b.z - k.position.z), g = b.g; ku.center.set(b.x, b.y + A.m * g, b.z); ku.radius = Math.max(A.h * .62, A.r) * g * 1.15; if (d > 150 || !fr.intersectsSphere(ku)) return;
    const s = (satz[b.name] || satzBauen(b.name))[d < (A.nah || 24) * .8 ? 0 : 1]; if (s.n < s.max) malen(b, s, A, A.r * g, d);
    if (A.dabei && d < 52) { const c = Math.cos(b.dreh), n = Math.sin(b.dreh); for (const e of A.dabei) {      // Begleiter: [Art, x, z, Größe, Drehung, Höhe], Lage im Raum des Blickfangs
      const D = ARTEN[e[0]], t = BEGL; t.g = e[3]; t.x = b.x + (c * e[1] - n * e[2]) * g; t.z = b.z + (n * e[1] + c * e[2]) * g; if (wegAbstand(t.x, t.z) < 3.4 + D.r * e[3]) continue;
      t.y = (b.see && A.wasserhoch !== undefined ? b.y : hoehe(t.x, t.z) - .06) + (e[5] || 0) * g; t.dreh = b.dreh + (e[4] || 0); t.ton = D.toene ? D.toene[Math.round(Math.abs(e[1] * 7)) % D.toene.length] : EINS; ku.center.set(t.x, t.y + D.m * t.g, t.z); ku.radius = Math.max(D.h * .62, D.r) * t.g * 1.15; if (!fr.intersectsSphere(ku)) continue;
      const v = (satz[e[0]] || satzBauen(e[0]))[Math.hypot(t.x - k.position.x, t.z - k.position.z) < (D.nah || 24) * .8 ? 0 : 1]; if (v.n < v.max) malen(t, v, D, D.r * t.g, d); } }
  }
  function malen(b, s, A, R, d) {
    if (A.licht && ns < MAX && d < 80) { const f = sch.userData.ort.array, j = ns++ * 4, v = (A.lichtVor || 0) * b.g; f[j] = b.x - Math.sin(b.dreh) * v; f[j + 1] = b.z + Math.cos(b.dreh) * v; f[j + 2] = A.licht * b.g; f[j + 3] = -1; }
    const o = s.n * 4, a = s.ort.array, c = s.sorte.array; a[o] = b.x; a[o + 1] = b.y; a[o + 2] = b.z; a[o + 3] = b.g; c[o] = b.dreh; c[o + 1] = b.ton[0]; c[o + 2] = b.ton[1]; c[o + 3] = b.ton[2]; s.n++;
    if (b.gr !== "tor" && b.gr !== "tore" && b.gr !== "weg" && !(b.see && A.wasserhoch !== undefined) && !A.schwebt && !A.wasser && !A.steg && ns < MAX && d < 90) { const f = sch.userData.ort.array, j = ns++ * 4; f[j] = b.x; f[j + 1] = b.z; f[j + 2] = R; f[j + 3] = A.h * b.g; }
  }
  let rund = false;   // Kamera dreht frei (Fröbeldorf): quadratische Kacheln, damit beim Drehen nichts umspringt
  function kachel(m, breite, tiefe, vor, k) { if (rund) breite = tiefe = Math.sqrt(breite * tiefe); else if (Math.abs(ri3.x) > .707) [breite, tiefe] = [tiefe, breite]; m.material.uniforms.uKachel.value.set(breite, tiefe); m.material.uniforms.uMittel.value.set(k.position.x + ri3.x * vor, k.position.z + ri3.z * vor); }
  let mitBoden = true, ohneGras = false;
  function setDeko(d) {
    deko = Math.min(1, Math.max(0, d)); const f = .35 + .65 * deko;
    for (const m of [grasNah, grasMitte, grasFern, bl, ri]) m.geometry.instanceCount = Math.round(m.userData.voll * f);
    tl.geometry.setDrawRange(0, Math.round(tl.userData.voll * f)); vg.visible = mitBoden && !ohneGras && deko > .3; sch.visible = mitBoden && deko > .2; fa.geometry.instanceCount = deko > .5 ? 7 : 3; fi.geometry.instanceCount = deko > .5 ? 44 : 24;
  }
  setDeko(q.deko ?? 1); wegVorrat();

  // Welten liegen hintereinander: diesseits von uGrenze gilt alt, dahinter neu. Die Grenze kommt aus der Strecke (sp.strecke).
  const setz4 = (v, a, b, t) => v.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t);
  function grund(t) {
    const A = LANDSCHAFTEN[alt], N = LANDSCHAFTEN[neu]; setz4(W.uLalt.value, A.boden, A.boden, 0); setz4(W.uLneu.value, A.boden, N.boden, t); setz4(W.uMalt.value, A.menge, A.menge, 0); setz4(W.uMneu.value, A.menge, N.menge, t);
    U.uGel.value.set(A.huegel[0], A.huegel[1], A.huegel[0] + (N.huegel[0] - A.huegel[0]) * t, A.huegel[1] + (N.huegel[1] - A.huegel[1]) * t);
    wa.visible = Math.min(...A.huegel, ...N.huegel) < 0; wa.material.uniforms.uEis.value = A.eis || N.eis ? 1 : 0;
  }
  // Beim Weltwechsel sinkt das alte Wahrzeichen hinter die Berge, das neue steigt auf
  // feld: anderes Bildfeld als die Zone, -1 ohne Wahrzeichen (Skihang)
  function malZone(zone, s) { const m = W.uMal.value, i = LANDSCHAFTEN[zone].feld ?? zone, da = m.x === i; m.y = klemme(m.y + (da ? s : -s), 0, 1); if (!da && m.y <= 0) { m.x = i; if (s > 1) m.y = 1; } if (m.x < 0) m.y = 0; if (m.x === i) W.uMalF.value.copy(farbe(LANDSCHAFTEN[zone].mal)); }
  const zu = (v, z, s) => { v.x += klemme(z[0] - v.x, -s, s); v.y += klemme(z[1] - v.y, -s, s); if (z.length > 2) { v.z += klemme(z[2] - v.z, -s, s); v.w += klemme(z[3] - v.w, -s, s); } };
  // z ist hier die Lage entlang der Strecke. Liegt der neue Abschnitt quer, beginnt die neue Welt 22 m nach der Ecke, sonst läge die Grenze längs auf dem Weg.
  let grenzAb = null;
  function grenzeAn(ab) { grenzAb = ab; grenzT = ab.t0 - 22; const h = ab.h, r = U.uGrR.value.set(-h, h ? 0 : 1); ort(grenzT, 0, O); U.uGrenze.value = O.x * r.x + O.z * r.y; }
  function grenzeAus() { grenzT = -1e9; U.uGrenze.value = -1e6; }
  function belaege(strecke) { for (let i = 0; i < 6; i++) { const b = strecke && strecke[i]; WEGE.uWegG.value[i] = b && neu !== alt && b.t0 !== undefined ? b.t0 - grenzT : 1e6; }
    const nr = (z) => (z > 7 ? 5 : z), a = wegBild(nr(alt)), b = neu === alt ? a : wegBild(nr(neu)); if (a) WEGE.uWegA.value = a; WEGE.uWegB.value = b || WEGE.uWegA.value; if (a && b) wegRaeumen(nr(alt), nr(neu)); }
  function folge(dt, z, zone, sp, sofort) {
    vorziehen(zone); nachbauen(dt);
    if (!sofort && neu !== alt && z < grenzT - 34) { alt = neu; grenzeAus(); rampe = 1; grund(1); }
    if (sofort || (zone !== alt && zone !== neu) || (zone !== alt && neu === alt)) { alt = neu = zone; grenzeAus(); rampe = 1; grund(1); alles(z); if (sofort) { const l = LANDSCHAFTEN[zone]; zu(W.uBerg.value, l.berge, 9); zu(W.uFern.value, l.fern, 9); zu(W.uWetter.value, l.wetter, 9); zu(W.uHimmel.value, l.himmel, 9); malZone(zone, 9); zu(U.uPfl.value, l.pflaster, 9); } }
    if (neu !== alt && sp.strecke && z > grenzT && !sp.strecke.includes(grenzAb)) { neu = alt; const t = grenzT; grenzeAus(); rampe = 1; grund(1); for (const b of plaetze) if (b.t < t) setze(b, b.t); }   // neue Strecke (Start aus dem Menü, Abenteuer): die alte Grenze gilt nicht mehr
    if (neu === alt && sp.strecke) for (const ab of sp.strecke) if (ab.zone !== alt && ab.t0 < z - 12 && ab.zone !== undefined) { neu = ab.zone; grenzeAn(ab); rampe = 0; grund(0); for (const b of plaetze) if (b.t < grenzT) setze(b, b.t); break; }
    if (rampe < 1) { rampe = Math.min(1, rampe + dt / 1.5); grund(rampe); }
    const l = LANDSCHAFTEN[zone]; zu(W.uBerg.value, l.berge, dt / 2.5); zu(W.uFern.value, l.fern, dt / 2); zu(W.uWetter.value, l.wetter, dt / 2.5); zu(W.uHimmel.value, l.himmel, dt / 2.5); malZone(zone, dt / 1.6); zu(U.uPfl.value, l.pflaster, dt / 2); belaege(sp.strecke);
  }

  function update(dt, sp, k) {
    k.updateMatrixWorld(); const yaw = yawVon(sp.h || 0), fx = -Math.sin(yaw), fz = -Math.cos(yaw), z = sp.t + (sp.pos.x - k.position.x) * fx + (sp.pos.z - k.position.z) * fz;   // z: Lage der Kamera entlang der Strecke
    U.uWegT.value = z % 30; k.getWorldDirection(ri3); const um = !sp.rund && ri3.x * fx + ri3.z * fz < -.2, neuUm = um && !zurueck; zurueck = um ? 95 : 0;   // Startbild: die Kamera schaut den Weg zurück
    W.uUhr.value = (W.uUhr.value + dt) % 5400; U.uSpieler.value.copy(sp.pos);
    const sofort = sp.sofort || neuUm || letztesZ === null || z > letztesZ + 30 || z < letztesZ - 120; letztesZ = z;   // Neustart oder Sprung: alles frisch aufstellen
    folge(dt, z, sp.landschaft | 0, sp, sofort);
    U.uBasis.value = sp.basis ?? (k.position.z - 45) * .035 - 3;

    k.getWorldDirection(ri3); ri3.y = 0; ri3.normalize(); W.uBlick.value = Math.round(Math.atan2(ri3.x, -ri3.z) / .0092) * .0092;
    const qu = Math.tan(k.fov * PI / 360) * k.aspect;
    { let a = sp.yaw || 0; a = Math.round(a / PI * 32) / 32 * PI; if (um) a = yaw + PI; const x = -Math.sin(a), y = -Math.cos(a), i = Math.abs(x) < 1e-6 ? 0 : x, j = Math.abs(y) < 1e-6 ? 0 : y;   // Netz schaut in Laufrichtung
      bod.material.uniforms.uRast.value.set(Math.round(k.position.x / 3) * 3, Math.round(k.position.z / 3) * 3, i, j); wa.material.uniforms.uRast.value.set(Math.round(k.position.x / 4) * 4, Math.round(k.position.z / 4) * 4, i, j); }
    rund = !!sp.rund; kachel(grasNah, Math.min(24, 2 * qu * 12 + 3.5), 12, 6.6, k); kachel(grasMitte, Math.min(46, 2 * qu * 31 + 3), 25, 19.5, k); kachel(grasFern, Math.min(90, 2 * qu * 64 + 4), 42, 45, k);
    kachel(bl, Math.min(60, 2 * qu * 36 + 5), 38, 20.5, k); kachel(ri, Math.min(60, 2 * qu * 36 + 5), 38, 20.5, k); kachel(vg, Math.min(26, 2 * qu * 14 + 7), 16, 9.5, k);

    pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    for (const s of satzListe) s.n = 0; ns = 0;
    festSetzen(sp.fahrt ? null : sp.strecke); for (const b of feste) if (b.name) { b.aus = false; festPlatz(b); if (!b.aus) festZeigen(b, k); }
    for (const b of plaetze) { if (b.t > z + 9 + zurueck) setze(b, b.t - b.lang); if (b.name && b.deko <= .4 + .6 * deko) { platz(b); zeige(b, k); } }
    for (const s of satzListe) { s.me.visible = s.n > 0; s.g.instanceCount = s.n; if (s.n) { s.ort.needsUpdate = true; s.sorte.needsUpdate = true; } }
    if (sofort) tafeln.forEach((f, i) => { f.t = z + zurueck - 40 - i * TAFEL_ABSTAND; });
    for (const f of tafeln) { if (f.t > z + 6 + zurueck) f.t -= tafeln.length * TAFEL_ABSTAND; const o = ort(f.t, f.w, O), d = z - f.t; f.o.visible = mitBoden && !sp.fahrt && !um && !o.aus && d < 100 && deko > .3 && o.ecke > 10; if (f.o.visible) { f.o.position.set(o.x, hoehe(o.x, o.z) - .1, o.z); f.o.rotation.y = yawVon(o.h) + (f.w > 0 ? -.38 : .38); } }
    sch.geometry.instanceCount = ns; sch.userData.ort.needsUpdate = true; const uw = W.uFern.value.y; vo.visible = U.uNacht.value < .6 && uw < .5; fi.visible = uw > .5; fa.visible = mitBoden && !sp.fahrt && uw < .5 && U.uNacht.value < .5 && W.uWetter.value.y < .3;
  }
  // Schattenkarte des Sonnenlichts von three.js für den Boden übernehmen
  // Luft und Wasser (flug.js): Talboden samt Pflanzen aus, Himmel, Berge und Wetter bleiben
  const talDinge = [bod, grasNah, grasMitte, grasFern, bl, ri];
  function setBoden(an, kahl) { mitBoden = an; ohneGras = !!kahl; for (const o of talDinge) o.visible = an && (o === bod || !kahl); vg.visible = an && !kahl && deko > .3;   // kahl: Skipiste ohne Gras und Blumen
    sch.visible = an && deko > .2; }
  function schattenVon(licht, an) {
    const k = licht.shadow && licht.shadow.map; SCHATTEN.uSchAn.value = an && k ? 1 : 0;
    if (k) { SCHATTEN.uSchBild.value = k.texture; SCHATTEN.uSchMat.value = licht.shadow.matrix; SCHATTEN.uSchPx.value.set(1 / k.width, 1 / k.height); }
  }
  const ecken = (t, x, z, b, l) => { ECKEN.uEcken.value = t; ECKEN.uEckenAn.value = t ? 1 : 0; if (t) ECKEN.uEckenF.value.set(x, z, 1 / b, 1 / l); };
  return { update, setDeko, setBoden, ecken, bodenForm: bod.geometry, schattenVon, groesse(h) { W.uBildH.value = h; }, gruppe };
}

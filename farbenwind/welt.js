// Farbenwind – die Landschaft: Himmel, Berge, Boden, Gras, Blumen, Bäume, Vordergrund, Vögel, Glühwürmchen.
// Alles läuft endlos mit: Gras und Blumen wickeln sich im Vertexshader um die Kamera, Bäume werden vorn neu gesetzt.
import { T, U, GLSL, hoehe, mitte } from "./kern.js?v=1";

const PI = Math.PI, rnd = Math.random;
let samen = 7; // fester Zufall für die Formen, damit sie bei jedem Start gleich gut aussehen
const zf = () => { samen = (samen * 16807) % 2147483647; return samen / 2147483647; };

// ---------- Eigene Uniforms ----------
const W = {
  uRausch: { value: null },
  uLalt: { value: new T.Vector4(1, 0, 0, 0) }, uLneu: { value: new T.Vector4(1, 0, 0, 0) }, // Landschaft diesseits/jenseits der Grenze
  uLjetzt: { value: new T.Vector4(1, 0, 0, 0) }, // zeitlich überblendet, für Himmel und Berge
  uGrenze: { value: 1e6 }, uUhr: { value: 0 }, uBlick: { value: 0 }, uBildH: { value: 1688 },
};

const VOR = GLSL + /* glsl */`
uniform sampler2D uRausch;uniform vec4 uLalt,uLneu,uLjetzt;uniform float uGrenze,uUhr,uBlick,uBildH;
vec4 land(float z){return mix(uLneu,uLalt,smoothstep(uGrenze-12.,uGrenze+12.,z));}
// Die Maske wiederholt sich alle 192 m; außerhalb des gültigen Fensters ist nichts gefärbt.
float maskeW(vec2 p){vec2 d=p-uSpieler.xz;return maske(p)*(1.-smoothstep(82.,94.,abs(d.x)))*smoothstep(-150.,-138.,d.y)*(1.-smoothstep(32.,40.,d.y));}
vec3 zeig(vec3 c,float m){return mix(farblos(c),c,m);}
float feder(float m){float g=smoothstep(.12,.88,m);return 1.-pow(1.-g,1.5)*cos(g*4.7);}
float wind(vec2 p,float s){return sin(uUhr*1.5+p.x*.16+p.y*.22)+.45*sin(uUhr*3.3+p.x*.5+s*6.3)+.25*sin(uUhr*.6+p.y*.05);}
vec3 bodenBunt(vec2 p,vec3 N,vec4 L){
 vec4 a=texture2D(uRausch,p*.0085),b=texture2D(uRausch,p*.049+.37);
 float l=dot(N*vec3(1.,.42,1.),uSun)*1.9+.56+(a.r-.5)*.6+(b.g-.5)*.22;
 float dx=p.x-mitte(p.y);
 float reihe=.5+.5*cos(dx*3.4907);                         // Lavendelreihen, alle 1,8 m
 l-=L.x*(1.-reihe)*.26*(1.-smoothstep(20.,34.,abs(dx)));
 l+=L.z*.11*sin(p.y*1.5+p.x*.55+a.g*16.+b.r*3.);          // Rippel im Sand
 vec3 c=mix(uDunkel,uHell,clamp(l,0.,1.));
 c=mix(c,mix(uA2,uHell,.45),smoothstep(.52,.8,a.b)*(.34-.2*L.z));
 c=mix(c,mix(uA3,uHell,.4),smoothstep(.56,.85,a.g)*.24);
 vec2 s=normalize(uSun.xz);float q=texture2D(uRausch,vec2(dot(p,vec2(-s.y,s.x))*.03,dot(p,s)*.0045+uUhr*.002)).r;
 c+=uSonne*smoothstep(.55,.78,q)*.22*clamp(l+.2,0.,1.)*(1.-.6*uNacht);
 return c;}
vec2 wickel(vec2 s,vec2 C,vec2 L){return C+mod(s*L-C+L*.5,L)-L*.5;}
vec4 dunst(vec3 w){vec3 n=nebel(vec3(0.),w);return vec4(n,nebel(vec3(1.),w).r-n.r);} // c*a+rgb
`;
const mat = (vert, frag, extra = {}, opt = {}) => new T.ShaderMaterial({ uniforms: { ...U, ...W, ...extra }, vertexShader: VOR + vert, fragmentShader: VOR + frag, ...opt });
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
varying vec3 vd;
float streu(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 d=normalize(vd);float el=d.y,s=max(dot(d,uSun),0.);
 float az=atan(d.x,-d.z)*.1591549;
 vec2 tn=vec2(texture2D(uRausch,vec2(az*5.,el*1.3)).r,texture2D(uRausch,vec2(az*17.,el*4.)+.3).a);vec2 ti=tinte(length(vec2(az*7.,el*2.2)),tn.x*.75+tn.y*.35);float tk=uKraft*ti.x;
 vec3 c=himmelBunt(d);c=mix(farblos(c),c,tk);
 if(uNacht>.01){vec2 g=vec2(az*330.,asin(clamp(el,-1.,1.))*52.);vec2 z=floor(g);float h=streu(z);
  vec2 v=(vec2(streu(z+7.),streu(z+3.))-.5)*.7;float st=smoothstep(.05+.13*fract(h*37.),.0,length(fract(g)-.5-v))*step(.62,h);
  st*=.65+.35*sin(uUhr*(1.+h*2.)+h*60.);c+=vec3(.85,.92,1.)*st*uNacht*smoothstep(.04,.25,el)*(.35+.65*fract(h*91.))*(1.-smoothstep(.96,.995,s));}
 vec3 licht=mix(mix(uSonne,vec3(1.),.4),uHor,.24),schatten=mix(uHor,uOben,.42);
 licht=mix(licht,mix(uHor,uSonne,.45),uNacht*.75);
 if(el>-.02){
  // hohe Schleier, perspektivisch zum Horizont gezogen
  vec2 p=d.xz/(el+.16);
  float a=texture2D(uRausch,p*vec2(.075,.034)+vec2(uUhr*.0016,0.)).r,b=texture2D(uRausch,p*vec2(.21,.08)+vec2(uUhr*.003,.4)).g;
  float f=a*.72+b*.36;float di=smoothstep(.5,.86,f)*smoothstep(.05,.24,el)*(1.-.45*uNacht);
  vec3 w=mix(schatten,licht,smoothstep(.45,.95,f+s*s*.25));w+=uSonne*pow(s,14.)*.3;
  c=mix(c,zeig(w,tk),di*.62);
  // zwei gemalte Wolkenbänke über dem Horizont
  for(int i=0;i<2;i++){float q=float(i);
   vec2 u=vec2(az*(11.-q*4.)+uUhr*(.0011+q*.0009)+q*.37,el*(2.9-.9*q)+q*.31);
   float g=texture2D(uRausch,vec2(az*(9.-q*4.)+q*.53+uUhr*.0008,.21+q*.4)).r-.3*smoothstep(.86,.995,s);
   float gr=.03+.13*q+(.17+.07*q)*smoothstep(.46,.9,g);float fuss=.02+.13*q;
   float ball=texture2D(uRausch,u).a,fein=texture2D(uRausch,u*2.7).a;
   float hh=(gr-el)*15.+ball*.95+fein*.34-.95;
   float dw=smoothstep(0.,.16,hh)*smoothstep(.44,.56,g)*smoothstep(fuss-.03,fuss+.035,el+.02*ball);
   float ob=clamp(ball*.95+fein*.45-.2+(el-fuss)/(gr-fuss+.03)*.6-.42,0.,1.);
   vec3 wf=mix(schatten,licht,ob);wf+=uSonne*(pow(s,10.)*.2+(1.-smoothstep(0.,.5,hh))*.22*(.3+s));
   c=mix(c,zeig(wf,tk),dw*(.86-.22*q)*(1.-.35*uNacht));}
 }
 // Sonne oder Mond mit Lichthof
 float sch=smoothstep(.99835,.99875,s);vec3 sf=mix(uSonne,vec3(1.),.82);
 if(uNacht>.01){vec3 r=normalize(cross(uSun,vec3(0.,1.,0.)));vec2 mp=vec2(dot(d,r),el-uSun.y)*9.;
  sf=mix(sf,mix(uSonne,uHor,.12)*(.84+.3*texture2D(uRausch,mp*.32+.2).r),uNacht);}
 c=mix(c,zeig(mix(uSonne,uHor,.12+.5*uNacht),tk)*(.92+.08*tk),.55*smoothstep(.955,.9985,s));
 c=mix(c,zeig(sf,tk),sch);
 // unter dem Horizont: Dunstmeer, in der Lagune Wasser mit Sonnenstraße
 if(el<.004){vec3 n=mix(uNebel,uSonne,.6*pow(s,8.));float t=clamp(-el*7.,0.,1.);
  float lag=uLjetzt.z;vec3 meer=mix(mix(uHor,uOben,.45),uOben*.92+uA2*.12,t);
  vec2 mp=d.xz/max(-el,.004);float gl=texture2D(uRausch,mp*vec2(.02,.006)+vec2(0.,uUhr*.01)).r+texture2D(uRausch,mp*vec2(.05,.013)-vec2(uUhr*.012,0.)).g;
  float str=exp(-pow(abs(d.x/-d.z-uSun.x/-uSun.z)*(7.-3.*t),2.));
  meer+=(gl-1.)*.16;meer=mix(meer,mix(uSonne,vec3(1.),.6),smoothstep(.92,1.2,gl+str*.35)*(.2+.8*str));
  c=mix(c,zeig(mix(n,meer,lag),tk),smoothstep(.004,-.003,el));}
 c=mix(c,mix(mix(uA2,uA3,smoothstep(.35,.65,tn.y)),vec3(1.),.35),ti.y*.6);c+=(streu(gl_FragCoord.xy)-.5)*.008;
 gl_FragColor=vec4(c,1.);}`, {}, { side: T.BackSide, depthWrite: false }));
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
  const m = new T.Mesh(g, mat(/* glsl */`varying float vh,vk,vg,vu;varying vec3 vd;varying vec2 vo;
void main(){float st=.0092,k=position.y;float a=uBlick+position.x*st;float q=a+cameraPosition.x*(.0011-.00022*k);float ph=cameraPosition.z*(.00016-.00003*k)+k*3.7;
 float f=1.+.18*k;
 float weich=.5+.26*sin(q*4.3*f+ph)+.2*sin(q*9.7*f-ph*1.4+k)+.07*sin(q*23.*f+ph*2.);
 float spitz=1.-abs(sin(q*5.1*f+ph))*.72+.0;spitz=spitz*.72+.24*(1.-abs(sin(q*12.7*f-ph)))+.05*(1.-abs(sin(q*31.*f+ph)));
 float insel=max(0.,sin(q*3.7*f+ph*1.2)*.7+sin(q*8.9+k*2.)*.42-.12);insel=smoothstep(0.,.55,insel)*(.62+.2*sin(q*17.+k)+.1*sin(q*39.));
 float hoch=dot(uLjetzt,vec4(weich,weich*.6+spitz*.45,insel*.85,spitz*1.12));
 float az=uSun.x/-uSun.z;float frei=1.-.5*exp(-pow((a-az)*4.,2.));
 float lag=uLjetzt.z;float unten=mix(-.2+.045*k,-.004,lag);float gr=mix(-.105+.044*k,0.,lag)+mix(.075+.02*k,.03+.022*k,lag)*hoch*frei;
 float e=mix(unten,gr,position.z);vh=position.z;vk=k;vg=gr;vu=unten;vo=vec2(q,e);
 vd=vec3(sin(a),e,-cos(a));float r=300.+70.*k;vec4 c=projectionMatrix*viewMatrix*vec4(cameraPosition+vd*r,1.);gl_Position=c;}`, /* glsl */`
varying float vh,vk,vg,vu;varying vec3 vd;varying vec2 vo;
void main(){vec3 d=normalize(vd);float s=max(dot(d,uSun),0.);float f=vk/3.;
 vec3 berg=mix(mix(uDunkel,uOben,.35),mix(uOben,uHor,.6),.2+f*.68);
 vec3 n=mix(uNebel,uHor,.35);n=mix(n,uSonne,.5*pow(s,8.));
 float t=texture2D(uRausch,vo*vec2(2.2,7.)+vk*.3).r;
 berg+=(t-.5)*.13*(1.-f*.6);
 vec3 c=mix(n,berg,smoothstep(vu*.75+vg*.25-.01,vg+.004,vo.y)*(.8-.42*f));
 float kante=smoothstep(vg-.006,vg,vo.y);c+=uSonne*kante*(.1+.42*pow(s,6.))*(1.-.35*f);
 {float l=dot(c,vec3(.299,.587,.114));c=max(vec3(l)+(c-l)*1.55+(uA2-dot(uA2,vec3(.333)))*.07*(1.-f*.5),0.);}
 vec2 ti=tinte(abs(atan(d.x,-d.z))*1.1,t*.75+.3*texture2D(uRausch,vo*vec2(5.,14.)).a);gl_FragColor=vec4(mix(zeig(c,uKraft*ti.x),mix(uA2,uA1,t),ti.y*.6),1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 15; return m;
}

// ---------- Boden ----------
function boden() {
  const xs = [], zs = [];
  for (let i = -24; i <= 24; i++) { const a = Math.abs(i); xs.push(Math.sign(i) * (a <= 15 ? a * 3 : a * 3 + 3 * Math.round((a - 15) ** 2 * .43))); }
  for (let z = 17; z >= -160; z -= 3) zs.push(z);
  const pos = [], idx = [], b = xs.length;
  for (const z of zs) for (const x of xs) pos.push(x, 0, z);
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < b - 1; i++) { const a = j * b + i; idx.push(a, a + 1, a + b, a + 1, a + b + 1, a + b); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat(`uniform vec2 uRast;varying vec3 w,n;void main(){w=position;w.xz+=uRast;w.y=hoehe(w.xz);n=normale(w.xz);${PV}}`, /* glsl */`
varying vec3 w,n;
void main(){vec3 N=normalize(n),r=w-cameraPosition;float t=length(r);vec3 V=-r/t;
 vec4 L=land(w.z);vec3 bunt=bodenBunt(w.xz,N,L);
 vec4 f=texture2D(uRausch,w.xz*.31);float nah=1.-smoothstep(8.,46.,t);
 bunt*=1.+(f.g-.5)*.34*nah;bunt=mix(bunt,uDunkel,.16*nah*(1.-L.z));
 bunt+=uSonne*.22*pow(1.-max(dot(N,V),0.),4.);
 float m=maskeW(w.xz),mr=m+(f.r-.5)*.34*step(.004,m)*(1.-m);
 mr=smoothstep(.12,.72,mr);
 float rand=smoothstep(.02,.4,m)*(1.-smoothstep(.45,.95,m));
 vec3 g=farblos(bunt);g=mix(g,mix(vec3(1.,.97,.92),vec3(.52,.56,.78),uNacht),.34);
 vec3 c=mix(g,bunt,mr);
 vec3 rf=mix(uA1,mix(uSonne,vec3(1.),.4),.45+.55*f.g);
 c+=rf*rand*(.55+.6*smoothstep(.5,.8,f.r));
 // nachts glimmen Adern im gefärbten Boden
 c+=uA1*uNacht*m*smoothstep(.06,.0,abs(texture2D(uRausch,w.xz*.021).g-.5))*.35;
 gl_FragColor=vec4(nebel(c,w),1.);}`, { uRast: { value: new T.Vector2() } }));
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
 float t=position.y,m=maskeW(p);vec4 L=land(p.y);vec4 a=texture2D(uRausch,p*.02);
 float g=(.2+.42*halm.w)*(.55+.9*a.r)*mix(.42,1.,feder(m))*rand*uGross;
 g*=1.-L.z*(smoothstep(.62,.38,a.g)*.85+.1);g*=1.-.2*L.x;
 vec3 N=normale(p);
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.7,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-hoehe(p)));
 g*=1.-.55*na;
 vec2 dir=vec2(cos(halm.z),sin(halm.z));float bg=wind(p,ort.z);
 float kw=a.b*5.+a.g*2.5;vec2 bieg=dir*(.62-.3*halm.w)+vec2(cos(kw),sin(kw))*.42+vec2(.34,.12)*(bg*.6+.2)+normalize(ab+.001)*na*1.6;
 vec2 sv=normalize(vec2(-r.z,r.x)+dir*.55*dist*.4);
 float br=max(.012+.011*halm.w,dist*uBreite)*(.62+1.7*t-2.2*t*t)*step(.02,g);
 vec3 w=vec3(p.x,hoehe(p),p.y);w.xz+=sv*position.x*br+bieg*t*t*g;w.y+=t*g*(1.-.3*t*length(bieg))-.02;
 vec3 bod=bodenBunt(p,N,L);float nahF=(1.-smoothstep(8.,46.,dist))*(1.-L.z);
 vec3 sp=mix(uHell,uSonne,.1+.22*halm.w)*(1.02+.12*ort.z);sp=mix(sp,mix(uA3,uHell,.5),L.y*.0+L.z*(.15+.55*halm.w));sp=mix(sp,mix(uHell,uA2,.42),L.x*smoothstep(.45,.8,a.b)*.8);
 sp=mix(sp,mix(uHell,uA1,.55),L.w*(.3+.7*halm.w));
 vec3 c=mix(mix(bod,uDunkel,.16*nahF),sp,min(1.,t*(.75+.3*t))*(uBreite>.0018?.7:1.));
 float geg=pow(max(dot(normalize(w-cameraPosition),uSun),0.),7.);c+=uSonne*geg*t*.42;
 c+=uSonne*max(bg-.7,0.)*t*.12;c+=uA1*L.w*t*t*t*.28;
 float mr=smoothstep(.12,.72,m);vec3 gr=mix(farblos(c),mix(vec3(1.,.97,.92),vec3(.52,.56,.78),uNacht),.34);c=mix(gr,c,mr);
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
 vec2 e=abs(p-uMittel)/(uKachel*.5);float m=maskeW(p);vec4 L=land(p.y),a=texture2D(uRausch,p*.017);
 float da=smoothstep(.32,.5,a.g)+step(.6,ort.z);da=min(da,1.)*(1.-.5*L.z*step(.5,ort.w));
 float g=feder(m)*da*(1.-smoothstep(.85,1.,max(e.x,e.y)))*smoothstep(1.4,2.6,dist);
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
void main(){vec2 p=wickel(ort.xy,uMittel,uKachel);vec4 L=land(p.y);
 float dx=p.x-mitte(p.y);float rx=(floor(dx/1.8+.5))*1.8+(ort.z-.5)*.62;p.x=mix(p.x,mitte(p.y)+rx,step(.5,L.x));
 vec3 r=vec3(p.x,0.,p.y)-cameraPosition;float dist=length(r.xz);vec4 a=texture2D(uRausch,p*.013+.2);
 vec2 e=abs(wickel(ort.xy,uMittel,uKachel)-uMittel)/(uKachel*.5);float m=maskeW(p);
 float da=dot(L,vec4(1.,step(.8,ort.w)*smoothstep(.45,.55,a.r),step(.86,ort.w),step(.72,ort.w)));
 float g=mix(.3,1.,feder(m))*da*(1.-smoothstep(.85,1.,max(e.x,e.y)))*smoothstep(1.4,2.8,dist);
 vec2 ab=p-uSpieler.xz;float na=(1.-smoothstep(.3,1.5,length(ab)))*(1.-smoothstep(.4,1.6,uSpieler.y-hoehe(p)));
 float h=(.5+.35*ort.z+.35*L.y+.75*L.z+.45*L.w)*g*(1.-.5*na),t=teil.x;
 float bg=wind(p,ort.z);vec2 bi=(vec2(cos(ort.z*40.),sin(ort.z*40.))*.28+vec2(.3,.1)*bg*.6)*h+normalize(ab+.001)*na*.4;
 vec3 w=vec3(p.x,hoehe(p),p.y);vec2 sv=normalize(vec2(-r.z,r.x));
 w.xz+=bi*t*t+sv*position.x*(.13+dist*.0042)*g;w.y+=t*h;
 vec3 bl=mix(uDunkel,uHell,.42+.5*t)+vec3(.05,-.03,.12);bl=mix(bl,mix(uA2,uHell,.35),smoothstep(.7,1.,t)*.35*step(.5,ort.w));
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
 vec2 e=abs(p-uMittel)/(uKachel*.5);float m=maskeW(p);vec4 L=land(p.y);
 float tief=max(-r.z,0.);
 float frei=smoothstep(1.7+tief*.05,2.5+tief*.09,abs(p.x-uSpieler.x))*smoothstep(1.2,2.4,abs(r.x)+.1*tief)*(r.z>0.?smoothstep(6.,8.,r.z):1.);
 float g=frei*(1.-smoothstep(.8,1.,max(e.x,e.y)))*mix(.5,1.,feder(m))*(.95+.7*ort.z)*(1.-.35*L.z);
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
  { r: 1.4, h: 13, mitte: 6.5, bau: (n) => new Form().rohr([[0, -.5, 0], [0, .8, 0], [0, 2, 0]], .28, .22, n ? 7 : 4, 2, 0, [.6, .7], .15) // Zypresse
    .krone([[0, 2.2, 0, .95], [.1, 3.8, .1, 1.2], [-.1, 5.5, 0, 1.22], [.1, 7.2, -.05, 1.08], [0, 8.8, .05, .85], [.04, 10.2, 0, .62], [0, 11.4, 0, .4], [0, 12.3, 0, .22], [.5, 4.6, .4, .8], [-.55, 3.1, -.3, .75], [.4, 6.4, -.4, .7]], n ? 6 : 3, { streck: 3.6, blaetter: n ? 70 : 0, blattGr: .42, wind: .7 }) },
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
  { r: 4, h: 10, mitte: 6, bau: (n) => { // Leuchtpilz mit kleinem Nachbarn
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
      f.rohr([[0, y, 0], [c * L * .5, y + 1.25, s * L * .5], e], .16, .06, n ? 5 : 3, n ? 5 : 2).rohr([e, [e[0], t + .4, e[2]]], .025, .025, 3, 1);
      f.dreh([[.02, -.52], [.26, -.42], [.42, -.1], [.4, .16], [.24, .4], [.02, .47]], n ? 7 : 5, [e[0], t, e[2]], 3, 1, .8, null, 1.4);
      f.krone([[c * L * .78, y + 1.25, s * L * .78, .95], [c * L * .4, y + 1.6, s * L * .4, .75], [c * L * 1.02, y + .95, s * L * 1.02, .6]], n ? 2 : 1, { streck: .7, blaetter: n ? 14 : 0, blattGr: .45 });
    }
    return f.krone([[0, 9, 0, 1.3], [.9, 8.6, .3, .9], [-.8, 8.7, -.4, .9]], n ? 4 : 2, { streck: .8, blaetter: n ? 25 : 0, blattGr: .45 }); } },
];
const PAARE = [[0, 1], [2, 3], [4, 5], [6, 7]];

const baumMat = (art) => mat(/* glsl */`attribute vec4 daten,ort,sorte;attribute vec3 mit;uniform float uArt;varying vec3 w,n,o,fa,fs;varying vec4 v;
void main(){float m=maskeW(ort.xz),b=feder(m),wd=daten.z;
 vec3 q=position;float auf=daten.w;q=mit+(q-mit)*mix(1.,mix(.66,1.,b),auf);q.y*=mix(1.,mix(.93,1.,b),step(.01,auf));
 float bg=wind(ort.xz,sorte.y);q.xz+=vec2(.16,.07)*bg*wd*(q.y*.06)+.035*wd*sin(uUhr*2.6+position.yx*2.3+position.z);
 float c=cos(sorte.x),s=sin(sorte.x);q.xz=mat2(c,s,-s,c)*q.xz;n=normal;n.xz=mat2(c,s,-s,c)*n.xz;
 w=ort.xyz+q*ort.w;o=position;
 float f=sorte.z;vec3 a=vec3(1.),st=vec3(.42,.27,.21);float gl=0.;
 if(uArt<.5)a=f<.42?uA1:f<.7?uA2:f<.86?mix(uA3,uHell,.25):mix(uHell,uA2,.3);
 else if(uArt<1.5)a=mix(mix(uDunkel,uA3,.55),uHell,.1+.15*f);
 else if(uArt<2.5){a=f<.6?mix(uA1,vec3(1.),.42):f<.85?mix(vec3(1.),uA1,.14):mix(uA3,vec3(1.),.4);st=vec3(.36,.22,.2);}
 else if(uArt<3.5){a=mix(uHell,uA2,.12+.4*f);st=vec3(.95,.93,.89);}
 else if(uArt<4.5){a=mix(uA2,vec3(.33,.68,.2),.3+.35*f)*.92;st=vec3(.72,.5,.34);}
 else if(uArt<5.5)a=mix(uHell,uDunkel,.32);
 else if(uArt<6.5){a=f<.5?uA2:f<.8?mix(uA1,uDunkel,.2):mix(uA3,uA2,.35);st=mix(uHor,vec3(.9,.92,1.),.45);}
 else{a=mix(uHell,uDunkel,.25);st=vec3(.2,.15,.32);}
 if(daten.x<.5)fa=mix(st,uHor*st*1.6,.25);else if(daten.x>2.5){gl=1.;fa=uArt>6.5?mix(uA3,uSonne,.15):f<.5?mix(uA2,vec3(1.),.45):mix(uA1,vec3(1.),.4);}
 else{fa=a;if(daten.x>1.5)fa=mix(fa,uSonne,uArt>3.5&&uArt<4.5?.05:.16+.14*fract(position.x*7.3));}
 if(uArt>5.5&&uArt<6.5&&daten.x>.5)gl=max(gl,.38);
 fs=mix(fa*.5,mix(uDunkel,uOben,.4),.44);if(daten.x<.5)fs=mix(fa*.5,uDunkel,.4);
 v=vec4(daten.y,smoothstep(.08,.75,m),gl,daten.x<.5?1.:0.);v.y=mix(v.y,1.,0.);
 fa+=uSonne*m*(1.-m)*1.3*step(.5,daten.x);
 ${PV}}`, /* glsl */`uniform float uArt;varying vec3 w,n,o,fa,fs;varying vec4 v;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t,N=normalize(n);
 float dab=texture2D(uRausch,o.xy*.105+o.z*.063).r+texture2D(uRausch,o.zy*.24+o.x*.11).g-1.;
 vec3 a=fa,sch=fs;
 if(uArt>2.5&&uArt<3.5&&v.w>.5){float ri=texture2D(uRausch,vec2(atan(n.x,n.z)*.09,o.y*.42)).g;a=mix(a,vec3(.2,.17,.22),smoothstep(.6,.68,ri));}
 if(uArt>4.5&&uArt<5.5){float st=sin(o.y*2.1+dab*2.6+o.x*.12);a=mix(a,mix(uHell,uSonne,.3),.5+.5*st);a*=.93+.1*sin(o.y*6.3+dab*3.);}
 if(uArt>3.5&&uArt<4.5&&v.w>.5)a*=.84+.2*sin(o.y*8.);
 float so=dot(N,uSun);
 float l=N.y*.56+so*.34+.44+dab*.52*(1.-.6*v.w);l=smoothstep(.08,.95,l)*(.45+.55*v.x);
 vec3 c=mix(sch,a,l);c*=.8+.24*v.x;
 float ra=1.-abs(dot(N,V));
 c+=mix(uSonne,a,.25)*(uArt>3.5&&uArt<4.5?.35:1.)*ra*ra*ra*smoothstep(-.55,.5,so+N.y*.35)*.72*(1.-.45*uNacht);
 c+=(a*.6+uSonne*.4)*pow(max(dot(-V,uSun),0.),5.)*.26*(1.-v.w*.7)*(.4+l);
 c=mix(c,fa*(1.02+.12*sin(uUhr*1.3+o.x)),v.z*(.45+.5*uNacht));
 if(uArt>5.5&&v.z>.9&&uArt<6.5)c*=.86+.18*sin(atan(o.z,o.x)*26.)*step(N.y,0.);
 vec3 g=mix(farblos(c),mix(vec3(.96,.93,.88),vec3(.48,.52,.68),uNacht),.28);
 gl_FragColor=vec4(nebel(mix(g,c,v.y),w),1.);}`, { uArt: { value: art } }, { side: art === 4 || art === 5 ? T.DoubleSide : T.FrontSide });

// ---------- Weiche Schlagschatten der Bäume, zur Kamera hin ----------
function schatten(max) {
  const g = new T.InstancedBufferGeometry(), pos = [], idx = [];
  for (let i = 0; i <= 9; i++) for (let j = 0; j <= 2; j++) { pos.push(j - 1, i / 9, 0); if (i && j) { const a = i * 3 + j; idx.push(a, a - 1, a - 3, a - 3, a - 1, a - 4); } }
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ort = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); ort.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.instanceCount = 0;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;varying vec3 w;varying vec2 u;varying float vm;
void main(){vec2 s=-normalize(uSun.xz),q=vec2(-s.y,s.x);u=position.xy;float L=ort.w*2.1;
 vec2 p=ort.xy+s*(u.y*(L+ort.z)-ort.z*.6)+q*u.x*ort.z*1.1;w=vec3(p.x,hoehe(p)+.1,p.y);vm=maskeW(p);${PV}gl_Position.z-=.0006*gl_Position.w;}`, /* glsl */`
varying vec3 w;varying vec2 u;varying float vm;
void main(){float kr=1.-smoothstep(.25,1.,length(vec2(u.x,(u.y-.66)*2.9)));float st=(1.-smoothstep(.04,.2,abs(u.x)))*step(u.y,.62)*smoothstep(0.,.05,u.y)*.75;
 float a=max(kr,st)*.4*(.7+.6*texture2D(uRausch,w.xz*.12).r);float t=length(w-cameraPosition);
 gl_FragColor=vec4(zeig(uDunkel*.8,vm),a*(1.-smoothstep(45.,110.,t))*(1.-.35*uNacht));}`, {}, { transparent: true, depthWrite: false }));
  m.frustumCulled = false; m.renderOrder = 21; m.userData.ort = ort; return m;
}

// ---------- Schwebeteilchen: Pollen, Blütenblätter, Glühwürmchen ----------
function teilchen(n) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { p[i * 3] = zf(); p[i * 3 + 1] = zf(); p[i * 3 + 2] = zf(); s[i] = zf(); }
  g.setAttribute("position", new T.BufferAttribute(p, 3)); g.setAttribute("saat", new T.BufferAttribute(s, 1));
  const m = new T.Points(g, mat(/* glsl */`attribute float saat;varying vec4 vf;varying vec2 vd;
void main(){vec3 L=vec3(26.,11.,44.),C=cameraPosition+vec3(sin(uBlick)*20.,0.,-cos(uBlick)*20.);
 vec3 q=position*L;q+=vec3(uUhr*.7+sin(uUhr*.7+saat*40.)*.9,-uUhr*(.35-.2*uNacht)+sin(uUhr*.9+saat*20.)*.5,sin(uUhr*.5+saat*30.)*.8);
 vec3 w=vec3(0.);w.xz=C.xz+mod(q.xz-C.xz+L.xz*.5,L.xz)-L.xz*.5;w.y=hoehe(w.xz)+.3+mod(q.y,L.y)*mix(1.,.55,uNacht);
 float t=length(w-cameraPosition),m=maskeW(w.xz);vec4 la=land(w.z);
 vec3 c=mix(mix(uSonne,vec3(1.),.5),mix(uA1,vec3(1.),.25),la.y);c=mix(c,mix(uA3,uA1,step(.6,saat)),la.w);
 float gr=(.05+.05*saat)*(1.+.5*la.y+1.8*la.w);
 float bl=mix(.75,.15+.85*pow(.5+.5*sin(uUhr*1.7+saat*50.),2.),la.w);
 vf=vec4(zeig(c,max(m,.15)),bl*(.25+.75*m)*smoothstep(1.5,4.,t)*(1.-smoothstep(28.,42.,t)));
 float dr=uUhr*2.+saat*30.;vd=vec2(la.y*(.5+.5*sin(dr*1.3)),la.w);
 ${PV}gl_PointSize=clamp(gr*uBildH*.83/t,1.5,max(46.,uBildH*.036));}`, `varying vec4 vf;varying vec2 vd;void main(){vec2 p=gl_PointCoord*2.-1.;p.y*=1.+vd.x*1.6;float r=dot(p,p);
 float a=mix(smoothstep(1.,.45,r),exp(-r*5.)*.75+smoothstep(.1,.03,r),vd.y)*smoothstep(1.,.8,r);gl_FragColor=vec4(vf.rgb,vf.a*a);}`, {}, { transparent: true, depthWrite: false }));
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
 vec3 w=M+vec3(-ort.y,sin(uUhr*.8+ort.z*6.)*.5+ort.y*.12,ort.x)+q*1.15*(1.-smoothstep(.3,.6,uNacht));
 vec3 c=mix(mix(uDunkel,uOben,.4),mix(uSonne,vec3(1.),.5),position.y*.55);vf=mix(zeig(c,uKraft),zeig(uHor,uKraft),.22);${PV}}`, `varying vec3 vf;void main(){gl_FragColor=vec4(vf,1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 12; return m;
}

// ---------- Zusammenbau ----------
export function baueWelt(szene, q = {}) {
  W.uRausch.value = rauschen(); samen = 4242;
  const gruppe = new T.Group(); gruppe.name = "welt"; szene.add(gruppe);
  const bod = boden(), grasNah = gras(610, 8, 3, [.6, 2], .24, 1, .0013), grasMitte = gras(1200, 7, 2, [8, 11.5], .36, 1.08, .0015), grasFern = gras(1650, 6, 1, [25, 31], .7, 1.25, .0021), bl = blumen(270), ri = rispen(600), vg = vordergrund(12), tl = teilchen(80), vo = voegel(9);
  gruppe.add(himmel(), berge(), bod, grasNah, grasMitte, grasFern, bl, ri, vg, tl, vo);

  // Bäume: feste Plätze, die vorn neu besetzt werden; jedes Bild kommen nur die sichtbaren in die Puffer
  const MAX = 74, LANG = 176, baeume = [], boegen = [], NAH = 33;
  const satz = ARTEN.map((a, i) => { const m = baumMat(i); return [true, false].map((nah) => {
    const g = a.bau(nah).fertig(), n = i === 5 ? 24 : MAX, ort = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), sorte = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    ort.setUsage(T.DynamicDrawUsage); sorte.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("sorte", sorte); g.instanceCount = 0;
    const me = new T.Mesh(g, m); me.frustumCulled = false; me.visible = false; me.renderOrder = 3; gruppe.add(me); return { me, g, ort, sorte, n: 0, max: n };
  }); });
  const sch = schatten(MAX); gruppe.add(sch);

  let alt = 0, neu = 0, deko = 1, letztesZ = null, zaehler = 0;
  const landBei = (z) => (z < W.uGrenze.value ? neu : alt);
  function setze(b, z) {
    const seite = zaehler++ % 2 ? 1 : -1, l = landBei(z), u = rnd(); b.art = PAARE[l][l === 2 ? (u < .1 ? 1 : 0) : (u < [.4, .36, 0, .42][l] ? 1 : 0)];
    const A = ARTEN[b.art]; b.g = b.art === 5 ? .3 + .22 * rnd() : (.85 + .55 * rnd()) * (b.art === 6 ? .8 + .7 * rnd() ** 2 : 1);
    const reihe = rnd() < .5; b.z = z; b.x = mitte(z) + seite * (14 + Math.min(A.r * b.g, 5) * .62 + (reihe ? rnd() * 3 : 4 + 34 * rnd() ** 1.4)); b.y = hoehe(b.x, z) - .15;
    b.dreh = b.art === 5 ? (rnd() - .5) * 1.2 : rnd() * 6.283; b.saat = rnd(); b.farbe = rnd(); b.deko = rnd();
  }
  function setzeBogen(b, z) { b.art = 5; b.g = 1; b.z = z; b.x = mitte(z); b.y = hoehe(b.x, z) - 1; b.dreh = -Math.atan(13 * .013 * Math.cos(z * .013) + 6 * .031 * Math.cos(z * .031 + 1.7)); b.saat = rnd(); b.farbe = rnd(); b.deko = 0; b.an = landBei(z) === 2; }
  for (let i = 0; i < MAX; i++) baeume.push({ x: 0, y: 0, z: 0, g: 1, dreh: 0, saat: 0, farbe: 0, art: 0, deko: 0, an: true });
  for (let i = 0; i < 2; i++) boegen.push({ x: 0, y: 0, z: 0, g: 1, dreh: 0, saat: 0, farbe: 0, art: 5, deko: 0, an: false });
  function alles(z) { for (let i = 0; i < MAX; i++) setze(baeume[i], z + 8 - (i + rnd() * .8) * LANG / MAX); for (let i = 0; i < 2; i++) setzeBogen(boegen[i], z - 62 - i * 105); }

  const fr = new T.Frustum(), pm = new T.Matrix4(), ku = new T.Sphere(), ri3 = new T.Vector3(), einheit = [0, 1, 2, 3].map((i) => new T.Vector4(+(i === 0), +(i === 1), +(i === 2), +(i === 3)));
  let ns = 0;
  function zeige(b, k) {
    const A = ARTEN[b.art]; ku.center.set(b.x, b.y + A.mitte * b.g, b.z); ku.radius = Math.max(A.h * .62, A.r) * b.g * 1.1;
    if (!fr.intersectsSphere(ku)) return;
    const d = Math.hypot(b.x - k.position.x, b.z - k.position.z), s = satz[b.art][d < (b.art === 5 ? 90 : b.art > 5 ? 32 : NAH) ? 0 : 1]; if (s.n >= s.max) return;
    const o = s.n * 4, a = s.ort.array, c = s.sorte.array; a[o] = b.x; a[o + 1] = b.y; a[o + 2] = b.z; a[o + 3] = b.g; c[o] = b.dreh; c[o + 1] = b.saat; c[o + 2] = b.farbe; c[o + 3] = 0; s.n++;
    if (b.art !== 5 && ns < MAX && d < 110) { const f = sch.userData.ort.array, j = ns++ * 4; f[j] = b.x; f[j + 1] = b.z; f[j + 2] = A.r * b.g; f[j + 3] = A.h * b.g; }
  }
  function kachel(m, breite, tiefe, vor, k) { m.material.uniforms.uKachel.value.set(breite, tiefe); m.material.uniforms.uMittel.value.set(k.position.x + ri3.x * vor, k.position.z + ri3.z * vor); }
  function setDeko(d) {
    deko = Math.min(1, Math.max(0, d)); const f = .35 + .65 * deko;
    for (const m of [grasNah, grasMitte, grasFern, bl, ri]) m.geometry.instanceCount = Math.round(m.userData.voll * f);
    tl.geometry.setDrawRange(0, Math.round(tl.userData.voll * f)); vg.visible = deko > .3; sch.visible = deko > .2;
  }
  setDeko(q.deko ?? 1);

  function update(dt, sp, k) {
    k.updateMatrixWorld(); const z = k.position.z, l = sp.landschaft | 0;
    W.uUhr.value = (W.uUhr.value + dt) % 5400; U.uSpieler.value.copy(sp.pos);
    if (letztesZ === null || z > letztesZ + 30 || z < letztesZ - 120) { // Neustart oder Sprung: alles frisch aufstellen
      alt = neu = l; W.uGrenze.value = 1e6; W.uLalt.value.copy(einheit[l]); W.uLneu.value.copy(einheit[l]); W.uLjetzt.value.copy(einheit[l]); alles(z);
    } else if (l !== neu) { alt = neu; neu = l; W.uGrenze.value = z - 158; W.uLalt.value.copy(einheit[alt]); W.uLneu.value.copy(einheit[neu]); }
    letztesZ = z;
    { const j = W.uLjetzt.value, e = einheit[neu], s = dt / 6; j.x += Math.max(-s, Math.min(s, e.x - j.x)); j.y += Math.max(-s, Math.min(s, e.y - j.y)); j.z += Math.max(-s, Math.min(s, e.z - j.z)); j.w += Math.max(-s, Math.min(s, e.w - j.w)); }
    U.uBasis.value = (z - 45) * .13 - 3;

    k.getWorldDirection(ri3); ri3.y = 0; ri3.normalize(); W.uBlick.value = Math.round(Math.atan2(ri3.x, -ri3.z) / .0092) * .0092;
    const qu = Math.tan(k.fov * PI / 360) * k.aspect;
    bod.material.uniforms.uRast.value.set(Math.round(k.position.x / 3) * 3, Math.round(z / 3) * 3);
    kachel(grasNah, Math.min(24, 2 * qu * 12 + 3.5), 12, 6.6, k); kachel(grasMitte, Math.min(46, 2 * qu * 31 + 3), 25, 19.5, k); kachel(grasFern, Math.min(90, 2 * qu * 64 + 4), 42, 45, k);
    kachel(bl, Math.min(60, 2 * qu * 36 + 5), 38, 20.5, k); kachel(ri, Math.min(60, 2 * qu * 36 + 5), 38, 20.5, k); kachel(vg, Math.min(26, 2 * qu * 14 + 7), 16, 9.5, k);

    pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    for (const s of satz) { s[0].n = 0; s[1].n = 0; } ns = 0;
    for (let i = 0; i < MAX; i++) { const b = baeume[i]; if (b.z > z + 9) setze(b, b.z - LANG); if (b.deko <= .4 + .6 * deko && (b.art < 6 || b.saat < .5)) zeige(b, k); }
    for (let i = 0; i < 2; i++) { const b = boegen[i]; if (b.z > z + 12) setzeBogen(b, b.z - 210); if (b.an) zeige(b, k); }
    for (const p of satz) for (let i = 0; i < 2; i++) { const s = p[i]; s.me.visible = s.n > 0; s.g.instanceCount = s.n; if (s.n) { s.ort.needsUpdate = true; s.sorte.needsUpdate = true; } }
    sch.geometry.instanceCount = ns; sch.userData.ort.needsUpdate = true; vo.visible = U.uNacht.value < .6;
  }
  return { update, setDeko, groesse(h) { W.uBildH.value = h; }, gruppe };
}

// Farbenwind – Tropfen, Felsen, Windringe, Graunebel und alle Partikel.
// Sieben Zeichenaufrufe, feste Vorräte, keine Allokation pro Bild.
import { T, U, GLSL, bus, hoehe, mitte, klemme } from "./kern.js?v=1";

const MAX = { tropfen: 96, fels: 48, ring: 12, graunebel: 12, bonus: 4 }, TEILE = 384, SPUR = 30, SPURABSTAND = .36;

// Vormultipliziertes Mischen: a=0 leuchtet dazu, a=1 deckt
const VORMAL = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation };
const AKZENT = `vec3 akzent(float i){return i<.5?uA1:i<1.5?uA2:uA3;}\n`;
const ENTFERNT = `float nah(vec3 w){return 1.-smoothstep(125.,165.,length(w.xz-cameraPosition.xz));}\n`;

function vorrat(basis, menge, felder) {
  const g = new T.InstancedBufferGeometry();
  g.index = basis.index;
  for (const n in basis.attributes) g.setAttribute(n, basis.attributes[n]);
  for (const n of felder) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(menge * 4), 4).setUsage(T.DynamicDrawUsage));
  g.instanceCount = 0;
  return g;
}
const viereck = () => new T.PlaneGeometry(2, 2);

// ---------- Fels: ein großer Stein mit zwei kleinen, glatte Normalen ----------
const FLAECHEN = [.82, .12, .5, -.05, .3, .62, .2, .42];
function felsForm() {
  const ort = [], nor = [], idx = [], v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const stein = (seg, ring, mx, mz, gr, hoch, saat) => {
    const form = (u, w, ziel) => {
      const su = Math.sin(w), x = su * Math.cos(u), y = Math.cos(w), z = su * Math.sin(u);
      // abgeflachte, geschliffene Flächen: weiches Kappen in einigen Richtungen
      let r = 1 + .07 * Math.sin(x * 3.1 + saat) * Math.cos(z * 2.7 - saat) + .05 * Math.sin(y * 4 + x * 2 + saat * 2);
      for (let i = 0; i < 8; i++) {
        const w1 = i * 2.4 + saat, h = FLAECHEN[i], k = Math.sqrt(1 - h * h);
        const d = (x * Math.cos(w1) * k + y * h + z * Math.sin(w1) * k) * r, u1 = Math.max(d - .66, 0);
        r *= 1 - .86 * u1 / Math.max(d, .01) * (u1 / (u1 + .018));
      }
      return ziel.set(mx + x * r * gr, y * r * gr * hoch, mz + z * r * gr);
    };
    const s0 = ort.length / 3, e = .02;
    for (let j = 0; j <= ring; j++) for (let i = 0; i <= seg; i++) {
      const u = i / seg * Math.PI * 2, w0 = Math.max(j / ring * 2.25, 5e-4), w = Math.max(w0, .05);
      form(u, w0, v); form(u + e, w, a).sub(form(u - e, w, c)); form(u, w + e, b).sub(form(u, w - e, c));
      a.cross(b).normalize(); if (a.dot(c.set(v.x - mx, v.y, v.z - mz)) < 0) a.negate();
      ort.push(v.x, v.y, v.z); nor.push(a.x, a.y, a.z);
    }
    for (let j = 0; j < ring; j++) for (let i = 0; i < seg; i++) { const k = s0 + j * (seg + 1) + i, l = k + seg + 1; idx.push(k, k + 1, l, k + 1, l + 1, l); }
  };
  stein(28, 16, 0, 0, 1.12, 1.55, 1.3); stein(12, 7, .8, .4, .42, 1, 4.1); stein(10, 6, -.8, .55, .27, .9, 2.2);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(ort, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}

// ---------- Ring: drei geflochtene Bänder und ein zarter Schein nach innen ----------
function ringForm() {
  const ort = [], idx = [], n = 72;
  for (let b = 0; b < 4; b++) for (let i = 0; i <= n; i++) {
    ort.push(i / n, -1, b, i / n, 1, b);
    if (i < n) { const k = (b * (n + 1) + i) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(ort, 3)); g.setIndex(idx); return g;
}

// Ballen des Graunebels: x, y, z, Größe (Anteile), sortiert von hinten nach vorn
const BALLEN = [[0, .28, -.55, .62], [-.55, .10, -.32, .50], [.55, .12, -.28, .52], [-.18, .46, -.05, .55], [.28, .38, .02, .50], [-.62, -.02, .25, .42], [.60, -.02, .30, .44], [0, .02, .48, .56]];

export function baueDinge(szene, q = { deko: 1, handy: true }) {
  const eigen = { uT: { value: 0 }, uFigur: { value: new T.Vector3() }, uVel: { value: new T.Vector3() }, uGlut: { value: 0 }, uSpurArt: { value: new T.Vector2() } };
  const mat = (v, f, opt) => new T.ShaderMaterial({ uniforms: { ...U, ...eigen }, vertexShader: GLSL + AKZENT + ENTFERNT + "uniform vec3 uFigur,uVel;uniform float uT;\n" + v, fragmentShader: GLSL + AKZENT + "uniform float uT,uGlut;uniform vec2 uSpurArt;\n" + f, ...opt });
  const netz = (g, m, ordnung) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.renderOrder = ordnung; szene.add(o); return o; };

  // ---------- Bodenflecken: Schatten der Felsen, Saum des Graunebels, Lichtpunkt der Tropfen ----------
  const gFleck = vorrat(new T.PlaneGeometry(2, 2, 7, 7), MAX.tropfen + MAX.fels + MAX.graunebel + MAX.bonus, ["ort"]);
  netz(gFleck, mat(`attribute vec4 ort;varying vec2 p;varying vec3 w;varying float art,sicht;
  void main(){p=position.xy;art=floor(ort.w);w=vec3(ort.x,0.,ort.y);w.xz+=vec2(p.x,-p.y)*ort.z;w.y=hoehe(w.xz)+.07+length(w.xz-cameraPosition.xz)*.004;sicht=nah(w);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec2 p;varying vec3 w;varying float art,sicht;void main(){float r=length(p),a;vec3 c;
  if(art<.5){a=.62*(1.-smoothstep(.35,1.,r));c=mix(vec3(.13,.12,.24),uDunkel*.4,.4);}
  else if(art<1.5){float wi=atan(p.y,p.x),wab=.05*sin(wi*5.+uT*.9)+.035*sin(wi*9.-uT*1.4);r+=wab;
    float saum=smoothstep(.76,.86,r)*(1.-smoothstep(.86,.95,r));a=.6*(1.-smoothstep(.6,.9,r));c=vec3(.15,.12,.22);
    c=mix(c,vec3(.80,.70,.92),saum*.85);a=max(a,saum*.75);}
  else{c=akzent(art-2.);a=.42*pow(max(1.-r,0.),2.);}
  a*=sicht;gl_FragColor=vec4(nebel(c,w)*a,a);}`, { ...VORMAL, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }), 1);

  // ---------- Felsen ----------
  const gFels = vorrat(felsForm(), MAX.fels, ["ort", "art"]);
  netz(gFels, mat(`attribute vec4 ort,art;varying vec3 w,n,o;varying float m,s;
  void main(){s=art.x;float a=s*6.283,k=cos(a),l=sin(a);vec3 g=ort.w*vec3(1.+.1*sin(s*37.),.95+.12*sin(s*53.),1.+.1*cos(s*29.));
  vec3 p=position*g,q=normal/g;p.y-=ort.w*.08;o=position+s*9.;p.xz=mat2(k,l,-l,k)*p.xz;q.xz=mat2(k,l,-l,k)*q.xz;
  n=normalize(q);w=ort.xyz+p;m=maske(ort.xz);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec3 w,n,o;varying float m,s;void main(){
  float f1=sin(o.x*5.+sin(o.y*4.+o.z*3.)*1.6)*sin(o.z*5.5+o.y*2.),f2=sin(o.x*13.+o.z*9.)*sin(o.y*15.-o.z*7.);
  vec3 N=normalize(n+.05*vec3(cos(o.x*7.+f2),0.,cos(o.z*8.-o.y*3.))),V=normalize(cameraPosition-w);
  float rand=1.-max(dot(N,V),0.),oben=N.y*.5+.5,licht=clamp(dot(N,uSun)*.45+oben*.6,0.,1.);
  // dunkler, kühler Stein: hebt sich von Papier, Wiese und Nacht ab
  vec3 stein=mix(vec3(.17,.14,.28),vec3(.62,.54,.70),smoothstep(.12,.95,licht)+f1*.05+f2*.025);
  stein=mix(stein,stein*(uDunkel+.55),.45*m);
  float schicht=smoothstep(.86,1.,sin(o.y*8.+f1*1.3));stein*=1.-.16*schicht;
  float moos=smoothstep(.62,.80,n.y+.07*sin(o.x*4.1+1.7*sin(o.z*3.3))+f2*.03);vec3 mo=mix(uDunkel,uHell,.35+.55*licht+f2*.12);
  vec3 grau=mix(vec3(.45,.45,.55),vec3(.80,.78,.78),licht+f2*.08);
  vec3 c=mix(stein,mix(grau,mo,m),moos*.85);
  c*=mix(.5,1.,smoothstep(-.1,.55,w.y-hoehe(w.xz)));
  vec3 kante=mix(uSonne,vec3(1.),.25);float gegen=.55+.45*dot(-V,uSun);
  c+=kante*(.95*smoothstep(.42,.90,rand)*smoothstep(-.2,.5,N.y+.45*dot(N,uSun)))*gegen*(1.+.35*uNacht);
  c+=mix(uNebel,uA1,.3)*uNacht*.35*rand*rand;
  gl_FragColor=vec4(nebel(c,w),1.);}`), 0);

  // ---------- Windringe ----------
  const gRing = vorrat(ringForm(), MAX.ring, ["ort", "art"]);
  netz(gRing, mat(`attribute vec4 ort,art;varying vec3 w;varying float l,q,b,sicht;
  void main(){l=position.x;q=position.y;b=position.z;float a=l*6.28318,r,z,br;
  if(b<2.5){float f=a*3.+b*2.094-uT*2.2+art.x*6.;br=.045+.085*pow(.5+.5*sin(a*2.-uT*3.+b*2.1),1.5);r=1.09+.085*cos(f);z=.10*sin(f);
    float dreh=f*.5+a;r+=q*br*cos(dreh)*.8;z+=q*br*(.35+.65*abs(sin(dreh)));}
  else{r=mix(.70,1.14,q*.5+.5);z=0.;}
  vec3 p=vec3(cos(a)*r,sin(a)*r,z)*ort.w;float k=cos(art.y),s=sin(art.y);p.xz=vec2(p.x*k+p.z*s,-p.x*s+p.z*k);
  w=ort.xyz+p;sicht=nah(w)*smoothstep(1.,4.,length(w-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec3 w;varying float l,q,b,sicht;void main(){vec3 c;float a;
  if(b<2.5){c=akzent(b);float e=1.-q*q;float strom=pow(.5+.5*sin(l*12.566-uT*5.+b*2.1),4.);
    c=mix(c*.82,c+.18,e)+mix(c,uSonne,.5)*(.55*strom*e);a=smoothstep(0.,.35,e)*.96;}
  else{float h=q*.5+.5;c=mix(uA3,uA1,.5+.5*sin(l*6.283-uT*1.6));c=mix(c,vec3(1.),.35);a=.30*h*h*(1.-smoothstep(.86,1.,h))*(.7+.3*sin(l*25.1+uT*2.));}
  a*=sicht;gl_FragColor=vec4(nebel(c,w)*a,a);}`, { ...VORMAL, side: T.DoubleSide }), 3);

  // ---------- Graunebel: je acht weiche Ballen, hinten zuerst ----------
  const gNebel = vorrat(viereck(), MAX.graunebel * BALLEN.length, ["ort", "art"]);
  netz(gNebel, mat(`attribute vec4 ort,art;varying vec2 p,aus;varying vec3 w;varying float sicht,s;
  void main(){s=art.x;p=position.xy;vec3 m=ort.xyz;m+=vec3(sin(uT*.7+s*30.),.4*sin(uT*.9+s*50.),cos(uT*.6+s*40.))*ort.w*.10;
  vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  float g=ort.w*(1.+.05*sin(uT*1.1+s*20.));aus=art.yz;w=m+X*p.x*g*1.12+Y*p.y*g*.86;
  sicht=nah(m)*smoothstep(2.5,6.5,length(m-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec2 p,aus;varying vec3 w;varying float sicht,s;void main(){float a0=s*30.,r=length(p);
  vec2 q=p*2.6+a0;q+=.55*vec2(sin(q.y*1.7+uT*.9),cos(q.x*1.5-uT*.7));float f=sin(q.x*1.9+uT*.4)*sin(q.y*2.1-uT*.5)+.5*sin(q.x*4.3-uT*.8+q.y)*sin(q.y*4.7+uT*.6);
  float d=1.-r+f*.13,a=smoothstep(.04,.52,d);
  vec3 c=mix(vec3(.14,.12,.21),vec3(.37,.33,.46),clamp(.42+p.y*.55+f*.28,0.,1.));
  // heller Saum nur an der Außenseite des ganzen Schwadens
  float rand=smoothstep(.08,.24,d)*(1.-smoothstep(.24,.55,d))*smoothstep(-.1,.8,dot(p,aus));c+=vec3(.50,.40,.62)*rand;
  a*=.90*smoothstep(-.1,1.1,w.y-hoehe(w.xz))*sicht;gl_FragColor=vec4(nebel(c,w)*a,a);}`, VORMAL), 2);

  // ---------- Tropfen: Vierecke mit rechnerisch exakter Tropfenform, Brechung und Hof ----------
  const gTropfen = vorrat(viereck(), MAX.tropfen, ["ort", "art"]);
  netz(gTropfen, mat(`attribute vec4 ort,art;varying vec2 p;varying vec3 w,rechts,hoch;varying float fa,sicht,ph;
  void main(){fa=art.y;ph=art.x*6.283+uT*2.3;p=position.xy*2.5;vec3 m=ort.xyz;m.y+=.13*sin(ph);
  rechts=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 auf=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  hoch=normalize(auf+vec3(0.,1.2,0.));w=m+(rechts*p.x+hoch*p.y)*ort.w;w+=normalize(cameraPosition-m)*ort.w*.6;
  float a=.13*sin(ph*.7),k=cos(a),l=sin(a);p=vec2(p.x*k+p.y*l,p.y*k-p.x*l);p*=vec2(1.+.045*sin(ph*2.),1.-.045*sin(ph*2.));
  sicht=nah(w)*smoothstep(1.,3.,length(w-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec2 p;varying vec3 w,rechts,hoch;varying float fa,sicht,ph;
  vec3 umwelt(vec3 d){vec3 b=mix(uHell,uDunkel,smoothstep(0.,-.7,d.y));return d.y>0.?mix(uHor,uOben,1.-exp(-d.y*2.4)):b;}
  void main(){vec3 A=akzent(fa);A*=mix(vec3(1.),vec3(.70,.88,.98),smoothstep(.8,1.,min(A.r,min(A.g,A.b))));float r=length(p-vec2(0.,-.2));
  // Hof
  float hof=exp(-max(r-.62,0.)*2.1)*(1.-smoothstep(1.7,2.28,r));vec3 hc=mix(A,vec3(1.),.22);float a=hof*(.44+.06*sin(ph));vec3 aus=hc*a;float al=a*mix(.8,.35,uNacht);
  // Körper: Halbmesser² = (1-y²)·((1-y)/2)^1.5
  float y=clamp(p.y,-.999,.999),u=(1.-y)*.5,h=u*sqrt(u),g=(1.-y*y)*h,F=g-p.x*p.x-max(abs(p.y)-.999,0.);
  float deck=clamp(F/max(fwidth(F),1e-4)+.5,0.,1.);
  if(deck>0.){float z=sqrt(max(F,0.)),dg=-2.*y*h-(1.-y*y)*.75*sqrt(u);vec3 nl=normalize(vec3(p.x,-dg*.5,z+.02));
   vec3 vor=cross(rechts,hoch),N=normalize(rechts*nl.x+hoch*nl.y+vor*nl.z),V=normalize(w-cameraPosition);
   vec3 R=reflect(V,N),B=refract(V,N,.72);float fr=pow(1.-clamp(nl.z,0.,1.),3.);
   // Durchlicht sammelt sich gegenüber der Lichtquelle
   float glut=smoothstep(.35,-.75,p.y+.35*p.x+.25*length(p));
   vec3 tief=A*mix(.80,1.,smoothstep(-.9,.5,-p.y+.25*p.x));
   vec3 c=mix(tief,tief*umwelt(B)*1.3+A*.30,.45);
   c+=mix(A,uSonne,.55)*glut*.42;
   c=mix(c,umwelt(R)*.8+A*.35,.12+.4*fr);
   c+=mix(uSonne,vec3(1.),.4)*smoothstep(.62,.98,1.-nl.z)*.55;
   vec2 gl=(p-vec2(-.24,.06))*mat2(.88,-.47,.47,.88);float glanz=1.-smoothstep(.7,1.,length(gl/vec2(.10,.23)));
   float punkt=1.-smoothstep(.6,1.,length((p-vec2(-.30,-.34))/.065));
   c+=vec3(1.05)*(glanz*.95+punkt*.8);c+=A*uNacht*.25;
   aus=mix(aus,c,deck);al=mix(al,1.,deck);}
  vec3 n=nebel(aus/max(al,.001),w);aus=mix(aus,n*al,.55);gl_FragColor=vec4(aus,al)*sicht;}`, VORMAL), 5);

  // ---------- Boni: Seifenblasen mit Zeichen (art.y: 0 Magnet, 1 Schild, 2 Regenbogen, 3 leere Blase um die Figur) ----------
  const gBonus = vorrat(viereck(), MAX.bonus, ["ort", "art"]);
  netz(gBonus, mat(`attribute vec4 ort,art;varying vec2 p;varying vec3 w;varying float so,sicht,ph;
  void main(){so=art.y;ph=art.x*6.283+uT*2.;p=position.xy*1.25;vec3 m=ort.xyz;if(so<2.5)m.y+=.16*sin(ph);
  vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  float g=ort.w*(1.+.03*sin(ph*1.7));w=m+(X*p.x*(1.+.02*sin(ph*2.3))+Y*p.y)*g;sicht=nah(m)*(so>2.5?1.:smoothstep(1.,3.,length(m-cameraPosition)));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec2 p;varying vec3 w;varying float so,sicht,ph;
  float fl(float d){return clamp(.5-d/max(fwidth(d),1e-4),0.,1.);}
  void main(){float r=length(p),innen=fl(r-1.);vec3 s=.5+.5*cos(6.283*(r*1.1+p.y*.35+uT*.12+vec3(0.,.33,.67)));
  float rand=smoothstep(.55,1.,r)*innen;vec3 c=mix(vec3(1.),s,.6);float a=innen*(so>2.5?.05:.20)+rand*(so>2.5?.42:.6);
  float hof=(1.-innen)*exp(-(r-1.)*9.)*(so>2.5?.0:.45);vec3 aus=c*a+mix(uSonne,vec3(1.),.4)*hof;a+=hof*.6;
  vec2 g=(p-vec2(-.5,.55))*mat2(.76,-.65,.65,.76);float glanz=(1.-smoothstep(.6,1.,length(g/vec2(.09,.24))))*innen;
  if(so<2.5){vec2 q=p/.66;float z=0.,ra=0.;vec3 f=vec3(1.);
   if(so<.5){float ax=abs(q.x),d=q.y<-.05?abs(length(q-vec2(0.,-.05))-.52)-.21:max(abs(ax-.52)-.21,q.y-.72);z=fl(d);ra=fl(d-.09);f=q.y>.36?vec3(.97,.97,1.):vec3(.94,.24,.34);f*=.9+.2*smoothstep(-.8,.7,q.y-q.x*.4);}
   else if(so<1.5){float b=q.y>-.05?.68:.68*sqrt(max(0.,1.-pow((-.05-q.y)/.8,2.)));float d=max(abs(q.x)-b,q.y-.72+.12*abs(q.x));z=fl(d*.8);ra=fl(d*.8-.09);f=q.x<0.?vec3(.32,.66,.98):vec3(.17,.46,.88);}
   else{vec2 e=q-vec2(0.,-.42);float l=length(e),d=max(max(l-1.,.34-l),-e.y);z=fl(d);ra=fl(d-.08);f=l>.835?vec3(.97,.33,.40):l>.67?vec3(1.,.74,.22):l>.505?vec3(.32,.78,.46):vec3(.30,.56,.96);}
   aus=mix(aus,vec3(1.),ra*.92);a=mix(a,1.,ra);aus=mix(aus,f,z);}
  aus+=glanz*.8;a=max(a,glanz*.8);gl_FragColor=vec4(nebel(aus/max(a,.001),w)*a,a)*sicht;}`, VORMAL), 5);

  // ---------- Farbspur: Fußband und zwei Bänder an den Segelspitzen ----------
  const spurOrt = new Float32Array(3 * SPUR * 2 * 3), spurDaten = new Float32Array(3 * SPUR * 2 * 3), spurIdx = [];
  for (let b = 0; b < 3; b++) for (let i = 0; i < SPUR; i++) for (let s = 0; s < 2; s++) {
    const k = ((b * SPUR + i) * 2 + s) * 3; spurDaten[k] = i / (SPUR - 1); spurDaten[k + 1] = s * 2 - 1; spurDaten[k + 2] = b;
    if (s && i < SPUR - 1) { const e = (b * SPUR + i) * 2; spurIdx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); }
  }
  const gSpur = new T.BufferGeometry(), aSpur = new T.BufferAttribute(spurOrt, 3).setUsage(T.DynamicDrawUsage), uSpurArt = eigen.uSpurArt;
  gSpur.setAttribute("position", aSpur); gSpur.setAttribute("art", new T.BufferAttribute(spurDaten, 3)); gSpur.setIndex(spurIdx);
  const spur = netz(gSpur, mat(`attribute vec3 art;varying vec3 w,d;void main(){w=position;d=art;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec3 w,d;void main(){float l=d.x,v=d.y;
  float wl=v+.16*sin(l*9.-uT*7.);vec3 c=mix(uA1,uA2,smoothstep(-.5,-.16,wl));c=mix(c,uA3,smoothstep(.16,.5,wl));
  if(d.z>.5)c=mix(d.z<1.5?uA1:uA3,uA2,l);
  float faser=.5+.5*sin(v*17.+sin(l*7.-uT*5.)*2.);c=mix(c,vec3(1.),.10+.16*faser*(1.-l));c+=c*uGlut*.35;
  float a=(1.-smoothstep(.35,1.,abs(v)))*smoothstep(0.,.05,l)*pow(1.-l,1.25)*(d.z>.5?uSpurArt.y*.8:uSpurArt.x*.86);
  a*=smoothstep(1.2,3.6,length(w-cameraPosition));gl_FragColor=vec4(nebel(c,w)*a,a*.9);}`, { ...VORMAL, side: T.DoubleSide }), 4);
  // Verlauf: je Punkt drei Orte (Fuß, Spitze links, rechts) und Querrichtung x/z
  const verlauf = new Float32Array(SPUR * 11);
  let spurDa = false;

  // ---------- Partikel ----------
  const gTeile = vorrat(viereck(), TEILE, ["ort", "flug", "art"]); gTeile.instanceCount = TEILE;
  const tOrt = gTeile.attributes.ort, tFlug = gTeile.attributes.flug, tArt = gTeile.attributes.art;
  tOrt.array.fill(-1e4); tFlug.array.fill(1);
  // art: 0 Spritzer (fliegt zur Figur), 1 Blütenblatt, 2 Funke, 3 Windstreifen, 4 Staub
  netz(gTeile, mat(`attribute vec4 ort,flug,art;varying vec2 p;varying vec3 c,w;varying float ty,t,al;
  void main(){float s=uT-ort.w;t=s/flug.w;gl_Position=vec4(0.,0.,-2.,1.);if(t<0.||t>=1.)return;
  p=position.xy;ty=art.y;float gr=art.x,z=art.w*6.283;vec3 m=ort.xyz,v=flug.xyz,X,Y;
  c=art.z<2.5?akzent(art.z):art.z<3.5?mix(uSonne,vec3(1.),.3):mix(vec3(.55,.52,.62),uNebel,.45);
  al=1.;X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
  if(ty<.5){float e=1.-t;m=uFigur+ort.xyz*e*e+v*(e*(1.-exp(-t*7.)))+vec3(cos(z+t*9.),sin(z+t*8.),0.)*.45*e*t;gr*=(.35+.65*e)*smoothstep(0.,.08,t);}
  else if(ty<1.5){m+=v*(1.-exp(-1.5*s))/1.5;m.y-=.55*s*s*.5;m+=vec3(sin(s*2.6+z),.35*sin(s*3.7+z*2.),cos(s*2.1+z))*.35*min(s,1.);
    float a=s*(3.+art.w*3.)+z,b=s*2.3+z*3.;X=vec3(cos(a),sin(a)*.5,sin(a)*.86);Y=normalize(vec3(-sin(a)*cos(b),cos(b),cos(a)*sin(b)+.2));
    gr*=smoothstep(0.,.12,t)*(1.-smoothstep(.75,1.,t));c=mix(c,vec3(1.),.12+.18*art.w)*(.82+.25*abs(X.x));}
  else if(ty<3.5){vec3 rel=v-uVel;float len=1.;
    if(ty<2.5){m+=v*(1.-exp(-1.2*s))/1.2;m.y-=1.4*s*s;rel.y-=2.8*s;len=.10+.012*length(rel);gr*=1.-t*t;al=1.-t*t*t;}
    else{rel=vec3(uVel.x*.2,uVel.y,uVel.z);len=art.w*2.4+1.4;al=.34*smoothstep(0.,.2,t)*smoothstep(1.,.7,t);}
    Y=normalize(rel+1e-4);X=normalize(cross(Y,normalize(cameraPosition-m)));Y*=max(len/gr,1.);}
  else{m+=v*(1.-exp(-3.*s))/3.;gr*=.5+1.1*sqrt(t);al=.46*(1.-t)*(1.-t);}
  w=m+(X*p.x+Y*p.y)*gr;al*=smoothstep(.9,3.,length(m-cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  `varying vec2 p;varying vec3 c,w;varying float ty,t,al;void main(){float r=length(p),a,k=1.;vec3 f=c;
  if(ty<.5){a=1.-smoothstep(.45,.62,r);f=mix(c,vec3(1.15),.75*(1.-smoothstep(.08,.24,length(p-vec2(-.16,.18)))));float h=.3*max(1.-r,0.);a=max(a,h);}
  else if(ty<1.5){float b=.62*sqrt(max(1.-p.y*p.y,0.))*(.72-.38*p.y)*(1.-.35*smoothstep(.55,1.,p.y)*(1.-abs(p.x)*4.));a=smoothstep(0.,.10,b-abs(p.x));f*=.86+.22*(p.y*.5+.5);f+=uSonne*.12*(1.-abs(p.x)*2.);}
  else if(ty<2.5){a=pow(max(1.-abs(p.x),0.),1.6)*pow(max(1.-abs(p.y),0.),.8);f=mix(c*1.25,vec3(1.5),pow(a,3.))*mix(1.,.72,uNacht);k=.55;}
  else if(ty<3.5){a=(1.-p.x*p.x)*(1.-p.y*p.y);f=mix(vec3(1.),uSonne,.4);k=.8;}
  else{a=1.-smoothstep(.1,1.,r);a*=.85+.15*sin(p.x*6.+t*5.)*sin(p.y*5.);f*=.85+.3*(p.y*.5+.5);}
  a*=al;gl_FragColor=vec4(f*a,a*k);}`, { ...VORMAL, side: T.DoubleSide }), 6);

  let naechstes = 0, neuDa = false;
  const Z = Math.random;
  function teil(ty, x, y, z, vx, vy, vz, leben, gr, fa) {
    const k = naechstes * 4; naechstes = (naechstes + 1) % TEILE; neuDa = true;
    const o = tOrt.array, f = tFlug.array, a = tArt.array;
    o[k] = x; o[k + 1] = y; o[k + 2] = z; o[k + 3] = eigen.uT.value;
    f[k] = vx; f[k + 1] = vy; f[k + 2] = vz; f[k + 3] = leben;
    a[k] = gr; a[k + 1] = ty; a[k + 2] = fa; a[k + 3] = Z();
  }
  const menge = (n) => Math.max(1, Math.round(n * (.4 + .6 * q.deko)));

  // ---------- Ereignisse ----------
  let S = null, rausch = false, blueten = 0, funken = 0, streifen = 0;
  bus.hoere("tropfen", (e) => {
    if (!S) return;
    const p = S.pos, dx = (e.x ?? p.x) - p.x, dy = (e.y ?? p.y + 1.2) - p.y - 1.3, dz = Math.max((e.z ?? p.z) - p.z, -2.5), f = e.farbe ?? 0;
    for (let i = menge(11); i--;) { const w = Z() * 6.283, v = 1.1 + Z() * 1.5; teil(0, dx, dy, dz, Math.cos(w) * v, Math.sin(w) * v + .5, (Z() - .3) * 1.4, .42 + Z() * .3, .10 + Z() * .13, f); }
  });
  function bluetenStoss(n, kraft) {
    const p = S.pos, v = S.vel;
    for (let i = menge(n); i--;) { const w = Z() * 6.283, a = (.5 + Z()) * kraft; teil(1, p.x + Math.cos(w) * .8, p.y + .2, p.z + Math.sin(w) * .8 - .6, v.x * .8 + Math.cos(w) * a, 1.6 + Z() * kraft, v.z * (1.15 + .25 * Z()) + Math.sin(w) * a, 1.1 + Z() * .8, .13 + Z() * .11, i % 3); }
  }
  function funkenKranz(n, r, hoch) {
    const p = S.pos, v = S.vel;
    for (let i = menge(n), m = i; i--;) { const w = i / m * 6.283, c = Math.cos(w), s = Math.sin(w); teil(2, p.x + c * r, p.y + hoch + s * r, p.z - .5, v.x + c * 5, v.y + s * 5 + 1, v.z * 1.12, .5 + Z() * .35, .055, i % 4); }
  }
  bus.hoere("landung", (e) => { if (S) bluetenStoss(e.gut ? 26 : 9, e.gut ? 3.6 : 2); });
  bus.hoere("ring", () => { if (S) { funkenKranz(26, 1.5, 1.3); bluetenStoss(10, 3); } });
  bus.hoere("bonus", () => { if (S) { funkenKranz(30, 1.4, 1.3); bluetenStoss(14, 3.2); } });
  bus.hoere("blaseweg", () => { if (S) funkenKranz(34, 2, 1.3); });
  bus.hoere("kette", () => { if (S) funkenKranz(16, .8, 1.3); });
  bus.hoere("beinahe", (e) => { if (S) for (let i = menge(8); i--;) teil(2, ((e.x ?? S.pos.x) + S.pos.x) / 2, S.pos.y + .4 + Z() * 1.4, S.pos.z - .5, S.vel.x + (Z() - .5) * 5, S.vel.y + 2 + Z() * 3, S.vel.z * 1.1, .45 + Z() * .3, .05, 3); });
  bus.hoere("fels", (e) => {
    if (!S) return;
    const x = e.x ?? S.pos.x, z = e.z ?? S.pos.z, y = hoehe(x, z);
    for (let i = menge(14); i--;) { const w = Z() * 6.283; teil(4, x + Math.cos(w) * .7, y + .3 + Z() * .8, z + Math.sin(w) * .5 + .8, S.vel.x * .5 + Math.cos(w) * 4, 1.5 + Z() * 3, S.vel.z * .8 + Math.sin(w) * 3, .5 + Z() * .4, .28 + Z() * .34, 4); }
    for (let i = menge(8); i--;) teil(2, x, y + 1, z + .5, S.vel.x + (Z() - .5) * 9, 3 + Z() * 4, S.vel.z * .9 + 2, .4 + Z() * .3, .05, 3);
  });
  bus.hoere("rausch", (e) => { rausch = !!e.an; if (S && rausch) { funkenKranz(36, 1.1, 1.4); bluetenStoss(24, 4.5); } });
  bus.hoere("start", () => { rausch = false; spurDa = false; tOrt.array.fill(-1e4); neuDa = true; });

  const maskeBei = (x, z) => { const m = U.uMaske.value?.image?.data; if (!m) return 0; return m[(Math.floor(z / 1.5) & 127) * 128 + (Math.floor(x / 1.5) & 127)] / 255; };

  function spurKopf(sp, k, qx, qz) {
    const p = sp.pos, V = verlauf, neig = (sp.lenkung || 0) * .25;
    V[k] = p.x; V[k + 1] = sp.amBoden ? Math.max(p.y, hoehe(p.x, p.z)) + .12 : p.y + .15; V[k + 2] = p.z;
    for (let s = 0; s < 2; s++) { const c = s ? 1.75 : -1.75; V[k + 3 + s * 3] = p.x + qx * c; V[k + 4 + s * 3] = p.y + 2.75 - c * neig; V[k + 5 + s * 3] = p.z + qz * c + .1; }
    V[k + 9] = qx; V[k + 10] = qz;
  }
  function legeSpur(sp) {
    const p = sp.pos, v = sp.vel, l = Math.hypot(v.x, v.z), qx = l > .1 ? -v.z / l : 1, qz = l > .1 ? v.x / l : 0;
    if (spurDa && Math.abs(p.z - verlauf[2]) + Math.abs(p.x - verlauf[0]) > 9) spurDa = false;
    if (!spurDa) { for (let i = 0; i < SPUR; i++) spurKopf(sp, i * 11, qx, qz); spurDa = true; }
    // Punkt 0 klebt an der Figur, Punkt 1 ist der jüngste feste Ort
    const dx = p.x - verlauf[11], dy = p.y + .13 - verlauf[12], dz = p.z - verlauf[13];
    if (dx * dx + dy * dy + dz * dz > SPURABSTAND * SPURABSTAND) verlauf.copyWithin(11, 0, (SPUR - 1) * 11);
    spurKopf(sp, 0, qx, qz);
    const breit = .38 + .035 * (sp.kombo || 1) + .16 * eigen.uGlut.value;
    for (let i = 0; i < SPUR; i++) {
      const h = i * 11, t = i / (SPUR - 1), wx = verlauf[h + 9], wz = verlauf[h + 10], welle = Math.sin(eigen.uT.value * 9 - i * .55) * .10 * t;
      for (let b = 0; b < 3; b++) {
        const o = h + b * 3, br = b ? .10 * (1 - t * .5) : breit * (.55 + .75 * t), k = (b * SPUR + i) * 6;
        const y = verlauf[o + 1] + welle * (b ? 1 : .5);
        spurOrt[k] = verlauf[o] - wx * br; spurOrt[k + 1] = y; spurOrt[k + 2] = verlauf[o + 2] - wz * br;
        spurOrt[k + 3] = verlauf[o] + wx * br; spurOrt[k + 4] = y; spurOrt[k + 5] = verlauf[o + 2] + wz * br;
      }
    }
    aSpur.needsUpdate = true;
  }

  // ---------- pro Bild ----------
  const vier = (g, n, i, a, b, c, d) => { const f = g.attributes[n].array, k = i * 4; f[k] = a; f[k + 1] = b; f[k + 2] = c; f[k + 3] = d; };
  const fertig = (g, n) => { g.instanceCount = n; g.attributes.ort.needsUpdate = true; if (g.attributes.art) g.attributes.art.needsUpdate = true; };
  function update(dt, sp) {
    S = sp; const p = sp.pos;
    if (sp.zustand !== "pause") eigen.uT.value += dt;
    eigen.uFigur.value.set(p.x, p.y + 1.3, p.z); eigen.uVel.value.copy(sp.vel);
    const imRausch = rausch || sp.rausch > 0;
    eigen.uGlut.value += ((imRausch ? 1 : 0) - eigen.uGlut.value) * Math.min(1, dt * 5);

    let t = 0, f = 0, r = 0, g = 0, b = 0, o = 0;
    const D = sp.dinge;
    if (D) for (let i = 0; i < D.length; i++) {
      const d = D[i]; if (!d.an || d.z > p.z + 14 || d.z < p.z - 165) continue;
      if (d.art === "tropfen" && t < MAX.tropfen) {
        vier(gTropfen, "ort", t, d.x, d.y, d.z, klemme((d.r || .55) * 1.13, .42, .7)); vier(gTropfen, "art", t, d.saat, d.farbe, 0, 0); t++;
        const h = d.y - hoehe(d.x, d.z); if (h < 6 && d.z > p.z - 70) vier(gFleck, "ort", b++, d.x, d.z, .75 + h * .12, 2 + d.farbe + .01);
      } else if (d.art === "fels" && f < MAX.fels) {
        vier(gFels, "ort", f, d.x, d.y, d.z, d.r); vier(gFels, "art", f, d.saat, 0, 0, 0); f++; vier(gFleck, "ort", b++, d.x, d.z, d.r * 1.9, .01);
      } else if (d.art === "bonus" && o < MAX.bonus - 1) {
        vier(gBonus, "ort", o, d.x, d.y, d.z, d.r); vier(gBonus, "art", o, d.saat, d.farbe, 0, 0); o++; vier(gFleck, "ort", b++, d.x, d.z, 1.7, 2.01 + d.farbe);
      } else if (d.art === "ring" && r < MAX.ring) {
        vier(gRing, "ort", r, d.x, d.y, d.z, d.r); vier(gRing, "art", r, d.saat, Math.atan(mitte(d.z + 1) - mitte(d.z - 1)) * .5, 0, 0); r++;
      } else if (d.art === "graunebel" && g < MAX.graunebel * BALLEN.length) {
        for (let k = 0; k < BALLEN.length; k++, g++) { const B = BALLEN[k], l = Math.hypot(B[0], B[1]) + .01; vier(gNebel, "ort", g, d.x + B[0] * d.r, d.y + B[1] * 2.6, d.z + B[2] * d.r, d.r * B[3]); vier(gNebel, "art", g, (d.saat + k * .137) % 1, B[0] / l, B[1] / l, 0); } vier(gFleck, "ort", b++, d.x, d.z, d.r * 1.16, 1.01);
      }
    }
    if (sp.blase && sp.zustand !== "ende") { vier(gBonus, "ort", o, p.x, p.y + 1.35, p.z, 2.05); vier(gBonus, "art", o++, 0, 3, 0, 0); }
    fertig(gBonus, o); fertig(gTropfen, t); fertig(gFels, f); fertig(gRing, r); fertig(gNebel, g); fertig(gFleck, b);

    const laeuft = sp.zustand === "spiel" || sp.zustand === "verblasst", v = sp.vel, tempo = sp.tempo || 0;
    if (laeuft) {
      // Blütenblätter dort, wo die Farbe gerade ankommt
      blueten = Math.min(3, blueten + dt * (imRausch ? 34 : 20) * q.deko * klemme((sp.kraft ?? 100) / 40, 0, 1));
      while (blueten >= 1) {
        blueten--;
        for (let j = 0; j < 7; j++) {
          const z = p.z - 5 - Z() * 38, x = mitte(z) + (Z() - .5) * 26, m = maskeBei(x, z);
          if (m > .08 && m < .75) { teil(1, x, hoehe(x, z) + .3, z, (Z() - .5) * 2.5, 2 + Z() * 2.2, v.z * .25, 1.7 + Z() * .9, .14 + Z() * .11, Math.floor(Z() * 3)); break; }
        }
      }
      if (imRausch) for (funken += dt * 60 * (.4 + .6 * q.deko); funken >= 1; funken--) { const w = Z() * 6.283, a = .5 + Z() * .9; teil(2, p.x + Math.cos(w) * a, p.y + .3 + Z() * 2.2, p.z - Z(), v.x + Math.cos(w) * 1.6, v.y + 1.4 + Z() * 2.5, v.z * (.86 + Z() * .12), .5 + Z() * .5, .04 + Z() * .03, Math.floor(Z() * 4)); }
      const eile = klemme((tempo - 21) / 9, 0, 1);
      if (eile > 0) for (streifen += dt * 26 * eile; streifen >= 1; streifen--) { const w = Z() * 3.6 - .25, a = 4.2 + Z() * 5; teil(3, p.x + v.x * .7 + Math.cos(w) * a, p.y + 1.6 + v.y * .7 + Math.sin(w) * a * .9, p.z - 16 - Z() * 22, 0, 0, 0, 1.3, .022 + Z() * .018, 3); }
    }
    if (neuDa) { tOrt.needsUpdate = tFlug.needsUpdate = tArt.needsUpdate = true; neuDa = false; }

    const zeigen = laeuft || sp.zustand === "pause", lw = Math.min(1, dt * 6);
    uSpurArt.value.x += ((zeigen ? klemme(tempo / 10, 0, 1) * (sp.amBoden ? 1 : .6) * (.35 + .65 * klemme((sp.kraft ?? 100) / 50, 0, 1)) : 0) - uSpurArt.value.x) * lw;
    uSpurArt.value.y += ((zeigen && !sp.amBoden ? 1 : 0) - uSpurArt.value.y) * lw;
    spur.visible = uSpurArt.value.x > .01 || uSpurArt.value.y > .01;
    if (sp.zustand !== "pause") legeSpur(sp);
  }
  return { update };
}

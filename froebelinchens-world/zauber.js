// Fröbelinchens World – alles Farbige an Kampf und Belohnung: Kleckse, Bänder, Funken, Bodenfelder.
// Drei Zeichenaufrufe (Boden, Bänder, Teilchen) aus festen Vorräten. Bewegung rechnet der Shader aus Startwerten.
import { T, U, GLSL, bus, farbe, klemme } from "./kern.js";
import { boden, hoehe, steg, STEGE } from "./karte.js";
import { FAEHIGKEITEN } from "./werte.js";

// Vormultipliziertes Mischen: a=0 leuchtet dazu, a=1 deckt
const VORMAL = { transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation };
const { sin, cos, PI, min, max, hypot, random, floor, sqrt } = Math, TAU = PI * 2;
const spanne = (a, b) => a + random() * (b - a);

const F = { rot: "#FF4F7B", orange: "#FF8A3C", gold: "#FFC63A", gruen: "#57D07E", blau: "#3C9DFF", violett: "#9A74FF", tuerkis: "#48DCCB", weiss: "#FFF4DC", unfug: "#3A1F66", pflaume: "#7A3FA8", erde: "#B58A5E", staub: "#F0DCB8", warn: "#FF2F55", wasser: "#A9E6F2", smaragd: "#12A67E", rosa: "#FFA6C9", rost: "#D9632E", perle: "#FFD9E4", glut: "#FFB23E" };
for (const k in F) F[k] = farbe(F[k]);
const REGEN = [F.rot, F.orange, F.gold, F.gruen, F.blau, F.violett];
const BUNT = [F.rot, F.gold, F.tuerkis, F.violett, F.orange, F.gruen, F.blau], UNFUG = [F.unfug, F.pflaume, F.violett], FUNKEN = [F.gold, F.glut, F.weiss];
const einer = (l) => l[floor(random() * l.length)];

// Arten im Shader
const B = { klecks: 0, ziel: 1, tipp: 2, kreis: 3, linie: 4, ring: 5, kegel: 6, schock: 7, sonne: 8, wasser: 9, wirbel: 10, glanz: 11, sicher: 12 };
const S = { hieb: 0, schweif: 1, spirale: 2, saeule: 3, vorhang: 4, spur: 5, umlauf: 6, bogen: 7, zickzack: 8 };
const P = { tropfen: 0, klecks: 1, bluete: 2, funkel: 3, staub: 4, splitter: 5, glut: 6, kopf: 7, licht: 8, wasser: 9, konfetti: 10, falter: 11, blume: 12 };
const WELLE = 3.2, SPUR = 32;

const GEMEIN = /* glsl */`uniform float uT;uniform vec3 uHeld;
float grundY(vec2 p){float h=max(hoehe(p),.03);${STEGE.map(([a, b, c, d, h]) => `if(p.x>${a.toFixed(2)}&&p.x<${b.toFixed(2)}&&p.y>${c.toFixed(2)}&&p.y<${d.toFixed(2)})h=max(h,${h.toFixed(2)});`).join("")}return h;}
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
vec3 regen(float x){x=clamp(x,0.,1.)*5.;vec3 c=mix(vec3(1.,.31,.48),vec3(1.,.54,.23),clamp(x,0.,1.));c=mix(c,vec3(1.,.78,.23),clamp(x-1.,0.,1.));c=mix(c,vec3(.34,.82,.49),clamp(x-2.,0.,1.));c=mix(c,vec3(.24,.62,1.),clamp(x-3.,0.,1.));return mix(c,vec3(.60,.45,1.),clamp(x-4.,0.,1.));}
`;

// ---------- Boden: Flecken, Ringe und Warnflächen, dem Gelände folgend ----------
const BODEN_V = /* glsl */`attribute vec4 a,b,c,d;varying vec2 p;varying vec3 w,f;varying vec4 e;varying float art,l,t,s,hx;
void main(){art=b.x;t=uT-a.w;l=t/b.w;f=c.rgb;s=c.w;e=d;hx=b.y;p=position.xy*b.yz;p.y+=d.w;
 if(b.w<=0.||t<0.||l>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float k=cos(a.z),q=sin(a.z);w=vec3(a.x+p.x*k-p.y*q,0.,a.y-p.x*q-p.y*k);w.y=grundY(w.xz)+.05;
 // Tiefe ein Stück zur Kamera gerückt, damit Halme den Rand nicht verdecken
 vec3 v=normalize(cameraPosition-w);float vor=art>2.5&&art<6.5?.5:art<.5||art>10.5?.2:.45;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);vec4 n=projectionMatrix*viewMatrix*vec4(w+v*vor,1.);gl_Position.z=n.z/n.w*gl_Position.w;}`;
const BODEN_F = /* glsl */`uniform vec3 uSicher[4];varying vec2 p;varying vec3 w,f;varying vec4 e;varying float art,l,t,s,hx;
float strich(float d,float b){return 1.-smoothstep(b*.55,b,abs(d));}
void main(){float r=length(p),wi=atan(p.x,p.y),a=0.;vec3 c=f;float gl=0.;
 if(art<.5){                                                                      // Klecks: Lappen, Spritzer, dunkler Trockenrand
  float R=hx*.62*(1.-exp(-t*16.)),n=.20*sin(wi*3.+s*40.)+.13*sin(wi*5.-s*70.)+.10*sin(wi*8.+s*20.)+.22*(rs(p*2.3/hx+s*31.)-.5);
  float d=r-R*(1.+n);for(int i=0;i<5;i++){float g=float(i)*1.2566+s*9.+.5*sin(s*50.+float(i)*2.);vec2 o=vec2(sin(g),cos(g))*R*(1.28+.22*sin(s*30.+float(i)*4.));d=min(d,length(p-o)-R*(.10+.09*hs(vec2(float(i),s*17.))));}
  d/=hx;float weg=1.-smoothstep(.55,1.,l);float korn=rs(w.xz*5.);a=(1.-smoothstep(-.015,.025,d))*(.66+.22*korn)*weg;
  float rand=smoothstep(-.12,-.01,d);c=mix(f*(.94+.16*korn),f*.62,rand*.75);c=mix(c,vec3(1.),.28*smoothstep(.62,.8,rs(p*3.1/hx+s*7.))*(1.-rand));}
 else if(art<1.5){                                                                // Zielring: drei Pinselstriche
  float R=e.x,b=.085+.05*sin(wi*3.+uT*1.7)+.02*sin(wi*13.),d=r-R-.05*sin(uT*4.),seg=fract((wi/6.28318+uT*.11)*3.);
  float zug=smoothstep(0.,.12,seg)*(1.-smoothstep(.72,.90,seg));float k=strich(d,max(b,.05)*mix(1.15,.6,seg))*zug,o=strich(d,b+.10)*zug;
  a=max(k,o*.55);c=mix(vec3(.13,.10,.25),mix(f,vec3(1.),.18),k);a=max(a,.20*(1.-smoothstep(0.,R,r)));if(k+o<.01)c=f;gl=.25*k;}
 else if(art<2.5){                                                                // Tippmarke: Ring zieht sich zusammen, Punkt bleibt
  float R=mix(.72,.22,1.-pow(1.-min(l*1.6,1.),3.)),d=r-R,k=max(strich(d,.08*(1.-l*.4)),1.-smoothstep(.10,.15,r)),o=max(strich(d,.16),1.-smoothstep(.16,.24,r));
  a=max(k,o*.5)*(1.-smoothstep(.6,1.,l));c=mix(vec3(.13,.10,.25),f,k);}
 else if(art<6.5){                                                                // Warnfläche: d<0 innen, z läuft von 0 bis 1 in Füllrichtung
  float d,z,R=e.x,B=e.y,g=clamp(e.z,0.,1.),kern=0.;
  if(art<3.5){d=r-R;z=r/R;if(s>.5)for(int i=0;i<4;i++)if(uSicher[i].z>0.)d=max(d,uSicher[i].z-length(w.xz-uSicher[i].xy));}
  else if(art<4.5){vec2 q=abs(p-vec2(0.,R*.5))-vec2(B,R*.5);d=length(max(q,0.))+min(max(q.x,q.y),0.);z=p.y/R;}
  else if(art<5.5){d=max(r-R,B-r);z=(r-B)/max(R-B,.01);if(s>0.){d=max(d,r*sin(clamp(s-abs(wi),-1.5,1.5)));z=0.;kern=1.-smoothstep(B-.05,B,r);}}
  else{float x=abs(wi)-B;d=max(r-R,x>1.57?r:r*sin(x));z=r/R;}
  d+=.035*sin(w.x*2.1+w.z*1.7)+.015*sin(w.z*5.-w.x*3.);
  float in_=1.-smoothstep(-.03,.03,d),voll=1.-smoothstep(g-.015,g+.015,z+.02*sin(w.x*4.+w.z*3.));
  float zug=.5+.5*sin((w.x+w.z)*4.4+2.*rs(w.xz*1.2)-uT*2.2);
  c=mix(mix(f,vec3(1.,.55,.72),.30),mix(f,vec3(1.,.55,.30),.35*z),voll);c*=.93+.14*zug;a=in_*mix(.46+.12*zug,.76,voll);
  float kopf=in_*strich(z-g,.045)*step(.02,g)*(s>0.&&art>4.5?0.:1.);c=mix(c,vec3(1.,.95,.80),kopf);a=max(a,kopf*.95);
  float innen=strich(d+.12,.13),aussen=strich(d-.05,.12);c=mix(c,vec3(1.,.94,.80),innen);a=max(a,innen*.97);
  float ot=aussen*(1.-innen);c=mix(c,vec3(.16,.04,.24),ot);a=max(a,ot*.88);
  if(kern>0.&&a<.2){a=max(a,kern*(.10+.30*g*g));c=f;}
  float ende=smoothstep(.86,1.,g);c=mix(c,vec3(1.,.97,.86),.45*ende*in_);a*=smoothstep(0.,.08,t);gl=.12*voll*in_;}
 else if(art<7.5){                                                                // Schockring: läuft nach außen, nasse Kante
  float R=e.x*(1.-pow(max(1.-l,0.),2.4)),n=.10*sin(wi*7.+s*30.)+.07*sin(wi*11.-s*50.),d=(r-R*(1.+n*.35))/max(e.y,.01);
  float k=smoothstep(-1.,-.06,d)*(1.-smoothstep(-.06,.05,d));float n2=rs(p/max(r,.01)*2.2+vec2(r*1.4-t*3.,s*20.));a=k*k*(.55+.55*n2)*(1.-l*l);c=mix(f*.85,mix(f,vec3(1.),.55),smoothstep(-.32,-.04,d));gl=.3*a;}
 else if(art<8.5){                                                                // Sonne: gemaltes Rad mit Strahlen
  float R=e.x,an=min(t*4.,1.),aus=1.-smoothstep(.75,1.,l),x=r/(R*(.4+.6*an)),st=.5+.5*sin(wi*e.y+uT*1.1),st2=.5+.5*sin(wi*e.y-uT*.7+2.);
  float mitte=1.-smoothstep(.30,.36,x+.02*sin(wi*5.)),ring=strich(x-.45,.035),str=smoothstep(.52,.58,x)*(1.-smoothstep(.66+.30*st,.72+.30*st,x))*smoothstep(.30,.55,max(st,st2*.7));
  a=min((mitte*.38+ring*.9+str*.72)*an*aus,.92);c=mix(f,vec3(1.,.97,.84),ring*.6+.25*mitte);gl=.18*a+.35*pow(max(1.-x,0.),1.5)*aus*an;}
 else if(art<9.5){                                                                // Wasserringe
  float x=r/hx,k=strich(x-.9*l,.07)+.6*strich(x-.62*l,.05);a=min(k,1.)*.95*(1.-l);c=mix(f,vec3(1.),.75);}
 else if(art<10.5){                                                               // Wirbel, der festhält
  float x=r/e.x,g=wi+x*4.2+uT*3.2,k=smoothstep(.25,.8,.5+.5*sin(g*3.)),i=1.-smoothstep(.86,.98,x+.05*sin(wi*6.+uT*2.));a=i*(.45+.45*k)*smoothstep(0.,.2,x);c=mix(f*.75,mix(f,vec3(1.),.5),k*smoothstep(.2,1.,x));float ka=strich(x-.90-.05*sin(wi*6.+uT*2.),.05);c=mix(c,vec3(.93,1.,1.),ka);a=max(a,ka*.9)*e.y;}
 else if(art<11.5){float x=max(1.-r/hx,0.);gl=x*x*(1.-l)*min(t*20.,1.)*e.x;}
 else{float x=r/e.x,k=strich(r-e.x+.08,.11);a=max(k*.95,.30*(1.-smoothstep(.9,1.,x)));c=mix(f,vec3(1.,.98,.88),max(k,.4));gl=.30*(1.-smoothstep(.2,1.,x));} // sichere Stelle
 a=clamp(a,0.,1.);if(a+gl<.004)discard;c=nebel(c,w);gl_FragColor=vec4(c*a+f*gl,a);}`;

// ---------- Bänder ----------
const BAND_V = /* glsl */`attribute vec4 a,b,c,d;uniform vec4 uSpur[${SPUR}];varying vec3 w,f;varying float vu,vq,l,art,s,t,z;varying vec4 e;
vec3 bahn(float x){return mix(a.xyz,d.xyz,x)+vec3(0.,4.*b.w*x*(1.-x),0.);}
void main(){float u=position.x,q=position.y;vu=u;vq=q;art=b.x;t=uT-a.w;l=t/b.z;f=c.rgb;s=c.w;e=d;z=1.;float r=b.y,P=3.14159;w=a.xyz;
 if(b.z<=0.||t<0.||l>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
 if(art<.5){float g=b.w+(u-.5)*d.x,pr=pow(sin(P*clamp(u,.001,.999)),.7);vec3 o=vec3(-sin(g),0.,-cos(g));w+=o*r;w.y+=(u-.5)*d.y;w+=(o*.72+vec3(0.,.70,0.))*q*d.z*pr;}
 else if(art<1.5){float k=d.w,x=mix(max(k-.42,0.),k,u);vec3 g=bahn(x+.02)-bahn(x-.02);w=bahn(x);w+=normalize(cross(g,cameraPosition-w)+1e-5)*q*r*pow(max(u,.001),.7);w.y+=.10*sin(u*9.-uT*14.+s*6.)*(1.-u);}
 else if(art<2.5){float g=s*6.28318+u*d.y*6.28318+t*d.z,an=1.-pow(1.-min(max(l*1.8,t*1.4),1.),2.),R=r*(1.-.30*u)*(1.+.10*sin(u*8.+t*3.)),pr=sin(P*clamp(u,0.,1.));w+=vec3(sin(g)*R,u*d.x*an+l*d.x*.25,cos(g)*R);w.y+=q*d.w*pr;w.xz+=vec2(sin(g),cos(g))*q*d.w*.35*pr;}
 else if(art<3.5){float o=e.y>.5?1.:min(t*5.,1.);w+=re*q*r*(1.+.5*u*u)*(.35+.65*o);w.y+=u*d.x*o;}
 else if(art<4.5){float g=(s+u)/8.*6.28318,k=min(t/${WELLE.toFixed(1)},1.),R=r*(1.-(1.-k)*(1.-k));vec2 o=vec2(sin(g),cos(g)),m=a.xz+o*R;
  R=max(R-2.2*sin(m.x*.31+m.y*.17)-1.6*sin(m.y*.43),.1);z=k;float hh=clamp(q*.5+.5,0.,1.);
  if(d.x<.5){R+=.4*sin(g*23.+uT*3.)*hh+.6*hh;w.xz+=o*R;w.y=grundY(w.xz)-.1+hh*(1.9+.7*sin(g*17.-uT*2.)+.4*sin(g*41.+uT*3.1))*min(k*8.,1.);}
  else{R+=mix(-6.,.6,hh);w.xz+=o*max(R,0.);w.y=grundY(w.xz)+.22;}}
 else if(art<5.5){float x=u*${(SPUR - 1).toFixed(1)};int i=int(min(floor(x),${(SPUR - 2).toFixed(1)}));vec4 A=uSpur[i],B=uSpur[i+1],m=mix(A,B,x-float(i));vec3 g=B.xyz-A.xyz;vec2 n=length(g.xz)>.001?normalize(vec2(-g.z,g.x)):vec2(1.,0.);w=m.xyz;w.xz+=n*q*r*(1.-.35*u);w.y+=.30+.16*sin(u*11.-uT*5.)*u;z=m.w;}
 else if(art<6.5){float g=u*6.28318*d.z+d.w*t+s*6.28318,R=r*mix(1.,.15+.85*(1.-pow(max(1.-l,0.),2.5)),b.w),pr=d.z>.99?1.:pow(sin(P*clamp(u,.001,.999)),.6);w+=vec3(sin(g)*R,d.x+.10*sin(g*2.+t*3.+s*9.),cos(g)*R);w.y+=q*d.y*pr;w.xz+=vec2(sin(g),cos(g))*q*d.y*.4*pr;}
 else if(art<7.5){float g=P*(1.-u),R=r*(.55+.45*(1.-pow(1.-min(l*2.2,1.),3.)))+q*d.x;w+=re*cos(g)*R;w.y+=sin(g)*R*.92;}
 else{vec3 g=d.xyz-a.xyz,n=normalize(vec3(-g.z,0.,g.x)+1e-5);float P2=9.42478;w=mix(a.xyz,d.xyz,u)+n*sin(u*P2)*d.w;w.y+=.25*abs(sin(u*P2));w+=normalize(cross(g+n*cos(u*P2)*P2*d.w,cameraPosition-w)+1e-5)*q*r*sin(P*clamp(u,.02,.98));}
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const BAND_F = /* glsl */`varying vec3 w,f;varying float vu,vq,l,art,s,t,z;varying vec4 e;
// Kantenglättung liest knapp außerhalb, daher begrenzt
void main(){float u=clamp(vu,0.,1.),q=clamp(vq,-1.,1.),k=1.-q*q,a,gl=0.;vec3 c=f;float faser=rs(vec2((art>5.5&&art<6.5?abs(u*2.-1.)*4.:u*7.)-t*2.+s*30.,q*3.5+s*9.)),weich=smoothstep(0.,.45,k);
 if(art<.5){float x=l*1.75,fe=smoothstep(x-.85,x-.05,u)*(1.-smoothstep(x-.02,x+.02,u));a=fe*weich*(.70+.35*faser)*(1.-smoothstep(.7,1.,l));c=mix(f*.86,mix(f,vec3(1.),.72),smoothstep(.1,.85,q*.5+.5)*smoothstep(x-.5,x,u));gl=.35*a;}
 else if(art<1.5){a=weich*u*u*(.55+.5*faser);c=mix(f*.9,mix(f,vec3(1.),.45),u*k);gl=.35*a;}
 else if(art<2.5){a=smoothstep(0.,.5,k)*sin(3.14159*clamp(u,0.,1.))*smoothstep(0.,.12,max(l,t*.5))*(1.-smoothstep(.6,1.,l))*(.75+.3*faser);c=mix(f*.86,mix(f,vec3(1.),.42),smoothstep(.45,.9,k)*faser);gl=.16*a;}
 else if(art<3.5){float x=abs(q),st=rs(vec2(q*5.+s*9.,u*1.6-t*2.2)),h=exp(-x*x*5.)*(1.-u)*smoothstep(0.,.03,u+.02)*(1.-smoothstep(.45,1.,l))*smoothstep(1.,.6,x);a=h*.42;c=mix(f,vec3(1.),.5);gl=h*(.35+.55*st)*(e.y>.5?.25:.8);}
 else if(art<4.5){float hh=clamp(q*.5+.5,0.,1.),aus=1.-smoothstep(.80,1.,z);
  if(e.x<.5){                                                                     // Lichterwelle: goldener Schleier voller Funken
   float n=rs(vec2((s+u)*22.,hh*2.-t*1.4));vec2 g=vec2((s+u)*95.,hh*7.-t*2.6),o=floor(g);float fu=hs(o+3.),pu=max(1.-length(fract(g)-.5)*2.4,0.);
   c=mix(vec3(1.,.93,.70),vec3(1.,.62,.24),hh);a=pow(1.-hh,1.6)*(.30+.45*n)*smoothstep(0.,.05,hh+.03)*aus;gl=.38*a+step(.62,fu)*pu*pu*(1.-hh*.8)*aus*1.4;}
  else{float n=rs(w.xz*1.1);a=pow(hh,2.4)*(1.-smoothstep(.93,1.,hh))*(.22+.30*n)*aus;c=mix(vec3(1.,.66,.25),vec3(1.,.97,.80),smoothstep(.70,.95,hh));gl=.45*a;}}
 else if(art<5.5){float n=rs(vec2(u*9.,q*2.));c=regen(clamp(q*.5+.5,0.,1.));c=mix(c,vec3(1.),.22*n);a=smoothstep(1.,.86,abs(q))*z*pow(max(1.-u,0.),1.2)*(.70+.25*n);gl=.15*a;}
 else if(art<6.5){float v=e.z>.99?1.:sin(3.14159*clamp(u,0.,1.)),st=.5+.5*sin(u*25.13-t*5.+s*20.);a=weich*v*(.55+.45*faser)*smoothstep(0.,.06,l)*(1.-smoothstep(.65,1.,l));c=mix(f*.88,mix(f,vec3(1.),.6),k*st);gl=.3*a;}
 else if(art<7.5){float x=min(l*3.2,1.01),n=rs(vec2(u*9.+s,q*3.));c=mix(regen(.5-.5*q),vec3(1.),.16+.2*n);a=smoothstep(1.,.80,abs(q))*(1.-smoothstep(x-.04,x+.001,u))*(.62+.3*n)*(1.-smoothstep(.60,1.,l));gl=.25*a;}
 else{float x=l*2.2;a=weich*smoothstep(x-1.5,x-.3,u)*(1.-smoothstep(x-.05,x+.05,u))*(1.-smoothstep(.6,1.,l));c=mix(f,vec3(1.),.5*k);gl=.3*a;}
 a=clamp(a,0.,1.);if(a+gl<.004)discard;c=nebel(c,w);gl_FragColor=vec4(c*a+c*gl,a);}`;

// ---------- Teilchen ----------
const TEIL_V = /* glsl */`attribute vec4 a,b,c,d;varying vec2 q;varying vec3 w,f;varying float art,l,s,t;
void main(){art=c.x;t=uT-a.w;l=t/b.w;s=c.z;f=d.rgb;q=position.xy;
 if(b.w<=0.||t<0.||l>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 bool strom=art<.5||art>5.5&&art<6.5||art>8.5&&art<9.5;
 float g=art<.5?9.:art<1.5?1.2:art<2.5?.75:art<3.5?-.25:art<4.5?-.3:art<5.5?10.:art<6.5?2.3:art<8.5?0.:art<9.5?9.:art<10.5?3.4:art<11.5?-.45:0.,
  k=art<.5?.7:art<1.5?3.:art<2.5?1.5:art<3.5?2.2:art<4.5?3.2:art<5.5?1.1:art<6.5?1.8:art<8.5?2.:art<9.5?.6:art<10.5?2.4:1.2;
 vec3 v=b.xyz*exp(-k*t);w=a.xyz+b.xyz*(1.-exp(-k*t))/k;w.y-=.5*g*t*t/(1.+k*t*.5);v.y-=g*t/(1.+k*t*.5);
 if(art>1.5&&art<2.5||art>9.5&&art<10.5)w+=vec3(sin(t*2.3+s*40.),.25*sin(t*3.7+s*20.),cos(t*1.9+s*60.))*.35*min(t,1.5);
 if(art>10.5&&art<11.5)w+=vec3(sin(t*1.7+s*40.)+.4*sin(t*4.1+s*9.),.45*sin(t*3.1+s*20.),cos(t*1.3+s*60.))*.8*min(t,1.);
 float gr=c.y;
 if(c.w>.5&&c.w<1.5)w+=uHeld;else if(art<6.5||art>7.5&&art<10.5){float bo=grundY(w.xz)+gr*.35;if(w.y<bo){w.y=bo;v*=.1;}}
 if(c.w>1.5){float e=clamp((t-.40-s*.45)/.48,0.,1.);vec3 o=w;w=mix(w,uHeld+vec3(0.,1.05,0.),e*e*(3.-2.*e));w.y+=1.1*sin(3.14159*e);v=mix(v,uHeld+vec3(0.,1.,0.)-o,e);gr*=1.-.6*e;if(e>=1.)gr=0.;}
 float ein=min(t*14.,1.);
 if(art<.5||art>8.5&&art<9.5)gr*=ein*(1.-l*l*l);else if(art<1.5)gr*=.35+.65*(1.-exp(-t*9.));else if(art<2.5)gr*=ein*(1.-smoothstep(.8,1.,l));else if(art<3.5)gr*=sin(3.14159*sqrt(l))*(.8+.2*sin(t*17.+s*50.));
 else if(art<4.5)gr*=.45+.9*(1.-exp(-t*3.5));else if(art<5.5)gr*=1.-smoothstep(.6,1.,l);else if(art<6.5)gr*=1.-l*.7;else if(art>7.5&&art<8.5)gr*=.6+.6*l;
 else if(art>9.5&&art<11.5)gr*=ein*(1.-smoothstep(.85,1.,l));else if(art>11.5)gr*=(1.-exp(-t*7.)*cos(t*13.))*(1.-smoothstep(.86,1.,l));
 vec2 e=position.xy;vec4 m=viewMatrix*vec4(w,1.);
 if(strom){bool gl=art>5.5&&art<6.5;vec2 x=(viewMatrix*vec4(v,0.)).xy;float n=length(x);x=n>.01?x/n:vec2(0.,1.);float z=1.+min(n*(gl?.22:.10),gl?4.:1.4);e.y*=z;e.x/=sqrt(sqrt(z));e=vec2(e.x*x.y+e.y*x.x,-e.x*x.x+e.y*x.y);}
 else if(art<2.5||art>4.5&&art<5.5||art>9.5&&art<10.5){bool ko=art>9.5;float g2=s*40.+t*(art<1.5?0.:s>.5?3.5:-3.5);if(ko)e*=vec2(.55,1.);if(art>1.5)e.x*=.30+.70*abs(cos(t*(ko?9.:3.1)+s*30.));e=mat2(cos(g2),sin(g2),-sin(g2),cos(g2))*e;}
 else if(art>10.5&&art<11.5){e.x*=.22+.78*abs(sin(t*13.+s*30.));float g2=.45*sin(t*1.7+s*40.);e=mat2(cos(g2),sin(g2),-sin(g2),cos(g2))*e;}
 else if(art>11.5){e.y+=.92;float g2=.12*sin(uT*1.6+s*20.);e=mat2(cos(g2),sin(g2),-sin(g2),cos(g2))*e;}
 m.xy+=e*gr;gl_Position=projectionMatrix*m;
 // Tiefe um den Halbmesser vorgezogen, sonst schneidet der Boden harte Kanten hinein
 m.z+=min(gr*(art>11.5?.2:1.1),.9*max(-m.z-1.,0.));vec4 n=projectionMatrix*m;gl_Position.z=n.z/n.w*gl_Position.w;}`;
const TEIL_F = /* glsl */`varying vec2 q;varying vec3 w,f;varying float art,l,s,t;
void main(){float r=length(q),wi=atan(q.y,q.x),a=0.,gl=0.;vec3 c=f;
 if(art<.5){float e=length(q*vec2(1.+.45*max(-q.y,0.),1.));a=1.-smoothstep(.80,.94,e);vec3 n=vec3(q,sqrt(max(1.-r*r,0.)));float li=clamp(dot(n,vec3(-.35,.72,.6)),0.,1.);c=f*(.70+.48*li);c=mix(c,vec3(1.),smoothstep(.86,.97,li)*.85);c+=f*.20*smoothstep(.6,.9,e);}
 else if(art<1.5){float n=.14*sin(wi*3.+s*40.)+.09*sin(wi*5.-s*70.)+.06*sin(wi*8.+s*90.),d=r-.70*(1.+n),x=smoothstep(-.20,-.01,d),ko=rs(q*2.6+s*40.);a=(1.-smoothstep(-.03,.03,d))*(.60+.30*ko)*(1.-smoothstep(.35,1.,l));c=mix(mix(f,vec3(1.),.22*ko),f*.70,x*.7);}
 else if(art<2.5){vec2 p=q*vec2(1.55,1.);float d=length(p-vec2(0.,-.08))-.72*(1.-.30*q.y*q.y);d=max(d,.16-length(p-vec2(0.,.86)));a=1.-smoothstep(-.03,.05,d);c=mix(f,vec3(1.),.42*smoothstep(-.8,.7,q.y));c*=.90+.10*smoothstep(0.,.12,abs(q.x));}
 else if(art<3.5){float x=max(1.-r,0.),st=max(1.-abs(q.x)*9.*(.25+abs(q.y)),0.)*(1.-abs(q.y))+max(1.-abs(q.y)*9.*(.25+abs(q.x)),0.)*(1.-abs(q.x));gl=x*x*x*.42+st*st*x*.95;c=mix(f,vec3(1.),clamp(st*st*x,0.,1.)*.55);a=min(gl*1.1,.9);gl*=.55;}
 else if(art<4.5){float n=rs(q*2.2+s*30.+t*.4),d=r+.45*(n-.5);a=(1.-smoothstep(.35,.92,d))*.55*(1.-l)*min(t*8.,1.);c=mix(f*.86,mix(f,vec3(1.),.4),smoothstep(-.6,.7,q.y+.3*n));}
 else if(art<5.5){float n=.16*cos(wi*4.+s*30.)+.10*cos(wi*3.-s*50.),d=r-.74*(1.+n);a=1.-smoothstep(-.02,.05,d);c=f*(.80+.42*smoothstep(-.7,.7,q.y+q.x*.4));c=mix(c,vec3(1.,.90,.98),.5*smoothstep(-.16,-.04,d)*step(0.,q.y));}
 else if(art<6.5){float x=max(1.-r,0.);gl=(x*x*.8+smoothstep(.35,0.,r)*.6)*(1.-l*l);c=mix(f,vec3(1.),smoothstep(.45,0.,r)*.6*(1.-l));a=min(gl,.8);gl*=.6;}
 else if(art<7.5){vec2 p=q*2.1;float R=length(p),g=atan(p.y,p.x),d=R-.86*(1.+.07*sin(g*3.+uT*13.+s*20.)+.05*sin(g*5.-uT*17.));a=1.-smoothstep(-.03,.05,d);vec3 n=vec3(p,sqrt(max(1.-R*R,0.)));float li=clamp(dot(n,vec3(-.35,.72,.6)),0.,1.);
  c=f*(.70+.5*li);c+=f*.30*smoothstep(.55,.9,R);c=mix(c,vec3(1.),smoothstep(.90,.97,li)*.85);float x=max(1.-r,0.);gl=x*x*.85*(1.-a);}
 else if(art<8.5){float x=max(1.-r,0.);gl=x*x*(1.-l)*min(t*25.,1.);a=.25*gl;c=mix(f,vec3(1.),.6*x);}
 else if(art<9.5){a=(1.-smoothstep(.74,.85,r))*.85;c=mix(f*.88,vec3(1.),smoothstep(.1,.9,q.y*.6+.4)*.7);}
 else if(art<10.5){vec2 p=abs(q);float d=length(max(p-.62,0.))-.22;a=1.-smoothstep(-.02,.06,d);c=mix(f*.88,mix(f,vec3(1.),.45),smoothstep(-.8,.8,q.y+.3*sin(t*9.+s*30.)));}
 else if(art<11.5){                                                               // Schmetterling: zwei Flügelpaare, dunkler Leib
  vec2 p=vec2(abs(q.x),q.y);float o=length((p-vec2(.48,.30))*vec2(1.,1.18))-.42,i=length(p-vec2(.36,-.36))-.30,d=min(o,i);a=1.-smoothstep(-.03,.03,d);c=mix(mix(f,vec3(1.),.45),f*.92,smoothstep(.1,.8,p.x));c=mix(c,f*.45,smoothstep(-.12,-.03,d)*.8);c=mix(c,vec3(1.,.96,.82),1.-smoothstep(.05,.09,length(p-vec2(.62,.42))));
  float k=1.-smoothstep(.05,.09,length(vec2(p.x,max(abs(q.y+.02)-.38,0.))));c=mix(c,vec3(.20,.12,.28),k);a=max(a,k);gl=.12*a;}
 else{                                                                             // Blume springt auf: Stiel, zwei Blätter, fünf Blütenblätter
  vec2 p=q-vec2(0.,.36);float g=atan(p.y,p.x)+s*6.,R=length(p),bl=.36+.17*cos(g*5.),d=R-bl;float st=(1.-smoothstep(.035,.065,abs(q.x-.05*sin(q.y*3.))))*step(q.y,.3),la=1.-smoothstep(.0,.05,length((vec2(abs(q.x)-.24,q.y+.52-abs(q.x)*.4))*vec2(1.,2.4))-.21);
  c=vec3(.26,.62,.32)*(.9+.4*q.y);a=max(st,la);float k=1.-smoothstep(-.02,.03,d);c=mix(c,mix(mix(f,vec3(1.),.5),f*.95,smoothstep(.1,.45,R)),k);c=mix(c,vec3(1.,.82,.28),1.-smoothstep(.12,.16,R));a=max(a,k);gl=.22*max(1.-R*1.4,0.)*max(1.-t*.8,0.);}
 a=clamp(a,0.,1.);if(a+gl<.006)discard;c=nebel(c,w);gl_FragColor=vec4(c*a+c*gl,a);}`;

// Fester Vorrat: vorn `fest` Plätze, die jedes Bild neu gesetzt werden, dahinter ein Ring für Einmaliges
class Vorrat {
  constructor(basis, menge, fest, lebt) {
    this.n = menge; this.fest = fest; this.lebt = lebt; this.z = fest; this.jetzt = 0; this.vorher = 0; this.bis = -1; this.endet = new Float64Array(menge); this.lo = 1e9; this.hi = -1;
    const g = this.g = new T.InstancedBufferGeometry(); g.index = basis.index; g.setAttribute("position", basis.attributes.position);
    this.at = ["a", "b", "c", "d"].map((k) => { const x = new T.InstancedBufferAttribute(new Float32Array(menge * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute(k, x); x.stueck = { start: 0, count: 0 }; return x; });
    [this.a, this.b, this.c, this.d] = this.at.map((x) => x.array); this.at[3].onUpload(() => { this.lo = 1e9; this.hi = -1; }); g.instanceCount = menge;
  }
  schmutz(i) { if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i; }
  einmal(ende) { const i = this.z; if (++this.z >= this.n) this.z = this.fest; this.endet[i] = ende; if (ende > this.bis) this.bis = ende; this.schmutz(i); return i * 4; }
  sofort() { if (this.jetzt >= this.fest) return -1; const i = this.jetzt++; this.schmutz(i); return i * 4; }
  ende(netz, zeit, immer) {
    for (let i = this.jetzt; i < this.vorher; i++) { this.b[i * 4 + this.lebt] = 0; this.schmutz(i); } this.vorher = this.jetzt;
    const alles = zeit < this.bis; let n = max(1, this.jetzt); if (alles) { n = this.n; while (n > this.fest && this.endet[n - 1] <= zeit) n--; } else this.z = this.fest; this.g.instanceCount = n;   // nur bis zum letzten lebenden Platz
    netz.visible = immer || alles || this.jetzt > 0;                                 // leer: kein Aufruf. Übersetzt und vorgezeichnet wird trotzdem beim Start (vorzeichnen in spiel.js)
    if (this.hi >= this.lo) for (const x of this.at) { x.stueck.start = this.lo * 4; x.stueck.count = (this.hi - this.lo + 1) * 4; x.updateRanges.length = 0; x.updateRanges.push(x.stueck); x.needsUpdate = true; }
  }
}
function bandForm(n = 40) { const o = [], i = []; for (let k = 0; k <= n; k++) { o.push(k / n, -1, 0, k / n, 1, 0); if (k < n) { const m = k * 2; i.push(m, m + 1, m + 2, m + 1, m + 3, m + 2); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(o, 3)); g.setIndex(i); return g; }

const HELD = { giraffe: 1, leo: 1, hase: 1 }, FB = { giraffe: BUNT, leo: [F.gold, F.orange, F.gruen], hase: [F.orange, F.rot, F.gold] };
const FA = { klecks: F.rot, gelb: F.gold, welle: F.blau, bogen: F.violett, deckel: F.gold, panzer: F.tuerkis, stampfer: F.orange, fels: F.gruen, moehre: F.orange, haken: F.rot, wirbel: F.gold, recht: F.rot, sternregen: F.tuerkis, gong: F.gold, doppelsprung: F.orange };
// Farben je Gegnerart: [Hieb, Staub]
const FG = { fluse: [F.rosa, F.violett], flusenkoenig: [F.rosa, F.violett], goldfluse: [F.gold, F.weiss], kraehe: [F.rost, F.gold], molch: [F.tuerkis, F.wasser], opalmolch: [F.rosa, F.wasser], muschel: [F.perle, F.wasser], klappe: [F.perle, F.wasser], bock: [F.gruen, F.staub], distelkoenigin: [F.rot, F.gruen], grauhirsch: [F.gold, F.violett], beisser: [F.blau, F.weiss], sturmbeisser: [F.violett, F.weiss], motte: [F.violett, F.pflaume], mondmotte: [F.weiss, F.violett], mehlmotte: [F.gold, F.perle], waechter: [F.gold, F.pflaume], mahlsteinA: [F.orange, F.staub], mahlsteinB: [F.tuerkis, F.staub], mueller: [F.gold, F.blau],
  // Überberg
  raschler: [F.orange, F.gold], goldblatt: [F.gold, F.weiss], laubwalze: [F.orange, F.rot], kleber: [F.gold, F.perle], bimmler: [F.gold, F.rot], festglocke: [F.gold, F.violett], heuhuepfer: [F.gold, F.staub], heuschober: [F.gold, F.orange], ranke: [F.rosa, F.gruen], orchidranke: [F.violett, F.gruen], kroete: [F.rosa, F.perle], kroetenmutter: [F.rosa, F.gruen], krebs: [F.rot, F.gold], qualle: [F.tuerkis, F.rosa], prismaqualle: [F.violett, F.wasser], glaeserne: [F.tuerkis, F.rosa], korkenA: [F.rost, F.staub], korkenB: [F.orange, F.staub], kellerassel: [F.violett, F.gold], vorrat: [F.rot, F.perle] }, FG0 = [F.violett, F.rosa];

// Warnflächen in Überberg: Rot bleibt die Regel, jeder Angriff bekommt seinen eigenen Ton. Auf goldenem Laub trägt Himbeere, auf Sand Koralle, im Keller Violett. Die Gläserne: nah w.hauch, fern Blauviolett (reines Blau gehört den eigenen Flächen)
const FT = {}; for (const [f, l] of [["#FF3A5C", "laubwirbel walzgang laubsturm"], ["#E83AA8", "klebeband einmachglas zustoepseln"], ["#FF4A3A", "sturmlaeuten scherenzwick aufgegessen"], ["#F0406E", "heusprung tenneauf hinsetzen"], ["#F03AC0", "rankenschnapp zungenhieb kroetensatz"], ["#FF5A8C", "dampfwolke dampfring"], ["#B04CFF", "glasregen lichtaus asselrolle"], ["#FF5A2A", "korkenknall regalrutsch"], ["#7A4CFF", "lichtstrahl perlenschauer"]]) for (const a of l.split(" ")) FT[a] = farbe(f);
const HAUCH = {}, hauch = (h) => HAUCH[h] ||= farbe(h);

export function baueZauber(szene, R, kamera) {
  const spur = Array.from({ length: SPUR }, () => new T.Vector4()), sicher = Array.from({ length: 4 }, () => new T.Vector3()), eigen = { uT: { value: 0 }, uHeld: { value: new T.Vector3() }, uSpur: { value: spur }, uSicher: { value: sicher } };
  const uni = { ...U, ...eigen }, mat = (v, f) => new T.ShaderMaterial({ uniforms: uni, vertexShader: GLSL + GEMEIN + v, fragmentShader: GLSL + GEMEIN + f, ...VORMAL });
  const VB = new Vorrat(new T.PlaneGeometry(2, 2, 8, 8), 56, 24, 3), VS = new Vorrat(bandForm(), 66, 30, 2), VT = new Vorrat(new T.PlaneGeometry(2, 2), 730, 46, 3);
  const gruppe = new T.Group(); gruppe.name = "zauber"; szene.add(gruppe);
  const netz = (v, m, o) => { const n = new T.Mesh(v.g, m); n.frustumCulled = false; n.matrixAutoUpdate = false; n.renderOrder = o; gruppe.add(n); return n; };
  const nB = netz(VB, mat(BODEN_V, BODEN_F), 2), nS = netz(VS, mat(BAND_V, BAND_F), 5), nT = netz(VT, mat(TEIL_V, TEIL_F), 6), W = eigen.uT, H = eigen.uHeld.value;
  let menge = 1, bilder = 0, ruck = 0, stopp = 0, marke = null, reitet = false, weg = 0, funkelt = 0, spurWeg = 0, spurKraft = 0, hx = NaN, hz = NaN, tempo = 0;
  const zahl = (n) => max(1, Math.round(n * menge));

  // ---------- Schreiber ----------
  const vier = (f, i, a, b, c, d) => { f[i] = a; f[i + 1] = b; f[i + 2] = c; f[i + 3] = d; };
  function bodenIn(i, art, x, z, w, t0, bx, bz, leben, f, saat, d1 = 0, d2 = 0, d3 = 0, d4 = 0) { if (i < 0) return; vier(VB.a, i, x, z, w, t0); vier(VB.b, i, art, bx, bz, leben); vier(VB.c, i, f.r, f.g, f.b, saat); vier(VB.d, i, d1, d2, d3, d4); }
  function bandIn(i, art, x, y, z, w, t0, r, leben, f, saat, d1 = 0, d2 = 0, d3 = 0, d4 = 0) { if (i < 0) return; vier(VS.a, i, x, y, z, t0); vier(VS.b, i, art, r, leben, w); vier(VS.c, i, f.r, f.g, f.b, saat); vier(VS.d, i, d1, d2, d3, d4); }
  const fleck = (art, x, z, r, leben, f, d1, d2, vz = 0, d3 = 0) => bodenIn(VB.einmal(W.value + vz + leben), art, x, z, 0, W.value + vz, r, r, leben, f, random(), d1, d2, d3);
  const band = (art, x, y, z, w, r, leben, f, d1, d2, d3, d4, vz = 0, saat = random()) => bandIn(VS.einmal(W.value + vz + leben), art, x, y, z, w, W.value + vz, r, leben, f, saat, d1, d2, d3, d4);
  // zu: 0 frei, 1 am Helden, 2 fliegt zum Helden; spaet: Verzögerung in Sekunden
  function teil(art, x, y, z, vx, vy, vz, gr, leben, f, zu = 0, spaet = 0) { const i = VT.einmal(W.value + spaet + leben); vier(VT.a, i, x, y, z, W.value + spaet); vier(VT.b, i, vx, vy, vz, leben); vier(VT.c, i, art, gr, random(), zu); vier(VT.d, i, f.r, f.g, f.b, 0); }
  // n Teilchen nach allen Seiten; weit und hoch sind Geschwindigkeiten
  function spritze(art, n, x, y, z, weit, hoch, gr, leben, farben, zu = 0, spaet = 0) {
    n = zahl(n); for (let i = 0; i < n; i++) { const g = random() * TAU, v = weit * (.35 + .65 * random()); teil(art, x + sin(g) * .15, y, z + cos(g) * .15, sin(g) * v, hoch * (.45 + .75 * random()), cos(g) * v, gr * spanne(.6, 1.3), leben * spanne(.75, 1.15), farben.isColor ? farben : einer(farben), zu, spaet); }
  }
  const kreis = (art, n, x, y, z, r, hoch, gr, leben, farben, spaet = 0, zu = 0) => { n = zahl(n); for (let i = 0; i < n; i++) { const g = random() * TAU, q = r * sqrt(random()); teil(art, x + sin(g) * q, y, z + cos(g) * q, 0, hoch * spanne(.6, 1.3), 0, gr * spanne(.6, 1.3), leben * spanne(.7, 1.1), farben.isColor ? farben : einer(farben), zu, spaet * random()); } };
  const rucke = (v) => { ruck = min(1, max(ruck, v)); }, halte = (s) => { stopp = max(stopp, s); };
  const nachruck = { t: 0, v: 0 };
  const klecks = (x, z, r, f, leben = 7) => fleck(B.klecks, x, z, r, leben, f), schock = (x, z, r, f, breite = r * .5, leben = .6, vz = 0) => fleck(B.schock, x, z, r * 1.1, leben, f, r, breite, vz);
  const licht = (x, y, z, r, f, leben = .35, spaet = 0) => teil(P.licht, x, y, z, 0, 0, 0, r, leben, f, 0, spaet);

  // ---------- Wer ist wo ----------
  const wes = (v) => v && typeof v === "object" ? v : R.kampf?.wesen?.find((q) => q.id === v) || null, held = () => R.kampf?.held || R.held;
  const hoch = (w) => w.hoehe || (w.seite === "grau" ? (w.boss ? 3 : 1.3) : 1.9), blick = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
  const nah = (x, z, d = 60) => { const q = kamera.position; return (x - q.x) ** 2 + (z - q.z) ** 2 < d * d; };
  const figur = (w) => R.stand && w === held() ? R.stand.held : HELD[w.art] ? w.art : HELD[w.id] ? w.id : "giraffe";

  // ---------- Anhaltendes an Wesen: Panzer, Wut, Fels, Heilung ----------
  const haft = Array.from({ length: 10 }, () => ({ w: null, art: "", t: 0, dauer: 0 }));
  const haften = (w, art, dauer) => { const h = haft.find((q) => q.w === w && q.art === art) || haft.find((q) => !q.w) || haft[0]; h.w = w; h.art = art; h.t = 0; h.dauer = dauer; };
  function zeigeHaft(h, dt) {
    h.t += dt; const w = h.w, rest = w.haltung ? w.haltung[h.art] : undefined; if (rest > 0) h.dauer = h.t + rest; if (h.t > h.dauer || rest <= 0 && h.t > .2 || R.kampf?.wesen && !R.kampf.wesen.includes(w) || w.zustand === "weg" || w.zustand === "tot") { h.w = null; return; }
    const y = boden(w.x, w.z), t0 = W.value - h.t, r = (w.r || .5) + .55;
    if (h.art === "panzer") for (let i = 0; i < 3; i++) bandIn(VS.sofort(), S.umlauf, w.x, y, w.z, 0, t0, r + (i === 1 ? .18 : 0), h.dauer, i === 1 ? F.gold : F.tuerkis, i * .33, .45 + i * .62, .27, .62, i & 1 ? -3.1 : 2.6);
    else if (h.art === "recht") { for (let i = 0; i < 3; i++) bandIn(VS.sofort(), S.spirale, w.x, y, w.z, 0, t0, r * .95, h.dauer, i === 1 ? F.gold : i ? F.orange : F.rot, i / 3, 1.9, .9, 5.5, .21); if (random() < dt * 14 * menge) teil(P.glut, w.x + spanne(-.5, .5), y + .3, w.z + spanne(-.5, .5), 0, 2.6, 0, .13, .6, einer(FB.hase)); }
    else if (h.art === "fels") { bodenIn(VB.sofort(), B.sonne, w.x, w.z, 0, t0, 2.1, 2.1, max(h.dauer, 1), F.smaragd, 0, 2, 8); if (random() < dt * 9 * menge) teil(P.bluete, w.x + spanne(-1, 1), y + .15, w.z + spanne(-1, 1), 0, 1.9, 0, .15, 1.3, random() < .6 ? F.gruen : F.gold); }
    else if (h.art === "gelb") for (let i = 0; i < 3; i++) bandIn(VS.sofort(), S.spirale, w.x, y, w.z, 0, t0, r, h.dauer, i === 1 ? F.weiss : F.gold, i / 3, 2.3, .8, 2.4, .20);
  }

  // ---------- Fähigkeiten ----------
  const KANN = {
    klecks(v) { const g = v.w || 0, x = v.x - sin(g) * .8, z = v.z - cos(g) * .8, y = boden(v.x, v.z); licht(x, y + 1.5, z, 1.1, F.rot, .25); spritze(P.tropfen, 5, x, y + 1.4, z, 1.6, 1.6, .10, .45, BUNT); },
    gelb(v, z) { const w = z && z.seite && z.seite !== "grau" ? z : v, y = boden(w.x, w.z); fleck(B.sonne, w.x, w.z, 2.2, 1.5, F.gold, 2.1, 12); haften(w, "gelb", 1.5); licht(w.x, y + 1.1, w.z, 2.6, F.gold, .7); kreis(P.tropfen, 9, w.x, y + 1.9, w.z, 1, 2.2, .10, .9, [F.gold, F.weiss, F.orange], .35); kreis(P.funkel, 12, w.x, y + .3, w.z, 1.1, 1.8, .30, 1.1, F.gold, .5); },
    welle(v) { const g = v.w || 0, x = v.x - sin(g) * .8, z = v.z - cos(g) * .8, y = boden(v.x, v.z); licht(x, y + 1.5, z, 1.3, F.blau, .3); spritze(P.wasser, 8, x, y + 1.4, z, 1.6, 1.8, .11, .5, [F.blau, F.wasser]); },
    bogen(v, z, klein) {
      const y = boden(v.x, v.z); if (klein) { band(S.bogen, v.x, y - .2, v.z, 0, 2.6, 1.3, F.weiss, .4); for (let i = 0; i < 6; i++) schock(v.x, v.z, 4.4 - i * .3, REGEN[i], .8, .7, i * .04); kreis(P.funkel, 8, v.x, y + .5, v.z, 1.2, 2, .34, .9, REGEN); return; } band(S.bogen, v.x, y - .2, v.z, 0, 4.3, 1.7, F.weiss, .62); for (let i = 0; i < 6; i++) schock(v.x, v.z, 6.6 - i * .35, REGEN[i], 1.1, .9, i * .055);
      licht(v.x, y + 1.3, v.z, 4, F.weiss, .5); for (const f of REGEN) spritze(P.tropfen, 5, v.x, y + 2, v.z, 5.5, 4.5, .15, .95, f); kreis(P.bluete, 14, v.x, y + 2.6, v.z, 4.5, .3, .15, 1.9, BUNT, .4); rucke(.35);
    },
    deckel(v, z) { const g = z ? blick(v, z) : v.w || 0, x = v.x - sin(g) * 1.5, zz = v.z - cos(g) * 1.5, y = boden(x, zz); hieb(v, g, 1.45, 2.5, 1, .55, F.gold, .30); schock(x, zz, 1.9, F.gold, .8, .4, .06); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; teil(P.glut, x, y + 1.1, zz, sin(q) * 6 * cos(g), cos(q) * 6 + 1, -sin(q) * 6 * sin(g), .2, .4, i % 2 ? F.gold : F.weiss, 0, .05); } licht(x, y + 1.1, zz, 1.3, F.gold, .3, .05); rucke(.3); },
    panzer(v) { haften(v, "panzer", 6); const y = boden(v.x, v.z); schock(v.x, v.z, 2.4, F.tuerkis, 1, .5); licht(v.x, y + 1, v.z, 2.4, F.tuerkis, .4); spritze(P.funkel, 9, v.x, y + 1, v.z, 2.5, 1.5, .28, .7, F.weiss); },
    stampfer(v) {                                                                   // der Tritt sitzt .25 s nach dem Auslösen
      const y = boden(v.x, v.z), d = .22, n = zahl(18); fleck(B.klecks, v.x, v.z, 2.6, 3.5, F.orange, 0, 0, d); schock(v.x, v.z, 5, F.orange, 1.8, .6, d); schock(v.x, v.z, 4.3, F.staub, 1.3, .7, d + .08); band(S.umlauf, v.x, y, v.z, 1, 4.4, .55, F.gold, .3, .3, 1, .4, d);
      for (let i = 0; i < n; i++) { const g = i / n * TAU; teil(P.staub, v.x + sin(g) * 1.2, y + .2, v.z + cos(g) * 1.2, sin(g) * 6, 1.1, cos(g) * 6, .75, .9, F.staub, 0, d); } spritze(P.splitter, 14, v.x, y + .2, v.z, 4.2, 6, .13, .9, [F.erde, F.gold, F.orange], 0, d); nachruck.t = d; nachruck.v = .75;
    },
    fels(v) { haften(v, "fels", 8); const y = boden(v.x, v.z); schock(v.x, v.z, 2.6, F.gruen, 1, .6); spritze(P.splitter, 10, v.x, y + .1, v.z, 2, 4, .14, .8, [F.erde, F.gruen]); licht(v.x, y + .8, v.z, 2.4, F.gruen, .5); rucke(.25); },
    moehre(v, z) { const g = z ? blick(v, z) : v.w || 0, y = boden(v.x, v.z); hieb(v, g, 1.75, 2.8, 1.5, .52, F.orange, .26); hieb(v, g, 1.85, 2.8, -1.5, .52, F.gold, .26, .10, -1); spritze(P.bluete, 5, v.x - sin(g) * 1.4, y + 1, v.z - cos(g) * 1.4, 2.4, 2, .12, .8, F.gruen); rucke(.18); },
    haken(v, z) {
      const sx = v.x, sz = v.z, ex = z ? z.x : sx - sin(v.w || 0) * 5, ez = z ? z.z : sz - cos(v.w || 0) * 5, y = boden(sx, sz), ey = boden(ex, ez);
      bandIn(VS.einmal(W.value + .6), S.zickzack, sx, y + .7, sz, 0, W.value, .40, .6, F.rot, random(), ex, ey + .9, ez, .75); bandIn(VS.einmal(W.value + .65), S.zickzack, sx, y + .5, sz, 0, W.value + .04, .18, .6, F.gold, random(), ex, ey + .7, ez, -.75);
      for (let k = 0; k < 6; k++) { const q = k / 6; teil(P.staub, sx + (ex - sx) * q, y + .2, sz + (ez - sz) * q, spanne(-1, 1), .8, spanne(-1, 1), .5, .7, F.staub, 0, q * .15); } schock(ex, ez, 1.8, F.rot, .8, .4, .15); rucke(.25);
    },
    wirbel(v) { const y = boden(v.x, v.z), fs = [F.orange, F.gold, F.rot, F.weiss]; for (let i = 0; i < 4; i++) band(S.umlauf, v.x, y, v.z, .5, 2.5 - i * .22, .8, fs[i], .5 + i * .32, .24, .58, -15 + i, i * .04, i / 4); schock(v.x, v.z, 3.4, F.orange, 1.4, .6); const n = zahl(16); for (let i = 0; i < n; i++) { const g = i / n * TAU; teil(P.bluete, v.x + sin(g) * 1.2, y + .8, v.z + cos(g) * 1.2, cos(g) * 5 + sin(g) * 2, 1.6, -sin(g) * 5 + cos(g) * 2, .15, .9, i % 2 ? F.orange : F.gruen); } rucke(.3); },
    sternregen(v, z) {                                                             // drei Kleckse von oben, sie sitzen bei .35, .55 und .75 s
      const k = z || v, x = k.x, zz = k.z, y = boden(x, zz), g = v.w || 0; spritze(P.funkel, 6, v.x - sin(g) * .6, boden(v.x, v.z) + 2, v.z - cos(g) * .6, 1.2, 3.4, .3, .6, BUNT); fleck(B.glanz, x, zz, 3.4, 1, F.gold, .5);
      for (let i = 0; i < 3; i++) { const t = .35 + i * .2, f = [F.tuerkis, F.rot, F.gold][i], a = i * 2.1 + .6, px = x + sin(a) * 1, pz = zz + cos(a) * 1, d = t - .32;
        teil(P.kopf, px, y + 8, pz, 0, -33, 0, 1.5, .34, f, 0, d); for (let j = 1; j < 6; j++) teil(P.tropfen, px + spanne(-.2, .2), y + 8 + j * .6, pz, 0, -22, 0, .26 - j * .03, .34, j % 2 ? f : F.weiss, 0, d);
        fleck(B.klecks, px, pz, 2.1, 6, f, 0, 0, t); schock(px, pz, 3, f, 1.3, .55, t); spritze(P.tropfen, 13, px, y + .3, pz, 4.6, 6, .19, .9, [f, f, F.weiss], 0, t); licht(px, y + .8, pz, 2.2, f, .3, t); }
      nachruck.t = .35; nachruck.v = .5;
    },
    gong(v) {                                                                      // der Topfdeckel dröhnt: Ringe hinaus, Funken herein
      const y = boden(v.x, v.z), d = .28; for (let i = 0; i < 4; i++) schock(v.x, v.z, 9.4 - i * .6, [F.gold, F.rot, F.orange, F.weiss][i], 1.5, .95, d + i * .13); band(S.umlauf, v.x, y, v.z, 1, 3.4, .6, F.gold, 1.5, .5, 1, .5, d); band(S.umlauf, v.x, y, v.z, 1, 5.6, .8, F.orange, 1.1, .34, 1, -.5, d + .1);
      licht(v.x, y + 1.5, v.z, 2, F.orange, .3, d); const n = zahl(20); for (let i = 0; i < n; i++) { const g = i / n * TAU, q = spanne(5, 8.5), px = v.x + sin(g) * q, pz = v.z + cos(g) * q; teil(P.funkel, px, boden(px, pz) + .5, pz, -sin(g) * q * 2, 1.5, -cos(g) * q * 2, .5, .9, i % 2 ? F.gold : F.orange, 0, d + q * .05); }
      nachruck.t = d; nachruck.v = .55;
    },
    doppelsprung(v, z) {                                                           // Absprung, Bogen, Landung nach .45 s
      const sx = v.x, sz = v.z, e = z ? hypot(z.x - sx, z.z - sz) || 1 : 1, s = z ? max(0, e - (z.r || .5) - 1) / e : 0, ex = z ? sx + (z.x - sx) * s : sx, ez = z ? sz + (z.z - sz) * s : sz, y = boden(sx, sz), ey = boden(ex, ez), d = .45, n = zahl(16);
      spritze(P.staub, 8, sx, y + .2, sz, 3, 1, .7, .8, F.staub); schock(sx, sz, 1.8, F.gold, .8, .4); for (let k = 0; k < 9; k++) { const q = k / 8; teil(P.glut, sx + (ex - sx) * q, y + (ey - y) * q + .8 + 6 * q * (1 - q), sz + (ez - sz) * q, 0, .4, 0, .3, .5, k % 2 ? F.orange : F.gold, 0, q * d); }
      fleck(B.klecks, ex, ez, 2, 4, F.orange, 0, 0, d); schock(ex, ez, 3.6, F.orange, 1.5, .55, d); schock(ex, ez, 2.8, F.gold, 1, .5, d + .08); licht(ex, ey + .4, ez, 1.2, F.orange, .22, d);
      for (let i = 0; i < n; i++) { const g = i / n * TAU; teil(P.staub, ex + sin(g) * .7, ey + .2, ez + cos(g) * .7, sin(g) * 5.4, 1.1, cos(g) * 5.4, .65, .8, F.staub, 0, d); } spritze(P.splitter, 11, ex, ey + .2, ez, 4, 5.4, .13, .8, [F.erde, F.orange, F.gruen], 0, d); nachruck.t = d; nachruck.v = .65;
    },
    recht(v) { haften(v, "recht", 8); const y = boden(v.x, v.z); schock(v.x, v.z, 3, F.rot, 1.2, .5); licht(v.x, y + 1.2, v.z, 3, F.orange, .45); spritze(P.glut, 18, v.x, y + .6, v.z, 3, 4, .17, .8, FB.hase); rucke(.3); },
  };
  function hieb(v, g, r, bogen, kipp, breite, f, leben, vz = 0, richtung = 1) { band(S.hieb, v.x, boden(v.x, v.z) + 1.05, v.z, g, r, leben, f, bogen * richtung, kipp, breite, 0, vz); }

  // Die Welle bricht dort, wo sie ankommt
  function wellenring(x, z) {
    const y = boden(x, z), r = FAEHIGKEITEN.welle?.umkreis || 3; schock(x, z, r * 1.25, F.blau, r * .5, .8); schock(x, z, r, F.tuerkis, r * .3, .8, .12); licht(x, y + .8, z, 2, F.blau, .35);
    for (let i = 0; i < 2; i++) band(S.umlauf, x, y, z, 1, r * (1.15 - i * .2), .75, i ? F.tuerkis : F.blau, .35 + i * .1, .42 - i * .1, 1, .6, i * .1);
    const n = zahl(22); for (let i = 0; i < n; i++) { const g = i / n * TAU; teil(P.wasser, x + sin(g) * .5, y + .3, z + cos(g) * .5, sin(g) * r * 1.4, spanne(2, 3.8), cos(g) * r * 1.4, spanne(.09, .19), .75, i % 3 ? F.blau : F.wasser); } rucke(.2);
  }
  // Waffenschlag des Helden und Hiebe der Gegner
  function schlagBild(v, z) {
    const y = boden(v.x, v.z), g = z ? blick(v, z) : v.w || 0, fx = -sin(g), fz = -cos(g), r = (v.r || .5) + .75, h = min(1.2, hoch(v) * .55);
    if (v.seite !== "grau") { const wer = figur(v); if (wer === "leo") hieb(v, g, 1.4, 1.9, .7, .34, F.gold, .26); else if (wer === "hase") { hieb(v, g, 1.25, 1.7, 1, .24, F.orange, .2); hieb(v, g, 1.3, 1.7, -.8, .24, F.weiss, .2, .09, -1); } else spritze(P.funkel, 3, v.x + fx * .8, y + 1.5, v.z + fz * .8, 1, .6, .22, .3, F.gold); return; }
    const x = v.x + fx * r, zz = v.z + fz * r, yy = y + h, [f, s] = FG[v.art] || FG0;
    switch (v.art) {
      case "kraehe": hieb(v, g, r, 1.4, 1.2, .24, f, .24); hieb(v, g, r + .12, 1.4, -.9, .18, s, .24, .06); spritze(P.bluete, 5, x, yy, zz, 1.8, 1.5, .16, .9, F.rost); break;
      case "molch": case "opalmolch": spritze(P.staub, 6, x, yy, zz, 1.6, .7, .55, .8, f); schock(x, zz, 1.2, s, .6, .4); break;
      case "muschel": case "klappe": for (let i = -1; i < 2; i += 2) hieb(v, g, r + .1, 1.5, i * 1.1, .3, f, .22, 0, i); spritze(P.wasser, 8, x, yy, zz, 2, 2.4, .09, .6, s); break;
      case "bock": case "grauhirsch": case "distelkoenigin": hieb(v, g, r, 1.6, -.5, .34, f, .26); spritze(P.staub, 5, v.x, y + .2, v.z, 2, .6, .55, .8, F.staub); break;
      case "beisser": case "sturmbeisser": for (let i = 0; i < 3; i++) hieb(v, g, r + i * .22, 1.9, (i - 1) * .8, .15, i === 1 ? s : f, .26, i * .03, i & 1 ? -1 : 1); break;
      case "motte": case "mondmotte": case "mehlmotte": spritze(P.staub, 5, x, yy, zz, 1.4, .3, .5, .9, s); spritze(P.funkel, 6, x, yy, zz, 1.6, .4, .24, .7, f); break;
      case "waechter": case "mahlsteinA": case "mahlsteinB": case "mueller": hieb(v, g, r + .3, 2.2, 1.6, .5, f, .32); schock(x, zz, 1.8, s, .8, .45, .1); spritze(P.splitter, 6, x, y + .1, zz, 2, 3, .11, .7, F.erde); break;
      case "raschler": case "goldblatt": case "laubwalze": hieb(v, g, r + .1, 2, .6, .34, f, .26); hieb(v, g, r + .3, 1.6, -.7, .2, s, .26, .05, -1); spritze(P.bluete, 8, x, yy, zz, 2.4, 2, .17, 1, [F.orange, F.gold, F.rot]); break;
      case "bimmler": case "festglocke": for (let i = 0; i < 3; i++) band(S.umlauf, x, y, zz, 1, .9 + i * .35, .35, i & 1 ? s : f, h, .16, 1, 2, i * .06); spritze(P.funkel, 4, x, yy, zz, 1.6, 1, .34, .5, F.gold); break;
      case "heuhuepfer": case "heuschober": hieb(v, g, r, 1.7, .9, .32, f, .26); spritze(P.splitter, 8, x, yy, zz, 2.4, 2.6, .1, .8, [F.gold, F.staub]); break;
      case "ranke": case "orchidranke": case "kroetenmutter": for (let i = -1; i < 2; i += 2) hieb(v, g, r + .25, 1.3, i * 1.2, .28, i > 0 ? f : s, .24, 0, i); spritze(P.bluete, 6, x, yy, zz, 2, 1.8, .15, .9, f); break;
      case "krebs": for (let i = -1; i < 2; i += 2) hieb(v, g, r + .1, 1.2, i * .5, .3, f, .22, 0, i); spritze(P.wasser, 5, x, yy, zz, 1.8, 2, .08, .5, F.wasser); break;
      case "kleber": case "kroete": case "qualle": case "prismaqualle": case "vorrat": spritze(P.staub, 5, x, yy, zz, 1.5, .7, .5, .7, s); spritze(P.tropfen, 6, x, yy, zz, 1.8, 2, .11, .6, f); break;
      case "korkenA": case "korkenB": case "kellerassel": case "glaeserne": hieb(v, g, r + .3, 2.2, 1.4, .46, f, .32); schock(x, zz, 1.8, s, .8, .45, .1); break;
      default: spritze(P.staub, 6, x, yy, zz, 1.5, .5, .45, .7, s); hieb(v, g, r, 1.5, .3, .28, f, .24);
    }
  }

  // ---------- Geschosse: Kopf als Teilchen, Schweif als Band ----------
  const flug = Array.from({ length: 12 }, () => ({ an: false, z: null, t: 0, dauer: 1, x: 0, y: 0, z0: 0, f: F.rot, gr: .3, hoch: .5, dunst: false, art: "", saat: 0, zx: 0, zy: 0, zz: 0 }));
  function schiesse(v, z, art, dauer = .4) {
    const g = flug.find((q) => !q.an) || flug[0], w = blick(v, z), fremd = v.seite === "grau", stark = art === "klecks" || art === "welle";
    g.an = true; g.z = z; g.t = 0; g.dauer = max(.12, dauer); g.x = v.x - sin(w) * .7; g.z0 = v.z - cos(w) * .7; g.y = boden(v.x, v.z) + (fremd ? min(hoch(v) * .6, 1.8) : 1.5); g.dunst = fremd; g.art = art; g.saat = random();
    g.f = fremd ? (FG[v.art] || FG0)[0] : art === "welle" ? F.blau : einer(BUNT); g.gr = fremd ? (v.boss ? .45 : .30) : stark ? .46 : .26; g.hoch = stark ? .75 : .35;
  }
  function zeigeFlug(g, dt) {
    g.t += dt; const s = min(1, g.t / g.dauer), z = g.z; g.zx = z.x; g.zz = z.z; g.zy = boden(z.x, z.z) + min(hoch(z) * .55, 1.6);
    const x = g.x + (g.zx - g.x) * s, y = g.y + (g.zy - g.y) * s + 4 * g.hoch * s * (1 - s), zz = g.z0 + (g.zz - g.z0) * s, i = VT.sofort();
    if (i >= 0) { vier(VT.a, i, x, y, zz, W.value - .01); vier(VT.b, i, 0, 0, 0, 1); vier(VT.c, i, P.kopf, g.gr * 2.1, g.saat, 0); vier(VT.d, i, g.f.r, g.f.g, g.f.b, 0); }
    bandIn(VS.sofort(), S.schweif, g.x, g.y, g.z0, g.hoch, W.value - .01, g.gr * .8, 1, g.f, g.saat, g.zx, g.zy, g.zz, s);
    if (random() < dt * 34 * menge) teil(g.dunst ? P.staub : P.tropfen, x, y, zz, spanne(-.6, .6), spanne(-.2, .8), spanne(-.6, .6), g.dunst ? .25 : g.gr * .32, .5, g.f);
    if (s >= 1) { g.an = false; if (g.art === "welle") wellenring(x, zz); licht(x, y, zz, g.gr * 4, g.f, .25); }
  }

  // ---------- Bodenfelder ----------
  const FORM = { kreis: B.kreis, linie: B.linie, ring: B.ring, kegel: B.kegel };
  function zeigeFeld(f) {
    const seite = wes(f.von)?.seite, v = wes(f.von), c = seite === "held" || seite === "freund" ? F.blau : FT[f.art] || (v?.hauch ? hauch(v.hauch) : F.warn), k = klemme(f.t / (f.dauer || 1.2), 0, 1), r = f.r || f.l || 2; let bx = r + .4, bz = r + .4, ab = 0, d1 = r, d2 = f.b || 0, saat = 0;
    if (f.form === "linie") { d1 = f.l || 8; d2 = f.b || 1; bx = d2 + .4; bz = d1 / 2 + .4; ab = d1 / 2; } else if (f.form === "kegel") { d2 = f.b || .6; if (d2 < 1.5) { bx = r * sin(d2) + .5; bz = r / 2 + .4; ab = r / 2; } } else if (f.form === "ring") saat = f.luecke || 0;
    if (f.sicher) { saat = 1; for (let i = 0; i < 4; i++) { const q = f.sicher[i]; if (!q) { sicher[i].z = 0; continue; } sicher[i].set(q.x, q.z, q.r); bodenIn(VB.sofort(), B.sicher, q.x, q.z, 0, 0, q.r + .2, q.r + .2, 1e6, F.gold, 0, q.r); bandIn(VS.sofort(), S.saeule, q.x, boden(q.x, q.z), q.z, 0, W.value - 1, q.r * .95, 1e6, F.gold, i * .2, 5.5, 1); } }
    bodenIn(VB.sofort(), FORM[f.form] ?? B.kreis, f.x, f.z, f.w || 0, W.value - max(f.t, .001), bx, bz, 1e4, c, saat, d1, d2, k, ab);
  }
  const pkt = { x: 0, z: 0 };                                                       // zufälliger Punkt in einem Feld
  function imFeld(f) { const w = f.w || 0; let g, q; if (f.form === "linie") { const l = random() * (f.l || 8), s = spanne(-1, 1) * (f.b || 1); pkt.x = f.x - sin(w) * l + cos(w) * s; pkt.z = f.z - cos(w) * l - sin(w) * s; return pkt; }
    const r = f.r || 2; if (f.form === "kegel") { g = w + spanne(-1, 1) * (f.b || .6); q = r * sqrt(random()); } else { g = random() * TAU; q = r * sqrt(random()); } pkt.x = f.x - sin(g) * q; pkt.z = f.z - cos(g) * q; return pkt; }
  const NASS = { nebelspucke: 1, perlenregen: 1, wasserstrahl: 1, schnappen: 1, dampfwolke: 1, dampfring: 1, kroetensatz: 1, scherenzwick: 1 };
  function feldAus(f, traf) {
    if (!f || !nah(f.x, f.z)) return; const v = wes(f.von), [f1, f2] = v && FG[v.art] || FG0, n = zahl(min(44, 24 + (f.r || 0) * 2));
    for (let i = 0; i < n; i++) { const p = imFeld(f), y = boden(p.x, p.z); if (i % 3) teil(P.staub, p.x, y + .15, p.z, spanne(-.8, .8), spanne(1, 2.6), spanne(-.8, .8), .62, .8, i % 2 ? f1 : f2); else teil(NASS[f.art] ? P.wasser : P.splitter, p.x, y + .15, p.z, spanne(-.8, .8), spanne(3, 5.5), spanne(-.8, .8), .14, .8, NASS[f.art] ? F.wasser : i % 2 ? f1 : F.pflaume); }
    if (f.form === "kreis") { const r = min(f.r || 2, 8); schock(f.x, f.z, r * 1.08, F.weiss, r * .4, .45); licht(f.x, boden(f.x, f.z) + .4, f.z, r * .9, f1, .3); } if ((f.r || 2) < 8) { const p = imFeld(f); klecks(p.x, p.z, 1.3, f1, 3); } const h = held(); if (h && hypot(h.x - f.x, h.z - f.z) < 16) rucke(traf ? .7 : .35);
  }

  // ---------- Belohnung ----------
  function befreit(w) {
    const x = w.x, z = w.z, y = boden(x, z), g = w.boss ? 2.4 : w.selten ? 1.4 : 1, k = sqrt(g), m = y + hoch(w) * .5; if (!nah(x, z, 70)) return;
    // erst zerreißt der dunkle Wirbel, dann platzt es bunt heraus
    for (let i = 0; i < 3; i++) band(S.umlauf, x, m + hoch(w) * .3, z, 1, 1.7 * k, .4, UNFUG[i], i * .18 - .2, .16 * k, .5, 9, 0, i / 3); spritze(P.splitter, 10 * g, x, m + .3, z, 4 * k, 4.6, .17 * k, .8, UNFUG); spritze(P.staub, 5 * g, x, m + .3, z, 3, 1.6, .55 * k, .6, F.pflaume);
    spritze(P.konfetti, 26 * g, x, m, z, 6.4 * k, 9, .15, 2, BUNT, 0, .05); spritze(P.glut, 16 * g, x, m, z, 6.5 * k, 6, .16 * k, 1, FUNKEN, 0, .05); spritze(P.funkel, 9 * g, x, m, z, 3.4, 3, .42, 1, F.gold, 0, .1);
    klecks(x, z, 1.5 * k, einer(BUNT), 7); klecks(x + spanne(-1, 1), z + spanne(-1, 1), .9 * k, einer(BUNT), 6); schock(x, z, 3 * g, F.gold, 1.3 * g, .6); licht(x, m, z, 2 * g, F.gold, .3); spritze(P.tropfen, w.boss ? 14 : 5, x, m, z, 2, 4, .16, 2, [F.gold, F.rot, F.tuerkis], 2);
    if (w.boss) { band(S.saeule, x, y, z, 0, 2.4, 1.8, F.gold, 13); for (let i = 0; i < 6; i++) { band(S.spirale, x, y, z, 0, 2.4, 2.4, REGEN[i], 6, .9, 2.4, .34, i * .05, i / 6); schock(x, z, 9 - i * .5, REGEN[i], 1.6, 1.3, .1 + i * .07); } kreis(P.konfetti, 40, x, y + 6, z, 5, 1, .16, 3.4, BUNT, 1); spritze(P.falter, 6, x, m, z, 2, 3, .28, 4, BUNT, 0, .5); }
    rucke(w.boss ? 1 : .45); halte(w.boss ? .16 : .07);
  }
  function aufstieg() {
    const h = held(); if (!h) return; const { x, z } = h, y = boden(x, z); band(S.saeule, x, y, z, 0, 1.5, 2.2, F.gold, 12); for (let i = 0; i < 6; i++) band(S.spirale, x, y, z, 0, 1.45, 2.4, REGEN[i], 4.6, .85, 3, .26, i * .06, i / 6);
    fleck(B.sonne, x, z, 3.1, 2.4, F.gold, 3, 16); schock(x, z, 6, F.gold, 2, .9); schock(x, z, 7, F.rosa, 1.6, 1.1, .12); kreis(P.glut, 24, x, y + .3, z, 1.8, 8, .16, 1.6, FUNKEN, .9); kreis(P.funkel, 20, x, y + .4, z, 1.6, 3, .36, 1.4, F.gold, 1.2); kreis(P.konfetti, 26, x, y + 4.4, z, 2.6, 1, .14, 2.6, BUNT, .9); licht(x, y + 1.2, z, 4.5, F.gold, .8); rucke(.3);
  }
  // Lichterwelle: goldener Funkenring über das Land; wo er im Blickfeld vorbeikommt, springen Blumen auf und Schmetterlinge steigen
  function lichterwelle(x, z, r) {
    for (let i = 0; i < 8; i++) { band(S.vorhang, x, 0, z, 0, r, WELLE, F.gold, 0, 0, 0, 0, 0, i); band(S.vorhang, x, 0, z, 0, r, WELLE, F.gold, 1, 0, 0, 0, 0, i); }
    // nur im schmalen Blickfeld der Hochkantkamera, damit wenige Teilchen reichen
    const n = zahl(230), kx = H.x, kz = H.z; for (let i = 0; i < n; i++) {
      const q = 24 * random() ** 1.3, px = kx + spanne(-1, 1) * (2.6 + q * .36), pz = kz + 3.5 - q, e = hypot(px - x, pz - z); if (e > r * .97) continue;
      const t = (1 - sqrt(1 - e / r)) * WELLE, ux = (px - x) / (e || 1), uz = (pz - z) / (e || 1), y = boden(px, pz), nass = hoehe(px, pz) < .05, a = i % 8;
      if (a < 3) { if (!nass) teil(P.blume, px, y - .03, pz, 0, 0, 0, spanne(.34, .58), spanne(5, 8), einer(BUNT), 0, t); } else if (a < 5) teil(P.glut, px, y + .3, pz, ux * 1.6, spanne(2, 4.6), uz * 1.6, spanne(.12, .2), spanne(1, 1.9), einer(FUNKEN), 0, t); else if (a < 7) teil(P.funkel, px, y + spanne(.3, 1.6), pz, 0, .7, 0, .42, 1.5, F.gold, 0, t); else teil(P.falter, px, y + .3, pz, ux * .8, spanne(1.2, 2.4), uz * .8, spanne(.20, .32), spanne(4.5, 7), einer(BUNT), 0, t + .2);
    }
    if (nah(x, z)) { licht(x, boden(x, z) + 1, z, 6, F.gold, .8); rucke(.25); }
  }
  const feuer = { x: 0, z: 0, t: 0, naechst: 0 };
  function rakete(x, z) {
    const y = boden(x, z), h = spanne(6, 11), px = x + spanne(-5, 5), pz = z + spanne(-10, -1), py = y + h, auf = .8, f = einer(BUNT), f2 = einer(BUNT), art = floor(random() * 4), n = zahl(42);
    for (let i = 0; i < 4; i++) teil(P.glut, px, y + 1, pz, 0, h * 2.35 + i * .2, 0, .16, auf, F.gold, 0, i * .035); licht(px, py, pz, 5.5, f, .5, auf); fleck(B.glanz, x, z, 11, .8, f, .22, 0, auf);
    for (let i = 0; i < n; i++) { const o = i + .5, c = 1 - 2 * o / n, s = sqrt(1 - c * c), g = o * 2.39996; let v = spanne(8, 9.5), a = sin(g) * s, b = c, d = cos(g) * s; if (art === 1) { const q = i / n * TAU; a = sin(q); b = cos(q) * .55; d = cos(q) * .8; v = 9; } else if (art === 2) v *= .55 + .45 * Math.abs(sin(g * 2.5)); else if (art === 3) v = i % 2 ? 9 : 5;
      teil(P.glut, px, py, pz, a * v, b * v + 1, d * v, spanne(.28, .40), spanne(1.4, 2.1), art === 3 && !(i % 2) ? f2 : i % 5 ? f : F.weiss, 0, auf); }
    spritze(P.funkel, 8, px, py, pz, 5, 1, .55, 1.6, F.gold, 0, auf + .5);
  }

  // ---------- Nachrichten ----------
  bus.hoere("wirken", (e) => { const v = wes(e.von); if (!v || !nah(v.x, v.z)) return; const z = wes(e.ziel); if (KANN[e.id]) KANN[e.id](v, z, e.klein); });
  bus.hoere("deckel", (e) => { const w = wes(e.wesen); if (!w || !nah(w.x, w.z)) return; const y = boden(w.x, w.z) + hoch(w); spritze(P.splitter, 9, w.x, y, w.z, 2.6, 6, .16, 1, [F.gold, F.weiss]); spritze(P.glut, 12, w.x, y, w.z, 4, 5, .16, .8, FUNKEN); band(S.umlauf, w.x, y - .5, w.z, 1, 1.5, .4, F.gold, .3, .2, 1, 5); schock(w.x, w.z, 2.4, F.gold, 1, .5); licht(w.x, y, w.z, 1.8, F.gold, .3); rucke(.3); });
  bus.hoere("wechsel", (e) => { const w = wes(e.wesen); if (!w || !nah(w.x, w.z, 80)) return; const y = boden(w.x, w.z), f = hauch(e.farbe); schock(w.x, w.z, 7, f, 2.4, .8); schock(w.x, w.z, 4.6, F.weiss, 1, .6, .08); band(S.saeule, w.x, y, w.z, 0, 2.2, .9, f, 7); for (let i = 0; i < 3; i++) band(S.spirale, w.x, y, w.z, 0, 2, 1.4, i === 1 ? F.weiss : f, 3.6, .9, 3.4, .3, 0, i / 3); spritze(P.funkel, 14, w.x, y + 1.8, w.z, 4, 2.4, .46, 1, [f, F.weiss]); rucke(.35); });
  bus.hoere("stoss", (e) => { if (!nah(e.x, e.z)) return; schock(e.x, e.z, e.r + 1, F.gruen, 2, .6); schock(e.x, e.z, e.r, F.gold, 1.2, .6, .08); spritze(P.splitter, 14, e.x, boden(e.x, e.z) + .2, e.z, 5, 5, .15, .9, [F.erde, F.gruen, F.gold]); rucke(.5); });
  bus.hoere("geschoss", (e) => { const v = wes(e.von), z = wes(e.an); if (v && z && nah(v.x, v.z)) schiesse(v, z, e.art, e.dauer); });
  bus.hoere("treffer", (e) => {
    const v = wes(e.von), z = wes(e.an); if (!z || !nah(z.x, z.z)) return; const h = held(), y = boden(z.x, z.z), g = v ? blick(z, v) : 0, r = min((z.r || .5) * .8, 1.2), x = z.x - sin(g) * r, zz = z.z - cos(g) * r, m = y + min(hoch(z) * .55, 1.7);
    if (!(e.wert > 0)) { spritze(P.funkel, 4, x, m, zz, 1.6, .8, .32, .4, F.weiss); band(S.umlauf, z.x, y, z.z, 1, (z.r || .5) + .5, .35, F.weiss, m - y, .14, .5, 3); return; } // Schale zu oder Schild
    if (z.seite === "grau") {
      const wer = v ? figur(v) : "giraffe", fs = FB[wer] || BUNT, f = FA[e.art] || einer(fs), n = e.krit ? 2 : 1; if (v && e.art === "schlag" && wer !== "giraffe") schlagBild(v, z);
      teil(P.klecks, x, m, zz, 0, .4, 0, .62 * (e.krit ? 1.5 : 1), .42, f); spritze(P.tropfen, 7 * n, x, m, zz, 2.6, 3.4, .115, .75, e.art === "klecks" || e.art === "bogen" ? BUNT : fs); spritze(P.splitter, 3 * n, x, m, zz, 2.2, 3, .09, .6, UNFUG); if (random() < .6 || e.krit) klecks(z.x + spanne(-.9, .9), z.z + spanne(-.9, .9), spanne(.5, .85) * (e.krit ? 1.5 : 1), f, 6);
      if (e.krit) { licht(x, m, zz, 1.5, F.gold, .3); spritze(P.funkel, 5, x, m, zz, 2.4, 1.4, .40, .5, F.gold); spritze(P.glut, 9, x, m, zz, 6, 4, .17, .45, FUNKEN); }
      if (v === h) { rucke(e.krit ? .42 : .14); halte(e.krit ? .07 : .022); }
    } else {
      const f = v && FG[v.art] || FG0; if (v && v.seite === "grau" && (!e.art || e.art === "schlag")) schlagBild(v, z); teil(P.klecks, x, m, zz, 0, .3, 0, .5, .4, f[0]); spritze(P.splitter, 5, x, m, zz, 2.4, 2.6, .10, .6, f); spritze(P.funkel, 3, x, m, zz, 1.4, .8, .28, .4, F.warn); if (z === h) rucke(e.krit || e.wert > (h.max || 100) * .2 ? .6 : .24);
    }
  });
  bus.hoere("heilung", (e) => { const w = wes(e.an); if (!w || !nah(w.x, w.z)) return; const y = boden(w.x, w.z); kreis(P.tropfen, 9, w.x, y + 1.6, w.z, .9, 2.2, .11, .9, [F.gold, F.gruen, F.weiss], .3); kreis(P.funkel, 8, w.x, y + .4, w.z, .9, 1.9, .36, .9, F.gold, .3); band(S.umlauf, w.x, y, w.z, 0, .95, .8, F.gold, .9, .16, .7, 5); });
  bus.hoere("feldende", (e) => { if (!e.ab) feldAus(e.feld, Array.isArray(e.traf) ? e.traf.length > 0 : e.traf); });
  bus.hoere("besiegt", (e) => { const w = wes(e.wesen); if (w) befreit(w); });
  bus.hoere("bemerkt", (e) => { const w = wes(e.wesen); if (w && nah(w.x, w.z)) { const y = boden(w.x, w.z) + hoch(w) + .3; spritze(P.funkel, 3, w.x, y, w.z, .6, .8, .32, .5, F.warn); band(S.umlauf, w.x, y - .5, w.z, 1, .7, .4, F.warn, .1, .09, 1, 0); } });
  bus.hoere("aufstieg", aufstieg); bus.hoere("farbe", (e) => lichterwelle(e.x, e.z, e.r));
  bus.hoere("tot", () => { const h = held(); if (!h) return; const y = boden(h.x, h.z); for (const q of haft) if (q.w === h) q.w = null; spritze(P.funkel, 12, h.x, y + 1.6, h.z, 2, 2, .42, 1.1, F.gold); spritze(P.staub, 10, h.x, y + .4, h.z, 2.4, .7, .8, 1.2, F.staub); schock(h.x, h.z, 2.6, F.violett, 1, .7); rucke(.6); });
  bus.hoere("auferstanden", (e) => { const y = boden(e.x, e.z); band(S.saeule, e.x, y, e.z, 0, 1.3, 1.6, F.gold, 8); schock(e.x, e.z, 4, F.gold, 1.6, .8); kreis(P.glut, 18, e.x, y + .3, e.z, 1.2, 5.5, .15, 1.2, FUNKEN, .5); spritze(P.konfetti, 10, e.x, y + 1.4, e.z, 3, 4, .13, 1.6, BUNT); });
  const DF = [F.rot, F.tuerkis, F.violett, F.blau];
  bus.hoere("benutzt", (e) => { const d = e.ding; if (!d || !nah(d.x, d.z)) return; const y = boden(d.x, d.z), f = d.art === "pigment" ? DF[d.d?.farbe ?? d.farbe] || F.rot : typeof d.farbe === "string" && d.farbe[0] === "#" ? farbe(d.farbe) : einer(BUNT); spritze(P.tropfen, 7, d.x, y + .6, d.z, 1.8, 3.4, .13, 1.7, [f, F.gold], 2); spritze(P.funkel, 7, d.x, y + .7, d.z, 1.3, 1, .34, .7, F.gold); schock(d.x, d.z, 1.5, f, .7, .5); if (marke === d) marke = null; });
  const amHelden = (f) => { if (held()) kreis(P.funkel, 4, 0, 1.5, 0, .5, 1.2, .30, .7, f, .2, 1); };
  bus.hoere("beute", () => amHelden(F.tuerkis)); bus.hoere("knoepfe", () => amHelden(F.gold)); bus.hoere("anlegen", () => amHelden(F.weiss)); bus.hoere("beruf", () => amHelden(F.gruen));
  bus.hoere("reittier", (e) => { reitet = !!e.an; const h = held(); if (h) spritze(P.staub, 10, h.x, boden(h.x, h.z) + .4, h.z, 2.2, 1, .7, .8, F.weiss); });
  bus.hoere("bossphase", (e) => { const w = wes(e.wesen); if (!w) return; const y = boden(w.x, w.z), f = FG[w.art] || FG0; schock(w.x, w.z, 7, f[0], 2.4, .8); schock(w.x, w.z, 5, f[1], 1.6, .7, .1); spritze(P.staub, 12, w.x, y + 1, w.z, 5, 1.6, 1, 1, f[1]); spritze(P.glut, 18, w.x, y + 1.4, w.z, 6, 5, .18, 1, FUNKEN); rucke(.8); });

  // ---------- je Bild ----------
  const stoss = { x: 0, y: 0, z: 0, r: 0 };
  const zielring = (x, z, r, f) => bodenIn(VB.sofort(), B.ziel, x, z, 0, 0, r + .4, r + .4, 1e6, f, 0, r);
  function laufspur(dt, h) {
    if (hx !== hx || hypot(h.x - hx, h.z - hz) > 6) { hx = h.x; hz = h.z; for (const s of spur) s.set(h.x, H.y, h.z, 0); }
    const dx = h.x - hx, dz = h.z - hz, d = hypot(dx, dz), gx = d > 1e-5 ? -dx / d : 0, gz = d > 1e-5 ? -dz / d : 0; hx = h.x; hz = h.z; tempo += ((dt > 0 ? d / dt : 0) - tempo) * min(1, dt * 10); weg += d; spurWeg += d;
    const wasser = steg(h.x, h.z) < -50 && hoehe(h.x, h.z) < -.05;
    if (weg > (wasser ? .55 : reitet ? .8 : 1.15)) { weg = 0;
      if (wasser) { fleck(B.wasser, h.x, h.z, 1.3, 1.1, F.wasser); if (tempo > 2) spritze(P.wasser, 6, h.x, .1, h.z, 1.9, 2.4, .075, .6, F.wasser); }
      else if (tempo > 4) for (let i = 0; i < (reitet ? 2 : 1); i++) teil(P.staub, h.x + gx * .35 + spanne(-.2, .2), H.y + .12, h.z + gz * .35, gx * .8 + spanne(-.3, .3), .5, gz * .8, reitet ? .55 : .42, .8, F.staub); }
    const r = h.reitet === undefined ? reitet : !!h.reitet; spurKraft += ((r && tempo > 3 ? 1 : 0) - spurKraft) * min(1, dt * 4);
    if (spurWeg > .32) { spurWeg = 0; const l = spur[SPUR - 1]; for (let i = SPUR - 1; i > 0; i--) spur[i] = spur[i - 1]; spur[0] = l; }
    spur[0].set(h.x, H.y, h.z, spurKraft); if (spurKraft < .02) return;
    for (let i = 1; i < SPUR; i++) spur[i].w = max(0, spur[i].w - dt * .55);
    bandIn(VS.sofort(), S.spur, h.x, 0, h.z, 0, W.value - .01, .62, 1e4, F.weiss, 0);
    if (random() < dt * 9 * menge) teil(P.funkel, spur[6].x + spanne(-.4, .4), spur[6].y + .4, spur[6].z + spanne(-.4, .4), 0, .5, 0, .28, .8, F.gold);
  }
  function funkeln(dt) {
    if ((funkelt -= dt) > 0) return; funkelt = .16 / max(menge, .3); const l = R.dinge; if (!l || !l.length) return; const i = floor(random() * l.length);
    for (let k = 0; k < l.length; k++) { const d = l[(i + k) % l.length]; if (!d.da || d.benutzt || (d.x - H.x) ** 2 + (d.z - H.z) ** 2 > 900) continue; teil(P.funkel, d.x + spanne(-.5, .5), boden(d.x, d.z) + spanne(.3, 1.2), d.z + spanne(-.2, .5), 0, .6, 0, spanne(.28, .5), 1.1, F.gold); return; }
  }
  function update(dt) {
    W.value += dt; const h = held(), K = R.kampf; VB.jetzt = VS.jetzt = VT.jetzt = 0;
    if (h) { H.set(h.x, boden(h.x, h.z), h.z); laufspur(dt, h); }
    if (K) {
      if (K.felder) for (let i = 0; i < K.felder.length && i < 12; i++) if (nah(K.felder[i].x, K.felder[i].z, 80)) zeigeFeld(K.felder[i]);
      const z = K.ziel; if (z && z.zustand !== "weg" && z.zustand !== "bunt") zielring(z.x, z.z, (z.r || .5) + .5, z.seite === "grau" ? F.warn : F.gold);
      if (K.wesen) for (let i = 0; i < K.wesen.length; i++) { const w = K.wesen[i];
        // Die Gläserne: Lichtkranz in der Farbe, die gerade gilt
        if (w.hauch && w.zustand !== "weg" && w.zustand !== "bunt" && nah(w.x, w.z, 60)) { const f = hauch(w.hauch), y = boden(w.x, w.z), r = (w.r || 1) + .9; bodenIn(VB.sofort(), B.sonne, w.x, w.z, 0, W.value - 2, r * 1.5, r * 1.5, 12, f, 0, r * 1.4, 9); bandIn(VS.sofort(), S.umlauf, w.x, y, w.z, 0, W.value - 2, r, 10, f, 0, .5, .24, .7, 2.4); bandIn(VS.sofort(), S.umlauf, w.x, y, w.z, 0, W.value - 2, r * .8, 10, F.weiss, .5, 1.4 + .4 * sin(W.value * 2), .16, .6, -3); }
        if (w.zustand === "weg" || w.zustand === "bunt" || !(w.fest > 0 || w.betaeubt > 0 || w.zustand === "tot") || !nah(w.x, w.z, 40)) continue; const y = boden(w.x, w.z), r = (w.r || .5) + .65;
        if (w.fest > 0) { bodenIn(VB.sofort(), B.wirbel, w.x, w.z, 0, 0, r * 1.15, r * 1.15, 1e6, F.blau, 0, r * 1.05, min(1, w.fest * 3)); for (let j = 0; j < 2; j++) bandIn(VS.sofort(), S.umlauf, w.x, y, w.z, 0, W.value - 2, r * .82, 10, j ? F.wasser : F.blau, j * .5, .3 + j * .35, .17, .6, 4.5); }
        if (w.betaeubt > 0 || w.zustand === "tot") for (let j = 0; j < 4; j++) { const k = VT.sofort(); if (k < 0) break; const g = W.value * 4 + j * PI / 2; vier(VT.a, k, w.x + sin(g) * .55, y + (w.zustand === "tot" ? 1.55 : hoch(w) + .2) + .08 * sin(g * 2), w.z + cos(g) * .55, W.value - .25); vier(VT.b, k, 0, 0, 0, 1); vier(VT.c, k, P.funkel, .34, .3, 0); vier(VT.d, k, F.gold.r, F.gold.g, F.gold.b, 0); } }
    }
    if (marke && marke.da !== false && !marke.benutzt) zielring(marke.x, marke.z, klemme(marke.r || .8, .6, 1.8) + .15, F.gold);
    if (nachruck.t > 0 && (nachruck.t -= dt) <= 0) { rucke(nachruck.v); halte(.05); }
    for (const q of haft) if (q.w) zeigeHaft(q, dt); for (const g of flug) if (g.an) zeigeFlug(g, dt); funkeln(dt);
    if (feuer.t > 0) { feuer.t -= dt; if ((feuer.naechst -= dt) <= 0) { rakete(feuer.x, feuer.z); feuer.naechst = spanne(.28, .6) / max(menge, .5); } }
    const immer = bilder++ < 3; VB.ende(nB, W.value, immer); VS.ende(nS, W.value, immer); VT.ende(nT, W.value, immer); ruck = max(0, ruck - dt * 2.4);
  }
  return {
    gruppe, update,
    deko(d) { menge = klemme(d, .25, 1); },
    // Versatz für die Kamera (x, y, z in Metern, r Rollen im Bogenmaß), immer dasselbe Objekt
    wackeln() { const k = ruck * ruck, t = W.value; stoss.x = k * .26 * sin(t * 47); stoss.y = k * .22 * sin(t * 59 + 1); stoss.z = k * .12 * sin(t * 41 + 2); stoss.r = k * .02 * sin(t * 37 + 3); return stoss; },
    // Sekunden, die das Spiel kurz stehen soll; Abruf setzt zurück
    halt() { const s = stopp; stopp = 0; return s; },
    tipp(x, z, f) { fleck(B.tipp, x, z, 1, .55, f || F.weiss); },
    markiere(ding) { marke = ding || null; },
    feuerwerk(x, z, sekunden = 8) { feuer.x = x; feuer.z = z; feuer.t = sekunden; feuer.naechst = 0; },
    reite(an) { reitet = !!an; },
    // Szenen: ein fliegender Funke mit Schweif, und Funken über einer Fläche (hoch < 0 fällt)
    funke(x, y, z, gr = 1) { licht(x, y, z, .7 * gr, F.gold, .07); teil(P.funkel, x, y, z, 0, 0, 0, .8 * gr, .12, F.gold); teil(P.funkel, x + spanne(-.15, .15) * gr, y + spanne(-.15, .15) * gr, z, 0, -.3, 0, .55 * gr, 1.3, F.gold); },
    funken(n, x, y, z, r, hoch, gr = .5, leben = 2.4) { kreis(P.funkel, n, x, y, z, r, hoch, gr, leben, random() < .6 ? F.gold : BUNT); },
  };
}

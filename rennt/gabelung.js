// „Fröbelinchen rennt“ – T-Kreuzung an jeder Ecke: Wegweiser und Gebüsch geradeaus, Teich, Felsen oder Dickicht am falschen Ast,
// gemalte Pfeile auf dem Weg. Alles liegt in wenigen gemeinsamen Vorräten (InstancedMesh): kein neuer Speicher, kein Ruckeln im Lauf.
import { T, material, hoehe, yawVon } from "./kern.js?v=1";
import { sofort } from "../studio-modell.js?v=1";

const PI = Math.PI, s = Math.sin, c = Math.cos, ECKEN = 4;
const eigen = { uUhr: { value: 0 }, uRuettel: { value: new T.Vector4(0, 0, 0, 0) } };   // Stelle x/z, Stärke

// ---------- Formen: Punkt, Normale, mal = Farbe (rgb) und Art (0 fest, 1 Laub, 2 Fels, 3 leuchtende Farbe) ----------
function bau() {
  const p = [], n = [], m = [], ix = [];
  const V = new T.Vector3(), N = new T.Vector3(), E = new T.Matrix3();
  return {
    dazu(g, farbe, art, mat = new T.Matrix4()) {
      const o = p.length / 3, a = g.attributes; E.getNormalMatrix(mat); const f = typeof farbe === "function" ? farbe : () => farbe;
      for (let i = 0; i < a.position.count; i++) {
        V.fromBufferAttribute(a.position, i).applyMatrix4(mat); N.fromBufferAttribute(a.normal, i).applyMatrix3(E).normalize();
        p.push(V.x, V.y, V.z); n.push(N.x, N.y, N.z); m.push(...f(V, N), art);
      }
      if (g.index) for (const i of g.index.array) ix.push(o + i); else for (let i = 0; i < a.position.count; i++) ix.push(o + i);
      return this;
    },
    fertig() {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
      g.setAttribute("mal", new T.Float32BufferAttribute(m, 4)); g.setIndex(ix); return g;
    },
  };
}
const ort = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, rz)), new T.Vector3(sx, sy, sz));
const rgb = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

// Laubballen: Kugel mit weichen Buckeln, Schattierung schon in den Punkten (mal.r hell/dunkel, mal.g Blüte)
function ballen(teile, saat) {
  const g = new T.SphereGeometry(1, teile, Math.round(teile * .62)), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const b = s(v.x * 5 + saat) * s(v.y * 5.5 + saat * 2) * s(v.z * 5 + saat * 3);
    n.setXYZ(i, v.x + .55 * c(v.x * 5 + saat) * s(v.y * 5.5 + saat * 2), v.y + .4 * b + .15, v.z + .55 * c(v.z * 5 + saat * 3) * s(v.y * 5.5 + saat * 2));
    v.multiplyScalar(1 + .17 * b); p.setXYZ(i, v.x, Math.max(v.y, -.55), v.z);
  }
  return g;
}
function buschForm(fern) {
  const b = bau(), f = (v) => [Math.min(1, Math.max(0, v.y / 1.7)), 0, 0];
  const [gross, klein] = fern ? [8, 6] : [11, 8], k = .86, B = [[0, .72, 0, 1.15, 1.05, 1], [-1.05, .48, .28, .78, .72, .72], [1.0, .5, .2, .82, .78, .78]];
  B.forEach((q, i) => b.dazu(ballen(i ? klein : gross, 1 + i * 3), f, 1, ort(q[0], q[1], q[2], q[3] * k, q[4] * k, q[5] * k)));
  // davor Karten mit Blattbüscheln (Kachel „laub“, erstes Feld): mal = Schattierung, Bildlage, Art 4
  const zahl = fern ? [12, 7, 7] : [26, 14, 15]; let r = 77; const zf = () => (r = r * 16807 % 2147483647) / 2147483647;
  B.forEach((q, j) => { for (let i = 0; i < zahl[j]; i++) {
    const y = 1 - (i + .5) / zahl[j] * 1.35, w = i * 2.39996 + j, h = Math.sqrt(Math.max(0, 1 - y * y)), N = new T.Vector3(c(w) * h, y, s(w) * h), P = new T.Vector3(q[0] + N.x * q[3] * .97, Math.max(.12, q[1] + N.y * q[4] * .97), q[2] + N.z * q[5] * .97);
    const D = N.clone().add(new T.Vector3(zf() - .5, zf() - .5, zf() - .5)).normalize(), g = new T.PlaneGeometry(1, 1), gr = (fern ? 1.25 : .95) * (.8 + .4 * zf()), M = new T.Matrix4().compose(P, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), D).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), zf() * 6.283)), new T.Vector3(gr, gr, gr));
    const uv = g.attributes.uv; let e = 0; g.attributes.normal.array.set([0, 1, 2, 3].flatMap(() => { const Q = N.clone().applyQuaternion(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(M)).invert()); return [Q.x, Q.y, Q.z]; }));
    b.dazu(g, (v) => { const u = [Math.min(1, .55 + Math.max(0, v.y / 1.7) * .55), uv.getX(e) * .5, uv.getY(e) * .5]; e++; return u; }, 4, M);
  } });
  return b.fertig();
}
function felsForm() {
  const b = bau();
  for (const [x, z, g, h, d] of [[0, 0, 1.3, 1.25, 0], [1.35, .3, .8, .7, 1.1], [-1.2, .45, .7, .55, 2.3]]) {
    const k = new T.SphereGeometry(1, 12, 8), p = k.attributes.position, m = k.attributes.normal, v = new T.Vector3(), f = (q) => 1 + .13 * s(q.x * 2.6 + d) * c(q.z * 2.2 + d) + .09 * s(q.y * 3.1 + q.z * 2.4 + d);   // rundlicher Findling, unten breit
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = f(v), u = v.y < 0 ? 1.08 : 1 - .12 * v.y; m.setXYZ(i, v.x + .22 * s(v.x * 5 + d), v.y + .12, v.z + .22 * s(v.z * 5 + d)); p.setXYZ(i, v.x * r * u, v.y * r, v.z * r * u); }
    b.dazu(k, (q) => [Math.min(1, .25 + Math.max(0, q.y / 1.5)), .62 + .16 * s(d * 2 + 1), 0], 2, ort(x, h * .5, z, g, h, g * .85, d));
  }
  return b.fertig();
}
function schilfForm() {
  const p = [], n = [], m = [], ix = [];
  for (let i = 0; i < 11; i++) {
    const w = i * 2.4, r = .12 + .05 * i, x = c(w) * r, z = s(w) * r, h = 1.1 + .7 * Math.abs(s(i * 1.7)), nx = c(w) * .35, o = p.length / 3, kolben = i % 3 === 0;
    for (const [t, br] of [[0, .035], [.5, .03], [1, kolben ? .02 : .003]]) for (const q of [-1, 1]) { p.push(x + nx * t * t + q * br, h * t, z + s(w) * .3 * t * t); n.push(0, .8, .6); m.push(.25 + t * .7, 0, 0, 1); }
    ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 3, o + 5, o + 4);
    if (kolben) { const k = p.length / 3; for (const [t, br] of [[.8, .05], [1.12, .05]]) for (const q of [-1, 1]) { p.push(x + nx * t * t + q * br, h * t, z + s(w) * .3 * t * t + .01); n.push(0, .5, .9); m.push(.45, .25, .16, 0); } ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(n, 3)); g.setAttribute("mal", new T.Float32BufferAttribute(m, 4)); g.setIndex(ix); return g;
}
// Wegweiser: geschwungener Pfosten, Brett in Pfeilform, Pfeil mit dem Pinsel aufgemalt. Beide Seiten gleich, umgedreht zeigt er nach links.
function schildForm() {
  const b = bau(), holz = (dunkel) => (v) => { const t = .5 + .5 * s(v.y * 13 + s(v.x * 2.3) * 1.6), h = rgb(0x9a5a38), d = rgb(0x6e3a30); return [0, 1, 2].map((i) => (d[i] + (h[i] - d[i]) * t) * dunkel); };
  const kurve = new T.CatmullRomCurve3([[0, -.4, 0], [.05, 1, 0], [-.05, 2.2, 0], [.03, 3.75, 0]].map((q) => new T.Vector3(...q)));
  b.dazu(new T.TubeGeometry(kurve, 8, .13, 8), holz(.95), 0); b.dazu(new T.SphereGeometry(.17, 10, 7), rgb(0xffc24a), 0, ort(.03, 3.8, 0));
  const brett = (w, h, tiefe, z, spitze) => {
    const f = new T.Shape(), a = -w / 2, e = w / 2; f.moveTo(a + .12, -h * .98); f.quadraticCurveTo(0, -h * 1.05, e - spitze, -h); f.quadraticCurveTo(e - spitze * .3, -h * .42, e, 0);
    f.quadraticCurveTo(e - spitze * .3, h * .42, e - spitze, h); f.quadraticCurveTo(0, h * .95, a + .1, h * 1.03); f.quadraticCurveTo(a - .08, h * .5, a + .1, 0); f.quadraticCurveTo(a - .1, -h * .5, a + .12, -h * .98);
    const g = new T.ExtrudeGeometry(f, { depth: tiefe, bevelEnabled: true, bevelThickness: .05, bevelSize: .06, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, z - tiefe / 2); return g;
  };
  b.dazu(brett(3.1, .62, .1, .0, .85), holz(1.12), 0, ort(.1, 2.75, 0, 1, 1, 1, 0, .035));
  // gemalter Pfeil: Pinselstrich mit Spitze, etwas unregelmäßig
  const pf = new T.Shape(); pf.moveTo(-1.12, -.13); pf.quadraticCurveTo(-.3, -.23, .42, -.17); pf.lineTo(.36, -.46); pf.quadraticCurveTo(.8, -.24, 1.2, .01); pf.quadraticCurveTo(.8, .26, .38, .47); pf.lineTo(.42, .18); pf.quadraticCurveTo(-.3, .12, -1.16, .17); pf.quadraticCurveTo(-1.05, .02, -1.12, -.13);
  const pg = new T.ShapeGeometry(pf, 6), hell = (v) => { const t = Math.min(1, Math.max(0, (v.x + 1.1) / 2.2)), a = rgb(0xfff3cf), e = rgb(0xffd257); return [0, 1, 2].map((i) => a[i] + (e[i] - a[i]) * t); };
  b.dazu(pg, hell, 3, ort(.02, 2.75, .115, 1, 1, 1, 0, .035));
  const hinten = pg.clone(); hinten.scale(1, 1, -1); for (let i = 0; i < hinten.index.count; i += 3) { const a = hinten.index.array; [a[i], a[i + 1]] = [a[i + 1], a[i]]; } hinten.computeVertexNormals();
  b.dazu(hinten, hell, 3, ort(.02, 2.75, -.115, 1, 1, 1, 0, .035));
  return b.fertig();
}

// Modell aus Blender (studio/quellen/06/wegrand.py) in das Format von oben: Farbe wie am Bildschirm, Eigenleuchten wird zu Art 3
function ausModell(q, art = 0) {
  const g = new T.BufferGeometry(), f = q.attributes.color, a = q.attributes.art, m = new Float32Array(f.count * 4), hell = (v) => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  for (let i = 0; i < f.count; i++) { m[i * 4] = hell(f.getX(i)); m[i * 4 + 1] = hell(f.getY(i)); m[i * 4 + 2] = hell(f.getZ(i)); m[i * 4 + 3] = art || (a.getX(i) > .5 ? 3 : .4); }
  g.setAttribute("position", q.attributes.position); g.setAttribute("normal", q.attributes.normal); g.setAttribute("mal", new T.BufferAttribute(m, 4)); g.setIndex(q.index); return g;
}

const LICHT = /* glsl */`varying vec3 w,n,o;varying vec4 fa;varying float sa;`;
const mFest = () => material(/* glsl */`attribute vec4 mal;uniform float uUhr;uniform vec4 uRuettel;${LICHT}
void main(){fa=mal;o=position;mat4 M=modelMatrix*instanceMatrix;vec4 q=M*vec4(position,1.);n=mat3(M)*normal;vec3 a=M[3].xyz;sa=fract(a.x*.37+a.z*.61);
 if((mal.a>.5&&mal.a<1.5)||mal.a>3.5){float h=max(position.y,0.);q.xz+=vec2(.05,.02)*h*(sin(uUhr*1.5+a.x*.16+a.z*.22)+.4*sin(uUhr*3.3+sa*6.));
  float r=uRuettel.z*(1.-smoothstep(1.,4.,distance(a.xz,uRuettel.xy)));q.xz+=r*h*.28*vec2(sin(uUhr*34.+position.y*3.),cos(uUhr*29.));}
 w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, /* glsl */`${LICHT}
void main(){vec3 N=normalize(n),r=w-cameraPosition;float t=length(r);vec3 V=-r/t;float so=dot(N,uSun),ra=1.-abs(dot(N,V));
 float dab=sin(o.x*9.+sin(o.y*7.+sa*9.)*1.3)*sin(o.y*10.+o.z*8.)+.5*sin(o.x*21.+o.z*17.)*sin(o.y*19.);
 vec2 bw=vec2(.52,.5);if(fa.a>.5&&fa.a<1.5){bw=blattwerk((o+vec3(sa*3.,0.,sa*5.))*.75,N,1.2);dab*=.25;so=dot(N,uSun);}
 bool karte=fa.a>3.5;if(karte){vec3 q=texture2D(uBlatt,fa.gb).rgb;if(q.b<mix(.5,.26,smoothstep(12.,60.,t)))discard;bw=vec2((q.r-.80)*1.15+.52,q.g);dab=0.;}
 float l=N.y*.56+so*.34+.42+(bw.x-.52)*.95,k=1.;vec3 a,sch;
 if((fa.a>.5&&fa.a<1.5)||karte){a=mix(uHell,uA2,.14*sa)*(.86+.3*bw.y);l=smoothstep(.05,.98,l+dab*.17)*(.35+.65*fa.r);if(!karte){a*=.6;l*=.7;}sch=mix(uDunkel*.72,uOben,.16);
  a=mix(a,mix(uA1,vec3(1.),.2),smoothstep(1.02,1.1,dab)*step(.35,sa));}
 else if(fa.a>1.5&&fa.a<2.5){a=mix(vec3(.80,.72,.66),uHor,.35);if(fa.g>.02)a=mix(uStein,vec3(.86,.78,.72),.3)*(.55+.55*fa.g);a=mix(a,uHell,.55*smoothstep(.55,.95,N.y+dab*.12));sch=mix(vec3(.30,.27,.38),uDunkel,.35);l=smoothstep(.1,.95,l+dab*.07)*(.45+.55*fa.r);}
 else{a=fa.rgb;sch=a*mix(vec3(.55,.42,.52),uDunkel,.18);l=smoothstep(.0,.8,l+dab*.05);if(fa.a>.2)l=max(l,.60+.25*N.y);if(fa.a>2.5){l=1.;k=0.;}}
 vec3 e=mix(sch,a,l);e+=mix(uSonne,a,.3)*ra*ra*ra*smoothstep(-.5,.5,so+N.y*.35)*.6*k*(1.-.5*uNacht);
 e*=1.-uNacht*.35*k;e+=a*uNacht*.15*(1.-k);
 gl_FragColor=vec4(nebel(e,w),1.);}`, eigen, { side: T.DoubleSide });

// Teich am Ende des falschen Asts: Himmelsspiegel, Sonnenglitzern, heller Saum, Seerosen. Liegt auf dem Gelände (Höhe im Vertexshader).
const mTeich = () => material(/* glsl */`varying vec3 w;varying vec2 u;varying float sa;void main(){u=position.xz;vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);q.y=hoehe(q.xz)+.07;sa=fract(instanceMatrix[3].z*.37);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, /* glsl */`
uniform float uUhr;varying vec3 w;varying vec2 u;varying float sa;
void main(){float a=atan(u.y,u.x),r=length(u)+.05*sin(a*3.+sa*6.)+.035*sin(a*5.-1.)+.01*sin(a*11.+uUhr);if(r>1.)discard;
 vec3 d=normalize(w-cameraPosition),N=normalize(vec3(.05*sin(w.x*3.+uUhr*1.3)+.03*sin(w.z*7.-uUhr*2.),1.,.06*cos(w.z*4.-uUhr*1.1)));vec3 R=reflect(d,N);R.y=abs(R.y);
 vec3 c=mix(mix(uDunkel,uOben,.65)*.8,mix(uOben,uHor,.35),smoothstep(.2,.95,r));c=mix(c,himmelFarbe(R),.28+.45*pow(1.-max(-d.y,0.),3.));
 c+=uSonne*pow(max(dot(R,uSun),0.),60.)*.7;
 float ring=smoothstep(.45,.5,fract(r*3.-uUhr*.12))*smoothstep(.56,.5,fract(r*3.-uUhr*.12));c+=ring*.10;
 for(int i=0;i<4;i++){float f=float(i);vec2 p=vec2(cos(f*2.1+sa*6.),sin(f*1.7+sa*4.))*(.35+.1*f);float q=length((u-p)*vec2(1.,1.25));float o=atan(u.y-p.y,u.x-p.x);
  c=mix(c,mix(uHell,uDunkel,.25+.2*sin(q*40.)),smoothstep(.115,.105,q)*step(.25,abs(o-f+1.5)));c=mix(c,mix(uA1,vec3(1.),.35),smoothstep(.04,.03,q)*step(f,1.5));}
 c=mix(c,mix(uHor,vec3(1.),.55),smoothstep(.86,.93,r)*smoothstep(1.,.96,r)*.85);
 gl_FragColor=vec4(nebel(c,w),smoothstep(1.,.985,r));}`, eigen, { transparent: true, depthWrite: false });

// Gemalte Pfeile auf dem Weg: weiche Pinselstriche in den Farben der Farbspur, die Lage läuft mit der Mittellinie.
// position.xz: Fläche (-1..1). zug: Reihenfolge, Abbiegerichtung, Biegung. platz: Mitte x/z und Laufrichtung
const pfeilForm = () => { const e = new T.PlaneGeometry(2, 2, 4, 6), g = new T.InstancedBufferGeometry(); e.rotateX(-PI / 2); g.setAttribute("position", e.attributes.position); g.setIndex(e.index); return g; };
const mPfeil = () => material(/* glsl */`attribute vec3 zug;attribute vec4 platz;varying vec3 w;varying vec4 u;varying float vorn;
void main(){vec2 p=vec2(position.x*1.25,-position.z*1.4),f=platz.zw;vec2 q=platz.xy+vec2(-f.y,f.x)*p.x*1.35+f*p.y*1.75;w=vec3(q.x,hoehe(q)+.05,q.y);vorn=dot(q-uSpieler.xz,f);u=vec4(p.x*zug.y,p.y,zug.z,zug.x);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=.0008*gl_Position.w;}`, /* glsl */`
uniform float uUhr;varying vec3 w;varying vec4 u;varying float vorn;
// Abstand zum Strich a-b, dazu die Lage darauf (0..1)
vec2 strich(vec2 p,vec2 a,vec2 b){vec2 q=b-a;float h=clamp(dot(p-a,q)/dot(q,q),0.,1.);return vec2(length(p-a-q*h),h);}
void main(){float sicht=smoothstep(1.6,3.8,vorn);if(sicht<.004)discard;
 vec2 p=u.xy+.025*vec2(sin(u.y*7.+u.w),sin(u.x*8.+u.w*2.));float k=u.z,d=9.,l=0.;
 // Schaft als weicher Bogen aus sechs Stücken
 vec2 A=mix(vec2(0.,-1.),vec2(-.42,-1.),k),B=mix(vec2(0.,.1),vec2(-.42,.42),k),C=mix(vec2(0.,.95),vec2(.72,.5),k),v=A;
 for(int i=1;i<=6;i++){float t=float(i)/6.;vec2 n=mix(mix(A,B,t),mix(B,C,t),t);vec2 e=strich(p,v,n);float r=e.x-(.11+.05*t);if(r<d){d=r;l=(float(i)-1.+e.y)/6.;}v=n;}
 vec2 f=normalize(C-B);vec2 h1=C-mat2(.74,.67,-.67,.74)*f*.58,h2=C-mat2(.74,-.67,.67,.74)*f*.58;
 vec2 e1=strich(p,C,h1),e2=strich(p,C,h2);float hd=min(e1.x-(.165-.06*e1.y),e2.x-(.165-.06*e2.y));if(hd<d){d=hd;l=1.;}
 float farbe=1.-smoothstep(-.035,.03,d),saum=1.-smoothstep(.055,.085,d),hof=(1.-smoothstep(.03,.24,d))*.62;
 float faser=.5+.5*sin(p.x*31.+sin(p.y*5.)*2.);vec3 c=mix(uA2,uA1,smoothstep(.1,.85,l));c=mix(c,vec3(1.),.02+.10*faser+.26*exp(-pow((fract(l*.4-u.w*.33-uUhr*.6+4.)-.5)*6.,2.)));
 c=mix(vec3(1.,.965,.87)*(.94-.12*uNacht),c,farbe);float a=saum*(.98-.06*faser)*smoothstep(-.05,.2,l);hof*=smoothstep(-.1,.3,l);vec3 dk=uDunkel*.55;float g=a+hof*(1.-a);if(g<.004)discard;
 gl_FragColor=vec4(nebel(mix(dk,c,a/g),w),g*sicht);}`, eigen, { transparent: true, depthWrite: false });

export function baueGabelungen(szene) {
  const gruppe = new T.Group(); gruppe.name = "gabelung"; szene.add(gruppe);
  const MO = sofort(T, "wegrand"), fest = mFest(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), G = new T.Vector3();
  const vorrat = (g, m, n, wirft, ordnung) => { const k = new T.InstancedMesh(g, m, n); k.count = 0; k.frustumCulled = false; k.castShadow = wirft; k.renderOrder = ordnung; k.instanceMatrix.setUsage(T.DynamicDrawUsage); gruppe.add(k); return k; };
  const nahB = vorrat(buschForm(), fest, ECKEN * 12, true, 3), fernB = vorrat(buschForm(true), fest, ECKEN * 12, false, 3), fels = vorrat(felsForm(), fest, ECKEN * 4, false, 3), schilf = vorrat(schilfForm(), fest, ECKEN * 7, false, 3), schild = vorrat(MO.schild ? ausModell(MO["schild~fern"] || MO.schild) : schildForm(), fest, ECKEN, true, 3), mauer = MO.mauer && vorrat(ausModell(MO["mauer~fern"] || MO.mauer, 2), fest, ECKEN, false, 3);
  // Randbüschel: je Welt eines. In der Regel ist nur eine Welt zu sehen
  const RAND = 46, rand = MO.rand7 ? Array.from({ length: 8 }, (_, i) => vorrat(ausModell(MO["rand" + i + "~fern"] || MO["rand" + i]), fest, RAND, false, 3)) : [];
  const tg = new T.RingGeometry(.001, 1, 36, 4); tg.rotateX(-PI / 2);
  const teich = vorrat(tg, mTeich(), ECKEN, false, 4);
  const pg = pfeilForm(), JE = 3, lage = new T.InstancedBufferAttribute(new Float32Array(ECKEN * JE * 3), 3), platz = new T.InstancedBufferAttribute(new Float32Array(ECKEN * JE * 4), 4); for (const b of [lage, platz]) b.setUsage(T.DynamicDrawUsage); pg.setAttribute("zug", lage); pg.setAttribute("platz", platz); pg.instanceCount = 0;
  const pfeile = new T.Mesh(pg, mPfeil()); pfeile.frustumCulled = false; pfeile.renderOrder = 4.2; gruppe.add(pfeile);
  const alle = [nahB, fernB, fels, schilf, schild, teich, ...(mauer ? [mauer] : []), ...rand];

  const dazu = (k, x, z, g = 1, ry = 0, sx = 1, sy = 1, sz = 1, tief = 0) => { if (k.count >= k.instanceMatrix.count) return; P.set(x, hoehe(x, z) - tief, z); M.compose(P, Q.setFromEuler(E.set(0, ry, 0)), G.set(g * sx, g * sy, g * sz)); k.setMatrixAt(k.count++, M); };
  let liste = [], stand = 1e9, neu = false;
  // Nach jedem neuen Abschnitt: merkt sich die Strecke, aufgestellt wird im nächsten Bild
  function setzen(abschnitte) { liste = abschnitte; neu = true; }
  // Alles in Metern vom Eckpunkt aus: q nach rechts, v nach vorn (Blick der ankommenden Figur), d = Abbiegeseite
  function aufstellen(pt) {
    neu = false; stand = pt; for (const k of alle) k.count = 0; let np = 0, da = 0;
    for (const ab of liste) {
      const t = ab.t0 - ab.L, d = ab.dreh, nah = t > pt - 26, B = nah ? nahB : fernB; if (t > pt + 14 || t < pt - 115 || da++ >= ECKEN) continue;
      const h = ab.h, yaw = yawVon(h), fx = h, fz = h ? 0 : -1, ex = ab.ax + fx * ab.L, ez = ab.az + fz * ab.L, r = (n) => { const x = Math.sin(ab.nr * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
      const hin = (k, q, v, g = 1, ry = 0, sx = 1, sy = 1, sz = 1, tief = 0) => dazu(k, ex - fz * q + fx * v, ez + fx * q + fz * v, g, ry + yaw, sx, sy, sz, tief);
      // Geradeaus versperrt dichtes Gebüsch den Weg, davor steht der Wegweiser
      hin(schild, .15 * d, 3.7, 1.08, d > 0 ? 0 : PI);
      if (mauer) {                                           // niedrige Mauer im Bogen, dahinter gestaffelte Büsche
        hin(mauer, 0, 4.5); if (rand[ab.zone] && t > pt - 48) for (const [q, v, i] of [[-3.1, 3.75, 12], [-1.5, 4.0, 13], [1.75, 3.95, 14], [3.3, 3.7, 15]]) hin(rand[ab.zone], q, v, .85 + .3 * r(i), (r(i) - .5) * 1.2);
        hin(B, -3.6, 6.2, 1.05, r(1) * 6.3); hin(B, -1.6, 6.8, 1.3, r(2) * 6.3, 1, 1.1, 1); hin(B, 1.5, 6.8, 1.4, r(4) * 6.3, 1, 1.05, 1); hin(B, 3.7, 6.2, 1.1, r(5) * 6.3);
        hin(B, -.2, 8.7, 1.9, r(6) * 6.3, 1, 1.12, 1);
      } else { hin(B, -4.6, 5.0, 1.2, r(1) * 6.3); hin(B, -2.2, 5.3, 1.35, r(2) * 6.3); hin(B, .2, 5.5, 1.3, r(3) * 6.3); hin(B, 2.5, 5.2, 1.4, r(4) * 6.3); hin(B, 4.8, 5.1, 1.15, r(5) * 6.3); hin(B, -1.2, 7.6, 1.7, r(6) * 6.3); hin(B, 1.9, 7.9, 1.8, r(7) * 6.3); }
      // Ende des falschen Asts
      const art = ab.zone === 7 ? 1 + ab.nr % 2 : ab.nr % 3, e = -d * 9.6;
      if (art === 0) {
        hin(teich, e - 1.2 * d, 0, 1, 0, 3.7, 1, 4.1);
        for (let i = 0; i < 6; i++) { const w = -1.2 + i * .48; hin(schilf, e - 1.2 * d - d * Math.cos(w) * 3.6, Math.sin(w) * 4, .95 + .35 * r(i), r(i + 9) * 6.3); }
        hin(fels, e, 4.2, .5, r(8) * 6.3, 1, .8, 1, .1); hin(B, e - 6 * d, 1, 1.3, r(9) * 6.3);
      } else if (art === 1) {
        hin(fels, e, 0, 1.75, r(8) * 6.3, 1.1, 1, 1, .25); hin(fels, e + .9 * d, 2.8, 1.05, r(9) * 6.3, 1, 1, 1, .15); hin(fels, e + .8 * d, -2.6, .8, r(10) * 6.3, 1, 1, 1, .1); hin(B, e - 2.6 * d, 1.5, 1.35, r(11) * 6.3);
      } else {
        hin(B, e, 0, 1.5, r(8) * 6.3); hin(B, e + .6 * d, 2.6, 1.15, r(9) * 6.3); hin(B, e + .3 * d, -2.4, 1.25, r(10) * 6.3); hin(B, e - 2.4 * d, .6, 1.9, r(11) * 6.3);
      }
      // drei Pfeile vor der Ecke
      const a = lage.array, c = platz.array; [[13.5, .8], [9, 1], [4.5, 1]].forEach(([s0, b], i) => { const o = np * 3, j = np++ * 4; a[o] = i; a[o + 1] = d; a[o + 2] = b; c[j] = ex - fx * s0; c[j + 1] = ez - fz * s0; c[j + 2] = fx; c[j + 3] = fz; });
    }
    // Wegränder: abwechselnd links und rechts, an festen Stellen der Strecke
    if (rand.length) liste.forEach((ab, n) => { const vor = liste[n - 1]; for (let i = Math.ceil(Math.max(5.5, ab.t0 - pt - 9) / 2.3); ; i++) {
      const l = i * 2.3, t = ab.t0 - l; if (l > ab.L - 5 || t < pt - 46) break; const q = Math.sin(ab.nr * 3.7 + i * 91.17) * 9631.7, z = q - Math.floor(q), z2 = z * 97 % 1; if (z < .16) continue;
      const zone = l < 22 && vor ? vor.zone : ab.zone, w = (i % 2 ? 1 : -1) * (3.22 + .3 * z2), k = rand[zone] || rand[0]; dazu(k, ab.ax + (ab.h ? ab.h * l : w), ab.az + (ab.h ? ab.h * w : -l), .85 + .35 * z2, yawVon(ab.h) + (i % 2 ? -1 : 1) * (1.1 + .7 * z), 1, 1, 1, .03);
    } });
    for (const k of alle) { k.instanceMatrix.needsUpdate = true; k.visible = k.count > 0; } pg.instanceCount = np; lage.needsUpdate = platz.needsUpdate = true;
  }
  function schritt(dt, pz) {
    eigen.uUhr.value = (eigen.uUhr.value + dt) % 5400; eigen.uRuettel.value.z *= Math.exp(-dt * 2.6);
    if (neu || Math.abs(pz - stand) > 6) aufstellen(pz);
  }
  // zum Vorwärmen: alle Vorräte sichtbar, damit ihre Shader beim Laden übersetzt werden
  function alles(an) { for (const k of alle) k.visible = an || k.count > 0; stand = 1e9; }
  return { gruppe, setzen, schritt, alles, ruetteln(x, z) { eigen.uRuettel.value.set(x, z, 1, 0); } };
}

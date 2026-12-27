// „Fröbelinchen rennt“ – Farbspur hinter der Figur wie in „Farbenwind“: ein schmales Seidenband aus drei Farbfäden mit hellem Faden und Glitzer, das nach hinten ausläuft.
import { T, material, klemme } from "./kern.js?v=1";

export function baueSpur(szene) {
  const N = 34, ABSTAND = .17, ort = new Float32Array(N * 6), art = new Float32Array(N * 6), idx = [], V = new Float32Array(N * 5);   // V: x, y, z, quer x, quer z
  for (let i = 0; i < N; i++) for (let s = 0; s < 2; s++) { const k = (i * 2 + s) * 3; art[k] = i / (N - 1); art[k + 1] = s * 2 - 1; if (s && i < N - 1) { const e = i * 2; idx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
  const g = new T.BufferGeometry(), o = new T.BufferAttribute(ort, 3).setUsage(T.DynamicDrawUsage); g.setAttribute("position", o); g.setAttribute("art", new T.BufferAttribute(art, 3)); g.setIndex(idx);
  const eigen = { uT: { value: 0 }, uStark: { value: 0 }, uGlut: { value: 0 }, uB1: { value: new T.Color() }, uB2: { value: new T.Color() }, uB3: { value: new T.Color() }, uBand: { value: 0 } };   // uBand: 0 Farben der Welt, 1 eigene aus dem Laden, 2 Regenbogen
  const netz = new T.Mesh(g, material(`attribute vec3 art;varying vec3 w,d;void main(){w=position;d=art;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=.0012*gl_Position.w;}`, /* glsl */`uniform float uT,uStark,uGlut,uBand;uniform vec3 uB1,uB2,uB3;varying vec3 w,d;
float z(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
void main(){float l=d.x,v=d.y,wl=v+.22*sin(l*8.-uT*6.);vec3 c=mix(uBand>.5?uB1:uA1,uBand>.5?uB2:uA2,smoothstep(-.62,-.12,wl));c=mix(c,uBand>.5?uB3:uA3,smoothstep(.12,.62,wl));if(uBand>1.5)c=clamp(abs(fract(wl*.40+.42+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.)*.88+.10;
 float faden=0.;for(int i=0;i<3;i++){float f=float(i),m=.62*sin(l*(5.+f*1.3)-uT*(5.+f)+f*2.1)*(.35+.65*l);faden+=exp(-(v-m)*(v-m)*(150.-60.*l));}   // drei Lichtfäden, die sich umspielen
 c=mix(c,vec3(1.,.985,.94),min(faden,1.)*(uBand>1.5?.2:.62));
 vec2 g=vec2(floor(l*46.-uT*3.),floor(v*4.));float fu=step(.90,z(g))*(.5+.5*sin(uT*9.+z(g+3.)*6.28));vec2 q=vec2(fract(l*46.-uT*3.),fract(v*4.))-.5;fu*=smoothstep(.45,.05,length(q));
 c+=c*uGlut*.35+vec3(1.,.95,.8)*fu*.7;
 float a=(1.-smoothstep(.45,1.,abs(v)))*smoothstep(0.,.10,l)*(1.-l)*(1.-l*.35)*uStark*(.50+.42*min(faden,1.)+.5*fu);a*=smoothstep(1.2,3.6,length(w-cameraPosition));a=clamp(a,0.,1.);
 gl_FragColor=vec4(nebel(c,w)*a,a*.82);}`, eigen, { side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
  netz.frustumCulled = false; netz.renderOrder = 4.4; szene.add(netz); let da = false;
  // an: läuft gerade, kraft 0..1 für Tempo/Booster, yaw Laufrichtung
  function schritt(dt, x, y, z, yaw, an, kraft = 0) {
    eigen.uT.value = (eigen.uT.value + dt) % 600; eigen.uStark.value += ((an ? 1 : 0) - eigen.uStark.value) * Math.min(1, dt * 5); eigen.uGlut.value += (kraft - eigen.uGlut.value) * Math.min(1, dt * 4);
    netz.visible = eigen.uStark.value > .01; if (!netz.visible) { da = false; return; }
    const qx = Math.cos(yaw), qz = -Math.sin(yaw), kopf = (k) => { V[k] = x; V[k + 1] = y; V[k + 2] = z; V[k + 3] = qx; V[k + 4] = qz; };
    if (da && Math.abs(z - V[2]) + Math.abs(x - V[0]) > 6) da = false;
    if (!da) { for (let i = 0; i < N; i++) kopf(i * 5); da = true; }
    if ((x - V[5]) ** 2 + (y - V[6]) ** 2 + (z - V[7]) ** 2 > ABSTAND * ABSTAND) V.copyWithin(5, 0, (N - 1) * 5);
    kopf(0); const breit = .24 + .10 * klemme(eigen.uGlut.value, 0, 1) + (eigen.uBand.value > 1.5 ? .12 : 0);
    for (let i = 0; i < N; i++) {
      const h = i * 5, t = i / (N - 1), br = breit * (.45 + .9 * Math.sin(Math.min(1, t * 1.6) * 1.5708)) * (1 - .55 * t * t), k = i * 6, yy = V[h + 1] + (.05 + .09 * t) * (1 + Math.sin(eigen.uT.value * 7 - i * .42)) * Math.min(1, t * 3), sw = .10 * t * Math.sin(eigen.uT.value * 4.6 - i * .33);
      ort[k] = V[h] + V[h + 3] * (sw - br); ort[k + 1] = yy; ort[k + 2] = V[h + 2] + V[h + 4] * (sw - br); ort[k + 3] = V[h] + V[h + 3] * (sw + br); ort[k + 4] = yy; ort[k + 5] = V[h + 2] + V[h + 4] * (sw + br);
    }
    o.needsUpdate = true;
  }
  function farben(l, bogen) { eigen.uBand.value = !l ? 0 : bogen ? 2 : 1; if (l) l.forEach((h, i) => eigen["uB" + (i + 1)].value.setStyle(h, T.LinearSRGBColorSpace)); }
  return { netz, schritt, farben };
}

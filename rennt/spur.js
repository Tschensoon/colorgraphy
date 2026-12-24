// „Fröbelinchen rennt“ – Farbspur hinter der Figur wie in „Farbenwind“: ein gemaltes Band in den drei Farben der Welt.
import { T, material, klemme } from "./kern.js";

export function baueSpur(szene) {
  const N = 30, ABSTAND = .32, ort = new Float32Array(N * 6), art = new Float32Array(N * 6), idx = [], V = new Float32Array(N * 5);   // V: x, y, z, quer x, quer z
  for (let i = 0; i < N; i++) for (let s = 0; s < 2; s++) { const k = (i * 2 + s) * 3; art[k] = i / (N - 1); art[k + 1] = s * 2 - 1; if (s && i < N - 1) { const e = i * 2; idx.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
  const g = new T.BufferGeometry(), o = new T.BufferAttribute(ort, 3).setUsage(T.DynamicDrawUsage); g.setAttribute("position", o); g.setAttribute("art", new T.BufferAttribute(art, 3)); g.setIndex(idx);
  const eigen = { uT: { value: 0 }, uStark: { value: 0 }, uGlut: { value: 0 } };
  const netz = new T.Mesh(g, material(`attribute vec3 art;varying vec3 w,d;void main(){w=position;d=art;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=.0012*gl_Position.w;}`, /* glsl */`uniform float uT,uStark,uGlut;varying vec3 w,d;
void main(){float l=d.x,v=d.y,wl=v+.16*sin(l*9.-uT*7.);vec3 c=mix(uA1,uA2,smoothstep(-.5,-.16,wl));c=mix(c,uA3,smoothstep(.16,.5,wl));
 float faser=.5+.5*sin(v*17.+sin(l*7.-uT*5.)*2.);c=mix(c,vec3(1.),.08+.16*faser*(1.-l));c+=c*uGlut*.3;
 float a=(1.-smoothstep(.35,1.,abs(v)))*smoothstep(0.,.06,l)*pow(max(1.-l,0.),1.15)*uStark*.86;a*=smoothstep(.8,2.6,length(w-cameraPosition));
 gl_FragColor=vec4(nebel(c,w)*a,a*.92);}`, eigen, { side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
  netz.frustumCulled = false; netz.renderOrder = 4.4; szene.add(netz); let da = false;
  // an: läuft gerade, kraft 0..1 für Tempo/Booster, yaw Laufrichtung
  function schritt(dt, x, y, z, yaw, an, kraft = 0) {
    eigen.uT.value = (eigen.uT.value + dt) % 600; eigen.uStark.value += ((an ? 1 : 0) - eigen.uStark.value) * Math.min(1, dt * 5); eigen.uGlut.value += (kraft - eigen.uGlut.value) * Math.min(1, dt * 4);
    netz.visible = eigen.uStark.value > .01; if (!netz.visible) { da = false; return; }
    const qx = Math.cos(yaw), qz = -Math.sin(yaw), kopf = (k) => { V[k] = x; V[k + 1] = y; V[k + 2] = z; V[k + 3] = qx; V[k + 4] = qz; };
    if (da && Math.abs(z - V[2]) + Math.abs(x - V[0]) > 6) da = false;
    if (!da) { for (let i = 0; i < N; i++) kopf(i * 5); da = true; }
    if ((x - V[5]) ** 2 + (y - V[6]) ** 2 + (z - V[7]) ** 2 > ABSTAND * ABSTAND) V.copyWithin(5, 0, (N - 1) * 5);
    kopf(0); const breit = .34 + .16 * klemme(eigen.uGlut.value, 0, 1);
    for (let i = 0; i < N; i++) {
      const h = i * 5, t = i / (N - 1), br = breit * (.55 + .8 * t), k = i * 6, yy = V[h + 1] + .035 * Math.sin(eigen.uT.value * 9 - i * .55) * t;
      ort[k] = V[h] - V[h + 3] * br; ort[k + 1] = yy; ort[k + 2] = V[h + 2] - V[h + 4] * br; ort[k + 3] = V[h] + V[h + 3] * br; ort[k + 4] = yy; ort[k + 5] = V[h + 2] + V[h + 4] * br;
    }
    o.needsUpdate = true;
  }
  return { netz, schritt };
}

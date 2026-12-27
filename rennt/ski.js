// „Fröbelinchen rennt“ – Skigebiet der Schlittenfahrt: Gipfel, Gondelbahn, Fangzäune, Pistenstangen, Berghütte, Schneekanonen, Skifahrer, Schneestaub.
// Alles steht an festen Stellen entlang z (kein Zustand), gezeichnet wird je Art ein Aufruf. Das Gelände dazu macht uPiste in kern.js.
import { T, U, hoehe } from "./kern.js?v=1";
import { Form } from "./welt-formen.js?v=1";
import { mat, dingMat } from "./welt.js?v=2";

const { sin, cos, abs, floor, max, min, PI } = Math, C = (h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
export const RAND = 8.8, LIFT = -12.6;                      // halbe Pistenbreite, Lage der Gondelbahn
const MAST = 40, SEILH = 9.2, KABINE = 23, HUETTE = 210, HUETTE_X = 17.4;
const zuf = (k, s = 0) => { const v = sin(k * 127.1 + s * 311.7) * 43758.5453; return v - floor(v); };
const hKabine = (z) => { const a = floor(z / MAST), f = z / MAST - a; return hoehe(LIFT, a * MAST) * (1 - f) + hoehe(LIFT, (a + 1) * MAST) * f + SEILH - 3.4 * f * (1 - f); };
// hier wächst nichts: rund um die Berghütte
export const sperre = (x, z) => { const m = Math.round((z + 75) / HUETTE) * HUETTE - 75; return x > 9 && x < 31 && z - m < 17 && z - m > -12; };

// ---------- Formen ----------
const STAHL = C("B9C6DA"), DUNKEL = C("4A5678"), ROT = C("E8354A"), WEISS = [1, 1, 1], GELB = C("FFC22E"), BLAU = C("1E6BE0"), GLAS = C("FFE7A6"), HOLZ = C("A8653E"), HOLZ2 = C("7A4430"), STEIN = C("A9AEC8");
const mast = (n) => { const s = n ? 10 : 6, f = new Form(); f.dreh([[.5, -1.5, GELB], [.5, 1.7, GELB], [.34, 1.75, STAHL], [.24, SEILH + .5, STAHL], [.01, SEILH + .55, STAHL]], s, [0, 0, 0], STAHL);
  f.kasten(0, SEILH + .1, 0, 4.6, .34, .34, DUNKEL); for (const x of [-1.9, 1.9]) { f.kasten(x, SEILH - .16, 0, .2, .26, 2.6, DUNKEL); if (n) for (const z of [-1, -.35, .35, 1]) f.dreh([[.01, -.07], [.19, -.07], [.19, .07], [.01, .07]], 8, [x, SEILH - .1, z], ROT, { achse: [1, 0, 0] }); } return f; };
const kabine = (n) => { const f = new Form(), s = n ? 16 : 8; f.kasten(0, -1.05, 0, .1, 1.1, .12, DUNKEL); f.kasten(0, -.06, 0, .24, .16, .7, DUNKEL);
  f.dreh([[.01, -3.25], [.75, -3.2], [.98, -2.95], [1.04, -2.35]], s, [0, 0, 0], WEISS, { typ: 1, sz: 1.12 }).dreh([[1.03, -2.36], [.93, -1.5]], s, [0, 0, 0], GLAS, { typ: 3, sz: 1.12 }).dreh([[.98, -1.52], [.8, -1.12], [.01, -1]], s, [0, 0, 0], WEISS, { typ: 1, sz: 1.12 });
  if (n) for (let i = 0; i < 6; i++) { const w = i / 6 * 2 * PI + .5; f.kasten(cos(w) * .99, -2.4, sin(w) * 1.11, .09, .95, .09, DUNKEL); } return f; };
const stange = (n) => new Form().dreh([[.05, -.4, BLAU], [.05, 1.5, BLAU], [.05, 1.5, WEISS], [.05, 1.75, WEISS], [.05, 1.75, BLAU], [.05, 2.5, BLAU]], n ? 7 : 4, [0, 0, 0], BLAU).dreh([[.01, -.04], [.42, -.04], [.42, .04], [.01, .04]], n ? 18 : 8, [0, 2.75, 0], BLAU, { achse: [0, 0, 1] }).dreh([[.01, .05], [.2, .05], [.2, .06], [.01, .06]], n ? 14 : 6, [0, 2.75, 0], WEISS, { achse: [0, 0, 1] });
const kanone = (n) => new Form().rohr([[-.7, -.3, .5], [-.3, .6, .2], [0, 1.4, 0]], .07, .07, 5, 2, DUNKEL).rohr([[.7, -.3, .5], [.3, .6, .2], [0, 1.4, 0]], .07, .07, 5, 2, DUNKEL).rohr([[0, -.5, -.8], [0, .5, -.4], [0, 1.4, 0]], .07, .07, 5, 2, DUNKEL)
  .dreh([[.34, -.7, GELB], [.5, -.5, GELB], [.55, .5, GELB], [.62, .75, DUNKEL], [.5, .75, DUNKEL], [.14, .3, STAHL], [.01, .3, STAHL]], n ? 14 : 7, [0, 1.75, 0], GELB, { achse: [-.75, .5, .45] });
const fahrer = (n) => { const f = new Form(), s = n ? 10 : 6, h = C("2E3560"), haut = C("F2C09A");
  for (const x of [-.17, .17]) { f.kasten(x, .02, -.1, .11, .04, 1.9, GELB); f.rohr([[x, .06, .05], [x, .42, -.12], [x * .8, .8, .1]], .12, .13, n ? 7 : 5, 3, h); f.rohr([[x * 1.5, 1.28, .05], [x * 2.6, 1, -.12], [x * 2.6, .92, -.36]], .085, .07, 6, 3, WEISS, WEISS, { typ: 1, wind: 0 }); f.rohr([[x * 2.6, .98, -.38], [x * 2.9, .6, .15], [x * 3, .25, .7]], .018, .018, 4, 2, DUNKEL); }
  f.dreh([[.2, .72], [.27, .85], [.27, 1.15], [.2, 1.38], [.08, 1.45]], s, [0, 0, 0], WEISS, { typ: 1, sz: .8 }).kugel([0, 1.62, -.03], .19, haut, s).dreh([[.22, 1.6], [.215, 1.72], [.13, 1.84], [.01, 1.87]], s, [0, 0, 0], WEISS, { typ: 1 }).kasten(0, .95, .26, .3, .38, .16, DUNKEL);
  for (let i = 0; i < f.p.length; i += 3) { const y = f.p[i + 1], z = f.p[i + 2]; f.p[i + 1] = y + z * .21; f.p[i + 2] = z - y * .1; } return f; };   // liegt am Hang
function huette(n) {   // Giebel zeigt zur Piste hinauf (+z)
  const f = new Form(), b = 4.6, F = (x, y, w, h, z = 4.06) => { f.kasten(x, y - .1, z - .03, w + .24, h + .2, .1, WEISS); f.kasten(x, y, z + .03, w, h, .08, GLAS, { typ: 3 }); if (n) { f.kasten(x, y, z + .08, .07, h, .04, HOLZ2); f.kasten(x, y + h / 2, z + .08, w, .07, .04, HOLZ2); } for (const s of [-1, 1]) f.kasten(x + s * (w / 2 + .3), y - .05, z, .34, h + .1, .1, ROT); };
  f.kasten(0, -5, 0, b * 2, 7, 8, STEIN); f.prisma([[-b, 2], [b, 2], [b, 5], [0, 8.6], [-b, 5]], -4, 4, HOLZ);
  if (n) for (let y = 2.4; y < 5; y += .5) f.kasten(0, y, 4.02, b * 2, .06, .06, HOLZ2);
  f.dach(b + 1.3, 4.3, 4.9, -5, 5.4, HOLZ2, .3).dach(b + 1.2, 4.62, 4.95, -4.95, 5.3, [.97, .98, 1], .34);
  F(-2.7, 2.7, 1.1, 1.2); F(0, 2.7, 1.1, 1.2); F(2.7, 2.7, 1.1, 1.2); F(-1.1, 5.5, .9, 1); F(1.1, 5.5, .9, 1); f.kasten(0, .9, 4.05, 1.3, 1, .1, HOLZ2);
  f.kasten(0, 4.75, 4.7, 6.4, .14, 1.5, HOLZ2); f.kasten(0, 5.45, 5.4, 6.4, .12, .1, HOLZ2); for (let x = -3.1; x <= 3.11; x += n ? .44 : 1.55) f.kasten(x, 4.85, 5.4, .1, .62, .07, HOLZ2);
  for (const z of [-2.2, 0, 2.2]) { f.kasten(-b - .03, 2.7, z, .1, 1.3, 1.3, WEISS); f.kasten(-b - .06, 2.8, z, .1, 1.1, 1.1, GLAS, { typ: 3 }); }
  f.kasten(2.4, 6, -1.5, 1, 3.6, 1, STEIN);
  f.kasten(-6.2, -5, 1, 3, 6, 6, STEIN); f.kasten(-6.2, 1, 1, 3.3, .16, 6.3, HOLZ); f.kasten(-6.2, 1.75, 4.05, 3.2, .1, .1, HOLZ2); f.kasten(-7.75, 1.75, 1, .1, .1, 6.2, HOLZ2); for (let i = 0; i < (n ? 8 : 0); i++) f.kasten(-7.75, 1.1, -2 + i * .86, .08, .66, .08, HOLZ2);   // Terrasse zur Piste
  for (const [x, z, k] of [[-6.3, 2.6, ROT], [-6.3, -.2, GELB]]) { f.dreh([[.05, 1.5, WEISS], [.05, 3.7, WEISS]], 5, [x, 0, z], WEISS).dreh([[1.25, 3.3, k], [.6, 3.72, WEISS], [.01, 3.95, k]], n ? 10 : 6, [x, 0, z], k, { typ: 3 }).dreh([[.5, 2.2], [.01, 2.22]], 8, [x, 0, z], HOLZ2); }
  for (let i = 0; i < (n ? 13 : 0); i++) { const x = -5.4 + i * .9; f.kugel([x, 4.45 + 4.3 * (1 - abs(x) / 5.4) ** 1.35, 5.5], .1, [GLAS, ROT, GELB][i % 3], 5, { typ: 7, extra: i * .17 }); }
  return f; }

// ---------- Gipfel: echtes Relief hinter dem Tal, wandert mit der Kamera ----------
function gipfel() {
  const S = 150, R = 22, pos = [], idx = [], g2 = (x, y) => { const i = floor(x), j = floor(y), h = (a, b) => zuf(a * 1.7 + b * 57.3, 3), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
  // Gipfel [Winkel, Ferne, Höhe, Breite] auf einem breiten Bergrücken; Grate aus gefaltetem Rauschen
  const GI = [[-1.05, 420, 100, .34], [-.62, 470, 128, .3], [-.27, 540, 168, .27], [-.02, 610, 96, .2], [.42, 560, 128, .26], [.74, 470, 150, .3], [1.1, 420, 110, .3]];
  const ho = (a, r) => { let h = 0; const kn = (g2(a * 7 + 3, r * .013) - .5) * .13; for (const [w, f, t, b] of GI) { const d = Math.hypot((a + kn - w) / b, (r - f) / 210); h = max(h, t * max(0, 1 - d) ** 1.15); }
    const x = a * 11, y = r * .024; let k = 0, s = 1; for (let i = 0; i < 4; i++) { k += (1 - abs(2 * g2(x * s + 7, y * s + i * 9) - 1)) / s; s *= 2; } return h * (.40 + .28 * k) + 22 * k - 92 + 46 * min(1, (r - 260) / 240); };
  for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) { const a = (i / S - .5) * 2.5, r = 260 + j / R * 390; pos.push(sin(a) * r, ho(a, r), -cos(a) * r); if (i && j) { const q = j * (S + 1) + i; idx.push(q, q - 1, q - S - 2, q, q - S - 2, q - S - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  const m = new T.Mesh(g, mat(/* glsl */`varying vec3 p,n;void main(){p=position;n=normal;vec3 w=cameraPosition+position-vec3(cameraPosition.x*.35,0.,0.);vec4 c=projectionMatrix*viewMatrix*vec4(w,1.);c.z=c.w*(.9984+.0013*clamp((length(position.xz)-260.)/390.,0.,1.));gl_Position=c;}`, /* glsl */`varying vec3 p,n;
void main(){vec3 N=normalize(n);vec4 a=texture2D(uRausch,p.xz*.0041+p.y*.002),b=texture2D(uRausch,vec2(p.x*.013+p.z*.006,p.y*.017));
 float l=smoothstep(-.35,.75,dot(N,normalize(vec3(-.72,.42,.38)))+(b.g-.5)*.4);
 vec3 schnee=mix(mix(vec3(.36,.50,.88),uOben,.2),mix(vec3(1.),uSonne,.45),l*l*(3.-2.*l))*uTon,fels=mix(uDunkel*.72,mix(uDunkel,uHor,.42),l)*uTon;
 float f=smoothstep(.60,.44,N.y+(b.r-.5)*.5+(a.g-.5)*.25)*smoothstep(-60.,20.,p.y);
 vec3 c=mix(schnee,fels,f*.85);float wald=smoothstep(12.,-28.,p.y+(b.g-.5)*40.);c=mix(c,mix(uDunkel,uA2,.25)*.9*uTon,wald*.55*smoothstep(.35,.6,b.r+.1));
 float fern=(length(p.xz)-260.)/390.,s=max(dot(normalize(p),uSun),0.);vec3 du=mix(uNebel,uHor,.4);du=mix(du,uSonne,.5*pow(s,8.));
 c=mix(c,du,clamp(.03+.27*fern+.75*smoothstep(35.,-75.,p.y),0.,1.));c+=uSonne*.16*pow(s,5.);gl_FragColor=vec4(c,1.);}`, {}, { side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 14; return m;
}
// ---------- Bänder, die dem Gelände folgen ----------
function band(lang, schritt, hoch) { const pos = [], idx = [], n = lang / schritt; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const b = pos.length / 3; for (let j = 0; j <= hoch; j++) pos.push(s, j / hoch, 12 - i * schritt); if (i) idx.push(b - 2, b - 1, b, b, b - 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; }
const seile = () => new T.Mesh(band(170, 2.5, 1), mat(/* glsl */`uniform float uZ;varying vec3 w;void main(){float z=floor(uZ/2.5)*2.5+position.z,a=floor(z/${MAST}.),f=z/${MAST}.-a,x=${LIFT}+position.x*1.9;
 w=vec3(x,mix(hoehe(vec2(${LIFT},a*${MAST}.)),hoehe(vec2(${LIFT},(a+1.)*${MAST}.)),f)+${SEILH}-3.4*f*(1.-f),z);float d=length(w-cameraPosition);w.x+=(position.y-.5)*max(.05,d*.0022);w.y+=(position.y-.5)*max(.05,d*.0022);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, `varying vec3 w;void main(){gl_FragColor=vec4(nebel(mix(uDunkel,vec3(.2,.22,.34),.6),w),1.);}`, { uZ: { value: 0 } }, { side: T.DoubleSide }));
const zaun = () => new T.Mesh(band(156, 3, 1), mat(/* glsl */`uniform float uZ;varying vec3 w;varying float h;void main(){float z=floor(uZ/3.)*3.+position.z;vec2 p=vec2(position.x*${RAND + .7},z);h=position.y*1.25;w=vec3(p.x,hoehe(p)+h,z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, /* glsl */`varying vec3 w;varying float h;
void main(){float ab=floor(w.z/27.),k=fract(sin(ab*12.9+step(0.,w.x)*78.2)*437.5);if(k<.42)discard;float t=length(w-cameraPosition);
 float z=w.z/3.,pf=abs(fract(z)-.5)*3.;bool pfosten=pf<.05+t*.0012;float o=smoothstep(1.02,1.04,h),u=smoothstep(.16,.14,h);
 vec2 g=abs(fract(vec2(w.z*3.+h*3.,w.z*3.-h*3.))-.5);float netz=step(.36,max(g.x,g.y)),nah=smoothstep(38.,16.,t);
 if(!pfosten&&o+u<.5&&(nah>.3?netz<.5:fract(dot(floor(gl_FragCoord.xy),vec2(.5,.25)))<.45))discard;
 vec3 c=pfosten?vec3(.92,.22,.28):o+u>.5?vec3(1.,.45,.16):vec3(1.,.40,.22);c*=uTon*(.86+.2*h);gl_FragColor=vec4(nebel(c,w),1.);}`, { uZ: { value: 0 } }, { side: T.DoubleSide }));
// ---------- Schneestaub hinter den Kufen ----------
function staub(N) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const ort = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4), al = new T.InstancedBufferAttribute(new Float32Array(N), 1); ort.setUsage(T.DynamicDrawUsage); al.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("al", al); g.instanceCount = 0;
  const m = new T.Mesh(g, mat(/* glsl */`attribute vec4 ort;attribute float al;varying vec2 u;varying float a;varying vec3 w;void main(){u=position.xy;a=al;w=ort.xyz;vec4 q=viewMatrix*vec4(ort.xyz,1.);q.xy+=position.xy*ort.w;gl_Position=projectionMatrix*q;}`, /* glsl */`varying vec2 u;varying float a;varying vec3 w;
void main(){float r=length(u),d=(1.-smoothstep(.15,1.,r+(texture2D(uRausch,u*.09+w.xz*.05).r-.5)*.7));vec3 c=mix(vec3(.58,.71,.98),vec3(1.),smoothstep(-.9,.55,u.y-u.x*.3));gl_FragColor=vec4(c,d*a*smoothstep(4.2,7.,length(w-cameraPosition)));}`, {}, { transparent: true, depthWrite: false, depthTest: false }));
  m.frustumCulled = false; m.renderOrder = 24; const T0 = Array.from({ length: N }, () => ({ t: 1, d: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 1 })); let zeiger = 0, rest = 0;
  // x, y, z: Schlitten, v: Tempo, quer: Bewegung zur Seite
  function schritt(dt, x, y, z, v, quer, an) {
    rest += an ? dt * (26 + v * .6 + min(50, abs(quer) * 12)) : 0;
    while (rest > 1) { rest--; const s = Math.random() < .5 ? -1 : 1, p = T0[zeiger = (zeiger + 1) % N], k = min(1, abs(quer) / 5); p.t = 0; p.d = .35 + Math.random() * .4; p.x = x + s * .5; p.y = y + .08; p.z = z + 1.75 - Math.random() * .5; p.vx = s * (.9 + Math.random() * 2.2) - quer * (.25 + .3 * Math.random()); p.vy = .7 + Math.random() * (1 + 2 * k) - v * .22; p.vz = -v * (.6 + .2 * Math.random()); p.g = .2 + Math.random() * (.26 + .2 * k); }
    let n = 0; for (const p of T0) { if (p.t >= p.d) continue; p.t += dt; p.vy -= 5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const f = min(1, p.t / p.d); ort.setXYZW(n, p.x, p.y, p.z, p.g * (.6 + 1.6 * f)); al.setX(n++, .95 * (1 - f * f)); }
    g.instanceCount = n; m.visible = n > 0; ort.needsUpdate = al.needsUpdate = true;
  }
  return { m, schritt, leer() { for (const p of T0) p.t = 1; m.visible = false; } };
}

export function baueSki(welt) {
  const gruppe = new T.Group(); gruppe.visible = false; gruppe.userData.spaet = true; welt.gruppe.add(gruppe);
  const m = dingMat(), gi = gipfel(), se = seile(), za = zaun(), st = staub(90); se.frustumCulled = za.frustumCulled = false; se.renderOrder = za.renderOrder = 4; gruppe.add(gi, se, za, st.m);
  const satz = {}, fr = new T.Frustum(), pm = new T.Matrix4(), ku = new T.Sphere();
  for (const [name, bau, zahl, nah, r, mitte] of [["mast", mast, 6, 45, 6, 5], ["kabine", kabine, 18, 40, 2.4, -2], ["stange", stange, 16, 22, 1.6, 1.4], ["kanone", kanone, 4, 26, 1.7, 1.2], ["huette", huette, 2, 75, 13, 3], ["fahrer", fahrer, 6, 26, 1.4, .9]]) {
    satz[name] = { nah, r, mitte, stufen: [true, false].map((n) => { const g = bau(n).fertig(), ort = new T.InstancedBufferAttribute(new Float32Array(zahl * 4), 4), sorte = new T.InstancedBufferAttribute(new Float32Array(zahl * 4), 4); ort.setUsage(T.DynamicDrawUsage); sorte.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("sorte", sorte); g.instanceCount = 0; const me = new T.Mesh(g, m); me.frustumCulled = false; me.visible = false; me.renderOrder = 3; gruppe.add(me); return { me, g, ort, sorte, n: 0, max: zahl }; }) };
  }
  const BUNT = [C("E8354A"), C("FFC22E"), C("2E86E8"), C("3DB88A"), C("F07AB0")], kam = new T.Vector3();
  function setze(name, x, y, z, dreh = 0, ton = WEISS, g = 1) {
    const s = satz[name]; ku.center.set(x, y + s.mitte, z); ku.radius = s.r; if (!fr.intersectsSphere(ku)) return; const e = s.stufen[kam.z - z < s.nah ? 0 : 1]; if (e.n >= e.max) return;
    const o = e.n++ * 4, a = e.ort.array, c = e.sorte.array; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = g; c[o] = dreh; c[o + 1] = ton[0]; c[o + 2] = ton[1]; c[o + 3] = ton[2];
  }
  const reihe = (abstand, versatz, fern, fn) => { for (let k = floor((kam.z + 14 - versatz) / abstand); k * abstand + versatz > kam.z - fern; k--) fn(k * abstand + versatz, k); };
  const leute = Array.from({ length: 5 }, (_, i) => ({ z: 1e9, i, v: 8 + i % 3 * 1.4, s: i % 2 ? 1 : -1, ph: i * 2.1 })); let uhr = 0;
  function schritt(dt, k) {
    if (!gruppe.visible) return; uhr += dt; kam.copy(k.position); pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); fr.setFromProjectionMatrix(pm);
    se.material.uniforms.uZ.value = za.material.uniforms.uZ.value = kam.z; for (const n in satz) for (const e of satz[n].stufen) e.n = 0;
    reihe(MAST, 0, 160, (z) => setze("mast", LIFT, hoehe(LIFT, z), z));
    for (const s of [-1, 1]) reihe(KABINE, (s * uhr * 4.5 + (s > 0 ? 9 : 0)) % KABINE, 150, (z, i) => { const nr = i - (s > 0 ? floor((uhr * 4.5 + 9) / KABINE) : -floor(uhr * 4.5 / KABINE)); setze("kabine", LIFT + s * 1.9, hKabine(z), z, 0, BUNT[((nr % 5) + 5) % 5]); });
    for (const s of [-1, 1]) reihe(24, s * 4, 120, (z) => setze("stange", s * (RAND + .1), hoehe(s * (RAND + .1), z), z));
    reihe(96, -40, 120, (z, i) => { const s = i % 2 ? 1 : -1; setze("kanone", s * 10.4, hoehe(s * 10.4, z), z, s > 0 ? 0 : -1.6); });
    reihe(HUETTE, -75, 165, (z) => setze("huette", HUETTE_X, hoehe(HUETTE_X, z) + .2, z, -.32));
    for (const p of leute) { if (p.z > kam.z + 6) p.z = kam.z - 60 - 26 * p.i - Math.random() * 20; if (p.z < kam.z - 230) p.z = kam.z - 90; p.z -= p.v * dt; const w = p.z * .22 + p.ph, x = p.s * 7.2 + .75 * sin(w); setze("fahrer", x, hoehe(x, p.z) + .03, p.z, -.17 * cos(w) * 2, BUNT[p.i]); }
    for (const n in satz) for (const e of satz[n].stufen) { e.me.visible = e.n > 0; e.g.instanceCount = e.n; if (e.n) e.ort.needsUpdate = e.sorte.needsUpdate = true; }
  }
  function an(ein) { gruppe.visible = ein; U.uPiste.value = ein ? 1 : 0; st.leer(); for (const p of leute) p.z = 1e9; }
  function alles(ein) { gruppe.visible = ein; st.m.visible = ein; satz.mast.stufen[0].me.visible = ein; }
  return { an, schritt, alles, staub: st.schritt };
}

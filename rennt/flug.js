// „Fröbelinchen rennt“ – Landschaft der Fahrten: Wolkenmeer, offenes Meer, Schlittenhang. Himmel, Sonne, Dunst und Berge sind die der Laufwelt.
// Hang: das echte Tal (Zone 8, Weg ohne Ecken) als Skigebiet, siehe ski.js. Luft und Wasser: ebene Fläche bei y = 0 mit Inseln (Zonen 9 und 10), der Talboden ist dann aus.
import { T, U, LANDSCHAFTEN, farbe, hoehe, wegHoehe, streckeSetzen } from "./kern.js";
import { ARTEN, BESATZ, Form } from "./welt-formen.js";
import { mat, dingMat, WELT } from "./welt.js?v=1";
import { baueSki, sperre } from "./ski.js?v=1";

const PI = Math.PI, { sin, cos } = Math, rnd = Math.random, C = (h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
export const HANG = 8, LUFT = 9, MEER = 10;
LANDSCHAFTEN[HANG] = { ...LANDSCHAFTEN[5], name: "Skigebiet", menge: [0, .7, 0, 1], berge: [0, 0, 0, 1.5], huegel: [.3, .75], eis: 0, frei: [10.5, 5.5], sperre };
LANDSCHAFTEN[LUFT] = { ...LANDSCHAFTEN[0], name: "Luft", menge: [0, 0, 0, 0], berge: [0, .3, 0, .75], huegel: [1, 1], wetter: [0, 0, 0, 0] };
LANDSCHAFTEN[MEER] = { ...LANDSCHAFTEN[2], name: "Meer", menge: [0, 0, 0, 0], berge: [.1, 0, .9, 0], fern: [1, 0], huegel: [1, 1], wetter: [0, 0, 0, 0] };
BESATZ[HANG] = { ...BESATZ[5], baum: [["tanne", 1, .7, 1.35]], busch: [["schneebusch", 3, .7, 1.2], ["schneemann", 1, .9, 1.15], ["tanne", 2, .3, .5]] };
BESATZ[LUFT] = {}; BESATZ[MEER] = {};

// ---------- Inseln: Pflanzen der Laufwelt mit in eine Form verschmolzen ----------
function pflanze(f, name, nah, x, y, z, g, dreh, ton) {
  const q = ARTEN[name].bau(nah), b = f.p.length / 3, c = cos(dreh), s = sin(dreh);
  for (let i = 0; i < q.p.length; i += 3) {
    const k = i / 3 * 4, X = q.p[i], Z = q.p[i + 2], N = q.n[i], M = q.n[i + 2], t = q.d[k], laub = t > .5 && t < 2.5, F = [0, 1, 2].map((j) => q.f[i + j] * (laub ? ton[j] : 1));
    f.v([x + (X * c + Z * s) * g, y + q.p[i + 1] * g, z + (Z * c - X * s) * g], [N * c + M * s, q.n[i + 1], M * c - N * s], F, t, q.d[k + 1], q.d[k + 2] * .8, q.d[k + 3]);
  }
  for (const i of q.i) f.i.push(b + i);
}
// unrunder Umriss: verschiebt die Ecken seit „ab“ nach außen und innen
const beulen = (f, ab, saat, st) => { for (let i = ab * 3; i < f.p.length; i += 3) { const w = Math.atan2(f.p[i + 2], f.p[i]), k = 1 + st * (sin(w * 3 + saat) + .6 * sin(w * 5 - saat * 2) + .3 * sin(f.p[i + 1] * 2.1 + w * 2)); f.p[i] *= k; f.p[i + 2] *= k; } };
const GRAS = [1, 1, 1], halme = (f, n, r, y, l) => { for (let i = 0; i < n; i++) { const w = i * 2.4, q = r * Math.sqrt((i + .5) / n); f.blatt([cos(w) * q, y(q), sin(w) * q], w * 3.7, l * (.7 + .6 * ((i * .618) % 1)), .07, l * 1.5, l * .5, 2, [.7, .74, .8], [1.12, 1.08, 1]); } };
const A = [1.05, .92, .9], B = [.86, 1, .95], D = [1.25, .8, .85];
const luftInsel = (nah, i) => {
  const f = new Form(), S = nah ? 26 : 13, e0 = C("A98A86"), e1 = C("6E5674");
  f.dreh([[.01, .7], [1.6, .66], [3.2, .45], [4.6, .1], [5.2, -.3], [5.1, -.7]], S, [0, 0, 0], GRAS, { typ: 1 });
  f.dreh([[4.95, -.55, e0], [4.5, -1.4, e0], [4.4, -1.9, e1], [3.1, -3, e0], [2.7, -3.9, e1], [1.4, -5.4, e0], [.8, -6.4, e1], [.01, -7.6, e1]], S, [0, 0, 0], e0, { ao: .85 });
  beulen(f, 0, i * 2.3 + 1, .075);
  if (nah) halme(f, 70, 4.6, (r) => .66 - .026 * r * r, .5);
  if (i === 0) { pflanze(f, "linde", nah, -1.4, .3, -.5, .62, 1, A); pflanze(f, "gartenbusch", nah, 2.2, .3, 1.2, .8, 2, B); }
  if (i === 1) { pflanze(f, "bluete", nah, .6, .4, -.6, .66, 0, D); pflanze(f, "fels", nah, -2.6, .1, 1.4, .9, 1, B); f.kasten(4.55, -5.6, 1.2, .14, 5.7, 1.3, [1, 1, 1], { typ: 6 }); }
  if (i === 2) { pflanze(f, "linde", nah, 1.6, .3, -1.2, .5, 2, B); pflanze(f, "linde", nah, -1.8, .3, .2, .4, 0, A); pflanze(f, "gartenbusch", nah, .4, .4, 2.2, .8, 0, A); }
  return f;
};
const meerInsel = (nah, i) => {
  const f = new Form(), S = nah ? 28 : 14, sand = C("F6DFAE"), nass = C("D9B98A"), hell = C("8FE3DC"), schaum = C("F4FFFC");
  f.dreh([[.01, 1.5], [1.6, 1.4], [3.2, 1], [4.2, .55], [4.4, .3]], S, [0, 0, 0], GRAS, { typ: 1 });
  f.dreh([[4.3, .5, sand], [5.6, .22, sand], [6.7, .02, nass], [7, -.4, nass]], S, [0, 0, 0], sand);
  f.dreh([[6.5, .05, schaum], [7, .06, schaum], [7.3, .05, hell], [8.6, .03, hell]], S, [0, 0, 0], schaum, { typ: 0 });
  beulen(f, 0, i * 1.9 + 2, .07);
  if (nah) halme(f, 46, 3.8, (r) => 1.45 - .06 * r * r, .5);
  if (i === 0) { pflanze(f, "palme", nah, -.6, 1.1, -.4, .72, 0, B); pflanze(f, "palme", nah, 1.6, .9, .6, .52, 2.4, A); pflanze(f, "fels", nah, 4.6, .1, 1.8, 1, 1, B); }
  if (i === 1) {   // Leuchtturm
    const rot = C("E8505A"), we = C("FFF8EE"); for (let k = 0; k < 5; k++) f.dreh([[1.2 - k * .12, 0], [1.08 - k * .12, 1.5]], nah ? 16 : 8, [0, 1 + k * 1.5, 0], k % 2 ? we : rot);
    f.dreh([[.95, 0], [.95, .16]], 12, [0, 8.5, 0], we).dreh([[.5, 0], [.5, .9]], 10, [0, 8.66, 0], C("FFE9A0"), { typ: 3 }).dreh([[.78, 0], [.4, .5], [.01, .85]], 12, [0, 9.5, 0], rot);
    pflanze(f, "gartenbusch", nah, 2.4, .9, 1.2, .8, 0, A); pflanze(f, "fels", nah, -4.4, .1, 2, 1.1, 0, B);
  }
  if (i === 2) { pflanze(f, "linde", nah, .4, 1.1, -.6, .55, 1, A); pflanze(f, "gartenbusch", nah, -2.2, .9, 1, .9, 1, B); pflanze(f, "fels", nah, 3.8, .3, 2.4, 1.3, 2, B); }
  return f;
};

// ---------- Flächen ----------
const KOPF = /* glsl */`float wh(vec2 p){return texture2D(uRausch,p*.0105).a*3.8+texture2D(uRausch,p*.027+.3).a*1.5+texture2D(uRausch,p*.0042+.1).r*2.8;}\n`;
const wolkenMeer = (form) => new T.Mesh(form, mat(KOPF + /* glsl */`uniform vec3 uRast;varying vec3 w;void main(){w=position;w.xz+=uRast.xy;w.y=wh(w.xz)-7.2;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, KOPF + /* glsl */`varying vec3 w;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=-r/t;float e=.55+t*.012,h=wh(w.xz);float nah=exp(-t*.022);
 vec3 N=normalize(vec3(wh(w.xz-vec2(e,0.))-wh(w.xz+vec2(e,0.)),1.5*e,wh(w.xz-vec2(0.,e))-wh(w.xz+vec2(0.,e))));
 // kleine Ballen auf den großen: feines Relief in der Nähe
 vec2 q=w.xz*.06;float d=.016,k0=texture2D(uRausch,q).g;N=normalize(N+(vec3(texture2D(uRausch,q-vec2(d,0.)).g-texture2D(uRausch,q+vec2(d,0.)).g,0.,texture2D(uRausch,q-vec2(0.,d)).g-texture2D(uRausch,q+vec2(0.,d)).g)*1.5)*(.3+.7*nah));h+=(k0-.5)*2.2;
 vec3 licht=mix(mix(uSonne,vec3(1.),.45),uHor,.22),schatten=mix(mix(uHor,uOben,.80),uA3,.14)*.93;licht=mix(licht,mix(uHor,uSonne,.45),uNacht*.75);
 float tief=smoothstep(2.2,6.2,h),l=smoothstep(.0,.92,dot(N,uSun)*.72+N.y*.36);
 vec3 c=mix(schatten,licht,clamp(l*(.18+.9*tief),0.,1.));c=mix(c*.88,c,tief);
 float ra=1.-max(dot(N,V),0.);c+=uSonne*(ra*ra*ra*.42*smoothstep(-.2,.5,dot(N,uSun)+.2)+.14*pow(max(dot(-V,uSun),0.),6.))*(1.-.5*uNacht);
 gl_FragColor=vec4(nebel(c,w),1.);}`, { uRast: { value: new T.Vector3() } }));
const meer = (form) => new T.Mesh(form, mat(/* glsl */`uniform vec3 uRast;varying vec3 w;void main(){w=position;w.xz+=uRast.xy;w.y=0.;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, /* glsl */`varying vec3 w;
void main(){vec3 r=w-cameraPosition;float t=length(r);vec3 V=r/t;vec2 p=w.xz;float ruhe=exp(-t*.02);
 float a=texture2D(uRausch,p*vec2(.03,.06)+vec2(uUhr*.012,uUhr*.02)).r,b=texture2D(uRausch,p*vec2(.09,.2)-vec2(uUhr*.018,uUhr*.012)).g,g=texture2D(uRausch,p*.011).r;
 float wl=sin(p.y*.9+p.x*.35+a*7.+uUhr*1.4)*.5+sin(p.y*1.7-p.x*.8+b*5.-uUhr*1.9)*.3;
 vec2 kr=texture2D(uRausch,p*vec2(.31,.5)+vec2(uUhr*.03,-uUhr*.045)).rg-.5+texture2D(uRausch,p*vec2(.47,.7)-vec2(uUhr*.04,uUhr*.02)).gr-.5;
 vec3 N=normalize(vec3((a-.5)*.30+(b-.5)*.24+kr.x*.22*ruhe,1.,(b-.5)*.40+wl*.07*ruhe+kr.y*.26*ruhe));
 vec3 R=reflect(V,N);R.y=abs(R.y);vec3 sp=himmelFarbe(normalize(R));float fr=.16+.84*pow(1.-max(dot(-V,N),0.),3.);
 vec3 tief=mix(mix(uA2,uOben,.45),uDunkel,.2+.3*uNacht),flach=mix(uA2,vec3(.55,.95,.88),.32)*uTon;
 vec3 c=mix(tief,flach,smoothstep(.35,.75,g+wl*.10)*.8);c=mix(c,sp,fr*.72);c=mix(c,c*vec3(.55,.72,.86),smoothstep(.05,-.28,wl+(b-.5)*1.6)*.42*ruhe);
 vec2 k=p*.10+(vec2(a,b)-.5)*.2;float ka=1.-abs(texture2D(uRausch,k+uUhr*.011).r-texture2D(uRausch,k*1.17-uUhr*.009+.4).g)*5.;c+=mix(vec3(.6,1.,.92),uSonne,.4)*uTon*pow(max(ka,0.),3.)*.26*ruhe;
 // Sonnenstraße: viele kleine Blitze unter der Sonne, dazu Schaumkronen
 float so=max(dot(normalize(R),uSun),0.);c+=mix(uSonne,vec3(1.),.35)*min(pow(so,220.)*.7+pow(so,30.)*.05,.42);c=min(c,vec3(1.02));c=mix(c,vec3(.96,1.,1.)*uTon,smoothstep(.66,.84,b*.7+a*.3+wl*.13+kr.x*.35)*.55*ruhe);
 c+=uSonne*smoothstep(.72,.90,a*.5+b*.45+.22*pow(so,40.))*.18;
 vec2 s=(p-uSpieler.xz-vec2(-.25,.5))*vec2(.62,.3);c*=1.-.4*exp(-dot(s,s)*1.6);
 gl_FragColor=vec4(nebel(c,w),1.);}`, { uRast: { value: new T.Vector3() } }));

export function baueFlug(welt) {
  const gruppe = new T.Group(); gruppe.visible = false; gruppe.userData.spaet = true; welt.gruppe.add(gruppe);   // spaet: Shader erst nach dem Start vorbereiten
  const flaeche = { luft: wolkenMeer(welt.bodenForm), wasser: meer(welt.bodenForm) }, m = dingMat(), MAX = 14, saetze = { luft: [], wasser: [] };
  for (const k in flaeche) { const o = flaeche[k]; o.frustumCulled = false; o.renderOrder = 6; o.visible = false; gruppe.add(o); }
  for (const [k, bau] of [["luft", luftInsel], ["wasser", meerInsel]]) for (let i = 0; i < 3; i++) saetze[k].push([true, false].map((nah) => {
    const g = bau(nah, i).fertig(), ort = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), sorte = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    ort.setUsage(T.DynamicDrawUsage); sorte.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", ort); g.setAttribute("sorte", sorte); g.instanceCount = 0;
    const me = new T.Mesh(g, m); me.frustumCulled = false; me.visible = false; me.renderOrder = 3; gruppe.add(me); return { me, g, ort, sorte, n: 0 };
  }));
  const ski = baueSki(welt);
  const LANG = 210, ZAHL = 12, inseln = Array.from({ length: ZAHL }, (_, i) => ({ i, x: 0, y: 0, z: 0, g: 1, d: 0, a: 0 })), fr = new T.Frustum(), pm = new T.Matrix4(), ku = new T.Sphere();
  let art = null, frisch = false, stand = 1e9;
  function stelle(b, z) {
    const s = b.i % 2 ? 1 : -1, nass = art === "wasser", weit = rnd() ** 1.5; b.z = z; b.g = .9 + .8 * rnd(); b.d = rnd() * 6.283; b.a = Math.floor(rnd() * 3); b.hoch = rnd() * 6;
    b.x = s * ((nass ? 15.5 : 12.5) + 7 * (b.g - .9) + weit * 26); b.y = nass ? 0 : -1.5 + rnd() * 5 + weit * 3;
  }
  // zone: Welt, aus der sie kommt; ihr Himmel bleibt über der Fahrt stehen
  function an(neu, zone = 0) {
    art = neu; ski.an(art === "schlitten"); frisch = true; stand = 1e9; gruppe.visible = art === "luft" || art === "wasser"; for (const k in flaeche) flaeche[k].visible = k === art;
    const Q = LANDSCHAFTEN[zone], L = LANDSCHAFTEN[art === "luft" ? LUFT : MEER];
    if (gruppe.visible) {
      for (const k of ["oben", "hor", "nebel", "sonne", "hell", "dunkel", "a1", "a3", "weg", "hoehe", "nacht"]) L[k] = Q[k];
      L.a2 = art === "wasser" ? farbe(zone === 4 ? "1C4E8C" : "12A5B0") : Q.a2; if (art === "wasser") L.dunkel = farbe(zone === 4 ? "14205C" : "14707A");
      L.dichte = art === "luft" ? .0075 : .0085; L.menge = [0, 0, 0, Q.menge[3] ? .62 : 0]; L.wetter = [0, Q.wetter[1], 0, 0];
    }
    welt.setBoden(!art || art === "schlitten", art === "schlitten"); if (art) strecke(0); return art === "schlitten" ? HANG : art === "luft" ? LUFT : MEER;
  }
  const hoeheBei = (x, z) => art === "schlitten" ? hoehe(x, z) : 0, basis = (z) => art === "luft" ? -6 : art === "wasser" ? -3 : art === "schlitten" ? wegHoehe(z - 90) - 4 : null;
  // vor welt.update aufrufen: hält die ausgelesene Strecke um die Fahrt herum gültig (der Ring ist 512 m lang)
  function strecke(z) { if (Math.abs(z - stand) > 60) { stand = z; streckeSetzen([{ ax: 0, az: z, t0: z, L: 1e6, h: 0, dreh: 0 }], true); } }
  function schritt(z, k, dt) {
    ski.schritt(dt, k);
    if (!gruppe.visible) return;
    if (frisch) { frisch = false; inseln.forEach((b, i) => stelle(b, z - 22 - (i + rnd() * .7) * LANG / ZAHL)); }
    flaeche[art].material.uniforms.uRast.value.set(Math.round(k.position.x / 3) * 3, Math.round(k.position.z / 3) * 3, 1);
    pm.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const satz = saetze[art], ton = [U.uHell.value.r, U.uHell.value.g, U.uHell.value.b];
    for (const s of satz) s[0].n = s[1].n = 0;
    for (const b of inseln) {
      if (b.z > k.position.z + 12) stelle(b, b.z - LANG);
      ku.center.set(b.x, b.y + 1.5, b.z); ku.radius = 10 * b.g; if (!fr.intersectsSphere(ku)) continue;
      const s = satz[b.a][k.position.z - b.z < 46 ? 0 : 1], o = s.n++ * 4, a = s.ort.array, c = s.sorte.array;
      a[o] = b.x; a[o + 1] = b.y + (art === "luft" ? .35 * sin(WELT.uUhr.value * .5 + b.hoch) : 0); a[o + 2] = b.z; a[o + 3] = b.g; c[o] = b.d; c[o + 1] = ton[0]; c[o + 2] = ton[1]; c[o + 3] = ton[2];
    }
    for (const s of satz) for (const e of s) { e.me.visible = e.n > 0; e.g.instanceCount = e.n; if (e.n) e.ort.needsUpdate = e.sorte.needsUpdate = true; }
  }
  // zum Übersetzen der Shader alles kurz sichtbar machen
  function alles(ein) { ski.alles(ein); gruppe.visible = ein; flaeche.luft.visible = flaeche.wasser.visible = ein; for (const k in saetze) for (const s of saetze[k]) s[0].me.visible = ein; }
  return { an, strecke, schritt, alles, hoeheBei, basis, staub: ski.staub, neigung: (z) => art === "schlitten" ? Math.atan((wegHoehe(z + 1) - wegHoehe(z - 1)) / 2) : 0 };
}

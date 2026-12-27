// Effekt-Baukasten für alle Szenen: ein Puffer, ein Material, ein beim Laden gemaltes Kachelbild, ein Zeichenaufruf.
// Die Grafikkarte bewegt alles selbst; geschrieben wird nur, wenn etwas entsteht. Anleitung: studio/quellen/04-funken.md
// Farben sind Bildwerte (wie auf dem Schirm). Im Wettrennen unbedenklich: hier würfelt nur Math.random, nie die Streckenfolge.

const SP = 8, ZE = 4, K = 96;                       // Kachelbild: 8 × 4 Felder
const FELD = { funke: 0, stern: 1, rauch: 2, blatt: 3, tropfen: 4, konfetti: 5, ring: 6, strahl: 7, herz: 8, flocke: 9, blase: 10, glitzer: 11, schwung: 12, krume: 13, schlange: 14, schein: 15 };
const ZEICHEN = "0123456789+×!.-½";                 // Felder 16 bis 31
const klemme = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), weich = (a, b, x) => { const t = klemme((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- Kachelbild ----------
// Jede Form liefert in O: [Licht 0..1, Glanz 0..1, dunkler Rand 0..1, Deckkraft 0..1]; x, y von -1 bis 1, y nach oben
const O = [0, 0, 0, 0], setze = (l, g, r, a) => { O[0] = l; O[1] = g; O[2] = r; O[3] = a; }, decke = (d) => klemme(.5 - d / .035);
const BALLEN = [[-.38, -.2, .42], [.36, -.24, .44], [0, .2, .5], [-.05, -.35, .46], [.42, .16, .32], [-.42, .2, .3]];
const fleck = (x, y, u, v, r) => Math.exp(-((x - u) ** 2 + (y - v) ** 2) / (r * r));
const FORM = [
  (x, y) => { const r = Math.hypot(x, y), k = Math.exp(-r * r * 26), s = Math.exp(-Math.abs(x) * 26 - Math.abs(y) * 3.4) + Math.exp(-Math.abs(y) * 26 - Math.abs(x) * 3.4); setze(1, klemme(k * 1.1 + s * .15), 0, klemme(k + Math.exp(-r * r * 6) * .42 + s * .7) * (1 - weich(.7, .98, r))); },
  (x, y) => { const w = Math.atan2(x, y), f = Math.PI / 5, a = Math.abs(((w % (2 * f)) + 3 * f) % (2 * f) - f), r = Math.hypot(x, y), q = a / f, d = r - (.88 - .40 * (1 - Math.pow(Math.max(1 - q, 0), 1.35))); /* bauchiger Stern */
    const h = klemme(-d / .34); setze(klemme(.42 + .34 * h + .42 * y), klemme(fleck(x, y, -.2, .3, .16) + .18 * h * h), klemme(1 - -d / .09) * .35, decke(d)); },
  (x, y) => { let z = 0, l = 0; for (const [u, v, r] of BALLEN) { const a = x - u, b = y - v, h = r * r - a * a - b * b; if (h > 0) { const t = Math.sqrt(h); if (t > z) { z = t; l = (b * .75 - a * .25 + t * .6) / r; } } } setze(klemme(.5 + l * .5), klemme(l - .62) * .8, 0, weich(.0, .3, z)); },
  (x, y) => { const b = .46 * Math.pow(Math.max(1 - y * y / .81, 0), .8) * (1 - .3 * y), k = x - .10 * Math.sin(y * 2.4), d = Math.abs(k) - b, ader = Math.exp(-Math.abs(k) * 38) + .5 * Math.exp(-Math.abs(((y - Math.abs(k) * .9) * 5 % 1 + 1) % 1 - .5) * 14); setze(k < 0 ? .95 : .55, klemme(ader * .34), klemme(1 + d / .05) * .25, Math.abs(y) < .9 ? decke(d) : 0); },
  (x, y) => { const v = y + .2, r = Math.hypot(x, v), b = v > 0 ? .5 * Math.pow(Math.max(1 - v / 1.05, 0), .9) * (1 + v * .5) : 0, d = v > 0 ? Math.abs(x) - b : r - .5; setze(klemme(.75 - x * .5 - y * .3), klemme(fleck(x, y, -.18, -.1, .15) * 1.2 + fleck(x, y, .14, -.46, .2) * .5), klemme(1 + d / .07) * .15, decke(d) * .92); },
  (x, y) => { const d = Math.max(Math.abs(x) - .44, Math.abs(y) - .68), e = Math.hypot(Math.max(Math.abs(x) - .3, 0), Math.max(Math.abs(y) - .54, 0)) - .14; setze(klemme(.7 + y * .45), klemme(.5 - Math.abs(y - x * .4 - .2) * 5) * .7, 0, decke(Math.max(d, e))); },
  (x, y) => { const r = Math.hypot(x, y), k = (r - .84) / .042, s = Math.exp(-k * k); setze(1, s * s * .28, 0, klemme(s + (r < .84 ? .22 * weich(.45, .84, r) : 0)) * (1 - weich(.93, .99, r))); },
  (x, y) => { const t = Math.max(1 - Math.abs(y) / .95, 0), k = x / (.05 + .10 * t), s = Math.exp(-k * k) * Math.sqrt(t); setze(1, s * s * .8, 0, s); },
  (x, y) => { const X = Math.abs(x) * 1.18, Y = y * 1.18 + .32 + .02, d = (X + Y > 1 ? Math.hypot(X - .25, Y - .75) - .3536 : Math.min(Math.hypot(X, Y - 1), Math.hypot(X - .5 * Math.max(X + Y, 0), Y - .5 * Math.max(X + Y, 0))) * Math.sign(X - Y)) * .82; const h = klemme(-d / .3); setze(klemme(.45 + .3 * h + .4 * y), klemme(fleck(x, y, -.32, .34, .15) + .1 * h), klemme(1 + d / .08) * .3, decke(d)); },
  (x, y) => { const r = Math.hypot(x, y), f = Math.PI / 3, w = ((Math.atan2(y, x) % f) + f * 1.5) % f - f / 2, u = r * Math.cos(w), v = Math.abs(r * Math.sin(w)); let d = Math.max(v - .055, u - .86); for (const [p, l] of [[.36, .2], [.6, .22]]) { const a = u - p, q = (a + v * 1.732) / 2; d = Math.min(d, Math.max(Math.abs(a * .866 - v * .5) - .045, Math.abs(q - l / 2) - l / 2)); } setze(1, .7, 0, klemme(.5 - d / .05)); },
  (x, y) => { const r = Math.hypot(x, y), s = Math.exp(-(((r - .8) / .07) ** 2)); setze(klemme(.7 + y * .3), klemme(s * .45 + fleck(x, y, -.36, .38, .17) + fleck(x, y, .4, -.42, .1) * .6), 0, r > .95 ? 0 : klemme(s * .85 + .14 * weich(.2, .8, r) + fleck(x, y, -.36, .38, .17))); },
  (x, y) => { const d = Math.pow(Math.abs(x), .52) + Math.pow(Math.abs(y), .52), r = Math.hypot(x, y); setze(1, weich(.95, .5, d), 0, klemme(weich(1.0, .82, d) + Math.exp(-r * r * 9) * .4) * (1 - weich(.85, .97, r))); },
  (x, y) => { const r = Math.hypot(x, y + .25), w = Math.atan2(x, y + .25), b = .17 * Math.pow(Math.max(Math.cos(w * .85), 0), 1.2), k = Math.abs(w) < 1.75 && b > .002 ? (r - .85) / b : 9; const s = Math.exp(-k * k); setze(1, s * s * .8, 0, s * (Math.abs(x) < .97 && y < .97 ? 1 : 0)); },
  (x, y) => { let d = -9; for (const [w, s] of [[.3, .52], [1.35, .6], [2.5, .5], [3.7, .58], [5.1, .52]]) d = Math.max(d, x * Math.cos(w) + y * Math.sin(w) - s); setze(y + x * .3 > .16 ? .95 : x > .05 ? .45 : .68, 0, 0, decke(d)); },
  (x, y) => { const m = .32 * Math.sin(y * 6.2), n = Math.cos(y * 6.2), d = Math.abs(x - m) / Math.sqrt(1 + 3.9 * n * n) - .13; setze(klemme(.62 + n * .38), klemme(n - .6) * .6, 0, Math.abs(y) < .88 ? decke(d) : 0); },
  (x, y) => { const r = Math.hypot(x, y); setze(1, Math.exp(-r * r * 9) * .5, 0, Math.exp(-r * r * 4.2) * (1 - weich(.75, .98, r))); },
];
function maleFormen(d) {
  for (let i = 0; i < 16; i++) { const ox = (i % SP) * K, oy = Math.floor(i / SP) * K, f = FORM[i];
    for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { f((x + .5) / K * 2 - 1, 1 - (y + .5) / K * 2); const p = ((oy + y) * SP * K + ox + x) * 4; d[p] = O[0] * 255; d[p + 1] = O[1] * 255; d[p + 2] = O[2] * 255; d[p + 3] = O[3] * 255; } }
}
// Eine Form als kleines Bild in einer Farbe, für Kacheln im Laden
export function kachel(art, farbe, px = 96) {
  const c = document.createElement("canvas"); c.width = c.height = px; const x = c.getContext("2d"), b = x.createImageData(px, px), n = parseInt(farbe.slice(1), 16), f = FORM[FELD[art]], rgb = [n >> 16 & 255, n >> 8 & 255, n & 255];
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) { f((i + .5) / px * 2 - 1, 1 - (j + .5) / px * 2); const p = (j * px + i) * 4, l = .55 + .5 * O[0], g = O[1]; for (let k = 0; k < 3; k++) b.data[p + k] = (rgb[k] * l * (1 - g) + 255 * g) * (1 - O[2] * .55); b.data[p + 3] = O[3] * 255; }
  x.putImageData(b, 0, 0); return c;
}
function maleZeichen(d) {                            // Ziffern in der Schrift des Spiels, dunkler Rand, oben hell
  const c = document.createElement("canvas"); c.width = c.height = K; const x = c.getContext("2d", { willReadFrequently: true }); x.textAlign = "center"; x.lineJoin = "round"; x.font = `800 ${K * .72}px Figtree, system-ui, sans-serif`;
  for (let i = 0; i < 16; i++) {
    const ox = (i % SP) * K, oy = (2 + Math.floor(i / SP)) * K, male = (rand) => { x.clearRect(0, 0, K, K); x.fillStyle = x.strokeStyle = "#fff"; if (rand) { x.lineWidth = K * .15; x.strokeText(ZEICHEN[i], K / 2, K * .755); } x.fillText(ZEICHEN[i], K / 2, K * .755); return x.getImageData(0, 0, K, K).data; };
    const innen = male(false).slice(), aussen = male(true);
    for (let k = 0; k < K * K; k++) { const y = Math.floor(k / K), p = ((oy + y) * SP * K + ox + k % K) * 4, f = innen[k * 4 + 3]; d[p] = 255 * klemme(1.35 - y / K); d[p + 1] = 255 * klemme(.75 - y / K * 1.3); d[p + 2] = 255 - f; d[p + 3] = aussen[k * 4 + 3]; }
  }
}

// ---------- Shader ----------
// aArt.x Feld, .y/.z Größe am Anfang/Ende (halbe Kante, m), .w Drehung · aSpiel.x Schwere, .y Bremse, .z Drall, .w Art der Lage
// Lage: 0 zur Kamera, 1 liegt am Boden, 2 gestreckt in Flugrichtung, 3 taumelt; dazu +4 hängt am Ziel, +8 kreist (aFlug = Radius, Tempo, Phase)
const VERT = /* glsl */`
attribute vec4 aOrt,aFlug,aArt,aFarbe,aSpiel,aMehr;uniform float uT;uniform vec3 uZiel;varying vec2 vU;varying vec4 vF;varying vec2 vD;
void main(){
 float t=uT-aOrt.w,halt=step(aFlug.w,0.),f=halt>.5?.5:t/aFlug.w;vU=vec2(0.);vF=vec4(0.);vD=vec2(0.);
 if(t<0.||f>=1.||aArt.y+aArt.z<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float m=aSpiel.w,kreis=step(8.,m);m-=8.*kreis;float an=step(4.,m);m-=4.*an;
 vec3 p=aOrt.xyz+an*uZiel,v=aFlug.xyz;
 if(kreis>.5){float w=v.z+uT*v.y;p+=vec3(cos(w)*v.x,sin(w*2.)*v.x*.12,sin(w)*v.x);v=vec3(-sin(w),0.,cos(w))*v.x*v.y;}
 else{float b=max(aSpiel.y,.001),e=exp(-b*t);p+=v*(1.-e)/b;p.y-=.5*aSpiel.x*t*t;v=v*e-vec3(0.,aSpiel.x*t,0.);
  p=mix(p,uZiel,aMehr.w*f*f*(3.-2.*f));}
 float g=mix(aArt.y,aArt.z,halt>.5?.5+.5*sin(uT*3.+aArt.w):1.-(1.-f)*(1.-f)),d=aArt.w+aSpiel.z*t,co=cos(d),si=sin(d),licht=1.;
 vec2 q=position.xy;vec4 mv;
 if(m>.5&&m<1.5){q=vec2(q.x*co-q.y*si,q.x*si+q.y*co)*g;mv=viewMatrix*vec4(p+vec3(q.x,0.,q.y),1.);}
 else{mv=viewMatrix*vec4(p,1.);
  if(m>1.5&&m<2.5){vec3 vv=(viewMatrix*vec4(v,0.)).xyz;float l=length(vv.xy);vec2 r=l>.001?vv.xy/l:vec2(0.,1.);q=vec2(q.x*r.y+q.y*r.x*(1.+l*aSpiel.z),-q.x*r.x+q.y*r.y*(1.+l*aSpiel.z));}
  else{if(m>2.5){float k=cos(t*(5.+abs(aSpiel.z))+aArt.w*3.);licht=.95+.15*k;q.x*=.18+.82*abs(k);}q=vec2(q.x*co-q.y*si,q.x*si+q.y*co);}
  mv.xy+=(q+aMehr.xy)*g;}
 gl_Position=projectionMatrix*mv;vec4 n=projectionMatrix*vec4(mv.xy,mv.z+min(.55,-mv.z*.2),1.);gl_Position.z=n.z/n.w*gl_Position.w;   // etwas nach vorn, sonst schneidet der Boden die Kanten ab
 float a=halt>.5?min(1.,t*5.):min(1.,f*14.)*(1.-f*f*f);a*=smoothstep(1.,3.2,-mv.z);                                                      // dicht vor der Kamera ausblenden
 vU=(vec2(mod(aArt.x,${SP}.),floor(aArt.x/${SP}.))+vec2(position.x*.5+.5,.5-position.y*.5))/vec2(${SP}.,${ZE}.);vF=vec4(aFarbe.rgb*licht,a);vD=vec2(aMehr.z,aFarbe.a);}`;
const FRAG = /* glsl */`
uniform sampler2D uBild;uniform float uNacht,uWeg;varying vec2 vU;varying vec4 vF;varying vec2 vD;
void main(){
 vec4 k=texture2D(uBild,vU);float a=k.a*vF.a;if(a<.004)discard;
 vec3 f=vF.rgb,c=mix(f*mix(vec3(.62,.56,.78),f,.45),f,k.r);c=mix(c,vec3(1.),k.g*(.55+.45*min(vD.y,1.)));c=mix(c,vec3(.137,.098,.26),k.b);
 c*=mix(1.,.62,uNacht*(1.-min(vD.y,1.)))*(1.+vD.y*.4);
 #ifndef TONE_MAPPING
  if((uWeg<0.?sAusgabe:uWeg)<.5)c=pow(max(c,0.),vec3(2.2))*1.2;   // Bonuslevel: das Zwischenbild erwartet lineare Farben
 #endif
 gl_FragColor=vec4(c*a,a*vD.x);}`;

// ---------- Arten ----------
// zahl, tempo [von, bis] m/s, hoch (Anteil nach oben), dauer, gr [Anfang, Ende], schwer, bremse, drall, lage, deck (1 deckt, klein = leuchtet), glut
const A = (feld, zahl, tempo, hoch, dauer, gr, schwer, bremse, drall, lage, deck, glut) => ({ feld: FELD[feld], zahl, tempo, hoch, dauer, gr, schwer, bremse, drall, lage, deck, glut });
const ARTEN = {
  funke: A("funke", 8, [1.6, 3.6], .5, [.32, .6], [.15, .03], 5, 2, 0, 0, .3, .8),
  stern: A("stern", 6, [2, 4], .7, [.5, .85], [.17, .06], 8, 1.2, 5, 0, 1, .4),
  rauch: A("rauch", 6, [.6, 1.5], .35, [.4, .7], [.14, .42], -.4, 3, .8, 0, .85, 0),
  blatt: A("blatt", 6, [1.4, 3], .8, [.6, 1], [.13, .1], 5, 2, 5, 3, 1, 0),
  tropfen: A("tropfen", 8, [1.8, 3.6], 1, [.35, .6], [.09, .05], 11, .5, .03, 2, .85, .15),
  konfetti: A("konfetti", 16, [3, 6.5], 1.1, [1, 1.7], [.16, .12], 6, 1.8, 6, 3, 1, .55),
  schlange: A("schlange", 5, [3, 6], 1.2, [1.1, 1.8], [.27, .2], 5, 1.8, 4, 3, 1, .55),
  strahl: A("strahl", 8, [3, 6], .3, [.22, .4], [.10, .02], 0, 2.5, .22, 2, .5, .45),
  herz: A("herz", 5, [.8, 1.8], 1.3, [.8, 1.3], [.08, .2], -.6, 1.6, .5, 0, 1, .15),
  flocke: A("flocke", 7, [1, 2.4], .8, [.7, 1.2], [.1, .06], 2.5, 1.8, 2, 0, .8, .3),
  blase: A("blase", 6, [.6, 1.4], 1, [.7, 1.3], [.07, .15], -1.4, 1.6, 0, 0, .5, .2),
  glitzer: A("glitzer", 5, [.3, 1.2], .6, [.3, .7], [.2, .02], 0, 2, 1.5, 0, .3, 1),
  schwung: A("schwung", 1, [0, 0], 0, [.26, .32], [.5, .95], 0, 1, 0, 0, .3, .6),
  krume: A("krume", 7, [1.4, 3.2], .9, [.45, .75], [.075, .04], 12, .8, 8, 0, 1, 0),
  schein: A("schein", 1, [0, 0], 0, [.3, .4], [.5, .9], 0, 1, 0, 0, .15, .5),
  ring: A("ring", 1, [0, 0], 0, [.42, .42], [.2, 1.6], 0, 1, 0, 1, .4, .6),
};
const BUNT = ["#ffc93c", "#ff6f8d", "#54cfc0", "#8f7bff", "#ff9548", "#fff6e2"], LEER = {};

export function funken(T, STIL, { handy = false } = {}) {
  const FEST = 24, N = handy ? 420 : 640, MAX = FEST + N, STR = 24, F32 = new Float32Array(MAX * STR);
  const bild = new Uint8Array(SP * ZE * K * K * 4); maleFormen(bild); maleZeichen(bild);
  const tex = new T.DataTexture(bild, SP * K, ZE * K, T.RGBAFormat); tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
  if (document.fonts && document.fonts.load) document.fonts.load("800 60px Figtree").then(() => { maleZeichen(bild); tex.needsUpdate = true; }).catch(() => {});
  const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const puffer = new T.InstancedInterleavedBuffer(F32, STR, 1).setUsage(T.DynamicDrawUsage); ["aOrt", "aFlug", "aArt", "aFarbe", "aSpiel", "aMehr"].forEach((n, i) => g.setAttribute(n, new T.InterleavedBufferAttribute(puffer, 4, i * 4)));
  g.instanceCount = 0; const BEREICH = { start: 0, count: 0 };
  const U = { uT: { value: 0 }, uZiel: { value: new T.Vector3() }, uBild: { value: tex }, uNacht: STIL.U.sNacht, sAusgabe: STIL.U.sAusgabe, uWeg: { value: -1 } };
  const mat = new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const netz = new T.Mesh(g, mat); netz.frustumCulled = false; netz.renderOrder = 6; netz.visible = false; netz.matrixAutoUpdate = false; netz.name = "funken";

  // ---------- Schreiben ----------
  let naechster = 0, hoch = 0, bisZeit = 0, menge = 1, neu0 = MAX, neu1 = 0, haltend = 0; const farben = new Map(), Z = (a, b) => a + Math.random() * (b - a);
  function rgb(h) { let c = farben.get(h); if (!c) { const n = parseInt(h.slice(1), 16); c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; farben.set(h, c); } return c; }
  function schreibe(i, x, y, z, vx, vy, vz, dauer, feld, g0, g1, dreh, c, glut, schwer, bremse, drall, lage, ox, oy, deck, sog) {
    const p = i * STR; F32[p] = x; F32[p + 1] = y; F32[p + 2] = z; F32[p + 3] = U.uT.value; F32[p + 4] = vx; F32[p + 5] = vy; F32[p + 6] = vz; F32[p + 7] = dauer;
    F32[p + 8] = feld; F32[p + 9] = g0; F32[p + 10] = g1; F32[p + 11] = dreh; F32[p + 12] = c[0]; F32[p + 13] = c[1]; F32[p + 14] = c[2]; F32[p + 15] = glut;
    F32[p + 16] = schwer; F32[p + 17] = bremse; F32[p + 18] = drall; F32[p + 19] = lage; F32[p + 20] = ox; F32[p + 21] = oy; F32[p + 22] = deck; F32[p + 23] = sog;
    if (i < neu0) neu0 = i; if (i >= neu1) neu1 = i + 1; if (i >= hoch) hoch = i + 1; if (dauer > 0) bisZeit = Math.max(bisZeit, U.uT.value + dauer); netz.visible = true;
  }
  const platz = () => { const i = FEST + naechster; naechster = (naechster + 1) % N; return i; };

  /* stoss(art, ort, { farbe: "#…" oder [..], zahl, tempo, kraft, hoch, dauer, gr, weite, schwer, deck, glut, lage,
       richtung: {x,y,z} (m/s dazu), mit: {x,y,z} (Fahrt der Figur), anteil: .85, an: true (hängt am Ziel, ort ist dann der Abstand), sog: 0..1 (fliegt zum Ziel) }) */
  function stoss(art, ort, o = LEER) {
    const a = ARTEN[art], fest = o.zahl !== undefined ? o.zahl : a.zahl, n = fest <= 2 ? fest : Math.max(2, Math.round(fest * menge)), k = o.kraft || 1, s = o.gross || 1, w = o.weite || 0, tp = o.tempo || a.tempo, da = o.dauer || a.dauer, gr = o.gr || a.gr, hh = o.hoch !== undefined ? o.hoch : a.hoch;
    const lage = (o.lage !== undefined ? o.lage : a.lage) + (o.an ? 4 : 0), r = o.richtung, m = o.mit, q = o.anteil !== undefined ? o.anteil : .85, start = Math.random() * 6.283;
    for (let i = 0; i < n; i++) {
      const u = start + (i + Math.random() * .7) / n * 6.283, cu = Math.cos(u), su = Math.sin(u), v = Z(tp[0], tp[1]) * k, c = rgb(Array.isArray(o.farbe) ? o.farbe[i % o.farbe.length] : o.farbe || "#ffffff"), x = Z(.8, 1.2) * s;
      let vx = cu * v, vy = Z(.35, 1) * v * hh, vz = su * v; if (r) { vx += r.x; vy += r.y; vz += r.z; } if (m) { vx += m.x * q; vy += m.y * q; vz += m.z * q; }
      schreibe(platz(), ort.x + cu * w, ort.y + (o.hoehe ? Math.random() * o.hoehe : 0), ort.z + su * w, vx, vy, vz, Z(da[0], da[1]), a.feld, gr[0] * x, gr[1] * x, n === 1 && !o.dreh ? o.winkel || 0 : u, c, o.glut !== undefined ? o.glut : a.glut, o.schwer !== undefined ? o.schwer : a.schwer, o.bremse !== undefined ? o.bremse : m ? .001 : a.bremse, a.drall * (a.lage === 2 ? 1 : Z(-1, 1)), lage, 0, 0, o.deck !== undefined ? o.deck : a.deck, o.sog || 0);
    }
  }
  // Dauerstrahl: jedes Bild aufrufen, rate = Teilchen je Sekunde; name trennt mehrere Quellen
  const konten = new Map();
  function spur(name, art, ort, dt, rate, o = LEER) { let r = (konten.get(name) || 0) + dt * rate * menge; while (r >= 1) { r--; einzeln(art, ort, o); } konten.set(name, r); }
  const EINZEL = {}; function einzeln(art, ort, o) { for (const k in EINZEL) EINZEL[k] = undefined; Object.assign(EINZEL, o); EINZEL.zahl = 1; EINZEL.dreh = true; stoss(art, ort, EINZEL); }
  // liegender Ring am Boden, mit stehend: true zur Kamera gedreht
  const RING = { zahl: 1 };
  function ring(ort, { farbe = "#ffffff", von = .2, bis = 1.6, dauer = .42, stehend = false, an = false, mit, anteil = 1, deck = .6, glut = .3 } = LEER) { Object.assign(RING, { farbe, gr: [von, bis], dauer: [dauer, dauer], lage: stehend ? 0 : 1, an, mit, anteil, deck, glut }); stoss("ring", ort, RING); }
  function konfetti(ort, { farbe = BUNT, zahl = 26, kraft = 1, weite = .3, mit, an, anteil } = LEER) { const o = { farbe, kraft, weite, mit, an, anteil }; stoss("konfetti", ort, { ...o, zahl: Math.round(zahl * .62) }); stoss("schlange", ort, { ...o, zahl: Math.round(zahl * .18) }); stoss("stern", ort, { ...o, zahl: Math.round(zahl * .2), dauer: [.7, 1.1] }); }
  // aufsteigende Zahl aus 0–9 + × ! . - ½ ; gross = halbe Höhe in m
  function zahl(text, ort, { farbe = "#ffd34d", gross = .34, dauer = .95, steigt = 1.3, an = false, mit } = LEER) {
    const s = String(text), n = s.length, c = rgb(farbe), l = an ? 4 : 0;
    for (let i = 0; i < n; i++) { const k = ZEICHEN.indexOf(s[i]); if (k < 0) continue; schreibe(platz(), ort.x, ort.y, ort.z, mit ? mit.x : 0, steigt * 2.2 + (mit ? mit.y : 0), mit ? mit.z : 0, dauer, 16 + k, gross * .7, gross, 0, c, .12, 0, mit ? .001 : 2.2, 0, l, (i - (n - 1) / 2) * 1.12, 0, 1, 0); }
  }
  // Dauerhafte Teile (Aura, kreisende Sterne): halte gibt eine Nummer, lass blendet sie aus. kreis: [Radius, Umläufe-Tempo, Phase]
  const fest = new Uint8Array(FEST);
  function halte(art, ort, { farbe = "#ffffff", gr, an = true, kreis, lage, deck, glut, drall = 0 } = LEER) {
    const i = fest.indexOf(0); if (i < 0) return -1; fest[i] = 1; haltend++; const a = ARTEN[art], q = gr || a.gr;
    schreibe(i, ort.x, ort.y, ort.z, kreis ? kreis[0] : 0, kreis ? kreis[1] : 0, kreis ? kreis[2] : 0, -1, a.feld, q[0], q[1], Math.random() * 6, rgb(farbe), glut !== undefined ? glut : a.glut, 0, .001, drall, (lage !== undefined ? lage : a.lage === 1 ? 1 : 0) + (an ? 4 : 0) + (kreis ? 8 : 0), 0, 0, deck !== undefined ? deck : a.deck, 0); return i;
  }
  function lass(i) { if (i < 0 || !fest[i]) return; fest[i] = 0; haltend--; const p = i * STR; F32[p + 3] = U.uT.value - .03; F32[p + 7] = .35; neu0 = Math.min(neu0, i); neu1 = Math.max(neu1, i + 1); bisZeit = Math.max(bisZeit, U.uT.value + .35); }
  function leeren() { F32.fill(0); fest.fill(0); haltend = 0; naechster = hoch = 0; U.uT.value = bisZeit = 0; neu0 = 0; neu1 = MAX; netz.visible = false; g.instanceCount = 0; konten.clear(); }

  // ---------- Spielgefühl ----------
  const ruhig = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  let schreck = 0, wUhr = 0, lupe = 1, lupeRest = 0; const stups = feder(150, 15), merke = new T.Quaternion(), dreh = new T.Quaternion(), winkel = new T.Euler(); let zoomAlt = 1, bewegt = false;
  const ruck = (k) => { schreck = Math.min(1, Math.max(schreck, k)); };                                 // Kamerastoß 0..1
  const zeitlupe = (faktor = .35, dauer = .25) => { if (!ruhig.matches) { lupe = faktor; lupeRest = dauer; } };   // bremst nur Teilchen und was tempo() fragt, nie das Spiel
  function schritt(dt) {
    if (lupeRest > 0) lupeRest -= dt; else lupe += (1 - lupe) * Math.min(1, dt * 9);
    schreck = Math.max(0, schreck - dt * 1.7); wUhr += dt; stups.schritt(dt);
    if (!netz.visible) { neu0 = MAX; neu1 = 0; return; }
    U.uT.value += dt * lupe;
    if (neu1 > neu0) { BEREICH.start = neu0 * STR; BEREICH.count = (neu1 - neu0) * STR; puffer.updateRanges.length = 0; puffer.updateRanges.push(BEREICH); puffer.needsUpdate = true; neu0 = MAX; neu1 = 0; }
    g.instanceCount = hoch;
    if (!haltend && U.uT.value > bisZeit) { netz.visible = false; naechster = hoch = 0; if (U.uT.value > 600) U.uT.value = bisZeit = 0; }
  }
  // Stoß und Zoom liegen nur für das Zeichnen auf der Kamera: vorBild(kamera), zeichnen, nachBild(kamera)
  function vorBild(k) {
    bewegt = !ruhig.matches && (schreck > .004 || Math.abs(stups.x) > .0004); if (!bewegt) return;
    const s = schreck * schreck, t = wUhr; merke.copy(k.quaternion); zoomAlt = k.zoom;
    winkel.set(.026 * s * (Math.sin(t * 37) + .5 * Math.sin(t * 61 + 1)), .022 * s * (Math.sin(t * 41 + 2) + .5 * Math.sin(t * 67)), .03 * s * Math.sin(t * 33 + 4)); k.quaternion.multiply(dreh.setFromEuler(winkel)); k.zoom = zoomAlt * (1 + stups.x); k.updateProjectionMatrix();
  }
  function nachBild(k) { if (!bewegt) return; k.quaternion.copy(merke); k.zoom = zoomAlt; k.updateProjectionMatrix(); k.updateMatrixWorld(); }
  return { netz, ARTEN, BUNT, stoss, spur, ring, konfetti, zahl, halte, lass, leeren, schritt, vorBild, nachBild, ruck, zeitlupe, feder, tempo: () => lupe, ruhig: () => ruhig.matches,
    stups(k) { stups.v += k; },                                             // kurzer Zoom, .3 ist deutlich
    ziel(x, y, z) { U.uZiel.value.set(x, y, z); },                          // Mitte der Figur in Weltmaßen, für an, sog und halte
    in(szene) { if (netz.parent !== szene) { leeren(); szene.add(netz); } }, // eigene Szene: hinein, beim Verlassen zurück
    ausgabe(a) { U.uWeg.value = a ?? -1; },                                 // 1: Farben direkt, 0: lineares Zwischenbild, ohne Wert: wie das Spiel
    guete(q) { menge = [1, .8, .55, .4][Math.min(3, q)]; } };
}
// Federung zum Stauchen und Strecken: f.v += 3 stößt an, f.x schwingt um 0. In festen kleinen Schritten, bleibt bei jeder Bildrate stabil
export function feder(steif = 220, daempf = 14) { return { x: 0, v: 0, schritt(dt) { for (let r = Math.min(dt, .1); r > 0; r -= .008) { const h = Math.min(r, .008); this.v += (-steif * this.x - daempf * this.v) * h; this.x += this.v * h; } return this.x; } }; }

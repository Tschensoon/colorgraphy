// „Fröbelinchen rennt“ (Kopie aus farbenwind/effekte.js) – Nachbearbeitung: günstiges Leuchten, Endabstufung, Farbwelle, Verblassen.
// Farben sind schon Ausgabewerte; hier wird nichts umgerechnet.
import { T, U, bus } from "./kern.js?v=1";

// Ohne Bloom wird direkt auf die Leinwand gezeichnet, dann glättet nur sie die Kanten.
export const BRAUCHT_AA = true;
const STUFEN = 4;
const V = `varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const KOPF = `varying vec2 uv0;uniform sampler2D tBild;uniform vec2 uPixel;\n`;
// Farbwelle: Ring um die Figur, der über das Bild läuft
const WELLE = `uniform vec3 uA1,uA2,uA3;uniform float uWelle,uSeite;uniform vec2 uMitte;
vec4 welle(vec2 uv){vec2 d=(uv-uMitte)*vec2(uSeite,1.);float r=length(d),k=r-uWelle*1.35;float b=smoothstep(-.42,-.02,k)*(1.-smoothstep(-.02,.05,k));
 float f=clamp((k+.36)/.36,0.,1.);vec3 c=mix(uA3,uA2,smoothstep(0.,.5,f));c=mix(c,uA1,smoothstep(.5,1.,f));return vec4(c,b*(1.-uWelle)*smoothstep(.0,.3,uWelle));}\n`;

function kannHalbfliess(renderer) {
  if (!renderer.capabilities.isWebGL2) return false;
  const gl = renderer.getContext();
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return false;
  // Manche Geräte melden die Erweiterung, können aber kein Ziel anlegen
  const t = gl.createTexture(), f = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, 4, 4, 0, gl.RGBA, gl.HALF_FLOAT, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null); gl.deleteFramebuffer(f); gl.deleteTexture(t);
  renderer.resetState();
  return ok;
}

export function baueEffekte(renderer, szene, kamera) {
  const ok = kannHalbfliess(renderer);
  let bloom = ok, leuchten = true, welle = 0, grau = 0, nebelgrau = 0, imNebel = false, B = 0, H = 0;
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), buehne = new T.Scene(), punkt = new T.Vector3();
  const dreieck = new T.BufferGeometry();
  dreieck.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); dreieck.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const blatt = new T.Mesh(dreieck); blatt.frustumCulled = false; buehne.add(blatt); buehne.matrixWorldAutoUpdate = false;
  const mat = (frag, extra = {}, opt = {}) => new T.ShaderMaterial({ uniforms: { tBild: { value: null }, uPixel: { value: new T.Vector2() }, ...extra }, vertexShader: V, fragmentShader: KOPF + frag, depthTest: false, depthWrite: false, ...opt });
  const wellenWerte = { uA1: U.uA1, uA2: U.uA2, uA3: U.uA3, uWelle: { value: 0 }, uSeite: { value: .46 }, uMitte: { value: new T.Vector2(.5, .4) } };

  // erste Verkleinerung mit Schwelle; Gewichtung gegen flimmernde Einzelpunkte
  const mHell = mat(`uniform float uNacht;float fr=0.;vec3 h(vec2 o){vec4 q=texture2D(tBild,uv0+o*uPixel);fr+=q.a*.25;vec3 c=min(q.rgb,vec3(2.));float l=mix(dot(c,vec3(.299,.587,.114)),max(c.r,max(c.g,c.b)),.45);
   float s=mix(1.06,.90,uNacht);float k=clamp(l-s+.12,0.,.24);k=k*k/.96;c*=max(k,l-s)/max(l,.01);return c/(1.+max(c.r,max(c.g,c.b)));}
   void main(){vec3 c=(h(vec2(-1.,-1.))+h(vec2(1.,-1.))+h(vec2(-1.,1.))+h(vec2(1.,1.)))*.25;gl_FragColor=vec4(c/max(1.-max(c.r,max(c.g,c.b)),.1),fr);}`, { uNacht: U.uNacht });   // Alpha: 0 nur Himmel, 1 verdeckt
  // Sonnenstrahlen: vom Bildpunkt zur Sonne zählen, wie viel freier Himmel dazwischen liegt
  const mStrahl = mat(`uniform vec3 uOrt;uniform float uSeite;void main(){vec2 d=(uOrt.xy-uv0)*.058;float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,a=1.,n=0.;vec2 u=uv0+d*g;
   for(int i=0;i<16;i++){float r=length((uOrt.xy-u)*vec2(uSeite,1.));s+=(1.-texture2D(tBild,u).a)*a*exp(-r*r*7.);n+=a;a*=.95;u+=d;}
   float r=length((uOrt.xy-uv0)*vec2(uSeite,1.));gl_FragColor=vec4(vec3(s/n*uOrt.z*smoothstep(1.15,.1,r)),1.);}`, { uOrt: { value: new T.Vector3() }, uSeite: wellenWerte.uSeite });
  const mRunter = mat(`void main(){vec3 c=texture2D(tBild,uv0).rgb*.5;c+=(texture2D(tBild,uv0+uPixel).rgb+texture2D(tBild,uv0-uPixel).rgb+texture2D(tBild,uv0+vec2(uPixel.x,-uPixel.y)).rgb+texture2D(tBild,uv0+vec2(-uPixel.x,uPixel.y)).rgb)*.125;gl_FragColor=vec4(c,1.);}`);
  const mHoch = mat(`uniform float uStaerke;void main(){vec3 c=vec3(0.);vec2 p=uPixel;
   c+=(texture2D(tBild,uv0+vec2(p.x,0.)).rgb+texture2D(tBild,uv0-vec2(p.x,0.)).rgb+texture2D(tBild,uv0+vec2(0.,p.y)).rgb+texture2D(tBild,uv0-vec2(0.,p.y)).rgb)*.166667;
   c+=(texture2D(tBild,uv0+p*.6).rgb+texture2D(tBild,uv0-p*.6).rgb+texture2D(tBild,uv0+vec2(p.x,-p.y)*.6).rgb+texture2D(tBild,uv0+vec2(-p.x,p.y)*.6).rgb)*.083333;
   gl_FragColor=vec4(c*uStaerke,1.);}`, { uStaerke: { value: .8 } }, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
  const mEnde = mat(WELLE + `uniform sampler2D tGlanz,tStrahl;uniform vec3 uSonne,uTonT,uTonL;uniform float uGrau,uNacht;uniform vec2 uFleck;
   void main(){vec4 w=welle(uv0);vec2 u=uv0;if(w.a>.001)u-=normalize(uv0-uMitte+1e-4)*w.a*.018;
   vec4 b0=texture2D(tBild,u);vec3 c=b0.rgb;c+=texture2D(tGlanz,u).rgb*mix(.50,.62,uNacht)*(1.-.65*min(c,1.));
   float str=texture2D(tStrahl,u).r;str*=smoothstep(.0,.13,str);c+=uSonne*str*(1.-.6*min(c,1.))*mix(.15,1.,min(b0.a,1.));
   // Überstrahltes läuft weich ins Weiße statt hart abzuschneiden
   float m=max(c.r,max(c.g,c.b));c+=max(m-1.,0.)*.35*(1.-min(c,1.));
   float l=dot(c,vec3(.299,.587,.114));c=mix(c,mix(vec3(.12,.13,.20),vec3(1.,.97,.92),clamp(l,0.,1.)),uGrau);
   c=mix(c,mix(c,w.rgb,.5)+w.rgb*.22,w.a);
   // Farbpinsel beim Weltwechsel: außerhalb des wachsenden Flecks blass, am Rand frische Farbe
   if(uFleck.y>.001){vec2 d=(uv0-uMitte)*vec2(uSeite,1.);float wi=atan(d.y,d.x),k=length(d)*(1.+.10*sin(wi*3.+1.)+.05*sin(wi*7.+uFleck.x*5.)+.025*sin(wi*17.))-uFleck.x;
    float g=dot(c,vec3(.299,.587,.114));vec3 blass=mix(vec3(.42,.42,.52),vec3(.98,.95,.90),smoothstep(.05,.9,g));c=mix(c,blass,smoothstep(-.02,.05,k)*uFleck.y*.76);
    float r=smoothstep(-.16,-.03,k)*smoothstep(.045,-.005,k)*uFleck.y*smoothstep(.10,.34,uFleck.x);vec3 f=mix(uA3,uA2,smoothstep(-.16,-.08,k));f=mix(f,uA1,smoothstep(-.08,.0,k));c=mix(c,f*(.55+.6*g),r*.75);}
   c=clamp(c,0.,1.);{float g=dot(c,vec3(.299,.587,.114));c=clamp(mix(vec3(g),c,mix(1.13,.94,uNacht)),0.,1.);
    // Filmkurve: satter Fuß, weiche Schulter; Tiefen ziehen zur Schattenfarbe, Lichter zur Sonne (uTonT, uTonL je Welt)
    c=pow(c,vec3(1.10));c=mix(c,c*c*(3.-2.*c),.34);c*=mix(vec3(1.),mix(mix(uTonT,uTonL,smoothstep(.05,.62,g))*2.,vec3(1.),.7*smoothstep(.68,.95,g)),mix(.3,1.,min(b0.a,1.)));c+=(uTonT-.44)*.10*(1.-g)*(1.-g);}   // Himmel (Alpha 0) bleibt klar
   {vec2 q=(uv0-vec2(.5,.50))*vec2(1.05,uv0.y>.5?.55:.98);float v=smoothstep(.32,.76,length(q));c*=mix(vec3(1.),uTonT*vec3(1.18,1.18,1.3),v*.40*mix(.35,1.,min(b0.a,1.)));c=clamp(c,0.,1.);}
   float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/200.,1.);}`,
    { ...wellenWerte, tGlanz: { value: null }, tStrahl: { value: null }, uSonne: U.uSonne, uTonT: U.uTonT, uTonL: U.uTonL, uGrau: { value: 0 }, uNacht: U.uNacht, uFleck: { value: new T.Vector2(0, 0) } });
  // ohne Bloom: die Welle als kurze Lage obenauf, nur solange sie läuft
  const mNur = mat(WELLE + `void main(){vec4 w=welle(uv0);gl_FragColor=vec4(w.rgb,w.a*.55);}`, wellenWerte, { transparent: true });

  const ziel = (b, h, extra) => new T.WebGLRenderTarget(b, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, colorSpace: T.LinearSRGBColorSpace, depthBuffer: false, ...extra });
  let bild = null, strahl = null; const kette = [], sonne = new T.Vector3(), blick = new T.Vector3();

  bus.hoere("rausch", (e) => { if (e.an) welle = .001; });
  let fleck = 0; bus.hoere("farbwelt", () => { fleck = .001; });   // 0..1, läuft in 2,2 s durch
  bus.hoere("graunebel", (e) => { imNebel = !!e.an; });
  bus.hoere("start", () => { imNebel = false; welle = fleck = 0; grau = nebelgrau = 0; });

  function freigeben() { if (bild) { bild.dispose(); strahl.dispose(); } bild = null; for (const k of kette) k.dispose(); kette.length = 0; }
  function anlegen() {
    if (!bloom) return freigeben();
    if (!B || (bild && bild.width === B && bild.height === H)) return;
    freigeben(); bild = ziel(B, H, { depthBuffer: true, samples: 2 });
    strahl = ziel(Math.max(2, B >> 2), Math.max(2, H >> 2));
    for (let i = 1; i <= STUFEN; i++) kette.push(ziel(Math.max(2, B >> i), Math.max(2, H >> i)));
  }
  function groesse(b, h, pr = 1) { B = Math.max(2, Math.floor(b * pr)); H = Math.max(2, Math.floor(h * pr)); wellenWerte.uSeite.value = B / H; anlegen(); }
  // Ohne Leuchten bleibt der Weg über das Zwischenbild: direkt auf die Leinwand bräuchte jedes Material ein zweites Shaderprogramm, das mitten im Lauf übersetzt würde
  function setBloom(an) { leuchten = !!an; if (!leuchten && kette[0]) { const z = renderer.getRenderTarget(); renderer.setRenderTarget(kette[0]); renderer.clear(); renderer.setRenderTarget(strahl); renderer.clear(); renderer.setRenderTarget(z); } }
  function lauf(m, quelle, nach) {
    blatt.material = m; if (quelle) { m.uniforms.tBild.value = quelle.texture; m.uniforms.uPixel.value.set(1 / quelle.width, 1 / quelle.height); }
    renderer.setRenderTarget(nach); renderer.render(buehne, ortho);
  }
  function zeichne(dt, sp) {
    if (sp.zustand !== "pause") {
      if (welle > 0) { welle += dt / .95; if (welle >= 1) welle = 0; }
      if (fleck > 0) { fleck += dt / 2.2; if (fleck >= 1) fleck = 0; }
      const soll = sp.zustand === "verblasst" ? .85 : sp.zustand === "ende" ? .45 : 0;
      grau += (soll - grau) * Math.min(1, dt * (soll > grau ? 2.2 : 5)); nebelgrau += ((imNebel && sp.zustand === "spiel" ? .42 : 0) - nebelgrau) * Math.min(1, dt * 5);
    }
    wellenWerte.uWelle.value = welle; { const t = Math.max(0, (fleck - .17) / .83); mEnde.uniforms.uFleck.value.set(t ** 1.5 * 1.5, fleck > 0 ? Math.min(1, fleck / .16) : 0); }
    if (welle > 0 || fleck > 0) { punkt.set(sp.pos.x, sp.pos.y + 1.3, sp.pos.z).project(kamera); wellenWerte.uMitte.value.set(punkt.x * .5 + .5, punkt.y * .5 + .5); }
    const a = renderer.autoClear;
    if (!bloom || !bild) {
      renderer.setRenderTarget(null); renderer.render(szene, kamera);
      if (welle > 0) { renderer.autoClear = false; lauf(mNur, null, null); renderer.autoClear = a; }
      return;
    }
    renderer.setRenderTarget(bild); renderer.render(szene, kamera);
    renderer.autoClear = false;
    if (leuchten) {
      lauf(mHell, bild, kette[0]);
      kamera.getWorldDirection(blick); const vorn = blick.dot(U.uSun.value); sonne.copy(kamera.position).addScaledVector(U.uSun.value, 100).project(kamera);
      mStrahl.uniforms.uOrt.value.set(sonne.x * .5 + .5, sonne.y * .5 + .5, vorn > .2 ? Math.min(1, (vorn - .2) * 3) * (.17 - .04 * U.uNacht.value) : 0); lauf(mStrahl, kette[0], strahl);
      for (let i = 1; i < STUFEN; i++) lauf(mRunter, kette[i - 1], kette[i]);
      for (let i = STUFEN - 1; i > 0; i--) lauf(mHoch, kette[i], kette[i - 1]);
    }
    mEnde.uniforms.tGlanz.value = kette[0].texture; mEnde.uniforms.tStrahl.value = strahl.texture; mEnde.uniforms.uGrau.value = Math.max(grau, nebelgrau);
    lauf(mEnde, bild, null);
    renderer.autoClear = a;
  }
  // Shader der Nachbearbeitung; die der Welt übersetzt vorwaermen() in lauf.js
  function vorwaermen() {
    for (const m of [mHell, mStrahl, mRunter, mHoch, mEnde, mNur]) { blatt.material = m; if (m !== mEnde && m !== mNur && kette[0]) renderer.setRenderTarget(kette[0]); else renderer.setRenderTarget(null); renderer.compile(buehne, ortho); }
    renderer.setRenderTarget(null);
  }
  return { zeichne, groesse, setBloom, vorwaermen, ok, bild: () => bild };
}

// Nachbearbeitung: Leuchten, Lichtstrahlen der tiefen Sonne, Farbabstimmung wie im Film, Farbwelle, Verblassen.
// Farben sind schon Ausgabewerte; hier wird nichts umgerechnet.
import { T, U, bus, VORAB } from "./kern.js";

// Immer über das Zwischenbild (dort werden die Kanten geglättet), auch ohne Leuchten: Die Leinwand selbst bleibt ohne Kantenglättung.
const STUFEN = 2, KLEIN = 2;      // das Leuchten beginnt bei einem Viertel der Auflösung
const V = `varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const KOPF = `varying vec2 uv0;uniform highp sampler2D tBild;uniform vec2 uPixel;\n`;
// Farbwelle: Ring um die Figur, der über das Bild läuft
const WELLE = `uniform vec3 uA1,uA2,uA3;uniform float uWelle,uSeite;uniform vec2 uMitte;
vec4 welle(vec2 uv){vec2 d=(uv-uMitte)*vec2(uSeite,1.);float r=length(d),k=r-uWelle*1.35;float b=smoothstep(-.42,-.02,k)*(1.-smoothstep(-.02,.05,k));
 float f=clamp((k+.36)/.36,0.,1.);vec3 c=mix(uA3,uA2,smoothstep(0.,.5,f));c=mix(c,uA1,smoothstep(.5,1.,f));return vec4(c,b*(1.-uWelle)*step(.0001,uWelle));}\n`;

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
  let bloom = ok, welle = 0, grau = 0, nebelgrau = 0, imNebel = false, B = 0, H = 0;
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), buehne = new T.Scene(), punkt = new T.Vector3();
  const dreieck = new T.BufferGeometry();
  dreieck.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); dreieck.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const blatt = new T.Mesh(dreieck); blatt.frustumCulled = false; buehne.add(blatt); buehne.matrixWorldAutoUpdate = false;
  const mat = (frag, extra = {}, opt = {}) => new T.ShaderMaterial({ uniforms: { tBild: { value: null }, uPixel: { value: new T.Vector2() }, ...extra }, vertexShader: V, fragmentShader: KOPF + frag, depthTest: false, depthWrite: false, ...opt });
  const wellenWerte = { uA1: U.uA1, uA2: U.uA2, uA3: U.uA3, uWelle: { value: 0 }, uSeite: { value: .46 }, uMitte: { value: new T.Vector2(.5, .4) } };

  // erste Verkleinerung mit Schwelle; Gewichtung gegen flimmernde Einzelpunkte
  const mHell = mat(`uniform float uNacht;vec3 h(vec2 o){vec3 c=min(texture2D(tBild,uv0+o*uPixel).rgb,vec3(2.));float l=mix(dot(c,vec3(.299,.587,.114)),max(c.r,max(c.g,c.b)),.45);
   float s=mix(1.12,.94,uNacht);float k=clamp(l-s+.06,0.,.12);k=k*k/.48;c*=max(k,l-s)/max(l,.01);return c/(1.+max(c.r,max(c.g,c.b)));}
   void main(){vec3 c=(h(vec2(-1.,-1.))+h(vec2(1.,-1.))+h(vec2(-1.,1.))+h(vec2(1.,1.)))*.25;gl_FragColor=vec4(c/max(1.-max(c.r,max(c.g,c.b)),.1),1.);}`, { uNacht: U.uNacht });
  const mRunter = mat(`void main(){vec3 c=texture2D(tBild,uv0).rgb*.5;c+=(texture2D(tBild,uv0+uPixel).rgb+texture2D(tBild,uv0-uPixel).rgb+texture2D(tBild,uv0+vec2(uPixel.x,-uPixel.y)).rgb+texture2D(tBild,uv0+vec2(-uPixel.x,uPixel.y)).rgb)*.125;gl_FragColor=vec4(c,1.);}`);
  const mHoch = mat(`uniform float uStaerke;void main(){vec3 c=vec3(0.);vec2 p=uPixel;
   c+=(texture2D(tBild,uv0+vec2(p.x,0.)).rgb+texture2D(tBild,uv0-vec2(p.x,0.)).rgb+texture2D(tBild,uv0+vec2(0.,p.y)).rgb+texture2D(tBild,uv0-vec2(0.,p.y)).rgb)*.166667;
   c+=(texture2D(tBild,uv0+p*.6).rgb+texture2D(tBild,uv0-p*.6).rgb+texture2D(tBild,uv0+vec2(p.x,-p.y)*.6).rgb+texture2D(tBild,uv0+vec2(-p.x,p.y)*.6).rgb)*.083333;
   gl_FragColor=vec4(c*uStaerke,1.);}`, { uStaerke: { value: .8 } }, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
  // Lichtstrahlen: vom freien Himmel (Alpha 0) sternförmig von der Sonne weg verwischt, bei einem Viertel der Auflösung
  const strahlWerte = { uOrt: { value: new T.Vector2(.5, 1) }, uFarbe: { value: new T.Vector3() } };
  const mStrahl = mat(`uniform vec2 uOrt;uniform vec3 uFarbe;void main(){vec2 d=(uOrt-uv0)*.058,p=uv0;float s=0.,g=1.;
   for(int i=0;i<15;i++){s+=(1.-texture2D(tBild,clamp(p,vec2(.002),vec2(.998))).a)*g;p+=d;g*=.94;}
   float e=length((uv0-uOrt)*vec2(.62,1.));gl_FragColor=vec4(uFarbe*s*.104*(1.-smoothstep(.12,.95,e)),1.);}`, strahlWerte);
  const mEnde = mat(WELLE + `uniform highp sampler2D tGlanz,tStrahl;uniform float uGrau,uNacht;
   void main(){vec4 w=welle(uv0);vec2 u=uv0;if(w.a>.001)u-=normalize(uv0-uMitte+1e-4)*w.a*.018;
   vec3 st=texture2D(tStrahl,u).rgb,c=texture2D(tBild,u).rgb;c+=st*(1.-min(c,1.)*.55)+texture2D(tGlanz,u).rgb*mix(.42,.62,uNacht);
   // Überstrahltes läuft weich ins Weiße statt hart abzuschneiden
   float m=max(c.r,max(c.g,c.b));c+=max(m-1.,0.)*.35*(1.-min(c,1.));
   // Filmabstimmung: tiefe blaue Schatten, warme Lichter, satte Mitten
   c=clamp(c,0.,1.);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.34);
   c+=vec3(-.012,.0,.045)*(1.-l)*(1.-l);c*=mix(vec3(1.),vec3(1.05,1.,.92),smoothstep(.45,1.,l)*(1.-.6*uNacht));
   l=dot(c,vec3(.299,.587,.114));c=mix(c,mix(vec3(.12,.13,.20),vec3(1.,.97,.92),clamp(l,0.,1.)),uGrau);
   c=mix(c,mix(c,w.rgb,.5)+w.rgb*.22,w.a);
   vec2 q=(uv0-vec2(.5,.62))*vec2(.92,.9);c=clamp(c,0.,1.)*(1.-  .36*smoothstep(.34,.84,length(q)));
   float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(n-.5)/200.,1.);}`,
    { ...wellenWerte, tGlanz: { value: null }, tStrahl: { value: null }, uGrau: { value: 0 }, uNacht: U.uNacht });
  const nichts = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); nichts.needsUpdate = true;
  const ziel = (b, h, extra) => new T.WebGLRenderTarget(b, h, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, colorSpace: T.LinearSRGBColorSpace, depthBuffer: false, ...extra });
  let bild = null, strahl = null; const kette = [];

  bus.hoere("rausch", (e) => { if (e.an) welle = .001; });
  bus.hoere("graunebel", (e) => { imNebel = !!e.an; });
  bus.hoere("start", () => { imNebel = false; welle = 0; grau = nebelgrau = 0; });

  function freigeben() { if (bild) { bild.dispose(); strahl.dispose(); } bild = strahl = null; for (const k of kette) k.dispose(); kette.length = 0; }
  function anlegen() {
    if (!B || (bild && bild.width === B && bild.height === H)) return;
    freigeben(); bild = ziel(B, H, { depthBuffer: true, samples: 2, type: ok ? T.HalfFloatType : T.UnsignedByteType }); strahl = ziel(Math.max(2, B >> 2), Math.max(2, H >> 2)); U.uHimmelA.value = 0;
    for (let i = 0; i < STUFEN; i++) kette.push(ziel(Math.max(2, B >> i + KLEIN), Math.max(2, H >> i + KLEIN)));
  }
  function groesse(b, h, pr = 1) { B = Math.max(2, Math.floor(b * pr)); H = Math.max(2, Math.floor(h * pr)); wellenWerte.uSeite.value = B / H; anlegen(); }
  function setBloom(an) { bloom = ok && !!an; }
  const gl = renderer.getContext(), FARBE = [gl.COLOR_ATTACHMENT0], ALLES = [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT];
  // frisch: der alte Inhalt wird ganz übermalt, die Grafikkarte braucht ihn nicht zu laden
  function lauf(m, quelle, nach, frisch = true) {
    blatt.material = m; if (quelle) { m.uniforms.tBild.value = quelle.texture; m.uniforms.uPixel.value.set(1 / quelle.width, 1 / quelle.height); }
    renderer.setRenderTarget(nach); if (nach && frisch) gl.invalidateFramebuffer(gl.FRAMEBUFFER, FARBE); renderer.render(buehne, ortho);
  }
  // Knochen und andere Datentexturen vor dem Zeichnen hochladen: mitten im Bild müsste die Grafik in Safari den Durchgang abbrechen und neu laden
  const knochen = [], ruhe = () => {};
  const sammle = (o) => { const k = o.isSkinnedMesh && o.skeleton; if (!k || k.update === ruhe) return; k.update(); if (!k.boneTexture) k.computeBoneTexture(); renderer.initTexture(k.boneTexture); knochen.push(k, Object.hasOwn(k, "update") ? k.update : null); k.update = ruhe; };
  function welt() {
    szene.updateMatrixWorld(); szene.traverseVisible(sammle); for (const t of VORAB) renderer.initTexture(t);
    // three.js kopiert beim Glätten auch die Tiefe, sobald depthBuffer gesetzt ist. Gebraucht wird sie nur beim Anlegen
    const p = renderer.properties.get(bild); bild.depthBuffer = p.__webglFramebuffer === undefined; szene.matrixWorldAutoUpdate = false;
    try { renderer.setRenderTarget(bild); renderer.render(szene, kamera); }
    finally { szene.matrixWorldAutoUpdate = true; for (let i = 0; i < knochen.length; i += 2) if (knochen[i + 1]) knochen[i].update = knochen[i + 1]; else delete knochen[i].update; knochen.length = 0; }
    if (p.__webglMultisampledFramebuffer) { renderer.state.bindFramebuffer(gl.FRAMEBUFFER, p.__webglMultisampledFramebuffer); gl.invalidateFramebuffer(gl.FRAMEBUFFER, ALLES); }
  }
  function zeichne(dt, sp) {
    if (sp.zustand !== "pause") {
      if (welle > 0) { welle += dt / .95; if (welle >= 1) welle = 0; }
      const soll = sp.zustand === "verblasst" ? .85 : sp.zustand === "ende" ? .45 : 0;
      grau += (soll - grau) * Math.min(1, dt * (soll > grau ? 2.2 : 5)); nebelgrau += ((imNebel && sp.zustand === "spiel" ? .42 : 0) - nebelgrau) * Math.min(1, dt * 5);
    }
    wellenWerte.uWelle.value = welle;
    if (welle > 0) { punkt.set(sp.pos.x, sp.pos.y + 1.3, sp.pos.z).project(kamera); wellenWerte.uMitte.value.set(punkt.x * .5 + .5, punkt.y * .5 + .5); }
    const a = renderer.autoClear;
    if (!bild) return; welt(); renderer.autoClear = false;
    if (bloom) {
      lauf(mHell, bild, kette[0]);
      for (let i = 1; i < STUFEN; i++) lauf(mRunter, kette[i - 1], kette[i]);
      for (let i = STUFEN - 1; i > 0; i--) lauf(mHoch, kette[i], kette[i - 1], false);
      punkt.copy(U.uSun.value).multiplyScalar(400).add(kamera.position).project(kamera); const nacht = U.uNacht.value, S = U.uSonne.value, kr = punkt.z < 1 ? .32 - .04 * nacht : 0;
      strahlWerte.uOrt.value.set(punkt.x * .5 + .5, punkt.y * .5 + .5); strahlWerte.uFarbe.value.set(S.r * kr * (1 - .5 * nacht), S.g * kr * (.84 - .2 * nacht), S.b * kr * (.62 + .3 * nacht)); lauf(mStrahl, bild, strahl);
    }
    mEnde.uniforms.tStrahl.value = bloom ? strahl.texture : nichts; mEnde.uniforms.tGlanz.value = bloom ? kette[0].texture : nichts; mEnde.uniforms.uGrau.value = Math.max(grau, nebelgrau);
    lauf(mEnde, bild, null);
    renderer.autoClear = a;
  }
  return { zeichne, groesse, setBloom, ok };
}

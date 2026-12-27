// Nachbearbeitung für „Fröbelinchen rennt“: weiches Leuchten (Bloom), Farbstimmung je Welt und Kantenglättung.
// Das Bild wird erst in eine Fläche mit hohem Helligkeitsumfang gezeichnet, helle Stellen werden herausgefiltert,
// in mehreren Stufen verkleinert und wieder vergrößert (weicher Schein) und zum Schluss mit dem Bild gemischt.
export function effekte(T, renderer, handy) {
  const typ = T.HalfFloatType;
  const bild = new T.WebGLRenderTarget(1, 1, { type: typ, samples: handy ? 2 : 4 });   // samples = Kantenglättung
  const STUFEN = handy ? 4 : 5, START = handy ? 2 : 1;   // am Handy beginnt der Schein bei Viertelauflösung
  const neuesZiel = () => new T.WebGLRenderTarget(1, 1, { type: typ, depthBuffer: false });
  const runter = Array.from({ length: STUFEN }, neuesZiel), hoch = Array.from({ length: STUFEN }, neuesZiel);

  const kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sz = new T.Scene();
  const dreieck = new T.BufferGeometry();
  dreieck.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  dreieck.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const flaeche = new T.Mesh(dreieck); flaeche.frustumCulled = false; sz.add(flaeche);
  const ecke = "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
  const shader = (fragmentShader, uniforms, extra = {}) => new T.ShaderMaterial({ vertexShader: ecke, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });

  // helle Stellen herausfiltern (weicher Übergang an der Schwelle), dabei halbieren und einzelne grelle Punkte zähmen
  const hell = shader(`uniform sampler2D tBild; uniform vec2 px; uniform float schwelle; varying vec2 vUv;
    vec3 h(vec2 o) {
      vec3 c = min(texture2D(tBild, vUv + px * o).rgb, vec3(4.)); float l = mix(dot(c, vec3(.3, .59, .11)), max(c.r, max(c.g, c.b)), .5);
      float k = clamp(l - schwelle + .15, 0., .3); k = k * k / 1.2; c *= max(k, l - schwelle) / max(l, 1e-3);
      return c / (1. + max(c.r, max(c.g, c.b)));
    }
    void main() {
      vec3 c = (h(vec2(-1., -1.)) + h(vec2(1., -1.)) + h(vec2(-1., 1.)) + h(vec2(1., 1.))) * .25;
      gl_FragColor = vec4(c / max(1. - max(c.r, max(c.g, c.b)), .15), 1.);
    }`, { tBild: { value: null }, px: { value: new T.Vector2() }, schwelle: { value: 1.4 } });
  const klein = shader(`uniform sampler2D tBild; uniform vec2 px; varying vec2 vUv;
    void main() {
      vec3 s = texture2D(tBild, vUv).rgb * 4.;
      s += texture2D(tBild, vUv - px).rgb + texture2D(tBild, vUv + px).rgb;
      s += texture2D(tBild, vUv + vec2(px.x, -px.y)).rgb + texture2D(tBild, vUv - vec2(px.x, -px.y)).rgb;
      gl_FragColor = vec4(s / 8., 1.);
    }`, { tBild: { value: null }, px: { value: new T.Vector2() } });
  const gross = shader(`uniform sampler2D tBild; uniform sampler2D tDazu; uniform vec2 px; varying vec2 vUv;
    void main() {
      vec3 s = texture2D(tBild, vUv + vec2(-px.x * 2., 0.)).rgb + texture2D(tBild, vUv + vec2(px.x * 2., 0.)).rgb
             + texture2D(tBild, vUv + vec2(0., -px.y * 2.)).rgb + texture2D(tBild, vUv + vec2(0., px.y * 2.)).rgb;
      s += (texture2D(tBild, vUv + px).rgb + texture2D(tBild, vUv - px).rgb
          + texture2D(tBild, vUv + vec2(px.x, -px.y)).rgb + texture2D(tBild, vUv - vec2(px.x, -px.y)).rgb) * 2.;
      gl_FragColor = vec4(s / 12. + texture2D(tDazu, vUv).rgb, 1.);
    }`, { tBild: { value: null }, tDazu: { value: null }, px: { value: new T.Vector2() } });
  // Zusammensetzen: Bild + Schein. Farbton, Sättigung und Tonkurve stecken in der gemeinsamen Tonkurve (stil-kern.js),
  // danach Farbstich je Szene (Tiefen zur Schattenfarbe sSchatten, Lichter zur Lichtfarbe sLicht), farbige ovale Abdunklung am Rand und ein feines Raster gegen Streifen im Himmel.
  const werte = T.Material.prototype.stilWerte;
  const schluss = shader(`uniform sampler2D tBild; uniform sampler2D tSchein; uniform float staerke; uniform float kontrast; uniform float vignette; uniform vec3 sSchatten, sLicht; varying vec2 vUv;
    void main() {
      vec3 b = texture2D(tBild, vUv).rgb; gl_FragColor = vec4(b + texture2D(tSchein, vUv).rgb * staerke * (1.25 - .6 * min(b, 1.)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 c = clamp(gl_FragColor.rgb, 0., 1.);
      c = mix(c, c * c * (3. - 2. * c), kontrast);
      const vec3 L = vec3(.299, .587, .114); float g = dot(c, L); vec3 tief = sSchatten / max(dot(sSchatten, L), .05), licht = sLicht / max(dot(sLicht, L), .05);
      c *= mix(vec3(1.), mix(tief, licht, smoothstep(.1, .7, g)), mix(.13, .12, g) * (1. - smoothstep(.82, 1., g)));
      vec2 q = (vUv - vec2(.5, .5)) * vec2(1.05, vUv.y > .5 ? .7 : .95);
      c *= mix(vec3(1.), mix(vec3(.62), tief * .62, .35), vignette * 2.4 * smoothstep(.34, .76, length(q)));
      gl_FragColor.rgb = c + (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 200.;
    }`, { tBild: { value: null }, tSchein: { value: null }, staerke: { value: .4 }, kontrast: { value: .1 }, vignette: { value: .16 }, sSchatten: werte.sSchatten, sLicht: werte.sLicht });

  const pass = (m, ziel) => { flaeche.material = m; renderer.setRenderTarget(ziel); renderer.render(sz, kam); };
  const v = new T.Vector2();
  function groesse() {
    renderer.getDrawingBufferSize(v);
    const w = Math.max(1, v.x), h = Math.max(1, v.y);
    bild.setSize(w, h);
    for (let i = 0; i < STUFEN; i++) {
      const f = 2 ** (i + START), b = Math.max(1, Math.round(w / f)), hh = Math.max(1, Math.round(h / f));
      runter[i].setSize(b, hh); hoch[i].setSize(b, hh);
    }
  }
  function zeichnen(szene, kamera) {
    renderer.setRenderTarget(bild); renderer.render(szene, kamera);
    hell.uniforms.tBild.value = bild.texture; hell.uniforms.px.value.set(1 / bild.width, 1 / bild.height);
    pass(hell, runter[0]);
    for (let i = 1; i < STUFEN; i++) {
      klein.uniforms.tBild.value = runter[i - 1].texture; klein.uniforms.px.value.set(.5 / runter[i - 1].width, .5 / runter[i - 1].height);
      pass(klein, runter[i]);
    }
    let quelle = runter[STUFEN - 1];
    for (let i = STUFEN - 2; i >= 0; i--) {
      gross.uniforms.tBild.value = quelle.texture; gross.uniforms.tDazu.value = runter[i].texture;
      gross.uniforms.px.value.set(.5 / quelle.width, .5 / quelle.height);
      pass(gross, hoch[i]); quelle = hoch[i];
    }
    schluss.uniforms.tBild.value = bild.texture; schluss.uniforms.tSchein.value = quelle.texture;
    pass(schluss, null);
  }
  // Stimmung weich überblenden (Farbe, Sättigung, Kontrast, Stärke des Scheins)
  const ziel = { farbe: new T.Color(1, 1, 1), saett: 1.1, kontrast: .1, staerke: .4 }, weiss = new T.Color(1, 1, 1);
  function stimmung(s) { ziel.farbe.set(s.farbe).lerp(weiss, .35); ziel.saett = s.saett; ziel.kontrast = .2 + Math.max(0, s.kontrast - 1) * 1.4; ziel.staerke = s.glanz * .45; }
  function schritt(dt, sofort) {
    const k = sofort ? 1 : Math.min(1, dt * .8), u = schluss.uniforms;
    werte.sTon.value.lerp(ziel.farbe, k); werte.sSatt.value += (ziel.saett - werte.sSatt.value) * k;
    u.kontrast.value += (ziel.kontrast - u.kontrast.value) * k; u.staerke.value += (ziel.staerke - u.staerke.value) * k;
  }
  // Shader der Nachbearbeitung übersetzen lassen: sonst hielte das erste Bild jedes Bonuslevels dafür an
  function vorwaermen() {
    const z = renderer.getRenderTarget();
    for (const [m, ziel] of [[hell, runter[0]], [klein, runter[0]], [gross, runter[0]], [schluss, null]]) { flaeche.material = m; renderer.setRenderTarget(ziel); renderer.compile(sz, kam); }
    renderer.setRenderTarget(z);
  }
  return { groesse, zeichnen, vorwaermen, stimmung, schritt, bild, schwelle: hell.uniforms.schwelle };
}

// Fahrtwindlinien am Bildrand: schmale Streifen, die nach außen ziehen; je schneller, desto länger und deutlicher
export function tempoLinien(T, handy) {
  const n = handy ? 18 : 34, c = document.createElement("canvas"); c.width = 128; c.height = 8;
  const g2 = c.getContext("2d"), v = g2.createLinearGradient(0, 0, 128, 0); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(.6, "rgba(255,250,238,.9)"); v.addColorStop(1, "rgba(255,255,255,0)");
  g2.fillStyle = v; g2.fillRect(0, 0, 128, 8);
  const bild = new T.CanvasTexture(c), mat = new T.MeshBasicMaterial({ map: bild, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false, opacity: 0 });
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, n); mesh.frustumCulled = false; mesh.renderOrder = 999;
  const gruppe = new T.Group(); gruppe.add(mesh); gruppe.visible = false;
  const L = Array.from({ length: n }, () => ({ a: Math.random() * 6.28, p: Math.random(), s: .7 + Math.random() * .7 }));
  const m = new T.Matrix4(), pos = new T.Vector3(), q = new T.Quaternion(), achse = new T.Vector3(0, 0, 1), sk = new T.Vector3();
  let stark = 0;
  function schritt(dt, kamera, ziel) {
    stark += (ziel - stark) * Math.min(1, dt * 3);
    gruppe.visible = stark > .03;
    if (!gruppe.visible) return;
    gruppe.position.copy(kamera.position); gruppe.quaternion.copy(kamera.quaternion);
    const hoehe = 5 * Math.tan(kamera.fov * Math.PI / 360), breite = hoehe * kamera.aspect;
    mat.opacity = .42 * stark;
    for (let i = 0; i < n; i++) {
      const l = L[i]; l.p += dt * (1.5 + stark * 2.6) * l.s;
      if (l.p > 1) { l.p = 0; l.a = Math.random() * 6.28; }
      const r = .74 + l.p * .55, x = Math.cos(l.a) * breite * r, y = Math.sin(l.a) * hoehe * r, lang = hoehe * (.22 + .5 * stark) * Math.sin(l.p * Math.PI);
      pos.set(x, y, -5); q.setFromAxisAngle(achse, Math.atan2(y, x)); sk.set(Math.max(.001, lang), hoehe * (.0035 + .0035 * l.s), 1);
      m.compose(pos, q, sk); mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { gruppe, schritt };
}

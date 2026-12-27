// Alles, was in der Luft ist: Wetter, Vögel, Partikel und der weiche Fleck unter den Figuren.
// Wetter und Vögel rechnet die Grafikkarte, je ein Zeichenaufruf. Für Optik nur Math.random, nie die gesäte Folge des Wettrennens.
export function luftwerk(T, H) {
  const { STIL, handy, weihnachten, leinwand } = H, Z = (a, b) => a + Math.random() * (b - a);
  const farben = (l) => Array.from({ length: 5 }, (_, i) => new T.Color(l[i % l.length]));

  // ---------- Wetter ----------
  // Jede Art: Anzahl, Größe (m), Kasten um die Kamera, Drift (m/s), Schaukeln, Farben. form: 0 Schnee, 1 Blatt, 2 Falter, 3 Glühpunkt, 4 Luftblase
  const ARTEN = {
    schnee: { form: 0, n: weihnachten ? (handy ? 620 : 1000) : (handy ? 420 : 640), gr: .21, kasten: [44, 17, 46], drift: [.35, -1.5, .1], wiegen: .5, farben: ["#ffffff", "#f4f0ff", "#ffffff", "#ffeef2", "#e8f0ff"] },
    blaetter: { form: 1, n: handy ? 230 : 340, gr: .36, kasten: [40, 14, 44], drift: [1.1, -1.15, .3], wiegen: .9, farben: ["#f28a2a", "#ffc24a", "#d8412f", "#f0643a", "#ffd878"] },
    falter: { form: 2, n: handy ? 26 : 40, gr: .42, kasten: [34, 2.6, 44], drift: [.3, 0, .2], wiegen: 1.5, farben: ["#ffd23f", "#ff7aa2", "#7cc8ff", "#ffffff", "#c8a2ff"] },
    funken: { form: 3, n: handy ? 110 : 170, gr: .2, kasten: [40, 8, 44], drift: [.15, .45, 0], wiegen: .8, farben: ["#ffd27a", "#ffb347", "#fff0b0", "#ff9a5a", "#ffd27a"] },
    blasen: { form: 4, n: handy ? 130 : 200, gr: .22, kasten: [40, 9, 44], drift: [0, .95, 0], wiegen: .5, farben: ["#ffffff", "#d8f6ff", "#bfeaff", "#e8fff8", "#ffffff"] },
  };
  const MAX = Math.max(...Object.values(ARTEN).map(a => a.n)), ort = new Float32Array(MAX * 3), saat = new Float32Array(MAX * 3);
  for (let i = 0; i < MAX * 3; i++) { ort[i] = Math.random(); saat[i] = Math.random(); }
  const wetterGeo = new T.BufferGeometry();
  wetterGeo.setAttribute("position", new T.BufferAttribute(ort, 3)); wetterGeo.setAttribute("saat", new T.BufferAttribute(saat, 3));
  const WU = { uForm: { value: 0 }, uKasten: { value: new T.Vector3(40, 14, 44) }, uMitte: { value: new T.Vector3() }, uWeg: { value: new T.Vector3() }, uWiegen: { value: .5 }, uGr: { value: .2 },
    uT: { value: 0 }, uStark: { value: 0 }, uHoch: { value: 800 }, uFarben: { value: farben(["#ffffff"]) } };
  const wetterMat = new T.ShaderMaterial({
    uniforms: { ...STIL.U, ...WU }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 saat; uniform float uForm, uWiegen, uGr, uT, uStark, uHoch; uniform vec3 uKasten, uMitte, uWeg; uniform vec3 uFarben[5];
      varying vec3 vF; varying float vA, vD, vS, vWeit;
      void main() {
        // Ort hängt an der Welt und läuft im Kasten um die Kamera um: beim Laufen zieht das Wetter vorbei
        vec3 p = position * uKasten + uWeg * (.65 + .7 * saat.x);
        p.xz += uWiegen * vec2(sin(uT * (1.1 + saat.y) + saat.z * 40.), cos(uT * (.9 + saat.x) + saat.y * 40.)) * (uForm > 1.5 && uForm < 2.5 ? 1. : .5);
        if (uForm > 1.5 && uForm < 2.5) p.y += .5 * sin(uT * (2. + 2. * saat.x) + saat.y * 30.);
        vec3 halb = uKasten * .5; p = mod(p - uMitte + halb, uKasten) - halb;
        vec3 rand = 1. - smoothstep(vec3(.72), vec3(1.), abs(p) / halb);
        vA = min(rand.x, rand.z) * (uForm > .5 && uForm < 2.5 ? 1. : rand.y); p += uMitte;
        vec4 mv = viewMatrix * vec4(p, 1.); vWeit = length(mv.xyz); vA *= smoothstep(1.4, 4., vWeit) * uStark;
        gl_Position = projectionMatrix * mv;
        float s = uGr * (.5 + saat.z * saat.z * 1.1); vS = saat.y; vF = uFarben[int(floor(saat.x * 4.999))];
        vD = uForm < 1.5 ? uT * (1.2 + saat.y * 2.) * (saat.z > .5 ? 1. : -1.) + saat.x * 6.3 : uT * (12. + 5. * saat.y) + saat.x * 6.3;
        gl_PointSize = clamp(s * projectionMatrix[1][1] * uHoch * .5 / max(-mv.z, .1), 1.5, max(90., uHoch * .071));
        if (vA < .004) gl_Position = vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: STIL.KOPF + `uniform float uForm, uT; varying vec3 vF; varying float vA, vD, vS, vWeit;
      void main() {
        vec2 p = (gl_PointCoord - .5) * 2.; p.y = -p.y; float r = length(p), a = 0., k = 1.; vec3 c = vF;
        if (uForm < .5) { a = smoothstep(1., .25, r) * .92; c *= mix(vec3(1.), sMitte * .6 + .55, .35); c += sLicht * .15 * max(p.x * .5 + p.y * .5, 0.); }
        else if (uForm < 1.5) {                                   // Blatt: dreht sich und kippt, Mittelrippe, warmes Durchlicht
          float s = sin(vD), n = cos(vD); p = mat2(n, s, -s, n) * p; p.y /= .35 + .65 * abs(cos(vD * 1.3 + vS * 6.));
          float b = .52 * (1. - p.x * p.x) * (1. - .35 * p.x); a = smoothstep(0., .12, b - abs(p.y)) * step(abs(p.x), 1.);
          c *= .82 + .3 * smoothstep(-.4, .5, p.y); c *= 1. - .22 * smoothstep(.09, .02, abs(p.y)); c += sLicht * vF * .25;
        } else if (uForm < 2.5) {                                 // Falter: zwei Flügelpaare, die auf- und zuklappen
          float auf = .25 + .75 * abs(sin(vD)); p.x /= auf; float x = abs(p.x);
          float o = length((vec2(x, p.y) - vec2(.46, .28)) / vec2(.44, .46)), u = length((vec2(x, p.y) - vec2(.36, -.36)) / vec2(.32, .34)), f = min(o, u);
          a = smoothstep(1., .86, f); c = mix(c * .62, c * 1.06, smoothstep(1., .55, f)); c = mix(c, vec3(1.), .55 * smoothstep(.36, .2, length((vec2(x, p.y) - vec2(.52, .34)) / vec2(.44, .46))));
          float leib = smoothstep(.10, .05, x) * smoothstep(.62, .5, abs(p.y)); c = mix(c, vec3(.13, .08, .14), leib); a = max(a, leib);
        } else if (uForm < 3.5) {                                 // Glühpunkt: heller Kern, weicher Hof, flackert
          float fl = .65 + .35 * sin(uT * (2. + vS * 3.) + vS * 40.); a = (smoothstep(.34, .1, r) + .4 * pow(max(1. - r, 0.), 2.)) * fl; c = c * 1.5 + .5 * smoothstep(.3, 0., r); k = .4;
        } else {                                                  // Luftblase: zarter Rand, Glanzpunkt
          float rand = smoothstep(.62, .9, r) * smoothstep(1., .92, r); a = rand * .75 + .10 * step(r, .95);
          float g = smoothstep(.26, .1, length(p - vec2(-.36, .4))) + .5 * smoothstep(.2, .08, length(p - vec2(.36, -.4))); a = min(a + g, 1.); c = mix(c, vec3(1.25), g);
        }
        a *= vA * (1. - smoothstep(20., 30., vWeit) * .75); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a * k);
      }` });
  const wetter = new T.Points(wetterGeo, wetterMat); wetter.frustumCulled = false; wetter.visible = false; wetter.renderOrder = 5;
  const groesse = new T.Vector2(); wetter.onBeforeRender = (r) => { const z = r.getRenderTarget(); WU.uHoch.value = z ? z.height : r.getDrawingBufferSize(groesse).y; };
  let soll = null, ist = null, voegelAn = false, letzte = 0;
  function wetterArt(typ) { voegelAn = typ === "voegel" || typ === "falter"; soll = ARTEN[typ] ? typ : null; if (!ist) setzen(); }
  function setzen() {
    ist = soll; if (!ist) return;
    const a = ARTEN[ist]; WU.uForm.value = a.form; WU.uKasten.value.fromArray(a.kasten); WU.uWiegen.value = a.wiegen; WU.uGr.value = a.gr; WU.uFarben.value = farben(a.farben);
    wetterGeo.setDrawRange(0, a.n); WU.uWeg.value.set(0, 0, 0);
  }
  // Der Fahrtwind (vx, vz der alten Fassung) ergibt sich hier von selbst, weil die Teilchen an der Welt hängen
  function wetterSchritt(dt, kamPos, t) {
    dt = Math.min(dt, .1); const u = WU.uStark, ziel = soll && soll === ist ? 1 : 0;
    u.value += Math.sign(ziel - u.value) * Math.min(Math.abs(ziel - u.value), dt * 1.4);
    if (soll !== ist && u.value <= 0) setzen();
    wetter.visible = !!ist && u.value > 0; if (!wetter.visible) return;
    const a = ARTEN[ist], w = WU.uWeg.value; WU.uT.value = t % 3600;
    w.x += a.drift[0] * dt; w.y += a.drift[1] * dt; w.z += a.drift[2] * dt;
    // Mitte des Kastens: ein Stück vor der Kamera, unten am Boden
    const h = a.kasten[1] * .5; WU.uMitte.value.set(kamPos.x, Math.max(ist === "falter" ? 1.7 : h - .3, kamPos.y - h * .6), kamPos.z);
  }

  // ---------- Vogelschwarm: ein Netz, Flügelschlag im Shader ----------
  const VOEGEL = 9, vo = [], vs = [];
  for (let i = 0; i < VOEGEL; i++) {
    const s = i - (VOEGEL - 1) / 2, x = -Math.abs(s) * 1.7 + Z(-.4, .4), y = Math.abs(s) * .25 + Z(-.4, .4), z = s * 1.5 + Z(-.3, .3), g = Z(.8, 1.15), ph = Z(0, 6.3);
    // je Flügel innen und außen ein Stück, in Flugrichtung +x; saat: Spannweite 0..1, Phase, Seite
    for (const sd of [-1, 1]) {
      const p = [[.34, 0, 0], [-.22, 0, 0], [.12, .55, 0], [-.2, .5, 0], [-.3, 1.15, 0]], tr = sd > 0 ? [0, 1, 2, 2, 1, 3, 2, 3, 4] : [0, 2, 1, 2, 3, 1, 2, 4, 3];
      for (const k of tr) { vo.push(x + p[k][0] * g, y, z + sd * p[k][1] * g); vs.push(p[k][1], ph, g); }
    }
  }
  const vogelGeo = new T.BufferGeometry(); vogelGeo.setAttribute("position", new T.Float32BufferAttribute(vo, 3)); vogelGeo.setAttribute("saat", new T.Float32BufferAttribute(vs, 3));
  const voegel = new T.Mesh(vogelGeo, new T.ShaderMaterial({ uniforms: STIL.U, side: T.DoubleSide,
    vertexShader: `attribute vec3 saat; uniform float sZeit; void main() { vec3 p = position; float schlag = sin(sZeit * 7. + saat.y) * smoothstep(-.7, .3, sin(sZeit * .6 + saat.y));
      p.y += saat.z * (saat.x * (.25 + .75 * schlag) - saat.x * saat.x * .35 * (1. + schlag)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: STIL.KOPF + `void main() { gl_FragColor = vec4(mix(sSchatten * .45, sMitte, .38), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  voegel.frustumCulled = false; voegel.visible = false; let vogelX = -60;
  function voegelSchritt(dt, kamPos, yaw, t) {
    voegel.visible = voegelAn; if (!voegelAn) return;
    vogelX += dt * 5; if (vogelX > 70) vogelX = -70;
    const s = Math.sin(yaw), c = Math.cos(yaw);
    voegel.position.set(kamPos.x - s * 62 + c * vogelX, 19 + Math.sin(t * .4) * 1.5, kamPos.z - c * 62 - s * vogelX); voegel.rotation.y = yaw;
  }

  // ---------- Partikel (Sprites, lauf.js bewegt sie und ändert Farbe und Deckkraft) ----------
  const verlauf = (g, x, y, r, stufen) => { const v = g.createRadialGradient(x, y, 0, x, y, r); for (const [a, f] of stufen) v.addColorStop(a, f); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const w = (a) => `rgba(255,255,255,${a})`;
  const scheinBild = leinwand(64, 64, (g) => verlauf(g, 32, 32, 32, [[0, w(1)], [.16, w(.85)], [.4, w(.3)], [.7, w(.07)], [1, w(0)]]), false);
  // Perle: runder, glänzender Farbtropfen. Der helle Glanzpunkt liegt im Alphawert über eins gerechnet, siehe Haken unten
  const perlenBild = leinwand(96, 96, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 96, 96);
    const v = g.createRadialGradient(48, 48, 0, 48, 48, 48); v.addColorStop(0, "rgb(255,0,0)"); v.addColorStop(.52, "rgb(255,0,0)"); v.addColorStop(.6, "rgb(60,0,0)"); v.addColorStop(1, "rgb(0,0,0)"); g.fillStyle = v; g.fillRect(0, 0, 96, 96);
    g.globalCompositeOperation = "lighter";
    const l = g.createRadialGradient(36, 34, 0, 36, 34, 13); l.addColorStop(0, "rgb(0,255,0)"); l.addColorStop(.45, "rgb(0,235,0)"); l.addColorStop(1, "rgb(0,0,0)"); g.fillStyle = l; g.fillRect(0, 0, 96, 96);
    const u = g.createLinearGradient(0, 24, 0, 72); u.addColorStop(0, "rgb(0,0,40)"); u.addColorStop(1, "rgb(0,0,255)"); g.fillStyle = u; g.fillRect(0, 0, 96, 96);
  }, false);
  const wolkenBild = leinwand(128, 128, (g) => {                 // Wölkchen aus mehreren Ballen, oben hell, unten farbig
    for (const [x, y, r, a] of [[44, 74, 34, .5], [84, 76, 32, .5], [64, 52, 38, .6], [62, 80, 40, .45], [90, 58, 24, .4], [40, 54, 24, .4]]) verlauf(g, x, y, r, [[0, w(a)], [.45, w(a * .7)], [1, w(0)]]);
    g.globalCompositeOperation = "source-atop"; const v = g.createLinearGradient(0, 20, 0, 116); v.addColorStop(0, "#ffffff"); v.addColorStop(1, "#cfc4e6"); g.fillStyle = v; g.fillRect(0, 0, 128, 128);
  }, false);
  const ringBild = leinwand(128, 128, (g) => {
    verlauf(g, 64, 64, 64, [[0, w(0)], [.5, w(0)], [.74, w(.22)], [.84, w(.95)], [.88, w(.95)], [.95, w(.2)], [1, w(0)]]);
  }, false);
  const LEUCHT = { transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
  // Leuchtende Sprites: decken nur zum Teil, dadurch bleiben sie vor hellem Himmel und Schnee sichtbar
  const leucht = (deck, kraft) => (sh) => { STIL.haken(sh); sh.fragmentShader = sh.fragmentShader.replace("#include <fog_fragment>", `#include <fog_fragment>\n gl_FragColor.rgb *= gl_FragColor.a * ${kraft.toFixed(2)}; gl_FragColor.a *= ${deck.toFixed(2)};`); };
  const sprite = (map, farbe, schluessel, haken, opt = LEUCHT) => { const m = new T.SpriteMaterial({ map, color: farbe, ...opt }); if (haken) { m.onBeforeCompile = haken; m.customProgramCacheKey = () => schluessel; } return new T.Sprite(m); };
  const hSchein = leucht(.35, 1.1), hRing = leucht(.6, 1.15);
  const hPerle = (sh) => {
    STIL.haken(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `vec4 pB = texture2D( map, vMapUv ); float pK = smoothstep( .3, .75, pB.r );
      diffuseColor.rgb = diffuseColor.rgb * mix( .72, 1.25, pB.b ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.5 ), pB.g * pK ); diffuseColor.a *= max( pK, pB.r * 1.4 );`)
      .replace("#include <fog_fragment>", "#include <fog_fragment>\n gl_FragColor.rgb *= gl_FragColor.a;");
  };
  const funke = (farbe) => sprite(scheinBild, farbe, "luft-schein", hSchein);
  const perle = (farbe = "#ffffff") => sprite(perlenBild, farbe, "luft-perle", hPerle);
  const blitz = () => sprite(ringBild, "#ffffff", "luft-ring", hRing, { ...LEUCHT, depthTest: false });   // sonst schneidet der Weg den Ring gerade ab
  const WOLKE = { transparent: true, depthWrite: false };
  const staub = () => { const s = sprite(wolkenBild, "#f3e6dc", "", null, WOLKE); s.material.rotation = Z(-.5, .5); return s; };
  const dampf = () => { const s = sprite(wolkenBild, "#ffffff", "", null, WOLKE); s.material.rotation = Z(-.5, .5); return s; };

  // ---------- Weicher Fleck unter einer Figur: violett statt schwarz ----------
  const fleckBild = leinwand(128, 128, (g) => verlauf(g, 64, 64, 64, [[0, w(.72)], [.3, w(.55)], [.62, w(.2)], [.85, w(.04)], [1, w(0)]]), false);
  const kontaktSchatten = (b, l) => {
    const k = new T.Mesh(new T.PlaneGeometry(b, l).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: fleckBild, color: "#241a48", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
    k.renderOrder = 1; return k;
  };
  return { wetter, voegel, wetterArt, wetterSchritt, voegelSchritt, funke, perle, blitz, staub, dampf, kontaktSchatten };
}

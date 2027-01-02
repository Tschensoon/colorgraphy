// Park für die Entenparade: Wiese mit Wegen, Teich mit Tiefe, Bach und Brücke, Trauerweide, Seerosen, die nach und nach aufblühen, Entenmama mit Strohhut.
// Dazu das Kükenmaterial (Füße, Flügel und Bürzel bewegen sich im Shader). Spielregeln stehen in lauf-enten.js.
import { sofort } from "./studio-modell.js?v=2";
import { sonderForm, insBau } from "./studio-baukasten.js?v=1";

export function park(K, gruppe, { TEICH, UFER, FEST }) {
  const { THREE: T, W, F, handy } = K, SO = W.sonder, { M, Bau, rzyl, kugel, matrix } = SO, MO = sofort(T, "ententeich"), fest = W.weihnachten, tx = TEICH.x, tz = TEICH.z, zeit = W.stil.U.sZeit;
  const L = (h) => { const c = new T.Color(h); return `vec3( ${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)} )`; }, bach = (x) => -9.5 + .35 * Math.sin(x * .55 + .6), BRUECKE = 1.9;
  const wegAn = (x, z) => { const r = Math.hypot(x - tx, z - tz), a = Math.abs(r - UFER - .3) - .6, w = z > tz + UFER ? Math.abs(x - Math.sin(z * .55) * .7) - .62 : 9, h = z < tz - UFER + .3 ? Math.abs(x - BRUECKE - Math.max(0, -11 - z) * .35) - .55 : 9; return Math.min(a, w, h); };
  // ---------- Wiese: Farbe, Halme, Weg mit Kieseln, alles im Shader ----------
  { const g = new T.PlaneGeometry(52, 52, 26, 26).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 6; p.setZ(i, z); p.setY(i, 1.5 * Math.max(0, Math.min(1, (-13 - z) / 12)) ** 1.5 + .9 * Math.max(0, Math.min(1, (Math.abs(x) - 9.5) / 8)) ** 1.4); } g.computeVertexNormals();
    const n = p.count, m = SO.klon(M.matt), alt = m.onBeforeCompile; g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute("art", new T.BufferAttribute(new Float32Array(n), 1)); g.deleteAttribute("uv");
    m.onBeforeCompile = function (sh) { alt.call(this, sh); sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", `{ vec2 p = vO.xz; vec4 a = texture2D( uRau, p * .045 ), b = texture2D( uRau, p * .23 ), c = texture2D( uRau, p * 1.1 ), h = texture2D( uRau, vec2( p.x * 3.4 + a.r * 2.0, p.y * .8 ) );
        float r = length( p - vec2( ${tx.toFixed(2)}, ${tz.toFixed(2)} ) ), w = abs( r - ${(UFER + .3).toFixed(2)} ) - .6; if ( p.y > ${(tz + UFER).toFixed(2)} ) w = min( w, abs( p.x - sin( p.y * .55 ) * .7 ) - .62 ); if ( p.y < ${(tz - UFER + .3).toFixed(2)} ) w = min( w, abs( p.x - ${BRUECKE.toFixed(2)} - max( 0.0, -11.0 - p.y ) * .35 ) - .55 );
        w += ( b.a - .5 ) * .34 + ( c.a - .5 ) * .2;
        vec3 wiese = mix( ${L("#58ae54")}, ${L("#9ad860")}, smoothstep( .3, .7, a.r * .6 + b.r * .4 ) ); wiese = mix( wiese, ${L("#cdec78")}, smoothstep( .52, .74, b.g ) * .45 ); wiese *= .86 + .3 * h.a; wiese = mix( wiese, wiese * vec3( .7, .86, .7 ), smoothstep( .56, .68, c.r ) * .35 );
        wiese *= mix( vec3( 1.0 ), vec3( .62, .7, .66 ), smoothstep( .42, .0, w ) );                                    // Grasnarbe wirft einen weichen Rand auf den Weg
        vec3 weg = mix( ${L("#dcb27a")}, ${L("#ffe3b0")}, smoothstep( .25, .75, b.a * .6 + a.g * .4 ) ); vec2 kz = p * 3.3, ki = floor( kz ), kf = fract( kz ) - .5; float kq = fract( sin( dot( ki, vec2( 12.9, 78.2 ) ) ) * 4375.5 ), ks = .13 + .16 * kq, kd = length( kf - vec2( kq - .5, fract( kq * 7.0 ) - .5 ) * .5 );
        if ( kq > .62 ) { weg = mix( weg, weg * vec3( .66, .58, .66 ), smoothstep( ks + .1, ks - .02, kd ) * .7 ); weg = mix( weg, mix( ${L("#f8ecd8")}, ${L("#c8a8a0")}, fract( kq * 13.0 ) ), smoothstep( ks, ks - .07, kd ) ); }
        weg *= mix( vec3( .62, .5, .56 ), vec3( 1.0 ), smoothstep( .02, -.24, w ) );
        diffuseColor.rgb = mix( weg, wiese, smoothstep( -.03, .05, w ) );
        float ufer = min( r - 2.45, abs( p.y + 9.5 - .35 * sin( p.x * .55 + .6 ) ) - .78 ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( ${L("#a87c5c")}, ${L("#e4c48c")}, smoothstep( .0, .3, ufer ) ), smoothstep( .36, .12, ufer + ( c.a - .5 ) * .25 ) ); diffuseColor.rgb *= .68 + .32 * smoothstep( -.05, .55, ufer ); }
      #include <roughnessmap_fragment>`); }; m.customProgramCacheKey = () => "sonder-park"; const bo = new T.Mesh(g, m); bo.receiveShadow = true; gruppe.add(bo); }

  // ---------- Wasser: Grund mit Parallaxe, Lichtnetze, Schaum am Ufer, Ringe von jedem Platscher ----------
  const BLATT = [[-1.62, .62, .4], [-1.12, 1.2, .3], [1.5, -.95, .42], [1.02, -1.5, .3], [1.72, .72, .34], [-1.35, -1.25, .38], [.2, 1.92, .3], [-.35, -1.95, .3]], ringe = Array.from({ length: 8 }, () => new T.Vector4(0, 0, -99, 0)); let rn = 0;
  { const po = [], ti = [], ix = [], N = 56; po.push(tx, 0, tz); ti.push(2.5); for (const r of [1.4, 2.1, 2.52]) for (let i = 0; i < N; i++) { const w = i / N * 6.2832; po.push(tx + Math.cos(w) * r, 0, tz + Math.sin(w) * r); ti.push(2.5 - r); }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; ix.push(0, 1 + j, 1 + i); for (let k = 0; k < 2; k++) { const a = 1 + k * N; ix.push(a + i, a + j, a + N + i, a + j, a + N + j, a + N + i); } }
    const b0 = po.length / 3, S = 40; for (let i = 0; i <= S; i++) { const x = -24 + i * 1.2, z = bach(x); for (const q of [-.86, 0, .86]) { po.push(x, 0, z + q); ti.push(.86 - Math.abs(q)); } if (i < S) for (let k = 0; k < 2; k++) { const a = b0 + i * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(po, 3)); g.setAttribute("tief", new T.Float32BufferAttribute(ti, 1)); g.setIndex(ix);
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { zeit, ringe: { value: ringe }, blatt: { value: BLATT.map(([x, z, r]) => new T.Vector3(tx + x, tz + z, r)) } }, vertexShader: "attribute float tief; varying float t; varying vec3 w; void main() { t = tief; vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }",
      fragmentShader: `varying float t; varying vec3 w; uniform float zeit; uniform vec4 ringe[8]; uniform vec3 blatt[8];
        float netz(vec2 p) { vec2 i = p; float c = 0.; for (int n = 1; n < 4; n++) { float f = zeit * .5 * (1. - 1.8 / float(n)); i = p + vec2(cos(f - i.x) + sin(f + i.y), sin(f - i.y) + cos(f + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + f) + 1.5), p.y / (cos(i.y + f) + 1.5)) * .35 + .001); } return c / 3.; }
        void main() { vec2 p = w.xz; vec3 V = normalize(cameraPosition - w); bool fluss = p.y < -8.; if (fluss) p.x -= zeit * .55;
          float well = 0.; vec2 kipp = vec2(0.); for (int i = 0; i < 8; i++) { float a = zeit - ringe[i].z; if (a > 2.6 || a < 0.) continue; vec2 q = w.xz - ringe[i].xy; float d = length(q), f = exp(-pow((d - a * 1.05) * 6., 2.)) * (1. - a / 2.6) * ringe[i].w; well += f; kipp += q / max(d, .01) * f; }
          vec2 wo = vec2(sin(p.x * 3.1 + zeit * 1.1 + sin(p.y * 2.3)), sin(p.y * 3.7 - zeit * .9 + sin(p.x * 1.9))) * .03 + kipp * .16; float tt = clamp(t / 1.5, 0., 1.), tiefe = tt * (2. - tt);
          vec2 g = p + wo - V.xz / V.y * (.15 + tiefe * .55); vec2 z = g * 2.6, zi = floor(z), zf = fract(z) - .5; float q = fract(sin(dot(zi, vec2(41.3, 289.1))) * 4375.), kd = length(zf - vec2(q - .5, fract(q * 9.) - .5) * .5), kr = .16 + .2 * fract(q * 5.);
          vec3 grund = mix(${L("#e6cc94")}, ${L("#c8b48c")}, .5 + .5 * sin(g.x * 2.1 + sin(g.y * 3.))); grund = mix(grund, mix(${L("#8c8ab0")}, ${L("#e8dcc8")}, fract(q * 3.)), smoothstep(kr, kr - .1, kd) * step(.35, q)); float li = netz(g * 2.2); grund *= .8 + .75 * smoothstep(.35, 1.3, li);
          vec3 f = mix(grund * vec3(.62, 1.02, .98), ${L("#22b4cc")}, .22 + .5 * tiefe); f = mix(f, ${L("#1478ba")}, smoothstep(.5, 1., tiefe) * .6); f += vec3(.55, .95, .9) * smoothstep(.5, 1.4, li) * .3;
          for (int i = 0; i < 8; i++) { float d = length(w.xz - V.xz / V.y * .18 - vec2(-.16, -.1) - blatt[i].xy); f *= 1. - .42 * smoothstep(blatt[i].z * 1.15, blatt[i].z * .6, d) * (fluss ? 0. : 1.); }
          float himmel = smoothstep(.1, 1.1, sin(p.x * .9 + wo.x * 9. + 1.) * sin(p.y * 1.3 + wo.y * 9. + zeit * .08) + .35); f = mix(f, vec3(.78, .93, 1.), himmel * (.1 + .4 * pow(1. - max(V.y, 0.), 2.)));
          f += vec3(1., .97, .86) * smoothstep(.9, 1., sin(p.x * 3.4 + zeit * .9 + sin(p.y * 2.6)) * sin(p.y * 4.6 - zeit * 1.1 + sin(p.x * 2.))) * .7; f += vec3(.9, 1., 1.) * well * .55;
          float rand = t + .045 * sin(atan(w.z - ${tz.toFixed(2)}, w.x) * 17. + zeit * 1.2) + .03 * sin(p.x * 11. + zeit * 1.6), s2 = .3 + .07 * sin(zeit * 1.1); f = mix(f, vec3(.93, 1., .98), smoothstep(.2, .1, rand) * .85 + smoothstep(.05, .0, abs(rand - s2)) * .3);
          gl_FragColor = vec4(f, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` })); m.position.y = .05; m.frustumCulled = false; gruppe.add(m); }
  const welle = (x, z, s = 1) => { ringe[rn = (rn + 1) % 8].set(x, z, zeit.value, s); };

  // ---------- Bepflanzung und Bauten, zu wenigen Netzen verschmolzen ----------
  const nah = new Bau(), fern = new Bau(), links = new Bau(), rechts = new Bau(), zw = new Bau(), dazu = (b, n, x, z, ry = 0, s = 1, y = 0, f) => insBau(T, b, MO[n], matrix(x, y, z, ry, s), f), klein = (b, n, ...r) => insBau(T, b, MO[n] && MO[n].userData.fern || MO[n], matrix(r[0], r[4] || 0, r[1], r[2] || 0, r[3] || 1));
  for (let i = 0; i < 12; i++) dazu(fern, "steine", tx, tz, i * Math.PI / 6);
  for (const [w, r, s] of [[3.75, 2.28, .95], [4.2, 2.4, .8], [5.35, 2.3, 1], [5.8, 2.42, .75]]) dazu(nah, "schilf", tx + Math.cos(w) * r, tz + Math.sin(w) * r, w * 3, s);
  dazu(nah, "bank", 3.3, 3.5, -.5); dazu(nah, "laterne", -3.2, 4.4, .4); dazu(nah, "schild", 1.45, 1.2, -.12);
  dazu(fern, "bruecke", BRUECKE, bach(BRUECKE), 0, 1.12); dazu(fern, "weide", -3.1, -11.7, .6, 1.25); dazu(fern, "picknick", -.3, -12.3, .35, 1.05); for (const [x, z, s] of [[-5.6, -9.95 + .7, .8], [4.8, -10.4, .85], [-1.4, -8.5, .6]]) dazu(fern, "schilf", x, z, x, s);
  for (const [x, z, s, r, n] of [[4.7, -12.8, 1.35, 0, "bluetenbaum"], [-7.6, -13, 1.4, 1, "baum"], [8.2, -12, 1.4, 2, "baum"], [1, -16.5, 1.5, 3, "baum"], [-3.6, -17.5, 1.6, 4, "bluetenbaum"], [6.6, -17, 1.6, 1, "baum"]]) klein(fern, n, x, z, r, s);
  for (let i = 0; i < 9; i++) if (Math.abs(-9.6 + i * 2.4 - 3.9) > 1) dazu(fern, "busch", -9.6 + i * 2.4, -14.8 + Math.sin(i * 2.7) * .5, i * 1.9, 1.25 + (i % 3) * .15);
  for (const s of [-1, 1]) { const b = s < 0 ? links : rechts; for (let i = 0; i < 9; i++) dazu(b, "busch", s * (8.1 + Math.sin(i * 3) * .25), -7.6 + i * 1.9, i * 2.1 + s, 1.1 + (i * 3 % 4) * .1); for (const [z, n, q] of [[-5.2, "bluetenbaum", 1.15], [.4, "baum", 1.2], [5.4, "bluetenbaum", 1.1]]) klein(b, n, s * 8.9, z + s * .7, z, q); for (const z of [-3.3, 2.3]) dazu(b, "beet", s * 7.25, z + s * .6, s, .95); }
  for (const [x, z, r] of [[-4.6, -7.9, .2], [4.9, -7.85, -.2], [-1.5, 6.9, .1], [4.4, 3.95, .3]]) dazu(nah, "beet", x, z, r, .85);
  // Wimpelkette vor dem Bach
  { const a = [-4.2, -8.25], b = [4.2, -8.25], y = (u) => 2.05 - .75 * Math.sin(u * Math.PI), z0 = -8.25; for (const [x, z] of [a, b]) { zw.add(new T.CylinderGeometry(.04, .055, 2.2, 7), "#ff8a8a", { x, y: 1.1, z, oben: "#fff2e0" }); zw.add(new T.SphereGeometry(.09, 8, 6), "#ffd24a", { x, y: 2.24, z, ao: 0 }); }
    const kp = []; for (let i = 0; i <= 14; i++) kp.push([a[0] + 8.4 * i / 14, y(i / 14), z0]); zw.add(SO.rohr(kp, .014, 26, 3), "#fff4e0", { ao: 0 });
    for (let i = 0; i < 17; i++) { const u = (i + .7) / 17.4, s = new T.Shape(); s.moveTo(-.17, 0); s.lineTo(.17, 0); s.lineTo(0, -.38); zw.add(new T.ShapeGeometry(s), ["#ff6b8a", "#ffc93c", "#7c8cf4", "#4fc0a4", "#ff9a4a"][i % 5], { x: a[0] + 8.4 * u, y: y(u), z: z0, rx: -.45, ao: 0 }); } }
  gruppe.add(nah.netz(M.matt), fern.netz(M.matt, false), zw.netz(M.zwei)); for (const b of [links, rechts]) gruppe.add(b.netz(M.matt, false));
  const frei = (x, z) => wegAn(x, z) < .12 || Math.hypot(x - tx, z - tz) < 2.9 || Math.abs(z - bach(x)) < 1.15 || FEST.some((f) => Math.hypot(x - f[0], z - f[1]) < .3);
  gruppe.add(SO.gras(handy ? 460 : 1200, [-7.2, 7.2, -9, 7.6], { unten: "#3f9a50", oben: "#cdec70", hoch: .2, halme: 7, frei })); gruppe.add(SO.blumen(handy ? 64 : 170, [-7, 7, -8.4, 7.2], undefined, { hoch: .16, gross: .07, frei }));
  if (fest) { const t = W.weihnachtsbaum(); t.position.set(-6.7, 0, -8.2); t.scale.setScalar(.8); gruppe.add(t); }

  // ---------- Seerosen: Blätter wippen, eine Blüte öffnet sich je fünf Küken ----------
  const v = new T.Vector3(), q = new T.Quaternion(), eu = new T.Euler(), sk = new T.Vector3(), m4 = new T.Matrix4(), BL = [0, 2, 4, 5, 1, 3], auf = BL.map(() => ({ s: 0, f: F.feder(120, 9) }));
  const blatt = MO.blatt && new T.InstancedMesh(sonderForm(T, MO.blatt), M.glanz, 8), bluete = MO.bluete && new T.InstancedMesh(sonderForm(T, MO.bluete), M.glanz, 6); for (const m of [blatt, bluete]) if (m) { m.frustumCulled = false; gruppe.add(m); }
  // ---------- Entenmama ----------
  const mama = new T.Group(), kopf = new T.Group(), fl = []; gruppe.add(mama); mama.add(kopf); kopf.position.set(0, .4, -.42);
  if (MO.mama) { const g = (n) => { const m = new T.Mesh(sonderForm(T, MO[n]), M.matt); m.castShadow = m.receiveShadow = true; return m; }; mama.add(g("mama")); kopf.add(g("mamakopf")); const s = sonderForm(T, MO.mamafluegel), sp = s.clone(); { const p = sp.attributes.position.clone(), n = sp.attributes.normal.clone(), ix = Array.from(s.index.array); for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); } for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } sp.setAttribute("position", p); sp.setAttribute("normal", n); sp.setIndex(ix); }
    for (const k of [1, -1]) { const f = new T.Mesh(k > 0 ? s : sp, M.matt); f.position.set(k * .36, .3, -.12); f.castShadow = true; mama.add(f); fl.push(f); } }
  const MZ = { flattern: 0, nick: 0, blick: 0, brunnen: 0, spritz: 0 };
  return {
    welle, frei, mama,
    neu() { auf.forEach((a) => { a.s = 0; a.f.x = a.f.v = 0; }); Object.assign(MZ, { flattern: 0, nick: 0, blick: 0, brunnen: 0 }); },
    nicken() { MZ.nick = 1; },
    // Festakt am Teich: Mama schlägt mit den Flügeln, Konfetti vom Ufer, Springbrunnen
    feier(n) { MZ.flattern = Math.min(2.6, .9 + n * .09); MZ.brunnen = Math.min(3.4, .7 + n * .14); F.stups(-.35); const k = Math.min(26, 8 + n);
      for (const s of [-1, 1]) F.konfetti({ x: tx + s * 2.7, y: .5, z: tz + .6 }, { zahl: k, kraft: .9 + Math.min(.6, n * .04) }); F.ring({ x: tx, y: .12, z: tz }, { farbe: "#fff2b0", von: .6, bis: 3.4, dauer: .8 }); welle(tx, tz, 1.6); },
    bild(dt, t, da, zu) {
      for (let i = 0; i < 8; i++) { const [x, z, r] = BLATT[i]; if (blatt) blatt.setMatrixAt(i, m4.compose(v.set(tx + x, .062 + Math.sin(t * 1.4 + i * 2) * .008, tz + z), q.setFromEuler(eu.set(Math.sin(t * 1.1 + i) * .03, i * 1.9 + Math.sin(t * .4 + i) * .12, Math.cos(t * 1.3 + i) * .03)), sk.set(r, r, r))); }
      if (blatt) blatt.instanceMatrix.needsUpdate = true;
      auf.forEach((a, i) => { const [x, z, r] = BLATT[BL[i]], ziel = da >= (i + 1) * 5 ? 1 : .34; if (ziel === 1 && a.s < 1) { a.s = 1; a.f.v = 6; F.stoss("glitzer", { x: tx + x, y: .3, z: tz + z }, { farbe: ["#ffd0e0", "#fff4b8"], zahl: 10 }); welle(tx + x, tz + z, .7); }
        a.k = (a.k || .34) + (ziel - (a.k || .34)) * Math.min(1, dt * 5); a.f.schritt(dt); const s = a.k * (1 + a.f.x) * (r > .35 ? .92 : .78); if (bluete) bluete.setMatrixAt(i, m4.compose(v.set(tx + x * .97, .08 + Math.sin(t * 1.4 + BL[i] * 2) * .008, tz + z * .97), q.setFromEuler(eu.set(0, i + a.k * 1.4, 0)), sk.set(s * (.55 + .45 * a.k), s * (1.7 - .7 * a.k), s * (.55 + .45 * a.k)))); });
      if (bluete) bluete.instanceMatrix.needsUpdate = true;
      const mw = t * .28, fr = Math.min(1, MZ.flattern * 3); mama.position.set(tx + Math.cos(mw) * 1.15, .06 + Math.sin(t * 1.7) * .02 + fr * (.06 + Math.abs(Math.sin(t * 9)) * .05), tz + Math.sin(mw) * 1.15); mama.rotation.set(fr * .22, -mw + Math.PI, Math.sin(t * 1.3) * .035 + Math.sin(t * 9) * .04 * fr);
      // Kopf: schaut zu dem, der kommt, nickt jedem Küken zu
      let w = Math.atan2(-(zu.x - mama.position.x), -(zu.z - mama.position.z)) - mama.rotation.y; w = Math.atan2(Math.sin(w), Math.cos(w)); w = Math.max(-1.35, Math.min(1.35, w)); MZ.blick += (w - MZ.blick) * Math.min(1, dt * 3.2); MZ.nick = Math.max(0, MZ.nick - dt * 3); MZ.flattern = Math.max(0, MZ.flattern - dt);
      kopf.rotation.set(Math.sin(MZ.nick * Math.PI) * -.32 + fr * .3 + Math.sin(t * 1.7) * .03, MZ.blick, Math.sin(t * .9) * .07 + fr * Math.sin(t * 9) * .1); kopf.position.y = .4 + Math.sin(MZ.nick * Math.PI) * .03 + fr * .06;
      fl.forEach((f, i) => { const s = i ? -1 : 1, a = fr * (.75 + Math.sin(t * 24) * .75) + (1 - fr) * (.04 + .03 * Math.sin(t * 1.7)); f.rotation.set(0, 0, s * a); });
      MZ.spritz -= dt; if (MZ.spritz < 0) { MZ.spritz = .8; welle(mama.position.x, mama.position.z, .32); }
      if (MZ.brunnen > 0) { MZ.brunnen -= dt; F.spur("brunnen", "tropfen", { x: tx, y: .15, z: tz }, dt, 46, { farbe: ["#ffffff", "#bff2ff", "#8fe0f4"], richtung: { x: 0, y: 3.4, z: 0 }, tempo: [.3, .9], gross: 1.1 }); }
    },
  };
}

// Kükennetz: gang = (Schrittphase, Laufstärke, Flügelschlag, Wackeln) je Küken
export function kuekenNetz(K, zahl) {
  const { THREE: T, W } = K, SO = W.sonder, geo = sonderForm(T, sofort(T, "ententeich").kueken); if (!geo) return null;
  const g = geo.clone(), gang = new T.InstancedBufferAttribute(new Float32Array(zahl * 4), 4); g.setAttribute("gang", gang); const m = SO.klon(SO.M.matt), alt = m.onBeforeCompile;
  m.onBeforeCompile = function (sh) { alt.call(this, sh); sh.vertexShader = "attribute float teil; attribute vec4 gang;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
    { float s = sin( gang.x ), c = cos( gang.x );
      if ( teil > .5 && teil < 2.5 ) { float v = teil < 1.5 ? 1.0 : -1.0; transformed.y += max( 0.0, s * v ) * .075 * gang.y; transformed.z += c * v * .075 * gang.y; }
      else if ( teil > 2.5 && teil < 4.5 ) { float l = clamp( ( .3 - transformed.y ) * 5.0, 0.0, 1.2 ); transformed.x += sign( transformed.x ) * l * gang.z * .17; transformed.y += l * gang.z * .15; }
      else { float h = smoothstep( .08, .3, transformed.z ); transformed.x += h * ( s * .06 * gang.y + sin( gang.w ) * .05 ); transformed.y += h * abs( c ) * .025 * gang.y; float k = smoothstep( .3, .48, transformed.y ); transformed.x -= k * s * .028 * gang.y; } }`); };
  m.customProgramCacheKey = () => "sonder-kueken"; const n = new T.InstancedMesh(g, m, zahl); n.receiveShadow = true; n.frustumCulled = false; n.userData.gang = gang; return n;
}

// Baukasten für die Sonderlevel im Farbenwind-Look: weiche Grundformen, die mit Vertexfarben zu wenigen Netzen verschmolzen
// werden, gemalte Aussicht (Himmel, Sonne, Wolken, Bergketten), Sonnenflecken, Gras und Blumen. Dazu das Licht je Sonderlevel.
let S = null;
export function sonder(T, STIL) {
  if (S) return S;
  const std = (o) => new T.MeshStandardMaterial(o);
  const M = {
    matt: std({ vertexColors: true, roughness: .92 }), glanz: std({ vertexColors: true, roughness: .38 }),
    zwei: std({ vertexColors: true, roughness: .92, side: T.DoubleSide }), licht: new T.MeshBasicMaterial({ vertexColors: true }),
    metall: std({ vertexColors: true, roughness: .25, metalness: .35 }),
  };

  for (const k of ["matt", "glanz", "zwei", "metall"]) M[k].envMapIntensity = k === "metall" ? .8 : k === "glanz" ? .4 : .25;   // Himmelsspiegelung nur zart, sonst bleichen helle Farben aus

  // ---------- Grundformen ----------
  // Kasten mit runden Kanten: Gitter, dessen Randstreifen auf Viertelkreise gelegt werden
  function rbox(b, h, t, r = .05, k = 2) {
    r = Math.min(r, b / 2 - 1e-4, h / 2 - 1e-4, t / 2 - 1e-4);
    const n = 2 * k + 1, g = new T.BoxGeometry(2, 2, 2, n, n, n), p = g.attributes.position, no = g.attributes.normal, v = new T.Vector3();
    const halb = [b / 2 - r, h / 2 - r, t / 2 - r];
    const eins = (u) => { const i = Math.round((u + 1) / 2 * n); return i <= k ? [-1, -Math.tan((1 - i / k) * Math.PI / 4)] : [1, Math.tan((i - k - 1) / k * Math.PI / 4)]; };
    for (let i = 0; i < p.count; i++) {
      const a = [p.getX(i), p.getY(i), p.getZ(i)].map(eins); v.set(a[0][1], a[1][1], a[2][1]).normalize();
      no.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, a[0][0] * halb[0] + v.x * r, a[1][0] * halb[1] + v.y * r, a[2][0] * halb[2] + v.z * r);
    }
    return g;
  }
  // Zylinder mit runden Kanten (r1 unten, r2 oben), Mitte im Ursprung
  function rzyl(r1, r2, h, rand = .02, seg = 16) {
    rand = Math.min(rand, h / 2, r1, r2); const l = [[0, -h / 2]];
    for (let i = 0; i <= 3; i++) { const w = i / 3 * Math.PI / 2; l.push([r1 - rand + Math.sin(w) * rand, -h / 2 + rand - Math.cos(w) * rand]); }
    for (let i = 0; i <= 3; i++) { const w = i / 3 * Math.PI / 2; l.push([r2 - rand + Math.cos(w) * rand, h / 2 - rand + Math.sin(w) * rand]); }
    l.push([0, h / 2]);
    return new T.LatheGeometry(l.map(([x, y]) => new T.Vector2(Math.max(0, x), y)), seg);
  }
  const kugel = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
  const kapsel = (r, l, s = 10) => new T.CapsuleGeometry(r, l, 4, s);
  // Buschige Kugel mit weichen Buckeln (Kronen, Büsche, Hecken)
  function busch(r, saat = 0, d = 3, staerke = .16) {
    const g = new T.SphereGeometry(r, d * 7, d * 5), p = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const f = 1 + staerke * (Math.abs(Math.sin(v.x * 4.1 + saat) * Math.sin(v.y * 4.7 + saat * 2.1) + Math.sin(v.z * 4.3 - saat * 1.3) * .7) - .5);
      p.setXYZ(i, v.x * r * f, v.y * r * f, v.z * r * f);
    }
    g.computeVertexNormals();
    // Naht schließen: erste und letzte Spalte bekommen dieselbe Normale
    const n = g.attributes.normal, w = d * 7 + 1;
    for (let y = 0; y <= d * 5; y++) { const a = y * w, b = a + w - 1, x = n.getX(a) + n.getX(b), yy = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, yy, z) || 1; n.setXYZ(a, x / l, yy / l, z / l); n.setXYZ(b, x / l, yy / l, z / l); }
    return g;
  }
  const bogenForm = (b, h, F = T.Shape) => { const s = new F(), r = b / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0); return s; };
  const bogen = (b, h) => new T.ShapeGeometry(bogenForm(b, h), 20);
  function bogenRahmen(b, h, dick, tief) {
    const s = bogenForm(b + dick * 2, h + dick * 2), l = bogenForm(b, h, T.Path); l.getPoints(); const loch = new T.Path(l.getPoints(16).map(q => new T.Vector2(q.x, q.y + dick))); s.holes.push(loch);
    return new T.ExtrudeGeometry(s, { depth: tief, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 16 }).translate(0, -dick, 0);
  }
  // Stoffbahn mit weichen Falten, hängt von y = 0 nach unten
  function vorhang(b, h, falten = 5, tief = .1, raffen = 0) {
    const g = new T.PlaneGeometry(1, 1, falten * 6, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + .5, t = .5 - p.getY(i), eng = 1 - raffen * Math.sin(Math.min(1, t / .62) * Math.PI / 2) + raffen * .55 * Math.max(0, t - .62) / .38;
      p.setXYZ(i, u * b * eng, -t * h, Math.sin(u * falten * Math.PI * 2 + t * 1.2) * tief * (.5 + .5 * t));
    }
    g.computeVertexNormals(); return g;
  }
  const rohr = (pkt, r, seg = 40, rund = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pkt.map(q => new T.Vector3(...q))), seg, r, rund, false);
  function sternForm(r, innen = .5, tief = .1) {
    const s = new T.Shape(), pk = []; for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r * innen : r; pk.push([Math.cos(w) * q, Math.sin(w) * q]); }
    pk.forEach((a, i) => { const b = pk[(i + 1) % 10], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) { const z = pk[9]; s.moveTo((a[0] + z[0]) / 2, (a[1] + z[1]) / 2); } s.quadraticCurveTo(a[0], a[1], m[0], m[1]); });
    return new T.ExtrudeGeometry(s, { depth: tief * .4, bevelEnabled: true, bevelThickness: tief * .3, bevelSize: r * .12, bevelSegments: 2, curveSegments: 3 }).translate(0, 0, -tief * .2);
  }

  // ---------- Bau: sammelt gefärbte Formen und verschmilzt sie zu einem Netz ----------
  const c1 = new T.Color(), c2 = new T.Color(), nm = new T.Matrix3(), eu = new T.Euler(), qu = new T.Quaternion(), ve = new T.Vector3(), sk = new T.Vector3(), nn = new T.Vector3();
  const VIOLETT = new T.Color("#5a4a9a");
  class Bau {
    constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.m = null; }
    // o: x y z, rx ry rz, s oder sx sy sz, oben (Farbe oben, Verlauf), ao (Verschattung unten), fn(farbe, ort, normale)
    add(g, farbe, o = {}) {
      const m = new T.Matrix4().compose(ve.set(o.x || 0, o.y || 0, o.z || 0), qu.setFromEuler(eu.set(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ")), sk.set(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1));
      if (o.in) m.premultiply(o.in);
      nm.getNormalMatrix(m);
      const p = g.attributes.position, n = g.attributes.normal, b = this.p.length / 3; let y0 = Infinity, y1 = -Infinity; const ort = [];
      for (let k = 0; k < p.count; k++) { ve.fromBufferAttribute(p, k).applyMatrix4(m); ort.push(ve.x, ve.y, ve.z); y0 = Math.min(y0, ve.y); y1 = Math.max(y1, ve.y); }
      const h = Math.max(1e-4, y1 - y0), ao = o.ao ?? .22; c1.set(farbe); c2.set(o.oben || farbe); const grund = c1.clone(), kopf = c2.clone(), f = new T.Color();
      for (let k = 0; k < p.count; k++) {
        nn.fromBufferAttribute(n, k).applyMatrix3(nm).normalize(); const x = ort[k * 3], y = ort[k * 3 + 1], z = ort[k * 3 + 2], t = (y - y0) / h;
        f.copy(grund).lerp(kopf, t * t * (3 - 2 * t));
        if (ao) { const d = ao * (1 - Math.min(1, t / .45)) + ao * .6 * Math.max(0, -nn.y); f.lerp(c1.copy(f).multiply(VIOLETT), Math.min(1, d)); }
        if (o.fn) o.fn(f, ve.set(x, y, z), nn);
        this.p.push(x, y, z); this.n.push(nn.x, nn.y, nn.z); this.c.push(f.r, f.g, f.b);
      }
      const drehen = m.determinant() < 0;
      const idx = g.index; if (idx) for (let k = 0; k < idx.count; k += 3) this.i.push(b + idx.getX(k), b + idx.getX(k + (drehen ? 2 : 1)), b + idx.getX(k + (drehen ? 1 : 2)));
      else for (let k = 0; k < p.count; k += 3) this.i.push(b + k, b + k + (drehen ? 2 : 1), b + k + (drehen ? 1 : 2));
      g.dispose(); return this;
    }
    geo() {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
      g.setIndex(this.i); g.userData.geteilt = true; return g;
    }
    netz(mat = M.matt, schatten = true) { const k = new T.Mesh(this.geo(), mat); k.castShadow = schatten; k.receiveShadow = mat !== M.licht; return k; }
  }
  const matrix = (x, y, z, ry = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s));

  // ---------- Gemalte Aussicht ----------
  const RAUSCH = (() => {
    const N = 128, d = new Uint8Array(N * N * 4); let s = 77; const z = () => (s = (s * 16807) % 2147483647) / 2147483647;
    [[4, 4], [6, 4], [9, 3], [16, 2]].forEach(([basis, okt], k) => {
      const w = new Float32Array(N * N); let amp = 1, summe = 0;
      for (let o = 0; o < okt; o++) {
        const g = basis << o, r = Float32Array.from({ length: g * g }, z); summe += amp;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const u = x / N * g, v = y / N * g, a = Math.floor(u), b = Math.floor(v), e = (t) => t * t * (3 - 2 * t), fx = e(u - a), fy = e(v - b), q = (i, j) => r[(j % g) * g + i % g];
          w[y * N + x] += amp * ((q(a, b) * (1 - fx) + q(a + 1, b) * fx) * (1 - fy) + (q(a, b + 1) * (1 - fx) + q(a + 1, b + 1) * fx) * fy);
        }
        amp *= .5;
      }
      for (let i = 0; i < N * N; i++) d[i * 4 + k] = Math.max(0, Math.min(255, w[i] / summe * 255));
    });
    const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  const f3 = (h) => ({ value: new T.Color(h) });
  // o: oben, mitte, horizont, sonne (Farben), ort [Winkel, Höhe] der Sonne, nah und fern (Bergfarben), heben (Horizont anheben), nacht, wolken
  function aussicht(geo, o) {
    const m = new T.Mesh(geo, new T.ShaderMaterial({
      side: T.DoubleSide, fog: false,
      uniforms: { rau: { value: RAUSCH }, zeit: STIL.U.sZeit, oben: f3(o.oben), mitte: f3(o.mitte), hor: f3(o.horizont), son: f3(o.sonne), nah: f3(o.nah), fern: f3(o.fern), ort: { value: new T.Vector2(...o.ort) }, heb: { value: o.heben || 0 }, nacht: { value: o.nacht || 0 }, gr: { value: o.gross || .058 }, wo: { value: o.wolken ?? 1 } },
      vertexShader: "varying vec3 w; void main() { vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }",
      fragmentShader: `varying vec3 w; uniform sampler2D rau; uniform vec3 oben, mitte, hor, son, nah, fern; uniform vec2 ort; uniform float zeit, heb, nacht, gr, wo;
        float zuf(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main() {
          vec3 d = normalize(w - cameraPosition); float a = atan(d.x, -d.z), e = asin(clamp(d.y, -1., 1.)) - heb, r = length(vec2(a, e) - ort), h = max(e, 0.);
          vec3 c = mix(hor, mitte, 1. - exp(-h * 6.)); c = mix(c, oben, 1. - exp(-h * h * 7.));
          if (nacht > 0.) { vec2 g = vec2(a, e) * 26., z = floor(g); float q = zuf(z); c += vec3(1., .95, .9) * nacht * smoothstep(.09 * fract(q * 37.) + .03, 0., length(fract(g) - .3 - .4 * vec2(zuf(z + 7.), zuf(z + 3.)))) * step(.55, q) * smoothstep(.08, .4, e) * (.7 + .3 * sin(zeit * (1. + q * 2.) + q * 60.)); }
          vec3 hell = mix(mix(son, vec3(1.), .4), hor, .25), dunkel = mix(hor, oben, .4);
          for (int i = 0; i < 2; i++) { float q = float(i);
            vec2 u = vec2(a * (1.5 - .5 * q) + zeit * .0012 * (1. + q) + q * .37, e * (1.9 - .5 * q) + q * .3);
            float g = texture2D(rau, vec2(a * (.62 - .2 * q) + q * .53 + zeit * .0009, .21 + q * .4)).r - .22 * exp(-r * r * 40.), ball = texture2D(rau, u).b, fein = texture2D(rau, u * 2.3).a;
            float hoch = .1 + .13 * q + (.24 + .1 * q) * smoothstep(.44, .8, g), fuss = .06 + .14 * q;
            float hh = (hoch - e) * 11. + ball * 1.5 + fein * .4 - 1.25, dw = smoothstep(0., .12, hh) * smoothstep(.42, .52, g) * smoothstep(fuss - .03, fuss + .05, e + .03 * ball);
            vec3 f = mix(dunkel, hell, clamp(ball * 1.1 + fein * .4 + (e - fuss) / (hoch - fuss + .04) * .6 - .75, 0., 1.)) + son * (.3 * exp(-r * r * 12.) + .25 * (1. - smoothstep(0., .4, hh)) * (.25 + exp(-r * 3.)));
            c = mix(c, f, dw * (.85 - .2 * q) * wo); }
          c += son * (.3 * exp(-r * r * 22.) + .1 * exp(-r * 3.));
          c = mix(c, mix(son, vec3(1.), .75) * 1.12, smoothstep(gr + .003, gr - .003, r));
          for (int i = 0; i < 4; i++) { float f = 1. - float(i) / 3., k = float(i);
            float b = .115 - .036 * k + (.05 - .006 * k) * sin(a * (3.1 + k * .6) + k * 2.7 + .6) + (.022 - .002 * k) * sin(a * (7.7 + k) + k * 5.1) + .006 * sin(a * 19. + k * 3.);
            b *= 1. - .35 * exp(-pow((a - ort.x) * 3.5, 2.));
            float v = b - e; vec3 q = mix(nah, fern, f); q += (texture2D(rau, vec2(a * 1.6 + k * .3, e * 5.)).r - .5) * .12 * (1. - f * .6);
            q = mix(q, mix(hor, fern, .35), smoothstep(.0, .17, v) * (.3 + .45 * f)); q += son * exp(-v * 130.) * (.22 + .5 * exp(-r * 2.6));
            c = mix(c, q, smoothstep(-.0014, .0014, v)); }
          c += (zuf(gl_FragCoord.xy) - .5) * .008;
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    return m;
  }
  const AUSSICHT = {
    abend: { oben: "#7b5aa6", mitte: "#f09a8c", horizont: "#ffd39a", sonne: "#ffcf8a", nah: "#6b4c9c", fern: "#e79a90", ort: [-.1, .19] },
    tag: { oben: "#2a7fd0", mitte: "#8cc0de", horizont: "#ffdfb4", sonne: "#ffedb8", nah: "#5aa880", fern: "#cbe2d4", ort: [.17, .26] },
    morgen: { oben: "#2a7fd0", mitte: "#94c6e0", horizont: "#ffdfb4", sonne: "#ffedb8", nah: "#62ae80", fern: "#cbe2d4", ort: [.12, .2] },
    winter: { oben: "#232a78", mitte: "#8a5cb0", horizont: "#ffa88c", sonne: "#ffc69a", nah: "#8f9ae6", fern: "#e6a8c4", ort: [.12, .2], nacht: .8 },
    schneetag: { oben: "#5a8fd6", mitte: "#b4d2f2", horizont: "#ffe6cf", sonne: "#ffe0b4", nah: "#a9b9ee", fern: "#e6dcea", ort: [.12, .2] },
    schneeabend: { oben: "#6f5cb0", mitte: "#ee9fa4", horizont: "#ffd6a8", sonne: "#ffd094", nah: "#a096e2", fern: "#eab4b8", ort: [-.1, .19] },
  };

  // Sonnenfleck eines Bogenfensters auf dem Boden (weiche Ränder, Sprossen) und Strahlen in der Luft: rein additiv, ohne Schatten
  const additiv = (frag, uni = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: { zeit: STIL.U.sZeit, ...uni },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 vUv; uniform float zeit; uniform vec3 farbe; uniform float staerke; void main() { ${frag}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  function lichtfleck(b, l, farbe = "#ffcf94", staerke = .34, schraeg = .25) {
    const g = new T.PlaneGeometry(b, l).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + (p.getZ(i) + l / 2) * schraeg);
    const m = new T.Mesh(g, additiv(`vec2 p = vec2(vUv.x * 2. - 1., 1. - vUv.y); float s = .03 + .16 * (1. - vUv.y);
      float q = p.y < .62 ? abs(p.x) : length(vec2(p.x, (p.y - .62) / .38)); float f = smoothstep(.96, .96 - s * 2., q) * smoothstep(0., .05, p.y);
      f *= 1. - .75 * smoothstep(.03 + s * .4, .0, abs(p.x)); f *= 1. - .75 * smoothstep(.02 + s * .3, 0., abs(p.y - .33)) ; f *= 1. - .75 * smoothstep(.02 + s * .3, 0., abs(p.y - .64));
      gl_FragColor = vec4(farbe * f * staerke * (.65 + .35 * vUv.y), 1.);`, { farbe: f3(farbe), staerke: { value: staerke } }));
    m.renderOrder = 2; return m;
  }
  // Lichtbahn von a (oben) nach b (unten), breite an beiden Enden
  function strahl(liste, farbe = "#ffd9a4", staerke = .16) {
    const pos = [], uv = [], idx = [];
    for (const [ax, ay, az, ab, bx, by, bz, bb] of liste) { const i = pos.length / 3; pos.push(ax - ab, ay, az, ax + ab, ay, az, bx - bb, by, bz, bx + bb, by, bz); uv.push(0, 1, 1, 1, 0, 0, 1, 0); idx.push(i, i + 2, i + 1, i + 1, i + 2, i + 3); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new T.Mesh(g, additiv("float s = sin(vUv.x * 3.1416); gl_FragColor = vec4(farbe * s * s * vUv.y * (.45 + .55 * vUv.y) * staerke * (.85 + .15 * sin(zeit * .5 + vUv.x * 4.)), 1.);", { farbe: f3(farbe), staerke: { value: staerke } }));
    m.renderOrder = 8; m.frustumCulled = false; return m;
  }
  // Schwebende Lichtpunkte (Staub im Sonnenlicht, Lichterglanz): Kasten b × h × t um (x, y, z)
  function schweben(n, b, h, t, farbe = "#ffe6b8", gross = .05, staerke = .7) {
    const p = [], s = []; for (let i = 0; i < n; i++) { p.push((Math.random() - .5) * b, Math.random() * h, (Math.random() - .5) * t); s.push(Math.random()); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("saat", new T.Float32BufferAttribute(s, 1));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { zeit: STIL.U.sZeit, farbe: f3(farbe), gross: { value: gross }, hoch: { value: h }, staerke: { value: staerke } },
      vertexShader: "attribute float saat; varying float a; uniform float zeit, gross, hoch; void main() { vec3 p = position; p.y = mod(p.y + zeit * (.03 + .05 * saat), hoch); p.x += sin(zeit * .4 + saat * 40.) * .2; a = (.35 + .65 * pow(.5 + .5 * sin(zeit * (.6 + saat) + saat * 60.), 2.)) * smoothstep(0., .4, p.y) * smoothstep(hoch, hoch - .6, p.y); vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = gross * (.5 + saat) * projectionMatrix[1][1] * 700. / -q.z; }",
      fragmentShader: `varying float a; uniform vec3 farbe; uniform float staerke; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(farbe * a * staerke * (smoothstep(1., 0., r) * .5 + smoothstep(.35, .1, r) * .6), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    m.renderOrder = 9; m.frustumCulled = false; return m;
  }

  // ---------- Gemalte Flächen ----------
  const leinwand = (w, h, malen, wdh) => { const c = document.createElement("canvas"); c.width = w; c.height = h; malen(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (wdh) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  // Breite Dielen, jede mit eigenem weichen Verlauf, keine Körnung
  const dielen = (farben, fuge) => leinwand(512, 512, (g, w, h) => {
    const n = 6, bh = w / n;
    for (let i = 0; i < n; i++) {
      const stoss = h * ((i * .37) % 1);
      for (const [y0, y1, k] of [[0, stoss, 0], [stoss, h, 1]]) {
        const f = farben[(i * 2 + (stoss && y0 === 0 ? 1 : 0)) % farben.length], v = g.createLinearGradient(i * bh, 0, (i + 1) * bh, 0); g.fillStyle = f; g.fillRect(i * bh, y0, bh, y1 - y0);
        v.addColorStop(0, "rgba(255,240,210,.22)"); v.addColorStop(.3, "rgba(255,240,210,0)"); v.addColorStop(1, "rgba(90,50,90,.14)"); g.fillStyle = v; g.fillRect(i * bh, y0, bh, y1 - y0);
      }
      g.fillStyle = fuge; g.fillRect(i * bh - 1.5, 0, 3, h); g.fillRect(i * bh, stoss - 1.5, bh, 3);
      g.strokeStyle = "rgba(110,60,60,.1)"; g.lineWidth = 3; g.lineCap = "round";
      for (let k = 0; k < 3; k++) { const x = (i + .25 + k * .25) * bh, y = h * ((i * .29 + k * .31) % .7); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 9, y + 70, x, y + 140); g.stroke(); }
    }
  }, true);
  function dielenBoden(b, t, farben = ["#e8a86c", "#e09a60", "#f0b67c", "#dc9560"], fuge = "rgba(120,60,70,.42)", kachel = 2.4) {
    const g = new T.PlaneGeometry(b, t).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * b / kachel, uv.getY(i) * t / kachel);
    const m = new T.Mesh(g, std({ map: dielen(farben, fuge), roughness: .62, envMapIntensity: .35 })); m.receiveShadow = true; return m;
  }
  // Wand mit Verlauf (unten dunkler, oben heller) in einem Netz
  function wand(bau, b, h, unten, oben, o = {}) {
    const g = new T.PlaneGeometry(b, h, 8, 12).translate(0, h / 2, 0);
    return bau.add(g, unten, { oben, ao: 0, ...o });
  }

  // ---------- Pflanzen ----------
  // Topfpflanze mit großen weichen Blättern, wird in einen Bau gesetzt
  function pflanze(bau, x, y, z, gr = 1, topf = "#f08a6a", blatt = "#3f9c6a", spitze = "#a8dc7a", saat = 1) {
    const mm = matrix(x, y, z, saat, gr);
    bau.add(rzyl(.105, .15, .26, .03, 14), topf, { in: mm, y: .13, oben: "#ffc09a" }).add(rzyl(.165, .165, .05, .02, 14), topf, { in: mm, y: .26, ao: 0, oben: "#ffc6a2" });
    const n = 9; for (let i = 0; i < n; i++) {
      const w = i * 2.4 + saat, nei = .25 + (i / n) * .75, l = .5 - i * .018, g = new T.SphereGeometry(1, 7, 8), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const t = (p.getY(k) + 1) / 2, br = Math.sin(Math.pow(t, .8) * Math.PI) * .5 + .04; p.setXYZ(k, p.getX(k) * br * .2, t * l, p.getZ(k) * .012 + Math.abs(p.getX(k)) * br * .05 - t * t * .1); }
      g.computeVertexNormals();
      bau.add(g, blatt, { in: mm, y: .26, ry: w, rx: -nei, oben: spitze, ao: .3 });
    }
  }
  // Runder Laubbaum: Stamm und Krone aus mehreren Buckelkugeln
  function baum(bau, x, z, gr = 1, unten = "#2f8a6a", oben = "#c4e67c", stamm = "#8a5a6a", saat = 1) {
    const mm = matrix(x, 0, z, saat * 2.1, gr);
    bau.add(rzyl(.2, .11, 1.7, .05, 9), stamm, { in: mm, y: .8, oben: "#c48a74" });
    for (const [a, b, c, r] of [[0, 2.35, 0, .95], [-.62, 1.95, .1, .66], [.64, 2.05, -.05, .7], [.12, 3.05, .02, .66], [-.1, 1.9, .5, .6]]) bau.add(busch(r, saat + a * 3 + b, 2.6 | 0, .2), unten, { in: mm, x: a, y: b, z: c, sy: .92, oben, ao: .4 });
  }
  // Gras: Büschel aus gebogenen Halmen, wiegt im Wind. Rechteck x0..x1, z0..z1; frei(x, z) = true lässt Stellen aus
  function gras(anzahl, [x0, x1, z0, z1], { unten = "#2f8a52", oben = "#b9e06a", hoch = .3, frei, halme = 9 } = {}) {
    const pos = [], idx = [], ha = [], z = Math.random;
    for (let h = 0; h < halme; h++) {
      const w = h * 2.4, r = .16 * Math.sqrt((h + .4) / halme), b = pos.length / 3, lang = .55 + z() * .5, br = .011 + z() * .009, dx = Math.cos(w), dz = Math.sin(w), q = w + 1.2 + z(), bx = Math.cos(q), bz = Math.sin(q);
      for (const [t, s] of [[0, 1], [.5, .8]]) for (const u of [-1, 1]) { pos.push(dx * r + bx * br * s * u + dx * t * t * .12, t * lang, dz * r + bz * br * s * u + dz * t * t * .12); ha.push(t); }
      pos.push(dx * (r + .13), lang, dz * (r + .13)); ha.push(1); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4);
    }
    const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("ha", new T.Float32BufferAttribute(ha, 1)); g.setIndex(idx);
    const ort = []; let n = 0, i = 0; while (n < anzahl && i < anzahl * 4) { const x = x0 + (x1 - x0) * ((i * .7548776662) % 1), t = z0 + (z1 - z0) * ((i * .569840291) % 1); i++; if (frei && frei(x, t)) continue; ort.push(x, t, z()); n++; }
    g.setAttribute("ort", new T.InstancedBufferAttribute(new Float32Array(ort), 3)); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { rau: { value: RAUSCH }, zeit: STIL.U.sZeit, unten: f3(unten), oben: f3(oben), son: STIL.U.sLicht, hoch: { value: hoch } },
      vertexShader: `attribute vec3 ort; attribute float ha; varying vec3 f; uniform sampler2D rau; uniform float zeit, hoch; uniform vec3 unten, oben, son;
        void main() { float w = ort.z * 6.283, c = cos(w), s = sin(w); vec3 p = position; p.xz = mat2(c, s, -s, c) * p.xz; vec4 r = textureLod(rau, ort.xy * .06, 0.);
          float g = hoch * (.65 + .7 * r.r) * (.8 + .4 * ort.z), bo = textureLod(rau, ort.xy * .05 - zeit * vec2(.03, .012), 0.).g; p.y *= g; p.x += ha * ha * g * (.25 + (bo - .4) * 1.5 + .08 * sin(zeit * 2.4 + ort.z * 30.)); p.xz += ort.xy;
          vec4 q = modelMatrix * vec4(p, 1.); float weit = length(q.xyz - cameraPosition);
          f = mix(unten, oben, min(1., ha * (.45 + .7 * r.b) + (r.g - .5) * .5)); f += son * ha * ha * (.05 + .3 * smoothstep(.5, .75, bo)); f = mix(f, oben * 1.02, smoothstep(6., 26., weit) * .35);
          gl_Position = projectionMatrix * viewMatrix * q; }`,
      fragmentShader: `varying vec3 f; void main() { gl_FragColor = vec4(f, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    m.frustumCulled = false; return m;
  }
  // Blumen mit fünf runden Blütenblättern, je Büschel verschieden gefärbt
  function blumen(anzahl, [x0, x1, z0, z1], farben = ["#ffffff", "#ffd34a", "#ff7a9c", "#7a6cf0", "#ff9a4a"], { hoch = .3, gross = .075, frei } = {}) {
    const bau = new Bau();
    for (let i = 0; i < 5; i++) { const w = i / 5 * Math.PI * 2; bau.add(new T.SphereGeometry(1, 5, 3), "#ffffff", { x: Math.cos(w) * .62, z: Math.sin(w) * .62, y: .06, sx: .46, sy: .12, sz: .46, ao: 0 }); }
    const geo = bau.geo(), n = geo.attributes.position.count, mitte = new Bau().add(new T.SphereGeometry(.3, 6, 3), "#ffc93a", { y: .14, sy: .6, ao: 0 });
    const alle = new Bau(); alle.p.push(...geo.attributes.position.array, ...mitte.p); alle.n.push(...geo.attributes.normal.array, ...mitte.n); alle.c.push(...geo.attributes.color.array, ...mitte.c); alle.i.push(...geo.index.array, ...mitte.i.map(k => k + n));
    const g = alle.geo(), m = new T.InstancedMesh(g, M.blume ||= (() => {   // nur die weißen Blätter nehmen die Instanzfarbe an
      const b = std({ vertexColors: true, roughness: .9 }); b.onBeforeCompile = (sh) => { STIL.haken(sh); sh.vertexShader = sh.vertexShader.replace("#include <color_vertex>", "vColor = color; if (color.b > .5) vColor.rgb *= instanceColor.rgb;"); }; b.customProgramCacheKey = () => "sonder-blume"; return b; })(), anzahl);
    const ma = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), z = Math.random, c = new T.Color(); let k = 0, v = 0;
    while (k < anzahl && v++ < anzahl * 6) {
      const gx = x0 + (x1 - x0) * z(), gz = z0 + (z1 - z0) * z(), fa = farben[Math.floor(z() * farben.length)];
      for (let j = 0; j < 4 && k < anzahl; j++) { const x = gx + (z() - .5) * .9, t = gz + (z() - .5) * .9; if (frei && frei(x, t)) continue; const s = gross * (.75 + z() * .6);
        m.setMatrixAt(k, ma.compose(new T.Vector3(x, hoch * (.7 + z() * .5), t), q.setFromEuler(e.set(.55 + z() * .5, z() * 6, (z() - .5) * .5, "YXZ")), new T.Vector3(s, s, s))); m.setColorAt(k++, c.set(fa)); }
    }
    m.count = k; m.frustumCulled = false; return m;
  }
  // Lichterkette: kleine Kugeln mit Halo in einem Aufruf. punkte: [x, y, z], Farben reihum
  function lichter(punkte, farben = ["#ffd27a", "#ff8f8a", "#8fd8ff", "#b8f08a", "#fff2d0"], gross = .055) {
    const p = [], c = [], s = [], f = new T.Color(); punkte.forEach((q, i) => { p.push(...q); f.set(farben[i % farben.length]); c.push(f.r, f.g, f.b); s.push(i * .37 % 1); });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("farbe", new T.Float32BufferAttribute(c, 3)); g.setAttribute("saat", new T.Float32BufferAttribute(s, 1));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { zeit: STIL.U.sZeit, gross: { value: gross } },
      vertexShader: "attribute float saat; attribute vec3 farbe; varying vec3 f; uniform float zeit, gross; void main() { f = farbe * (.72 + .28 * sin(zeit * 1.7 + saat * 40.)); vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = gross * 6. * projectionMatrix[1][1] * 740. / -q.z; }",
      fragmentShader: `varying vec3 f; void main() { float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(f * (smoothstep(1., 0., r) * .3 * smoothstep(1., .2, r) + smoothstep(.34, .24, r)) + vec3(.55) * smoothstep(.2, .05, r), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
    m.renderOrder = 7; m.frustumCulled = false; return m;
  }

  // eine Lage Folie oder Geschenkpapier: weich gewölbtes Band mit sanften Falten, Radius 1 (lauf.js skaliert es auf die Figur)
  function folienLage(h) {
    const g = new T.CylinderGeometry(1, 1, h * 1.12, 48, 6, true), p = g.attributes.position, s = Math.random() * 6;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), t = p.getY(i) / h * 1.8, w = Math.atan2(z, x), r = 1.05 - .07 * t * t + .014 * Math.sin(w * 7 + s + t * 1.5) + .01 * Math.sin(w * 11 - s); p.setXYZ(i, x * r, p.getY(i), z * r); }
    g.computeVertexNormals(); return g;
  }

  // ---------- Licht je Sonderlevel ----------
  // seite: Richtung zur Sonne für Licht und Schatten. welt: Richtung zur gemalten Sonne (Lichtkanten). Beim Verlassen wird alles zurückgesetzt.
  const LICHT = {
    halle: { seite: [-.5, .8, .62], welt: [-.1, .35, -1], sonne: ["#ffd8a4", 1.5], himmel: ["#d0bcf4", "#c07a78", .8], fuell: .45, laterne: ["#ffb87a", 0, 0, 3, 0], schatten: 7, mitte: [0, 0],
      U: { sLicht: "#ffc98c", sHorizont: "#ffd39a", sOben: "#7b5aa6", sMitte: "#f09a8c", sSchatten: "#8a6cc8", sRand: .5, sSchattenKraft: .45, sHof: .15, sNacht: 0, sBodenDunst: 0 } },
    buero: { seite: [.55, .85, .7], welt: [.35, .6, -1], sonne: ["#ffdfae", 1.35], himmel: ["#d4e0fb", "#d8a884", .75], fuell: .35, laterne: ["#ffd9a0", 0, 0, 3, 0], schatten: 7, mitte: [1.5, 0],
      U: { sLicht: "#ffdfa8", sHorizont: "#ffeecb", sOben: "#4a9fdc", sMitte: "#a8dcee", sSchatten: "#8c7cd0", sRand: .4, sSchattenKraft: .45, sHof: .15, sNacht: 0, sBodenDunst: 0 } },
    garten: { seite: [.62, .72, .3], welt: [.17, .26, -1], sonne: ["#ffe4ac", 2], himmel: ["#bcd8fb", "#7aa86a", .8], fuell: .6, laterne: ["#ffd9a0", 0, 0, 3, 0], schatten: 9, mitte: [0, -5],
      U: { sLicht: "#ffe6a4", sHorizont: "#fdf1cf", sOben: "#2f8fd0", sMitte: "#86cdea", sSchatten: "#6a78c8", sRand: .6, sSchattenKraft: .45, sHof: .4, sNacht: 0, sBodenDunst: .1 } },
    saal: { seite: [-.45, .8, .85], welt: [.12, .3, -1], sonne: ["#ffd4aa", 1.35], himmel: ["#a894ee", "#b8604e", .7], fuell: .45, laterne: ["#ff9f5a", 3.5, 0, 3.4, -4.4], schatten: 5, mitte: [0, -3.4],
      U: { sLicht: "#ffb07a", sHorizont: "#ffa88c", sOben: "#232a78", sMitte: "#8a5cb0", sSchatten: "#6a50b8", sRand: .55, sSchattenKraft: .4, sHof: .15, sNacht: 0, sBodenDunst: 0 } },
  };
  let alt = null, an = null;
  // k: { sonne, himmelLicht, laterne, szene, weg: [Objekte, die im Sonderlevel unsichtbar bleiben] }, je Bild nach lichtSchritt aufrufen
  function licht(name, k) {
    const L = LICHT[name], U = STIL.U, sc = k.sonne.shadow.camera;
    if (an !== name) {
      if (an) aus();
      an = name; const w = {}; for (const u in U) w[u] = U[u].value.clone ? U[u].value.clone() : U[u].value;
      alt = { k, w, fuell: STIL.fuell, sonne: k.sonne.color.clone(), si: k.sonne.intensity, hc: k.himmelLicht.color.clone(), hg: k.himmelLicht.groundColor.clone(), hi: k.himmelLicht.intensity, lc: k.laterne.color.clone(), li: k.laterne.intensity,
        cam: [sc.left, sc.right, sc.top, sc.bottom], weg: k.weg.map(o => o && o.visible) };
      Object.assign(sc, { left: -L.schatten, right: L.schatten, top: L.schatten, bottom: -L.schatten }); sc.updateProjectionMatrix();
    }
    for (const u in L.U) if (U[u]) { if (U[u].value.isColor) U[u].value.set(L.U[u]); else U[u].value = L.U[u]; }
    STIL.fuell = L.fuell; STIL.welt.set(...L.welt).normalize();
    k.sonne.color.set(L.sonne[0]); k.sonne.intensity = L.sonne[1]; k.himmelLicht.color.set(L.himmel[0]); k.himmelLicht.groundColor.set(L.himmel[1]); k.himmelLicht.intensity = L.himmel[2];
    k.laterne.color.set(L.laterne[0]); k.laterne.intensity = L.laterne[1]; k.laterne.position.set(L.laterne[2], L.laterne[3], L.laterne[4]);
    const [mx, mz] = L.mitte; k.sonne.target.position.set(mx, 1, mz); k.sonne.position.set(...L.seite).normalize().multiplyScalar(24).add(k.sonne.target.position);
    k.szene.fog.near = name === "garten" ? 20 : 60; k.szene.fog.far = name === "garten" ? 120 : 400; k.szene.fog.color.set(L.U.sHorizont);
    for (const o of k.weg) if (o) o.visible = false;
  }
  function aus() {
    if (!alt) return;
    const { k, w } = alt, U = STIL.U, sc = k.sonne.shadow.camera;
    for (const u in w) if (U[u]) { if (U[u].value.copy) U[u].value.copy(w[u]); else U[u].value = w[u]; }
    STIL.fuell = alt.fuell; k.sonne.color.copy(alt.sonne); k.sonne.intensity = alt.si; k.himmelLicht.color.copy(alt.hc); k.himmelLicht.groundColor.copy(alt.hg); k.himmelLicht.intensity = alt.hi; k.laterne.color.copy(alt.lc); k.laterne.intensity = alt.li;
    [sc.left, sc.right, sc.top, sc.bottom] = alt.cam; sc.updateProjectionMatrix(); k.weg.forEach((o, i) => { if (o) o.visible = alt.weg[i]; });
    alt = an = null;
  }

  // ---------- Turnhalle (Kissenschlacht und Einpacken) ----------
  let halleVorlage = null;
  function halle(H) {
    const g = new T.Group(), fest = H.weihnachten;
    if (!halleVorlage) {
      const b = new Bau(), gl = new Bau(), WZ = -5;
      wand(b, 44, 15, "#e58f86", "#f8c9a0", { z: WZ });
      for (const s of [-1, 1]) wand(b, 30, 15, "#c97f92", "#eeb69a", { x: s * 16, z: 8, ry: -s * Math.PI / 2 });
      // Holzsockel mit runder Leiste
      for (let i = 0; i < 22; i++) b.add(rbox(1.94, 1.5, .12, .05), "#b8697e", { x: -20.5 + i * 1.96, y: .75, z: WZ + .06, oben: i % 2 ? "#e39a86" : "#dc917f", ao: .3 });
      b.add(rbox(44, .14, .26, .06), "#fbe3c0", { y: 1.55, z: WZ + .1, ao: .1 });
      // drei Bogenfenster
      for (const [x, br, h] of [[0, 6, 7], [-9.4, 5, 6], [9.4, 5, 6]]) {
        const y = 3.7; b.add(bogenRahmen(br, h, .26, .3), "#f6dcb8", { x, y, z: WZ, oben: "#fff4dc", ao: .15 });
        for (const u of [-1 / 6, 1 / 6]) b.add(rbox(.1, h - .3, .12, .04, 1), "#f8e2c2", { x: x + u * br, y: y + h / 2 - .12, z: WZ + .12, ao: 0 });
        for (const v of [.33, .62]) b.add(rbox(br, .1, .12, .04, 1), "#f8e2c2", { x, y: y + v * h, z: WZ + .12, ao: 0 });
        b.add(rbox(br + 1, .16, .55, .07), "#fdeed4", { x, y: y - .16, z: WZ + .25 });
        if (x === 0) for (const s of [-1, 1]) pflanze(b, x + s * (br / 2 - .5), y - .08, WZ + .3, 1.7, s < 0 ? "#7a6cd0" : "#f2795c", "#2f8f7a", "#b4dc7a", 1 + s);
      }
      // Vorhänge links und rechts des Hauptfensters
      for (const s of [-1, 1]) {
        b.add(vorhang(1.7, 9.4, 4, .13, .42), "#7a4fae", { x: s * 4.9, y: 11.2, z: WZ + .34, sx: -s, oben: "#c07ad0", ao: .15 });
        b.add(new T.TorusGeometry(.46, .07, 8, 18), "#ffd27a", { x: s * 4.42, y: 5.5, z: WZ + .4, rx: Math.PI / 2, sy: .55, ao: 0 });
      }
      b.add(kapsel(.07, 11.5, 8), "#ffd9a0", { y: 11.3, z: WZ + .36, rz: Math.PI / 2, ao: 0 });
      // Sprossenwände, Matten- und Kissenstapel, Bälle
      for (const s of [-1, 1]) {
        for (const x of [2.55, 3.95]) b.add(rbox(.12, 3, .14, .04), "#d98a5e", { x: s * x, y: 1.55, z: WZ + .3, oben: "#f4b980" });
        for (let i = 0; i < 9; i++) b.add(kapsel(.035, 1.3, 7), "#ffd9a4", { x: s * 3.25, y: .4 + i * .3, z: WZ + .33, rz: Math.PI / 2, ao: .1 });
      }
      const mf = [["#f2705c", "#ff9c7c"], ["#ffb444", "#ffd884"], ["#57b8a8", "#9ce0c4"], ["#7a6cd8", "#aca0f4"]];
      for (let i = 0; i < 4; i++) gl.add(rbox(1.9, .26, 1.1, .11), mf[i][0], { x: -3.55 + Math.sin(i * 2) * .06, y: .14 + i * .265, z: -3.4, ry: Math.sin(i * 3) * .06, oben: mf[i][1] });
      gl.add(kugel(.62, 26, 18), "#e85a78", { x: 3.3, y: .62, z: -3.3, oben: "#ffa0a0", ao: .3, fn: (f, o) => { if (Math.abs(Math.sin(Math.atan2(o.x - 3.3, o.z + 3.3) * 3)) < .22) f.lerp(c2.set("#ffe2c0"), .8); } });
      gl.add(kugel(.3, 18, 12), "#4fb0c8", { x: 2.45, y: .3, z: -2.9, oben: "#a4ecdc", ao: .3 }).add(kugel(.2, 16, 10), "#ffb23e", { x: 3.9, y: .2, z: -2.4, oben: "#ffe08a", ao: .3 });
      // große weiche Matte
      gl.add(rbox(7.6, .12, 3.3, .055, 2), "#5a63cc", { y: .06, oben: "#8f8cf0", ao: .35 });
      gl.add(rbox(7.1, .02, 2.8, .009, 1), "#a6b8ff", { y: .118, ao: 0 }).add(rbox(6.8, .02, 2.5, .009, 1), "#7f86ea", { y: .12, ao: 0 });
      // Wimpelkette in zwei Bögen
      const wi = new Bau(), wf = ["#f2604e", "#ffb93e", "#4fb79e", "#6a78e0", "#e277b4", "#ff8f54"];
      const hoehe = (x) => 3.62 + .5 * Math.pow(((x + 40) % 5) / 2.5 - 1, 2);
      const kp = []; for (let i = 0; i <= 80; i++) { const x = -20 + i * .5; kp.push([x, hoehe(x), WZ + .62]); }
      wi.add(rohr(kp, .018, 160, 4), "#fff0d4", { ao: 0 });
      for (let i = 0; i < 74; i++) { const x = -19.8 + i * .54, s = new T.Shape(); s.moveTo(-.19, 0); s.lineTo(.19, 0); s.quadraticCurveTo(.13, -.24, 0, -.4); s.quadraticCurveTo(-.13, -.24, -.19, 0); wi.add(new T.ShapeGeometry(s, 5), wf[i % 6], { x, y: hoehe(x) + .005, z: WZ + .63, oben: "#ffffff", ao: 0, ry: Math.sin(i * 1.7) * .25, fn: (f, o) => f.lerp(c2.set(wf[i % 6]), .78) }); }
      if (fest) {   // Tannengirlande über dem Sockel und Schneerand auf den Fensterbänken
        const pk = []; for (let i = 0; i <= 60; i++) { const x = -15 + i * .5; pk.push([x, 1.75 - Math.abs(Math.sin(x * Math.PI / 4)) * .42, WZ + .4]); }
        b.add(rohr(pk, .15, 200, 7), "#1f6a5a", { ao: .3, oben: "#5cb07a", fn: (f, o) => f.multiplyScalar(.86 + .22 * Math.abs(Math.sin(o.x * 21 + o.y * 17))) });
        for (let i = 0; i < 15; i++) { const x = -14 + i * 2; gl.add(kugel(.13, 12, 9), wf[i % 3], { x: x + .5, y: 1.52 - Math.abs(Math.sin((x + .5) * Math.PI / 4)) * .42, z: WZ + .52, oben: "#ffe2b0" }); }
      }
      const n1 = b.netz(M.matt), n2 = gl.netz(M.glanz), n3 = wi.netz(M.zwei, false); n1.castShadow = false;
      const aus = [[0, 6, 7], [-9.4, 5, 6], [9.4, 5, 6]].map(([x, br, h]) => { const q = bogen(br, h); q.translate(x, 3.7, WZ + .02); return q; });
      const sm = new Bau(); aus.forEach(q => sm.add(q, "#ffffff", { ao: 0 }));
      const au = aussicht(sm.geo(), { ...AUSSICHT[fest ? "schneeabend" : "abend"], heben: .115 });
      const bo = dielenBoden(44, 34); bo.position.z = 10;
      const fl = lichtfleck(6.4, 8.5, "#ffa860", .3, -.12); fl.position.set(.3, .015, .6);
      const st = strahl([[-1.9, 9.6, -4.6, .8, -1.2, .1, 3, 1.5], [0, 10.4, -4.6, .8, .6, .1, 3.4, 1.5], [1.9, 9.6, -4.6, .8, 2.6, .1, 3, 1.5]], "#ffc890", .15);
      halleVorlage = [bo, n1, n2, n3, au, fl, st];
    }
    for (const o of halleVorlage) g.add(o.clone());
    g.add(schweben(36, 8, 7, 7, "#ffd9a0", .035, .55));
    if (fest) {
      const li = []; for (let i = 0; i < 44; i++) { const x = -11 + i * .5; li.push([x, 1.72 - Math.abs(Math.sin(x * Math.PI / 4)) * .42 + (i % 2 ? .08 : -.08), -4.42]); }
      g.add(lichter(li, undefined, .05));
      for (const x of [-7, 7]) { const b = H.weihnachtsbaum(); b.position.set(x, 0, -3.4); g.add(b); }
    }
    return g;
  }
  // Kissen: bauchig, mit eingezogenen Seiten, Zipfeln und Streifen; Maße wie bisher (0,6 × 0,24 × 0,44)
  function kissen(farbe) {
    const g = new T.SphereGeometry(1, 26, 16), p = g.attributes.position, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), .42);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, z) || 1, a = f(x / l), b = f(z / l), r = Math.pow(l, .8), ecke = Math.abs(a * b);
      p.setXYZ(i, a * r * (.27 + .05 * ecke * r), Math.sign(y) * Math.pow(Math.abs(y), .75) * .12 * (1 - .35 * r * r), b * r * (.2 + .04 * ecke * r));
    }
    g.computeVertexNormals();
    return new T.Group().add(new Bau().add(g, farbe, { ao: .12, fn: (c, o) => { const s = Math.abs(((o.x / .09) % 1 + 1) % 1 - .5); c.lerp(c2.set("#ffffff"), .55 * T.MathUtils.smoothstep(s, .24, .3)); } }).netz(M.matt));
  }
  // Kita-Stuhl, Sitzhöhe und Grundmaße wie bisher
  function stuhl(sitz) {
    const b = new Bau();
    b.add(rbox(1.24, .12, 1.12, .055, 3), "#f0a860", { y: sitz - .06, oben: "#ffd49a" });
    b.add(rbox(1, .035, .88, .016), "#e85f6a", { y: sitz - .004, oben: "#ff9080", ao: .1 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(rzyl(.05, .062, sitz - .1, .03, 12), "#4f8fd0", { x: x * .51, y: (sitz - .1) / 2, z: z * .45, rz: x * .03, oben: "#84c4f0" });
    for (const x of [-1, 1]) b.add(kapsel(.052, 1.02, 12), "#5a9ad8", { x: x * .51, y: sitz + .45, z: -.5, oben: "#9ad4f4" });
    b.add(rbox(1.22, .42, .1, .05, 3), "#f0a860", { y: sitz + .77, z: -.5, oben: "#ffd49a" });
    b.add(sternForm(.12, .55, .05), "#fff2cc", { y: sitz + .77, z: -.44, ao: 0 });
    return new T.Group().add(b.netz(M.glanz));
  }
  function folienRolle() {
    const g = new T.Group(); g.add(new Bau().add(rzyl(.085, .085, .96, .03, 16), "#f0a860", { oben: "#ffd49a" }).add(rzyl(.105, .105, .05, .02, 16), "#e85f6a", { y: .46, ao: 0 }).add(rzyl(.105, .105, .05, .02, 16), "#e85f6a", { y: -.46, ao: 0 }).netz(M.glanz));
    const f = new T.Mesh(rzyl(.19, .19, .78, .03, 22), std({ color: "#cfeaff", roughness: .15, transparent: true, opacity: .62, emissive: "#9cc8ff", emissiveIntensity: .15 })); g.add(f); return g;
  }
  return S = { M, rbox, rzyl, kugel, kapsel, busch, bogen, bogenRahmen, vorhang, rohr, sternForm, Bau, matrix, aussicht, AUSSICHT, lichtfleck, strahl, schweben, leinwand, dielen, dielenBoden, wand, pflanze, baum, gras, blumen, lichter, licht, aus, halle, kissen, stuhl, folienRolle, folienLage };
}

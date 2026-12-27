// Bausteine der Flugwelten (Luft, Wasser, Schlittenhang) im gemeinsamen Stil: weiche runde Formen, Farbverläufe über Vertexfarben.
// Wiederkehrende Dinge sind nur Platzhalter im Szenenbaum. Der „Schwarm“ zeichnet alle gleichen Dinge mit einem Aufruf.
// Für Optik nur Math.random, nie die gesäte Folge des Wettrennens.
export function flugStil(T, W, std) {
  const STIL = W.stil, Z = (a, b) => a + Math.random() * (b - a), F = (h) => new T.Color(h), PI2 = Math.PI * 2;
  const matt = std({ vertexColors: true, roughness: .82 }), glanz = std({ vertexColors: true, roughness: .32, metalness: .12 });

  // ---------- Verschmelzen: viele Netze einer Gruppe zu je einem Netz pro Material, einfarbige Materialien wandern in Vertexfarben ----------
  function backen(wurzel, ausser = []) {
    wurzel.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(wurzel.matrixWorld).invert(), koerbe = new Map(), weg = [], M = new T.Matrix4(), N = new T.Matrix3(), v = new T.Vector3(), c = new T.Color();
    const sammle = (o) => {
      if (ausser.includes(o) || !o.visible) return;
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) { packe(o); weg.push(o); }
      for (const k of o.children) sammle(k);
    };
    const packe = (o) => {
      const g = o.geometry, p = g.attributes.position, idx = g.index, liste = Array.isArray(o.material) ? o.material : null;
      const teile = liste ? g.groups.map(x => [liste[x.materialIndex], x.start, x.count]) : [[o.material, 0, idx ? idx.count : p.count]];
      M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M); const dreh = M.determinant() < 0;
      for (const [m, start, zahl] of teile) {
        if (!m) continue;
        const farbig = m.isMeshStandardMaterial && !m.map && !m.transparent && !m.emissiveMap && !m.normalMap && !m.flatShading && m.side === T.FrontSide && (m.emissive.getHex() === 0 || m.emissiveIntensity < .3) && !m.userData.eigen;
        const ziel = farbig ? (m === glanz || m.roughness < .5 ? glanz : matt) : m, key = ziel.uuid;
        const k = koerbe.get(key) || { m: ziel, pos: [], nor: [], uv: [], col: [], idx: [], schatten: false, mehr: {} }; koerbe.set(key, k);
        k.schatten = k.schatten || o.castShadow;
        const neu = new Map();
        for (let i = start; i < start + zahl; i++) {
          const a = idx ? idx.getX(i) : i;
          if (!neu.has(a)) {
            neu.set(a, k.pos.length / 3);
            v.fromBufferAttribute(p, a).applyMatrix4(M); k.pos.push(v.x, v.y, v.z);
            v.fromBufferAttribute(g.attributes.normal, a).applyMatrix3(N).normalize(); k.nor.push(v.x, v.y, v.z);
            const u = g.attributes.uv; k.uv.push(u ? u.getX(a) : 0, u ? u.getY(a) : 0);
            const f = g.attributes.color; c.setRGB(1, 1, 1); if (f && m.vertexColors) c.fromBufferAttribute(f, a); if (farbig) c.multiply(m.color); k.col.push(c.r, c.g, c.b);
            for (const n in g.attributes) if (n.startsWith("x")) (k.mehr[n] ||= []).push(g.attributes[n].getX(a));
          }
          k.idx.push(neu.get(a));
        }
        if (dreh) for (let i = k.idx.length - zahl; i < k.idx.length; i += 3) { const t = k.idx[i]; k.idx[i] = k.idx[i + 1]; k.idx[i + 1] = t; }
      }
    };
    sammle(wurzel);
    for (const o of weg) { for (const kind of [...o.children]) if (!weg.includes(kind)) wurzel.attach(kind); }
    for (const o of weg) o.removeFromParent();
    for (const k of koerbe.values()) {
      const g = new T.BufferGeometry(), a = (n, d, s) => g.setAttribute(n, new T.Float32BufferAttribute(d, s));
      a("position", k.pos, 3); a("normal", k.nor, 3); if (k.m.map || k.m.isShaderMaterial) a("uv", k.uv, 2); if (k.m.vertexColors) a("color", k.col, 3); for (const n in k.mehr) a(n, k.mehr[n], 1);
      g.setIndex(k.idx); g.userData.geteilt = true;
      const n = new T.Mesh(g, k.m); n.castShadow = k.schatten; wurzel.add(n);
    }
    return wurzel;
  }

  // ---------- Schwarm: gleiche Dinge als Instanzen ----------
  const schwarm = new T.Group(), arten = {};
  function art(key, varianten, max, bau) {
    return arten[key] || (arten[key] = Array.from({ length: varianten }, (_, i) => {
      const g = backen(bau(i)); g.updateMatrixWorld(true);
      return g.children.filter(k => k.isMesh).map(k => {
        const im = new T.InstancedMesh(k.geometry, k.material, max); im.castShadow = k.castShadow; im.frustumCulled = false; im.count = 0; im.renderOrder = k.renderOrder;
        im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.userData.max = max; im.userData.wirft = k.castShadow; schwarm.add(im);
        im.onBeforeShadow = () => { im.userData.alle = im.count; im.count = im.userData.werfer; }; im.onAfterShadow = () => { im.count = im.userData.alle; }; return im;
      });
    }));
  }
  // Tauscht eine Art gegen fertige Modelle aus [Form, Material, Schatten]; schon gesetzte Platzhalter zeigen danach das Neue
  function tausch(key, max, teile) {
    const neu = teile.map(([geo, m, wirft]) => { const im = new T.InstancedMesh(geo, m, max); im.castShadow = wirft; im.frustumCulled = false; im.count = 0; im.visible = false; Object.assign(im.userData, { max, wirft, studio: true });
      im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.onBeforeShadow = () => { im.userData.alle = im.count; im.count = im.userData.werfer; }; im.onAfterShadow = () => { im.count = im.userData.alle; }; schwarm.add(im); return im; });
    if (!arten[key]) arten[key] = [neu]; else for (const l of arten[key]) { for (const im of l) { schwarm.remove(im); im.dispose(); } l.splice(0, l.length, ...neu); }
  }
  const platz = (key, varianten, max, bau) => { const a = art(key, varianten, max, bau), o = new T.Object3D(); o.userData.netze = a[Math.floor(Math.random() * varianten)]; return o; };
  const setze = (o) => {
    if (!o.visible) return;
    const n = o.userData.netze; if (n) for (const im of n) if (im.count < im.userData.max) im.setMatrixAt(im.count++, o.matrixWorld);
    for (let i = 0; i < o.children.length; i++) setze(o.children[i]);
  };
  // je Bild vor dem Zeichnen: alle Platzhalter unter den angegebenen Gruppen einsammeln. Nur was in „werfer“ steht, wirft Schatten:
  // Wolkenmeer und Wasser zeigen keine, dort kosten die Schatten von Ringen, Ballons und Pylonen nur Dreiecke
  function sammeln(werfer, rest = []) {
    for (const im of schwarm.children) im.count = 0;
    for (const g of werfer) if (g && g.visible) { g.updateMatrixWorld(); setze(g); }
    for (const im of schwarm.children) { im.userData.werfer = im.count; im.castShadow = im.userData.wirft && im.count > 0; }
    for (const g of rest) if (g && g.visible) { g.updateMatrixWorld(); setze(g); }
    for (const im of schwarm.children) { im.visible = im.count > 0; if (im.count) im.instanceMatrix.needsUpdate = true; }
  }

  // ---------- Formen ----------
  const netz = (geo, m = matt, schatten = true) => { const k = new T.Mesh(geo, m); k.castShadow = schatten; return k; };
  // färbt eine Geometrie nach Lage: farbe(x, y, z, ziel, nx, ny, nz)
  const faerbe = (geo, fn) => {
    const p = geo.attributes.position, n = geo.attributes.normal, a = new Float32Array(p.count * 3), c = new T.Color();
    for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c, n.getX(i), n.getY(i), n.getZ(i)); a.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute("color", new T.BufferAttribute(a, 3)); return geo;
  };
  const verlauf = (geo, unten, oben, y0, y1) => { const a = F(unten), b = F(oben); return faerbe(geo, (x, y, z, c) => { const t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0))); c.copy(a).lerp(b, t * t * (3 - 2 * t)); }); };
  // Ballen aus Kugeln, deren Normalen zur gemeinsamen Mitte gezogen werden: wirkt wie eine einzige weiche Form
  const kugelRoh = new T.SphereGeometry(1, 13, 9);
  function ballen(kugeln, unten, oben, weich = .45) {
    const pos = [], nor = [], idx = [], p = kugelRoh.attributes.position, m = new T.Vector3(), n = new T.Vector3(), r = new T.Vector3(); let y0 = 1e9, y1 = -1e9;
    for (const [x, y, z] of kugeln) m.add(r.set(x, y, z)); m.divideScalar(kugeln.length);
    for (const [x, y, z, rx, ry = rx, rz = rx] of kugeln) {
      const b = pos.length / 3; y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry);
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i), d = p.getY(i), e = p.getZ(i), X = x + a * rx, Y = y + d * ry, Q = z + e * rz; pos.push(X, Y, Q);
        n.set(a / rx, d / ry, e / rz).normalize().lerp(r.set(X - m.x, Y - m.y, Q - m.z).normalize(), weich).normalize(); nor.push(n.x, n.y, n.z);
      }
      for (const i of kugelRoh.index.array) idx.push(b + i);
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return verlauf(g, unten, oben, y0, y1);
  }
  // Drehkörper mit weichen Beulen; profil = [[radius, y], …] von unten nach oben
  function drehform(profil, beulen, saat, seg = 30) {
    const g = new T.LatheGeometry(new T.SplineCurve(profil.map(([r, y]) => new T.Vector2(r, y))).getPoints(13), seg), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = Math.atan2(z, x), f = 1 + beulen * (Math.sin(w * 3 + saat + y * 1.3) * .55 + Math.sin(w * 5 - saat * 2 + y * 2.1) * .35 + Math.sin(w * 2 + saat * 3) * .4);
      p.setX(i, x * f); p.setZ(i, z * f);
    }
    g.computeVertexNormals();
    // Naht schließen: erste und letzte Spalte teilen sich die Normale
    const n = g.attributes.normal, h = 14; for (let j = 0; j < h; j++) { const a = j, b = seg * h + j, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
    return g;
  }
  const an = (g, k, x = 0, y = 0, z = 0, s = 1) => { k.position.set(x, y, z); k.scale.setScalar(s); g.add(k); return k; };

  const lampe = std({ color: "#fff2c4", emissive: "#ffcf6b", emissiveIntensity: 2.2 });

  // ---------- Hindernisse und Ringe ----------
  const BALLONS = [["#ff5e8a", "#ffd0dc", "#ffc93c"], ["#ffa63a", "#fff0cc", "#e8455a"], ["#6f5ce0", "#c9bcff", "#6fe0c8"], ["#17a89a", "#c8f4e4", "#ff7a6b"]];
  function ballonHuelle(farben) {
    const [a, b, band] = farben.map(F), P = 12, S = 3, R = 15, pos = [], col = [], idx = [], c = new T.Color();
    const kurve = new T.SplineCurve([[.34, -1.05], [.74, -.6], [1.4, .2], [1.86, 1.1], [1.96, 1.9], [1.74, 2.7], [1.12, 3.25], [.42, 3.47], [.01, 3.5]].map(([r, y]) => new T.Vector2(r, y))).getPoints(R);
    for (let p = 0; p < P; p++) { const basis = pos.length / 3;
      for (let j = 0; j <= R; j++) for (let s = 0; s <= S; s++) {
        const w = (p + s / S) / P * PI2, q = kurve[j], bauch = 1 + .05 * Math.sin(s / S * Math.PI); pos.push(Math.cos(w) * q.x * bauch, q.y, -Math.sin(w) * q.x * bauch);
        const imBand = q.y > .95 && q.y < 1.55; c.copy(imBand ? band : p % 2 ? a : b).multiplyScalar(.86 + .14 * Math.sin(s / S * Math.PI)); col.push(c.r, c.g, c.b);
      }
      for (let j = 0; j < R; j++) for (let s = 0; s < S; s++) { const v = basis + j * (S + 1) + s; idx.push(v, v + 1, v + S + 1, v + 1, v + S + 2, v + S + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const flammeMat = std({ color: "#ffd27a", emissive: "#ff9a2f", emissiveIntensity: 2.4 });
  const heissluftballon = () => platz("ballon", 4, 48, (i) => {
    const g = new T.Group(); an(g, netz(ballonHuelle(BALLONS[i]), glanz));
    an(g, netz(verlauf(drehform([[.02, -.4], [.36, -.38], [.44, -.1], [.48, .24], [.4, .27], [.36, .1], [.02, .05]], 0, 0, 20), "#8a4a3a", "#e0a468", -.4, .3)), 0, -1.75, 0);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const s = netz(verlauf(new T.CylinderGeometry(.018, .018, .95, 5), "#6a4048", "#6a4048", 0, 1), matt, false); an(g, s, x * .32, -1.1, z * .32); s.rotation.set(z * .13, 0, -x * .13); }
    an(g, netz(new T.SphereGeometry(.13, 10, 8), flammeMat, false), 0, -1.12).scale.y = 1.9;
    return g;
  });
  const blitzGeo = (() => { const s = new T.Shape(); s.moveTo(.1, 0); s.lineTo(-.5, -1.3); s.lineTo(-.08, -1.25); s.lineTo(-.45, -2.7); s.lineTo(.5, -.95); s.lineTo(.08, -1); s.lineTo(.55, 0); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: .08, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 2 }); g.userData.geteilt = true; return g; })();
  const blitzMat = new T.MeshBasicMaterial({ color: new T.Color("#ffe66b").multiplyScalar(1.5) });
  function gewitter() {
    const o = platz("gewitter", 2, 44, (i) => { const g = new T.Group();
      an(g, netz(ballen([[0, .1, 0, 1.5, 1.15, 1.2], [1.35, -.1, .1, 1.05, .85], [-1.4, -.12, 0, 1.1, .88], [.6, .75, -.1, .95, .85], [-.6, .7, .15, .9, .8], [2.05, -.3, 0, .6, .5], [-2.1, -.32, .1, .62, .5], [i ? .2 : -.2, -.3, .7, 1, .7]], "#2a1f66", "#8d7fd8", .35))); return g; });
    const b = new T.Mesh(blitzGeo, blitzMat); b.position.set(0, -.7, .5); b.visible = false; o.add(b); o.userData.blitz = b; return o;
  }
  // Vogelschwarm: ein Netz, die Flügel schlagen im Shader (xSchlag = Abstand vom Rumpf, xPhase je Vogel)
  const vogelMat = std({ vertexColors: true, roughness: .8, side: T.DoubleSide });
  vogelMat.userData.eigen = true; vogelMat.customProgramCacheKey = () => "flug-vogel";
  vogelMat.onBeforeCompile = (s) => { STIL.haken(s);
    s.vertexShader = "attribute float xSchlag, xPhase; uniform float sZeit;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float fl = sin(sZeit * 10. + xPhase); transformed.y += xSchlag * fl * .75 - xSchlag * .1; transformed.x *= 1. - .12 * step(.01, xSchlag) * fl * fl;"); };
  function voegel() {
    const o = platz("voegel", 1, 44, () => {
      const g = new T.Group();
      for (let i = 0; i < 5; i++) {
        const v = new T.Group(), seite = Math.abs(i - 2);
        const gib = (geo, unten, oben, y0, y1) => { verlauf(geo, unten, oben, y0, y1); const n = geo.attributes.position.count; geo.setAttribute("xPhase", new T.Float32BufferAttribute(new Float32Array(n).fill(i * 1.3), 1)); if (!geo.attributes.xSchlag) geo.setAttribute("xSchlag", new T.Float32BufferAttribute(new Float32Array(n), 1)); an(v, netz(geo, vogelMat)); };
        gib(new T.SphereGeometry(1, 14, 10).scale(.17, .16, .38), "#fff0e0", "#4a3c9c", -.12, .02); gib(new T.SphereGeometry(.14, 12, 9).translate(0, .1, -.36), "#fff0e0", "#4a3c9c", 0, .12);
        gib(new T.ConeGeometry(.05, .18, 8).rotateX(-Math.PI / 2).translate(0, .08, -.55), "#ff9a3a", "#ffb84a", 0, .1);
        for (const s of [-1, 1]) { const f = new T.SphereGeometry(1, 12, 6), p = f.attributes.position, sch = new Float32Array(p.count); for (let k = 0; k < p.count; k++) { const x = (p.getX(k) + 1) / 2; p.setXYZ(k, s * (.08 + x * .85), p.getY(k) * .03, p.getZ(k) * .24 * (1 - x * .45) + x * x * .28 - .04); sch[k] = x; } f.computeVertexNormals(); f.setAttribute("xSchlag", new T.BufferAttribute(sch, 1)); gib(f, "#5a4cb8", "#8a7ae0", -.05, .05); }
        an(g, v, (i - 2) * 1.05, seite * -.25, seite * .65);
      }
      return g;
    });
    o.userData.flattern = []; return o;
  }
  // Windring: drei umeinander gedrehte Bänder, leuchten leicht
  const ringMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const ring = () => platz("ring", 1, 20, () => {
    const g = new T.Group();
    ["#ffc93c", "#ff6b8a", "#5fe0cc"].forEach((h, b) => {
      const N = 90, K = 5, pos = [], idx = [], col = [], f = F(h).multiplyScalar(1.22), hell = F("#ffffff"), c = new T.Color();
      for (let i = 0; i <= N; i++) { const w = i / N * PI2, d = w * 4 + b * PI2 / 3, r = 1.7 + Math.cos(d) * .13, z = Math.sin(d) * .13, breit = .085 + .045 * Math.sin(w * 3 + b * 2);
        for (let k = 0; k < K; k++) { const q = k / K * PI2, e = Math.cos(q) * breit, h2 = Math.sin(q) * .04, ra = r + Math.cos(d) * h2 - Math.sin(d) * e; pos.push(Math.cos(w) * ra, Math.sin(w) * ra, z + Math.sin(d) * h2 + Math.cos(d) * e); c.copy(f).lerp(hell, .3 * (.5 + .5 * Math.sin(w * 6 + b))); col.push(c.r, c.g, c.b); } }
      for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * K + k, e = i * K + (k + 1) % K; idx.push(a, e, a + K, e, e + K, a + K); }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals(); an(g, netz(geo, ringMat, false));
    });
    return g;
  });

  // Sterne auf dem Flugweg: rund 30 auf einmal, als Instanzen ein Aufruf
  const stern = () => platz("stern", 1, 160, () => { const g = new T.Group(), m = W.sternFlug(); m.castShadow = false; g.add(m); return g; });

  // ---------- Wasser: Schaum, Pylonen, Bojen ----------
  const schaumGeo = new T.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2);
  const schaumMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false,
    vertexShader: `varying vec2 u; varying float ph; void main() { u = uv * 2. - 1.; vec4 p = vec4(position, 1.); ph = 0.;
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; ph = instanceMatrix[3].x * 3. + instanceMatrix[3].z;
      #endif
      gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `varying vec2 u; varying float ph;\n${STIL.KOPF}\nvoid main() { float r = length(u) * 1.3, w = atan(u.y, u.x), g = r + .035 * sin(w * 5. + sZeit * 1.4 + ph) + .025 * sin(w * 9. - sZeit * 1.9 + ph);
      float fest = smoothstep(1.04, .96, g), t = fract(sZeit * .35 + ph), welle = smoothstep(.05, .0, abs(g - 1. - t * .28)) * (1. - t) * .7;
      gl_FragColor = vec4(mix(vec3(1.), sMitte, .15), max(fest * .85, welle)); if (gl_FragColor.a < .01) discard;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  // Gischt am Bug und Kielwasser: weiche Schaumzungen, gerechnet statt gemalt
  const schaumEnde = `
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const bugMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false,
    vertexShader: "varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 u;\n${STIL.KOPF}\nvoid main() { float x = abs(u.x - .5) * 2., y = 1. - u.y, m = .2 + .5 * smoothstep(0., .5, y) + .1 * y;
      float a = smoothstep(.2 + .1 * y, 0., abs(x - m) + .05 * sin(y * 34. - sZeit * 11.) * sin(u.x * 24.)) * smoothstep(.02, .14, y) * (1. - smoothstep(.55, 1., y));
      gl_FragColor = vec4(mix(vec3(1.), sMitte, .12), a * .9);${schaumEnde}` });
  const kielMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: "attribute vec4 color; varying vec2 u; varying float al; void main() { u = uv; al = color.a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 u; varying float al;\n${STIL.KOPF}\nvoid main() { float x = abs(u.x - .5) * 2., w = .06 * sin(u.y * 21.) + .04 * sin(u.y * 47. + 1.);
      float rand = smoothstep(.24, .0, abs(x - .8 + w)), mitte = smoothstep(.42, .0, x + w) * .55, korn = .6 + .4 * sin(u.y * 60. + sin(u.x * 22.) * 2.) * sin(u.x * 40. + u.y * 9.);
      gl_FragColor = vec4(mix(vec3(1.), sMitte, .18), clamp((rand * korn + mitte * korn) * al, 0., 1.));${schaumEnde}` });
  const streifen = (geo, farben, hoehen) => { const f = farben.map(F); return faerbe(geo, (x, y, z, c) => { let i = 0; while (i < hoehen.length && y > hoehen[i]) i++; c.copy(f[i]); }); };
  const pylone = () => platz("pylone", 1, 120, () => {
    const g = new T.Group(); an(g, netz(schaumGeo, schaumMat, false), 0, .05, 0, .82);
    const wulst = new T.TorusGeometry(.5, .2, 12, 32).rotateX(Math.PI / 2), a = F("#3a2f86"), b = F("#ffd23f");
    an(g, netz(faerbe(wulst, (x, y, z, c) => c.copy(Math.floor((Math.atan2(z, x) / PI2 + 1) * 8 + .001) % 2 ? a : b)), glanz), 0, .16);
    const p = [[.44, .12], [.42, .22], [.33, .52], [.325, .54], [.27, .76], [.265, .78], [.2, 1.02], [.195, 1.04], [.14, 1.24], [.07, 1.37], [.01, 1.4]].map(([r, y]) => new T.Vector2(r, y));
    an(g, netz(streifen(new T.LatheGeometry(p, 24), ["#ff5a2a", "#fff6ea", "#ff6a30", "#fff6ea", "#ff7a3a"], [.53, .77, 1.03, 1.245]), glanz));
    return g;
  });
  const bojeLicht = std({ color: "#ffe9a8", emissive: "#ffc23a", emissiveIntensity: 2 });
  const boje = () => platz("boje", 1, 30, () => {
    const g = new T.Group(); an(g, netz(schaumGeo, schaumMat, false), 0, .05, 0, .8);
    an(g, netz(streifen(new T.LatheGeometry([[.5, -.1], [.62, .1], [.6, .28], [.5, .42], [.49, .44], [.34, .66], [.33, .68], [.2, .95], [.13, 1.15], [.12, 1.3], [.01, 1.31]].map(([r, y]) => new T.Vector2(r, y)), 24), ["#e8455a", "#fff4ea", "#e8455a"], [.43, .67]), glanz));
    an(g, netz(new T.SphereGeometry(.16, 14, 10), bojeLicht, false), 0, 1.42); return g;
  });
  const bojenBlinken = (t) => { bojeLicht.emissiveIntensity = (t % 1.4) < .35 ? 3.4 : .35; };

  // ---------- Regenbogen ----------
  const bogenGeo = new T.RingGeometry(22.5, 31, 72, 1, 0, Math.PI); bogenGeo.userData.geteilt = true;
  const bogenMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: "varying vec3 l; void main() { l = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 l;\n${STIL.KOPF}\nvoid main() { float t = (length(l.xy) - 22.5) / 8.5; vec3 c = clamp(vec3(abs(fract(.78 * (1. - t) + vec3(0., .667, .333)) * 6. - 3.) - 1.), 0., 1.); c = mix(c * c, vec3(1.), .28);
      gl_FragColor = vec4(c + sLicht * .1, smoothstep(0., .22, t) * smoothstep(1., .8, t) * smoothstep(-1., 9., l.y) * .62);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const regenbogen = () => { const g = new T.Group(); g.add(new T.Mesh(bogenGeo, bogenMat)); return g; };
  // Brennerflammen flackern
  const luftSchritt = (t) => { flammeMat.emissiveIntensity = 2.4 + Math.sin(t * 17) * .5 + Math.sin(t * 41) * .4; };
  return { luftSchritt, bugMat, kielMat, backen, platz, sammeln, schwarm, stern, ring, heissluftballon, gewitter, voegel, regenbogen, pylone, boje, bojenBlinken, tausch, schaumForm: schaumGeo, schaumMat };
}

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
        im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.userData.max = max; schwarm.add(im); return im;
      });
    }));
  }
  const platz = (key, varianten, max, bau) => { const a = art(key, varianten, max, bau), o = new T.Object3D(); o.userData.netze = a[Math.floor(Math.random() * varianten)]; return o; };
  const setze = (o) => {
    if (!o.visible) return;
    const n = o.userData.netze; if (n) for (const im of n) if (im.count < im.userData.max) im.setMatrixAt(im.count++, o.matrixWorld);
    for (let i = 0; i < o.children.length; i++) setze(o.children[i]);
  };
  // je Bild vor dem Zeichnen: alle Platzhalter unter den angegebenen Gruppen einsammeln
  function sammeln(...gruppen) {
    for (const im of schwarm.children) im.count = 0;
    for (const g of gruppen) if (g && g.visible) { g.updateMatrixWorld(); setze(g); }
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

  const KRONEN = [["#c2447c", "#ff9ab0"], ["#d8743a", "#ffd078"], ["#2f8a7a", "#a6dc78"], ["#6c4cb8", "#c8a2f0"]];
  function baum(i, winter) {
    const g = new T.Group(), [u, o] = winter ? ["#8f9ce0", "#ffffff"] : KRONEN[i % 4];
    an(g, netz(verlauf(new T.CylinderGeometry(.1, .19, 1.3, 9, 3).translate(0, .6, 0), "#5a3550", "#a8705e", 0, 1.2)));
    an(g, netz(ballen([[0, 1.75, 0, .82, .76], [.55, 1.5, .1, .55], [-.55, 1.45, -.05, .58], [.1, 1.4, .5, .5], [-.1, 1.5, -.5, .52], [.12, 2.25, 0, .5]], u, o)));
    return g;
  }
  function felsInsel(i) {
    const g = new T.Group(), r = 4.5, sa = i * 2.3 + .7, oben = F("#f0b48e"), mitte = F("#b9749a"), tief = F("#5b3f94");
    const fels = drehform([[.02, -6.4], [.5, -5.6], [1.35, -4.2], [2.3, -2.7], [3.5, -1.3], [4.35, -.3], [4.3, .12]], .13, sa);
    an(g, netz(faerbe(fels, (x, y, z, c, nx, ny) => { const t = Math.min(1, -y / 6.2); t < .35 ? c.copy(oben).lerp(mitte, t / .35) : c.copy(mitte).lerp(tief, (t - .35) / .65); c.multiplyScalar(.9 + .22 * Math.sin(y * 3.1 + Math.sin(x * 1.2 + z) * .8)); })));
    // Wiese als weiches Kissen, das über die Kante hängt
    const gras = drehform([[4.15, -.75], [4.62, -.42], [4.6, .05], [4.1, .42], [2.6, .72], [1.2, .86], [.01, .9]], .13, sa);
    an(g, netz(verlauf(gras, "#2f8f7c", "#b6e070", -.7, .8)));
    for (let k = 0; k < 4; k++) { const w = k / 4 * PI2 + sa, q = r * (.32 + .3 * ((k * .37 + i * .21) % 1)); an(g, baum(k + i), Math.cos(w) * q, .55, Math.sin(w) * q, .85 + .5 * ((k * .61 + i * .3) % 1)).rotation.y = w * 3; }
    an(g, netz(ballen([[0, 0, 0, .6, .42], [.55, -.1, .2, .4, .3], [-.4, -.1, .3, .36, .26]], "#7a5aa0", "#f0c8b8")), 2.3, .62, 1.9);
    blumen(g, r * .82, .74, sa);
    if (i !== 1) { const fall = netz(fallGeo, fallMat, false); an(g, fall, .5, .3, 4.32); fall.renderOrder = 1; }
    return g;
  }
  const blumenKoepfe = new T.SphereGeometry(.13, 5, 4);
  function blumen(g, r, y, sa) {
    const f = ["#ff6b8a", "#ffd052", "#ffffff", "#7fe0d0"];
    for (let k = 0; k < 16; k++) { const w = k * 2.4 + sa, q = r * Math.sqrt((k + .5) / 16); const m = netz(verlauf(blumenKoepfe.clone(), f[k % 4], f[k % 4], 0, 1), matt, false); an(g, m, Math.cos(w) * q, y + .2 - q * q * .028, Math.sin(w) * q); }
  }
  // Wasserfall: weiches Band, das unten in Dunst ausläuft
  const fallGeo = (() => { const g = new T.PlaneGeometry(1.5, 7, 4, 14).translate(0, -3.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = -p.getY(i); p.setZ(i, .35 * Math.sin(Math.min(1, y / .9) * 1.57) + .02 * y); p.setX(i, p.getX(i) * (1 + y * .09)); } g.computeVertexNormals(); return g; })();
  const fallMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: `varying vec2 u; void main() { u = uv; vec4 p = vec4(position, 1.);
      #ifdef USE_INSTANCING
        p = instanceMatrix * p;
      #endif
      gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `varying vec2 u;\n${STIL.KOPF}\nvoid main() { float y = 1. - u.y, s = .5 + .5 * sin(u.x * 26. + sin(y * 9. - sZeit * 3.) * .8) * sin(y * 14. - sZeit * 7. + u.x * 9.);
      float a = smoothstep(0., .16, u.x) * smoothstep(1., .84, u.x) * (1. - smoothstep(.45, 1., y)) * .9;
      gl_FragColor = vec4(mix(sMitte, vec3(1.), .55 + .45 * s) + sLicht * .08, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });

  function meerInsel(i) {
    const g = new T.Group(), sa = i * 1.9 + .3;
    an(g, netz(verlauf(drehform([[5.1, -.5], [4.9, .02], [4.2, .3], [3, .48], [.01, .55]], .1, sa), "#e0a878", "#fff0cc", -.1, .4)));
    an(g, netz(verlauf(drehform([[3.6, .25], [3.75, .55], [3.2, .95], [1.8, 1.3], [.01, 1.4]], .13, sa + 1), "#25907e", "#b4e27a", .3, 1.3)));
    for (let k = 0; k < 4; k++) { const w = k / 4 * PI2 + sa, q = 1.1 + 1.3 * ((k * .37 + i * .3) % 1); an(g, i === 1 ? palme(k) : baum(k + i), Math.cos(w) * q, 1, Math.sin(w) * q, .95 + .4 * ((k * .61) % 1)).rotation.y = w * 2; }
    an(g, netz(ballen([[0, 0, 0, .7, .5], [.6, -.1, .2, .45, .35]], "#5a62a8", "#f0d8c8")), -3.6, .3, 2.2);
    blumen(g, 3, 1.28, sa);
    if (i === 2) {                                       // Leuchtturm
      const turm = new T.Group(); an(g, turm, 1.6, 1.1, -1);
      const rot = F("#ff6b6b"), weiss = F("#fff6ea");
      const t = new T.CylinderGeometry(.42, .7, 4.2, 22, 24).translate(0, 2.1, 0);
      an(turm, netz(faerbe(t, (x, y, z, c) => c.copy(Math.floor(y / .84) % 2 ? rot : weiss))));
      an(turm, netz(verlauf(new T.TorusGeometry(.5, .09, 8, 24).rotateX(Math.PI / 2), "#7a4a8a", "#7a4a8a", 0, 1)), 0, 4.2); an(turm, netz(new T.SphereGeometry(.34, 16, 12), lampe, false), 0, 4.55);
      an(turm, netz(verlauf(new T.SphereGeometry(.46, 18, 8, 0, PI2, 0, Math.PI / 2), "#e0485e", "#ff8a7a", 0, .4)), 0, 4.72);
    }
    an(g, netz(schaumGeo, schaumMat, false), 0, .16, 0, 5.4);
    return g;
  }
  function palme(k) {
    const g = new T.Group(), pfad = new T.QuadraticBezierCurve3(new T.Vector3(), new T.Vector3(.1, 1.3, 0), new T.Vector3(.7, 2.5, .1));
    an(g, netz(verlauf(new T.TubeGeometry(pfad, 10, .12, 8), "#8a5a5a", "#d8a078", 0, 2.4)));
    for (let i = 0; i < 7; i++) {
      const b = new T.SphereGeometry(1, 10, 6), p = b.attributes.position; for (let j = 0; j < p.count; j++) { const x = (p.getX(j) + 1) * .8; p.setXYZ(j, x, p.getY(j) * .07 + .35 * x - .42 * x * x, p.getZ(j) * .26 * (1 - x * .3)); } b.computeVertexNormals();
      const m = netz(verlauf(b, "#1f8a70", "#9fe07a", -.5, .1)); an(g, m, .7, 2.5, .1); m.rotation.y = i / 7 * PI2 + k;
    }
    return g;
  }
  const lampe = std({ color: "#fff2c4", emissive: "#ffcf6b", emissiveIntensity: 2.2 });

  // ---------- Hindernisse und Ringe ----------
  const BALLONS = [["#ff5e8a", "#ffd0dc", "#ffc93c"], ["#ffa63a", "#fff0cc", "#e8455a"], ["#6f5ce0", "#c9bcff", "#6fe0c8"], ["#17a89a", "#c8f4e4", "#ff7a6b"]];
  function ballonHuelle(farben) {
    const [a, b, band] = farben.map(F), P = 12, S = 4, R = 22, pos = [], col = [], idx = [], c = new T.Color();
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

  // ---------- Schlittenhang ----------
  const tanne = () => platz("tanne", 3, 90, (i) => {
    const g = new T.Group(), n = 4 + (i === 1 ? 1 : 0), schnee = F("#e6e8fb"), gruen = F("#1f7a78"), tief = F("#2c3a8c");
    an(g, netz(verlauf(new T.CylinderGeometry(.13, .2, .8, 8).translate(0, .4, 0), "#5a3a6a", "#9a6a78", 0, .8)));
    for (let k = 0; k < n; k++) {                        // hängende, gewellte Etagen mit Schnee obenauf
      const f = 1 - k / (n + .6), r = 1.35 * f, y = .55 + k * .72, h = 1.25 * (.6 + .4 * f), geo = new T.LatheGeometry([[r * .55, .1], [r, 0], [r * .97, .1], [r * .62, h * .42], [r * .25, h * .82], [.01, h]].map(([a, b]) => new T.Vector2(a, b)), 28), p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), q = Math.hypot(x, z) / r, w = Math.atan2(z, x), s = Math.sin(w * 7 + k * 1.7 + i) * q * q; p.setXYZ(j, x * (1 + s * .07), p.getY(j) - Math.max(0, s) * .16, z * (1 + s * .07)); }
      geo.computeVertexNormals();
      an(g, netz(faerbe(geo, (x, yy, z, c, nx, ny) => { const q = Math.hypot(x, z) / r, w = Math.atan2(z, x), d = ny > .12 ? Math.min(1, .12 + q * .75 + .2 * Math.sin(w * 7 + k * 1.7 + i)) : 0; c.copy(tief).lerp(gruen, Math.min(1, yy / h + .45)).lerp(schnee, d); })), 0, y);
    }
    return g;
  });
  const buckel = () => { const o = platz("buckel", 2, 90, (i) => { const g = new T.Group(), k = netz(verlauf(drehform([[1, -.05], [.9, .1], [.62, .26], [.3, .33], [.01, .345]], .1, i * 2, 26), "#c4ccf4", "#ffffff", 0, .3), matt, false); g.add(k); return g; }); o.scale.set(Z(.6, 1.5), Z(.6, 1.2), Z(.6, 1.3)); o.rotation.y = Z(0, 6); return o; };
  // Bergzug in Schichten: weiche Kämme mit Schnee, Lichtkante zur Sonne und Dunst am Fuß
  function bergkette() {
    const g = new T.Group();
    [[0, 62, 0, .04], [-26, 92, 2.3, .24], [-50, 124, 4.9, .46]].forEach(([z, h, sa, fern], nr) => {
      const N = 220, pos = [], hh = [], idx = [];
      for (let i = 0; i <= N; i++) { const x = (i / N - .5) * 640, k = x * .021 + sa, sp = 1 - Math.abs(Math.sin(k)), y = h * (.36 + .42 * sp * sp + .16 * (1 - Math.abs(Math.sin(k * 2.3 + sa))) + .05 * Math.sin(k * 5.1)); for (const [yy, q] of [[-4, 0], [y * .5, .5], [y, 1]]) { pos.push(x, yy, z); hh.push(q); } }
      for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
      const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("q", new T.Float32BufferAttribute(hh, 1)); geo.setIndex(idx); geo.userData.geteilt = true;
      const m = new T.ShaderMaterial({ uniforms: { ...STIL.U, uFern: { value: fern } }, side: T.DoubleSide,
        vertexShader: "attribute float q; varying float h; varying vec3 v, l; void main() { h = q; l = position; vec4 p = modelViewMatrix * vec4(position, 1.); v = p.xyz; gl_Position = projectionMatrix * p; }",
        fragmentShader: `uniform float uFern; varying float h; varying vec3 v, l;\n${STIL.KOPF}\nvoid main() { vec3 d = normalize(v), himmel = sHimmel(d);
          float falte = .5 + .5 * sin(l.x * .16 + sin(l.y * .13 + l.x * .05) * 1.6 + l.y * .1), schnee = smoothstep(.45, .7, h + .12 * sin(l.x * .21) + .1 * falte);
          vec3 c = mix(sSchatten * .62 + sOben * .2, mix(sMitte, vec3(1.), .5), schnee); c = mix(mix(c, sSchatten, .5), c, smoothstep(.25, .75, falte));
          c += sLicht * (.3 * smoothstep(.86, 1., h) + .22 * pow(sGegen(d), 3.));
          gl_FragColor = vec4(mix(c, himmel, clamp(uFern + .5 * (1. - smoothstep(.2, .7, h)), 0., 1.)), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` });
      const k = new T.Mesh(geo, m); k.renderOrder = -.2 - nr * .01; g.add(k);
    });
    return g;
  }

  // Schneehang: weiche Wehen mit bläulichen Mulden, Pistenrillen und Glitzer; die Fläche bleibt eben, nur Licht und Farbe sind gewellt
  function schneehang() {
    const m = std({ color: "#ffffff", roughness: .95 }); m.userData.eigen = true; m.customProgramCacheKey = () => "flug-schnee";
    m.onBeforeCompile = (s) => { STIL.haken(s);
      s.vertexShader = "varying vec2 vOrt;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vOrt = (modelMatrix * vec4(position, 1.)).xz;");
      s.fragmentShader = `varying vec2 vOrt;
        float wehe(vec2 p) { return .5 * sin(p.x * .23 + 1.6 * sin(p.y * .11)) + .32 * sin(p.y * .31 + 1.3 * sin(p.x * .17 + 2.)) + .18 * sin(p.x * .52 - p.y * .43); }
        float korn(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        ` + s.fragmentShader.replace("#include <color_fragment>", `
        float w0 = wehe(vOrt), wx = wehe(vOrt + vec2(.5, 0.)) - w0, wz = wehe(vOrt + vec2(0., .5)) - w0, weit = length(vViewPosition);
        float hang = clamp(.55 + wz * 3. - wx * 1.8, 0., 1.), piste = 1. - smoothstep(6.8, 8.4, abs(vOrt.x) + .5 * sin(vOrt.y * .3));
        vec3 schnee = mix(mix(sSchatten, sMitte, .3) * .52, vec3(.55, .53, .6), smoothstep(.15, .85, hang));
        schnee *= 1. - .16 * piste * smoothstep(.3, .9, sin(vOrt.x * 15.)) * exp(-weit * .05) - .04 * piste;
        vec2 z = floor(vOrt * 9.); float g = korn(z); schnee += sLicht * 1.1 * step(.985, g) * smoothstep(.35, .05, length(fract(vOrt * 9.) - .5)) * (.5 + .5 * sin(sZeit * 3. + g * 900.)) * exp(-weit * .06);
        diffuseColor.rgb = schnee;`); };
    const k = new T.Mesh(new T.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), m); k.receiveShadow = true; return k;
  }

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

  // ---------- Wolkenmeer: dicht an dicht liegende Wolkenkuppen aus einer vorgerechneten Höhenkarte ----------
  const KACHEL = 64;
  function wolkenHoehe() {
    const N = 256, h = new Float32Array(N * N), punkte = [];
    for (const [n, r, st] of [[46, 8.5, 1], [170, 4.4, .8], [520, 2.2, .52], [900, 1.2, .3]]) for (let i = 0; i < n; i++) punkte.push([Z(0, KACHEL), Z(0, KACHEL), r * Z(.75, 1.15), st * Z(.75, 1.1)]);
    const z = KACHEL / N, k = 5;
    for (const [px, py, r, st] of punkte) { const R = Math.ceil(r / z), cx = Math.floor(px / z), cy = Math.floor(py / z);
      for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot(i * z, j * z) / r; if (d >= 1) continue; const q = ((cy + j) & 255) * N + ((cx + i) & 255), v = Math.sqrt(1 - d * d) * st, a = h[q], m = Math.max(0, .16 - Math.abs(a - v)) / .16; h[q] = Math.max(a, v) + m * m * .16 * .25; } }
    const d = new Uint8Array(N * N * 4), H = (i, j) => h[(j & 255) * N + (i & 255)];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const nx = (H(i - 1, j) - H(i + 1, j)) * k, nz = (H(i, j - 1) - H(i, j + 1)) * k, l = Math.hypot(nx, 2 * z, nz); let ao = 0; for (const [a, b] of [[6, 0], [-6, 0], [0, 6], [0, -6], [12, 5], [-12, -5]]) ao += Math.max(0, H(i + a, j + b) - H(i, j));
      d.set([Math.min(255, h[j * N + i] * 210), (nx / l * .5 + .5) * 255, (nz / l * .5 + .5) * 255, 255 * Math.max(0, 1 - ao * .55)], (j * N + i) * 4);
    }
    const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  }
  function wolkenMeer() {
    const RASTER = 2, geo = new T.PlaneGeometry(260, 210, 260 / RASTER, 210 / RASTER).rotateX(-Math.PI / 2).translate(0, 0, -83);
    const m = new T.ShaderMaterial({ uniforms: { ...STIL.U, uHoehe: { value: wolkenHoehe() } },
      vertexShader: `uniform sampler2D uHoehe; varying vec3 w, v; varying float h; void main() { vec4 p = modelMatrix * vec4(position, 1.); h = texture2D(uHoehe, p.xz / ${KACHEL}.).r; p.y += (h - .85) * 5.2 + .5 * sin(p.x * .05 + p.z * .031); w = p.xyz; p = viewMatrix * p; v = p.xyz; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `uniform sampler2D uHoehe; varying vec3 w, v; varying float h; uniform vec3 sDunkel, sHell;\n${STIL.KOPF}\nvoid main() {
        vec4 t = texture2D(uHoehe, w.xz / ${KACHEL}.); vec2 q = t.gb * 2. - 1.; vec3 n = normalize(vec3(q.x, sqrt(max(.05, 1. - dot(q, q))), q.y)), nb = normalize((viewMatrix * vec4(n, 0.)).xyz), d = normalize(v);
        float l = clamp(dot(nb, sSonne) * .62 + dot(nb, sHoch) * .3 + .22, 0., 1.), tief = smoothstep(.15, .85, t.r) * (.45 + .55 * t.a);
        vec3 schatten = mix(sSchatten, sOben, .25) * .95 + sHorizont * .1, licht = mix(sHell, vec3(1.), .6);
        vec3 c = mix(schatten, mix(sHorizont, licht, .6), smoothstep(.08, .78, l) * (.35 + .65 * tief)); c = mix(c * .86, c, tief);
        float k = 1. - max(dot(nb, -d), 0.); c += sLicht * (k * k * .42 * smoothstep(-.1, .6, dot(nb, sSonne) + .25) + .18 * pow(sGegen(d), 5.));
        float f = 1. - exp(-pow(length(v) / 120., 2.1)); vec3 fern = sHorizont + sLicht * sHof * .45 * pow(sGegen(d), 6.);
        gl_FragColor = vec4(mix(c, fern, clamp(f, 0., 1.)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const k = new T.Mesh(geo, m); k.frustumCulled = false; k.userData.raster = RASTER; return k;
  }

  // ---------- Wasserfläche: weiche Wellen, helle Netze im Flachen, Glitzerbahn zur Sonne ----------
  function wasserFlaeche() {
    const m = new T.ShaderMaterial({ uniforms: { ...STIL.U },
      vertexShader: "varying vec3 w, v, o; void main() { vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; o = modelMatrix[3].xyz; p = viewMatrix * p; v = p.xyz; gl_Position = projectionMatrix * p; }",
      fragmentShader: `varying vec3 w, v, o;\n${STIL.KOPF}
      vec2 dreh(vec2 p, float a) { float s = sin(a), c = cos(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
      // Lichtnetz: gefaltete Sinuswellen
      float netz(vec2 p, float t) { float s = 0.; vec2 q = p; for (int i = 0; i < 3; i++) { q = dreh(q, .9) + vec2(sin(q.y * 1.1 + t), cos(q.x * 1.2 - t * .8)) * .6; s += abs(sin(q.x) * cos(q.y * .9)); } return s / 3.; }
      void main() {
        float weit = length(v), ruhe = exp(-weit * .016); vec3 d = v / weit; vec2 p = w.xz;
        vec2 g = vec2(0.); float t = sZeit;
        g += .10 * vec2(.8, .6) * cos(dot(p, vec2(.8, .6)) * .55 + t * 1.1); g += .09 * vec2(-.5, .86) * cos(dot(p, vec2(-.5, .86)) * .9 + t * 1.5);
        g += .10 * vec2(.95, -.3) * cos(dot(p, vec2(.95, -.3)) * 1.9 + sin(p.y * .7) + t * 2.1) * ruhe; g += .08 * vec2(.2, .98) * cos(dot(p, vec2(.2, .98)) * 3.1 + sin(p.x * 1.3 + t) + t * 2.6) * ruhe;
        vec3 n = normalize(vec3(-g.x, 1., -g.y)), nb = normalize((viewMatrix * vec4(n, 0.)).xyz);
        float fr = pow(1. - max(dot(nb, -d), 0.), 4.) * .8 + .04;
        vec3 spiegel = reflect(d, nb); spiegel -= sHoch * min(0., dot(spiegel, sHoch)) * 2.;
        float flach = .5 + .5 * sin(p.x * .05 + sin(p.y * .037) * 1.7) * sin(p.y * .043 + 1.);
        vec3 tief = mix(sOben * .62, sMitte * .55, .2), hell = mix(vec3(.03, .56, .55), sMitte, .22), c = mix(tief, hell, .3 + .5 * flach + dot(g, vec2(.9, .5)) * 1.6);
        float s = netz(p * .55, t * .5); c += (vec3(.5, .95, .85) * .5 + sLicht * .2) * smoothstep(.2, .03, s) * ruhe * (.25 + .5 * flach);
        c = mix(c, min(sHimmel(normalize(spiegel)), vec3(.95)), clamp(fr * .8, 0., 1.));
        float gl = max(dot(normalize(spiegel), sSonne), 0.); c += sLicht * (pow(gl, 120.) * 1.3 + pow(gl, 14.) * .1);
        // weicher Schatten unter dem Boot
        vec2 b = (p - o.xz - vec2(-.25, .5)) * vec2(.62, .3); c *= 1. - .42 * exp(-dot(b, b) * 1.6);
        float f = 1. - exp(-pow(weit / 125., 2.)); vec3 fern = sHorizont + sLicht * sHof * .45 * pow(sGegen(d), 6.);
        gl_FragColor = vec4(mix(c, fern, clamp(f, 0., 1.)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    return new T.Mesh(new T.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), m);
  }

  // Brennerflammen flackern
  const luftSchritt = (t) => { flammeMat.emissiveIntensity = 2.4 + Math.sin(t * 17) * .5 + Math.sin(t * 41) * .4; };
  const felsig = () => platz("insel", 3, 24, felsInsel), imMeer = () => platz("meerInsel", 3, 24, meerInsel);
  const insel = (meer = false) => { const o = meer ? imMeer() : felsig(); o.scale.setScalar(Z(.7, 1.3)); o.rotation.y = meer ? Z(0, 6) : Z(-.5, .5); return o; };
  return { luftSchritt, bugMat, kielMat, backen, platz, sammeln, schwarm, ring, heissluftballon, gewitter, voegel, insel, regenbogen, wolkenMeer, wasserFlaeche, pylone, boje, bojenBlinken, tanne, buckel, bergkette, schneehang };
}

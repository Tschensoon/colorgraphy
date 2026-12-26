// Sonderphase „Entenparade“: im Park laufen Küken herum. Wer sie einsammelt, hat sie als Schlange hinter sich, am Teich hüpfen alle ins Wasser.
// Läuft die Figur in die eigene Schlange, büxen die Küken dahinter aus. Den Rahmen stellt lauf.js, Abschnitt „Zusatzlevel“.
export function enten(K) {
  const { THREE: T, W, handy, kamera } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const ZIELE = [20, 30], MAX = 48, BX = 6.6, ZN = -7.4, ZS = 6.6, TEICH = { x: 0, z: -3.6, r: 2.35 }, UFER = TEICH.r + .95, ABSTAND = .52, LOS = 4, NAH = UFER + 2;   // NAH: so weit vom Teich zählt die Schlange bei Zeitende noch
  const BUNT = ["#ff6b8a", "#ffc93c", "#7c5ce0", "#5fb8e8", "#ff9a4a"];
  const gruppe = new T.Group(); gruppe.visible = false;
  const Z = { x: 0, z: 4, dreh: 0, tempo: 0, spur: [], schlange: [], kueken: [], da: 0, bad: [], sperre: 0, hopp: 0, wurf: 0, schluss: -1, neu: 0, kx: 0, kz: 3 };
  const stock = K.knueppel(), v = new T.Vector3(), q = new T.Quaternion(), eu = new T.Euler(0, 0, 0, "YXZ"), sk = new T.Vector3(), m4 = new T.Matrix4();
  // Hindernisse: [x, z, Radius]
  const FEST = [[3.3, 3.5, .62], [-3.2, 4.4, .5]];
  let netz = null, schattenN = null, mama = null, wasser = null, ringe = [];

  function kueken(b) {                                    // ein Küken: Körper, Kopf, Schnabel, Bürzel, Füße; schaut nach -z
    b.add(kugel(.2, 10, 7), "#ffb92e", { y: .22, sz: 1.22, sy: .92, oben: "#fff08a", ao: .25, art: 3 }).add(kugel(.145, 9, 7), "#ffc93c", { y: .45, z: -.13, oben: "#fff4a0", ao: .05, art: 3 });
    b.add(kugel(.055, 6, 4), "#ff7a2e", { y: .43, z: -.275, sy: .5, sz: 1.25, ao: 0 }).add(new T.ConeGeometry(.07, .15, 7), "#ffc93c", { y: .3, z: .25, rx: .85, oben: "#fff08a", ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.026, 6, 4), "#2a2448", { x: s * .075, y: .48, z: -.245, ao: 0 }).add(kugel(.009, 4, 3), "#ffffff", { x: s * .07, y: .49, z: -.268, ao: 0 }).add(kugel(.1, 7, 5), "#ffb42a", { x: s * .175, y: .24, z: .02, sx: .4, sz: 1.3, rx: .25, oben: "#ffe676", ao: .1 }).add(kugel(.05, 5, 4), "#ff8a3a", { x: s * .08, y: .02, z: -.05, sy: .4, sz: 1.5, ao: 0 });
    b.add(new T.ConeGeometry(.018, .07, 5), "#ffe066", { y: .6, z: -.12, rx: .4, ao: 0 });
  }
  function bauen() {
    const b = new Bau(), gl = new Bau(), hinten = new Bau(), fest = W.weihnachten, tx = TEICH.x, tz = TEICH.z, C = new T.Color();
    gruppe.add(SO.aussicht(new T.CylinderGeometry(70, 70, 150, 40, 1, true, Math.PI * .5, Math.PI).translate(0, 40, 0), { ...SO.AUSSICHT.tag, ort: [.2, .24] }));
    // Wiese mit Weg rund um den Teich
    const wegAn = (x, z) => { const r = Math.hypot(x - tx, z - tz), a = Math.abs(r - UFER - .35) - .62, w = Math.abs(x - Math.sin(z * .55) * .7) - .62; return Math.min(a, z > tz + UFER ? w : 9); };
    gruppe.add(new Bau().add(new T.PlaneGeometry(60, 60, 84, 84).rotateX(-Math.PI / 2), "#62b45e", { y: 0, ao: 0, fn: (f, o) => { f.lerp(C.set("#c4e070"), (.5 + .5 * Math.sin(o.x * .9 + Math.sin(o.z * .7) * 1.6)) * .5); const w = wegAn(o.x, o.z) + Math.sin(o.x * 5 + o.z * 3) * .06; if (w < .25) f.lerp(C.set("#f2dcae"), Math.min(1, (.25 - w) / .3)); } }).netz(M.matt, false));
    // Teich: Ufersteine, Wasser mit laufenden Ringen, Seerosen, Schilf
    for (let i = 0; i < 34; i++) { const w = i / 34 * Math.PI * 2, r = TEICH.r + .1 + Math.sin(i * 3.1) * .05, s = .2 + (i * 7 % 5) * .025; b.add(kugel(s, 8, 6), i % 3 ? "#a79fc4" : "#c4b4c8", { x: tx + Math.cos(w) * r, y: .04, z: tz + Math.sin(w) * r, sy: .62, ry: i, oben: "#f0e6e4", art: 5, ao: .3 }); }
    wasser = new T.Mesh(new T.CircleGeometry(TEICH.r, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { zeit: W.stil.U.sZeit, tief: { value: C.clone().set("#1f8fb8") }, hell: { value: C.clone().set("#8ee6e0") } }, vertexShader: "varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 p; uniform float zeit; uniform vec3 tief, hell; void main() { float r = length(p), a = sin(p.x * 3.1 + zeit * .9 + sin(p.y * 2.3 - zeit * .6) * 1.4) * sin(p.y * 3.7 - zeit * .7 + sin(p.x * 1.9 + zeit * .5) * 1.3), ring = smoothstep(.93, 1., sin(r * 9. - zeit * 2.2)) * smoothstep(2.4, .6, r) * .25;
        vec3 f = mix(tief, hell, .28 + .5 * smoothstep(.8, 2.35, r) + .16 * a + ring); f += vec3(1., .96, .85) * smoothstep(.72, .95, a) * .5; f = mix(f, vec3(1.), smoothstep(2.18, 2.34, r + .04 * sin(atan(p.y, p.x) * 14. + zeit * 1.5)) * .55); gl_FragColor = vec4(f, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); wasser.position.set(tx, .05, tz); gruppe.add(wasser);
    for (const [x, z, s] of [[-1.5, .9, .3], [-1.1, 1.35, .22], [1.6, -.9, .32], [1.2, -1.4, .2], [1.75, .5, .2]]) { gl.add(new T.CircleGeometry(s, 16, .3, 5.7).rotateX(-Math.PI / 2), "#3f9f6a", { x: tx + x, y: .075, z: tz + z, oben: "#3f9f6a", ao: 0 }); if (s > .28) for (let i = 0; i < 7; i++) gl.add(kugel(.06, 7, 5), "#ff9fc0", { x: tx + x + Math.cos(i * .9) * .055, y: .13, z: tz + z + Math.sin(i * .9) * .055, sy: 1.3, oben: "#fff0f6", ao: 0 }); }
    for (let i = 0; i < 16; i++) { const w = 3.6 + (i % 8) * .1 + (i > 7 ? 1.75 : 0), r = TEICH.r - .05 + (i % 3) * .12, h = .8 + (i * 5 % 4) * .16, x = tx + Math.cos(w) * r, z = tz + Math.sin(w) * r; b.add(new T.CylinderGeometry(.012, .02, h, 5), "#4f9f5a", { x, y: h / 2, z, rz: Math.sin(i * 3) * .1, oben: "#a8d86a", ao: 0 }); if (i % 2) b.add(kapsel(.04, .16, 7), "#9a5a3a", { x: x - Math.sin(i * 3) * .05, y: h, z, oben: "#c8845a", ao: 0 }); }
    // Hecke, Bäume (alle am Rand, sonst verdecken die Kronen Figur und Küken), Bank, Laterne, Pilze
    for (let i = 0; i < 17; i++) { const s = Math.sin(i * 2.7) * .5 + .5; hinten.add(SO.busch(.85, i * 1.7, 2, .15), "#2f8a5c", { x: -8.8 + i * 1.1, y: .55, z: -9.4 + s * .3, sy: .95 + s * .15, oben: s > .5 ? "#c4e070" : "#98d070", ao: .45 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b.add(SO.busch(.8, i * 2.3 + s, 2, .15), "#2f8a5c", { x: s * (8.1 + Math.sin(i * 3) * .15), y: .48, z: -8.4 + i * 1.35, oben: i % 2 ? "#c4e070" : "#98d070", ao: .45 });
    for (const [x, z, s, u, o] of [[-7.7, .6, 1, "#2f9a6a", "#d0ee7c"], [7.8, -.4, 1.08, "#e0608a", "#ffd0dc"], [-7.8, -6.4, 1.15, "#e0608a", "#ffc4d4"], [7.9, -6.8, 1.2, "#2f9a6a", "#d0ee7c"], [-9.6, -12, 2, "#3f9a70", "#c8e87c"], [9, -13, 2.1, "#e8864a", "#ffe08a"], [1.5, -14, 1.9, "#3f9a70", "#d8ec84"]]) SO.baum(z < -9 ? hinten : b, x, z, s, u, o, "#8a5a5a", x);
    { const m = SO.matrix(3.3, 0, 3.5, -.5); for (let i = 0; i < 3; i++) b.add(rbox(1.5, .06, .14, .025, 1), "#e8935a", { in: m, y: .46, z: -.16 + i * .16, oben: "#ffc890", art: 2, ao: 0 }); for (let i = 0; i < 2; i++) b.add(rbox(1.5, .14, .05, .02, 1), "#e8935a", { in: m, y: .68 + i * .2, z: .24 + i * .03, oben: "#ffc890", art: 2, ao: 0 }); for (const s of [-1, 1]) b.add(rbox(.08, .46, .42, .03, 1), "#5a78c8", { in: m, x: s * .6, y: .23, oben: "#9ab8f0" }).add(rbox(.07, .55, .06, .02, 1), "#5a78c8", { in: m, x: s * .6, y: .7, z: .29, oben: "#9ab8f0" }); }
    b.add(rzyl(.16, .1, .2, .04, 14), "#5a5aa8", { x: -3.2, y: .1, z: 4.4 }).add(rzyl(.05, .045, 2.3, .02, 10), "#5a5aa8", { x: -3.2, y: 1.2, z: 4.4, oben: "#8a8ad8" }); gl.add(kugel(.2, 16, 12), "#ffe6a0", { x: -3.2, y: 2.5, z: 4.4, oben: "#fffbe0", ao: 0 }).add(new T.ConeGeometry(.24, .16, 14), "#5a5aa8", { x: -3.2, y: 2.72, z: 4.4, ao: 0 });
    for (const [x, z] of [[-6.2, 2.7], [-6, 3], [6.3, 1.8], [6.1, -3], [-6.6, -2.4]]) gl.add(rzyl(.05, .04, .18, .02, 9), "#fff4e0", { x, y: .09, z, ao: .2 }).add(kugel(.13, 12, 8), "#f2505e", { x, y: .18, z, sy: .72, oben: "#ff9a8a", ao: 0 });
    // Wegweiser zum Teich
    b.add(rzyl(.05, .045, 1.1, .02, 9), "#d98a5a", { x: 1.45, y: .55, z: 1.2, art: 2 }); gl.add(rbox(.8, .34, .07, .03, 1), "#fff4e0", { x: 1.45, y: 1.05, z: 1.24, rz: .08, ao: 0 }).add(kugel(.09, 12, 9), "#ffc93c", { x: 1.36, y: 1.04, z: 1.3, sz: .3, sx: 1.4, ao: 0 }).add(kugel(.06, 10, 8), "#ffc93c", { x: 1.5, y: 1.13, z: 1.3, sz: .3, ao: 0 }).add(kugel(.028, 7, 5), "#ff7a2e", { x: 1.575, y: 1.125, z: 1.3, sz: .4, ao: 0 });
    gruppe.add(b.netz(M.matt), gl.netz(M.glanz), hinten.netz(M.matt, false));   // hintere Hecke und ferne Bäume ohne Schatten
    const frei = (x, z) => wegAn(x, z) < .3 || Math.hypot(x - tx, z - tz) < TEICH.r + .35;
    gruppe.add(SO.gras((handy ? 620 : 1600) * (fest ? .8 : 1) | 0, [-7.8, 7.8, -8.8, 7.6], { unten: "#3f9a58", oben: "#d4ec70", hoch: .2, halme: 7, frei }));
    gruppe.add(SO.blumen(handy ? 110 : 260, [-7.6, 7.6, -8.6, 7.2], undefined, { hoch: .2, gross: .062, frei }));
    if (fest) { const t = W.weihnachtsbaum(); t.position.set(-6.7, 0, -8.2); t.scale.setScalar(.8); gruppe.add(t); }
    // Entenmama auf dem Teich
    const e = new Bau(); e.add(kugel(.42, 18, 14), "#f4e6dc", { y: .16, sz: 1.4, sy: .78, oben: "#ffffff", ao: .25, art: 3 }).add(kapsel(.12, .3, 10), "#f8ece2", { y: .5, z: -.38, rx: .15, oben: "#ffffff", ao: 0 }).add(kugel(.19, 14, 11), "#fff4ea", { y: .78, z: -.44, oben: "#ffffff", ao: 0 }).add(kugel(.08, 9, 7), "#ff8a2e", { y: .75, z: -.66, sy: .5, sz: 1.5, ao: 0 }).add(new T.ConeGeometry(.15, .3, 8), "#ffffff", { y: .34, z: .6, rx: .9, ao: 0 });
    for (const s of [-1, 1]) e.add(kugel(.22, 12, 9), "#f0dfd6", { x: s * .33, y: .25, z: .06, sx: .35, sz: 1.7, rx: .2, oben: "#ffffff", ao: .1 }).add(kugel(.03, 7, 6), "#2a2448", { x: s * .1, y: .83, z: -.59, ao: 0 }); e.add(new T.TorusGeometry(.13, .035, 7, 16), "#ff6b8a", { y: .58, z: -.4, rx: Math.PI / 2 + .1, ao: 0 });
    mama = e.netz(M.matt); gruppe.add(mama);
    const k = new Bau(); kueken(k); netz = new T.InstancedMesh(k.geo(), M.matt, MAX); netz.receiveShadow = true; netz.frustumCulled = false; gruppe.add(netz); { const f = new T.SphereGeometry(.25, 7, 6).scale(.9, 1.2, 1.15).translate(0, .3, -.02); schattenN = new T.InstancedMesh(f, new T.MeshBasicMaterial(), MAX); schattenN.instanceMatrix = netz.instanceMatrix; schattenN.castShadow = true; schattenN.frustumCulled = false; schattenN.layers.set(1); gruppe.add(schattenN); }   // Schatten aus einer einfachen Form (Ebene 1)
     for (let i = 0; i < MAX; i++) netz.setMatrixAt(i, m4.makeScale(0, 0, 0));
    for (let i = 0; i < MAX; i++) Z.kueken.push({ i, art: "weg", x: 0, y: 0, z: 0, dreh: 0, t: 0, ph: i * 1.7, vx: 0, vz: 0, s: 0 });
    // Pfeil über dem Teich, wenn die Schlange lang genug ist
    ringe = [new T.Mesh(new T.RingGeometry(UFER - .12, UFER + .05, 56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#fff2a0", transparent: true, opacity: 0, depthWrite: false }))]; ringe[0].position.set(tx, .03, tz); gruppe.add(ringe[0]);
    gruppe.updateMatrixWorld(true);
  }
  const freiHier = (x, z) => Math.abs(x) < BX - .4 && z > ZN + .5 && z < ZS - .4 && Math.hypot(x - TEICH.x, z - TEICH.z) > UFER + .9 && FEST.every(f => Math.hypot(x - f[0], z - f[1]) > f[2] + .5);
  // Küken schlüpfen dort, wo man sie sieht. Wer aus dem Bild trippelt, verschwindet nach kurzer Zeit und schlüpft wieder in der Nähe.
  const blickX = () => Math.min(6, kamera.aspect * 5), imBild = (k, rand) => Math.abs(k.x - Z.kx) < blickX() + rand && k.z - Z.kz > -6.5 - rand && k.z - Z.kz < 3 + rand;
  function schluepfen() {
    const k = Z.kueken.find(o => o.art === "weg"); if (!k) return;
    for (let t = 0; t < 60; t++) { k.x = Z.kx + (Math.random() * 2 - 1) * blickX(); k.z = Z.kz - 6.5 + Math.random() * 9.5; if (freiHier(k.x, k.z) && Math.hypot(k.x - Z.x, k.z - Z.z) > 2.4) break; if (t === 59) return; }
    Object.assign(k, { art: "frei", y: 0, vx: 0, vz: 0, t: Math.random() * 2, dreh: Math.random() * 6.28, s: 0, immun: 0, fern: 0 });
  }
  // eins hüpft vom Ufer in den Teich, je länger die Parade, desto mehr gibt jedes
  function insWasser(k, n, warte = 0) {
    Object.assign(k, { art: "huepft", h: -warte, ax: k.x, az: k.z, nr: Z.da, p: 30 + Math.min(12, n) * 5 }); Z.da++; K.R.enten = Math.max(K.R.enten || 0, Z.da); K.lohn(k.p, n % 2);
  }
  const zahlen = (k) => { v.set(k.x, 1.1, k.z); K.zahl(`+${k.p}`, v, "#ffd23f"); };
  const spurOrt = (d) => { const n = d / .06, i = Math.min(Z.spur.length - 1, Math.floor(n)); return Z.spur[Math.max(0, i)]; };

  return {
    id: "enten", name: "Entenparade", zeichen: "🐥", dauer: 40, lied: 2, licht: "park", gruppe, bauen,
    stimmung: { farbe: "#fffaf0", saett: 1.1, kontrast: 1.1, glanz: .35, licht: 1.9, himmel: .9 },
    ansage: "Im Park sind die Küken ausgebüxt …", start: ["Entenparade!", "Sammle Küken ein und bring sie zum Teich"],
    tipp: handy ? "Zieh dahin, wo du laufen willst" : "Pfeiltasten oder Maus ziehen", nurGedrueckt: true,
    ziele: ZIELE, wert: () => Z.da, zielText: (stufe) => `${ZIELE[stufe - 1]} Küken im Teich!`, zielOrt: () => v.set(TEICH.x, 1.4, TEICH.z),
    anzeige: () => `🐥 ${Z.da} von ${K.ziel}${Z.da >= K.ziel ? " ✓" : Z.schlange.length ? `  +${Z.schlange.length}` : ""}`,
    ziehen: stock.ziehen, loslassen: stock.loslassen,
    beginnen() {
      stock.neu(0, -1); for (const k of Z.kueken) { k.art = "weg"; k.s = 0; }
      Object.assign(Z, { x: 0, z: 4.6, dreh: 0, tempo: 0, spur: [], schlange: [], da: 0, bad: [], sperre: 0, wurf: 0, schluss: -1, neu: 0, kx: 0, kz: 4, warte: 0, serie: 0, ruf: false });
      for (let i = 0; i < 400; i++) Z.spur.push([Z.x, Z.z + i * .06]);
      for (let i = 0; i < LOS; i++) schluepfen(); K.R.enten = K.R.enten || 0;
    },
    enden() {},
    schritt(dt, spielt) {
      if (Z.schluss >= 0) Z.schluss += dt; Z.sperre -= dt; Z.wurf = Math.max(0, Z.wurf - dt * 1.6);
      const [rx, rz] = stock.richtung(), soll = Math.atan2(-rx, -rz); let d = Math.atan2(Math.sin(soll - Z.dreh), Math.cos(soll - Z.dreh));
      if (spielt) Z.dreh += Math.max(-7.5 * dt, Math.min(7.5 * dt, d * Math.min(1, dt * 14)));
      Z.tempo += ((spielt ? 3.7 : 0) - Z.tempo) * Math.min(1, dt * 6);
      let x = Z.x - Math.sin(Z.dreh) * Z.tempo * dt, z = Z.z - Math.cos(Z.dreh) * Z.tempo * dt;
      x = Math.max(-BX, Math.min(BX, x)); z = Math.max(ZN, Math.min(ZS, z));
      for (const [fx, fz, fr] of [...FEST, [TEICH.x, TEICH.z, TEICH.r + .05]]) { const ax = x - fx, az = z - fz, w = Math.hypot(ax, az), r = fr + .3; if (w < r && w > 1e-3) { x = fx + ax / w * r; z = fz + az / w * r; } }
      Z.x = x; Z.z = z; let kopf = Z.spur[0], w = Math.hypot(x - kopf[0], z - kopf[1]);
      while (w >= .06) { kopf = [kopf[0] + (x - kopf[0]) / w * .06, kopf[1] + (z - kopf[1]) / w * .06]; Z.spur.unshift(kopf); w -= .06; } if (Z.spur.length > 520) Z.spur.length = 520;
      // Küken: freie trippeln umher, eingesammelte folgen der Spur, fertige schwimmen
      Z.schlange.forEach((k, i) => { const o = spurOrt(.62 + i * ABSTAND), e = Math.min(1, dt * 11), ax = o[0] - k.x, az = o[1] - k.z; k.x += ax * e; k.z += az * e; if (Math.hypot(ax, az) > .03) { const s = Math.atan2(-ax, -az); k.dreh += Math.atan2(Math.sin(s - k.dreh), Math.cos(s - k.dreh)) * Math.min(1, dt * 10); } });
      for (const k of Z.kueken) {
        k.t += dt; if (k.art !== "weg") k.s = Math.min(1, k.s + dt * 4);
        if (k.art === "frei") {
          if ((k.fern = imBild(k, 1) ? 0 : k.fern + dt) > .8) { k.art = "weg"; k.s = 0; continue; }
          k.immun -= dt; k.vx *= 1 - Math.min(1, dt * 2.5); k.vz *= 1 - Math.min(1, dt * 2.5);
          if (Math.sin(k.t * 1.3 + k.ph) > .2) { k.dreh += Math.sin(k.t * 2 + k.ph) * dt * 1.6; k.vx += -Math.sin(k.dreh) * dt * 2; k.vz += -Math.cos(k.dreh) * dt * 2; }
          const nx = k.x + k.vx * dt, nz = k.z + k.vz * dt; if (freiHier(nx, nz) || k.immun > 0) { k.x = Math.max(-BX, Math.min(BX, nx)); k.z = Math.max(ZN, Math.min(ZS, nz)); } else { k.dreh += 2.4; k.vx *= -.5; k.vz *= -.5; }
          if (spielt && k.immun <= 0 && Math.hypot(k.x - Z.x, k.z - Z.z) < .85) { k.art = "folgt"; Z.schlange.push(k); K.T.stern(Z.schlange.length); K.lohn(20, 0); v.set(k.x, .7, k.z); K.funkeln(v, "#ffe066", 3); }
        } else if (k.art === "huepft") {                  // Bogen vom Ufer ins Wasser
          if (k.h < 0 && (k.h += dt) >= 0) { k.h = 0; zahlen(k); K.T.stern(k.nr % 12); } if (k.h < 0) continue;   // wartet am Ufer auf seinen Sprung
          k.h += dt / Math.max(.55, Math.hypot(k.ax - TEICH.x, k.az - TEICH.z) * .15); const u = Math.min(1, k.h), ort = badOrt(k); k.x = k.ax + (ort[0] - k.ax) * u; k.z = k.az + (ort[1] - k.az) * u; k.y = Math.sin(u * Math.PI) * 1.3 + .02 * u; k.dreh = Math.atan2(-(ort[0] - k.ax), -(ort[1] - k.az));
          if (u >= 1) { k.art = "schwimmt"; v.set(k.x, .15, k.z); K.funkeln(v, "#c8f4ff", 4); }
        } else if (k.art === "schwimmt") { const o = badOrt(k), e = Math.min(1, dt * 5); k.dreh = o[2]; k.x += (o[0] - k.x) * e; k.z += (o[1] - k.z) * e; k.y = Math.sin(k.t * 3 + k.ph) * .02 - .06; }
      }
      if (!spielt) return;
      // am Ufer hüpft eins nach dem anderen hinein
      if (Math.hypot(Z.x - TEICH.x, Z.z - TEICH.z) < UFER + .25 && Z.schlange.length) {
        if ((Z.warte -= dt) <= 0) {
          Z.warte = .085; const k = Z.schlange.shift(), n = ++Z.serie; insWasser(k, n); zahlen(k); K.T.stern(n);
          if (n >= 8 && !Z.schlange.length && !ZIELE.some(z => Z.da >= z && Z.da - n < z)) K.meldung(`Parade mit ${n} Küken!`, "");
        }
      } else Z.serie = 0;
      // in die eigene Schlange gelaufen: ab dort büxen sie aus
      if (Z.sperre <= 0) for (let i = 5; i < Z.schlange.length; i++) { const k = Z.schlange[i]; if (Math.hypot(k.x - Z.x, k.z - Z.z) < .4) {
        const frei = Z.schlange.splice(i); for (const f of frei) { const w2 = Math.random() * 6.28; Object.assign(f, { art: "frei", vx: Math.cos(w2) * 4.5, vz: Math.sin(w2) * 4.5, dreh: w2, immun: .8, t: Math.random() * 3 }); }
        Z.sperre = 1.2; Z.wurf = 1; K.T.stolpern(); K.meldung("Hoppla!", frei.length > 1 ? `${frei.length} Küken büxen aus` : "Ein Küken büxt aus"); break; } }
      if ((Z.neu -= dt) <= 0) { const da = Z.kueken.reduce((m, k) => m + (k.art === "frei" && imBild(k, 0)), 0); if (da < LOS) schluepfen(); Z.neu = da < 2 ? .6 : 1.1; }   // wird es leer im Bild, kommt schneller Nachschub
      if (!Z.ruf && K.uhr() > this.dauer - 8 && Z.schlange.length && Math.hypot(Z.x - TEICH.x, Z.z - TEICH.z) > NAH) { Z.ruf = true; K.meldung("Ab zum Teich!", "Gleich ist die Zeit um"); K.T.ducken(); }
    },
    schluss() {                                           // Lohn und Fanfare für die Ziele kommen aus lauf.js, das den Wert gleich danach noch einmal prüft
      Z.schluss = 0; const n = Z.schlange.length;
      // Zeit um, aber nah am Teich: die Schlange zählt noch und hüpft hinein, während gejubelt wird
      if (n && Math.hypot(Z.x - TEICH.x, Z.z - TEICH.z) < NAH) { const takt = Math.min(.085, 1.6 / n); Z.schlange.forEach((k, i) => insWasser(k, i + 1, .15 + i * takt)); Z.schlange = []; }
      if (Z.da < ZIELE[0]) K.T.booster(); K.meldung(`${Z.da} Küken im Teich`, Z.da < ZIELE[0] ? `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's` : "Weiter geht's");
      return 3.6;
    },
    bild(dt, t) {
      for (const k of Z.kueken) {
        if (k.art === "weg" && !k.s) { m4.makeScale(0, 0, 0); netz.setMatrixAt(k.i, m4); continue; }
        const lauf = k.art === "folgt" ? 1 : k.art === "frei" ? Math.min(1, Math.hypot(k.vx, k.vz) * 1.6) : 0, y = k.art === "huepft" || k.art === "schwimmt" ? k.y : Math.abs(Math.sin(t * 11 + k.ph)) * .07 * lauf;
        eu.set(k.art === "huepft" ? -.3 + Math.max(0, k.h) * .7 : 0, k.dreh, Math.sin(t * 11 + k.ph) * .2 * lauf); q.setFromEuler(eu); const s = 1.12 * k.s * (2 - k.s); m4.compose(v.set(k.x, y, k.z), q, sk.set(s, s * (1 + .06 * Math.sin(t * 22 + k.ph) * lauf), s)); netz.setMatrixAt(k.i, m4);
      }
      netz.count = schattenN.count = 1 + Z.kueken.reduce((m, k) => k.art === "weg" ? m : Math.max(m, k.i), 0); netz.instanceMatrix.needsUpdate = true;
      const mw = t * .28; mama.position.set(TEICH.x + Math.cos(mw) * 1.15, .02 + Math.sin(t * 1.7) * .02, TEICH.z + Math.sin(mw) * 1.15); mama.rotation.set(0, -mw + Math.PI, Math.sin(t * 1.3) * .03);
      ringe[0].material.opacity += (((Z.schlange.length >= 4 || Z.ruf && Z.schlange.length) && Z.schluss < 0 ? .45 + .3 * Math.sin(t * 6) : 0) - ringe[0].material.opacity) * Math.min(1, dt * 6);
      const f = K.spieler, g = f.gruppe, ende = Z.schluss >= 0; if (ende) Z.dreh += Math.atan2(Math.sin(Math.PI - Z.dreh), Math.cos(Math.PI - Z.dreh)) * Math.min(1, dt * 4);
      g.position.set(Z.x, ende ? Math.abs(Math.sin(t * 8)) * .16 : 0, Z.z); g.rotation.set(0, Z.dreh, Math.sin(Z.wurf * 20) * Z.wurf * .15); g.scale.setScalar(.92);
      K.haltung(ende ? "jubel" : Z.tempo > .5 ? "lauf" : "steht", t);
      // Kamera: feste Richtung schräg von oben, folgt weich und bleibt über dem Park
      const hoch = kamera.aspect < .8, e = ende ? Math.min(1, Z.schluss / 1.3) : 0, H = hoch ? 9.4 : 8, D = hoch ? 6.4 : 7, fov = hoch ? 50 : 46;
      Z.kx += (Z.x * .82 - Z.kx) * Math.min(1, dt * 5); Z.kz += (Math.max(-5, Z.z) - Z.kz) * Math.min(1, dt * 5);
      kamera.position.set(Z.kx, H - e * 3, Z.kz + D - e * .6); K.wackeln(dt); kamera.lookAt(Z.kx, .4 + e * .4, Z.kz - .9 + e * .5); K.sichtfeld(fov, dt);
      this.ort = [Z.kx, Z.kz - 1.5];
    },
    hoch: 0, weit: handy ? 7.5 : 11, ort: [0, 0], stand: Z,
  };
  // Platz im Teich: die Küken schwimmen in zwei Ringen hinter der Mama her
  function badOrt(k) {
    const innen = k.nr % 3 === 2, t = performance.now() / 1000 * .28, r = innen ? .55 : k.nr % 2 ? 1.95 : 1.62, w = t - .55 - (innen ? Math.floor(k.nr / 3) * .75 : k.nr * .29);
    return [TEICH.x + Math.cos(w) * r, TEICH.z + Math.sin(w) * r, -w + Math.PI];
  }
}

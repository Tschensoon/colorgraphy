// Sonderphase „Burgen-Katapult“: In der Turnhalle steht eine Burg aus Bauklötzen. Mit der Schleuder fliegen Kissen hinein, vier Schüsse für alle Sterne. Bleibt eins übrig, ist das zweite Ziel geschafft.
// Die Klötze sind starre Kästen mit eigener kleiner Physik: Ecken gegen Boden und Kästen, dazu eine Stützprüfung für alles, was noch steht.
// Den Rahmen (Zeit, Blende, Anzeige, Licht) stellt lauf.js, Abschnitt „Zusatzlevel“.
export function burg(K) {
  const { THREE: T, W, handy, kamera } = K, SO = W.sonder, { M, Bau, rbox, rzyl, kugel, kapsel } = SO;
  const SCHUSS = 4, G = 13, MATTE = .125, SZ = 8.2, SH = 1.32, FLUG = .72, KR = .42;   // MATTE = Oberkante der Matte, SZ/SH = Ort der Schleuder, KR = Kissenradius
  const HOLZ = ["#f6b05e", "#ff7a6a", "#58b8e8", "#6fc88a", "#ffcf4a", "#a88af0", "#ff9ac0"], KISSEN = ["#ff6b7f", "#5fb8e8", "#ffc93c", "#7cc65a"];   // ein Kissen je Schuss
  // Halbe Maße je Klotzart
  const ART = { saeule: [.24, .55, .28], balken: [.76, .15, .36], wuerfel: [.3, .3, .3], ziegel: [.5, .25, .24], dach: [.76, .36, .34], spitze: [.36, .42, .36], stern: [.23, .23, .1] };
  const PLATZ = { stern: 8, ziegel: 26 };   // Klötze je Netz, sonst 16; mehr darf keine Burg brauchen
  const gruppe = new T.Group(); gruppe.visible = false;
  const Z = { k: [], schuss: 0, sterne: 0, alle: 0, zug: { x: 0, y: 0 }, zieht: false, flug: null, lade: 0, ruhe: 0, schluss: -1, wach: 0, vorbei: false, kissenNr: 0, jubel: 0, kx: 0, burg: Math.floor(Math.random() * 5) };   // burg: Nummer in BURGEN, nie zweimal hintereinander dieselbe
  const v = new T.Vector3(), a = new T.Vector3(), b3 = new T.Vector3(), n = new T.Vector3(), r1 = new T.Vector3(), r2 = new T.Vector3(), rel = new T.Vector3(), tan = new T.Vector3(), q = new T.Quaternion(), qi = new T.Quaternion(), m4 = new T.Matrix4(), sk = new T.Vector3(1, 1, 1), dq = new T.Quaternion();
  const netze = {}; let kissenN = [], gummi = [], punkte = null, treffer = null, sack = null;

  function bauen() {
    gruppe.add(SO.halle(W));
    const formen = {
      saeule: (b) => b.add(rbox(.48, 1.1, .56, .05, 1), "#ffffff", { art: 2, ao: .2 }), balken: (b) => b.add(rbox(1.52, .3, .72, .05, 1), "#ffffff", { art: 2, ao: .15 }),
      wuerfel: (b) => { b.add(rbox(.6, .6, .6, .05, 1), "#ffffff", { art: 2, ao: .15 }); for (const s of [0, 1]) b.add(kugel(.15, 12, 8), "#fff6e0", { z: s ? .29 : -.29, sz: .15, ao: 0 }); },
      ziegel: (b) => b.add(rbox(1, .5, .48, .045, 1), "#ffffff", { art: 2, ao: .15 }),
      dach: (b) => { const s = new T.Shape(); s.moveTo(-.72, 0); s.lineTo(.72, 0); s.quadraticCurveTo(.76, .03, .72, .07); s.lineTo(.06, .69); s.quadraticCurveTo(0, .73, -.06, .69); s.lineTo(-.72, .07); s.quadraticCurveTo(-.76, .03, -.72, 0); b.add(new T.ExtrudeGeometry(s, { depth: .6, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1, curveSegments: 3 }), "#ffffff", { y: -.36, z: -.3, art: 2, ao: .15 }); },
      spitze: (b) => b.add(rzyl(.37, .37, .1, .03, 18), "#fff2d8", { y: -.37, ao: 0 }).add(new T.ConeGeometry(.36, .74, 18), "#ffffff", { y: .04, art: 2, ao: .2 }).add(kugel(.07, 9, 7), "#fff2d8", { y: .4, ao: 0 }),
      stern: (b) => b.add(SO.sternForm(.24, .55, .13), "#ffc21e", { oben: "#fff07a", ao: 0 }),
    };
    for (const id in formen) { const b = new Bau(); formen[id](b); const m = new T.InstancedMesh(b.geo(), M.glanz, PLATZ[id] || 16); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const c = new T.Color("#ffffff"); for (let i = 0; i < m.count; i++) { m.setColorAt(i, c); m.setMatrixAt(i, m4.makeScale(0, 0, 0)); } netze[id] = m; gruppe.add(m); }
    // Schleuder: gegabelter Ast mit Gummibändern
    const s = new Bau(); s.add(SO.rohr([[0, 0, 0], [0, .45, 0], [0, .78, 0]], .1, 10, 10), "#a8623e", { art: 2, oben: "#d8935c" }).add(rzyl(.34, .26, .12, .04, 20), "#8a78e0", { y: .06, oben: "#c0b0ff" });
    for (const o of [-1, 1]) s.add(SO.rohr([[0, .7, 0], [o * .2, .86, 0], [o * .42, 1.1, 0], [o * .46, 1.42, 0]], .075, 16, 9), "#a8623e", { art: 2, oben: "#eab078" }).add(rzyl(.1, .1, .12, .03, 12), "#ff6b7f", { x: o * .46, y: 1.34, oben: "#ffa49a", ao: 0 });
    const sn = s.netz(M.glanz); sn.position.set(0, 0, SZ); gruppe.add(sn);
    const band = new T.CylinderGeometry(.03, .03, 1, 7).rotateX(Math.PI / 2), bm = new T.MeshStandardMaterial({ color: "#ff5a6e", roughness: .6 });
    gummi = [0, 1].map(() => { const g = new T.Mesh(band, bm); g.castShadow = true; gruppe.add(g); return g; });
    kissenN = KISSEN.map((f, i) => {
      const o = new T.SphereGeometry(1, 26, 16), p = o.attributes.position, e = (c) => Math.sign(c) * Math.pow(Math.abs(c), .42), bk = new Bau();
      for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), l = Math.hypot(x, z) || 1, ex = e(x / l), ez = e(z / l), r = Math.pow(l, .8), ec = Math.abs(ex * ez); p.setXYZ(j, ex * r * (.25 + .05 * ec * r), Math.sign(y) * Math.pow(Math.abs(y), .75) * .13 * (1 - .35 * r * r), ez * r * (.22 + .05 * ec * r)); }
      o.computeVertexNormals(); bk.add(o, f, { ao: .12, art: 3, oben: new T.Color(f).lerp(new T.Color("#ffffff"), .25) }); for (const s of [-1, 1]) bk.add(SO.sternForm(.085, .55, .02), "#fff6dc", { y: s * .128, rx: s * -Math.PI / 2, ao: 0 });
      const g = new T.Group().add(bk.netz(M.matt)); g.scale.setScalar(1.62); gruppe.add(g); return g; });
    // Flugbahn: helle Punkte
    punkte = new T.InstancedMesh(new T.SphereGeometry(.075, 10, 8), new T.MeshBasicMaterial({ color: "#fff6d0", transparent: true, opacity: .92 }), 12); punkte.frustumCulled = false; gruppe.add(punkte);
    treffer = new T.Mesh(new T.RingGeometry(.2, .29, 28), new T.MeshBasicMaterial({ color: "#ff3f6a", transparent: true, depthTest: false })); treffer.renderOrder = 5; treffer.visible = false; gruppe.add(treffer);   // hier schlägt das Kissen ein
    // Körbchen für die wartenden Kissen
    const k = new Bau(); k.add(rzyl(.5, .6, .42, .05, 24), "#e8a45c", { y: .22, oben: "#ffd8a0", art: 2, ao: .3 }).add(new T.TorusGeometry(.59, .05, 8, 28).rotateX(Math.PI / 2), "#ffd8a0", { y: .43, ao: 0 }); sack = k.netz(M.matt); sack.position.set(1.15, 0, SZ - .9); sack.scale.setScalar(.8); gruppe.add(sack);
    gruppe.updateMatrixWorld(true);
  }

  // Bauplan: [Art, x, Unterkante über der Matte, z, Farbe]. Jeder Klotz braucht einen darunter, der bis unter seinen Schwerpunkt reicht.
  const BURGEN = [
    // Torburg: hohes Tor mit Dach, zwei Seitentürme, Mauer dahinter
    (s, F) => { seiten(s, F, F[5], F[0]); for (const o of [-1, 1]) s("saeule", o * .46, 1.4, 0, F[4]); s("stern", 0, 1.4, 0); s("balken", 0, 2.5, 0, F[1]); for (const o of [-1, 1]) s("saeule", o * .46, 2.8, 0, F[5]); s("stern", 0, 2.8, 0); s("balken", 0, 3.9, 0, F[2]); s("dach", 0, 4.2, 0, F[1]); mauer(s, F); },
    // Zinnenburg: breiter Mittelturm mit Spitze
    (s, F) => { seiten(s, F, F[3], F[6]); for (const o of [-1, 1]) { s("wuerfel", o * .42, 1.4, 0, F[4]); s("wuerfel", o * .42, 2, 0, F[2]); } s("balken", 0, 2.6, 0, F[5]); s("stern", -.45, 2.9, 0); s("stern", .45, 2.9, 0); s("saeule", 0, 2.9, 0, F[1]); s("spitze", 0, 4, 0, F[4]); mauer(s, F); },
    // Stufenberg: Ziegel im Verband, Sterne auf den Stufen, einer davor
    (s, F) => { for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - r; i++) s("ziegel", (i - (4 - r) / 2) * 1.02, r * .5, 0, F[(i * 2 + r * 3) % 7]); for (const o of [-1, 1]) for (const r of [0, 2]) s("stern", o * (4.5 - r) * .51, (r + 1) * .5, 0); s("stern", 0, 2.5, 0); s("stern", 0, 0, .8); },
    // Brücke: vier Pfeiler, Sterne unter den Bögen und oben auf der Fahrbahn
    (s, F) => { for (const x of [-2.29, -.76, .76, 2.29]) s("saeule", x, 0, 0, F[Math.abs(x) > 1 ? 1 : 4]); for (const o of [-1, 0, 1]) { s("balken", o * 1.53, 1.1, 0, F[o ? 2 : 0]); if (o) s("stern", o * 1.53, 0, 0); } for (const o of [-1, 1]) { s("wuerfel", o * 1.95, 1.4, 0, F[5]); s("wuerfel", o * 1.95, 2, 0, F[3]); s("spitze", o * 1.95, 2.6, 0, F[1]); s("stern", o * 1.25, 1.4, 0); } for (const o of [-1, 1]) s("saeule", o * .46, 1.4, 0, F[6]); s("balken", 0, 2.5, 0, F[4]); s("stern", -.4, 2.8, 0); s("stern", .4, 2.8, 0); },
    // Treppe: Würfeltürme, die zu einer Seite hin wachsen
    (s, F) => { const o = Math.random() < .5 ? -1 : 1, x = [-1.95, -1.1, -.25, .7, 1.7]; [1, 2, 3, 4, 4].forEach((h, i) => { for (let j = 0; j < h; j++) s("wuerfel", o * x[i], j * .6, 0, F[(i + j * 2) % 7]); if (i < 3) s("stern", o * x[i], h * .6, 0); }); s("balken", o * 1.2, 2.4, 0, F[1]); for (const q of [-1, 1]) s("stern", o * 1.2 + q * .45, 2.7, 0); },
  ];
  const seiten = (s, F, f1, f2) => { const tief = Math.random() < .5 ? -1 : 1; for (const o of [-1, 1]) { s("saeule", o * 2.25, 0, 0, F[1]); s("saeule", o * 1.25, 0, 0, F[4]); s("balken", o * 1.75, 1.1, 0, F[2]); s("wuerfel", o * 1.75, 1.4, 0, f1); s("wuerfel", o * 1.75, 2, 0, f2); s("spitze", o * 1.75, 2.6, 0, F[1]); if (o === tief) s("stern", o * 1.75, 0, .45); else s("stern", o * 2.27, 1.4, 0); s("saeule", o * .46, 0, 0, F[3]); } s("balken", 0, 1.1, 0, F[0]); };
  const mauer = (s, F) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) s("ziegel", (i - 2) * 1.02 + (r % 2 ? .12 : -.12), r * .5, -.95, F[[0, 4, 0, 6, 3][(i + r * 2) % 5]]); for (const o of [-1, 1]) s("stern", o * 1.02, 2, -.95); };   // zwei Sterne auf den Zinnen
  function plan(nr) { const p = []; BURGEN[nr]((art, x, y, z, f) => p.push([art, x, y, z, f]), HOLZ); return p; }
  function wecken(k, vx = 0, vy = 0, vz = 0) {
    if (!k.steht && !k.ruht) return; const war = k.steht; k.steht = k.ruht = false; k.still = 0; k.v.set(vx, vy, vz); Z.wach = .02;
    if (k.stern && war) { k.holen = .001; Z.sterne++; Z.jubel = 1; K.lohn(120, 1); K.R.burg = Math.max(K.R.burg || 0, Z.sterne); K.T.stern(Z.sterne); K.zahl("+120", k.p, "#ffd23f"); K.funkeln(k.p, "#ffd23f", 7); }
  }
  // Stoß an einem Punkt (r = Hebel): j entlang n, danach Reibung
  function stoss(k, r, nn, tiefe, e, mu, o, ro) {
    rel.crossVectors(k.w, r).add(k.v); if (o) rel.sub(tan.crossVectors(o.w, ro).add(o.v));
    const vn = rel.dot(nn), hebel = (c, h) => c ? c.im + v.crossVectors(h, nn).lengthSq() * c.ii : 0;
    if (vn < 0) {
      const j = -(1 + (vn < -1.2 ? e : 0)) * vn / (hebel(k, r) + hebel(o, ro)); schub(k, r, nn, j); if (o) schub(o, ro, nn, -j);
      tan.copy(rel).addScaledVector(nn, -vn); const vt = tan.length(); if (vt > 1e-3) { tan.multiplyScalar(-1 / vt); const jt = Math.min(mu * j, vt / (k.im + r.lengthSq() * k.ii + (o ? o.im + ro.lengthSq() * o.ii : 0))); b3.copy(tan); schub(k, r, b3, jt); if (o) schub(o, ro, b3, -jt); }
    }
    if (tiefe > .004) { k.p.addScaledVector(nn, (tiefe - .004) * (o ? .22 : .4)); if (o) o.p.addScaledVector(nn, -(tiefe - .004) * .22); }
    return vn;
  }
  function schub(k, r, d, j) { k.v.addScaledVector(d, j * k.im); k.w.addScaledVector(a.crossVectors(r, d), j * k.ii); }
  const grund = (x, z) => Math.abs(x) < 3.8 && Math.abs(z) < 1.65 ? MATTE : 0;
  // Punkt gegen Kasten: Eindringtiefe und Normale (Welt) in n, 0 = draußen
  function innen(pt, k) {
    r2.subVectors(pt, k.p); if (!k.steht) r2.applyQuaternion(qi.copy(k.q).invert()); const [hx, hy, hz] = k.h, dx = hx - Math.abs(r2.x), dy = hy - Math.abs(r2.y), dz = hz - Math.abs(r2.z);
    if (dx <= 0 || dy <= 0 || dz <= 0) return 0; const d = Math.min(dx, dy, dz); n.set(0, 0, 0);
    if (d === dy) n.y = Math.sign(r2.y) || 1; else if (d === dx) n.x = Math.sign(r2.x) || 1; else n.z = Math.sign(r2.z) || 1; if (!k.steht) n.applyQuaternion(k.q); return d;
  }
  const ecke = new T.Vector3(), nk = new T.Vector3();
  function physik(h) {
    for (const k of Z.k) {
      if (k.steht || k.ruht || k.weg) continue;
      k.v.y -= G * h; k.p.addScaledVector(k.v, h); const w = k.w.length(); if (w > 14) k.w.multiplyScalar(14 / w); if (w > 1e-4) { dq.setFromAxisAngle(v.copy(k.w).multiplyScalar(1 / w), Math.min(w, 14) * h); k.q.premultiply(dq).normalize(); }
      k.w.multiplyScalar(1 - 1.1 * h); k.v.multiplyScalar(1 - .15 * h);
      if (k.p.z < -4.3) { k.p.z = -4.3; k.v.z = Math.abs(k.v.z) * .3; }
      for (let i = 0; i < 8; i++) {
        ecke.set(i & 1 ? k.h[0] : -k.h[0], i & 2 ? k.h[1] : -k.h[1], i & 4 ? k.h[2] : -k.h[2]).multiplyScalar(k.stern ? .8 : 1).applyQuaternion(k.q); r1.copy(ecke); ecke.add(k.p);
        const bo = grund(ecke.x, ecke.z); if (ecke.y < bo) { nk.set(0, 1, 0); const vn = stoss(k, r1, nk, bo - ecke.y, .22, .55); if (vn < -3.5 && Z.klang <= 0) { Z.klang = .07; K.T.ducken(); } }
        for (const o of Z.k) {
          if (o === k || o.weg || o.holen || k.holen) continue; const rr = o.rad; if (Math.abs(ecke.x - o.p.x) > rr || Math.abs(ecke.y - o.p.y) > rr || Math.abs(ecke.z - o.p.z) > rr) continue;
          const t = innen(ecke, o); if (!t) continue; nk.copy(n);
          if (o.steht || o.ruht) { rel.crossVectors(k.w, r1).add(k.v); const wucht = -rel.dot(nk); if (wucht > 3.8 || o.stern && wucht > 1.6) { const s = Math.min(1, k.m / o.m) * .35; wecken(o, k.v.x * s, Math.min(0, k.v.y * s * .4), k.v.z * s); o.w.set((Math.random() - .5) * 2, 0, (Math.random() - .5) * 2); } else stoss(k, r1, nk, t, .1, .6); }
          else { r2.subVectors(ecke, o.p); stoss(k, r1, nk, Math.min(t, .12), .1, .5, o, r2.clone()); }
        }
      }
      if (k.v.lengthSq() < .06 && k.w.lengthSq() < .12) { if ((k.still += h) > .35) { k.ruht = true; k.v.set(0, 0, 0); k.w.set(0, 0, 0); } } else k.still = 0;
    }
    const f = Z.flug; if (!f) return;
    f.v.y -= f.g * h; f.p.addScaledVector(f.v, h); f.t += h;
    if (f.p.z < -4.5) { f.p.z = -4.5; f.v.z = Math.abs(f.v.z) * .3; } const bo = grund(f.p.x, f.p.z) + KR * .55; if (f.p.y < bo) { f.p.y = bo; f.v.y = Math.abs(f.v.y) * .35; f.v.x *= .8; f.v.z *= .8; }
    for (const o of Z.k) {
      if (o.weg || o.holen) continue; r2.subVectors(f.p, o.p); if (r2.length() > KR + o.rad) continue; const fest = o.steht; if (!fest) r2.applyQuaternion(qi.copy(o.q).invert());
      a.set(Math.max(-o.h[0], Math.min(o.h[0], r2.x)), Math.max(-o.h[1], Math.min(o.h[1], r2.y)), Math.max(-o.h[2], Math.min(o.h[2], r2.z))); r1.copy(a); b3.subVectors(r2, a); const w = b3.length(); if (w > KR) continue;
      if (w < 1e-4) b3.set(0, 0, 1); else b3.multiplyScalar(1 / w); if (!fest) { b3.applyQuaternion(o.q); r1.applyQuaternion(o.q); } nk.copy(b3);
      const vn = f.v.dot(nk) - o.v.dot(nk); if (vn >= 0) continue; const wucht = -vn;
      if (!f.traf && wucht > 3) { f.traf = true; K.T.schubs(); K.stossen(.35); v.copy(f.p); K.funkeln(v, "#fff0d0", 8);      // Wucht des ersten Treffers erfasst auch die Nachbarn
        for (const u of Z.k) if ((u.steht || u.ruht) && u !== o) { const e = v.subVectors(u.p, f.p).length(); if (e < .6) { const s = (.6 - e) * 3.6; wecken(u, v.x * s * .6 + f.v.x * .1, .6, f.v.z * .14 * (1.2 - e)); u.w.set(-1.5 * Math.random(), Math.random() - .5, (Math.random() - .5) * 2); } } }
      wecken(o); nk.copy(b3); const mk = 1.6, j = 1.15 * wucht / (1 / mk + o.im); f.v.addScaledVector(nk, j / mk); schub(o, r1, nk, -j);
      f.p.addScaledVector(nk, KR - w);
    }
    f.v.multiplyScalar(1 - (f.traf ? 1.1 : 0) * h); f.dreh += h * (f.traf ? f.v.length() * .8 : 7);
  }
  // Was noch steht, braucht Halt unter dem Schwerpunkt
  function stuetzen() {
    for (let runde = 0; runde < 6; runde++) {
      let neu = false;
      for (const k of Z.k) {
        if (!k.steht || k.weg || k.unten < .01) continue; let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
        for (const o of Z.k) { if (!o.steht || o === k || Math.abs(o.unten + o.h[1] * 2 - k.unten) > .03) continue; const l = Math.max(k.p.x - k.h[0], o.p.x - o.h[0]), r = Math.min(k.p.x + k.h[0], o.p.x + o.h[0]), u = Math.max(k.p.z - k.h[2], o.p.z - o.h[2]), v2 = Math.min(k.p.z + k.h[2], o.p.z + o.h[2]); if (r - l < .02 || v2 - u < .02) continue; x0 = Math.min(x0, l); x1 = Math.max(x1, r); z0 = Math.min(z0, u); z1 = Math.max(z1, v2); }
        if (x1 > x0 && k.p.x >= x0 && k.p.x <= x1 && k.p.z >= z0 && k.p.z <= z1) continue;
        wecken(k); if (x1 > x0) k.w.z = k.p.x > x1 ? -1.2 : 1.2; neu = true;
      }
      if (!neu) break;
    }
  }
  // Zielen: der Zug bestimmt den Punkt auf der Burg, die Bahn dorthin wird ausgerechnet
  const kraft = () => Math.min(1, Math.max(0, Z.zug.y));
  function bahn(p0, v0) { const tx = -Z.zug.x * 3.1, ty = .35 + kraft() * 4.7; p0.set(Z.zug.x * .75, SH - kraft() * .35, SZ + .1 + kraft() * 1.1); v0.set((tx - p0.x) / FLUG, (ty - p0.y) / FLUG + .5 * 16 * FLUG, (.35 - p0.z) / FLUG); return 16; }
  const bereit = () => Z.schuss < SCHUSS && Z.sterne < Z.alle && !Z.flug && Z.lade < .3;   // liegt ein Kissen in der Schleuder, darf es auch fliegen. Sind alle Sterne unten, bleibt der Rest gespart
  function schiessen() {
    Z.zieht = false; if (!K.spielt() || !bereit() || kraft() < .06) { Z.zug.x = Z.zug.y = 0; return; }   // auch beim Nachladen entspannen, sonst hinge das nächste Kissen gespannt da
    const f = { p: new T.Vector3(), v: new T.Vector3(), t: 0, traf: false, dreh: 0, nr: Z.schuss }; f.g = bahn(f.p, f.v); Z.flug = f; Z.schuss++; Z.zug.x = Z.zug.y = 0; Z.lade = 1.25; Z.schnapp = 1; for (const k of Z.k) if (k.ruht) k.still = 0; K.T.sprung(); K.T.schubs();
  }

  return {
    id: "burg", name: "Burgen-Katapult", zeichen: "🏰", dauer: 35, lied: 1, licht: "halle", gruppe, bauen,
    stimmung: { farbe: "#fff6ec", saett: 1.12, kontrast: 1.15, glanz: .35, licht: 1.6, himmel: .85 },
    ansage: "In der Turnhalle steht eine Klötzchenburg …", get ziele() { return [Z.alle, Z.alle + 1]; }, wert: () => Z.sterne + (Z.schluss >= 0 && Z.sterne >= Z.alle ? SCHUSS - Z.schuss : 0),   // übrige Kissen zählen erst am Schluss, dann fällt das zweite Ziel
    zielText: (stufe) => stufe < 2 ? "Alle Sterne unten!" : SCHUSS - Z.schuss > 1 ? `${SCHUSS - Z.schuss} Kissen übrig!` : "Ein Kissen übrig!", zielOrt: () => v.set(0, 3, 2),
    start: ["Burgen-Katapult!", `Alle Sterne mit ${SCHUSS} Kissen, eins übrig gibt extra`],
    tipp: handy ? "Nach unten ziehen, zielen, loslassen" : "Mit der Maus nach unten ziehen und loslassen", nurGedrueckt: true,
    anzeige: () => `⭐ ${Z.sterne} von ${Z.alle}${Z.sterne >= Z.alle ? " ✓" : `  ·  ${SCHUSS - Z.schuss} Kissen`}`,
    ziehen(dx, breite, dy = 0) { if (!K.spielt()) return; Z.zieht = true; const k = 1 / Math.max(260, Math.min(460, breite)); Z.zug.x = Math.max(-1, Math.min(1, Z.zug.x + dx * k * 2.5)); Z.zug.y = Math.max(0, Math.min(1, Z.zug.y + dy * k * 1.75)); },
    loslassen: schiessen,
    taste(art) { if (art === "hoch" && Z.zieht) schiessen(); },
    get vorbei() { return Z.vorbei; },
    beginnen() {
      const nr = Z.burg = (Z.burg + 1 + Math.floor(Math.random() * (BURGEN.length - 1))) % BURGEN.length, zahl = {}; Object.assign(Z, { k: [], schuss: 0, sterne: 0, alle: 0, zug: { x: 0, y: 0 }, zieht: false, flug: null, lade: 0, ruhe: 0, schluss: -1, wach: 0, vorbei: false, klang: 0, jubel: 0, schnapp: 0, serie: 0 });
      const c = new T.Color(); for (const id in netze) { zahl[id] = 0; }
      for (const [art, x, y, z, f] of plan(nr)) { const h = ART[art], m = 1 + h[0] * h[1] * h[2] * 8 * 3.2, i = zahl[art]++; if (f) netze[art].setColorAt(i, c.set(f)); const ii = 1 / (m * (h[0] ** 2 + h[1] ** 2 + h[2] ** 2) * .24);
        Z.k.push({ art, i, h, m, im: 1 / m, ii, rad: Math.hypot(...h), p: new T.Vector3(x, MATTE + y + h[1], z), q: new T.Quaternion(), v: new T.Vector3(), w: new T.Vector3(), unten: y, steht: true, ruht: false, still: 0, stern: art === "stern", holen: 0, weg: false }); }
      for (const id in netze) { netze[id].count = zahl[id]; netze[id].instanceColor.needsUpdate = true; if (zahl[id] > (PLATZ[id] || 16)) console.error("zu viele Klötze", id); } Z.alle = zahl.stern; stuetzen(); if (Z.sterne) console.error("Burg wackelt", Z.sterne); K.R.burg = K.R.burg || 0;
    },
    enden() { Z.zieht = false; },
    schritt(dt, spielt) {
      if (Z.schluss >= 0) Z.schluss += dt; Z.lade = Math.max(0, Z.lade - dt); Z.klang -= dt; Z.jubel = Math.max(0, Z.jubel - dt); Z.schnapp = Math.max(0, Z.schnapp - dt * 3.2);
      if (!spielt) { Z.zug.x *= 1 - Math.min(1, dt * 8); Z.zug.y *= 1 - Math.min(1, dt * 8); } else if (K.tastenX()) { Z.zieht = true; Z.zug.x = Math.max(-1, Math.min(1, Z.zug.x - K.tastenX() * dt)); Z.zug.y = Math.max(Z.zug.y, .4); }
      const teile = Math.max(1, Math.ceil(dt / .0125)), h = Math.min(.0167, dt / teile); for (let i = 0; i < teile; i++) physik(h);
      if (Z.wach > 0 && (Z.wach -= dt) <= 0) stuetzen();
      if (Z.flug && (Z.flug.t > 1.5 || Z.flug.traf && (Z.flug.t > 1.3 || Z.flug.v.length() < .6))) Z.flug = null;
      for (const k of Z.k) if (k.holen && !k.weg && (k.holen += dt) > .75) k.weg = true;
      if (spielt && (Z.sterne >= Z.alle || Z.schuss >= SCHUSS) && !Z.flug) { const ruhig = Z.sterne >= Z.alle || Z.k.every(k => k.steht || k.ruht || k.weg); Z.ruhe += ruhig ? dt : dt * .4; if (Z.ruhe > (Z.sterne >= Z.alle ? 1.2 : .9)) Z.vorbei = true; }
    },
    schluss() {                                           // Lohn und Fanfare für die Ziele kommen aus lauf.js
      Z.schluss = 0;   // sind alle unten, bleibt die Meldung mit dem Lohn stehen
      if (Z.sterne < Z.alle) { K.T.booster(); K.meldung(`${Z.sterne} von ${Z.alle} Sternen`, "Für alle gibt es den Bonus · weiter geht's"); }
      return 3.4;
    },
    bild(dt, t) {
      for (const k of Z.k) { if (k.weg && k.aus) continue; let s = 1; v.copy(k.p); if (k.holen) { const u = Math.min(1, k.holen / .75); v.y += u * 1.6; v.z += u * 2.5; s = k.weg ? 0 : 1 + Math.sin(u * Math.PI) * .7 - u * .4; q.setFromAxisAngle(a.set(0, 1, 0), t * 12); } else if (k.stern && k.steht) { q.setFromAxisAngle(a.set(0, 1, 0), Math.sin(t * 2.4 + k.i) * .5); s = 1.1 + Math.sin(t * 3 + k.i) * .05; } else q.copy(k.q); m4.compose(v, q, sk.setScalar(s)); netze[k.art].setMatrixAt(k.i, m4); if (k.weg) k.aus = true; }
      for (const id in netze) netze[id].instanceMatrix.needsUpdate = true;
      // Kissen: eins fliegt, eins liegt in der Schleuder, die übrigen warten im Korb
      const da = bereit(), zug = kraft(), wx = Z.zug.x * .75, wy = SH - zug * .35, wz = SZ + .1 + zug * 1.1, f = Z.flug;
      kissenN.forEach((g, i) => { g.visible = true; g.rotation.set(0, 0, 0); g.scale.setScalar(1.62); if (f && f.nr === i) { g.position.copy(f.p); g.position.y -= .1; g.rotation.set(-f.dreh, .3, f.dreh * .3); g.scale.multiplyScalar(Math.min(1, Math.max(.01, ((f.traf ? 1.3 : 1.5) - f.t) * 5))); } else if (i < Z.schuss) g.visible = false; else if (i === Z.schuss && da) { g.position.set(wx, wy - .1, wz); g.rotation.set(1.25, 0, 0); g.scale.setScalar(1.5 * Math.min(1, (.3 - Z.lade) * 6 + .2)); } else { const j = i - Z.schuss; g.position.set(sack.position.x + Math.sin(j * 2.4) * .12, .25 + (SCHUSS - 1 - i) * .15, sack.position.z + Math.cos(j * 2.4) * .1); g.rotation.set(0, j * 1.1, 0); g.scale.setScalar(1.05); } });
      gummi.forEach((g, i) => { const o = i ? 1 : -1, zx = da ? wx + o * .3 : 0, zy = da ? wy : SH + .02, zz = da ? wz + .1 : SZ - Math.sin(Z.schnapp * 9) * Z.schnapp * .5; a.set(o * .46, 1.36, SZ); v.set(zx, zy, zz); g.position.copy(a).add(v).multiplyScalar(.5); g.scale.set(1, 1, a.distanceTo(v)); g.lookAt(gruppe.localToWorld(v.clone())); });
      const zeigt = Z.zieht && da && zug > .06; punkte.visible = treffer.visible = zeigt; if (zeigt) { const g = bahn(v, a); for (let i = 0; i < 12; i++) { const u = (i + .7 + (t * 2.2) % 1) / 12.5 * FLUG, s = 1.25 - i * .055; m4.makeScale(s, s, s); m4.setPosition(v.x + a.x * u, v.y + a.y * u - .5 * g * u * u, v.z + a.z * u); punkte.setMatrixAt(i, m4); } punkte.instanceMatrix.needsUpdate = true; const u = FLUG; treffer.position.set(v.x + a.x * u, v.y + a.y * u - .5 * g * u * u, v.z + a.z * u); treffer.scale.setScalar(1 + Math.sin(t * 7) * .08); }
      const fg = K.spieler, g = fg.gruppe, ende = Z.schluss >= 0, jubel = ende || Z.jubel > 0, vor = ende ? Math.min(1, Z.schluss / .6) : 0; g.position.set(-1.15 + vor * .1, jubel ? Math.abs(Math.sin(t * 8)) * .16 : 0, SZ + .25 - vor * 1.1); g.rotation.set(0, ende ? Math.PI - .3 : -.5, 0); g.scale.setScalar(1); K.haltung(jubel ? "jubel" : "steht", t);
      // Kamera hinter der Schleuder, am Schluss näher an der Burg
      const hoch = kamera.aspect < .8, e = ende ? 1 - (1 - Math.min(1, Z.schluss / 1.4)) ** 3 : 0, fov = hoch ? 40 : 38; Z.kx += ((f && f.traf ? f.p.x * .15 : -Z.zug.x * .3) - Z.kx) * Math.min(1, dt * 4);
      kamera.position.set(Z.kx + e * .6, (hoch ? 4.5 : 3.4) - e * .8, SZ + (hoch ? 7.6 : 5) - e * .3); K.wackeln(dt); kamera.lookAt(Z.kx * .5, (hoch ? 1.95 : 1.8) - e * .3, e * SZ * .45); K.sichtfeld(fov, dt);
      this.weit = 7; this.ort = [0, 3.2];
    },
    hoch: 0, weit: 7, ort: [0, 3.2], stand: Z,
  };
}

// Ausstattung für Ankes Büro, Pfeil-Duell und Pulli-Werkstatt: Modelle aus modelle/raeume.bin (Quelle: studio/quellen/13/raeume.py),
// die in den Baukasten von stil-sonder.js gemischt werden, dazu Federn, schwankende Stapel und Kram, der aus Schränken purzelt.
import { vorladen, sofort } from "./studio-modell.js?v=2";
let S = null;
export function raeume(T, SO) {
  if (S) return S;
  const { M, Bau } = SO, nm = new T.Matrix3(), v = new T.Vector3(), n = new T.Vector3(), ton = new T.Color(), oben = new T.Color();
  // Oberfläche im Paket → Oberfläche in stil-sonder.js (0 Lack, 2 Holz, 3 Stoff, 5 Stein, 6 Pappe, 7 Glitzer, 8 Garn)
  const ART = [0, 0, 2, 3, 0, 5, 6, 2, 7, 8];
  const da = vorladen("raeume").then(() => { S.M = sofort(T, "raeume"); return S.M; });

  // Mischt ein Modell in einen Bau. o wie bei Bau.add; farbe: färbt nur die weißen Stellen, hell: Faktor
  function dazu(bau, g, o = {}) {
    const m = new T.Matrix4().compose(new T.Vector3(o.x || 0, o.y || 0, o.z || 0), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ")), new T.Vector3(o.sx ?? o.s ?? 1, o.sy ?? o.s ?? 1, o.sz ?? o.s ?? 1));
    if (o.in) m.premultiply(o.in); nm.getNormalMatrix(m);
    const { position: P, normal: N, color: C, art: A } = g.attributes, b = bau.p.length / 3, h = o.hell || 1, y0 = g.boundingBox.min.y, dy = g.boundingBox.max.y - y0 || 1;
    if (o.farbe) { ton.set(o.farbe); oben.set(o.oben || o.farbe); }
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const t = (v.y - y0) / dy; v.applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      let r = C.getX(i) * h, gr = C.getY(i) * h, bl = C.getZ(i) * h; if (o.farbe && bl > r * .75) { r *= ton.r + (oben.r - ton.r) * t; gr *= ton.g + (oben.g - ton.g) * t; bl *= ton.b + (oben.b - ton.b) * t; }
      const glut = 1 + A.getX(i) * .8; bau.p.push(v.x, v.y, v.z); bau.n.push(n.x, n.y, n.z); bau.c.push(r * glut, gr * glut, bl * glut); bau.a.push(ART[Math.round(-A.getW(i))] || 0);
    }
    const ix = g.index, d = m.determinant() < 0; for (let k = 0; k < ix.count; k += 3) bau.i.push(b + ix.getX(k), b + ix.getX(k + (d ? 2 : 1)), b + ix.getX(k + (d ? 1 : 2)));
    return bau;
  }
  const geos = {};
  const form = (name, farbe, hell) => geos[name + farbe] ||= dazu(new Bau(), S.M[name], { farbe, oben: hell }).geo();   // geteilt, nie dispose()
  function netz(name, o = {}) { const k = new T.Mesh(form(name, o.farbe, o.oben), o.mat || M.glanz); k.castShadow = o.schatten ?? true; k.receiveShadow = true; return k; }

  const feder = (steif = 120, daempf = 9) => ({ x: 0, v: 0, ziel: 0, schritt(dt) { for (let r = Math.min(dt, .1); r > 0; r -= .008) { const d = Math.min(r, .008); this.v += ((this.ziel - this.x) * steif - this.v * daempf) * d; this.x += this.v * d; } return this.x; } });

  // Stapel aus Akten: ein Netz, das sich über eine Scherung biegt. stapel.f.v += … bringt ihn ins Wanken
  function stapel(zahl, farben, saat = 1) {
    const b = new Bau(); let y = .025;
    for (let i = 0; i < zahl; i++) { const f = farben[(i * 2 + saat) % farben.length]; dazu(b, S.M.f_akte, { x: Math.sin(i * 2.3 + saat) * .018, y, z: Math.cos(i * 1.7 + saat) * .014, ry: Math.sin(i * 3.1 + saat) * .22, sx: 1 - i * .02, farbe: f[0], oben: f[1] }); y += .051; }
    const k = b.netz(M.glanz), g = new T.Group(); k.geometry.userData.geteilt = false; g.add(k); k.matrixAutoUpdate = false; const f = feder(46, 2.6), ph = saat * 1.7;
    return { g, f, hoch: y, schritt(dt, t) { const s = f.schritt(dt) + Math.sin(t * 1.1 + ph) * .012; k.matrix.set(1, s, 0, 0, 0, 1 - s * s * .4, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); k.matrixWorldNeedsUpdate = true; } };
  }

  // Kram, der aus einem Fach purzelt: springt, rollt, bleibt liegen. ziel: Gruppe, in der die Teile liegen
  function purzeln(ziel, BODEN = 0) {
    const teile = [];
    return {
      teile,
      raus(name, ort, zahl, farben, { weit = 1, seite = 0 } = {}) {
        if (!S.M[name]) return;
        for (let i = 0; i < zahl; i++) {
          const f = farben[(i * 5 + (Math.random() * 6 | 0)) % farben.length], k = netz(name, name === "f_ente" ? {} : { farbe: f[0], oben: f[1] }), flieger = name === "f_flieger", rund = name === "f_ball";
          k.position.set(ort.x + (i / Math.max(1, zahl - 1) - .5) * .5, ort.y + .06 + Math.random() * .1, ort.z); k.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); k.scale.setScalar(.01); ziel.add(k);
          teile.push({ k, warte: i * .045, r: rund ? .085 : flieger ? .03 : .045, flieger, rund, gr: (rund ? 1.15 : 1) * (.95 + Math.random() * .2), ph: Math.random() * 6, da: 0, ruhe: false,
            v: new T.Vector3((Math.random() - .5) * 1.3 + seite, flieger ? 1.5 : .8 + Math.random() * 1.1, (flieger ? 1.5 : 1.15 + Math.random() * 1.2) * weit), w: new T.Vector3((Math.random() - .5) * 14, (Math.random() - .5) * 10, (Math.random() - .5) * 14) });
        }
        while (teile.length > 22) ziel.remove(teile.shift().k);
      },
      schritt(dt) {
        for (const q of teile) {
          if (q.warte > 0) { q.warte -= dt; continue; } if (q.ruhe) continue; const p = q.k.position; q.da += dt; q.k.scale.setScalar(q.gr * Math.min(1, .25 + q.da * 7));
          if (q.flieger && p.y > BODEN + .05) { q.v.y += (-.55 - q.v.y) * Math.min(1, dt * 1.6); q.v.x = Math.sin(q.da * 2.2 + q.ph) * .9; p.addScaledVector(q.v, dt); q.k.rotation.set(.12 + q.v.y * .15, Math.atan2(q.v.x, q.v.z), -q.v.x * .5); continue; }
          q.v.y -= 9.5 * dt; p.addScaledVector(q.v, dt); q.k.rotation.x += q.w.x * dt; q.k.rotation.y += q.w.y * dt; q.k.rotation.z += q.w.z * dt; const y = BODEN + q.r * q.gr;
          if (p.y < y) {
            p.y = y; const auf = -q.v.y * (q.rund ? .62 : .32); q.v.y = auf > .35 ? auf : 0; const rei = q.rund ? .93 : .55; q.v.x *= rei; q.v.z *= rei; q.w.multiplyScalar(q.rund ? .9 : .45);
            if (q.rund) { q.w.x = q.v.z / q.r; q.w.z = -q.v.x / q.r; }
          }
          if (p.y <= y + .002 && !q.v.y) {
            const b = Math.exp(-dt * (q.rund ? .9 : 9)); q.v.x *= b; q.v.z *= b;
            if (!q.rund) { const e = Math.min(1, dt * 14), r = q.k.rotation; q.w.set(0, 0, 0); r.x += (Math.round(r.x / Math.PI) * Math.PI - r.x) * e; r.z += (Math.round(r.z / (Math.PI * 2)) * Math.PI * 2 - r.z) * e; }
            if (Math.hypot(q.v.x, q.v.z) < .02 && q.da > 1.6) q.ruhe = true;
          }
        }
      },
      leeren() { for (const q of teile) ziel.remove(q.k); teile.length = 0; },
    };
  }

  // Zuschauer: Figuren mit wenigen Dreiecken. Wie schlank() in lauf-dorf.js: Kanten mit dem kleinsten Fehler zusammenziehen, die Ecken bleiben stehen (keine Löcher)
  function schlank(geo, ziel) {
    const A = geo.attributes, P = A.position.array, SA = A.aStoff, C = A.color, zahl = A.position.count; let ix = new Uint32Array(geo.index.array.slice(0, geo.userData.haut || geo.index.count)), m = ix.length / 3;
    const fest = new Uint8Array(zahl), Q = new Float64Array(zahl * 10), kanten = new Map(), N = [0, 0, 0], { abs, hypot } = Math;
    const normale = (a, b, c) => { const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hypot(x, y, z) || 1e-12; N[0] = x / l; N[1] = y / l; N[2] = z / l; return l; };
    for (let t = 0; t < m; t++) {
      const e = [ix[t * 3], ix[t * 3 + 1], ix[t * 3 + 2]]; normale(...e); const [a, b, c] = N, d = -(a * P[e[0] * 3] + b * P[e[0] * 3 + 1] + c * P[e[0] * 3 + 2]), q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d];
      for (let j = 0; j < 3; j++) { for (let k = 0; k < 10; k++) Q[e[j] * 10 + k] += q[k]; const u = e[j], w = e[(j + 1) % 3], s = u < w ? u * zahl + w : w * zahl + u; kanten.set(s, (kanten.get(s) || 0) + 1); }
    }
    for (const [s, k] of kanten) if (k !== 2) { fest[Math.floor(s / zahl)] = 1; fest[s % zahl] = 1; }
    const fehler = (u, w) => { const x = P[w * 3], y = P[w * 3 + 1], z = P[w * 3 + 2], q = (k) => Q[u * 10 + k] + Q[w * 10 + k]; const f = C ? 2e-5 * (abs(C.getX(u) - C.getX(w)) + abs(C.getY(u) - C.getY(w)) + abs(C.getZ(u) - C.getZ(w))) : 0; return f + q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
    const start = new Uint32Array(zahl + 1), frisch = new Uint8Array(zahl);
    for (let lauf = 0; lauf < 40 && m > ziel * 1.02; lauf++) {
      const grenze = 1e-10 * (lauf + 3) ** 4.6; start.fill(0); frisch.fill(0); for (let i = 0; i < m * 3; i++) start[ix[i] + 1]++; for (let i = 0; i < zahl; i++) start[i + 1] += start[i]; const wo = start.slice(), ref = new Uint32Array(m * 3); for (let i = 0; i < m * 3; i++) ref[wo[ix[i]]++] = Math.floor(i / 3);
      const tot = new Uint8Array(m); let leb = m;
      for (let t = 0; t < m && leb > ziel; t++) for (let j = 0; j < 3 && !tot[t]; j++) {
        let u = ix[t * 3 + j], w = ix[t * 3 + (j + 1) % 3]; if (frisch[u] || frisch[w] || SA && abs(SA.getX(u) - SA.getX(w)) > .01) continue; let a = fest[u] ? 1e9 : fehler(u, w); const b = fest[w] ? 1e9 : fehler(w, u); if (b < a) { [u, w] = [w, u]; a = b; } if (a > grenze) continue;
        let geht = true; for (let i = start[u]; i < start[u + 1] && geht; i++) { const r = ref[i] * 3; if (tot[ref[i]]) continue; const e = [ix[r], ix[r + 1], ix[r + 2]]; if (e.includes(w)) continue; normale(...e); const [x, y, z] = N; if (normale(...e.map((q) => (q === u ? w : q))) < 1e-9 || x * N[0] + y * N[1] + z * N[2] < .5) geht = false; }
        if (!geht) continue; frisch[u] = frisch[w] = 1; for (let k = 0; k < 10; k++) Q[w * 10 + k] += Q[u * 10 + k];
        for (let i = start[u]; i < start[u + 1]; i++) { const d = ref[i], r = d * 3; if (tot[d]) continue; if (ix[r] === w || ix[r + 1] === w || ix[r + 2] === w) { tot[d] = 1; leb--; } else for (let k = 0; k < 3; k++) if (ix[r + k] === u) ix[r + k] = w; }
      }
      const neu = new Uint32Array(leb * 3); let k = 0; for (let t = 0; t < m; t++) if (!tot[t]) { neu[k++] = ix[t * 3]; neu[k++] = ix[t * 3 + 1]; neu[k++] = ix[t * 3 + 2]; } ix = neu; m = leb;
    }
    const g = new T.BufferGeometry(); for (const q in A) g.setAttribute(q, A[q]); g.setIndex(new T.BufferAttribute(ix, 1)); if (!geo.boundingSphere) geo.computeBoundingSphere(); g.boundingSphere = geo.boundingSphere.clone(); return g;
  }
  function kleineFigur(f, ziel) { f.gruppe.traverse((k) => { if (!k.isMesh) return; if (k.isSkinnedMesh && k.geometry.index) k.geometry = schlank(k.geometry, ziel); }); return f; }
  // Schatten einer Figur als einfache Kapsel (Ebene 1 zeichnet nur die Schattenkarte), spart ihre rund 30.000 Dreiecke in der Schattenkarte
  function einfacherSchatten(f, hoch = 1.5) {
    f.gruppe.traverse((k) => { if (k.isMesh) k.castShadow = false; });
    const k = new T.Mesh(new Bau().add(SO.kapsel(.22, hoch * .42, 8), "#fff", { y: hoch * .40 }).add(SO.kugel(.27, 9, 7), "#fff", { y: hoch * .85 }).geo(), new T.MeshBasicMaterial()); k.castShadow = true; k.layers.set(1); f.gruppe.add(k); return f;
  }
  return S = { M: {}, da, dazu, form, netz, feder, stapel, purzeln, kleineFigur, einfacherSchatten };
}

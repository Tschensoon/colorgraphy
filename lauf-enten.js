// Sonderphase „Entenparade“: im Park laufen Küken herum. Wer sie einsammelt, hat sie als Schlange hinter sich, am Teich hüpfen alle ins Wasser.
// Läuft die Figur in die eigene Schlange, büxen die Küken dahinter aus. Den Rahmen stellt lauf.js, Abschnitt „Zusatzlevel“.
import { vorladen } from "./studio-modell.js?v=2";
import { park, kuekenNetz } from "./lauf-enten-park.js?v=2";
export const bereit = vorladen("ententeich");   // lauf.js wartet darauf, bevor die Walze das Level anbietet
export function enten(K) {
  const { THREE: T, W, handy, kamera, F } = K, SO = W.sonder, { M, Bau, kugel } = SO;
  const ZIELE = [20, 30], MAX = 48, BX = 6.6, ZN = -7.4, ZS = 6.6, TEICH = { x: 0, z: -3.6, r: 2.35 }, UFER = TEICH.r + .95, ABSTAND = .52, LOS = 4, NAH = UFER + 2;   // NAH: so weit vom Teich zählt die Schlange bei Zeitende noch
  const gruppe = new T.Group(); gruppe.visible = false;
  const Z = { x: 0, z: 4, dreh: 0, tempo: 0, spur: [], schlange: [], kueken: [], da: 0, bad: [], sperre: 0, hopp: 0, wurf: 0, schluss: -1, neu: 0, kx: 0, kz: 3 };
  const stock = K.knueppel(), v = new T.Vector3(), q = new T.Quaternion(), eu = new T.Euler(0, 0, 0, "YXZ"), sk = new T.Vector3(), m4 = new T.Matrix4();
  // Hindernisse: [x, z, Radius]
  const FEST = [[3.3, 3.5, .62], [-3.2, 4.4, .5]];
  let netz = null, schattenN = null, anlage = null, ringe = [];

  function kueken(b) {                                    // ein Küken: Körper, Kopf, Schnabel, Bürzel, Füße; schaut nach -z
    b.add(kugel(.2, 10, 7), "#ffb92e", { y: .22, sz: 1.22, sy: .92, oben: "#fff08a", ao: .25, art: 3 }).add(kugel(.145, 9, 7), "#ffc93c", { y: .45, z: -.13, oben: "#fff4a0", ao: .05, art: 3 });
    b.add(kugel(.055, 6, 4), "#ff7a2e", { y: .43, z: -.275, sy: .5, sz: 1.25, ao: 0 }).add(new T.ConeGeometry(.07, .15, 7), "#ffc93c", { y: .3, z: .25, rx: .85, oben: "#fff08a", ao: 0 });
    for (const s of [-1, 1]) b.add(kugel(.026, 6, 4), "#2a2448", { x: s * .075, y: .48, z: -.245, ao: 0 }).add(kugel(.009, 4, 3), "#ffffff", { x: s * .07, y: .49, z: -.268, ao: 0 }).add(kugel(.1, 7, 5), "#ffb42a", { x: s * .175, y: .24, z: .02, sx: .4, sz: 1.3, rx: .25, oben: "#ffe676", ao: .1 }).add(kugel(.05, 5, 4), "#ff8a3a", { x: s * .08, y: .02, z: -.05, sy: .4, sz: 1.5, ao: 0 });
    b.add(new T.ConeGeometry(.018, .07, 5), "#ffe066", { y: .6, z: -.12, rx: .4, ao: 0 });
  }
  function bauen() {
    const tx = TEICH.x, tz = TEICH.z; anlage = park(K, gruppe, { TEICH, UFER, FEST });
    netz = kuekenNetz(K, MAX); if (!netz) { const k = new Bau(); kueken(k); netz = new T.InstancedMesh(k.geo(), M.matt, MAX); } netz.receiveShadow = true; netz.frustumCulled = false; gruppe.add(netz); { const f = new T.SphereGeometry(.25, 7, 6).scale(.9, 1.2, 1.15).translate(0, .3, -.02); schattenN = new T.InstancedMesh(f, new T.MeshBasicMaterial(), MAX); schattenN.instanceMatrix = netz.instanceMatrix; schattenN.castShadow = true; schattenN.frustumCulled = false; schattenN.layers.set(1); gruppe.add(schattenN); }   // Schatten aus einer einfachen Form (Ebene 1)
     for (let i = 0; i < MAX; i++) netz.setMatrixAt(i, m4.makeScale(0, 0, 0));
    for (let i = 0; i < MAX; i++) Z.kueken.push({ i, art: "weg", x: 0, y: 0, z: 0, dreh: 0, t: 0, ph: i * 1.7, vx: 0, vz: 0, s: 0, freu: 0, fl: 0 });
    // Pfeil über dem Teich, wenn die Schlange lang genug ist
    ringe = [new T.Mesh(new T.RingGeometry(UFER - .12, UFER + .05, 56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#fff2a0", transparent: true, opacity: 0, depthWrite: false }))]; ringe[0].position.set(tx, .045, tz); gruppe.add(ringe[0]);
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
    Object.assign(k, { art: "huepft", h: -warte, ax: k.x, az: k.z, nr: Z.da, p: 30 + Math.min(12, n) * 5 }); Z.da++; K.R.enten = Math.max(K.R.enten || 0, Z.da); K.lohn(k.p, n % 2); anlage.nicken();
  }
  const zahlen = (k) => { v.set(k.x, 1.1, k.z); K.zahl(`+${k.p}`, v, "#ffd23f"); };
  const spurOrt = (d) => { const n = d / .06, i = Math.min(Z.spur.length - 1, Math.floor(n)); return Z.spur[Math.max(0, i)]; };

  return {
    id: "enten", name: "Entenparade", zeichen: "🐥", dauer: 40, lied: 13, licht: "park", gruppe, bauen,
    stimmung: { farbe: "#fffaf0", saett: 1.1, kontrast: 1.1, glanz: .35, licht: 1.9, himmel: .9 },
    ansage: "Im Park sind die Küken ausgebüxt …", start: ["Entenparade!", "Sammle Küken ein und bring sie zum Teich"],
    tipp: handy ? "Zieh dahin, wo du laufen willst" : "Pfeiltasten oder Maus ziehen", nurGedrueckt: true,
    ziele: ZIELE, wert: () => Z.da, zielText: (stufe) => `${ZIELE[stufe - 1]} Küken im Teich!`, zielOrt: () => v.set(TEICH.x, 1.4, TEICH.z),
    anzeige: () => `🐥 ${Z.da} von ${K.ziel}${Z.da >= K.ziel ? " ✓" : Z.schlange.length ? `  +${Z.schlange.length}` : ""}`,
    ziehen: stock.ziehen, loslassen: stock.loslassen,
    beginnen() {
      stock.neu(0, -1); anlage.neu(); Z.jubel = -9; Z.fest = 0; Z.feder = F.feder(170, 10); for (const k of Z.kueken) { k.art = "weg"; k.s = 0; }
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
          if (spielt && k.immun <= 0 && Math.hypot(k.x - Z.x, k.z - Z.z) < .85) { k.art = "folgt"; Z.schlange.push(k); K.T.stern(Z.schlange.length); K.lohn(20, 0); k.freu = 1; Z.jubel = 0; F.stoss("herz", { x: k.x, y: .75, z: k.z }, { farbe: ["#ff7a9c", "#ffb0c4"], zahl: 3 }); F.stoss("stern", { x: k.x, y: .5, z: k.z }, { farbe: ["#ffe066", "#fff6c0"], zahl: 4 }); F.ring({ x: k.x, y: .06, z: k.z }, { farbe: "#fff0a0", von: .2, bis: .95, dauer: .4 }); }
        } else if (k.art === "huepft") {                  // Bogen vom Ufer ins Wasser
          if (k.h < 0 && (k.h += dt) >= 0) { k.h = 0; zahlen(k); K.T.stern(k.nr % 12); } if (k.h < 0) continue;   // wartet am Ufer auf seinen Sprung
          k.h += dt / Math.max(.55, Math.hypot(k.ax - TEICH.x, k.az - TEICH.z) * .15); const u = Math.min(1, k.h), ort = badOrt(k); k.x = k.ax + (ort[0] - k.ax) * u; k.z = k.az + (ort[1] - k.az) * u; k.y = Math.sin(u * Math.PI) * 1.3 + .02 * u; k.dreh = Math.atan2(-(ort[0] - k.ax), -(ort[1] - k.az));
          if (u >= 1) { k.art = "schwimmt"; k.freu = 1; F.stoss("tropfen", { x: k.x, y: .12, z: k.z }, { farbe: ["#ffffff", "#c8f4ff", "#8fe4f4"], zahl: 7, kraft: 1.1 }); anlage.welle(k.x, k.z, 1); }
        } else if (k.art === "schwimmt") { const o = badOrt(k), e = Math.min(1, dt * 5); k.dreh = o[2]; k.x += (o[0] - k.x) * e; k.z += (o[1] - k.z) * e; k.y = Math.sin(k.t * 3 + k.ph) * .02 - .06; }
      }
      Z.jubel += dt; if (Z.fest > 0 && (Z.fest -= dt) <= 0) anlage.feier(Z.festN);
      if (!spielt) return;
      // am Ufer hüpft eins nach dem anderen hinein
      if (Math.hypot(Z.x - TEICH.x, Z.z - TEICH.z) < UFER + .25 && Z.schlange.length) {
        if ((Z.warte -= dt) <= 0) {
          Z.warte = .085; const k = Z.schlange.shift(), n = ++Z.serie; insWasser(k, n); zahlen(k); K.T.stern(n); if (!Z.schlange.length && n >= 4) { Z.fest = .75; Z.festN = n; }
          if (n >= 8 && !Z.schlange.length && !ZIELE.some(z => Z.da >= z && Z.da - n < z)) K.meldung(`Parade mit ${n} Küken!`, "");
        }
      } else Z.serie = 0;
      // in die eigene Schlange gelaufen: ab dort büxen sie aus
      if (Z.sperre <= 0) for (let i = 5; i < Z.schlange.length; i++) { const k = Z.schlange[i]; if (Math.hypot(k.x - Z.x, k.z - Z.z) < .4) {
        const frei = Z.schlange.splice(i); for (const f of frei) { const w2 = Math.random() * 6.28; Object.assign(f, { art: "frei", vx: Math.cos(w2) * 4.5, vz: Math.sin(w2) * 4.5, dreh: w2, immun: .8, t: Math.random() * 3 }); }
        Z.sperre = 1.2; Z.wurf = 1; F.ruck(.2); F.stoss("rauch", { x: Z.x, y: .25, z: Z.z }, { farbe: "#fff0d0", zahl: 7 }); K.T.stolpern(); K.meldung("Hoppla!", frei.length > 1 ? `${frei.length} Küken büxen aus` : "Ein Küken büxt aus"); break; } }
      if ((Z.neu -= dt) <= 0) { const da = Z.kueken.reduce((m, k) => m + (k.art === "frei" && imBild(k, 0)), 0); if (da < LOS) schluepfen(); Z.neu = da < 2 ? .6 : 1.1; }   // wird es leer im Bild, kommt schneller Nachschub
      if (!Z.ruf && K.uhr() > this.dauer - 8 && Z.schlange.length && Math.hypot(Z.x - TEICH.x, Z.z - TEICH.z) > NAH) { Z.ruf = true; K.meldung("Ab zum Teich!", "Gleich ist die Zeit um"); K.T.ducken(); }
    },
    schluss() {                                           // Lohn und Fanfare für die Ziele kommen aus lauf.js, das den Wert gleich danach noch einmal prüft
      Z.schluss = 0; const n = Z.schlange.length;
      // Zeit um, aber nah am Teich: die Schlange zählt noch und hüpft hinein, während gejubelt wird
      if (n && Math.hypot(Z.x - TEICH.x, Z.z - TEICH.z) < NAH) { const takt = Math.min(.085, 1.6 / n); Z.schlange.forEach((k, i) => insWasser(k, i + 1, .15 + i * takt)); Z.schlange = []; if (n >= 4) { Z.fest = 1.5; Z.festN = n; } }
      if (Z.da < ZIELE[0]) K.T.booster(); K.meldung(`${Z.da} Küken im Teich`, Z.da < ZIELE[0] ? `Ab ${ZIELE[0]} gibt es den Bonus · weiter geht's` : "Weiter geht's");
      return 3.6;
    },
    bild(dt, t) {
      for (const k of Z.kueken) {
        if (k.art === "weg" && !k.s) { m4.makeScale(0, 0, 0); netz.setMatrixAt(k.i, m4); continue; }
        const folgt = k.art === "folgt", nr = folgt ? Z.schlange.indexOf(k) : 0, lauf = folgt ? Math.min(1, .15 + Z.tempo * .3) : k.art === "frei" ? Math.min(1, Math.hypot(k.vx, k.vz) * 1.6) : 0, nass = k.art === "huepft" || k.art === "schwimmt";
        // Watschelgang: Rumpf kippt von Fuß zu Fuß, der Bürzel schwingt nach. Nimmt die Schlange ein Küken auf, läuft ein Hüpfer durch die ganze Reihe.
        const ph = t * (folgt ? 13 : 11) - nr * .75 + k.ph * (folgt ? 0 : 1), wu = folgt ? Z.jubel * 9 - nr * .8 : -1, hopp = wu > 0 && wu < Math.PI ? Math.sin(wu) : 0; k.freu = Math.max(0, k.freu - dt * 2.2); const fr = Math.sin(k.freu * Math.PI * 3) * k.freu * .28, luft = k.art === "huepft" && k.h > 0 ? Math.sin(Math.min(1, k.h) * Math.PI) : 0;
        const y = (nass ? k.y : Math.abs(Math.sin(ph)) * .045 * lauf + hopp * .22), seite = folgt ? Math.sin(t * 6.5 - nr * .75) * .05 : 0; k.fl += ((luft > 0 || k.art === "frei" && k.immun > 0 ? .5 + .5 * Math.sin(t * 34 + k.ph) : hopp * .9 + Math.max(0, fr) * 2) - k.fl) * Math.min(1, dt * 26);
        eu.set(k.art === "huepft" ? .5 - Math.max(0, k.h) * 1.1 : -.05 * lauf, k.dreh + Math.sin(ph) * .16 * lauf, Math.sin(ph) * .17 * lauf + (k.art === "schwimmt" ? Math.sin(t * 2.6 + k.ph) * .07 : 0)); q.setFromEuler(eu);
        const s = 1.2 * k.s * (2 - k.s), hoch = 1 + fr + hopp * .12 + luft * .14 + .04 * Math.cos(ph * 2) * lauf; m4.compose(v.set(k.x + Math.cos(k.dreh) * seite, y, k.z - Math.sin(k.dreh) * seite), q, sk.set(s / Math.sqrt(hoch), s * hoch, s / Math.sqrt(hoch))); netz.setMatrixAt(k.i, m4);
        if (netz.userData.gang) netz.userData.gang.setXYZW(k.i, ph, lauf, k.fl, k.art === "schwimmt" ? t * 9 + k.ph : lauf ? 0 : Math.sin(t * .9 + k.ph) > .6 ? t * 16 : 0);
      }
      if (netz.userData.gang) netz.userData.gang.needsUpdate = true;
      netz.count = schattenN.count = 1 + Z.kueken.reduce((m, k) => k.art === "weg" ? m : Math.max(m, k.i), 0); netz.instanceMatrix.needsUpdate = true; anlage.bild(dt, t, Z.da, Z);
      ringe[0].material.opacity += (((Z.schlange.length >= 4 || Z.ruf && Z.schlange.length) && Z.schluss < 0 ? .5 + .35 * Math.sin(t * 6) : 0) - ringe[0].material.opacity) * Math.min(1, dt * 6);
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

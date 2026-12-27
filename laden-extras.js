// Begleiter und Laufspuren aus dem Sterne-Shop. Nur Optik: liest den Lauf, ändert weder Punkte noch Strecke und würfelt nur mit Math.random.
// Netze der Begleiter: begleiterBauen in stil-figuren.js, Teilchen: studio-funken.js, Band: rennt/spur.js
export function extras(T, { W, F, szene, band }) {
  const { sin, cos, abs, min, max, exp, random } = Math, A = W.AUSSTATTUNG;
  const netze = {}, ort = { x: 0, y: 0, z: 0 }, fahrt = { x: 0, y: 0, z: 0 }, opt = { farbe: "", gross: 1, mit: fahrt, anteil: .45, kraft: .5 };
  let wer = null, spur = null, uhr = 0, sx = 0, sy = 0, ax = 0, ay = 0, seite = -1, neu = true;
  const holen = (id) => netze[id] ||= W.begleiterBauen(id);
  const flattern = (g, t, tempo) => { const f = g.userData.fluegel; if (f && !g.userData.starr) f.scale.x = .3 + .7 * abs(cos(t * tempo)); };
  // getragen: Kennungen aus konto.an (oder mit Anprobe)
  function setzen(ids) {
    const b = ids.find((id) => A[id] && A[id].platz === "begleiter") || null, s = ids.find((id) => A[id] && A[id].platz === "spur") || null;
    if (b !== wer) { if (wer) szene.remove(netze[wer]); wer = b; if (b) { const g = holen(b); g.visible = true; g.scale.setScalar(.01); szene.add(g); neu = true; } }
    spur = s ? A[s].spur : null; band(spur && spur.band, !!(spur && spur.bogen));
  }
  const aus = () => { if (wer) netze[wer].visible = false; };
  // Z: { x, y, z, yaw: Figur in der Welt · quer, hoch: Spurlage und Sprunghöhe · lauft, v · rechts: Anja läuft links von ihr · schild · ruhe: steht (Menü, Dorf) }
  function schritt(dt, Z) {
    uhr += dt; const rx = cos(Z.yaw), rz = -sin(Z.yaw), vx = -sin(Z.yaw), vz = -cos(Z.yaw);
    if (wer) {
      const g = netze[wer], tempo = wer === "b_drache" ? 9 : 24; if (!g.visible) neu = true; g.visible = true;
      if (neu) { sx = Z.quer; sy = Z.hoch; seite = Z.rechts ? 1 : -1; }
      seite += ((Z.rechts ? 1 : -1) - seite) * (1 - exp(-dt * 5)); sx += (Z.quer - sx) * (1 - exp(-dt * 7)); sy += (Z.hoch - sy) * (1 - exp(-dt * 6));   // zieht beim Spurwechsel und Sprung sichtbar nach
      const weit = Z.ruhe ? .84 : Z.schild ? 1.2 : .86, qx = seite * weit + max(-.9, min(.9, sx - Z.quer)), h = (Z.ruhe ? 1.22 : 1.12) + .5 * (1 - abs(seite)) + sin(uhr * 2.6) * .07 + max(-.7, min(.5, sy - Z.hoch)), vor = Z.ruhe ? .08 : -.3 - .5 * (1 - abs(seite));
      g.position.set(Z.x + rx * qx + vx * vor, Z.y + h, Z.z + rz * qx + vz * vor);
      const k = 1 - exp(-dt * 8); ax += (max(-.5, min(.5, (sx - Z.quer) * .55)) - ax) * k; ay += ((Z.ruhe ? sin(uhr * .7) * .35 + seite * .22 : 0) - ay) * k;
      g.rotation.set(Z.lauft ? -.16 : sin(uhr * 1.7) * .05, Z.yaw + ay, ax + sin(uhr * 2.1) * .06);
      const gr = g.scale.x + (1 - g.scale.x) * (1 - exp(-dt * 9)); g.scale.setScalar(gr); flattern(g, uhr, tempo); neu = false;
    }
    if (!spur || !Z.lauft && !Z.probe) return;
    const n = spur.farben.length, streu = (r) => (random() - .5) * 2 * r; opt.farbe = spur.farben[random() * n | 0]; opt.gross = spur.gross;
    if (Z.lauft) { ort.x = Z.x - vx * .35 + rx * streu(.34); ort.z = Z.z - vz * .35 + rz * streu(.34); ort.y = Z.y + .12 + random() * .55; fahrt.x = vx * Z.v; fahrt.z = vz * Z.v; }
    else { const w = random() * 6.283; ort.x = Z.x + cos(w) * .75; ort.z = Z.z + sin(w) * .75; ort.y = Z.y + .1 + random() * 1.3; fahrt.x = fahrt.z = 0; }
    F.spur("laden", spur.art, ort, dt, Z.lauft ? 22 : 16, opt);
    if (spur.dazu) { opt.farbe = "#fff6d0"; F.spur("laden2", spur.dazu, ort, dt, Z.lauft ? 14 : 9, opt); }
  }
  // Kachelbild einer Laufspur: das Band als Bogen, darauf die Teilchen
  function spurBild(id, kachel) {
    const s = A[id].spur, c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"), farben = s.bogen ? s.farben : s.band, bogen = (t) => [28 + t * 196, 206 - 150 * t ** 1.7];
    x.lineCap = "round"; const breit = 62 / farben.length;
    farben.forEach((f, i) => { for (let j = 0; j < 40; j++) { const t = j / 39, [a, b] = bogen(t), [a2, b2] = bogen(min(1, t + .03)), q = (i - (farben.length - 1) / 2) * breit * (.35 + .65 * t); x.globalAlpha = .12 + .8 * t; x.strokeStyle = f; x.lineWidth = breit * (.45 + .7 * t); x.beginPath(); x.moveTo(a + q * .5, b + q * .85); x.lineTo(a2 + q * .5, b2 + q * .85); x.stroke(); } });
    x.globalAlpha = 1; [[.98, 0, 92], [.66, -34, 66], [.72, 36, 58], [.4, 26, 48], [.38, -34, 42], [.14, -14, 34]].forEach(([t, q, g], i) => { const [a, b] = bogen(t), k = kachel(s.art, s.farben[i % s.farben.length]); x.save(); x.translate(a - 8, b + q + 12); x.rotate((i * 1.7) % 1 - .4); if (s.art === "glitzer" || s.art === "flocke") g *= 1.25; x.drawImage(k, -g / 2, -g / 2, g, g); x.restore(); });
    return c.toDataURL("image/png");
  }
  return { setzen, schritt, aus, spurBild, begleiter: holen };
}

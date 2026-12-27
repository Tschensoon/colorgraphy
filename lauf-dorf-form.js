// „Fröbelinchen rennt“ – Fröbeldorf, Formenkasten: geschwungene Dächer, Zuckerguss, Zelthauben, Bogenfenster, Laub, Felsen.
// Jede Form kennt ihre Feinheiten selbst: g.userData.mach(s) liefert sie nah (0), mittel (1), fern (2) und als Schattenwerfer (3), null = weglassen.
// Zusätzliche Eckenwerte: „ton“ (Helligkeit, wird mit der Farbe malgenommen) und „bunt“ (eigene Farbe je Ecke statt der übergebenen).
// Häuser werden mit schief(…) verzogen: b.mit(schief(…), () => { … }) gilt für alles, was darin dazukommt.

export function formen(T) {
  const { sin, cos, PI, min, max, abs, hypot, round, pow, floor } = Math;
  const zufall = (i, j = 0) => { const v = sin(i * 127.1 + j * 311.7 + 1.7) * 43758.5453; return v - floor(v); };

  // Flächen einsammeln: q Eckpunkte reihum, n eine Normale oder je Punkt eine; die Drehrichtung ergibt sich aus der Normalen
  function sammler() {
    const P = [], N = [], H = [], B = [], ix = [];
    return {
      flaeche(q, n, ton = 1, farbe = null) {
        const b = P.length / 3, je = Array.isArray(n[0]); q.forEach((a, i) => { P.push(a[0], a[1], a[2]); const m = je ? n[i] : n; N.push(m[0], m[1], m[2]); H.push(Array.isArray(ton) ? ton[i] : ton); if (farbe) B.push(farbe.r, farbe.g, farbe.b); });
        const m = je ? n[0] : n, o = q[0]; for (let i = 1; i < q.length - 1; i++) {
          const u = q[i], v = q[i + 1], a = u[0] - o[0], c = u[1] - o[1], d = u[2] - o[2], e = v[0] - o[0], f = v[1] - o[1], g = v[2] - o[2];
          if ((c * g - d * f) * m[0] + (d * e - a * g) * m[1] + (a * f - c * e) * m[2] >= 0) ix.push(b, b + i, b + i + 1); else ix.push(b, b + i + 1, b + i);
        }
      },
      fertig(art) {
        const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); g.setAttribute("ton", new T.Float32BufferAttribute(H, 1));
        if (B.length) g.setAttribute("bunt", new T.Float32BufferAttribute(B, 3)); g.setIndex(ix); if (art !== undefined) g.userData.art = art; return g;
      },
    };
  }
  const form = (mach) => { const g = mach(0); g.userData.mach = mach; return g; };
  const bis = (g, s) => { g.userData.bis = s; return g; };   // nur bis zu dieser Feinheit zeigen
  const norm = (x, y, z) => { const l = hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const pal = (l) => l.map((f) => new T.Color(f));

  // ---------- Dach ----------
  // First entlang x. Der Schwung: steil am First, flach an der Traufe, die Giebelenden ziehen hoch und stehen oben weiter vor als unten.
  function dachlinie({ breite, tiefe, hoch, ueber = .34, knick = 1.42, hang = .03 * breite }) {
    const Z = tiefe / 2 + ueber, X = breite / 2 + .17, ve = tiefe / 2 / Z, r = (v) => pow(max(0, 1 - v), knick), e = r(ve), h = (v) => hoch * (r(v) - e) / (1 - e);
    return { Z, X, ve, ort: (x, v, auf, s) => [x * X * (1 + .06 * (1 - v)), h(v) + hang * x * x * (1.15 - .75 * v) - hang * .3 + auf, s * v * Z],
      nor: (x, v, s) => norm(-2 * hang * x * (1.15 - .75 * v) / X, 1, -s * (h(v + .02) - h(v - .02)) / .04 / Z) };
  }
  // Schindeln: reihen von oben nach unten, jede Schindel einzeln leicht versetzt und eigen getönt. bunt: Farbliste, dann bekommt jede Schindel eine andere
  const schindeln = (d) => form((s) => {
    const L = dachlinie(d), g = sammler(), R = d.reihen || 6, C = max(4, round(d.breite / (d.schindel || .5))), n = [R, min(R, 5), max(3, round(R / 2)), 2][s], c = [C, max(3, round(C * .55)), 3, 2][s], dick = (d.dick || .1) * [1, 1, 1.3, 1][s], B = d.bunt && pal(d.bunt);
    for (const u of [1, -1]) for (let i = 0; i < n; i++) {
      const v0 = max(0, (i - .32) / n), v1 = (i + 1) / n, off = i % 2 && s < 2 ? .5 : 0;
      for (let j = 0; j < c + (off ? 1 : 0); j++) {
        const a = max(-1, (j - off) / c * 2 - 1), e = min(1, (j + 1 - off) / c * 2 - 1); if (e - a < .01) continue;
        const z = zufall(i * 7 + u, j), w = s < 2 ? (zufall(j * 3 + u, i) - .5) * .045 : 0, hell = .87 + z * .26, f = B && B[floor(zufall(i + 3 * u, j * 5) * B.length)], auf = dick * (.85 + z * .35), lu = v1 + w + .01;
        const o = [L.ort(a, v0, .0, u), L.ort(e, v0, .0, u)], n0 = L.nor((a + e) / 2, (v0 + v1) / 2, u), m = (a + e) / 2;
        const unten = s ? [L.ort(e, lu, auf, u), L.ort(a, lu, auf, u)] : [L.ort(e, lu - .025, auf, u), L.ort(m, lu + .022, auf, u), L.ort(a, lu - .025, auf, u)];
        g.flaeche([...o, ...unten], n0, [hell * .74, hell * .74, ...unten.map(() => hell * 1.08)], f);
        if (s < 3) for (let k = 0; k < unten.length - 1; k++) { const p = unten[k], q = unten[k + 1]; g.flaeche([p, q, [q[0], q[1] - dick * 1.05, q[2]], [p[0], p[1] - dick * 1.05, p[2]]], norm(0, .15, u), [hell * 1.02, hell * 1.02, hell * .6, hell * .6], f); }
      }
      if (i === n - 1 && s < 3) g.flaeche([L.ort(-.98, 1, 0, u), L.ort(.98, 1, 0, u), [L.X * .97, -.12, u * (L.Z - (d.ueber ?? .34) - .3)], [-L.X * .97, -.12, u * (L.Z - (d.ueber ?? .34) - .3)]], [0, -1, 0], .62, B && B[0]);   // Untersicht der Traufe
    }
    return g.fertig();
  });
  // Zuckerguss: glatt, dick, läuft in Nasen über die Traufe
  const guss = (d) => form((s) => {
    const L = dachlinie(d), g = sammler(), nx = [26, 14, 7, 3][s], nv = [4, 3, 2, 1][s], dick = d.dick || .17;
    for (const u of [1, -1]) {
      const rand = (x) => 1 + (s > 2 ? .04 : .01 + .24 * pow(abs(sin(x * d.breite * 1.05 + u * 1.3)), 1.8) * (.6 + .4 * sin(x * 5.3 + u * 2)));
      for (let i = 0; i < nx; i++) { const a = -1 + 2 * i / nx, e = -1 + 2 * (i + 1) / nx, ra = rand(a), re = rand(e), P = (x, r, v, auf) => L.ort(x * 1.02, v * r, auf, u);
        for (let j = 0; j < nv; j++) { const v0 = j / nv, v1 = (j + 1) / nv, t = [.94, .94, 1.02, 1.02]; g.flaeche([P(a, ra, v0, dick), P(e, re, v0, dick), P(e, re, v1, dick), P(a, ra, v1, dick)], [L.nor(a, v0, u), L.nor(e, v0, u), L.nor(e, min(.97, v1), u), L.nor(a, min(.97, v1), u)], t); }
        if (s < 3) { const q = [P(e, re, 1, dick), P(a, ra, 1, dick)], w = .06; g.flaeche([...q, [q[1][0], q[1][1] - dick - .05, q[1][2] + u * (w - .03)], [q[0][0], q[0][1] - dick - .05, q[0][2] + u * (w - .03)]], [norm(0, .5, u), norm(0, .5, u), norm(0, -.3, u), norm(0, -.3, u)], [1.04, 1.04, .82, .82]); }
      }
      if (s < 3) for (const x of [-1, 1]) for (let j = 0; j < nv; j++) { const v0 = j / nv, v1 = (j + 1) / nv, r = rand(x), P = (v, auf) => L.ort(x * 1.02, v * r, auf, u); g.flaeche([P(v0, dick), P(v1, dick), P(v1, -.06), P(v0, -.06)], [x, 0, 0], [1, 1, .84, .84]); }
      if (s < 3) g.flaeche([L.ort(-.98, 1, 0, u), L.ort(.98, 1, 0, u), [L.X * .97, -.12, u * (L.Z - (d.ueber ?? .34) - .3)], [-L.X * .97, -.12, u * (L.Z - (d.ueber ?? .34) - .3)]], [0, -1, 0], .7);
    }
    return g.fertig(0);
  });
  // Giebelwände unter der Dachlinie, an beiden Enden
  const giebel = (d, innen = .3) => form((s) => {
    const L = dachlinie(d), g = sammler(), n = [6, 4, 3, 1][s], q = []; for (let i = -n; i <= n; i++) { const v = abs(i) / n * L.ve, p = L.ort(1, v, -.05, i < 0 ? -1 : 1); q.push([p[1], p[2]]); }
    for (const x of [-1, 1]) g.flaeche([[x * (L.X - innen), -.14, 0], ...q.map(([y, z]) => [x * (L.X - innen), y, z * .95])], [x, 0, 0], [1, ...q.map(() => .9)]); return g.fertig(4);
  });
  // Windbretter entlang der Giebelkante; oben kreuzen sie sich und stehen über den First hinaus
  const windbrett = (d, dick = .13, hoch = .24, ueber = .13) => form((s) => {
    const L = dachlinie(d), g = sammler(), n = [6, 4, 2, 1][s], a = -ueber, e = 1.03; if (s === 3) return null;
    for (const x of [-1, 1]) for (const u of [1, -1]) for (let i = 0; i < n; i++) {
      const v0 = a + (e - a) * i / n, v1 = a + (e - a) * (i + 1) / n, t = x * dick * (u > 0 ? .55 : .5), P = (v, auf, r) => { const p = L.ort(x, v, auf, u); return [p[0] + r * t + x * .04, p[1], p[2]]; }, m = L.nor(0, max(.02, (v0 + v1) / 2), u), h = hoch * .55;
      g.flaeche([P(v0, h, 1), P(v1, h, 1), P(v1, h - hoch, 1), P(v0, h - hoch, 1)], [x, 0, 0], [1.05, 1.05, .8, .8]); g.flaeche([P(v0, h, 1), P(v1, h, 1), P(v1, h, -1), P(v0, h, -1)], m, 1.15);
      if (s < 2) { g.flaeche([P(v0, h, -1), P(v1, h, -1), P(v1, h - hoch, -1), P(v0, h - hoch, -1)], [-x, 0, 0], .75); if (i === n - 1) g.flaeche([P(v1, h, 1), P(v1, h, -1), P(v1, h - hoch, -1), P(v1, h - hoch, 1)], [0, -.3, u], .85); if (!i) g.flaeche([P(v0, h, 1), P(v0, h, -1), P(v0, h - hoch, -1), P(v0, h - hoch, 1)], [0, .5, -u], 1.1); }
    }
    return g.fertig(2);
  });
  const firstBalken = (d, r = .12) => form((s) => {        // folgt der Linie des Firsts
    if (s === 3) return null; const L = dachlinie(d), g = sammler(), n = [8, 5, 2][s], m = [6, 4, 3][s], P = (i, j) => { const x = -1.02 + 2.04 * i / n, p = L.ort(x, 0, .1, 1), w = j / m * 2 * PI + .5; return [[p[0], p[1] + sin(w) * r, cos(w) * r], [0, sin(w), cos(w)]]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; g.flaeche(q.map((a) => a[0]), q.map((a) => a[1]), 1.05); } return g.fertig();
  });

  // ---------- Zelthaube: Bahnen im Farbwechsel, geschwungen wie eine Glockenblume, unten ein Volant ----------
  function haube(R, hoch, farben, { n = 12, knick = 1.55, volant = .26, bauch = 0 } = {}) {
    return form((s) => {
      const B = pal(farben), g = sammler(), m = [6, 4, 2, 1][s], r = (v) => R * (v + bauch * sin(v * PI)), y = (v) => hoch * pow(1 - v, knick), N = (w, v) => { const e = .03, dr = r(min(1, v + e)) - r(max(0, v - e)), dy = y(min(1, v + e)) - y(max(0, v - e)), l = hypot(dr, dy) || 1; return [sin(w) * -dy / l, dr / l, cos(w) * -dy / l]; };
      for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, e = (i + 1) / n * 2 * PI, f = B[i % B.length], P = (w, v) => [sin(w) * r(v), y(v), cos(w) * r(v)];
        for (let j = 0; j < m; j++) { const v0 = j / m, v1 = (j + 1) / m, q = j ? [[a, v0], [e, v0], [e, v1], [a, v1]] : [[(a + e) / 2, 0], [e, v1], [a, v1]]; g.flaeche(q.map(([w, v]) => P(w, v)), q.map(([w, v]) => N(w, max(.02, v))), q.map(([w, v]) => 1.08 - .16 * v), f); }
        if (volant && s < 3) { const c = (a + e) / 2, u = R * 1.025, V = (w, t) => [sin(w) * u, -t * volant, cos(w) * u]; g.flaeche(s ? [V(a, -.08), V(e, -.08), V(c, 1.1)] : [V(a, -.08), V(e, -.08), V(e, .55), V(a * .25 + e * .75, .93), V(c, 1.05), V(a * .75 + e * .25, .93), V(a, .55)], [sin(c), .1, cos(c)], s ? .95 : [1.05, 1.05, .9, .85, .85, .85, .9], f); }
        if (s < 3) g.flaeche([[0, .03, 0], [sin(a) * R, .01, cos(a) * R], [sin(e) * R, .01, cos(e) * R]], [0, -1, 0], .62, f);
      }
      return g.fertig(3);
    });
  }
  // Ballonhülle: Kürbisrippen, oben prall, unten schlank
  function huelle(R, bahnen, farben) {
    return form((s) => {
      const B = pal(farben), g = sammler(), m = [11, 8, 5, 4][s], k = s < 2 ? 2 : 1, n = s === 3 ? 8 : bahnen, r = (v) => { const w = v * PI * .86; return R * pow(sin(w), .92) * (1 - .1 * max(0, v - .5) * 2); }, y = (v) => { const c = cos(v * PI * .86); return R * c * (c < 0 ? 1.34 : 1.02); };
      const P = (i, h, v) => { const w = (i + h) / n * 2 * PI, q = r(v) * (1 + (h > 0 && h < 1 ? .07 : 0)); return [sin(w) * q, y(v), cos(w) * q]; }, N = (i, h, v) => { const w = (i + h) / n * 2 * PI, e = .02, a = max(0, v - e), b = min(1, v + e), dr = r(b) - r(a), dy = y(b) - y(a), l = hypot(dr, dy) || 1, z = w + (h - .5) * .5 * (s < 2 ? 1 : 0); return [sin(z) * -dy / l, dr / l, cos(z) * -dy / l]; };
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let c = 0; c < k; c++) { const v0 = j / m, v1 = (j + 1) / m, h0 = c / k, h1 = (c + 1) / k, q = j ? [[h0, v0], [h1, v0], [h1, v1], [h0, v1]] : [[.5, 0], [h1, v1], [h0, v1]], t = (h, v) => (1.12 - .34 * v) * (k > 1 && h !== .5 ? .86 : 1); g.flaeche(q.map(([h, v]) => P(i, h, v)), q.map(([h, v]) => N(i, h, max(.02, v))), q.map(([h, v]) => t(h, v)), B[i % B.length]); }
      return g.fertig(3);
    });
  }

  // ---------- Bogen: Tür- und Fensterform, unten gerade, oben rund; Mitte unten im Ursprung, Vorderseite +z ----------
  const bogen = (br, h, tief, rund = 1) => form((s) => {
    const n = [8, 5, 3, 1][s], r = br / 2, H = min(h * .6, r * rund), q = [[-r, 0], [r, 0]]; for (let i = 0; i <= n; i++) { const w = i / n * PI; q.push([cos(w) * r, h - H + sin(w) * H]); } const g = sammler();
    g.flaeche([[0, h * .4, tief], ...q.map(([x, y]) => [x, y, tief]), [q[0][0], q[0][1], tief]], [0, 0, 1], [1.02, ...q.map(([, y]) => .9 + .2 * y / h), .9]);
    for (let i = 1; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], e = norm(b[1] - a[1], -(b[0] - a[0]), 0); if (i === 0 || hypot(b[0] - a[0], b[1] - a[1]) < 1e-4) continue; g.flaeche([[a[0], a[1], tief], [b[0], b[1], tief], [b[0], b[1], 0], [a[0], a[1], 0]], e, [1.08, 1.08, .8, .8]); }
    return g.fertig();
  });

  // ---------- Laub: dunkler Kern, darauf einzelne Blätter wie Schindeln, die Spitzen stehen am Umriss ab ----------
  const laub = (r, blaetter = 80, saat = 1, { flach = .92, gross = 1 } = {}) => form((s) => {
    const g = sammler(), n = round(blaetter * [1.2, .85, .22, 0][s]), kern = s === 3 ? .98 : .86, a_ = [8, 7, 6, 6][s], b_ = [6, 5, 4, 4][s];
    const beule = (x, y, z) => 1 + .13 * (sin(x * 3.7 + saat) * sin(y * 4.1 + saat * 2) + sin(z * 3.3 - saat));
    for (let i = 0; i < b_; i++) for (let j = 0; j < a_; j++) { const P = (u, v) => { const w = u / a_ * 2 * PI, t = v / b_ * PI, x = sin(t) * sin(w), y = cos(t), z = sin(t) * cos(w), k = r * kern * beule(x, y, z); return [[x * k, y * k * flach, z * k], [x, y, z]]; }, q = i === 0 ? [P(j + .5, 0), P(j, 1), P(j + 1, 1)] : i === b_ - 1 ? [P(j, i), P(j + 1, i), P(j + .5, b_)] : [P(j, i), P(j + 1, i), P(j + 1, i + 1), P(j, i + 1)]; g.flaeche(q.map((a) => a[0]), q.map((a) => a[1]), s === 2 ? .92 : .82); }
    for (let i = 0; i < n; i++) {                          // gleichmäßig über die Kugel verteilt, jedes Blatt hängt zur Seite und nach unten
      const y = 1 - 2 * (i + .5) / n, k = Math.sqrt(1 - y * y), w = i * 2.39996 + saat, x = cos(w) * k, z = sin(w) * k, q = zufall(i, saat), R = r * beule(x, y, z), l = r * [.36, .41, .68][s] * gross * (.8 + .5 * q), br = l * .42;
      let tx = -x * y, ty = 1 - y * y, tz = -z * y; const tl = hypot(tx, ty, tz) || 1; tx /= -tl; ty /= -tl; tz /= -tl; if (tl < .2) { tx = cos(q * 6); tz = sin(q * 6); ty = 0; }   // Richtung nach unten entlang der Kugel
      const sx = y * tz - z * ty, sy = z * tx - x * tz, sz = x * ty - y * tx, d = (q - .5) * 1.7, ux = tx * cos(d) + sx * sin(d), uy = ty * cos(d) + sy * sin(d), uz = tz * cos(d) + sz * sin(d), vx = y * uz - z * uy, vy = z * ux - x * uz, vz = x * uy - y * ux;
      const O = [x * R * .86, y * R * .86, z * R * .86], S = (a, b, c) => [O[0] + ux * a + vx * b + x * c, (O[1] + uy * a + vy * b + y * c) * flach, O[2] + uz * a + vz * b + z * c], hell = .9 + .2 * zufall(i * 3, saat + 5);
      const nn = norm(x + ux * .16, y + uy * .16 + .1, z + uz * .16); g.flaeche([S(-l * .35, 0, r * .05), S(l * .12, br, r * .1), S(l * .72, 0, r * .2 * (.6 + q)), S(l * .12, -br, r * .1)], nn, [hell * .8, hell * .95, hell * 1.1, hell * .95]);
    }
    return g.fertig(0);
  });
  // Fels: grobe Kugel mit weichen Facetten
  const fels = (r, saat = 1, flach = .7) => form((s) => {
    const g = new T.IcosahedronGeometry(1, s < 1 ? 1 : 0), p = g.attributes.position, S = sammler(), q = [], m = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = r * (.9 + .22 * sin(x * 2.9 + saat * 3) * sin(y * 3.1 + saat) + .16 * sin(z * 4 + saat * 1.7)); q.push([x * k, max(-.25, y) * k * flach, z * k]); m.push([x, y, z]); }
    for (let i = 0; i < q.length; i += 3) { const [a, b, c] = [q[i], q[i + 1], q[i + 2]], f = norm((m[i][0] + m[i + 1][0] + m[i + 2][0]), (m[i][1] + m[i + 1][1] + m[i + 2][1]) * 1.2, (m[i][2] + m[i + 1][2] + m[i + 2][2])); S.flaeche([a, b, c], [0, 1, 2].map((k) => norm(f[0] * 1.4 + m[i + k][0], f[1] * 1.4 + m[i + k][1], f[2] * 1.4 + m[i + k][2])), .92 + .16 * zufall(i, saat)); }
    return S.fertig(5);
  });
  // Drehkörper aus einem Profil [[Radius, Höhe], …], von unten nach oben
  const dreh = (profil, seg = 14, bauch = null) => form((s) => {
    const g = sammler(), n = max(3, round(seg * [1, .7, .5, .4][s])), Q = s < 2 ? profil : profil.filter((_, i) => i === 0 || i === profil.length - 1 || i % 2 === 0);
    const nr = Q.map((_, i) => { const a = Q[max(0, i - 1)], b = Q[min(Q.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
    for (let i = 0; i < Q.length - 1; i++) for (let j = 0; j < n; j++) { const e = [[j, i], [j + 1, i], [j + 1, i + 1], [j, i + 1]], P = ([a, b]) => { const w = a / n * 2 * PI, k = bauch ? bauch(w, Q[b][1]) : 1; return [sin(w) * Q[b][0] * k, Q[b][1], cos(w) * Q[b][0] * k]; }; g.flaeche(e.map(P), e.map(([a, b]) => { const w = a / n * 2 * PI; return [sin(w) * nr[b][0], nr[b][1], cos(w) * nr[b][0]]; })); }
    return g.fertig();
  });
  // Pralle Schleife, Wolke, Fahne: Umriss in xy mit Dicke
  const platte = (umriss, dick = .08) => form((s) => { const g = sammler(), q = s < 2 ? umriss : umriss.filter((_, i) => i % 2 === 0 || umriss.length < 6), c = q.reduce((a, b) => [a[0] + b[0] / q.length, a[1] + b[1] / q.length], [0, 0]); for (const z of [1, -1]) for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; g.flaeche([[c[0], c[1], z * dick / 2], [a[0], a[1], z * dick / 2], [b[0], b[1], z * dick / 2]], [0, 0, z], [1.05, .97, .97]); } for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]]; let e = norm(b[1] - a[1], a[0] - b[0], 0); if (e[0] * m[0] + e[1] * m[1] < 0) e = [-e[0], -e[1], 0]; g.flaeche([[a[0], a[1], dick / 2], [b[0], b[1], dick / 2], [b[0], b[1], -dick / 2], [a[0], a[1], -dick / 2]], e, .84); } return g.fertig(); });

  // ---------- Verziehen: unten breit, in der Mitte schlank, oben wieder ausladend, dazu etwas Neigung und Drehung ----------
  const schief = (cx, cz, H, { fuss = .07, kopf = .05, lehn = 0, vor = 0, dreh: d = 0 } = {}) => (p, i) => {
    const t = max(0, p[i + 1] / H), a = max(0, 1 - t), s = 1 + fuss * a * a + kopf * min(1.3, t) ** 2, w = d * t, x = (p[i] - cx) * s, z = (p[i + 2] - cz) * s; p[i] = cx + x * cos(w) + z * sin(w) + lehn * t * t; p[i + 2] = cz - x * sin(w) + z * cos(w) + vor * t * t;
  };
  return { sammler, form, bis, schindeln, guss, giebel, windbrett, firstBalken, haube, huelle, bogen, laub, fels, dreh, platte, schief, zufall, dachlinie };
}

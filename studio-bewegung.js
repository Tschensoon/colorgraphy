// Bewegungen der aufrechten Figuren (Tiere, Menschen) auf der Laufstrecke und im Menü. Nur Optik: liest den Spielstand, ändert ihn nie.
// b = bewegung(figur): b.schritt(dt, Z) setzt alle Gelenke und die Größe der Gruppe, b.loesen() gibt die Figur in Ruhelage an andere Szenen zurück.
// Z: art "lauf" | "leer", phase (bei n·π setzt ein Fuß auf, n gerade: links bei x < 0), v m/s, x, y, vy, duck, stolper, jubel, freude, angst,
//    kurve (fehlender Drehwinkel an der Ecke), blick -1…1 (Schulterblick), schubs (Sekunden), hebe 0…1, prall (Sekunden seit dem Aufprall), ende, steht, ruhig
const { sin, cos, abs, min, max, exp, PI, random, acos } = Math, ZWEI = PI * 2;
const klemme = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, misch = (a, b, t) => a + (b - a) * t, glatt = (a, b, x) => { x = klemme((x - a) / (b - a)); return x * x * (3 - 2 * x); }, wuerfel = (a, b) => a + random() * (b - a);
const weichMax = (a, b, w) => .5 * (a + b + Math.sqrt((a - b) ** 2 + w * w));   // größerer Wert ohne Knick beim Wechsel
const puls = (x, a, b, c, d) => glatt(a, b, x) * (1 - glatt(c, d, x)), rund = (w) => ((w + PI) % ZWEI + ZWEI) % ZWEI - PI;

// Haltung. k: Körper (x y z verschoben, r gedreht um die Hüfte), h: Kopf. Je Seite 0 (x < 0) und 1: b Oberschenkel vor, c Bein nach außen, k Knie,
// a Arm vor, o Arm nach außen und hoch, e Ellbogen, f Unterarm nach außen. fest: Füße bleiben stehen, boden: Körper sinkt, bis ein Fuß aufsetzt.
const WERTE = ["kx", "ky", "kz", "rx", "ry", "rz", "hx", "hy", "hz", "b0", "b1", "c0", "c1", "k0", "k1", "a0", "a1", "o0", "o1", "e0", "e1", "f0", "f1", "ohr", "zurueck", "anl", "wedel", "schwanz", "mund", "froh", "lid", "bx", "by", "schiel", "fest", "boden"];
const neu = () => { const p = {}; for (const w of WERTE) p[w] = 0; return p; };
const leer = (p) => { for (const w of WERTE) p[w] = 0; return p; };
const mische = (p, q, t) => { if (t > .001) for (const w of WERTE) p[w] += (q[w] - p[w]) * t; };
const setze = (p, o) => { for (const w in o) p[w] = o[w]; return p; };
// Schlüsselbilder [[Zeit, {…}], …], fehlende Werte sind 0
function bilder(p, t, liste) {
  let i = 0; while (i < liste.length - 2 && t > liste[i + 1][0]) i++;
  const [ta, a] = liste[i], [tb, b] = liste[i + 1], q = glatt(ta, tb, t); for (const w of WERTE) if (w in a || w in b) p[w] = misch(a[w] || 0, b[w] || 0, q);
}
// Seiten tauschen
const PAARE = ["b", "c", "k", "a", "o", "e", "f"], QUER = ["kx", "ry", "rz", "hy", "hz", "bx"];
const spiegeln = (p) => { for (const w of PAARE) { const x = p[w + 0]; p[w + 0] = p[w + 1]; p[w + 1] = x; } for (const w of QUER) p[w] = -p[w]; };
const feder = (hart, daempf) => ({ x: 0, v: 0, schritt(dt, ziel = 0) { const n = Math.ceil(dt / .009), d = dt / n; for (let i = 0; i < n; i++) { this.v += ((ziel - this.x) * hart - this.v * daempf) * d; this.x += this.v * d; } return this.x; } });

// ---------- Laufen ----------
function lauf(p, ph, v, angst) {
  leer(p); const t = klemme((v - 9) / 11), weit = 1 + .18 * t;
  for (let i = 0; i < 2; i++) {
    const q = ph + i * PI, s = cos(q + .5);
    p["b" + i] = .14 + weit * s; p["k" + i] = .16 + 1.6 * max(0, cos(q - 4.05)) ** 2 + .3 * max(0, cos(q - 1.05)) ** 2; p["c" + i] = -.05;
    p["a" + i] = .08 - (1.1 + .15 * t) * cos(q + .3); p["e" + i] = 1.25 - .4 * cos(q + .3); p["o" + i] = .3 + .06 * (1 - cos(q + .3)); p["f" + i] = -.45;
  }
  // Auf und ab: eine einzige weiche Welle je Schritt, angepasst an die Höhe des Standbeins
  const huepf = cos(2 * ph - 2.62 + .4 * t);
  p.ky = .008 - .024 * t + (.042 + .015 * t) * huepf; p.kx = 0; p.rz = .018 * sin(ph + .2); p.ry = .075 * cos(ph + .4); p.rx = -.17 - .13 * t - .015 * cos(2 * ph - 1.2);
  p.hx = (.17 + .13 * t) * .8 - .02 * cos(2 * ph - 2.7); p.hy = -p.ry * .95; p.hz = -p.rz * .7;
  p.zurueck = .15 + .3 * t; p.schwanz = .3 + .15 * sin(ph * 2); p.wedel = .16 * sin(ph); p.boden = 1; p.mund = .12 + .1 * t; p.froh = .25;
  if (angst > 0) { p.mund += .3 * angst; p.froh -= .25 * angst; for (const i of [0, 1]) { p["a" + i] += .35 * angst; p["o" + i] += .3 * angst; } }
}

// ---------- Sprünge, u = 0 Absprung … 1 Landung ----------
const SPRUNG = [
  (p, u) => bilder(p, u, [          // Schrittsprung
    [0, { b0: -.75, k0: .25, b1: 1.0, k1: 1.3, a0: 1.6, a1: -.7, o0: .4, o1: .5, e0: .5, e1: .6, rx: -.22, hx: .32, mund: .5, froh: .5 }],
    [.42, { b0: -.85, k0: 1.0, b1: 1.35, k1: .75, a0: .5, a1: .2, o0: 1.45, o1: 1.5, e0: .3, e1: .3, rx: -.12, ry: .12, hx: .16, mund: .75, froh: 1, ohr: .5 }],
    [.72, { b0: -.3, k0: 1.15, b1: 1.15, k1: .5, a0: .3, a1: .3, o0: 1.7, o1: 1.6, e0: .25, e1: .25, rx: .04, hx: -.12, mund: .55, froh: .8, ohr: .8 }],
    [1, { b0: .1, k0: .75, b1: .6, k1: .25, a0: .35, a1: .1, o0: 1.05, o1: 1.0, e0: .6, e1: .6, rx: -.04, hx: -.18, mund: .3, froh: .4, ohr: .6 }]]),
  (p, u) => bilder(p, u, [          // Hampelmann
    [0, { b0: -.4, b1: -.4, k0: .2, k1: .2, a0: 1.3, a1: 1.3, o0: .3, o1: .3, e0: .8, e1: .8, rx: -.1, hx: .3, mund: .6, froh: .6 }],
    [.4, { c0: .75, c1: .75, k0: .15, k1: .15, b0: -.1, b1: -.1, o0: 2.15, o1: 2.15, rx: .1, hx: .16, mund: 1, froh: 1, ohr: 1 }],
    [.66, { c0: .7, c1: .7, k0: .2, k1: .2, o0: 2.0, o1: 2.0, e0: .15, e1: .15, rx: .06, hx: .02, mund: .9, froh: 1, ohr: 1 }],
    [1, { b0: .45, b1: .1, k0: .5, k1: .6, o0: .9, o1: .9, a0: .3, a1: .3, e0: .6, e1: .6, hx: -.18, mund: .3, froh: .5, ohr: .5 }]]),
  (p, u) => { bilder(p, u, [        // Drehung um die eigene Achse
    [0, { b0: -.6, k0: .3, b1: .9, k1: 1.4, a0: .9, a1: -.8, o0: .6, o1: .8, e0: .6, e1: .6, hx: .25, mund: .5, froh: .6 }],
    [.3, { b0: .1, k0: .5, b1: .9, k1: 1.7, o0: .15, o1: .15, a0: .9, a1: .9, e0: 1.6, e1: 1.6, f0: -.6, f1: -.6, mund: .8, froh: 1, ohr: .8 }],
    [.72, { b0: .3, k0: .6, b1: .8, k1: 1.3, o0: 1.3, o1: 1.3, a0: .2, a1: .2, e0: .3, e1: .3, mund: 1, froh: 1, ohr: 1 }],
    [1, { b0: .5, k0: .4, b1: .1, k1: .7, o0: 1.0, o1: 1.0, a0: .3, a1: .3, e0: .6, e1: .6, hx: -.15, mund: .4, froh: .6, ohr: .5 }]]); p.ry = u < .9 ? ZWEI * glatt(.05, .9, u) : 0; },
  (p, u) => { bilder(p, u, [        // Salto vorwärts
    [0, { b0: -.5, b1: -.3, k0: .3, k1: .5, a0: 2.2, a1: 2.2, o0: .3, o1: .3, e0: .4, e1: .4, hx: .2, mund: .5, froh: .5 }],
    [.3, { b0: 1.5, b1: 1.6, k0: 2.0, k1: 2.1, a0: 1.1, a1: 1.1, o0: .1, o1: .1, e0: 1.3, e1: 1.3, hx: -.5, mund: .4, froh: .8 }],
    [.66, { b0: 1.4, b1: 1.5, k0: 1.9, k1: 2.0, a0: 1.0, a1: 1.0, e0: 1.2, e1: 1.2, hx: -.4, mund: .6, froh: 1 }],
    [1, { b0: .55, b1: .15, k0: .45, k1: .6, o0: 1.3, o1: 1.3, a0: .2, a1: .2, e0: .3, e1: .3, hx: -.1, mund: .9, froh: 1, ohr: .8 }]]); p.rx = u < .9 ? -ZWEI * glatt(.06, .9, u) : 0; p.ky = .5 - .5 * cos(p.rx) + .06 * sin(PI * klemme(u)); p.kz = -.5 * sin(p.rx); }   // dreht um den Bauch,
];

// Rutschen auf dem Hosenboden, t = Sekunden seit dem Ducken, H = Hüfthöhe
function rutsch(p, t, H) {
  leer(p); const z = sin(t * 34) * .02;
  setze(p, { rx: 1.22 + z, ry: .16, rz: .1, ky: -H * .5, kz: .12, b0: .3 + z, k0: .08, c0: .1, b1: .35, k1: 1.75, c1: .35, a0: 1.15, o0: .75, e0: .45, a1: -1.35, o1: .35, e1: .15, hx: -.6, hy: -.12, hz: -.06, ohr: .3, zurueck: .5, anl: .8, mund: .75, froh: .9, by: .1, schwanz: -1.2 });
}

// ---------- Jubel im Laufen: nur Oberkörper und Hüpfer, t = Laufzeit der Uhr ----------
const JUBEL = [
  (p, t) => { for (const i of [0, 1]) { p["a" + i] = .1; p["o" + i] = 2.35 + .3 * sin(t * 16); p["e" + i] = .2; p["f" + i] = .35; } p.rx = .02; p.hx = .22; },
  (p, t) => { const s = sin(t * 11), a = klemme(.5 + s * .8); p.a0 = misch(1.5, 2.7, a); p.e0 = misch(1.7, .2, a); p.o0 = .2; p.a1 = misch(2.7, 1.5, a); p.e1 = misch(.2, 1.7, a); p.o1 = .2; p.rz += .04 * s; p.hz = -.05 * s; p.hx = .15; },
  (p, t) => { for (const i of [0, 1]) { const w = t * 13 + i * PI; p["a" + i] = 1.2 + 1.1 * sin(w); p["o" + i] = .9 + .7 * cos(w); p["e" + i] = .25; } p.ry += .08 * sin(t * 6.5); p.hx = .2; },
];
// ---------- Übermut und Verschnaufen, ab und zu im freien Lauf ----------
const LAUNE = {
  flieger: [1.7, (p, t) => { const s = sin(t * 3.4) * .09; setze(p, { o0: 1.25 - s, o1: 1.25 + s, a0: -.15, a1: -.15, e0: .1, e1: .1, f0: 0, f1: 0, rz: p.rz * .4 + s, hz: -s * .5, mund: .8, froh: 1 }); }],
  huepfer: [1.5, (p, t) => { const s = sin(t * 8.4); setze(p, { a0: s * 1.1, a1: -s * 1.1, e0: .4, e1: .4, o0: .35, o1: .35, hz: s * .05, mund: .7, froh: 1 }); p.rz += s * .025; }],
  stirn: [1.5, (p, t) => { setze(p, { a1: 2.05, o1: .15, e1: 1.65, f1: -.75 + .35 * sin(t * 7), mund: .55, froh: .2, lid: .35 }); p.hx -= .12; p.hz = -.1; }],
};

// ---------- Leerlauf-Gesten im Menü: [Dauer, (Haltung, Zeit, Bewegung)] ----------
const hopp = (t, von, dauer, h) => { const x = (t - von) / dauer; return x > 0 && x < 1 ? h * 4 * x * (1 - x) : 0; };
const GESTEN = {
  winken: [2.7, (p, t) => { const w = sin(t * 9); setze(p, { o1: 1.72 + .2 * w, f1: .35 + .5 * sin(t * 9 - .7), a1: .25, e1: .15, a0: -.12, o0: .22, rz: .07, hz: -.1 + .03 * w, hx: .05, mund: .65, froh: 1, ohr: .35 + .15 * w }); p.kx -= .03; p.ky += .012 * abs(sin(t * 4.5)); }],
  dehnen: [3.6, (p, t) => { const v = puls(t, 0, .5, .55, .9), hoch = puls(t, .6, 1.3, 2.4, 2.9), z = sin(t * 38) * .012 * hoch;
    p.ky += -.09 * v + .02 * hoch; p.rx = -.2 * v + .17 * hoch; p.hx = -.2 * v + .3 * hoch; for (const i of [0, 1]) { p["o" + i] = .15 + 2.25 * hoch + z; p["a" + i] = .5 * v; p["e" + i] = .2 + .5 * v; p["f" + i] = -.35 * hoch; } p.rz = .1 * sin((t - 1.2) * 2.4) * hoch; p.lid = hoch; p.mund = 1.05 * puls(t, .8, 1.4, 2.0, 2.5); p.ohr = -.5 * hoch; p.froh = .6; }],
  tanzen: [4.2, (p, t) => { const w = t * 7.4, s = sin(w), q = sin(w * .5 + .3); p.kx = .06 * q; p.ky += -.045 * (.5 + .5 * cos(w * 2)); p.rz = -.13 * q; p.ry = .28 * q; p.hz = .17 * q; p.hy = -.2 * q; p.hx = .05 * cos(w * 2);
    for (const i of [0, 1]) { const m = i ? s : -s; p["a" + i] = 1.05 + .55 * m; p["e" + i] = 1.35 + .3 * m; p["o" + i] = .45 + .2 * abs(q); } p.mund = .55 + .2 * s; p.froh = 1; p.ohr = .4 * s; p.wedel = 1.2 * q; }],
  huepfen: [2.3, (p, t) => { const h = hopp(t, .35, .46, .34) + hopp(t, 1.05, .52, .46), v = puls(t, .1, .32, .34, .4) + puls(t, .8, .95, 1.03, 1.08) + puls(t, 1.55, 1.63, 1.7, 2.0), a = klemme(h * 4);
    p.ky += -.1 * v + h; p.fest = 1 - klemme(h * 12); for (const i of [0, 1]) { p["o" + i] = .2 + 2 * a; p["a" + i] = -.5 * v + .1; p["e" + i] = .3; p["b" + i] = -.25 * a; p["k" + i] = .8 * a; p["c" + i] = .3 * a; } p.rx = -.12 * v + .06 * a; p.hx = .12; p.mund = .4 + .6 * a; p.froh = 1; p.ohr = a - v * .5; }],
  umschauen: [3.8, (p, t) => { const q = puls(t, .5, .9, 1.7, 2.1) - puls(t, 2.0, 2.4, 3.1, 3.5); setze(p, { a1: 2.45, o1: .3, e1: 1.5, f1: -.6, hy: .75 * q, ry: .3 * q, hx: .04, rx: -.08, bx: -.25 * q, froh: .15, mund: .1 }); p.o0 = .3; p.kx = -.05 * q; }],
  zupfen: [3.0, (p, t) => { const w = sin(t * 13) * puls(t, .7, .9, 1.7, 1.9); setze(p, { a0: .75, a1: .75, o0: -.1, o1: -.1, e0: 1.55 + .15 * w, e1: 1.55 - .15 * w, f0: -.75, f1: -.75, hx: -.32 + .5 * glatt(1.9, 2.3, t), by: -.3 + .3 * glatt(1.9, 2.2, t), rz: .03 * w, froh: 1, mund: .1 + .5 * glatt(2, 2.3, t) }); }],
  // Falter: kommt geflogen, setzt sich auf die Nase, kitzelt, fliegt weiter (Bahn in falterOrt)
  falter: [8.4, (p, t, b) => { const { yaw, nick } = b.falterBlick, sitzt = puls(t, 3.0, 3.3, 5.4, 5.6), nies = puls(t, 4.75, 5.3, 5.42, 5.5), los = puls(t, 5.42, 5.5, 5.7, 6.2);
    p.hy = yaw * .75 * (1 - sitzt); p.hx = nick * .7 * (1 - sitzt) + .1 * sitzt + .3 * nies - .5 * los; p.ry = p.hy * .3; p.bx = -yaw * .35 * (1 - sitzt); p.by = nick * .3 * (1 - sitzt) - .22 * sitzt; p.schiel = .34 * sitzt * (1 - nies); p.hz = .08 * sin(t * 1.4) * (1 - sitzt);
    p.mund = .25 + .55 * nies + .8 * los; p.froh = .5 + .3 * sitzt; p.lid = max(los, nies * .7); p.ky += -.05 * los; p.ohr = .4 * sitzt - .5 * los; const w = puls(t, 6.3, 6.7, 7.8, 8.2); p.o0 = .15 + 2.2 * w + .25 * w * sin(t * 10); p.e0 = .2; p.a1 = .1; p.a0 = .1; p.o1 = .15 + .2 * sitzt; }],
  // Ergebnis: vornübergebeugt verschnaufen, dann aufrichten
  puh: [4.0, (p, t) => { const tief = 1 - glatt(2.3, 3.0, t), h = sin(t * 9.5) * tief; p.ky += -.1 * tief + .012 * h; p.rx = -.52 * tief + .05 * h; p.hx = .22 * tief - .06 * h; for (const i of [0, 1]) { p["a" + i] = 1.0 * tief; p["o" + i] = .12 - .37 * tief + .04 * h; p["f" + i] = -.4 * tief; p["e" + i] = .25; } p.mund = .55 * tief + .25 * h + .3 * (1 - tief); p.lid = .35 * tief; p.froh = 1 - tief * .8; p.ohr = -.45 * tief; p.kz = .06 * tief; }],
  triumph: [3.4, (p, t) => { const h = hopp(t, .3, .5, .42) + hopp(t, .95, .5, .42) + hopp(t, 1.6, .5, .3), a = puls(t, .1, .35, 2.7, 3.2); p.ky += h - .08 * puls(t, 0, .15, .25, .33); p.fest = 1 - klemme(h * 12); for (const i of [0, 1]) { p["o" + i] = .15 + (2.2 + .22 * sin(t * 15 + i)) * a; p["f" + i] = .3 * a; p["k" + i] = .9 * klemme(h * 4); p["c" + i] = .35 * klemme(h * 4); } p.hx = .16 * a; p.mund = 1; p.froh = 1; p.ohr = .8 * a; p.rz = .08 * sin(t * 7) * a; }],
  // Antippen
  kichern: [1.5, (p, t) => { const h = sin(t * 30) * (1 - t / 1.5); setze(p, { a0: .8, a1: .8, o0: -.05, o1: -.05, e0: 1.7, e1: 1.7, f0: -.6, f1: -.6, rx: -.16 + .03 * h, rz: .05 * h, hx: .16 + .05 * h, hz: .14, lid: .95, mund: .85 + .15 * h, froh: 1, ohr: .25 * h }); p.ky += -.04 + .015 * h; }],
  drehen: [1.4, (p, t) => { const h = hopp(t, .28, .62, .5), a = klemme(h * 3), v = puls(t, .02, .2, .24, .32) + puls(t, .9, .97, 1.02, 1.3); p.ky += h - .11 * v; p.fest = 1 - klemme(h * 12); p.ry = t < .92 ? ZWEI * glatt(.24, .92, t) : 0; for (const i of [0, 1]) { p["o" + i] = .25 + 1.0 * a; p["a" + i] = .2; p["e" + i] = .5; p["k" + i] = .9 * a; p["b" + i] = (i ? .7 : -.1) * a; } p.mund = .9; p.froh = 1; p.ohr = a; p.hx = .08; p.hy = 0; }],
  freudensprung: [1.3, (p, t) => { const h = hopp(t, .26, .56, .52), a = klemme(h * 3), v = puls(t, .02, .18, .22, .3) + puls(t, .82, .88, .93, 1.2); p.ky += h - .12 * v; p.fest = 1 - klemme(h * 12); for (const i of [0, 1]) { p["o" + i] = .2 + 2.0 * a; p["a" + i] = -.4 * v; p["c" + i] = .65 * a; p["e" + i] = .15; } p.hx = .14 * a - .1 * v; p.mund = 1; p.froh = 1; p.ohr = a; }],
  schwindlig: [2.6, (p, t) => { const s = 1 - glatt(1.9, 2.5, t), w = t * 6; p.rz = .13 * cos(w) * s; p.rx = .1 * sin(w) * s; p.hz = .28 * cos(w - .8) * s; p.hx = .22 * sin(w - .8) * s; p.kx = -.05 * cos(w) * s; for (const i of [0, 1]) { p["o" + i] = .7 * s + .15; p["e" + i] = .3; } p.lid = .45 * s; p.schiel = .3 * s; p.mund = .5; p.froh = .3; }],
};
const REIHE = ["falter", "tanzen", "umschauen", "winken", "dehnen", "huepfen", "zupfen"], TIPP = ["kichern", "freudensprung", "drehen"];
// Falter: Flugbahn im Raum der Figur (x rechts, y hoch, Blick nach -z), n = Nasenspitze [x, y, z]; schreibt nach aus, Ergebnis 1 = sitzt
export function falterOrt(t, n, aus) {
  const an = glatt(1.6, 3.1, t), weg = glatt(5.45, 7.6, t), w = t * 2.1, z = sin(t * 17) * .025 * (1 - an), fx = .95 * cos(w + .6), fy = n[1] + .1 + .22 * sin(t * 3.3), fz = n[2] - .35 - .3 * sin(w);
  aus[0] = misch(misch(-1.7, fx, glatt(0, .8, t)), n[0], an) - 1.9 * weg; aus[1] = misch(fy, n[1], an) + weg * 1.25 + .1 * sin(t * 9) * weg + z; aus[2] = misch(fz, n[2], an) - .25 * weg;
  return puls(t, 3.0, 3.2, 5.42, 5.5);
}

export function bewegung(f) {
  const K = f.koerper || f.k, kopf = f.hals || (f.zopf && f.zopf.parent), B = f.beine, A = f.arme || [];
  const H = B[0].oben.position.y, L1 = -B[0].unten.position.y, L2 = max(.05, H - L1), mass = H / .4264;   // Maße aus den Gelenken, damit jede Größe aufsetzt
  const P = neu(), Q = neu(), V = neu(), g = { luft: 0, duck: 0, jubel: 0, leer: 0, hebe: 0, laune: 0 };
  const quet = feder(270, 24), roll = feder(190, 27), gier = feder(210, 29), ohrF = [feder(240, 9), feder(210, 8)], ohrZ = [feder(170, 9), feder(150, 8)], nick = feder(230, 13), schw = feder(120, 7), schwH = feder(150, 8), mundF = feder(260, 22);
  let an = false, t = 0, xAlt = null, yAlt = 0, vyAlt = 0, kopfV = 0, kopfAlt = 0, oben = false, sprung = 0, seite = 0, duckT = 0, stolT = 0, stolVor = 0, jubelVor = 0, jubelNr = 0, laune = null, launeT = 0, launeIn = 6, flug = 1, letzteV = 9, xv = 0, geprallt = false;
  let geste = null, gesteT = 0, ruheIn = .5, reihe = 0, gestern = "", tipps = 0, tippVor = 9, leerVor = false, blinz = 1.5, blinzel = 0, doppelt = false, blickX = 0, blickY = 0, blickIn = 1, bxz = 0, byz = 0;
  const zu = (n, ziel, dt, rate) => { g[n] += (ziel - g[n]) * (1 - exp(-dt * rate)); if (g[n] < .002 && !ziel) g[n] = 0; return g[n]; };
  const start = (n) => { geste = n; gesteT = 0; gestern = n; };
  const b = {
    mitFalter: false, falterBlick: { yaw: 0, nick: 0 }, get geste() { return geste; }, get gesteT() { return gesteT; },
    // Antippen im Menü: jedes Mal etwas anderes, nach vielen schnellen Tippern wird ihr schwindlig
    antippen() { if (geste && gesteT < .35 && TIPP.includes(geste)) return null; if (tippVor > 2.2) tipps = 0; tippVor = 0; tipps++; if (tipps > 5) { tipps = 0; start("schwindlig"); } else start(TIPP[(tipps - 1) % 3]); return geste; },
    zeige(n) { if (GESTEN[n]) start(n); }, laune(n) { laune = n; launeT = 0; },
    loesen() {
      if (!an) return; an = false; K.position.set(0, 0, 0); K.rotation.set(0, 0, 0); if (kopf) kopf.rotation.set(0, 0, 0);
      for (const l of [...B, ...A]) { l.oben.rotation.set(0, 0, 0); l.unten.rotation.set(0, 0, 0); }
      for (const o of f.ohren || []) o.rotation.set(0, 0, o.userData.basis || 0);
      if (f.schwanz) f.schwanz.rotation.set(0, 0, 0); f.gruppe.scale.setScalar(1); if (f.schau) f.schau(0, 0, 0); if (f.mund) f.mund(0); if (f.froh) f.froh(.2); if (f.mimik) f.mimik(null);
      for (const n in g) g[n] = 0; for (const s of [quet, roll, gier, nick, schw, schwH, mundF, ...ohrF, ...ohrZ]) s.x = s.v = 0; geste = laune = xAlt = null; leerVor = geprallt = oben = false; stolT = 0; flug = 1;
    },
    schritt(dt, Z) {
      if (!an) { an = true; yAlt = Z.y || 0; } if (dt <= 0) return; t += dt; tippVor += dt;
      const istLeer = Z.art === "leer", y = Z.y || 0, luft = y > .001 && !istLeer, vy = luft ? Z.vy ?? klemme((y - yAlt) / dt, -14, 8) : 0, angst = Z.angst || 0; yAlt = y;
      if (!istLeer && Z.v) letzteV = Z.v;
      // ---- Ereignisse
      if (luft && !oben) { seite = cos((Z.phase || 0) + .5) > 0 ? 1 : 0; const w = random(); sprung = angst || Z.ruhig ? 0 : w < .5 ? 0 : w < .7 ? 1 : w < .87 ? 2 : 3; if (b.probe !== undefined) sprung = b.probe; quet.v += 3.4; laune = null; flug = 0; }
      if (!luft && oben) { quet.v -= 3.2 + min(9, abs(vyAlt)) * .32; nick.v -= 5; }
      oben = luft; if (luft) vyAlt = vy;
      if ((Z.stolper || 0) > stolVor + .1) { stolT = .8; quet.v -= 2.6; laune = null; } stolVor = Z.stolper || 0; stolT = max(0, stolT - dt);
      if ((Z.jubel || 0) > jubelVor + .2) { jubelNr = Math.floor(random() * JUBEL.length); laune = null; } jubelVor = Z.jubel || 0;
      duckT = Z.duck > 0 ? duckT + dt : 0;
      // ---- Grundhaltung und Schichten
      if (Z.steht) ruhe(P); else lauf(P, Z.phase || 0, letzteV, angst);
      const wLuft = zu("luft", luft ? 1 : 0, dt, luft ? 26 : 17), wDuck = zu("duck", Z.duck > 0 ? 1 : 0, dt, Z.duck > 0 ? 24 : 13), wStol = klemme(stolT * 3.2);
      if (!istLeer && !luft && !(Z.duck > 0) && !stolT && !angst && !(Z.jubel > 0) && Z.schubs === undefined && Z.prall === undefined && !Z.steht && !Z.ruhig) {
        if (laune) { launeT += dt; if (launeT > LAUNE[laune][0]) laune = null; } else if ((launeIn -= dt) <= 0) { launeIn = wuerfel(7, 13); launeT = 0; laune = letzteV > 14.5 ? (random() < .65 ? "flieger" : "huepfer") : random() < .5 ? "stirn" : "huepfer"; }
      } else laune = null;
      zu("laune", laune ? 1 : 0, dt, 8); if (laune) { Object.assign(Q, P); LAUNE[laune][1](Q, launeT); mische(P, Q, g.laune * (1 - glatt(LAUNE[laune][0] - .3, LAUNE[laune][0], launeT))); }
      if (zu("jubel", Z.jubel > .15 ? 1 : 0, dt, 12) && !istLeer) { Object.assign(Q, P); JUBEL[jubelNr](Q, t); Q.ky += sin(t * 9) ** 2 * .12; Q.mund = Q.froh = 1; Q.ohr = .8; mische(P, Q, g.jubel); }
      if (wStol > 0) { Object.assign(Q, P); const s = t * 21; setze(Q, { boden: .25, rx: -.6, rz: .11 * sin(t * 12), ky: P.ky - .06, hx: .55, hz: .08 * sin(s * .6), a0: 1.3 + 1.2 * sin(s), a1: 1.3 - 1.2 * sin(s), o0: 1.15 + .4 * cos(s), o1: 1.15 - .4 * cos(s), e0: .35, e1: .35, mund: 1, froh: 0, ohr: -.4, lid: 0 }); Q.k0 *= .75; Q.k1 *= .75; mische(P, Q, wStol); }
      if (Z.greift) for (const i of [0, 1]) { P["a" + i] = misch(P["a" + i], 1.45 + .18 * sin(t * 15 + i * 2), Z.greift * .9); P["e" + i] = misch(P["e" + i], .3, Z.greift); P["f" + i] = misch(P["f" + i], 0, Z.greift); }   // Verfolgerin streckt die Hände aus
      if (Z.blick) { P.hy += Z.blick * 1.15; P.ry += Z.blick * .3; P.bx -= Z.blick * .36; P.hx += .06; P.mund += .35 * abs(Z.blick); }
      if (wLuft > 0) { flug = max(flug, min(flug + dt * 7, luft ? klemme((7.2 - vy) / 14.4) : 1)); leer(Q); SPRUNG[sprung](Q, flug); if (seite) spiegeln(Q); mische(P, Q, wLuft); if (sprung > 1 && flug < .9) { P.rx = Q.rx; P.ry = Q.ry; } }
      if (wDuck > 0) { rutsch(Q, duckT, H); if (seite) spiegeln(Q); mische(P, Q, wDuck); }
      if (Z.schubs !== undefined) { const s = Z.schubs > .55 && Z.schubs < 1.15 ? sin((Z.schubs - .55) / .6 * PI) : 0, n = Z.schubs > .7 && Z.schubs < 1.1 ? sin((Z.schubs - .7) / .4 * PI) : 0; Object.assign(Q, P); setze(Q, { a0: 1.55, a1: 1.55, o0: .1, o1: .1, e0: 0, e1: 0, f0: 0, f1: 0, rx: P.rx - .18, mund: .8 }); mische(P, Q, s); P.hx -= n * .7; }
      if (Z.prall !== undefined) prall(Z.prall, dt); else geprallt = false;
      if (zu("hebe", Z.hebe > 0 ? 1 : 0, dt, 9)) { leer(Q); const s = t * 10; setze(Q, { b0: .35 + .55 * sin(s), b1: .35 - .55 * sin(s), k0: .7 + .5 * cos(s), k1: .7 - .5 * cos(s), o0: 1.7 + .25 * sin(s * 1.2), o1: 1.7 - .25 * sin(s * 1.2), e0: .3, e1: .3, hx: .1, hz: .12 * sin(s * .6), mund: 1, froh: .2, ohr: .5 }); mische(P, Q, g.hebe); }
      if (istLeer && !leerVor) { geste = null; ruheIn = .45; reihe = 0; gestern = ""; if (Z.ende) start(Z.ende); } leerVor = istLeer;
      if (zu("leer", istLeer ? 1 : 0, dt, 9)) { ruhe(Q); if (istLeer) gestik(Q, dt); mische(P, Q, g.leer); }
      schreiben(dt, Z, y, angst, istLeer);
    },
  };
  // Stehen: atmen, Gewicht verlagern, Blick schweifen lassen
  function ruhe(p) {
    leer(p); const w = sin(t * .6) + .3 * sin(t * 1.37), a = sin(t * 1.9);
    p.kx = .028 * w; p.rz = -.028 * w; p.ry = .06 * sin(t * .43); p.ky = -.018 + .007 * a; p.rx = .015 * a; p.hz = .05 * w; p.hy = .14 * sin(t * .5 + .6) - p.ry; p.hx = .03 * sin(t * .9) - .02 * a;
    for (const i of [0, 1]) { p["a" + i] = .06 + .04 * sin(t * 1.1 + i * 2); p["o" + i] = .1 + .03 * a; p["e" + i] = .25; } p.fest = 1; p.froh = .35; p.mund = .12; p.wedel = .5 * sin(t * 3.1); p.schwanz = .2;
  }
  function gestik(p, dt) {
    if (!geste) { if ((ruheIn -= dt) > 0) return; let n = gestern ? REIHE[reihe++ % REIHE.length] : "winken"; if (n === "falter" && !b.mitFalter) n = REIHE[reihe++ % REIHE.length]; start(n); }
    const [dauer, fn] = GESTEN[geste]; gesteT += dt; if (gesteT >= dauer) { geste = null; ruheIn = wuerfel(1.1, 2.4); return; }
    Object.assign(V, p); fn(p, gesteT, b); const w = min(glatt(0, .22, gesteT), 1 - glatt(dauer - .35, dauer, gesteT)); if (w < 1) for (const x of WERTE) p[x] = V[x] + (p[x] - V[x]) * w;
  }
  // Aufprall: zurückgeworfen, auf den Hosenboden gesetzt, Sternchen sehen
  function prall(s, dt) {
    if (s < 0) { Object.assign(Q, P); setze(Q, { a0: 1.6, a1: 1.6, o0: .5, o1: .5, e0: .3, e1: .3, rx: .1, hx: 0, mund: 1, froh: 0 }); mische(P, Q, klemme((s + .35) * 5)); return; }
    if (!geprallt) { quet.v -= 5; geprallt = true; }
    leer(Q); const f = klemme(s / .36), sitz = glatt(.24, .36, s), w = s * 7, d = sitz * (1 - .4 * glatt(1, 1.8, s));
    setze(Q, { kz: .8 * (1 - (1 - f) ** 2), ky: -H * .6 * glatt(.05, .36, s) + 1.6 * f * (1 - f), rx: .5 * sin(PI * f) + .12, b0: 1.42 * f, b1: 1.34 * f, c0: .28 * f, c1: .3 * f, k0: .12, k1: .2, a0: misch(1.6, -.6, sitz), a1: misch(1.6, -.6, sitz), o0: misch(1, .4, sitz), o1: misch(1, .4, sitz), e0: .2, e1: .2,
      hx: -.1 + .17 * sin(w) * d, hz: .2 * cos(w) * d, mund: misch(1, .5, sitz), lid: .5 * d, schiel: .3 * sitz, ohr: -.4 * sitz, froh: .2 });
    if (s > .36 && s - dt <= .36) { quet.v -= 3.5; nick.v -= 4; } mische(P, Q, klemme(s * 14));
  }
  function schreiben(dt, Z, y, angst, istLeer) {
    // Neigen: Spurwechsel aus der Quergeschwindigkeit, Ecke aus dem fehlenden Drehwinkel
    const vq = xAlt === null || istLeer ? 0 : klemme((Z.x - xAlt) / dt, -14, 14); xAlt = Z.x ?? null; xv += (vq - xv) * min(1, dt * 30);
    const kv = klemme(Z.kurve || 0, -1.6, 1.6), frei = 1 - .55 * g.duck;
    const rz = roll.schritt(dt, klemme(-xv * .026 + kv * .2, -.28, .28) * frei), ry = gier.schritt(dt, klemme(-xv * .034, -.34, .34) * frei), q = klemme(quet.schritt(dt), -.24, .16), nk = nick.schritt(dt);
    const wild = klemme(abs(xv) / 9) * (1 - g.duck) * (1 - g.luft), links = xv > 0 ? .85 : .35;
    P.rz += rz; P.ry += ry; P.hz -= rz * .55; P.hy -= ry * .8; P.hx += nk * .5 + q * .5; P.o0 += links * wild - q * 1.2; P.o1 += (1.2 - links) * wild - q * 1.2;
    // Boden: der tiefste Fuß begrenzt, wie weit der Körper sinken darf
    if (P.boden > .01 && g.luft < 1) {
      let n0 = 0, n1 = 0; for (const i of [0, 1]) { const w = P["b" + i] + P.rx, s = w - P["k" + i], n = (L1 * cos(w) + L2 * cos(s)) * cos(P["c" + i]) + (s > 0 ? .06 * sin(s) : -.2 * sin(s)) * mass - H; if (i) n1 = n; else n0 = n; }
      const not = weichMax(n0, n1, .05 * mass);
      P.ky += (weichMax(P.ky * mass, not - .045 * mass, .02 * mass) - P.ky) * P.boden * (1 - g.luft);   // greift nur, wenn eine Haltung die Füße sonst in den Boden drückt
    }
    let bx = 0, bz = 0, ex = 0; if (P.fest > .01) { const l = L1 + L2, a = acos(klemme(1 + min(0, P.ky) / l, .3, 1)); bx = (a - P.rx + P.kz / l) * P.fest; ex = 2 * a * P.fest; bz = (-P.rz - P.kx / l) * P.fest; }
    K.rotation.set(P.rx, P.ry, P.rz); const pv = K.position.set(0, H, 0).applyEuler(K.rotation); K.position.set(P.kx - pv.x, H - pv.y + P.ky, P.kz - pv.z);
    if (kopf) kopf.rotation.set(klemme(P.hx, -1.1, .7), klemme(P.hy, -1.45, 1.45), P.hz);
    for (const i of [0, 1]) {
      const s = i ? 1 : -1, l = B[i], a = A[i]; l.oben.rotation.set(P["b" + i] + bx, -rund(P.ry) * P.fest, s * P["c" + i] + bz); l.unten.rotation.set(-max(0, P["k" + i] + ex), 0, 0);
      if (a) { a.oben.rotation.set(P["a" + i], 0, s * max(-.25, P["o" + i])); a.unten.rotation.set(P["e" + i], 0, s * P["f" + i]); }
    }
    f.gruppe.scale.set(1 - q * .55, 1 + q, 1 - q * .55);
    // ---- Nachfedern: Ohren, Schwanz und Zopf hängen der Kopfbewegung hinterher
    const kh = y + P.ky, kv1 = klemme((kh - kopfAlt) / dt, -9, 9), zug = klemme((kv1 - kopfV) / dt, -160, 160); kopfAlt = kh; kopfV = kv1;
    const hoch = P.ohr + (Z.freude || 0) * 1.6 - angst * .4;
    (f.ohren || []).forEach((o, i) => {
      const s = o.userData.s; ohrF[i].v -= zug * dt * .42;
      const w = klemme(ohrF[i].schritt(dt, klemme(hoch * .55, -.6, .75) - kv1 * .05 - P.hz * s * .4), -.8, .95), z = ohrZ[i].schritt(dt, P.zurueck + s * (P.hy * .25 + xv * .02)), zuck = istLeer ? max(0, sin(t * 1.3 + i * 2.4) - .93) * 1.25 * sin(t * 40) : 0;
      o.rotation.set(angst * .3 + P.anl, -s * z, (o.userData.basis || 0) + s * (w + zuck));
    });
    if (f.schwanz) { const m = f.mensch ? .5 : 1; schw.v += xv * dt * 6; schwH.v -= zug * dt * .35; f.schwanz.rotation.set((P.schwanz + klemme(schwH.schritt(dt), -.7, .8)) * m, 0, klemme(P.wedel + schw.schritt(dt), -.9, .9) * m); }
    // ---- Gesicht
    if ((blinz -= dt) <= 0) { blinzel = .17; doppelt = !doppelt && random() < .22; blinz = doppelt ? .26 : wuerfel(1.7, 4.6); } blinzel = max(0, blinzel - dt);
    const bl = blinzel > 0 ? 1 - abs(blinzel - .11) / (blinzel > .11 ? .06 : .11) : 0, lid = max(klemme(P.lid), klemme(bl * 1.25)), schreck = klemme(stolT * 3.2), auf = misch(1 + max(angst, wild * .5, schreck) * .25, .12, lid);
    for (const a of f.augen || []) a.scale.y = (a.userData.y || 1) * auf;
    if ((blickIn -= dt) <= 0) { blickIn = wuerfel(.7, 2.4); const ruht = random() < .45; blickX = ruht ? 0 : wuerfel(-.16, .16); blickY = ruht ? 0 : wuerfel(-.08, .1); }
    const k = 1 - exp(-dt * 26), frf = istLeer && !geste ? 1 : 0; bxz += (P.bx + blickX * frf + klemme(xv * .03, -.25, .25) - bxz) * k; byz += (P.by + blickY * frf - byz) * k;
    const fr = klemme(P.froh + (Z.freude || 0) * 1.5); if (f.schau) f.schau(bxz, byz, P.schiel); if (f.mund) f.mund(klemme(mundF.schritt(dt, P.mund + min(.5, (Z.freude || 0) * 1.4)), 0, 1.1)); if (f.froh) f.froh(fr);
    if (f.mimik) f.mimik(schreck > .2 || Z.prall !== undefined ? "schreck" : angst ? "schreck" : g.duck > .5 ? "angestrengt" : fr > .7 ? "froh" : null);
  }
  return b;
}

// Schmetterling fürs Menü: fliegt zur Geste „falter“ heran und setzt sich auf die Nase. Ein Netz je Flügel, Eckenfarben, keine Bilddatei.
export function falterBauen(T) {
  const P = [], C = [], I = [], hin = (umriss, innen, aussen, z) => { const s = P.length / 3; P.push(0, z, 0); C.push(...innen); umriss.forEach(([x, y]) => { P.push(x * .72, z, y * .72); C.push(...innen.map((v, k) => misch(v, aussen[k], .45))); }); umriss.forEach(([x, y]) => { P.push(x, z, y); C.push(...aussen); });
    const n = umriss.length; for (let i = 0; i < n - 1; i++) { I.push(s, s + 1 + i, s + 2 + i, s + 1 + i, s + 1 + n + i, s + 2 + n + i, s + 1 + i, s + 2 + n + i, s + 2 + i); } };
  const bogen = (w0, w1, r, n = 9) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), w = misch(w0, w1, u), q = r * (.55 + .45 * sin(PI * u) ** .6); return [cos(w) * q, -sin(w) * q]; });
  hin(bogen(1.35, -.1, .2), [1, .78, .2], [.96, .26, .3], 0); hin(bogen(.05, -1.3, .145), [1, .9, .55], [.95, .42, .62], -.002);
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), k = new T.SphereGeometry(.5, 8, 6).scale(.024, .024, .13), n = k.attributes.position.count, kf = new Float32Array(n * 3); for (let i = 0; i < n; i++) kf.set([.16, .07, .12], i * 3); k.setAttribute("color", new T.BufferAttribute(kf, 3));
  const G = new T.Group(), L = new T.Mesh(g, m), R = new T.Mesh(g, m), leib = new T.Mesh(k, m), R0 = new T.Group(); R0.scale.x = -1; R0.add(R); G.add(L, R0, leib); G.fluegel = [L, R]; G.visible = false; return G;
}
// Falter je Bild führen: hängt an der Gruppe der Figur, nase im Raum des Halsgelenks. Setzt auch, wohin sie schaut.
const ORT = [0, 0, 0], ALT = [0, 0, 0];
export function falterSchritt(f, falter, nase, zeit) {
  const b = f.bw, da = b.geste === "falter"; b.mitFalter = true; falter.visible = da; if (!da) return; if (falter.parent !== f.gruppe) f.gruppe.add(falter);
  f.gruppe.updateMatrixWorld(true); const v = falter.position.set(...nase).applyMatrix4(f.hals.matrixWorld); f.gruppe.worldToLocal(v); const n = [v.x, v.y, v.z], sitzt = falterOrt(b.gesteT, n, ORT);
  const dx = ORT[0] - ALT[0], dz = ORT[2] - ALT[2]; ALT[0] = ORT[0]; ALT[2] = ORT[2]; falter.position.set(...ORT);
  const kopfY = f.koerper.position.y + f.hals.position.y + .5; b.falterBlick.yaw = klemme(Math.atan2(-ORT[0], max(.25, -ORT[2])), -1.1, 1.1); b.falterBlick.nick = klemme(Math.atan2(ORT[1] - kopfY, max(.4, Math.hypot(ORT[0], ORT[2]))), -.6, .6);
  const w = misch(sin(zeit * 34) * .95 + .25, .75 + .4 * sin(zeit * 5), sitzt); falter.fluegel[0].rotation.z = w; falter.fluegel[1].rotation.z = w;
  if (Math.hypot(dx, dz) > .0005 && sitzt < .5) falter.rotation.y = Math.atan2(-dx, -dz); falter.rotation.x = .5 * (1 - sitzt) + .25 * sitzt;
}

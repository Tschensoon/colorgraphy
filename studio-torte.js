// Torte aus dem Schaufenster für den Tortenturm: Böden mit Teig, Füllung und tropfendem Zuckerguss, Schmuck aus modelle/hoehe.bin.
// Jede Etage ein anderer Entwurf. Alles landet in einem Bau, ein Boden ist also ein Aufruf.
import { sofort, vorladen } from "./studio-modell.js?v=2";

export function torte(T, SO) {
  vorladen("hoehe");
  const { Bau } = SO, HOCH = .36, PI = Math.PI, C = (h) => new T.Color(h);
  // teig, teig hell, Füllung, Guss dunkel, Guss, Guss hell · rand: Schmuck am Fuß · seite: Schmuck auf der Seitenfläche · oben: reihum auf dem Deckel · mitte
  const ENTWURF = [
    { t: ["#d08a48", "#f4c884"], f: "#ff5a86", g: ["#e2457e", "#ff7fa8", "#ffc2d2"], rand: "perle", oben: ["tupfer", "erdbeere"], mitte: "erdbeere" },
    { t: ["#dca050", "#ffe09a"], f: "#ff9a3a", g: ["#e0b490", "#fbe6cc", "#fff6e6"], rand: "kirsche", oben: ["tupfer", "kirsche"], mitte: "kirsche", streusel: 1 },
    { t: ["#5a2a24", "#9a5a40"], f: "#fff0d8", g: ["#28a890", "#6edcbc", "#c4f6e0"], rand: "perle", seite: "schoko", oben: ["schoko", "tupfer"], mitte: "schoko" },
    { t: ["#d8984e", "#f8d890"], f: "#7a5ae0", g: ["#6a48d0", "#a084f0", "#d8c8ff"], rand: "heidelbeere", oben: ["tupfer", "heidelbeere"], mitte: "heidelbeere", bogen: 1 },
    { t: ["#5a2a24", "#9a5a40"], f: "#ffd890", g: ["#e88410", "#ffb52e", "#ffe48a"], rand: "perle", seite: "orange", oben: ["tupfer", "orange"], mitte: "orange" },
    { t: ["#d08a48", "#f4c884"], f: "#ff8ab8", g: ["#2a86dc", "#62b8f8", "#c0e8ff"], rand: "perle", seite: "zuckerstern", oben: ["macaron", "tupfer"], mitte: "macaron", streusel: 1 },
  ].map(e => ({ ...e, t: e.t.map(C), f: C(e.f), g: e.g.map(C) }));
  const BUNT = ["#ff4a6a", "#ffb81e", "#3aa8f0", "#5ac878", "#9a6af0"].map(C), VIOLETT = C("#5a3a9a"), streu = (n) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
  const f = C("#fff"), m4 = new T.Matrix4(), n3 = new T.Matrix3(), q = new T.Quaternion(), e = new T.Euler(), a = new T.Vector3(), b3 = new T.Vector3();

  // fertige Form mit eigenen Eckenfarben in den Bau legen
  function dazu(bau, name, x, y, z, { rx = 0, ry = 0, rz = 0, s = 1, sy = 1 } = {}) {
    const g = sofort(T, "hoehe")[name]; if (!g) { bau.add(new T.SphereGeometry(.07 * s, 8, 6), "#ffe6d6", { x, y: y + .05, z, oben: "#ffffff" }); return; }
    m4.compose(a.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), b3.set(s, s * sy, s)); n3.getNormalMatrix(m4);
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, i = g.index, v = bau.p.length / 3;
    for (let k = 0; k < p.count; k++) { a.fromBufferAttribute(p, k).applyMatrix4(m4); b3.fromBufferAttribute(n, k).applyMatrix3(n3).normalize(); bau.p.push(a.x, a.y, a.z); bau.n.push(b3.x, b3.y, b3.z); bau.c.push(c.getX(k), c.getY(k), c.getZ(k)); bau.a.push(0); }
    for (let k = 0; k < i.count; k++) bau.i.push(v + i.getX(k));
  }
  // Umriss mit runden Ecken, im Uhrzeigersinn von oben. s = Weg ab der linken vorderen Ecke, vorn = eine der beiden sichtbaren Seiten samt Ecke dazwischen
  function umriss(b, t, r, fein, ecke) {
    const l = [], hb = b / 2 - r, ht = t / 2 - r; let s = 0;
    const rand = (x0, z0, x1, z1, nx, nz, vorn, seite) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(len / (vorn ? fein : .5))); for (let i = 0; i <= n; i++) { const u = i / n; l.push({ x: x0 + (x1 - x0) * u, z: z0 + (z1 - z0) * u, nx, nz, s: s + len * u, vorn, seite }); } s += len; };
    const bogen = (cx, cz, w0, vorn) => { const n = vorn ? ecke : 2; for (let i = 1; i < n; i++) { const w = w0 - i / n * PI / 2; l.push({ x: cx + Math.cos(w) * r, z: cz + Math.sin(w) * r, nx: Math.cos(w), nz: Math.sin(w), s: s + r * PI / 2 * i / n, vorn, seite: "" }); } s += r * PI / 2; };
    rand(-hb, t / 2, hb, t / 2, 0, 1, true, "z"); bogen(hb, ht, PI / 2, true); rand(b / 2, ht, b / 2, -ht, 1, 0, true, "x"); const ende = s;
    bogen(hb, -ht, 0, false); rand(hb, -t / 2, -hb, -t / 2, 0, -1, false, "-z"); bogen(-hb, -ht, -PI / 2, false); rand(-b / 2, -ht, -b / 2, ht, -1, 0, false, "-x"); bogen(-hb, ht, -PI, false);
    l.push({ ...l[0], s }); return { l, ende };
  }
  // Band um den Umriss: reihen(p) liefert je Spalte [Abstand nach außen, y, Farbe …] von oben nach unten
  function band(bau, l, reihen, art, ort, deckel) {
    const pos = [], col = [], idx = []; let n = 0;
    l.forEach((p, i) => { const r = reihen(p); n = r.length; for (const [o, y, c, ab = 0] of r) { pos.push(p.x + p.nx * o, y, p.z + p.nz * o); f.copy(c); if (ab) f.lerp(b0.copy(f).multiply(VIOLETT), ab); col.push(f.r, f.g, f.b); } if (i) for (let k = 0; k < n - 1; k++) { const A = (i - 1) * n + k, B = i * n + k; idx.push(A, A + 1, B, B, A + 1, B + 1); } });
    if (deckel) { const c = pos.length / 3; pos.push(0, deckel[0], 0); f.copy(deckel[1]); col.push(f.r, f.g, f.b); for (let i = 1; i < l.length; i++) idx.push(c, (i - 1) * n, i * n); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const no = g.attributes.normal, v = bau.p.length / 3;
    if (l[0].s === 0 && l[l.length - 1].seite === l[0].seite) { const L = (l.length - 1) * n; for (let k = 0; k < n; k++) { a.set(no.getX(k) + no.getX(L + k), no.getY(k) + no.getY(L + k), no.getZ(k) + no.getZ(L + k)).normalize(); no.setXYZ(k, a.x, a.y, a.z); no.setXYZ(L + k, a.x, a.y, a.z); } }
    for (let i = 0; i < pos.length; i += 3) { bau.p.push(pos[i] + ort.x, pos[i + 1] + ort.y, pos[i + 2] + ort.z); bau.n.push(no.getX(i / 3), no.getY(i / 3), no.getZ(i / 3)); bau.c.push(col[i], col[i + 1], col[i + 2]); bau.a.push(art); }
    for (const i of idx) bau.i.push(v + i);
  }
  const b0 = C("#fff"), h1 = C("#fff"), h2 = C("#fff"), h3 = C("#fff"), NULL = { x: 0, y: 0, z: 0 };

  // Ein Boden in den Bau. schnitt: Seite, an der das Messer war ("x", "z", "-x", "-z"): dort liegt der Teig offen. fern: grobe Fassung für tiefe Etagen
  function boden(bau, b, t, nr, { schnitt = "", fern = false, ort = NULL } = {}) {
    const E = ENTWURF[nr % 6], r = Math.min(.09, b * .3, t * .3), { l, ende } = umriss(b, t, r, fern ? .075 : .036, fern ? 2 : 4), offen = (p) => schnitt && p.seite === schnitt;
    const [tu, to] = E.t, fu = E.f;
    if (!fern) {
      const grob = umriss(b, t, r, .3, 3).l;
      band(bau, grob, (p) => [[0, .31, to], [0, .162, to], [-.004, .156, tu]], 5, ort);
      band(bau, grob, (p) => { const o = offen(p) ? .004 : .02; return [[-.004, .165, fu, .1], [o, .155, h1.copy(fu).lerp(BLASS, .35)], [o, .125, fu], [-.004, .115, fu, .45]]; }, 0, ort);
      band(bau, grob, (p) => [[-.004, .124, tu, .2], [0, .116, to], [0, .02, tu], [-.02, 0, tu, .5]], 5, ort);
    } else band(bau, umriss(b, t, r, 1, 2).l, () => [[0, .3, to], [0, .15, to], [.01, .149, fu], [.01, .12, fu], [0, .119, to], [0, 0, tu, .4]], 5, ort);
    // Guss: Nasen verschieden lang und breit, am Ende dick
    const nasen = []; for (let s = .02 + streu(nr) * .05, i = 0; s < ende; i++) { const w = .036 + .03 * streu(nr * 7 + i * 3.1), k = streu(nr * 13 + i * 1.7); nasen.push([s + w, w, k > .72 ? .17 + .05 * k : .035 + .13 * k]); s += w * 2 + .008 + .03 * streu(nr + i * 5.3); }
    const guss = (p) => {
      let tief = 0, dick = 0; if (p.vorn) for (const [m, w, len] of nasen) { const x = (p.s - m) / w; if (x * x < 1) { const q = Math.pow(1 - x * x, .42); tief = Math.max(tief, len * q); dick = Math.max(dick, q * Math.min(1, len * 9)); } }
      if (offen(p)) return [[-.05, .36, h2.copy(E.g[1]).lerp(E.g[2], .5)], [-.01, .357, E.g[2]], [.004, .345, E.g[1]], [.004, .335, E.g[1]], [.004, .325, E.g[0]], [.002, .318, E.g[0]], [-.01, .312, E.g[0]]];
      const L = .272 - tief; return [[-.05, .36, h2.copy(E.g[1]).lerp(E.g[2], .5)], [-.005, .354, E.g[2]], [.024, .325, h1.copy(E.g[2]).lerp(E.g[1], .4)], [.022 + .004 * dick, (.325 + L) / 2, E.g[1]], [.022 + .024 * dick, L + .034, h3.copy(E.g[1]).lerp(E.g[2], .25 * dick)], [.018 + .02 * dick, L + .012, h2.copy(E.g[0]).lerp(E.g[1], .45)], [0, L - .002, E.g[0], .25]];
    };
    band(bau, l, guss, 0, ort, [.362, h1.copy(E.g[1]).lerp(E.g[2], .4)]);
    if (fern) { const w = C("#fff2e2"), s = C("#e8a8bc"); let i = 0; band(bau, l.filter(p => p.vorn), (p) => { const q = offen(p) ? 0 : i++ % 2 ? .045 : .02; return [[0, .075, w], [q, .055, w], [q, .02, s], [0, 0, s]]; }, 0, ort); return bau; }
    const o = (n, x, y, z, w) => dazu(bau, n, x + ort.x, y + ort.y, z + ort.z, w);
    // Schmuck am Fuß und auf den beiden sichtbaren Seiten
    for (const [lang, seite] of [[b, "z"], [t, "x"]]) {
      if (schnitt === seite || lang < .2) continue; const quer = seite === "z" ? t / 2 : b / 2, an = (u, aus, y, n, w = {}) => seite === "z" ? o(n, u, y, quer + aus, w) : o(n, quer + aus, y, -u, { ...w, ry: (w.ry || 0) + PI / 2 });
      const eng = E.rand === "perle" ? .098 : .2, n = Math.max(1, Math.round((lang - .06) / eng)); for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * (lang - .04); an(u, .03, -.002, E.rand, { s: E.rand === "perle" ? 1.05 : .72, ry: E.rand === "perle" ? 0 : i * 2.1 }); if (E.rand !== "perle") an(u + (lang - .04) / n / 2, .028, -.002, "perle", { s: 1.1 }); }
      if (E.seite) { const m = Math.max(1, Math.round(lang / .38)); for (let i = 0; i < m; i++) an(((i + .5) / m - .5) * lang, .028, .2, E.seite, { rx: PI / 2, s: E.seite === "orange" ? .95 : .85 }); }
      if (E.bogen) { const m = Math.max(1, Math.round(lang / .3)), br = lang / m; for (let i = 0; i < m; i++) { const pk = []; for (let k = 0; k <= 8; k++) { const u = ((i + k / 8) / m - .5) * (lang - .02), y = .235 - Math.sin(k / 8 * PI) * .085; pk.push(seite === "z" ? [u + ort.x, y + ort.y, quer + .044 + ort.z] : [quer + .044 + ort.x, y + ort.y, -u + ort.z]); } bau.add(SO.rohr(pk, .014, 10, 5), "#fff0e2", { oben: "#ffffff", ao: 0 }); an((i / m - .5) * lang + (i ? 0 : .02), .05, .222, "perle", { s: .85 }); } }
    }
    if (E.streusel) for (let i = 0; i < 26; i++) { const seite = i % 2, lang = seite ? t : b, u = (streu(i * 3.3 + nr) - .5) * (lang - .1), y = .285 + streu(i * 7.7) * .045, x = seite ? b / 2 + .03 : u, z = seite ? -u : t / 2 + .03; if (schnitt === (seite ? "x" : "z")) continue; bau.add(new T.BoxGeometry(.05, .016, .016), BUNT[i % 5], { x: x + ort.x, y: y + ort.y, z: z + ort.z, rz: streu(i) * 3, ry: seite ? PI / 2 : 0, ao: 0 }); }
    return bau;
  }
  const BLASS = C("#fff4e4");
  // Deckelschmuck, nur auf dem obersten und dem schwingenden Boden: wird beim Aufsetzen des nächsten zerdrückt. Ursprung = Oberkante
  function deckel(bau, b, t, nr) {
    const E = ENTWURF[nr % 6], ein = Math.min(.14, b * .28, t * .28), B = b - ein * 2, H = t - ein * 2, U = 2 * (B + H), n = Math.max(4, Math.round(U / .235 / 2) * 2);
    for (let i = 0; i < n; i++) { let s = i / n * U, x, z; if (s < B) { x = -B / 2 + s; z = H / 2; } else if ((s -= B) < H) { x = B / 2; z = H / 2 - s; } else if ((s -= H) < B) { x = B / 2 - s; z = -H / 2; } else { s -= B; x = -B / 2; z = -H / 2 + s; } const name = E.oben[i % 2]; dazu(bau, name, x, -.004, z, { ry: i * 1.9, s: name === "orange" ? .85 : 1 }); }
    if (B > .4 && H > .4) {
      for (let i = 0; i < 3; i++) { const w = i / 3 * PI * 2 + nr; dazu(bau, E.mitte, Math.cos(w) * .105, 0, Math.sin(w) * .105, { ry: w, s: 1.15 }); dazu(bau, "blatt", Math.cos(w + 1) * .19, 0, Math.sin(w + 1) * .19, { ry: -w, s: .9 }); }
      const pk = [], st = Math.max(3, Math.round(B / .16)); for (let i = 0; i <= st; i++) pk.push([(i / st - .5) * (B - .16), .006, (i % 2 ? 1 : -1) * (H / 2 - .1)]);
      if (B > .75 && H > .75) bau.add(SO.rohr(pk, .013, st * 7, 4), E.g[0], { oben: E.g[2], ao: 0 });
      for (let i = 0; i < 22; i++) bau.add(new T.BoxGeometry(.045, .014, .014), BUNT[i % 5], { x: (streu(i + nr) - .5) * (B - .15), y: .01, z: (streu(i * 2.7 + nr) - .5) * (H - .15), ry: i * 1.3, ao: 0 });
    }
    return bau;
  }
  return { boden, deckel, dazu, ENTWURF, neu: () => new Bau(), HOCH };
}

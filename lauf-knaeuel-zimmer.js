// Kinderzimmer aus Mäuseperspektive für das Riesen-Wollknäuel: Wände, Fenster mit gemaltem Garten, riesige Möbel, Teppiche, Lichtstreifen,
// Holzeisenbahn rund um die Spielfläche. Dazu das Knäuel aus gewickelten Garnsträngen und sein Faden. Spielregeln stehen in lauf-knaeuel.js.
import { sofort } from "./studio-modell.js?v=2";
import { sonderForm } from "./studio-baukasten.js?v=1";
const HW = -12.5, SW = 12.5, BX = 9.45, BZ0 = -9.75, BZ1 = 10.6, ECKE = 2.4;     // Rückwand, Seitenwände, Schienenoval

export function zimmer(K, gruppe) {
  const { THREE: T, W, F } = K, SO = W.sonder, { M, Bau, rbox, rzyl } = SO, MO = sofort(T, "spielzimmer"), fest = W.weihnachten, C = new T.Color();
  const BUNT = ["#ff6b7f", "#ffb63e", "#4fb8a8", "#6f8cf0", "#b07ae8", "#ff8f5a"], b = new Bau(), gl = new Bau(), zw = new Bau();
  // ---------- Boden mit eingerechneten Schatten der Möbel ----------
  const bo = SO.dielenBoden(44, 48, ["#e6a268", "#dc945a", "#eeb27a", "#d88e54"], "rgba(112,52,62,.45)", 3); bo.position.z = 8; gruppe.add(bo);
  {
    const N = 100, d = new Uint8Array(N * N * 4), feld = [-SW, HW, 25, 25], dunkel = [[-12.3, -12.4, -4.8, -10.4, 1.25], [-4.4, -12.5, -1.6, -10.4, 1], [1.8, -12.5, 4.6, -10.6, 1.1], [4, -12.5, 10.5, -9.9, 1.2], [10.6, -12, 12.4, -10.4, .9], [-12.5, -8.6, -10.8, -2.3, 1.2], [-12.5, .3, -8.9, 5, .9], [10.4, -8, 12.5, -3.2, 1.2], [9.7, -1, 12.3, 1.5, .9], [9.8, 2.4, 12.2, 4.8, .9], [-12.5, -14, 12.5, -12.3, .6], [-14, -12.5, -12.3, 14, .6], [12.3, -12.5, 14, 14, .6]];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = feld[0] + (i + .5) / N * 25, z = feld[1] + (j + .5) / N * 25; let s = 1; for (const [x0, z0, x1, z1, st] of dunkel) { const w = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); s *= 1 - .62 * Math.min(1, st) * Math.exp(-w * 1.15 / st); }
      const m = .9 + .14 * Math.exp(-(x * x + (z - .5) ** 2) / 60), k = (j * N + i) * 4; d[k] = Math.min(255, 200 * m * (.1 + .9 * s)); d[k + 1] = Math.min(255, 200 * m * (.07 + .93 * s) * .985); d[k + 2] = Math.min(255, 200 * m * (.2 + .8 * s)); d[k + 3] = 255;
    }
    const t = new T.DataTexture(d, N, N); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; bo.lichtkarte(t, feld);
  }
  // ---------- Wände: gemalter Verlauf, Tapete mit Wolken und Sternen, riesige Fußleiste ----------
  const ecke = (f, o) => { const e = Math.min(1, Math.min(SW - Math.abs(o.x) + (Math.abs(o.x) > SW - .02 ? 9 : 0), Math.abs(o.x) > SW - .02 ? o.z - HW : 9) / 3.2); f.multiply(C.setRGB(.98 + .3 * e, .94 + .3 * e, 1.02 + .2 * e)); };
  SO.wand(b, 25, 16, "#9fdcf4", "#fff2d2", { z: HW, fn: ecke }); for (const s of [-1, 1]) SO.wand(b, 44, 16, s < 0 ? "#a4dcf2" : "#94cdec", "#ffeccc", { x: s * SW, z: 9.5, ry: -s * Math.PI / 2, fn: ecke });
  const stern = (r) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const w = i / 10 * 6.2832 + 1.5708, q = i % 2 ? r * .55 : r; s[i ? "lineTo" : "moveTo"](Math.cos(w) * q, Math.sin(w) * q); } return new T.ShapeGeometry(s); };
  for (let i = 0; i < 46; i++) { const x = -11.6 + (i % 12) * 2.1 + (i / 12 | 0) % 2, y = 2.6 + (i / 12 | 0) * 2.3 + Math.sin(i * 2.3) * .35; if (Math.abs(x) < 3.4 && y < 8.4) continue;
    if (i % 3) b.add(stern(.17 + i % 4 * .03), "#fff4d4", { x, y, z: HW + .02, rz: i, ao: 0 }); else for (const [a, c, r] of [[0, 0, .34], [-.36, -.08, .24], [.38, -.07, .26]]) b.add(new T.CircleGeometry(r, 12), "#cfe6f2", { x: x + a, y: y + c, z: HW + .02 + r * .01, ao: 0 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 24; i++) { const z = -11 + (i % 8) * 3.1 + (i / 8 | 0) % 2 * 1.4, y = 2.8 + (i / 8 | 0) * 2.4; b.add(stern(.2), "#fff0cc", { x: s * (SW - .02), y, z, ry: -s * Math.PI / 2, rz: i, ao: 0 }); }
  b.add(rbox(25, 1.25, .3, .09, 2), "#ecd2b4", { y: .62, z: HW + .15, oben: "#fff6e4", ao: .3 }).add(rbox(25, .14, .42, .06, 2), "#fff6e4", { y: 1.24, z: HW + .2, ao: 0 });
  for (const s of [-1, 1]) b.add(rbox(.3, 1.25, 44, .09, 2), "#ecd2b4", { x: s * (SW - .15), y: .62, z: 9.5, oben: "#fff6e4", ao: .3 }).add(rbox(.42, .14, 44, .06, 2), "#fff6e4", { x: s * (SW - .2), y: 1.24, z: 9.5, ao: 0 });
  // ---------- Fenster: Rahmen, Vorhänge, gemalter Garten ----------
  const bild = SO.leinwand(384, 512, (g, w, h) => {
    const v = (y0, y1, ...f) => { const q = g.createLinearGradient(0, y0, 0, y1); f.forEach((c, i) => q.addColorStop(i / (f.length - 1), c)); return q; }, kreis = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    g.fillStyle = fest ? v(0, h, "#8fb4e4", "#dbe8fa", "#fff0e0") : v(0, h * .8, "#4aa4ea", "#a4dcf6", "#fff2cc"); g.fillRect(0, 0, w, h);
    const so = g.createRadialGradient(w * .76, h * .2, 8, w * .76, h * .2, 170); so.addColorStop(0, "#fffbe4"); so.addColorStop(.16, "#fff3b8"); so.addColorStop(1, "rgba(255,240,180,0)"); g.fillStyle = so; g.fillRect(0, 0, w, h);
    const wolke = (x, y, s) => { for (const [f, dy] of [["#b9d6f0", 7], ["#ffffff", 0]]) { g.fillStyle = f; for (const [a, c, r] of [[0, 0, 30], [-32, 10, 21], [32, 9, 23], [-58, 17, 13], [58, 17, 13], [10, -14, 21]]) kreis(x + a * s, y + (c + dy) * s, r * s); } };
    wolke(110, 120, 1); wolke(300, 215, .7); wolke(60, 260, .55);
    const huegel = (y, a, p, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, y + Math.sin(x / w * 5 + p) * a + Math.sin(x / w * 11 + p * 2) * a * .3); g.lineTo(w, h); g.fill(); };
    huegel(315, 20, .4, fest ? "#c8d6f2" : v(290, 400, "#a8dcc8", "#8fcfae")); huegel(355, 18, 2.4, fest ? "#d8e2f6" : v(330, 460, "#9adc8a", "#6cc07a"));
    const baum = (x, y, s, f) => { g.fillStyle = "#8a5a4a"; g.fillRect(x - 6 * s, y - 46 * s, 12 * s, 52 * s); for (const [c, ox, k] of [[f[0], 4, 1], [f[1], -3, .82], [f[2], -10, .46]]) { g.fillStyle = c; for (const [a, d, r] of [[0, -84, 34], [-28, -64, 27], [28, -62, 28], [4, -108, 24]]) kreis(x + (a + ox) * s, y + (d + ox * .8) * s, r * k * s); } };
    baum(66, 402, 1.05, fest ? ["#9fb6da", "#dbe6f8", "#ffffff"] : ["#2f9a66", "#5cc06a", "#b4e472"]); baum(318, 392, .85, fest ? ["#9fb6da", "#dbe6f8", "#ffffff"] : ["#e0709a", "#ff9fc0", "#ffd4e2"]); baum(204, 382, .5, fest ? ["#9fb6da", "#dbe6f8", "#ffffff"] : ["#3aa87a", "#6fd088", "#c4ec88"]);
    huegel(418, 9, 4, fest ? "#f2f6ff" : v(405, 512, "#a4e06a", "#4fae5c")); if (!fest) for (let i = 0; i < 60; i++) { g.fillStyle = ["#fff", "#ffd84a", "#ff7a9c", "#b08cf4"][i % 4]; kreis((i * 67.3) % w, 436 + (i * 31.7) % 72, 2.4 + i % 3 * .8); }
    g.fillStyle = "#fffaf0"; for (let x = 8; x < w; x += 30) { g.beginPath(); g.moveTo(x, 446); g.lineTo(x, 404); g.lineTo(x + 8, 394); g.lineTo(x + 16, 404); g.lineTo(x + 16, 446); g.fill(); } g.fillRect(0, 412, w, 6); g.fillRect(0, 430, w, 6);
  });
  const glas = new Bau(), uv = [], fenster = (m, br, h, y) => {
    b.add(SO.bogenRahmen(br, h, .3, .3), "#f4dcc0", { in: m, y, oben: "#ffffff", ao: .15 }); const g = SO.bogen(br, h), p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / br + .5, p.getY(i) / h); glas.add(g, "#ffffff", { in: m, y, z: .02, ao: 0 });
    b.add(rbox(.16, h - .1, .16, .05, 1), "#fff6e8", { in: m, y: y + h / 2, z: .1, ao: 0 }); for (const q of [.36, .7]) b.add(rbox(br, .14, .16, .05, 1), "#fff6e8", { in: m, y: y + h * q, z: .1, ao: 0 });
    b.add(rbox(br + 1.1, .24, 1, .1, 2), "#f0d8bc", { in: m, y: y - .2, z: .45, oben: "#fffaf0" });
    for (const s of [-1, 1]) zw.add(SO.vorhang(1.5, h + 1.4, 4, .16, .42), "#f0705f", { in: m, x: s * (br / 2 + .35), y: y + h + .55, z: .55, sx: -s, oben: "#ffb48a", ao: .15 });
    zw.add(new T.CylinderGeometry(.09, .09, br + 2.6, 8).rotateZ(Math.PI / 2), "#ffcf6a", { in: m, y: y + h + .6, z: .5, ao: 0 }); for (const s of [-1, 1]) zw.add(new T.SphereGeometry(.2, 10, 8), "#ffcf6a", { in: m, x: s * (br / 2 + 1.35), y: y + h + .6, z: .5, ao: 0 });
  };
  fenster(SO.matrix(-.15, 0, HW), 4.4, 5.6, 2); fenster(SO.matrix(SW, 0, -5.6, -Math.PI / 2), 3.6, 5, 3.6); fenster(SO.matrix(SW, 0, 4.4, -Math.PI / 2), 3.6, 5, 3.6);
  const gg = glas.geo(); gg.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); gruppe.add(new T.Mesh(gg, new T.MeshBasicMaterial({ map: bild })));
  bo.spiegel(HW, [[-.15, 2, 4.4, 5.6]], "#d8ecff");
  SO.pflanze(b, -1.3, 1.92, HW + .55, 1.7, "#7a8cf0", "#2f9f6a", "#c4e87a", 2); SO.pflanze(b, 1.25, 1.92, HW + .5, 1.25, "#ffb63e", "#3fa87a", "#d4ee8a", 4);
  // Wimpel und Lichterkette
  const by = (x) => 8.7 - 1.15 * Math.abs(Math.sin((x + 12.5) / 25 * Math.PI * 3)), kp = []; for (let i = 0; i <= 40; i++) { const x = -12.4 + i * .62; kp.push([x, by(x), HW + .9]); }
  zw.add(SO.rohr(kp, .025, 60, 3), "#fff0d4", { ao: 0 }); for (let i = 0; i < 26; i++) { const x = -12 + i * .96, s = new T.Shape(); s.moveTo(-.34, 0); s.lineTo(.34, 0); s.quadraticCurveTo(.2, -.42, 0, -.72); s.quadraticCurveTo(-.2, -.42, -.34, 0); zw.add(new T.ShapeGeometry(s, 4), BUNT[i % 6], { x, y: by(x), z: HW + .92, ao: 0 }); }
  const li = []; for (let i = 0; i < 34; i++) { const x = -12 + i * .73; li.push([x, 1.62 + .16 * Math.cos(i * .8), HW + .34]); } gruppe.add(SO.lichter(li, ["#ffdf9a", "#ffd07a", "#fff2cc"], .085));
  // Kinderbilder links
  for (let i = 0; i < 5; i++) { const z = 7 + i * 3, y = 3.6 + Math.sin(i * 2.1) * .3, x = -SW + .05; b.add(rbox(.12, 1.9, 2.3, .04, 1), "#fffaf0", { x, y, z, rx: Math.sin(i * 3) * .05, ao: 0 }).add(new T.CircleGeometry(.5, 18), BUNT[i], { x: x + .08, y: y + .1, z: z - .4, ry: Math.PI / 2, ao: 0 }).add(new T.CircleGeometry(.34, 16), BUNT[(i + 2) % 6], { x: x + .09, y: y - .2, z: z + .5, ry: Math.PI / 2, sx: 1.3, ao: 0 }); }
  // ---------- Teppiche: große Blume, Wolke, Fransen ----------
  { const tx = -1.2, tz = 2.4, R = 3.4; let h = .036;
    const lage = (g, f) => gl.add(g.rotateX(-Math.PI / 2), f, { x: tx, y: h += .0012, z: tz, art: 3, ao: 0 }), blume = (r, tief, n, dreh = 0) => { const q = new T.Shape(); for (let i = 0; i <= n * 10; i++) { const w = i / n / 10 * 6.2832, k = r - tief + tief * Math.sqrt(Math.abs(Math.sin(w * n / 2))); q[i ? "lineTo" : "moveTo"](Math.cos(w + dreh) * k, Math.sin(w + dreh) * k); } return new T.ShapeGeometry(q); };
    lage(new T.CircleGeometry(R, 72), "#5f86dc"); lage(new T.CircleGeometry(R - .2, 72), "#fff2d8"); lage(new T.CircleGeometry(R - .32, 72), "#86b0f0"); lage(blume(2.86, .5, 8), "#fff2d8"); lage(blume(2.7, .5, 8), "#ff9a96"); lage(blume(2.05, .42, 8, .39), "#ffc0b0"); lage(blume(1.25, .2, 8), "#fff2d8"); lage(new T.CircleGeometry(.95, 40), "#ffc04a"); lage(blume(.6, .22, 5), "#ffe29a");
    for (let i = 0; i < 16; i++) { const w = i / 16 * 6.2832 + .196; gl.add(new T.CircleGeometry(.1, 12).rotateX(-Math.PI / 2), i % 2 ? "#ffd86a" : "#fff2d8", { x: tx + Math.cos(w) * (i % 2 ? 2.92 : 2.92), y: h + .001, z: tz + Math.sin(w) * 2.92, art: 3, ao: 0 }); }
    gl.add(new T.CylinderGeometry(R, R + .03, .035, 60, 1, true), "#4a68b8", { x: tx, y: .017, z: tz, ao: 0 });
    for (let i = 0; i < 48; i++) { const w = i / 48 * 6.2832; gl.add(new T.BoxGeometry(.1, .02, .26), i % 2 ? "#fff2d4" : "#ffd98a", { x: tx + Math.sin(w) * (R + .1), y: .014, z: tz + Math.cos(w) * (R + .1), ry: w, ao: 0 }); } }
  { const s = new T.Shape(), p = [[-1.9, 0, .8], [-1.1, .75, .95], [.2, 1.1, 1.1], [1.4, .6, .95], [2, -.2, .75], [1, -.8, .85], [-.3, -.95, .95], [-1.4, -.7, .8]]; p.forEach(([x, y, r], i) => { gl.add(new T.CylinderGeometry(r, r + .02, .036, 26), "#b8e4d4", { x: 4.2 + x, y: .017 + i * .0012, z: -4.4 + y, art: 3, ao: 0 }).add(new T.CylinderGeometry(r - .13, r - .13, .012, 26), "#e6f8ee", { x: 4.2 + x, y: .044 + i * .0006, z: -4.4 + y, art: 3, ao: 0 }); }); gl.add(new T.CylinderGeometry(1.5, 1.5, .012, 26), "#e6f8ee", { x: 4.2, y: .0445, z: -4.4, sz: .62, art: 3, ao: 0 }); }
  const n1 = b.netz(M.matt), n2 = gl.netz(M.glanz), n3 = zw.netz(M.zwei, false); n1.castShadow = n2.castShadow = false; gruppe.add(n1, n2, n3);
  for (const n of ["hinten", "links", "rechts"]) { const g = sonderForm(T, MO[n]); if (!g) continue; const m = new T.Mesh(g, M.matt); m.receiveShadow = true; gruppe.add(m); }
  if (fest) { const t = W.weihnachtsbaum(); t.position.set(.4, 0, -10.8); gruppe.add(t); }
  // ---------- Sonnenbahnen vom rechten Fenster, Staub im Licht ----------
  for (const [x, z, br, l, s] of [[3.4, -4.6, 2.9, 10.5, .4], [2.6, 1.5, 2.9, 11.5, .46], [4, 6.6, 2.4, 9, .36]]) { const f = SO.lichtfleck(br, l, "#ffd890", s, -.3); f.rotation.y = -Math.PI / 2; f.position.set(x, .062, z); gruppe.add(f); }
  { const st = SO.strahl([[0, 11, 0, 1.1, 0, 0, 0, 1.7], [2.9, 11, .4, .7, 2.9, 0, .4, 1.2], [-2.8, 11, -.4, .8, -2.8, 0, -.4, 1.3]], "#ffe2a4", .085); st.rotation.z = -.92; st.position.set(.5, -.4, -7.4); gruppe.add(st); }
  gruppe.add(SO.schweben(40, 16, 6, 16, "#ffeabc", .05, .55));

  // ---------- Holzeisenbahn: Schienen als Oval, der Zug fährt im Kreis ----------
  const gx = BX - ECKE, gz0 = BZ0 + ECKE, gz1 = BZ1 - ECKE, bog = ECKE * Math.PI / 2, la = [gz1 - gz0, bog, 2 * gx, bog, gz1 - gz0, bog, 2 * gx, bog], ganz = la.reduce((x, y) => x + y), aus = { x: 0, z: 0, w: 0 };
  // rechts nach hinten, hinten nach links, links nach vorn, vorn nach rechts
  const ort = (s) => { s = (s % ganz + ganz) % ganz; let i = 0; while (s > la[i]) s -= la[i++]; const k = i >> 1, w = -k * Math.PI / 2, [mx, mz] = [[gx, gz0], [-gx, gz0], [-gx, gz1], [gx, gz1]][k], r = i % 2 ? s / ECKE : 0, c = Math.cos(w), t = Math.sin(w);
    const lx = ECKE * Math.cos(r), lz = i % 2 ? -ECKE * Math.sin(r) : la[i] - s; aus.x = mx + lx * c - lz * t; aus.z = mz + lx * t + lz * c; aus.w = Math.PI - w + r; return aus; };
  { const sb = new Bau(), n = 132, pr = [[-.5, 0], [-.46, .085], [-.34, .09], [-.32, .05], [-.22, .05], [-.2, .09], [.2, .09], [.22, .05], [.32, .05], [.34, .09], [.46, .085], [.5, 0]], g = new T.BufferGeometry(), po = [], no = [], ix = [];
    for (let i = 0; i <= n; i++) { const o = ort(i / n * ganz), qx = Math.cos(o.w), qz = -Math.sin(o.w); pr.forEach(([q, y]) => { po.push(o.x + qx * q, y, o.z + qz * q); no.push(qx * (Math.abs(q) > .45 ? Math.sign(q) * .7 : 0), 1, qz * (Math.abs(q) > .45 ? Math.sign(q) * .7 : 0)); }); if (i < n) for (let k = 0; k < 11; k++) { const a = i * 12 + k, c = a + 12; ix.push(a, a + 1, c, a + 1, c + 1, c); } }
    g.setAttribute("position", new T.Float32BufferAttribute(po, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(no, 3)); g.setIndex(ix); { const p0 = new T.Vector3(...po.slice(0, 3)), p1 = new T.Vector3(...po.slice(3, 6)), p2 = new T.Vector3(...po.slice(36, 39)); if (p1.sub(p0).cross(p2.sub(p0)).y < 0) for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.setIndex(ix); }
    sb.add(g, "#e0a066", { art: 2, ao: 0, fn: (f, o) => { if (o.y < .06 && o.y > .01) f.set("#a8683e"); else if (o.y > .06) f.set("#f4c48c"); } }); const m = sb.netz(M.matt, false); gruppe.add(m); }
  const wagen = ["lok", "wagen1", "wagen2", "wagen3", "wagen1", "wagen2"].map((n) => { const g = sonderForm(T, MO[n]); if (!g) return null; const m = new T.Mesh(g, M.glanz); m.castShadow = m.receiveShadow = true; gruppe.add(m); return m; }).filter(Boolean);
  const rauch = new T.Vector3(); let fahrt = 0;
  return { zug(dt, t) { fahrt += dt * 4.2; wagen.forEach((m, i) => { const o = ort(fahrt - (i ? 1.52 + (i - 1) * 1.32 : 0)); m.position.set(o.x, .06 + Math.abs(Math.sin(t * 9 + i * 1.3)) * .014, o.z); m.rotation.set(0, o.w, Math.sin(t * 7 + i) * .014); });
      if (wagen[0]) { const m = wagen[0], c = K.kamera.position; rauch.set(m.position.x + Math.sin(m.rotation.y) * .48, 1.42, m.position.z + Math.cos(m.rotation.y) * .48); if (F && Math.abs(rauch.x - c.x) < 9 && rauch.z < c.z - 3) F.spur("lokrauch", "rauch", rauch, dt, 5, { farbe: "#ffffff", gr: [.13, .42], tempo: [.4, .8], hoch: 1, dauer: [.9, 1.4], deck: .55 }); } },
    neu() { fahrt = la[0] + bog * .6; } };
}

// ---------- Garn: eine Kugel, deren Farbe und Relief aus übereinander gewickelten Strängen gerechnet werden ----------
const BAENDER = 12, DICK = .078;
export function garnKugel(K) {
  const { THREE: T, W } = K, SO = W.sonder, band = [], farben = []; for (let i = 0; i < BAENDER; i++) { const y = 1 - 2 * ((i * .618 + .31) % 1), a = i * 2.39996 + .4, r = Math.sqrt(1 - y * y); band.push(new T.Vector4(Math.cos(a) * r, y * .82, Math.sin(a) * r, Math.sin(i * 4.3) * .2)); const q = band[i], l = Math.hypot(q.x, q.y, q.z); q.x /= l; q.y /= l; q.z /= l; farben.push(new T.Color("#ff4468")); }
  const breit = band.map((_, i) => .27 + (i * 7 % 5) * .03), g = new T.SphereGeometry(1, 52, 34), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let h = -.02; for (let k = 0; k < BAENDER; k++) { const r = breit[k] - Math.abs(v.x * band[k].x + v.y * band[k].y + v.z * band[k].z - band[k].w); if (r > 0) { h = .034 * (1 - k / BAENDER) * Math.min(1, r / .07); break; } } v.multiplyScalar(.985 + h); p.setXYZ(i, v.x, v.y, v.z); }
  const n = p.count; g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute("art", new T.BufferAttribute(new Float32Array(n), 1));
  const m = SO.klon(SO.M.matt), alt = m.onBeforeCompile, uni = { uBand: { value: band }, uBreit: { value: breit }, uGarn: { value: farben } };
  m.onBeforeCompile = function (sh) {
    alt.call(this, sh); Object.assign(sh.uniforms, uni);
    sh.fragmentShader = `uniform vec4 uBand[${BAENDER}]; uniform float uBreit[${BAENDER}]; uniform vec3 uGarn[${BAENDER}]; uniform mat3 normalMatrix;\n` + sh.fragmentShader.replace("#include <roughnessmap_fragment>", `
      vec3 gN; { vec3 P = normalize( vO ); gN = P; float schatten = 1.0; vec3 f = uGarn[ ${BAENDER - 1} ] * .5;
        for ( int i = 0; i < ${BAENDER}; i ++ ) { vec4 b = uBand[ i ]; float d = dot( P, b.xyz ) - b.w, r = uBreit[ i ] - abs( d );
          if ( r <= 0.0 ) { schatten = min( schatten, .42 + .58 * smoothstep( .0, .085, - r ) ); continue; }
          float u = d / ${DICK}, s = floor( u ), q = fract( u ) - .5; vec3 e1 = normalize( cross( b.xyz, vec3( .31, .87, .39 ) ) ), e2 = cross( b.xyz, e1 ), quer = normalize( b.xyz - P * dot( b.xyz, P ) ), lang = cross( quer, P );
          float w = atan( dot( P, e1 ), dot( P, e2 ) ), z = fract( sin( s * 12.99 + float( i ) * 7.7 ) * 437.5 ), dreh = w * 34.0 + q * 5.2 + z * 6.0, ply = sin( dreh ), rund = sqrt( max( 0.0, 1.0 - q * q * 3.4 ) );
          gN = normalize( P * ( rund + .12 ) + quer * ( q * 1.5 + cos( dreh ) * .2 ) + lang * cos( dreh ) * .34 );
          f = uGarn[ i ] * ( .86 + .26 * z ); f = mix( f * vec3( .46, .3, .52 ), f, smoothstep( .1, .85, rund ) ); f *= .84 + .2 * smoothstep( -.9, .5, ply ); f = mix( f, f * f + .16, .22 * smoothstep( .4, 1.0, ply ) * rund ); break; }
        diffuseColor.rgb = f * mix( vec3( .62, .42, .78 ), vec3( 1.0 ), schatten ) ; }
      #include <roughnessmap_fragment>`).replace("#include <emissivemap_fragment>", "normal = normalize( normalMatrix * gN );\n#include <emissivemap_fragment>");
  };
  m.customProgramCacheKey = () => "sonder-garn";
  const netz = new T.Mesh(g, m); netz.receiveShadow = true; const ziel = farben.map((c) => c.clone());
  return { netz, faerben(liste, i0, schritt) { for (let i = i0; i < BAENDER; i += schritt) ziel[i].set(liste[(i - i0) / schritt % liste.length]); }, neu() { farben.forEach((c, i) => { c.set(i % 3 ? "#ff4a6c" : "#ff6a80"); ziel[i].copy(c); }); }, schritt(dt) { farben.forEach((c, i) => c.lerp(ziel[i], Math.min(1, dt * 2.5))); } };
}

// Loser Faden, der dem Knäuel über den Boden nachläuft
export function faden(K) {
  const { THREE: T, W } = K, SO = W.sonder, N = 64, punkte = [], g = new T.BufferGeometry(), po = new Float32Array(N * 9), no = new Float32Array(N * 9), fa = new Float32Array(N * 9), ix = [], c = new T.Color("#ff7a92"), d = new T.Color("#e8406a");
  for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) { const o = (i * 3 + k) * 3, q = k === 1 ? c : d; fa.set([q.r, q.g, q.b], o); no.set([0, 1, 0], o); } if (i < N - 1) { const a = i * 3; for (const k of [0, 1]) ix.push(a + k, a + k + 3, a + k + 1, a + k + 1, a + k + 3, a + k + 4); } }
  g.setAttribute("position", new T.BufferAttribute(po, 3)); g.setAttribute("normal", new T.BufferAttribute(no, 3)); g.setAttribute("color", new T.BufferAttribute(fa, 3)); g.setAttribute("art", new T.BufferAttribute(new Float32Array(N * 3), 1)); g.setIndex(ix);
  const m = new T.Mesh(g, SO.M.zwei); m.frustumCulled = false; m.receiveShadow = true; let nr = 0;
  return { netz: m, neu(x, z) { punkte.length = 0; nr = 0; for (let i = 0; i < N; i++) punkte.push([x, z, 0]); },
    schritt(x, z, r) { const l = punkte[0], w = Math.hypot(x - l[0], z - l[1]); if (w > .13) { nr++; const sch = Math.sin(nr * .5) * .13 + Math.sin(nr * .21) * .12, dx = (x - l[0]) / w, dz = (z - l[1]) / w; punkte.unshift([x, z, sch, -dz, dx]); punkte.length = N; }
      const b = .03 + r * .016; for (let i = 0; i < N; i++) { const q = punkte[i], v = punkte[Math.max(0, i - 1)], s = q[2] * Math.min(1, i / 5), px = q[0] + (q[3] || 0) * s, pz = q[1] + (q[4] || 0) * s, dx = v[0] - q[0], dz = v[1] - q[1], l = Math.hypot(dx, dz) || 1, br = b * Math.min(1, (N - 1 - i) / 6), o = i * 9;
        po[o] = px - dz / l * br; po[o + 1] = .05; po[o + 2] = pz + dx / l * br; po[o + 3] = px; po[o + 4] = .05 + br; po[o + 5] = pz; po[o + 6] = px + dz / l * br; po[o + 7] = .05; po[o + 8] = pz - dx / l * br; } g.attributes.position.needsUpdate = true; } };
}

// Weicher Lichtkranz unter allem, was schon klebt: ein Aufruf für alle
export function schein(K, zahl) {
  const { THREE: T, W } = K, m = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { zeit: W.stil.U.sZeit },
    vertexShader: "varying vec2 p; varying float ph; void main() { p = position.xz; vec4 q = instanceMatrix * vec4(position, 1.); ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; gl_Position = projectionMatrix * modelViewMatrix * q; }",
    fragmentShader: `varying vec2 p; varying float ph; uniform float zeit; void main() { float r = length(p), s = .5 + .5 * sin(zeit * 3.4 - ph), k = smoothstep(.62, .78, r) * smoothstep(.96, .82, r), a = k * (.5 + .4 * s) + smoothstep(1., .2, r) * (.22 + .12 * s); gl_FragColor = vec4(mix(vec3(1., .74, .2), vec3(1., .97, .74), k), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), zahl);
  m.frustumCulled = false; m.renderOrder = 3; m.count = 0; return m;
}

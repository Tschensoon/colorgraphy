// Aussehen für „Fröbelinchen rennt“: Oberflächen (im Browser gemalt), Figuren, Kita-Welt und Hindernisse.
// Alles wird hier aus Code erzeugt, es gibt keine fremden Bilder oder Modelle. Maße in Metern, Figuren schauen nach -z.
import { stil } from "./stil-kern.js?v=2";
import { wildnis } from "./stil-wildnis.js?v=1";
import { dekoTag } from "./stil-deko-tag.js?v=1";
import { sonder } from "./stil-sonder.js?v=2";
import { luftwerk } from "./stil-luft.js?v=1";
import { figuren } from "./stil-figuren.js?v=4";
import { farbregie } from "./stil-farben.js?v=2";
import { landschaft } from "./stil-landschaft.js?v=1";
import { saisonDeko } from "./stil-saison.js?v=1";
import { stilHindernisse } from "./stil-hindernisse.js?v=3";
export function welt(T, handy) {
  const STIL = stil(T);
  let spar = 1;   // Deko-Dichte, siehe sparen()
  const zufall = (a, b) => a + Math.random() * (b - a);
  const wahl = (liste) => liste[Math.floor(Math.random() * liste.length)];

  // ---------- Oberflächen ----------
  function leinwand(w, h, malen, wiederholen = true) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    malen(c.getContext("2d", { willReadFrequently: true }), w, h);   // im Hauptspeicher malen: Zurücklesen wartet sonst auf die Grafikkarte, die gerade Shader übersetzt
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    if (wiederholen) t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }
  // Normalenkarte aus einer Zeichnung (hell = hoch): gibt Oberflächen Relief, ohne zusätzliche Dreiecke
  function normalAus(quelle, staerke = 2) {
    const c = quelle.image || quelle, w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data;
    const aus = document.createElement("canvas"); aus.width = w; aus.height = h;
    const g = aus.getContext("2d"), bild = g.createImageData(w, h), o = bild.data;
    const H = (x, y) => { const k = ((((y + h) % h) * w + ((x + w) % w)) * 4); return (d[k] + d[k + 1] + d[k + 2]) / 765; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (H(x - 1, y) - H(x + 1, y)) * staerke, ny = (H(x, y + 1) - H(x, y - 1)) * staerke, l = Math.hypot(nx, ny, 1), k = (y * w + x) * 4;
      o[k] = (nx / l * .5 + .5) * 255; o[k + 1] = (ny / l * .5 + .5) * 255; o[k + 2] = (1 / l * .5 + .5) * 255; o[k + 3] = 255;
    }
    g.putImageData(bild, 0, 0);
    const t = new T.CanvasTexture(aus); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    return t;
  }
  const rauschen = (g, w, h, n, farben, groesse = 1) => {
    for (let i = 0; i < n; i++) { g.fillStyle = wahl(farben); g.fillRect(Math.random() * w, Math.random() * h, groesse, groesse); }
  };
  const gras = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#6fae45"; g.fillRect(0, 0, w, h);
    rauschen(g, w, h, 5000, ["#5f9e3a", "#7dbd52", "#86c65a", "#5a9437", "#73b34a"], 2);
    g.lineWidth = 1.2;
    for (let i = 0; i < 900; i++) {      // Halme
      const x = Math.random() * w, y = Math.random() * h;
      g.strokeStyle = wahl(["#4f8a30", "#8fce62", "#69a843"]);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + zufall(-2, 2), y - zufall(3, 7)); g.stroke();
    }
  });
  gras.repeat.set(90, 90);
  const holz = leinwand(256, 64, (g, w, h) => {
    g.fillStyle = "#b5824f"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      g.strokeStyle = wahl(["rgba(110,62,28,.35)", "rgba(80,44,20,.3)", "rgba(220,170,120,.3)"]); g.lineWidth = zufall(.6, 2);
      const y = Math.random() * h; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 30 + i) * 2);
      g.stroke();
    }
  });
  const rinde = leinwand(64, 256, (g, w, h) => {
    g.fillStyle = "#6b4a2f"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = wahl(["#4e3420", "#82603f", "#5c3f27"]); g.lineWidth = zufall(1, 3);
      const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= h; y += 20) g.lineTo(x + zufall(-3, 3), y);
      g.stroke();
    }
  });
  const laub = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#3e7f2e"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = wahl(["#4b9236", "#5aa63f", "#346e27", "#6bb64a", "#2d6223"]);
      g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, zufall(2, 5), zufall(1.5, 3), Math.random() * 3, 0, 7); g.fill();
    }
  });
  // Giraffenmuster: unregelmäßige Flecken mit hellen Linien (Voronoi), waagerecht nahtlos
  const giraffe = leinwand(512, 256, (g, w, h) => {
    const punkte = Array.from({ length: 70 }, () => [Math.random() * w, Math.random() * h, zufall(-8, 8)]);
    const bild = g.createImageData(w, h), d = bild.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let a = 1e9, b = 1e9, ton = 0;
      for (const [px, py, t] of punkte) {
        let dx = Math.abs(x - px); dx = Math.min(dx, w - dx);
        const e = dx * dx + (y - py) * (y - py);
        if (e < a) { b = a; a = e; ton = t; } else if (e < b) b = e;
      }
      const linie = Math.sqrt(b) - Math.sqrt(a) < 5;
      const k = (y * w + x) * 4, n = Math.random() * 10 - 5;
      if (linie) { d[k] = 252 + n; d[k + 1] = 222 + n; d[k + 2] = 170 + n; }
      else { d[k] = 230 + ton + n; d[k + 1] = 128 + ton + n; d[k + 2] = 34 + n; }
      d[k + 3] = 255;
    }
    g.putImageData(bild, 0, 0);
  });
  const fell = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const x = Math.random() * w, y = Math.random() * h, l = zufall(3, 7), a = Math.PI / 2 + zufall(-.5, .5), t = Math.round(zufall(60, 200));
      g.strokeStyle = `rgb(${t},${t},${t})`; g.lineWidth = zufall(.6, 1.4);
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); g.moveTo(x + dx, y + dy); g.lineTo(x + dx + Math.cos(a) * l, y + dy + Math.sin(a) * l); g.stroke(); }
    }
  });
  const fellNormal = normalAus(fell, 1.6); fellNormal.repeat.set(4, 3);
  const stoff = (farbe, linien) => leinwand(128, 128, (g, w, h) => {
    g.fillStyle = farbe; g.fillRect(0, 0, w, h);
    g.strokeStyle = linien; g.lineWidth = 1;
    for (let i = -h; i < w; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
    rauschen(g, w, h, 1500, ["rgba(255,255,255,.08)", "rgba(0,0,0,.08)"]);
  });
  const haar = leinwand(128, 128, (g, w, h) => {
    g.fillStyle = "#e6c25a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = wahl(["#f6dc85", "#cfa63e", "#fbe7a1", "#d9b24b"]); g.lineWidth = zufall(.5, 1.5);
      const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, h / 3, x - 4, h * 2 / 3, x + zufall(-3, 3), h); g.stroke();
    }
  });
  const dach = leinwand(128, 128, (g, w, h) => {
    for (let r = 0; r < 8; r++) for (let c = -1; c < 9; c++) {
      g.fillStyle = `hsl(${zufall(4, 12)}, ${zufall(55, 65)}%, ${zufall(40, 50)}%)`;
      g.beginPath(); g.roundRect(c * 16 + (r % 2) * 8, r * 16, 15, 15, [0, 0, 6, 6]); g.fill();
    }
  });
  const hauswand = (farbe, tuer) => leinwand(256, 256, (g, w, h) => {
    g.fillStyle = farbe; g.fillRect(0, 0, w, h);
    rauschen(g, w, h, 3000, ["rgba(0,0,0,.04)", "rgba(255,255,255,.08)"], 2);
    const fenster = (x, y, b, hh) => {
      g.fillStyle = "#ffffff"; g.fillRect(x - 6, y - 6, b + 12, hh + 12);
      const v = g.createLinearGradient(x, y, x + b, y + hh); v.addColorStop(0, "#9fd3f2"); v.addColorStop(1, "#4f8fbf");
      g.fillStyle = v; g.fillRect(x, y, b, hh);
      g.fillStyle = "#ffffff"; g.fillRect(x + b / 2 - 3, y, 6, hh); g.fillRect(x, y + hh / 2 - 3, b, 6);
    };
    fenster(30, 60, 70, 70); fenster(156, 60, 70, 70);
    if (tuer) { g.fillStyle = tuer; g.fillRect(100, 150, 56, 106); g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(145, 205, 4, 0, 7); g.fill(); }
    else fenster(93, 170, 70, 60);
  }, false);
  // Wolke: alle Bällchen bleiben sicher innerhalb des Bildes, sonst entstehen harte Kanten
  const wolke = leinwand(512, 256, (g, w, h) => {
    const ball = (x, y, r, farbe) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, `rgba(${farbe},.95)`); v.addColorStop(.6, `rgba(${farbe},.55)`); v.addColorStop(1, `rgba(${farbe},0)`); g.fillStyle = v; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const teile = [];
    for (let i = 0; i < 20; i++) { const q = Math.random(), r = zufall(34, 70) * (1 - Math.abs(q - .5) * .9); teile.push([86 + q * 340, zufall(112, 150) - r * .25, r]); }
    for (const [x, y, r] of teile) ball(x, y + r * .22, r * 1.02, "178,198,224");   // bläuliche Unterseite
    for (const [x, y, r] of teile) ball(x, y, r, "255,255,255");
    // zur Sicherheit läuft der Rand immer ganz aus
    g.globalCompositeOperation = "destination-in";
    const maske = g.createRadialGradient(w / 2, h / 2, h * .34, w / 2, h / 2, w / 2 * .98); maske.addColorStop(0, "#000"); maske.addColorStop(1, "rgba(0,0,0,0)");
    g.save(); g.translate(0, h / 2); g.scale(1, h / w * 1.25); g.translate(0, -h / 2); g.fillStyle = maske; g.fillRect(-w, -h * 3, w * 3, h * 7); g.restore();
    g.globalCompositeOperation = "source-over";
  }, false);

  // ---------- Materialien ----------
  const std = (o) => new T.MeshStandardMaterial(o);
  const plueschBasis = { roughness: 1, sheen: 1, sheenRoughness: .5, normalMap: fellNormal, normalScale: new T.Vector2(.8, .8) };
  const mat = {
    gras: std({ map: gras, roughness: 1 }),
    holz: std({ map: holz, roughness: .8 }),
    rinde: std({ map: rinde, roughness: 1, normalMap: normalAus(rinde, 4) }),
    laub: std({ map: laub, roughness: .95, normalMap: handy ? null : normalAus(laub, 4) }),
    dach: std({ map: dach, roughness: .8 }),
    sand: std({ color: "#e9d29a", roughness: 1 }),
    pfuetze: std({ color: "#6f9fc4", roughness: .04, metalness: .2, transparent: true, opacity: .82, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    metall: std({ color: "#2f7fd0", roughness: .3, metalness: .6 }),
    metallRot: std({ color: "#d84a3a", roughness: .35, metalness: .5 }),
    plastikGelb: std({ color: "#ffcd2e", roughness: .35 }),
    plastikRot: std({ color: "#e94b3c", roughness: .35 }),
    stern: std({ color: "#ffc928", roughness: .3, metalness: .55, emissive: "#ffb000", emissiveIntensity: 1.1 }),
    giraffe: new T.MeshPhysicalMaterial({ map: giraffe, ...plueschBasis, sheenColor: new T.Color("#ffd29a") }),
    giraffeHell: new T.MeshPhysicalMaterial({ color: "#fbe2b8", ...plueschBasis, sheenColor: new T.Color("#fff1d8") }),
    giraffeDunkel: new T.MeshPhysicalMaterial({ color: "#7a3f12", ...plueschBasis, sheenColor: new T.Color("#c47a3a") }),
    auge: std({ color: "#15100b", roughness: .15 }),
    glanz: new T.MeshBasicMaterial({ color: "#ffffff" }),
    haut: new T.MeshPhysicalMaterial({ color: "#efc3a0", roughness: .6, sheen: .4, sheenColor: new T.Color("#ffd8c8") }),
    haar: std({ map: haar, roughness: .55 }),
    shirt: std({ map: stoff("#e2577b", "rgba(0,0,0,.08)"), roughness: .9 }),
    jeans: std({ map: stoff("#3b5a8c", "rgba(255,255,255,.12)"), roughness: .95 }),
    schuh: std({ color: "#f4f4f2", roughness: .7 }),
    sohle: std({ color: "#555", roughness: .9 }),
    lippe: std({ color: "#c76a6a", roughness: .5 }),
    wolke: new T.SpriteMaterial({ map: wolke, transparent: true, depthWrite: false, fog: false }),
    haus: [["#fff1c9", "#3d8fd6"], ["#dceefe", "#e2574c"], ["#ffe1e8", "#43a047"], ["#e9f7dc", "#fb8c00"]].map(([w, t], i) =>
      std({ map: hauswand(w, i % 2 ? null : t), roughness: .9 })),
  };

  // ---------- Formen ----------
  const uvSkala = (geo, su, sv) => {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
    return geo;
  };
  const kugel = new T.SphereGeometry(1, 28, 20);
  // Gemeinsam genutzte Formen werden markiert und beim Aufräumen nicht freigegeben
  const geteilt = (g) => { g.userData.geteilt = true; return g; };
  const einzel = (m) => { m.userData.einzel = true; return m; };
  geteilt(kugel);
  const formCache = new Map();
  // Maße auf Stufen runden (große Maße auf 0,25 m, kleine auf 0,05 m), damit zufällige Größen sich Formen teilen
  const stufe = (a) => typeof a !== "number" || Number.isInteger(a) ? a : Math.abs(a) >= 1 ? Math.round(a * 4) / 4 : Math.max(.01, Math.round(a * 20) / 20);
  const zwischen = (art, Klasse, roh) => {
    const args = roh.map((a, i) => i < 3 ? stufe(a) : a);   // nur die Maße, nicht Winkel oder Unterteilungen
    const key = art + args.map(a => typeof a === "number" ? a.toFixed(2) : String(a)).join(",");
    if (!formCache.has(key)) formCache.set(key, geteilt(new Klasse(...args)));
    return formCache.get(key);
  };
  const zyl = (...a) => zwischen("z", T.CylinderGeometry, a), kegel = (...a) => zwischen("k", T.ConeGeometry, a), kiste = (...a) => zwischen("b", T.BoxGeometry, a);
  const geo = {
    ball: geteilt(new T.SphereGeometry(.45, 32, 20)),
    stern: (() => {
      const f = new T.Shape();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? .13 : .3, w = i / 10 * Math.PI * 2; f[i ? "lineTo" : "moveTo"](Math.sin(w) * r, Math.cos(w) * r); }
      const g = new T.ExtrudeGeometry(f, { depth: .06, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 2 }); g.center(); return geteilt(g);
    })(),
    blatt: geteilt(new T.IcosahedronGeometry(1, 2)),
  };

  // Körper und Glieder als Mesh mit Schatten
  const teil = (geom, m, eltern, x = 0, y = 0, z = 0) => {
    const k = new T.Mesh(geom, m); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true;
    eltern.add(k); return k;
  };
  const gelenk = (eltern, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); eltern.add(g); return g; };

  // ---------- Weiche Körper aus einem Stück ----------
  // Ein Formfeld gibt für jeden Punkt den Abstand zur Oberfläche an (negativ = innen). Mehrere Grundformen werden
  // weich ineinander geblendet, das Feld wird in einem Gitter abgetastet und daraus ein glattes Netz gebaut
  // (Surface Nets). So gibt es keine harten Kanten, wo Rumpf, Brust und Hals aufeinandertreffen.
  const F = {
    weich(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; },
    ei(x, y, z, cx, cy, cz, rx, ry, rz) {                // Ellipsoid (Näherung, für weiches Mischen genau genug)
      const l = Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz); return (l - 1) * Math.min(rx, ry, rz);
    },
    stab(x, y, z, a, b, ra, rb) {                        // Kapsel von a nach b mit Radius ra → rb
      const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
      const h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
      return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
    },
  };
  function formNetz(feld, [x0, y0, z0], [x1, y1, z1], s, extra) {
    const nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1, nz = Math.ceil((z1 - z0) / s) + 1;
    const w = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) w[id(i, j, k)] = feld(x0 + i * s, y0 + j * s, z0 + k * s);
    const zelle = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], ext = [];
    const KANTEN = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const c = new Float32Array(8), e = s * .5;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let innen = 0;
      for (let n = 0; n < 8; n++) { c[n] = w[id(i + (n & 1), j + ((n >> 1) & 1), k + ((n >> 2) & 1))]; if (c[n] < 0) innen++; }
      if (innen === 0 || innen === 8) continue;
      let sx = 0, sy = 0, sz = 0, anz = 0;
      for (const [a, b] of KANTEN) {
        if ((c[a] < 0) === (c[b] < 0)) continue;
        const t = c[a] / (c[a] - c[b]);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; anz++;
      }
      const x = x0 + (i + sx / anz) * s, y = y0 + (j + sy / anz) * s, z = z0 + (k + sz / anz) * s;
      const gx = feld(x + e, y, z) - feld(x - e, y, z), gy = feld(x, y + e, z) - feld(x, y - e, z), gz = feld(x, y, z + e) - feld(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1;
      zelle[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(gx / gl, gy / gl, gz / gl);
      if (extra) ext.push(...extra(x, y, z));
    }
    // je Gitterkante mit Vorzeichenwechsel ein Viereck aus den vier anliegenden Zellen; Richtung am Feld ausrichten
    const idx = [], A = [0, 0, 0], B = [0, 0, 0];
    const viereck = (q) => {
      if (q.some(v => v < 0)) return;
      const [a, b, cc, d] = q;
      for (let n = 0; n < 3; n++) { A[n] = pos[b * 3 + n] - pos[a * 3 + n]; B[n] = pos[cc * 3 + n] - pos[a * 3 + n]; }
      const fx = A[1] * B[2] - A[2] * B[1], fy = A[2] * B[0] - A[0] * B[2], fz = A[0] * B[1] - A[1] * B[0];
      const dot = fx * (nor[a * 3] + nor[cc * 3]) + fy * (nor[a * 3 + 1] + nor[cc * 3 + 1]) + fz * (nor[a * 3 + 2] + nor[cc * 3 + 2]);
      if (dot >= 0) idx.push(a, b, cc, a, cc, d); else idx.push(a, cc, b, a, d, cc);
    };
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const v0 = w[id(i, j, k)] < 0;
      if (j > 0 && k > 0 && v0 !== (w[id(i + 1, j, k)] < 0)) viereck([zelle[id(i, j - 1, k - 1)], zelle[id(i, j, k - 1)], zelle[id(i, j, k)], zelle[id(i, j - 1, k)]]);
      if (i > 0 && k > 0 && v0 !== (w[id(i, j + 1, k)] < 0)) viereck([zelle[id(i - 1, j, k - 1)], zelle[id(i, j, k - 1)], zelle[id(i, j, k)], zelle[id(i - 1, j, k)]]);
      if (i > 0 && j > 0 && v0 !== (w[id(i, j, k + 1)] < 0)) viereck([zelle[id(i - 1, j - 1, k)], zelle[id(i, j - 1, k)], zelle[id(i, j, k)], zelle[id(i - 1, j, k)]]);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
    if (extra) { const n = ext.length / (pos.length / 3); geo.setAttribute(n === 1 ? "hell" : "color", new T.Float32BufferAttribute(ext, n)); }
    geo.setIndex(idx); geo.computeBoundingSphere();
    return geteilt(geo);
  }
  // runder Stab für Beine und Arme: oben am Gelenk (y = 0), nach unten verjüngt, beide Enden abgerundet
  function rundStab(ro, ru, l) {
    const key = `rs${ro},${ru},${l}`;
    if (!formCache.has(key)) {
      const p = [[0, -l - ru * .55], [ru * .6, -l - ru * .45], [ru * .92, -l - ru * .12], [ru, -l + ru * .3]];
      for (let i = 1; i < 6; i++) { const t = i / 6; p.push([ru + (ro - ru) * t + Math.sin(t * Math.PI) * ro * .06, -l + ru * .3 + (l - ru * .3 - ro * .3) * t]); }
      p.push([ro, -ro * .3], [ro * .92, ro * .12], [ro * .6, ro * .45], [0, ro * .55]);
      formCache.set(key, geteilt(new T.LatheGeometry(p.map(([x, y]) => new T.Vector2(x, y)), 22)));
    }
    return formCache.get(key);
  }

  // ---------- Weg, Hecken, Deko ----------
  // Weg, Randsteine, Hecken, Gras, Boden, Himmel und Ferne: stil-landschaft.js

  // ---------- Hindernisse, Törtchen, Booster, Blase, Schilder, Pfeile, Tafeln: stil-hindernisse.js ----------
  const hindernis = (typ, breite) => DINGE.hindernis(typ, breite);
  function weltHindernis(typ, breite, extra) {
    if (typ !== "affe") return DINGE.weltHindernis(typ, breite);
    // Affe auf der Hecke wirft eine Banane auf den Weg: drüberspringen
    const g = new T.Group(), spurX = extra || 0, seite = spurX > 0 ? 1 : spurX < 0 ? -1 : wahl([-1, 1]);
    const a = wurfAffe(); a.gruppe.position.set(seite * (breite / 2 + .55) - spurX, 1.45, 0); a.gruppe.rotation.y = seite * Math.PI / 2; a.gruppe.scale.setScalar(1.6); g.add(a.gruppe);
    const b = banane(); b.visible = false; g.add(b);
    Object.assign(g.userData, { affe: a.gruppe, arm: a.arm, affeY: 1.45, banane: b, wurf: -1, start: new T.Vector3(seite * (breite / 2 + .3) - spurX, 2.5, 0) });
    return g;
  }
  const stern = () => DINGE.stern(), toertchen = () => DINGE.toertchen(), booster = (typ) => DINGE.booster(typ), blase = () => DINGE.blase();
  const pfeilSchild = (dreh) => DINGE.pfeilSchild(dreh), bodenPfeil = (dreh) => DINGE.bodenPfeil(dreh);
  // Stern für die Luftwelt: kräftiges Orange mit dunklem Rand, damit er sich vom hellen Himmel und den Wolken abhebt.
  // Der Rand ist dieselbe Form, etwas größer und nach innen gedreht (man sieht nur ihre Rückseite) – alles in einem Netz, also ein Zeichenaufruf je Stern.
  let sternFlugGeo = null, sternFlugMat = null;
  function sternFlug() {
    if (!sternFlugGeo) {
      const g = geo.stern.index ? geo.stern.toNonIndexed() : geo.stern, p = g.attributes.position.array, nn = g.attributes.normal.array, n = p.length;
      const pos = new Float32Array(n * 2), nor = new Float32Array(n * 2), col = new Float32Array(n * 2);
      const innen = new T.Color("#ffc21e"), rand = new T.Color("#c8641c");
      pos.set(p); nor.set(nn);
      for (let i = 0; i < n; i += 3) { col[i] = innen.r; col[i + 1] = innen.g; col[i + 2] = innen.b; col[n + i] = rand.r; col[n + i + 1] = rand.g; col[n + i + 2] = rand.b; }
      for (let i = 0; i < n; i += 9) for (const [von, nach] of [[0, 0], [3, 6], [6, 3]]) for (let k = 0; k < 3; k++) {   // Rand: größer, Dreiecke umgedreht
        pos[n + i + nach + k] = p[i + von + k] * (k === 2 ? 2.2 : 1.24); nor[n + i + nach + k] = -nn[i + von + k];
      }
      sternFlugGeo = new T.BufferGeometry();
      sternFlugGeo.setAttribute("position", new T.BufferAttribute(pos, 3)); sternFlugGeo.setAttribute("normal", new T.BufferAttribute(nor, 3)); sternFlugGeo.setAttribute("color", new T.BufferAttribute(col, 3));
      sternFlugMat = std({ vertexColors: true, roughness: .6, metalness: 0, emissive: "#ffae00", emissiveIntensity: .38 });
    }
    return new T.Mesh(sternFlugGeo, sternFlugMat);
  }
  // Partikel, Wetter, Vögel und der weiche Fleck unter den Figuren: stil-luft.js

  // ---------- Aufräumen entfernter Wegabschnitte (sonst wächst der Grafikspeicher mit jeder Ecke) ----------
  function entsorgen(obj) {
    obj.traverse(k => {
      if (k.isInstancedMesh) k.dispose();
      if (k.geometry && !k.geometry.userData.geteilt) k.geometry.dispose();
      const m = k.material; if (m && !Array.isArray(m) && m.userData.einzel) m.dispose();
    });
  }

  // Sprechblase über einer Figur (eine Zeichnung für alle, wird nicht weggeräumt)
  const blasenGeo = geteilt(new T.PlaneGeometry(1, 1));
  const blasenMat = {};
  function sprechblase(zeilen) {
    const key = zeilen.join("|");
    if (!blasenMat[key]) {
      const t = froebelFlaeche(512, 230, (g, w, h) => {
        g.fillStyle = "#ffffff"; g.strokeStyle = "#1d3a33"; g.lineWidth = 8;
        g.beginPath(); g.roundRect(8, 8, w - 16, h - 64, 40); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(w / 2 - 34, h - 60); g.lineTo(w / 2 - 6, h - 10); g.lineTo(w / 2 + 22, h - 60); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(w / 2 - 34, h - 58); g.lineTo(w / 2 - 6, h - 10); g.lineTo(w / 2 + 22, h - 58); g.stroke();
        g.fillStyle = "#1d3a33"; g.textAlign = "center"; g.textBaseline = "middle";
        let px = 52; g.font = schrift(px);
        while (Math.max(...zeilen.map(z => g.measureText(z).width)) > w - 70 && px > 24) g.font = schrift(px -= 2);
        zeilen.forEach((z, i) => g.fillText(z, w / 2, 8 + (h - 72) / 2 + (i - (zeilen.length - 1) / 2) * px * 1.1));
      });
      blasenMat[key] = new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false });
    }
    const s = new T.Sprite(blasenMat[key]); s.geometry.userData.geteilt = true; s.scale.set(3.3, 3.3 * 230 / 512, 1);
    return s;
  }

  // ---------- Fröbel: Banner, Werbetafeln und Schilder ----------
  // Das Logo kommt als Bild (spiel/froebel-logo.png), Texte in Figtree (wie auf der Seite) in den Fröbel-Farben.
  // Bis Logo und Schrift geladen sind, steht eine gezeichnete Fassung da; danach werden die Flächen neu gemalt.
  const FR = { dunkel: "#004d3a", gruen: "#3baa35", hell: "#a8c700" };
  const logoBild = new Image();
  const neuMalen = [];
  function froebelFlaeche(w, h, malen) {
    const t = leinwand(w, h, malen, false);
    neuMalen.push(() => { const g = t.image.getContext("2d"); g.clearRect(0, 0, w, h); malen(g, w, h); t.needsUpdate = true; });
    return t;
  }
  Promise.all([
    new Promise(r => { logoBild.onload = r; logoBild.onerror = r; logoBild.src = "spiel/froebel-logo.png"; }),
    document.fonts ? document.fonts.load("800 80px Figtree").catch(() => {}) : null,
  ]).then(() => neuMalen.forEach(f => f()));
  const schrift = (px) => `800 ${px}px Figtree, "Trebuchet MS", Arial, sans-serif`;
  // Bildzeichen: helles Quadrat, grüner Kreis, dunkles Dreieck (Größe s = Kantenlänge des Quadrats)
  function zeichen(g, x, y, s) {
    g.fillStyle = FR.hell; g.fillRect(x, y + s, s, s);
    g.fillStyle = FR.gruen; g.beginPath(); g.arc(x + s * 1.62, y + s * .5, s * .5, 0, 7); g.fill();
    g.fillStyle = FR.dunkel; g.beginPath(); g.moveTo(x + s * 1.12, y + s); g.lineTo(x + s * 2.12, y + s); g.lineTo(x + s * 2.12, y + s * 2); g.closePath(); g.fill();
  }
  let logoAusschnitt = null;
  function logoMalen(g, cx, cy, hoehe) {            // Logo mittig um (cx, cy), so hoch wie „hoehe“
    if (logoBild.naturalWidth) {
      if (!logoAusschnitt) {                          // weißen Rand des Bildes abschneiden
        const c = document.createElement("canvas"), w = logoBild.naturalWidth, h = logoBild.naturalHeight; c.width = w; c.height = h;
        const k = c.getContext("2d", { willReadFrequently: true }); k.drawImage(logoBild, 0, 0); const d = k.getImageData(0, 0, w, h).data;
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4; if (d[i + 3] > 40 && d[i] + d[i + 1] + d[i + 2] < 690) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        }
        logoAusschnitt = x1 > x0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : [0, 0, w, h];
      }
      const [x0, y0, w, h] = logoAusschnitt, b = w * hoehe / h;
      g.drawImage(logoBild, x0, y0, w, h, cx - b / 2, cy - hoehe / 2, b, hoehe);
    } else {
      const s = hoehe / 2; g.font = schrift(hoehe * .62); g.textBaseline = "alphabetic";
      const tb = g.measureText("Fröbel").width, b = s * 2.12 + s * .7 + tb, x = cx - b / 2;
      zeichen(g, x, cy - hoehe / 2, s);
      g.fillStyle = FR.dunkel; g.fillText("Fröbel", x + s * 2.82, cy + hoehe * .38);
    }
  }
  const TEXTE = { ohren: ["Ohren auf", "für Kinder!"], kitas: ["Kitas", "für Kinder."] };
  // große Tafel: weiß, Logo oder Spruch in Dunkelgrün, unten ein Streifen in Hellgrün und Grün
  const tafelBild = {
    logo: froebelFlaeche(1024, 512, (g, w, h) => {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); logoMalen(g, w / 2, h * .44, h * .5);
      g.fillStyle = FR.hell; g.fillRect(0, h - 44, w * .5, 44); g.fillStyle = FR.gruen; g.fillRect(w * .5, h - 44, w * .5, 44);
    }),
  };
  for (const [art, [a, b]] of Object.entries(TEXTE)) {
    tafelBild[art] = froebelFlaeche(1024, 512, (g, w, h) => {
      g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h);
      zeichen(g, 70, 120, 105);
      g.fillStyle = FR.dunkel; g.textBaseline = "alphabetic";
      let px = 150; g.font = schrift(px);
      while (Math.max(g.measureText(a).width, g.measureText(b).width) > w - 400 && px > 60) g.font = schrift(px -= 6);
      g.fillText(a, 340, 220); g.fillStyle = FR.gruen; g.fillText(b, 340, 220 + px * 1.05);
      g.fillStyle = FR.hell; g.fillRect(0, h - 44, w * .5, 44); g.fillStyle = FR.gruen; g.fillRect(w * .5, h - 44, w * .5, 44);
    });
  }
  // kleines Schild: dunkelgrün mit weißer Schrift und hellgrünem Quadrat
  const schildBild = {};
  for (const [art, [a, b]] of Object.entries(TEXTE)) {
    schildBild[art] = froebelFlaeche(512, 256, (g, w, h) => {
      g.fillStyle = FR.dunkel; g.beginPath(); g.roundRect(0, 0, w, h, 26); g.fill();
      g.fillStyle = FR.hell; g.fillRect(34, 40, 46, 46); g.fillStyle = FR.gruen; g.beginPath(); g.arc(57, 140, 22, 0, 7); g.fill();
      g.fillStyle = "#ffffff"; g.textBaseline = "alphabetic";
      let px = 78; g.font = schrift(px);
      while (Math.max(g.measureText(a).width, g.measureText(b).width) > w - 140 && px > 30) g.font = schrift(px -= 4);
      g.fillText(a, 112, 112); g.fillStyle = FR.hell; g.fillText(b, 112, 112 + px * 1.05);
    });
  }
  const bannerBild = froebelFlaeche(1024, 192, (g, w, h) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, w, h); logoMalen(g, w / 2, h * .48, h * .7);
    g.fillStyle = FR.hell; g.fillRect(0, 0, w, 10); g.fillStyle = FR.gruen; g.fillRect(0, h - 10, w, 10);
  });
  const frMat = (map) => std({ map, roughness: .55, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: .12 });
  const FM = {
    tafel: Object.fromEntries(Object.entries(tafelBild).map(([k, t]) => [k, frMat(t)])),
    schild: Object.fromEntries(Object.entries(schildBild).map(([k, t]) => [k, frMat(t)])),
    banner: frMat(bannerBild),
  };
  // beidseitiges Banner (vorn und hinten lesbar), Mitte bei (0, 0)
  // Sonderlevel: Turnhalle, Kissen, Stuhl und Rolle kommen aus stil-sonder.js
  const SO = sonder(T, STIL);
  const kissen = (farbe) => SO.kissen(farbe);
  // Bühne fürs Duell: Turnhalle mit Holzboden, blauer Matte, Wand mit Fröbel-Banner und Wimpelkette
  function duellBuehne() {
    const g = SO.halle({ weihnachten, weihnachtsbaum });
    const ban = froebelBanner(4.4, .84); ban.position.set(0, 2.72, -4.72); g.add(ban);
    return g;
  }
  // Einpack-Phase: Kita-Stuhl, Rolle Frischhaltefolie und die Folie selbst
  const STUHL_SITZ = .78;
  const stuhl = () => SO.stuhl(STUHL_SITZ);
  const folieBild = leinwand(256, 64, (g, w, h) => {     // glatte Bahn mit weichem Glanz und hellen Rändern
    g.fillStyle = "#cfe6fb"; g.fillRect(0, 0, w, h);
    for (const [x, b, a] of [[30, 26, .8], [92, 12, .5], [150, 34, .7], [214, 14, .55]]) { const v = g.createLinearGradient(x - b, 0, x + b, 0); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(.5, `rgba(255,255,255,${a})`); v.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = v; g.fillRect(x - b, 0, b * 2, h); }
    const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, "#ffffff"); r.addColorStop(.16, "rgba(255,255,255,0)"); r.addColorStop(.84, "rgba(190,180,240,0)"); r.addColorStop(1, "rgba(170,160,235,.9)"); g.fillStyle = r; g.fillRect(0, 0, w, h);
  }, true);
  folieBild.repeat.set(3, 1);
  const folieStoff = new T.MeshStandardMaterial({ map: folieBild, color: "#ffffff", emissive: "#bfe0ff", emissiveIntensity: .12, roughness: .18, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false });
  function folieFestlich() {                             // Weihnachten: Fröbelinchen wird in Geschenkpapier eingepackt (wird weiter unten aufgerufen)
    const papier = leinwand(128, 128, (g, w, h) => {     // je Lage eine Reihe Sterne zwischen goldenen Rändern
      const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "#3fb594"); v.addColorStop(1, "#1f8a78"); g.fillStyle = v; g.fillRect(0, 0, w, h);
      g.fillStyle = "#ffdf8a"; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9);
      g.fillStyle = g.strokeStyle = "#fff4d8"; g.lineJoin = "round"; g.lineWidth = 8; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 15 : 30; g.lineTo(42 + Math.cos(a) * r, h / 2 + 2 + Math.sin(a) * r); }
      g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#ff8f7a"; g.beginPath(); g.arc(104, h / 2, 11, 0, 7); g.fill();
    }, true);
    papier.repeat.set(10, 1);
    Object.assign(folieStoff, { map: papier, emissive: new T.Color("#000000"), emissiveIntensity: 0, roughness: .6, opacity: 1, transparent: false, depthWrite: true });
  }
  const folienRolle = () => SO.folienRolle();
  const froebelBanner = (b, h) => DINGE.banner(b, h, FM.banner);
  const froebelHeckenTafel = (art) => DINGE.heckenTafel(FM.tafel[art]), froebelTafel = (art) => DINGE.werbeTafel(FM.tafel[art]), froebelSchild = (art) => DINGE.kleinesSchild(FM.schild[art]);

  // Rekord-Fahne am Wegrand: weiße Stange, goldenes Tuch mit „Dein Rekord“ und der Punktzahl (ein Tuch, wird neu beschriftet)
  let fahnenText = 0;
  const fahnenBild = froebelFlaeche(512, 256, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "#ffd54a"); v.addColorStop(1, "#ffb300");
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = "#034a3e"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = schrift(64); g.fillText("Dein Rekord", w / 2, h * .34);
    g.font = schrift(92); g.fillText(fahnenText ? fahnenText.toLocaleString("de-DE") : "", w / 2, h * .7);
  });
  const fahnenMalen = neuMalen[neuMalen.length - 1];        // genau die Malfunktion dieses Tuchs merken
  const fahnenMat = std({ map: fahnenBild, roughness: .6, side: T.DoubleSide, emissive: "#ffffff", emissiveMap: fahnenBild, emissiveIntensity: .2 });
  function rekordFahne(punkte) {
    fahnenText = punkte; fahnenMalen();                         // Tuch mit der aktuellen Zahl neu malen
    return DINGE.fahne(fahnenMat.userData.weht ? fahnenMat : (fahnenMat.userData.weht = true, DINGE.wehen(fahnenMat)));
  }

  // ================= Welten =================
  // Alle drei Wegabschnitte wechselt die Landschaft. Jede Welt hat eigenen Boden, eigene Deko, eigenes Wetter.

  // --- zusätzliche Materialien ---
  const mStd = (farbe, rau = .8, extra = {}) => std({ color: farbe, roughness: rau, ...extra });
  const herbstLaub = [leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#c8611c"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = wahl(["#e07b1f", "#f2a531", "#b8401b", "#d9531e", "#f6c24a"]); g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, zufall(2, 5), zufall(1.5, 3), Math.random() * 3, 0, 7); g.fill(); }
  })].map(t => std({ map: t, roughness: .95, bumpMap: handy ? null : t, bumpScale: 3 }))[0];
  const heu = leinwand(128, 64, (g, w, h) => {
    g.fillStyle = "#e3bf5a"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { g.strokeStyle = wahl(["#c9a23f", "#f0d27a", "#b8902e"]); g.lineWidth = 1; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + zufall(-8, 8), y + zufall(-3, 3)); g.stroke(); }
  });
  const wellenHoehe = leinwand(128, 128, (g, w, h) => {
    const bild = g.createImageData(w, h), d = bild.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = Math.PI * 2 / w;
      const v = Math.sin(x * a * 3 + Math.sin(y * a * 2) * 1.5) + Math.sin(y * a * 4 + x * a) * .7 + Math.sin((x + y) * a * 6) * .3;
      const t = 128 + v * 50, k = (y * w + x) * 4; d[k] = d[k + 1] = d[k + 2] = t; d[k + 3] = 255;
    }
    g.putImageData(bild, 0, 0);
  });
  const wellen = normalAus(wellenHoehe, 3); wellen.repeat.set(3, 3);
  const pilzKappe = leinwand(128, 64, (g, w, h) => {
    g.fillStyle = "#d7262b"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .8, zufall(3, 6), 0, 7); g.fill(); }
  });
  const M = {
    weiss: mStd("#f4f4f2", .7),
    heu: std({ map: heu, roughness: 1 }), schwarz: mStd("#222", .6),
    pilzKappe: std({ map: pilzKappe, roughness: .6 }), pilzStiel: mStd("#f2ead8", .8), kuerbis: mStd("#f08a1c", .55), kuerbisStiel: mStd("#4f6b2a", .8),
    tanne: mStd("#2f6b3a", .9), schneeKappe: mStd("#ffffff", .9), karotte: mStd("#f07b1c", .6), hut: mStd("#222", .5),
    
  };

  const L_MAT = {
    papier: ["#ff8a3d", "#ffd24a", "#ff5a6e", "#7ad0ff", "#9cff7a", "#d58cff"].map(c => std({ color: c, emissive: c, emissiveIntensity: 1.5, roughness: .7 })),
    stab: mStd("#5a3d24", .9), draht: mStd("#2a2a2a", .5),
    fenster: std({ color: "#ffcf6e", emissive: "#ffb94a", emissiveIntensity: 1.6 }),
    glut: std({ color: "#ff7a1a", emissive: "#ff6a10", emissiveIntensity: 2, roughness: 1 }),
    flamme: std({ color: "#ffd060", emissive: "#ffa020", emissiveIntensity: 2.4, transparent: true, opacity: .85, depthWrite: false }),
    holz: mStd("#4a3020", .95), stein: mStd("#77767c", .9),
    gans: std({ color: "#f7f6f0", roughness: .8, emissive: "#3a3c48", emissiveIntensity: .5 }), gansFluegel: mStd("#e4e2da", .85),
  };

  const J_MAT = {
    stamm: mStd("#8a6a44", .9), palmBlatt: mStd("#3f8f3a", .8, { side: T.DoubleSide }), blatt: mStd("#2f7a32", .85, { side: T.DoubleSide }),
    krone: mStd("#2c6a2c", .95), kokos: mStd("#6a4a2a", .8), liane: mStd("#5a6a2a", .9), farn: mStd("#4a9a3c", .85, { side: T.DoubleSide }),
    bluete: ["#e5304f", "#ff7aa2", "#ff9a2a", "#c84ad6"].map(c => mStd(c, .6, { side: T.DoubleSide })), mitte: mStd("#ffd23f", .6),
    fell: mStd("#7a4a26", .85), gesicht: mStd("#e8c39a", .8), auge: mStd("#1d1d1d", .4),
    banane: std({ color: "#ffd83a", roughness: .55, emissive: "#6a5200", emissiveIntensity: .25 }), spitze: mStd("#4a3420", .8),
  };

  // --- bewegte Dinge (Windrad, Boote, Ballons, Kühe) ---
  const bewegt = [];
  const bewege = (obj, fn) => { bewegt.push({ obj, fn, t0: Math.random() * 10 }); return obj; };
  function animieren(t) {
    wellen.offset.set(t * .03, t * .018); DINGE.schritt();
    for (let i = bewegt.length - 1; i >= 0; i--) {
      const b = bewegt[i];
      let o = b.obj; while (o.parent) o = o.parent;
      if (!o.isScene) { bewegt.splice(i, 1); continue; }   // Abschnitt ist schon entfernt
      b.fn(b.obj, t + b.t0);
    }
  }

  // --- Deko je Welt ---

  // ---- Dschungel und Unterwasser-Riff: Wände und Deko, siehe stil-wildnis.js ----
  const WILD = wildnis(T, { STIL, handy, zufall, wahl, bewege, gelenk, weihnachten: () => weihnachten });
  const { dschungelWand, riffWand, palme, urwaldbaum, farn, blueten, affeImBaum, wurfAffe, banane, koralle, seetang, seesterne, fischSchwarm, schatzkiste, riffBogen, lichtbahnen } = WILD;

  // runde Papierlaterne mit Leuchtschein, hängt an einem Gelenk und kann schaukeln
  function laterne(eltern, x, y, z, s = 1) {
    const l = gelenk(eltern, x, y, z), m = wahl(L_MAT.papier);
    teil(zyl(.012, .012, .2 * s, 4), L_MAT.draht, l, 0, -.1 * s, 0);
    const k = teil(kugel, m, l, 0, -.22 * s, 0); k.scale.set(.19 * s, .23 * s, .19 * s); k.castShadow = false;
    teil(zyl(.07 * s, .07 * s, .03, 10), L_MAT.draht, l, 0, -.45 * s, 0);
    const f = funke(m.color); f.scale.setScalar(1.3 * s); f.position.y = -.22 * s; l.add(f);
    return l;
  }

  // Deko für Kita-Garten, Bauernhof und Am See (stil-deko-tag.js)
  const tagSchnee = { value: 0 }, TAG = dekoTag(T, { STIL, handy, bewege, schnee: tagSchnee }), { baum, haus } = TAG;
  // Deko für Herbstwald, Laternenfest, Winterland und Weihnachten (stil-saison.js)
  const SAISON = saisonDeko(T, { STIL, TAG }), { herbstbaum, herbstbusch, pilze, kuerbisse, laternenPfahl, laternenBeet, martinsfeuer, lampionbaum, tanne, schneemann, weihnachtsbaum, geschenke, rentier, lichterkette, zuckerstangen } = SAISON;
  const ZONEN = [
    { name: "Kita-Garten", unter: "Hier wird gespielt!", nebel: "#dcedf6", himmel: "#ffffff", sonne: "#ffe7c4",
      deko: [baum, baum, TAG.buschgruppe, haus, TAG.rutsche, TAG.sandkasten, TAG.ballons], reihe: TAG.reihe([["rund", 3, 1.05, 1.5, 5], ["bluete", 3.2, 1, 1.35, 3], ["busch", 2.4, .8, 1.1, 2]]), wetter: "falter" },
    { name: "Bauernhof", unter: "Muh! Schau mal, die Kühe", nebel: "#e4f0f4", himmel: "#ffffff", sonne: "#fff0c8",
      deko: [TAG.scheune, TAG.heuballen, TAG.kuh, TAG.kuh, TAG.windrad, TAG.sonnenblumen, TAG.zaun, TAG.hofbaum, TAG.hofbaum], reihe: TAG.reihe([["sonne", 3, .9, 1.1, 2], ["pappel", 2, 1, 1.4, 4], ["rund", 3, 1, 1.4, 2], ["busch", 2.4, .8, 1.1, 2]]), wetter: "voegel" },
    { name: "Am See", unter: "Boote, Steg und Schilf", nebel: "#d8ecf6", himmel: "#e8f6ff", sonne: "#fff4dc",
      deko: [TAG.see, TAG.see, TAG.steg, TAG.seebaum, TAG.seebaum, TAG.buschgruppe, TAG.ballons], reihe: TAG.reihe([["birke", 2, 1, 1.35, 4], ["weide", 3.3, .95, 1.25, 2], ["busch", 2.4, .8, 1.1, 2]]), wetter: "voegel" },
    { name: "Herbstwald", unter: "Die Blätter fallen", nebel: "#f1e3cf", himmel: "#ffe9cf", sonne: "#ffc98a",
      deko: [herbstbaum, herbstbaum, herbstbaum, herbstbusch, pilze, pilze, kuerbisse, kuerbisse], reihe: TAG.reihe([["ahorn", 3, 1, 1.35, 4], ["eiche", 3.4, 1, 1.3, 3], ["goldbirke", 2.4, 1, 1.3, 3], ["herbstbusch", 2.2, .9, 1.2, 3]]), wetter: "blaetter", hecke: "herbst" },
    { name: "Laternenfest", unter: "Sankt Martin: Die Laternen leuchten", nebel: "#2e3a62", himmel: "#33467a", sonne: "#a9bcff",
      deko: [laternenPfahl, laternenPfahl, laternenPfahl, laternenBeet, laternenBeet, haus, martinsfeuer, lampionbaum, lampionbaum], reihe: TAG.reihe([["nachtbaum", 3.2, 1, 1.35, 4], ["nachtbusch", 2.2, .9, 1.2, 2]]), wetter: "funken" },
    { name: "Winterland", unter: "Brrr, es schneit!", nebel: "#e9eef4", himmel: "#dfe8f2", sonne: "#f2f6ff",
      deko: [tanne, tanne, tanne, schneemann], reihe: TAG.reihe([["tannenreihe", 2.8, .9, 1.4, 5], ["winterbusch", 2.2, .9, 1.2, 2]]), wetter: "schnee", hecke: "schnee" },
    { name: "Dschungel", unter: "Duck dich unter den Lianen durch", nebel: "#d4ead0", himmel: "#eef8e8", sonne: "#fff1c2",
      deko: [palme, palme, urwaldbaum, urwaldbaum, urwaldbaum, farn, farn, blueten, affeImBaum], wetter: "falter", musik: 8, weg: "erde", rand: "dschungel" },
    { name: "Unterwasser-Riff", unter: "Blubb! Duck dich unter den Quallen durch", nebel: "#4aa6c6", himmel: "#5cb4d6", sonne: "#d8f6ff",
      deko: [koralle, koralle, koralle, seetang, seetang, seesterne, fischSchwarm, fischSchwarm, schatzkiste, riffBogen, lichtbahnen], wetter: "blasen", musik: 10, weg: "sand", rand: "riff", hecke: "riff" },
  ];
  // ---------- Weihnachtslook: gilt bis einschließlich 31.12.2026 und schaltet sich danach von selbst ab ----------
  // Zum Testen: ?weihnachten=1 (an) oder ?weihnachten=0 (aus) an die Adresse hängen.
  const weihnachten = (() => {
    try { const q = new URLSearchParams(location.search).get("weihnachten"); if (q === "1" || q === "0") return q === "1"; } catch (e) {}
    return Date.now() < new Date(2027, 0, 1).getTime();
  })();
  tagSchnee.value = weihnachten ? .8 : 0;
  const LAND = landschaft(T, { STIL, handy, geteilt, weihnachten, zonen: () => ZONEN, spar: () => spar, wolkenMat: mat.wolke });   // Himmel, Ferne, Boden, Weg, Hecken, Gras: stil-landschaft.js
  const { himmel, wolken, sonnenScheibe, ferne, bodenFlaeche, wegFuer, kante, heckeFuer, blumenFuer, grasBueschel, wiesenBlumen } = LAND;
  for (const Z of ZONEN) Z.boden = LAND.rausch;
  const bodenFolgen = (x, z) => { LAND.bodenFolgen(x, z); DINGE.folgen(x, z); };
  const { FIGUREN, FIGUR_INFO, figurBauen, giraffeBauen, leoBauen, anjaBauen, frauBauen, marlenaBauen, person, AUSSTATTUNG, ausstattungSetzen } = figuren(T, { STIL, handy, weihnachten, leinwand, geteilt });   // Figuren und Shop-Teile: stil-figuren.js
  const LUFT = luftwerk(T, { STIL, handy, weihnachten, leinwand }), { funke, perle, blitz, staub, dampf, kontaktSchatten, wetterArt, wetterSchritt } = LUFT;   // Wetter, Vögel, Partikel: stil-luft.js
  if (weihnachten) for (const Z of ZONEN) if (Z.rand !== "riff") { Z.wetter = "schnee"; Z.deko = [...Z.deko, weihnachtsbaum, geschenke]; }
  if (weihnachten) { SAISON.fest(); folieFestlich(); }
  const DINGE = stilHindernisse(T, { STIL, F, formNetz, weihnachten, handy });
  let XM = null;
  const xm = () => XM || (XM = {
    kugel: std({ color: "#ffffff", roughness: .18, metalness: .55 }), licht: new T.MeshBasicMaterial({ color: "#ffffff" }),
    stern: std({ color: "#ffd84a", emissive: "#ffb800", emissiveIntensity: 1.3, roughness: .3, metalness: .4 }),
    teig: std({ color: "#d4934c", roughness: .8 }), glasur: std({ color: "#fffaf2", roughness: .5 }),
    paket: ["#d62828", "#2a6fdb", "#2f9e44", "#f4c430", "#c2185b"].map(c => std({ color: c, roughness: .55 })),
    schleife: ["#ffffff", "#f4c430", "#d62828"].map(c => std({ color: c, roughness: .4, metalness: .2 })),
    muetze: std({ color: "#d1202a", roughness: .8 }), fell: std({ color: "#ffffff", roughness: 1 }),
    geo: {
      kugel: new T.SphereGeometry(1, 20, 14), lampe: new T.SphereGeometry(1, 8, 6), kugelKlein: new T.SphereGeometry(1, handy ? 10 : 14, handy ? 7 : 10),   // Lämpchen und Baumkugeln sind winzig: grobe Kugeln reichen
      stern: new T.ExtrudeGeometry(sternForm(.22, .1), { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 }).translate(0, 0, -.025),
      plaetzchen: new T.ExtrudeGeometry(sternForm(.2, .11), { depth: .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 3 }).translate(0, 0, -.025),
      glasur: new T.ExtrudeGeometry(sternForm(.15, .08), { depth: .012, bevelEnabled: false }),
      paket: new T.BoxGeometry(1, 1, 1), band: new T.BoxGeometry(1, 1, 1), schlaufe: new T.TorusGeometry(.09, .025, 6, 14),
      muetze: new T.ConeGeometry(.118, .27, 18), rand: new T.TorusGeometry(.112, .032, 8, 22).rotateX(Math.PI / 2),
    },
  });
  function sternForm(aussen, innen) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? innen : aussen; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    s.closePath(); return s;
  }
  const BAUM_FARBEN = ["#d62828", "#f4c430", "#2a6fdb", "#e85d9e", "#f2f2f2"].map(c => new T.Color(c)), LICHT_FARBEN = ["#ffdd66", "#ff5a5a", "#5ab0ff", "#7dff8a", "#ffffff"].map(c => new T.Color(c));
  // --- noch mehr Weihnachten: Untertitel, Rentiere und Schneemänner, Zuckerstangen, Geschenke als Hindernisse, Weihnachtsmann am Himmel ---
  if (weihnachten) {
    const UNTER = ["Im Kita-Garten duftet es nach Plätzchen", "Auf dem Hof warten die Rentiere", "Der See glitzert im Schnee", "Tannenzapfen und Lichterketten",
      "Laternen und Lichterglanz", "Brrr, bald kommt der Weihnachtsmann!", "Selbst im Dschungel schneit es heute"];
    ZONEN.forEach((Z, i) => { Z.unter = UNTER[i] || Z.unter; Z.deko = [...Z.deko, rentier, schneemann]; });
  }
  // Rentier als Deko: brauner Körper, helle Brust, Geweih, rote Nase
  // Weihnachtsmann im Rentierschlitten, fliegt ab und zu über den Himmel (statt der Vögel)
  const weihnachtsmann = weihnachten ? SAISON.gespann() : new T.Group(); weihnachtsmann.scale.setScalar(2.2); weihnachtsmann.visible = false;
  let mannX = -160;
  // Bildstimmung: die Farben kommen aus der Farbregie, hier nur noch Sättigung, Kontrast, Schein und Lichtstärken
  const STIMMUNG = [
    { farbe: "#ffffff", saett: 1.08, kontrast: 1.03, glanz: .5, licht: 3.0, himmel: 1.15 },
    { farbe: "#ffffff", saett: 1.08, kontrast: 1.03, glanz: .5, licht: 3.2, himmel: 1.1 },
    { farbe: "#ffffff", saett: 1.08, kontrast: 1.03, glanz: .6, licht: 3.0, himmel: 1.15 },
    { farbe: "#ffffff", saett: 1.1, kontrast: 1.04, glanz: .6, licht: 2.9, himmel: 1.1 },
    { farbe: "#ffffff", saett: 1.08, kontrast: 1.04, glanz: 1, licht: 1.7, himmel: 1.5, laterne: 4.5, scheibe: "#e6f0ff" },
    { farbe: "#ffffff", saett: 1.06, kontrast: 1.03, glanz: .5, licht: 2.6, himmel: 1.2 },
    { farbe: "#ffffff", saett: 1.1, kontrast: 1.04, glanz: .6, licht: 2.9, himmel: 1.15 },
    { farbe: "#ffffff", saett: 1.08, kontrast: 1.03, glanz: .8, licht: 2.8, himmel: 1.2 },
  ];
  const REGIE = farbregie(T, STIL, weihnachten);
  // Leitfarben je Welt für Boden, Weg, Pflanzen und Deko: ZONEN[z].leit.hell / dunkel / a1 / a2 / a3 / weg / hor … (T.Color, nicht verändern)
  ZONEN.forEach((z, i) => { z.leit = REGIE.paletten[i]; z.nebel = "#" + z.leit.hor.getHexString(); z.sonne = "#" + z.leit.sonne.getHexString(); z.himmel = "#ffffff"; });
  ZONEN.forEach((z, i) => { z.stimmung = STIMMUNG[i]; });
  const zoneFuer = (nr) => Math.floor(nr / 3) % ZONEN.length;
  const dekoFuer = (z) => wahl(ZONEN[z].deko)();

  function randFuer(laenge, z, hoehe, dicke, innen = 0) {
    const art = ZONEN[z].rand, dschungel = art === "dschungel";
    const g = dschungel ? dschungelWand(laenge, hoehe, dicke, innen) : art === "riff" ? riffWand(laenge, hoehe, dicke, innen) : heckeFuer(laenge, z, hoehe, dicke);
    if (weihnachten) g.add(lichterkette(laenge, dschungel ? (hoehe ?? 1.45) + .5 : (hoehe ?? 1.45) + (dicke ?? .8) * .56, dicke ?? .8));
    if (weihnachten && innen) g.add(zuckerstangen(laenge, innen * ((dicke ?? .8) / 2 + .14), dschungel));
    return g;
  }

  // Automatische Qualität: ruckelt es, bekommen neue Streckenabschnitte weniger Gras, Wiesenblumen und Lämpchen
  const sparen = (stufe) => { spar = stufe >= 2 ? .35 : stufe >= 1 ? .6 : 1; };
  // --- Wechsel der Welten ---
  let verbunden = null, unter = 0, zielUnter = 0;   // unter: 1 = im Riff (keine Wolken)
  function verbinden(o) { verbunden = o; DINGE.verbinden(o.szene); DINGE.vorbauen(); }
  // Tageszeit: Abendrot (rot) und Nacht (nacht), je 0 bis 1; alle Farben rechnet die Farbregie (stil-farben.js), hier nur die Wolkenbilder der Luftwelt
  const tagTon = new T.Color(1, 1, 1);
  const ABENDROT = new T.Color("#ffb7a0"), NACHTBLAU = new T.Color("#4a5c9c");
  function tageszeit(nacht, rot) {
    REGIE.tageszeit(nacht, rot); REGIE.schritt(verbunden);
    const n = Math.max(nacht, STIL.U.sNacht.value);
    tagTon.setRGB(1, 1, 1).lerp(ABENDROT, rot * .6).lerp(NACHTBLAU, n * .88);
    mat.wolke.color.copy(tagTon);
  }
  function zoneWechsel(z, sofort) {
    const Z = ZONEN[z]; zielUnter = Z.rand === "riff" ? 1 : 0; REGIE.zone(z, sofort); LAND.wechsel(z, sofort);
    if (sofort) { unter = zielUnter; mat.wolke.opacity = 1 - unter; REGIE.schritt(verbunden); }
    wetterArt(Z.wetter);
  }
  function zoneSchritt(dt) {
    LAND.schritt(dt);
    if (unter !== zielUnter) { unter = Math.abs(zielUnter - unter) < .01 ? zielUnter : unter + (zielUnter - unter) * Math.min(1, dt * 1.2); mat.wolke.opacity = 1 - unter; }
  }

  // --- Wetter und Tiere in der Luft: stil-luft.js ---
  function voegelSchritt(dt, kamPos, yaw, t) {
    LUFT.voegelSchritt(dt, kamPos, yaw, t);
    if (weihnachten) {                                    // alle paar Sekunden zieht der Weihnachtsmann vorbei
      mannX += dt * 9; if (mannX > 95) mannX = -160;
      weihnachtsmann.visible = mannX > -95;
      const s = Math.sin(yaw), c = Math.cos(yaw);
      weihnachtsmann.position.set(kamPos.x - s * 50 + c * mannX, 24 + Math.sin(t * .7) * 1.5, kamPos.z - c * 50 - s * mannX);
      weihnachtsmann.rotation.y = yaw + Math.PI;
    }
  }
  const luft = new T.Group(); luft.add(LUFT.wetter, LUFT.voegel, weihnachtsmann);

  // Adventskranz mit vier brennenden Kerzen (für den Schreibtisch im Büro)
  function adventskranz() {
    const g = new T.Group(), X = xm();
    const k = new T.Mesh(new T.TorusGeometry(.2, .065, 10, 28).rotateX(Math.PI / 2), M.tanne); k.position.y = .05; g.add(k);
    for (let i = 0; i < 4; i++) {
      const w = i / 4 * Math.PI * 2 + .4, x = Math.cos(w) * .2, z = Math.sin(w) * .2;
      teil(zyl(.028, .028, .16, 10), X.muetze, g, x, .16, z);
      const f = teil(kegel(.016, .05, 8), X.stern, g, x, .27, z); f.castShadow = false;
    }
    for (let i = 0; i < 8; i++) { const w = (i + .5) / 8 * Math.PI * 2; teil(X.geo.kugel, X.kugel, g, Math.cos(w) * .26, .07, Math.sin(w) * .26).scale.setScalar(.03); }
    return g;
  }
  return { dingeFolgen: DINGE.folgen, stufen: DINGE.stufen, schattenSparen: DINGE.schattenSparen, stil: STIL, person, wild: WILD, tag: TAG, sonder: SO, regie: REGIE, saison: SAISON, weihnachtsbaum, geschenke, sternFlug, tageszeit, sparen, adventskranz, weihnachten, blitz, perle, wiesenBlumen, wegFuer, randFuer, tanne, schneemann, stuhl, STUHL_SITZ, folienRolle, folieStoff, marlenaBauen, kissen, duellBuehne, wasserNormal: wellen, rekordFahne, figurBauen, FIGUREN, leoBauen, FIGUR_INFO, toertchen, frauBauen, sprechblase, froebelBanner, froebelHeckenTafel, froebelTafel, froebelSchild, kontaktSchatten, grasBueschel, dampf, weltHindernis, entsorgen, pfeilSchild, bodenPfeil, AUSSTATTUNG, ausstattungSetzen, zonen: ZONEN, zoneFuer, dekoFuer, heckeFuer, blumenFuer, bodenFlaeche, bodenFolgen, verbinden, zoneWechsel, zoneSchritt,
    animieren, wetterSchritt, voegelSchritt, luft, mat, geo, giraffeBauen, anjaBauen, land: LAND, heckenStueck: (l, h, d) => heckeFuer(l, 0, h, d), ferne, sonnenScheibe, funke, staub, kante, hindernis, stern, booster, blase, himmel, wolken, gras };
}

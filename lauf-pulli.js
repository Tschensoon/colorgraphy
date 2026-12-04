// Sonderphase „Pulli-Werkstatt“: Weihnachtsfeier in der Kita. Aylin trägt einen weißen Pulli und läuft über einen kleinen
// Laufsteg, vor der Festtafel. Ein Fließband bringt Bastelkram (und allerlei Unsinn), den man auf den Pulli wirft.
// Hier stehen nur die Bausteine (Saal, Laufsteg, Fließband, Bastelteile, Glitzer); den Ablauf steuert lauf.js.
export function pulliWelt(T, W, handy) {
  const std = (o) => new T.MeshStandardMaterial(o);
  const kiste = (b, h, t) => new T.BoxGeometry(b, h, t);
  const zufall = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const teil = (geom, m, eltern, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geom, m); k.position.set(x, y, z); k.castShadow = !handy; k.receiveShadow = true; eltern.add(k); return k; };
  const leinwand = (w, h, malen, wdh = false) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; malen(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = handy ? 2 : 8; if (wdh) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  };
  const rauschen = (g, w, h, n, farben, r) => { for (let i = 0; i < n; i++) { g.fillStyle = wahl(farben); g.fillRect(Math.random() * w, Math.random() * h, r, r); } };

  // --- Bilder ---
  const dielen = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#b07a48"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { g.fillStyle = wahl(["#a8703f", "#b98450", "#9f6a3c", "#c08a56"]); g.fillRect(0, i * 32, w, 31); }
    rauschen(g, w, h, 2500, ["rgba(90,50,20,.18)", "rgba(255,220,170,.12)"], 2);
    g.fillStyle = "rgba(60,30,10,.45)"; for (let i = 0; i < 8; i++) { g.fillRect(0, i * 32 + 31, w, 1.5); g.fillRect(((i * 97) % w), i * 32, 1.5, 31); }
  }, true);
  dielen.repeat.set(5, 5);
  const tapete = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#f3e6cf"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { g.fillStyle = "rgba(200,160,110,.18)"; g.fillRect(x, 0, 12, h); }
    g.fillStyle = "rgba(210,80,70,.22)";
    for (let y = 16; y < h; y += 64) for (let x = 22; x < w; x += 64) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9, a = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(x + Math.cos(a) * r, y + 32 * (x % 128 > 60 ? 1 : 0) + Math.sin(a) * r); } g.fill(); }
  }, true);
  tapete.repeat.set(6, 2);
  const fensterBild = leinwand(128, 160, (g, w, h) => {
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "#1b2a55"); v.addColorStop(1, "#3c5a98"); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ffffff"; for (let i = 0; i < 60; i++) { g.globalAlpha = zufall(.4, 1); g.beginPath(); g.arc(Math.random() * w, Math.random() * h, zufall(.8, 2.2), 0, 7); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = "#f4f8ff"; g.beginPath(); g.ellipse(w / 2, h, w * .7, 26, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(w * .75, h * .2, 9, 0, 7); g.fill();
  });
  const decke = leinwand(128, 64, (g, w, h) => {
    g.fillStyle = "#c62828"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = "#ffd23f"; g.fillRect(0, h - 6, w, 3);
  }, true);
  decke.repeat.set(4, 1);
  const bandBild = leinwand(64, 64, (g, w, h) => {
    g.fillStyle = "#2d3036"; g.fillRect(0, 0, w, h); rauschen(g, w, h, 300, ["#383c43", "#23262b"], 2);
    g.fillStyle = "#4a4f58"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 3, h);
  }, true);
  const ringelBild = leinwand(32, 64, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = "#e53935"; g.fillRect(0, y, w, 10); g.fillStyle = "#ffffff"; g.fillRect(0, y + 10, w, 6); } });
  const panade = leinwand(64, 32, (g, w, h) => { g.fillStyle = "#d9933e"; g.fillRect(0, 0, w, h); rauschen(g, w, h, 500, ["#c27a2c", "#e8a957", "#b86f25", "#f0bb6a"], 2); });
  const kartonBild = leinwand(256, 128, (g, w, h) => {
    g.fillStyle = "#c79b62"; g.fillRect(0, 0, w, h); rauschen(g, w, h, 1500, ["#bf935a", "#cfa56c", "#b98c55"], 2);
    g.fillStyle = "#7a4a22"; g.font = "900 30px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("BASTELKRAM", w / 2, h / 2);
  });

  const M = {
    boden: std({ map: dielen, roughness: .7 }), wand: std({ map: tapete, roughness: .95 }), leiste: std({ color: "#7b5634", roughness: .6 }),
    fenster: std({ map: fensterBild, emissive: "#ffffff", emissiveMap: fensterBild, emissiveIntensity: .5, roughness: .3 }), rahmen: std({ color: "#f8f4ea", roughness: .5 }),
    decke: std({ map: decke, roughness: .85 }), tisch: std({ color: "#8a5a32", roughness: .6 }), teller: std({ color: "#ffffff", roughness: .25 }),
    kerze: std({ color: "#fff3dc", roughness: .6 }), flamme: new T.MeshBasicMaterial({ color: "#ffcf5a" }), glas: std({ color: "#cfe9ff", roughness: .05, transparent: true, opacity: .45 }),
    teppich: std({ color: "#b3122a", roughness: .9 }), gold: std({ color: "#e8b830", roughness: .3, metalness: .7 }), steg: std({ color: "#f4efe6", roughness: .5 }),
    band: std({ map: bandBild, roughness: .85 }), metall: std({ color: "#9aa3ad", roughness: .35, metalness: .6 }), gelbBand: std({ color: "#ffc107", roughness: .5 }),
    seil: std({ color: "#f4efe4", roughness: .8 }), klammer: std({ color: "#c9965e", roughness: .7 }), karton: std({ map: kartonBild, roughness: .9 }), pappe: std({ color: "#c79b62", roughness: .9 }),
    lampe: ["#ffcf5a", "#ff6b6b", "#7fd3ff", "#9cff8a", "#ffffff"].map(c => new T.MeshBasicMaterial({ color: c })),
  };

  // --- Mini-Pullis an der Wäscheleine: die Pullis der anderen Kolleginnen ---
  const pulliForm = (() => {
    const s = new T.Shape();
    s.moveTo(-.16, -.2); s.lineTo(.16, -.2); s.lineTo(.16, .08); s.lineTo(.3, -.02); s.lineTo(.36, .06); s.lineTo(.2, .2); s.lineTo(.07, .22);
    s.quadraticCurveTo(0, .16, -.07, .22); s.lineTo(-.2, .2); s.lineTo(-.36, .06); s.lineTo(-.3, -.02); s.lineTo(-.16, .08); s.closePath();
    const geo = new T.ShapeGeometry(s); const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + .36) / .72, (pos.getY(i) + .2) / .42);
    return geo;
  })();
  const miniPulli = (n) => {
    const bild = leinwand(128, 80, (g, w, h) => {
      g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#e7e2d8"; g.fillRect(0, h - 8, w, 8);
      const f = ["#e53935", "#2e7d32", "#ffd23f", "#2f8be0", "#ff7aa2", "#9c27b0"];
      if (n === 0) { g.fillStyle = "#2e7d32"; g.beginPath(); g.moveTo(w / 2, 14); g.lineTo(w / 2 + 22, 60); g.lineTo(w / 2 - 22, 60); g.fill(); for (let i = 0; i < 7; i++) { g.fillStyle = wahl(f); g.beginPath(); g.arc(w / 2 + zufall(-14, 14), zufall(28, 56), 3, 0, 7); g.fill(); } }
      else if (n === 1) { for (let i = 0; i < 9; i++) { g.fillStyle = "#ffd23f"; const x = zufall(36, 92), y = zufall(16, 66); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 3 : 7, a = k / 10 * Math.PI * 2; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); } }
      else if (n === 2) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(w / 2, 48, 18, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, 24, 12, 0, 7); g.fill(); g.strokeStyle = "#999"; g.lineWidth = 1.5; g.stroke(); g.fillStyle = "#ff7a1a"; g.fillRect(w / 2, 23, 10, 3); g.fillStyle = "#222"; g.fillRect(w / 2 - 5, 20, 2.5, 2.5); g.fillRect(w / 2 + 3, 20, 2.5, 2.5); }
      else { for (let y = 14; y < h - 10; y += 12) { g.fillStyle = wahl(f); for (let x = 30; x < 100; x += 10) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 6); g.lineTo(x + 10, y); g.fill(); } } }
    });
    return new T.Mesh(pulliForm, std({ map: bild, roughness: .9, side: T.DoubleSide }));
  };

  // --- Saal: Dielen, Tapete mit Fenstern, Lichterkette, Festtafel, Weihnachtsbaum, Wäscheleine, Laufsteg ---
  const AZ = -2.2, LH = .3;
  const flammen = [], lichter = [], leine = [];
  function buehne() {
    const g = new T.Group();
    const boden = new T.Mesh(new T.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), M.boden); boden.receiveShadow = true; g.add(boden);
    const wz = -6.4;
    teil(new T.PlaneGeometry(16, 5), M.wand, g, 0, 2.5, wz).castShadow = false;
    for (const s of [-1, 1]) { const sw = teil(new T.PlaneGeometry(9, 5), M.wand, g, s * 6.2, 2.5, -2); sw.rotation.y = -s * Math.PI / 2.6; sw.castShadow = false; }
    teil(kiste(16, .14, .05), M.leiste, g, 0, .07, wz + .03);
    for (const x of [-2.4, 2.4]) {                                      // Fenster mit Schneenacht
      teil(new T.PlaneGeometry(1.3, 1.6), M.fenster, g, x, 2.3, wz + .02).castShadow = false;
      for (const [b, h, dx, dy] of [[1.44, .08, 0, .8], [1.44, .08, 0, -.8], [.08, 1.66, .68, 0], [.08, 1.66, -.68, 0], [.05, 1.6, 0, 0], [1.3, .05, 0, .1]]) teil(kiste(b, h, .06), M.rahmen, g, x + dx, 2.3 + dy, wz + .04);
      teil(kiste(1.6, .06, .2), M.rahmen, g, x, 1.46, wz + .1);
    }
    // Lichterkette in Bögen über die Wand
    const n = handy ? 22 : 36, kette = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = -7 + u * 14; kette.push(new T.Vector3(x, 3.55 - Math.abs(Math.sin(u * Math.PI * 4)) * .35, wz + .1)); }
    teil(new T.TubeGeometry(new T.CatmullRomCurve3(kette), 80, .012, 4), M.leiste, g).castShadow = false;
    const birne = new T.SphereGeometry(.05, 8, 6);
    kette.forEach((p, i) => { if (i % 1 === 0) { const b = new T.Mesh(birne, M.lampe[i % M.lampe.length]); b.position.copy(p); b.position.y -= .05; g.add(b); lichter.push({ o: b, ph: i }); } });
    // Wäscheleine mit den Mini-Pullis der anderen
    const lz = wz + .35, ly = 2.95;
    const lk = new T.CatmullRomCurve3([[-4.2, ly], [-2, ly - .3], [0, ly - .38], [2, ly - .3], [4.2, ly]].map(([x, y]) => new T.Vector3(x, y, lz)));
    teil(new T.TubeGeometry(lk, 40, .01, 4), M.seil, g).castShadow = false;
    for (let i = 0; i < (handy ? 4 : 6); i++) {
      const u = .12 + i / (handy ? 3 : 5) * .76, p = lk.getPoint(u), a = new T.Group(); a.position.copy(p); g.add(a);
      const m = miniPulli(i % 4); m.position.y = -.22; m.scale.setScalar(1.25); a.add(m);
      teil(kiste(.03, .08, .02), M.klammer, a, -.15, 0, .02).castShadow = false; teil(kiste(.03, .08, .02), M.klammer, a, .15, 0, .02).castShadow = false;
      leine.push({ o: a, ph: i * 1.7 });
    }
    // Festtafel mit roter Decke, Tellern, Gläsern, Kerzen und Adventskranz
    const tz = -4.6, th = .76;
    teil(kiste(6.2, .06, 1.3), M.decke, g, 0, th, tz);
    teil(kiste(6.24, .5, .02), M.decke, g, 0, th - .25, tz + .66);
    for (const x of [-2.9, 2.9]) for (const z of [-.55, .55]) teil(new T.CylinderGeometry(.04, .04, th, 8), M.tisch, g, x, th / 2, tz + z);
    for (let i = 0; i < 8; i++) {
      const x = -2.6 + i * .74;
      for (const z of [-.35, .35]) {
        teil(new T.CylinderGeometry(.15, .12, .025, 18), M.teller, g, x, th + .045, tz + z);
        teil(new T.CylinderGeometry(.035, .03, .14, 10), M.glas, g, x + .2, th + .1, tz + z * .7).castShadow = false;
      }
      if (i % 2 === 0) {
        const kx = x + .37; teil(new T.CylinderGeometry(.035, .035, .26, 10), M.kerze, g, kx, th + .16, tz);
        const f = new T.Mesh(new T.ConeGeometry(.022, .07, 8), M.flamme); f.position.set(kx, th + .33, tz); g.add(f); flammen.push({ o: f, ph: i });
      }
    }
    const kranz = W.adventskranz(); kranz.position.set(-.05, th + .03, tz); kranz.scale.setScalar(1.3); g.add(kranz);
    // Weihnachtsbaum mit Geschenken links, Bastelkram-Kartons rechts
    if (W.weihnachtsbaum) { const b = W.weihnachtsbaum(); b.position.set(-4.4, 0, -4.4); b.scale.setScalar(.85); g.add(b); const p = W.geschenke(); p.position.set(-3.4, 0, -3.6); g.add(p); }
    const k1 = teil(kiste(.9, .6, .7), [M.pappe, M.pappe, M.pappe, M.pappe, M.karton, M.pappe], g, 3.9, .3, -3.6); k1.rotation.y = -.3;
    const k2 = teil(kiste(.7, .45, .55), [M.pappe, M.pappe, M.pappe, M.pappe, M.karton, M.pappe], g, 3.8, .825, -3.7); k2.rotation.y = -.1;
    for (let i = 0; i < 6; i++) { const b = teil(new T.SphereGeometry(.07, 10, 8), std({ color: wahl(["#e53935", "#43a047", "#ffffff", "#ffd23f"]), roughness: 1 }), g, 3.75 + zufall(-.25, .25), 1.08, -3.7 + zufall(-.15, .15)); b.castShadow = false; }
    // Laufsteg: weiß mit rotem Teppich, goldener Kante und Lämpchen vorne
    const sb = handy ? 2.4 : 3.8;
    teil(kiste(sb, LH, 1), M.steg, g, 0, LH / 2, AZ);
    teil(kiste(sb - .1, .012, .9), M.teppich, g, 0, LH + .006, AZ);
    teil(kiste(sb + .02, .04, .02), M.gold, g, 0, LH - .02, AZ + .5);
    for (let i = 0; i < (handy ? 7 : 11); i++) { const b = new T.Mesh(birne, M.lampe[0]); b.scale.setScalar(.7); b.position.set(-sb / 2 + .2 + i * (sb - .4) / (handy ? 6 : 10), LH * .5, AZ + .51); g.add(b); lichter.push({ o: b, ph: i * 2 }); }
    return { gruppe: g, AZ, LH, steg: sb / 2 - .45 };
  }
  function schritt(t) {
    for (const f of flammen) { f.o.scale.set(1, 1 + Math.sin(t * 13 + f.ph * 2.1) * .18, 1); f.o.rotation.z = Math.sin(t * 7 + f.ph) * .08; }
    for (const l of lichter) l.o.visible = Math.sin(t * 1.6 + l.ph * .9) > -.6;
    for (const l of leine) l.o.rotation.x = Math.sin(t * 1.3 + l.ph) * .06;
    for (const w of wackler) { w.p.position.x = Math.sin(t * 8.5 + w.ph) * .012; w.p.position.y = -.008 + Math.cos(t * 11 + w.ph) * .007; }
    for (const l of lametten) l.o.rotation.z = Math.sin(t * 5 + l.ph) * .18;
  }

  // --- Fließband: Rahmen, Rollen, laufendes Band (Band-Bild wird in lauf.js verschoben) ---
  function band(laenge) {
    const g = new T.Group();
    const b = teil(kiste(laenge, .03, .34), [M.metall, M.metall, M.band, M.metall, M.metall, M.metall], g, 0, 0, 0); b.receiveShadow = true;
    bandBild.repeat.set(laenge * 2, 1);
    for (const s of [-1, 1]) teil(kiste(laenge + .06, .06, .03), M.gelbBand, g, 0, .005, s * .185);
    for (const x of [-laenge / 2, laenge / 2]) teil(new T.CylinderGeometry(.04, .04, .4, 12).rotateX(Math.PI / 2), M.metall, g, x, -.01, 0);
    for (const x of [-laenge / 2 + .1, laenge / 2 - .1]) for (const s of [-1, 1]) teil(kiste(.04, 1, .04), M.metall, g, x, -.52, s * .15);
    // Markierung, wo das nächste Teil gegriffen wird
    const pfeil = new T.Mesh(new T.ConeGeometry(.028, .055, 3), M.gelbBand); pfeil.rotation.x = Math.PI; pfeil.position.set(0, .2, 0); g.add(pfeil);
    return { gruppe: g, bild: bandBild, pfeil };
  }

  // --- Bastelteile: alle schauen nach +z (zur Kamera), etwa 10 cm groß ---
  const wackler = [], lametten = [];
  const sternGeo = (() => {
    const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .026 : .06, a = i / 10 * Math.PI * 2 + Math.PI / 2; (i ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelThickness: .004, bevelSize: .004, bevelSegments: 1 }); g.translate(0, 0, -.006); return g;
  })();
  const G = {
    kugel: new T.SphereGeometry(.045, 16, 12), bommel: new T.IcosahedronGeometry(.045, 2), kappe: new T.CylinderGeometry(.012, .012, .016, 8),
    glocke: new T.LatheGeometry([[0, .055], [.012, .053], [.02, .045], [.026, .028], [.032, .01], [.042, 0], [.044, -.006], [0, -.006]].map(([x, y]) => new T.Vector2(x, y)), 16),
    auge: new T.CylinderGeometry(.05, .05, .012, 24).rotateX(Math.PI / 2), pupille: new T.CylinderGeometry(.024, .024, .006, 16).rotateX(Math.PI / 2),
    schlaufe: new T.SphereGeometry(.04, 12, 8), knoten: new T.SphereGeometry(.016, 8, 6), strippe: kiste(.004, .17, .002),
    reif: new T.TorusGeometry(.105, .009, 6, 24, Math.PI), stange: new T.CylinderGeometry(.007, .009, .1, 6), zacke: new T.CylinderGeometry(.005, .007, .05, 6),
    fisch: kiste(.13, .036, .03), sockeBein: kiste(.05, .1, .022), sockeFuss: kiste(.085, .042, .022), ente: new T.SphereGeometry(.045, 14, 10), kopf: new T.SphereGeometry(.027, 12, 8),
    schnabel: new T.ConeGeometry(.012, .03, 8).rotateZ(-Math.PI / 2), punkt: new T.SphereGeometry(.005, 6, 4), bombe: new T.IcosahedronGeometry(.052, 1), lunte: new T.CylinderGeometry(.004, .004, .04, 4),
  };
  const Mt = {
    stern: std({ color: "#ffc93c", roughness: .25, metalness: .6, emissive: "#ffb300", emissiveIntensity: .25 }),
    kugeln: ["#d32f2f", "#1e88e5", "#43a047", "#c0a060", "#8e24aa"].map(c => std({ color: c, roughness: .12, metalness: .65 })),
    bommel: ["#e53935", "#ffffff", "#2e7d32", "#ffd23f"].map(c => std({ color: c, roughness: 1, flatShading: true })),
    gold: std({ color: "#e8b830", roughness: .25, metalness: .8 }), weiss: std({ color: "#ffffff", roughness: .3 }), schwarz: std({ color: "#111111", roughness: .2 }),
    rot: std({ color: "#d81b2c", roughness: .45 }), silber: std({ color: "#e4ecf4", roughness: .15, metalness: .9, emissive: "#8fa3b8", emissiveIntensity: .25, side: T.DoubleSide }),
    braun: std({ color: "#7a4e2a", roughness: .7 }), reif: std({ color: "#5a2a1a", roughness: .5 }), panade: std({ map: panade, roughness: 1 }), socke: std({ map: ringelBild, roughness: .95 }),
    gelb: std({ color: "#ffd600", roughness: .35 }), orange: std({ color: "#ff8f00", roughness: .4 }),
    bombe: std({ color: "#9b30ff", roughness: .2, metalness: .5, emissive: "#c06bff", emissiveIntensity: .35, flatShading: true }),
  };
  // art → Name, Zeichen für die Anzeige, Sorte (deko / unsinn / glitzer)
  const ARTEN = {
    stern: ["Stern", "⭐", "deko"], kugel: ["Christbaumkugel", "🔴", "deko"], bommel: ["Bommel", "🧶", "deko"], glocke: ["Glöckchen", "🔔", "deko"],
    auge: ["Wackelauge", "👁️", "deko"], schleife: ["Schleife", "🎀", "deko"], lametta: ["Lametta", "✨", "deko"], reif: ["Geweih-Haarreif", "🦌", "deko"],
    fisch: ["Fischstäbchen", "🐟", "unsinn"], socke: ["Socke", "🧦", "unsinn"], ente: ["Quietscheente", "🐤", "unsinn"], glitzer: ["Glitzerbombe", "💥", "glitzer"],
  };
  function bastelteil(art) {
    const g = new T.Group(), t = (geo, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = false; g.add(k); return k; };
    if (art === "stern") t(sternGeo, Mt.stern);
    else if (art === "kugel") { t(G.kugel, wahl(Mt.kugeln)); t(G.kappe, Mt.gold, 0, .05, 0); }
    else if (art === "bommel") t(G.bommel, wahl(Mt.bommel));
    else if (art === "glocke") { t(G.glocke, Mt.gold, 0, -.02, 0); t(G.knoten, Mt.rot, 0, .04, .01); }
    else if (art === "auge") { t(G.auge, Mt.weiss); const p = t(G.pupille, Mt.schwarz, 0, 0, .009); wackler.push({ p, ph: Math.random() * 9 }); }
    else if (art === "schleife") { for (const s of [-1, 1]) { const l = t(G.schlaufe, Mt.rot, s * .038, .005, 0); l.scale.set(1.1, .7, .35); l.rotation.z = s * .35; const e = t(G.strippe, Mt.rot, s * .018, -.05, 0); e.scale.set(4, .5, 4); e.rotation.z = s * .4; } t(G.knoten, Mt.rot); }
    else if (art === "lametta") { const h = new T.Group(); g.add(h); for (let i = 0; i < 9; i++) { const s = new T.Mesh(G.strippe, Mt.silber); s.position.set((i - 4) * .011, -.08, 0); s.rotation.z = (i - 4) * .05; h.add(s); } lametten.push({ o: h, ph: Math.random() * 9 }); }
    else if (art === "reif") {
      t(G.reif, Mt.reif);
      for (const s of [-1, 1]) {
        const st = t(G.stange, Mt.braun, s * .07, .1, 0); st.rotation.z = -s * .35;
        const z1 = t(G.zacke, Mt.braun, s * .095, .12, 0); z1.rotation.z = -s * 1.1;
        const z2 = t(G.zacke, Mt.braun, s * .07, .15, 0); z2.rotation.z = s * .3;
      }
    }
    else if (art === "fisch") t(G.fisch, Mt.panade);
    else if (art === "socke") { t(G.sockeBein, Mt.socke, 0, .02, 0); t(G.sockeFuss, Mt.socke, .018, -.04, 0); }
    else if (art === "ente") { t(G.ente, Mt.gelb).scale.set(1.2, .85, 1); t(G.kopf, Mt.gelb, .03, .045, 0); t(G.schnabel, Mt.orange, .062, .042, 0); t(G.punkt, Mt.schwarz, .04, .055, .022); }
    else if (art === "glitzer") { t(G.bombe, Mt.bombe); t(G.lunte, Mt.gold, 0, .06, 0); }
    return g;
  }
  function aufraeumen(g) {   // Wackelaugen und Lametta aus den Animationslisten nehmen
    g.traverse(o => { for (const l of [wackler, lametten]) { const i = l.findIndex(w => w.p === o || w.o === o); if (i >= 0) l.splice(i, 1); } });
  }
  // Glitzer: kleine bunte Punkte rund um eine Stelle, die Fläche liegt quer zur Blickrichtung (Normalen-Richtung +z)
  const glitzerMat = new T.PointsMaterial({ size: handy ? .016 : .012, vertexColors: true, transparent: true, depthWrite: false });
  function glitzer(n, r) {
    const pos = [], farbe = [], c = new T.Color();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
      pos.push(Math.cos(a) * d, Math.sin(a) * d, .01 + Math.random() * .01);
      c.set(wahl(["#ffd23f", "#ff7aa2", "#c06bff", "#7fd3ff", "#ffffff", "#9cff8a"])); farbe.push(c.r, c.g, c.b);
    }
    const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(farbe, 3));
    return new T.Points(geo, glitzerMat);
  }
  return { buehne, band, bastelteil, aufraeumen, glitzer, schritt, ARTEN };
}

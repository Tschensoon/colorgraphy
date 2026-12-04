// Sonderphase „Pfeil-Duell“: Anja steht im Kita-Garten mit einem Spielzeug-Blaster und versucht, Aylin mit weichen
// orangen Schaumpfeilen am Kopf zu treffen. Aylin versteckt sich hinter Kartons, guckt hervor und rennt hin und her.
// Hier stehen nur die Bausteine (Garten, Kartons, Blaster, Pfeil, Spur); den Ablauf steuert lauf.js.
export function pfeilWelt(T, W, handy) {
  const std = (o) => new T.MeshStandardMaterial(o);
  const kiste = (b, h, t) => new T.BoxGeometry(b, h, t);
  const zufall = (a, b) => a + Math.random() * (b - a), wahl = (l) => l[Math.floor(Math.random() * l.length)];
  const teil = (geom, m, eltern, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geom, m); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true; eltern.add(k); return k; };
  const leinwand = (w, h, malen, wdh = false) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; malen(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = handy ? 2 : 8; if (wdh) t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  };
  const rauschen = (g, w, h, n, farben, r) => { for (let i = 0; i < n; i++) { g.fillStyle = wahl(farben); g.fillRect(Math.random() * w, Math.random() * h, r, r); } };

  // --- Bilder: Wiese, Karton (Seite und Deckel), Zielscheibe ---
  const wiesenBild = leinwand(256, 256, (g, w, h) => {
    g.fillStyle = "#74b450"; g.fillRect(0, 0, w, h);
    rauschen(g, w, h, 6000, ["#68a846", "#82c25a", "#8cc962", "#5f9c40", "#79b957"], 2);
    for (let i = 0; i < 14; i++) {                                     // weiche helle und dunkle Flecken
      const x = Math.random() * w, y = Math.random() * h, r = zufall(20, 50), v = g.createRadialGradient(x, y, 0, x, y, r), hell = Math.random() < .5;
      v.addColorStop(0, hell ? "rgba(255,250,190,.12)" : "rgba(0,50,20,.12)"); v.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = v; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 90; i++) { g.fillStyle = wahl(["#ffffff", "#ffe14a", "#ffffff"]); g.beginPath(); g.arc(Math.random() * w, Math.random() * h, zufall(.8, 1.6), 0, 7); g.fill(); }
  }, true);
  wiesenBild.repeat.set(24, 24);
  const kartonSeite = (aufdruck) => leinwand(256, 192, (g, w, h) => {
    g.fillStyle = "#c79b62"; g.fillRect(0, 0, w, h);
    rauschen(g, w, h, 2500, ["#bf935a", "#cfa56c", "#b98c55", "#d3aa72"], 2);
    for (let x = 0; x < w; x += 6) { g.fillStyle = "rgba(120,80,40,.05)"; g.fillRect(x, 0, 2, h); }   // Wellpappe
    const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "rgba(255,240,210,.18)"); v.addColorStop(.15, "rgba(0,0,0,0)"); v.addColorStop(.85, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(80,50,20,.25)");
    g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(225,205,160,.85)"; g.fillRect(w * .44, 0, w * .12, h);                    // Klebeband senkrecht
    g.fillStyle = "rgba(80,50,25,.8)"; g.strokeStyle = "rgba(80,50,25,.8)"; g.lineWidth = 5; g.lineCap = "round";
    if (aufdruck === "pfeile") for (const x of [.18, .3]) {                                       // „Oben“-Pfeile
      g.beginPath(); g.moveTo(x * w, h * .72); g.lineTo(x * w, h * .3); g.stroke();
      g.beginPath(); g.moveTo(x * w - 12, h * .42); g.lineTo(x * w, h * .27); g.lineTo(x * w + 12, h * .42); g.stroke();
    } else if (aufdruck === "glas") {                                                           // Weinglas: Vorsicht zerbrechlich
      g.beginPath(); g.moveTo(w * .14, h * .28); g.quadraticCurveTo(w * .22, h * .58, w * .3, h * .28); g.stroke();
      g.beginPath(); g.moveTo(w * .22, h * .5); g.lineTo(w * .22, h * .72); g.moveTo(w * .16, h * .74); g.lineTo(w * .28, h * .74); g.stroke();
    }
    g.font = "900 21px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(aufdruck === "glas" ? "VORSICHT" : aufdruck === "pfeile" ? "OBEN" : "SPIELZEUG", w * .76, h * .5);
  });
  const kartonDeckel = leinwand(128, 128, (g, w, h) => {
    g.fillStyle = "#c99d64"; g.fillRect(0, 0, w, h); rauschen(g, w, h, 900, ["#bf935a", "#d3aa72"], 2);
    g.fillStyle = "rgba(90,60,30,.35)"; g.fillRect(0, h / 2 - 1, w, 2);                          // Klappen-Fuge
    g.fillStyle = "rgba(225,205,160,.9)"; g.fillRect(0, h * .42, w, h * .16);                      // Klebeband
  });
  const scheibenBild = leinwand(128, 128, (g, w, h) => {
    const f = ["#ffffff", "#e53935", "#ffffff", "#e53935", "#ffd23f"];
    f.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(64, 64, 62 - i * 12.5, 0, 7); g.fill(); });
    g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.stroke();
  });

  const M = {
    wiese: std({ map: wiesenBild, roughness: 1 }), band: std({ color: "#e1cd9f", roughness: .45 }),
    karton: ["pfeile", "glas", "spielzeug"].map(a => std({ map: kartonSeite(a), roughness: .9 })), deckel: std({ map: kartonDeckel, roughness: .9 }),
    orange: std({ color: "#ff7a1a", roughness: .4 }), blau: std({ color: "#2f6fd6", roughness: .35 }), gelb: std({ color: "#ffd23f", roughness: .4 }),
    grau: std({ color: "#3d424a", roughness: .4, metalness: .3 }), weiss: std({ color: "#f4f4f0", roughness: .4 }),
    trommel: std({ color: "#bfe6ff", roughness: .1, transparent: true, opacity: .45 }),
    schaum: std({ color: "#ff8a2a", roughness: .95, emissive: "#ff5a00", emissiveIntensity: .2 }), spitze: std({ color: "#2f6fd6", roughness: .35 }),
    holz: std({ color: "#b98a55", roughness: .7 }), scheibe: std({ map: scheibenBild, roughness: .6 }), seil: std({ color: "#f4efe4", roughness: .8 }),
    wimpel: ["#e53935", "#ffd23f", "#2f8be0", "#43a047", "#ff7aa2", "#ff9a1f"].map(c => std({ color: c, roughness: .7, side: T.DoubleSide })),
    ballon: ["#e53935", "#ffd23f", "#2f8be0", "#ff7aa2"].map(c => std({ color: c, roughness: .25, metalness: .05 })),
  };

  // --- Garten: Wiese mit Gras, Hecke mit Blumen, Wimpelkette, Zielscheiben, Kartonburgen als Deckung ---
  // deckungen: x-Mitte, Breite und Höhe; Aylin läuft auf z = AZ dahinter
  const AZ = -7.2, DZ = -6.4;
  const schwingen = [];                                   // Wimpel und Ballons bewegen sich im Wind (schritt)
  function buehne() {
    const g = new T.Group();
    const wiese = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), M.wiese); wiese.receiveShadow = true; g.add(wiese);
    const hecke = W.heckenStueck(26, 1.6, .9); hecke.rotation.y = Math.PI / 2; hecke.position.set(0, 0, -11); g.add(hecke);
    for (const s of [-1, 1]) { const h = W.heckenStueck(14, 1.6, .9); h.position.set(s * 12, 0, -4); g.add(h); }
    for (let i = 0; i < 7; i++) { const d = W.dekoFuer(0); d.position.set(-14 + i * 4.7 + zufall(-1, 1), 0, -14 - zufall(0, 4)); d.rotation.y = zufall(-.5, .5); g.add(d); }
    // Gras und Blumen (aus der Laufwelt, gleiche Wind-Animation)
    const gras = W.grasBueschel(10, 0, 22); gras.position.set(0, 0, -5); gras.scale.y = .5; g.add(gras);
    const blumen = W.wiesenBlumen(22, 0, 1.6); blumen.rotation.y = Math.PI / 2; blumen.position.set(0, 0, -10); g.add(blumen);
    // Wimpelkette quer über den Garten, zwischen zwei Holzpfosten
    const pfostenX = 7.5, pz = -9.6, ph = 3.1;
    for (const s of [-1, 1]) { teil(new T.CylinderGeometry(.07, .09, ph, 10), M.holz, g, s * pfostenX, ph / 2, pz); teil(new T.SphereGeometry(.11, 12, 8), M.gelb, g, s * pfostenX, ph + .05, pz); }
    const kette = new T.CatmullRomCurve3([[-pfostenX, ph - .1], [-pfostenX / 2, ph - .55], [0, ph - .7], [pfostenX / 2, ph - .55], [pfostenX, ph - .1]].map(([x, y]) => new T.Vector3(x, y, pz)));
    teil(new T.TubeGeometry(kette, 40, .015, 5), M.seil, g).castShadow = false;
    const wimpelGeo = new T.BufferGeometry().setFromPoints([new T.Vector3(-.17, 0, 0), new T.Vector3(.17, 0, 0), new T.Vector3(0, -.36, 0)]); wimpelGeo.computeVertexNormals();
    const nW = handy ? 18 : 26;
    for (let i = 1; i < nW; i++) {
      const p = kette.getPoint(i / nW), a = new T.Group(); a.position.copy(p); g.add(a);
      const w = new T.Mesh(wimpelGeo, M.wimpel[i % M.wimpel.length]); w.castShadow = !handy; a.add(w);
      schwingen.push({ o: a, art: "wimpel", ph: i * .7 });
    }
    // Zielscheiben auf Staffeleien links und rechts vor der Hecke, mit ein paar steckenden Pfeilen
    for (const s of [-1, 1]) {
      const z = new T.Group(); z.position.set(s * 5.6, 0, -9.2); z.rotation.y = -s * .25; g.add(z);
      for (const b of [-1, 1]) { const bein = teil(new T.CylinderGeometry(.035, .035, 1.9, 6), M.holz, z, b * .38, .92, -.12); bein.rotation.z = b * .12; bein.rotation.x = .1; }
      teil(new T.CylinderGeometry(.55, .55, .06, 32).rotateX(Math.PI / 2), M.scheibe, z, 0, 1.45, 0);
      for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) { const p = pfeil(); p.position.set(zufall(-.3, .3), 1.45 + zufall(-.3, .3), .1); p.rotation.set(zufall(-.2, .2), Math.PI + zufall(-.2, .2), 0); z.add(p); }
    }
    // Ballontraube an jedem Pfosten
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const b = new T.Group(); b.position.set(s * pfostenX + zufall(-.3, .3), ph + .5 + i * .25, pz + zufall(-.3, .3)); g.add(b);
      teil(new T.SphereGeometry(.26, 16, 12), M.ballon[(i + (s > 0 ? 2 : 0)) % M.ballon.length], b).scale.y = 1.2;
      const faden = teil(new T.CylinderGeometry(.006, .006, .7 + i * .25, 4), M.seil, b, 0, -.35 - i * .12, 0); faden.castShadow = false;
      schwingen.push({ o: b, art: "ballon", ph: i * 1.3 + s, y: b.position.y });
    }
    // Kartonburgen: unten ein großer, oben ein kleinerer Karton, leicht verdreht; am Handy enger, damit Aylin größer im Bild ist
    const deckungen = [];
    (handy ? [[-2.1, 1.2, 1.25], [0, 1.1, 1.15], [2.1, 1.2, 1.25]] : [[-2.8, 1.4, 1.25], [0, 1.25, 1.15], [2.8, 1.4, 1.25]]).forEach(([x, b, h], i) => {
      const k = new T.Group(); k.position.set(x, 0, DZ); g.add(k);
      const unten = h * .62, oben = h - unten, seite = M.karton[i % 3], seite2 = M.karton[(i + 1) % 3];
      const mats = (s) => [s, s, M.deckel, M.deckel, s, s];
      teil(kiste(b, unten, .8), mats(seite), k, 0, unten / 2, 0);
      teil(kiste(b + .012, .07, .812), M.band, k, 0, unten - .05, 0);
      const o = teil(kiste(b * .72, oben, .62), mats(seite2), k, zufall(-.12, .12), unten + oben / 2, 0); o.rotation.y = zufall(-.25, .25);
      // obere Klappen stehen etwas auf
      for (const sz of [-1, 1]) { const kl = teil(kiste(b * .72, .012, .3), M.deckel, o, 0, oben / 2, sz * .31); kl.rotation.x = sz * -.5; kl.position.z += sz * .08; kl.position.y += .07; }
      if (i === 1) { const ball = teil(new T.SphereGeometry(.2, 18, 12), M.ballon[1], k, -b * .35, h + .2, .1); ball.scale.setScalar(1); }   // Ball oben auf dem mittleren Stapel
      deckungen.push({ x, b, h });
    });
    return { gruppe: g, deckungen, AZ, DZ };
  }
  function schritt(t) {
    for (const s of schwingen) {
      if (s.art === "wimpel") s.o.rotation.x = Math.sin(t * 2.2 + s.ph) * .25;
      else { s.o.position.y = s.y + Math.sin(t * 1.4 + s.ph) * .06; s.o.rotation.z = Math.sin(t * .9 + s.ph) * .08; }
    }
  }

  // --- Spielzeug-Blaster: orange Gehäuse mit weißen Streifen, durchsichtige Trommel mit Pfeilen, blauer Lauf, gelber Griff ---
  // schaut nach -z, Mündung im Objekt „muendung“
  const rund = (r1, r2, l, n = 16) => new T.CylinderGeometry(r1, r2, l, n).rotateX(Math.PI / 2);
  function blaster() {
    const g = new T.Group();
    teil(kiste(.12, .15, .4), M.orange, g, 0, 0, -.04);
    for (const z of [-.16, .08]) teil(kiste(.125, .155, .025), M.weiss, g, 0, 0, z);          // Streifen
    teil(rund(.047, .05, .34), M.blau, g, 0, .03, -.38);                                       // Lauf
    teil(rund(.058, .058, .05), M.gelb, g, 0, .03, -.56);                                      // Mündungsring
    teil(rund(.064, .064, .2), M.blau, g, 0, -.045, -.33).scale.set(1, .7, 1);                 // Pumpgriff unter dem Lauf
    const trommel = teil(new T.CylinderGeometry(.085, .085, .13, 18).rotateX(Math.PI / 2), M.trommel, g, 0, .11, -.02); trommel.castShadow = false;
    for (let i = 0; i < 6; i++) { const w = i / 6 * Math.PI * 2; teil(rund(.016, .016, .12, 8), M.schaum, g, Math.cos(w) * .052, .11 + Math.sin(w) * .052, -.02).castShadow = false; }
    teil(kiste(.07, .19, .09), M.gelb, g, 0, -.15, .08).rotation.x = -.28;                    // Griff
    teil(kiste(.03, .05, .1), M.grau, g, 0, -.1, -.03);                                       // Abzug
    teil(kiste(.11, .11, .16), M.orange, g, 0, .005, .22);                                     // Schulterstütze
    teil(kiste(.02, .04, .06), M.gelb, g, 0, .1, -.5);                                         // Kimme
    const muendung = new T.Object3D(); muendung.position.set(0, .03, -.6); g.add(muendung);
    return { gruppe: g, muendung };
  }

  // --- Schaumpfeil: orange mit weißem Ring, blaue Saugspitze vorn (zeigt nach +z, damit lookAt ihn ausrichtet) ---
  const pfeilGeo = rund(.03, .03, .2, 10), ringGeo = rund(.031, .031, .025, 10), spitzeGeo = rund(.038, .03, .04, 12), napfGeo = rund(.045, .038, .012, 12);
  function pfeil() {
    const g = new T.Group();
    teil(pfeilGeo, M.schaum, g).castShadow = false;
    teil(ringGeo, M.weiss, g, 0, 0, -.06).castShadow = false;
    teil(spitzeGeo, M.spitze, g, 0, 0, .118).castShadow = false;
    teil(napfGeo, M.spitze, g, 0, 0, .142).castShadow = false;
    g.scale.setScalar(1.6);
    return g;
  }
  // Leuchtspur hinter einem fliegenden Pfeil: länglicher Schein, wird in lauf.js mit dem Pfeil mitgeführt
  const spurMat = new T.MeshBasicMaterial({ color: "#ffb347", transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending });
  const spurGeo = new T.ConeGeometry(.035, .9, 8, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -.5);
  function spur() { const k = new T.Mesh(spurGeo, spurMat); k.castShadow = false; return k; }
  return { buehne, blaster, pfeil, spur, schritt };
}

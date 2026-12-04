// Sonderphase „Pfeil-Duell“: Anja steht im Kita-Garten mit einem Spielzeug-Blaster und versucht, Aylin mit weichen
// orangen Schaumpfeilen am Kopf zu treffen. Aylin versteckt sich hinter Kartons, guckt hervor und rennt hin und her.
// Hier stehen nur die Bausteine (Garten, Kartons, Blaster, Pfeil); den Ablauf steuert lauf.js.
export function pfeilWelt(T, W, handy) {
  const std = (o) => new T.MeshStandardMaterial(o);
  const kiste = (b, h, t) => new T.BoxGeometry(b, h, t);
  const zufall = (a, b) => a + Math.random() * (b - a);
  const teil = (geom, m, eltern, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geom, m); k.position.set(x, y, z); k.castShadow = true; k.receiveShadow = true; eltern.add(k); return k; };
  const M = {
    gras: std({ color: "#7fba58", roughness: 1 }), karton: std({ color: "#c49a64", roughness: .9 }), kartonDunkel: std({ color: "#a87d4a", roughness: .9 }),
    band: std({ color: "#d9c39a", roughness: .5 }), schrift: std({ color: "#5a3e22", roughness: .9 }),
    orange: std({ color: "#ff7a1a", roughness: .55 }), blau: std({ color: "#2f6fd6", roughness: .45 }), gelb: std({ color: "#ffd23f", roughness: .5 }),
    grau: std({ color: "#4a4f57", roughness: .4, metalness: .3 }), schaum: std({ color: "#ff8a2a", roughness: .95, emissive: "#ff5a00", emissiveIntensity: .18 }),
    spitze: std({ color: "#2f6fd6", roughness: .35 }),
  };

  // --- Garten: Wiese, Hecke hinten, Kartonburgen als Deckung, dahinter Kita-Deko ---
  // deckungen: x-Mitte, Breite und Höhe; Aylin läuft auf z = AZ dahinter
  const AZ = -7.2, DZ = -6.4;
  function buehne() {
    const g = new T.Group();
    const wiese = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), M.gras); wiese.receiveShadow = true; g.add(wiese);
    const hecke = W.heckenStueck(26, 1.6, .9); hecke.rotation.y = Math.PI / 2; hecke.position.set(0, 0, -11); g.add(hecke);
    for (const s of [-1, 1]) { const h = W.heckenStueck(14, 1.6, .9); h.position.set(s * 12, 0, -4); g.add(h); }
    for (let i = 0; i < 7; i++) { const d = W.dekoFuer(0); d.position.set(-14 + i * 4.7 + zufall(-1, 1), 0, -14 - zufall(0, 4)); d.rotation.y = zufall(-.5, .5); g.add(d); }
    const deckungen = [];
    (handy ? [[-2.1, 1.2, 1.25], [0, 1.1, 1.15], [2.1, 1.2, 1.25]] : [[-2.8, 1.4, 1.25], [0, 1.25, 1.15], [2.8, 1.4, 1.25]]).forEach(([x, b, h], i) => {
      const k = new T.Group(); k.position.set(x, 0, DZ); g.add(k);
      // unten ein großer Karton, oben ein kleinerer, leicht verdreht
      const unten = h * .62, oben = h - unten;
      teil(kiste(b, unten, .8), M.karton, k, 0, unten / 2, 0);
      teil(kiste(b + .01, .07, .81), M.band, k, 0, unten - .04, 0);
      const o = teil(kiste(b * .72, oben, .62), i === 1 ? M.kartonDunkel : M.karton, k, zufall(-.12, .12), unten + oben / 2, 0); o.rotation.y = zufall(-.25, .25);
      teil(kiste(b * .3, .12, .01), M.schrift, k, -b * .2, unten * .5, .405);       // Aufdruck („Oben“-Pfeil angedeutet)
      deckungen.push({ x, b, h });
    });
    return { gruppe: g, deckungen, AZ, DZ };
  }

  // --- Spielzeug-Blaster: orange Gehäuse, blaue Teile, gelber Griff; schaut nach -z, Mündung im Objekt „muendung“ ---
  function blaster() {
    const g = new T.Group();
    teil(kiste(.12, .14, .42), M.orange, g, 0, 0, -.05);
    teil(new T.CylinderGeometry(.045, .05, .3, 14).rotateX(Math.PI / 2), M.blau, g, 0, .02, -.36);
    teil(new T.CylinderGeometry(.055, .055, .04, 14).rotateX(Math.PI / 2), M.gelb, g, 0, .02, -.52);
    teil(kiste(.1, .06, .2), M.blau, g, 0, .1, -.02);                            // Magazin oben
    teil(kiste(.07, .18, .09), M.gelb, g, 0, -.14, .08).rotation.x = -.25;      // Griff
    teil(kiste(.05, .03, .12), M.grau, g, 0, -.08, -.04);                        // Abzugbügel
    teil(kiste(.11, .1, .14), M.orange, g, 0, .01, .2);                          // Schulterstütze
    const muendung = new T.Object3D(); muendung.position.set(0, .02, -.56); g.add(muendung);
    return { gruppe: g, muendung };
  }

  // --- Schaumpfeil: orange, blaue Saugspitze vorn (zeigt nach +z, damit lookAt ihn ausrichtet) ---
  const pfeilGeo = new T.CylinderGeometry(.03, .03, .2, 10).rotateX(Math.PI / 2), spitzeGeo = new T.CylinderGeometry(.036, .03, .035, 12).rotateX(Math.PI / 2);
  function pfeil() {
    const g = new T.Group();
    teil(pfeilGeo, M.schaum, g).castShadow = false;
    teil(spitzeGeo, M.spitze, g, 0, 0, .115).castShadow = false;
    g.scale.setScalar(1.6);
    return g;
  }
  return { buehne, blaster, pfeil };
}

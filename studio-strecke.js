// Effekte und Spielgefühl der Laufstrecke, gebaut aus studio-funken.js. Nur Optik: liest den Spielstand, ändert weder Punkte noch Strecke.
import { schild } from "./studio-schild.js?v=1";
export { schild };

// Index = Zone. staub: Farben der Wölkchen, teil: was sonst noch auffliegt [Art, Farben, Glut]
const WELT = [
  { staub: ["#e9d3ae", "#d8c79a"], teil: ["blatt", ["#8fcf4a", "#5fae4e", "#c5e06a"]] },
  { staub: ["#eed09a", "#dcb377"], teil: ["blatt", ["#f2cd5c", "#e0a53a", "#ffe49a"]] },
  { staub: ["#f0e2c0", "#e2d2ae"], teil: ["tropfen", ["#8fe0ee", "#d8fbff", "#5cc4dc"]] },
  { staub: ["#e2b896", "#cf9a80"], teil: ["blatt", ["#e8542e", "#f5a12c", "#b8324a", "#ffd05a"]] },
  { staub: ["#8f86dc", "#6f78cc"], teil: ["funke", ["#7dffe6", "#ff9ae0", "#ffd98a"]] },
  { staub: ["#ffffff", "#dcebff"], teil: ["flocke", ["#ffffff", "#cfe6ff"]] },
  { staub: ["#d8c39a", "#a9b98a"], teil: ["blatt", ["#5fc246", "#2f9a58", "#a6dc52"]] },
  { staub: ["#f0dcae", "#d8e6d0"], teil: ["blase", ["#d8fbff", "#ffffff", "#a8ecf6"]] },
];
const SERIE = [["#ff8fc0", "#ffd0e4"], ["#ffc93c", "#fff0b0"], ["#4fe0c0", "#c8fff0"], ["#a98bff", "#e6dcff"], ["#ff6f8d", "#ffc93c", "#4fd8c4", "#8f7bff"]];
const FARBE = { schild: "#6ec6ff", schubs: "#ff7aa2", magnet: "#ff6b6b", doppelt: "#c58cff", frost: "#7fd4ff" };
const NICHT_WERFEN = new Set(["frau", "huhn", "enten", "gans", "krabbe", "qualle", "affe"]);   // Lebewesen fliegen nicht durch die Gegend

export function strecke(T, F, X) {
  const { S, B, A, R, SPUR } = X, ort = new T.Vector3(), fahrt = new T.Vector3(), rechts = new T.Vector3(), brust = new T.Vector3(), hilf = new T.Vector3(), null3 = new T.Vector3();
  const fig = F.feder(230, 13), dicht = () => X.guete() >= 3;
  let schrittNr = 0, luft = false, spurAlt = 0, wechselVor = 9, vonSpur = 0, duckVor = 9, duckAlt = 0, sturm = 0, aura = null, auraTyp = "", koepfe = null, magnetZeit = 0, geworfen = [];
  const welt = () => WELT[X.zone()] || WELT[0], anHaengen = { an: true };
  const fuss = (h = .08) => ort.set(brust.x, brust.y - .95 + h, brust.z);
  const staub = (n, kraft = 1, gross = 1, anteil = .45) => F.stoss("rauch", fuss(.1), { farbe: welt().staub, zahl: n, kraft, gross, mit: fahrt, anteil, bremse: 1.2, weite: .15 });
  const teile = (n, kraft = 1, anteil = .6) => { const t = welt().teil; F.stoss(t[0], fuss(.1), { farbe: t[1], zahl: n, kraft, mit: fahrt, anteil, weite: .2, bremse: 1 }); };

  const FS = {
    // ---------- je Bild, sobald die Figur steht ----------
    da: false,
    bild(dt, g, yaw, v, lauft) { FS.da = true;
      brust.set(g.position.x, g.position.y + .95, g.position.z); F.ziel(brust.x, brust.y, brust.z);
      fahrt.set(-Math.sin(yaw) * v, 0, -Math.cos(yaw) * v); rechts.set(Math.cos(yaw), 0, -Math.sin(yaw));
      if (!lauft) { FS.auraAus(); return; }
      wechselVor += dt; duckVor += dt; if (S.spur !== spurAlt) { vonSpur = spurAlt; spurAlt = S.spur; wechselVor = 0; if (!luft && !dicht()) F.stoss("rauch", fuss(.1), { farbe: welt().staub, zahl: 3, richtung: hilf.copy(rechts).multiplyScalar((vonSpur - S.spur) * 1.8), mit: fahrt, anteil: .5, bremse: 1 }); }
      if (S.duck > duckAlt) duckVor = 0; duckAlt = S.duck;
      // Absprung und Landung
      const oben = S.y > 0; if (oben !== luft) { luft = oben; if (oben) { staub(5, 1.1); teile(4, .8); } else { staub(8, 1.6, 1.15); teile(7, 1.15); F.ring(fuss(.12), { farbe: welt().staub[0], von: .15, bis: 1.05, dauer: .34, mit: fahrt, anteil: .7, deck: .5, glut: .1 }); F.ruck(.16); } }
      // Schritte
      const nr = Math.floor(S.lauf / Math.PI); if (nr !== schrittNr) { schrittNr = nr; if (!oben && S.duck <= 0 && !dicht()) { fuss(.06).addScaledVector(rechts, nr % 2 ? .16 : -.16); F.stoss("rauch", ort, { farbe: welt().staub, zahl: 2, gross: .62, kraft: .6, mit: fahrt, anteil: .35, bremse: 1.2 }); if (nr % 3 === 0) { const t = welt().teil; F.stoss(t[0], ort, { farbe: t[1], zahl: 1, dreh: true, kraft: .6, gross: .8, mit: fahrt, anteil: .45 }); } } }
      if (S.duck > 0 && !oben) F.spur("rutschen", "rauch", fuss(.08), dt, 22, { farbe: welt().staub, gross: .8, kraft: 1.2, mit: fahrt, anteil: .4 });
      FS.aura(dt); FS.knapp(); FS.sturm(dt);
      for (let i = geworfen.length - 1; i >= 0; i--) { const h = geworfen[i], m = h.wurf.m; h.wurf.t += dt; h.wurf.v.y -= 15 * dt; m.position.addScaledVector(h.wurf.v, dt); m.rotation.x += dt * 7; m.rotation.z += dt * h.wurf.d; m.scale.setScalar(Math.max(.01, 1 - (h.wurf.t / .95) ** 3)); if (h.wurf.t > .95) { m.visible = false; geworfen.splice(i, 1); } }
    },
    // Nachfedern bei Törtchen, Serie, Booster und Schildtreffer. Nimmt nur mal: g.scale muss vorher in jedem Bild neu gesetzt sein
    mal: 1,
    figur(dt, g) { fig.schritt(dt); const f = Math.max(-.24, Math.min(.2, fig.x)); FS.mal = 1 + f; g.scale.y *= 1 + f; g.scale.x *= 1 - f * .55; g.scale.z *= 1 - f * .55; },
    // ---------- Einsammeln ----------
    nimm(st) { st.sog = 0; st.von = st.mesh.position.clone(); st.serie = R.kombo; },
    // zieht das Törtchen in die Figur; true, solange es noch zu sehen ist
    sog(st, dt) {
      if (st.sog >= 1) return; const m = st.mesh; st.sog = Math.min(1, st.sog + dt / .13); const f = st.sog * st.sog; m.position.lerpVectors(st.von, brust, f); m.position.y += Math.sin(st.sog * Math.PI) * .35; m.scale.setScalar(1.12 - .82 * f); m.rotation.y += dt * 16;
      if (st.sog >= 1) { m.visible = false; m.scale.setScalar(1); FS.platzt(st.serie); }
    },
    platzt(k) {
      const s = Math.min(4, Math.floor(k / 10)), c = SERIE[s], n = 5 + s * 2; fig.v += .7;
      F.stoss("funke", null3, { ...anHaengen, farbe: c, zahl: n, tempo: [2.6, 4.8], kraft: 1 + s * .1, gross: 1.25 + s * .1, hoch: .9, weite: .5, deck: .6, glut: .5 });
      F.stoss("krume", null3, { ...anHaengen, farbe: ["#ffb3d1", "#ffd98a"], zahl: 3, kraft: .7 });
      if (k % 5 === 0) { F.ring(null3, { an: true, stehend: true, farbe: c[0], von: .4, bis: 1 + s * .12, dauer: .34 }); F.stoss("glitzer", hilf.set(0, .4, 0), { ...anHaengen, farbe: c, zahl: 4, tempo: [1.4, 2.4], gross: 1.2 }); }
    },
    // Serie erreicht die nächste Stufe
    stufe(faktor) {
      const c = SERIE[Math.min(4, faktor - 1)]; F.stups(.5); fig.v += 2.2;
      F.ring(hilf.set(0, -.85, 0), { an: true, farbe: c[0], von: .3, bis: 2.1, dauer: .5 }); F.stoss("stern", null3, { an: true, farbe: c, zahl: 7 + faktor, hoch: 1.3, kraft: 1.05 });
      F.zahl("×" + faktor, hilf.set(0, 1.35, 0), { an: true, farbe: c[0], gross: .36, steigt: .55, dauer: 1 });
    },
    serieWeg(k) { if (k >= 10) F.stoss("rauch", null3, { an: true, farbe: ["#cfc6ea"], zahl: 4, kraft: .7 }); },
    // ---------- Booster ----------
    booster(typ, wo) {
      const f = FARBE[typ] || "#ffffff"; F.stups(.7); F.ruck(.2); F.zeitlupe(.45, .16); fig.v += 2.8;
      F.ring(hilf.set(0, -.85, 0), { an: true, farbe: f, von: .3, bis: 2.6, dauer: .55 }); F.ring(null3, { an: true, stehend: true, farbe: f, von: .4, bis: 1.7, dauer: .36 });
      F.stoss("strahl", null3, { an: true, farbe: [f, "#ffffff"], zahl: 14, tempo: [4, 7.5], gross: 1.4, hoch: .9, weite: .45 }); F.stoss("stern", null3, { an: true, farbe: [f, "#ffe08a"], zahl: 7, hoch: 1.4, tempo: [2.6, 4.6], gross: 1.15, weite: .3 }); F.stoss("glitzer", wo, { farbe: ["#ffffff", f], zahl: 5, mit: fahrt, anteil: .8 });
    },
    aura(dt) {
      const typ = B.magnet > 0 ? "magnet" : B.doppelt > 0 ? "doppelt" : B.halb > 0 || B.langsam > 0 ? "frost" : ""; if (typ !== auraTyp) { FS.auraAus(); auraTyp = typ; if (typ) { const f = FARBE[typ]; hilf.set(0, -.87, 0); aura = [F.halte("ring", hilf, { farbe: f, gr: [.62, .74], deck: .5, glut: .5 })]; for (let i = 0; i < 3; i++) aura.push(F.halte("glitzer", hilf.set(0, -.5 + i * .35, 0), { farbe: i % 2 ? "#ffffff" : f, gr: [.1, .17], kreis: [.62, 3.4, i * 2.09], drall: 1 })); } }
      if (typ === "magnet" && !dicht()) { magnetZeit += dt * 16; while (magnetZeit > 1) { magnetZeit--; const w = Math.random() * 3.14, r = 2 + Math.random() * 1.6; ort.copy(brust).addScaledVector(fahrt, .16 + Math.random() * .12).addScaledVector(rechts, Math.cos(w) * r); ort.y += Math.sin(w) * r * .6 - .3; F.stoss("strahl", ort, { zahl: 1, farbe: Math.random() < .5 ? "#ff8f8f" : "#fff0c8", tempo: [0, 0], richtung: hilf.copy(brust).sub(ort).multiplyScalar(1.6), mit: fahrt, anteil: .5, sog: 1, dauer: [.3, .42], gr: [.09, .04] }); } }
    },
    auraAus() { if (aura) for (const i of aura) F.lass(i); aura = null; auraTyp = ""; },
    // ---------- Schild ----------
    treffer(h, blase) {
      const art = h.art; if (art === "hoch" ? S.duck > 0 : art === "niedrig" ? S.y >= h.hoehe : false) return;   // wäre ohnehin daran vorbeigekommen
      ort.copy(brust).addScaledVector(fahrt, .05); ort.y -= .15; blase.userData.treffer(ort.x, ort.y, ort.z); F.ruck(.42); F.stups(-.45); F.zeitlupe(.35, .12); fig.v -= 1.6;
      F.stoss("strahl", ort, { farbe: ["#ffffff", "#8fd8ff", "#ffe9a8"], zahl: 14, kraft: 1.6, gross: 1.4, weite: 1.0, hoch: .9, mit: fahrt, anteil: .95 }); F.ring(hilf.set(0, .1, 0), { an: true, stehend: true, farbe: "#8fd8ff", von: .7, bis: 1.9, dauer: .32 }); F.stoss("krume", ort, { farbe: ["#ffd98a", "#8fd8ff", "#ff9ab8"], zahl: 9, kraft: 1.8, gross: 1.3, weite: .5, mit: fahrt, anteil: 1 });
      const netz = h.klotz ? h.klotz[Math.round(S.x / SPUR)] : h.mesh; if (netz && !NICHT_WERFEN.has(h.typ) && (h.art === "block" || h.typ === "ball" || h.typ === "schneeball")) { const q = (Math.random() < .5 ? -1 : 1) * (S.spur ? Math.sign(S.spur) * (Math.random() < .5 ? 1 : -1) : 1); h.bew = null; h.wurf = { m: netz, t: 0, d: -q * 6, v: new T.Vector3().copy(fahrt).multiplyScalar(1.25).addScaledVector(rechts, q * 6.5) }; h.wurf.v.y = 7; geworfen.push(h); }
    },
    // ---------- Knapp vorbei ----------
    knapp() {
      for (const h of X.hindernisse()) {
        if (h.vorbei || h.nr !== S.idx || h.s > S.s - .35) continue; h.vorbei = true; if (h.getroffen || h.art === "eis" || S.s - h.s > 3) continue;
        const da = h.art === "block" || h.art === "frau" ? wechselVor < .36 && h.spuren.includes(vonSpur) : h.art === "hoch" ? duckVor < .24 : S.y > 0 && S.y - h.hoehe < .3; if (!da) continue;
        const seite = h.art === "block" || h.art === "frau" ? Math.sign(vonSpur - S.spur) || 1 : 0, hy = h.art === "hoch" ? .55 : seite ? 0 : -.75; F.zeitlupe(.4, .14); F.ruck(.14); F.stups(.35);
        hilf.copy(rechts).multiplyScalar(seite * .5); hilf.y = hy; F.stoss("schwung", hilf, { an: true, zahl: 1, farbe: "#fff3c4", winkel: seite ? -seite * 1.4 : hy > 0 ? 0 : 3.14 });
        F.stoss("strahl", hilf, { an: true, zahl: 7, farbe: ["#ffffff", "#ffd86b"], tempo: [.4, 1.2], hoch: .4, richtung: ort.copy(fahrt).multiplyScalar(-.42), weite: .2, dauer: [.25, .42] }); F.stoss("glitzer", hilf, { an: true, zahl: 3, farbe: ["#ffe9a8", "#ffffff"] });
      }
    },
    // ---------- Stolpern, Aufprall, Rekord ----------
    stolpern() { staub(9, 1.5, 1.2, .7); teile(6, 1.2, .8); F.stoss("stern", hilf.set(0, .4, 0), { an: true, farbe: ["#ffd23c", "#ffe99a"], zahl: 7, kraft: 1.25, hoch: 1.2, weite: .35 }); },
    aufprall(art) { if (art === "anja") return; F.ruck(.85); F.stoss("stern", brust, { farbe: ["#ffd84a", "#ffffff"], zahl: 9, hoch: 1.3 }); F.stoss("rauch", brust, { farbe: welt().staub, zahl: 9, kraft: 1.7, gross: 1.3 }); if (art === "hecke") F.stoss("blatt", brust, { farbe: ["#6fbf4a", "#3f9a4e", "#b8dc62"], zahl: 16, kraft: 1.5, weite: .4 }); else F.stoss("krume", brust, { farbe: F.BUNT, zahl: 10, kraft: 1.5 }); },
    kopfSterne(an, hoehe) { if (an && !koepfe) koepfe = [0, 1, 2, 3].map((i) => F.halte("stern", hilf.set(0, hoehe - .95, 0), { farbe: i % 2 ? "#fff0a8" : "#ffd23c", gr: [.11, .14], kreis: [.36, 7, i * Math.PI / 2], drall: 3 })); else if (!an && koepfe) { koepfe.forEach(F.lass); koepfe = null; } },
    rekord() { F.stups(.9); for (const q of [-1, 1]) F.konfetti(ort.copy(brust).addScaledVector(rechts, q * 1.9).addScaledVector(fahrt, .12), { zahl: 34, kraft: 1.2, mit: fahrt, anteil: .97 }); F.ring(hilf.set(0, -.85, 0), { an: true, farbe: "#ffd54a", bis: 3, dauer: .7 }); },
    // ---------- Neue Welt ----------
    welt(farben) { sturm = 1.5; F.stups(.8); F.ring(hilf.set(0, -.85, 0), { an: true, farbe: farben[0], von: .4, bis: 4.2, dauer: .8 }); F.ring(hilf, { an: true, farbe: farben[1], von: .2, bis: 2.8, dauer: .95 }); F.stoss("stern", null3, { an: true, farbe: farben, zahl: 10, hoch: 1.4, kraft: 1.15 }); },
    sturm(dt) {
      if (sturm <= 0) return; sturm -= dt; const t = welt().teil; let n = dt * 62; n = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
      for (let i = 0; i < n; i++) { ort.copy(brust).addScaledVector(fahrt, .35 + Math.random() * .7).addScaledVector(rechts, (Math.random() - .5) * 11); ort.y += Math.random() * 3.6 - .6; F.stoss(t[0], ort, { zahl: 1, dreh: true, farbe: t[1], tempo: [.5, 1.5], richtung: hilf.copy(rechts).multiplyScalar(1.4), schwer: .8, bremse: .3, dauer: [.9, 1.4], gross: t[0] === "blatt" ? 1.5 : 1.9 }); }
    },
    ruhe() { FS.auraAus(); FS.kopfSterne(false); },              // andere Szene im Bild: nichts mehr an der Figur
    leeren() { aura = koepfe = null; auraTyp = ""; geworfen = []; sturm = 0; luft = false; fig.x = fig.v = 0; spurAlt = 0; wechselVor = duckVor = 9; F.leeren(); },
  };
  return FS;
}

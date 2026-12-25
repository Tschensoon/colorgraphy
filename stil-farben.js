// Farbregie: Himmel, Licht, Schatten und Leitfarben aller Welten und Sonderlevel, samt Abend und Nacht.
// oben/mitte/hor = Himmelsverlauf (hor ist zugleich die Dunstfarbe), licht = Lichthof und Lichtkante, sonne = Farbe des Sonnenlichts,
// schatten = Farbe der Schattenseiten, hell/dunkel = Boden im Licht und im Schatten, a1..a3 = Akzente (Blüten, Kronen, Deko), weg = Wegfarbe.
const pal = (oben, mitte, hor, licht, sonne, schatten, hell, dunkel, a1, a2, a3, weg, extra) =>
  ({ oben, mitte, hor, licht, sonne, schatten, hell, dunkel, a1, a2, a3, weg, hof: .5, rand: .55, tiefe: .4, dunst: .25, nacht: 0, ...extra });
export const WELTEN = [
  /* Kita-Garten  */ pal("#3384d2", "#7cc0f0", "#ffe3b8", "#ffdf9c", "#ffe6b8", "#6a6cc0", "#a6d65a", "#2f8a62", "#ff6b8a", "#ffc93c", "#7c5ce0", "#f0dcc0"),
  /* Bauernhof    */ pal("#2f8cd6", "#8accec", "#ffe7a4", "#ffd67c", "#ffe2a4", "#7a68ba", "#dfd05c", "#7aa63e", "#e8553f", "#ffb52e", "#4fa3d9", "#efd9ae"),
  /* Am See       */ pal("#0e84b8", "#86d8e0", "#dcf5e4", "#fff0bc", "#fff0cc", "#4c78c2", "#9edc8a", "#2a9c86", "#ff6f59", "#12a89d", "#ffffff", "#f1e3c4"),
  /* Herbstwald   */ pal("#6e58a6", "#ee9c80", "#ffcb8c", "#ffb964", "#ffc88c", "#74468e", "#f0bc5e", "#8e4c60", "#e04a34", "#ffd052", "#8a4a96", "#dcc2cc", { hof: .55 }),
  /* Laternenfest */ pal("#0b1038", "#2a3f86", "#4a68b0", "#cfdcff", "#a9bcff", "#3a3c9a", "#2b8f92", "#16306c", "#ffb54a", "#ff7ad9", "#5cffe0", "#7f86c4", { hof: .28, rand: .7, tiefe: .3, nacht: 1 }),
  /* Winterland   */ pal("#4570cc", "#9db2ee", "#ffcdd2", "#ffd9b8", "#ffe2d0", "#6672d6", "#f0eeff", "#8c9ce2", "#5fb8e8", "#ff7f9e", "#ffd27a", "#c3c0ec", { hof: .45 }),
  /* Dschungel    */ pal("#17938f", "#92dcb8", "#f0f4ae", "#fff09a", "#fff2b4", "#3a5c9e", "#8ed642", "#12705a", "#ff5e8a", "#ff9a2e", "#b04ce0", "#c99b6a", { dunst: .32 }),
  /* Riff         */ pal("#0862a6", "#2aaeca", "#8ce8da", "#dcfff0", "#dcfaff", "#3a5ec2", "#f3dca4", "#3fa6b4", "#ff6f7f", "#ffb53a", "#a06cf0", "#efd8a6", { hof: .4, dunst: .4 }),
];
export const EXTRA = {
  luft: pal("#4a4aa8", "#e79ac0", "#ffc9a0", "#ffcf90", "#ffd0a0", "#6a52b4", "#ffd9c4", "#b98ad0", "#ffb545", "#ff5e8a", "#6fe0c8", "#ffe6cc", { hof: .55 }),
  wasser: WELTEN[2],
  halle: pal("#8fb4e0", "#f2dcc8", "#ffe8c8", "#ffdca0", "#ffe8c4", "#7a6cc0", "#f3dcb4", "#b98c66", "#ff6b8a", "#ffc93c", "#5fb8e8", "#ecd2a8", { dunst: .05 }),
  buero: pal("#9cc0ea", "#eee6ea", "#fbeadc", "#ffe4b8", "#fff0d8", "#7a74c4", "#f0e0cc", "#b8967c", "#ff6b8a", "#ffc93c", "#5fb8e8", "#ecd8bc", { dunst: 0 }),
  pfeile: pal("#4a9ad8", "#f4d8c0", "#ffe2b0", "#ffd690", "#ffe0ac", "#7664ba", "#f0d8a8", "#b8845c", "#ff6b5a", "#ffc93c", "#6f7ce0", "#ecd0a0", { dunst: .05 }),
  turm: pal("#7b5aa6", "#f09a8c", "#ffd39a", "#ffcf94", "#ffd0a0", "#8068c4", "#d8d868", "#3f7f58", "#ff6b8a", "#ffc93c", "#7c5ce0", "#ecd0a0", { dunst: .05 }),
  wolken: pal("#2f7fd4", "#8cc6ee", "#ffe3c0", "#ffe9b8", "#fff0d0", "#7f86dc", "#ffffff", "#c0b8ee", "#ff6b8a", "#ffc93c", "#7c5ce0", "#f0dcc0", { dunst: 0 }),
  knaeuel: pal("#6aa8e0", "#f4e0d0", "#ffeecb", "#ffe0a8", "#ffe8c8", "#8c7cd0", "#ffe0b0", "#c08a6a", "#ff6b8a", "#ffc93c", "#5fb8e8", "#ecd2a8", { dunst: 0 }),
  enten: pal("#2f8fd0", "#86cdea", "#fdf1cf", "#ffe6a4", "#ffe8b8", "#6a78c8", "#c4e070", "#3f9a58", "#ff6b8a", "#ffc93c", "#7c5ce0", "#f0dcb0", { dunst: .05 }),
  burg: pal("#8fb4e0", "#f2dcc8", "#ffe8c8", "#ffdca0", "#ffe8c4", "#7a6cc0", "#f3dcb4", "#b98c66", "#ff6b8a", "#ffc93c", "#5fb8e8", "#ecd2a8", { dunst: .05 }),
  pulli: pal("#7a68b8", "#f0c0a8", "#ffdcb4", "#ffc888", "#ffd8a8", "#7a4e92", "#f0c89c", "#a86a4c", "#e8455a", "#ffc93c", "#4fae8c", "#e8c49c", { dunst: 0 }),
};
// Abend und Nacht legen sich über jede Welt, ein Rest der Weltfarbe bleibt
const ABEND = { oben: "#3f2d80", mitte: "#cc74a4", hor: "#ff9f78", licht: "#ffb878", sonne: "#ffb27a", schatten: "#5c3fa6", hof: .6, rand: .7, tiefe: .5 };
const NACHT = { oben: "#0b1038", mitte: "#263a7e", hor: "#435fa6", licht: "#cfdcff", sonne: "#a9bcff", schatten: "#3a3c9a", hof: .26, rand: .7, tiefe: .3 };
const FARBEN = ["oben", "mitte", "hor", "licht", "sonne", "schatten", "hell", "dunkel", "a1", "a2", "a3", "weg"], ZAHLEN = ["hof", "rand", "tiefe", "dunst", "nacht"];

export function farbregie(T, STIL, weihnachten) {
  const U = STIL.U, f = (h) => new T.Color(h), WEISS = f("#f6f3ff"), ROSA = f("#ffd6d8");
  // Boden- und Akzentfarben als gemeinsame Uniforms: wer sie im eigenen Shader nutzt, deklariert sie selbst (uniform vec3 sHell; …)
  Object.assign(U, { sHell: { value: f("#a6d65a") }, sDunkel: { value: f("#2f8a62") }, sA1: { value: f("#ff6b8a") }, sA2: { value: f("#ffc93c") }, sA3: { value: f("#7c5ce0") }, sWeg: { value: f("#f0dcc0") } });
  const fest = (p, winter) => {
    const o = {}; for (const k of FARBEN) o[k] = f(p[k]); for (const k of ZAHLEN) o[k] = p[k];
    if (winter) {                                        // Weihnachten: Schnee auf Boden und Weg, Luft etwas kühler und rosiger, die Welt bleibt erkennbar
      const n = o.nacht ? .45 : 1, kuehl = f("#a4aee6");
      o.hell.lerp(o.nacht ? f("#9db4f0") : WEISS, .7); o.dunkel.lerp(o.nacht ? f("#3c55a8") : kuehl, .6); o.weg.lerp(o.nacht ? f("#8f9ad8") : f("#e9e2ee"), .35);
      if (!o.nacht) { o.hor.lerp(ROSA, .3 * n); o.mitte.lerp(f("#c4d0f4"), .3); }
    }
    return o;
  };
  const P = WELTEN.map((p, i) => fest(p, weihnachten && i !== 7)), X = {}; for (const k in EXTRA) X[k] = fest(EXTRA[k], false);
  X.schlitten = P[5];
  if (weihnachten) X.wasser = P[2];
  const ab = {}, na = {}; for (const k of ["oben", "mitte", "hor", "licht", "sonne", "schatten"]) { ab[k] = f(ABEND[k]); na[k] = f(NACHT[k]); }
  const ist = fest(WELTEN[0]), soll = fest(WELTEN[0]); let grund = P[0], extra = null, sprung = true, zuletzt = 0, nacht = 0, rot = 0;
  function rechnen() {
    const g = extra ? X[extra] : grund, drin = extra && extra !== "schlitten" && extra !== "wasser", n = drin ? 0 : nacht * (1 - g.nacht), r = drin ? 0 : rot * (1 - g.nacht);
    for (const k of FARBEN) soll[k].copy(g[k]); for (const k of ZAHLEN) soll[k] = g[k];
    for (const k in ab) soll[k].lerp(ab[k], r * .82).lerp(na[k], n * .86);
    for (const k of ["hof", "rand", "tiefe"]) { soll[k] += (ABEND[k] - soll[k]) * r; soll[k] += (NACHT[k] - soll[k]) * n; }
    soll.nacht = Math.max(g.nacht, n);
  }
  function anwenden(k, v) {
    for (const n of FARBEN) ist[n].lerp(soll[n], k); for (const n of ZAHLEN) ist[n] += (soll[n] - ist[n]) * k;
    U.sOben.value.copy(ist.oben); U.sMitte.value.copy(ist.mitte); U.sHorizont.value.copy(ist.hor); U.sLicht.value.copy(ist.licht); U.sSchatten.value.copy(ist.schatten);
    U.sHell.value.copy(ist.hell); U.sDunkel.value.copy(ist.dunkel); U.sA1.value.copy(ist.a1); U.sA2.value.copy(ist.a2); U.sA3.value.copy(ist.a3); U.sWeg.value.copy(ist.weg);
    U.sHof.value = ist.hof; U.sRand.value = ist.rand; U.sSchattenKraft.value = ist.tiefe; U.sBodenDunst.value = ist.dunst; U.sNacht.value = ist.nacht;
    if (!v) return;
    if (v.szene.fog) v.szene.fog.color.copy(ist.hor);
    v.sonne.color.copy(ist.sonne);
    if (!v.hemi) v.hemi = v.szene.children.find(o => o.isHemisphereLight);
    if (v.hemi) { v.hemi.color.copy(ist.mitte).lerp(ist.schatten, .25); v.hemi.groundColor.copy(ist.dunkel).lerp(ist.schatten, .35); }
  }
  return {
    ist, paletten: P, extras: X,
    zone(i, sofort) { grund = P[i]; if (sofort) sprung = true; },
    // Sonderlevel: Name aus EXTRA oder null für die Welt; der Wechsel springt, weil das Bild dabei ohnehin wechselt
    level(name, sofort) { name = X[name] ? name : null; if (name !== extra || sofort) sprung = true; extra = name; },
    tageszeit(n, r) { nacht = n; rot = r; },
    schritt(v) {
      const t = performance.now() / 1000, dt = Math.min(.1, t - zuletzt); zuletzt = t; rechnen();
      anwenden(sprung ? 1 : 1 - Math.exp(-dt * 1.4), v); sprung = false;
    },
  };
}

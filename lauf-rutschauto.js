// Rutschauto für Abenteuer (lauf-abenteuer.js) und Fröbeldorf (lauf-dorf.js)
// Im Dorf steht es, sobald der Endkampf der ersten Welt geschafft ist, golden mit allen 15 Kerzen.
export function wagenStand(konto) {
  const k = konto.abenteuer && konto.abenteuer.k || {}; if (!((k["w1-anja"] | 0) & 1)) return null;
  return { gold: ["w1-tor", "w1-wimpel", "w1-kueken", "w1-wasser", "w1-gas"].every((n) => (k[n] | 0) === 7) };
}
export function rutschauto(T, SO, gold, fern = false) {   // fern: weniger Ecken, für das Auto weit vor der Figur
  const w = (n) => fern ? Math.max(5, Math.round(n * .6)) : n, rbox = (x, y, z, r, n) => SO.rbox(x, y, z, r, fern ? Math.max(1, n >> 1) : n), rzyl = (a, b, h, r, n) => SO.rzyl(a, b, h, r, w(n)), kugel = (r, a, b) => SO.kugel(r, w(a), w(b) - (fern && b < 7 ? 1 : 0));
  const { M, Bau, kapsel } = SO, { sin, cos, PI } = Math;
  const wimpelForm = (b = .2, h = .42) => { const s = new T.Shape(); s.moveTo(-b, 0); s.lineTo(b, 0); s.quadraticCurveTo(b * .7, -h * .6, 0, -h); s.quadraticCurveTo(-b * .7, -h * .6, -b, 0); return new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: false, curveSegments: 4 }); };
  // Rutschauto: runde Wanne mit Sitzmulde, Knubbelnase, Lampen und Ladefläche. Fährt nach -z, Räder sind eigene Netze.
  const RAEDER = [[-.86, -.95], [.86, -.95], [-.9, 1.0], [.9, 1.0]];
  function wagenBauen(gold) {
    const rot = gold ? "#f2a91e" : "#e8392f", hell = gold ? "#ffe48a" : "#ff7a5c", tief = gold ? "#c47a10" : "#b52436", g = new T.Group(), k = new T.Group(), b = new Bau(); g.add(k);
    b.add(rbox(1.42, .5, 3.1, .24, 4), rot, { y: .62, oben: hell, ao: .3 }).add(rbox(1.5, .16, 3.2, .08, 2), tief, { y: .42, ao: .2 });
    b.add(kugel(.78, 18, 12), rot, { y: .82, z: -.98, sy: .62, sz: .95, oben: hell, ao: .15 });          // Haube
    b.add(rbox(1.1, .1, .85, .05, 2), "#fff1d6", { y: .885, z: .1, ao: .1 }).add(rbox(1.16, .5, .2, .09, 3), rot, { y: 1.06, z: .56, rx: -.16, oben: hell, ao: .1 });   // Sitz und Lehne
    b.add(rbox(1.36, .1, 1.05, .05, 2), "#ffd23f", { y: .9, z: 1.12, oben: "#ffe88a", ao: .1 }); for (const s of [-1, 1]) b.add(rbox(.09, .22, 1.05, .04, 1), "#fff1d6", { x: s * .66, y: 1.0, z: 1.12, ao: 0 });
    b.add(rbox(1.34, .22, .16, .07, 2), "#fff1d6", { y: .5, z: -1.62, ao: .15 }).add(rbox(1.2, .2, .14, .07, 2), "#fff1d6", { y: .5, z: 1.6, ao: .15 });
    for (const s of [-1, 1]) {
      b.add(kugel(.19, 16, 12), "#fff1d6", { x: s * .4, y: .92, z: -1.58, sz: .7, ao: 0 }).add(kugel(.13, 14, 10), "#ffe27a", { x: s * .4, y: .92, z: -1.68, sz: .55, oben: "#fffbe0", ao: 0 });
      b.add(kugel(.1, 10, 8), "#ff8a5c", { x: s * .5, y: .62, z: 1.62, sz: .5, ao: 0 }).add(rbox(.3, .12, .9, .06, 2), tief, { x: s * .72, y: .74, z: -.95, ao: 0 }).add(rbox(.3, .12, .9, .06, 2), tief, { x: s * .76, y: .74, z: 1.0, ao: 0 });
      b.add(SO.sternForm(.2, .5, .05), "#ffd23f", { x: s * .725, y: .64, z: .05, ry: s * PI / 2, ao: 0 });
    }
    b.add(kapsel(.045, .55, 8), "#5a5a78", { y: 1.12, z: -.52, rx: -.5, ao: 0 }).add(new T.TorusGeometry(.26, .05, w(9), w(22)), "#3a3560", { y: 1.36, z: -.38, rx: PI / 2 - .62 + PI / 2, ao: 0 });
    b.add(rzyl(.02, .02, 1.3, .005, 6), "#fff1d6", { x: .6, y: 1.55, z: 1.55, ao: 0 }).add(wimpelForm(.16, .5), "#4fb79e", { x: .6, y: 2.02, z: 1.55, ry: PI / 2, rz: 0, rx: -PI / 2, ao: 0, art: 3 });
    // Schatten wirft eine einfache Hülle aus Quadern (liegt innen in der Karosserie, hinten in derselben Indexliste), das spart je Bild rund 13.000 Dreiecke
    const sicht = b.i.length; for (const [x, y, z, w, h, l] of [[0, .62, 0, 1.3, .4, 2.96], [0, .84, -.98, .8, .5, .8], [0, 1.04, .57, 1.02, .4, .08], [0, .42, -.97, 1.9, .5, .5], [0, .42, 1, 1.9, .5, .5]]) b.add(new T.BoxGeometry(w, h, l), rot, { x, y, z, ao: 0 });
    const rumpf = b.netz(M.glanz), form = rumpf.geometry, alles = b.i.length; form.setDrawRange(0, sicht); rumpf.onBeforeShadow = () => form.setDrawRange(sicht, alles - sicht); rumpf.onAfterShadow = () => form.setDrawRange(0, sicht); k.add(rumpf);
    const r = new Bau(); r.add(rzyl(.42, .42, .34, .1, 16), "#3a3560", { rz: PI / 2, ao: 0 }).add(rzyl(.25, .25, .37, .05, 12), "#ffd23f", { rz: PI / 2, ao: 0 }).add(kugel(.1, 10, 8), rot, { x: .18, sx: .5, ao: 0 }).add(kugel(.1, 10, 8), rot, { x: -.18, sx: .5, ao: 0 }); for (let i = 0; i < 5; i++) { const w = i / 5 * PI * 2; for (const s of [-1, 1]) r.add(kugel(.05, 6, 5), "#fff1d6", { x: s * .18, y: cos(w) * .17, z: sin(w) * .17, sx: .5, ao: 0 }); }
    const raeder = new T.InstancedMesh(r.geo(), M.glanz, 4); raeder.castShadow = false; raeder.frustumCulled = false; g.add(raeder); const o = new T.Object3D();
    let dreh = 0; const rollen = (d, lenk = 0) => { dreh -= d / .42; RAEDER.forEach(([x, z], i) => { o.position.set(x, .42, z); o.rotation.set(dreh, i < 2 ? lenk : 0, 0, "YXZ"); o.updateMatrix(); raeder.setMatrixAt(i, o.matrix); }); raeder.instanceMatrix.needsUpdate = true; }; rollen(0);
    return { g, k, rollen };
  }
  return wagenBauen(gold);
}

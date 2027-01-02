// Abenteuer, Welt 3 „Am See“: Karteninsel, Filme und Endgegner Kapitän Biber. Aufbau in studio/ab-AUFTRAG.md, Modelle aus studio/quellen/ab3/
import { vorladen, sofort } from "./studio-modell.js?v=2";
await vorladen("welt2");                                  // Leuchtturm, Boote, Schilf und Enten der Laufwelt; fehlen sie, bleibt ihr Platz leer

// Seen: [Mitte x, z, Halbmesser, Tiefe]. Land und Weg liegen als Streifen dazwischen, an der Inselkante fällt das Wasser hinunter.
const SEEN = [[-6.3, 8.9, 3.3, .95], [6.5, 6.9, 3.1, .9], [-6.4, .2, 3.5, .95], [6.5, -1.2, 3.5, .95], [-6.3, -7.8, 3.5, .95], [6.6, -9.6, 3, .9]], WASSER = -.1;
const BACHLAUF = [[-10, -.6], [-8.4, -.5], [-5.4, -.6], [-3, -1], [-1.2, -.7], [.9, .5], [3, .9], [5.4, .2], [9.6, -.6]];
const ORANGE = ["#ff7a14", "#ffc25a"];
export const PLAN = {
  orte: [[-1.7, 8], [2.4, 4.9], [-2.6, 1.7], [2.5, -2.3], [-2.3, -5.6], [1.6, -8.6]], start: [0, 12.4], bad: [2.7, -12], becken: false, bach: BACHLAUF,
  huegel: [...SEEN.map(([x, z, r, t]) => [x, z, r, -t]), [-4.6, -14.4, 3.6, 1.2], [4.6, -15.8, 3, .8], [7.6, 3, 1.7, .9], [-7.6, 4.6, 1.7, .8], [-7.6, -3.8, 1.6, .9], [7.7, -5.6, 1.8, 1.1], [-6.6, 14.6, 2.6, .6], [6.8, 13.6, 2.8, .6]],
  lage: [[], [1.9, -.3], [-2, -.4], [2, -.3], [-1.6, -.8], [1.7, -3]],
  boden: { grund: "#5cab46", flecken: ["#9ed04a", "#46a452", "#b4dc58", "#58b04c"], huegel: "#a8d860", weg: ["#2a7a5a", "#a8764a", "#e2b47a", "#f8dca0", "#fff0c4"], platten: ["#e8b884", "#d8a078", "#f6dcb0", "#c89a80"], bach: ["#2a8a68", "#c8a468", "#f0d8a0", "#6aa0a8"], blueten: ["#fffaf0", "#ffb04a", "#ff9ac0", "#ffe05a"], schatten: "#3a7a80" },
  wasser: ["#1478b4", "#4fc4e0", "#a4ecec"], himmel: { nah: "#8fc0f0", fern: "#fbe4cc" },
  pflanzen({ setze, umriss, wegAn, MITTE, wegBei, BR, BAD, z01, hoehe, handy, dinge }) {
    const { sin, cos, PI, hypot, atan2 } = Math, w0 = { y: WASSER, r: 0 }, nass = (x, z) => SEEN.some(([a, b, r]) => hypot(x - a, z - b) < r * .8);
    setze("steg", -3.75, 8.7, .95, PI / 2 - .12, { y: -.08, r: 0 }); setze("segelboot", -8.1, 8.5, .95, .9, w0); setze("sonnenschirm", -3.4, 10.9, .9, .5, { r: .8 });                     // 1 Steg
    setze("fischerhuette", 6.9, 3.6, .3, -PI / 2 - .5, { y: .1, r: 1.2 }); setze("bootsstrand", 4.4, 7.9, .5, 1.9, { y: 0, r: .9 });                                                         // 2 Fischer
    setze("entenhaus", -5.6, 1.1, 1, .75, w0);                                                                                                            // 3 Entenhaus
    setze("leuchtturm", 7.2, -4.6, .36, -.4, { y: .5, r: 1.3 }); setze("boje", 5.2, -2.1, .8, 0, w0);                                                                                         // 4 Leuchtturm
    { const [x, z, w] = wegBei(4, 9); setze("regatta", x, z, .92, w, { y: 0, r: 0 }); } setze("segelboot", -5.2, -7, .95, 2.6, w0); setze("segelboot", -6.9, -8.6, .8, 2.2, w0); setze("boje", -4.2, -8.7, .7, 0, w0);   // 5 Regatta
    setze("biberburg", BAD[0] + .3, BAD[1] - 3, 1.12, -.12, { y: -.25, r: 2 }); setze("steg", 4.9, -10.6, .8, -PI / 2 + .1, { y: -.1, r: 0 }); setze("tonne", 4.7, -13, .6, 1, { y: 0, r: .5 }); setze("tonne", 5.3, -13.5, .6, 2, { y: 0, r: .5 }); setze("kiste", .5, -13.2, .8, .4, { y: 0, r: .5 });   // Endgegner
    setze("bruecke", BR.x, BR.z, .97, atan2(-BR.tz, BR.tx), { y: 0, r: 0 }); setze("fernbruecke", -.2, -17.3, 1.05, .06, { y: 0, r: 0 });
    for (const [x, z, s, r] of [[-7.5, 5.1, .9, 1], [7.4, 10, .95, 2], [-7.6, -3.6, .9, 4], [-5.2, -14.2, 1.2, 3], [6.6, -14.9, 1, 1], [-6.6, 13.6, 1, 2], [6.5, 13.4, 1, 5]]) setze("weide", x, z, s, r, { tief: .05, r: 1.3 });
    for (const [n, x, z, s, r] of [["baum", -3.4, -12.6, .95, 1], ["bluetenbaum", 7.3, 2.1, .8, 2], ["goldbaum", -7.3, -12, 1, 3], ["baum", -7.8, 12.2, 1.1, 2], ["bluetenbaum", 6.9, 16.2, 1.15, 1], ["goldbaum", -5.6, 18, 1.1, 4], ["baum", 5.2, 18.6, 1.15, 5], ["baum", 7.7, 11.6, 1, 0]]) setze(n, x, z, s, r, { tief: .06, r: 1.1 * s });
    SEEN.forEach(([a, b, r], i) => { for (let k = 0; k < 15; k++) { const w = k / 15 * PI * 2 + i * .7, q = r * (.72 + .1 * sin(k * 2.7 + i)), x = a + sin(w) * q, z = b + cos(w) * q, in0 = hypot(x, z - MITTE) / umriss(atan2(x, z - MITTE)); if (in0 > .95 || wegAn(x, z) < .35 || i === 0 && z > 9.2 || dinge.some((d) => d.n !== "fels" && hypot(d.x - x, d.z - z) < 1.15)) continue; setze(k % 3 === 0 ? "fels" : k % 3 === 1 ? "halme" : "busch", x, z, k % 3 === 1 ? 1 + .2 * sin(k) : .42 + .25 * z01(), k * 1.9, { tief: .06, r: .5 }); } });
    for (let i = 0; i < 40; i++) { const w = i / 40 * PI * 2 + .05, r = umriss(w) * (.93 + .03 * sin(i * 3.3)), x = sin(w) * r, z = MITTE + cos(w) * r; if (wegAn(x, z) < .8 || nass(x, z) || z > 17 && Math.abs(x) < 5 || dinge.some((d) => hypot(d.x - x, d.z - z) < .8)) continue; setze(i % 5 === 2 ? "fels" : i % 3 ? "busch" : "bluetenbusch", x, z, .7 + .35 * z01(), i * 1.9, { tief: .1, r: .9 }); }
    for (const [x, z, r] of [[.4, 9.6, 1.2], [.2, 6.1, 2.4], [-.8, 3.4, 3.6], [.2, -4.1, 3], [-.6, -8.3, 1]]) setze("laterne", x, z, .85, r, { r: .25 });
    for (let i = 0; i < (handy ? 17 : 34); i++) { let x, z, v = 0; do { x = (z01() - .5) * 13; z = -13 + z01() * 27; } while (v++ < 30 && (wegAn(x, z) < .25 || hoehe(x, z) < .02 || dinge.some((d) => hypot(d.x - x, d.z - z) < (d.r || .3) + .35))); if (v < 30) setze("blumen", x, z, .8 + z01() * .5, z01() * 6, { r: .35 }); }
  },
  // Sandufer: außen heller Strand, innen nasser Grund
  malen(g, { px, pz, m, wegAn, z01 }) {
    for (const [rand, farbe] of [[.16, "rgba(206,178,104,.55)"], [0, "#f2d498"], [-.28, "#d8b47c"], [-.5, "#7fb0a0"], [-1, "#3f8ea0"]]) for (const [x, z, r] of SEEN) { g.fillStyle = farbe; g.beginPath(); for (let i = 0; i <= 90; i++) { const w = i / 90 * Math.PI * 2; let q = r * .84 + rand + .07 * Math.sin(w * 7 + x) + .05 * Math.sin(w * 13 + z); const sx = Math.sin(w), cz = Math.cos(w); while (q > .5 && wegAn(x + sx * q, z + cz * q) < .22) q -= .08; g.lineTo(px(x + sx * q), pz(z + cz * q)); } g.fill(); }
    for (let i = 0; i < 260; i++) { const [x, z, r] = SEEN[i % 6], w = z01() * 6.28, q = r * (.78 + z01() * .12), a = x + Math.sin(w) * q, b = z + Math.cos(w) * q; if (wegAn(a, b) < .3) continue; g.fillStyle = ["#fff2d0", "#c89a6a", "#e8c8a8"][i % 3]; g.beginPath(); g.ellipse(px(a), pz(b), 1.5 + z01() * 2.5, 1.5 + z01() * 1.5, z01() * 3, 0, 7); g.fill(); }
  },
  dazu({ B, T, W, M, U, handy, hoehe, umriss, MITTE }) {
    const { sin, cos, PI, hypot, atan2, min, max } = Math, p = [], q = [], ix = [], rand = (x, z) => hypot(x, z - MITTE) / umriss(atan2(x, z - MITTE)), N = handy ? 36 : 54, R = 7;
    for (const [a, b, r] of SEEN) {                       // Scheibe je See, q = [Wassertiefe, Fall, Strähne]
      const o = p.length / 3, kante = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) { const w = i / N * PI * 2, sx = sin(w), cz = cos(w); let g = r * .98; if (rand(a + sx * g, b + cz * g) > 1.012) { let u = 0, v = g; for (let k = 0; k < 14; k++) { const h = (u + v) / 2; if (rand(a + sx * h, b + cz * h) > 1.012) v = h; else u = h; } g = u; if (j === R) kante[i] = 1; } const e = g * j / R, x = a + sx * e, z = b + cz * e; p.push(x, WASSER, z); q.push(max(-.2, WASSER - hoehe(x, z)), 0, w * r); if (j && i < N) { const c = o + j * (N + 1) + i, d = c - N - 1; ix.push(d, c, d + 1, d + 1, c, c + 1); } }
      for (let i = 0; i < N; i++) if (kante[i] && kante[i + 1]) { const c = o + R * (N + 1) + i; if (q[c * 3] < .03 && q[c * 3 + 3] < .03) continue; for (let k = 0; k < 7; k++) { const at = p.length / 3; for (const d of [0, 1]) for (const s of [0, 1]) { const u = (k + d) / 7, P = (c + s) * 3, x = p[P], z = p[P + 2], l = hypot(x, z - MITTE); p.push(x + x / l * .5 * u ** .6, WASSER - 5.5 * u * u - .02, z + (z - MITTE) / l * .5 * u ** .6); q.push(q[P], .15 + .85 * u, q[P + 2]); } ix.push(at, at + 2, at + 1, at + 1, at + 2, at + 3); } }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("q", new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); const orange = { value: 0 }, ring = { value: new T.Vector3(0, 0, -1) };
    const see = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, uniforms: { zeit: U.sZeit, orange, ring }, vertexShader: "attribute vec3 q; varying vec3 vq, vp; void main() { vq = q; vp = position; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      fragmentShader: `varying vec3 vq, vp; uniform float zeit, orange; uniform vec3 ring; void main() { float t = vq.x, fall = smoothstep( .1, .4, vq.y ); vec2 k = vp.xz * 1.25;
        float a = sin( k.x * 2.1 + zeit * .8 + sin( k.y * 1.9 - zeit * .6 ) * 1.5 ) * sin( k.y * 2.3 - zeit * .7 + sin( k.x * 1.7 + zeit * .5 ) * 1.3 ), b = sin( k.x * .9 - zeit * .3 + sin( k.y * .8 ) * 2. ) * sin( k.y * .7 + zeit * .25 );
        vec3 f = mix( vec3( .18, .74, .78 ), vec3( .03, .34, .62 ), smoothstep( .05, .75, t + b * .12 ) ); float fl = .5 + .25 * b + .25 * sin( vp.x * 1.9 + sin( vp.z * 2.3 + zeit * .4 ) * 1.6 ); f = mix( f, mix( vec3( 1., .70, .26 ), vec3( .98, .40, .08 ), smoothstep( .05, .8, t ) ), smoothstep( 1. - orange * 1.2, 1.12 - orange * 1.2, fl ) * step( .01, orange ) );
        f += smoothstep( .66, .74, a ) * vec3( .30, .34, .32 ) * ( .6 + .4 * b ); f = mix( f, vec3( .95, 1., 1. ), smoothstep( .10 + .035 * sin( zeit * 1.4 + k.x * 2. + k.y * 3. ), .035, t ) * .85 );
        float d = distance( vp.xz, ring.xy ); if ( ring.z > 0. ) f += smoothstep( .16, .0, abs( d - ring.z * 2.6 ) ) * ( 1. - ring.z ) * .7;
        float st = sin( vq.z * 5. + sin( vq.y * 4. ) ) * sin( vq.y * 9. - zeit * 5. + vq.z * 2. ); f = mix( f, mix( vec3( .30, .74, .90 ), vec3( .96, .99, 1. ), smoothstep( -.2, .6, st ) ), fall ); gl_FragColor = vec4( f, mix( smoothstep( -.01, .05, t ) * ( .72 + .28 * smoothstep( .0, .3, t ) ), .92 * ( 1. - smoothstep( .8, 1., vq.y ) ), fall ) );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); see.renderOrder = 1; B.add(see);
    // Regenbogen über der Insel: sieben Streifen, an[i] = Leuchten (Reihenfolge wie die Welten 2 bis 8)
    const F7 = ["#f2483f", "#ff7a1a", "#ffd836", "#58c94a", "#3fc8e8", "#4a6cf0", "#a45be8"].map((f) => new T.Color(f)), an = { value: [1, 0, 0, 0, 0, 0, 0] }, rp = [], rq = [], ri = []; for (let i = 0; i <= 40; i++) for (const s of [0, 1]) { const w = PI * i / 40, r = 12.2 + 3.4 * s; rp.push(-cos(w) * r, sin(w) * r, 0); rq.push(s, i / 40); } for (let i = 0; i < 40; i++) ri.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.Float32BufferAttribute(rp, 3)); rg.setAttribute("uv", new T.Float32BufferAttribute(rq, 2)); rg.setIndex(ri);
    const bogen = new T.Mesh(rg, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { zeit: U.sZeit, an, f7: { value: F7 } }, vertexShader: "varying vec2 vu; void main() { vu = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1. ); }",
      fragmentShader: `varying vec2 vu; uniform float zeit; uniform float an[7]; uniform vec3 f7[7]; void main() { float s = ( 1. - vu.x ) * 7.; int n = int( min( floor( s ), 6. ) ); vec3 f = vec3( 0. ); float l = 0.; for ( int i = 0; i < 7; i++ ) if ( i == n ) { f = f7[i]; l = an[i]; }
        float r = fract( s ), k = smoothstep( .0, .12, r ) * smoothstep( 1., .88, r ), fuss = smoothstep( .0, .16, vu.y ) * smoothstep( 1., .84, vu.y ), zug = smoothstep( .1, .0, abs( fract( vu.y - zeit * .12 ) - .5 ) ); vec3 blass = mix( f, vec3( .92, .93, 1. ), .72 );
        f = mix( blass, f * ( 1.12 + .35 * zug ), clamp( l, 0., 1. ) ) + max( l - 1., 0. ) * .8; gl_FragColor = vec4( f, mix( .36, .93, clamp( l, 0., 1. ) ) * mix( .75, 1., k ) * fuss );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); bogen.position.set(0, -2.5, -19); bogen.visible = false; B.add(bogen);
    // Springende Fische und schaukelnde Enten
    const netz = (n, zahl) => { const m = new T.InstancedMesh(M[n] || M.stein, W.dingFarbe, zahl); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); B.add(m); return m; }, fische = netz("fisch", 3), enten = netz("entlein~fern", 5), D = new T.Object3D(), FI = [[6, 7, .6, 1.5], [6.6, 5.9, 2.4, 1.3], [5.4, -.4, 4, 1.4]];
    return { see, bogen, an: an.value, orange, ring, enten, fische, schritt(dt, t, film) {
      FI.forEach(([x, z, w, l], i) => { const u = (t * .42 + i * .37) % 1 / .42, da = u < 1; D.position.set(x + cos(w) * l * (u - .5), da ? WASSER - .3 + 4 * 1.5 * u * (1 - u) : -3, z - sin(w) * l * (u - .5)); D.rotation.set(0, w, 1.05 * (1 - 2 * u), "YXZ"); D.scale.setScalar(.85); D.updateMatrix(); fische.setMatrixAt(i, D.matrix); }); fische.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 5; i++) { const w = t * .22 + i * .34, r = 1.15 + .1 * sin(t * .7 + i); D.position.set(-6.2 + cos(w) * r * 1.25 - .7, WASSER - .09 + .02 * sin(t * 2.3 + i), -.2 - sin(w) * r); D.rotation.set(0, atan2(sin(w) * 1.25, cos(w)), .05 * sin(t * 2 + i), "YXZ"); D.scale.setScalar(i ? .75 : 1.05); D.updateMatrix(); enten.setMatrixAt(i, D.matrix); } enten.instanceMatrix.needsUpdate = true;
      if (!film) { bogen.visible = false; orange.value *= 1 - min(1, dt * 4); ring.value.z = -1; }
    } };
  },
};
export function bild(X) {
  const { T, W, SO } = X, { sin, cos, PI, min, max, abs, exp } = Math;
  { const w = sofort(T, "welt2"); for (const n of ["leuchtturm", "fischerhuette", "bootsstrand"]) if (w[n] && X.MW) { X.MW[n] ||= X.handy && w[n + "~fern"] || w[n]; X.MW[n + "~schatten"] ||= X.MW[{ leuchtturm: "g_leuchtturm", fischerhuette: "g_haus", bootsstrand: "g_boot" }[n]]; } }   // die Insel sucht ihre Formen im Paket der Welt
  const MW = () => X.MW || {}, form = (n) => MW()[n] || X.form("w3-ersatz", () => SO.kugel(.3, 10, 8));
  const teilNetz = (n, schatten) => { const m = new T.Mesh(form(n), W.dingFarbe); m.castShadow = !!schatten; m.receiveShadow = true; return m; };

  // Das gemeinsame Regenbogenstück, kräftiger gefärbt: im warmen Licht wirkte es blassgelb (die Form für Welt 3 nutzt nur diese Datei)
  const regenstueck = () => { const m = X.regenstueck(3), g = m.geometry, c = g.attributes.color; if (!g.userData.satt) { g.userData.satt = true; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i), c.getY(i) * .42, c.getZ(i) * .08); c.needsUpdate = true; } return m; };

  // ---------- Endgegner: Kapitän Biber im Tretboot auf Rädern ----------
  // Haltungen: steht fahrt holt wirft treffer benommen gefangen sieg klatscht (Unbekanntes wie steht). Die Räder drehen sich mit dem zurückgelegten Weg.
  function boss() {
    const gruppe = new T.Group(), wagen = new T.Group(), kiel = new T.Group(), biber = new T.Group(), rumpf = new T.Group(), hals = new T.Group(), lager = new T.Group(), muendung = new T.Object3D(); wagen.rotation.y = PI; gruppe.add(wagen); wagen.add(kiel); kiel.add(biber, lager); biber.add(rumpf);
    const boot = teilNetz("w3boot", true), koerper = teilNetz("w3biber", !X.handy), kopf = teilNetz("w3kopf", !X.handy), kanone = teilNetz("w3kanone"), bogen = regenstueck(); kiel.add(boot, bogen); rumpf.add(koerper, hals); hals.add(kopf); hals.position.set(0, 1.13, .03); biber.position.set(0, .99, .02); lager.add(kanone, muendung); lager.position.set(0, 1.42, -1); bogen.position.set(-.6, 2.62, .62); bogen.scale.setScalar(1.25); muendung.position.set(0, 0, .95);
    const viele = (n, zahl, g) => { const m = new T.InstancedMesh(form(n), W.dingFarbe, zahl); m.frustumCulled = false; m.receiveShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); g.add(m); return m; };
    const raeder = viele("w3rad", 4, wagen), schaufeln = viele("w3schaufel", 2, kiel), armN = viele("w3arm", 2, rumpf), ringN = viele("ring", 3, rumpf), q = new T.Object3D(); ringN.visible = false;
    const setzen = (m, i) => { q.updateMatrix(); m.setMatrixAt(i, q.matrix); m.instanceMatrix.needsUpdate = true; };
    // P: weich nachgeführte Haltung. dreh Körper (PI = schaut nach hinten zum Spieler), kx ky kz Kopf, l r Arme [vor, seit], rohr Neigung, stoss Rückstoß
    const P = { dreh: 0, kx: 0, ky: 0, kz: 0, lx: 0, lz: .4, rx: 0, rz: .4, rohr: .25, nick: 0, roll: 0, hoch: 0, neig: 0 }, Z = { ...P }; let zuletzt = 0, art0 = "", seit = 0, weg = 0, anzahl = 0, kreisel = 0, amHut = false; const alt = new T.Vector3(NaN), hier = new T.Vector3();
    function haltung(art = "steht", t = 0, staerke = 1) {
      const dt = max(0, min(.05, t - zuletzt)); zuletzt = t; if (art !== art0) { art0 = art; seit = 0; } seit += dt; gruppe.getWorldPosition(hier); const d = alt.x === alt.x ? min(.6, hier.distanceTo(alt)) : 0; alt.copy(hier); weg += d / .34; const faehrt = d > .004;
      const s = (f, p = 0) => sin(t * f + p), auf = min(1, seit / .3); let kopfArt = "w3kopf", flott = 9, dreher = 0;
      Object.assign(Z, { dreh: 0, kx: 0, ky: 0, kz: 0, lx: -.9, lz: .2, rx: -.9, rz: .2, rohr: .25, nick: 0, roll: 0, hoch: 0, neig: 0 });
      if (art === "fahrt") { const um = t % 5 > 3.4; Z.ky = um ? 1.25 : .12 * s(2); Z.kx = um ? .1 : 0; Z.kz = .05 * s(9); Z.lx = -1 + .35 * s(5); Z.rx = -1 - .35 * s(5); Z.hoch = abs(s(9)) * .035; }
      else if (art === "holt") { Z.dreh = PI; Z.lx = Z.rx = -1.35 - .08 * s(24); Z.lz = Z.rz = -.12; Z.rohr = -.12 + .04 * s(30); Z.neig = -.16; Z.kx = -.1; Z.nick = .05; Z.hoch = .02 * abs(s(20)); }
      else if (art === "wirft") { const st = exp(-seit * 7); Z.dreh = PI; Z.lx = Z.rx = -1.5; Z.lz = Z.rz = .1; Z.rohr = .5 * st + .2; Z.neig = .28 * st; Z.nick = -.14 * st; flott = 24; if (seit > .35) { Z.lx = -2.7 + .2 * s(14); Z.rx = -2.7 - .2 * s(14); Z.lz = Z.rz = .35; Z.hoch = abs(s(9)) * .1; } }
      else if (art === "treffer") { kopfArt = "w3kopf_oh"; dreher = auf < 1 ? 15 : max(0, 15 * (1 - (seit - .3) / 1.1)); Z.dreh = PI; Z.lx = -2.6 + .5 * s(22); Z.rx = -2.6 - .5 * s(22); Z.lz = Z.rz = .7; Z.roll = .16 * s(12); Z.hoch = .22 * sin(min(1, seit / .5) * PI); Z.kx = -.15; flott = 16; }
      else if (art === "benommen") { kopfArt = "w3kopf_oh"; Z.dreh = PI + .35 * s(2.2); Z.kz = .32 * s(4); Z.kx = .12 * s(4, 1.6); Z.neig = .1 * s(2.2, 1); Z.roll = .07 * s(2.2); Z.lx = Z.rx = -.1; Z.lz = Z.rz = .35; }
      else if (art === "gefangen") { kopfArt = "w3kopf_oh"; Z.dreh = PI + .12 * s(11); Z.lx = Z.rx = -.25 + .2 * s(15); Z.lz = Z.rz = .55; Z.roll = .05 * s(11); Z.kz = .14 * s(11, 1); Z.hoch = abs(s(7)) * .07; }
      else if (art === "sieg") { kopfArt = "w3kopf_froh"; Z.dreh = PI; Z.lx = -.2; Z.lz = .35; Z.rx = -.15; Z.rz = 2.45 + .35 * s(9); Z.kz = .1 * s(4.5); Z.hoch = abs(s(4.5)) * .05; flott = 14; }
      else if (art === "klatscht") { kopfArt = "w3kopf_froh"; const k = abs(s(8)); Z.dreh = PI; Z.lx = Z.rx = -1.35; Z.lz = Z.rz = -.5 + .5 * k; Z.kz = .08 * s(4); Z.hoch = abs(s(8)) * .05; flott = 22; }
      else if (art === "salut") { kopfArt = "w3kopf_froh"; const st = exp(-max(0, seit - 1) * 5) * (seit > 1 ? 1 : 0); Z.dreh = PI; Z.lx = Z.rx = seit < 1 ? -1.5 : -2.8; Z.lz = Z.rz = seit < 1 ? 0 : .3 + .12 * s(12); Z.rohr = 1.32; Z.kx = seit > .9 ? -.45 : 0; Z.nick = -.1 * st; Z.hoch = seit < 1 ? 0 : abs(s(7)) * .08; }
      else { Z.ky = .35 * s(.7); Z.kz = .05 * s(1.4); Z.neig = .03 * s(1.8); }
      const e = 1 - exp(-dt * flott); for (const n in P) P[n] += (Z[n] - P[n]) * (n === "dreh" ? 1 - exp(-dt * 7) : e);
      kreisel = dreher ? kreisel + dt * dreher : kreisel + (Math.round(kreisel / (2 * PI)) * 2 * PI - kreisel) * (1 - exp(-dt * 6)); wagen.rotation.y = PI + kreisel;
      kiel.position.y = (faehrt ? .022 * abs(s(17)) : .012 * s(1.9)) + .012; kiel.rotation.set(P.nick + (faehrt ? .012 * s(13) : 0), 0, P.roll + .018 * s(faehrt ? 7 : 1.6));
      biber.rotation.y = P.dreh; rumpf.position.y = P.hoch; rumpf.rotation.x = P.neig; const atem = .012 * s(3.2), h = P.hoch * .25; rumpf.scale.set(1 - h * .5, 1 + h + atem, 1 - h * .5); hals.rotation.set(P.kx, P.ky, P.kz, "YXZ"); const g = form(kopfArt); if (kopf.geometry !== g && MW()[kopfArt]) kopf.geometry = g;
      q.scale.setScalar(1); for (const [i, v] of [[0, 1], [1, -1]]) { q.position.set(v * .46, .98, 0); q.rotation.set(i ? P.rx : P.lx, 0, v * (i ? P.rz : P.lz), "ZXY"); setzen(armN, i); q.position.set(v * 1.02, .72, 0); q.rotation.set(weg * .55 + t * (art === "holt" || art === "wirft" ? 5 : 0), 0, 0); setzen(schaufeln, i); }
      let i = 0; for (const x of [-.84, .84]) for (const z of [-1.08, 1.05]) { q.position.set(x, .355, z); q.rotation.set(weg, 0, 0); setzen(raeder, i++); }
      lager.rotation.set(-P.rohr, PI, 0, "YXZ"); const rs = art === "salut" ? seit - 1 : seit; kanone.position.z = (art === "wirft" || art === "salut") && rs > 0 ? -.34 * exp(-rs * 6) * min(1, rs * 30) : 0;
      if (amHut) { bogen.position.set(.04 * s(3), 3.5 + P.hoch, -.02); bogen.scale.setScalar(.95); } else { bogen.position.set(-.6, 2.62 + .05 * s(2.6), .62); bogen.scale.setScalar(1.25); } bogen.rotation.set(.1 * s(1.7), .3 * s(1.3), .06 * s(2.1));
      for (let j = 0; j < 3; j++) { q.position.set(0, .42 + j * .22, 0); q.rotation.set(.09 * s(5, j * 2), j * .7, .07 * s(4, j)); q.scale.setScalar(j < anzahl ? 1.22 - j * .06 : .0001); setzen(ringN, j); }
    }
    haltung("steht", .01);
    return { gruppe, haltung, kopf: hals, duese: muendung, bogen, get boot() { return kiel; }, hut(an) { amHut = an; }, nurBiber(an) { for (const m of [boot, raeder, schaufeln, lager]) m.visible = !an; }, ringe: [[1.42, .6], [1.64, .57], [1.86, .54]], faengt(n) { anzahl = n; ringN.visible = n > 0; } };
  }

  // ---------- Filme ----------
  const weich = X.weich, teil = X.teil, NASS = ["#ffffff", "#a8ecff", "#5fc4f4"], GLUT = ["#ff9a2e", "#ffc25a", "#fff0c8"], v = new T.Vector3(), w = new T.Vector3(), farbe = (z) => ({ farbe: z });
  let D = null;                                           // Darsteller der Filme: Boot mit Biber, loses Regenbogenstück, Wassersäule, Spritzkranz, Rettungsring
  function bauen() {
    if (D) return; const b = boss(), stueck = regenstueck(), guss = teilNetz("schwall"), ring = teilNetz("ring"); D = { b, stueck, guss, ring }; for (const o of [b.gruppe, stueck, guss, ring]) { o.visible = false; X.buehne.add(o); }
  }
  const E = () => X.insel.extra, alle = () => [X.held, ...X.gaeste];
  const auf = () => { bauen(); for (const o of [D.b.gruppe, D.stueck, D.guss, D.ring]) o.visible = false; D.b.faengt(0); D.b.hut(false); D.b.nurBiber(false); D.b.bogen.visible = true; D.b.gruppe.rotation.set(0, 0, 0); const e = E(); e.bogen.visible = true; e.an.fill(0); e.an[0] = 1; e.orange.value = 0; };
  const zu = () => { if (D) for (const o of [D.b.gruppe, D.stueck, D.guss, D.ring]) o.visible = false; const e = X.insel && X.insel.extra; if (e) { e.bogen.visible = false; e.orange.value = 0; e.ring.value.z = -1; } for (const f of alle()) f.gruppe.position.y = 0; };
  const leute = (orte) => alle().forEach((f, i) => { const [x, z] = orte[i]; f.gruppe.visible = true; f.gruppe.position.set(x, 0, z); });
  const fest = (o, n, ort, dt, zahl, o2) => X.K.F.spur("w3-" + n, o, ort, dt, zahl, o2);
  // Wasser trifft: Säule schießt hoch und fällt zusammen, t Sekunden nach dem Treffer
  function guss(x, z, t, gross = 1) { const a = t > 0 && t < .95, u = t / .95, h = a ? sin(min(1, u * 1.08 + .04) * PI) ** .55 : 0; D.guss.visible = a; D.guss.position.set(x, -.12, z); D.guss.scale.set(gross * (.75 + .6 * u), gross * (.1 + 1.05 * h), gross * (.75 + .6 * u)); D.guss.rotation.y = .6 + t * .8; }
  const platschen = (x, y, z, k = 1, f = NASS) => { const F = X.K.F; F.stoss("tropfen", { x, y, z }, { farbe: f, zahl: 34, kraft: 1.7 * k, gross: 1.7 * k, weite: .7 * k }); F.stoss("rauch", { x, y, z }, { farbe: "#e8faff", zahl: 4, gross: k, weite: .9 * k }); F.ring({ x, y: y + .05, z }, { farbe: "#ffffff", von: .3, bis: 2.2 * k, dauer: .8 }); };
  const SEE = [-6, 9.5], UFER = [[-.75, 12.6], [-1.85, 12.9], [.55, 13.2], [-2.9, 13.4]];

  // Anfang: Orange fällt in den See, Kapitän Biber taucht damit auf, spritzt alle nass und fährt davon
  function anfang(f, dt, t, hoch) {
    const b = D.b, g = b.gruppe, e = E(), { ton, K, insel: I } = X, k = hoch ? 1 : 0, held = X.held, [sx, sz] = SEE, L = UFER; e.orange.value = f < 2.5 ? 0 : .62 * weich(teil(f, 2.5, 4)) * (1 - .45 * weich(teil(f, 6.6, 8)));
    // Das Stück Regenbogen fällt und schwimmt
    const s = D.stueck, u = teil(f, .5, 2.45); s.visible = f < 4.75; s.scale.setScalar(1.3 + .9 * (1 - u)); if (f < 2.45) { s.position.set(3 + (sx - 3) * u, 14 - 2 * u - 12.1 * u * u, -9 + (sz + 9) * u); s.rotation.set(0, f * 5, f * 4); fest("glitzer", "schweif", s.position, dt, 60, { ...farbe(GLUT), weite: .35, gross: 1.6 }); } else { const q = f - 2.45, w0 = exp(-q * 1.6); s.position.set(sx, .32 - .85 * w0 * cos(q * 7) + .05 * sin(q * 3), sz); s.rotation.set(.1 * sin(q * 2.3), .5 + q * .35, .2 * w0 * sin(q * 7) + .06 * sin(q * 2)); fest("glitzer", "schweif", s.position, dt, 14, { ...farbe(GLUT), weite: .6, gross: 1.1 }); }
    if (f > 2.4 && f < 4.6) e.ring.value.set(sx, sz, (f - 2.4) / 1.1 % 1);
    // Zuschauer am Ufer
    const nass = f > 9.05, schreck = f > 6.3 && f < 9; leute(L); alle().forEach((q, i) => { const G = q.gruppe; if (i === 0 && f > 11.5) return; if (f < 2.5) { X.schau(G, s.position.x, s.position.z, f < .1 ? 1 : X.e(dt, 7)); X.haltung(q, f < 1.1 ? "steht" : "winkt", t + i * .5); } else if (f < 6.3) { X.schau(G, sx, sz, X.e(dt, 7)); X.haltung(q, f > 2.5 && f < 3.4 ? "schreck" : "steht", t + i, teil(f, 2.5 + i * .08, 3 + i * .08)); } else if (schreck) { X.schau(G, g.position.x, g.position.z, X.e(dt, 9)); X.haltung(q, f < 7.9 || f > 8.75 ? "schreck" : "steht", t + i, teil(f, 6.4 + i * .09, 7 + i * .09)); } else { X.schau(G, g.position.x, g.position.z, X.e(dt, 6)); const sch = f > 10.2 + i * .12 && f < 10.95 + i * .12; X.haltung(q, sch ? "steht" : f < 10.1 ? "schreck" : "steht", t + i, 1); if (sch) { G.rotation.y += sin(t * 42) * .42; fest("tropfen", "schuettel" + i, { x: G.position.x, y: 1, z: G.position.z }, dt, 50, { ...farbe(NASS), weite: .4, kraft: 1.5 }); } } });
    if (nass && f < 11.6) L.forEach(([x, z], i) => fest("tropfen", "trief" + i, { x, y: 1.25, z }, dt, 11, { ...farbe(NASS), weite: .35, kraft: .25, hoch: 0 }));
    // Kapitän Biber
    g.visible = f > 4.35; let art = "steht"; if (f < 6.3) { b.nurBiber(true); b.hut(true); b.bogen.visible = f > 4.7; const q = teil(f, 4.5, 5.05), h = 1 - (1 - q) ** 2; g.position.set(sx, -3.5 + 1.72 * h + .12 * sin(teil(f, 4.9, 5.4) * PI) + .025 * sin(t * 3), sz); g.rotation.y = -2.55; art = "steht"; }
    else if (f < 7.45) { b.nurBiber(false); const q = teil(f, 6.3, 7.1); g.position.set(sx + 6.1 * q + .5 * teil(f, 7.1, 7.35), -1.8 + 1.8 * min(1, q * 1.6) + 4 * 1.5 * q * (1 - q), sz + 1.1 * q); g.rotation.set(.42 * cos(q * PI) * (q < 1 ? 1 : 0), -PI / 2, 0, "YXZ"); art = "fahrt"; if (q < 1) fest("tropfen", "sprung", g.position, dt, 60, { ...farbe(NASS), weite: .8, gross: 1.5 }); }
    else if (f < 10.35) { b.hut(false); g.position.set(.6, 0, 10.6); g.rotation.set(0, K.winkel(g.rotation.y, .28, X.e(dt, 6)), 0); art = f < 8 ? "steht" : f < 8.85 ? "holt" : f < 9.3 ? "wirft" : "klatscht"; }
    else { const W0 = I.WEG, q = (teil(f, 10.35, 13.2) ** 1.35) * .62, j = 10 + q * (W0.length - 14), i0 = Math.floor(j), a = W0[i0], c = W0[i0 + 1], r = j - i0; w.set(a.x + (c.x - a.x) * r, 0, a.z + (c.z - a.z) * r); w.y = I.gehen(w.x, w.z); g.position.lerp(w, X.e(dt, 5)); X.drehen(g, Math.atan2(a.x - c.x, a.z - c.z), X.e(dt, 5)); art = f < 12.2 ? "sieg" : "fahrt"; X.staub(g.position.x, .2, g.position.z + 1.3, dt, 26); }
    b.haltung(art, t, 1); if (f > 4.35 && f < 6.3) { b.kopf.rotation.y = f < 5.2 ? 0 : .5 * sin((f - 5.2) * 5.2); b.kopf.rotation.x = .06; }
    // Wasserstrahl von der Kanone zur Gruppe
    if (f > 8.85 && f < 9.35) { b.duese.getWorldPosition(v); K.F.spur("w3-strahl", "tropfen", v, dt, 190, { ...farbe(NASS), gross: 2.1, weite: .12, richtung: { x: (-.75 - v.x) * 2.3, y: 2.6, z: (13.1 - v.z) * 2.3 }, tempo: [0, .4] }); } guss(-.7, 13.1, f - 9.02, 1.45);
    // Die eigene Figur nimmt die Verfolgung auf
    if (f > 11.5) { const q = teil(f, 11.5, 13), G = held.gruppe; G.position.set(L[0][0] + .6 * q, 0, L[0][1] - 4.6 * q * (1 + .3 * q)); X.haltung(held, "lauf", t); X.schau(G, G.position.x + .1, G.position.z - 1, X.e(dt, 9)); X.staub(G.position.x, .1, G.position.z + .3, dt, 10); }
    X.einmal("fall", .5, () => ton.serieWeg ? ton.leiter(7, .5) : 0); X.einmal("klatsch", 2.43, () => { ton.knall(); K.F.ruck(.4); platschen(sx, .1, sz, 1.3, [...NASS, "#ffb04a"]); K.F.stoss("stern", { x: sx, y: .8, z: sz }, { farbe: GLUT, zahl: 18, kraft: 1.3, gross: 1.3 }); });
    X.einmal("blub", 4.05, () => ton.ducken()); if (f > 3.9 && f < 4.6) fest("blase", "blub", { x: sx, y: .1, z: sz }, dt, 26, { farbe: ["#ffffff", "#d8f6ff"], weite: .5 }); X.einmal("auf", 4.55, () => { platschen(sx, .1, sz, .8); ton.schubs(); }); X.einmal("lach", 5.2, () => ton.kichern && ton.kichern());
    X.einmal("raus", 6.32, () => { ton.abflug(); platschen(sx + .4, .1, sz, 1.5); K.F.ruck(.3); }); X.einmal("land", 7.1, () => { ton.schubs(); K.F.ruck(.55); K.F.stoss("rauch", { x: .2, y: .1, z: 10.6 }, { farbe: ["#f6deb0", "#fff4dc"], zahl: 12, gross: 1.5, weite: 1.2 }); });
    X.einmal("schuss", 8.85, () => { ton.booster(); K.F.ruck(.3); }); X.einmal("nass", 9.05, () => { ton.knall(); K.F.ruck(.6); platschen(-.7, .5, 13.1, 1.4); }); X.einmal("frech", 9.7, () => ton.kichern && ton.kichern()); X.einmal("los", 10.4, () => ton.abflug()); X.einmal("mut", 11.45, () => { ton.booster(); K.F.stoss("strahl", { x: L[0][0], y: 1.5, z: L[0][1] }, { farbe: "#fff0a8", zahl: 9 }); });
    X.einstellung([
      [1.9, [-.8, 1.2, 19.1 + k], [-1, 1.35, 18.7 + k], [-.5, 4.6, 4], [-1.6, 3.6, 7], 60, 57],                                   // über die Köpfe zum Himmel: etwas Oranges fällt
      [4, [-3.4, 1.9, 14.6 + k * .6], [-3.9, 1.6, 13.8 + k * .6], [sx + .2, 1.5, sz], [sx, .55, sz], 52, 42],      // in den See
      [6.3, [-4.3, 1.35, 14.1 + k * .5], [-4.6, 1.15, 13.6 + k * .5], [sx, .8, sz], [sx, 1.05, sz], 42, 36],                                      // Blasen, dann ein Hut
      [7.45, [6.1, 1, 11.6], [6.1, 1.3, 11.7], [max(-4.2, g.position.x), 1.5 + g.position.y * .6, 10.2], [0, 1.6, 10.6], 56, 54],   // das Boot springt an Land
      [9, [-2.3, 4, 18 + k], [-1.7, 3.8, 17.4 + k], [-.3, 1.4, 11.6], [-.1, 1.55, 11.3], 46, 42],                            // die Kanone zielt
      [10.35, [-1.3, 3.3, 6.9], [-1.4, 3, 7.2], [-1, 1.05, 12.9], [-1, 1, 12.9], 62, 58],                      // platsch
      [11.5, [-2, 3.3, 17.4 + k], [-1.5, 4, 17.6 + k], [g.position.x * .6, 1.1, 10.6], [g.position.x * .6, .8, g.position.z + 1], 50],   // alle schauen hinterher
      [13, [-.6, 2.2, 16 + k], hoch ? [0, 20, 21.8] : [0, 17, 24], [held.gruppe.position.x, 1, held.gruppe.position.z], [0, 0, 2], 50, 46],
    ], t);
  }

  // Schluss: gefangen, befreit, und die Wasserkanone schickt das Orange an den Himmel
  function schluss(f, dt, t, hoch) {
    const b = D.b, g = b.gruppe, e = E(), { ton, K } = X, k = hoch ? 1 : 0, held = X.held, H = held.gruppe, [bx, bz] = PLAN.bad, s = D.stueck, feier = f >= 9.7; let art;
    if (!feier) {
      X.gaeste.forEach((q) => { q.gruppe.visible = false; }); g.visible = true; g.position.set(bx, 0, bz + .5); g.rotation.set(0, .12, 0); art = f < 1.5 ? "treffer" : f < 3.1 ? "benommen" : f < 3.75 ? "gefangen" : f < 5.1 ? "sieg" : "salut"; if (f < 4.1) b.faengt(f < 3.75 ? 3 : 0);
      // die eigene Figur kommt dazu und zieht den Ring ab
      const q = teil(f, 2, 3.2); H.visible = true; H.position.set(bx - 1.25, 0, bz + 7.4 - 4.55 * q); if (q < 1) { X.haltung(held, "lauf", t); H.rotation.y = 0; } else { X.schau(H, f < 5.1 ? bx : bx - .2, f < 5.1 ? bz : bz - 2, X.e(dt, 7)); X.haltung(held, f < 3.9 ? "hebt" : f < 5.1 ? "winkt" : "jubel", t, f < 6 ? .3 : .9); }
      const r = D.ring, z = teil(f, 3.75, 4.7); r.visible = f > 3.75 && f < 4.7; r.scale.setScalar(1.2); r.position.set(bx - 2.4 * z, 2 + 4 * 1.5 * z * (1 - z) - 1.9 * z, bz + .5 + 2.6 * z); r.rotation.set(z * 5, z * 3, 0);
      if (f > 1.3 && f < 3.1) for (let i = 0; i < 3; i++) { const a = t * 4.2 + i * 2.1; fest("stern", "kreis" + i, { x: bx + .62 * cos(a), y: 3.25 + .08 * sin(a * 2), z: bz + .5 + .5 * sin(a) }, dt, 14, { farbe: ["#ffd23c", "#fff0a8"], kraft: .05, dauer: [.2, .3], gross: .8 }); }
      // das Stück fliegt mit der Fontäne hinauf
      b.bogen.visible = f < 5.45; s.visible = f >= 5.45 && f < 8.35; b.duese.getWorldPosition(v);
      if (f >= 5.45 && f < 6.1) { s.position.copy(v).y += .5; s.rotation.set(0, t * 3, 0); s.scale.setScalar(1.25); } else if (f < 8.35) { const h = teil(f, 6.1, 8.3), a = PI * .5, R = 15, zx = -cos(a) * R, zy = -2.5 + sin(a) * R; s.position.set(bx + (zx - bx) * weich(h), 2.9 + (zy - 2.9) * (1 - (1 - h) ** 1.7), bz + .5 + (-19 - bz - .5) * h); s.rotation.set(0, t * 7, 0); s.scale.setScalar(1.25 + 2 * h); if (s.visible) fest("glitzer", "schweif", s.position, dt, 70, { ...farbe(GLUT), weite: .4, gross: 1.8 }); }
      if (f > 6.1 && f < 7.3) { K.F.spur("w3-salut", "tropfen", v, dt, 150, { ...farbe(NASS), gross: 2.2, weite: .15, richtung: { x: 0, y: 9.5, z: 0 }, tempo: [.2, 1.1] }); }
    } else {
      // Fest am Ufer: der Kapitän gehört dazu
      if (!X.film.da.has("fest")) { X.film.da.add("fest"); X.schnitt(); ton.rekord(); s.visible = D.ring.visible = false; b.bogen.visible = false; } g.visible = true; g.position.set(.35, 0, 11.2); g.rotation.set(0, .1, 0); art = "sieg"; const L = [[-1.05, 13], [-1.85, 12.2], [2.25, 12.3], [1.4, 13.15]];
      leute(L); alle().forEach((q, i) => { X.schau(q.gruppe, q.gruppe.position.x * .6, 20, 1); X.haltung(q, i === 2 ? "klatschen" : "jubel", t + i * .5, .8); }); X.feuerwerk(dt, .5); b.duese.getWorldPosition(v);
      for (const x of [-4.6, 5.2]) fest("tropfen", "springbrunnen" + x, { x, y: .1, z: 8.6 }, dt, 46, { ...farbe(NASS), gross: 1.7, weite: .15, richtung: { x: 0, y: 6.5, z: 0 }, tempo: [.3, 1.2] });
    }
    b.haltung(art, t, 1); e.orange.value = .34 * (1 - weich(teil(f, 8.2, 9.2))); const l = f - 8.3; e.an[1] = l < 0 ? 0 : min(1, l * 3) + 1.1 * exp(-l * 2.2) * min(1, l * 6);
    X.einmal("dreh", .05, () => { ton.stolpern(); K.F.ruck(.4); }); X.einmal("plopp", 3.75, () => { ton.sprung(); K.F.stoss("stern", { x: bx, y: 2, z: bz + .5 }, { farbe: BUNTE, zahl: 12, gross: 1.1 }); }); X.einmal("freund", 4.35, () => { ton.kichern && ton.kichern(); K.F.stoss("herz", { x: bx, y: 3, z: bz + .6 }, { farbe: ["#ff6a8a", "#ffb0c4"], zahl: 7 }); });
    X.einmal("hoch", 6.1, () => { ton.abflug(); K.F.ruck(.5); K.F.stoss("strahl", v, { farbe: GLUT, zahl: 12, kraft: 1.4 }); }); X.einmal("leucht", 8.3, () => { ton.stufe ? ton.stufe() : ton.rekord(); K.F.stups(.4); for (let i = 0; i < 7; i++) { const a = PI * (.14 + .12 * i); K.F.stoss("stern", { x: -cos(a) * 15, y: -2.5 + sin(a) * 15, z: -18 }, { farbe: GLUT, zahl: 8, kraft: 2, gross: 4.5 }); } });
    if (!feier) X.einstellung([
      [1.5, [bx + 2.9, 1.9, bz + 6.6 + k], [bx + 2.4, 2, bz + 6.5 + k], [bx, 1.5, bz + .4], [bx, 1.6, bz + .4], 50, 46],
      [3.1, [bx + 1.5, 2.9, bz + 7 + k], [bx + 1.1, 2.9, bz + 6.5 + k], [bx, 2, bz + .5], [bx, 2.15, bz + .5], 42, 38],
      [5.1, [bx + 2.7, 2, bz + 8 + k], [bx + 2.3, 2, bz + 7.7 + k], [bx - .85, 1.45, bz + 1.4], [bx - .8, 1.55, bz + 1.3], 52, 50],
      [6.75, [bx + .4, .9, bz + 7.4 + k], [bx + .3, .8, bz + 7.4 + k], [bx - .6, 2, bz + .8], [bx - .55, 4.2, bz + .3], 54, 57],
      [9.7, [1.2, 3.2, 9], [.8, 3.6, 8.4], [0, min(11, max(5, s.visible ? s.position.y : 10)), -19], [0, 8.2, -19], 56, 62],
    ], t); else X.einstellung([[11.3, [1, 1.6, 21.4 + k], [.6, 1.8, 21.2 + k], [.2, 2.1, 11.8], [.15, 2.2, 11.8], 58, 57], [13, [.6, 1.8, 21.2 + k], [0, 7.4, 29], [.15, 2.2, 11.8], [0, 3.6, 8], 57, 50]], t);
  }
  const BUNTE = X.BUNT;

  return {
    boss,
    darsteller: () => D ? [[D.b.gruppe, 2.6, 1.5], [D.stueck, 1.6, 0], [D.guss, 2.2, 1], [D.ring, 1, 0]] : [],
    weg() { if (D) { for (const o of [D.b.gruppe, D.stueck, D.guss, D.ring]) X.buehne.remove(o); D = null; } },
    filme: { anfang: { dauer: 13, start: auf, bild: anfang, ende: zu }, schluss: { dauer: 13, start: auf, bild: schluss, ende: zu } },
  };
}

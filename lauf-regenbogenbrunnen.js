// Regenbogenbrunnen im Fröbeldorf (lauf-dorf.js): Belohnung für die Abenteuerwelten 2 bis 8.
// Er steht da, sobald der Endgegner der zweiten Welt geschafft ist. Jeder besiegte Endgegner gibt ihm einen Wasserbogen in der Farbe seiner Welt,
// alle 15 Kerzen einer Welt lassen den Bogen glitzern. Die sieben Steine am Becken zeigen, welche Farben noch fehlen. Nur zum Ansehen, kein eigener Spielstand.
import { modelle } from "./studio-modell.js?v=2";

const WELTEN = ["#f2483f", "#ff9a2e", "#ffd836", "#58c94a", "#3fc8e8", "#4a6cf0", "#a45be8"];   // Welt 2 bis 8, wie WELTEN in lauf-abenteuer.js
const BOGEN = WELTEN.map((_, i) => ({ r: 1.35 - i * .13, h: 2.6 - i * .2 })), SPIEGEL = .47;     // halbe Weite und Höhe je Bogen, von außen nach innen

// null, solange er noch nicht steht, sonst je Welt 0 (fehlt), 1 (Bogen) oder 2 (glitzert)
export function brunnenStand(konto) {
  const k = konto.abenteuer && konto.abenteuer.k || {}, hat = (n) => k[n] | 0; if (!(hat("w2-boss") & 1)) return null;
  return WELTEN.map((_, i) => { const w = "w" + (i + 2); return !(hat(w + "-boss") & 1) ? 0 : [1, 2, 3, 4, 5].every((n) => hat(w + "-" + n) === 7) ? 2 : 1; });
}

// K: { T three.js, W, SO Baukasten, F Effekte, ton }
export function regenbogenbrunnen({ T, W, SO, F, ton }) {
  const { M, Bau, rzyl, kugel } = SO, { sin, cos, PI, min, max, hypot, random } = Math, g = new T.Group(), U = { zeit: { value: 0 }, nah: { value: 0 } };
  const C = new T.Color(), v = new T.Vector3(); let stand = null, farben = [], glitzer = [], naehe = 0, drin = false, takt = 0;

  // Stein: Ersatzform, bis (oder falls nie) das Blender-Modell da ist
  const b = new Bau(); b.add(rzyl(1.8, 1.86, .09, .03, 16), "#d9c0b0", { y: .045, sz: .6, ao: 0 }).add(rzyl(1.55, 1.45, .5, .06, 16), "#e6cfc4", { y: .3, sz: .56, oben: "#fff3e6" });
  for (const [x, r] of [[-1.45, .3], [-1.05, .33], [-.65, .28], [1.55, .25]]) b.add(kugel(r, 9, 6), "#f6e6ee", { x, y: .5, z: -.08, sy: .8 });
  const stein = b.netz(M.matt, false); stein.receiveShadow = true; g.add(stein);
  modelle(T, "brunnen").then((m) => { if (!m.brunnen) return; stein.geometry.dispose(); stein.geometry = m.brunnen; stein.material = W.dingFarbe; });
  // Schatten wirft eine grobe Hülle auf Ebene 1, die nur die Schattenkarte zeichnet
  const h = new T.Mesh(new Bau().add(new T.CylinderGeometry(1.6, 1.5, .55, 9), "#fff", { y: .28, sz: .56, ao: 0 }).add(new T.TorusGeometry(1, .16, 3, 9, PI), "#fff", { y: .5, sx: 1.05, sy: 1.7, ao: 0 }).geo(), new T.MeshBasicMaterial()); h.castShadow = true; h.layers.set(1); h.name = "schatten"; g.add(h);

  // Wasser: Bögen, Beckenspiegel und Steine in einem Netz. d = (Weg 0..1, Umfang 0..1, Art: 0 Bogen 1 Becken 2 Stein, Glitzern)
  const mat = new T.ShaderMaterial({
    transparent: true, uniforms: U,
    vertexShader: `attribute vec3 farb; attribute vec4 d; uniform float zeit, nah; varying vec3 vf, vn, vb, vl; varying vec4 vd;
      void main() { vec3 p = position; vd = d; vf = farb; vl = position; float a = float( d.z < .5 );
        p.y += a * sin( d.x * 3.1416 ) * ( .025 * sin( zeit * 1.7 + position.x * 2. ) + .1 * nah );
        p += a * normal * ( .012 * sin( d.x * 26. - zeit * 9. ) + .05 * smoothstep( .8, 1., d.x ) + .014 * nah );
        vec4 m = modelViewMatrix * vec4( p, 1. ); vn = normalMatrix * normal; vb = -m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float zeit, nah; varying vec3 vf, vn, vb, vl; varying vec4 vd;
      float z1( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
      float w1( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( z1( i ), z1( i + vec2( 1., 0. ) ), f.x ), mix( z1( i + vec2( 0., 1. ) ), z1( i + 1. ), f.x ), f.y ); }
      void main() { vec3 n = normalize( vn ), b = normalize( vb ), c = vf; float a = 1., rand = 1. - abs( dot( n, b ) );
        if ( vd.z < .5 ) {
          float s = w1( vec2( vd.x * 15. - zeit * 3.2, vd.y * 6. + vf.r * 9. ) ), fein = w1( vec2( vd.x * 34. - zeit * 6., vd.y * 9. + vf.g * 7. ) );
          c = vf * ( .74 + .42 * s ); c = mix( c, vec3( 1. ), .42 * smoothstep( .62, .9, s ) + .22 * smoothstep( .72, .95, fein ) + .2 * nah * s );
          c = mix( c, vec3( 1. ), .3 * rand * rand ); float fuss = smoothstep( .84, 1., vd.x ); c = mix( c, vec3( 1. ), fuss * ( .35 + .5 * fein ) );
          a = .93 - .5 * fuss * ( 1. - fein );
          if ( vd.w > .5 ) { vec2 q = vec2( vd.x * 22., vd.y * 5. ), i = floor( q ), f = fract( q ) - .5; float r = z1( i + vf.rg * 31. ), t = pow( max( 0., sin( zeit * ( 2. + r * 3. ) + r * 40. ) ), 7. );
            float k = max( 0., 1. - length( f ) * 2.1 ), welle = smoothstep( .1, 0., abs( fract( vd.x * .5 - zeit * .22 ) - .5 ) ); c += ( t * k * k * 2.6 + welle * .55 ) * vec3( 1., .95, .78 ); a = max( a, t * k ); }
        } else if ( vd.z < 1.5 ) {
          float r = length( vl.xz - vec2( .95, 0. ) ), q = sin( r * 24. - zeit * 6. ) * exp( -r * 1.6 ), s = w1( vl.xz * 7. + vec2( zeit * .5, -zeit * .35 ) );
          c = mix( vf, vec3( 1. ), .2 * smoothstep( .15, .8, q ) + .35 * smoothstep( .7, .86, s ) ); c *= .86 + .2 * s;
        } else { c = vf * ( .72 + .5 * max( 0., n.y * .5 + .5 ) ); c += pow( max( 0., dot( n, normalize( b + vec3( .3, .8, .2 ) ) ) ), 24. ) * .8; c += vf * vd.w * ( .35 + .3 * sin( zeit * 2.2 + vl.x * 5. ) ); }
        gl_FragColor = vec4( c, a ); }`,
  });
  const wasser = new T.Mesh(new T.BufferGeometry(), mat); wasser.renderOrder = 2; g.add(wasser);

  function wasserBauen() {
    const pos = [], nor = [], farb = [], d = [], ix = [], punkt = (p, n, c, q) => { pos.push(...p); nor.push(...n); farb.push(c.r, c.g, c.b); d.push(...q); return pos.length / 3 - 1; };
    // Becken zuerst, die Bögen davor: von innen nach außen gemischt wirkt das Wasser bunt, wo die Farben hineinfallen
    const N = 14, tuerkis = new T.Color("#4cc3e0"); for (let i = 0; i <= N; i++) { const x = -1.4 + 2.8 * i / N, z = .78 * Math.sqrt(max(0, 1 - (x / 1.4) ** 2)), c = tuerkis.clone(); stand.forEach((s, j) => { if (s) c.lerp(C.set(WELTEN[j]), .6 * max(0, 1 - Math.abs(x - BOGEN[j].r) / .17)); }); const a = punkt([x, SPIEGEL, -z], [0, 1, 0], c, [0, 0, 1, 0]); punkt([x, SPIEGEL, z], [0, 1, 0], c, [0, 0, 1, 0]); if (i) ix.push(a - 2, a - 1, a, a, a - 1, a + 1); }
    const S = 14, R = 4; stand.forEach((s, j) => {
      if (!s) return; const { r, h: hoch } = BOGEN[j], c = new T.Color(WELTEN[j]), o = pos.length / 3;
      for (let i = 0; i <= S; i++) { const w = PI * i / S, von = .74 * (1 - i / S) + (SPIEGEL - .02) * i / S, x = -cos(w) * r, y = von + sin(w) * (hoch - .6), tx = sin(w) * r, ty = cos(w) * (hoch - .6), l = hypot(tx, ty), nx = -ty / l, ny = tx / l, dick = .076; for (let q = 0; q <= R; q++) { const a = q / R * 2 * PI + PI / 4, u = cos(a), t = sin(a); punkt([x + nx * u * dick, y + ny * u * dick, t * dick * 1.5], [nx * u, ny * u, t], c, [i / S, q / R, 0, s > 1 ? 1 : 0]); } }
      for (let i = 0; i < S; i++) for (let q = 0; q < R; q++) { const a = o + i * (R + 1) + q, e = a + R + 1; ix.push(a, e, a + 1, a + 1, e, e + 1); }
    });
    stand.forEach((s, j) => {                             // Steine: leuchten in der Farbe der Welt, fehlende sind blass
      const x = (j - 3) * .3, z = .56 * 1.42 * Math.sqrt(1 - (x / 1.42) ** 2) + .03, c = new T.Color(WELTEN[j]); if (!s) c.lerp(C.set("#cfc4d6"), .78); const m = punkt([x, .31, z + .06], [0, 0, 1], c, [0, 0, 2, s ? 1 : 0]);
      for (let q = 0; q < 8; q++) { const a = q / 8 * 2 * PI; punkt([x + cos(a) * .078, .31 + sin(a) * .078, z], [cos(a) * .8, sin(a) * .8, .6], c, [0, 0, 2, s ? 1 : 0]); ix.push(m, m + 1 + q, m + 1 + (q + 1) % 8); }
    });
    const f = new T.BufferGeometry(); for (const [n, a, z] of [["position", pos, 3], ["normal", nor, 3], ["farb", farb, 3], ["d", d, 4]]) f.setAttribute(n, new T.Float32BufferAttribute(a, z)); f.setIndex(ix); f.computeBoundingSphere(); f.boundingSphere.radius += .3; wasser.geometry.dispose(); wasser.geometry = f;
  }
  const fuss = (j, x = BOGEN[j].r) => g.localToWorld(v.set(x, SPIEGEL + .04, 0)), oben = (j) => { const w = PI * (.12 + .76 * random()), q = BOGEN[j]; return g.localToWorld(v.set(-cos(w) * q.r, .6 + sin(w) * (q.h - .6), .12)); };
  const welche = (l) => l[Math.floor(random() * l.length)];

  return {
    g, laut: 0,
    setzen(neu) { const s = neu.join(""); if (stand && stand.join("") === s) return; stand = neu; farben = [0, 1, 2, 3, 4, 5, 6].filter((i) => neu[i]); glitzer = farben.filter((i) => neu[i] > 1); wasserBauen(); },
    // Umriss: zwei Kreise über der länglichen Form
    anstossen(w, weg, a) { const c = cos(g.rotation.y), s = sin(g.rotation.y); for (const x of [-.85, 0, .85]) weg(w, g.position.x + x * c, g.position.z - x * s, .98 + a); },
    schritt(dt, kam, ich) {
      const weit = kam.position.distanceTo(g.position), d = ich ? hypot(ich.x - g.position.x, ich.z - g.position.z) : 99, da = g.visible && d < (drin ? 3.1 : 2.7); wasser.visible = weit < 60;
      U.zeit.value = (U.zeit.value + dt) % 600; naehe += ((da ? 1 : 0) - naehe) * min(1, dt * 4); U.nah.value = naehe; this.laut = g.visible ? naehe : 0;
      if (da && !drin) { farben.forEach((j, i) => { F.stoss("tropfen", fuss(j), { zahl: 5, farbe: [WELTEN[j], "#ffffff"], kraft: 1.2, hoch: 1.6 }); F.stoss("glitzer", oben(j), { zahl: 3, farbe: ["#ffffff", WELTEN[j]], kraft: .5 }); if (ton.leiter) ton.leiter(i, .22, i * .07); }); takt = .3; } drin = da;
      if (!g.visible || weit > 24 || !farben.length) return;
      const j = welche(farben); F.spur("regenbogen", "tropfen", fuss(j), dt, 9 + farben.length + naehe * 12, { farbe: [WELTEN[j], "#ffffff"], weite: .06, tempo: [.5, 1.1], hoch: 1.4, gr: [.06, .03], dauer: [.35, .55], schwer: 1, deck: .9 });
      if ((takt -= dt) > 0) return; takt = naehe > .5 ? .16 : .42; const q = glitzer.length ? welche(glitzer) : naehe > .5 ? j : -1;
      if (q >= 0) F.stoss("glitzer", oben(q), { zahl: 1, farbe: ["#ffffff", "#fff0a8"], tempo: [.02, .12], gr: [.16, .05], dauer: [.5, .8], schwer: 0 });
    },
  };
}

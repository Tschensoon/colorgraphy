// Fahrzeuge und Dinge der Luftwelt, Bootsfahrt und Schlittenfahrt aus Blender (modelle/fahrten.bin, Quelle: studio/quellen/11/fahrten.py).
// Ein Fahrzeug ist ein Netz: Propeller, Ruder, Motor und Fahnenrute dreht der Shader (Attribut gelenk), Bänder flattern (Attribut flatter).
// Die Daten kommen nebenbei an. Bis dahin (und wenn sie ganz fehlen) gelten die alten Formen.
import { modelle } from "./studio-modell.js?v=2";

// Gelenke: [Drehpunkt x, y, z, Achse x, y, z], Nummer = Stelle in der Liste
const GELENKE = {
  flieger: [null, [0, 1.35, -.31, 1, 0, 0], [0, 1.35, -.31, 1, 0, 0], [0, .22, 1.675, 1, 0, 0], [0, 0, 1.66, 0, 1, 0], [0, 0, -1.8, 0, 0, 1]],
  boot: [null, [0, 0, 1.8, 0, 1, 0]],
  schlitten: [null, null, [.5, .9, 1.25, 0, 0, 1]],
};
// Schild: halbe Maße und Mitte im Raum des Fahrzeugs
export const SCHILD = { luft: [2.95, 1.62, 2.5, .28, -.05], wasser: [1.42, 1.3, 2.5, .5, 0], schlitten: [1.12, 1.25, 1.95, .75, -.1] };
// Wellen des Meeres: dieselbe Formel steht in rennt/flug.js (WELLE)
export const welle = (x, z, t) => .13 * Math.sin(z * .36 + x * .13 + t * 1.25) + .08 * Math.sin(x * .52 - z * .23 + t * 1.6) + .045 * Math.sin(z * .92 + x * .4 - t * 2.1);

export function fahrten(T, W, FS) {
  const da = modelle(T, "fahrten"), STIL = W.stil, wecken = [], leer = new T.BufferGeometry();
  for (const [n, k] of [["position", 3], ["normal", 3], ["color", 3], ["art", 4], ["gelenk", 1], ["flatter", 1]]) leer.setAttribute(n, new T.Float32BufferAttribute(new Float32Array(3 * k), k));
  let M = null, fertig = false;

  function stoff(gel) {
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .62 });
    m.onBeforeCompile = (s) => {
      W.dingFarbe.onBeforeCompile(s); Object.assign(s.uniforms, gel);
      s.vertexShader = `attribute float gelenk, flatter; uniform vec4 uGel[6]; uniform vec3 uAch[6];
        vec3 gDreh(vec3 v, int i) { vec3 k = uAch[i]; float a = uGel[i].w, c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1. - c); }\n` + s.vertexShader
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n int gNr = int(gelenk + .5); if (gNr > 0) objectNormal = gDreh(objectNormal, gNr);")
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          transformed.x += flatter * sin(position.z * 4.2 - sZeit * 13. + position.x); transformed.y += flatter * .45 * sin(position.z * 3.1 - sZeit * 9.5 + position.x * 2.);
          if (gNr > 0) transformed = uGel[gNr].xyz + gDreh(transformed - uGel[gNr].xyz, gNr);`);
    };
    m.customProgramCacheKey = () => "studio-fahrt"; return m;
  }
  function fahrzeug(art, anja, alt) {
    const g = new T.Group(), sitz = new T.Group(), propeller = new T.Object3D(), liste = GELENKE[art];
    const gel = { uGel: { value: Array.from({ length: 6 }, (_, i) => new T.Vector4(...(liste[i] ? liste[i].slice(0, 3) : [0, 0, 0]), 0)) }, uAch: { value: Array.from({ length: 6 }, (_, i) => new T.Vector3(...(liste[i] ? liste[i].slice(3) : [0, 1, 0]))) } };
    const netz = new T.Mesh(leer, stoff(gel)); netz.castShadow = netz.receiveShadow = true; netz.frustumCulled = false;
    sitz.position.set(0, art === "flieger" ? .1 : .2, art === "flieger" ? .1 : .15); g.add(netz, sitz, propeller);
    if (art === "boot") { const s = new T.Mesh(bugForm, FS.bugMat); s.position.set(0, -.08, -.55); s.renderOrder = 4; g.add(s); }
    const aus = { gruppe: g, sitz, propeller, neu: false }, w = gel.uGel.value, feder = { x: 0, v: 0 }; let q = 0, h = 0;
    const ersatz = () => { if (aus.neu || aus.alt) return; const a = alt(anja); aus.alt = new T.Group(); for (const k of [...a.gruppe.children]) if (k !== a.sitz) aus.alt.add(k); g.add(aus.alt); aus.propeller = a.propeller; netz.visible = false; };
    // je Bild: quer und hoch sind Neigung und Nicken des Fahrzeugs, die Ruder schlagen dazu aus
    aus.lenken = (t, dt, quer, hoch) => {
      if (!aus.neu) return; dt = Math.min(dt, .05); q += (quer - q) * Math.min(1, dt * 14); h += (hoch - h) * Math.min(1, dt * 14);
      const zit = Math.sin(t * 31) * .025; feder.v += (-feder.x * 70 - feder.v * 5 - (quer - q) * 90) * dt; feder.x += feder.v * dt;
      if (art === "flieger") { w[1].w = -q * 1.15 + zit; w[2].w = q * 1.15 - zit; w[3].w = -h * 1.5 + zit; w[4].w = -q * 1.1; w[5].w = propeller.rotation.z; }
      else if (art === "boot") w[1].w = -q * 1.25 + zit * .5;
      else w[2].w = feder.x * .5 + Math.sin(t * 7) * .05;
    };
    wecken.push({ an() { const f = M[art + (anja ? "Anja" : "")]; if (!f) { ersatz(); return; } if (aus.alt) { g.remove(aus.alt); aus.alt = null; aus.propeller = propeller; } netz.geometry = f; netz.visible = true; aus.neu = true; aus.netz = netz; }, ersatz });
    return aus;
  }
  const bugForm = new T.PlaneGeometry(3.3, 6.2).rotateX(-Math.PI / 2); bugForm.userData.geteilt = true;

  // ---------- Schimmernde Haut im Ring: zeigt von weitem, wo es durchgeht ----------
  const hautForm = new T.CircleGeometry(1.8, 28), hautMat = new T.ShaderMaterial({ uniforms: { ...STIL.U }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: "varying vec2 u; varying float ph; void main() { u = position.xy / 1.8; vec4 p = vec4(position, 1.); ph = 0.;\n#ifdef USE_INSTANCING\n p = instanceMatrix * p; ph = instanceMatrix[3].z;\n#endif\n gl_Position = projectionMatrix * modelViewMatrix * p; }",
    fragmentShader: `varying vec2 u; varying float ph;\n${STIL.KOPF}\nvoid main() { float r = length(u), w = atan(u.y, u.x), t = sZeit; float s = .5 + .5 * sin(w * 3. + r * 7. - t * 3.2 + ph), welle = smoothstep(.10, 0., abs(r - fract(1. - t * .55 + ph * .1)));
      float a = (smoothstep(.45, 1., r) * (.20 + .24 * s) + welle * .22 * r) * smoothstep(1., .97, r);
      gl_FragColor = vec4(mix(vec3(1., .55, .12), vec3(1., .82, .40), s) * a, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });

  // ---------- Begleiter: springende Delfine neben dem Boot, ein Wolkenwal am Himmel ----------
  const begleiter = new T.Group(); let delfine = null, wal = null; const D = { t: -5, seite: 1, x: 0, nass: [] }, B = { z: 1e9, s: 1, t: 0 }, o3 = new T.Object3D(), ort = new T.Vector3();
  function begleiten(art, dt, t, x, z, v, F) {
    if (delfine) delfine.visible = art === "wasser"; if (wal) wal.visible = art === "luft";
    if (art === "wasser" && delfine) {
      D.t += dt; if (D.t > 6.6) { D.t = -3.2; D.seite = -D.seite; } if (D.t < .1) D.x = x + D.seite * 4.6;
      for (let i = 0; i < 3; i++) {
        const lt = D.t - i * .34, p = lt / 1.5, f = p - Math.floor(p), an = p > 0 && p < 4, y = Math.sin(f * Math.PI * 2) * 1.35 - .35, dx = D.x + D.seite * (i % 2) * 1.5;
        o3.position.set(dx, an ? y + .1 : -5, z - 11.5 - (i === 1 ? 1.6 : i * .6) - Math.sin(p * .8) * 1.5); o3.rotation.set(Math.cos(f * Math.PI * 2) * .85, -D.seite * .1, 0, "YXZ"); o3.scale.setScalar(an ? 1.05 : .001); o3.updateMatrix(); delfine.setMatrixAt(i, o3.matrix);
        const oben = an && y > -.1; if (oben !== !!D.nass[i]) { D.nass[i] = oben; if (an) { ort.set(o3.position.x, .15, o3.position.z); F.stoss("tropfen", ort, { farbe: ["#ffffff", "#c8f4ff"], zahl: 9, kraft: 1.3, gross: 1.5, hoch: 1.4, mit: { x: 0, y: 0, z: -v }, anteil: .7 }); F.ring(ort, { farbe: "#eafcff", von: .3, bis: 1.5, dauer: .6, deck: .8 }); } }
      }
      delfine.instanceMatrix.needsUpdate = true;
    }
    if (art === "luft" && wal) {
      if (B.z > z + 14 || B.z < z - 260) { B.s = -B.s; B.z = z - 95 - Math.random() * 25; B.x = B.s * (8 + Math.random() * 3); }
      B.z -= v * .52 * dt; B.t += dt; wal.position.set(B.x + Math.sin(B.t * .4) * 1.2, 9.5 + Math.sin(B.t * .8) * 1.1, B.z); wal.rotation.set(Math.cos(B.t * .8) * .16, -B.s * .12, Math.sin(B.t * .6) * .08);
      if ((B.puste = (B.puste || 0) - dt) < 0) { B.puste = 2.8; ort.set(wal.position.x, wal.position.y + 2.6, wal.position.z - 2); F.stoss("stern", ort, { farbe: ["#fff3b0", "#ffd84a", "#ffffff"], zahl: 9, kraft: 1.5, gross: 2.4, hoch: 1.9, dauer: [.9, 1.3], mit: { x: 0, y: 0, z: -v * .5 } }); }
    }
  }

  const fertigP = da.then((m) => {
    M = m; fertig = !!m.flieger; for (const w of wecken) w.an(); if (!fertig) return [];
    const ding = W.dingFarbe, schaum = FS.schaumForm.clone().scale(1.32, 1, 1.32).translate(0, .07, 0); schaum.userData.geteilt = true;
    FS.tausch("ring", 20, [[m.ring, ding, false], [hautForm, hautMat, false]]);
    FS.tausch("pylone", 120, [[schaum, FS.schaumMat, false], [m.pylone, ding, true]]); FS.tausch("boje", 30, [[schaum, FS.schaumMat, false], [m.boje, ding, false]]);
    FS.tausch("torMastBlau", 30, [[m.torBlau, ding, true]]); FS.tausch("torMastRot", 30, [[m.torRot, ding, true]]);
    delfine = new T.InstancedMesh(m.delfin, ding, 3); delfine.frustumCulled = false; wal = new T.Mesh(m.wal, ding); wal.scale.setScalar(1.25); delfine.visible = wal.visible = false; begleiter.add(delfine, wal);
    return [delfine, wal, ...FS.schwarm.children.filter((k) => k.userData.studio)];
  });
  return { fahrzeug, begleiter, begleiten, fertig: fertigP, bereit() { if (!M) for (const w of wecken) w.ersatz(); } };
}

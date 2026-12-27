// Weiche Wolken als bemalte Karten: modelle/wolken.webp enthält sechs durchgerechnete Haufenwolken (R Licht, G Lichtkante, B Umgebungslicht, A Deckung),
// die Farben kommen je Bild aus dem Himmel. Alle Karten einer Lage sind ein Aufruf. Gebacken mit studio/quellen/14/wolken.py
export const KACHEL = { tritt: 0, rosa: 1, grau: 2, vorn: 3, haufen: 4, turm: 5 };
export function wolkenbild(T, STIL, renderer) {
  // bis die Datei da ist (oder falls sie fehlt): einfache runde Wolken
  const c = document.createElement("canvas"); c.width = 512; c.height = 384; const x = c.getContext("2d");
  for (let i = 0; i < 6; i++) for (const [a, b, r] of [[0, 0, 34], [-36, 8, 28], [38, 9, 28], [-66, 16, 18], [68, 17, 18]]) { const u = (i % 2) * 256 + 128 + a, v = (i >> 1) * 128 + 60 + b, g = x.createRadialGradient(u - 6, v - 10, 2, u, v, r); g.addColorStop(0, "rgb(255,0,230)"); g.addColorStop(.85, "rgb(130,60,140)"); g.addColorStop(1, "rgba(130,120,140,0)"); x.fillStyle = g; x.beginPath(); x.arc(u, v, r, 0, 7); x.fill(); }
  const bild = { value: new T.CanvasTexture(c) }; new T.TextureLoader().load(new URL("./modelle/wolken.webp?v=1", import.meta.url).href, (t) => { t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; renderer.initTexture(t); bild.value = t; }, undefined, () => console.warn("Wolkenbild fehlt"));
  const farben = () => ({ value: Array.from({ length: 4 }, () => new T.Color("#ffffff")) });   // je Art: 0 weiß, 1 rosa, 2 grau, 3 fern
  const U = { bild, zeit: STIL.U.sZeit, tief: farben(), mittel: farben(), licht: farben(), kante: { value: new T.Color("#ffe2a8") }, figur: { value: new T.Vector3(0, -99, 0) } };
  const stoff = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec4 ort, mass; attribute vec3 art; varying vec2 vU, vL; varying vec3 vW; varying vec4 vS; varying float vA; uniform float zeit;
      void main() { vec2 p = position.xy; vA = ort.w; float k = mass.z; vec2 q = vec2(p.x * mass.w + .5, p.y + .5); vU = vec2((mod(k, 2.) + q.x) * .5, 1. - (floor(k * .5) + 1. - q.y) / 3.); vL = p; vS = vec4(art, mass.w);
        vec3 w = ort.xyz + vec3(p * mass.xy, 0.); float s = zeit * .9 + ort.x * 1.7 + ort.y; w.x += sin(s + p.y * 5.) * .008 * mass.x; w.y += sin(s * 1.3 + p.x * 6.) * .012 * mass.y;
        vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `varying vec2 vU, vL; varying vec3 vW; varying vec4 vS; varying float vA; uniform sampler2D bild; uniform vec3 tief[4], mittel[4], licht[4], kante, figur;
      void main() { vec4 t = texture2D(bild, vU); float a = t.a * vA; if (a < .004) discard; int i = int(vS.x + .5); vec3 S = tief[i], M = mittel[i], L = licht[i];
        float h = clamp(t.r * .85 + t.b * .5 - .28 + vL.y * .75 - vL.x * vS.w * 0. - vL.x * .12, 0., 1.);
        vec3 c = mix(S, M, smoothstep(.02, .46, h)); c = mix(c, L, smoothstep(.4, .8, h)); if (i < 2) c *= 1.06; c += kante * t.g * (.35 + .65 * smoothstep(-.1, .3, vL.y)) * vS.z; c += L * vS.y * .22;
        vec2 f = (vW.xy - figur.xy) / vec2(.52, .15); c = mix(c, c * mix(S, vec3(1.), .25), figur.z * exp(-dot(f, f)) * .75);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  function karten(n, lage) {
    const p = new T.PlaneGeometry(1, 1, 8, 3), g = new T.InstancedBufferGeometry(); g.setAttribute("position", p.attributes.position); g.setIndex(p.index); g.instanceCount = 0;
    const o = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), m = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), a = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); for (const k of [o, m, a]) k.setUsage(T.DynamicDrawUsage); g.setAttribute("ort", o); g.setAttribute("mass", m); g.setAttribute("art", a);
    const netz = new T.Mesh(g, stoff); netz.frustumCulled = false; netz.castShadow = netz.receiveShadow = false; netz.renderOrder = lage; let k = 0;
    return { netz, neu() { k = 0; }, fertig() { g.instanceCount = k; o.needsUpdate = m.needsUpdate = a.needsUpdate = true; },
      // x y z Mitte der Karte, m = Meter je Einheit (die Karte ist 2,56 × 1,28 Einheiten groß)
      karte(x, y, z, kachel, m, art, { alpha = 1, sx = 1, sy = 1, dreh = 1, blitz = 0, rand = 1 } = {}) { if (k >= n) return; o.setXYZW(k, x, y, z, alpha); m_(k, 2.56 * m * sx, 1.28 * m * sy, kachel, dreh); a.setXYZ(k, art, blitz, rand); k++; } };
    function m_(i, b, h, c, d) { m.setXYZW(i, b, h, c, d); }
  }
  return { U, karten };
}

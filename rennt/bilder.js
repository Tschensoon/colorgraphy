// „Fröbelinchen rennt“ – Fotokacheln, in Blender aus Scans gebacken (Bauskripte: grafik-backen/, Scans: Poly Haven, CC0).
// laub: R Licht, G Zufall je Blatt, B Deckung (2×2 Büschel) · steine: RG Neigung, B Tiefenschatten · steinfarbe: R Foto, G Höhe, B Zufall je Stein
// grund: R Wiese, G Erde, B Rinde · bau: R Bretter, G Dachziegel, B Fels und Putz · wolken: R Licht, G Dichte
import { T, U } from "./kern.js";

const LISTE = { uBlatt: ["laub", 4, false], uSteine: ["steine", 4, true], uSteinF: ["steinfarbe", 4, true], uGrund: ["grund", 2, true], uWolken: ["wolken", 1, true], uBau: ["bau", 4, true] };
const hol = (name) => new Promise((ok, nein) => { const b = new Image(); b.onload = () => ok(b); b.onerror = nein; b.src = new URL(`./bild/${name}.jpg?v=1`, import.meta.url).href; });
// Ersatz, falls ein Bild nicht ankommt: runde Tupfen statt Blätter, glatter Stein, klarer Himmel
const ERSATZ = { uBlatt: (x, y) => { const d = Math.hypot(x % 32 - 15.5, y % 32 - 15.5); return [190, 128, d < 14 ? 255 : 0]; }, uSteine: () => [128, 128, 255], uSteinF: () => [155, 200, 128], uGrund: () => [128, 128, 128], uWolken: () => [200, 0, 0], uBau: () => [135, 140, 132] };
function ersatz(u) { const d = new Uint8Array(64 * 64 * 4); for (let i = 0; i < 4096; i++) { d.set(ERSATZ[u](i % 64, i >> 6), i * 4); d[i * 4 + 3] = 255; } return new T.DataTexture(d, 64, 64); }
let lauf = null;
export function bilderLaden() {
  // Laubkachel für Hecken und Kronenkerne: links Neigung und Licht, rechts der Zufallswert; hier zu einem Bild mit vier Kanälen vereint
  const kachel = hol("laubkachel").then((b) => {
    const N = b.height, c = document.createElement("canvas"); c.width = N * 2; c.height = N; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(b, 0, 0); const q = g.getImageData(0, 0, N * 2, N).data, d = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, k = (y * N * 2 + x) * 4; d[i] = q[k]; d[i + 1] = q[k + 1]; d[i + 2] = q[k + 2]; d[i + 3] = q[k + N * 4]; }
    const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uLaub.value = t;
  }).catch(() => {});
  return lauf ??= Promise.all([kachel, ...Object.entries(LISTE).map(async ([u, [name, an, rund]]) => {
    let t; try { t = new T.Texture(await hol(name).catch(() => hol(name))); } catch (e) { t = ersatz(u); }
    t.flipY = u === "uWolken"; t.colorSpace = T.NoColorSpace; t.wrapS = rund ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.wrapT = rund && u !== "uWolken" ? T.RepeatWrapping : T.ClampToEdgeWrapping;
    t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; U[u].value = t;
  })]);
}

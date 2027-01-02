// „Fröbelinchen rennt“ – Fotokacheln, in Blender aus Scans gebacken (Bauskripte: grafik-backen/, Scans: Poly Haven, CC0).
// laub: R Licht, G Zufall je Blatt, B Deckung (2×2 Büschel)
// weg0 … weg7: gemalte Wegbeläge je Welt, 7,2 m quer × 14,4 m längs, oben = vorn, mit Deckung (studio/quellen/06/wege.py)
// grund: R Wiese, G Erde, B Rinde · bau: R Bretter, G Dachziegel, B Fels und Putz · wolken: R Licht, G Dichte, B Lichtkante
// gipfel: Bergkette, waagerecht nahtlos, R Licht, G Deckung, B Schneekappe (gipfel.py)
// ferne: acht Wahrzeichen (4×2), R Licht, G Deckung, B Körper / Akzent / Leuchten (Quellen: studio/quellen/01)
import { T, U } from "./kern.js?v=1";
import { vorladen } from "../studio-modell.js?v=2";

const LISTE = { uBlatt: ["laub", 4, false], uGrund: ["grund", 2, true], uWolken: ["wolken", 1, true], uFerne: ["ferne", 1, false], uGipfel: ["gipfel", 1, true], uBau: ["bau", 4, true] };
// AVIF ist gut ein Drittel kleiner (gebaut mit studio/quellen/20/bilder.py), das JPG ist der Ausweg für ältere Geräte. Ausgepackt wird vorab, nicht erst beim Hochladen
const AVIF = new Set(["laub", "laubkachel", "ferne", "wolken", "bau"]);
const bild = (name, art) => new Promise((ok, nein) => { const b = new Image(); b.onload = () => (b.decode ? b.decode().catch(() => {}) : Promise.resolve()).then(() => ok(b)); b.onerror = nein; b.src = new URL(`./bild/${name}.${art}?v=2`, import.meta.url).href; });
const hol = (name) => AVIF.has(name) ? bild(name, "avif").catch(() => bild(name, "jpg")) : bild(name, "jpg");
// Ersatz, falls ein Bild nicht ankommt: runde Tupfen statt Blätter, glatter Stein, klarer Himmel
const ERSATZ = { uBlatt: (x, y) => { const d = Math.hypot(x % 32 - 15.5, y % 32 - 15.5); return [190, 128, d < 14 ? 255 : 0]; }, uGrund: () => [128, 128, 128], uWolken: () => [200, 0, 0], uFerne: () => [0, 0, 0], uGipfel: () => [150, 0, 0], uBau: () => [135, 140, 132] };
function ersatz(u) { const d = new Uint8Array(64 * 64 * 4); for (let i = 0; i < 4096; i++) { d.set(ERSATZ[u](i % 64, i >> 6), i * 4); d[i * 4 + 3] = 255; } return new T.DataTexture(d, 64, 64); }
let lauf = null;
export function bilderLaden() {
  // Laubkachel für Hecken und Kronenkerne: links Neigung und Licht, rechts der Zufallswert; hier zu einem Bild mit vier Kanälen vereint
  const kachel = hol("laubkachel").then((b) => {
    const N = b.height, c = document.createElement("canvas"); c.width = N * 2; c.height = N; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(b, 0, 0); const q = g.getImageData(0, 0, N * 2, N).data, d = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, k = (y * N * 2 + x) * 4; d[i] = q[k]; d[i + 1] = q[k + 1]; d[i + 2] = q[k + 2]; d[i + 3] = q[k + N * 4]; }
    const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uLaub.value = t;
  }).catch(() => {});
  return lauf ??= Promise.all([vorladen("welt0"), kachel, wegLaden(0), vorladen("wegrand"), ...Object.entries(LISTE).map(async ([u, [name, an, rund]]) => {
    let t; try { t = new T.Texture(await hol(name).catch(() => hol(name))); } catch (e) { t = ersatz(u); }
    t.flipY = u === "uWolken"; t.colorSpace = T.NoColorSpace; t.wrapS = rund ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.wrapT = rund && u !== "uWolken" ? T.RepeatWrapping : T.ClampToEdgeWrapping;
    t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; U[u].value = t;
  })]);
}

// ---------- Wegbeläge ----------
// Vor dem Start kommt nur Welt 0. wegBild(zone) gibt die Textur zurück oder null, solange sie noch lädt; ausgepackt und auf der Grafikkarte liegen höchstens vier.
const wege = {}; let uhr = 0;
const paket = {}, holWeg = (i) => paket[i] ||= fetch(new URL(`./bild/weg${i}.webp?v=1`, import.meta.url)).then((a) => { if (!a.ok) throw new Error(a.status); return a.blob(); }).catch((e) => { delete paket[i]; throw e; });
export function wegLaden(i) {
  const w = wege[i] ||= { t: null, zeit: 0, lauf: null }; if (w.t || w.lauf) return w.lauf || Promise.resolve();
  return w.lauf = holWeg(i).then((b) => createImageBitmap(b, { premultiplyAlpha: "premultiply", colorSpaceConversion: "none" })).then((b) => {
    const t = new T.Texture(b); t.flipY = false; t.colorSpace = T.NoColorSpace; t.wrapS = T.ClampToEdgeWrapping; t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; w.t = t; w.zeit = ++uhr;
  }).catch((e) => { console.warn("Wegbelag", i, e && e.message); w.sperre = Date.now() + 4000; }).finally(() => { w.lauf = null; });
}
export function wegBild(i) { const w = wege[i]; if (w && w.t) { w.zeit = ++uhr; return w.t; } if (!w || (!w.lauf && !(w.sperre > Date.now()))) wegLaden(i); return null; }
export function wegRaeumen(...bleibt) { const da = Object.keys(wege).filter((i) => wege[i].t); if (da.length <= 4) return; const alt = da.filter((i) => i !== "0" && !bleibt.includes(+i)).sort((a, b) => wege[a].zeit - wege[b].zeit)[0]; if (alt) { const t = wege[alt].t; wege[alt].t = null; t.dispose(); t.image.close?.(); } }
export function wegVorrat() { let i = 1; const n = () => { if (i < 8) holWeg(i++).catch(() => {}).then(() => setTimeout(n, 300)); }; setTimeout(n, 2500); }   // die übrigen nebenbei holen, noch gepackt

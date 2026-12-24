// Fellrauschen für alle Figuren, einmal gerechnet
import { T } from "./kern.js";
const { min, hypot } = Math; let FELL = null;
export const fell = () => FELL ||= { value: fellTextur() };
function fellTextur() {                                        // R: Abstand zur Fleckengrenze, G: Faserrauschen
    const n = 64, z = 8, saat = new Float32Array(z * z * z * 3), d = new Uint8Array(n * n * n * 2);
    let s = 7, o = 0; const zu = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < saat.length; i++) saat[i] = .14 + .72 * zu();
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i / n * z, y = j / n * z, w = k / n * z, X = x | 0, Y = y | 0, W = w | 0; let a = 9, b = 9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
      for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) {
        const q = (((X + f) & 7) + z * (((Y + e) & 7) + z * ((W + c) & 7))) * 3, px = X + f + saat[q] - x, py = Y + e + saat[q + 1] - y, pz = W + c + saat[q + 2] - w, l = px * px + py * py + pz * pz;
        if (l < a) { b = a; bx = ax; by = ay; bz = az; a = l; ax = px; ay = py; az = pz; } else if (l < b) { b = l; bx = px; by = py; bz = pz; }
      }
      d[o++] = min(255, (b - a) / (2 * hypot(ax - bx, ay - by, az - bz) + 1e-6) * 510); d[o++] = zu() * 255;
    }
    const t = new T.Data3DTexture(d, n, n, n); t.format = T.RGFormat; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
  }

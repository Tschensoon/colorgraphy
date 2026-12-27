// „Fröbelinchen rennt“ – beim Laden gemalte Kacheln für die Landschaft: Pflastersteine, Laub, Wolken. Alle wiederholen sich nahtlos.
import { T } from "./kern.js?v=1";

// weiches, nahtloses Rauschen aus wenigen Stützwerten
function rausch(zf, F) { const g = Array.from({ length: F * F }, zf), w = (t) => t * t * (3 - 2 * t); return (u, v) => { u = (u % 1 + 1) % 1 * F; v = (v % 1 + 1) % 1 * F; const x = Math.floor(u) % F, y = Math.floor(v) % F, a = w(u - Math.floor(u)), b = w(v - Math.floor(v)), X = (x + 1) % F, Y = (y + 1) % F; return (g[y * F + x] * (1 - a) + g[y * F + X] * a) * (1 - b) + (g[Y * F + x] * (1 - a) + g[Y * F + X] * a) * b - .5; }; }
const zahl = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function kachel(d, N) {
  const t = new T.DataTexture(d, N, N, T.RGBAFormat);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// Steigung aus einem Höhenfeld: RG = Neigung, dazu zwei freie Kanäle
function mitNeigung(h, N, kraft, b, a) {
  const d = new Uint8Array(N * N * 4), M = N - 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = (h[y * N + ((x - 1) & M)] - h[y * N + ((x + 1) & M)]) * kraft, dy = (h[((y - 1) & M) * N + x] - h[((y + 1) & M) * N + x]) * kraft, l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    d[i * 4] = 127.5 + dx * l * 127.5; d[i * 4 + 1] = 127.5 + dy * l * 127.5; d[i * 4 + 2] = b[i] * 255; d[i * 4 + 3] = a[i] * 255;
  }
  return d;
}

// Pflaster: gerundete Natursteine. B = Höhe (0 in der Fuge), A = Zufallswert je Stein
export function steine() {
  const N = 512, G = 8, zf = zahl(777), px = [], py = [], id = [], h = new Float32Array(N * N), a = new Float32Array(N * N), r1 = rausch(zf, 24), r2 = rausch(zf, 61), r3 = rausch(zf, 128);
  for (let i = 0; i < G * G; i++) { px[i] = (i % G) + .5 + (zf() - .5) * .74 + ((i / G | 0) % 2 ? .25 : -.25); py[i] = (i / G | 0) + .5 + (zf() - .5) * .66; id[i] = zf(); }
  const w = (v, p) => Math.sin(v * Math.PI * 2 / G + p);
  // Form der Steine in halber Auflösung (spart Ladezeit), danach weich verdoppelt und mit feinem Korn versehen
  const K = N / 2, hk = new Float32Array(K * K), ak = new Float32Array(K * K);
  for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) {
    let u = x / K * G, v = y / K * G; const u0 = u, v0 = v;
    u += .05 * w(v0 * 5, 1) + .035 * w(v0 * 11 + u0 * 3, 2); v += .05 * w(u0 * 5, 3) + .035 * w(u0 * 12 - v0 * 4, 5);
    let e = 9, z = 9, k = 0; const cx = Math.floor(u), cy = Math.floor(v);
    for (let j = -1; j <= 1; j++) for (let i = -2; i <= 2; i++) {
      const gx = cx + i, gy = cy + j, q = ((gy % G + G) % G) * G + (gx % G + G) % G, dx = px[q] + gx - (q % G) - u, dy = (py[q] + gy - (q / G | 0) - v) * 1.12, d = Math.sqrt(dx * dx + dy * dy);
      if (d < e) { z = e; e = d; k = q; } else if (d < z) z = d;
    }
    let r = Math.min(1, Math.max(0, (z - e - .05) / .44)); r = Math.sqrt(1 - (1 - r) * (1 - r));
    const i = y * K + x; hk[i] = r + r * (.30 * r1(x / K, y / K) + .14 * r2(x / K, y / K)); ak[i] = id[k];
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, p = (y >> 1) * K, q = (((y + 1) >> 1) & (K - 1)) * K, l = x >> 1, m = ((x + 1) >> 1) & (K - 1), v = (hk[p + l] + hk[p + m] + hk[q + l] + hk[q + m]) / 4;
    h[i] = v + v * .05 * r3(x / N, y / N); a[i] = ak[p + l];
  }
  return kachel(mitNeigung(h, N, 5, h.map((v) => Math.min(1, Math.max(0, v * .92))), a), N);
}

// Laub: viele kleine, gewölbte Blätter übereinander. B = Licht (0 tief im Busch), A = Zufallswert je Blatt
export function laub() {
  const N = 256, M = N - 1, zf = zahl(4711), h = new Float32Array(N * N), b = new Float32Array(N * N), a = new Float32Array(N * N);
  const L = 520;
  for (let n = 0; n < L; n++) {
    const x0 = zf() * N, y0 = zf() * N, w = zf() * 6.283, l = 13 + 9 * zf(), br = l * (.42 + .12 * zf()), c = Math.cos(w), s = Math.sin(w), stufe = n / L, id = zf(), R = Math.ceil(l);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const p = (x * c + y * s) / l, q = (-x * s + y * c) / br, e = Math.abs(q) - (1 - p * p) * (1 - .25 * p); if (Math.abs(p) >= 1 || e > 0) continue;
      const i = ((Math.floor(y0) + y) & M) * N + ((Math.floor(x0) + x) & M), rand = Math.min(1, -e * 2.2), rippe = Math.abs(q) < .09 ? .82 : 1;
      h[i] = stufe * 5 + (1 - q * q * .8) * 1.5 + p * 1.1; b[i] = (.25 + .75 * stufe) * (.62 + .38 * rand) * rippe; a[i] = id;
    }
  }
  return kachel(mitNeigung(h, N, .55, b, a), N);
}

// Haufenwolken: Helligkeit im Farbwert, Dichte im Alphakanal. Eine Kachel deckt 90 Grad des Himmels ab
export function wolken() {
  const B = 1536, H = 384, c = document.createElement("canvas"), g = c.getContext("2d"), zf = zahl(90210); c.width = B; c.height = H;
  const ballen = (hell) => { const k = document.createElement("canvas"); k.width = k.height = 128; const x = k.getContext("2d"), v = x.createRadialGradient(80, 42, 4, 64, 64, 63), t = (f) => Math.round(hell * f);
    for (const [p, f, al] of [[0, 1, 1], [.35, .985, .95], [.6, .95, .72], [.82, .91, .28], [1, .88, 0]]) v.addColorStop(p, `rgba(${t(f)},${t(f)},${t(f)},${al})`); x.fillStyle = v; x.fillRect(0, 0, 128, 128); return k; };
  const stufen = [168, 190, 212, 234, 254].map(ballen);
  const tupf = (s, x, y, r, al) => { g.globalAlpha = al; for (const o of [-B, 0, B]) if (x + o + r > 0 && x + o - r < B) g.drawImage(stufen[s], x + o - r, y - r, r * 2, r * 2); };
  const wolke = (x, fuss, b, h) => {
    const n = Math.round(46 + b * .22), P = [];
    for (let i = 0; i < n; i++) { const u = zf() * 2 - 1, kuppe = (1 - Math.abs(u) ** 2.2) * (.55 + .45 * Math.sin(u * 5 + x) ** 2), v = zf(), r = (.16 + .2 * zf()) * h * (1.15 - .55 * v) * (1 - .45 * Math.abs(u)); P.push([x + u * b * .5, fuss - r * .55 - v * kuppe * (h - r), r, v * kuppe]); }
    P.sort((p, q) => q[3] - p[3] + (q[2] - p[2]) * .002);
    for (const [px, py, r, v] of P) tupf(Math.min(4, Math.max(0, Math.round(v * 3.4 + 1 + .5 * zf()))), px, py, r, .92);
    for (let i = 0; i < n * .8; i++) { const [px, py, r, v] = P[Math.floor(zf() * n)]; tupf(Math.min(4, 2 + Math.round(v * 3)), px + (zf() * .9 - .1) * r, py - (zf() * .9 - .1) * r, r * (.3 + .3 * zf()), .42); }
  };
  for (const [x, f, b, h] of [[150, 350, 330, 150], [470, 365, 460, 250], [800, 345, 240, 105], [1060, 362, 430, 205], [1370, 352, 300, 160], [660, 190, 170, 52], [1230, 130, 210, 60], [300, 120, 150, 40]]) wolke(x, f, b, h);
  const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.wrapT = T.ClampToEdgeWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 1; return t;
}

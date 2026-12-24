// Ein Daumen für alles: Auflegen und Ziehen läuft, kurzes Tippen handelt. Der Anker sitzt, wo der Daumen aufsetzt.
export const DAUMEN = { tot: 10, voll: 44, mit: 48, tippWeg: 10, tippZeit: .5 };   // Punkte und Sekunden
export class Eingabe {
  constructor(flaeche, { tipp, an = () => true } = {}) {
    this.x = 0; this.z = 0; this.kraft = 0; this.finger = null; this.tipp = tipp; this.an = an; this.tasten = new Set(); this.anker = { x: 0, y: 0 }; this.ort = { x: 0, y: 0 }; this.zieht = false;
    flaeche.style.touchAction = "none";
    flaeche.addEventListener("pointerdown", (e) => { if (e.button > 0 || !this.an()) return; e.preventDefault(); this.runter(e); try { flaeche.setPointerCapture(e.pointerId); } catch { /* Zeiger schon weg */ } });
    flaeche.addEventListener("pointermove", (e) => this.bewege(e));
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) flaeche.addEventListener(n, (e) => this.hoch(e, n === "pointerup"));
    flaeche.addEventListener("contextmenu", (e) => e.preventDefault());
    for (const n of ["touchstart", "touchmove"]) flaeche.addEventListener(n, (e) => e.preventDefault(), { passive: false });
    for (const n of ["gesturestart", "dblclick"]) document.addEventListener(n, (e) => e.preventDefault());
    addEventListener("keydown", (e) => { if (!e.target.closest?.("input,textarea,select")) this.tasten.add(e.code); }); addEventListener("keyup", (e) => this.tasten.delete(e.code)); addEventListener("blur", () => this.los());
  }
  runter(e) {
    if (this.finger !== null) { this.zweiter = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; return; }   // zweiter Finger darf beim Laufen tippen
    this.finger = e.pointerId; this.anker.x = this.ort.x = e.clientX; this.anker.y = this.ort.y = e.clientY; this.start = { x: e.clientX, y: e.clientY, t: e.timeStamp }; this.zieht = false; this.kraft = 0; this.neu = true; this.dx = this.dy = 0; this.tz = e.timeStamp;
  }
  bewege(e) {
    if (e.pointerId !== this.finger) return; this.ort.x = e.clientX; this.ort.y = e.clientY;
    let dx = e.clientX - this.anker.x, dy = e.clientY - this.anker.y, l = Math.hypot(dx, dy); const D = DAUMEN;
    if (!this.zieht && l < D.tot) return; this.zieht = true;
    if (l > D.mit) { const f = (l - D.mit) / l; this.anker.x += dx * f; this.anker.y += dy * f; dx *= 1 - f; dy *= 1 - f; l = D.mit; }   // Anker zieht nach: Umkehren wirkt sofort
    const k = Math.min(1, Math.max(0, (l - D.tot) / (D.voll - D.tot))); this.kraft = k > 0 ? .35 + .65 * Math.min(1, k * 1.25) : 0; if (k <= 0) { this.tz = e.timeStamp; return; } const nx = dx / l, ny = dy / l, g = l >= 40 || this.neu || nx * this.dx + ny * this.dy < 0 ? 1 : 1 - Math.exp(-Math.max(.001, (e.timeStamp - this.tz) / 1000) / (.08 * (1 - l / 40) + .001)); this.neu = false; this.tz = e.timeStamp;   // nah am Anker zittert die Richtung: dort glätten, Umkehren gilt sofort
    const gx = this.dx + (nx - this.dx) * g, gy = this.dy + (ny - this.dy) * g, gl = Math.hypot(gx, gy) || 1; this.dx = gx / gl; this.dy = gy / gl;
  }
  hoch(e, gut) {
    if (this.zweiter?.id === e.pointerId) { const z = this.zweiter; this.zweiter = null; if (gut && (e.timeStamp - z.t) / 1000 < DAUMEN.tippZeit && Math.hypot(e.clientX - z.x, e.clientY - z.y) < DAUMEN.tippWeg) this.tipp?.(z.x, z.y); return; }
    if (e.pointerId !== this.finger) return; const s = this.start; this.finger = null; const war = this.zieht; this.zieht = false; this.kraft = 0;
    if (gut && (e.timeStamp - s.t) / 1000 < DAUMEN.tippZeit && Math.hypot(e.clientX - s.x, e.clientY - s.y) < DAUMEN.tippWeg && !war) this.tipp?.(s.x, s.y);
  }
  los() { this.finger = null; this.zweiter = null; this.zieht = false; this.kraft = 0; this.tasten.clear(); }
  // Richtung in der Welt; dreh = Schwenk der Kamera (0 = Blick nach Norden)
  richtung(dreh, aus) {
    let x = 0, y = 0; const t = this.tasten; if (this.zieht && this.kraft) { x = this.dx * this.kraft; y = this.dy * this.kraft; }
    else { x = (t.has("KeyD") || t.has("ArrowRight") ? 1 : 0) - (t.has("KeyA") || t.has("ArrowLeft") ? 1 : 0); y = (t.has("KeyS") || t.has("ArrowDown") ? 1 : 0) - (t.has("KeyW") || t.has("ArrowUp") ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } }
    if (!this.an()) x = y = 0; const c = Math.cos(dreh), s = Math.sin(dreh); aus.x = x * c + y * s; aus.z = -x * s + y * c; return aus;
  }
}

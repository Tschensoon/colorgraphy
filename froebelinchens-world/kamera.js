// Die Kamera führt sich selbst: südlich hinter der Figur, Blick nach Norden, träger Schwenk zur Laufrichtung, im Kampf beide im Bild.
import { T, klemme } from "./kern.js";
import { hoehe, boden } from "./karte.js";
export const EIN = { abstand: 9, hoch: 6, voraus: 5.5, ziel: 1.2, fov: 56, schwenk: .42 };
const { sin, cos, exp, max, min, abs } = Math;
export class Kamera {
  constructor(k) { this.k = k; this.p = new T.Vector3(); this.dreh = 0; this.vx = 0; this.vz = 0; this.weite = 1; this.heb = 0; this.blick = new T.Vector3(); this.szene = null; this.ruck = 0; this.uhr = 0; this.mischung = 0; this.vonP = new T.Vector3(); this.vonB = new T.Vector3(); }
  setze(x, z) { this.p.set(x, boden(x, z), z); this.vx = this.vz = 0; this.dreh = 0; this.mischung = 0; this.szene = null; }
  // Szene oder Gespräch: feste Stellung, weich angefahren. ort/blick = {x,y,z}
  schau(ort, blick, zeit = .7) { if (!this.szene && this.mischung <= .001) { this.vonP.copy(this.k.position); this.vonB.copy(this.blick); } else { this.vonP.copy(this.k.position); this.vonB.copy(this.blick); this.mischung = 0; } this.szene = { ort: { ...ort }, blick: { ...blick }, zeit }; }
  frei() { this.szene = null; }
  update(dt, held, ziel, imKampf, tempo) {
    this.uhr += dt; const E = EIN, kl = (r) => 1 - exp(-dt * r);
    const vx = tempo.x, vz = tempo.z; this.vx += (vx - this.vx) * kl(2.2); this.vz += (vz - this.vz) * kl(2.2);
    // seitliches Laufen schwenkt sanft mit, Laufen nach Süden zieht den Blick zurück
    let soll = klemme(-this.vx * .055, -E.schwenk, E.schwenk) * (imKampf ? .4 : 1);
    let mx = held.x, mz = held.z, w = 1, hb = 0; const R = held.rutscht; if (R) soll = klemme(Math.atan2(sin(held.w), cos(held.w)), -1, 1);   // auf der Rutsche hinter der Figur her, oben auf ihrer Höhe
    if (ziel) { const dx = ziel.x - held.x, dz = ziel.z - held.z, d = Math.hypot(dx, dz); if (d < 16) {
      // Hochformat ist schmal: Steht der Gegner seitlich, dreht sie sich, bis er eher über oder unter der Figur zu sehen ist, und geht so weit zurück, dass beide ins Bild passen
      let a = Math.atan2(-dx, -dz); if (abs(a) > Math.PI / 2) a = Math.sign(a) * (Math.PI - abs(a)); soll += klemme(a, -.85, .85) * klemme((d - 2.5) / 3, 0, 1);
      const quer = abs(dx * cos(this.dreh) - dz * sin(this.dreh)), v = .32 + .16 * klemme(quer / 6, 0, 1); mx += dx * v; mz += dz * v;
      if (dx * sin(this.dreh) + dz * cos(this.dreh) < 0) hb = klemme(1.3 - quer / 3, 0, 1) * klemme((9 - d) / 4, 0, 1);   // von der Figur verdeckt: von weiter oben darüber schauen
      // Ein großer Gegner zwischen Kamera und Figur verdeckt sie: ein Stück zur Seite schwenken
      if (ziel.boss && d < 6 && dx * sin(this.dreh) + dz * cos(this.dreh) > 0) { const l = dx * cos(this.dreh) - dz * sin(this.dreh); if (!this.seite || abs(l) > .8) this.seite = l < 0 ? -1 : 1; soll -= this.seite * .8 * klemme(1.7 - quer / 2.2, 0, 1); }
      w = max(1 + klemme((d - 4) / 22, 0, .35) + (ziel.boss ? .3 : .06), min(1.7, (quer * (1 - v) + (ziel.boss ? 1.9 : .9)) / (Math.tan(E.fov * Math.PI / 360) * this.k.aspect * 10.2)));
    } }
    this.dreh += (soll - this.dreh) * kl(1.5);
    this.weite += (w - this.weite) * kl(1.8); this.heb += (hb - this.heb) * kl(1.8); const y = R ? R.y : boden(held.x, held.z);
    this.p.x += (mx - this.p.x) * kl(9); this.p.z += (mz - this.p.z) * kl(9); this.p.y += (y - this.p.y) * kl(R ? 9 : 5);
    const a = E.abstand * this.weite, h = E.hoch * this.weite * (1 + .38 * this.heb), s = sin(this.dreh), c = cos(this.dreh), vor = E.voraus + klemme(-this.vz * .22, -1.8, 1.2);
    let px = this.p.x + s * a, pz = this.p.z + c * a, py = this.p.y + h; py = max(py, hoehe(px, pz) + 1.7, hoehe(px - s * a * .4, pz - c * a * .4) + 2.1);
    let bx = this.p.x - s * vor + this.vx * .1, bz = this.p.z - c * vor, by = this.p.y + E.ziel + (this.hang = (this.hang || 0) + ((R ? -1.2 : klemme(boden(this.p.x - s * 9, this.p.z - c * 9) - this.p.y, -3, 6) * .42) - (this.hang || 0)) * kl(2.5));   // am Hang schaut sie mit hinauf
    this.blickN ||= new T.Vector3(); const B = this.blickN.set(bx, by, bz), K = this.k;
    if (this.szene) { const S = this.szene; this.mischung = min(1, this.mischung + dt / S.zeit); const t = this.mischung * this.mischung * (3 - 2 * this.mischung); K.position.set(S.ort.x, S.ort.y, S.ort.z).sub(this.vonP).multiplyScalar(t).add(this.vonP); this.blick.set(S.blick.x, S.blick.y, S.blick.z).sub(this.vonB).multiplyScalar(t).add(this.vonB); this.zurueck = 1; }
    else { this.mischung = 0; if (this.zurueck > 0) { this.zurueck = max(0, this.zurueck - dt / .7); const t = kl(7); K.position.x += (px - K.position.x) * t; K.position.y += (py - K.position.y) * t; K.position.z += (pz - K.position.z) * t; this.blick.lerp(B, t); if (!this.zurueck) this.rest = { x: K.position.x - px, y: K.position.y - py, z: K.position.z - pz, b: this.blick.clone().sub(B) }; }
      else { K.position.set(px, py, pz); this.blick.copy(B); if (this.rest) { const r = this.rest, f = exp(-dt * 6); r.x *= f; r.y *= f; r.z *= f; r.b.multiplyScalar(f); K.position.x += r.x; K.position.y += r.y; K.position.z += r.z; this.blick.add(r.b); if (abs(r.x) + abs(r.y) + abs(r.z) + r.b.length() < .01) this.rest = null; } } }
    if (this.ruck > .01) { const r = this.ruck * this.ruck * .22; K.position.x += sin(this.uhr * 71) * r; K.position.y += sin(this.uhr * 57 + 1) * r * .8; this.ruck *= exp(-dt * 7); }
    K.lookAt(this.blick); K.updateMatrixWorld();
  }
}

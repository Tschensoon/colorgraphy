// Farbenwind – Ablauf: Physik, Regeln, Aufstellung der Dinge, Farbwelle, Fingerdeutung.
// Ohne DOM und Renderer, damit sich ganze Runden auch in Node simulieren lassen.
import { T, TAL, mitte, hoehe, bus, klemme, LANDSCHAFTEN } from "./kern.js?v=1";

export const W = {
  tempo0: 16, tempo1: 28, tempoZeit: 180,       // Zieltempo, erreicht nach 180 s
  unten: .72, oben: 1.55,                       // Grenzen relativ zum Zieltempo
  gLeicht: 11, gSchwer: 27, zug: .38,           // Hangabtrieb, Rückzug zum Zieltempo je Sekunde
  gLuft: 8, sinken: 3.8, zunahme: 2.6, gSturz: 36, sturz: 24, // Segeln und Stürzen bei 20 m/s, wächst mit dem Tempo
  sprung: 4, hopser: 1.2,                     // Zusatz beim Loslassen, beim freien Abheben
  winkelGut: .42, luftMin: .4,                  // saubere Landung: Winkel in rad, kürzere Hüpfer zählen nicht
  rand: 14.2,
  zehrSanft: 3.5, zehr0: 6.4, zehrPlus: .11, zehrMax: 30, // Farbkraft je Sekunde: Schonzeit, danach Sockel + Zunahme je Spielsekunde
  tropfen: 5, landung: 12, ring: 10, fels: 35, nebel: 25,
  sog: 8, regenbogen: 7, bonusAb: 9, bonusPause: 13,     // Boni in Sekunden: Magnet, Regenbogen, erster Bonus, Mindestabstand
  rausch: 6, rauschPause: 10, komboZeit: 3, schutz: 1.2, rest: 4, rettung: 16,
};
const VORRAT = { tropfen: 80, fels: 36, ring: 4, graunebel: 4, bonus: 3 };
export const BONI = ["Magnet", "Schutzblase", "Regenbogen"];

export function neuerZustand() {
  const dinge = [];
  for (const art in VORRAT) for (let i = 0; i < VORRAT[art]; i++)
    dinge.push({ art, x: 0, y: -999, z: 0, r: 1, an: false, saat: (i * .618) % 1, farbe: i % 3, u: 0, kette: -1, nah: false });
  return {
    zustand: "menue", zeit: 0, pos: new T.Vector3(), vel: new T.Vector3(), tempo: 0, amBoden: true, luftZeit: 0, halten: false,
    lenkung: 0, drehung: 0, schutz: 0, kraft: 100, kombo: 1, rausch: 0, punkte: 0, strecke: 0, tropfen: 0, landschaft: 0, rest: W.rest, sog: 0, blase: false,
    maxKombo: 1, luft: 0, dinge,
  };
}

const VORLAUF = 4.5, QUER = 17;                 // höchster Abstand des Ziels in m und höchstes Tempo zur Seite in m/s
const E = .7;
// Steigung in Fahrtrichtung (bergab negativ) auf dem Weg mit festem Abstand u zur Talmitte
const hoeheU = (u, z) => hoehe(mitte(z) + u, z);
export const steigung = (u, z) => (hoeheU(u, z - E) - hoeheU(u, z + E)) / (2 * E);

// Ein Physikschritt längs des Tals. o = { u, z, y, v, vy, boden, los }. Rückgabe: 0 nichts, 1 Absprung, 2 Landung (o.winkel)
export function hangSchritt(o, dt, schwer, vz) {
  const st = steigung(o.u, o.z), f = vz / 20, g = W.gLuft * f * f;                // Sprünge behalten bei jedem Tempo ihre Form
  if (o.boden) {
    o.v += (-st * (schwer && st < 0 ? W.gSchwer : W.gLeicht) - (o.v - vz) * W.zug) * dt;
    o.v = klemme(o.v, vz * W.unten, vz * W.oben);
    const z = o.z - o.v * dt, b = hoeheU(o.u, z), frei = o.vy - g * dt;
    // Absprung an der Kuppe
    const aktiv = !schwer && o.los > 0 && (o.tipp || st > -.1);
    o.z = z;
    if (aktiv || (!schwer && o.y + frei * dt > b + 1.5 * dt * dt)) {
      o.vy = Math.max(frei, st * o.v) + (aktiv ? W.sprung : W.hopser) * f; o.luft = 0;
      o.y = Math.max(b, o.y + o.vy * dt); o.boden = false; o.los = 0; o.tipp = false; return 1;
    }
    o.vy = klemme((b - o.y) / dt, -30, 30); o.y = b; return 0;
  }
  o.luft += dt;
  if (schwer) { o.vy = Math.max(-W.sturz * f, o.vy - W.gSturz * f * f * dt); o.v += 2 * dt; }
  else {                                                                       // Das Segel trägt anfangs gut, nach gut einer Sekunde weniger
    const sink = -(W.sinken + W.zunahme * Math.max(0, o.luft * f - 1.3)) * f;
    o.vy -= g * dt; if (o.vy < sink) o.vy += (sink - o.vy) * Math.min(1, 7 * dt);
  }
  o.v += (vz - o.v) * .12 * dt; o.v = klemme(o.v, vz * W.unten, vz * W.oben);
  o.z -= o.v * dt; o.y += o.vy * dt;
  const b = hoeheU(o.u, o.z);
  if (o.y > b) return 0;
  const s2 = steigung(o.u, o.z);
  o.winkel = Math.atan(s2) - Math.atan(o.vy / o.v); o.y = b; o.vy = s2 * o.v; o.boden = true; return 2;
}

// ---------- Lenkdaumen ----------
// Ein Finger, überall auf dem Bild: Die Figur geht so weit zur Seite, wie der Finger zieht, und bleibt dort. Beim Loslassen gleitet
// sie ein Stück nach. Mehr gibt es nicht zu bedienen. Zeiten in Sekunden, Wege in Pixeln.
export class Daumen {
  constructor() { this.unten = false; this.x = this.zug = this.tempo = this.zeit = 0; }
  runter(x, t) { this.unten = true; this.x = x; this.zeit = t; this.tempo = 0; }
  bewege(x, t) {
    if (!this.unten) return;
    const d = x - this.x, dt = Math.max(.004, t - this.zeit); this.zug += d; this.x = x; this.zeit = t;
    this.tempo += (klemme(d / dt, -1400, 1400) - this.tempo) * Math.min(1, dt * 25);
  }
  hoch(t) { if (this.unten && t - this.zeit < .06) this.zug += this.tempo * .07; this.unten = false; this.tempo = 0; }   // Nachgleiten
  weg() { this.unten = false; this.zug = this.tempo = 0; }
  nimm() { const z = this.zug; this.zug = 0; return z; }
}

export class Ablauf {
  constructor(maske, zufall = Math.random) {
    this.maske = maske; this.zufall = zufall; this.sp = neuerZustand();
    this.o = { u: 0, z: 0, y: hoeheU(0, 0), v: 6, vy: 0, boden: true, los: 0, winkel: 0, luft: 0 };
    this.p = { u: 0, z: 0, y: 0, v: 0, vy: 0, boden: true, los: 0, winkel: 0, luft: 0 };  // Probeflug für Tropfenbögen
    this.vu = 0; this.ziel = 0; this.zv = 0; this.anstoss = 0;
    this.ketten = Array.from({ length: 24 }, () => ({ n: 0, hat: 0 })); this.ketteNr = 0;
    this.vorrat = {}; for (const a in VORRAT) this.vorrat[a] = this.sp.dinge.filter((d) => d.art === a);
    this.zahl = { fels: 0, landung: 0, gut: 0, absprung: 0, ring: 0, kette: 0, beinahe: 0, rausch: 0, bonus: 0 };
    this.zurueck(); this.uebertragen();
  }
  zurueck() {
    const s = this.sp;
    s.zeit = s.punkte = s.strecke = s.tropfen = s.rausch = s.luft = s.sog = s.luftZeit = s.schutz = s.drehung = 0;
    s.kombo = s.maxKombo = 1; s.rest = W.rest; s.blase = false; this.bonusUhr = W.bonusAb; this.bonusAlt = -1;
    for (const d of s.dinge) { d.an = false; d.y = -999; }
    for (const k in this.zahl) this.zahl[k] = 0;
    this.komboUhr = 0; this.rauschSperre = 0; this.imNebel = false; this.trick = 0;
    this.weg = 0; this.kuppe = this.o.z - 12; this.malZ = this.o.z; this.seg = 0;
  }
  // Zurück an den Taleingang, Welt wieder farblos
  eingang() {
    const o = this.o; o.u = o.z = o.vy = o.los = this.vu = this.zv = this.ziel = 0; o.y = hoeheU(0, 0); o.v = 11; o.boden = true;
    o.tipp = false; this.maske.leeren(0); this.uebertragen();
  }
  start() {
    const s = this.sp;
    this.zurueck();
    s.kraft = 65; s.landschaft = 0; s.zustand = "spiel"; this.ziel = this.o.u; this.o.v = Math.max(this.o.v, 11); this.o.los = 0;
    bus.sende("start");
  }
  menue() { this.zurueck(); this.sp.zustand = "menue"; this.sp.kraft = 100; this.sp.landschaft = 0; }
  vziel() {
    const s = this.sp;
    if (s.zustand === "menue") return 6.5;
    return (W.tempo0 + (W.tempo1 - W.tempo0) * Math.min(1, s.zeit / W.tempoZeit)) * (s.rausch > 0 ? 1.1 : 1);
  }

  // zug = Verschiebung des Ziels in Metern
  schritt(dt, zug) {
    const s = this.sp;
    if (s.zustand === "pause") return;
    const n = Math.max(1, Math.ceil(dt / .0168)), h = dt / n;
    for (let i = 0; i < n; i++) this.teil(h, zug / n);
    this.uebertragen();
  }
  teil(dt, zug) {
    const s = this.sp, o = this.o, laeuft = s.zustand === "spiel" || s.zustand === "verblasst";
    if (!laeuft) zug = 0;
    // Lenken: Ziel verschieben, am Rand weich zurückführen
    const vorher = this.ziel; this.ziel += zug;
    const r = Math.abs(this.ziel) - W.rand;
    if (r > 0) this.ziel -= Math.sign(this.ziel) * Math.min(r, (r * 9 + 1) * dt);
    this.ziel = klemme(klemme(this.ziel, o.u - VORLAUF, o.u + VORLAUF), -TAL + .8, TAL - .8);
    if (s.zustand === "menue") this.ziel += (Math.sin(o.z * .02) * 3 - this.ziel) * dt;
    // Die Feder kennt auch das Tempo des Fingers (zv). So läuft die Figur beim Ziehen mit, statt hinterherzuhängen.
    this.zv += (klemme((this.ziel - vorher) / dt, -30, 30) - this.zv) * Math.min(1, dt * 30);
    const w = o.boden ? 14 : 11.5;
    this.vu += ((this.ziel - o.u) * w * w + (this.zv * .85 - this.vu) * 2 * w) * dt; this.vu = klemme(this.vu, -QUER, QUER);
    o.u += this.vu * dt;
    s.lenkung += (klemme(this.vu / 17, -1, 1) - s.lenkung) * Math.min(1, dt * 14);
    // Schwung bergab und Abheben kommen von selbst: 3 m vor der Kuppe, genau dort, wo auch die Tropfenbögen beginnen.
    if (laeuft && o.boden && s.luftZeit === 0 && steigung(o.u, o.z) > 0 && steigung(o.u, o.z - 3) <= .02) { o.los = .1; o.tipp = true; }
    if (o.los > 0 && (o.los -= dt) <= 0) o.tipp = false;
    s.halten = laeuft && o.boden && steigung(o.u, o.z) < -.06 && !o.tipp;
    if (s.zustand === "ende") o.v *= 1 - Math.min(1, dt * .9);
    const f = s.zustand === "ende" ? this.ausrollen(dt) : hangSchritt(o, dt, s.halten, this.vziel());
    if (f === 1) { s.luftZeit = 0; this.zahl.absprung++; this.gemeldet = false; }
    if (!o.boden) {
      s.luftZeit += dt; if (laeuft) s.luft += dt;
      if (!this.gemeldet && s.luftZeit > .12) { this.gemeldet = true; if (laeuft) bus.sende("absprung"); }
    }
    if (f === 2) this.landen(laeuft);
    if (this.trick > 0) { this.trick = Math.max(0, this.trick - dt / .75); const t = 1 - this.trick; s.drehung = this.trick ? Math.PI * 2 * t * t * (3 - 2 * t) : 0; }
    if (!laeuft) { this.malen(); return; }

    // Uhren
    s.zeit += dt; s.strecke += o.v * dt;
    if (s.schutz > 0) s.schutz = Math.max(0, s.schutz - dt);
    if (s.sog > 0) s.sog = Math.max(0, s.sog - dt);
    if (this.rauschSperre > 0) this.rauschSperre -= dt;
    if (s.rausch > 0) {
      s.rausch -= dt;
      if (s.rausch <= 0) { s.rausch = 0; this.rauschSperre = W.rauschPause; bus.sende("rausch", { an: false }); this.setzeKombo(Math.min(s.kombo, 3)); }
    } else if (s.kombo > 1 && (this.komboUhr -= dt) <= 0) this.setzeKombo(s.kombo - 1);
    // Farbkraft
    const zehr = (W.zehrSanft + (Math.min(W.zehrMax, W.zehr0 + s.zeit * W.zehrPlus) - W.zehrSanft) * klemme((s.zeit - 12) / 18, 0, 1)) * (s.rausch > 0 ? .5 : 1);
    if (s.zustand === "spiel") {
      s.kraft = Math.max(0, s.kraft - zehr * dt);
      if (s.kraft <= 0) { s.zustand = "verblasst"; s.rest = W.rest; bus.sende("verblasst", { an: true }); if (s.kombo > 1) this.setzeKombo(1); }
    } else if ((s.rest -= dt) <= 0) { this.enden(); return; }
    // Landschaft wechselt alle 45 s, die ersten 6 s danach wird überblendet (mischung())
    const l = Math.floor(s.zeit / 45) % LANDSCHAFTEN.length;
    if (l !== s.landschaft) { s.landschaft = l; bus.sende("landschaft", { index: l, name: LANDSCHAFTEN[l].name }); }
    this.treffen(dt);
    this.aufstellen();
    this.malen();
  }
  // t 0..1 von der vorigen in die aktuelle Landschaft
  mischung() { const s = this.sp; return s.zeit < 45 ? 1 : Math.min(1, (s.zeit % 45) / 6); }
  ausrollen(dt) {
    const o = this.o; o.z -= o.v * dt; const b = hoeheU(o.u, o.z);
    if (!o.boden) { o.vy = Math.max(-6, o.vy - 9 * dt); o.y += o.vy * dt; if (o.y <= b) o.boden = true; }
    if (o.boden) o.y = b;
    return 0;
  }
  landen(laeuft) {
    const s = this.sp, o = this.o, luft = s.luftZeit, gut = o.winkel < W.winkelGut;
    s.luftZeit = 0;
    if (luft < W.luftMin) return;
    if (gut) o.v += 2.6; else o.v *= Math.max(.8, 1 - (o.winkel - W.winkelGut) * .7);
    if (!laeuft) return;
    this.zahl.landung++;
    if (gut) { this.zahl.gut++; this.gib(W.landung); s.punkte += 50 * s.kombo; this.kombiniere(); }
    bus.sende("landung", { gut, luft });
  }
  gib(k) { const s = this.sp; if (s.zustand !== "verblasst") s.kraft = Math.min(100, s.kraft + k); }
  kombiniere() { this.komboUhr = W.komboZeit; if (this.sp.kombo < 8) this.setzeKombo(this.sp.kombo + 1); }
  setzeKombo(w) {
    const s = this.sp, hoch = w > s.kombo;
    if (w === s.kombo) return;
    s.kombo = w; s.maxKombo = Math.max(s.maxKombo, w); this.komboUhr = W.komboZeit;
    bus.sende("kombo", { wert: w, hoch });
    if (hoch && w >= 5 && s.rausch <= 0 && this.rauschSperre <= 0) { s.rausch = W.rausch; this.zahl.rausch++; bus.sende("rausch", { an: true }); }
  }
  enden() {
    const s = this.sp; s.zustand = "ende"; s.rest = 0; s.punkte = Math.round(s.punkte);
    if (s.rausch > 0) { s.rausch = 0; bus.sende("rausch", { an: false }); }
    if (this.imNebel) { this.imNebel = false; bus.sende("graunebel", { an: false }); }
    bus.sende("verblasst", { an: false });
    const rekord = this.istRekord ? this.istRekord(s.punkte) : false;
    bus.sende("ende", { punkte: s.punkte, strecke: Math.round(s.strecke), tropfen: s.tropfen, rekord, maxKombo: s.maxKombo, luft: s.luft });
  }

  // ---------- Treffer ----------
  treffen(dt) {
    const s = this.sp, o = this.o, x = mitte(o.z) + o.u, y = o.y;
    let nebel = false;
    for (const d of s.dinge) {
      if (!d.an) continue;
      const dz = d.z - o.z;
      if (dz > 14) { d.an = false; continue; }
      if (s.sog > 0 && d.art === "tropfen" && dz > -30 && dz < 2) {             // Magnet: Tropfen rücken quer zur Bahn heran, je näher, desto schneller
        const k = 1 - Math.exp(-dt * (2 + 90 / (4 - dz)) * .55); d.x += (x - d.x) * k; d.y += (y + 1.2 - d.y) * k;
      }
      if (dz < -9 || dz > 9) continue;
      const dx = x - d.x;
      if (d.art === "bonus") { const w = 2.5, dy = (y + 1.2 - d.y) * .5; if (dx * dx + dy * dy + dz * dz * .5 < w * w) this.bonus(d); continue; }
      if (d.art === "tropfen") {
        const w = d.r * 1.5 + .75, dy = (y + 1.2 - d.y) * .62;
        if (dx * dx + dy * dy + dz * dz < w * w) this.tropfen(d);
      } else if (d.art === "fels") {
        const w = d.r * .8 + .4, tief = y < d.y + d.r * 1.05;
        if (dx * dx + dz * dz < w * w) { if (tief && s.schutz <= 0) this.felsen(d); }
        else if (!d.nah && dz > 0 && tief && s.schutz <= 0 && Math.abs(dx) < w + .9) {
          d.nah = true; this.zahl.beinahe++; s.punkte += 40 * s.kombo; this.kombiniere(); bus.sende("beinahe", { x: d.x, y: d.y + 1, z: d.z });
        }
      } else if (d.art === "ring") {
        if (dz > -.6 && dz < 1.2) {
          const dy = y + 1.2 - d.y, w = d.r * 1.3;
          if (dx * dx + dy * dy < w * w) {
            d.an = false; this.zahl.ring++; this.gib(W.ring); s.punkte += 100 * s.kombo; o.v += 1.5; this.trick = 1; this.kombiniere();
            bus.sende("ring", { x: d.x, y: d.y, z: d.z });
          }
        }
      } else if (dx * dx + dz * dz < d.r * d.r * .64 && y < d.y + 2) nebel = true;
    }
    if (nebel !== this.imNebel) { this.imNebel = nebel; bus.sende("graunebel", { an: nebel }); }
    if (nebel && s.schutz <= 0 && s.rausch <= 0) s.kraft = Math.max(0, s.kraft - W.nebel * dt);
  }
  tropfen(d) {
    const s = this.sp, k = this.ketten[d.kette];
    d.an = false; s.tropfen++; k.hat++;
    if (s.zustand === "verblasst") { s.zustand = "spiel"; s.kraft = W.rettung; s.rest = W.rest; bus.sende("verblasst", { an: false }); }
    else this.gib(W.tropfen);
    s.punkte += 10 * s.kombo;
    bus.sende("tropfen", { x: d.x, y: d.y, z: d.z, farbe: d.farbe, nr: k.hat });
    if (k.hat === k.n) { this.zahl.kette++; s.punkte += 80 * s.kombo; this.kombiniere(); bus.sende("kette"); }
  }
  bonus(d) {
    const s = this.sp; d.an = false; this.zahl.bonus++; s.punkte += 50 * s.kombo;
    if (s.zustand === "verblasst") { s.zustand = "spiel"; s.kraft = W.rettung; s.rest = W.rest; bus.sende("verblasst", { an: false }); }
    if (d.farbe === 0) s.sog = W.sog;
    else if (d.farbe === 1) s.blase = true;
    else { const neu = s.rausch <= 0; s.kraft = 100; s.rausch = Math.max(s.rausch, W.regenbogen); if (neu) { this.zahl.rausch++; bus.sende("rausch", { an: true, bonus: true }); } }
    bus.sende("bonus", { sorte: d.farbe, name: BONI[d.farbe], x: d.x, y: d.y, z: d.z });
  }
  felsen(d) {
    const s = this.sp, o = this.o;
    if (s.blase) { s.blase = false; s.schutz = W.schutz * 1.4; d.nah = true; bus.sende("blaseweg", { x: d.x, y: d.y, z: d.z }); return; }
    this.zahl.fels++; s.schutz = W.schutz; d.nah = true; o.v *= .62; this.anstoss = 1;
    this.ziel = klemme(o.u + (mitte(o.z) + o.u >= d.x ? 2.6 : -2.6), -W.rand, W.rand);
    if (s.zustand === "spiel") s.kraft = Math.max(0, s.kraft - W.fels);
    if (s.kombo > 1) this.setzeKombo(Math.max(1, s.kombo - 2));
    bus.sende("fels", { x: d.x, y: d.y, z: d.z });
  }

  // ---------- Aufstellung ----------
  // Ein Abschnitt reicht von Kuppe zu Kuppe: Bogen über der Kuppe, Gefahr in Senke und Gegenhang, wo man sie kommen sieht.
  neu(art, u, z, hoch, r, kette = -1, farbe = 0) {
    for (const d of this.vorrat[art]) if (!d.an) {
      d.u = u; d.x = mitte(z) + u; d.z = z; d.y = hoehe(d.x, z) + hoch; d.r = r; d.kette = kette; d.farbe = farbe; d.nah = false;
      d.saat = this.zufall(); d.an = true; return d;
    }
    return null;
  }
  kette(n) { const i = this.ketteNr = (this.ketteNr + 1) % this.ketten.length; this.ketten[i].n = n; this.ketten[i].hat = 0; return i; }
  naechsteKuppe(z) {
    const u = this.weg; let q = z - 14;
    while (steigung(u, q) <= .02) q -= 1;
    while (steigung(u, q) > 0) q -= 1;
    return q;
  }
  aufstellen() {
    const s = this.sp, o = this.o, Z = this.zufall;
    while (this.kuppe > o.z - 150) {
      const a = this.kuppe, b = this.naechsteKuppe(a), L = a - b, i = this.seg++;
      const v = Math.max(this.vziel(), 14) * 1.12, t = s.zeit + (o.z - a) / v;   // geschätzte Ankunft
      this.kuppe = b;
      if (a > o.z - 45) {                                                        // Start: gleich etwas zum Greifen
        if (a > o.z - 25) this.schlange(o.z - 32, 6, 0, v, Z() * 6);
        continue;
      }
      this.weg = klemme(this.weg + (Z() * 2 - 1) * Math.min(9, L / v * 4), -10, 10);
      const farbe = i % 3;
      if (t > this.bonusUhr) {                                                   // Bonus im Gegenhang, etwas neben der Bahn: dafür muss man lenken
        let n = Math.floor(Z() * 3); if (n === this.bonusAlt) n = (n + 1) % 3; this.bonusAlt = n;
        this.neu("bonus", klemme(this.weg + (this.weg > 0 ? -1 : 1) * (2.5 + Z() * 3), -10, 10), a - L * .34, 1.7, 1.25, -1, n); this.bonusUhr = t + W.bonusPause + Z() * 6;
      }
      if (Z() < .72) this.bogen(a, this.weg, v, farbe, t > 8 && Z() < .42);
      else if (Z() < 1.2 - t / 100) this.schlange(a - L * .1, 7, farbe, v, Z() * 6);   // Tropfen werden seltener
      if (t < 20) { if (Z() < .6) this.schlange(a - L * .55, 7, (farbe + 1) % 3, v, Z() * 6); continue; }
      // Gefahr: Reihen im Abstand von mindestens 1 s
      let reihen = t < 55 ? 1 : t < 130 ? 1 + (Z() < .5) : 2 + (t > 210 && Z() < .35);
      reihen = Math.min(reihen, 1 + Math.floor(L * .42 / (v * .95)));
      const nebelReihe = t > 60 && Z() < .42 ? Math.floor(Z() * reihen) : -1;
      for (let k = 0; k < reihen; k++) {
        const z = a - L * (reihen === 1 ? .5 + Z() * .3 : .44 + .44 * k / (reihen - 1));
        this.weg = klemme(this.weg + (Z() * 2 - 1) * Math.min(8, L * .44 / reihen / v * 6 + 2), -10.5, 10.5);
        if (k === nebelReihe) this.nebelstelle(z, t, farbe, v); else this.felsreihe(z, t, farbe, v);
      }
    }
  }
  bogen(a, u, v, farbe, ring) {
    const p = this.p, n = 8, ab = .15, k = this.kette(n);
    p.u = u; p.z = a + 3; p.y = hoeheU(u, p.z); p.v = v; p.vy = steigung(u, p.z) * v; p.boden = true; p.los = .2;
    let uhr = 0, i = 0;
    while (i < n) {
      hangSchritt(p, 1 / 60, false, v); uhr += 1 / 60;
      if (uhr >= ab) {
        uhr -= ab;
        this.neu("tropfen", u, p.z, Math.max(1.2, p.y - hoeheU(u, p.z) + 1.2), .55, k, farbe); i++;
        if (ring && i === 5) this.neu("ring", u, p.z - 1, Math.max(3, p.y - hoeheU(u, p.z) + 1.3), 2.6);
      }
    }
  }
  schlange(z, n, farbe, v, phase) {
    const k = this.kette(n), w = 1.5 + this.zufall() * 2.5, ab = v * .15;
    for (let i = 0; i < n; i++) this.neu("tropfen", klemme(this.weg + w * Math.sin(phase + i * .62), -13, 13), z - i * ab, 1.2, .55, k, farbe);
  }
  felsreihe(z, t, farbe, v) {
    const Z = this.zufall, luecke = 4.6 - Math.min(1.5, t / 160), n = Math.min(6, 2 + Math.floor(t / 38)), u0 = this.weg;
    // Plätze links und rechts der Lücke auffüllen, nächste zuerst: Die Lücke bleibt immer frei.
    let links = u0 - luecke, rechts = u0 + luecke, seite = Z() < .5, rand = u0;
    for (let i = 0; i < n; i++, seite = !seite) {
      const r = 1.2 + Z() * Math.min(1.4, .5 + t / 120); let u;
      if (seite) { u = links - r; links = u - r - 1 - Z() * 3; } else { u = rechts + r; rechts = u + r + 1 + Z() * 3; }
      if (Math.abs(u) > 16) continue;
      this.neu("fels", u, z + (Z() - .5) * 5, 0, r);
      if (rand === u0) rand = u - Math.sign(u - u0) * (r + 1.35);
    }
    if (Z() < Math.max(.4, .75 - t / 400)) {                                                             // Risikokette dicht am ersten Felsen
      const k = this.kette(5);
      for (let i = 0; i < 5; i++) this.neu("tropfen", rand, z - (i - 2) * v * .13, 1.2, .55, k, farbe);
    }
  }
  nebelstelle(z, t, farbe, v) {
    const seite = this.weg > 0 ? -1 : 1, r = 4 + Math.min(2, t / 120) * this.zufall();
    this.neu("graunebel", klemme(this.weg + seite * (r + 3.2), -13, 13), z, 1.5, r);
    if (t > 120) this.neu("graunebel", klemme(this.weg + seite * (r * 2.6 + 4), -15, 15), z - 6, 1.5, 4);
    const k = this.kette(5);
    for (let i = 0; i < 5; i++) this.neu("tropfen", this.weg - seite * .6, z - (i - 2) * v * .14, 1.2, .55, k, farbe);
  }

  // ---------- Farbwelle ----------
  malen() {
    const s = this.sp, o = this.o;
    if (this.malZ - o.z < .75) return;                                           // eine halbe Maskenzelle reicht
    this.malZ = o.z;
    if (s.zustand === "verblasst" || s.zustand === "ende") return;
    const k = s.kraft / 100, voll = s.rausch > 0 || s.zustand === "menue", m = this.maske, vorn = voll ? 45 : 25 + 20 * k;
    const br = voll ? 30 : 4.5 + 8.5 * k + Math.max(0, k - .55) * 26, z1 = o.z - vorn, z2 = o.z - vorn * .45;  // bei hoher Kraft bis zu den Bäumen am Rand
    const quer = voll ? 0 : 1 - Math.max(0, k - .55) * 1.6;                      // je breiter die Welle, desto mehr folgt sie der Talmitte
    let neu = m.male(mitte(z1) + (o.u * .9 + this.vu * .25) * quer, z1, br * .75);
    neu += m.male(mitte(z2) + (o.u + this.vu * .15) * quer, z2, br);
    neu += m.male(mitte(o.z - 3) + o.u, o.z - 3, 3 + 3 * k);
    // Ausläufer in der Talmitte, wird nach vorn schmaler: führt den Blick und färbt schon die Ferne
    const weit = voll ? 1 : k, z3 = o.z - vorn - 22 * weit, z4 = o.z - 45 - 65 * weit;
    neu += m.male(mitte(z3), z3, 2 + br * .3); neu += m.male(mitte(z4), z4, 1.6 + 2.4 * weit);
    if (s.zustand === "spiel") s.punkte += neu * .035 * s.kombo;
  }
  uebertragen() {
    const s = this.sp, o = this.o, dm = mitte(o.z - .5) - mitte(o.z + .5);
    s.pos.set(mitte(o.z) + o.u, o.y, o.z); s.vel.set(dm * o.v + this.vu, o.vy, -o.v); s.tempo = o.v; s.amBoden = o.boden;
  }
}

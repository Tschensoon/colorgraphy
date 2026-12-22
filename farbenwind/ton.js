// Farbenwind – Musik und Klänge mit eingespielten Instrumenten (Ordner ton/, Arrangements: werkzeug/musik).
import { bus, klemme } from "./kern.js";
import { spieler, vorladen } from "../ton/spieler.js?v=1";

// Je Landschaft ein Lied in zwei Schichten (ruhig und bunt) aus 16 Takten. Dazu die vier Akkorde mit den Tönen,
// auf die Tropfen und Ringe gestimmt sind, passend zur Stelle im Lied
const A = (bass, flaeche, leiter) => ({ bass, flaeche, leiter });
const LIEDER = [
  { name: "fw-lavendel", takt: 240 / 80, akkorde: [ // Lavendelabend: h-Moll, weit und warm
    A(35, [54, 57, 61, 66], [59, 62, 66, 69, 73]), A(31, [54, 59, 62, 66], [59, 62, 66, 67, 69]),
    A(38, [54, 57, 62, 64], [57, 62, 64, 66, 69]), A(33, [52, 57, 59, 64], [57, 59, 61, 64, 69])] },
  { name: "fw-wiese", takt: 240 / 92, akkorde: [ // Morgenwiese: G-Dur, hell und hüpfend
    A(31, [55, 59, 62, 69], [62, 64, 67, 69, 71]), A(36, [55, 59, 64, 67], [60, 64, 67, 69, 71]),
    A(40, [55, 59, 62, 66], [59, 62, 64, 67, 71]), A(38, [54, 57, 62, 67], [62, 64, 66, 69, 74])] },
  { name: "fw-lagune", takt: 240 / 86, akkorde: [ // Lagunendünen: F lydisch, schwebend
    A(29, [57, 60, 64, 67], [60, 64, 65, 67, 69]), A(31, [55, 59, 62, 69], [59, 62, 64, 67, 69]),
    A(33, [55, 60, 64, 67], [60, 62, 64, 67, 69]), A(36, [55, 59, 62, 64], [60, 62, 64, 67, 71])] },
  { name: "fw-nacht", takt: 240 / 72, akkorde: [ // Leuchtnacht: cis-Moll, still
    A(37, [56, 59, 63, 68], [61, 63, 66, 68, 71]), A(33, [56, 59, 61, 64], [61, 64, 68, 69, 71]),
    A(40, [56, 59, 63, 66], [59, 63, 64, 66, 68]), A(35, [54, 59, 61, 66], [59, 61, 63, 66, 71])] },
];
const MAX_STIMMEN = 30;

export function bauKlang(ctx) {
  const neu = (typ, werte = {}) => { const k = ctx["create" + typ](); for (const n in werte) if (k[n] instanceof AudioParam) k[n].value = werte[n]; else k[n] = werte[n]; return k; };
  const kette = (...k) => { for (let i = 0; i < k.length - 1; i++) k[i].connect(k[i + 1]); return k[0]; };

  // ---------- Vorberechnete Klänge ----------
  const puffer = (sek, kanaele, fn) => {
    const n = Math.ceil(sek * ctx.sampleRate), b = ctx.createBuffer(kanaele, n, ctx.sampleRate);
    for (let c = 0; c < kanaele; c++) fn(b.getChannelData(c), n, ctx.sampleRate);
    return b;
  };
  const rauschen = puffer(3, 1, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }); // weißes Rauschen: Schleife ist nahtlos
  const raum = puffer(1.7, 2, (d, n, sr) => {
    let v = 0, e = 0;
    for (let i = 0; i < n; i++) { const t = i / sr; v += ((Math.random() * 2 - 1) - v) * (.5 * Math.exp(-t * 1.6) + .06); d[i] = v * Math.exp(-t * 3.4) * Math.min(1, t / .012); e += d[i] * d[i]; }
    const f = 1 / Math.sqrt(e); for (let i = 0; i < n; i++) d[i] *= f;
  });

  // ---------- Wege ----------
  const haupt = neu("Gain", { gain: 0 });
  const grenze = neu("DynamicsCompressor", { threshold: -9, knee: 6, ratio: 12, attack: .003, release: .22 });
  kette(haupt, grenze, neu("Gain", { gain: .8 }), ctx.destination);
  const musik = neu("Gain", { gain: .75 }), tief = neu("BiquadFilter", { type: "lowpass", frequency: 900, Q: .3 });
  kette(musik, tief, haupt);
  const klang = neu("Gain", { gain: .9 }); klang.connect(haupt);
  const hall = neu("Convolver", { normalize: false }); hall.buffer = raum;
  kette(hall, neu("Gain", { gain: .5 }), haupt);
  kette(tief, neu("Gain", { gain: .3 }), hall);
  kette(klang, neu("Gain", { gain: .32 }), hall);
  // ---------- Dauerklang Wind ----------
  const schleife = (tempo) => { const s = neu("BufferSource", { buffer: rauschen, loop: true }); s.playbackRate.value = tempo; s.start(0, Math.random()); return s; };
  const windF = neu("BiquadFilter", { type: "bandpass", frequency: 300, Q: .7 }), windG = neu("Gain", { gain: 0 });
  kette(schleife(.8), windF, windG, haupt);
  const luftF = neu("BiquadFilter", { type: "bandpass", frequency: 1100, Q: 1.6 }), luftG = neu("Gain", { gain: 0 });
  kette(schleife(1), luftF, luftG, haupt);

  // ---------- Stimmen ----------
  let stimmen = 0;
  const zaehle = (q, ...rest) => { stimmen++; q.onended = () => { stimmen--; q.disconnect(); for (const k of rest) k.disconnect(); }; };
  const SP = spieler(ctx, "farbenwind");
  // Harfe, ganz oben Glockenspiel: die nächstliegende Aufnahme, auf den Ton gestimmt
  function zupfe(t, midi, laut, ziel = klang, pan = 0, glocke = midi > 98) {
    if (stimmen >= MAX_STIMMEN) return;
    const von = glocke ? 80 : 60, bis = glocke ? 104 : 96, m = klemme(von + 4 * Math.round((midi - von) / 4), von, bis);
    const q = SP.klang((glocke ? "g" : "h") + m, ziel, { laut: laut * 1.5, tempo: 2 ** ((midi - m) / 12), pan, wann: t });
    if (q) { stimmen++; q.addEventListener("ended", () => stimmen--); }
  }
  const spiel = (t, name, laut, tempo = 1) => SP.klang(name, klang, { laut, tempo, wann: t });
  function hauch(t, f0, f1, laut, an, dauer, { q = 1, ziel = klang, art = "bandpass" } = {}) {
    if (stimmen >= MAX_STIMMEN) return;
    const s = neu("BufferSource", { buffer: rauschen, loop: true }), f = neu("BiquadFilter", { type: art, Q: q }), g = neu("Gain", { gain: 0 });
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + an + dauer);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.setTargetAtTime(0, t + an, dauer / 5);
    kette(s, f, g, ziel); zaehle(s, f, g); s.start(t, Math.random() * 2); s.stop(t + an + dauer * 1.5);
  }
  // ---------- Ablauf ----------
  let akkord = LIEDER[0].akkorde[0], lied = -1, rausch = false, nebenbei = -1;
  function folge() {                         // Akkord an der jetzigen Stelle des Liedes
    const o = SP.ort(); if (!o) return; const L = LIEDER.find((l) => l.name === o.name); akkord = L.akkorde[Math.floor(o.s / L.takt) % 4];
  }

  let schichtZeit = 0, gedaempft = 0, regelZeit = -1, herz = 0;
  const klangObj = {
    get stimmen() { return stimmen; },
    laut(v, dauer = .15) { const t = ctx.currentTime; haupt.gain.cancelScheduledValues(t); haupt.gain.setTargetAtTime(v, t, dauer / 3); },
    // Regler folgen dem Spielstand, höchstens alle 0,1 s
    regle(sp) {
      const t = ctx.currentTime; if (t - regelZeit < .1 && t >= regelZeit) return; regelZeit = t;
      folge();
      const z = sp.zustand, spielt = z === "spiel" || z === "verblasst", k = klemme(sp.kraft / 100, 0, 1);
      const w = sp.landschaft % LIEDER.length; rausch = spielt && sp.rausch > 0;
      if (w !== lied) { lied = w; SP.lied(LIEDER[w].name, musik, ["-ruhig", "-bunt"], [1, 0]); }
      // Die ruhige Schicht läuft immer, die bunte kommt mit der Farbe dazu
      const bunt = rausch ? 1.15 : z === "spiel" ? klemme((k - .2) / .55, 0, 1) : z === "menue" ? .5 : z === "ende" ? .3 : 0;
      if (Math.abs(bunt - nebenbei) > .02 || t - schichtZeit > 1) { nebenbei = bunt; schichtZeit = t; SP.schicht(1, bunt, .5); }
      let f = spielt ? 420 * 2 ** (5.2 * Math.min(1, k * 1.35)) : z === "pause" ? 650 : z === "ende" ? 1500 : 4200;
      if (rausch) f = 16000; if (t < gedaempft) f = Math.min(f, 500);
      tief.frequency.setTargetAtTime(f, t, .25);
      musik.gain.setTargetAtTime(z === "pause" ? .4 : .75, t, .3);
      const v = spielt ? klemme((sp.tempo - 8) / 22, 0, 1) : 0, luft = spielt && !sp.amBoden ? 1 : 0;
      windG.gain.setTargetAtTime(spielt ? .02 + .075 * v : .012, t, .3); windF.frequency.setTargetAtTime(260 + 620 * v, t, .3);
      luftG.gain.setTargetAtTime(luft * (.02 + .045 * v), t, luft ? .25 : .12); luftF.frequency.setTargetAtTime(900 + 900 * v, t, .3);
      if (z === "verblasst" && t >= herz) { // Herzschlag, schneller gegen Ende
        herz = t + .5 + .12 * klemme(sp.rest, 0, 4);
        spiel(t, "herz", .8);
      }
    },
    spiele: {
      tipp() { zupfe(ctx.currentTime, akkord.leiter[2] + 12, .16, klang); },
      start() { const t = ctx.currentTime; spiel(t, "aufwind", .5); [0, 2, 4].forEach((i, n) => zupfe(t + n * .07, akkord.leiter[i] + 12, .24, klang, (n - 1) * .3)); hauch(t, 350, 1600, .16, .35, .7); },
      absprung() { hauch(ctx.currentTime, 380, 1300, .12, .12, .45); },
      landung({ gut }) {
        const t = ctx.currentTime; spiel(t, "landen", gut ? .5 : .7, gut ? 1.1 : .85);
        if (gut) [0, 2, 4].forEach((i, n) => zupfe(t + .03 + n * .05, akkord.leiter[i] + 12, .22, klang, (n - 1) * .35));
      },
      // Eine Kette läuft den aktuellen Akkord hinauf, höchstens zwei Oktaven
      tropfen({ nr = 0 }) { const n = nr < 10 ? nr : 7 + nr % 3; zupfe(ctx.currentTime, akkord.leiter[n % 5] + 12 * (1 + Math.floor(n / 5)), .27 - n * .008, klang, ((n % 5) - 2) * .12); },
      kette() { const t = ctx.currentTime; akkord.leiter.forEach((m, n) => zupfe(t + .06 + n * .035, m + 24, .13, klang, (n - 2) * .25)); },
      ring() { const t = ctx.currentTime; hauch(t, 600, 3800, .17, .16, .6, { q: 1.4 }); [0, 2, 4, 5, 7].forEach((i, n) => zupfe(t + n * .06, akkord.leiter[i % 5] + 12 * (1 + Math.floor(i / 5)), .2, klang, (n - 2) * .25)); },
      bonus({ sorte }) { const t = ctx.currentTime; hauch(t, 500, 3000, .14, .1, .5); [[0, 4, 7], [4, 2, 4], [0, 2, 7]][sorte].forEach((i, n) => zupfe(t + n * .08, akkord.leiter[i % 5] + 12 * (2 + Math.floor(i / 5)), .24, klang, (n - 1) * .3)); },
      blaseweg() { const t = ctx.currentTime; spiel(t, "plopp", .9); },
      beinahe() { hauch(ctx.currentTime, 2600, 700, .17, .05, .26, { q: 2 }); },
      fels() {
        const t = ctx.currentTime; gedaempft = t + .9; tief.frequency.setTargetAtTime(420, t, .03);
        spiel(t, "fels", .9);
      },
      graunebel({ an }) { if (an) hauch(ctx.currentTime, 900, 240, .2, .3, 1.2, { q: .8 }); },
      kombo({ wert, hoch }) { if (!hoch) return; const t = ctx.currentTime + .05, m = akkord.leiter[klemme(wert, 1, 5) - 1] + 12; zupfe(t, m, .17, klang, -.2); zupfe(t + .08, m + 12, .15, klang, .2); },
      rausch({ an }) {
        const t = ctx.currentTime; if (!an) { hauch(t, 1800, 400, .1, .1, .6); return; }
        hauch(t, 500, 5000, .18, .5, .9); for (let n = 0; n < 10; n++) zupfe(t + n * .045, akkord.leiter[n % 5] + 12 * (1 + Math.floor(n / 5)), .15, klang, (n - 4.5) * .14);
      },
      verblasst({ an }) { const t = ctx.currentTime; if (an) { herz = t; hauch(t, 1500, 220, .16, .1, 1); } else for (let n = 0; n < 5; n++) zupfe(t + n * .06, akkord.leiter[n] + 12, .22, klang, (n - 2) * .2); },
      ende() { const t = ctx.currentTime; [4, 2, 1, 0].forEach((i, n) => zupfe(t + .1 + n * .24, akkord.leiter[i], .3, klang)); zupfe(t + .1, akkord.bass + 24, .3, klang); },
      ziel() { const t = ctx.currentTime; [0, 2, 4, 7].forEach((i, n) => zupfe(t + n * .09, akkord.leiter[i % 5] + 12 * (1 + Math.floor(i / 5)), .2, klang)); },
    },
  };
  return klangObj;
}

// ---------- Echtzeit ----------
// Das iPhone behandelt Web-Audio von sich aus als Nebenton: Der Stummschalter wirkt. audioSession bleibt deshalb unberührt.
let ctx = null, K = null, will = false, stummAn = false, schlaf = 0;
function wecke() {
  if (!will || stummAn || !ctx || document.hidden) return;
  clearTimeout(schlaf);
  if (ctx.state !== "running") ctx.resume().catch(() => {}); // auch „interrupted“ nach Anruf oder Sperre
  K.laut(1);
}
function schlafe() { // erst ausblenden, dann anhalten
  if (!ctx) return;
  K.laut(0); clearTimeout(schlaf);
  schlaf = setTimeout(() => { if (stummAn || !will) ctx.suspend().catch(() => {}); }, 300);
}
export const ton = {
  // muss direkt in einer Geste gerufen werden
  an() {
    will = true; if (stummAn) return;
    const Kontext = globalThis.AudioContext || globalThis.webkitAudioContext; if (!Kontext) return;
    if (!ctx || ctx.state === "closed") { try { ctx = new Kontext(); K = bauKlang(ctx); } catch { ctx = null; return; } }
    wecke();
  },
  aus() { will = false; schlafe(); },
  stumm(b) { stummAn = !!b; if (b) schlafe(); else if (will) this.an(); },
  tipp() { klingt("tipp"); },
  ziel() { klingt("ziel"); },
  update(dt, sp) {
    if (!ctx || ctx.state !== "running" || stummAn || !will) return;
    K.regle(sp);
  },
  get zustand() { return ctx ? ctx.state : "keiner"; },
};
// Der Startklang darf vor dem Aufwachen geplant werden, er erklingt dann mit dem ersten Ton
function klingt(name, daten) { if (ctx && will && !stummAn && (ctx.state === "running" || name === "start")) K.spiele[name](daten); }
for (const n of ["start", "absprung", "landung", "tropfen", "kette", "ring", "bonus", "blaseweg", "beinahe", "fels", "graunebel", "kombo", "rausch", "verblasst", "ende"]) bus.hoere(n, (d) => klingt(n, d));
// Im Hintergrund schweigen; beim Zurückkehren oder bei der nächsten Berührung weiter
document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else wecke(); });
for (const e of ["pointerup", "touchend", "keydown"]) document.addEventListener(e, () => { if (ctx && ctx.state !== "running") wecke(); }, { passive: true });
// Das erste Lied schon im Menü holen
if (!(navigator.connection && navigator.connection.saveData)) for (const n of ["klaenge-farbenwind", "fw-lavendel-ruhig", "fw-lavendel-bunt"]) vorladen(n).catch(() => {});

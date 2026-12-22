// Farbenwind – Musik und Klänge, vollständig im Browser erzeugt.
// bauKlang(ctx) hängt an keinem Echtzeit-Kontext und lässt sich im OfflineAudioContext rendern.
import { bus, klemme } from "./kern.js";

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// Je Landschaft: Tempo, vier Akkorde (Bass, Fläche, Tonleiter für Kalimba und Tropfen), Zupfmuster
const A = (bass, flaeche, leiter) => ({ bass, flaeche, leiter });
const LIEDER = [
  { bpm: 80, akkorde: [ // Lavendelabend: h-Moll, weit und warm
    A(35, [54, 57, 61, 66], [59, 62, 66, 69, 73]), A(31, [54, 59, 62, 66], [59, 62, 66, 67, 69]),
    A(38, [54, 57, 62, 64], [57, 62, 64, 66, 69]), A(33, [52, 57, 59, 64], [57, 59, 61, 64, 69])],
    muster: [0, -1, 2, -1, 4, -1, 1, 3, -1, 2, -1, 5, -1, 3, 1, -1] },
  { bpm: 92, akkorde: [ // Morgenwiese: G-Dur, hell und hüpfend
    A(31, [55, 59, 62, 69], [62, 64, 67, 69, 71]), A(36, [55, 59, 64, 67], [60, 64, 67, 69, 71]),
    A(40, [55, 59, 62, 66], [59, 62, 64, 67, 71]), A(38, [54, 57, 62, 67], [62, 64, 66, 69, 74])],
    muster: [0, -1, 2, 3, -1, 4, -1, 2, 5, -1, 3, -1, 4, 2, -1, 1] },
  { bpm: 86, akkorde: [ // Lagunendünen: F lydisch, schwebend
    A(29, [57, 60, 64, 67], [60, 64, 65, 67, 69]), A(31, [55, 59, 62, 69], [59, 62, 64, 67, 69]),
    A(33, [55, 60, 64, 67], [60, 62, 64, 67, 69]), A(36, [55, 59, 62, 64], [60, 62, 64, 67, 71])],
    muster: [0, -1, -1, 3, -1, 2, 4, -1, 1, -1, -1, 5, -1, 3, 2, -1] },
  { bpm: 72, akkorde: [ // Leuchtnacht: cis-Moll, still
    A(37, [56, 59, 63, 68], [61, 63, 66, 68, 71]), A(33, [56, 59, 61, 64], [61, 64, 68, 69, 71]),
    A(40, [56, 59, 63, 66], [59, 63, 64, 66, 68]), A(35, [54, 59, 61, 66], [59, 61, 63, 66, 71])],
    muster: [0, -1, -1, 4, -1, -1, 2, -1, 5, -1, -1, 3, -1, 1, -1, -1] },
];
const VORLAUF = .28;       // Sekunden, die im Voraus geplant werden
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
  const RUHE = 72; // Tonhöhe des Kalimba-Puffers
  const zunge = puffer(2, 1, (d, n, sr) => {
    const w = 2 * Math.PI * hz(RUHE);
    let r = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, an = Math.min(1, t / .003), aus = Math.min(1, (n - i) / (sr * .05));
      r += ((Math.random() * 2 - 1) - r) * .25; // Daumennagel auf Metall
      d[i] = an * aus * (.8 * Math.sin(w * t) * Math.exp(-t * 3.1) + .16 * Math.sin(2 * w * t) * Math.exp(-t * 5) + .12 * Math.sin(5.42 * w * t) * Math.exp(-t * 24) + .2 * r * Math.exp(-t * 130));
    }
  });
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
  const musik = neu("Gain", { gain: .9 }), tief = neu("BiquadFilter", { type: "lowpass", frequency: 900, Q: .3 });
  kette(musik, tief, haupt);
  const klang = neu("Gain", { gain: .9 }); klang.connect(haupt);
  const hall = neu("Convolver", { normalize: false }); hall.buffer = raum;
  kette(hall, neu("Gain", { gain: .5 }), haupt);
  kette(tief, neu("Gain", { gain: .3 }), hall);
  kette(klang, neu("Gain", { gain: .32 }), hall);
  // Echo nur für die Kalimba
  const echo = neu("Delay", { delayTime: .4 }), echoEin = neu("Gain", { gain: .26 });
  kette(echoEin, echo, neu("BiquadFilter", { type: "lowpass", frequency: 2600 }), musik);
  kette(echo, neu("Gain", { gain: .3 }), echo);

  // ---------- Dauerklang Wind ----------
  const schleife = (tempo) => { const s = neu("BufferSource", { buffer: rauschen, loop: true }); s.playbackRate.value = tempo; s.start(0, Math.random()); return s; };
  const windF = neu("BiquadFilter", { type: "bandpass", frequency: 300, Q: .7 }), windG = neu("Gain", { gain: 0 });
  kette(schleife(.8), windF, windG, haupt);
  const luftF = neu("BiquadFilter", { type: "bandpass", frequency: 1100, Q: 1.6 }), luftG = neu("Gain", { gain: 0 });
  kette(schleife(1), luftF, luftG, haupt);

  // ---------- Stimmen ----------
  let stimmen = 0;
  const zaehle = (q, ...rest) => { stimmen++; q.onended = () => { stimmen--; q.disconnect(); for (const k of rest) k.disconnect(); }; };
  function zupfe(t, midi, laut, ziel = musik, pan = 0, mitEcho = false) {
    if (stimmen >= MAX_STIMMEN) return;
    const q = neu("BufferSource", { buffer: zunge }), g = neu("Gain", { gain: laut }), p = neu("StereoPanner", { pan: klemme(pan, -1, 1) });
    q.playbackRate.value = 2 ** ((midi - RUHE) / 12);
    kette(q, g, p, ziel); if (mitEcho) p.connect(echoEin);
    zaehle(q, g, p); q.start(t);
  }
  // Schwinger mit Hüllkurve, optional gleitende Tonhöhe
  function schwinge(t, f, laut, an, dauer, { art = "sine", nach = 0, gleit = .1, ziel = musik } = {}) {
    if (stimmen >= MAX_STIMMEN) return;
    const o = neu("Oscillator", { type: art }), g = neu("Gain", { gain: 0 });
    o.frequency.setValueAtTime(f, t); if (nach) o.frequency.exponentialRampToValueAtTime(nach, t + gleit);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.setTargetAtTime(0, t + an, dauer / 5);
    kette(o, g, ziel); zaehle(o, g); o.start(t); o.stop(t + an + dauer * 1.5);
  }
  function hauch(t, f0, f1, laut, an, dauer, { q = 1, ziel = klang, art = "bandpass" } = {}) {
    if (stimmen >= MAX_STIMMEN) return;
    const s = neu("BufferSource", { buffer: rauschen, loop: true }), f = neu("BiquadFilter", { type: art, Q: q }), g = neu("Gain", { gain: 0 });
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + an + dauer);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.setTargetAtTime(0, t + an, dauer / 5);
    kette(s, f, g, ziel); zaehle(s, f, g); s.start(t, Math.random() * 2); s.stop(t + an + dauer * 1.5);
  }
  function flaeche(t, noten, laenge, laut) {
    const f = neu("BiquadFilter", { type: "lowpass", frequency: 500, Q: .4 }), g = neu("Gain", { gain: 0 });
    f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1150, t + laenge * .5); f.frequency.linearRampToValueAtTime(600, t + laenge + 1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + 1.1); g.gain.setValueAtTime(laut, t + laenge); g.gain.linearRampToValueAtTime(0, t + laenge + 1.4);
    kette(f, g, musik);
    let letzter;
    for (let i = 0; i < noten.length; i++) for (const v of [-5, 5]) {
      const o = letzter = neu("Oscillator", { type: "triangle", frequency: hz(noten[i]), detune: v + i }); o.connect(f); o.start(t); o.stop(t + laenge + 1.45);
    }
    letzter.onended = () => { f.disconnect(); g.disconnect(); };
  }

  // ---------- Ablauf ----------
  let schritt = 0, naechste = ctx.currentTime + .08, lied = 0, wunsch = 0, akkord = LIEDER[0].akkorde[0], dichte = .3, rausch = false, still = false;
  function spieleSchritt(t) {
    const s16 = schritt % 16, takt = Math.floor(schritt / 16);
    if (s16 === 0) {
      if (wunsch !== lied) { lied = wunsch; echo.delayTime.setTargetAtTime(45 / LIEDER[lied].bpm, t, .05); }
      akkord = LIEDER[lied].akkorde[takt % 4];
    }
    const L = LIEDER[lied], st = 15 / L.bpm, d = dichte;
    if (s16 === 0) flaeche(t, akkord.flaeche, st * 16, .055);
    if (still) return;
    if (d > .22 && (s16 === 0 || s16 === 10 || (d > .7 && s16 === 6))) schwinge(t, hz(akkord.bass + (s16 === 6 ? 12 : 0)), s16 ? .17 : .24, .012, 1.1);
    if (d > .22 && s16 === 0) schwinge(t, hz(akkord.bass + 12), .05, .012, .8, { art: "triangle" });
    // Kalimba: Grundmuster, mit mehr Farbe kommen Zwischentöne dazu
    const m = L.muster[s16];
    if (m >= 0 && (s16 % 4 === 0 || d > .2 + (s16 * 7 % 5) * .11)) {
      const n = akkord.leiter[m % 5] + 12 * Math.floor(m / 5);
      zupfe(t, n, .17 + (s16 === 0 ? .05 : 0) + .05 * d, musik, (m - 2) * .16, true);
      if (rausch && s16 % 2 === 0) zupfe(t + st / 2, n + 12, .09, musik, -(m - 2) * .2, true);
    }
    if (d > .5 && takt % 2 === 1 && s16 === 14) zupfe(t, akkord.leiter[4] + 12, .1, musik, .4, true);
    // Perkussion: Rassel und weiches Fell
    if (d > .42 && s16 % 2 === 0) hauch(t, 6200, 5200, (s16 % 4 === 2 ? .05 : .025) * (rausch ? 1.5 : 1), .012, .07, { q: 1.2, ziel: musik });
    if (rausch && s16 % 2 === 1) hauch(t, 7000, 6000, .025, .008, .05, { q: 1.2, ziel: musik });
    if (d > .58 && (s16 === 0 || s16 === 8 || (rausch && s16 % 4 === 0))) schwinge(t, 105, .2, .004, .28, { nach: 52, gleit: .09 });
    if (d > .66 && (s16 === 4 || s16 === 12)) hauch(t, 1500, 900, .07, .003, .11, { q: .8, ziel: musik });
  }

  let gedaempft = 0, regelZeit = -1, herz = 0;
  const klangObj = {
    get stimmen() { return stimmen; },
    laut(v, dauer = .15) { const t = ctx.currentTime; haupt.gain.cancelScheduledValues(t); haupt.gain.setTargetAtTime(v, t, dauer / 3); },
    // Plant alles bis "bis"; nach einer Lücke wird neu eingesetzt statt nachgeholt
    plane(bis) {
      if (naechste < ctx.currentTime - .02) naechste = ctx.currentTime + .05;
      while (naechste < bis) { spieleSchritt(naechste); naechste += 15 / LIEDER[lied].bpm; schritt++; }
    },
    // Regler folgen dem Spielstand, höchstens alle 0,1 s
    regle(sp) {
      const t = ctx.currentTime; if (t - regelZeit < .1 && t >= regelZeit) return; regelZeit = t;
      const z = sp.zustand, spielt = z === "spiel" || z === "verblasst", k = klemme(sp.kraft / 100, 0, 1);
      wunsch = sp.landschaft % LIEDER.length; rausch = spielt && sp.rausch > 0; still = z === "verblasst";
      dichte = spielt ? (rausch ? 1 : .15 + .7 * k + .03 * (sp.kombo - 1)) : z === "pause" ? .15 : .34;
      let f = spielt ? 420 * 2 ** (5.2 * Math.min(1, k * 1.35)) : z === "pause" ? 650 : z === "ende" ? 1500 : 4200;
      if (rausch) f = 16000; if (t < gedaempft) f = Math.min(f, 500);
      tief.frequency.setTargetAtTime(f, t, .25);
      musik.gain.setTargetAtTime(z === "pause" ? .45 : .9, t, .3);
      const v = spielt ? klemme((sp.tempo - 8) / 22, 0, 1) : 0, luft = spielt && !sp.amBoden ? 1 : 0;
      windG.gain.setTargetAtTime(spielt ? .02 + .075 * v : .012, t, .3); windF.frequency.setTargetAtTime(260 + 620 * v, t, .3);
      luftG.gain.setTargetAtTime(luft * (.02 + .045 * v), t, luft ? .25 : .12); luftF.frequency.setTargetAtTime(900 + 900 * v, t, .3);
      if (z === "verblasst" && t >= herz) { // Herzschlag, schneller gegen Ende
        herz = t + .5 + .12 * klemme(sp.rest, 0, 4);
        schwinge(t, 72, .4, .008, .3, { nach: 46, ziel: klang }); schwinge(t + .17, 64, .26, .008, .28, { nach: 42, ziel: klang });
      }
    },
    spiele: {
      tipp() { zupfe(ctx.currentTime, akkord.leiter[2] + 12, .16, klang); },
      start() { const t = ctx.currentTime; [0, 2, 4].forEach((i, n) => zupfe(t + n * .07, akkord.leiter[i] + 12, .24, klang, (n - 1) * .3)); hauch(t, 350, 1600, .16, .35, .7); },
      absprung() { hauch(ctx.currentTime, 380, 1300, .12, .12, .45); },
      landung({ gut }) {
        const t = ctx.currentTime; schwinge(t, gut ? 120 : 95, gut ? .3 : .36, .004, .3, { nach: 48, ziel: klang });
        hauch(t, gut ? 1900 : 700, 400, gut ? .1 : .16, .006, .22, { q: .7 });
        if (gut) [0, 2, 4].forEach((i, n) => zupfe(t + .03 + n * .05, akkord.leiter[i] + 12, .22, klang, (n - 1) * .35));
      },
      // Eine Kette läuft den aktuellen Akkord hinauf, höchstens zwei Oktaven
      tropfen({ nr = 0 }) { const n = nr < 10 ? nr : 7 + nr % 3; zupfe(ctx.currentTime, akkord.leiter[n % 5] + 12 * (1 + Math.floor(n / 5)), .27 - n * .008, klang, ((n % 5) - 2) * .12); },
      kette() { const t = ctx.currentTime; akkord.leiter.forEach((m, n) => zupfe(t + .06 + n * .035, m + 24, .13, klang, (n - 2) * .25)); },
      ring() { const t = ctx.currentTime; hauch(t, 600, 3800, .17, .16, .6, { q: 1.4 }); [0, 2, 4, 5, 7].forEach((i, n) => zupfe(t + n * .06, akkord.leiter[i % 5] + 12 * (1 + Math.floor(i / 5)), .2, klang, (n - 2) * .25)); },
      bonus({ sorte }) { const t = ctx.currentTime; hauch(t, 500, 3000, .14, .1, .5); [[0, 4, 7], [4, 2, 4], [0, 2, 7]][sorte].forEach((i, n) => zupfe(t + n * .08, akkord.leiter[i % 5] + 12 * (2 + Math.floor(i / 5)), .24, klang, (n - 1) * .3)); },
      blaseweg() { const t = ctx.currentTime; schwinge(t, 520, .3, .003, .22, { nach: 160, ziel: klang }); hauch(t, 2400, 500, .2, .004, .3); },
      beinahe() { hauch(ctx.currentTime, 2600, 700, .17, .05, .26, { q: 2 }); },
      fels() {
        const t = ctx.currentTime; gedaempft = t + .9; tief.frequency.setTargetAtTime(420, t, .03);
        schwinge(t, 130, .5, .003, .4, { nach: 38, gleit: .14, ziel: klang }); hauch(t, 900, 180, .34, .003, .3, { q: .6, art: "lowpass" }); schwinge(t, 233, .07, .003, .16, { art: "triangle", nach: 170, ziel: klang });
      },
      graunebel({ an }) { if (an) hauch(ctx.currentTime, 900, 240, .2, .3, 1.2, { q: .8 }); },
      kombo({ wert, hoch }) { if (!hoch) return; const t = ctx.currentTime + .05, m = akkord.leiter[klemme(wert, 1, 5) - 1] + 12; zupfe(t, m, .17, klang, -.2); zupfe(t + .08, m + 12, .15, klang, .2); },
      rausch({ an }) {
        const t = ctx.currentTime; if (!an) { hauch(t, 1800, 400, .1, .1, .6); return; }
        hauch(t, 500, 5000, .18, .5, .9); for (let n = 0; n < 10; n++) zupfe(t + n * .045, akkord.leiter[n % 5] + 12 * (1 + Math.floor(n / 5)), .15, klang, (n - 4.5) * .14);
      },
      verblasst({ an }) { const t = ctx.currentTime; if (an) { herz = t; hauch(t, 1500, 220, .16, .1, 1); } else for (let n = 0; n < 5; n++) zupfe(t + n * .06, akkord.leiter[n] + 12, .22, klang, (n - 2) * .2); },
      ende() { const t = ctx.currentTime; [4, 2, 1, 0].forEach((i, n) => zupfe(t + .1 + n * .24, akkord.leiter[i], .3, klang)); schwinge(t + .1, hz(akkord.bass + 12), .16, .05, 2.4, { ziel: klang }); },
      ziel() { const t = ctx.currentTime; [0, 2, 4, 7].forEach((i, n) => zupfe(t + n * .09, akkord.leiter[i % 5] + 12 * (1 + Math.floor(i / 5)), .2, klang)); },
    },
  };
  echo.delayTime.value = 45 / LIEDER[0].bpm;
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
    K.regle(sp); K.plane(ctx.currentTime + VORLAUF);
  },
  get zustand() { return ctx ? ctx.state : "keiner"; },
};
// Der Startklang darf vor dem Aufwachen geplant werden, er erklingt dann mit dem ersten Ton
function klingt(name, daten) { if (ctx && will && !stummAn && (ctx.state === "running" || name === "start")) K.spiele[name](daten); }
for (const n of ["start", "absprung", "landung", "tropfen", "kette", "ring", "bonus", "blaseweg", "beinahe", "fels", "graunebel", "kombo", "rausch", "verblasst", "ende"]) bus.hoere(n, (d) => klingt(n, d));
// Im Hintergrund schweigen; beim Zurückkehren oder bei der nächsten Berührung weiter
document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else wecke(); });
for (const e of ["pointerup", "touchend", "keydown"]) document.addEventListener(e, () => { if (ctx && ctx.state !== "running") wecke(); }, { passive: true });

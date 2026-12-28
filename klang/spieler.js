// Spielt die Lieder und Geräusche. Eigene Stücke; Instrumente: VSCO 2 Community Edition (CC0), Natur: BigSoundBank (CC0), Trommeln und Bass selbst gestaltet.
import { LAENGE, KLAENGE, TONART, UMGEBUNG } from "./plan.js?v=1";

const WEIHNACHT = ["jingle", "deck"];       // die beiden Weihnachtslieder liegen noch in ton/, dort nichts ändern: Fröbelinchens World spielt daraus
const bytes = new Map();                    // schon geladene, noch nicht entpackte Dateien
export function vorladen(name) {
  if (!bytes.has(name)) bytes.set(name, fetch(WEIHNACHT.includes(name) ? new URL(`../ton/${name}.m4a?v=1`, import.meta.url) : new URL(`./${name}.m4a?v=1`, import.meta.url)).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).catch(e => { bytes.delete(name); throw e; }));
  return bytes.get(name);
}
const entpacke = (ctx, b) => new Promise((ok, nein) => ctx.decodeAudioData(b.slice(0), ok, nein));   // Rückruf-Form: läuft auch auf älteren iPhones

export function spieler(ctx, satz) {
  // ---------- Geräusche ----------
  const lage = KLAENGE[satz]; let blatt = null, versatz = 0;
  vorladen("klaenge-" + satz).then(b => entpacke(ctx, b)).then(p => {
    const d = p.getChannelData(0); let i = 0; while (i < p.sampleRate * .3 && Math.abs(d[i]) < .3) i++;   // Prüfimpuls bei 0,1 s
    versatz = i < p.sampleRate * .3 ? i / p.sampleRate - .1 : 0; blatt = p;
  }).catch(() => {});
  function klang(name, ziel, { laut = 1, tempo = 1, pan = 0, wann = 0 } = {}) {
    const l = lage[name]; if (!blatt || !l) return null;
    const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = blatt; q.playbackRate.value = tempo; g.gain.value = laut; q.connect(g);
    let aus = g; if (pan && ctx.createStereoPanner) { aus = ctx.createStereoPanner(); aus.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(aus); }
    aus.connect(ziel); q.start(Math.max(wann, ctx.currentTime), l[0] + versatz, l[1] + .03);
    q.onended = () => { q.disconnect(); g.disconnect(); aus.disconnect(); }; return q;
  }
  function dauer(name, ziel) {              // Dauergeräusch (Wind, Motor) als Schleife
    const l = lage[name]; if (!blatt || !l) return null;
    const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = blatt; q.loop = true; q.loopStart = l[0] + versatz; q.loopEnd = l[0] + l[1] + versatz; g.gain.value = 0;
    q.connect(g); g.connect(ziel); q.start(0, q.loopStart); return { quelle: q, gain: g };
  }

  // ---------- Lieder ----------
  const stelle = {}; let lauf = null, auftrag = 0, wunsch = null, stillAb = 0;   // stillAb: dann ist das vorige Lied ausgeblendet
  const jetzt = () => ctx.currentTime;
  function ort() { return lauf ? { name: lauf.name, s: Math.max(0, jetzt() - lauf.t0) % LAENGE[lauf.name] } : null; }
  function ausblenden(l, zeit) {
    stelle[l.name] = Math.max(0, jetzt() - l.t0) % LAENGE[l.name]; stillAb = jetzt() + zeit * .95;
    for (const [q, g] of l.schichten) { g.gain.cancelScheduledValues(jetzt()); g.gain.setTargetAtTime(0, jetzt(), zeit / 4); q.stop(jetzt() + zeit * 1.5); q.onended = () => { q.disconnect(); g.disconnect(); }; }
  }
  // Nie zwei Lieder zugleich: Das alte spielt weiter, bis das neue geladen ist, wird dann in einer Viertelsekunde leise, erst danach setzt das neue ein.
  // schichten: Endungen gleich langer Dateien, die zusammen laufen.
  async function lied(name, ziel, schichten = [""], pegel = [1]) {
    if (wunsch === name) return; wunsch = name; const nr = ++auftrag;
    if (lauf && lauf.name === name) return;   // zurückgewechselt, bevor das andere Lied da war: es läuft noch, nicht ein zweites Mal starten
    let p; try { p = await Promise.all(schichten.map(s => vorladen(name + s).then(b => entpacke(ctx, b)))); } catch (e) { if (nr === auftrag) wunsch = lauf ? lauf.name : null; return; }
    if (nr !== auftrag) return;
    if (lauf) ausblenden(lauf, .3);
    const L = LAENGE[name], ab = stelle[name] || 0, t = Math.max(jetzt() + .06, stillAb);
    lauf = { name, t0: t - ab, schichten: p.map((b, i) => {
      const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = b; q.loop = true; q.loopStart = 4; q.loopEnd = Math.min(b.duration, 4 + L);
      g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(pegel[i], t, ab ? .3 : .04); q.connect(g); g.connect(ziel); q.start(t, ab); return [q, g];
    }) };
  }
  function schicht(i, wert, zeit = .6) { if (lauf && lauf.schichten[i]) lauf.schichten[i][1].gain.setTargetAtTime(wert, jetzt(), zeit); }
  function stopp(zeit = .35) { auftrag++; wunsch = null; if (lauf) { ausblenden(lauf, zeit); lauf = null; } }
  // ---------- Umgebung: leise Naturaufnahme zur Welt, als Schleife von 24 s ----------
  let um = null, umWunsch = null, umNr = 0;
  function umgebungAus(zeit) { if (!um) return; const { q, g } = um; um = null; g.gain.cancelScheduledValues(jetzt()); g.gain.setTargetAtTime(0, jetzt(), zeit / 4); q.stop(jetzt() + zeit * 1.5); q.onended = () => { q.disconnect(); g.disconnect(); }; }
  async function umgebung(name, ziel, laut) {
    if (name && !UMGEBUNG.includes(name)) name = null;
    if (umWunsch === name) return; umWunsch = name; const nr = ++umNr; umgebungAus(1.6); if (!name) return;
    let b; try { b = await entpacke(ctx, await vorladen("um-" + name)); } catch (e) { if (nr === umNr) umWunsch = null; return; }
    if (nr !== umNr) return;
    const q = ctx.createBufferSource(), g = ctx.createGain(); q.buffer = b; q.loop = true; q.loopStart = .5; q.loopEnd = Math.min(b.duration, 24.5); g.gain.value = 0; g.gain.setTargetAtTime(laut, jetzt(), .8); q.connect(g); g.connect(ziel); q.start(0, .5 + Math.random() * 20); um = { q, g };
  }
  return { klang, dauer, lied, schicht, stopp, ort, umgebung, umOrt: () => um && umWunsch, tonart: () => TONART[wunsch] || 0, bereit: () => !!blatt };
}

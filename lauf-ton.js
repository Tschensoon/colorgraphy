// Töne für „Fröbelinchen rennt“: Lieder und Geräusche aus dem Ordner klang/ (gebaut in werkzeug/musik: party.py, endkampf-welten.py, klaenge-modern.py, umgebung.py).
// Der Ton startet erst nach einer Berührung oder einem Klick (Vorgabe der Browser, vor allem auf dem iPhone).
import { spieler, vorladen } from "./klang/spieler.js?v=4";

export function ton() {
  let ctx = null, haupt, musikBus, effektBus, SP = null;
  let an = true;
  try { an = localStorage.getItem("froebelinchen-ton") !== "aus"; } catch (e) {}
  const LAUT = 1;

  function start() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      haupt = ctx.createGain(); haupt.gain.value = an ? LAUT : 0;
      const grenze = ctx.createDynamicsCompressor();     // fängt nur Spitzen ab, wenn viel zugleich klingt
      grenze.threshold.value = -5; grenze.knee.value = 4; grenze.ratio.value = 12; grenze.attack.value = .003; grenze.release.value = .2;
      haupt.connect(grenze); grenze.connect(ctx.destination);
      musikBus = ctx.createGain(); musikBus.gain.value = 1; musikBus.connect(haupt);
      effektBus = ctx.createGain(); effektBus.gain.value = .8; effektBus.connect(haupt);
      SP = spieler(ctx, "rennt"); weckLaden();
    }
    if (ctx.state !== "running") ctx.resume();           // auch „interrupted“ nach Anruf oder Sperre
  }
  function umschalten() {
    an = !an;
    try { localStorage.setItem("froebelinchen-ton", an ? "an" : "aus"); } catch (e) {}
    if (haupt) haupt.gain.setTargetAtTime(an ? LAUT : 0, ctx.currentTime, .05);
    if (an && spielt !== null) musik(spielt);            // bei „Ton aus“ wird kein Lied geladen, das holt es nach
    return an;
  }

  // ---------- Geräusche ----------
  const k = (name, laut, mehr) => { if (SP && an) SP.klang(name, effektBus, { laut, ...mehr }); };
  const etwa = (breite) => 1 + (Math.random() - .5) * breite;     // nie zweimal genau gleich
  // Wuchtige Geräusche drücken die Musik kurz weg, dann kommt sie zurück
  function platz(tiefe, dauer, halten = dauer * .3) { if (!ctx || !an || ctx.currentTime < fanfareBis) return; const p = musikBus.gain, t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(1 - tiefe, t, .012); p.setTargetAtTime(1, t + halten, dauer * .3); }
  const passend = () => ({ tempo: 2 ** ((SP ? SP.tonart() : 0) / 12) });     // Melodien stehen in C: in die Tonart des laufenden Lieds rücken, sonst klingen sie wie ein zweites Lied
  let fuss = 0, fanfareBis = 0;
  const STERNTON = [84, 86, 88, 91], TONLEITER = [76, 79, 81, 84, 86, 88, 91, 93, 96, 98], LAUF = [0, 1, 2, 3, 2, 3, 4, 3, 4, 5];   // MIDI-Töne; LAUF: Melodie über zehn Törtchen
  const sfx = {
    sprung() { k("sprung", .72, { tempo: etwa(.08) }); },
    ducken() { k("ducken", 1.1, { tempo: etwa(.08) }); },
    spur() { k("spur", .5, { tempo: etwa(.2) }); },
    stern(n = 0, serie) { if (serie === undefined) k("stern" + (n % 4), .5, { tempo: 2 ** (SP ? SP.tonart() / 12 : 0) }); else sfx.leiter(LAUF[(serie + 9) % 10] + Math.min(4, Math.floor(serie / 10)), .5); },
    // Tonleiter aus den vier Sternklängen, in der Tonart des laufenden Liedes, Stufe 0 bis 9 (fünf Töne je Oktave)
    leiter(stufe, laut = .5, wann = 0) { const m = TONLEITER[Math.max(0, Math.min(9, stufe))], i = m <= 84 ? 0 : m <= 86 ? 1 : m <= 89 ? 2 : 3; k("stern" + i, laut * (m > 93 ? .75 : 1), { tempo: 2 ** ((m - STERNTON[i] + (SP ? SP.tonart() : 0)) / 12), wann: wann && ctx ? ctx.currentTime + wann : 0 }); },
    serie(faktor) { for (let i = 0; i < 3; i++) sfx.leiter(faktor + i * 2 - 1, .48, .06 + i * .075); },     // neue Serienstufe: drei Töne aufwärts
    serieWeg() { sfx.leiter(2, .28, .12); sfx.leiter(0, .28, .24); },
    meile() { k("ring", .6); sfx.leiter(5, .34, .1); sfx.leiter(7, .34, .2); },
    stufe() { sfx.rekord(); for (let i = 0; i < 5; i++) sfx.leiter(3 + i, .3, .25 + i * .08); },
    booster() { k("booster", .75); platz(.4, .6); },
    stolpern() { k("stolpern", 1.1); platz(.55, .5); },
    anja() { k("anja", .95); },
    schritt(laut) { fuss = (fuss + 1 + Math.floor(Math.random() * 2)) % 4; k("schritt" + fuss, .5 * laut, { tempo: etwa(.16) }); },
    folie() { k("folie", .6, { tempo: etwa(.4) }); },
    schubs() { k("schubs", .75); platz(.4, .45); },
    ring() { k("ring", .6); },
    abflug() { k("abflug", .75, passend()); },
    welt() { queueMicrotask(() => k("welt", .7, passend())); },
    ende() { if (!weckQuelle) k("ende", .8); },
    rekord() { if (ctx && ctx.currentTime < fanfareBis) return; verlorenStop(); k("rekord", .8, passend()); platz(.65, 1, 1.1); },
    fanfare() { if (!ctx || ctx.currentTime < fanfareBis) return; verlorenStop(); k("fanfare", .95, passend()); platz(.9, 1.2, 3.2); fanfareBis = ctx.currentTime + 3.4; },     // nur für einen echten Rekord
    kichern(pan = 0) { k("kichern", .4, { pan }); },     // Fröbelinchen kichert im Versteck, von links oder rechts
    tuer() { k("tuer", .7); },
    knall() { k("knall", .9); },
  };

  // ---------- Musik ----------
  const LIEDER = ["garten", "bauernhof", "see", "herbst", "laternen", "winter", "luft", "schlitten", "dschungel", "buero", "riff", "fw-lavendel", "fw-wiese", "fw-lagune", "fw-nacht", "endkampf", "kampf-land", "kampf-nacht", "kampf-finale"];   // 0 bis 5, 8 und 10: Laufbeat der Welten, der Rest schneller Partybeat (12 und 13 auch in Halle, Kita und Park), 15: Endkampf im Garten, 16 bis 18: Endkämpfe der Abenteuerwelten 2 bis 4, 5 und 6, 7 und 8
  let festlich = false, spielt = null;
  // Weihnachtszeit: zwei gemeinfreie Weihnachtslieder, eigens arrangiert (Flug und Boot: Deck the Halls, sonst Jingle Bells)
  const liedZu = (welt) => festlich && !(welt >= 11) ? (welt === 6 || welt === 2 ? "deck" : "jingle") : LIEDER[welt % LIEDER.length];
  function musik(welt) { spielt = welt; if (SP && an) { SP.lied(liedZu(welt), musikBus); SP.umgebung(LIEDER[welt % LIEDER.length], effektBus, .55); } }
  function musikStop() { spielt = null; if (SP) { SP.stopp(); SP.umgebung(null); } }
  function weihnachten(ja) {
    festlich = !!ja;
    if (an) { vorladen("klaenge-rennt").catch(() => {}); vorladen(liedZu(0)).catch(() => {}); }   // damit beim ersten Start gleich etwas klingt
  }

  // ---------- Weckton beim Verlieren (Audiodatei, wird beim ersten Start im Hintergrund geladen) ----------
  let weckPuffer = null, weckLaedt = null, weckQuelle = null;
  function weckLaden() {
    if (weckPuffer || weckLaedt || !ctx) return;
    weckLaedt = fetch("ton/verloren.m4a?v=1").then(r => r.arrayBuffer())
      .then(b => new Promise((ok, nein) => ctx.decodeAudioData(b, ok, nein)))   // Rückruf-Form: läuft auch auf älteren iPhones
      .then(p => { weckPuffer = p; }).catch(() => { weckLaedt = null; });
  }
  function verloren() {
    if (!ctx) return;
    verlorenStop();
    if (!weckPuffer) { weckLaden(); return; }
    const q = ctx.createBufferSource(), g = ctx.createGain();
    q.buffer = weckPuffer; g.gain.value = .7; q.connect(g); g.connect(effektBus); q.start();
    weckQuelle = { q, g };
    q.onended = () => { if (weckQuelle && weckQuelle.q === q) weckQuelle = null; };
  }
  function verlorenStop() {               // „Nochmal“, Spiel schließen oder Seite verlassen: Ton kurz ausblenden
    if (!weckQuelle) return;
    const { q, g } = weckQuelle; weckQuelle = null;
    g.gain.setTargetAtTime(0, ctx.currentTime, .03);
    try { q.stop(ctx.currentTime + .2); } catch (e) {}
  }

  // ---------- Fahrgeräusche: Wind im Flug, Motor und Wellen beim Boot, Kufen und Schellen beim Schlitten ----------
  // Das Spiel meldet in jedem Bild, was gerade fährt; wechselt das, wird das alte Geräusch weich aus- und das neue eingeblendet.
  let fahrtAktiv = null, fahrtNaechstes = 0;
  function fahrtBauen(art) {
    const bus = ctx.createGain(); bus.gain.value = 0; bus.connect(effektBus);
    bus.gain.setTargetAtTime(1, ctx.currentTime, .3);
    const setze = (p, wert, zeit = .2) => p.setTargetAtTime(wert, ctx.currentTime, zeit), D = (name) => SP.dauer(name, bus);
    if (art === "wasser") {
      const motor = D("motor"), wellen = D("wellen");
      return { art, bus, teile: [motor, wellen], schritt(s, t) {
        setze(motor.quelle.playbackRate, .85 + s * .6); setze(motor.gain.gain, .22 + s * .1); setze(wellen.gain.gain, .3 + s * .12 + Math.sin(t * 1.3) * .08);
      } };
    }
    if (art === "brunnen") {                             // Plätschern am Regenbogenbrunnen im Dorf
      const wellen = D("wellen"); return { art, bus, teile: [wellen], schritt(s, t) { setze(wellen.quelle.playbackRate, 1.5 + Math.sin(t * 2.3) * .12); setze(wellen.gain.gain, s * .34); } };
    }
    if (art === "schlitten") {
      const kufen = D("kufen"); let schelle = 0, schlag = 0;
      return { art, bus, teile: [kufen], schritt(s, t) {
        setze(kufen.gain.gain, .07 + s * .1);
        if (t >= schelle) {                              // Schellen im Trab: lang, kurz-kurz; je schneller, desto dichter
          const takt = .3 - s * .1;
          k("schelle" + Math.floor(Math.random() * 3), .1 + s * .05, { tempo: etwa(.06), wann: t + .02 }); schlag = (schlag + 1) % 3; schelle = t + takt * (schlag === 0 ? 1.4 : .8);
        }
      } };
    }
    const wind = D("wind"), propeller = D("motor");
    return { art, bus, teile: [wind, propeller], schritt(s, t) {
      setze(wind.quelle.playbackRate, .8 + s * .7 + Math.sin(t * .7) * .06); setze(wind.gain.gain, .25 + s * .2 + Math.sin(t * .9) * .04);
      setze(propeller.quelle.playbackRate, 1.7 + s * .5); setze(propeller.gain.gain, .07);
    } };
  }
  function fahrtAus() {
    if (!fahrtAktiv) return;
    const { bus, teile } = fahrtAktiv, t = ctx.currentTime; fahrtAktiv = null;
    bus.gain.cancelScheduledValues(t); bus.gain.setTargetAtTime(0, t, .12);
    for (const x of teile) { try { x.quelle.stop(t + .7); } catch (e) {} }
    setTimeout(() => bus.disconnect(), 900);
  }
  function fahrt(art, staerke = 0) {
    if (!ctx || !SP.bereit()) return;
    if ((fahrtAktiv ? fahrtAktiv.art : null) !== (art || null)) { fahrtAus(); if (art) fahrtAktiv = fahrtBauen(art); }
    if (!fahrtAktiv) return;
    const t = ctx.currentTime;
    if (t >= fahrtNaechstes) { fahrtNaechstes = t + .08; fahrtAktiv.schritt(Math.max(0, Math.min(1, staerke)), t); }
  }
  function glocke(seite = 0) { k("boje", .5, { pan: seite * .75 }); }   // Bojenglocke im Vorbeifahren, links oder rechts

  return { weihnachten, fahrt, fahrtJetzt: () => (fahrtAktiv ? fahrtAktiv.art : null), glocke, start, umschalten, istAn: () => an, musik, musikStop, verloren, verlorenStop, ...sfx,
    stand: () => ({ ctx, haupt, lied: SP && SP.ort(), umgebung: SP && SP.umOrt(), bereit: !!SP && SP.bereit() }) };
}

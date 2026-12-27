// Dramaturgie der Laufrunde: Serien, Rekord, Meilensteine, Weltwechsel, Stufenaufstieg, Anjas Auftritte, Rundenende.
// Liest den Spielstand und feiert, ändert aber weder Punkte, Sterne, Tempo noch Strecke. Zufall nur aus Math.random, nie aus RZ.
const GOLD = ["#ffd23c", "#fff0a8"], STUFE = ["#ffd23c", "#ff8fc0", "#8f7bff", "#4fd8c4"];
const MEILEN = { 500: "So weit wie fünf Fußballfelder", 1000: "Ein ganzer Kilometer", 2000: "Fünf Runden auf dem Sportplatz", 3000: "So weit, wie die Zugspitze hoch ist", 4000: "Zehn Runden auf dem Sportplatz", 5000: "So lang wie 50 Fußballfelder" };
const naechsteMeile = (m) => m < 500 ? 500 : m < 5000 ? (Math.floor(m / 1000) + 1) * 1000 : (Math.floor(m / 2000) + 1) * 2000;
const meilenText = (m) => MEILEN[m] || `${m / 400} Runden auf dem Sportplatz`;
const GREIFT = [["Hab dich", "gleich!"], ["Nur noch", "ein Stück!"], ["Warte", "doch mal!"]], AUFGEBEN = [["Puh …"], ["Na warte!"], ["Kurze", "Pause!"], ["Nicht so", "schnell!"]];
const punkteText = (n) => Math.ceil(n).toLocaleString("de-DE");

// Fortschritt der zählbaren Aufgaben: [Stand dieser Runde, Ziel, Einheit]
const ZAEHLBAR = {
  sterne25: (x) => [x.sterne, 25, "Sterne"], sterne60: (x) => [x.sterne, 60, "Sterne"], booster2: (x) => [x.R.booster, 2, "Booster"],
  meter800: (x) => [x.meter, 800, "Meter"], meter2500: (x) => [x.meter, 2500, "Meter"], ringe10: (x) => [x.R.ringe, 10, "Ringe"], tore15: (x) => [x.R.tore, 15, "Tore"],
};

export function dramaturgie(T, F, X) {
  const { S, B, A, R, GE, EP } = X, figur = new T.Vector3(), vor = new T.Vector3(), quer = new T.Vector3(), ort = new T.Vector3();
  let meile = 500, warte = [], stufeDa = 0, inSicht = false, toene = 0, linie = [], tuch = null, gezeigt = null, nah = false, flucht = 0, greift = 0, blase = null, blaseZeit = 0, blaseTraeger = null, tv = 0, winkt = 0, pech = 0, spaeter = [], rate = 1, pAlt = 0, mAlt = 0;
  const richten = () => { const y = X.yaw(); figur.copy(X.figur()); vor.set(-Math.sin(y), 0, -Math.cos(y)); quer.set(Math.cos(y), 0, -Math.sin(y)); };
  // Zwei Fontänen am Wegrand, durch die man gleich hindurchläuft
  function tor(farbe, zahl, weit = 7) {
    richten();
    for (const q of [-1, 1]) { ort.copy(figur).addScaledVector(vor, weit).addScaledVector(quer, q * 2.7); ort.y += .3; F.konfetti(ort, { farbe, zahl, kraft: 1.25, weite: .2 }); F.stoss("strahl", ort, { farbe, zahl: 5, richtung: { x: 0, y: 4.5, z: 0 }, weite: .2 }); }
  }
  const melde = (oben, unten, art, feier) => { if (warte.length < 4) warte.push({ oben, unten, art, feier, t: 0 }); };
  function linieWeg() { for (const i of linie) F.lass(i); linie = []; }
  function sagt(traeger, zeilen, dauer = 1.5) {
    if (blase) blase.removeFromParent();
    blase = X.sprechblase(zeilen); blase.scale.set(.86, .39, 1); blase.position.set(X.seite() * -.42, 2.02, 0);   // etwas zur Bildmitte, sonst steht sie halb außerhalb
    blaseTraeger = traeger; traeger.add(blase); blaseZeit = dauer;
  }
  function blaseWeg() { if (blase) blase.removeFromParent(); blase = blaseTraeger = null; blaseZeit = 0; }

  const D = {
    // Reiht eine Meldung ein. Eilige Meldungen (Anja, Booster, neuer Rekord) gehen direkt über meldung() und schieben sich davor
    melde,
    // Rundenstart, vor F.leeren()
    neu() { linieWeg(); tuch = gezeigt = null; blaseWeg(); meile = 500; warte = []; spaeter = []; stufeDa = X.stufeVon(EP()); inSicht = false; toene = 6; nah = false; flucht = greift = 0; tv = winkt = 0; pech = 0; rate = 1; pAlt = mAlt = 0; },
    // Punkte je Meter der letzten rund 40 m (Serien zählen mehr): danach stehen Ansage und Funkeln zur richtigen Zeit
    rate: () => Math.max(B.doppelt > 0 ? 2 : 1, Math.min(9, rate)),
    // andere Szene im Bild
    ruhe() { if (linie.length) linieWeg(); if (blase) blaseWeg(); if (warte.length) warte = warte.filter(w => w.t < 0); },
    // je Rechenschritt zu Fuß
    schritt(dt) {
      const p = X.punkte(), m = X.meter(), r = X.rekord();
      if (m > mAlt && m - mAlt < 3) rate += (Math.min(12, (p - pAlt) / (m - mAlt)) - rate) * Math.min(1, (m - mAlt) / 40); pAlt = p; mAlt = m;
      // Stufenaufstieg mitten im Lauf. Gutgeschrieben wird wie immer am Rundenende
      const st = X.stufeVon(EP() + Math.floor(p));
      if (st > stufeDa) { stufeDa = st; warte.unshift({ oben: `Fröbel-Stufe ${st}!`, unten: "Aufgestiegen! +50 ★", art: "ziel", t: -9, feier: () => { GE.jubel = 1.5; X.ton().stufe(); tor(STUFE, 30); F.stups(.8); F.ring({ x: 0, y: -.85, z: 0 }, { an: true, farbe: GOLD[0], von: .4, bis: 3.4, dauer: .8 }); F.stoss("stern", { x: 0, y: .4, z: 0 }, { an: true, farbe: STUFE, zahl: 16, hoch: 1.6, kraft: 1.2 }); } }); }
      if (m >= meile) { let hier = meile; while (naechsteMeile(hier) <= m) hier = naechsteMeile(hier); meile = naechsteMeile(hier); tor(GOLD, 14); F.zahl(String(hier), { x: 0, y: 1.5, z: 0 }, { an: true, farbe: "#ffd23c", gross: .4, steigt: .5, dauer: 1.2 }); X.ton().meile(); melde(`${hier.toLocaleString("de-DE")} Meter`, meilenText(hier), "ziel"); }
      // Rekord: erst eine Ansage, dann Funkeln am Wegrand und eine Tonleiter bis zum Überholen
      if (!R.jubel && r >= 400 && p < r) {
        const rest = r - p, nahe = 55 * D.rate();
        if (!inSicht && rest < Math.min(900, r * .4, Math.max(200, r * .1, nahe * 2.2))) { inSicht = true; if (rest > nahe) melde("Rekord in Sicht!", `Noch ${punkteText(rest)} Punkte`, "ziel"); }
        if (rest < nahe) {
          richten(); const k = 1 - rest / nahe;
          for (const q of [-1, 1]) { ort.copy(figur).addScaledVector(vor, 4 + Math.random() * 9).addScaledVector(quer, q * 2.6); ort.y += .2 + Math.random() * .5; F.spur("rekord" + q, "glitzer", ort, dt, 6 + k * 16, { farbe: GOLD, hoch: 1.4, gross: 1.1 + k * .5 }); }
          const n = Math.floor(rest / nahe * 6); if (n < toene) { toene = n; X.ton().leiter(5 - n, .3); }
        }
      }
      // Von einer eiligen Meldung verdrängt, bevor man sie lesen konnte: danach noch einmal, ohne die Feier
      if (gezeigt && X.meldungZeit() !== gezeigt.zeit) { if (X.meldungZeit() - gezeigt.zeit < 1500 && !(R.jubel && gezeigt.w.oben.startsWith("Rekord"))) warte.unshift({ ...gezeigt.w, feier: null, t: Math.min(0, gezeigt.w.t) }); gezeigt = null; }
      for (const w of warte) w.t += dt;
      if (warte.length && X.frei()) { const w = warte.shift(); if (w.t < 9) { X.meldung(w.oben, w.unten, w.art); gezeigt = { w, zeit: X.meldungZeit() }; if (w.feier) w.feier(); } }
      D.verfolgung(dt);
    },
    // ---------- Rekord ----------
    // Lichterkette quer über den Weg an der Fahne; stelle(x) gibt den Weltpunkt in x Metern neben der Mitte
    fahne(netz, nr, s, stelle) { linieWeg(); tuch = { netz, nr, s, t: 0 }; netz.scale.setScalar(.01); for (let i = -3; i <= 3; i++) { const o = stelle(i * .85); linie.push(F.halte(i % 2 ? "glitzer" : "stern", { x: o[0], y: o[1] + .3, z: o[2] }, { an: false, farbe: GOLD[Math.abs(i) % 2], gr: i % 2 ? [.3, .46] : [.24, .3], drall: 1.5 })); } },
    rekord() { tor(STUFE, 26); warte = warte.filter(w => !w.oben.startsWith("Rekord")); },
    // je Bild: die Fahne springt auf, die Lichterkette geht aus, sobald man hindurch ist
    fahneBild(dt) {
      if (!tuch) return; tuch.t += dt; const k = Math.min(1, tuch.t / .4), u = k - 1;
      tuch.netz.scale.setScalar(Math.max(.01, 1 + 2.7 * u * u * u + 1.7 * u * u));
      if (k === 1 && (S.idx > tuch.nr || S.idx === tuch.nr && S.s > tuch.s + 4)) { linieWeg(); tuch = null; }
    },
    // ---------- Welt ----------
    welt(farben) { tor(farben, 22, 9); GE.jubel = Math.max(GE.jubel, 1.1); },
    // ---------- Serie ----------
    serie(faktor) { X.ton().serie(faktor); },
    serieWeg(k) { if (k >= 10) X.ton().serieWeg(); },
    glanz: () => R.kombo < 10 ? 0 : Math.min(.8, .2 * Math.floor(R.kombo / 10)),     // Farbspur hinter der Figur wird mit der Serie kräftiger
    // ---------- Anja ----------
    verfolgung() {
      if (A.nah !== nah) { nah = A.nah; if (nah) { flucht = 0; greift = 0; winkt = 1.3; } else if (!B.schubs && !(B.ruhe > 0)) { flucht = 1.6; GE.freude = .5; X.ton().kichern(); sagt(X.anja().gruppe, wahl(AUFGEBEN), 1.5); } }
      if (nah && !B.schubs && !R.anjaPhase && greift === 0 && A.abstand < 5 && A.zeit < 2.6) { greift = 2.2; sagt(X.anja().gruppe, wahl(GREIFT), 1.6); }
    },
    // nur fürs Bild: beim Aufgeben bleibt sie noch kurz sichtbar stehen, bevor sie zurückfällt
    abstand: (a) => flucht > 0 && !B.schubs ? Math.min(a, 3.5 + Math.max(0, .75 - flucht) * 11) : a,
    // nach der Laufhaltung, je Bild: Auftritt (winkt), Zugreifen (beide Arme nach vorn), Aufgeben (Hände auf die Knie)
    anja(dt, a, lauft) {
      D.fahneBild(dt);
      if (blaseZeit > 0 && (blaseZeit -= dt) <= 0) blaseWeg();
      if (blase) { const k = Math.min(1, blaseZeit / .2, 1); blase.material.opacity = k; if (!lauft) blaseWeg(); }
      if (!lauft || B.schubs) { tv = 0; return; }
      tv += dt;
      if (flucht > 0) {
        flucht -= dt; const w = Math.min(1, (1.6 - flucht) / .25, Math.max(0, flucht) / .2);
        a.k.rotation.x -= .55 * w; a.arme.forEach((m, i) => { m.oben.rotation.x += (.75 - m.oben.rotation.x) * w; m.unten.rotation.x += (.25 - m.unten.rotation.x) * w; });
        a.beine.forEach((b, i) => { b.oben.rotation.x += ((i ? .25 : -.15) - b.oben.rotation.x) * w; b.unten.rotation.x += (-.3 - b.unten.rotation.x) * w; });
        if (a.gruppe.visible) { const g = a.gruppe.position; F.spur("puste", "rauch", { x: g.x, y: g.y + 1.2, z: g.z }, dt, 5, { farbe: "#ffffff", gross: .5, kraft: .5 }); }
      } else if (greift > 0) {
        greift -= dt; const w = Math.min(1, (2.2 - greift) / .2, Math.max(0, greift) / .25) || 0;
        a.arme.forEach((m, i) => { m.oben.rotation.x += (1.45 + Math.sin(tv * 16 + i * 3) * .22 - m.oben.rotation.x) * w; m.unten.rotation.x += (.25 - m.unten.rotation.x) * w; });
      } else if (nah && winkt > 0 && A.abstand < 6.5) {
        winkt -= dt;
        const m = a.arme[0]; m.oben.rotation.x = 2.7; m.oben.rotation.z = Math.sin(tv * 13) * .35; m.unten.rotation.x = .35;
      }
      if (nah && a.gruppe.visible) { const g = a.gruppe.position; F.spur("anja", "rauch", { x: g.x, y: g.y + .1, z: g.z }, dt, 9, { farbe: ["#ffe9d2", "#ffd6e2"], gross: .75, kraft: .8 }); }
    },
    // ---------- Rundenende ----------
    // t = Sekunden seit dem Aufprall. Purzelt weich um und schaukelt aus, statt hart liegen zu bleiben
    taumeln(t, k, seite) {
      const w = Math.min(1, t / .3), aus = Math.exp(-t * 2.2);
      k.rotation.z = (.42 * w + Math.sin(t * 13) * .3 * aus * w) * seite; k.rotation.y = Math.sin(t * 6) * .3 * w;
    },
    schluss(dt, sz) {
      const alt = pech; pech = sz.t; const bei = (z) => alt < z && pech >= z; if (alt > pech || pech - alt > .5) return;   // neu begonnen oder abgekürzt
      const o = X.figur(); ort.set(o.x, o.y + (sz.art === "anja" ? 2.1 : 1.3), o.z);
      if (sz.art === "anja") { if (bei(.65)) { X.ton().kichern(); F.stoss("herz", ort, { farbe: ["#ff7aa2", "#ffb3d1", "#ff5f7e"], zahl: 7, hoch: 1.8, kraft: 1.1 }); } if (bei(1.05)) F.stoss("herz", ort, { farbe: ["#ff7aa2", "#ffd0e4"], zahl: 4, hoch: 1.8 }); return; }
      if (bei(.42)) { X.ton().kichern(); F.stoss(sz.art === "hecke" ? "blatt" : "krume", ort, { farbe: sz.art === "hecke" ? ["#8fcf4a", "#5fae4e", "#c5e06a"] : ["#ff9ab8", "#8fd8ff", "#ffd98a"], zahl: 14, hoch: 1.5, kraft: .9 }); }
      if (bei(.8)) F.stoss("rauch", ort, { farbe: "#ffffff", zahl: 4, kraft: .5, gross: .8 });
    },
    // Ergebnis steht: Konfetti neben der Figur, wenn es etwas zu feiern gibt
    ergebnis({ rekord, stufe, aufgaben }) {
      const n = (rekord ? 2 : 0) + (stufe ? 2 : 0) + (aufgaben ? 1 : 0);
      for (let i = 0; i < Math.min(4, n); i++) spaeter.push({ t: .7 + i * .45, q: i % 2 ? 1 : -1 });
    },
    leerlauf(dt) { if (!spaeter.length) return; for (const s of spaeter) s.t -= dt; if (spaeter[0].t <= 0) { const s = spaeter.shift(); richten(); ort.copy(figur).addScaledVector(quer, s.q * 1.8); ort.y += 1; F.konfetti(ort, { farbe: STUFE, zahl: 30 }); } },
    // Genau ein nächster erreichbarer Schritt für die Ergebnisseite, am weitesten gediehen zuerst; null, wenn nichts passt.
    // { art: "aufgabe" | "stufe" | "rekord" | "dorf", titel, rest, anteil 0..1 }
    // x: { punkte, rekord, neuerRekord, erfahrung, sterne, meter, konto, aufgaben } nach dem Gutschreiben der Runde
    naechster(x) {
      const l = [], dazu = (art, titel, ist, soll, rest) => { const anteil = Math.max(0, Math.min(.99, ist / soll)); l.push({ art, titel, rest, anteil }); };
      for (const a of x.aufgaben) { const z = ZAEHLBAR[a.id] && ZAEHLBAR[a.id]({ sterne: x.sterne, meter: x.meter, R }); if (z && z[0] < z[1]) dazu("aufgabe", a.text, z[0], z[1], `${Math.floor(z[0]).toLocaleString("de-DE")} von ${z[1].toLocaleString("de-DE")} ${z[2]}`); }
      const ep = x.erfahrung % X.JE_STUFE; dazu("stufe", `Fröbel-Stufe ${X.stufeVon(x.erfahrung) + 1}`, ep, X.JE_STUFE, `Noch ${punkteText(X.JE_STUFE - ep)} Punkte`);
      if (!x.neuerRekord && x.rekord >= x.punkte && x.punkte > 0 && x.punkte >= x.rekord * .6) dazu("rekord", "Dein Rekord", x.punkte, x.rekord, `Es fehlten ${punkteText(x.rekord - x.punkte + 1)} Punkte`);
      const d = x.konto.dorf && x.konto.dorf.ziel; if (d && d.p > 0 && x.konto.sterne < d.p) dazu("dorf", `${d.n} im Dorf`, x.konto.sterne, d.p, `${x.konto.sterne.toLocaleString("de-DE")} von ${d.p.toLocaleString("de-DE")} ★`);
      return l.sort((a, b) => b.anteil - a.anteil)[0] || null;
    },
  };
  const wahl = (l) => l[Math.floor(Math.random() * l.length)];
  return D;
}

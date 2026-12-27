// Eingerechnetes Licht: weiche Schatten, Verschattung in Ecken und Farbabglanz der Nachbarflächen, auf dem PC vorberechnet (werkzeug/backen.mjs)
// und als licht/<datei>.json ausgeliefert. Werte je Ecke werden beim Laden in die Eckenfarben gerechnet, Boden und Rückwand bekommen je eine kleine Lichtkarte.
// Passt die Prüfsumme nicht zur Geometrie, bleibt der Raum ohne eingerechnetes Licht. ?ohnelicht=1 schaltet es ab (braucht das Rechenwerkzeug).
let S = null;
export const STUFE = 200;   // Wert 200 = offen beleuchtet, darunter Schatten, darüber Abglanz vom Fenster
export function gebacken(T) {
  if (S) return S;
  const AUS = /[?&]ohnelicht=1/.test(location.search), RAEUME = {}, dateien = {}, DATEN = {}, WAENDE = {};
  const WEISS = (() => { const t = new T.DataTexture(new Uint8Array([STUFE, STUFE, STUFE, 255]), 1, 1); t.needsUpdate = true; return t; })();
  const WAND = { uWand: { value: WEISS }, uWandO: { value: new T.Vector4(0, 0, 1, 1) }, uWandZ: { value: -999 } };   // Karte der Rückwand des gerade gezeigten Raums

  // Eckenzahl, Dreiecke und drei gewichtete Summen der Orte: jede verschobene, neue oder umsortierte Form ändert sie
  function summe(g) {
    const p = g.attributes.position, a = p.array, s = [0, 0, 0]; for (let i = 0, k = 0; k < p.count; k++) { const w = 1 + k % 7; s[0] += a[i++] * w; s[1] += a[i++] * w; s[2] += a[i++] * w; }
    return [p.count, g.index ? g.index.count : 0, ...s.map((x) => Math.round(x * 100) / 100)];
  }
  const passt = (a, b) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= (i < 2 ? 0 : .15));
  // Drei Farbkanäle nacheinander, je Zeichen ein Unterschied zum vorigen Wert (−31 … 31, mal q)
  function lesen(t, n, q) {
    const d = new Uint8Array(n * 3); let i = 0;
    for (let c = 0; c < 3; c++) for (let k = 0, w = STUFE; k < n; k++) { let z = t.charCodeAt(i++); if (z === 126) z = 92; w += (z - 71) * q; d[k * 3 + c] = w; }
    return d;
  }
  function karte(k) {
    const d = lesen(k.d, k.w * k.h, 1), p = new Uint8Array(k.w * k.h * 4); for (let i = 0; i < k.w * k.h; i++) { p[i * 4] = d[i * 3]; p[i * 4 + 1] = d[i * 3 + 1]; p[i * 4 + 2] = d[i * 3 + 2]; p[i * 4 + 3] = 255; }
    const t = new T.DataTexture(p, k.w, k.h); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t;
  }
  // Die Räume der Bonuslevel braucht erst die Walze: ihre Karten (rund 680 KB) laden nach dem Menü, damit sie den Start nicht bremsen
  const nachher = new Promise((ok) => { addEventListener("spiel-bereit", ok, { once: true }); setTimeout(ok, 20000); });
  const holen = (datei) => dateien[datei] ||= AUS ? Promise.resolve({}) : nachher.then(() => fetch(new URL(`licht/${datei}.json?v=2`, import.meta.url), { priority: "low" })).then((r) => r.ok ? r.json() : {}).catch(() => ({})).then((d) => DATEN[datei] = d);
  function anlegen(r, liste) {
    if (r.fertig || !liste) return !!r.fertig;
    const sum = r.netze.map((m) => summe(m.geometry)), e = liste.find((e) => e.netze.length === sum.length && e.netze.every((n, i) => passt(n.p, sum[i]))); if (!e) return false;
    e.netze.forEach((n, i) => {
      const c = r.netze[i].geometry.attributes.color, d = lesen(n.d, c.count, 4), a = c.array;
      for (let k = 0; k < d.length; k++) a[k] *= d[k] / STUFE; c.needsUpdate = true;
    });
    if (e.boden && r.boden) r.boden.netz.lichtkarte(karte(e.boden), r.boden.feld);
    if (e.wand && r.wand) WAENDE[r.licht || r.name] = { t: karte(e.wand), z: r.wand.z, f: r.wand.feld };
    r.fertig = true; for (const m of r.ruhig) m.castShadow = false; return true;
  }
  return S = {
    WAND, RAEUME, summe,
    // Raum anmelden. netze: verschmolzene Netze aus Bau, die sich nie bewegen. Wahlweise:
    // boden { netz, feld: [x0, z0, Breite, Tiefe], farbe }, wand { z, feld: [x0, y0, Breite, Höhe] }, fenster: leuchtende Netze (geben Licht ab),
    // ruhig: Netze, deren Echtzeitschatten danach entfällt, licht: Name aus LICHT, datei: mehrere Räume in einer Datei
    // Nur fürs Rechnen: werfer: Netze, die Schatten werfen, selbst aber keine Werte bekommen, grund: Farbe des Bodens bei y = 0, wenn es keine Bodenkarte gibt,
    // wurzel: Bezug für Lage und Lichtrichtung, lichtwerte: eigener Eintrag nach Art von LICHT. Ist die Datei schon da (await laden(datei)), gilt alles sofort, sonst sobald sie kommt.
    raum(name, o) {
      const r = RAEUME[name] = { name, datei: name, licht: name, ruhig: [], fenster: [], ...o };
      if (DATEN[r.datei]) anlegen(r, DATEN[r.datei][name]); else holen(r.datei).then((d) => anlegen(r, d[name])); return r;
    },
    // Weitere Kopien derselben Netze (clone teilt sich die Geometrie): Echtzeitschatten ebenfalls abschalten
    ruhig(name, m) { const r = RAEUME[name]; if (r.fertig) m.castShadow = false; else r.ruhig.push(m); },
    laden: holen,
    // Gemalte Rückwandkarte statt einer gerechneten: name wie in LICHT, z = Ebene der Wand, f = [x0, y0, Breite, Höhe]
    male(name, t, z, f) { WAENDE[name] = { t, z, f }; },
    wand(name) { const w = WAENDE[name]; WAND.uWand.value = w ? w.t : WEISS; WAND.uWandZ.value = w ? w.z : -999; if (w) WAND.uWandO.value.set(w.f[0], w.f[1], 1 / w.f[2], 1 / w.f[3]); },
    WEISS,
  };
}

// Anonyme Zählung für „Fröbelinchen rennt“: welche Level gestartet, beendet und abgebrochen werden, welche Ziele fallen, wo es ruckelt.
// Verschickt werden nur Summen je Level (Datenbank: Tagessummen, siehe zaehlung-supabase.sql). Kein Name, kein Konto, keine Kennung, kein Token, nichts im Speicher des Browsers.
// Der Schalter auf datenschutz.html („skipgc“) gilt auch hier. Ein Fehler darf das Spiel nie stören: alles ist abgefangen, nach dem ersten Fehlschlag ist für diesen Besuch Schluss.
export function zaehlung({ db, handy }) {
  const lokal = (h) => /^(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(h);
  let tot = lokal(location.hostname) && !lokal(new URL(db.url).hostname);   // beim Basteln am eigenen Rechner nie in die echten Zahlen schreiben
  let summen = {}, offen = null, runde = null;           // offen: { level, bilder, zeit, ziele, weg }, runde: "an" oder "weg" (schon als verlassen gezählt)
  const widerspruch = () => { try { return localStorage.getItem("skipgc") === "t"; } catch (e) { return true; } };
  const plus = (level, was) => { if (tot || widerspruch()) return; const l = summen[level] ||= {}; l[was] = Math.min(99, (l[was] || 0) + 1); };
  const sicher = (f) => (...a) => { if (tot) return; try { f(...a); } catch (e) { tot = true; } };

  function auf(level) { offen = { level, bilder: 0, zeit: 0, ziele: {}, weg: false }; plus(level, "gestartet"); }
  function zu(wie) {
    const o = offen; offen = null; if (!o || o.weg) return;
    plus(o.level, wie);
    if (o.zeit < 5) return;                              // zu kurz für eine Aussage über die Bildrate
    const fps = Math.round(o.bilder / o.zeit); plus(o.level, fps < 30 ? "bild_unter30" : fps < 45 ? "bild_30_45" : fps <= 55 ? "bild_45_55" : "bild_ueber55");
  }
  function senden() {
    if (tot || !Object.keys(summen).length) return;
    const p_zahlen = summen; summen = {}; if (widerspruch()) return;
    fetch(`${db.url}/rest/v1/rpc/zaehlen`, { method: "POST", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
      headers: { apikey: db.key, "Content-Type": "application/json" }, body: JSON.stringify({ p_geraet: handy ? "handy" : "pc", p_zahlen }) })
      .then(r => { if (!r.ok) tot = true; }, () => { tot = true; });
  }
  // Seite wird verlassen. Kommt sie aus dem Zwischenspeicher zurück, zählt das Angefangene nicht noch einmal
  const verlassen = sicher(() => {
    if (runde === "an") { plus("lauf", "abgebrochen"); runde = "weg"; }
    if (offen && !offen.weg) { const l = offen.level; zu(l === "dorf" ? "beendet" : "abgebrochen"); offen = { level: l, weg: true }; }
    senden();
  });
  addEventListener("pagehide", verlassen);
  // App gewechselt oder Bildschirm aus: nur abschicken, was schon feststeht. Kommt niemand zurück, fehlt dem Level das Ende
  document.addEventListener("visibilitychange", sicher(() => { if (document.hidden) senden(); }));

  return {
    // je Bild: level = Kennung des Levels, „welt0“ bis „welt7“ auf der Laufstrecke, „dorf“ oder null (Menü, Pause)
    bild: sicher((echt, level) => {
      if (!level) { if (offen && offen.level === "dorf") { zu("beendet"); senden(); } return; }
      if (!offen || offen.level !== level) {
        zu("beendet");                                   // in die nächste Welt oder ins Sonderlevel gelaufen
        if (level !== "dorf" && !runde) { runde = "an"; plus("lauf", "gestartet"); }
        auf(level);
      } else if (echt < .3 && !offen.weg) { offen.bilder++; offen.zeit += echt; }   // längere Lücken sind Pausen
    }),
    ziel: sicher((stufe) => { if (!offen || offen.weg || offen.ziele[stufe] || (stufe !== 1 && stufe !== 2)) return; offen.ziele[stufe] = true; plus(offen.level, "ziel" + stufe); }),
    gelandet: sicher(() => zu("beendet")),               // Sonderlevel zu Ende gespielt
    ende: sicher((abbruch) => {                          // Runde vorbei: abgebrochen oder gegen etwas gelaufen
      if (runde === "an") plus("lauf", abbruch ? "abgebrochen" : "beendet"); runde = null;
      zu(abbruch || offen && !/^welt/.test(offen.level) ? "abgebrochen" : "rundenende"); senden();
    })
  };
}

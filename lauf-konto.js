// Spielerkonten für „Fröbelinchen rennt“ (Supabase Auth ohne Bibliothek).
// Benutzername + Passwort; der Name wird intern zu <kennung>@spieler.colorgraphy.de (es gehen nie E-Mails raus).
// Der Spielstand liegt in der Tabelle „spieler“ und wird mit dem localStorage des Geräts abgeglichen.

const DOMAIN = "@spieler.colorgraphy.de";
const SITZUNG = "froebelinchen-sitzung", GEHOERT = "froebelinchen-konto-id", KNAME = "froebelinchen-konto-name", ZEIT = "froebelinchen-rennt-stand-zeit";
// Letzter gemeinsamer Stand mit dem Server, und Stände, die beim Verlassen der Seite losgeschickt wurden, ohne dass eine Antwort kam
const BASIS = "froebelinchen-rennt-stand-basis", GESENDET = "froebelinchen-rennt-stand-gesendet";
// Was zum Spielstand gehört (Kurzname → localStorage-Schlüssel). Qualität und Ton bleiben je Gerät.
const TEILE = { erfahrung: "froebelinchen-rennt-erfahrung", rekord: "froebelinchen-rennt-rekord", konto: "froebelinchen-rennt-konto",
  aufgaben: "froebelinchen-rennt-aufgaben", figur: "froebelinchen-rennt-figur", tutorial: "froebelinchen-rennt-tutorial" };
const NAME_OK = /^[A-Za-zÄÖÜäöüß0-9 ._-]{3,16}$/;
const SPERRE = ["arsch", "fick", "fotze", "hure", "nazi", "hitler", "wichs", "schlampe", "spast", "missgeburt", "fuck", "shit", "bitch", "cunt", "nigg", "porn", "admin"];

// muss genau zu spieler_kennung() in konten-supabase.sql passen
export const kennung = (name) => "s-" + name.replace(/\s+/g, " ").trim().replace(/[ÄÖÜ]/g, (c) => c.toLowerCase()).toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[ ._-]+/g, "-");
const normName = (n) => n.replace(/\s+/g, " ").trim();
function nameFehler(n) {
  if (n.length < 3 || n.length > 16) return "Der Name muss 3 bis 16 Zeichen lang sein.";
  if (!NAME_OK.test(n) || !/[A-Za-zÄÖÜäöüß0-9]/.test(n)) return "Bitte nur Buchstaben, Zahlen, Leerzeichen, Punkt, _ und -.";
  if (SPERRE.some((w) => n.toLowerCase().replace(/[\s._-]/g, "").includes(w))) return "Bitte einen anderen Namen wählen.";
  return "";
}

const lesen = (k) => { try { const x = localStorage.getItem(k); return x === null ? undefined : JSON.parse(x); } catch (e) { return undefined; } };
const setzen = (k, v) => { try { if (v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// Schutz gegen automatische Anmeldeversuche: Cloudflare Turnstile. Der Websiteschlüssel ist öffentlich, leer = abgeschaltet.
// Reihenfolge: erst diese Fassung mit Schlüssel online, dann in Supabase „Enable CAPTCHA protection“ einschalten, sonst kommt niemand mehr herein.
const CAPTCHA = "0x4AAAAAAHM_rcUPbLO7ZbJb";
let pruefung = null;
const pruefungLaden = () => pruefung || (pruefung = new Promise((ok, nein) => {
  const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
  s.onload = () => ok(window.turnstile); s.onerror = () => { pruefung = null; s.remove(); nein(new Error("Prüfung lädt nicht")); };
  document.head.append(s);
}));

export function kontoStarten({ db, rahmen }) {
  let sitzung = lesen(SITZUNG) || null, offen = false, timer = null, laeuft = null, geprueft = 0, reihe = Promise.resolve(), neuMelden = null, darfNeu = () => true;

  async function auth(pfad, body) {
    const r = await fetch(`${db.url}/auth/v1/${pfad}`, { method: "POST", headers: { apikey: db.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { const e = new Error(j.msg || j.error_description || j.message || j.error || "Fehler " + r.status); e.status = r.status; e.code = j.error_code || j.code || j.error; throw e; }
    return j;
  }
  function sitzungMerken(j, name) {
    if (!j.access_token) throw new Error("Keine Sitzung erhalten (ist „Confirm email“ in Supabase noch an?)");
    sitzung = { at: j.access_token, rt: j.refresh_token, bis: Date.now() + (j.expires_in || 3600) * 1000 - 60000, id: j.user && j.user.id, name };
    setzen(SITZUNG, sitzung);
  }
  async function erneuern() {
    const j = await auth("token?grant_type=refresh_token", { refresh_token: sitzung.rt });
    sitzungMerken(j, sitzung.name);
  }
  // Anfrage an die Datenbank mit Anmeldung; bei abgelaufener Sitzung einmal erneuern
  async function rest(pfad, opt = {}, nochmal = true) {
    if (!sitzung) throw Object.assign(new Error("Nicht angemeldet"), { status: 401 });
    if (Date.now() > sitzung.bis) await erneuern();
    const r = await fetch(`${db.url}/rest/v1/${pfad}`, { ...opt, headers: { apikey: db.key, Authorization: `Bearer ${sitzung.at}`, "Content-Type": "application/json", ...(opt.headers || {}) }, cache: "no-store" });
    if (r.status === 401 && nochmal) { await erneuern(); return rest(pfad, opt, false); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) throw Object.assign(new Error((j && j.message) || "Fehler " + r.status), { status: r.status });
    return j;
  }

  const lokalerStand = () => { const s = {}; for (const [k, key] of Object.entries(TEILE)) { const v = lesen(key); if (v !== undefined) s[k] = v; } s.zeit = +lesen(ZEIT) || 0; return s; };
  const standSchreiben = (s) => { for (const [k, key] of Object.entries(TEILE)) setzen(key, s[k]); setzen(ZEIT, +s.zeit || 0); };
  // Fröbeldorf: je Gebäude die höhere Stufe
  function dorfVereinen(a, b) {
    if (!a && !b) return {}; const h = {}; for (const d of [a, b]) for (const [k, n] of Object.entries((d && d.h) || {})) h[k] = Math.max(h[k] || 0, +n || 0);
    const beste = {}, hb = [a, b].map((d) => (d && d.haus) || {}); for (const d of [a, b]) for (const [k, n] of Object.entries((d && d.zeiten) || {})) if (+n > 0) beste[k] = Math.min(beste[k] || 1e9, +n);
    return { dorf: { ...b, ...a, h, zeiten: beste, haus: { ...hb[1], ...hb[0], k: { ...hb[1].k, ...hb[0].k }, b: [...new Set([...(hb[1].b || []), ...(hb[0].b || [])])] }, herz: Math.max(+(a && a.herz) || 0, +(b && b.herz) || 0) } };
  }
  // Abenteuer: je Strecke gilt das bessere Ergebnis (Bits der Kerzen), Gesehenes bleibt gesehen
  function abenteuerVereinen(a, b) {
    const ding = (o) => (o && typeof o === "object" && !Array.isArray(o) ? o : null), zahl = (w, m) => (+w > 0 ? +w & m : 0); a = ding(a); b = ding(b); if (!a && !b) return {};
    const sammeln = (feld, art, tun) => { const aus = {}; for (const q of [a, b]) for (const [n, w] of Object.entries((q && ding(q[feld])) || {})) if (art.test(n)) aus[n] = tun(aus[n] || 0, w); return aus; };   // nur echte Kennungen, kaputte Werte zählen als 0
    const k = sammeln("k", /^w\d{1,2}-[a-z0-9]{1,12}$/, (x, w) => x | zahl(w, 7)), filme = sammeln("filme", /^w\d{1,2}$/, (x, w) => Math.max(x, zahl(w, 3)));
    const aus = { ...b, ...a, k, film: Math.max(zahl(a && a.film, 3), zahl(b && b.film, 3)) }; delete aus.filme; if (Object.keys(filme).length) aus.filme = filme; return { abenteuer: aus };
  }
  // Talentbaum: je Talent die höhere Stufe, das Meistertalent vom ersten Stand
  function talenteVereinen(a, b) {
    const ta = a && a.talente, tb = b && b.talente; if (!ta && !tb) return {};
    const t = {}; for (const q of [ta, tb]) for (const [k, n] of Object.entries(q || {})) t[k] = Math.max(t[k] || 0, +n || 0);
    const m = (a && a.meister) || (b && b.meister); return m ? { talente: t, meister: m } : { talente: t };
  }
  // alter Gerätestand ohne Konto + Kontostand: von allem das Bessere behalten
  function vereinen(a, b) {
    const ka = a.konto || {}, kb = b.konto || {};
    return { ...b, ...a,
      erfahrung: Math.max(+a.erfahrung || 0, +b.erfahrung || 0), rekord: Math.max(+a.rekord || 0, +b.rekord || 0),
      konto: { ...kb, ...ka, sterne: Math.max(+ka.sterne || 0, +kb.sterne || 0), figuren: [...new Set([...(ka.figuren || []), ...(kb.figuren || [])])], ...dorfVereinen(ka.dorf, kb.dorf), ...abenteuerVereinen(ka.abenteuer, kb.abenteuer), ...talenteVereinen(ka, kb) },
      tutorial: !!(a.tutorial || b.tutorial), zeit: Date.now() };
  }

  // ---------- Abgleich: gespielt werden darf auf mehreren Geräten, auch abwechselnd bei offener Seite ----------
  // Jeder Stand auf dem Server trägt in „ahn“ die Zeiten der Stände, die in ihm stecken. Daran erkennt das Gerät, was der Server schon von ihm hat.
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const gesendete = () => { const l = lesen(GESENDET); return Array.isArray(l) ? l : []; };
  const ahnen = (...st) => [...new Set(st.flatMap((x) => (x ? [+x.zeit || 0, ...(x.ahn || [])] : [])).filter(Boolean))].sort((a, b) => b - a).slice(0, 100);
  const mitAhnen = (s, ...weitere) => ({ ...s, ahn: ahnen(lesen(BASIS), ...gesendete(), ...weitere).filter((z) => z !== s.zeit) });
  function basisVon(server) {
    const drin = new Set([+server.zeit || 0, ...(server.ahn || [])]);
    const g = gesendete().find((x) => drin.has(x.zeit)), b = lesen(BASIS); if (g) return g;
    return b && server.ahn && !drin.has(b.zeit) ? undefined : b;   // der Server kennt unseren letzten Stand nicht mehr: ein anderes Gerät hat ihn überschrieben
  }
  // Beide Seiten haben sich seit dem gemeinsamen Stand geändert: Zuwächse zusammenzählen, Käufe vereinigen, sonst gilt, was hier geändert wurde
  function zusammen(lokal, server, basis) {
    const kl = lokal.konto || {}, ks = server.konto || {}, kb = basis.konto || {}, zahl = (x) => +x || 0, liste = (x) => (Array.isArray(x) ? x : []);
    const plus = (l, s, b) => Math.max(0, zahl(s) + zahl(l) - zahl(b)), beide = (l, s) => [...new Set([...liste(s), ...liste(l)])];
    const wahl = (l, s, b) => { const aus = { ...s }; for (const k of Object.keys(l)) if (!gleich(l[k], b[k])) aus[k] = l[k]; return aus; };
    const konto = { ...wahl(kl, ks, kb), sterne: plus(kl.sterne, ks.sterne, kb.sterne), figuren: beide(kl.figuren, ks.figuren), besitz: beide(kl.besitz, ks.besitz) };
    if (kl.dorf || ks.dorf) Object.assign(konto, gleich(kl.dorf, kb.dorf) ? dorfVereinen(ks.dorf, kl.dorf) : dorfVereinen(kl.dorf, ks.dorf));
    if (kl.abenteuer || ks.abenteuer) Object.assign(konto, abenteuerVereinen(kl.abenteuer, ks.abenteuer));
    Object.assign(konto, kl.meister !== kb.meister ? talenteVereinen(kl, ks) : talenteVereinen(ks, kl));
    // Aufgaben fangen von vorn an, wenn alle geschafft sind: dann zählt die neue Liste
    const ab = liste(basis.aufgaben), al = liste(lokal.aufgaben), as = liste(server.aufgaben), vonVorn = ab.some((x) => !al.includes(x));
    return { ...wahl(lokal, server, basis), konto, aufgaben: vonVorn ? al : [...new Set([...as, ...al.filter((x) => !ab.includes(x))])],
      erfahrung: Math.max(zahl(server.erfahrung), plus(lokal.erfahrung, server.erfahrung, basis.erfahrung)), rekord: Math.max(zahl(lokal.rekord), zahl(server.rekord)),
      tutorial: !!(lokal.tutorial || server.tutorial), zeit: Date.now() };
  }
  // Der Stand vom Server gilt, im Abenteuer bleibt aber Geschafftes und Gesehenes: ein Gerät mit alter Fassung kennt „filme“ nicht und kann dort Älteres hochladen
  function geholt(server, lokal) { const a = (lokal.konto || {}).abenteuer; return a ? { ...server, konto: { ...server.konto, ...abenteuerVereinen((server.konto || {}).abenteuer, a) } } : server; }
  const uebernehmen = (s) => { standSchreiben(s); if (neuMelden) neuMelden(lokalerStand()); };
  const ungespeichert = () => { const b = lesen(BASIS); return !b || (+lesen(ZEIT) || 0) !== b.zeit; };

  async function senden(s) {
    setzen(GESENDET, [s, ...gesendete().filter((g) => g.zeit !== s.zeit)].slice(0, 4));   // kommt keine Antwort, kann der Stand trotzdem angekommen sein
    await rest("rpc/stand_speichern", { method: "POST", body: JSON.stringify({ p_stand: s }) });
    setzen(BASIS, s); setzen(GESENDET, undefined);
    offen = ungespeichert();                            // während des Hochladens kann schon wieder etwas dazugekommen sein
  }
  // Stand vom Server holen, mit dem Gerät zusammenführen und bei Bedarf hochladen
  async function abgleichen() {
    const fuer = sitzung && sitzung.id, zeilen = await rest(`spieler?select=name,stand&id=eq.${fuer}`);
    if (!zeilen || !zeilen.length) throw Object.assign(new Error("Kein Spielerkonto gefunden"), { status: 401 });
    if (!sitzung || sitzung.id !== fuer) return;         // inzwischen abgemeldet
    const server = { ...(zeilen[0].stand || {}) }, gehoert = lesen(GEHOERT); server.zeit = +server.zeit || 0;
    let hoch = null;
    if (gehoert === fuer) {
      const lokal = lokalerStand(), basis = basisVon(server);
      const hierNeu = !basis || lokal.zeit !== basis.zeit, dortNeu = !basis || server.zeit !== basis.zeit;
      if (dortNeu && server.zeit !== lokal.zeit && !darfNeu()) { offen = true; clearTimeout(timer); timer = setTimeout(() => hochladen().catch(() => {}), 20000); return; }   // gerade ungünstig (Dorf offen): später
      if (!server.zeit) hoch = mitAhnen(lokal);
      else if (server.zeit === lokal.zeit) { if (!basis) uebernehmen(server); }
      else if (!basis) {                                // Stand aus der Zeit vor diesem Abgleich: der jüngere gilt, Käufe von beiden
        const v = vereinen(lokal, server), j = lokal.zeit > server.zeit ? lokal : server;
        const s = { ...v, ...j, konto: { ...v.konto, ...(j.konto || {}), figuren: v.konto.figuren, besitz: [...new Set([...((server.konto || {}).besitz || []), ...((lokal.konto || {}).besitz || [])])], ...dorfVereinen((j.konto || {}).dorf, v.konto.dorf), ...abenteuerVereinen((j.konto || {}).abenteuer, v.konto.abenteuer), ...talenteVereinen(j.konto, v.konto) }, erfahrung: v.erfahrung, rekord: v.rekord, zeit: Date.now() };
        uebernehmen(s); hoch = mitAhnen(s, server, lokal);
      } else if (hierNeu && dortNeu) { const s = zusammen(lokal, server, basis); uebernehmen(s); hoch = mitAhnen(s, server, lokal); }
      else if (hierNeu) hoch = mitAhnen(lokal, server);
      else if (dortNeu) uebernehmen(geholt(server, lokal));
    } else if (!gehoert) {             // Gerät hat noch Spielstand aus der Zeit vor den Konten
      const s = vereinen(lokalerStand(), server); uebernehmen(s); hoch = mitAhnen(s, server);
    } else { setzen(GESENDET, undefined); uebernehmen(server); }     // vorher war hier jemand anderes angemeldet
    sitzung.name = zeilen[0].name; setzen(SITZUNG, sitzung);
    setzen(GEHOERT, sitzung.id); setzen(KNAME, sitzung.name);
    try { localStorage.setItem("froebelinchen-name", sitzung.name); } catch (e) {}
    geprueft = Date.now();
    if (hoch) await senden(hoch); else { setzen(BASIS, server); setzen(GESENDET, undefined); offen = false; }
  }
  // immer nur ein Abgleich gleichzeitig
  function hochladen() { if (!sitzung) return Promise.resolve(); const p = reihe.then(() => sitzung && abgleichen()); reihe = p.catch(() => {}); return p; }
  // Beim Verlassen der Seite bleibt keine Zeit zum Nachsehen. Ist das letzte Nachsehen lange her, wartet der Stand auf dem Gerät bis zum nächsten Besuch, statt etwas zu überschreiben.
  function nochSchnell() {
    if (!offen || !sitzung || !meins() || Date.now() - geprueft > 900000) return;
    const s = mitAhnen(lokalerStand()); setzen(GESENDET, [s, ...gesendete().filter((g) => g.zeit !== s.zeit)].slice(0, 4));
    try { fetch(`${db.url}/rest/v1/rpc/stand_speichern`, { method: "POST", keepalive: true, headers: { apikey: db.key, Authorization: `Bearer ${sitzung.at}`, "Content-Type": "application/json" }, body: JSON.stringify({ p_stand: s }) }).catch(() => {}); } catch (e) {}
  }
  function geaendert() {
    setzen(ZEIT, Math.max(Date.now(), (+lesen(ZEIT) || 0) + 1)); offen = true;
    clearTimeout(timer); timer = setTimeout(() => hochladen().catch(() => {}), 2500);
  }
  const nachsehen = () => { hochladen().catch(() => {}); };
  // In einem anderen Tab hat sich jemand anderes an- oder abgemeldet: Dieser Tab darf dessen Stand weder überschreiben noch an das alte Konto schicken.
  const meins = () => { const g = lesen(GEHOERT); return !sitzung || g === sitzung.id || (!g && !geprueft); };
  addEventListener("storage", (e) => { if (e.key === GEHOERT && sitzung && !meins()) { clearTimeout(timer); offen = false; sitzung = null; location.reload(); } });
  addEventListener("pagehide", nochSchnell);
  addEventListener("pageshow", (e) => { if (e.persisted) nachsehen(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) nochSchnell(); else if (geprueft) nachsehen(); });
  addEventListener("online", () => { if (offen) nachsehen(); });

  // ---------- Anmeldefenster ----------
  function fensterZeigen(hinweis) {
    return new Promise((fertig) => {
      const tor = document.createElement("div"); tor.className = "lauf-konto-tor";
      tor.innerHTML = `<button type="button" class="lk-zu" aria-label="Schließen">✕</button><form class="lk-karte" novalidate>
        <p class="lauf-titel">Fröbelinchen rennt</p>
        <div class="lk-reiter" role="tablist"><button type="button" role="tab" data-art="neu" aria-selected="true">Registrieren</button><button type="button" role="tab" data-art="an" aria-selected="false">Anmelden</button></div>
        <p class="lk-text"></p>
        <label>Benutzername<input name="name" maxlength="16" autocomplete="username" autocapitalize="off" spellcheck="false" enterkeyhint="next" required></label>
        <div class="lk-pw"><label>Passwort<input name="pw" type="password" minlength="6" autocomplete="new-password" enterkeyhint="next" required></label><button type="button" class="lk-zeigen" aria-pressed="false">zeigen</button></div>
        <label class="lk-nur-neu">Passwort wiederholen<input name="pw2" type="password" autocomplete="new-password" enterkeyhint="go"></label>
        <div class="lk-pruefung"></div>
        <p class="lk-meldung" role="status"></p>
        <button type="submit" class="pill lk-los">Konto anlegen</button>
        <p class="lk-klein lk-nur-neu">Der Name gilt für immer und steht auch in der Bestenliste. Passwort gut merken: Zurücksetzen geht nur über den Betreiber (<a href="impressum.html">Impressum</a>). <a href="datenschutz.html#konten">Datenschutz</a></p>
        <p class="lk-klein lk-nur-an">Passwort vergessen? Melde dich beim Betreiber (<a href="impressum.html">Impressum</a>).</p>
      </form>`;
      rahmen.append(tor);
      tor.querySelector(".lk-zu").addEventListener("click", () => { rahmen.classList.remove("vollbild"); document.body.classList.remove("spiel-offen"); });
      const f = tor.querySelector("form"), meldung = tor.querySelector(".lk-meldung"), los = tor.querySelector(".lk-los"), text = tor.querySelector(".lk-text");
      tor.querySelector(".lk-zeigen").addEventListener("click", (e) => {
        const an = f.pw.type === "password"; f.pw.type = f.pw2.type = an ? "text" : "password";
        e.target.textContent = an ? "verbergen" : "zeigen"; e.target.setAttribute("aria-pressed", String(an));
      });
      const hatAltstand = (+lesen(TEILE.erfahrung) || 0) > 0 && !lesen(GEHOERT);
      let art = hatAltstand || !lesen(KNAME) ? "neu" : "an";
      const fehler = (t) => { meldung.textContent = t; meldung.classList.toggle("fehler", !!t); };
      function artSetzen(a) {
        art = a; tor.classList.toggle("anmelden", a === "an");
        for (const b of tor.querySelectorAll(".lk-reiter button")) b.setAttribute("aria-selected", b.dataset.art === a);
        los.textContent = a === "an" ? "Anmelden" : "Konto anlegen";
        f.pw.autocomplete = a === "an" ? "current-password" : "new-password";
        text.textContent = hinweis || (a === "an" ? "Melde dich mit deinem Namen und Passwort an. So hast du deinen Spielstand auf jedem Gerät."
          : hatAltstand ? "Leg dir ein Konto an, damit deine Fröbel-Stufe nicht mehr verloren geht. Dein bisheriger Spielstand wird übernommen."
          : "Leg dir ein Konto an. Dein Spielstand wird gespeichert und ist auf jedem Gerät da.");
        fehler("");
      }
      for (const b of tor.querySelectorAll(".lk-reiter button")) b.addEventListener("click", () => { hinweis = ""; artSetzen(b.dataset.art); });
      artSetzen(art);
      // Die Prüfung läuft unsichtbar mit und zeigt sich nur, wenn Cloudflare unsicher ist. Jede Marke gilt für einen Versuch.
      let marke = "", wid = null, marken = [], amZug = false, baut = null;
      const neueMarke = (m) => { marke = m; for (const w of marken.splice(0)) w(); };
      const pruefungBauen = () => baut || (baut = pruefungLaden().then((T) => { if (tor.isConnected && wid === null) wid = T.render(tor.querySelector(".lk-pruefung"), { sitekey: CAPTCHA, appearance: "interaction-only", size: tor.querySelector(".lk-karte").clientWidth < 340 ? "compact" : "flexible", theme: "light", language: "de",
        callback: (m) => { amZug = false; neueMarke(m); }, "expired-callback": () => { marke = ""; },
        "error-callback": (c) => { amZug = false; marke = ""; if (/^[14]/.test(c)) neueMarke(""); return true; },   // 1…/4…: falsch eingerichtet, alles andere versucht Turnstile selbst nochmal
        "timeout-callback": () => { amZug = false; }, "unsupported-callback": () => neueMarke(""),
        "before-interactive-callback": () => { amZug = true; if (los.disabled) meldung.textContent = BITTE; } }); })
        .catch(() => { neueMarke(""); }).finally(() => { baut = null; }));
      const BITTE = "Bitte bestätige kurz, dass du ein Mensch bist.";
      if (CAPTCHA) pruefungBauen();
      const markeHolen = async () => {
        if (!CAPTCHA) return {};
        if (!marke) {
          const da = new Promise((r) => marken.push(r)); if (wid === null) pruefungBauen(); if (amZug) meldung.textContent = BITTE;
          await Promise.race([da, (async () => { let n = 0; while (n < 20) { await new Promise((r) => setTimeout(r, 1000)); if (!amZug) n++; } })()]);
        }
        const m = marke; marke = ""; return m ? { gotrue_meta_security: { captcha_token: m } } : {};
      };
      if (lesen(KNAME)) f.name.value = lesen(KNAME);
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = normName(f.name.value), pw = f.pw.value;
        const nf = nameFehler(name); if (nf) { fehler(nf); f.name.focus(); return; }
        if (pw.length < 6) { fehler("Das Passwort braucht mindestens 6 Zeichen."); f.pw.focus(); return; }
        if (art === "neu" && pw !== f.pw2.value) { fehler("Die beiden Passwörter sind nicht gleich."); f.pw2.focus(); return; }
        los.disabled = true; fehler(""); meldung.textContent = art === "neu" ? "Konto wird angelegt …" : "Anmelden …";
        try {
          const email = kennung(name) + DOMAIN, neu = art === "neu", schutz = await markeHolen();
          const j = neu ? await auth("signup", { email, password: pw, data: { name }, ...schutz }) : await auth("token?grant_type=password", { email, password: pw, ...schutz });
          sitzungMerken(j, name);
          await hochladen();
          if (wid !== null) { window.turnstile.remove(wid); wid = null; }
          tor.remove(); fertig();
        } catch (err) {
          const c = String(err.code || ""), m = String(err.message || "");
          fehler(c === "user_already_exists" || /already registered/i.test(m) ? "Diesen Namen gibt es schon. Bitte einen anderen wählen oder anmelden."
            : c === "invalid_credentials" || /invalid login/i.test(m) ? "Name oder Passwort stimmt nicht."
            : c === "captcha_failed" ? "Die Sicherheitsprüfung hat nicht geklappt. Bitte nochmal versuchen, notfalls ohne Werbeblocker."
            : c === "weak_password" ? "Das Passwort ist zu schwach. Bitte ein längeres wählen."
            : err.status === 429 ? "Zu viele Versuche. Bitte in ein paar Minuten nochmal."
            : /database error/i.test(m) ? "Dieser Name ist nicht erlaubt. Bitte einen anderen wählen."
            : err instanceof TypeError ? "Keine Verbindung. Bist du online?" : "Hat nicht geklappt: " + m);
        } finally { los.disabled = false; amZug = false; if (wid !== null) { marke = ""; window.turnstile.reset(wid); } }
      });
    });
  }

  // Wartet, bis jemand angemeldet ist und der Spielstand auf dem Gerät liegt
  async function bereit() {
    if (sitzung && sitzung.id) {
      try {
        await Promise.race([hochladen(), new Promise((_, nein) => setTimeout(() => nein(new Error("langsam")), 5000))]);
        return;
      } catch (e) {
        // offline oder langsam: mit dem Gerätestand weiterspielen, sofern er zu diesem Konto gehört
        if (e.status !== 401 && e.status !== 400 && lesen(GEHOERT) === sitzung.id) return;
        sitzung = null; setzen(SITZUNG, undefined);
      }
    }
    await fensterZeigen(lesen(KNAME) ? "Bitte melde dich wieder an." : "");
  }

  async function abmelden() {
    if (offen || ungespeichert()) {
      try { await Promise.race([hochladen(), new Promise((_, nein) => setTimeout(() => nein(new Error("langsam")), 6000))]); } catch (e) {}
      if (ungespeichert() && !confirm("Dein letzter Spielstand ist noch nicht gespeichert, wahrscheinlich fehlt das Internet. Wenn du dich jetzt abmeldest, geht er verloren. Trotzdem abmelden?")) return;
    }
    clearTimeout(timer); offen = false;
    try { if (sitzung) await fetch(`${db.url}/auth/v1/logout`, { method: "POST", headers: { apikey: db.key, Authorization: `Bearer ${sitzung.at}` } }); } catch (e) {}
    sitzung = null; setzen(SITZUNG, undefined);
    for (const key of Object.values(TEILE)) setzen(key, undefined);
    for (const k of [ZEIT, GEHOERT, BASIS, GESENDET]) setzen(k, undefined);
    location.reload();
  }

  async function eintragen(punkte, sekunden) {
    return rest("rpc/eintragen_konto", { method: "POST", body: JSON.stringify({ p_punkte: punkte, p_sekunden: sekunden }) });
  }

  // Chatnachricht: den Namen nimmt der Server aus dem Konto
  const chatSenden = (b) => rest("rpc/chat_senden", { method: "POST", body: JSON.stringify(b) });

  return { bereit: () => laeuft || (laeuft = bereit()), name: () => sitzung && sitzung.name, geaendert, abmelden, eintragen, chatSenden, nachsehen, beiNeuem(f, darf) { neuMelden = f; darfNeu = darf; }, TEILE };
}

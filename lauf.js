// „Fröbelinchen rennt“: 3D-Lauf-Spiel durch wechselnde Welten (Three.js).
// Fröbelinchen läuft automatisch; links/rechts = Spur wechseln oder an der Ecke abbiegen, hoch = springen, runter = ducken.
// Stolpern holt Anja heran, stolpert man, während sie dicht dran ist, hat sie Fröbelinchen erwischt.
// Maße in Metern. Der Weg besteht aus geraden Abschnitten nach Norden, Osten oder Westen (nie zurück),
// dadurch kreuzt er sich nie selbst.
const rahmen = document.getElementById("lauf-rahmen");
if (rahmen) {
  const $ = (sel) => rahmen.querySelector(sel);
  const huelle = $(".lauf-buehne"), hud = $(".lauf-hud"), ueber = $(".lauf-overlay"), warnung = $(".lauf-warnung");
  const losKnopf = $(".lauf-los"), ueberTitel = ueber.querySelector(".lauf-titel"), ueberText = $(".lauf-text"), zu = $(".lauf-zu");
  const ergebnis = $(".lauf-ergebnis"), aufgabenFeld = $(".lauf-aufgaben"), shop = $(".lauf-laden"), pauseFeld = $(".lauf-pause"), weiterFeld = $(".lauf-rettung");
  const pauseKnopf = $(".lauf-pause-knopf"), tonKnopf = $(".lauf-ton-knopf");
  const eintragForm = $(".lauf-eintragen"), eintragName = $("#lauf-name"), eintragMeldung = $(".le-meldung");
  const topFeld = $(".lauf-top"), topListe = $(".lauf-top-liste");
  const seitenListe = document.getElementById("lauf-bestenliste"), seitenOl = seitenListe && seitenListe.querySelector("ol");
  // Gemeinsame Bestenliste (Supabase, Region Frankfurt). Der Schlüssel ist öffentlich und erlaubt nur Lesen
  // und das geprüfte Eintragen über die Funktion „eintragen“ (Prüfung von Name und Punkten in der Datenbank).
  const DB = { url: "https://gnzasrjjmyrbufdiuatw.supabase.co", key: "sb_publishable_c3NCrNIU-JtHB-9LJEBGFw_vjYDPQ_c" };
  const handy = matchMedia("(pointer: coarse)").matches;
  // Spielerkonto: erst wenn jemand angemeldet ist und der Spielstand vom Server auf dem Gerät liegt, geht es weiter
  // „Jetzt spielen“ am Handy muss schon vor der Anmeldung den Rahmen (mit dem Anmeldefenster) im Vollbild zeigen
  let fruehOffen = false;
  window.froebelRennen = { oeffnen() { if (handy) { fruehOffen = true; rahmen.classList.add("vollbild"); document.body.classList.add("spiel-offen"); } else rahmen.scrollIntoView({ behavior: "smooth", block: "center" }); } };
  const KONTO = (await import("./lauf-konto.js?v=8")).kontoStarten({ db: DB, rahmen });
  await KONTO.bereit();
  let ZA = null;                                        // anonyme Zählung je Level (lauf-zaehlung.js), das Spiel läuft auch ohne sie
  import("./lauf-zaehlung.js?v=1").then(m => { ZA = m.zaehlung({ db: DB, handy }); }).catch(() => {});
  // Weihnachtszeit (bis einschließlich 31.12.2026): leiser Schneefall über der Seite und ein Gruß im Startmenü
  const weihnachtszeit = (() => {
    try { const q = new URLSearchParams(location.search).get("weihnachten"); if (q === "1" || q === "0") return q === "1"; } catch (e) {}
    return Date.now() < new Date(2027, 0, 1).getTime();
  })();
  if (weihnachtszeit) {
    const schnee = document.createElement("div"); schnee.className = "seiten-schnee"; schnee.setAttribute("aria-hidden", "true"); document.body.append(schnee);
    const gruss = document.createElement("p"); gruss.className = "weihnachtsgruss"; gruss.textContent = "❄ Frohe Weihnachten! ❄";
    const karte = document.querySelector(".lauf-info"); if (karte) karte.prepend(gruss);
  }
  rahmen.classList.toggle("touch", handy);
  let THREE = null, bereit = null, T = null;

  const kannWebGL = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } })();
  if (!kannWebGL) {
    ueberText.textContent = "Dein Browser kann leider kein 3D (WebGL). Probier es auf einem anderen Gerät.";
    losKnopf.hidden = true;
  } else {
    // Three.js erst laden, wenn das Spiel in die Nähe kommt
    new IntersectionObserver((e, b) => { if (e.some(x => x.isIntersecting)) { b.disconnect(); laden(); } }, { rootMargin: "300px" }).observe(rahmen);
  }
  function laden() {
    if (!bereit) {
      const text = losKnopf.textContent; losKnopf.disabled = true; losKnopf.textContent = "Lädt die 3D-Welt …";
      bereit = Promise.all([import("./vendor/three/three.module.min.js"), import("./lauf-welt.js?v=76"), import("./lauf-ton.js?v=16"), import("./lauf-flug.js?v=22"), import("./lauf-effekte.js?v=5"), import("./lauf-buero.js?v=4"), import("./lauf-pfeile.js?v=6"), import("./lauf-pulli.js?v=4"), import("./lauf-turm.js?v=3"), import("./lauf-wolken.js?v=3"), import("./rennt/kern.js"), import("./rennt/welt.js?v=1"), import("./rennt/effekte.js"), import("./rennt/gabelung.js"), import("./rennt/spur.js?v=1"), import("./rennt/flug.js?v=1"), import("./rennt/bilder.js").then(m => m.bilderLaden())])
        .then(([m, w, t, f, e, bm, pm, um, tm, wm, rk, rw, re, rg, rs, rf]) => { LFM = rf; THREE = m; LK = rk; LWM = rw; LEM = re; LGM = rg; LSM = rs; T = t.ton(); return aufbauen(w, f, e, bm, pm, um, tm, wm).then(() => { T.weihnachten(W.weihnachten); losKnopf.disabled = false; losKnopf.textContent = text; }); });
    }
    return bereit;
  }

  // ---------- Gespeichertes (Rekord, Sterne-Konto, Ausstattung, Aufgaben, Qualität) ----------
  const lies = (k, v) => { try { const x = localStorage.getItem(k); return x === null ? v : JSON.parse(x); } catch (e) { return v; } };
  const SYNC = new Set(Object.values(KONTO.TEILE));
  const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} if (SYNC.has(k)) KONTO.geaendert(); };
  let rekord = +lies("froebelinchen-rennt-rekord", 0) || 0;
  const konto = lies("froebelinchen-rennt-konto", { sterne: 0, besitz: [], an: [] });
  let erledigt = lies("froebelinchen-rennt-aufgaben", []);
  // Bei jedem Besuch wird eine Stufe besser probiert: ein einzelner schlechter Tag (heißes Handy) soll nicht für immer die Schatten kosten
  let qualitaet = Math.max(0, (+lies("froebelinchen-rennt-qualitaet", 0) || 0) - 1);
  let tutorialFertig = lies("froebelinchen-rennt-tutorial", false);
  // Figuren: Fröbelinchen und Leo gibt es sofort, die anderen ab einer Fröbel-Stufe (eine Stufe je 5000 gesammelte Punkte)
  // Figuren: Fröbelinchen, Leo und Schnäuzchen gibt es sofort. Die anderen gibt es ab einer Fröbel-Stufe zu kaufen (Sterne).
  const FIGUR_LISTE = [
    { id: "giraffe", emoji: "🦒", name: "Fröbelinchen", stufe: 1, preis: 0 }, { id: "leo", emoji: "🐢", name: "Leo", stufe: 1, preis: 0 }, { id: "igel", emoji: "🦔", name: "Schnäuzchen", stufe: 1, preis: 0 },
    { id: "hase", emoji: "🐰", name: "Rambo Rabbit", stufe: 5, preis: 250 }, { id: "baer", emoji: "🐻", name: "Baylin", stufe: 10, preis: 250 },
    { id: "elefant", emoji: "🐘", name: "Jensfant", stufe: 20, preis: 250 }, { id: "affe", emoji: "🐒", name: "Momo", stufe: 30, preis: 1000 },
    { id: "pinguin", emoji: "🐧", name: "Pingo", stufe: 50, preis: 1000 }, { id: "koala", emoji: "🐨", name: "Kalle", stufe: 70, preis: 1000 },
    { id: "katze", emoji: "🐱", name: "Mimi", stufe: 100, preis: 1000 }, { id: "anja", emoji: "👱‍♀️", name: "Anja", stufe: 150, preis: 1000 }, { id: "pip", emoji: "🌱", name: "Fröbelix", stufe: 300, preis: 1200 },
    { id: "fuchs", emoji: "🦊", name: "Ferdi", stufe: 400, preis: 1500 }, { id: "panda", emoji: "🐼", name: "Paula", stufe: 600, preis: 2000 },
    { id: "mops", emoji: "🐶", name: "Fips", stufe: 1000, preis: 3000 },
  ];
  const EP_JE_STUFE = 5000;
  let erfahrung = +lies("froebelinchen-rennt-erfahrung", 0) || 0;
  const stufeVon = (ep) => Math.floor(ep / EP_JE_STUFE) + 1;
  // Geheimer Link: ?figuren=alle-sprosse schaltet auf diesem Gerät alle Figuren frei, ?figuren=normal nimmt es wieder zurück
  { const p = new URLSearchParams(location.search).get("figuren"); if (p === "alle-sprosse") schreib("froebelinchen-rennt-alle", true); else if (p === "normal") schreib("froebelinchen-rennt-alle", false); }
  const alleFrei = lies("froebelinchen-rennt-alle", false) === true;
  const frei = (id) => alleFrei || stufeVon(erfahrung) >= (FIGUR_LISTE.find(f => f.id === id) || { stufe: 99 }).stufe;
  const figurDaten = (id) => FIGUR_LISTE.find(f => f.id === id) || FIGUR_LISTE[0];
  if (!Array.isArray(konto.figuren)) konto.figuren = []; if (!Array.isArray(konto.besitz)) konto.besitz = []; if (!Array.isArray(konto.an)) konto.an = []; konto.sterne = +konto.sterne || 0;
  const gekauft = (id) => alleFrei || figurDaten(id).preis === 0 || konto.figuren.includes(id);
  let figur = lies("froebelinchen-rennt-figur", "giraffe");
  // wer vor den Preisen schon mit einer freigeschalteten Figur gespielt hat, behält sie
  if (!konto.figurenGeprueft) { if (frei(figur) && !gekauft(figur)) konto.figuren.push(figur); konto.figurenGeprueft = true; schreib("froebelinchen-rennt-konto", konto); }
  if (!frei(figur) || !gekauft(figur)) figur = "giraffe";
  const NAME = () => (FIGUR_LISTE.find(f => f.id === figur) || FIGUR_LISTE[0]).name;
  // Wer verfolgt: sonst Anja, spielt man selbst Anja, ist Marlena hinter ihr her (auch beim Schubsen und in der Kissenschlacht)
  const JAGD = () => figur === "anja" ? "Marlena" : "Anja";
  const verfolgerBauen = () => { const v = figur === "anja" ? W.marlenaBauen() : W.anjaBauen(); v.wer = JAGD(); return v; };

  // ---------- Spielwerte ----------
  const SPUR = 1.6, H = 2.9, ECKE = 12;           // Spurbreite, halbe Wegbreite, Abbiegezone vor der Ecke
  // Ab vielen Punkten in einer Runde wird alles schneller (Laufen und Fliegen)
  const TEMPO_STUFEN = [[40000, 1.2], [30000, 1.15], [20000, 1.1], [10000, 1.05]];   // alle 10.000 Punkte etwas schneller (nie über ~22 m/s)
  // Schwierigkeit 0–4: dieselben Stufen machen das Spiel auch dichter (mehr Hindernisse, weniger Schutz, Anja öfter)
  const schwerStufe = () => TEMPO_STUFEN.filter(([p]) => punkte >= p).length;
  const ANJA_PHASE = 40000;                         // ab hier bleibt Anja dicht dran: jeder Stolperer beendet die Runde
  const tempoFaktor = () => { for (const [p, f] of TEMPO_STUFEN) if (punkte >= p) return f; return 1; };
  const START_TEMPO = 9, MAX_TEMPO = 18;          // Grundtempo steigt als weiche Kurve: ~15 m/s nach 2 min, ~18 nach 6 min
  const SPRUNG = 7.2, G = 22, DUCKEN = .75, PUFFER = .15;
  let renderer, szene, kamera, uhr, boden, spieler, anja;
  let startNr = 0;                                 // Nummer des ersten Abschnitts (nach der Landung geht es weiter)
  let abschnitte = [], hindernisse = [], sterne = [], booster = [];
  // Booster-Zeiten in Sekunden; schubs = laufende Szene, in der Fröbelinchen Anja wegschubst
  const B = { schild: 0, ruhe: 0, magnet: 0, doppelt: 0, schubs: null, langsam: 0, halb: 0 };   // langsam/halb: Angriffe des Gegners im Wettrennen
  let blase, sternchen = [];
  let zustand = "start", tempo, punkte, sternZahl, strecke, wackeln = 0, schlussSzene = null;
  const S = { idx: 0, s: 0, spur: 0, x: 0, y: 0, vy: 0, duck: 0, abbiegen: 0, stolper: 0, lauf: 0, sprungPuffer: 0, eis: 0, lande: 0 };
  const A = { nah: false, zeit: 0, abstand: 16, bis: 5, lauf: 0, schritt: 0 };
  const R = { boote: 0, fluege: 0, anjaPhase: false, tempoF: 1, booster: 0, schubs: 0, welt: 0, zeit: 0, laufZeit: 0, flug: 0, ringe: 0, tore: 0, schlitten: 0, frauBei: 20, kombo: 0, fahne: false, jubel: false };    // Werte dieser Runde für Aufgaben, Ergebnis und Bestenliste
  const tipps = new Set();
  const AB = { an: null, karte: false, m: null, laedt: false };   // Abenteuer (lauf-abenteuer.js)

  // Gerade Abschnitte mit rechtwinkligen Ecken. ab.ax/az = Anfang, ab.h = Richtung (0 nach -z, 1 nach +x, -1 nach -x), ab.dreh = Abbiegerichtung.
  let LK = null, LWM = null, LEM = null, LGM = null, LSM, LFM = null;           // Module aus rennt/: Kern, Welt, Effekte, Gabelung, Farbspur
  const punkt = (ab, s, x) => ab.h ? [ab.ax + ab.h * s, ab.az + ab.h * x] : [ab.ax + x, ab.az - s];
  const wegYaw = (ab) => -ab.h * Math.PI / 2;            // Laufrichtung (rotation.y)
  const wegY = (z) => LK.wegHoehe(z);                    // Höhe des Wegs
  const zufall = (a, b) => a + Math.random() * (b - a);
  const wahl = (l) => l[Math.floor(Math.random() * l.length)];
  // Wettrennen: beide Geräte bauen dieselbe Strecke. Alles, was das Spiel bestimmt (Länge, Abbiegen, Hindernisse, Sterne, Booster),
  // würfelt deshalb mit RZ – sonst der normale Zufall, im Rennen eine Zahlenfolge aus der gemeinsamen Startzahl, je Abschnitt neu angesetzt.
  // Die Deko am Wegrand würfelt weiter frei (sie hängt vom Gerät ab und zählt nicht fürs Rennen).
  const RN = { an: false, seed: 0, g: null, aus: false, m: 0, urteil: "", zuschauen: false, ab: null, frei: 0, angriffe: [], konter: false, konterAb: 0 };
  let RZ = Math.random;
  const zufallsFolge = (a) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const zufallS = (a, b) => a + RZ() * (b - a), wahlS = (l) => l[Math.floor(RZ() * l.length)];
  // Schwierigkeit beim Bauen: sonst nach Punkten, im Rennen nach der Abschnittsnummer (die Punkte der beiden Spieler unterscheiden sich)
  const genStufe = (nr) => RN.an ? Math.min(4, Math.floor(nr / 22)) : schwerStufe();
  const genTempoF = (nr) => RN.an ? [1, 1.05, 1.1, 1.15, 1.2][genStufe(nr)] : tempoFaktor();

  // ---------- Aufbau ----------
  let W, sonne, himmelKugel, wolkenGruppe, ferneGruppe, sonnenBild, laterneLicht, aktZone = 0;
  let teilchen = [], staubTakt = 0;               // kleine Partikel (Funken, Staub)
  let NB = null, himmelLicht, fuellLicht, schattenF, schattenA;
  function aufbauen(weltModul, flugModul, fxModul, bueroModul, pfeilModul, pulliModul, turmModul, wolkenModul) {
    renderer = new THREE.WebGLRenderer({ antialias: !handy, powerPreference: "high-performance" });
    renderer.debug.checkShaderErrors = /[?&]shader=1/.test(location.search);   // die Prüfung hält den Browser bei jedem Shader an, nur zum Testen
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = .8;   // weiche eigene Tonkurve, siehe stil-kern.js
    { const sm = renderer.shadowMap, zeichne = sm.render; sm.render = (l, s, k) => { k.layers.enable(1); zeichne.call(sm, l, s, k); k.layers.disable(1); }; }   // Ebene 1: grobe Schattenformen, nur für die Schattenkarte
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = handy ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    huelle.prepend(renderer.domElement);
    W = weltModul.welt(THREE, handy);
    szene = new THREE.Scene(); altKulisse = new THREE.Group(); szene.add(altKulisse);   // bisherige Kulisse, nur noch für Flug und Sonderlevel
    for (const u of ["uNebel", "uSonne", "uSun", "uDichte", "uAbfall", "uBasis"]) W.stil.U[u] = LK.U[u];
    szene.fog = new THREE.Fog("#dcedf6", 45, 120);
    himmelKugel = W.himmel(); altKulisse.add(himmelKugel);
    wolkenGruppe = W.wolken(); altKulisse.add(wolkenGruppe);
    ferneGruppe = W.ferne(); altKulisse.add(ferneGruppe);
    sonnenBild = W.sonnenScheibe(); altKulisse.add(sonnenBild);
    {                                                    // Sternenhimmel für die Nacht: Punkte knapp vor der Himmelskuppel
      const n = handy ? 220 : 380, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const w = Math.random() * Math.PI * 2, h = .08 + Math.random() * .9, r = Math.sqrt(1 - h * h) * 160; p.set([Math.cos(w) * r, h * 160, Math.sin(w) * r], i * 3); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
      nachtSterne = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      nachtSterne.renderOrder = -.5; nachtSterne.frustumCulled = false; nachtSterne.visible = false; altKulisse.add(nachtSterne);
    }
    // Spiegelungen für Sterne, Ball und Pfützen kommen aus einem Abbild des Himmels
    const pmrem = new THREE.PMREMGenerator(renderer), himmelSzene = new THREE.Scene();
    himmelSzene.add(W.himmel());
    szene.environment = pmrem.fromScene(himmelSzene, .02).texture;
    // nahe Grenze 0,5 m statt 0,1 m: der Tiefenpuffer wird dadurch viel genauer, flache Dinge flimmern am Handy nicht mehr
    kamera = new THREE.PerspectiveCamera(62, 1, .5, 260);
    himmelLicht = new THREE.HemisphereLight("#cfe6ff", "#6c8f3c", .85); szene.add(himmelLicht);
    fuellLicht = new THREE.DirectionalLight("#dfe4ff", 1); szene.add(fuellLicht, fuellLicht.target); W.stil.fuell ??= 1.1;   // kühles Licht aus Kamerarichtung, ohne Schatten: hält Figur und Hindernisse im Gegenlicht lesbar
    sonne = new THREE.DirectionalLight("#ffe7c4", 2.8);
    sonne.castShadow = true;
    sonne.shadow.mapSize.set(handy ? 1024 : 2048, handy ? 1024 : 2048);
    Object.assign(sonne.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 72 });
    sonne.shadow.bias = -.0004; sonne.shadow.normalBias = .03;
    szene.add(sonne, sonne.target);
    // Laternenlicht über Fröbelinchen: bleibt immer in der Szene (sonst müssten alle Materialien neu übersetzt werden), leuchtet nur nachts
    laterneLicht = new THREE.PointLight("#ffb45e", 0, 13, 1.3); szene.add(laterneLicht);
    uhr = new THREE.Clock();
    boden = W.bodenFlaeche(); altKulisse.add(boden, W.luft);
    landschaftAufbauen();
    W.verbinden({ szene, himmelMat: himmelKugel.material, sonne });
    spieler = W.figurBauen(figur); szene.add(spieler.gruppe);
    W.ausstattungSetzen(spieler, konto.an);
    anja = verfolgerBauen(); szene.add(anja.gruppe);
    blase = W.blase(); spieler.gruppe.add(blase); blasePassen(1);
    sternchen = [0, 1, 2].map(() => { const st = W.stern(); st.scale.setScalar(.45); st.visible = false; szene.add(st); return st; });
    flugAufbauen(flugModul);
    // Leuchten und Farbstimmung nur, wenn das Gerät Bilder mit hohem Helligkeitsumfang zeichnen kann
    const ext = renderer.extensions;
    if (renderer.capabilities.isWebGL2 && (ext.has("EXT_color_buffer_float") || ext.has("EXT_color_buffer_half_float"))) NB = fxModul.effekte(THREE, renderer, handy);
    tempoL = fxModul.tempoLinien(THREE, handy); szene.add(tempoL.gruppe);
    schattenF = W.kontaktSchatten(1.1, 2.1); schattenA = W.kontaktSchatten(.9, .9); szene.add(schattenF, schattenA);
    duellAufbauen();
    folieAufbauen();
    bueroAufbauen(bueroModul);
    pfeileAufbauen(pfeilModul);
    pulliAufbauen(pulliModul);
    zusatzAufbauen(turmModul, wolkenModul);
    qualitaetSetzen(qualitaet);
    neu();
    groesse(); new ResizeObserver(groesse).observe(huelle);
    return vorwaermen().then(() => { uhr.getDelta(); renderer.setAnimationLoop(bild); });
  }

  function groesse() {
    const w = huelle.clientWidth, h = huelle.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); kamera.aspect = w / h;
    if (NB) NB.groesse();
    if (LS.fx) LS.fx.groesse(w, h, renderer.getPixelRatio());
    if (LS.welt) LS.welt.groesse(h * renderer.getPixelRatio());
    kamera.fov = w / h < .8 ? 68 : 58; kamera.updateProjectionMatrix();
  }

  // Automatische Qualität: ruckelt es, sinkt zuerst die Zahl der Bildpunkte (1,5 → 1,2), dann fallen Schatten, Leuchten und Wetter weg
  let bildpunkte = Math.max(0, (+lies("froebelinchen-rennt-bildpunkte", 0) || 0) - (qualitaet || +lies("froebelinchen-rennt-qualitaet", 0) ? 0 : 1));   // 0 fein, 1 sparsam
  let sparProbe = 0;                                     // gleichmäßige 30 Bilder: 0 ungeprüft, 1 Probe läuft, 2 Stromsparmodus erkannt
  function qualitaetSetzen(stufe, zurLaufzeit) {
    qualitaet = stufe;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, stufe >= 2 ? 1 : handy ? (stufe || bildpunkte ? 1.2 : 1.5) : (bildpunkte ? 1.25 : 2)));
    if (!zurLaufzeit) sonne.castShadow = stufe < 1;
    else if (stufe >= 1 && sonne.castShadow && renderer.shadowMap.autoUpdate) {   // castShadow umzuschalten würde alle Shader neu übersetzen und das Spiel anhalten: stattdessen wird die Schattenkarte einmal leer gezeichnet
      const sk = sonne.shadow.camera; sk.far = sk.near + .001; sk.updateProjectionMatrix();
      renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    }
    W.luft.visible = stufe < 3 && !FL.an; W.sparen(stufe);
    if (LS.welt) { LS.welt.setDeko([1, .7, .4, .3][Math.min(3, stufe)]); LS.fx.setBloom(!!NB && stufe < 2); }
    if (kamera) groesse();
  }
  let messZeit = 0, messBilder = 0, messTakt = 0, messLangsam = 0, messSperre = 2;
  function leistungMessen(echt) {
    if (zustand !== "laeuft" || qualitaet >= 3) return;
    if (echt > .4) { messZeit = messBilder = messTakt = 0; return; }   // ein einzelner Hänger (Phasenwechsel, Hintergrund) sagt nichts über die Bildrate
    if ((messSperre -= echt) > 0) return;
    messZeit += echt; messBilder++; if (Math.abs(echt - 1 / 30) < .0035) messTakt++;
    if (messZeit < 1.5) return;
    const fps = messBilder / messZeit, takt30 = messTakt > messBilder * .9; messZeit = messBilder = messTakt = 0;
    if (fps >= (handy ? 50 : 40)) { messLangsam = 0; sparProbe = 0; return; }
    if (takt30) {                                        // genau 30 Bilder: Stromsparmodus oder knapp zu langsam? Einmal mit weniger Bildpunkten probieren
      if (sparProbe === 2 || qualitaet) return;
      if (sparProbe === 1) { sparProbe = 2; bildpunkte = 0; qualitaetSetzen(qualitaet, true); schreib("froebelinchen-rennt-bildpunkte", 0); return; }   // hat nichts gebracht: der Takt ist gewollt
      if (!bildpunkte) { sparProbe = 1; bildpunkte = 1; messSperre = 1; qualitaetSetzen(qualitaet, true); schreib("froebelinchen-rennt-bildpunkte", 1); return; }
    }
    if (++messLangsam < (fps < 38 && !takt30 ? 1 : 3)) return;      // knapp zu langsam: erst nach drei Messungen, deutlich zu langsam: sofort
    messLangsam = 0; messSperre = 1;
    if (!bildpunkte && fps < 26) { bildpunkte = 1; schreib("froebelinchen-rennt-bildpunkte", 1); }   // sehr langsam: zwei Stufen auf einmal
    else if (!bildpunkte) { bildpunkte = 1; qualitaetSetzen(qualitaet, true); schreib("froebelinchen-rennt-bildpunkte", 1); return; }
    qualitaetSetzen(qualitaet + 1, true); schreib("froebelinchen-rennt-qualitaet", qualitaet);
  }

  // ---------- Landschaft (rennt/) ----------
  // LS.sp ist die Schnittstelle zu rennt/: Ort der Figur, Landschaft = Zone, Zustand
  const LS = { an: false, welt: null, fx: null, sp: null, a: 0, b: 0, t: 1, blickY: 0, u: 0, quer: 0, seite: 1, stufe: 1e9, gabel: null, spur: null };
  let altKulisse = null;
  function landschaftAufbauen() {
    LS.sp = { pos: new THREE.Vector3(), landschaft: 0, zustand: "spiel" };
    LK.setzeLandschaft(0); LS.maske = new LK.Farbmaske();
    LS.welt = LWM.baueWelt(szene, { deko: 1, handy, weihnachten: W.weihnachten, tafeln: [W.froebelTafel("logo"), W.froebelSchild("ohren"), W.froebelTafel("kitas"), W.froebelSchild("kitas")] }); LS.fx = LEM.baueEffekte(renderer, szene, kamera); LS.welt.gruppe.visible = false;
    LS.gabel = LGM.baueGabelungen(LS.welt.gruppe); LS.spur = LSM.baueSpur(LS.welt.gruppe); LS.flug = LFM.baueFlug(LS.welt);
  }
  function streckeNeu(liste, sofort) { LS.sp.strecke = liste; LK.streckeSetzen(liste, sofort); LS.gabel.setzen(liste); }
  function landschaftAn(an) { if (LS.an === an) return; LS.an = an; LS.welt.gruppe.visible = an; altKulisse.visible = !an; }
  // Fahrten: gleiche Landschaft, eigene Flächen (rennt/flug.js). Der Himmel ist der der Welt, aus der sie kommt (unter Wasser: der vom See).
  const flugHimmel = () => aktZone === 7 ? 2 : aktZone;
  function flugLandschaft(dt, px, py, pz, sofort) {
    const sp = LS.sp; sp.pos.set(px, py, pz); sp.t = pz; sp.h = sp.yaw = 0; LK.sonne(0); sp.landschaft = LS.fahrt; sp.sofort = sofort; sp.basis = LS.flug.basis(pz); sp.fahrt = true;
    if (sofort) { LS.a = LS.b = LS.fahrt; LS.t = 1; LK.setzeLandschaft(LS.fahrt); }
    LS.flug.strecke(pz); LS.welt.update(dt, sp, kamera); LS.flug.schritt(pz, kamera, dt); LS.welt.schattenVon(sonne, sonne.castShadow && renderer.shadowMap.autoUpdate); sp.sofort = false;
  }
  function flugLandschaftAn(art) { LS.sp.strecke = null; LS.gabel.gruppe.visible = LS.spur.netz.visible = false; LS.fahrt = LS.flug.an(art, flugHimmel()); }
  function flugLandschaftAus() { LS.flug.an(null); LS.gabel.gruppe.visible = LS.spur.netz.visible = true; LS.sp.basis = null; LS.sp.fahrt = false; }
  function landschaftSchritt(dt, px, py, pz, sofort) {
    LS.sp.pos.set(px, py, pz); LS.sp.landschaft = aktZone;
    if (sofort) { LS.a = LS.b = aktZone; LS.t = 1; LK.setzeLandschaft(aktZone); }
    else if (LS.b !== aktZone) { LS.a = LS.b; LS.b = aktZone; LS.t = -.4; LK.bus.sende("farbwelt"); }   // Farbpinsel: erst verblasst die alte Welt, dann breitet sich die neue Farbe von der Figur her aus (rennt/effekte.js)
    if (LS.t < 1) { LS.t = Math.min(1, LS.t + dt / .9); const t = Math.max(0, LS.t); LK.setzeLandschaft(LS.a, LS.b, t * t * (3 - 2 * t)); }
    LK.streckeSchritt(dt); LS.gabel.schritt(dt, LS.sp.t); LS.welt.update(dt, LS.sp, kamera); LS.welt.schattenVon(sonne, sonne.castShadow && renderer.shadowMap.autoUpdate);
  }

  // ---------- Weg erzeugen ----------
  function abschnittNeu() {
    const vor = abschnitte[abschnitte.length - 1];
    let ax = 0, az = 0, h = 0, nr = startNr;
    if (vor) { [ax, az] = punkt(vor, vor.L, 0); h = vor.h + vor.dreh; nr = vor.nr + 1; }
    else if (RN.ab) { ({ ax, az, h } = RN.ab); }           // Zuschauen: die Strecke beginnt mitten drin, an der ausgerechneten Stelle
    RZ = RN.an || AB.an ? zufallsFolge((AB.an || RN).seed + nr * 7919) : Math.random;
    const erster = !vor && !RN.ab, L = AB.an && (AB.an.lang || nr === AB.an.laenge && 62) || (erster ? 55 : Math.round(zufallS(34, 58)));
    const dreh = h === 0 ? (RZ() < .5 ? -1 : 1) : -h;   // nie nach Süden
    const ab = { nr, erster, ax, az, h, L, dreh, zone: AB.an ? AB.an.zone : W.zoneFuer(nr), gruppe: new THREE.Group() };
    abschnitte.push(ab); szene.add(ab.gruppe); streckeNeu(abschnitte, abschnitte.length <= 4 && !kamPos);
    // Objekt an Wegposition s (entlang) / x (quer) setzen und in Laufrichtung drehen
    const setze = (obj, s, x, y = 0, extra = 0) => {
      const [px, pz] = punkt(ab, s, x); obj.position.set(px, y + wegY(pz), pz); obj.rotation.y = wegYaw(ab, s) + extra; ab.gruppe.add(obj); return obj;
    };

    // Weg, Wiese, Bäume und Berge kommen aus rennt/welt.js, Wegweiser, Pfeile und falscher Ast der Gabelung aus rennt/gabelung.js
    if (AB.an) { AB.m.verteilen(ab, setze); return; }
    hindernisseVerteilen(ab, setze);
    // Ab und zu ein Booster an einer freien Stelle
    RZ = RN.an ? zufallsFolge(RN.seed + nr * 7919 + 4001) : Math.random;   // eigene Folge, unabhängig davon, wie viele Hindernisse davor gewürfelt wurden
    if (!erster && RZ() < .5) {
      const bs = zufallS(14, L - 14);
      if (!hindernisse.some(o => o.nr === nr && Math.abs(o.s - bs) < 4)) {
        const r = RZ();
        let typ = r < .31 ? "schild" : r < .54 ? "schubs" : r < .77 ? "magnet" : "doppelt";
        if ((typ === "schild" || typ === "schubs") && ((typ === "schubs" && !RN.an && R.anjaPhase) || RZ() < genStufe(nr) * .18)) typ = wahlS(["magnet", "doppelt"]);   // später seltener Schutz; der Schild bleibt auch in der Anja-Phase, Schubsen nicht
        if (RN.an && RZ() < .4) typ = "frost";           // Wettrennen: Glatteis-Booster, den man dem Gegner schickt
        const sp = wahlS([-1, 0, 1]);
        booster.push({ nr, s: bs, spur: sp, typ, mesh: setze(W.booster(typ), bs, sp * SPUR, 1.05), weg: false });
      }
    }
  }

  // Hindernisse mit fairen Abständen: der Abstand richtet sich nach dem Tempo, das man dort ungefähr haben wird,
  // und es bleibt immer mindestens eine Spur frei. Mit der Zeit kommen schwerere Muster dazu.
  const ERSTE_DREI = ["balken", "stange", "kloetze"];      // allererste Runde: springen, ducken, ausweichen der Reihe nach, die Sperre zuletzt
  function hindernisseVerteilen(ab, setze) {
    const schwer = Math.min(1, ab.nr / 30);
    const tempoDort = Math.min(MAX_TEMPO, START_TEMPO + ab.nr * .45) * genTempoF(ab.nr);   // schneller: Hindernisse weiter auseinander
    const mindest = tempoDort * .95 + 3;              // gut eine Sekunde Reaktionszeit
    // nach einem Sonderlevel läuft sie gleich in vollem Tempo los: gut zwei Sekunden bis zum ersten Hindernis (die weiße Blende kostet davon fast eine)
    let s = !ab.erster ? 14 : ab.nr && !RN.an ? Math.max(24, tempo * tempoFaktor() * 2.2) : 24;
    while (s < ab.L - 11) {
      const typ = hindernisNeu(ab, s, setze, schwer, null, !tutorialFertig && !RN.an && ab.nr < 2 ? ERSTE_DREI[hindernisse.length] : undefined);
      // Kombination: kurz danach ein zweites Hindernis, das man mit einer Bewegung schafft
      if (schwer > .25 && RZ() < .2 + .35 * schwer + genStufe(ab.nr) * .08 && s + tempoDort * .7 + 2 < ab.L - 11) {
        s += tempoDort * .7 + 2;
        hindernisNeu(ab, s, setze, schwer, typ);
      }
      s += mindest * Math.max(.85, 1.35 - .35 * schwer - genStufe(ab.nr) * .06) + zufallS(0, 7 * (1 - schwer) + 2);
    }
  }
  // Art des Hindernisses: block = ausweichen (sonst Rundenende), niedrig = drüberspringen, hoch = ducken, eis = rutschig
  const ART = { kloetze: "block", heuballen: "block", ball: "niedrig", balken: "niedrig", pfuetze: "niedrig", laub: "niedrig",
    huhn: "niedrig", enten: "niedrig", schneeball: "niedrig", stange: "hoch", eis: "eis", laternen: "hoch", gans: "niedrig", liane: "hoch", affe: "niedrig", qualle: "hoch", krabbe: "niedrig" };
  const HOEHE = { ball: .75, balken: .45, pfuetze: .15, laub: .5, huhn: .55, enten: .45, schneeball: .8, gans: .75, affe: .35, krabbe: .55 };
  const WELT_HINDERNISSE = [[], ["heuballen", "huhn"], ["enten"], ["laub"], ["laternen", "gans"], ["schneeball", "eis"], ["liane"], ["qualle", "krabbe"]];   // eigene je Welt
  function hindernisNeu(ab, s, setze, schwer, vorher, fest, ohneSterne) {
    const extra = WELT_HINDERNISSE[ab.zone] || [];
    let typ;
    if (extra.length && RZ() < .4 + genStufe(ab.nr) * .08) typ = wahlS(extra);   // später mehr bewegte Hindernisse
    else {
      const r = RZ(), kw = .22 + .12 * schwer;
      typ = r < kw ? "kloetze" : r < kw + .25 ? "ball" : r < kw + .42 ? "balken" : r < kw + .55 ? "pfuetze" : "stange";
    }
    if (fest) typ = fest;
    if (vorher && vorher.art === "block" && ART[typ] === "block") typ = "balken";   // nie zwei Sperren direkt hintereinander
    let spuren = [-1, 0, 1], mesh = null, bew = null;
    if (typ === "kloetze") {
      const zwei = RZ() < .25 + .4 * schwer;
      spuren = [-1, 0, 1]; for (let i = 2; i > 0; i--) { const j = Math.floor(RZ() * (i + 1)); [spuren[i], spuren[j]] = [spuren[j], spuren[i]]; }   // mischen (auf jedem Gerät gleich)
      spuren = spuren.slice(0, zwei ? 2 : 1);
      for (const sp of spuren) setze(W.hindernis("kloetze"), s, sp * SPUR);
    } else if (typ === "ball" || typ === "heuballen" || typ === "schneeball") {
      spuren = [wahlS([-1, 0, 1])];
      mesh = setze(typ === "ball" ? W.hindernis("ball") : W.weltHindernis(typ), s, spuren[0] * SPUR);
      if (typ !== "ball") bew = { vs: typ === "heuballen" ? 3 : 4.5, weg: 0, max: 7 };   // rollt auf Fröbelinchen zu
    } else if (typ === "huhn" || typ === "enten" || typ === "gans" || typ === "krabbe") {
      const von = wahlS([-1, 1]), x = von * (H - .4);
      mesh = setze(W.weltHindernis(typ), s, x);
      bew = { vx: -von * (typ === "huhn" ? 1.7 : typ === "gans" ? 1.3 : typ === "krabbe" ? 1.5 : 1.1), x };                              // läuft quer über den Weg
      spuren = [Math.round(x / SPUR)];
    } else if (typ === "laub" || typ === "eis") {
      setze(W.weltHindernis(typ, 2 * H), s, 0);
    } else if (typ === "balken") setze(W.hindernis("balken", 2 * H - .3), s, 0);
    else if (typ === "pfuetze") setze(W.hindernis("pfuetze", 2 * H), s, 0);
    else if (typ === "laternen") setze(W.weltHindernis("laternen", 2 * H - .2), s, 0);   // Laternenkette quer: ducken
    else if (typ === "liane") setze(W.weltHindernis("liane", 2 * H - .2), s, 0);         // Liane quer: ducken
    else if (typ === "qualle") setze(W.weltHindernis("qualle", 2 * H - .2), s, 0);       // Quallen quer: ducken
    else if (typ === "affe") { spuren = [wahlS([-1, 0, 1])]; mesh = setze(W.weltHindernis("affe", 2 * H, spuren[0] * SPUR), s, spuren[0] * SPUR); }   // Banane auf einer Spur
    else setze(W.hindernis("stange", 2 * H - .2), s, 0);   // Turnstange quer: ducken
    const h = { nr: ab.nr, ab, s, typ, art: ART[typ], hoehe: HOEHE[typ] || 0, tiefe: typ === "eis" ? 1.5 : .55, spuren, mesh, bew, getroffen: false };
    hindernisse.push(h);
    if (!ohneSterne) sterneLegen(ab, s, setze, h);
    return h;
  }

  // Sterne in Mustern: Bogen über Sprung-Hindernisse (nur im Sprung erreichbar), Zickzack oder gerade Reihe
  function sterneLegen(ab, s, setze, h) {
    const legen = (ds, sp, hoehe) => {
      if (ds > ab.L - 4 || ds < 2) return;
      const m = setze(W.toertchen(), ds, sp * SPUR, hoehe);
      sterne.push({ nr: ab.nr, s: ds, spur: sp, h: hoehe, mesh: m, weg: false });
    };
    const ganzBreit = h.spuren.length === 3 && !h.bew;
    if (h.art === "niedrig" && ganzBreit && RZ() < .6) {
      const sp = wahlS([-1, 0, 1]);
      for (let i = -2; i <= 2; i++) legen(s + i * 1.1, sp, .9 + 1.3 * (1 - (i * i) / 4));
    } else if (RZ() < .3) {
      const folge = wahlS([[-1, 0, 1, 0, -1, 0], [1, 0, -1, 0, 1, 0]]);
      folge.forEach((sp, i) => legen(s + 3.5 + i * 1.7, sp, .9));
    } else {
      const frei = [-1, 0, 1].filter(sp => h.art !== "block" || !h.spuren.includes(sp));
      const sp = wahlS(frei);
      for (let i = 0; i < 4; i++) legen(s + 3 + i * 1.3, sp, .9);
    }
  }

  function abschnittWeg(ab) {
    szene.remove(ab.gruppe); W.entsorgen(ab.gruppe);
    hindernisse = hindernisse.filter(o => o.nr !== ab.nr); sterne = sterne.filter(o => o.nr !== ab.nr); booster = booster.filter(o => o.nr !== ab.nr);
  }

  function neu() {
    duellAus(); folieAus(); bueroAus(); pfeileAus(); pulliAus(); zusatzAus(); flugAus();
    for (const ab of abschnitte) { szene.remove(ab.gruppe); W.entsorgen(ab.gruppe); }
    for (const p of teilchen) { szene.remove(p.k); teilchenLager[p.k.userData.art].push(p.k); }
    teilchen = [];
    abschnitte = []; hindernisse = []; sterne = []; booster = []; startNr = 0;
    FL.ab = PHASEN_ABSTAND[0]; FL.rueck = 0; FL.gelandet = -9; FL.phaseNr = 0;
    tagUhr = RN.an || AB.an ? 0 : TAG_START[tutorialFertig ? tagNr++ % TAG_START.length : 0]; W.tageszeit(...tagWerte()); Object.assign(GE, { jubel: 0, sternchen: 0, blick: 0, blickPause: 3 });
    aktZone = 0; W.zoneWechsel(0, true); stimmungSetzen(true);
    Object.assign(B, { schild: 0, ruhe: 0, magnet: 0, doppelt: 0, schubs: null, langsam: 0, halb: 0 });
    FL.naechsteArt = "folie"; FL.schlittenBei = 0; FL.sonder = null;
    SL.an = false; if (slotUI) slotUI.hidden = true;
    Object.assign(R, { boote: 0, fluege: 0, anjaPhase: false, tempoF: 1, booster: 0, schubs: 0, welt: 0, zeit: 0, laufZeit: 0, flug: 0, ringe: 0, tore: 0, schlitten: 0, frauBei: 20, kombo: 0, fahne: false, jubel: false, kopf: 0, turm: 0, wolken: 0, wind: 0, knaeuel: 0, enten: 0, burg: 0, regel: false, gemeldet: new Set() });
    RE.genutzt = false; RE.schutz = 0; RE.szene = null; weiterFeld.hidden = true;
    tempo = START_TEMPO; punkte = 0; sternZahl = 0; strecke = 0; wackeln = 0; schlussSzene = null;
    Object.assign(S, { falsch: -1, idx: 0, s: 0, spur: 0, x: 0, y: 0, vy: 0, duck: 0, abbiegen: 0, stolper: 0, sprungPuffer: 0, eis: 0, lande: 0 });
    Object.assign(A, { nah: false, zeit: 0, abstand: 16, bis: 5 });
    spieler.koerper.rotation.set(0, 0, 0);
    tipps.clear();
    RN.ab = null;
    if (AB.an) { FL.ab = R.frauBei = A.bis = Infinity; A.abstand = 99; R.fahne = R.jubel = true; AB.m.beginnen(AB.an); }
    if (!tutorialFertig && !RN.an && !AB.an) A.bis = 14;     // erst laufen lernen, dann kommt Anja
    if (RN.an) { FL.ab = Infinity; R.frauBei = Infinity; }   // Wettrennen: nur die Laufstrecke
    while (abschnitte.length < 4) abschnittNeu();
    kamYaw = 0; kamPos = null; streckeNeu(abschnitte, true);
    hudZeigen();
  }

  // ---------- Steuerung ----------
  function eingabe(art) {
    if (BU.an) { bueroTaste(art); return; }
    if (PF.an) { pfeileTaste(art); return; }
    if (PU.an) { pulliTaste(art); return; }
    if (ZL.an) { if (ZL.an.taste) ZL.an.taste(art); return; }
    if (FO.an) {                      // Einpacken: Pfeiltasten im Wechsel zählen wie ein Wisch
      if (zustand === "laeuft" && (art === "links" || art === "rechts")) { folieAnsetzen(); folieWisch((art === "links" ? -1 : 1) * huelle.clientWidth); }
      return;
    }
    if (zustand !== "laeuft" || FL.an || DU.an || SL.an || (AB.an && AB.m.fertig())) return;
    const ab = abschnitte.find(a => a.nr === S.idx);
    if (art === "links" || art === "rechts") {
      const d = art === "links" ? -1 : 1;
      const rest = ab.L - S.s, zone = rest < ECKE * tempoFaktor();
      // in der Abbiegezone wird ein Wisch in Abbiege-Richtung vorgemerkt, auch wenn er etwas früh kommt; ganz außen kann er nur das Abbiegen meinen und zählt schon eine Sekunde vor der Ecke
      if (d === ab.dreh && S.s < ab.L + .6 && (zone || (S.spur === d && rest < tempo * tempoFaktor()))) {
        if (!S.abbiegen) T.spur(); S.abbiegen = d;
        // bei hohem Tempo beginnt die Zone vor dem letzten Hindernis: steht dort noch eine Sperre auf ihrer Spur, weicht sie mit demselben Wisch auch aus
        if (!hindernisse.some(h => h.nr === S.idx && !h.getroffen && (h.art === "block" || h.art === "frau") && h.s > S.s - h.tiefe && h.spuren.includes(S.spur))) return;
      } else if (rest < 6 && d !== ab.dreh) S.falsch = S.idx;   // an der Ecke in die falsche Richtung gewischt (weiter vorn war es ein Spurwechsel)
      const neu = Math.max(-1, Math.min(1, S.spur + d));
      if (neu !== S.spur) { S.spur = neu; T.spur(); }
    } else if (art === "hoch") {
      if (S.y <= 0) springen(); else S.sprungPuffer = PUFFER;   // kurz vor der Landung gedrückt: gleich nach der Landung springen
    } else if (art === "runter") {
      S.duck = DUCKEN; T.ducken(); if (S.y > 0) S.vy = Math.min(S.vy, -9);
    }
  }
  function springen() { S.vy = SPRUNG; S.duck = 0; S.sprungPuffer = 0; T.sprung(); }
  const TASTEN = { ArrowLeft: "links", KeyA: "links", ArrowRight: "rechts", KeyD: "rechts", ArrowUp: "hoch", KeyW: "hoch", Space: "hoch", ArrowDown: "runter", KeyS: "runter" };
  addEventListener("keydown", (e) => {
    if ((e.code === "KeyP" || e.code === "Escape") && (zustand === "laeuft" || zustand === "pause")) { e.preventDefault(); pauseUm(); return; }
    if (DU.an && (e.code === "KeyA" || e.code === "KeyB")) { e.preventDefault(); if (!e.repeat) duellTaste(e.code === "KeyA" ? "A" : "B"); return; }
    if (BU.an && zustand === "laeuft" && (e.code === "Enter" || e.code === "NumpadEnter")) { e.preventDefault(); bueroTaste("hoch"); return; }
    if (PF.an && zustand === "laeuft" && (e.code === "Enter" || e.code === "NumpadEnter")) { e.preventDefault(); pfeileTaste("hoch"); return; }
    if (PU.an && zustand === "laeuft" && (e.code === "Enter" || e.code === "NumpadEnter")) { e.preventDefault(); pulliTaste("hoch"); return; }
    if (ZL.an && ZL.an.taste && zustand === "laeuft" && (e.code === "Enter" || e.code === "NumpadEnter")) { e.preventDefault(); ZL.an.taste("hoch"); return; }
    if (e.code === "KeyQ" && RN.an && zustand === "laeuft") { e.preventDefault(); if (!e.repeat) konterEinsetzen(); return; }   // Wettrennen: Konter
    if (e.code === "KeyE" && RN.an && zustand === "laeuft") { e.preventDefault(); if (!e.repeat) angriffEinsetzen(0); return; }   // Wettrennen: ersten Angriffs-Booster einsetzen
    const art = TASTEN[e.code];
    if (!art || zustand !== "laeuft") return;
    e.preventDefault(); gedrueckt.add(art); flugTasten();
    if (!e.repeat) eingabe(art);
  });
  // im Flug zählt, welche Tasten gerade gehalten werden
  const gedrueckt = new Set();
  const flugTasten = () => {
    FL.tasten.x = (gedrueckt.has("rechts") ? 1 : 0) - (gedrueckt.has("links") ? 1 : 0);
    FL.tasten.y = (gedrueckt.has("hoch") ? 1 : 0) - (gedrueckt.has("runter") ? 1 : 0);
  };
  addEventListener("keyup", (e) => { const art = TASTEN[e.code]; if (art) { gedrueckt.delete(art); flugTasten(); } });
  addEventListener("blur", () => { gedrueckt.clear(); flugTasten(); });
  let wisch = null;
  huelle.addEventListener("touchstart", (e) => { const t = e.touches[0]; wisch = { id: t.identifier, x: t.clientX, y: t.clientY, lx: t.clientX, ly: t.clientY, fertig: false }; if (FO.an) folieFinger(e.changedTouches[0]); }, { passive: true });
  huelle.addEventListener("touchmove", (e) => {
    if (zustand === "laeuft") e.preventDefault();
    if (FO.an) { folieZug(e.touches); return; }
    if (!wisch) return;
    if (ZL.an) { const t = e.touches[0]; if (zustand === "laeuft" && ZL.an.ziehen) ZL.an.ziehen(t.clientX - wisch.lx, huelle.clientWidth, t.clientY - wisch.ly); wisch.lx = t.clientX; wisch.ly = t.clientY; return; }
    if (zustand !== "laeuft" || BU.an || PF.an || PU.an || DU.an) return;   // hier zählt nur das Antippen, ein verrutschter Finger soll nicht zusätzlich eine Tür öffnen oder werfen
    if (FL.an) {                      // im Flug folgt das Flugzeug dem Finger (relativ, egal wo man hinfasst)
      const t = e.touches[0], k = 18 / Math.max(300, huelle.clientWidth);
      FL.zx = Math.max(-FX, Math.min(FX, FL.zx + (t.clientX - wisch.lx) * k));
      if (FL.art !== "wasser" && FL.art !== "schlitten") FL.zy = Math.max(FY0, Math.min(FY1, FL.zy - (t.clientY - wisch.ly) * k));
      wisch.lx = t.clientX; wisch.ly = t.clientY; return;
    }
    if (wisch.fertig) return;
    const t = e.touches[0], dx = t.clientX - wisch.x, dy = t.clientY - wisch.y;
    if (Math.hypot(dx, dy) < 28) return;
    wisch.fertig = true;   // schon während des Wischens auslösen, das fühlt sich schneller an
    eingabe(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "links" : "rechts") : (dy < 0 ? "hoch" : "runter"));
  }, { passive: false });
  huelle.addEventListener("touchend", (e) => {
    const t = e.touches[0];
    if (t && wisch && (FL.an || ZL.an)) { const bleibt = t.identifier === wisch.id; wisch = { id: t.identifier, x: t.clientX, y: t.clientY, lx: t.clientX, ly: t.clientY, fertig: false }; if (bleibt) return; }   // ein zweiter Finger geht weg: der liegende lenkt weiter
    else wisch = null;
    if (ZL.an && ZL.an.loslassen) ZL.an.loslassen();
  });
  // Einpacken geht auch mit gedrückter Maustaste
  let mausX = null;
  huelle.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { mausX = e.clientX; if (FO.an) folieAnsetzen(); } if (BU.an && renderer && e.target === renderer.domElement) bueroTippen(e); if (PF.an && renderer && e.target === renderer.domElement) pfeileTippen(e); if (PU.an && renderer && e.target === renderer.domElement) pulliTippen(e); if (ZL.an && ZL.an.tippen && renderer && e.target === renderer.domElement) ZL.an.tippen(); });
  huelle.addEventListener("pointermove", (e) => { if (PF.an && renderer) pfeileZeiger(e); if (ZL.an && ZL.an.ziehen && e.pointerType === "mouse" && (mausX !== null || !ZL.an.nurGedrueckt)) ZL.an.ziehen(e.movementX, huelle.clientWidth, e.movementY); });
  addEventListener("pointermove", (e) => { if (mausX !== null && e.pointerType === "mouse" && FO.an) { folieWisch(e.clientX - mausX); mausX = e.clientX; } });
  addEventListener("pointerup", (e) => { if (e.pointerType === "mouse" && mausX !== null && ZL.an && ZL.an.loslassen) ZL.an.loslassen(); mausX = null; });

  // ---------- Pause und Ton ----------
  const zweiBeine = (f) => !!(f.mensch || f.zweibeiner);   // Anja und Fröbelinchen laufen aufrecht und haben Arme
  function pauseUm() {
    if (zustand === "laeuft") { zustand = "pause"; weiterIn = 0; pauseFeld.hidden = false; T.musikStop(); }
    else if (zustand === "pause" && weiterIn > 0) { weiterIn = 0; warnung.classList.remove("an"); pauseFeld.hidden = false; }   // beim Herunterzählen wieder angehalten
    else if (zustand === "pause") {
      pauseFeld.hidden = true; weiterIn = 1.5; meldung("3", "Gleich geht es weiter");
      if (handy && vollbild && !document.fullscreenElement) vollbildAn();   // nach Bildschirmsperre wieder ins Vollbild
    }
  }
  // Nach der Pause kurz herunterzählen (3, 2, 1 in anderthalb Sekunden): sonst läuft man sofort in vollem Tempo ins nächste Hindernis
  let weiterIn = 0;
  function pauseZaehlen(echt) {
    const vorher = Math.ceil(weiterIn * 2); weiterIn -= Math.min(.1, echt); const jetzt = Math.ceil(weiterIn * 2);
    if (weiterIn <= 0) { weiterIn = 0; zustand = "laeuft"; warnung.classList.remove("an"); T.musik(aktuelleMusik()); }
    else if (jetzt !== vorher) meldung(String(jetzt), "Gleich geht es weiter");
  }
  pauseKnopf.addEventListener("click", () => { if (zustand === "laeuft" || zustand === "pause") pauseUm(); });
  $(".lauf-weiter").addEventListener("click", pauseUm);
  document.addEventListener("visibilitychange", () => { if (document.hidden && T) { T.verlorenStop(); T.fahrt(null); } if (document.hidden && (zustand === "laeuft" || weiterIn > 0 && zustand === "pause")) pauseUm(); });
  const tonAnzeigen = (an) => { tonKnopf.textContent = an ? "🔊" : "🔇"; tonKnopf.setAttribute("aria-label", an ? "Ton aus" : "Ton an"); };
  tonKnopf.addEventListener("click", async () => { await laden(); T.start(); tonAnzeigen(T.umschalten()); });
  try { tonAnzeigen(localStorage.getItem("froebelinchen-ton") !== "aus"); } catch (e) {}

  // ---------- Start, Ende, Vollbild ----------
  let vollbild = false;
  async function vollbildAn() {
    vollbild = true; rahmen.classList.add("vollbild"); document.body.classList.add("spiel-offen");
    try { await (rahmen.requestFullscreen || rahmen.webkitRequestFullscreen).call(rahmen); } catch (e) {}
  }
  function vollbildAus() {
    if (!vollbild) return;
    if (DO.an) dorfAus();
    if (AB.an) { pauseFeld.hidden = true; abenteuerSchluss({ strecke: AB.an, kerzen: 0, grund: "" }); }
    if (AB.karte) abenteuerZu();
    vollbild = false; rahmen.classList.remove("vollbild"); document.body.classList.remove("spiel-offen"); if (T) T.verlorenStop();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (zustand === "laeuft" || zustand === "pause" || zustand === "fang" || zustand === "rettung") { pauseFeld.hidden = true; weiterFeld.hidden = true; ende("Pause gemacht"); }
  }
  zu.addEventListener("click", vollbildAus);
  // Aufruf aus der Spielauswahl: am Handy Vollbild mit Anleitung, gestartet wird erst mit „Los geht’s“
  window.froebelRennen = { oeffnen() { if (handy) { vollbildAn(); if (kannWebGL) laden(); } else rahmen.scrollIntoView({ behavior: "smooth", block: "center" }); } };
  if (fruehOffen && rahmen.classList.contains("vollbild")) { vollbild = true; if (kannWebGL) laden(); }
  // Das Vollbild geht auch verloren, wenn das Handy gesperrt wird oder man kurz die App wechselt: eine laufende Runde wird dann nur pausiert, nicht beendet
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement || !vollbild) return;
    if (zustand === "laeuft" || weiterIn > 0 && zustand === "pause") pauseUm();
    else if (zustand !== "pause" && zustand !== "rettung" && zustand !== "fang" && rennFeld.hidden) vollbildAus();   // offene Wettrennen-Lobby bleibt stehen (man wechselt kurz die App, um den Code zu verschicken)
  });

  losKnopf.addEventListener("click", async () => {
    if (RN.an && zustand === "aus") { if (!RN.gWeg && rennModul) rennModul.revanche(); return; }   // im Wettrennen: nie allein weiterspielen, dafür gibt es „Wettrennen verlassen“
    if (handy && !vollbild) vollbildAn();
    await laden();
    T.start(); T.verlorenStop();
    if (RN.an) { rennenAus(); neu(); }                  // nach einem Wettrennen wieder ein normales Spiel
    else if (zustand === "aus") neu();
    zustand = "laeuft"; window.froebelAktiv = "lauf"; KONTO.nachsehen();
    ueber.hidden = true; ladenZu(); topFeld.hidden = true; eintragForm.hidden = true; uhr.getDelta();
    T.musik(zoneMusik());
  });

  // Rundenende: zuerst eine kurze Szene (Anja fängt Fröbelinchen bzw. Fröbelinchen prallt ab), dann das Ergebnis
  function verlieren(grund, art) {
    if (zustand !== "laeuft") return;
    if (AB.an && AB.m.absturz(art)) return;               // im Abenteuer kostet das erst einen Luftballon
    zustand = "fang"; schlussSzene = { grund, art, t: 0 };
    T.musikStop(); if (art === "anja") T.anja(); else T.knall();
    if (!AB.an) T.verloren();                           // Weckton, bis man „Nochmal“ drückt oder das Spiel schließt
    if (navigator.vibrate) navigator.vibrate(art === "anja" ? [60, 40, 60] : 80);
    wackeln = .5;
  }
  function ende(grund) {
    if (AB.an) { abenteuerSchluss({ strecke: AB.an, kerzen: 0, grund }); return; }
    if (ZA) ZA.ende(grund === "Pause gemacht" && zustand !== "fang" && zustand !== "rettung");
    SL.an = false; if (slotUI) slotUI.hidden = true;
    blende.style.opacity = 0;                           // nie mit Slot oder weißer Blende hinter dem Ergebnis stehen bleiben
    zustand = "aus"; window.froebelAktiv = null; T.musikStop(); T.fahrt(null); warnung.classList.remove("an");
    const p = Math.floor(punkte), neuerRekord = p > rekord && p > 0;
    if (neuerRekord) { rekord = p; schreib("froebelinchen-rennt-rekord", rekord); }
    const dorfPlus = Math.round(sternZahl * dorfBonus());   // Bonus aus dem Fröbeldorf
    konto.sterne += sternZahl + dorfPlus; schreib("froebelinchen-rennt-konto", konto);
    const geschafft = aufgabenPruefen(), dorfHerz = dorfWunschPruefen(); dorfMarke();
    ueberTitel.textContent = grund;
    if (geschafft.length) {                              // kurz: eine Zeile mit Anzahl und Sternen, darunter die Aufgaben klein
      const lohn = geschafft.reduce((n, a) => n + a.lohn, 0), klein = document.createElement("small");
      ueberText.textContent = `✓ ${geschafft.length === 1 ? "Aufgabe" : geschafft.length + " Aufgaben"} geschafft · +${lohn} ★`;
      klein.textContent = geschafft.map(a => a.text).join(" · "); ueberText.append(klein);
    } else ueberText.textContent = `Rekord ${rekord} · Sterne gesamt ${konto.sterne}`;
    const dorfZiel = konto.dorf && konto.dorf.ziel; if (dorfPlus || dorfZiel) { const d = document.createElement("small"); d.textContent = [dorfPlus ? `Dorf-Bonus +${dorfPlus} ★` : "", dorfZiel ? (konto.sterne >= dorfZiel.p ? `Du kannst bauen: ${dorfZiel.n}` : `${dorfZiel.n}: ${konto.sterne} von ${dorfZiel.p} ★`) : ""].filter(Boolean).join(" · "); ueberText.append(d); }   // zeigt nach jeder Runde, wofür man läuft
    if (dorfHerz) { const d = document.createElement("small"); d.textContent = "Wunsch erfüllt! Im Dorf wartet ein ♥\uFE0E auf dich."; ueberText.append(d); }
    ergebnis.hidden = false; ueber.classList.add("ergebnis");
    ergebnis.querySelector(".le-punkte b").textContent = p;
    ergebnis.querySelector(".le-sterne").textContent = sternZahl;
    ergebnis.querySelector(".le-meter").textContent = Math.round(strecke);
    ergebnis.querySelector(".le-welt").textContent = BU.an ? "Ankes Büro" : PF.an ? "Pfeil-Duell" : PU.an ? "Pulli-Werkstatt" : ZL.an ? ZL.an.name : FO.an ? "Einpacken" : DU.an ? "Kissenschlacht" : FL.an ? ({ wasser: "Wasserwelt", schlitten: "Schlittenfahrt" }[FL.art] || "Luftwelt") : W.zonen[Math.min(R.welt, W.zonen.length - 1)].name;
    ergebnis.querySelector(".le-rekord").hidden = !neuerRekord;
    if (neuerRekord) T.rekord(); else T.ende();
    if (!tutorialFertig && strecke >= 150) { tutorialFertig = true; ueber.classList.remove("neuling"); schreib("froebelinchen-rennt-tutorial", true); }
    aufgabenZeigen();
    stufeNachRunde(p);
    if (RN.an) { RN.aus = true; RN.m = Math.round(strecke); rennenUrteil(); }
    // passt das Namensfeld nicht ganz ins Bild (kleine Handys), zu den Punkten scrollen: Punkte und Namensfeld stehen dann oben
    requestAnimationFrame(() => {
      const info = $(".lauf-info"); info.scrollTop = 0;
      const feld = eintragForm.getBoundingClientRect(), ib = info.getBoundingClientRect();
      if (!eintragForm.hidden && feld.bottom > ib.bottom) info.scrollTop += ergebnis.querySelector(".le-punkte").getBoundingClientRect().top - ib.top - 6;
    });
    eintragenAnbieten(p, Math.ceil(R.zeit));
    losKnopf.textContent = "Nochmal";
    ueber.hidden = false;
    if (RN.an) zuschauenAn();
  }

  // ---------- Aufgaben ----------
  const AUFGABEN = [
    { id: "sterne25", text: "Sammle 25 Sterne in einer Runde", lohn: 20, ok: () => sternZahl >= 25 },
    { id: "bauernhof", text: "Lauf bis zum Bauernhof", lohn: 20, ok: () => R.welt >= 1 },
    { id: "booster2", text: "Nimm 2 Booster in einer Runde", lohn: 20, ok: () => R.booster >= 2 },
    { id: "meter800", text: "Lauf 800 Meter", lohn: 30, ok: () => strecke >= 800 },
    { id: "schubs", get text() { return `Schubs ${JAGD()} einmal um`; }, lohn: 25, ok: () => R.schubs >= 1 },
    { id: "see", text: "Lauf bis an den See", lohn: 30, ok: () => R.welt >= 2 },
    { id: "sterne60", text: "Sammle 60 Sterne in einer Runde", lohn: 40, ok: () => sternZahl >= 60 },
    { id: "herbst", text: "Lauf bis in den Herbstwald", lohn: 40, ok: () => R.welt >= 3 },
    { id: "laterne", text: "Lauf bis zum Laternenfest", lohn: 50, ok: () => R.welt >= 4 },
    { id: "winter", text: "Lauf bis ins Winterland", lohn: 60, ok: () => R.welt >= 5 },
    { id: "dschungel", text: "Lauf bis in den Dschungel", lohn: 70, ok: () => R.welt >= 6 },
    { id: "pfeile", glueck: true, text: "Triff Aylin im Pfeil-Duell 5× am Kopf", lohn: 60, ok: () => (R.kopf || 0) >= 5 },
    { id: "pulli", glueck: true, text: "Kleb 12 Teile auf Aylins Pulli", lohn: 60, ok: () => (R.pulli || 0) >= 12 },
    { id: "turm", glueck: true, text: "Stapel im Tortenturm 12 Böden", lohn: 60, ok: () => (R.turm || 0) >= 12 },
    { id: "wolken", glueck: true, text: "Hüpf auf den Wolken 45 Meter hoch", lohn: 60, ok: () => (R.wolken || 0) >= 45 },
    { id: "wind", glueck: true, text: "Sammle im Farbenwind 40 Farbtropfen", lohn: 60, ok: () => (R.wind || 0) >= 40 },
    { id: "knaeuel", glueck: true, text: "Roll das Wollknäuel auf 2 Meter", lohn: 60, ok: () => (R.knaeuel || 0) >= 200 },
    { id: "enten", glueck: true, text: "Bring 20 Küken zum Teich", lohn: 60, ok: () => (R.enten || 0) >= 20 },
    { id: "burg", glueck: true, text: "Hol mit dem Katapult 4 Sterne herunter", lohn: 60, ok: () => (R.burg || 0) >= 4 },
    { id: "riff", text: "Tauch bis zum Unterwasser-Riff", lohn: 80, ok: () => R.welt >= 7 },
    { id: "meter2500", text: "Lauf 2500 Meter", lohn: 80, ok: () => strecke >= 2500 },
    { id: "luftwelt", text: "Flieg in die Luftwelt", lohn: 100, ok: () => R.fluege >= 1 },
    { id: "ringe10", text: "Flieg durch 10 Ringe in einer Runde", lohn: 60, ok: () => R.ringe >= 10 },
    { id: "tore15", text: "Fahr mit dem Schlitten durch 15 Tore", lohn: 60, ok: () => R.tore >= 15 },
  ];
  const aktiveAufgaben = () => {
    if (AUFGABEN.every(a => erledigt.includes(a.id))) { erledigt = []; schreib("froebelinchen-rennt-aufgaben", erledigt); }   // alle geschafft: von vorn
    let glueck = 0;                                      // „glueck“: braucht ein bestimmtes Sonderlevel von der Walze, davon steht höchstens eine in der Liste
    return AUFGABEN.filter(a => !erledigt.includes(a.id) && (!a.glueck || glueck++ < 1)).slice(0, 3);
  };
  // Pro Runde zählen die angezeigten Aufgaben (nachrückende kommen erst in der nächsten Runde dran) und jede offene Sonderlevel-Aufgabe,
  // denn welches Sonderlevel kommt, entscheidet die Walze.
  const aufgabenGeschafft = () => { const zeigt = aktiveAufgaben(); return AUFGABEN.filter(a => !erledigt.includes(a.id) && (a.glueck || zeigt.includes(a)) && (R.gemeldet.has(a.id) || a.ok())); };
  function aufgabenPruefen() {
    const neu = aufgabenGeschafft(); R.pulli = 0;
    for (const a of neu) { erledigt.push(a.id); konto.sterne += a.lohn; }
    schreib("froebelinchen-rennt-aufgaben", erledigt); schreib("froebelinchen-rennt-konto", konto);
    return neu;
  }
  function aufgabenZeigen() {
    const liste = aktiveAufgaben();
    aufgabenFeld.innerHTML = "<p>Aufgaben</p><ul></ul>";
    const ul = aufgabenFeld.querySelector("ul");
    for (const a of liste) {
      const li = document.createElement("li"); li.textContent = (a.glueck ? "🎰 " : "") + a.text;   // 🎰 wie auf der Walze: kommt im Sonderlevel dran
      const em = document.createElement("em"); em.textContent = `+${a.lohn} ★`; li.append(em); ul.append(li);
    }
  }
  aufgabenZeigen();

  // ---------- Figurenwahl: Fröbelinchen oder Schildkröte Leo ----------
  const figurFeld = rahmen.querySelector(".lauf-figur");
  const figurKnoepfe = FIGUR_LISTE.map(f => {
    const k = document.createElement("button"); k.type = "button"; k.dataset.figur = f.id;
    k.innerHTML = `<span class="lf-bild" aria-hidden="true">${f.emoji}</span><span class="lf-name"></span>`;
    figurFeld.append(k); return k;
  });
  let bestaetigen = null;                             // Figur, die gerade auf „Kaufen?“ steht
  const figurHinweis = rahmen.querySelector(".fig-hinweis"), figurSterne = rahmen.querySelectorAll(".fig-sterne"), figurKnopf = $(".lauf-figur-knopf"), figurPanel = $(".lauf-figuren");
  function figurKnoepfeZeigen() {
    figurSterne.forEach(e => { e.textContent = `★ ${konto.sterne.toLocaleString("de-DE")}`; });
    figurKnopf.querySelector("i").textContent = figurDaten(figur).emoji;
    figurKnoepfe.forEach((k, i) => {
      const f = FIGUR_LISTE[i], offen = frei(f.id), hat = gekauft(f.id), kaufbar = offen && !hat;
      k.setAttribute("aria-disabled", String(!offen)); k.setAttribute("aria-pressed", String(f.id === figur));
      k.classList.toggle("kaufbar", kaufbar); k.classList.toggle("bestaetigen", kaufbar && bestaetigen === f.id);
      k.classList.toggle("zu-teuer", kaufbar && konto.sterne < f.preis);
      k.querySelector(".lf-name").textContent = !offen ? `🔒 Stufe ${f.stufe}` : !hat ? (bestaetigen === f.id ? "Kaufen?" : `${f.preis} ★`) : f.name;
      k.title = !offen ? `${f.name}: ab Fröbel-Stufe ${f.stufe}` : !hat ? `${f.name} für ${f.preis} Sterne freischalten` : f.name;
    });
  }
  // Eigene Seite mit allen Figuren; eine gekaufte antippen wählt sie und führt zurück ins Menü
  const figurenZu = () => { figurPanel.hidden = true; bestaetigen = null; figurKnoepfeZeigen(); };
  figurKnopf.addEventListener("click", () => {
    const f = FIGUR_LISTE.find(x => !frei(x.id));
    figurHinweis.textContent = `Alle ${tausend(EP_JE_STUFE)} Punkte steigst du eine Fröbel-Stufe auf und bekommst 50 ★.` + (f ? ` Ab Stufe ${f.stufe} gibt es ${f.name}.` : "");
    figurKnoepfeZeigen(); figurPanel.hidden = false;
  });
  $(".lf-zu").addEventListener("click", figurenZu); $(".lf-x").addEventListener("click", figurenZu);
  ueber.classList.toggle("neuling", !tutorialFertig);     // Bedienung nur vor der ersten Runde, danach stehen dort die Aufgaben
  // Tippen: gekaufte Figur wählen; freigeschaltete erst „Kaufen?“, beim zweiten Tippen kaufen
  function figurAntippen(id) {
    const f = figurDaten(id);
    if (!frei(id)) {
      bestaetigen = null; figurHinweis.textContent = `${f.name} gibt es ab Fröbel-Stufe ${f.stufe} für ${f.preis} ★. Bis dahin fehlen dir noch ${tausend((f.stufe - 1) * EP_JE_STUFE - erfahrung)} Punkte.`; figurKnoepfeZeigen(); return;
    }
    if (gekauft(id)) { bestaetigen = null; figurHinweis.textContent = ""; figurWechseln(id); figurenZu(); return; }
    if (konto.sterne < f.preis) {
      bestaetigen = null; figurHinweis.textContent = `${f.name} kostet ${f.preis} ★, dir fehlen noch ${f.preis - konto.sterne} ★.`; figurKnoepfeZeigen(); return;
    }
    if (bestaetigen !== id) { bestaetigen = id; figurHinweis.textContent = `${f.name} für ${f.preis} ★ freischalten? Nochmal tippen zum Kaufen.`; figurKnoepfeZeigen(); return; }
    konto.sterne -= f.preis; konto.figuren.push(id); schreib("froebelinchen-rennt-konto", konto);
    bestaetigen = null; T.rekord(); figurHinweis.textContent = `${f.emoji} ${f.name} gehört jetzt dir!`;
    figurWechseln(id); figurKnoepfeZeigen();
  }
  figurKnoepfeZeigen();
  // Fröbel-Stufe mit Balken; nach einer Runde füllt er sich von alt nach neu
  const stufeFeld = rahmen.querySelector(".lauf-stufe"), stufeBalken = stufeFeld.querySelector(".fs-balken i"), stufeNeu = stufeFeld.querySelector(".fs-neu");
  const tausend = (n) => Math.floor(n).toLocaleString("de-DE");
  function stufeZeigen(ep) {
    const st = stufeVon(ep), rest = ep - (st - 1) * EP_JE_STUFE;
    stufeFeld.querySelector(".fs-nr").textContent = st;
    stufeFeld.querySelector(".fs-ep").textContent = `noch ${tausend(EP_JE_STUFE - rest)} Punkte`;
    stufeBalken.style.width = (rest / EP_JE_STUFE * 100).toFixed(1) + "%";
  }
  stufeZeigen(erfahrung);
  { const wer = document.createElement("p"); wer.className = "lauf-wer"; wer.append("👤 ", Object.assign(document.createElement("b"), { textContent: KONTO.name() }), " ");
    const ab = Object.assign(document.createElement("button"), { type: "button", textContent: "Abmelden" }); let frage = null;
    ab.addEventListener("click", () => {                  // zweimal tippen: ohne Passwort kommt man nicht wieder hinein
      if (frage) { clearTimeout(frage); frage = null; ab.textContent = "Abmelden"; KONTO.abmelden(); return; }   // fragt nach, wenn noch etwas nicht gespeichert ist
      ab.textContent = "Wirklich abmelden?"; frage = setTimeout(() => { frage = null; ab.textContent = "Abmelden"; }, 4000);
    });
    wer.append(ab); $(".lauf-wahl").append(wer); }
  function stufeNachRunde(p) {
    const alt = erfahrung, altStufe = stufeVon(alt);
    erfahrung += p; schreib("froebelinchen-rennt-erfahrung", erfahrung);
    const neuStufe = stufeVon(erfahrung), texte = [];
    if (neuStufe > altStufe) {
      konto.sterne += 50 * (neuStufe - altStufe); schreib("froebelinchen-rennt-konto", konto);
      texte.push(`Fröbel-Stufe ${neuStufe} erreicht! +${50 * (neuStufe - altStufe)} ★`);
      for (const f of FIGUR_LISTE) if (f.stufe > altStufe && f.stufe <= neuStufe) texte.push(`${f.emoji} ${f.name} gibt es jetzt für ${f.preis} ★!`);
      // Balken erst voll laufen lassen, dann in der neuen Stufe von vorn
      stufeBalken.style.width = "100%";
      setTimeout(() => { stufeBalken.style.transition = "none"; stufeBalken.style.width = "0%"; void stufeBalken.offsetWidth; stufeBalken.style.transition = ""; stufeZeigen(erfahrung); }, 1250);
      T.rekord();
    } else { stufeZeigen(alt); requestAnimationFrame(() => stufeZeigen(erfahrung)); }
    stufeNeu.textContent = texte.join(" "); stufeNeu.hidden = !texte.length;
    figurKnoepfeZeigen();
  }
  function blasePassen(f) { blase.scale.setScalar(spieler.blaseS * f); blase.position.y = spieler.blaseY; }
  function figurWechseln(gewaehlt) {
    if (gewaehlt === figur || (zustand !== "start" && zustand !== "aus")) return;
    figur = gewaehlt; schreib("froebelinchen-rennt-figur", figur); figurKnoepfeZeigen();
    if (!spieler) return;                                   // 3D noch nicht geladen: wird beim Aufbau gebaut
    if (zustand === "aus" && !RN.an && (DU.an || FO.an || BU.an || PF.an || PU.an || ZL.an)) neu();   // Runde endete im Sonderlevel: zurück auf den Weg, sonst stünde die neue Figur mitten in der Szene
    const alt = spieler.gruppe;
    spieler = W.figurBauen(figur);
    const eltern = alt.parent || szene;                     // im Ergebnis nach einem Flug sitzt die Figur im Flugzeug
    eltern.remove(alt); alt.remove(blase); eltern.add(spieler.gruppe);
    spieler.gruppe.add(blase); blasePassen(1);
    if (FL.an) {
      const [cy, cz, cs] = spieler.cockpit;
      spieler.gruppe.position.set(0, cy, cz); spieler.gruppe.scale.setScalar(cs); spieler.beine.forEach(b => { b.oben.visible = false; });
    } else { spieler.gruppe.position.copy(alt.position); spieler.gruppe.rotation.copy(alt.rotation); }
    W.ausstattungSetzen(spieler, konto.an);
    if (FL.an) FW.insCockpit(spieler, cockpitOrt());
    if (anja.wer !== JAGD()) {                              // Anja gewählt (oder wieder abgewählt): Verfolgerin austauschen
      const altA = anja, el = altA.gruppe.parent || szene;
      anja = verfolgerBauen(); el.remove(altA.gruppe); el.add(anja.gruppe);
      anja.gruppe.position.copy(altA.gruppe.position); anja.gruppe.rotation.copy(altA.gruppe.rotation); anja.gruppe.visible = altA.gruppe.visible;
      anja.beine.forEach(b => { b.oben.visible = altA.beine[0].oben.visible; });
      if (FL.an) FW.insCockpit(anja, cockpitOrt());
    }
    T.booster();
  }
  figurKnoepfe.forEach(k => k.addEventListener("click", async () => { await laden(); T.start(); figurAntippen(k.dataset.figur); }));

  // ---------- Sterne-Shop ----------
  // Vorschaubilder: eine eigene kleine Giraffe wird mit den Teilen fotografiert (eigener Renderer, nur solange der Laden offen ist)
  let foto = null;
  const miniBilder = {};
  function fotografieren(ids, art) {
    if (!foto) {
      const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setSize(256, 256, false); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
      const sz = new THREE.Scene(), licht = new THREE.DirectionalLight("#fff3e0", 2.6);
      licht.position.set(2, 4, -3); sz.add(new THREE.HemisphereLight("#ffffff", "#c9a87a", 1.4), licht);
      foto = { r, sz, figuren: {}, kam: new THREE.PerspectiveCamera(30, 1, .05, 50) };
    }
    const { r, sz, kam } = foto;
    if (!foto.figuren[figur]) { const f = W.figurBauen(figur); sz.add(f.gruppe); foto.figuren[figur] = f; }
    for (const [k, f] of Object.entries(foto.figuren)) f.gruppe.visible = k === figur;
    const gir = foto.figuren[figur];
    W.ausstattungSetzen(gir, ids);
    sz.updateMatrixWorld(true);
    const z = new THREE.Vector3();
    const ks = gir.kopfSkala || 1, hs = gir.halsSkala || 1;   // große Köpfe: Kamera weiter weg
    if (art === "kopf") { gir.kopf.getWorldPosition(z); z.y += .08 * ks; kam.position.set(z.x + .62 * ks, z.y + .12 * ks, z.z - .92 * ks); }
    else if (art === "hals") { gir.hals.getWorldPosition(z); z.y += .2 * hs; z.z -= .2 * hs; kam.position.set(z.x + .75 * hs, z.y + .25 * hs, z.z - 1.05 * hs); }
    else if (art === "ruecken") { z.set(...gir.fotoRuecken[0]); kam.position.set(...gir.fotoRuecken[1]); }
    else { z.set(...gir.fotoGanz[0]); kam.position.set(...gir.fotoGanz[1]); }
    kam.lookAt(z);
    r.render(sz, kam);
    return r.domElement.toDataURL("image/png");
  }
  const fotoArt = (platz) => platz === "hals" ? "hals" : platz === "ruecken" ? "ruecken" : "kopf";
  let anprobe = null, kaufFrage = null;                 // kaufFrage: dieses Teil steht auf „Kaufen?“
  function mitAnprobe() {               // getragene Teile plus das anprobierte (ersetzt das Teil am selben Platz)
    if (!anprobe) return konto.an;
    const p = W.AUSSTATTUNG[anprobe].platz;
    return [...konto.an.filter(x => W.AUSSTATTUNG[x].platz !== p), anprobe];
  }
  function shopZeigen() {
    shop.querySelector(".ls-bank b").textContent = tausend(konto.sterne);
    const ul = shop.querySelector(".ls-liste"); ul.replaceChildren();
    const teile = Object.entries(W.AUSSTATTUNG).sort((a, b) => a[1].preis - b[1].preis);
    shop.querySelector(".ls-bild").src = fotografieren(mitAnprobe(), "ganz");
    const a0 = anprobe && W.AUSSTATTUNG[anprobe];
    shop.querySelector(".ls-anprobe").textContent = a0
      ? (konto.besitz.includes(anprobe) ? `${a0.name}: gehört dir schon.` : kaufFrage === anprobe ? `${a0.name} für ${a0.preis} ★ kaufen? Nochmal tippen.` : `Anprobe: ${a0.name} für ${a0.preis} ★` + (konto.sterne < a0.preis ? ` (dir fehlen noch ${a0.preis - konto.sterne} ★)` : ""))
      : "Tipp ein Teil an, um es anzuprobieren.";
    for (const [id, a] of teile) {
      const li = document.createElement("li"), bild = document.createElement("img"), name = document.createElement("span"), k = document.createElement("button");
      const key = figur + ":" + id;
      if (!miniBilder[key]) miniBilder[key] = fotografieren([id], fotoArt(a.platz));
      bild.src = miniBilder[key]; bild.alt = ""; name.textContent = a.name;
      const hat = konto.besitz.includes(id), an = konto.an.includes(id);
      li.classList.toggle("traegt", an); li.classList.toggle("gewaehlt", anprobe === id);
      k.type = "button";
      k.textContent = hat ? (an ? "Ausziehen" : "Anziehen") : kaufFrage === id ? "Kaufen?" : `${a.preis} ★`;
      k.classList.toggle("an", an);
      k.classList.toggle("zu-teuer", !hat && konto.sterne < a.preis);
      li.addEventListener("click", () => { anprobe = anprobe === id ? null : id; kaufFrage = null; shopZeigen(); });
      k.addEventListener("click", (e) => {
        e.stopPropagation();
        // erster Tipp: anprobieren und fragen (oder sagen, wie viel fehlt), zweiter Tipp: kaufen
        if (!konto.besitz.includes(id) && (konto.sterne < a.preis || kaufFrage !== id)) { anprobe = id; kaufFrage = konto.sterne < a.preis ? null : id; shopZeigen(); return; }
        if (!konto.besitz.includes(id)) { konto.sterne -= a.preis; konto.besitz.push(id); T.booster(); }
        if (konto.an.includes(id)) konto.an = konto.an.filter(x => x !== id);
        else { konto.an = konto.an.filter(x => W.AUSSTATTUNG[x].platz !== a.platz); konto.an.push(id); }   // pro Platz nur ein Teil
        anprobe = kaufFrage = null;
        schreib("froebelinchen-rennt-konto", konto);
        W.ausstattungSetzen(spieler, konto.an); if (FL.an) FW.insCockpit(spieler, cockpitOrt()); shopZeigen();
      });
      li.append(bild, name, k); ul.append(li);
    }
  }
  function ladenZu() {
    shop.hidden = true; anprobe = kaufFrage = null; figurKnoepfeZeigen();
    if (foto) { foto.r.dispose(); foto.r.forceContextLoss(); foto = null; }   // die zweite 3D-Fläche wieder freigeben
  }
  $(".lauf-shop-knopf").addEventListener("click", async () => { await laden(); T.start(); shopZeigen(); shop.hidden = false; });
  $(".ls-zu").addEventListener("click", ladenZu);
  $(".ls-x").addEventListener("click", ladenZu);

  // ---------- Bestenliste ----------
  const ERLAUBT = /^[A-Za-zÄÖÜäöüßÀ-ÿ0-9 ._-]+$/;
  const SPERRE = ["arsch", "fick", "fotze", "hure", "nazi", "hitler", "wichs", "schlampe", "spast", "missgeburt", "fuck", "shit", "bitch", "cunt", "nigg", "porn"];
  let offeneRunde = null, topStand = "laedt", topDaten = { alle: [], woche: [], wochenende: [] }, topReiter = "alle";
  const zeile = (rang, name, punkte, eigen) => {
    const li = document.createElement("li"); if (eigen) li.className = "eigen";
    for (const [k, t] of [["bl-rang", rang], ["bl-name", name], ["bl-punkte", punkte]]) {
      const sp = document.createElement("span"); sp.className = k; sp.textContent = t; li.append(sp);
    }
    return li;
  };
  function topZeigen() {
    const liste = topDaten[topReiter], liga = topReiter === "wochenende", we = wochenende();
    const bauen = () => liste.length
      ? liste.map((e, i) => {
          const li = zeile(liga && i === 0 ? "🥇" : i + 1 + ".", e.name, tausend(e.punkte), e.name === KONTO.name());
          if (liga && i === 0) li.classList.add("gold");     // Weekend League: Platz 1 trägt die Goldmedaille
          return li;
        })
      : topStand !== "da" ? [zeile("", topStand === "laedt" ? "Wird geladen …" : "Keine Verbindung zur Bestenliste. Versuch es gleich nochmal.", "", false)]
      : [zeile("", liga ? (we.laeuft ? "Noch keine Einträge in dieser Runde. Lauf los und hol dir die Goldmedaille!" : "In der letzten Runde gab es keine Einträge.")
          : topReiter === "woche" ? "Diese Woche noch keine Einträge. Lauf los!" : "Noch keine Einträge. Lauf los und trag dich als Erstes ein!", "", false)];
    topListe.replaceChildren(...bauen());
    if (seitenOl && topStand === "da") { seitenOl.replaceChildren(...bauen()); seitenListe.hidden = false; }
    for (const k of document.querySelectorAll(".bl-reiter button")) k.setAttribute("aria-selected", k.dataset.reiter === topReiter);
    for (const p of document.querySelectorAll(".bl-woche-info")) {
      p.hidden = topReiter === "alle";
      p.textContent = !liga ? "Beginnt jeden Montag neu."
        : we.laeuft ? "Läuft bis Montag 6 Uhr. Wer am Ende vorn liegt, holt die Goldmedaille."
        : `Endstand der letzten Runde (${we.text}). Die nächste Runde startet am Freitag um 20:30 Uhr.`;
    }
  }
  // Die Woche läuft von Montag 0 Uhr deutscher Zeit bis Sonntagnacht, egal wo das Gerät gerade steht
  const berlin = (d) => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Berlin", weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", hourCycle: "h23" }).formatToParts(d).map(x => [x.type, x.value]));
  function wochenStart() {
    const p = berlin(new Date()), tag = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday);
    const montag = Date.UTC(+p.year, +p.month - 1, +p.day - tag);
    return new Date(montag - berlin(new Date(montag)).hour * 3600000).toISOString();
  }
  // Weekend League: Freitag 20:30 Uhr bis Montag 6 Uhr deutscher Zeit. Dazwischen steht dort der Endstand der letzten Runde.
  function wochenende(jetzt = new Date()) {
    const p = berlin(jetzt), tag = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday);
    const mitternacht = (versatz) => { const t = Date.UTC(+p.year, +p.month - 1, +p.day + versatz); return t - berlin(new Date(t)).hour * 3600000; };
    let fr = 4 - tag;                                                  // Tage bis zum Freitag dieser Woche
    if (jetzt.getTime() < mitternacht(fr) + 20.5 * 3600000) fr -= 7;   // noch nicht gestartet: die Runde der Vorwoche
    const von = new Date(mitternacht(fr) + 20.5 * 3600000), bis = new Date(mitternacht(fr + 3) + 6 * 3600000);
    const kurz = (d) => { const b = berlin(d); return `${b.day}.${b.month}.`; };
    return { laeuft: jetzt < bis, von: von.toISOString(), bis: bis.toISOString(), text: `${kurz(von)} bis ${kurz(bis)}` };
  }
  // Je Spieler zählt nur sein bester Wert. Gelesen wird in Hunderterschritten, bis zehn Namen zusammen sind (höchstens fünfmal)
  const topHolen = async (filter) => {
    const beste = new Map(), SEITE = 100;
    for (let n = 0; n < 5 && beste.size < 10; n++) {
      const r = await fetch(`${DB.url}/rest/v1/bestenliste?select=name,punkte&spiel=eq.rennt${filter}&order=punkte.desc,erstellt.asc&limit=${SEITE}&offset=${n * SEITE}`,
                            { headers: { apikey: DB.key }, cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const zeilen = await r.json();
      for (const e of zeilen) if (!beste.has(e.name)) beste.set(e.name, e);
      if (zeilen.length < SEITE) break;
    }
    return [...beste.values()].slice(0, 10);
  };
  async function bestenlisteLaden() {
    try {
      const we = wochenende();
      const [alle, woche, wochenendListe] = await Promise.all([topHolen(""), topHolen(`&erstellt=gte.${wochenStart()}`), topHolen(`&erstellt=gte.${we.von}&erstellt=lt.${we.bis}`)]);
      topDaten = { alle, woche, wochenende: wochenendListe }; topStand = "da"; topZeigen(); return true;
    } catch (e) {
      if (topStand !== "da") { topStand = "fehler"; topZeigen(); }   // schon einmal geladen: lieber die alte Liste als gar keine
      return false;
    }
  }
  function eintragenAnbieten(punkteRunde, sekunden) {
    eintragMeldung.textContent = ""; eintragMeldung.classList.remove("fehler");
    if (punkteRunde < 30 || sekunden < 1) { eintragForm.hidden = true; offeneRunde = null; return; }
    offeneRunde = { punkte: punkteRunde, sekunden };
    eintragName.value = KONTO.name(); eintragName.readOnly = true;
    eintragForm.hidden = false; eintragen();
  }
  // Trägt die Runde von selbst ein, der Name steht durch das Konto fest. Nur wenn es scheitert, erscheint der Knopf zum Wiederholen.
  const eintragZeile = (an) => { eintragForm.querySelector(".le-zeile").hidden = !an; eintragForm.querySelector("label").hidden = !an; };
  let eintragNr = 0;
  async function eintragen() {
    if (!offeneRunde) return;
    const name = KONTO.name(), runde = offeneRunde, nr = ++eintragNr; offeneRunde = null;   // jede Runde nur einmal eintragen
    const melden = (t, schlecht) => { if (nr !== eintragNr) return; eintragMeldung.textContent = t; eintragMeldung.classList.toggle("fehler", !!schlecht); };   // inzwischen läuft schon die nächste Runde: nichts mehr anzeigen
    eintragZeile(false); melden("Wird in die Bestenliste eingetragen …");
    try {
      await KONTO.eintragen(runde.punkte, runde.sekunden);
      const frisch = await bestenlisteLaden(), platzIn = (l) => l.findIndex(x => x.name === name) + 1;
      const listen = [["All Time", topDaten.alle], ["Diese Woche", topDaten.woche], ...(wochenende().laeuft ? [["Weekend League", topDaten.wochenende]] : [])];
      const neu = frisch ? listen.filter(([, l]) => platzIn(l) && l[platzIn(l) - 1].punkte === runde.punkte) : [], w = frisch ? platzIn(topDaten.woche) : 0;
      melden(neu.length ? "Eingetragen! " + neu.map(([t, l]) => `${t}: Platz ${platzIn(l)}`).join(" · ")
        : w ? `Eingetragen. Dein Bestes diese Woche bleiben ${tausend(topDaten.woche[w - 1].punkte)} Punkte (Platz ${w}).`
        : frisch ? "Eingetragen. Für die Top 10 hat es diesmal nicht gereicht." : "Eingetragen!");
      if (neu.length && nr === eintragNr && zustand === "aus" && runde.punkte < rekord) T.rekord();   // beim neuen Rekord klang es schon
    } catch (err) {
      if (nr !== eintragNr || zustand !== "aus") return;
      offeneRunde = runde; eintragZeile(true); melden(err instanceof TypeError ? "Keine Verbindung. Bist du online?" : "Hat nicht geklappt: " + err.message, true);
    }
  }
  eintragForm.addEventListener("submit", (e) => { e.preventDefault(); eintragen(); });
  for (const k of document.querySelectorAll(".bl-reiter button")) k.addEventListener("click", () => { topReiter = k.dataset.reiter; topZeigen(); });
  $(".lauf-top-knopf").addEventListener("click", () => { bestenlisteLaden(); topFeld.hidden = false; });
  $(".lt-zu").addEventListener("click", () => { topFeld.hidden = true; });
  $(".lt-x").addEventListener("click", () => { topFeld.hidden = true; });
  // ---------- Wettrennen: Lobby mit Code, beide laufen dieselbe Strecke, wer weiter kommt, gewinnt ----------
  const rennFeld = $(".lauf-rennen"), rennKnopf = $(".lauf-rennen-knopf"), rennLeiste = $(".lauf-rennen-leiste");
  let rennModul = null;
  function rennenAus() { zuschauenAus(); RN.an = false; RN.g = null; RN.aus = false; RN.urteil = ""; RN.gWeg = false; rennLeiste.hidden = true; revancheKnopf.hidden = true; verlassenKnopf.hidden = true; losKnopf.hidden = false; RN.angriffe = []; RN.konter = false; angriffLeiste.hidden = true; geistWeg(); if (rennModul) rennModul.ende(); }
  // Nach einem Wettrennen gibt es statt „Nochmal“ nur die Revanche und einen eigenen Knopf zum Verlassen
  const verlassenKnopf = document.createElement("button");
  verlassenKnopf.type = "button"; verlassenKnopf.className = "pill ghost lauf-verlassen"; verlassenKnopf.textContent = "Wettrennen verlassen"; verlassenKnopf.hidden = true;
  losKnopf.after(verlassenKnopf);
  verlassenKnopf.addEventListener("click", () => { rennenAus(); rennFeld.hidden = true; ueberTitel.textContent = "Fröbelinchen rennt"; });
  function rennenGegnerWeg() { if (!RN.an) return; RN.gWeg = true; rennenAnzeige(); }
  // Revanche: ein Knopf auf dem Ergebnisbild bringt beide zurück in denselben Lobby-Raum
  const revancheKnopf = document.createElement("button");
  revancheKnopf.type = "button"; revancheKnopf.className = "pill lauf-revanche"; revancheKnopf.hidden = true;
  losKnopf.before(revancheKnopf);
  revancheKnopf.addEventListener("click", () => { if (rennModul) rennModul.revanche(); });
  // Attacken (Angriffs-Booster): alle ANGRIFF_ALLE Punkte einer Runde wird eine frei (höchstens drei auf Vorrat).
  // Sie heißen bewusst nicht „Booster“, denn Booster helfen im Spiel sonst einem selbst; Knopf und Meldung nennen den Gegner.
  // Einsetzen per Knopf links unten oder mit Taste E; Bremse, Halbe Punkte und Glatteis treffen den Gegner.
  // Der Konter-Knopf steht immer unten in der Spalte: grau, füllt sich mit den Punkten und ist nach KONTER_ALLE Punkten farbig und nutzbar
  // (Taste Q). Eingesetzt wartet er auf die nächste Attacke des Gegners: Sie prallt ab, trifft ihn selbst, und es gibt 500 Punkte obendrauf.
  // Danach lädt er von vorn. Zurückgeschickte Attacken („zurueck-…“) lassen sich nicht noch einmal kontern, nur der Schild hält sie auf.
  const ANGRIFF_ALLE = 5000, KONTER_ALLE = 1000;
  const ANGRIFFE = {
    langsam: { bild: "🐌", name: "Bremse", ich: (g) => `${g} läuft 3 Sekunden nur halb so schnell`, er: (g) => `${g} bremst dich: 3 Sekunden halbes Tempo` },
    halb: { bild: "½", name: "½ Punkte", ich: (g) => `${g} bekommt 5 Sekunden nur halbe Punkte`, er: (g) => `${g} halbiert 5 Sekunden lang deine Punkte` },
    eis: { bild: "❄️", name: "Glatteis", ich: (g) => `${g} rutscht 5 Sekunden übers Glatteis`, er: (g) => `${g} lässt dich 5 Sekunden rutschen` },
  };
  const angriffLeiste = document.createElement("div"), konterKnopf = document.createElement("button");
  angriffLeiste.className = "lauf-angriffe"; angriffLeiste.hidden = true;
  konterKnopf.type = "button"; konterKnopf.className = "lauf-konter"; konterKnopf.innerHTML = "<span>🪃</span><small>Konter</small><i>🛡</i>";
  konterKnopf.addEventListener("click", () => konterEinsetzen());
  for (const art of ["touchstart", "pointerdown", "mousedown"]) angriffLeiste.addEventListener(art, (e) => e.stopPropagation());   // zählt nicht als Wischen
  hud.after(angriffLeiste);
  const angriffeSichtbar = () => RN.an && zustand === "laeuft" && !RN.aus;
  function angriffeZeigen() {
    const knoepfe = RN.angriffe.map((typ, i) => {
      const a = ANGRIFFE[typ], k = document.createElement("button");
      k.type = "button"; k.dataset.typ = typ; k.innerHTML = `<span>${a.bild}</span><small>${a.name}</small><i>🎯</i>`;   // 🎯: trifft den Gegner
      const text = `Attacke ${a.name} gegen ${RN.g ? RN.g.name : "deinen Gegner"}`;
      k.setAttribute("aria-label", text); if (!handy) k.title = text + (i === 0 ? " (Taste E)" : "");
      k.addEventListener("click", () => angriffEinsetzen(i));
      return k;
    });
    angriffLeiste.replaceChildren(...knoepfe, konterKnopf);
    angriffLeiste.hidden = !angriffeSichtbar();
    konterStand = ""; konterZeigen();
  }
  // Konter-Knopf: Ladestand als Füllung, farbig sobald nutzbar, leuchtend solange er wartet
  let konterStand = "";
  function konterZeigen() {
    const anteil = Math.max(0, Math.min(1, (punkte - RN.konterAb) / KONTER_ALLE));
    const stand = RN.konter ? "aktiv" : anteil >= 1 ? "bereit" : "laden" + Math.floor(anteil * 50);
    if (stand === konterStand) return;
    const vorher = konterStand; konterStand = stand;
    konterKnopf.classList.toggle("aktiv", RN.konter); konterKnopf.classList.toggle("bereit", stand === "bereit");
    konterKnopf.style.setProperty("--l", RN.konter || anteil >= 1 ? 1 : anteil);
    konterKnopf.disabled = stand !== "bereit";
    const g = RN.g ? RN.g.name : "dein Gegner";
    const text = RN.konter ? `Konter wartet: die nächste Attacke von ${g} prallt zurück` : stand === "bereit" ? `Konter einsetzen: die nächste Attacke von ${g} prallt zurück, dazu 500 Punkte` : `Konter lädt: ${Math.floor(anteil * 100)} %`;
    konterKnopf.setAttribute("aria-label", text); if (!handy) konterKnopf.title = text + (stand === "bereit" ? " (Taste Q)" : "");
    if (stand === "bereit" && vorher.startsWith("laden")) T.stern(1);   // nur ein leiser Ton, keine Meldung: stört beim Laufen nicht
  }
  function angriffPruefen() {
    if (!RN.an || RN.aus) return;
    konterZeigen();
    if (punkte < RN.frei) return;
    RN.frei += ANGRIFF_ALLE;
    if (RN.angriffe.length >= 3) return;
    const typ = wahl(Object.keys(ANGRIFFE)), a = ANGRIFFE[typ];
    RN.angriffe.push(typ); angriffeZeigen(); T.booster();
    meldung("🎯 Attacke frei!", `${a.bild} ${a.name} gegen ${RN.g ? RN.g.name : "deinen Gegner"} · ${handy ? "links unten antippen" : "Taste E"}`);
  }
  function konterEinsetzen() {
    const g = RN.g;
    if (!RN.an || !g || zustand !== "laeuft" || RN.aus || RN.konter || punkte - RN.konterAb < KONTER_ALLE) return;
    RN.konter = true; T.booster(); konterZeigen();
    meldung("🪃 Konter bereit!", `Die nächste Attacke von ${g.name} fliegt zurück`);
  }
  function angriffEinsetzen(i) {
    const typ = RN.angriffe[i], g = RN.g;
    if (!typ || !RN.an || !g || zustand !== "laeuft" || RN.aus || !rennModul) return;
    const a = ANGRIFFE[typ];
    if (g.z !== "laeuft") { meldung(`${g.name} ist schon raus`, "Heb dir die Attacke auf"); return; }
    rennModul.streich(typ); meldung(`🎯 ${a.name} geschickt!`, a.ich(g.name));
    RN.angriffe.splice(i, 1); T.booster(); angriffeZeigen();
  }
  const WIRKUNG = { frost: "Glatteis", eis: "5 Sekunden Glatteis", langsam: "3 Sekunden halbes Tempo", halb: "5 Sekunden halbe Punkte" };
  function rennenStreich(art) {                            // der Gegner hat eine Attacke gegen mich eingesetzt (oder meinen Konter abbekommen)
    if (!RN.an || !RN.g || zustand !== "laeuft" || RN.aus) return;
    const g = RN.g.name, zurueck = art.startsWith("zurueck-");
    if (zurueck) art = art.slice(8);
    if (art !== "frost" && !ANGRIFFE[art]) return;
    if (!zurueck && RN.konter) {                          // Konter: abwehren und zurückschicken
      RN.konter = false; punkte += 500; RN.konterAb = punkte; rennModul.streich("zurueck-" + art); T.booster(); wackeln = Math.max(wackeln, .15);   // der Konter lädt von vorn
      konterZeigen(); meldung("🪃 Gekontert!", `Zurück zu ${g}: ${WIRKUNG[art]} · +500 Punkte`);
      return;
    }
    if (B.schild > 0) { meldung("Schild hält!", `Die Attacke von ${g} prallt ab`); return; }
    if (art === "frost" || art === "eis") { S.eis = art === "eis" ? 5 : 4; wackeln = Math.max(wackeln, .3); T.spur(); }
    else if (art === "langsam") { B.langsam = 3; wackeln = Math.max(wackeln, .25); T.ducken(); }
    else if (art === "halb") { B.halb = 5; T.ducken(); }
    if (zurueck) meldung(`🪃 ${g} kontert!`, `Deine Attacke fliegt zurück: ${WIRKUNG[art]} für dich`);
    else meldung(art === "frost" ? "Glatteis!" : `${ANGRIFFE[art].bild} Attacke von ${g}!`, art === "frost" ? `${g} lässt dich rutschen: Lenken geht kurz träge` : ANGRIFFE[art].er(g));
  }
  // Zuschauen: wer raus ist, sieht dem Gegner zu, bis das Rennen entschieden ist. Die Kamera folgt dem Geist, die Strecke baut sich vor ihm weiter auf.
  const zuschauFeld = document.createElement("div");
  zuschauFeld.className = "lauf-zuschauen"; zuschauFeld.hidden = true;
  zuschauFeld.innerHTML = '<span></span><button type="button" class="pill small">Ergebnis</button>';
  hud.after(zuschauFeld);
  zuschauFeld.querySelector("button").addEventListener("click", () => zuschauenAus(true));
  for (const art of ["touchstart", "pointerdown", "mousedown"]) zuschauFeld.addEventListener(art, (e) => e.stopPropagation());
  function zuschauenAn() {
    const g = RN.g;
    if (!g || RN.urteil || g.z !== "laeuft" || !GEIST.da) return;   // nur, solange der Gegner noch läuft und das Rennen offen ist
    if (!abschnitte.some(a => a.nr === GEIST.idx)) streckeAb(Math.max(0, GEIST.idx - 1));   // er läuft weiter hinten: Strecke dort neu aufbauen
    RN.zuschauen = true; ueber.hidden = true; spieler.gruppe.visible = false; blase.visible = false; anja.gruppe.visible = false;
    GEIST.f.gruppe.traverse(k => { if (k.material && k.material.userData.geist) k.material.opacity = .95; });
    zuschauFeld.querySelector("span").textContent = `Du bist raus. Du schaust ${g.name} zu.`; zuschauFeld.hidden = false;
    rennenAnzeige();
  }
  // Die Strecke ab Abschnitt „von“ neu aufbauen. Wo der Abschnitt liegt, lässt sich ausrechnen, ohne alles davor zu bauen:
  // Länge und Abbiegerichtung jedes Abschnitts sind die ersten beiden Würfe seiner Zahlenfolge.
  function streckeAb(von) {
    let ab = { ax: 0, az: 0, h: 0 };
    for (let nr = 0; nr < von; nr++) {
      const rz = zufallsFolge(RN.seed + nr * 7919), L = nr === 0 ? 55 : Math.round(34 + rz() * 24), dreh = ab.h === 0 ? (rz() < .5 ? -1 : 1) : -ab.h;
      const [ax, az] = punkt(ab, L, 0); ab = { ax, az, h: ab.h + dreh };
    }
    for (const a of abschnitte) { szene.remove(a.gruppe); W.entsorgen(a.gruppe); }
    abschnitte = []; hindernisse = []; sterne = []; booster = [];
    startNr = von; RN.ab = von > 0 ? ab : null;
    while (abschnitte.length < 4) abschnittNeu();
    kamPos = null; streckeNeu(abschnitte, true);
  }
  function zuschauenAus(zeigen) {
    if (!RN.zuschauen) return;
    RN.zuschauen = false; zuschauFeld.hidden = true; spieler.gruppe.visible = true;
    if (GEIST.f) GEIST.f.gruppe.traverse(k => { if (k.material && k.material.userData.geist) k.material.opacity = .5; });
    if (zeigen && zustand === "aus") ueber.hidden = false;
    rennenAnzeige();
  }
  function zuschauSchritt() {
    const g = RN.g;
    if (!RN.an || !g || g.z !== "laeuft" || RN.urteil || zustand !== "aus") { zuschauenAus(true); return; }
    while (abschnitte[abschnitte.length - 1].nr < GEIST.idx + 3) abschnittNeu();
    while (abschnitte[0].nr < GEIST.idx - 1) abschnittWeg(abschnitte.shift());
    let ab = abschnitte.find(a => a.nr === GEIST.idx);
    if (!ab) { streckeAb(Math.max(0, GEIST.idx - 1)); ab = abschnitte.find(a => a.nr === GEIST.idx); }
    if (!ab) { zuschauenAus(true); return; }
    S.idx = GEIST.idx; S.s = Math.min(GEIST.s, ab.L + H - 1); S.x = GEIST.x; S.y = 0; S.duck = 0;
  }
  // Der Gegner als Geist: seine Figur läuft halb durchsichtig auf der eigenen Strecke mit (beide haben dieselbe Strecke).
  // Sein Stand kommt viermal pro Sekunde; dazwischen läuft der Geist mit seinem zuletzt gemessenen Tempo weiter.
  const GEIST = { f: null, figur: "", schild: null, idx: 0, s: 0, x: 0, y: 0, zIdx: 0, zS: 0, zX: 0, zY: 0, v: 0, m: 0, t: 0, lauf: 0, da: false };
  function geistWeg() {
    if (GEIST.f) { szene.remove(GEIST.f.gruppe); GEIST.f.gruppe.traverse(k => { if (k.material && k.material.userData.geist) k.material.dispose(); }); }
    if (GEIST.schild) { GEIST.schild.material.map.dispose(); GEIST.schild.material.dispose(); }
    GEIST.f = null; GEIST.schild = null; GEIST.figur = ""; GEIST.da = false; GEIST.t = 0;
  }
  function geistBauen(id, name) {
    geistWeg();
    const f = W.figurBauen(id), kopien = new Map();
    f.gruppe.traverse(k => {
      if (!k.isMesh || !k.material || Array.isArray(k.material)) return;
      if (!kopien.has(k.material)) { const m = k.material.clone(); m.transparent = true; m.opacity = .5; m.depthWrite = false; m.userData = { geist: true }; kopien.set(k.material, m); }
      k.material = kopien.get(k.material); k.castShadow = false; k.receiveShadow = false;
    });
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const x = c.getContext("2d");
    x.font = "bold 34px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    const b = Math.min(244, x.measureText(name).width + 36);
    x.fillStyle = "rgba(3,74,62,.85)"; x.beginPath(); x.roundRect(128 - b / 2, 8, b, 48, 24); x.fill();
    x.fillStyle = "#fff"; x.fillText(name, 128, 33, 220);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const schild = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    f.gruppe.updateMatrixWorld(true);
    schild.position.y = new THREE.Box3().setFromObject(f.gruppe).max.y + .45; schild.scale.set(1.8, .45, 1);
    f.gruppe.add(schild); f.gruppe.visible = false; szene.add(f.gruppe);
    Object.assign(GEIST, { f, figur: id, schild, da: false, t: 0, v: 0 });
  }
  function geistStand(g) {                               // neuer Stand vom Gegner
    const id = FIGUR_LISTE.some(x => x.id === g.f) ? g.f : "giraffe";
    if (!GEIST.f || GEIST.figur !== id) geistBauen(id, g.name);
    if (g.z !== "laeuft") { GEIST.v = 0; return; }       // ausgeschieden: der Geist bleibt stehen, wo er war (wer zuschaut, schickt keine eigene Position mehr)
    const jetzt = performance.now();
    if (GEIST.t && jetzt > GEIST.t) GEIST.v = Math.max(0, Math.min(30, (g.m - GEIST.m) / ((jetzt - GEIST.t) / 1000)));
    Object.assign(GEIST, { m: g.m, t: jetzt, zIdx: g.idx, zS: g.s, zX: g.x, zY: g.y });
    if (g.z !== "laeuft") GEIST.v = 0;
    if (!GEIST.da) { Object.assign(GEIST, { da: true, idx: g.idx, s: g.s, x: g.x, y: g.y }); }
  }
  function geistSchritt(dt) {
    const f = GEIST.f;
    if (!f || !GEIST.da || !RN.an) { if (f) f.gruppe.visible = false; return; }
    GEIST.zS += GEIST.v * dt;                              // zwischen zwei Meldungen mit dem letzten Tempo weiterlaufen
    if (GEIST.idx !== GEIST.zIdx) { GEIST.idx = GEIST.zIdx; GEIST.s = GEIST.zS; }
    else GEIST.s += (GEIST.zS - GEIST.s) * Math.min(1, dt * 8);
    GEIST.x += (GEIST.zX - GEIST.x) * Math.min(1, dt * 12); GEIST.y += (GEIST.zY - GEIST.y) * Math.min(1, dt * 14);
    const ab = abschnitte.find(a => a.nr === GEIST.idx);
    f.gruppe.visible = !!ab;
    if (!ab) return;
    const [px, pz] = punkt(ab, Math.min(GEIST.s, ab.L + H - 1), GEIST.x);
    f.gruppe.position.set(px, GEIST.y + wegY(pz), pz); f.gruppe.rotation.y = winkel(f.gruppe.rotation.y, wegYaw(ab), .2);
    if (GEIST.schild) GEIST.schild.visible = RN.zuschauen || pz < spieler.gruppe.position.z + 1.5;   // dicht hinter ihr hinge das Namensschild groß vor der Kamera
    if (GEIST.fest !== RN.zuschauen || GEIST.festF !== f) {   // beim Zuschauen ist der Gegner die Hauptfigur: undurchsichtig
      GEIST.fest = RN.zuschauen; GEIST.festF = f;
      f.gruppe.traverse(k => { if (k.material && k.material.userData.geist) { k.material.opacity = GEIST.fest ? 1 : .5; k.material.depthWrite = GEIST.fest; } });
    }
    GEIST.lauf += dt * GEIST.v * 1.1;
    const oben = GEIST.y > .05, steht = GEIST.v < .5;
    if (zweiBeine(f)) {
      f.beine.forEach((b, i) => {
        if (oben) { b.oben.rotation.x = i ? -.4 : .9; b.unten.rotation.x = i ? -.3 : -1.3; return; }
        const ph = GEIST.lauf + i * Math.PI;
        b.oben.rotation.x = steht ? 0 : Math.sin(ph) * .75; b.unten.rotation.x = steht ? 0 : -Math.max(0, Math.sin(ph + 1.6)) * 1.35;
      });
      f.arme.forEach((a, i) => { const ph = GEIST.lauf + i * Math.PI; a.oben.rotation.x = steht ? 0 : -Math.sin(ph) * .7; a.unten.rotation.x = steht ? .15 : 1.1 + Math.sin(ph) * .25; });
    } else f.beine.forEach((b, i) => {
      const ph = GEIST.lauf + (i === 0 || i === 3 ? 0 : Math.PI), vorn = i < 2;
      if (oben) { b.oben.rotation.x = vorn ? .6 : -.5; b.unten.rotation.x = vorn ? -1.2 : -.5; return; }
      b.oben.rotation.x = steht ? 0 : Math.sin(ph) * .55; b.unten.rotation.x = steht ? 0 : -Math.max(0, Math.sin(ph + 1.5)) * .95;
    });
    f.koerper.position.y = oben || steht ? 0 : Math.abs(Math.sin(GEIST.lauf)) * .04;
  }
  async function rennenLos(seed, gegnerName) {
    zuschauenAus();
    Object.assign(RN, { an: true, seed, g: { name: gegnerName, m: 0, p: 0, z: "laeuft" }, aus: false, m: 0, urteil: "", zuschauen: false, frei: ANGRIFF_ALLE, angriffe: [], konter: false, konterAb: 0 });
    angriffeZeigen();
    revancheKnopf.hidden = true; verlassenKnopf.hidden = true; losKnopf.hidden = false; RN.gWeg = false;
    if (handy && !vollbild) vollbildAn();
    await laden();
    T.start(); T.verlorenStop();
    neu();
    zustand = "laeuft"; window.froebelAktiv = "lauf";
    ueber.hidden = true; ladenZu(); topFeld.hidden = true; eintragForm.hidden = true; pauseFeld.hidden = true; uhr.getDelta();
    T.musik(zoneMusik()); meldung("Wettrennen!", `Du gegen ${gegnerName} · wer weiter kommt, gewinnt`);
    rennenAnzeige();
  }
  const rennenStand = () => ({ m: RN.aus ? RN.m : Math.round(strecke || 0), p: Math.floor(punkte || 0), z: RN.aus ? "aus" : "laeuft", f: figur, idx: S.idx, s: +S.s.toFixed(1), x: +S.x.toFixed(2), y: +S.y.toFixed(2) });
  function rennenGegner(g) {
    if (!RN.an) return;
    if (g.z === "weg") { if (RN.g && RN.g.z === "laeuft") RN.g = { ...RN.g, z: "weg" }; }   // meldet sich nicht mehr: zählt mit seinem letzten Stand
    else { RN.g = g; geistStand(g); }
    rennenUrteil();
  }
  function urteilen(u) { RN.urteil = u; if (u === "sieg" && T) T.rekord(); if (rennModul) rennModul.ergebnis(u); }
  // Wer weiter kommt, gewinnt: entschieden ist es, sobald beide raus sind oder einer den Endstand des anderen überholt
  function rennenUrteil() {
    const g = RN.g;
    if (RN.an && g && !RN.urteil) {
      const gRaus = g.z !== "laeuft";
      if (!RN.aus) {
        if (gRaus && Math.round(strecke) > g.m && (zustand === "laeuft" || zustand === "pause")) { urteilen("sieg"); pauseFeld.hidden = true; ende("🏆 Gewonnen!"); return; }
      } else if (gRaus) urteilen(RN.m > g.m ? "sieg" : RN.m < g.m ? "niederlage" : "gleich");
      else if (g.m > RN.m) urteilen("niederlage");
    }
    if (RN.urteil && RN.zuschauen) zuschauenAus(true);
    rennenAnzeige();
  }
  function rennenAnzeige() {
    const g = RN.g;
    if (!RN.an || !g) { rennLeiste.hidden = true; return; }
    const m = RN.aus ? RN.m : Math.round(strecke || 0), d = m - g.m;
    rennLeiste.hidden = zustand === "aus" && !RN.zuschauen;
    angriffLeiste.hidden = !angriffeSichtbar();
    const vorbei = RN.aus && zustand === "aus";
    losKnopf.hidden = vorbei; verlassenKnopf.hidden = !vorbei;
    revancheKnopf.hidden = !(RN.aus && RN.urteil); revancheKnopf.disabled = !!RN.gWeg;
    revancheKnopf.textContent = RN.gWeg ? `${g.name} hat das Wettrennen verlassen` : `🔁 Revanche gegen ${g.name}`;
    rennLeiste.querySelector(".rl-ich").textContent = `Du ${m} m`;
    rennLeiste.querySelector(".rl-er").textContent = `${g.name} ${g.m} m${g.z === "aus" ? " ✖" : g.z === "weg" ? " ⚠" : ""}`;
    const mitte = rennLeiste.querySelector(".rl-abstand");
    mitte.textContent = d > 0 ? `▲ ${d} m vorn` : d < 0 ? `▼ ${-d} m hinten` : "gleichauf"; mitte.dataset.lage = d > 0 ? "vorn" : d < 0 ? "hinten" : "gleich";
    if (RN.aus && zustand === "aus") {                   // Ergebnis-Überschrift: Urteil oder Zwischenstand, solange der Gegner noch läuft
      ueberTitel.textContent = RN.urteil === "sieg" ? `🏆 Gewonnen gegen ${g.name}! ${RN.m} m zu ${g.m} m`
        : RN.urteil === "gleich" ? `Unentschieden gegen ${g.name}: beide ${RN.m} m`
        : RN.urteil === "niederlage" ? (g.z === "laeuft" ? `${g.name} liegt vorn: ${g.m} m zu ${RN.m} m` : `${g.name} war weiter: ${g.m} m zu ${RN.m} m`)
        : `Du: ${RN.m} m · ${g.name} läuft noch: ${g.m} m`;
    }
  }
  import("./lauf-rennen.js?v=7").then(m => {
    rennModul = m.rennenStarten({ db: DB, feld: rennFeld, knopf: rennKnopf, verboten: (t) => SPERRE.some(w => t.toLowerCase().replace(/[ ._-]/g, "").includes(w)), vorbereiten: () => { if (kannWebGL) laden(); }, los: rennenLos, stand: rennenStand, gegner: rennenGegner, emoji: () => {}, streich: rennenStreich, weg: rennenGegnerWeg,
      nameFehler: (n) => n.length > 16 || !ERLAUBT.test(n) ? "Bitte nur Buchstaben, Zahlen, Leerzeichen, Punkt und Bindestrich." : SPERRE.some(w => n.toLowerCase().replace(/[ ._-]/g, "").includes(w)) ? "Bitte einen anderen Namen wählen." : "" });
    const code = new URLSearchParams(location.search).get("rennen");     // Einladungslink: Lobby gleich mit dem Code öffnen
    if (code) { if (handy) vollbildAn(); rennModul.oeffnen(code); }
  }).catch(() => { rennKnopf.hidden = true; });
  // solange Laden oder Bestenliste offen sind: X, Pause und Ton des Spiels ausblenden (das X würde sonst das ganze Spiel schließen)
  // Chat: verbindet sich gleich beim Öffnen der Seite, damit man sieht, wer online ist und ob es Neues gibt
  const chatFeld = $(".lauf-chat"), chatKnopf = $(".lauf-chat-knopf");
  let chat = null;
  import("./lauf-chat.js?v=5").then(m => { chat = m.chatStarten({ db: DB, feld: chatFeld, knopf: chatKnopf }); }).catch(() => { chatKnopf.hidden = true; });
  chatKnopf.addEventListener("click", () => { if (chat) chat.oeffnen(); });
  $(".lc-x").addEventListener("click", () => { if (chat) chat.schliessen(); else chatFeld.hidden = true; });
  let KH = 50;                                          // Höhe der Menükarte, damit die Figur mitten im freien Bild darüber steht
  new ResizeObserver(([e]) => { if (e.contentRect.height) KH = e.contentRect.height / (rahmen.clientHeight || 1) * 100; }).observe($(".lauf-karte"));
  const panelBeobachter = new MutationObserver(() => rahmen.classList.toggle("panel-offen", !shop.hidden || !topFeld.hidden || !chatFeld.hidden || !rennFeld.hidden || !figurPanel.hidden));
  for (const el of [shop, topFeld, chatFeld, rennFeld, figurPanel]) panelBeobachter.observe(el, { attributes: true, attributeFilter: ["hidden"] });
  bestenlisteLaden();

  // ---------- Einblendungen, Anja, Booster ----------
  let meldungZeit = 0;
  const meldungFrei = () => performance.now() - meldungZeit > 2400;   // die letzte Einblendung ist gelesen
  function meldung(oben, unten) {
    meldungZeit = performance.now();
    warnung.querySelector("strong").textContent = oben; warnung.querySelector("span").textContent = unten;
    warnung.classList.remove("an"); void warnung.offsetWidth; warnung.classList.add("an");
  }
  // Bonusziel im Sonderlevel geschafft: sofort zahlen und feiern, das Level läuft weiter. Stufe 1 = Ziel, Stufe 2 = zweites Ziel
  const ZIEL_LOHN = { 1: [600, 15], 2: [400, 10] };
  function zielFeiern(stufe, titel, p = ZIEL_LOHN[stufe][0], s = ZIEL_LOHN[stufe][1]) {
    if (ZA) ZA.ziel(stufe);
    punkte += p; sternZahl += s; GE.freude = .6; T.rekord();
    meldung(titel, `+${p.toLocaleString("de-DE")} Punkte · +${s} ★`);
    if (navigator.vibrate) navigator.vibrate(40);
    hudZeigen();
  }
  const ANJA_RUFE = ["Nicht stolpern!", "„Fröbelinchen, bleib stehen!“", "„Ich krieg dich!“", "„Warte doch mal!“"];
  const ANJA_FLUG = ["Weich allem aus!", "„Ich flieg dir hinterher!“", "„Warte, Fröbelinchen!“"];
  const ANJA_FAHRT = ["Nichts rammen!", "„Ich hol dich ein!“", "„Warte, Fröbelinchen!“"];   // Boot und Schlitten
  // Aufgabe während der Runde geschafft: gleich sagen, nicht erst im Ergebnis. Gutgeschrieben wird am Rundenende (aufgabenPruefen)
  function aufgabenMelden() {
    if (!meldungFrei()) return;
    const a = aufgabenGeschafft().find(a => !R.gemeldet.has(a.id)); if (!a) return;
    R.gemeldet.add(a.id); T.rekord(); GE.freude = .6; meldung("Aufgabe geschafft!", `${a.text} · +${a.lohn} ★`);
  }
  const ANJA_REGEL = "Jetzt nicht stolpern, sonst fängt sie dich!";
  function anjaKommt(dauer) {
    if (AB.an) return;
    if (B.ruhe > 0 || B.schubs) return;           // nach dem Schubser hat man Ruhe
    if (!A.nah) { meldung(`Achtung, ${JAGD()} kommt!`, !FL.an && !R.regel ? ANJA_REGEL : wahl(!FL.an ? ANJA_RUFE : FL.art === "wasser" || FL.art === "schlitten" ? ANJA_FAHRT : ANJA_FLUG).replace("Fröbelinchen", NAME())); T.anja(); if (!FL.an) R.regel = true; }
    A.nah = true; A.zeit = dauer;
  }
  // Kombo: jedes eingesammelte Törtchen (bzw. jeder Stern) ohne Stolpern zählt mit; alle 10 steigt der Faktor, bis ×5
  let kombotipps = +lies("froebelinchen-rennt-kombotipp", 0) || 0;
  const komboFaktor = () => Math.min(5, 1 + Math.floor(R.kombo / 10));
  function kombo() {
    const vorher = komboFaktor(); R.kombo++;
    const jetzt = komboFaktor();
    if (jetzt > vorher) { T.booster(); hud.classList.remove("kombo"); void hud.offsetWidth; hud.classList.add("kombo"); }
    if (jetzt === 2 && vorher === 1 && !FL.an && kombotipps < 3 && meldungFrei()) { schreib("froebelinchen-rennt-kombotipp", ++kombotipps); meldung("Kombo ×2!", "Sterne geben mehr Punkte, bis du stolperst"); }   // erklärt sich in den ersten Runden selbst
    return jetzt;
  }
  function komboWeg() { R.kombo = 0; }
  function stolpern(h) {
    komboWeg(); if (AB.an) AB.m.gestolpert();
    if (R.anjaPhase || (A.nah && A.abstand < 7)) { verlieren(`${JAGD()} hat dich erwischt!${h.art === "hoch" ? " Hier hilft Ducken." : h.art === "niedrig" ? " Hier hilft Springen." : ""}`, "anja"); return; }
    S.stolper = .5; tempo = Math.max(START_TEMPO, tempo * .85); GE.sternchen = 1.3;
    wackeln = .35; T.stolpern(); if (navigator.vibrate) navigator.vibrate(40);
    anjaKommt(6);
  }
  const BOOSTER_FUNKEN = { schild: "#6ec6ff", schubs: "#ff7aa2", magnet: "#ff6b6b", doppelt: "#c58cff", frost: "#7fd4ff" };
  // Booster in Luft und Wasser: Schild am häufigsten (Schubsen geht nur zu Fuß)
  const flugBooster = () => Math.random() < .325 ? "schild" : wahl(["magnet", "doppelt"]);
  function boosterNehmen(typ) {
    R.booster++; T.booster();
    if (typ === "frost") { meldung("Glatteis-Booster!", `${RN.g ? RN.g.name : "Dein Gegner"} rutscht jetzt`); if (rennModul) rennModul.streich("frost"); }
    else if (typ === "schild") { B.schild = 7; meldung("Schutzschild!", "7 Sekunden unverwundbar"); }
    else if (typ === "magnet") { B.magnet = 8; meldung("Sterne-Magnet!", "Alle Sterne fliegen zu dir"); }
    else if (typ === "doppelt") { B.doppelt = 10; meldung("Doppelte Punkte!", "10 Sekunden lang alles ×2"); }
    else if (!B.schubs) { B.schubs = { t: 0, umfallen: 0, getroffen: false }; A.nah = true; A.zeit = 99; meldung("Schubs-Booster!", `Hol sie dir, ${NAME()}!`); }
  }

  // Eine Frau mit schwarzen Haaren rennt Fröbelinchen auf ihrer Spur entgegen und sucht ihre Autoschlüssel: ausweichen!
  function frauKommt(ab) {
    let zab = ab, s = S.s + 42;
    if (s > ab.L - 10) { zab = abschnitte.find(a => a.nr === S.idx + 1); s = 18; }
    if (!zab || s > zab.L - 8) return false;
    const sp = Math.max(-1, Math.min(1, Math.round(S.x / SPUR)));
    const f = W.frauBauen(), blase = W.sprechblase(["Ich suche meine", "Autoschlüssel!"]);
    blase.position.set(0, 2.95, 0); f.gruppe.add(blase); f.blase = blase;
    const [x, z] = punkt(zab, s, sp * SPUR);
    f.gruppe.position.set(x, wegY(z), z); f.gruppe.rotation.y = wegYaw(zab, s) + Math.PI;   // schaut Fröbelinchen an
    zab.gruppe.add(f.gruppe);
    hindernisse.push({ nr: zab.nr, ab: zab, s, typ: "frau", art: "frau", hoehe: 9, tiefe: .5, spuren: [sp], mesh: f.gruppe, frau: f,
      bew: { vs: 4.5, weg: 0, max: 70 }, getroffen: false });
    return true;
  }
  // Rekord-Fahne: steht ungefähr dort, wo man den alten Rekord einholt; beim Überholen gibt es Jubel und Konfetti
  function fahneAufstellen(ab, meter) {
    let zab = ab, s = S.s + meter;
    if (s > ab.L - 1) { zab = abschnitte.find(a => a.nr === S.idx + 1); s = Math.max(3, s - ab.L); }
    if (!zab || s > zab.L - 1) return;
    const f = W.rekordFahne(rekord), [x, z] = punkt(zab, s, H - .15);
    f.position.set(x, wegY(z), z); f.rotation.y = wegYaw(zab, s);   // Tuch weht nach außen über die Hecke, lesbar für die Läuferin
    zab.gruppe.add(f); fahne = f; fahneOrt = { nr: zab.nr, s };
  }
  let fahne = null, fahneOrt = null;
  // ab 40.000 Punkten: Anja bleibt dicht dran, ab jetzt zählt jeder Schritt
  function anjaPhasePruefen() {
    if (R.anjaPhase || punkte < ANJA_PHASE) return;
    R.anjaPhase = true; B.ruhe = 0; B.schubs = null; T.anja();
    meldung(`${JAGD()} ist dir auf den Fersen!`, "Ab jetzt beendet jeder Stolperer beim Laufen die Runde");
  }
  // neue Tempo-Stufe erreicht: kurz ankündigen
  function tempoPruefen() {
    const f = tempoFaktor();
    if (f <= R.tempoF) return;
    R.tempoF = f; T.booster(); wackeln = Math.max(wackeln, .25);
    if (R.anjaPhase && f === TEMPO_STUFEN[0][1]) return;   // bei 40.000 zeigt die Anja-Meldung, was jetzt gilt
    meldung("Noch schneller!", `${TEMPO_STUFEN.find(t => t[1] === f)[0].toLocaleString("de-DE")} Punkte · Tempo ×${String(f).replace(".", ",")}`);
  }
  function rekordPruefen() {
    if (R.jubel || rekord <= 0 || punkte <= rekord) return;
    // steht eine Fahne am Weg, wird erst beim Vorbeilaufen gejubelt (Törtchen bringen einen manchmal etwas früher über den Rekord)
    if (fahneOrt && !FL.an && fahne && fahne.parent && !(S.idx > fahneOrt.nr || (S.idx === fahneOrt.nr && S.s >= fahneOrt.s))) return;
    R.jubel = true; T.rekord(); meldung("Neuer Rekord!", "Du bist weiter als je zuvor!"); GE.jubel = 1.5;
    const wo = spieler.gruppe.getWorldPosition(new THREE.Vector3()); wo.y += 1.5;
    for (const farbe of ["#ffd54a", "#3baa35", "#ff7aa2", "#6ec6ff", "#a8c700"]) funkeln(wo, farbe, 10);
  }
  function funkeln(wo, farbe, n) {
    if (n >= 8 && qualitaet < 3) {                       // Lichtring bei allem, was man einsammelt
      const b = teilchenHolen("blitz", farbe); b.position.copy(wo); b.scale.setScalar(.25); szene.add(b);
      teilchen.push({ k: b, v: new THREE.Vector3(), t: 0, dauer: .36, wachsen: 3.4, alpha: .95 });
    }
    if (LS.an) n = Math.min(n, 6); else if (qualitaet < 2) n = Math.round(n * 1.5);   // jeder Funke ist ein eigener Zeichenaufruf
    for (let i = 0; i < n; i++) {
      const f = teilchenHolen("funke", farbe); f.position.copy(wo); f.scale.setScalar(zufall(.15, .3)); szene.add(f);
      const w = Math.random() * Math.PI * 2, h = zufall(1.5, 4);
      teilchen.push({ k: f, v: new THREE.Vector3(Math.cos(w) * zufall(1, 3), h, Math.sin(w) * zufall(1, 3)), t: 0, dauer: zufall(.4, .7), schwer: 8 });
    }
  }

  let hudZahl = null;
  function hudZeigen() {
    if (AB.an) { const [a, b] = AB.m.anzeige(); if (!hudZahl) { hud.innerHTML = '<b></b><span class="hud-wort"> Punkte · </span><span class="hud-werte"></span>'; hudZahl = hud.firstChild; } if (hudZahl.textContent !== a) hudZahl.textContent = a; hud.classList.remove("lang"); if (hud.lastChild.textContent !== b) hud.lastChild.textContent = b; return; }
    let t = `${Math.floor(punkte)} Punkte · ★ ${sternZahl}`;
    if (komboFaktor() > 1) t += ` · 🔥×${komboFaktor()}`;
    if (FL.an) t += FL.art === "schlitten" ? ` · 🛷 ${tempoKmh()} km/h` : "";   // die Zeit steht neben dem Zielbalken
    if (B.magnet > 0) t += ` · 🧲 ${Math.ceil(B.magnet)}`;
    if (B.doppelt > 0) t += ` · ×2 ${Math.ceil(B.doppelt)}`;
    if (B.schild > 0) t += ` · 🛡 ${Math.ceil(B.schild)}`;
    if (A.nah && !B.schubs && !FL.an) t += R.anjaPhase ? ` · ${JAGD()}!` : ` · ${JAGD()} ${Math.max(1, Math.ceil(A.zeit))}`;   // so lange ist ein Stolperer das Ende
    if (B.ruhe > 0) t += ` · Ruhe ${Math.ceil(B.ruhe)}`;
    if (B.langsam > 0) t += ` · 🐌 ${Math.ceil(B.langsam)}`;
    if (B.halb > 0) t += ` · ½ ${Math.ceil(B.halb)}`;
    if (RN.konter) t += " · 🪃";
    if (hud.textContent !== t || AB.karte) {                        // Zahl groß, Werte klein darunter; der Text bleibt derselbe
      if (!hudZahl) { hud.innerHTML = '<b></b><span class="hud-wort"> Punkte · </span><span class="hud-werte"></span>'; hudZahl = hud.firstChild; }
      hudZahl.textContent = Math.floor(punkte); hud.classList.toggle("lang", punkte >= 1e5); hud.lastChild.textContent = t.slice(t.indexOf("★"));
    }
  }

  // Erste Runde: Tipps genau dann, wenn das jeweilige Hindernis oder die erste Ecke kommt
  const T_TEXT = handy
    ? { hoch: "Wisch nach oben zum Springen!", runter: "Wisch nach unten zum Ducken!", seite: "Wisch zur Seite und weich aus!", ecke: (d) => `Gleich abbiegen: wisch nach ${d < 0 ? "links" : "rechts"}!` }
    : { hoch: "Pfeil nach oben zum Springen!", runter: "Pfeil nach unten zum Ducken!", seite: "Pfeil zur Seite und weich aus!", ecke: (d) => `Gleich abbiegen: Pfeil nach ${d < 0 ? "links" : "rechts"}!` };
  function tutorialSchritt(ab) {
    if (tutorialFertig || R.zeit - FL.gelandet < 1.8 || (AB.an && R.zeit < 2)) return;   // erst das Ergebnis der Fahrt lesen lassen
    const vor = hindernisse.find(o => o.nr === S.idx && o.s > S.s && o.s - S.s < (o.art === "block" || o.art === "frau" ? 16 : 11));   // ausweichen darf man früh, springen und ducken nicht
    if (vor) {
      const art = vor.art === "hoch" ? "runter" : vor.art === "block" || vor.art === "frau" ? "seite" : vor.art === "eis" ? null : "hoch";
      if (art)
      if (!tipps.has(art)) { tipps.add(art); meldung("Tipp", T_TEXT[art]); }
    }
    if (ab.L - S.s < 15 && !tipps.has("ecke" + ab.nr) && tipps.size < 6) { tipps.add("ecke" + ab.nr); meldung("Tipp", T_TEXT.ecke(ab.dreh)); }
  }

  // Schubser: Anja holt auf, Fröbelinchen dreht sich um, stupst sie mit dem Kopf um und läuft weiter
  function schubsSchritt(dt, v) {
    const sc = B.schubs; sc.t += dt;
    if (sc.t < .8) { A.abstand += (2.2 - A.abstand) * Math.min(1, dt * 6); return; }
    if (!sc.getroffen) { sc.getroffen = true; R.schubs++; T.schubs(); meldung("Schubs!", `${JAGD()} plumpst hin · 10 s Ruhe`); }
    sc.umfallen = Math.min(1, sc.umfallen + dt * 3);
    A.abstand += v * dt;                               // sie bleibt liegen, Fröbelinchen läuft davon
    if (sc.t > 1.6 && A.abstand > 16) {
      B.schubs = null; B.ruhe = 10; A.nah = false; A.zeit = 0; A.bis = 10 + zufall(5, 10);
    }
  }

  // ---------- Spielschritt ----------
  function schritt(dt) {
    if (DU.an) { duellSchritt(dt); return; }
    if (FO.an) { folieSchritt(dt); return; }
    if (BU.an) { bueroSchritt(dt); return; }
    if (PF.an) { pfeileSchritt(dt); return; }
    if (PU.an) { pulliSchritt(dt); return; }
    if (ZL.an) { zusatzSchritt(dt); return; }
    if (SL.an) { slotSchritt(dt); return; }
    if (FL.an) { flugSchritt(dt); return; }
    // die Tempokurve zählt nur die Zeit zu Fuß: nach Flug, Boot oder Kissenschlacht geht es im alten Tempo weiter
    const tempoZiel = START_TEMPO + (MAX_TEMPO - START_TEMPO) * (1 - Math.exp(-R.laufZeit / 130));
    tempo = tempo < tempoZiel ? Math.min(tempoZiel, tempo + dt * 1.5) : tempoZiel;   // nach dem Stolpern wieder hochlaufen
    R.zeit += dt; R.laufZeit += dt;
    anjaPhasePruefen();
    tempoPruefen();
    const v = tempo * tempoFaktor() * (S.stolper > 0 ? .6 : 1) * (B.langsam > 0 ? .5 : 1);
    for (const k of ["schild", "ruhe", "magnet", "doppelt", "langsam", "halb"]) B[k] = Math.max(0, B[k] - dt);
    const faktor = (B.doppelt > 0 ? 2 : 1) * (B.halb > 0 ? .5 : 1);
    const unverwundbar = B.schild > 0 || !!B.schubs || FL.abflug > 0 || FL.rueck > 0;
    S.s += v * dt; strecke += v * dt; punkte += v * dt * faktor;
    if (RN.an) angriffPruefen();
    S.stolper = Math.max(0, S.stolper - dt);
    // im Winterland geht es nach ein paar Sekunden auf den Schlitten (einmal pro Besuch, nicht kurz vor einer anderen Sonderphase)
    if (!FL.abflug && !SL.an && FL.schlittenBei && punkte >= FL.schlittenBei) {
      FL.schlittenBei = 0;
      if (FL.ab - punkte > 500) { FL.abflug = .001; FL.sonder = "schlitten"; T.abflug(); meldung("Schlittenfahrt!", `${NAME()} springt auf den Schlitten …`); }
    }
    // 3000 Punkte: weiß überblenden, dann geht es im Flugzeug weiter (Level 2)
    if (!FL.abflug && !SL.an && punkte >= FL.ab) { slotStart(); return; }   // Slot wählt das nächste Sonderlevel
    if (FL.abflug) {
      FL.abflug += dt; blende.style.opacity = Math.min(1, FL.abflug / .9);
      if (FL.abflug >= .9) { if (FL.sonder) { FL.sonder = null; flugStart("schlitten"); } else if (FL.naechsteArt === "folie") folieStart(); else if (FL.naechsteArt === "buero") bueroStart(); else if (FL.naechsteArt === "pfeile") pfeileStart(); else if (FL.naechsteArt === "pulli") pulliStart(); else if (ZL.alle[FL.naechsteArt]) zusatzStart(FL.naechsteArt); else if (FL.naechsteArt === "duell") duellStart(); else flugStart(); return; }
    }
    if (FL.rueck) { FL.rueck += dt; blende.style.opacity = Math.max(0, 1 - FL.rueck / .8); if (FL.rueck > .8) FL.rueck = 0; }

   
    let ab = abschnitte.find(a => a.nr === S.idx);
    if (FL.abflug && !S.abbiegen && ab.L - S.s < ECKE) S.abbiegen = ab.dreh;   // während der Blende biegt sie von selbst ab
    if (B.schild > 0 && !S.abbiegen && S.s >= ab.L - .2) S.abbiegen = ab.dreh;   // mit Schutzschild biegt sie an der Ecke von selbst ab, statt ins Gebüsch zu laufen
    if (S.abbiegen && S.s >= ab.L - .2) {             // an der Ecke: in den nächsten Abschnitt wechseln
      const weiter = abschnitte.find(a => a.nr === S.idx + 1);
      S.s = Math.max(0, S.s - ab.L); S.idx++; S.abbiegen = 0; ab = weiter;
    } else if (S.s > ab.L + H - .9) {
      verlieren(`${S.falsch === S.idx ? "Falsche Seite!" : "Abbiegen vergessen!"} Hier ging es nach ${ab.dreh < 0 ? "links" : "rechts"}.`, "hecke"); LS.gabel.ruetteln(...punkt(ab, S.s, 0)); return;
    }
    // Abschnitte nachladen und alte entfernen (inklusive Grafikspeicher)
    while (abschnitte[abschnitte.length - 1].nr < S.idx + 3) abschnittNeu();
    while (abschnitte[0].nr < S.idx - 1) abschnittWeg(abschnitte.shift());

    S.x += (S.spur * SPUR - S.x) * Math.min(1, dt * (S.eis > 0 ? 2.5 : 12));   // auf Eis lenkt es sich träger
    S.eis = Math.max(0, S.eis - dt);
    const warOben = S.y > 0;
    S.vy -= G * dt; S.y = Math.max(0, S.y + S.vy * dt);
    if (warOben && S.y === 0) S.lande = .22;                                     // kurz einfedern
    if (S.y === 0) { S.vy = 0; if (S.sprungPuffer > 0) springen(); }
    S.sprungPuffer = Math.max(0, S.sprungPuffer - dt);
    S.duck = Math.max(0, S.duck - dt);
    tutorialSchritt(ab);
    if (!R.fahne) fahneOrt = null;
    if (!R.fahne && rekord > 0 && punkte < rekord && rekord - punkte < 60 * (B.doppelt > 0 ? 2 : 1)) { R.fahne = true; fahneAufstellen(ab, (rekord - punkte) / (B.doppelt > 0 ? 2 : 1)); }
    rekordPruefen();
    if (R.zeit >= R.frauBei && !B.schubs) R.frauBei = frauKommt(ab) ? Infinity : R.zeit + 2;   // nur einmal pro Runde (kein Platz: gleich nochmal versuchen)

    // Bewegte Hindernisse: rollen auf Fröbelinchen zu oder laufen quer über den Weg, sobald sie in Sicht kommen
    for (const h of hindernisse) {
      if (!h.bew || h.nr !== S.idx || h.s - S.s > 30 || h.s < S.s - 5) continue;
      if (h.bew.vs && h.bew.weg < h.bew.max) {
        const d = h.bew.vs * dt; h.s -= d; h.bew.weg += d;
        if (h.mesh.userData.rolle) h.mesh.userData.rolle.rotation.x += d / h.mesh.userData.radius;
        if (h.frau) h.frau.laeuft = true;
      }
      if (h.bew.vx) {
        h.bew.x += h.bew.vx * dt; if (Math.abs(h.bew.x) > H - .3) h.bew.vx *= -1;
        // echte Ausdehnung quer zum Weg: Mama Ente vorn, die Küken laufen bis gut 1 m hinterher
        const vor = h.typ === "enten" ? .4 : .3, hinter = h.typ === "enten" ? 1.15 : .3, r = Math.sign(h.bew.vx);
        h.bew.von = Math.min(h.bew.x + r * vor, h.bew.x - r * hinter); h.bew.bis = Math.max(h.bew.x + r * vor, h.bew.x - r * hinter);
        h.spuren = [...new Set([Math.round(h.bew.von / SPUR), Math.round(h.bew.bis / SPUR)])].filter(x => x >= -1 && x <= 1);
        h.mesh.rotation.y = wegYaw(h.ab, h.s) + (h.bew.vx > 0 ? -Math.PI / 2 : Math.PI / 2);
      }
      const [hx, hz] = punkt(h.ab, h.s, h.bew.vx ? h.bew.x : h.spuren[0] * SPUR);
      h.mesh.position.set(hx, wegY(hz), hz);
    }

    // Zusammenstöße
    for (const h of hindernisse) {
      if (h.getroffen || h.nr !== S.idx || Math.abs(h.s - S.s) > h.tiefe) continue;
      const spur = Math.round(S.x / SPUR);
      if (h.bew && h.bew.von !== undefined) { if (S.x < h.bew.von - .3 || S.x > h.bew.bis + .3) continue; }   // Tiere quer: nach echter Lage, nicht nach Spur
      else if (!h.spuren.includes(spur)) continue;
      if (h.art === "eis") {
        h.getroffen = true; S.eis = 1.5; T.spur();
        if (!tipps.has("eis")) { tipps.add("eis"); meldung("Glatteis!", "Lenken geht kurz langsamer"); }
        continue;
      }
      // Das Schild schützt vor allem, auch in der Anja-Phase (wie im Flug). Das Hindernis gilt damit als erledigt:
      // läuft der Schutz ab, während sie noch mittendrin steckt, zählt es nicht nachträglich als Treffer.
      if (RE.schutz > 0 || unverwundbar) { h.getroffen = true; continue; }
      if (h.art === "frau") {                          // umgerannt: Fröbelinchen stolpert, die Frau ruft hinterher
        h.getroffen = true; stolpern(h); if (zustand !== "laeuft") return;
        meldung("Huch, Zusammenstoß!", "„Hast du meine Schlüssel gesehen?“"); continue;
      }
      if (h.art === "block") { h.getroffen = true; verlieren(h.typ === "heuballen" ? "Uff, ein Heuballen! Weich ihm aus." : "Bumm, Bauklötze! Wechsel die Spur.", "kloetze"); return; }
      const trifft = h.art === "hoch" ? S.duck <= 0 : S.y < h.hoehe;
      if (trifft) { h.getroffen = true; stolpern(h); if (zustand !== "laeuft") return; }
    }
    // Sterne: hohe Sterne gibt es nur im Sprung, mit Magnet fliegen alle Sterne vor einem heran
    const einsammeln = (st) => {
      st.weg = true; st.mesh.visible = false; sternZahl++; punkte += 10 * faktor * kombo(); funkeln(st.mesh.position, "#ffb3d1", 8);
      T.stern(sternZahl); GE.freude = .35; hud.classList.remove("hupf"); void hud.offsetWidth; hud.classList.add("hupf");
    };
    const kopfPunkt = spieler.gruppe.position;
    for (const st of sterne) {
      if (st.weg) continue;
      if (st.zieht) {                                   // vom Magnet angezogen: zählt, sobald er bei ihr ankommt, auch wenn der Magnet schon aus ist
        const m = st.mesh.position; if (Math.hypot(m.x - kopfPunkt.x, m.y - kopfPunkt.y - 1, m.z - kopfPunkt.z) < 1.3) einsammeln(st);
        continue;
      }
      if (st.nr !== S.idx) continue;
      const vor = st.s - S.s;
      if (B.magnet > 0 && vor > -.5 && vor < 9) { if (vor < 1.2) einsammeln(st); else st.zieht = true; continue; }
      if (Math.abs(vor) > .8 || Math.round(S.x / SPUR) !== st.spur) continue;
      if (Math.abs(S.y + .9 - (st.h || .9)) > 1) continue;
      einsammeln(st);
    }
    for (const bo of booster) {
      if (bo.weg || bo.nr !== S.idx || Math.abs(bo.s - S.s) > .9 || Math.round(S.x / SPUR) !== bo.spur) continue;
      bo.weg = true; bo.mesh.visible = false; boosterNehmen(bo.typ); LK.bus.sende("rausch", { an: true });
      funkeln(bo.mesh.position, BOOSTER_FUNKEN[bo.typ], 18);
    }

    if (AB.an) { AB.m.schritt(dt); hudZeigen(); return; }
    // Anja: kommt am Anfang nach 5 s, danach alle 15–22 s, und wenn man stolpert; ihre Schritte werden lauter, je näher sie ist
    if (B.schubs) { schubsSchritt(dt, v); hudZeigen(); return; }
    A.bis -= dt;
    if (!A.nah && A.bis <= 0) { if (!tutorialFertig && !meldungFrei()) A.bis = .3; else anjaKommt(5); }   // in der ersten Runde keinen Tipp überschreiben
    aufgabenMelden();
    if (R.anjaPhase) { A.nah = true; A.zeit = 99; }
    if (A.nah) { A.zeit -= dt; if (A.zeit <= 0) { A.nah = false; A.bis = zufall(15, 22) - schwerStufe() * 2.5; } }
    A.abstand += ((A.nah ? 3.4 : 18) - A.abstand) * Math.min(1, dt * (A.nah ? 1.6 + schwerStufe() * .25 : .5));
    if (A.abstand < 12 && (A.schritt -= dt) <= 0) { A.schritt = .28; T.schritt(Math.max(0, 1 - A.abstand / 12)); }
    hudZeigen();
  }

  // Schlussszene (ca. 1,6 s): Anja holt Fröbelinchen ein und umarmt sie, oder Fröbelinchen prallt ab
  function schlussSchritt(dt) {
    const sz = schlussSzene; sz.t += dt;
    if (sz.art === "anja") A.abstand += (1 - A.abstand) * Math.min(1, dt * 5);
    else spieler.koerper.rotation.z = Math.min(.5, sz.t * 1.5) * (S.spur >= 0 ? 1 : -1);
    if (sz.t > (AB.an ? 1 : 1.6) && (RN.an || AB.an || !weiterAnbieten(sz))) ende(sz.grund);
  }
  // Weiterspielen für Sterne: einmal pro Runde, kurze Bedenkzeit, die Knöpfe sind zuerst gesperrt (gegen versehentliches Tippen)
  const WEITER_PREIS = 5000, WEITER_ZEIT = 8, WEITER_SPERRE = .7, WEITER_SCHUTZ = 4, WEITER_AB = 1000;   // davor lohnt es sich nie, dann lieber gleich zum Ergebnis
  const RE = { genutzt: false, zeit: 0, sperre: 0, schutz: 0, szene: null };
  const weiterKnoepfe = [$(".lw-ja"), $(".lw-nein")];
  function weiterAnbieten(sz) {
    if (RE.genutzt || punkte < WEITER_AB || konto.sterne + sternZahl < WEITER_PREIS) return false;
    zustand = "rettung"; RE.zeit = WEITER_ZEIT; RE.sperre = WEITER_SPERRE; RE.szene = sz;
    T.verlorenStop();
    weiterFeld.querySelector(".lw-grund").textContent = sz.grund;
    weiterFeld.querySelector(".lw-konto").textContent = `Du hast ${(konto.sterne + sternZahl).toLocaleString("de-DE")} ★`;
    weiterKnoepfe.forEach(k => { k.disabled = true; });
    weiterFeld.hidden = false;
    return true;
  }
  function weiterSchritt(echt) {
    const d = Math.min(.1, echt);
    if (RE.sperre > 0 && (RE.sperre -= d) <= 0) weiterKnoepfe.forEach(k => { k.disabled = false; });
    RE.zeit -= d;
    weiterFeld.querySelector(".lw-zeit i").style.transform = `scaleX(${Math.max(0, RE.zeit / WEITER_ZEIT)})`;
    if (RE.zeit <= 0) weiterAblehnen();
  }
  function weiterAblehnen() {
    if (zustand !== "rettung") return;
    const sz = RE.szene; weiterFeld.hidden = true; RE.szene = null;
    T.verloren(); ende(sz.grund);
  }
  function weiterSpielen() {
    if (zustand !== "rettung" || RE.sperre > 0 || konto.sterne + sternZahl < WEITER_PREIS) return;
    const sz = RE.szene;                                // bezahlt wird zuerst vom Konto, der Rest aus den Sternen dieser Runde
    const vomKonto = Math.min(konto.sterne, WEITER_PREIS); konto.sterne -= vomKonto; sternZahl -= WEITER_PREIS - vomKonto; schreib("froebelinchen-rennt-konto", konto);
    RE.genutzt = true; RE.szene = null; RE.schutz = WEITER_SCHUTZ; weiterFeld.hidden = true;
    zustand = "laeuft"; schlussSzene = null; uhr.getDelta();
    B.schild = Math.max(B.schild, WEITER_SCHUTZ); A.nah = false; A.zeit = 0; A.abstand = FL.an ? 22 : 18; A.bis = 12;
    spieler.koerper.rotation.set(0, 0, 0); FL.trudeln = 0; wackeln = 0;
    if (sz.art === "hecke") S.abbiegen = abschnitte.find(a => a.nr === S.idx).dreh;   // sonst stünde sie gleich wieder vor dem Gebüsch
    T.musik(DU.an ? zoneMusik() : aktuelleMusik()); hudZeigen();
    meldung("Weiter geht's!", `${WEITER_SCHUTZ} Sekunden geschützt · noch ${(konto.sterne + sternZahl).toLocaleString("de-DE")} ★`);
  }
  weiterKnoepfe[0].addEventListener("click", weiterSpielen);
  weiterKnoepfe[1].addEventListener("click", () => { if (RE.sperre <= 0) weiterAblehnen(); });

  // Tiefe Sonne vorn rechts in Laufrichtung: Himmel, Dunst und Lichtkanten nutzen W.stil.welt (tief), die Schatten dieselbe Seite,
  // aber steiler, damit sie lesbar bleiben. Beim Abbiegen dreht beides weich mit. W.stil.seite / W.stil.hoehe dürfen je Welt anders sein.
  const SONNE = { yaw: 0, da: false, d: null, r: null, o: null, p: null, seite: .2, hoehe: .15 };
  function sonneDrehen(yaw, dt, sofort) {
    const z = Math.atan2(Math.sin(yaw - SONNE.yaw), Math.cos(yaw - SONNE.yaw)), k = sofort || !SONNE.da ? 1 : Math.min(1, dt * 3.2);
    SONNE.yaw = Math.abs(z) < .0005 ? yaw : SONNE.yaw + z * k; SONNE.da = true;
    SONNE.seite += ((W.stil.seite ?? .2) - SONNE.seite) * k; SONNE.hoehe += ((W.stil.hoehe ?? .15) - SONNE.hoehe) * k;
    const sin = Math.sin(SONNE.yaw), cos = Math.cos(SONNE.yaw), q = SONNE.seite;
    W.stil.welt.set(-sin + cos * q, SONNE.hoehe, -cos - sin * q).normalize();
  }
  // Schattenlicht mit dem Spieler mitführen, aber nur in ganzen Schatten-Pixeln: so bleiben Schattenkanten ruhig
  function schattenNachfuehren(px, pz, py = 0) {
    if (!SONNE.d) for (const n of ["d", "r", "o", "p"]) SONNE[n] = new THREE.Vector3();
    const { d, r, o, p } = SONNE, sin = Math.sin(SONNE.yaw), cos = Math.cos(SONNE.yaw);
    d.set(-sin + cos * .5, 1.25, -cos - sin * .5).normalize(); r.set(0, 1, 0).cross(d).normalize(); o.copy(d).cross(r).normalize();
    const cam = sonne.shadow.camera, texel = (cam.right - cam.left) / sonne.shadow.mapSize.x;
    p.set(px - sin * 8, py, pz - cos * 8);   // Mitte etwas voraus: hinter der Kamera braucht es keine Schatten
    const a = Math.round(p.dot(r) / texel) * texel, b = Math.round(p.dot(o) / texel) * texel, tiefe = p.dot(d);
    sonne.target.position.set(0, 0, 0).addScaledVector(r, a).addScaledVector(o, b).addScaledVector(d, tiefe);
    sonne.position.copy(sonne.target.position).addScaledVector(d, 34);
    fuellLicht.target.position.set(px, py, pz); fuellLicht.position.set(px + sin * 6 - cos * 3, py + 5, pz + cos * 6 + sin * 3); fuellLicht.intensity = himmelLicht.intensity * W.stil.fuell;
  }
  // Sonnenscheibe genau dort, wo auch Lichthof und Dunst ihre hellste Stelle haben
  function sonneZeigen() { sonnenBild.position.copy(kamera.position).addScaledVector(W.stil.welt, 150); }

  // ---------- Bild ----------
  let kamYaw = 0, kamPos = null;
  const bildVersatz = { x: 0, y: 0 };
  const winkel = (a, b, k) => a + (((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * k;
  function bild() {
    const echt = uhr.getDelta(), dt = Math.min(.05, echt);
    nachwaermen(echt);
    if (ZA) ZA.bild(echt, zustand === "laeuft" ? (DU.an || FO.an || BU.an || PF.an || PU.an || ZL.an || FL.an ? FL.art : AB.an ? null : "welt" + aktZone) : DO.an ? "dorf" : null);
    if (T) T.fahrt(zustand === "laeuft" && FL.an && !FL.landung ? FL.art : null, FL.v / 30);   // Pause, Verlieren und Landen blenden es von selbst aus
    if (zustand === "pause") { if (weiterIn > 0) pauseZaehlen(echt); zeichnen(); return; }
    if (zustand === "rettung") { weiterSchritt(echt); zeichnen(); return; }
    if (RE.schutz > 0) RE.schutz = Math.max(0, RE.schutz - dt);
    if (zustand === "laeuft") {                          // unter 20 Bildern je Sekunde in mehreren Schritten rechnen, sonst läuft das Spiel in Zeitlupe
      const e = echt > .3 ? dt : echt, n = Math.max(1, Math.ceil(e / .05)); for (let i = 0; i < n && zustand === "laeuft"; i++) schritt(e / n); leistungMessen(echt);
    }
    else if (zustand === "fang") schlussSchritt(dt);
    if (DO.an) { dorfBild(dt); return; }
    if (AB.karte) { abenteuerBild(dt); return; }
    if (DU.an || FO.an || BU.an || PF.an || PU.an || ZL.an) landschaftAn(false); else if (FL.an) landschaftAn(true);
    if (DU.an) { duellBild(dt); return; }
    if (FO.an) { folieBild(dt); return; }
    if (BU.an) { bueroBild(dt); return; }
    if (PF.an) { pfeileBild(dt); return; }
    if (PU.an) { pulliBild(dt); return; }
    if (ZL.an) { zusatzBild(dt); return; }
    if (FL.an) { flugBild(dt); return; }
    if (RN.zuschauen) zuschauSchritt();
    const ab = abschnitte.find(a => a.nr === S.idx);
    landschaftAn(true);
    // Wer nicht abbiegt, läuft geradeaus ins Gebüsch
    const pech = schlussSzene && schlussSzene.art === "hecke", pechWeg = pech ? 1.1 * (1 - (1 - Math.min(1, schlussSzene.t / .55)) ** 2) : 0;
    const [px, pz] = punkt(ab, S.s + pechWeg, S.x), [mx, mz] = punkt(ab, S.s + pechWeg, 0), yaw = wegYaw(ab), py = wegY(pz);   // mx/mz: Wegmitte neben ihr
    const lauft = zustand === "laeuft", fang = zustand === "fang" && schlussSzene && schlussSzene.art === "anja";

    // Fröbelinchen
    const g = spieler.gruppe;
    const ziel = new THREE.Vector3(px, S.y + py, pz);
    if (!kamPos) g.position.copy(ziel); else g.position.lerp(ziel, Math.min(1, dt * 18));
    // beim Schubser dreht sie sich kurz um (zu Anja nach hinten) und wieder zurück
    const umdrehen = B.schubs ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (B.schubs.t - .45) / 1.1)) * Math.PI)) : 0;
    g.rotation.y = winkel(g.rotation.y, yaw + umdrehen * Math.PI, Math.min(1, dt * 12));
    if (lauft) S.lauf += dt * tempo * tempoFaktor() * (A.nah ? 1.5 : 1.1);
    if (zweiBeine(spieler)) {              // Anja und Fröbelinchen: laufen auf zwei Beinen, die Arme schwingen gegengleich
      spieler.beine.forEach((b, i) => {
        if (S.y > 0) { b.oben.rotation.x = i ? -.4 : .9; b.unten.rotation.x = i ? -.3 : -1.3; return; }
        if (S.duck > 0) { b.oben.rotation.x = .9; b.unten.rotation.x = -1.5; return; }
        const ph = S.lauf + i * Math.PI;
        b.oben.rotation.x = Math.sin(ph) * .75; b.unten.rotation.x = -Math.max(0, Math.sin(ph + 1.6)) * 1.35;
      });
      const stoss = B.schubs && B.schubs.t > .55 && B.schubs.t < 1.15 ? Math.sin((B.schubs.t - .55) / .6 * Math.PI) : 0;   // beim Schubsen beide Arme nach vorn
      spieler.arme.forEach((a, i) => {
        const ph = S.lauf + i * Math.PI;
        a.oben.rotation.z = 0; a.unten.rotation.z = 0;
        a.oben.rotation.x = -Math.sin(ph) * .7 * (1 - stoss) + stoss * 1.5; a.unten.rotation.x = 1.1 * (1 - stoss) + Math.sin(ph) * .25;
      });
      spieler.koerper.rotation.x = S.duck > 0 ? .35 : -.06;
    } else spieler.beine.forEach((b, i) => {      // diagonal gleiche Beine, Knie knicken nach hinten
      const ph = S.lauf + (i === 0 || i === 3 ? 0 : Math.PI), vorn = i < 2;
      if (S.y > 0) { b.oben.rotation.x = vorn ? .6 : -.5; b.unten.rotation.x = vorn ? -1.2 : -.5; return; }
      b.oben.rotation.x = Math.sin(ph) * .55;
      b.unten.rotation.x = -Math.max(0, Math.sin(ph + 1.5)) * .95;
    });
    spieler.koerper.position.y = S.y > 0 ? 0 : Math.abs(Math.sin(S.lauf)) * .04;
    const kopfnuss = B.schubs && B.schubs.t > .7 && B.schubs.t < 1.1 ? -Math.sin((B.schubs.t - .7) / .4 * Math.PI) * .9 : 0;
    spieler.hals.rotation.x = S.duck > 0 ? (zweiBeine(spieler) ? -.3 : -1.15) : (S.stolper > 0 ? Math.sin(S.stolper * 30) * .3 : kopfnuss);
    blase.visible = B.schild > 0 && (B.schild > 1 || Math.floor(B.schild * 8) % 2 === 0);
    if (blase.visible) blase.scale.setScalar(1 + Math.sin(performance.now() / 180) * .03);
    // Ducken: Hals nach vorn und in die Hocke (von den Hufen aus gestaucht, damit sie auf dem Boden bleibt)
    // Landen: kurz einfedern; Sprung nach oben: etwas strecken
    S.lande = Math.max(0, S.lande - dt);
    const feder = S.lande > 0 ? Math.sin(S.lande / .22 * Math.PI) * .16 : 0, streck = S.y > 0 && S.vy > 0 ? .06 : 0;
    g.scale.y += ((S.duck > 0 ? .8 : 1) - feder + streck - g.scale.y) * Math.min(1, dt * 20);
    g.scale.x = g.scale.z = 1 + feder * .5;
    // Fang-Szene: Anja hebt Fröbelinchen hoch
    const hebe = fang && schlussSzene.t > .6 ? Math.min(1, (schlussSzene.t - .6) / .5) : 0;
    if (hebe) { g.position.y = py + hebe * .9; spieler.beine.forEach((b, i) => { b.oben.rotation.x = Math.sin(schlussSzene.t * 9 + i) * .35; b.unten.rotation.x = -.3; }); }
    spieler.schwanz.rotation.z = Math.sin(S.lauf * .5) * .3; spieler.schwanz.rotation.x = .25 + Math.sin(S.lauf) * .15;
    spieler.hals.rotation.x += GE.freude * .4;           // Kopf kurz hoch vor Freude
    if (GE.jubel > 0 && lauft) {                         // Rekord: Arme hoch und ein paar Freudenhüpfer
      const w = Math.sin(Math.min(1, GE.jubel / .3, (1.5 - GE.jubel) / .2) * Math.PI / 2), tj = performance.now() / 1000;
      if (zweiBeine(spieler)) spieler.arme.forEach((a, i) => {
        const s = i ? 1 : -1;
        a.oben.rotation.x *= 1 - w; a.unten.rotation.x = a.unten.rotation.x * (1 - w) + .25 * w;
        a.oben.rotation.z = s * (2.5 + Math.sin(tj * 16) * .28) * w; a.unten.rotation.z = s * .35 * w;
      });
      else spieler.hals.rotation.x += w * .35;
      if (S.y === 0 && S.duck <= 0) spieler.koerper.position.y += Math.abs(Math.sin(tj * 11)) * .13 * w;
    }
    gesicht(dt, lauft ? 1 : .3);
    if (RN.an) geistSchritt(dt);
    // Startbild und Ergebnis: sie steht, winkt mit dem Vorderbein und die Kamera schwenkt um sie herum
    const leerlauf = (zustand === "start" || zustand === "aus") && !RN.zuschauen;
    if (leerlauf) {
      const t = performance.now() / 1000;
      spieler.beine.forEach((b, i) => { b.oben.rotation.x = 0; b.unten.rotation.x = 0; });
      if (zweiBeine(spieler)) {                         // Anja und Fröbelinchen winken mit dem linken Arm (arme[0] sitzt links von ihr aus gesehen)
        spieler.koerper.rotation.x = 0;
        spieler.arme.forEach(a => { a.oben.rotation.set(0, 0, 0); a.unten.rotation.set(.15, 0, 0); });
        spieler.arme[0].oben.rotation.z = -2.6 - Math.sin(t * 7) * .3; spieler.arme[0].unten.rotation.z = -.4;
      } else { spieler.beine[1].oben.rotation.x = 1.05 + Math.sin(t * 7) * .3; spieler.beine[1].unten.rotation.x = -1.1; }   // Vorderbein nach vorn heben, damit man das Winken sieht
      spieler.hals.rotation.x = Math.sin(t * 1.3) * .08; spieler.koerper.position.y = 0; spieler.koerper.rotation.z = 0;
      spieler.schwanz.rotation.z = Math.sin(t * 6) * .45;
      g.scale.set(1, 1, 1);
    }

    // Anja läuft hinter Fröbelinchen auf demselben Weg
    let aab = ab, as = S.s - A.abstand;
    if (as < 0) { const vor = abschnitte.find(a => a.nr === S.idx - 1); if (vor) { aab = vor; as += vor.L; } else as = Math.max(as, -5); }
    LS.seite += ((S.x > .8 ? -1 : 1) - LS.seite) * Math.min(1, dt * 5);   // auf dieser Seite läuft sie, damit sie die Sicht nicht verdeckt
    let [ax, az] = punkt(aab, as, fang ? S.x : S.x + 1.1 * LS.seite);
    if (!fang && kamPos) {   // auch an der Ecke seitlich der Blicklinie von der Kamera zur Figur bleiben (gerechnet im Blick der Kamera)
      const s0 = Math.sin(kamYaw), c0 = Math.cos(kamYaw), hinter = (ax - px) * s0 + (az - pz) * c0, kh = (kamPos.x - px) * s0 + (kamPos.z - pz) * c0;
      if (hinter > 0 && hinter < kh) {
        const quer = (ax - px) * c0 - (az - pz) * s0, linie = ((kamPos.x - px) * c0 - (kamPos.z - pz) * s0) * hinter / kh, sei = LS.seite < 0 ? -1 : 1, q = linie + sei * Math.max((quer - linie) * sei, 1.35 * Math.abs(LS.seite));
        ax = px + s0 * hinter + c0 * q; az = pz + c0 * hinter - s0 * q;
      }
    }
    anja.gruppe.visible = A.abstand < 15;
    anja.gruppe.position.set(ax, wegY(az), az); anja.gruppe.rotation.y = wegYaw(aab, as);
    if (lauft || fang) A.lauf += dt * (fang ? 6 : 11);
    anja.beine.forEach((b, i) => {
      const ph = A.lauf + i * Math.PI;
      b.oben.rotation.x = Math.sin(ph) * .75; b.unten.rotation.x = -Math.max(0, Math.sin(ph + 1.6)) * 1.35;
    });
    anja.arme.forEach((a, i) => {
      if (fang) { const h2 = schlussSzene.t > .6 ? Math.min(1, (schlussSzene.t - .6) / .5) : 0; a.oben.rotation.x = 1.5 + h2 * 1.1; a.unten.rotation.x = .3 - h2 * .3; a.oben.rotation.z = (i ? -1 : 1) * -.25; return; }   // erst umarmen, dann hochheben
      const ph = A.lauf + i * Math.PI;
      a.oben.rotation.x = -Math.sin(ph) * .7; a.unten.rotation.x = 1.1 + Math.sin(ph) * .25;
    });
    const fall = B.schubs ? B.schubs.umfallen : 0;   // nach dem Schubser plumpst sie nach hinten
    anja.k.rotation.x = -.12 + fall * 1.45; anja.k.position.y = fall ? fall * .1 : Math.abs(Math.sin(A.lauf)) * .05;
    if (fall) { anja.beine.forEach(b => { b.oben.rotation.x = -1.3 * fall; b.unten.rotation.x = 0; }); anja.arme.forEach((a, i) => { a.oben.rotation.x = -2.2 * fall; a.oben.rotation.z = (i ? -1 : 1) * .6 * fall; }); }
    else if (!fang) anja.arme.forEach(a => { a.oben.rotation.z = 0; });
    sternchen.forEach((st, i) => {                  // Sternchen kreisen über ihrem Kopf
      st.visible = fall > .5;
      if (!st.visible) return;
      const w = performance.now() / 300 + i * Math.PI * 2 / 3, kopf = new THREE.Vector3(0, 1.75, .8).applyEuler(anja.gruppe.rotation).add(anja.gruppe.position);
      st.position.set(kopf.x + Math.cos(w) * .35, anja.gruppe.position.y + .5 + Math.sin(w * 2) * .05, kopf.z + Math.sin(w) * .35); st.rotation.y = w * 2;
    });
    anja.zopf.rotation.x = .2 + Math.sin(A.lauf * 2) * .3;
    if (leerlauf || RN.zuschauen) anja.gruppe.visible = false;
    // weiche Schatten direkt unter den Füßen; beim Springen kleiner und heller
    schattenF.visible = true; schattenF.position.set(g.position.x, wegY(g.position.z) + .06, g.position.z); schattenF.rotation.y = g.rotation.y;
    schattenF.scale.setScalar(1 / (1 + S.y * .5)); schattenF.material.opacity = 1 / (1 + S.y * .8);
    schattenA.visible = anja.gruppe.visible && !fall; schattenA.position.set(ax, wegY(az) + .06, az);

    const tz0 = performance.now() / 1000;
    for (const st of sterne) {
      st.mesh.rotation.y = kamYaw + Math.sin(tz0 * 2.6 + st.s) * .65;   // wiegt sich, statt sich zu drehen: von der Kante wäre ein Stern nur ein Strich
      if (!st.zieht) st.mesh.position.y = wegY(st.mesh.position.z) + st.h + Math.sin(tz0 * 4 + st.s) * .09;   // Törtchen schweben auf und ab, Bälle liegen am Boden
      if (st.zieht && !st.weg) st.mesh.position.lerp(new THREE.Vector3(g.position.x, g.position.y + 1, g.position.z), Math.min(1, dt * 9));
    }
    const tz = performance.now() / 1000;
    if (fahne && fahne.parent) { const tu = fahne.userData.tuch; tu.rotation.y = Math.sin(tz * 3) * .25; tu.position.y = 3.1 + Math.sin(tz * 5) * .03; }
    for (const h of hindernisse) {                    // die Frau rennt mit schwingenden Armen und Beinen
      const f = h.frau; if (!f) continue;
      const ph = f.laeuft ? tz * 10 : 0;
      f.beine.forEach((b, i) => { b.oben.rotation.x = Math.sin(ph + i * Math.PI) * .7; b.unten.rotation.x = -Math.max(0, Math.sin(ph + i * Math.PI + 1.6)) * 1.2; });
      f.arme.forEach((a, i) => { a.oben.rotation.x = -Math.sin(ph + i * Math.PI) * .6; a.unten.rotation.x = 1.1; });
      f.k.rotation.x = -.1; f.k.position.y = Math.abs(Math.sin(ph)) * .05;
      f.blase.position.y = 2.95 + Math.sin(tz * 3) * .06;
      f.zopf.rotation.x = .12 + Math.sin(ph * 2) * .1;    // die Haare schwingen beim Rennen
    }
    for (const h of hindernisse) {                    // Huhn und Enten watscheln
      const hp = h.mesh && h.mesh.userData.huepf; if (!hp) continue;
      (Array.isArray(hp) ? hp : [hp]).forEach((k, i) => { k.position.y = Math.abs(Math.sin(tz * 11 + i)) * .06; k.rotation.z = Math.sin(tz * 11 + i) * .12; });
    }
    for (const h of hindernisse) {                    // Affen werfen ihre Banane, sobald Fröbelinchen näher kommt
      if (h.typ !== "affe" || !h.mesh) continue;
      const u = h.mesh.userData;
      u.affe.position.y = u.affeY + Math.abs(Math.sin(tz * 6 + h.s)) * .05;
      if (u.wurf < 0) { if (h.nr === S.idx && h.s - S.s < 20) { u.wurf = 0; T.spur(); } else continue; }
      if (u.wurf < 1) {
        u.wurf = Math.min(1, u.wurf + dt / .6); const w = u.wurf;
        u.banane.visible = true;
        u.banane.position.set(u.start.x * (1 - w), u.start.y * (1 - w) + Math.sin(w * Math.PI) * 1.4, 0);
        u.banane.rotation.set(0, 0, w < 1 ? w * 14 : 0);
        u.arm.rotation.x = -2.6 + Math.min(1, w * 2.5) * 2.4;
      }
    }
    for (const bo of booster) { bo.mesh.userData.innen.rotation.y += dt * 3; bo.mesh.position.y = wegY(bo.mesh.position.z) + 1.05 + Math.sin(performance.now() / 300 + bo.s) * .1; }
    if (AB.an) AB.m.laufBild(dt, lauft);
    const tempoRun = zustand === "laeuft" ? .12 + (tempoFaktor() - 1) / .2 * .68 : 0; tempoZiel = tempoRun;
    kamera.fov += (((kamera.aspect < .8 ? 68 : 58) + tempoRun * 5) - kamera.fov) * Math.min(1, dt * 3); kamera.updateProjectionMatrix();
    // neue Welt erreicht: Boden, Farben, Wetter und Musik wechseln, Namen einblenden
    if (ab.zone !== aktZone) {
      aktZone = ab.zone; W.zoneWechsel(aktZone); stimmungSetzen(); R.welt = Math.max(R.welt, Math.floor(S.idx / 3));
      if (lauft) { T.welt(); T.musik(zoneMusik()); if (!B.schubs) meldung(W.zonen[aktZone].name, W.zonen[aktZone].unter); }
      if (lauft && aktZone === WINTER() && !RN.an) FL.schlittenBei = punkte + 120;
    }
    const zeit = performance.now() / 1000;
    if (zustand === "laeuft") tagUhr += dt;
    W.zoneSchritt(dt); W.animieren(zeit); lichtSchritt(dt);
    sonneDrehen(kamYaw, dt, !kamPos); LK.sonne(SONNE.yaw); W.stil.welt.copy(LK.U.uSun.value); schattenNachfuehren(px, pz, py);

    // Kamera schräg hinter Fröbelinchen, dreht beim Abbiegen weich mit; bei der Fang-Szene langsam herum
    const hoch = kamera.aspect < .8, neuKam = !kamPos;   // Handy hochkant
    if (fang) kamYaw += dt * .9; else kamYaw = kamPos ? winkel(kamYaw, yaw, Math.min(1, dt * 6.5)) : yaw;
    const sin = Math.sin(kamYaw), cos = Math.cos(kamYaw);
    // Hoch genug, dass Hindernisse und Sterne auf dem Weg nicht hintereinander verschwinden (Neigung rund 17 Grad), Himmel und Berge bleiben oben im Bild. An der Ecke schwenkt die Kamera um die Wegmitte herum.
    const abst = hoch ? 7.5 : 7, weit = 13;
    LS.u = neuKam ? S.x : LS.u + (S.x - LS.u) * Math.min(1, dt * 7);
    const rand = .6 * Math.max(1, kamera.aspect * 1.6), neben = S.x - LS.u * .9, seitlich = LS.u * .9 + neben - LK.klemme(neben, -rand, rand);   // sie bleibt nahe der Bildmitte
    const kx = mx + sin * abst + cos * seitlich, kz = mz + cos * abst - sin * seitlich, vx = mx - sin * weit + cos * seitlich, vz = mz - cos * weit - sin * seitlich;
    let ziel2 = new THREE.Vector3(kx, wegY(kz) * .5 + py * .5 + (hoch ? 5.2 : 4.4), kz);
    const vy = wegY(vz) * .55 + py * .45 + (hoch ? -1.05 : -.3); LS.blickY = neuKam ? vy : LS.blickY + (vy - LS.blickY) * Math.min(1, dt * 6);
    if (fang) ziel2.set(px + sin * abst * .8, py + 2.6, pz + cos * abst * .8);
    if (leerlauf) {                                     // langsamer Schwenk vor ihr hin und her
      const w = yaw + Math.sin(performance.now() / 4000) * .45, r = hoch ? 5.6 : 4.6;
      const kl = spieler.blick < 1;                       // Leo ist kleiner: Kamera näher und tiefer
      ziel2.set(px - Math.sin(w) * r * (kl ? .8 : 1), py + (hoch ? 2.4 : 2) * (kl ? .7 : 1), pz - Math.cos(w) * r * (kl ? .8 : 1));
    }
    if (neuKam) { kamPos = ziel2.clone(); LS.rest = null; }
    else { const f = Math.min(1, dt * (leerlauf ? 2.5 : 8)); if (leerlauf || fang) { kamPos.lerp(ziel2, f); LS.rest = null; } else { (LS.rest ||= kamPos.clone().sub(ziel2)).multiplyScalar(1 - f); kamPos.copy(ziel2).add(LS.rest); } }   // im Lauf klebt sie am Ziel, nur der Rest vom Startschwenk klingt ab
    kamera.position.copy(kamPos); kamera.position.y = Math.max(kamera.position.y, LK.hoehe(kamPos.x, kamPos.z) + 1);
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .6; kamera.position.y += (Math.random() - .5) * wackeln * .4; }
    if (leerlauf) kamera.lookAt(px, py + spieler.blick, pz); else if (fang) kamera.lookAt(px, py + 1.1, pz);
    // Karte rechts (breit) bzw. unten (hochkant, Höhe KH in % des Bilds): Bildausschnitt so verschieben, dass die Figur daneben bzw. darüber steht
    const karteDa = leerlauf && !ueber.hidden, breit = kamera.aspect > 1.25;
    bildVersatz.x += ((karteDa && breit ? 23 : 0) - bildVersatz.x) * Math.min(1, dt * 5);
    bildVersatz.y += ((karteDa && hoch ? Math.min(34, KH / 2) : 0) - bildVersatz.y) * Math.min(1, dt * 5);
    const bw = huelle.clientWidth || 1, bh = huelle.clientHeight || 1;   // volle Bildgröße angeben, sonst verstellt three.js das Seitenverhältnis
    if (Math.abs(bildVersatz.x) + Math.abs(bildVersatz.y) > .05) kamera.setViewOffset(bw, bh, bildVersatz.x * bw / 100, bildVersatz.y * bh / 100, bw, bh);
    else if (kamera.view && kamera.view.enabled) kamera.clearViewOffset();
    if (!leerlauf && !fang) kamera.lookAt(vx, LS.blickY, vz);
    if (Math.abs(S.s - LS.stufe) > 1.5 || neuKam) { LS.stufe = S.s; for (const a of abschnitte) W.stufen(a.gruppe, px, pz); W.schattenSparen(spieler.gruppe); W.schattenSparen(anja.gruppe); }   // ferne Dinge mit weniger Dreiecken
    W.dingeFolgen(px, pz);
    LS.spur.schritt(dt, g.position.x, g.position.y + .1, g.position.z, g.rotation.y - umdrehen * Math.PI, lauft && !leerlauf, B.doppelt > 0 || B.magnet > 0 ? 1 : tempoRun);
    LS.sp.t = ab.t0 - S.s; LS.sp.h = ab.h; LS.sp.yaw = kamYaw;
    landschaftSchritt(dt, px, S.y + py, pz, neuKam);
    himmelKugel.position.copy(kamera.position); wolkenGruppe.position.set(kamera.position.x, 0, kamera.position.z);
    ferneGruppe.position.set(kamera.position.x, 0, kamera.position.z);
    { const v = zustand === "laeuft" ? tempo * tempoFaktor() : 0; W.wetterSchritt(dt, kamera.position, zeit, -sin * v, -cos * v); }
    W.voegelSchritt(dt, kamera.position, kamYaw, zeit);
    sonneZeigen();
    // Staubwölkchen unter den Hufen beim Laufen (nicht bei niedrigster Qualität)
    if (lauft && S.y === 0 && qualitaet < 3 && (staubTakt -= dt) <= 0) {
      staubTakt = .11;
      const st = teilchenHolen("staub"); st.position.set(g.position.x + (Math.random() - .5) * .4, g.position.y + .12, g.position.z + (Math.random() - .5) * .4);
      st.scale.setScalar(.2); szene.add(st); teilchen.push({ k: st, v: new THREE.Vector3(0, .3, 0), t: 0, dauer: .42, wachsen: .7 });
    }
    teilchenSchritt(dt);
    zeichnen();
  }
  // Einmal alles zeigen, was später vorkommt (Deko aller Welten, Hindernisse, Booster, Tafeln, Luftwelt):
  // so werden Shader und Texturen beim Laden vorbereitet und nicht mitten im Lauf, wo es kurz hängen würde
  function vorwaermen() {
    W.schattenSparen(spieler.gruppe); W.schattenSparen(anja.gruppe);
    const g = new THREE.Group(), dazu = (o) => { o.position.set((g.children.length % 8 - 4) * 2, 0, -6 - Math.floor(g.children.length / 8) * 2); g.add(o); };
    ["kloetze", "ball", "balken", "pfuetze", "stange"].forEach(t => dazu(W.hindernis(t, 2 * H - (t === "balken" ? .3 : t === "stange" ? .2 : 0))));
    ["heuballen", "huhn", "enten", "laub", "schneeball", "eis", "laternen", "gans", "liane", "qualle", "krabbe"].forEach(t => dazu(W.weltHindernis(t, 2 * H - (["laternen", "liane", "qualle"].includes(t) ? .2 : 0))));
    ["schild", "schubs", "magnet", "doppelt"].forEach(t => dazu(W.booster(t)));
    ["logo", "ohren", "kitas"].forEach(t => { dazu(W.froebelHeckenTafel(t)); dazu(W.froebelTafel(t)); });
    ["ohren", "kitas"].forEach(t => dazu(W.froebelSchild(t)));
    dazu(W.toertchen()); dazu(FW.pylone()); dazu(FW.boje()); dazu(W.figurBauen(figur === "giraffe" ? "hase" : "giraffe").gruppe);   // alle übrigen Figuren teilen sich ein Shaderprogramm
    dazu(W.rekordFahne(1));
    { const f = W.frauBauen(); f.gruppe.add(W.sprechblase(["Ich suche meine", "Autoschlüssel!"])); dazu(f.gruppe); }
    [FW.ring(), FW.stern(), FW.heissluftballon(), FW.gewitter(), FW.voegel(), FW.regenbogen(), FW.wolkenBallen(), W.froebelBanner(2, .5)].forEach(dazu);
    for (const art of ["staub", "funke", "dampf", "blitz"]) { const k = teilchenHolen(art); dazu(k); }
    [FW.tor(true, 4), FW.tor(false, 4), W.schneemann()].forEach(dazu);
    const versteckt = [...(tempoL ? [tempoL.gruppe] : []), ...alleSpuren.map(sp => sp.mesh), buehne, flieger.gruppe, anjaFlieger.gruppe, boot.gruppe, anjaBoot.gruppe, schlitten.gruppe, anjaSchlitten.gruppe, bBuehne, anja.gruppe, blase, schattenA, ...sternchen];   // auch was gerade unsichtbar ist
    const sichtbar = versteckt.map(o => o.visible);
    for (const o of versteckt) o.visible = true;
    szene.add(g); FW.sammeln([g, flieger.gruppe, anjaFlieger.gruppe]); FW.schwarm.visible = true;
    const war = LS.an; landschaftAn(true); W.stil.U.sAusgabe.value = LS.fx.ok ? 1 : 2; sonne.updateMatrixWorld(); kamera.updateMatrixWorld();
    // Zwei Wellen: was die Laufstrecke braucht, vor dem Start; Flug, Boot, Piste und Sonderlevel danach nebenbei (nachwaermen)
    const spaet = new Set(), jetzt = [], dann = [], schon = new Set();
    for (const o of [altKulisse, buehne, bBuehne, flieger.gruppe, anjaFlieger.gruppe, boot.gruppe, anjaBoot.gruppe, schlitten.gruppe, anjaSchlitten.gruppe, FW.schwarm, ...szene.children.filter(o => o.isGroup && !o.visible && !versteckt.includes(o) && o !== LS.welt.gruppe)]) spaet.add(o);
    const sammle = (o, sp) => {
      sp = sp || spaet.has(o) || o.userData.spaet;
      if (o.material && o.geometry) {
        const m = Array.isArray(o.material) ? o.material : [o.material], k = m.map(x => x.uuid).join() + (o.isSkinnedMesh ? "s" : "") + (o.isInstancedMesh ? "i" : "") + (o.receiveShadow ? "e" : "") + (o.geometry.attributes.color ? "f" : "") + Object.keys(o.geometry.attributes).length;
        if (!schon.has(k)) { schon.add(k); (sp ? dann : jetzt).push(o); }
      }
      for (const c of o.children) sammle(c, sp);
    };
    for (const c of szene.children) if (!spaet.has(c)) sammle(c, false);   // zuerst alles vom Start, damit gemeinsame Materialien dort landen
    for (const c of szene.children) if (spaet.has(c)) sammle(c, true);
    versteckt.forEach((o, i) => { o.visible = sichtbar[i]; }); FW.schwarm.visible = false;
    szene.updateMatrixWorld(true); szene.remove(g);
    const fertig = () => {
      for (const k of [...g.children]) if (k.isSprite && k.userData.art) { g.remove(k); teilchenLager[k.userData.art].push(k); }
      W.entsorgen(g); landschaftAn(war);
    };
    WARM.liste = dann.filter(o => { let p = o; while (p && p !== g) p = p.parent; return !p; });
    let mats; try { mats = uebersetze(jetzt); LS.fx.vorwaermen(); } catch (e) { console.error("vorwaermen", e); fertig(); return Promise.resolve(); }
    return new Promise(ok => {
      const t0 = performance.now(), pruefe = () => {
        if (performance.now() - t0 < 15000 && ![...mats].every(istBereit)) { setTimeout(pruefe, 15); return; }
        try { landschaftAn(true); probeBild(jetzt, true); landschaftAn(war); fertig(); zeichnen(); } catch (e) { console.error("vorwaermen", e); }
        ok();
      };
      pruefe();
    });
  }
  // Shader übersetzen lassen, ohne darauf zu warten (die Grafikkarte arbeitet nebenher)
  const WARM = { liste: [], offen: [], takt: 0 };
  const warmZiel = () => LS.fx.ok && LS.fx.bild() || NB && NB.bild || null;
  const istBereit = (m) => { const p = renderer.properties.get(m).currentProgram; return !p || p.isReady(); };
  function uebersetze(liste) {
    const z = renderer.getRenderTarget(); renderer.setRenderTarget(warmZiel());
    const mats = renderer.compile({ traverse(f) { liste.forEach(f); }, traverseVisible() {} }, kamera, szene);
    renderer.setRenderTarget(z); return mats;
  }
  // Dinge einmal in ein einzelnes Bildpunktfeld zeichnen: erst beim ersten Zeichnen legt das Handy (Metal) seine Pipelines an und lädt Texturen hoch, sonst stockt es beim ersten Auftauchen
  function probeBild(liste, mitSchatten) {
    const ziel = warmZiel(), kinder = szene.children, alt = liste.map(o => [o.visible, o.frustumCulled, o.children, o.geometry.instanceCount]), auto = renderer.shadowMap.autoUpdate, z = renderer.getRenderTarget();
    try {
      for (const o of liste) { o.visible = true; o.frustumCulled = false; o.children = []; if (o.geometry.isInstancedBufferGeometry && !o.geometry.instanceCount) o.geometry.instanceCount = 1; }
      szene.children = [...kinder.filter(o => o.isLight), ...liste]; if (!mitSchatten) renderer.shadowMap.autoUpdate = false;
      if (ziel) { ziel.scissorTest = true; ziel.scissor.set(0, 0, 2, 2); } renderer.setRenderTarget(ziel); renderer.render(szene, kamera);
    } finally {
      if (ziel) { ziel.scissorTest = false; ziel.scissor.set(0, 0, ziel.width, ziel.height); }
      szene.children = kinder; renderer.shadowMap.autoUpdate = auto; renderer.setRenderTarget(z);
      liste.forEach((o, i) => { [o.visible, o.frustumCulled, o.children] = alt[i]; if (alt[i][3] !== undefined) o.geometry.instanceCount = alt[i][3]; });
    }
  }
  // Figuren der Sonderlevel. Ihr Körper wird berechnet und hält das Bild kurz an, darum entstehen sie im Menü oder spätestens beim Drehen der Slot-Walze
  const LEUTE = [
    ["buero", () => !anke, () => { anke = W.person("anke"); bBuehne.add(anke.gruppe); return anke; }],   // Anke ist von Haus aus kleiner und kräftiger (stil-freunde.js)
    ["pfeile", () => !pAnja, () => { pAnja = W.person("anjaBuero"); pBuehne.add(pAnja.gruppe, pBlaster.gruppe); return pAnja; }],   // der Blaster liegt in Anjas Hand und wird in pfeileBild aufs Ziel ausgerichtet
    ["pfeile", () => !pAylin, () => { pAylin = W.person("aylin"); pBuehne.add(pAylin.gruppe); return pAylin; }],
    ["pulli", () => !uAylin, () => { uAylin = W.person("aylinPulli"); uAylin.gruppe.traverse(o => { if (o.isSkinnedMesh) uNetz = o; }); uBuehne.add(uAylin.gruppe); return uAylin; }],
    ["turm", () => ZL.alle.turm && !ZL.fertig.turm, () => zusatzBauen("turm")],
    ["wolken", () => ZL.alle.wolken && !ZL.fertig.wolken, () => zusatzBauen("wolken")],
    ...["knaeuel", "enten", "burg"].map(id => [id, () => ZL.alle[id] && !ZL.fertig[id], () => zusatzBauen(id)]),
    ["wind", () => ZL.alle.wind && !ZL.fertig.wind, () => zusatzBauen("wind"), true],   // bringt eine eigene Landschaft mit: nur bauen, wenn die Walze dort stehen bleibt
  ];
  function leuteBauen(art, nurEine) {                    // art = Sonderlevel oder null für alle
    for (const [a, fehlt, baue, gezielt] of LEUTE) if ((art ? a === art : !gezielt) && fehlt()) {
      const neu = baue(); neu.gruppe.traverse(o => { if (neu.bauen ? o.material && o.geometry : o.isMesh) { if (!neu.bauen) o.castShadow = true; WARM.liste.unshift(o); } });
      if (nurEine) return true;
    }
    return false;
  }
  // Rest der Shader: im Menü zügig, beim Laufen in kleinen Häppchen
  function nachwaermen(dt) {
    if ((WARM.takt -= dt) > 0 || document.hidden) return;
    const lauft = zustand === "laeuft" && !SL.an; WARM.takt = lauft ? .1 : 0;
    if (!WARM.liste.length && !WARM.offen.length) { if (zustand !== "laeuft" && zustand !== "fang" && zustand !== "rettung") WARM.takt = leuteBauen(null, true) ? .1 : 1; return; }
    try {
      const e = WARM.offen[0];
      if (e && performance.now() - e.t > 400 && [...e.m].every(istBereit)) { WARM.offen.shift(); probeBild(e.o, false); }
      else if (WARM.liste.length) { const o = WARM.liste.splice(0, lauft ? 2 : 4); WARM.offen.push({ o, m: uebersetze(o), t: performance.now() }); }
    } catch (x) { console.error("nachwaermen", x); WARM.liste.length = WARM.offen.length = 0; }
  }
  // Leuchten und Farbstimmung kosten Leistung: ab Qualitätsstufe 2 wird direkt gezeichnet
  let tempoL = null, tempoZiel = 0, tempoZeit = 0;      // Fahrtwindlinien: werden mit dem Tempo stärker
  function zeichnen() {
    W.stil.kamera(kamera, performance.now() / 1000);
    if (tempoL) { const jetzt = performance.now() / 1000, d = Math.min(.1, jetzt - tempoZeit); tempoZeit = jetzt; tempoL.schritt(d, kamera, qualitaet < 3 ? tempoZiel : 0); tempoZiel = 0; }
    W.stil.U.sAusgabe.value = !LS.an ? 0 : LS.fx.ok ? 1 : 2;
    if (LS.an) { LS.fx.zeichne(1 / 60, LS.sp); return; }
    if (NB) NB.zeichnen(szene, kamera);
    else { renderer.setRenderTarget(null); renderer.render(szene, kamera); }
  }
  // Licht und Bildstimmung der aktuellen Welt (bzw. Sonnenuntergang in der Luftwelt), weich überblendet
  const HALLE_STIMMUNG = { farbe: "#fff6ec", saett: 1.12, kontrast: 1.17, glanz: .32, licht: 1.5, himmel: .8 };   // Kissenschlacht und Einpacken
  const lichtZiel = { sonne: 2.8, himmel: .85, laterne: 0, scheibe: null };
  function stimmungSetzen(sofort) {
    const st = AB.karte ? AB_STIMMUNG : BU.an ? BUERO_STIMMUNG : PF.an ? PFEIL_STIMMUNG : PU.an ? PULLI_STIMMUNG : ZL.an ? ZL.an.stimmung : DU.an || FO.an ? HALLE_STIMMUNG : FL.an ? W.zonen[FL.art === "schlitten" ? WINTER() : flugHimmel()].stimmung : W.zonen[aktZone].stimmung;
    W.regie.level(BU.an ? "buero" : PF.an ? "pfeile" : PU.an ? "pulli" : ZL.an ? ZL.an.id : DU.an || FO.an ? "halle" : FL.an ? (FL.art === "schlitten" ? FL.art : aktZone === 7 ? "wasser" : null) : null, sofort);   // Farben des Sonderlevels, null = Welt
    lichtZiel.st = st; lichtZiel.sonne = st.licht; lichtZiel.himmel = st.himmel; lichtZiel.laterne = st.laterne || 0; (lichtZiel.scheibe = lichtZiel.scheibe || new THREE.Color()).set(st.scheibe || "#ffffff");
    if (NB) { NB.stimmung(st); if (sofort) NB.schritt(0, true); }
    if (sofort) { sonne.intensity = st.licht; himmelLicht.intensity = st.himmel; laterneLicht.intensity = lichtZiel.laterne; sonnenBild.material.color.copy(lichtZiel.scheibe); }
  }
  // Tageszeit: beim Laufen wird es langsam Abend, dann Nacht und wieder Morgen (ein Umlauf dauert vier Minuten).
  // In der Luft, auf dem Wasser und in den Zwischenspielen bleibt es Tag.
  // Start reihum am Vormittag, am Nachmittag und kurz vor dem Morgen, damit man jede Welt auch einmal hell und einmal dunkel sieht (Wettrennen immer gleich).
  let tagUhr = 0, tagNr = 0, nachtSterne = null;
  const TAG_START = [182, 0, 100];
  const weich = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const tagFarbe = { farbe: null, saett: 1, kontrast: 1, glanz: 1 }, MOND = { c: null };
  function tagWerte() {
    if (DU.an || FO.an || BU.an || PF.an || PU.an || ZL.an || AB.an || AB.karte) return [0, 0];
    const u = tagUhr % 240;
    return [weich(68, 90, u) * (1 - weich(150, 174, u)), weich(52, 70, u) * (1 - weich(80, 96, u)) + weich(146, 160, u) * (1 - weich(166, 182, u))];
  }
  function lichtSchritt(dt) {
    const k = Math.min(1, dt * .8), [nacht, rot] = tagWerte();
    W.tageszeit(nacht, rot); LK.tageszeit(nacht, rot);
    const zielSonne = Math.max(Math.min(lichtZiel.sonne, .95), lichtZiel.sonne * (1 - .68 * nacht)), zielHimmel = lichtZiel.himmel * (1 - .42 * nacht);
    sonne.intensity += (zielSonne - sonne.intensity) * k; himmelLicht.intensity += (zielHimmel - himmelLicht.intensity) * k;
    laterneLicht.intensity += (Math.max(lichtZiel.laterne, nacht * 3.6) - laterneLicht.intensity) * k;
    if (lichtZiel.scheibe) { MOND.c = MOND.c || new THREE.Color(); MOND.c.copy(lichtZiel.scheibe).lerp(MOND.ab || (MOND.ab = new THREE.Color("#ffb070")), rot * .7).lerp(MOND.hell || (MOND.hell = new THREE.Color("#dfe6ff")), nacht); sonnenBild.material.color.lerp(MOND.c, k); }
    if (nachtSterne) { nachtSterne.visible = nacht > .02; nachtSterne.material.opacity = nacht * (.75 + Math.sin(performance.now() / 600) * .1); nachtSterne.position.copy(kamera.position); }
    if (NB && lichtZiel.st && (nacht > 0 || rot > 0 || tagFarbe.aktiv)) {     // Farbstimmung: abends wärmer, nachts kühler, und Lichter leuchten stärker
      const st = lichtZiel.st; tagFarbe.farbe = (tagFarbe.farbe || new THREE.Color()).set(st.farbe).lerp(MOND.warm || (MOND.warm = new THREE.Color("#ffcfa0")), rot * .6).lerp(MOND.kuehl || (MOND.kuehl = new THREE.Color("#b4c2ff")), nacht * .65);
      tagFarbe.saett = st.saett; tagFarbe.kontrast = st.kontrast; tagFarbe.glanz = st.glanz + nacht * .55 + rot * .15; tagFarbe.aktiv = nacht > 0 || rot > 0;
      NB.stimmung(tagFarbe);
    }
    if (spieler) { laterneLicht.position.copy(spieler.gruppe.position); laterneLicht.position.y += 3.4; }
    if (NB) NB.schritt(dt);
    wolkenGruppe.rotation.y += dt * .004;                 // die Wolken ziehen langsam
  }
  // Sonderlevel haben eigenes Licht (stil-sonder.js); beim Verlassen setzt W.sonder.aus() alles zurück
  const sonderLicht = (name, mehr) => W.sonder.licht(name, { ...mehr, sonne, himmelLicht, laterne: laterneLicht, szene, weg: [himmelKugel, wolkenGruppe, sonnenBild, nachtSterne] });
  // Gesicht: blinzeln, Ohren wippen; sie freut sich über Sterne und legt die Ohren an, wenn Anja nah ist
  const GE = { blinzel: 2, freude: 0, jubel: 0, sternchen: 0, blick: 0, blickPause: 3 };
  // Sternchen, die nach einem Stolperer um den Kopf kreisen
  let kopfSterne = null;
  function sternchenSchritt(dt, zuFuss) {
    GE.sternchen = Math.max(0, GE.sternchen - dt);
    const an = GE.sternchen > 0 && zuFuss;
    if (!an) { if (kopfSterne) kopfSterne.visible = false; return; }
    if (!kopfSterne) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      x.translate(32, 32); x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 29, w = i / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(Math.cos(w) * r, Math.sin(w) * r); } x.closePath();
      x.fillStyle = "#ffd84a"; x.fill(); x.lineWidth = 4; x.strokeStyle = "#ffffff"; x.stroke();
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      kopfSterne = new THREE.Group();
      for (let i = 0; i < 4; i++) kopfSterne.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })));
      szene.add(kopfSterne);
    }
    if (spieler.kopfHoehe === undefined) {              // Höhe des Kopfes einmal je Figur ausmessen
      spieler.gruppe.updateMatrixWorld(true);
      spieler.kopfHoehe = new THREE.Box3().setFromObject(spieler.gruppe).max.y - spieler.gruppe.position.y;
    }
    const wo = spieler.hals.getWorldPosition(new THREE.Vector3()), t = performance.now() / 1000, f = Math.min(1, GE.sternchen / .3);
    kopfSterne.visible = true; kopfSterne.position.set(wo.x, spieler.gruppe.position.y + spieler.kopfHoehe * spieler.gruppe.scale.y + .12, wo.z);
    kopfSterne.children.forEach((s, i) => {
      const w = t * 7 + i * Math.PI / 2;
      s.position.set(Math.cos(w) * .34, Math.sin(w * 2) * .04, Math.sin(w) * .34); s.scale.setScalar(.27 * f); s.material.rotation = t * 3 + i;
    });
  }
  function gesicht(dt, wippen) {
    // nur beim Laufen: Sternchen nach dem Stolpern, und ein kurzer Blick über die Schulter, wenn die Verfolgerin nah ist
    const zuFuss = zustand === "laeuft" && !(FL.an || DU.an || FO.an || BU.an || PF.an || PU.an || ZL.an);
    GE.jubel = Math.max(0, GE.jubel - dt);
    sternchenSchritt(dt, zuFuss);
    if (GE.blick > 0) GE.blick = Math.max(0, GE.blick - dt);
    else if (zuFuss && A.nah && !B.schubs && (GE.blickPause -= dt) <= 0) { GE.blick = .8; GE.blickPause = zufall(3.5, 6); GE.blickSeite = Math.random() < .5 ? -1 : 1; }
    if (GE.blick > 0 || GE.blickAn) {
      const w = zuFuss && GE.blick > 0 ? Math.sin((1 - GE.blick / .8) * Math.PI) : 0;
      spieler.hals.rotation.y = GE.blickSeite * w * (zweiBeine(spieler) ? 1.25 : .95); GE.blickAn = w > 0;
    }
    GE.blinzel -= dt; if (GE.blinzel < -.13) GE.blinzel = zufall(1.8, 4.5);
    const angst = A.nah && zustand === "laeuft" ? 1 : 0;
    const auf = GE.blinzel < 0 ? .12 : 1 + angst * .25;
    for (const a of spieler.augen) a.scale.y = a.userData.y * auf;
    GE.freude = Math.max(0, GE.freude - dt);
    const t = performance.now() / 1000;
    for (const o of spieler.ohren) {
      const sd = o.userData.s;
      if (o.userData.flattern) { o.rotation.y = sd * (.15 + Math.sin(t * 5 + sd) * .22 * (wippen + .3) + GE.freude); continue; }
      const basis = o.userData.basis ?? -sd * 1.2;
      o.rotation.z = basis + sd * (GE.freude * 1.4 - angst * .35) + Math.sin(t * 9 + sd) * .08 * wippen;
      o.rotation.x = angst * .5;
    }
  }
  const teilchenLager = { staub: [], funke: [], dampf: [], blitz: [] };
  function teilchenHolen(art, farbe) {
    const k = teilchenLager[art].pop() || (art === "staub" ? W.staub() : art === "dampf" ? W.dampf() : art === "blitz" ? W.blitz() : W.perle());
    k.userData.art = art; k.material.opacity = 1;
    if (farbe) k.material.color.set(farbe);
    return k;
  }
  function teilchenSchritt(dt) {
    teilchen = teilchen.filter(p => {
      p.t += dt; const f = p.t / p.dauer;
      if (f >= 1) { szene.remove(p.k); teilchenLager[p.k.userData.art].push(p.k); return false; }
      p.k.position.addScaledVector(p.v, dt); p.v.y -= (p.schwer || 0) * dt;
      p.k.material.opacity = (1 - f) * (p.alpha || 1); if (p.wachsen) p.k.scale.setScalar(.25 + f * p.wachsen);
      return true;
    });
  }


  // ---------- Duell: Kissenschlacht gegen Anja (2D-Seitenansicht) ----------
  // Buchstaben A oder B fliegen von rechts auf einen Zielkreis zu. Ist einer im Kreis, drückt man den passenden Knopf
  // (Tasten A/B oder die großen Knöpfe). Richtig: Kissen-Treffer. Falsch oder verpasst: ein Herz weg. Etwas zu früh getippt: zählt, sobald der Buchstabe im Kreis ist. Ins Leere getippt: kurze Sperre.
  // Ziel: Anjas Balken leeren (DUELL_TREFFER), zweites Ziel: dabei kein Herz verlieren. Bei 3 Fehlern oder nach 30 Sekunden ist Schluss ohne Prämie.
  const DUELL_ZEIT = 30, DUELL_TREFFER = 18, DUELL_SPERRE = .35, DUELL_FRUEH = .2, SPRUNG_ZEIT = .5, DUELL_NAH = 1.15, ZIEL = .22, TOLERANZ = .075;
  const DU = { an: false, zeit: 0, intro: 0, fehler: 0, leben: 1, buchstaben: [], naechster: 0, ende: 0, sieg: false, ausblenden: 0, schlag: 0, gegen: 0, rueckF: 0, rueckM: 0, treffer: 0, sperre: 0, zweites: 0 };
  let buehne, gegner, kissenF, kissenM, duellUI;
  function duellAufbauen() {
    buehne = W.duellBuehne(); buehne.visible = false; szene.add(buehne);
    gegner = W.anjaBauen(); gegner.wer = "Anja"; buehne.add(gegner.gruppe);
    kissenF = W.kissen("#bfe3ff"); kissenM = W.kissen("#ffc1d9");
    gegner.arme[1].unten.add(kissenM); kissenM.position.set(0, -.3, -.14); kissenM.rotation.x = Math.PI / 2;
    duellUI = document.createElement("div"); duellUI.className = "duell"; duellUI.hidden = true;
    duellUI.innerHTML = `<div class="du-kopf"><div class="du-balken links"><i></i><span class="du-name"></span></div><div class="du-zeit">30</div>
      <div class="du-balken rechts"><i></i><span class="du-gegner"></span></div></div><div class="du-herzen"></div>
      <div class="du-bahn"><div class="du-ziel"></div></div>
      <div class="du-knoepfe"><button type="button" data-b="A">A<small>Taste A</small></button><button type="button" data-b="B">B<small>Taste B</small></button></div>`;
    blende.after(duellUI);
    duellUI.querySelectorAll(".du-knoepfe button").forEach(k => k.addEventListener("pointerdown", (e) => { e.preventDefault(); duellTaste(k.dataset.b); }));
    // Direkt auf den Kreis oder den Buchstaben tippen zählt auch
    duellBahn().addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const z = duellUI.querySelector(".du-ziel").getBoundingClientRect();
      const amKreis = Math.abs(e.clientX - (z.left + z.width / 2)) <= z.width / 2 + 24;
      const best = duellImKreis();
      if (best && (amKreis || e.target === best.el)) duellTaste(best.b);
      else if (amKreis || e.target.classList.contains("du-buchstabe")) duellTaste(null);

    });
  }
  const duellBahn = () => duellUI.querySelector(".du-bahn");
  // Treffer zählt, solange der Buchstabe sichtbar im Kreis liegt. Nie enger als vorher, auf breiten Bildschirmen bleibt es also gleich.
  function duellToleranz() {
    const breite = duellBahn().clientWidth, kreis = duellUI.querySelector(".du-ziel").offsetWidth;
    DU.tol = breite ? Math.max(TOLERANZ, (kreis / 2 + kreis * .2) / breite) : TOLERANZ;
  }
  function duellImKreis() {
    let best = null;
    for (const l of DU.buchstaben) if (!l.weg && Math.abs(l.x - ZIEL) <= DU.tol && (!best || Math.abs(l.x - ZIEL) < Math.abs(best.x - ZIEL))) best = l;
    return best;
  }
  function duellAnzeige() {
    duellUI.querySelector(".du-zeit").textContent = Math.max(0, Math.ceil(DUELL_ZEIT - DU.zeit));
    duellUI.querySelector(".du-herzen").textContent = "❤️".repeat(3 - DU.fehler) + "🤍".repeat(DU.fehler) + (DU.fehler ? "" : ` = +${ZIEL_LOHN[2][1]} ★`);   // zweites Ziel: alle Herzen behalten
    duellUI.querySelector(".du-gegner").textContent = `${JAGD()} · noch ${DUELL_TREFFER - DU.treffer}`;
    duellUI.querySelector(".rechts i").style.transform = `scaleX(${Math.max(0, DU.leben)})`;
    duellUI.querySelector(".links i").style.transform = `scaleX(${(3 - DU.fehler) / 3})`;
  }
  function duellStart() {
    DU.an = true; DU.vor = null; FL.art = "duell";
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of [boden, ferneGruppe, W.luft]) o.visible = false;
    schattenF.visible = schattenA.visible = false; anja.gruppe.visible = false; sternchen.forEach(st => { st.visible = false; });
    buehne.visible = true;
    // Figuren gegenüber auf der Matte; die Figur hält ihr Kissen im Maul
    buehne.add(spieler.gruppe); spieler.gruppe.position.set(-1.8, .12, 0); spieler.gruppe.rotation.set(0, -Math.PI / 2, 0); spieler.gruppe.scale.setScalar(1);
    spieler.koerper.rotation.set(0, 0, 0); blase.visible = false;
    const ks = spieler.kopfSkala || 1;
    if (zweiBeine(spieler)) { spieler.arme[1].unten.add(kissenF); kissenF.position.set(0, spieler.handY ?? -.3, -.14); kissenF.rotation.set(Math.PI / 2, 0, 0); kissenF.scale.setScalar(1); }   // Anja hält es in der Hand
    else { spieler.kopf.add(kissenF); kissenF.position.set(0, -.1 * ks, -.3 * ks); kissenF.rotation.set(Math.PI / 2, 0, 0); kissenF.scale.setScalar(.8 * ks); }
    if (gegner.wer !== JAGD()) {                         // Gegnerin ist die Verfolgerin: Anja, bzw. Marlena, wenn man selbst Anja spielt
      buehne.remove(gegner.gruppe); gegner = JAGD() === "Marlena" ? W.marlenaBauen() : W.anjaBauen(); gegner.wer = JAGD(); buehne.add(gegner.gruppe);
      gegner.arme[1].unten.add(kissenM);
    }
    gegner.gruppe.position.set(1.8, .12, 0); gegner.gruppe.rotation.set(0, Math.PI / 2, 0);
    DU.buchstaben.forEach(l => l.el.remove());
    Object.assign(DU, { zeit: 0, intro: 1.6, fehler: 0, leben: 1, buchstaben: [], naechster: 0, ende: 0, sieg: false, ausblenden: 0, schlag: 0, gegen: 0, rueckF: 0, rueckM: 0, treffer: 0, sperre: 0, zweites: 0 });
    duellUI.querySelector(".du-name").textContent = NAME(); duellUI.hidden = false; duellToleranz(); duellAnzeige();
    szene.fog.near = 40; szene.fog.far = 140; szene.fog.color.set("#f3e6cf"); himmelKugel.material.color.set("#ffffff");
    stimmungSetzen(); kamPos = null; wackeln = 0;
    T.welt(); T.musik(1);
    meldung("Kissenschlacht!", handy ? "Tipp auf den Buchstaben, wenn er im Kreis ist" : "Drück A oder B, wenn der Buchstabe im Kreis ist");
  }
  function duellAus() {
    if (!buehne) return;
    if (DU.an || buehne.visible) {
      W.sonder.aus();
      szene.add(spieler.gruppe); spieler.gruppe.position.set(0, 0, 0); spieler.gruppe.rotation.set(0, 0, 0); spieler.koerper.rotation.set(0, 0, 0);
      spieler.beine.forEach(b => { b.oben.rotation.set(0, 0, 0); b.unten.rotation.set(0, 0, 0); });
      for (const o of [boden, ferneGruppe]) o.visible = true;
      W.luft.visible = qualitaet < 3; for (const ab of abschnitte) ab.gruppe.visible = true;
      szene.fog.near = 45; szene.fog.far = 120;
    }
    if (kissenF.parent) kissenF.parent.remove(kissenF);
    DU.buchstaben.forEach(l => l.el.remove()); DU.buchstaben = [];
    DU.an = false; buehne.visible = false; duellUI.hidden = true;
  }
  function duellBlitz(klasse) { duellUI.classList.remove("fehler", "richtig"); void duellUI.offsetWidth; duellUI.classList.add(klasse); setTimeout(() => duellUI.classList.remove(klasse), 250); }
  function buchstabeWeg(l, klasse) { l.weg = true; l.el.classList.add(klasse); setTimeout(() => l.el.remove(), 320); }
  function duellFehler(text) {
    DU.fehler++; DU.gegen = SPRUNG_ZEIT; wackeln = .3; T.stolpern(); komboWeg(); duellBlitz("fehler");
    if (navigator.vibrate) navigator.vibrate(60);
    duellAnzeige();
    if (DU.fehler >= 3) {
      DU.buchstaben.forEach(l => buchstabeWeg(l, "daneben")); DU.buchstaben = [];
      DU.ende = 1.6; DU.sieg = false; T.knall();          // verloren: keine Prämie, aber die Runde geht auf der Strecke weiter
      meldung(`${JAGD()} hat die Kissenschlacht gewonnen!`, "Keine Prämie · weiter geht's");
    } else meldung(text, `Noch ${3 - DU.fehler} ${3 - DU.fehler === 1 ? "Herz" : "Herzen"}`);
  }
  function duellSieg() {
    const heil = !DU.fehler;
    DU.ende = heil ? 3 : 1.9; DU.zweites = heil ? 1.3 : 0; DU.sieg = true; zielFeiern(1, "K.O.! Gewonnen!");
    DU.buchstaben.forEach(l => buchstabeWeg(l, "weg")); DU.buchstaben = [];
    duellFunken();
  }
  function duellFunken() {
    const wo = gegner.gruppe.getWorldPosition(new THREE.Vector3()); wo.y += 1.6;
    for (const farbe of ["#ffd54a", "#3baa35", "#ff7aa2", "#6ec6ff"]) funkeln(wo, farbe, 10);
  }
  function duellZeitUm() {
    DU.ende = 1.6; DU.sieg = false; T.stolpern();
    DU.buchstaben.forEach(l => buchstabeWeg(l, "weg")); DU.buchstaben = [];
    meldung("Zeit um!", `${JAGD()} steht noch · weiter geht's`);
  }
  function duellTaste(b) {
    if (!DU.an || zustand !== "laeuft" || DU.ende || DU.ausblenden || DU.intro > 0 || DU.sperre > 0) return;
    if (DU.vor) return;
    const best = duellImKreis(), v = duellTempo();
    if (!best && b) {                                   // knapp zu früh: merken, bis der Buchstabe im Kreis ist
      const l = DU.buchstaben.find(l => !l.weg && l.x > ZIEL && (l.x - ZIEL - DU.tol) / v < DUELL_FRUEH);
      if (l) { DU.vor = { b, l }; return; }
    }
    if (!best) { DU.sperre = DUELL_SPERRE; duellUI.classList.add("gesperrt"); T.ducken(); meldung("Daneben!", "Warte, bis der Buchstabe im Kreis ist"); return; }   // kostet kein Herz, aber Zeit
    if (best.b !== b) { buchstabeWeg(best, "daneben"); duellFehler("Falscher Buchstabe!"); return; }
    buchstabeWeg(best, "weg"); duellBlitz("richtig");
    DU.schlag = SPRUNG_ZEIT; DU.treffer++; DU.leben = 1 - DU.treffer / DUELL_TREFFER; punkte += 30; T.spur(); GE.freude = .35;
    duellAnzeige();
    if (DU.treffer >= DUELL_TREFFER) duellSieg();
  }
  const duellTempo = () => .55 + DU.zeit * .01;         // Bahnbreiten je Sekunde
  function duellSchritt(dt) {
    R.zeit += dt;
    if (FL.abflug) { FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8); if (FL.abflug > 1.7) FL.abflug = 0; }
    const holt = DU.schlag > SPRUNG_ZEIT * .55, holtM = DU.gegen > SPRUNG_ZEIT * .55;
    for (const k of ["schlag", "gegen", "rueckF", "rueckM", "sperre"]) DU[k] = Math.max(0, DU[k] - dt);
    if (holt && DU.schlag <= SPRUNG_ZEIT * .55) {       // das Kissen kommt an
      DU.rueckM = .35; T.schubs(); funkeln(gegner.zopf.parent.getWorldPosition(new THREE.Vector3()), "#ffffff", 10);   // Kopf (Zopf hängt am Kopf)
    }
    if (holtM && DU.gegen <= SPRUNG_ZEIT * .55) DU.rueckF = .35;
    if (!DU.sperre) duellUI.classList.remove("gesperrt");
    if (DU.zweites) { DU.zweites -= dt; if (DU.zweites <= 0) { DU.zweites = 0; zielFeiern(2, "Kein Herz verloren!"); duellFunken(); } }
    if (DU.ausblenden) {                                // nach dem Sieg: weiß überblenden und zurück in die Laufwelt
      DU.ausblenden += dt; blende.style.opacity = Math.min(1, DU.ausblenden / .9);
      if (DU.ausblenden >= .9) { DU.ausblenden = 0; flugLanden(); }
      return;
    }
    if (DU.ende) { DU.ende -= dt; if (DU.ende <= 0) { DU.ende = 0; DU.ausblenden = .001; T.abflug(); } return; }
    if (DU.intro > 0) { DU.intro -= dt; return; }
    DU.zeit += dt;
    if (DU.zeit >= DUELL_ZEIT) { duellZeitUm(); return; }
    // neue Buchstaben, mit der Zeit öfter und schneller
    DU.naechster -= dt;
    if (DU.naechster <= 0) {
      DU.naechster = Math.max(.62, 1.2 - DU.zeit * .018) * zufall(.88, 1.12);   // ungleichmäßig, sonst trifft stures Tippen im Takt
      duellToleranz();
      const b = Math.random() < .5 ? "A" : "B", el = document.createElement("div");
      el.className = "du-buchstabe " + b.toLowerCase(); el.textContent = b; duellBahn().append(el);
      DU.buchstaben.push({ b, x: 1.08, el, weg: false });
    }
    const v = duellTempo();
    for (const l of DU.buchstaben) {
      if (l.weg) continue;
      l.x -= v * dt; l.el.style.left = (l.x * 100).toFixed(2) + "%";
      if (l.x < ZIEL - DU.tol) { buchstabeWeg(l, "daneben"); duellFehler("Verpasst!"); if (zustand !== "laeuft") return; }
    }
    if (DU.vor && DU.vor.l.x <= ZIEL + DU.tol) { const { b } = DU.vor; DU.vor = null; duellTaste(b); if (DU.ende) return; }
    duellUI.classList.toggle("bereit", !!duellImKreis());
    DU.buchstaben = DU.buchstaben.filter(l => !l.weg);
    duellAnzeige();
    hudZeigen();
  }
  function duellBild(dt) {
    const t = performance.now() / 1000, g = spieler.gruppe;
    // Fröbelinchen (bzw. die gewählte Figur): steht, wippt, haut beim Treffer mit dem Kissen im Vorderbein zu
    const pS = DU.schlag > 0 ? Math.sin((1 - DU.schlag / SPRUNG_ZEIT) * Math.PI) : 0;
    if (zweiBeine(spieler)) {                           // Anja und Fröbelinchen: federn wie die Gegnerin und haut mit dem Kissen in der Hand zu
      spieler.beine.forEach((b, i) => { b.oben.rotation.x = (i ? -.25 : .25) + Math.sin(t * 5.5) * .05; b.unten.rotation.x = -.35; });
      spieler.arme[1].oben.rotation.set(.7 + pS * 1.5, 0, 0); spieler.arme[1].unten.rotation.set(.5 - pS * .3, 0, 0);
      spieler.arme[0].oben.rotation.set(.3 + Math.sin(t * 3) * .1, 0, 0); spieler.arme[0].unten.rotation.set(.9, 0, 0);
    } else {
      spieler.beine.forEach((b, i) => { b.oben.rotation.x = Math.sin(t * 6 + i) * .06; b.unten.rotation.x = 0; });
      spieler.beine[1].oben.rotation.x = pS * .7;        // beim Zuhauen ein kleiner Satz nach vorn, das Kissen schwingt mit dem Kopf
    }
    spieler.koerper.position.y = Math.abs(Math.sin(t * 5)) * .04 + pS * .12;
    spieler.hals.rotation.x = Math.sin(t * 2) * .06 - pS * .6;
    const hoch = kamera.aspect < .8, abst = hoch ? 1.45 : 1.8;   // im Hochformat stehen beide etwas näher beisammen
    g.position.x = -abst + pS * (abst * 2 - DUELL_NAH) - (DU.rueckF > 0 ? Math.sin(DU.rueckF / .35 * Math.PI) * .35 : 0);
    // Anja: federt auf den Füßen, holt bei Fehlern mit dem Kissen aus, weicht bei Treffern zurück
    const pM = DU.gegen > 0 ? Math.sin((1 - DU.gegen / SPRUNG_ZEIT) * Math.PI) : 0;
    gegner.k.position.y = Math.abs(Math.sin(t * 5.5)) * .05 + pM * .12; gegner.k.rotation.x = -.05 - (DU.rueckM > 0 ? Math.sin(DU.rueckM / .35 * Math.PI) * .25 : 0);
    gegner.beine.forEach((b, i) => { b.oben.rotation.x = (i ? -.25 : .25) + Math.sin(t * 5.5) * .05; b.unten.rotation.x = -.35; });
    gegner.arme[1].oben.rotation.x = .7 + pM * 1.5; gegner.arme[1].unten.rotation.x = .5 - pM * .3;
    gegner.arme[0].oben.rotation.x = .3 + Math.sin(t * 3) * .1; gegner.arme[0].unten.rotation.x = .9;
    gegner.zopf.rotation.x = .12 + Math.sin(t * 5.5) * .08;
    gegner.gruppe.position.x = abst - pM * (abst * 2 - DUELL_NAH) + (DU.rueckM > 0 ? Math.sin(DU.rueckM / .35 * Math.PI) * .35 : 0);
    // Kamera seitlich: alles wie in einem 2D-Kampfspiel nebeneinander
    // im Hochformat so weit weg, dass rund 6 m Breite ins Bild passen (beide Figuren samt Ausholen)
    kamera.position.set(0, hoch ? 2 : 1.6, hoch ? Math.min(16, 3.1 / (Math.tan(25 * Math.PI / 180) * kamera.aspect)) : 8.6);
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .5; kamera.position.y += (Math.random() - .5) * wackeln * .3; }
    kamera.lookAt(0, hoch ? 1.5 : 1.25, 0);
    kamera.fov += ((hoch ? 50 : 40) - kamera.fov) * Math.min(1, dt * 6); kamera.updateProjectionMatrix();
    himmelKugel.position.copy(kamera.position); sonneZeigen();
    sonneDrehen(0, 1, true); schattenNachfuehren(0, 0);
    gesicht(dt, .3);
    W.animieren(t); lichtSchritt(dt); sonderLicht("halle");
    teilchenSchritt(dt);
    zeichnen();
  }

  // ---------- Einpacken: die Figur sitzt auf dem Stuhl und wird in Frischhaltefolie gewickelt ----------
  // Eingepackt wird immer Fröbelinchen, auch wenn man mit einer anderen Figur läuft: Die Figur wartet so lange unsichtbar.
  // Wischen (Pfeiltasten ← →, mit der Maus ziehen): jeder Richtungswechsel und jeder neu angesetzte Strich legt eine Lage um die Figur.
  // Ab und zu zappelt sie: erst ein kurzes Vorzeichen, dann reißt der erste Strich drei Stücke ab, jeder weitere eins. Wer sonst zu lange wartet, dem rutscht eine Lage ab.
  // Erstes Ziel: alle Lagen. Danach kommen in der restlichen Zeit bunte Bänder darum, zweites Ziel: alle Bänder, dann sitzt die Schleife.
  const FOLIE_ZEIT = 18, FOLIE_LAGEN = 24, FOLIE_BAENDER = 8, FOLIE_ABRUTSCH = 1.5;
  const ZAPPEL_PAUSE = [1.5, 2.2], ZAPPEL_VOR = .7, ZAPPEL_DAUER = 1.1, ZAPPEL_RISS = 3;
  const FO = { an: false, zeit: 0, intro: 0, lagen: [], profil: [], letzte: 0, summe: 0, ruhe: 0, ende: 0, ausblenden: 0, winkel: 0, winkelZiel: 0, zappeln: 0, sieg: false, stufe: 0, baender: [], wild: 0, bisWild: 2, oben: 2, unten: 1, hals: 0 };
  const FOLIE_ROT = ["#e8455f", "#ff8a8f"];
  let fBuehne, fStuhl, fRolle, fStreifen, folieUI, fGiraffe, fSchleife;
  const FOLIE_TIPP = () => handy ? "Wisch hin und her" : "Pfeiltasten im Wechsel oder Maus ziehen";
  function folieAufbauen() {
    fBuehne = W.duellBuehne(); fBuehne.visible = false; szene.add(fBuehne);
    fStuhl = W.stuhl(); fBuehne.add(fStuhl);
    fGiraffe = W.figurBauen("giraffe"); fGiraffe.gruppe.visible = false; fBuehne.add(fGiraffe.gruppe);
    fRolle = W.folienRolle(); fBuehne.add(fRolle);
    fStreifen = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), W.folieStoff); fBuehne.add(fStreifen);
    const { Bau, kugel, rbox, M } = W.sonder, sb = new Bau();
    for (const v of [-1, 1]) sb.add(kugel(1, 18, 12), FOLIE_ROT[0], { x: v * .2, y: .07, sx: .2, sy: .125, sz: .075, rz: v * .38, oben: FOLIE_ROT[1] }).add(rbox(.11, .36, .03, .014), FOLIE_ROT[0], { x: v * .1, y: -.18, z: -.01, rz: v * .38, oben: FOLIE_ROT[1] });
    fSchleife = sb.add(kugel(.085, 14, 10), FOLIE_ROT[1], { z: .05, oben: "#ffd0c8" }).netz(M.glanz); fSchleife.visible = false;
    folieUI = document.createElement("div"); folieUI.className = "folie"; folieUI.hidden = true;
    folieUI.innerHTML = `<div class="fo-kopf"><div class="fo-balken"><i></i><span></span></div><div class="fo-zeit">18</div></div><p class="fo-tipp" aria-hidden="true"><b>⇠</b><span>${FOLIE_TIPP()}</span><b>⇢</b></p>`;
    blende.after(folieUI);
  }
  function folieAnzeige() {
    const n = FO.lagen.length, k = FO.baender.length;
    folieUI.querySelector(".fo-zeit").textContent = Math.max(0, Math.ceil(FOLIE_ZEIT - FO.zeit));
    folieUI.querySelector(".fo-balken i").style.transform = `scaleX(${FO.stufe ? k / FOLIE_BAENDER : n / FOLIE_LAGEN})`;
    folieUI.querySelector(".fo-balken span").textContent = FO.stufe ? `Schleife: ${k} / ${FOLIE_BAENDER} Bänder` : `${n} / ${FOLIE_LAGEN} Lagen`;
  }
  // Sitzhaltung: lange Tiere richten sich auf, alle lassen die Beine nach vorn hängen
  function folieHinsetzen() {
    const g = FO.f.gruppe, ohneBeine = (fn) => FO.f.koerper.traverse(o => { if (!o.isMesh) return; let p = o; while (p) { if (FO.f.beine.some(b => b.oben === p)) return; p = p.parent; } fn(o); });
    fBuehne.add(g); g.position.set(0, 0, 0); g.rotation.set(0, Math.PI + .28, 0); g.scale.setScalar(1);
    FO.f.koerper.position.set(0, 0, 0); FO.f.koerper.rotation.set(0, 0, 0); FO.f.hals.rotation.set(0, 0, 0);
    g.updateMatrixWorld(true);
    // Punkte des Netzes, das auf den Gelenken sitzt (hängt an der Gruppe, nicht am Körper), ohne die Beine
    const netzPunkte = (fn, weite) => g.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const amBein = o.skeleton.bones.map(k => { for (let p = k; p; p = p.parent) if (FO.f.beine.some(b => b.oben === p)) return true; return false; });
      const { skinIndex: si, skinWeight: sw, position } = o.geometry.attributes, p = new THREE.Vector3();
      for (let i = 0; i < position.count; i += weite) {
        let b = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, b)) b = k;
        if (!amBein[si.getComponent(i, b)]) fn(o.getVertexPosition(i, p).applyMatrix4(o.matrixWorld));
      }
    });
    const box = new THREE.Box3(), h = new THREE.Box3();
    const messen = () => { box.makeEmpty(); ohneBeine(o => box.union(h.setFromObject(o))); netzPunkte(p => box.expandByPoint(p), 5); };
    messen();
    const groesse = box.getSize(new THREE.Vector3());
    const lang = Math.max(groesse.x, groesse.z) > groesse.y * .7 && !FO.f.mensch && FO.f.rueckenY >= -.1;
    FO.f.koerper.rotation.x = lang ? 1 : 0;
    FO.hals = lang ? -1 : 0; FO.f.hals.rotation.x = FO.hals;
    FO.f.beine.forEach(b => { const hinten = b.oben.position.z > 0.05; b.oben.rotation.set(lang ? (hinten ? .55 : -.95) : 1.35, 0, 0); b.unten.rotation.set(lang && !hinten ? 0 : -1.3, 0, 0); });
    g.updateMatrixWorld(true);
    messen();
    g.position.y = W.STUHL_SITZ - box.min.y + .02;
    const mitte = box.getCenter(new THREE.Vector3());
    g.position.x -= mitte.x; g.position.z -= mitte.z - .05;
    g.updateMatrixWorld(true);
    // Umriss von unten nach oben aus den echten Punkten der Figur: jede Lage liegt eng um das, was auf ihrer Höhe ist
    const v = new THREE.Vector3(), punkteListe = [];
    let unten = Infinity, oben = -Infinity;
    const huelleTeile = (fn) => lang ? FO.f.koerper.traverse(o => { if (!o.isMesh) return; let p = o; while (p) { if (FO.f.beine.some(b => b.oben === p && b.oben.position.z > .05)) return; p = p.parent; } fn(o); }) : ohneBeine(fn);
    huelleTeile(o => {
      const pos = o.geometry && o.geometry.attributes.position;
      if (!pos) return;
      const weite = Math.max(1, Math.floor(pos.count / 3000));
      for (let i = 0; i < pos.count; i += weite) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        punkteListe.push(v.x, v.y, v.z); unten = Math.min(unten, v.y); oben = Math.max(oben, v.y);
      }
    });
    netzPunkte(p => { punkteListe.push(p.x, p.y, p.z); unten = Math.min(unten, p.y); oben = Math.max(oben, p.y); }, 1);
    FO.unten = unten; FO.oben = oben + .04;
    const schritt = (FO.oben - FO.unten) / FOLIE_LAGEN;
    // Je Lage die Hülle aller Punkte auf ihrer Höhe (auch Arme, Schnauze und Mütze), als Radius je Richtung
    const RI = 48, scheiben = Array.from({ length: FOLIE_LAGEN }, () => []), halb = schritt * .9;
    for (let i = 0; i < punkteListe.length; i += 3) {
      const y = punkteListe[i + 1] - FO.unten, mitte0 = Math.min(FOLIE_LAGEN - 1, Math.floor(y / schritt));
      for (let k = Math.max(0, mitte0 - 1); k <= Math.min(FOLIE_LAGEN - 1, mitte0 + 1); k++) if (Math.abs(y - (k + .5) * schritt) <= halb) scheiben[k].push([punkteListe[i], punkteListe[i + 2]]);
    }
    const kreuz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const huelle2 = (l) => {   // konvexe Hülle (Andrew)
      l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const kette = (q) => { const r = []; for (const p of q) { while (r.length > 1 && kreuz(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; };
      return [...kette(l), ...kette([...l].reverse())];
    };
    FO.profil = [];
    scheiben.forEach((l, i) => {
      const y = FO.unten + (i + .5) * schritt, vorher = FO.profil[i - 1];
      const rand = l.length > 2 ? huelle2(l) : [];
      if (rand.length < 3) { FO.profil.push(vorher ? { ...vorher, y } : { y, h: schritt * 1.35, x: 0, z: 0, rx: .35, rz: .35, r: new Array(RI).fill(.35) }); return; }
      const xs = rand.map(p => p[0]), zs = rand.map(p => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, z = (Math.min(...zs) + Math.max(...zs)) / 2;
      const r = Array.from({ length: RI }, (_, k) => {   // Strahl aus der Mitte bis zum Rand der Hülle
        const w = k / RI * Math.PI * 2, c = Math.cos(w), s = Math.sin(w); let weit = 0;
        for (let j = 0; j < rand.length; j++) {
          const A = rand[j], B = rand[(j + 1) % rand.length], ex = B[0] - A[0], ez = B[1] - A[1], n = c * ez - s * ex; if (Math.abs(n) < 1e-9) continue;
          const ax = A[0] - x, az = A[1] - z, weg = (ax * ez - az * ex) / n, u = (ax * s - az * c) / n; if (weg > 0 && u >= -.001 && u <= 1.001) weit = Math.max(weit, weg);
        }
        return weit + .045;
      });
      const rund = r.map((v, k) => Math.max(v, (r[(k + RI - 2) % RI] + r[(k + RI - 1) % RI] + v + r[(k + 1) % RI] + r[(k + 2) % RI]) / 5));   // Ecken weich, nie nach innen
      FO.profil.push({ y, h: schritt * 1.35, x, z, rx: Math.max(rund[0], rund[RI / 2]), rz: Math.max(rund[RI / 4], rund[RI * 3 / 4]), r: rund });
    });
    // Die Lagen hängen an der Haltung beim Messen und wackeln mit der Figur mit
    if (!FO.huelle) { FO.huelle = new THREE.Group(); FO.huelle.matrixAutoUpdate = false; }
    fBuehne.add(FO.huelle); g.updateMatrix(); FO.zurueck = g.matrix.clone().invert(); FO.huelle.matrix.identity();
  }
  function folieStart() {
    FO.an = true; FL.art = "folie";
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of [boden, ferneGruppe, W.luft]) o.visible = false;
    schattenF.visible = schattenA.visible = false; anja.gruppe.visible = false; sternchen.forEach(st => { st.visible = false; });
    fBuehne.visible = true; blase.visible = false;
    FO.f = figur === "giraffe" ? spieler : fGiraffe;      // wer selbst Fröbelinchen spielt, behält die eigene Ausstattung
    spieler.gruppe.visible = FO.f === spieler; fGiraffe.gruppe.visible = FO.f === fGiraffe;
    fStuhl.position.set(0, .12, 0);
    Object.assign(FO, { zeit: 0, intro: 1.4, letzte: 0, summe: 0, ruhe: 0, ende: 0, ausblenden: 0, winkel: .6, winkelZiel: .6, zappeln: 0, sieg: false, stufe: 0, wild: 0, bisWild: zufall(...ZAPPEL_PAUSE) });
    folieLagenWeg(); folieHalt(false);
    folieHinsetzen();
    folieUI.hidden = false; folieUI.classList.remove("fertig"); folieAnzeige();
    szene.fog.near = 40; szene.fog.far = 140; szene.fog.color.set("#f3e6cf"); himmelKugel.material.color.set("#ffffff");
    stimmungSetzen(); kamPos = null; wackeln = 0;
    T.welt(); T.musik(1);
    meldung("Fröbelinchen muss eingepackt werden!", handy ? "Wisch schnell hin und her. Zappelt sie, halt still!" : "Schnell hin und her. Zappelt sie, halt still!");
  }
  function folieLageWeg(l) { l.mesh.removeFromParent(); l.mesh.children.forEach(k => k.geometry.dispose()); l.mesh.geometry.dispose(); }
  function folieLagenWeg() { [...FO.lagen, ...FO.baender].forEach(folieLageWeg); FO.lagen = []; FO.baender = []; fSchleife.removeFromParent(); fSchleife.visible = false; }
  function folieAus() {
    if (!fBuehne) return;
    if (FO.f && FO.f.schal && FO.f.schal.enden) FO.f.schal.enden(true);
    if (FO.an || fBuehne.visible) {
      W.sonder.aus();
      fGiraffe.gruppe.visible = false; spieler.gruppe.visible = true;
      szene.add(spieler.gruppe); spieler.gruppe.position.set(0, 0, 0); spieler.gruppe.rotation.set(0, 0, 0);
      spieler.koerper.position.set(0, 0, 0); spieler.koerper.rotation.set(0, 0, 0); spieler.hals.rotation.set(0, 0, 0);
      spieler.beine.forEach(b => { b.oben.rotation.set(0, 0, 0); b.unten.rotation.set(0, 0, 0); });
      for (const o of [boden, ferneGruppe]) o.visible = true;
      W.luft.visible = qualitaet < 3; for (const ab of abschnitte) ab.gruppe.visible = true;
      szene.fog.near = 45; szene.fog.far = 120;
    }
    folieLagenWeg();
    FO.an = false; fBuehne.visible = false; folieUI.hidden = true;
  }
  function folieLage() {
    const i = FO.lagen.length;
    if (i >= FOLIE_LAGEN) { folieBand(); return; }
    const p = FO.profil[i], m = new THREE.Mesh(W.sonder.folienLage(p.h, p.r), W.folieStoff);
    m.position.set(p.x, p.y, p.z); m.renderOrder = 5;
    FO.huelle.add(m);
    FO.lagen.push({ mesh: m, p, neu: 1 });
    punkte += 30; FO.ruhe = 0; FO.zappeln = .22; T.folie();
    if (FO.lagen.length >= FOLIE_LAGEN) { FO.stufe = 1; zielFeiern(1, "Frisch verpackt!"); folieFunken(); }
    folieAnzeige();
  }
  // Höhe des k-ten Bandes: gleichmäßig über die ganze Figur verteilt
  const bandLage = (k) => FO.profil[Math.round(1 + (k + .5) / FOLIE_BAENDER * (FOLIE_LAGEN - 3))];
  function folieBand() {
    const k = FO.baender.length, p = bandLage(k), i = FO.profil.indexOf(p);
    // außen um die eigene und die Nachbarlagen, sonst verschwindet das Band stellenweise im Papier
    const r = p.r.map((v, j) => Math.max(...[-1, 0, 1].map(d => { const q = FO.profil[i + d] || p, w = j / p.r.length * Math.PI * 2; return q.r[j] + (q.x - p.x) * Math.cos(w) + (q.z - p.z) * Math.sin(w); })) + .03);
    const m = new W.sonder.Bau().add(W.sonder.folienLage(.075, r), FOLIE_ROT[0], { oben: FOLIE_ROT[1], ao: 0 }).netz(W.sonder.M.glanz);
    m.castShadow = false; m.position.set(p.x, p.y, p.z); FO.huelle.add(m);
    FO.baender.push({ mesh: m, p, neu: 1 });
    punkte += 30; FO.ruhe = 0; FO.zappeln = .22; T.folie(); folieAnzeige();
    if (FO.baender.length < FOLIE_BAENDER) return;
    const v = bandLage(Math.round(FOLIE_BAENDER * .55)); FO.stufe = 2;
    fSchleife.position.set(v.x, v.y, v.z + v.r[Math.round(v.r.length / 4)] * 1.07 + .1); fSchleife.visible = true; FO.huelle.add(fSchleife); FO.schleife = 1;
    zielFeiern(2, "Mit Schleife!"); folieFunken(); folieFertig();
  }
  function folieFunken() { const wo = new THREE.Vector3(0, FO.oben, 0); for (const farbe of ["#ffd54a", "#3baa35", "#ff7aa2", "#6ec6ff"]) funkeln(wo, farbe, 7); }
  function folieFertig() {
    if (FO.ende) return;
    FO.sieg = FO.stufe > 0; FO.ende = 2.2; folieHalt(false); folieUI.classList.add("fertig");
    if (FO.stufe === 1) meldung("Gut eingepackt!", "Fröbelinchen hält sich jetzt ewig · weiter geht's");
    else if (!FO.stufe) { T.stolpern(); meldung("Fröbelinchen ist entwischt!", `${FO.lagen.length} von ${FOLIE_LAGEN} Lagen · weiter geht's`); }
    hudZeigen();                                        // die Prämie soll gleich oben stehen, nicht erst wieder auf der Strecke
  }
  // Das oberste Stück geht ab: ein Band, vor dem ersten Ziel eine Lage. Was geschafft ist, bleibt
  function folieStueckWeg() {
    const l = FO.stufe ? FO.baender : FO.lagen; if (!l.length) return false;
    folieLageWeg(l.pop()); punkte = Math.max(0, punkte - 30); return true;
  }
  function folieHalt(an) {
    folieUI.classList.toggle("halt", an); folieUI.querySelector(".fo-tipp span").textContent = an ? "Halt still, sie zappelt!" : FOLIE_TIPP();
  }
  const folieWild = () => FO.wild > 0 && FO.wild <= ZAPPEL_DAUER;
  function folieRiss() {                                // im Zappeln weitergewischt
    for (let i = FO.riss ? 1 : ZAPPEL_RISS; i > 0; i--) folieStueckWeg();
    FO.riss = true;
    FO.zappeln = .35; wackeln = .2; T.ducken(); if (navigator.vibrate) navigator.vibrate(40); folieAnzeige();
  }
  // Finger neu aufgesetzt: der nächste Strich zählt in jede Richtung
  function folieAnsetzen() { FO.letzte = 0; FO.summe = 0; }
  // Es zählt der zuletzt aufgesetzte Finger. Hebt er ab, macht der andere weiter (zwei Daumen im Wechsel)
  function folieFinger(t) { FO.finger = t.identifier; FO.fx = t.clientX; folieAnsetzen(); }
  function folieZug(finger) {
    const t = [...finger].find(f => f.identifier === FO.finger);
    if (!t) { folieFinger(finger[0]); return; }
    folieWisch(t.clientX - FO.fx); FO.fx = t.clientX;
  }
  // Ein Strich zählt, wenn er lang genug ist und die Richtung gewechselt hat oder neu angesetzt wurde
  function folieWisch(dx) {
    if (!FO.an || zustand !== "laeuft" || FO.ende || FO.ausblenden || FO.intro > 0 || !dx) return;
    const r = Math.sign(dx);
    if (Math.sign(FO.summe) !== r) FO.summe = 0;
    FO.summe += dx;
    if (r === FO.letzte || Math.abs(FO.summe) < Math.max(44, huelle.clientWidth * .12)) return;
    FO.letzte = r; FO.summe = 0;
    if (folieWild()) { folieRiss(); return; }
    FO.winkelZiel += Math.PI; folieLage();
  }
  function folieSchritt(dt) {
    R.zeit += dt;
    if (FL.abflug) { FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8); if (FL.abflug > 1.7) FL.abflug = 0; }
    if (FO.ausblenden) {
      FO.ausblenden += dt; blende.style.opacity = Math.min(1, FO.ausblenden / .9);
      if (FO.ausblenden >= .9) { FO.ausblenden = 0; flugLanden(); }
      return;
    }
    if (FO.ende) { FO.ende -= dt; if (FO.ende <= 0) { FO.ende = 0; FO.ausblenden = .001; T.abflug(); } return; }
    if (FO.intro > 0) { FO.intro -= dt; return; }
    FO.zeit += dt; FO.ruhe += dt;
    if (FO.zeit >= FOLIE_ZEIT) { folieFertig(); return; }
    if (FO.wild) {                                      // Vorzeichen und Zappeln, danach wieder Ruhe
      FO.wild = Math.max(0, FO.wild - dt); FO.ruhe = 0;
      if (!FO.wild) { FO.bisWild = zufall(...ZAPPEL_PAUSE); folieHalt(false); }
    } else if ((FO.bisWild -= dt) <= 0) { FO.wild = ZAPPEL_VOR + ZAPPEL_DAUER; FO.riss = false; folieHalt(true); T.kichern(); }
    if (FO.ruhe >= FOLIE_ABRUTSCH) {                    // zu lange gewartet: das oberste Stück rutscht ab
      FO.ruhe = 0; if (folieStueckWeg()) { FO.zappeln = .35; T.ducken(); }
    }
    folieAnzeige();
    hudZeigen();
  }
  function folieBild(dt) {
    const t = performance.now() / 1000, g = FO.f.gruppe;
    FO.zappeln = Math.max(0, FO.zappeln - dt);
    if (FO.f.schal && FO.f.schal.enden) FO.f.schal.enden(!FO.lagen.length);   // flatternde Schalenden ragten sonst durchs Papier
    // Sie zappelt, wenn eine neue Lage kommt, und freut sich oder staunt am Ende
    const wild = FO.wild && !FO.ende ? (folieWild() ? 1 : .35) : 0;
    const z = wild ? Math.sin(t * 26) * .075 * wild : FO.zappeln > 0 ? Math.sin(t * 34) * FO.zappeln * .22 : Math.sin(t * 1.6) * .012 + (FO.sieg && FO.ende ? Math.sin(t * 16) * .025 : 0);
    g.rotation.z = z;
    FO.f.hals.rotation.x = FO.hals + Math.sin(t * 1.7) * .05 * Math.max(0, 1 - FO.lagen.length / 6);   // sobald der Hals umwickelt ist, hält sie den Kopf still
    g.updateMatrix(); FO.huelle.matrix.multiplyMatrices(g.matrix, FO.zurueck); FO.huelle.matrixWorldNeedsUpdate = true;
    if (FO.f.schwanz) FO.f.schwanz.rotation.x = Math.sin(t * 4) * .15;
    // Neue Lagen legen sich von außen eng an die Figur
    if (FO.schleife && fSchleife.visible) { FO.schleife = Math.max(0, FO.schleife - dt * 3); fSchleife.scale.setScalar(1.15 * (1 + Math.sin(FO.schleife * Math.PI) * .6) * (1 - FO.schleife)); }
    for (const l of [...FO.lagen, ...FO.baender]) {
      l.neu = Math.max(0, l.neu - dt * 5.5);
      const k = 1 + l.neu * l.neu * .75;
      l.mesh.scale.set(k, 1, k);
    }
    // Die Rolle läuft auf Höhe der obersten Lage um die Figur, ein Folienstreifen führt zur Figur
    FO.winkel += (FO.winkelZiel - FO.winkel) * Math.min(1, dt * 14);
    const p = (FO.stufe ? bandLage(Math.min(FO.baender.length, FOLIE_BAENDER - 1)) : FO.profil[Math.min(FO.lagen.length, FOLIE_LAGEN - 1)]) || { x: 0, y: 1.5, z: 0, rx: .5, rz: .5, h: .2 };
    const rx = p.rx + .42, rz = p.rz + .42, c = Math.cos(FO.winkel), s = Math.sin(FO.winkel);
    fRolle.visible = fStreifen.visible = !(FO.ende && FO.sieg);
    fRolle.position.set(p.x + c * rx, p.y, p.z + s * rz);
    const kx = p.x + Math.cos(FO.winkel - .7) * p.rx, kz = p.z + Math.sin(FO.winkel - .7) * p.rz;
    const dx = fRolle.position.x - kx, dz = fRolle.position.z - kz, lang = Math.hypot(dx, dz);
    fStreifen.position.set((fRolle.position.x + kx) / 2, p.y, (fRolle.position.z + kz) / 2);
    fStreifen.rotation.set(0, -Math.atan2(dz, dx), 0); fStreifen.scale.set(lang, Math.max(.3, p.h * 1.6), 1);
    // Kamera von vorn, so weit weg, dass Stuhl und Figur ganz ins Bild passen
    const hoch = kamera.aspect < .8, hoehe = FO.oben + .5, mitteY = hoehe * .52;
    const fov = hoch ? 46 : 38, halb = Math.tan(fov * Math.PI / 360);
    const abstand = Math.max((hoehe * .58) / halb, 1.9 / (halb * kamera.aspect));
    kamera.position.set(Math.sin(t * .25) * .5, mitteY + .5, abstand);
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .5; }
    kamera.lookAt(0, mitteY, 0);
    kamera.fov += (fov - kamera.fov) * Math.min(1, dt * 6); kamera.updateProjectionMatrix();
    himmelKugel.position.copy(kamera.position); sonneZeigen();
    sonneDrehen(0, 1, true); schattenNachfuehren(0, 0);
    gesicht(dt, .3);
    W.animieren(t); lichtSchritt(dt); sonderLicht("halle");
    teilchenSchritt(dt);
    zeichnen();
  }

  // ---------- Sonderphase: Ankes Büro ----------
  // Anke hat Fröbelinchen in einem Schrankfach versteckt und holt sich kurz einen Kaffee. Man öffnet Türen per Tippen
  // (oder mit ← → wählen und ↑ bzw. Enter öffnen). Hinweise: Kichern von links oder rechts, ein wackelndes Fach und gegen Ende
  // eine Ohrenspitze im Türspalt. Kommt Anke zurück, bevor man sie gefunden hat, ist die Phase vorbei (die Runde läuft weiter).
  const BUERO_RUNDEN = [
    { schraenke: [["akten", 3], ["holz", 3]], zeit: 10, wackeln: [3, 6], stark: .7, ohr: .7 },
    { schraenke: [["weiss", 3], ["akten", 3], ["holz", 3]], zeit: 9, wackeln: [5, 8.5], stark: .6, ohr: .88 },
    { schraenke: [["holz", 3], ["akten", 3], ["weiss", 3]], zeit: 8, wackeln: [5.8, 8], stark: .5, ohr: .92 },
  ];
  // Ein Fehlgriff kostet Zeit an der Uhr und eine kurze Sperre. Erstes Ziel: zwei Verstecke gefunden, zweites: alle drei.
  const BUERO_STRAFE = 2, BUERO_SPERRE = .8;
  const BUERO_STIMMUNG = { farbe: "#fffaf0", saett: 1.12, kontrast: 1.17, glanz: .3, licht: 1.4, himmel: .8 };
  const BU = { an: false, runde: 0, zeit: 0, dauer: 20, intro: 0, ende: 0, ausblenden: 0, zwischen: 0, falsch: 0, wahl: 0, kichern: 0, wackeln: 0, schritt: 0,
    erwischt: false, tasten: false, tuer: 0, pop: 0, versteck: null, gefunden: null, breite: 2, kamX: 0, blitz: 0, sperre: 0, sieg: false };
  let BW = null, bBuehne = null, bRaum, bMoebel, bGiraffe, bOhr, bueroUI, anke = null, verstecke = [], bStrahl = null;
  function bueroAufbauen(bm) {
    BW = bm.bueroWelt(THREE, W);
    bBuehne = new THREE.Group(); bBuehne.visible = false; szene.add(bBuehne);
    bRaum = BW.raum(); bBuehne.add(bRaum.gruppe);
    if (W.weihnachten) { const kranz = W.adventskranz(); kranz.position.set(-3.0, .76, -.5); bRaum.gruppe.add(kranz); }   // Adventskranz auf Ankes Schreibtisch
    bMoebel = new THREE.Group(); bBuehne.add(bMoebel);
    bGiraffe = W.figurBauen("giraffe"); bGiraffe.gruppe.visible = false;
    bOhr = BW.ohr(); bOhr.visible = false;
    bueroUI = document.createElement("div"); bueroUI.className = "folie buero"; bueroUI.hidden = true;
    bueroUI.innerHTML = `<div class="fo-kopf"><div class="fo-balken"><i></i><span></span></div><div class="fo-zeit">10</div><b class="fo-minus" aria-hidden="true">−${BUERO_STRAFE} s</b></div><p class="fo-tipp" aria-hidden="true"><span>${handy ? "Tipp auf die Türen" : "Tür anklicken oder mit ← → wählen und ↑ öffnen"}</span></p>`;
    blende.after(bueroUI);
  }
  const versteckX = (v) => v.schrank.position.x, versteckY = (v) => v.y0 + v.hoehe / 2;
  function bueroRunde(nr) {
    for (const k of [...bMoebel.children]) { bMoebel.remove(k); W.entsorgen(k); }
    if (bGiraffe.gruppe.parent) bGiraffe.gruppe.parent.remove(bGiraffe.gruppe);
    if (bOhr.parent) bOhr.parent.remove(bOhr);
    const plan = BUERO_RUNDEN[nr], abst = .12;
    const teile = plan.schraenke.map(([art, f]) => BW.schrank(art, f));
    const breite = teile.reduce((n, t) => n + t.gruppe.userData.breite, 0) + abst * (teile.length - 1);
    let x = -breite / 2;
    verstecke = [];
    for (const t of teile) { const b = t.gruppe.userData.breite; t.gruppe.position.set(x + b / 2, 0, -.96); bMoebel.add(t.gruppe); verstecke.push(...t.verstecke); x += b + abst; }
    verstecke.sort((a, b) => versteckX(a) - versteckX(b) || versteckY(b) - versteckY(a));   // links nach rechts, oben nach unten (für die Tasten)
    const ziel = wahl(verstecke);
    for (const v of verstecke) { v.auf = 0; v.offen = 0; v.wackel = 0; if (v !== ziel) v.text = BW.fuellen(v); }
    // Fröbelinchen sitzt klein im Fach und schaut zur Tür
    const g = bGiraffe.gruppe, sk = Math.min(.27, ziel.hoehe * .82 / 2.05);
    g.visible = true; g.scale.setScalar(sk); g.position.set(0, 0, .04); g.rotation.set(0, Math.PI, 0); ziel.inhalt.add(g);
    BU.sk = sk;
    // Ohrenspitze im Türspalt an der freien Kante (erst später sichtbar)
    bOhr.position.set((ziel.links ? 1 : -1) * (ziel.breite / 2 - .03), ziel.y0 + ziel.hoehe * .82, ziel.tiefe / 2 + .035); bOhr.rotation.z = (ziel.links ? -1 : 1) * .5;
    bOhr.visible = false; ziel.schrank.add(bOhr);
    Object.assign(BU, { versteck: ziel, gefunden: null, falsch: 0, zeit: 0, dauer: plan.zeit, kichern: 1.1, wackeln: zufall(...plan.wackeln), sperre: 0, merk: null, schritt: 0, pop: 0, breite, wahl: 0, tuer: 0 });
    bueroMarkieren(); bueroAnzeige();
  }
  function bueroStart() {
    BU.an = true; FL.art = "buero";
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of [boden, ferneGruppe, W.luft]) o.visible = false;
    schattenF.visible = schattenA.visible = false; anja.gruppe.visible = false; sternchen.forEach(st => { st.visible = false; });
    spieler.gruppe.visible = false; blase.visible = false;
    bBuehne.visible = true;
    leuteBauen("buero");
    anke.gruppe.position.set(5.0, 0, -.35); anke.gruppe.rotation.set(0, Math.PI + .45, 0);   // steht im Raum vor der Tür und schaut zur Schrankwand
    Object.assign(BU, { runde: 0, intro: 3, ende: 0, ausblenden: 0, zwischen: 0, erwischt: false, tasten: false, kamX: 0, blitz: 0, sieg: false });
    bueroRunde(0); BU.tuer = 1;
    bueroUI.hidden = false; bueroUI.classList.remove("fertig", "eilig"); bueroAnzeige();
    szene.fog.near = 30; szene.fog.far = 90; szene.fog.color.set("#f2efe8"); himmelKugel.material.color.set("#ffffff"); sonne.color.set("#fff4e4");
    stimmungSetzen(); kamPos = null; wackeln = 0;
    T.welt(); T.musik(9);
    meldung("Anke hat Fröbelinchen versteckt!", "„Ich hol mir nur schnell einen Kaffee …“ Finde sie, bevor Anke zurück ist!");
  }
  function bueroAus() {
    if (!bBuehne) return;
    if (BU.an || bBuehne.visible) {
      W.sonder.aus();
      spieler.gruppe.visible = true;
      for (const o of [boden, ferneGruppe]) o.visible = true;
      W.luft.visible = qualitaet < 3; for (const ab of abschnitte) ab.gruppe.visible = true;
      szene.fog.near = 45; szene.fog.far = 120;
    }
    BU.an = false; bBuehne.visible = false; bueroUI.hidden = true;
  }
  function bueroAnzeige() {
    const rest = Math.max(0, BU.dauer - BU.zeit);
    bueroUI.querySelector(".fo-zeit").textContent = Math.ceil(rest);
    bueroUI.querySelector(".fo-balken i").style.transform = `scaleX(${rest / BU.dauer})`;
    bueroUI.querySelector(".fo-balken span").textContent = `Versteck ${BU.runde + 1} von 3` + (BU.falsch ? ` · ${BU.falsch}× daneben` : "");
    bueroUI.classList.toggle("eilig", rest < 3.5 && !BU.gefunden && !BU.erwischt);
  }
  function bueroMarkieren() {
    verstecke.forEach((v, i) => { v.mat.emissive.set(BU.tasten && i === BU.wahl && !v.auf ? "#ffc93d" : "#000000"); v.mat.emissiveIntensity = .4; });
  }
  function bueroTaste(art) {
    if (zustand !== "laeuft" || !verstecke.length || BU.intro > 0 || BU.ende || BU.zwischen) return;
    if (!BU.tasten) { BU.tasten = true; bueroMarkieren(); if (art === "links" || art === "rechts") return; }
    if (art === "links" || art === "rechts") {
      const d = art === "links" ? -1 : 1, n = verstecke.length;
      let i = BU.wahl;
      for (let k = 0; k < n; k++) { i = (i + d + n) % n; if (!verstecke[i].auf) break; }
      BU.wahl = i; bueroMarkieren(); T.spur();
    } else bueroOeffnen(verstecke[BU.wahl]);
  }
  function bueroTippen(e) {
    if (zustand !== "laeuft") return;
    if (!bStrahl) bStrahl = { r: new THREE.Raycaster(), v: new THREE.Vector2() };
    const rect = renderer.domElement.getBoundingClientRect();
    bStrahl.v.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    bStrahl.r.setFromCamera(bStrahl.v, kamera);
    const t = bStrahl.r.intersectObjects(verstecke.filter(v => !v.auf).map(v => v.tuer), true)[0];
    if (!t) return;
    let o = t.object; while (o && !o.userData.versteck) o = o.parent;
    if (o) bueroOeffnen(o.userData.versteck);
  }
  function bueroOeffnen(v) {
    if (!v || v.auf || BU.gefunden || BU.erwischt || BU.intro > 0 || BU.ende || BU.zwischen) return;
    if (BU.sperre) { BU.merk = v; return; }             // während der Sperre getippt: die Tür geht gleich danach auf
    BU.merk = null;
    v.auf = 1; T.tuer();
    if (v === BU.versteck) { bueroGefunden(); return; }
    BU.falsch++; BU.zeit += BUERO_STRAFE; BU.sperre = BUERO_SPERRE; T.stolpern(); if (navigator.vibrate) navigator.vibrate(40);
    bueroUI.classList.remove("strafe"); void bueroUI.offsetWidth; bueroUI.classList.add("strafe");
    const d = Math.hypot(versteckX(v) - versteckX(BU.versteck), versteckY(v) - versteckY(BU.versteck));
    meldung(v.text, d < 1 ? "Ganz heiß! 🔥" : d < 1.9 ? "Schon warm …" : "Kalt! ❄️");
    BU.wahl = verstecke.indexOf(v); bueroMarkieren(); bueroAnzeige();
  }
  function bueroGefunden() {
    const rest = Math.max(0, BU.dauer - BU.zeit), p = 100 + 10 * Math.ceil(rest);
    BU.gefunden = BU.versteck; BU.pop = .001; BU.zwischen = 2.2; bOhr.visible = false; bueroMarkieren();
    if (BU.runde) zielFeiern(BU.runde, BU.runde === 1 ? "Zwei Verstecke gefunden!" : "Alle drei gefunden!", ZIEL_LOHN[BU.runde][0] + p);
    else { punkte += p; T.booster(); GE.freude = .5; meldung(BU.falsch ? "Gefunden!" : "Gefunden, gleich beim ersten Mal!", `+${p} Punkte`); }
    const wo = new THREE.Vector3(versteckX(BU.versteck), versteckY(BU.versteck), -.6);
    for (const farbe of ["#ffd54a", "#3baa35", "#ff7aa2"]) funkeln(wo, farbe, 8);
    bueroAnzeige(); hudZeigen();
  }
  function bueroErwischt() {
    BU.erwischt = true; BU.ende = 3.2; BU.tuer = 1;
    BU.versteck.auf = 1;                                // zeigen, wo sie war
    anke.gruppe.visible = true; T.stolpern(); wackeln = .3;
    bueroUI.classList.add("fertig"); bueroAnzeige();
    meldung("Erwischt! Anke ist zurück", `Fröbelinchen war ${BU.versteck.y0 > 1 ? "oben" : "unten"} im Schrank · weiter geht's`);
  }
  function bueroSchritt(dt) {
    R.zeit += dt;
    if (FL.abflug) { FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8); if (FL.abflug > 1.7) FL.abflug = 0; }
    if (BU.blitz) { BU.blitz = Math.max(0, BU.blitz - dt); blende.style.opacity = Math.min(1, BU.blitz / .35); }
    if (BU.ausblenden) {
      BU.ausblenden += dt; blende.style.opacity = Math.min(1, BU.ausblenden / .9);
      if (BU.ausblenden >= .9) { BU.ausblenden = 0; flugLanden(); }
      return;
    }
    if (BU.ende) { BU.ende -= dt; if (BU.ende <= 0) { BU.ende = 0; BU.ausblenden = .001; T.abflug(); } return; }
    if (BU.intro > 0) {
      BU.intro -= dt;
      if (BU.intro <= 0) { BU.tuer = 0; T.tuer(); }
      return;
    }
    if (BU.zwischen) {
      BU.zwischen -= dt;
      if (BU.zwischen <= 0) {
        BU.zwischen = 0;
        if (BU.runde < BUERO_RUNDEN.length - 1) {
          BU.runde++; bueroRunde(BU.runde); BU.blitz = .35;
          meldung(`Versteck ${BU.runde + 1} von 3`, "Anke hat sie schon wieder versteckt!");
        } else {
          BU.sieg = true; BU.ende = .8; bueroUI.classList.add("fertig");
        }
      }
      return;
    }
    if (BU.gefunden) return;
    BU.zeit += dt; BU.sperre = Math.max(0, BU.sperre - dt);
    if (BU.merk && !BU.sperre) { bueroOeffnen(BU.merk); if (BU.gefunden) return; }
    const plan = BUERO_RUNDEN[BU.runde], rest = BU.dauer - BU.zeit, zx = versteckX(BU.versteck);
    // Hinweise: Kichern aus der Richtung des Verstecks, ab und zu wackelt die Tür, gegen Ende guckt ein Ohr heraus
    BU.kichern -= dt;
    if (BU.kichern <= 0) { BU.kichern = zufall(2.4, 3.4); T.kichern(zx / Math.max(1, BU.breite / 2)); }
    BU.wackeln -= dt;
    if (BU.wackeln <= 0) { BU.wackeln = zufall(2, 3); BU.versteck.wackel = plan.stark; }
    bOhr.visible = BU.zeit > BU.dauer * plan.ohr;
    // Ankes Schritte auf dem Flur werden lauter, kurz vorher geht die Tür einen Spalt auf
    if (rest < 4.5) { BU.schritt -= dt; if (BU.schritt <= 0) { BU.schritt = .3 + rest * .07; T.schritt(.35 + (1 - rest / 4.5) * 1.3); } }
    BU.tuer = rest < 1.4 ? .25 : 0;
    if (rest <= 0) { bueroErwischt(); return; }
    bueroAnzeige();
    hudZeigen();
  }
  function bueroBild(dt) {
    const t = performance.now() / 1000;
    for (const v of verstecke) {
      v.offen += (v.auf - v.offen) * Math.min(1, dt * 7);
      v.wackel = Math.max(0, v.wackel - dt);
      const w = v.offen * 1.95 + (v.wackel > 0 ? Math.abs(Math.sin(t * 24)) * .26 * v.wackel : 0);
      v.angel.rotation.y = v.links ? -w : w;
      v.inhalt.visible = BU.zeit < .2 || v.offen > .004 || v.wackel > 0;   // hinter geschlossenen Türen nichts zeichnen
    }
    // Fröbelinchen hüpft aus dem Fach und freut sich
    const g = bGiraffe.gruppe;
    if (BU.pop) {
      BU.pop = Math.min(1, BU.pop + dt * 1.6); const k = BU.pop, e = 1 - Math.pow(1 - k, 3);
      g.scale.setScalar(BU.sk + (.36 - BU.sk) * e); g.position.set(0, Math.sin(k * Math.PI) * .35, .04 + e * .75);
      bGiraffe.hals.rotation.x = Math.sin(t * 12) * .12;
    } else bGiraffe.hals.rotation.x = Math.sin(t * 1.8) * .06;
    // Raumtür und Anke
    const tz = BU.tuer;
    bRaum.tuerAngel.rotation.y += ((-tz * 1.45) - bRaum.tuerAngel.rotation.y) * Math.min(1, dt * 5);
    anke.gruppe.visible = BU.intro > 0 || BU.erwischt;
    if (anke.gruppe.visible && anke.arme) {
      const [l, r] = anke.arme, winkt = BU.intro > 0;
      l.oben.rotation.set(0, 0, winkt ? 2.5 + Math.sin(t * 8) * .25 : .45); l.unten.rotation.set(0, 0, winkt ? .3 : -1.7);   // winkt bzw. Hand in die Hüfte
      r.oben.rotation.set(0, 0, winkt ? -.07 : -.45); r.unten.rotation.set(0, 0, winkt ? 0 : 1.7);
      if (anke.kopf) anke.kopf.rotation.y = winkt ? Math.sin(t * 2) * .15 : -.25;
    }
    // Kamera: alle Schränke passen ins Bild; erwischt man sich, schwenkt sie zur Tür, durch die Anke kommt
    const hoch = kamera.aspect < .8, fov = hoch ? 58 : 42, halb = Math.tan(fov * Math.PI / 360);
    const zurTuer = BU.erwischt || BU.intro > 1;          // die letzte Sekunde des Vorspanns schwenkt schon zu den Schränken, sonst sind sie zu Beginn halb aus dem Bild
    const zielX = zurTuer ? 2.3 : 0, breite = (zurTuer ? 5.8 : BU.breite) + .5;
    BU.kamX += (zielX - BU.kamX) * Math.min(1, dt * 2.5);
    const abstand = Math.max(1.55 / halb, (breite / 2) / (halb * kamera.aspect));
    kamera.position.set(BU.kamX + Math.sin(t * .3) * .08, 1.25, -.96 + abstand);
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .4; }
    kamera.lookAt(BU.kamX, 1.12, -.96);
    kamera.fov += (fov - kamera.fov) * Math.min(1, dt * 6); kamera.updateProjectionMatrix();
    himmelKugel.position.copy(kamera.position); sonneZeigen();
    sonneDrehen(0, 1, true); schattenNachfuehren(0, 0);
    W.animieren(t); lichtSchritt(dt); sonderLicht("buero");
    teilchenSchritt(dt);
    zeichnen();
  }

  // ---------- Sonderlevel-Slot ----------
  // Ist die Punktzahl für das nächste Sonderlevel erreicht, hält das Spiel kurz an und eine Slot-Walze dreht sich.
  // Sie bleibt zufällig auf einem Sonderlevel stehen (keins der letzten sechs, auch über mehrere Runden hinweg).
  const SLOT_LEVEL = [["folie", "🎁", "Einpacken"], ["luft", "✈️", "Luftwelt"], ["pfeile", "🎯", "Pfeil-Duell"], ["wasser", "🚤", "Bootsfahrt"], ["duell", "🛏️", "Kissenschlacht"], ["buero", "🗄️", "Ankes Büro"], ["pulli", "🧶", "Pulli-Werkstatt"], ["turm", "🎂", "Tortenturm"], ["wolken", "☁️", "Wolkenhüpfen"], ["wind", "🪂", "Farbenwind"], ["knaeuel", "🧶", "Riesen-Wollknäuel"], ["enten", "🐥", "Entenparade"], ["burg", "🏰", "Burgen-Katapult"]];
  const SL = { an: false, schritte: [], k: 0, warte: 0, halten: 0, idx: 0, zuletzt: [] };
  let slotUI = null;
  function slotStart() {
    if (!slotUI) {
      slotUI = document.createElement("div"); slotUI.className = "slot"; slotUI.hidden = true;
      slotUI.innerHTML = `<div class="sl-karte"><p class="sl-titel">🎰 Sonderlevel!</p><div class="sl-fenster"><div class="sl-zeile sl-vor"></div><div class="sl-zeile sl-jetzt"></div><div class="sl-zeile sl-nach"></div></div></div>`;
      blende.after(slotUI);
    }
    const n = SLOT_LEVEL.length, wahlen = SLOT_LEVEL.map((l, i) => i).filter(i => !SL.zuletzt.includes(SLOT_LEVEL[i][0]) && (!ZL.spaet.includes(SLOT_LEVEL[i][0]) || ZL.alle[SLOT_LEVEL[i][0]]));
    const ziel = wahlen[Math.floor(Math.random() * wahlen.length)], N = 12 + Math.floor(Math.random() * n);
    // Schrittzeiten: erst schnell, dann immer langsamer; die Walze startet so, dass sie genau auf dem Ziel stehen bleibt
    SL.schritte = Array.from({ length: N }, (_, k) => .05 + .32 * Math.pow((k + 1) / N, 3));
    Object.assign(SL, { an: true, k: 0, warte: SL.schritte[0], halten: 0, idx: ((ziel - N) % n + n) % n, ziel });
    slotUI.hidden = false; slotUI.classList.remove("fertig"); slotZeigen();
    meldung(`${FL.ab.toLocaleString("de-DE")} Punkte!`, "Welches Sonderlevel kommt jetzt?");
  }
  function slotZeigen() {
    const n = SLOT_LEVEL.length, txt = (i) => { const l = SLOT_LEVEL[((i % n) + n) % n]; return `<span>${l[1]}</span> ${l[2]}`; };
    slotUI.querySelector(".sl-vor").innerHTML = txt(SL.idx - 1);
    slotUI.querySelector(".sl-jetzt").innerHTML = txt(SL.idx);
    slotUI.querySelector(".sl-nach").innerHTML = txt(SL.idx + 1);
    const f = slotUI.querySelector(".sl-fenster"); f.classList.remove("dreh"); void f.offsetWidth; f.classList.add("dreh");
  }
  function slotSchritt(dt) {
    if (SL.halten) {
      SL.halten -= dt;
      if (SL.halten <= 0) {
        SL.an = false; slotUI.hidden = true;
        const art = SLOT_LEVEL[SL.ziel][0]; FL.naechsteArt = art; SL.zuletzt = [...SL.zuletzt, art].slice(-6);
        FL.abflug = .001; T.abflug();
        meldung(SLOT_LEVEL[SL.ziel][1] + " " + SLOT_LEVEL[SL.ziel][2] + "!", art === "folie" ? "Rolle bereit: Fröbelinchen wird eingepackt!" : art === "buero" ? "Wo ist Fröbelinchen? Anke weiß es …" : art === "pfeile" ? "Anja schnappt sich den Pfeil-Blaster …" : ZL.alle[art] ? ZL.alle[art].ansage : art === "pulli" ? "Aylin zieht den weißen Pulli an …" : art === "duell" ? `${JAGD()} fordert ${NAME()} zur Kissenschlacht heraus!` : art === "wasser" ? `${NAME()} springt ins Boot …` : `${NAME()} steigt ins Flugzeug …`);
      }
      return;
    }
    SL.warte -= dt;
    while (SL.warte <= 0 && SL.k < SL.schritte.length) {
      SL.idx++; SL.k++; T.spur(); slotZeigen();
      if (SL.k === 3 || SL.k === 6) leuteBauen(SLOT_LEVEL[SL.ziel][0], true);   // die Strecke steht hier still, ein kurzer Aufenthalt fällt nicht auf
      if (SL.k >= SL.schritte.length) { SL.halten = 1.1; slotUI.classList.add("fertig"); T.booster(); break; }
      SL.warte += SL.schritte[SL.k];
    }
  }

  // ---------- Sonderphase: Pfeil-Duell ----------
  // Man spielt Anja: Sie steht mit einem Spielzeug-Blaster im Kita-Garten. Aylin versteckt sich hinter Kartons, guckt hervor
  // und rennt hin und her. Zielen mit Maus/Finger (oder ← →), schießen per Klick/Tippen (oder ↑, Leertaste, Enter).
  // Kopftreffer geben viele Punkte, der Pfeil bleibt mit der Saugspitze auf dem Kopf kleben. Nach 30 Sekunden geht die Runde weiter.
  // Zwei Ziele (PF_ZIELE), der Bonus kommt in dem Moment, in dem der Treffer sitzt.
  const PF_ZIELE = [6, 10], PF_KOPF = handy ? .36 : .29;   // Trefferkreis um den Kopf (m), am Handy größer: der Finger verdeckt das Ziel
  const PFEIL_STIMMUNG = { farbe: "#fff8ea", saett: 1.1, kontrast: 1.13, glanz: .4, licht: 2, himmel: .8 };
  const PF = { an: false, zeit: 0, dauer: 30, intro: 0, ende: 0, ausblenden: 0, kopf: 0, koerper: 0, schuesse: 0, magazin: 6, laden: 0, pause: 0,
    zielX: 0, zielY: 1.7, tasten: false, ax: 0, tief: .9, zielTief: .9, plan: "versteckt", planZeit: 1.2, nach: 0, deckung: 1, lauf: 0, au: 0, spruch: 0, stufe: 0, feier: 0 };
  const PF_SPRUECHE = ["Daneben!", "Hihi, verfehlt!", "Zu langsam, Anja!", "Hier bin ich!", "Nicht getroffen!"];
  const PF_TREFFER = ["Au! Mitten auf die Stirn!", "Kopftreffer!", "Plopp! Der klebt!", "Volltreffer!", "Genau ins Haar!"];
  let pfeilV, pfeilZ, pfKopf;   // Hilfsvektoren, angelegt in pfeileAufbauen (THREE ist vorher noch nicht geladen)
  let PW = null, pBuehne = null, pGarten = null, pAnja = null, pAylin = null, pBlaster = null, pfeileUI = null, pKreuz = null, pStrahl = null, pPfeile = [];
  function pfeileAufbauen(pm) {
    PW = pm.pfeilWelt(THREE, W, handy); pfeilV = new THREE.Vector3(); pfeilZ = new THREE.Vector3(); pfKopf = new THREE.Vector3();
    pBuehne = new THREE.Group(); pBuehne.visible = false; szene.add(pBuehne);
    pGarten = PW.buehne(); pBuehne.add(pGarten.gruppe);
    pBlaster = PW.blaster();
    pfeileUI = document.createElement("div"); pfeileUI.className = "folie pfeile"; pfeileUI.hidden = true;
    pfeileUI.innerHTML = `<div class="fo-kopf"><div class="fo-balken"><i></i><span></span></div><div class="fo-zeit">30</div></div><p class="fo-tipp" aria-hidden="true"><span>${handy ? "Tipp auf Aylin, um zu schießen" : "Zielen mit der Maus, Klick schießt (oder ← → und ↑)"}</span></p>`;
    blende.after(pfeileUI);
    pKreuz = document.createElement("div"); pKreuz.hidden = true; pKreuz.setAttribute("aria-hidden", "true");
    Object.assign(pKreuz.style, { position: "absolute", left: "0", top: "0", width: "38px", height: "38px", marginLeft: "-19px", marginTop: "-19px", borderRadius: "50%",
      border: "3px solid #ff7a1a", boxShadow: "0 0 0 2px rgba(255,255,255,.85), inset 0 0 0 2px rgba(255,255,255,.6)", pointerEvents: "none", zIndex: "6",
      background: "radial-gradient(circle, #ff7a1a 0 3px, transparent 4px)" });
    blende.after(pKreuz);
  }
  function pfeileStart() {
    PF.an = true; FL.art = "pfeile";
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of [boden, ferneGruppe, W.luft]) o.visible = false;
    schattenF.visible = schattenA.visible = false; anja.gruppe.visible = false; sternchen.forEach(st => { st.visible = false; });
    spieler.gruppe.visible = false; blase.visible = false;
    pBuehne.visible = true;
    leuteBauen("pfeile");
    pAnja.gruppe.position.set(-1.25, 0, .3); pAnja.gruppe.rotation.set(0, 0, 0);
    pAnja.gruppe.traverse(o => { if (o.isMesh) o.castShadow = kamera.aspect >= .8; });   // hochkant steht Anja neben dem Bild, ihr Schatten auch
    for (const p of pPfeile) { if (p.mesh.parent) p.mesh.parent.remove(p.mesh); }
    pPfeile = [];
    Object.assign(PF, { zeit: 0, intro: 2.2, ende: 0, ausblenden: 0, kopf: 0, koerper: 0, schuesse: 0, magazin: 6, laden: 0, pause: 0,
      zielX: 0, zielY: 1.7, ax: 0, tief: .1, zielTief: .1, plan: "zeigen", planZeit: 1.2, nach: 0, deckung: 1, lauf: 0, au: 0, spruch: 0, stufe: 0, feier: 0 });
    pAylin.gruppe.position.set(pGarten.deckungen[1].x, 0, pGarten.AZ); pAylin.gruppe.rotation.set(0, Math.PI, 0);
    pfeileUI.hidden = false; pfeileUI.classList.remove("fertig", "eilig"); pKreuz.hidden = false; pfeileAnzeige();
    szene.fog.near = 30; szene.fog.far = 90; szene.fog.color.set("#f3ead8"); himmelKugel.material.color.set("#fff8ec"); sonne.color.set("#ffe2b8");
    stimmungSetzen(); kamPos = null; wackeln = 0;
    T.welt(); T.musik(6);
    meldung("Pfeil-Duell!", `Triff Aylin ${PF_ZIELE[0]}× am Kopf!`);
  }
  function pfeileAus() {
    if (!pBuehne) return;
    if (PF.an || pBuehne.visible) {
      W.sonder.aus();
      spieler.gruppe.visible = true;
      for (const o of [boden, ferneGruppe]) o.visible = true;
      W.luft.visible = qualitaet < 3; for (const ab of abschnitte) ab.gruppe.visible = true;
      szene.fog.near = 45; szene.fog.far = 120;
      for (const p of pPfeile) { if (p.mesh.parent) p.mesh.parent.remove(p.mesh); }
      pPfeile = [];
    }
    PF.an = false; pBuehne.visible = false; pfeileUI.hidden = true; pKreuz.hidden = true;
  }
  function pfeileAnzeige() {
    const rest = Math.max(0, PF.dauer - PF.zeit);
    pfeileUI.querySelector(".fo-zeit").textContent = Math.ceil(rest);
    pfeileUI.querySelector(".fo-balken i").style.transform = `scaleX(${Math.min(1, PF.kopf / PF_ZIELE[Math.min(PF.stufe, 1)])})`;
    const pf = PF.ende ? "" : PF.laden ? " · lädt nach …" : " · " + "●".repeat(PF.magazin) + "○".repeat(6 - PF.magazin);
    pfeileUI.querySelector(".fo-balken span").textContent = `🎯 ${PF.stufe < 2 ? PF.kopf + " von " + PF_ZIELE[PF.stufe] : PF.kopf + " Kopftreffer"}${pf}`;
    pfeileUI.querySelector(".fo-tipp").style.opacity = PF.kopf ? 0 : "";   // nach dem ersten Kopftreffer ist klar, wie es geht
    pfeileUI.classList.toggle("eilig", rest < 6 && !PF.ende);
  }
  // Zielpunkt aus einer Bildschirmstelle: Strahl durch die Ebene, auf der Aylin läuft
  function pfeilZielAus(clientX, clientY) {
    if (!pStrahl) pStrahl = { r: new THREE.Raycaster(), v: new THREE.Vector2(), ebene: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), p: new THREE.Vector3() };
    const rect = renderer.domElement.getBoundingClientRect();
    pStrahl.v.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    pStrahl.r.setFromCamera(pStrahl.v, kamera);
    pStrahl.ebene.constant = -pGarten.AZ;
    if (!pStrahl.r.ray.intersectPlane(pStrahl.ebene, pStrahl.p)) return false;
    PF.zielX = Math.max(-6, Math.min(6, pStrahl.p.x)); PF.zielY = Math.max(.2, Math.min(3.2, pStrahl.p.y));
    return true;
  }
  function pfeileZeiger(e) {
    if (!PF.an || zustand !== "laeuft" || e.pointerType !== "mouse") return;
    PF.tasten = false; pfeilZielAus(e.clientX, e.clientY);
  }
  function pfeileTippen(e) {
    if (zustand !== "laeuft") return;
    if (PF.ende) { if (PF.ende < 1.8) PF.ende = .001; return; }   // Ergebnis gelesen: Tippen geht weiter
    PF.tasten = false; if (PF.intro < 1.2) PF.intro = 0;          // wer schon weiß, wie es geht, schießt sofort
    if (pfeilZielAus(e.clientX, e.clientY)) pfeilSchiessen();
  }
  function pfeileTaste(art) {
    if (zustand !== "laeuft" || PF.intro > 0 || PF.ende) return;
    if (art === "links" || art === "rechts") {
      if (!PF.tasten) { PF.tasten = true; PF.zielX = PF.ax; }
      PF.zielX = Math.max(-6, Math.min(6, PF.zielX + (art === "links" ? -.7 : .7))); T.spur();
    } else if (art === "hoch") pfeilSchiessen();
  }
  function pfeilSchiessen() {
    if (PF.intro > 0 || PF.ende || PF.ausblenden || PF.laden || PF.pause > 0 || PF.magazin <= 0 || PF.zeit >= PF.dauer) return;
    PF.magazin--; PF.schuesse++; PF.pause = .35;
    const m = PW.pfeil(); pBuehne.add(m);
    pBlaster.muendung.getWorldPosition(pfeilV); m.position.copy(pfeilV);
    // Flugbahn: trifft den Zielpunkt genau, die leichte Schwerkraft wird beim Abschuss ausgeglichen
    pfeilZ.set(PF.zielX, PF.zielY, pGarten.AZ);
    const weg = pfeilZ.clone().sub(pfeilV), dauer = weg.length() / 21;
    const v = weg.divideScalar(dauer); v.y += .5 * 5 * dauer;
    const sp = PW.spur(); sp.scale.setScalar(.6); m.add(sp);
    pPfeile.push({ mesh: m, v, fliegt: true, alt: 0, liegt: 0, spur: sp });
    funkeln(pfeilV, "#ffd23f", handy ? 3 : 5);
    if (PF.magazin <= 0) PF.laden = 1.3;   // steht im Balken
    T.ducken(); wackeln = Math.max(wackeln, .06); pfeileAnzeige();
  }
  // Aylin: versteckt, guckt hervor, rennt zur nächsten Deckung; getroffen hält sie sich kurz den Kopf
  function aylinPlan() {
    const d = pGarten.deckungen, schwer = Math.min(1, PF.zeit / PF.dauer);
    if (PF.plan === "versteckt") {
      if (Math.random() < .35 + schwer * .2) {              // rennt offen zur nächsten Deckung
        let n = PF.deckung; while (n === PF.deckung) n = Math.floor(Math.random() * d.length);
        PF.deckung = n; PF.nach = d[n].x; PF.plan = "rennen"; PF.zielTief = zufall(0, .3);
      } else { PF.plan = "zeigen"; PF.zielTief = zufall(0, .3); PF.nach = d[PF.deckung].x + zufall(-.45, .45); PF.planZeit = zufall(1.9, 2.8) - schwer * .7; }
    } else {
      PF.plan = "versteckt"; PF.zielTief = .9; PF.planZeit = zufall(.5, 1) - schwer * .3;
      PF.nach = d[PF.deckung].x + zufall(-.15, .15);
    }
  }
  function pfeileSchritt(dt) {
    R.zeit += dt;
    if (FL.abflug) { FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8); if (FL.abflug > 1.7) FL.abflug = 0; }
    if (PF.ausblenden) {
      PF.ausblenden += dt; blende.style.opacity = Math.min(1, PF.ausblenden / .9);
      if (PF.ausblenden >= .9) { PF.ausblenden = 0; flugLanden(); }
      return;
    }
    pfeileFliegen(dt);
    if (PF.ende) { PF.tief += (0 - PF.tief) * Math.min(1, dt * 6); PF.au = Math.max(0, PF.au - dt); PF.ende -= dt; if (PF.ende <= 0) { PF.ende = 0; PF.ausblenden = .001; T.abflug(); } return; }
    if (PF.intro > 0) { PF.intro -= dt; return; }
    PF.zeit += dt; PF.pause = Math.max(0, PF.pause - dt);
    if (PF.laden) { PF.laden = Math.max(0, PF.laden - dt); if (!PF.laden) { PF.magazin = 6; T.tuer(); } }
    PF.au = Math.max(0, PF.au - dt);
    // Aylin bewegen
    PF.planZeit -= dt;
    if (PF.plan === "rennen") {
      const tempo = (2.2 + Math.min(1, PF.zeit / PF.dauer) * 1.3) * (PF.au > 0 ? 1.15 : 1), d = PF.nach - PF.ax;
      PF.ax += Math.sign(d) * Math.min(Math.abs(d), tempo * dt); PF.lauf += dt * tempo * 2.6;
      if (Math.abs(d) < .02) aylinPlan();
    } else if (PF.planZeit <= 0) aylinPlan();
    else PF.ax += (PF.nach - PF.ax) * Math.min(1, dt * 6);
    PF.tief += (PF.zielTief - PF.tief) * Math.min(1, dt * (PF.zielTief > PF.tief ? 9 : 6));
    if (PF.zeit >= PF.dauer && !pPfeile.some(p => p.fliegt)) { pfeileFertig(); return; }   // ein Pfeil in der Luft zählt noch mit
    pfeileAnzeige(); hudZeigen();
  }
  function pfeileFliegen(dt) {
    const d = pGarten.deckungen;
    for (const p of pPfeile) {
      if (!p.fliegt) { if (p.spur) { p.mesh.remove(p.spur); p.spur = null; } if (p.liegt) { p.liegt -= dt; if (p.liegt <= 0 && p.mesh.parent) p.mesh.parent.remove(p.mesh); } continue; }
      const alt = p.mesh.position.clone();
      p.v.y -= 5 * dt; p.mesh.position.addScaledVector(p.v, dt);
      const pos = p.mesh.position;
      pfKopf.copy(pos).add(p.v); p.mesh.lookAt(pfKopf);
      // durch die Ebene der Kartons?
      if (alt.z > pGarten.DZ + .4 && pos.z <= pGarten.DZ + .4) {
        const k = (alt.z - (pGarten.DZ + .4)) / (alt.z - pos.z), x = alt.x + (pos.x - alt.x) * k, y = alt.y + (pos.y - alt.y) * k;
        if (d.some(c => Math.abs(x - c.x) < c.b / 2 && y < c.h)) { pos.set(x, y, pGarten.DZ + .42); p.fliegt = false; p.liegt = 2.5; T.spur(); pfeilDaneben(); continue; }
      }
      // durch die Ebene, auf der Aylin läuft?
      if (alt.z > pGarten.AZ + .1 && pos.z <= pGarten.AZ + .1) {
        const k = (alt.z - (pGarten.AZ + .1)) / (alt.z - pos.z), x = alt.x + (pos.x - alt.x) * k, y = alt.y + (pos.y - alt.y) * k;
        pAylin.kopf.getWorldPosition(pfKopf); pfKopf.y += .15;
        const unten = PF.tief * -1;   // Aylin steckt um „tief“ im Boden (hinter der Deckung)
        if (Math.hypot(x - pfKopf.x, y - pfKopf.y) < PF_KOPF) { pos.set(x, y, pGarten.AZ + .12); pAylin.kopf.attach(p.mesh); p.fliegt = false; p.klebt = true; const kl = pPfeile.filter(q => q.klebt && q.mesh.parent); if (kl.length > 4) kl[0].mesh.parent.remove(kl[0].mesh); pfeilKopf(); continue; }
        if (Math.abs(x - PF.ax) < .25 && y > .85 + unten && y < 1.5 + unten) { pos.set(x, y, pGarten.AZ + .1); p.fliegt = false; p.liegt = .6; pfeilKoerper(); continue; }
      }
      if (pos.y < .03 || pos.z < -14) { pos.y = Math.max(.03, pos.y); p.fliegt = false; p.liegt = 2; if (pos.z > pGarten.AZ) pfeilDaneben(); }
    }
    if (pPfeile.length > 40) pPfeile = pPfeile.filter(p => p.mesh.parent);
  }
  function pfeilKopf() {
    const p = 150 + Math.round(PF.zeit / PF.dauer * 100);
    PF.kopf++; R.kopf = Math.max(R.kopf || 0, PF.kopf); punkte += p; sternZahl += 1;
    // Aylin hält sich den Kopf und rennt sofort zur nächsten Deckung weiter
    let n = PF.deckung; while (n === PF.deckung) n = Math.floor(Math.random() * 3);
    PF.deckung = n; PF.nach = pGarten.deckungen[n].x; PF.plan = "rennen"; PF.au = .9; PF.zielTief = zufall(0, .3); T.stern(PF.kopf); GE.freude = .4;
    if (PF.stufe < 2 && PF.kopf >= PF_ZIELE[PF.stufe]) { PF.stufe++; PF.feier = PF.zeit + 1.8; zielFeiern(PF.stufe, PF.stufe === 1 ? `${PF.kopf} Kopftreffer! Schaffst du ${PF_ZIELE[1]}?` : `${PF.kopf} Kopftreffer: Meisterschützin!`); }
    else if (PF.feier <= PF.zeit) meldung(PF_TREFFER[Math.floor(Math.random() * PF_TREFFER.length)], `+${p} Punkte · +1 ★`);
    pfeilZahl(`+${p}`, "#ffd23f");
    pKreuz.animate([{ transform: pKreuz.style.transform + " scale(1.7)", borderColor: "#ffd23f" }, { transform: pKreuz.style.transform + " scale(1)" }], { duration: 350, easing: "ease-out" });
    pfKopf.set(PF.ax, 1.8 - PF.tief, pGarten.AZ); for (const f of ["#ff7a1a", "#ffd23f"]) funkeln(pfKopf, f, 6);
    pfeileAnzeige(); hudZeigen();
  }
  // schwebende Punktzahl über Aylins Kopf
  function pfeilZahl(text, farbe) {
    pAylin.kopf.getWorldPosition(pfKopf); pfKopf.y += .45; pfKopf.project(kamera);
    const rect = renderer.domElement.getBoundingClientRect(), hr = pKreuz.parentElement.getBoundingClientRect();
    const z = document.createElement("div"); z.textContent = text; z.setAttribute("aria-hidden", "true");
    Object.assign(z.style, { position: "absolute", left: (rect.left - hr.left + (pfKopf.x + 1) / 2 * rect.width) + "px", top: (rect.top - hr.top + (1 - pfKopf.y) / 2 * rect.height) + "px",
      transform: "translate(-50%,-50%)", font: "900 " + (handy ? 26 : 34) + "px system-ui, sans-serif", color: farbe, pointerEvents: "none", zIndex: "7",
      textShadow: "0 2px 0 #b3471a, 0 0 8px rgba(0,0,0,.45)", whiteSpace: "nowrap" });
    pKreuz.after(z);
    z.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.25)", opacity: 1, offset: .2 }, { transform: "translate(-50%,-260%) scale(1)", opacity: 0 }],
      { duration: 1100, easing: "ease-out" }).onfinish = () => z.remove();
  }
  function pfeilKoerper() { pfeilZahl("+30", "#ffffff"); punkte += 30; PF.koerper++; T.spur(); if (PF.feier <= PF.zeit) meldung("Nur der Pulli getroffen", "+30 Punkte · Ziel auf den Kopf!"); hudZeigen(); }
  function pfeilDaneben() {
    if (PF.ende || PF.spruch > PF.zeit || PF.feier > PF.zeit) return;
    PF.spruch = PF.zeit + 2.5;
    if (Math.random() < .5) { meldung(`Aylin: „${PF_SPRUECHE[Math.floor(Math.random() * PF_SPRUECHE.length)]}“`, ""); T.kichern(PF.ax / 4); }
  }
  function pfeileFertig() {
    PF.ende = 2.8; pfeileUI.classList.add("fertig");
    if (PF.feier <= PF.zeit) meldung(`${PF.kopf} Kopftreffer`, PF.stufe ? "Ziel geschafft · weiter geht's" : PF.kopf ? `Ziel waren ${PF_ZIELE[0]} · weiter geht's` : "Aylin war zu flink · weiter geht's");   // ein Ziel im letzten Moment behält seine Meldung
    PF.plan = "zeigen"; PF.zielTief = 0; PF.nach = PF.ax; PF.planZeit = 99;
    pfeileAnzeige(); hudZeigen();
  }
  function pfeileBild(dt) {
    const t = performance.now() / 1000;
    // Aylin: Lage, Blickrichtung, Laufen, Winken, Kopf halten
    const ay = pAylin, renn = PF.plan === "rennen";
    ay.gruppe.position.set(PF.ax, -PF.tief, pGarten.AZ);
    const blick = renn ? (PF.nach > PF.ax ? -Math.PI / 2 : Math.PI / 2) : Math.PI;
    ay.gruppe.rotation.y += (blick - ay.gruppe.rotation.y) * Math.min(1, dt * 10);
    if (ay.beine) ay.beine.forEach((b, i) => {
      const s = renn ? Math.sin(PF.lauf + i * Math.PI) : 0;
      b.oben.rotation.x = s * .7; b.unten.rotation.x = renn ? -Math.max(0, -s) * 1.2 - .15 : 0;
    });
    if (ay.arme) {
      const [l, r] = ay.arme;
      if (PF.au > 0) { l.oben.rotation.set(0, 0, 2.4); l.unten.rotation.set(0, 0, 1.4); r.oben.rotation.set(0, 0, -2.4); r.unten.rotation.set(0, 0, -1.4); }
      else if (renn) { const s = Math.sin(PF.lauf); l.oben.rotation.set(-s * .6, 0, .12); r.oben.rotation.set(s * .6, 0, -.12); l.unten.rotation.set(-.6, 0, 0); r.unten.rotation.set(-.6, 0, 0); }
      else if (PF.plan === "zeigen") { l.oben.rotation.set(0, 0, 2.5 + Math.sin(t * 9) * .3); l.unten.rotation.set(0, 0, .3); r.oben.rotation.set(0, 0, -.1); r.unten.rotation.set(0, 0, 0); }
      else { l.oben.rotation.set(0, 0, .07); l.unten.rotation.set(0, 0, 0); r.oben.rotation.set(0, 0, -.07); r.unten.rotation.set(0, 0, 0); }
      if (ay.kopf) ay.kopf.rotation.set(PF.au > 0 ? .25 : 0, PF.plan === "zeigen" ? Math.sin(t * 4) * .35 : 0, 0);
    }
    // Anja zielt: ganzer Körper dreht zum Ziel, der Arm hebt sich
    const az = pGarten.AZ, wo = pAnja.gruppe.position, zx = PF.zielX, zy = PF.tasten ? 1.56 - PF.tief : PF.zielY;   // mit Tasten zielt man auf Kopfhöhe
    if (PF.tasten) PF.zielY = zy;
    const dx = zx - wo.x, dz = az - wo.z, dy = zy - 1.4;
    pAnja.gruppe.rotation.y += (Math.atan2(-dx, -dz) - pAnja.gruppe.rotation.y) * Math.min(1, dt * 12);
    const nick = Math.atan2(dy, Math.hypot(dx, dz));
    if (pAnja.arme) {
      const [l, r] = pAnja.arme;
      l.oben.rotation.set(Math.PI / 2 + nick, 0, -.15); l.unten.rotation.set(0, 0, 0);
      r.oben.rotation.set(Math.PI / 2 + nick - .15, 0, .55); r.unten.rotation.set(.2, 0, -.6);
    }
    // Blaster in Anjas Hand, Mündung zeigt aufs Ziel
    pAnja.gruppe.updateMatrixWorld(true);
    pAnja.arme[0].unten.localToWorld(pfeilV.set(0, -.3, 0)); pBlaster.gruppe.position.copy(pfeilV);
    pfeilZ.set(zx, zy, az); pBlaster.gruppe.lookAt(pfeilV.multiplyScalar(2).sub(pfeilZ));   // die Mündung zeigt nach -z
    // Kamera über Anjas rechter Schulter
    // Bildausschnitt: die Kartonreihe füllt die Bildbreite (am Handy hochkant wird so nichts verschenkt)
    const hoch = kamera.aspect < .8, kz = hoch ? 1.9 : 2.7, rand = pGarten.deckungen[2].x + .9;
    const fov = Math.max(38, Math.min(80, 2 * Math.atan(rand / (kz - pGarten.DZ) / kamera.aspect) * 180 / Math.PI));
    kamera.position.set((hoch ? .1 : .25) + Math.sin(t * .4) * .04, hoch ? 2.3 : 2.4, kz);
    if (hoch) pAnja.gruppe.position.set(-.85, 0, .75); else pAnja.gruppe.position.set(-1.25, 0, .3);   // hochkant steht Anja näher an der Bildmitte
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .4; }
    kamera.lookAt(0, 1.25, az);
    kamera.fov += (fov - kamera.fov) * Math.min(1, dt * 6); kamera.updateProjectionMatrix();
    // Fadenkreuz auf den Zielpunkt legen
    pfKopf.set(zx, zy, az).project(kamera);
    const rect = renderer.domElement.getBoundingClientRect(), hr = pKreuz.parentElement.getBoundingClientRect();
    pKreuz.style.transform = `translate(${rect.left - hr.left + (pfKopf.x + 1) / 2 * rect.width}px, ${rect.top - hr.top + (1 - pfKopf.y) / 2 * rect.height}px)`;
    pKreuz.style.opacity = PF.laden || PF.ende || PF.intro > 0 ? .35 : 1;
    PW.schritt(t);
    himmelKugel.position.copy(kamera.position); sonneZeigen();
    sonneDrehen(0, 1, true); schattenNachfuehren(0, -4);
    W.animieren(t); lichtSchritt(dt); sonderLicht("garten");
    teilchenSchritt(dt);
    zeichnen();
  }

  // ---------- Sonderphase: Pulli-Werkstatt ----------
  // Weihnachtsfeier: Aylin trägt einen weißen Pulli und läuft über den Laufsteg vor der Festtafel. Ein Fließband bringt Bastelkram
  // (und Unsinn wie Fischstäbchen). Tippen/Klicken wirft das vorderste Teil dorthin, es klebt, wo es Aylin trifft.
  // Jedes Teil braucht einen freien Platz: auf einem anderen rutscht es ab. Treffer in Folge bringen mehr Punkte. Zwei Ziele (PU_ZIELE), Bonus sofort.
  // Nach 30 Sekunden zeigt Aylin den Pulli, die Jury (Anja, Anke und die eigene Figur) hält Wertungen hoch.
  const PULLI_STIMMUNG = { farbe: "#fff0e4", saett: 1.12, kontrast: 1.17, glanz: .5, licht: 1.4, himmel: .7 };
  const PU = { an: false, zeit: 0, dauer: 30, intro: 0, ende: 0, ausblenden: 0, teile: 0, zaehl: {}, pause: 0, ax: 0, nach: 0, plan: "pose", planZeit: 1, blick: Math.PI,
    lauf: 0, au: 0, nies: 0, spruch: 0, reif: 0, hoch: false, tasten: false, zielX: 0, jury: 0, eile: 0, frei: [0, 1], abst: .42, stufe: 0, feier: 0, wuerfe: 0, serie: 0, nah: 0 };
  const PU_ZIELE = [12, 16], PU_PLATZ = .085, PU_PATZER = 1.2;   // Teile auf dem Pulli, Mindestabstand zwischen zwei Teilen (m), Wartezeit nach einem Fehlwurf (s)
  const PU_GEWICHT = { stern: 3, kugel: 3, bommel: 3, glocke: 2, auge: 2.5, schleife: 2, lametta: 2, reif: 1.1, fisch: 1.3, socke: 1.2, ente: 1.2, glitzer: .9 };
  const PU_DEKO = ["Ooh, schick!", "Halt, das kitzelt!", "Mehr, mehr!", "Passt das zu meinen Schuhen?", "Wie im Modemagazin!"];
  const PU_UNSINN = { fisch: "Ist das ein Fischstäbchen?!", socke: "Eine Socke? Wessen Socke?!", ente: "Quietsch! Die Ente bleibt!" };
  const PU_DANEBEN = ["Daneben!", "Hihi, zu langsam!", "Ich bin ein Model, ich bewege mich!", "Knapp vorbei!"];
  let uHinweis = null, UW = null, uBuehne = null, uSaal = null, uAylin = null, uNetz = null, uBand = null, pulliUI = null, uKreuz = null, uStrahl = null, uGlanz = null, uJury = null;
  let uTeile = [], uReihe = [], uV, uZ, uN;
  function pulliAufbauen(um) {
    UW = um.pulliWelt(THREE, W, handy); uV = new THREE.Vector3(); uZ = new THREE.Vector3(); uN = new THREE.Vector3();
    uBuehne = new THREE.Group(); uBuehne.visible = false; szene.add(uBuehne);
    uSaal = UW.buehne(); uBuehne.add(uSaal.gruppe);
    uBand = UW.band(3.4); uBuehne.add(uBand.gruppe);
    pulliUI = document.createElement("div"); pulliUI.className = "folie pulli"; pulliUI.hidden = true;
    pulliUI.innerHTML = `<div class="fo-kopf"><div class="fo-balken"><i></i><span></span></div><div class="fo-zeit">30</div></div><p class="fo-tipp" aria-hidden="true"><span>${handy ? "Tipp auf Aylins Pulli, um Deko zu werfen" : "Klick auf Aylins Pulli wirft die Deko (oder ← → und ↑)"}</span></p>`;
    blende.after(pulliUI);
    uKreuz = document.createElement("div"); uKreuz.hidden = true; uKreuz.setAttribute("aria-hidden", "true");
    Object.assign(uKreuz.style, { position: "absolute", left: "0", top: "0", width: "34px", height: "34px", marginLeft: "-17px", marginTop: "-17px", borderRadius: "50%",
      border: "3px dashed #e53935", boxShadow: "0 0 0 2px rgba(255,255,255,.85)", pointerEvents: "none", zIndex: "6" });
    blende.after(uKreuz);
    uGlanz = document.createElement("div"); uGlanz.hidden = true; uGlanz.setAttribute("aria-hidden", "true");
    Object.assign(uGlanz.style, { position: "absolute", inset: "0", pointerEvents: "none", zIndex: "6", mixBlendMode: "screen",
      background: "radial-gradient(circle at 20% 30%, #ffd23f 0 2px, transparent 3px) 0 0/37px 41px, radial-gradient(circle at 60% 70%, #ff7aa2 0 2px, transparent 3px) 0 0/29px 33px, radial-gradient(circle at 40% 50%, #c06bff 0 2.5px, transparent 3.5px) 0 0/43px 31px, radial-gradient(circle at 80% 20%, #7fd3ff 0 2px, transparent 3px) 0 0/23px 27px" });
    blende.after(uGlanz);
    uHinweis = document.createElement("div"); uHinweis.hidden = true; uHinweis.setAttribute("aria-hidden", "true");
    Object.assign(uHinweis.style, { position: "absolute", left: "0", top: "0", width: "0", height: "0", pointerEvents: "none", zIndex: "6" });
    uHinweis.innerHTML = `<div style="position:absolute;left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 3px #e53935,0 0 18px rgba(255,255,255,.8)"></div>`
      + `<div style="position:absolute;left:4px;top:6px;font-size:40px;line-height:1;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))">👆</div>`
      + `<div style="position:absolute;left:50%;top:-74px;transform:translateX(-50%);white-space:nowrap;background:rgb(247 241 230 / .95);color:#2a2448;font:600 ${handy ? 15 : 17}px Figtree,system-ui,sans-serif;padding:7px 14px;border-radius:999px;box-shadow:0 3px 10px rgba(0,0,0,.35)">${handy ? "Tipp auf Aylin!" : "Klick auf Aylin!"}</div>`;
    uHinweis.firstChild.animate([{ transform: "scale(.7)", opacity: 1 }, { transform: "scale(1.35)", opacity: 0 }], { duration: 1100, iterations: Infinity, easing: "ease-out" });
    uHinweis.children[1].animate([{ transform: "translate(0,0)" }, { transform: "translate(-6px,-10px)" }, { transform: "translate(0,0)" }], { duration: 900, iterations: Infinity, easing: "ease-in-out" });
    blende.after(uHinweis);
    uJury = document.createElement("div"); uJury.hidden = true; uJury.setAttribute("aria-live", "polite");
    Object.assign(uJury.style, { position: "absolute", left: "0", right: "0", bottom: handy ? "4%" : "9%", display: "flex", justifyContent: "center", gap: handy ? "6px" : "14px", padding: "0 8px", pointerEvents: "none", zIndex: "7" });
    blende.after(uJury);
  }
  function pulliArt() {
    let r = Math.random() * Object.values(PU_GEWICHT).reduce((a, b) => a + b, 0);
    for (const [art, w] of Object.entries(PU_GEWICHT)) { r -= w; if (r <= 0) return art; }
    return "stern";
  }
  function pulliReihe() {
    while (uReihe.length < 6) {
      const art = pulliArt(), m = UW.bastelteil(art); m.scale.setScalar(PU.hoch ? .85 : 1);
      const x = Math.min(-uReihe.length * PU.abst, uReihe.length ? uReihe[uReihe.length - 1].mesh.position.x - PU.abst : 0);
      m.position.set(uReihe.length ? x : 0, .075, 0); m.rotation.y = art === "ente" ? -.5 : 0; uBand.gruppe.add(m); uReihe.push({ art, mesh: m });
    }
  }
  function pulliStart() {
    PU.an = true; FL.art = "pulli";
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of [boden, ferneGruppe, W.luft]) o.visible = false;
    schattenF.visible = schattenA.visible = false; anja.gruppe.visible = false; sternchen.forEach(st => { st.visible = false; });
    spieler.gruppe.visible = false; blase.visible = false;
    uBuehne.visible = true;
    leuteBauen("pulli");
    for (const t of uTeile) { if (t.mesh.parent) t.mesh.parent.remove(t.mesh); UW.aufraeumen(t.mesh); }
    for (const r of uReihe) { uBand.gruppe.remove(r.mesh); UW.aufraeumen(r.mesh); }
    uTeile = []; uReihe = [];
    PU.hoch = kamera.aspect < .8; PU.abst = PU.hoch ? .27 : .42;
    Object.assign(PU, { zeit: 0, intro: 2.2, ende: 0, ausblenden: 0, teile: 0, zaehl: {}, pause: 0, ax: 0, nach: 0, plan: "pose", planZeit: 1.2, blick: Math.PI,
      lauf: 0, au: 0, nies: 0, spruch: 0, reif: 0, tasten: false, zielX: 0, jury: 0, eile: 0, getroffen: -9, stufe: 0, feier: 0, wuerfe: 0, serie: 0, nah: 0 });
    uBand.gruppe.visible = true;
    pulliReihe();
    uAylin.gruppe.position.set(0, uSaal.LH, uSaal.AZ); uAylin.gruppe.rotation.set(0, Math.PI, 0);
    pulliUI.hidden = false; pulliUI.classList.remove("fertig", "eilig"); uJury.hidden = true; uJury.innerHTML = ""; uGlanz.hidden = true; pulliAnzeige();
    szene.fog.near = 9; szene.fog.far = 40; szene.fog.color.set("#f3e2c8"); himmelKugel.material.color.set("#fff3e0"); sonne.color.set("#ffe2b8");
    stimmungSetzen(); kamPos = null; wackeln = 0;
    T.welt(); T.musik(6);
    meldung("Pulli-Werkstatt!", `${handy ? "Tipp" : "Klick"} auf freie Stellen am Pulli: ${PU_ZIELE[0]} Teile!`);
  }
  function pulliAus() {
    if (!uBuehne) return;
    if (PU.an || uBuehne.visible) {
      W.sonder.aus();
      spieler.gruppe.visible = true;
      for (const o of [boden, ferneGruppe]) o.visible = true;
      W.luft.visible = qualitaet < 3; for (const ab of abschnitte) ab.gruppe.visible = true;
      szene.fog.near = 45; szene.fog.far = 120;
    }
    PU.an = false; uBuehne.visible = false; pulliUI.hidden = true; uHinweis.hidden = true; uKreuz.hidden = true; uGlanz.hidden = true; uJury.hidden = true;
  }
  function pulliAnzeige() {
    const rest = Math.max(0, PU.dauer - PU.zeit), n = uReihe[0] ? UW.ARTEN[uReihe[0].art] : null;
    pulliUI.querySelector(".fo-zeit").textContent = Math.ceil(rest);
    pulliUI.querySelector(".fo-balken i").style.transform = `scaleX(${Math.min(1, PU.teile / PU_ZIELE[Math.min(PU.stufe, 1)])})`;
    pulliUI.querySelector(".fo-balken span").textContent = `👕 ${PU.stufe < 2 ? PU.teile + " von " + PU_ZIELE[PU.stufe] : PU.teile + " Teile"}` + (n && !PU.ende ? ` · ${n[1]} ${n[0]}` : "");
    pulliUI.querySelector(".fo-tipp").style.opacity = handy || PU.teile ? 0 : "";   // am Handy zeigt der Finger auf Aylin, was zu tun ist
    pulliUI.classList.toggle("eilig", rest < 6 && !PU.ende);
  }
  // Freieste Stelle vorn auf dem Pulli: [seitlich, Höhe über dem Steg]
  function pulliFrei() {
    let best = [0, 1], weit = -1;
    for (const y of [.9, 1, 1.1, 1.2]) for (const x of [0, -.12, .12]) {
      uZ.set(PU.ax + x, uSaal.LH + y, uSaal.AZ + .1); let d = 9;
      for (const f of uTeile) if (f.klebt) d = Math.min(d, f.mesh.getWorldPosition(uV).distanceTo(uZ));
      if (d > weit) { weit = d; best = [x, y]; }
    }
    return best;
  }
  // Strahl von der Kamera durch eine Bildschirmstelle auf Aylins Körper; am Handy wird um den Finger herum nachgetastet
  function pulliTreffer(nx, ny) {
    if (!uStrahl) uStrahl = { r: new THREE.Raycaster(), v: new THREE.Vector2() };
    const rect = renderer.domElement.getBoundingClientRect(), d = (handy ? 16 : 10) / rect.width * 2, e = d * rect.width / rect.height;
    uAylin.gruppe.updateMatrixWorld(true);
    for (const [dx, dy] of [[0, 0], [d, 0], [-d, 0], [0, e], [0, -e], [d * .7, e * .7], [-d * .7, -e * .7], [d * .7, -e * .7], [-d * .7, e * .7]]) {
      uStrahl.v.set(nx + dx, ny + dy); uStrahl.r.setFromCamera(uStrahl.v, kamera);
      const h = uNetz ? uStrahl.r.intersectObject(uNetz, false)[0] : uStrahl.r.intersectObject(uAylin.gruppe, true).find(x => x.object.geometry.attributes.art);   // nur Aylin selbst, nicht schon angeklebte Deko
      if (!h) continue;
      let zone = "pulli", knochen = uAylin.brust || uAylin.gruppe;
      if (uNetz && h.uv && h.face) {
        const u = h.uv.x, v = h.uv.y;
        zone = (v >= .25 && v < .5 && u < .5) || (u < .25 && v >= .5 && v < .75) ? "pulli" : v >= .5 && u >= .25 && u < .75 ? "gesicht" : u >= .75 && v >= .5 ? "haar" : u >= .5 && v >= .25 && v < .5 ? "hose" : "haut";
        const si = uNetz.geometry.attributes.skinIndex, sw = uNetz.geometry.attributes.skinWeight;
        let best = 0, bi = 0; for (let k = 0; k < 4; k++) { const w = sw.getComponent(h.face.a, k); if (w > best) { best = w; bi = si.getComponent(h.face.a, k); } }
        knochen = uNetz.skeleton.bones[bi] || knochen;
      } else if (uAylin.zone) ({ zone, knochen } = uAylin.zone(h));
      const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 0, 1);
      return { punkt: h.point.clone(), n, zone, knochen };
    }
    return null;
  }
  function pulliTippen(e) {
    if (zustand !== "laeuft") return;
    if (PU.ende) { if (PU.ende < 5) PU.eile = PU.ende > 2.6 ? PU.ende - 2.59 : PU.ende < 1.8 ? PU.ende : 0; return; }   // Finale: erst alle Karten, dann weiter
    if (PU.intro > 0 && PU.intro < 1.2) { PU.intro = 0; PU.plan = "pose"; PU.planZeit = .3; }
    PU.tasten = false; uKreuz.hidden = true;
    const rect = renderer.domElement.getBoundingClientRect();
    pulliWerfen(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  }
  function pulliTaste(art) {
    if (zustand !== "laeuft" || PU.intro > 0 || PU.ende) return;
    if (art === "links" || art === "rechts") {
      if (!PU.tasten) { PU.tasten = true; PU.zielX = PU.ax; }
      PU.zielX = Math.max(-2, Math.min(2, PU.zielX + (art === "links" ? -.25 : .25))); T.spur();
    } else if (art === "hoch") {
      if (!PU.tasten) { PU.tasten = true; PU.zielX = PU.ax; }
      uZ.set(PU.zielX, uSaal.LH + [1, 1.16, .84][PU.wuerfe % 3], uSaal.AZ).project(kamera); pulliWerfen(uZ.x, uZ.y);
    }
  }
  function pulliWerfen(nx, ny) {
    if (PU.intro > 0 || PU.ende || PU.ausblenden || PU.pause > 0 || PU.zeit >= PU.dauer) return;
    const r = uReihe[0]; if (!r || Math.abs(r.mesh.position.x) > .06) return;
    uReihe.shift(); pulliReihe();
    const m = r.mesh; uBuehne.attach(m);
    const h = pulliTreffer(nx, ny);
    let ziel;
    if (h) ziel = h.punkt;
    else { uStrahl.v.set(nx, ny); uStrahl.r.setFromCamera(uStrahl.v, kamera); const ray = uStrahl.r.ray; ziel = ray.at(Math.max(1, (uSaal.AZ - ray.origin.z) / ray.direction.z), new THREE.Vector3()); }
    const f = { mesh: m, art: r.art, nx, ny, von: m.position.clone(), ziel, t: 0, dauer: .3, fliegt: true };
    if (h) {
      const q = h.knochen.getWorldQuaternion(new THREE.Quaternion()).invert();
      Object.assign(f, { knochen: h.knochen, zone: h.zone, lokal: h.knochen.worldToLocal(h.punkt.clone()), nLokal: h.n.clone().applyQuaternion(q) });
    }
    uTeile.push(f);
    PU.pause = .6; PU.wuerfe++; T.ducken(); pulliAnzeige();
  }
  function pulliSpruch(text, immer) {
    if (PU.feier > PU.zeit || !immer && PU.spruch > PU.zeit) return;
    PU.spruch = PU.zeit + 2.2; meldung(`Aylin: „${text}“`, "");
  }
  // Zählt ein Teil auf dem Pulli und feiert das Ziel in dem Moment, in dem es fällt
  function pulliZaehlen() {
    PU.getroffen = PU.zeit; PU.teile++; R.pulli = Math.max(R.pulli || 0, PU.teile);
    if (PU.stufe < 2 && PU.teile >= PU_ZIELE[PU.stufe]) { PU.stufe++; zielFeiern(PU.stufe, PU.stufe === 1 ? `${PU.teile} Teile! Schaffst du ${PU_ZIELE[1]}?` : `${PU.teile} Teile: Prachtpulli!`); PU.feier = PU.zeit + 1.8; }
  }
  function pulliLanden(f, h) {
    const art = f.art, sorte = UW.ARTEN[art][2], m = f.mesh;
    if (art !== "reif" && uTeile.some(o => o.klebt && o.mesh.getWorldPosition(uV).distanceTo(h.punkt) < PU_PLATZ)) {   // hier hängt schon etwas
      f.fliegt = false; f.faellt = true; f.v = new THREE.Vector3(zufall(-.6, .6), 1, 1.2); PU.serie = 0; PU.pause = PU_PATZER;
      pulliSpruch("Da hängt schon was!"); T.spur(); return;
    }
    if (art === "glitzer") {
      m.parent.remove(m); UW.aufraeumen(m); f.fliegt = false; f.weg = true;
      const g = UW.glitzer(handy ? 70 : 140, .15); g.position.copy(h.punkt).addScaledVector(h.n, .006); g.lookAt(uV.copy(g.position).add(h.n)); uBuehne.add(g); h.knochen.attach(g);
      uTeile.push({ mesh: g, art: "staub", fliegt: false, klebt: true });
      for (const c of ["#c06bff", "#ffd23f", "#ff7aa2"]) funkeln(h.punkt, c, 5);
      PU.zaehl.glitzer = (PU.zaehl.glitzer || 0) + 1; PU.nies = 1.3; punkte += 80; PU.serie++; if (h.zone === "pulli") pulliZaehlen();
      uGlanz.hidden = false; uGlanz.getAnimations().forEach(a => a.cancel());
      uGlanz.animate([{ opacity: 0, transform: "scale(1.15)" }, { opacity: .9, transform: "scale(1)", offset: .15 }, { opacity: 0, transform: "scale(.98) translateY(30px)" }], { duration: 1800, easing: "ease-out" }).onfinish = () => { uGlanz.hidden = true; };
      if (PU.feier <= PU.zeit) meldung("Glitzerbombe! +80", "Aylin: „Ha… ha… HATSCHI!“"); PU.spruch = PU.zeit + 2.2; T.knall(); pulliZahl("+80", "#e6b3ff", h.punkt); pulliAnzeige(); hudZeigen(); return;
    }
    const aufKopf = art === "reif" && (h.zone === "gesicht" || h.zone === "haar");
    if (!aufKopf && (h.zone === "haut" || (h.zone === "gesicht" && art !== "auge"))) {           // prallt ab
      f.fliegt = false; f.faellt = true; f.v = new THREE.Vector3(zufall(-.8, .8), 1.2, 1.4); PU.serie = 0; PU.pause = PU_PATZER;
      if (h.zone === "gesicht") { PU.au = .8; PU.zaehl.gesicht = (PU.zaehl.gesicht || 0) + 1; pulliSpruch(art === "fisch" ? "Iiih, Fischstäbchen im Gesicht!" : "Hey! Nicht ins Gesicht!", true); T.schubs(); }
      else { pulliSpruch("Abgewehrt!"); T.spur(); }
      return;
    }
    f.fliegt = false; f.klebt = !aufKopf;
    let p = 30 + Math.min(5, PU.serie) * 10, oben = "";   // Treffer in Folge: 30, 40 … 80
    if (aufKopf) {
      PU.reif++; uAylin.kopf.add(m); m.position.set(0, (uAylin.scheitel || .19) + (PU.reif - 1) * .05, -.005); m.rotation.set(-.15, 0, (PU.reif - 1) * .2); m.scale.setScalar(1);
      p = 150; oben = PU.reif > 1 ? "Doppel-Geweih!" : "Geweih auf dem Kopf!"; pulliSpruch(PU.reif > 1 ? "Ich bin jetzt ein Super-Rentier!" : "Ich bin ein Rentier!", true);
    } else {
      m.scale.setScalar(1.25);
      m.position.copy(h.punkt).addScaledVector(h.n, art === "kugel" || art === "bommel" || art === "ente" || art === "glitzer" ? .03 : .01);
      m.lookAt(uV.copy(m.position).add(h.n)); if (art === "lametta" || art === "glocke") m.rotation.z = 0;
      h.knochen.attach(m);
      if (h.zone === "gesicht") { p = 100; oben = "Drittes Auge!"; pulliSpruch("Jetzt hab ich drei Augen!", true); }
      else if (h.zone === "haar") { p = 30; oben = "Haarschmuck!"; pulliSpruch("Schick, im Haar!"); }
      else if (h.zone === "hose") { p = 15; oben = "Auch die Hose?"; pulliSpruch("Die Hose war nicht abgemacht!"); }
      else if (sorte === "unsinn") { p += 20; oben = UW.ARTEN[art][0] + "!"; pulliSpruch(PU_UNSINN[art], true); }
      else if (Math.random() < .35) pulliSpruch(PU_DEKO[Math.floor(Math.random() * PU_DEKO.length)]);
    }
    if (h.zone === "hose" || h.zone === "haar" && !aufKopf) PU.serie = 0;   // Hose und Haare zählen nicht zum Pulli
    else {
      PU.serie++; PU.zaehl[art] = (PU.zaehl[art] || 0) + 1; pulliZaehlen();
      if (PU.teile === 10) pulliSpruch("Ich seh aus wie ein Weihnachtsbaum!", true);
      if (PU.teile % 3 === 0) sternZahl += 1;
    }
    punkte += p;
    if (oben && PU.spruch <= PU.zeit && PU.feier <= PU.zeit) meldung(`${oben} +${p}`, "");
    funkeln(h.punkt, sorte === "unsinn" ? "#ffffff" : "#ffd23f", handy ? 3 : 5); T.stern(PU.teile);
    pulliZahl(`+${p}`, sorte === "unsinn" ? "#ffffff" : "#ffd23f", h.punkt);
    pulliAnzeige(); hudZeigen();
  }
  function pulliZahl(text, farbe, wo) {
    uZ.copy(wo); uZ.y += .2; uZ.project(kamera);
    const rect = renderer.domElement.getBoundingClientRect(), hr = uKreuz.parentElement.getBoundingClientRect();
    const z = document.createElement("div"); z.textContent = text; z.setAttribute("aria-hidden", "true");
    Object.assign(z.style, { position: "absolute", left: (rect.left - hr.left + (uZ.x + 1) / 2 * rect.width) + "px", top: (rect.top - hr.top + (1 - uZ.y) / 2 * rect.height) + "px",
      transform: "translate(-50%,-50%)", font: "900 " + (handy ? 24 : 30) + "px system-ui, sans-serif", color: farbe, pointerEvents: "none", zIndex: "7",
      textShadow: "0 2px 0 #9c2a2a, 0 0 8px rgba(0,0,0,.45)", whiteSpace: "nowrap" });
    uKreuz.after(z);
    z.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.2)", opacity: 1, offset: .2 }, { transform: "translate(-50%,-240%) scale(1)", opacity: 0 }],
      { duration: 1000, easing: "ease-out" }).onfinish = () => z.remove();
  }
  function pulliFliegen(dt) {
    for (const f of uTeile) {
      if (f.fliegt) {
        f.t += dt / f.dauer; const k = Math.min(1, f.t);
        if (f.knochen) f.ziel = f.knochen.localToWorld(f.lokal.clone());
        f.mesh.position.lerpVectors(f.von, f.ziel, k); f.mesh.position.y += Math.sin(k * Math.PI) * .3;
        f.mesh.rotation.y += dt * 9; f.mesh.rotation.x += dt * 4;
        if (k >= 1) {
          const h = f.knochen ? { punkt: f.ziel.clone(), n: f.nLokal.clone().applyQuaternion(f.knochen.getWorldQuaternion(new THREE.Quaternion())), zone: f.zone, knochen: f.knochen } : pulliTreffer(f.nx, f.ny);
          if (h && h.punkt.distanceTo(f.ziel) < .35) pulliLanden(f, h);
          else { f.fliegt = false; f.faellt = true; f.v = uV.copy(f.ziel).sub(f.von).normalize().multiplyScalar(2.5).clone(); PU.serie = 0; PU.pause = PU_PATZER; if (!PU.ende && Math.random() < .5) pulliSpruch(PU_DANEBEN[Math.floor(Math.random() * PU_DANEBEN.length)]); }
        }
      } else if (f.faellt) {
        f.v.y -= 9 * dt; f.mesh.position.addScaledVector(f.v, dt); f.mesh.rotation.z += dt * 6;
        const p = f.mesh.position, aufSteg = Math.abs(p.x) < uSaal.steg + .45 && Math.abs(p.z - uSaal.AZ) < .5, y = (aufSteg ? uSaal.LH : 0) + .03;
        if (p.y <= y) { p.y = y; f.faellt = false; f.mesh.rotation.set(-Math.PI / 2 * (Math.random() < .5 ? 1 : 0), Math.random() * 6, 0); }
      }
    }
    const liegen = uTeile.filter(f => !f.fliegt && !f.faellt && f.v);
    if (liegen.length > 24) { const f = liegen[0]; f.mesh.parent && f.mesh.parent.remove(f.mesh); UW.aufraeumen(f.mesh); f.weg = true; }
    if (uTeile.length > 60) uTeile = uTeile.filter(f => !f.weg);
  }
  // Aylin auf dem Laufsteg: läuft hin und her, posiert, tanzt, dreht sich um
  function aylinPulliPlan() {
    const schwer = Math.min(1, PU.zeit / PU.dauer), weite = PU.hoch ? .6 : 1, r = Math.random();
    if (r < .5) { let n = PU.ax; while (Math.abs(n - PU.ax) < weite * .6) n = zufall(-weite, weite); PU.nach = n; PU.plan = "laufen"; }
    else if (r < .74) { PU.plan = "pose"; PU.planZeit = zufall(1, 1.5) - schwer * .55; }
    else if (r < .88) { PU.plan = "tanz"; PU.planZeit = zufall(1.2, 1.8); }
    else { PU.plan = "dreh"; PU.planZeit = 1.3; if (PU.spruch <= PU.zeit && Math.random() < .5) pulliSpruch("Und jetzt von hinten!"); }
  }
  function pulliSchritt(dt) {
    R.zeit += dt;
    if (FL.abflug) { FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8); if (FL.abflug > 1.7) FL.abflug = 0; }
    if (PU.ausblenden) {
      PU.ausblenden += dt; blende.style.opacity = Math.min(1, PU.ausblenden / .9);
      if (PU.ausblenden >= .9) { PU.ausblenden = 0; flugLanden(); }
      return;
    }
    pulliFliegen(dt); pulliBandSchritt(dt);
    PU.au = Math.max(0, PU.au - dt); PU.nies = Math.max(0, PU.nies - dt);
    if (PU.ende) {
      const vorher = PU.ende; PU.ende -= dt + PU.eile; PU.eile = 0;
      PU.ax += (0 - PU.ax) * Math.min(1, dt * 3); PU.plan = "schau";
      for (const [i, bei] of [[0, 4.2], [1, 3.7], [2, 3.2]]) if (vorher > bei && PU.ende <= bei) pulliJuryKarte(i);
      if (vorher > 2.6 && PU.ende <= 2.6) pulliJuryErgebnis();
      if (PU.ende <= 0) { PU.ende = 0; PU.ausblenden = .001; T.abflug(); }
      return;
    }
    if (PU.intro > 0) { PU.intro -= dt; PU.plan = "winken"; if (PU.intro <= 0) { PU.plan = "pose"; PU.planZeit = .3; } return; }
    PU.zeit += dt; PU.pause = Math.max(0, PU.pause - dt);
    PU.planZeit -= dt;
    if (PU.plan === "laufen") {
      const tempo = 1 + Math.min(1, PU.zeit / PU.dauer) * 1.3, d = PU.nach - PU.ax;
      PU.ax += Math.sign(d) * Math.min(Math.abs(d), tempo * dt); PU.lauf += dt * tempo * 4.2;
      if (Math.abs(d) < .02) aylinPulliPlan();
    } else if (PU.planZeit <= 0) aylinPulliPlan();
    if (PU.zeit >= PU.dauer && !uTeile.some(f => f.fliegt)) { pulliFertig(); return; }   // ein Teil in der Luft zählt noch mit
    pulliAnzeige(); hudZeigen();
  }
  function pulliBandSchritt(dt) {
    let lauft = false;
    uReihe.forEach((r, i) => {
      const ziel = -i * PU.abst, x = r.mesh.position.x;
      if (x < ziel - .001) { r.mesh.position.x = Math.min(ziel, x + 2.4 * dt); lauft = true; }
      r.mesh.rotation.y += dt * (i === 0 ? 1.6 : .4);
    });
    if (lauft) uBand.bild.offset.x -= dt * 4.8;
    uBand.pfeil.visible = PU.pause <= 0 && PU.zeit < PU.dauer;   // weg, solange nach einem Fehlwurf nichts geworfen werden kann
    uBand.pfeil.position.y = .2 + Math.sin(performance.now() / 160) * .025;
  }
  function pulliNote(x) { return Math.max(1, Math.min(10, Math.round(x * 2) / 2)); }
  function pulliJury() {
    const z = PU.zaehl, c = (a) => z[a] || 0, n = PU.teile;
    const glanz = c("stern") + c("kugel") + c("lametta") + c("glocke") + c("glitzer") * 2, quatsch = c("fisch") + c("socke") + c("ente") + c("auge") + PU.reif + c("glitzer");
    const vielfalt = Object.keys(z).filter(a => UW.ARTEN[a] && z[a] > 0).length, quote = n / Math.max(1, PU.wuerfe), an = NAME();
    // Anja: Glanz. Anke: sauber geworfen und gut gefüllt. Die eigene Figur: Abwechslung und Quatsch
    const a = pulliNote(1 + glanz * .6), b = pulliNote(1 + 9 * Math.min(1, n / PU_ZIELE[1]) * Math.min(1, quote * 1.15) - c("gesicht") * .5), d = pulliNote(1 + Math.max(0, vielfalt - 3) * .6 + quatsch * .4);
    return [
      { wer: "Anja", was: "Glanz", note: a, satz: a >= 8 ? "Das glitzert wie ein Weihnachtsmarkt!" : a >= 5 ? "Schön, aber mehr Glanz geht noch." : glanz ? "Mehr Glitzer, bitte!" : "Wo bleibt der Glanz?" },
      { wer: "Anke", was: "Sorgfalt", note: b, satz: c("gesicht") >= 2 ? "Bitte nicht ins Gesicht werfen!" : b >= 8 ? "Sauber geklebt, sehr schön!" : quote < .6 && n ? "Zu viel daneben geworfen." : b >= 5 ? "Ordentlich, da passt noch was." : "Da ist noch viel Platz." },
      { wer: an, was: "Quatsch", note: d, satz: d >= 8 ? "Schön verrückt!" : c("fisch") ? "Ein Fischstäbchen! Das ist Kunst!" : c("ente") ? "Die Ente macht das Outfit." : d >= 5 ? "Bunt! Aber noch zu brav." : "Zu brav! Mehr Quatsch!" },
    ];
  }
  function pulliFertig() {
    PU.ende = 6; pulliUI.classList.add("fertig"); PU.jury = pulliJury();
    uJury.innerHTML = ""; uJury.hidden = false; uKreuz.hidden = true;
    if (PU.feier <= PU.zeit) meldung("Modenschau!", PU.teile ? `Aylin zeigt ihren Pulli mit ${PU.teile} Teilen` : "Aylin zeigt ihren … sehr weißen Pulli");
    pulliAnzeige(); hudZeigen();
  }
  function pulliJuryKarte(i) {
    const j = PU.jury[i], k = document.createElement("div");
    Object.assign(k.style, { background: "rgb(247 241 230 / .96)", color: "#2a2448", borderRadius: "18px", padding: handy ? "6px 8px" : "8px 14px", minWidth: handy ? "88px" : "130px", maxWidth: handy ? "31%" : "210px",
      textAlign: "center", boxShadow: "0 8px 24px rgb(42 36 72 / .3)", font: "500 " + (handy ? 12 : 14) + "px Figtree, system-ui, sans-serif", lineHeight: "1.25" });
    k.innerHTML = `<div style="font-weight:600;color:#a8213f">${j.wer}</div><div>${j.was}</div><div style="font:300 ${handy ? 34 : 44}px/1.1 Figtree,system-ui,sans-serif">${String(j.note).replace(".", ",")}</div><div>${j.satz}</div>`;
    uJury.append(k); T.stern(i * 2);
    k.animate([{ transform: "rotateY(90deg) translateY(30px)", opacity: 0 }, { transform: "rotateY(0) translateY(0)", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.3,1.5,.5,1)" });
  }
  function pulliJuryErgebnis() {
    const summe = PU.jury.reduce((a, j) => a + j.note, 0), bonus = Math.round((summe - 3) * 20), st = Math.round((summe - 3) / 2);   // drei Einsen sind ein leerer Pulli
    punkte += bonus; sternZahl += st;
    if (summe >= 20) { T.rekord(); meldung(`Pulli des Jahres! ${String(summe).replace(".", ",")} Punkte`, `+${bonus} Punkte · +${st} ★`); }
    else meldung(`Jury: ${String(summe).replace(".", ",")} von 30`, `+${bonus} Punkte · +${st} ★ · weiter geht's`);
    hudZeigen();
  }
  function pulliBild(dt) {
    const t = performance.now() / 1000, ay = uAylin, LH = uSaal.LH, AZ = uSaal.AZ;
    // Aylin: Lage, Blickrichtung, Laufen, Posen
    const pl = PU.plan, renn = pl === "laufen";
    let blick = Math.PI, hueft = 0;
    if (renn) blick = Math.PI - Math.sign(PU.nach - PU.ax) * .75;
    else if (pl === "dreh") blick = PU.planZeit > .25 ? 0 : Math.PI;
    else if (pl === "tanz") { blick = Math.PI + Math.sin(t * 7) * .45; hueft = Math.sin(t * 7) * .06; }
    else if (pl === "schau") blick = Math.PI + Math.min(1, (6 - PU.ende) / 1.9) * Math.PI * 2;
    PU.blick += (blick - PU.blick) * Math.min(1, dt * (pl === "schau" ? 30 : 8));
    ay.gruppe.position.set(PU.ax + hueft, LH + (renn ? Math.abs(Math.sin(PU.lauf)) * .025 : 0), AZ);
    ay.gruppe.rotation.set(0, PU.blick, 0);
    if (ay.beine) ay.beine.forEach((b, i) => {
      const s = renn ? Math.sin(PU.lauf + i * Math.PI) : pl === "tanz" ? Math.sin(t * 7 + i * Math.PI) * .25 : 0;
      b.oben.rotation.x = s * .5; b.unten.rotation.x = renn ? -Math.max(0, -s) * .9 - .1 : pl === "tanz" ? -Math.max(0, s) * .6 : 0;
    });
    if (ay.arme) {
      const [l, r] = ay.arme;
      if (PU.au > 0 || PU.nies > .5) { l.oben.rotation.set(-.4, 0, .5); l.unten.rotation.set(-2.1, 0, 0); r.oben.rotation.set(-.4, 0, -.5); r.unten.rotation.set(-2.1, 0, 0); }
      else if (pl === "winken") { l.oben.rotation.set(0, 0, 2.5 + Math.sin(t * 9) * .3); l.unten.rotation.set(0, 0, .3); r.oben.rotation.set(0, 0, -.1); r.unten.rotation.set(0, 0, 0); }
      else if (pl === "pose" || pl === "schau") { l.oben.rotation.set(0, 0, .55); l.unten.rotation.set(-.3, 0, -1.6); r.oben.rotation.set(0, 0, -.55); r.unten.rotation.set(-.3, 0, 1.6); }
      else if (pl === "tanz") { const s = Math.sin(t * 7); l.oben.rotation.set(0, 0, 2.6 + s * .3); r.oben.rotation.set(0, 0, -2.6 + s * .3); l.unten.rotation.set(0, 0, .4); r.unten.rotation.set(0, 0, -.4); }
      else if (renn) { const s = Math.sin(PU.lauf); l.oben.rotation.set(-s * .5, 0, .12); r.oben.rotation.set(s * .5, 0, -.12); l.unten.rotation.set(-.5, 0, 0); r.unten.rotation.set(-.5, 0, 0); }
      else { l.oben.rotation.set(0, 0, .07); l.unten.rotation.set(0, 0, 0); r.oben.rotation.set(0, 0, -.07); r.unten.rotation.set(0, 0, 0); }
    }
    if (ay.kopf) {
      const nies = PU.nies > 0 && PU.nies < .5 ? Math.sin((.5 - PU.nies) / .5 * Math.PI) * .6 : PU.nies > .5 ? -.25 : 0;
      ay.kopf.rotation.set(nies + (PU.au > 0 ? .2 : 0), pl === "pose" ? Math.sin(t * 2) * .25 : 0, pl === "tanz" ? Math.sin(t * 7) * .15 : 0);
    }
    // Kamera vor dem Laufsteg; der Bildausschnitt reicht so weit, wie Aylin läuft
    // Beim Finale fährt sie an den Pulli heran, das Fließband sinkt aus dem Bild
    PU.nah += ((PU.ende || PU.ausblenden ? 1 : 0) - PU.nah) * Math.min(1, dt * 2.5);
    const hoch = PU.hoch, nah = PU.nah, abst = hoch ? 2.5 : 2.4, ky = LH + 1.45, kz = AZ + abst, weite = (hoch ? .6 : 1) + .4;
    const fov = Math.max(40, Math.min(80, 2 * Math.atan(weite * (1 - nah * (hoch ? .4 : .25)) / abst / kamera.aspect) * 180 / Math.PI));
    kamera.position.set(Math.sin(t * .4) * .03, ky - nah * .1, kz - nah * .3);
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .4; }
    kamera.lookAt(0, LH + 1.15 + nah * .14, AZ);
    kamera.fov += (fov - kamera.fov) * Math.min(1, dt * 6); kamera.updateProjectionMatrix();
    // Fließband unten im Bild, quer vor der Kamera
    const halb = kamera.fov / 2 * Math.PI / 180, runter = Math.atan(.3 / abst) + halb * .66, bd = hoch ? 1.15 : 1.2;
    uBand.gruppe.position.set(0, ky - Math.tan(runter) * bd - .1 - nah * 1.2, kz - bd); uBand.gruppe.visible = nah < .9;
    // Hinweis „Tipp auf Aylin!“: bis zum ersten Treffer; nach 5 Sekunden ohne Treffer zeigt er eine freie Stelle
    const zeigen = !PU.ende && !PU.ausblenden && (PU.teile === 0 || PU.zeit - PU.getroffen > 5) && pl !== "dreh";
    if (zeigen) {
      if (PU.teile && uHinweis.hidden) PU.frei = pulliFrei();
      uHinweis.lastChild.textContent = PU.teile ? "Hier ist noch Platz!" : handy ? "Tipp auf Aylin!" : "Klick auf Aylin!";
      uZ.set(PU.ax + (PU.teile ? PU.frei[0] : 0), LH + (PU.teile ? PU.frei[1] : 1), AZ + (PU.teile ? .1 : 0)).project(kamera);
      const rect = renderer.domElement.getBoundingClientRect(), hr = uHinweis.parentElement.getBoundingClientRect();
      uHinweis.style.transform = `translate(${rect.left - hr.left + (uZ.x + 1) / 2 * rect.width}px, ${rect.top - hr.top + (1 - uZ.y) / 2 * rect.height}px)`;
    }
    if (uHinweis.hidden === zeigen) uHinweis.hidden = !zeigen;
    // Zielring für die Tastatur
    if (PU.tasten && !PU.ende) {
      uKreuz.hidden = false; uZ.set(PU.zielX, LH + 1, AZ).project(kamera);
      const rect = renderer.domElement.getBoundingClientRect(), hr = uKreuz.parentElement.getBoundingClientRect();
      uKreuz.style.transform = `translate(${rect.left - hr.left + (uZ.x + 1) / 2 * rect.width}px, ${rect.top - hr.top + (1 - uZ.y) / 2 * rect.height}px)`;
    }
    UW.schritt(t);
    himmelKugel.position.copy(kamera.position); sonneZeigen();
    sonneDrehen(0, 1, true); schattenNachfuehren(0, AZ - 1);
    W.animieren(t); lichtSchritt(dt); sonderLicht("saal");
    teilchenSchritt(dt);
    zeichnen();
  }

  // ---------- Zusatzlevel: Tortenturm, Wolkenhüpfen, Farbenwind ----------
  // Jedes Level steht in einer eigenen Datei (lauf-turm.js, lauf-wolken.js, lauf-wind.js, lauf-knaeuel.js, lauf-enten.js, lauf-burg.js) und liefert bauen, beginnen, schritt, schluss, bild
  // und enden. Hier liegt, was alle gleich brauchen: Ein- und Ausblenden, Zeit, Anzeige, Licht. K ist ihr Zugang zum Spiel.
  const ZL = { an: null, alle: {}, fertig: {}, zeit: 0, intro: 0, ende: 0, ausblenden: 0, stufe: 0, feier: 0, danach: null, tat: false, spaet: ["wind", "knaeuel", "enten", "burg"] };   // spaet: werden erst nachgeladen
  let zusatzUI = null, zusatzK = null;
  function zusatzAufbauen(tm, wm) {
    const wo = new THREE.Vector3();
    zusatzK = {
      THREE, W, FW, T, kamera, renderer, handy, zufall, funkeln, R, get spieler() { return spieler; },
      spielt: () => zustand === "laeuft" && !ZL.ende && !ZL.ausblenden && ZL.intro <= 0,
      lenkt: () => zustand === "laeuft" && !ZL.ende && !ZL.ausblenden,   // auch schon im Vorspann
      get ziel() { return zusatzZielwert(); }, get stufe() { return ZL.stufe; },   // aktuelles Ziel (nach dem ersten das zweite), geschaffte Ziele
      // Die Zielfeier bleibt kurz stehen: kleine Zurufe fallen so lange weg, der Schlusstext kommt danach
      meldung(a, b) { if (ZL.feier > 0) { if (ZL.an && ZL.zeit >= ZL.an.dauer) ZL.danach = [a, b]; return; } meldung(a, b); },
      uhr: () => ZL.zeit, tastenX: () => FL.tasten.x, stossen(s) { wackeln = Math.max(wackeln, s); },
      // Daumenknüppel: der Finger darf überall liegen, gezogen wird die Richtung. Nach dem Loslassen geht es geradeaus weiter.
      knueppel() {
        let x = 0, y = 0, rx = 0, rz = -1;
        return { neu(a, b) { x = y = 0; rx = a; rz = b; }, loslassen() { x = y = 0; },
          ziehen(dx, breite, dy = 0) { x += dx; y += dy; const l = Math.hypot(x, y); if (l > 46) { x *= 46 / l; y *= 46 / l; } if (l > 9) { rx = x / Math.hypot(x, y); rz = y / Math.hypot(x, y); } },
          richtung() { const tx = FL.tasten.x, ty = FL.tasten.y; if (tx || ty) { const l = Math.hypot(tx, ty); rx = tx / l; rz = -ty / l; } return [rx, rz]; } };
      }, guete: () => qualitaet,
      lohn(p, s) { punkte += p; sternZahl += s; if (s) GE.freude = .4; },
      wackeln(dt) { if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .4; } },
      sichtfeld(fov, dt) { kamera.fov += (fov - kamera.fov) * Math.min(1, dt * 6); kamera.updateProjectionMatrix(); },
      // schwebende Punktzahl an einer Stelle der Welt
      zahl(text, ort, farbe) {
        wo.copy(ort).project(kamera); const z = document.createElement("div"); z.textContent = text; z.setAttribute("aria-hidden", "true");
        Object.assign(z.style, { position: "absolute", left: (wo.x + 1) * 50 + "%", top: (1 - wo.y) * 50 + "%", transform: "translate(-50%,-50%)", font: "700 " + (handy ? 24 : 32) + "px Figtree, system-ui, sans-serif", color: farbe, pointerEvents: "none", zIndex: "7", textShadow: "0 1px 2px rgb(42 36 72 / .9), 0 0 9px rgb(42 36 72 / .55)", whiteSpace: "nowrap" });
        blende.after(z);
        z.animate([{ transform: "translate(-50%,-50%) scale(.5)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.15)", opacity: 1, offset: .2 }, { transform: "translate(-50%,-240%) scale(1)", opacity: 0 }], { duration: 950, easing: "ease-out" }).onfinish = () => z.remove();
      },
      // Körperhaltung der eigenen Figur: steht, jubel, lauf, hoch (steigt), fallen
      haltung(art, t) {
        const s = Math.sin(t * 13), lauf = art === "lauf", luft = art === "hoch" || art === "fallen"; spieler.koerper.position.y = lauf ? Math.abs(Math.cos(t * 13)) * .06 : 0; spieler.koerper.rotation.set(lauf ? -.08 : 0, 0, lauf ? s * .04 : 0);
        spieler.hals.rotation.x = art === "hoch" ? .18 : art === "fallen" ? -.15 : Math.sin(t * 1.4) * .06;
        if (spieler.schwanz) spieler.schwanz.rotation.z = Math.sin(t * (art === "steht" ? 4 : 9)) * .4;
        if (zweiBeine(spieler)) {
          spieler.beine.forEach((b, i) => { if (lauf) { const w = i ? -s : s; b.oben.rotation.x = w * .85; b.unten.rotation.x = -Math.max(0, -w) * 1.1 - .1; return; } b.oben.rotation.x = art === "hoch" ? (i ? -.25 : .7) : art === "fallen" ? .45 + (i ? s : -s) * .25 : 0; b.unten.rotation.x = art === "hoch" ? (i ? -.35 : -1.1) : art === "fallen" ? -.7 : 0; });
          spieler.arme.forEach((a, i) => { const q = i ? 1 : -1; if (lauf) { a.oben.rotation.set((i ? s : -s) * .75, 0, q * .2); a.unten.rotation.set(.9, 0, 0); return; } const w = art === "jubel" ? 2.5 + s * .25 : art === "hoch" ? 2.1 : art === "fallen" ? 1.5 + s * .4 : .1; a.oben.rotation.set(0, 0, q * w); a.unten.rotation.set(art === "steht" ? .15 : 0, 0, art === "steht" ? 0 : q * .3); });
        } else spieler.beine.forEach((b, i) => { const vorn = i < 2; if (lauf) { const w = i === 0 || i === 3 ? s : -s; b.oben.rotation.x = w * .7; b.unten.rotation.x = -Math.max(0, -w) * .9; return; } b.oben.rotation.x = luft ? (vorn ? .7 : -.55) + s * .06 : art === "jubel" && i === 1 ? 1.05 + s * .3 : 0; b.unten.rotation.x = luft ? (vorn ? -1 : -.5) : art === "jubel" && i === 1 ? -1.1 : 0; });
      },
    };
    ZL.alle.turm = tm.turm(zusatzK); ZL.alle.wolken = wm.wolken(zusatzK);
    zusatzUI = document.createElement("div"); zusatzUI.className = "folie zusatz"; zusatzUI.hidden = true;
    zusatzUI.innerHTML = `<div class="fo-kopf"><div class="fo-balken"><i></i><span></span></div><div class="fo-zeit"></div></div><p class="fo-tipp" aria-hidden="true"><span></span></p>`;
    blende.after(zusatzUI);
    const tat = (e) => { if (ZL.an && (e.type !== "pointermove" || e.buttons || (e.pointerType === "mouse" && !ZL.an.nurGedrueckt))) ZL.tat = true; };
    for (const n of ["pointerdown", "pointermove"]) huelle.addEventListener(n, tat); addEventListener("keydown", tat);
    // Farbenwind ist groß und kommt erst nach, wenn das Spiel steht; bis dahin lässt die Walze es aus
    setTimeout(() => import("./lauf-wind.js?v=4").then(m => { ZL.alle.wind = m.wind(zusatzK); }).catch(e => console.error("Farbenwind", e)), 4000);
    setTimeout(() => Promise.all([import("./lauf-knaeuel.js?v=3"), import("./lauf-enten.js?v=3"), import("./lauf-burg.js?v=4")])
      .then(([k, e, b]) => { ZL.alle.knaeuel = k.knaeuel(zusatzK); ZL.alle.enten = e.enten(zusatzK); ZL.alle.burg = b.burg(zusatzK); }).catch(e => console.error("Zusatzlevel", e)), 2500);
  }
  function zusatzBauen(id) { const L = ZL.alle[id]; ZL.fertig[id] = true; L.gruppe.visible = false; L.bauen(); szene.add(L.gruppe); return L; }
  function zusatzStart(id) {
    const L = ZL.alle[id]; leuteBauen(id); FL.art = id; ZL.an = L;
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of [boden, ferneGruppe, W.luft]) o.visible = false;
    schattenF.visible = schattenA.visible = false; anja.gruppe.visible = false; sternchen.forEach(st => { st.visible = false; }); blase.visible = false;
    spieler.gruppe.visible = true; L.gruppe.visible = true;
    Object.assign(ZL, { zeit: 0, intro: 1.6, ende: 0, ausblenden: 0, stufe: 0, feier: 0, danach: null, tat: false });
    stimmungSetzen(); kamPos = null; wackeln = 0; L.beginnen();
    zusatzUI.querySelector(".fo-tipp span").textContent = L.tipp; zusatzUI.querySelector(".fo-tipp").style.opacity = "";
    zusatzUI.hidden = false; zusatzUI.classList.remove("fertig", "eilig"); zusatzAnzeige();
    T.welt(); T.musik(L.lied); meldung(...L.start);
  }
  function zusatzAus() {
    const L = ZL.an; if (!L) return;
    W.sonder.aus(); L.enden(); L.gruppe.visible = false; ZL.an = null; zusatzUI.hidden = true;
    const g = spieler.gruppe; g.visible = true; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1);
    spieler.koerper.position.set(0, 0, 0); spieler.koerper.rotation.set(0, 0, 0); spieler.hals.rotation.set(0, 0, 0);
    for (const l of [...spieler.beine, ...(zweiBeine(spieler) ? spieler.arme : [])]) { l.oben.rotation.set(0, 0, 0); l.unten.rotation.set(0, 0, 0); }
    for (const o of [boden, ferneGruppe]) o.visible = true;
    W.luft.visible = qualitaet < 3; for (const ab of abschnitte) ab.gruppe.visible = true;
    szene.fog.near = 45; szene.fog.far = 120;
  }
  // Level mit ziele: [erstes, zweites], wert(), zielText(stufe) und wahlweise zielOrt() bekommen Lohn und Fanfare in dem Moment, in dem das Ziel fällt
  const zusatzZielwert = () => { const z = ZL.an && ZL.an.ziele; return z ? z[Math.min(ZL.stufe, z.length - 1)] : 0; };
  function zusatzZiel() {
    const L = ZL.an; if (!L.ziele) return;
    while (ZL.stufe < L.ziele.length && L.wert() >= L.ziele[ZL.stufe]) {
      ZL.stufe++; ZL.feier = 1.6; zielFeiern(ZL.stufe, L.zielText(ZL.stufe));
      const ort = L.zielOrt && L.zielOrt(); if (ort) for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) funkeln(ort, f, 8);
    }
  }
  function zusatzAnzeige() {
    const rest = Math.max(0, ZL.an.dauer - ZL.zeit), setze = (e, s) => { if (e.textContent !== s) e.textContent = s; };
    setze(zusatzUI.querySelector(".fo-zeit"), String(Math.ceil(rest))); setze(zusatzUI.querySelector(".fo-balken span"), ZL.an.anzeige());
    zusatzUI.querySelector(".fo-balken i").style.transform = `scaleX(${ZL.an.ziele ? Math.min(1, ZL.an.wert() / zusatzZielwert()) : rest / ZL.an.dauer})`;   // der Balken füllt sich mit dem Ziel, die Zeit steht daneben
    zusatzUI.classList.toggle("eilig", rest < 6 && !ZL.ende);
    if (ZL.zeit > 6 && ZL.tat) zusatzUI.querySelector(".fo-tipp").style.opacity = 0;   // wer es verstanden hat, braucht den Tipp nicht mehr im Bild
  }
  function zusatzSchritt(dt) {
    const L = ZL.an; R.zeit += dt;
    if (ZL.feier > 0 && (ZL.feier -= dt) <= 0 && ZL.danach) { meldung(...ZL.danach); ZL.danach = null; }
    if (FL.abflug) { FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8); if (FL.abflug > 1.7) FL.abflug = 0; }
    if (ZL.ausblenden) {
      ZL.ausblenden += dt; blende.style.opacity = Math.min(1, ZL.ausblenden / .9); L.schritt(dt, false);
      if (ZL.ausblenden >= .9) { ZL.ausblenden = 0; flugLanden(); }
      return;
    }
    if (ZL.ende) { L.schritt(dt, false); ZL.ende -= dt; if (ZL.ende <= 0) { ZL.ende = 0; ZL.ausblenden = .001; T.abflug(); } return; }
    if (ZL.intro > 0) { ZL.intro -= dt; L.schritt(dt, false); zusatzAnzeige(); hudZeigen(); return; }
    ZL.zeit += dt; L.schritt(dt, true); zusatzZiel();
    if (ZL.zeit >= L.dauer || L.vorbei) { ZL.zeit = L.dauer; ZL.ende = L.schluss(ZL.stufe); zusatzZiel(); zusatzUI.classList.add("fertig"); }
    zusatzAnzeige(); hudZeigen();
  }
  function zusatzBild(dt) {
    const L = ZL.an, t = performance.now() / 1000;
    if (L.eigenesBild) { L.bild(dt, t); return; }
    L.bild(dt, t);
    himmelKugel.position.copy(kamera.position); sonneZeigen(); sonneDrehen(0, 1, true); schattenNachfuehren(0, 0);
    gesicht(dt, .5); W.animieren(t); lichtSchritt(dt); sonderLicht(L.licht, { hoch: L.hoch, weit: L.weit, ort: L.ort });
    teilchenSchritt(dt); zeichnen();
  }

  // ---------- Fröbeldorf: Gebäude, Bewohner und Bedienung stehen in lauf-dorf.js, hier nur Betreten, Licht und Bild ----------
  const DO = { an: false, m: null, laedt: false, neu: false }, dorfKnopf = $(".lauf-dorf-knopf");
  // Wünsche der Bewohner: nach jeder Runde geprüft, ab = nötige Herzen, damit die schweren erst später kommen. Kennungen nicht ändern (Spielstände).
  const DORF_WUENSCHE = [
    { id: "s20", text: "Sammle 20 Sterne in einer Runde.", lohn: 15, ab: 0, ok: () => sternZahl >= 20 }, { id: "m400", text: "Lauf 400 Meter in einer Runde.", lohn: 15, ab: 0, ok: () => strecke >= 400 },
    { id: "b1", text: "Schnapp dir einen Booster.", lohn: 15, ab: 0, ok: () => R.booster >= 1 }, { id: "w1", text: "Lauf bis zum Bauernhof.", lohn: 20, ab: 1, ok: () => R.welt >= 1 },
    { id: "s50", text: "Sammle 50 Sterne in einer Runde.", lohn: 30, ab: 2, ok: () => sternZahl >= 50 }, { id: "m900", text: "Lauf 900 Meter in einer Runde.", lohn: 30, ab: 2, ok: () => strecke >= 900 },
    { id: "b3", text: "Schnapp dir drei Booster in einer Runde.", lohn: 30, ab: 3, ok: () => R.booster >= 3 }, { id: "w2", text: "Lauf bis an den See.", lohn: 35, ab: 3, ok: () => R.welt >= 2 },
    { id: "f1", text: "Flieg in die Luftwelt.", lohn: 60, ab: 6, ok: () => R.fluege >= 1 }, { id: "w3", text: "Lauf bis in den Herbstwald.", lohn: 45, ab: 6, ok: () => R.welt >= 3 },
    { id: "s100", text: "Sammle 100 Sterne in einer Runde.", lohn: 60, ab: 8, ok: () => sternZahl >= 100 }, { id: "m1600", text: "Lauf 1600 Meter in einer Runde.", lohn: 60, ab: 8, ok: () => strecke >= 1600 },
  ];
  function dorfWunschPruefen() {
    const w = konto.dorf && konto.dorf.w; if (!w || w.ok || w.alt) return false; const q = DORF_WUENSCHE.find(q => q.id === w.id); if (!q || !q.ok()) return false;
    w.ok = true; schreib("froebelinchen-rennt-konto", konto); return true;
  }
  const dorfHeute = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const dorfMarke = () => { if (!dorfKnopf) return; const d = konto.dorf || {}, m = d.w && d.w.ok ? "♥\uFE0E" : !dorfBonus() || (d.ziel && konto.sterne >= d.ziel.p) || d.tag !== dorfHeute() ? "!" : ""; dorfKnopf.classList.toggle("wartet", !!m); dorfKnopf.dataset.marke = m; };   // Punkt am Knopf: ein Herz wartet, man kann bauen oder das Tagesgeschenk liegt bereit
  // Je Gebäudestufe 2 % mehr Sterne am Rundenende (BONUS in lauf-dorf.js); geht auch, ohne dass das Dorf geladen ist
  function dorfBonus() { const h = (konto.dorf && konto.dorf.h) || {}; return ["garten", "spielplatz", "teich", "cafe", "werkstatt", "baumhaus", "musik", "tiere", "ballon", "sternwarte"].reduce((n, k) => n + Math.max(0, Math.min(3, h[k] | 0)), 0) * .02; }
  async function dorfAuf() {
    if (DO.an || DO.laedt || (zustand !== "start" && zustand !== "aus")) return;
    DO.laedt = true;
    try {
      await laden(); T.start(); T.verlorenStop();
      if (!DO.m) {
        const m = await import("./lauf-dorf.js?v=10");
        DO.m = m.dorf({ THREE, W, LK, szene, rahmen, huelle, konto, handy, ton: T, kamera: () => kamera, figur: () => figur, name: (id) => (FIGUR_LISTE.find(f => f.id === id) || {}).name || "Hier", bewohner: () => FIGUR_LISTE.filter(f => frei(f.id) && gekauft(f.id)).map(f => f.id), gaeste: () => FIGUR_LISTE.filter(f => !(frei(f.id) && gekauft(f.id))).map(f => f.id), puff: dorfPuff,
          speichern: () => schreib("froebelinchen-rennt-konto", konto), verlassen: dorfAus, funken: dorfFunken, bodenEcken: LS.welt.ecken, wuensche: DORF_WUENSCHE, laufen: () => { dorfAus(); losKnopf.click(); } });
      }
      if (zustand !== "start" && zustand !== "aus") return;   // während des Ladens wurde schon losgelaufen
      if (RN.an) rennenAus();
      if (handy && !vollbild) vollbildAn();
      neu(); DO.an = DO.neu = true; DO.zeit = 0; if (handy) { dorfScharf(); LS.welt.setDeko([.8, .7, .4, .3][Math.min(3, qualitaet)]); } rahmen.classList.add("im-dorf"); ueber.hidden = true; T.musik(0);
      for (const ab of abschnitte) ab.gruppe.visible = false;
      for (const o of [spieler.gruppe, anja.gruppe, schattenF, schattenA, ...sternchen]) o.visible = false;
      LS.gabel.gruppe.visible = LS.spur.netz.visible = false; LS.sp.strecke = null; LS.sp.fahrt = LS.sp.rund = true; LK.streckeSetzen(DO.m.strecke, true); LK.LANDSCHAFTEN[0].sperre = DO.m.sperre;
      const d = new Date(), std = d.getHours() + d.getMinutes() / 60; tagUhr = std >= 21 || std < 6 ? 120 : std >= 17 || std < 7.5 ? 73 : 20;   // Tageslicht nach der Uhr des Spielers
      DO.m.auf();
    } finally { DO.laedt = false; }
  }
  function dorfAus() {
    if (!DO.an) return;
    DO.an = false; DO.m.zu(); rahmen.classList.remove("im-dorf"); T.musikStop(); delete LK.LANDSCHAFTEN[0].sperre;
    LS.gabel.gruppe.visible = LS.spur.netz.visible = true; LS.sp.sofort = LS.sp.fahrt = LS.sp.rund = false; spieler.gruppe.visible = true; if (kamera.view && kamera.view.enabled) kamera.clearViewOffset();
    if (handy) qualitaetSetzen(qualitaet, true); neu(); figurKnoepfeZeigen(); dorfMarke(); ueber.hidden = false; KONTO.nachsehen();
  }
  function dorfFunken(x, y, z, farben = ["#ffd24a", "#ff6a8c", "#6fd3c4", "#ffffff"], zahl = 26, kraft = 1) {
    for (let i = 0; i < zahl; i++) {
      const k = teilchenHolen("funke", farben[i % farben.length]), w = i * 2.4, v = (2 + Math.random() * 2.6) * kraft; k.position.set(x + Math.cos(w) * 1.4, y, z + Math.sin(w) * 1.4); k.scale.setScalar(.3 * kraft); szene.add(k);
      teilchen.push({ k, v: new THREE.Vector3(Math.cos(w) * v, 3.5 + Math.random() * 3, Math.sin(w) * v), t: 0, dauer: 1.1 + Math.random() * .5, schwer: 7 });
    }
  }
  function dorfPuff(x, y, z) { const k = teilchenHolen("dampf"); k.position.set(x, y, z); k.scale.setScalar(.25); szene.add(k); teilchen.push({ k, v: new THREE.Vector3(Math.random() * .3 - .15, .9, .1), t: 0, dauer: 1.3, wachsen: .7, alpha: .7 }); }
  // Im Dorf steht die Kamera nah an den Figuren und fast still: eigene Auflösung, fein anfangen und nur senken, wenn das Handy unter 25 Bilder fällt
  const DORF_PR = [2, 1.6, 1.25, 1]; let dorfPR = 0, dorfZeit = -2, dorfBilder = 0;
  function dorfScharf() { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DORF_PR[dorfPR])); groesse(); dorfZeit = -1.5; dorfBilder = 0; }
  function dorfMessen(dt) {
    if (dt > .3 || (dorfZeit += dt) < 0) return; dorfBilder++; if (dorfZeit < 2) return;
    const fps = dorfBilder / dorfZeit; dorfZeit = dorfBilder = 0; if (fps < 25 && dorfPR < DORF_PR.length - 1) { dorfPR++; dorfScharf(); }
  }
  function dorfBild(dt) {
    const zeit = performance.now() / 1000, m = DO.m, erst = DO.neu; DO.neu = false; landschaftAn(true);
    kamera.fov = kamera.aspect < .8 ? 68 : 58; kamera.updateProjectionMatrix();
    const echt = zeit - (DO.zeit || zeit); DO.zeit = zeit; dorfMessen(echt); m.schritt(dt, zeit, kamera); const p = m.mitte; spieler.gruppe.position.copy(p);
    W.zoneSchritt(dt); W.animieren(zeit); lichtSchritt(erst ? 9 : dt);
    sonneDrehen(0, dt, erst); LK.sonne(0); W.stil.welt.copy(LK.U.uSun.value); schattenNachfuehren(p.x + Math.sin(m.dreh()) * 8, p.z + Math.cos(m.dreh()) * 8, p.y);
    LS.sp.t = 40 + p.z - kamera.position.z; LS.sp.h = 0; LS.sp.yaw = m.dreh(); LS.sp.sofort = erst;   // die Lage bleibt fest, sonst würden Bäume beim Zurückwischen umziehen
    landschaftSchritt(dt, p.x, p.y, p.z, erst); LS.sp.sofort = false;
    W.wetterSchritt(dt, kamera.position, zeit, 0, 0); teilchenSchritt(dt); zeichnen(); m.nachBild(dt, kamera);
  }
  // Auf einem anderen Gerät wurde weitergespielt: den zusammengeführten Stand übernehmen. konto und konto.dorf behalten ihre Objekte, das Dorf hält sie fest.
  KONTO.beiNeuem((s) => {
    const dorf = konto.dorf, neu = JSON.parse(JSON.stringify(s.konto || {})); Object.assign(konto, neu);
    if (dorf && typeof dorf === "object") konto.dorf = Object.assign(dorf, neu.dorf || {});
    for (const k of ["figuren", "besitz", "an"]) if (!Array.isArray(konto[k])) konto[k] = []; konto.sterne = +konto.sterne || 0;
    rekord = Math.max(rekord, +s.rekord || 0); erfahrung = +s.erfahrung || 0; if (Array.isArray(s.aufgaben)) erledigt = [...s.aufgaben]; tutorialFertig = tutorialFertig || !!s.tutorial;
    if (AB.karte) AB.m.zeigen();
    if (zustand === "laeuft" || zustand === "pause") return;   // die Anzeigen im Menü kommen am Rundenende von selbst
    aufgabenZeigen(); stufeZeigen(erfahrung); figurKnoepfeZeigen(); dorfMarke();
  }, () => !DO.an);                                     // im Dorf nicht, dort wird gerade gebaut
  if (dorfKnopf) { dorfKnopf.hidden = false; dorfMarke(); dorfKnopf.addEventListener("click", dorfAuf); }

  // ---------- Abenteuer: Karte, feste Strecken, Endgegner und Filmszenen stehen in lauf-abenteuer.js, hier nur die Anschlüsse ----------
  // AB.an = laufende Strecke, AB.karte = Karte oder Filmszene zu sehen (eigene Bühne statt der Landschaft)
  const abenteuerKnopf = $(".lauf-abenteuer-knopf"), zurKarte = document.createElement("button");
  zurKarte.type = "button"; zurKarte.className = "pill ghost"; zurKarte.textContent = "Zur Karte"; zurKarte.hidden = true; pauseFeld.append(zurKarte);
  const AB_STIMMUNG = { farbe: "#fffaf0", saett: 1.1, kontrast: 1.1, glanz: .35, licht: 1.9, himmel: .9 };
  function abenteuerVorrat() {
    return { THREE, W, LK, T, S, R, SPUR, H, handy, rahmen, huelle, szene, konto, punkt, wegYaw, winkel, funkeln, meldung, dampf: dorfPuff, konfetti: dorfFunken,
      get spieler() { return spieler; }, get kamera() { return kamera; }, get abschnitte() { return abschnitte; }, get hindernisse() { return hindernisse; }, get sterne() { return sternZahl; }, get tempo() { return tempo; },
      figur: () => figur, name: NAME, jagd: JAGD, verfolgerBauen, zufall: () => RZ(), schutz: (s) => { RE.schutz = Math.max(RE.schutz, s); }, geschuetzt: () => RE.schutz > 0, freude(s) { GE.freude = s; }, jubel(s) { GE.jubel = s; },
      wackeln(s) { wackeln = Math.max(wackeln, s); }, bremsen(f) { tempo = Math.max(START_TEMPO * .8, tempo * f); }, stolpern, komboWeg, hindernis: (ab, s, setze, typ, ohne) => hindernisNeu(ab, s, setze, .15, null, typ, ohne),
      setze(ab, obj, s, x, y = 0, extra = 0) { const [px, pz] = punkt(ab, s, x); obj.position.set(px, y + wegY(pz), pz); obj.rotation.y = wegYaw(ab) + extra; ab.gruppe.add(obj); return obj; },
      stern(ab, s, sp, h = .9) { const m = this.setze(ab, W.toertchen(), s, sp * SPUR, h); sterne.push({ nr: ab.nr, s, spur: sp, h, mesh: m, weg: false }); },
      blende(w) { blende.style.opacity = w; }, waermen(g) { g.traverse(o => { if (o.material && o.geometry) WARM.liste.unshift(o); }); },
      speichern: () => schreib("froebelinchen-rennt-konto", konto), los: abenteuerLos, schluss: abenteuerSchluss, zu: abenteuerZu, dorf() { abenteuerZu(); dorfAuf(); } };
  }
  function abenteuerBuehne(an) {                         // Landschaft und alles vom Lauf aus dem Bild nehmen
    for (const ab of abschnitte) ab.gruppe.visible = !an;
    for (const o of [boden, ferneGruppe]) o.visible = !an;
    W.luft.visible = !an && qualitaet < 3;
    if (an) { schattenF.visible = schattenA.visible = anja.gruppe.visible = blase.visible = false; sternchen.forEach(st => { st.visible = false; }); wackeln = 0; }
    else { W.sonder.aus(); if (kamera.view && kamera.view.enabled) kamera.clearViewOffset(); szene.fog.near = 45; szene.fog.far = 120; }
    kamPos = null; const g = spieler.gruppe; g.visible = true; g.scale.setScalar(1); g.rotation.set(0, 0, 0); spieler.koerper.position.set(0, 0, 0); spieler.koerper.rotation.set(0, 0, 0); spieler.hals.rotation.set(0, 0, 0);
    for (const l of [...spieler.beine, ...(zweiBeine(spieler) ? spieler.arme : [])]) { l.oben.rotation.set(0, 0, 0); l.unten.rotation.set(0, 0, 0); }
  }
  async function abenteuerAuf() {
    if (AB.karte || AB.laedt || DO.an || (zustand !== "start" && zustand !== "aus")) return;
    AB.laedt = true;
    try {
      if (handy && !vollbild) vollbildAn();
      await laden(); T.start(); T.verlorenStop();
      if (!AB.m) { const m = await import("./lauf-abenteuer.js?v=3"); AB.m = m.abenteuer(abenteuerVorrat()); }
      if (zustand !== "start" && zustand !== "aus") return;
      if (RN.an) rennenAus();
      zustand = "aus"; AB.an = null; neu(); abenteuerKarte(null);
    } finally { AB.laedt = false; }
  }
  function abenteuerKarte(erg) { AB.karte = true; abenteuerBuehne(true); ueber.hidden = true; topFeld.hidden = true; eintragForm.hidden = true; rahmen.classList.add("im-abenteuer"); stimmungSetzen(true); T.musik(12); AB.m.auf(erg); }
  function abenteuerLos(strecke) {
    rahmen.classList.remove("im-abenteuer");
    AB.karte = false; abenteuerBuehne(false); AB.an = strecke; neu(); zustand = "laeuft"; window.froebelAktiv = "lauf"; uhr.getDelta(); zurKarte.hidden = false; T.musik(aktuelleMusik());
  }
  // Ende einer Strecke, geschafft oder nicht: Sterne und Erfahrung gutschreiben, Rekord und Bestenliste bleiben außen vor
  function abenteuerSchluss(erg) {
    zustand = "aus"; window.froebelAktiv = null; T.musikStop(); warnung.classList.remove("an"); pauseFeld.hidden = true; zurKarte.hidden = true; wackeln = 0; schlussSzene = null;
    const p = Math.floor(punkte), plus = Math.round(sternZahl * dorfBonus()); konto.sterne += sternZahl + plus; erg.sterne = sternZahl + plus; AB.m.werten(erg);
    schreib("froebelinchen-rennt-konto", konto); stufeNachRunde(p);
    if (erg.gewonnen && !tutorialFertig) { tutorialFertig = true; ueber.classList.remove("neuling"); schreib("froebelinchen-rennt-tutorial", true); }   // wer eine Strecke geschafft hat, braucht keine Tipps mehr
    AB.an = null; neu(); abenteuerKarte(erg);
  }
  function abenteuerZu() {
    if (!AB.karte) return;
    AB.karte = false; AB.m.zu(); abenteuerBuehne(false); rahmen.classList.remove("im-abenteuer"); T.musikStop(); blende.style.opacity = 0; stimmungSetzen(true); neu(); figurKnoepfeZeigen(); dorfMarke(); ueber.hidden = false; KONTO.nachsehen();
  }
  function abenteuerBild(dt) {
    const t = performance.now() / 1000; landschaftAn(false); AB.m.bild(dt, t, kamera);
    himmelKugel.position.copy(kamera.position); sonneZeigen(); sonneDrehen(0, 1, true); schattenNachfuehren(0, 0);
    gesicht(dt, .5); W.animieren(t); lichtSchritt(dt); sonderLicht("park", AB.m.licht); teilchenSchritt(dt); zeichnen();
  }
  zurKarte.addEventListener("click", () => { if (AB.an && zustand === "pause") abenteuerSchluss({ strecke: AB.an, kerzen: 0, grund: "" }); });
  if (abenteuerKnopf) abenteuerKnopf.addEventListener("click", abenteuerAuf);

  // ---------- Level 2: Luftwelt ----------
  // Ab 3000 Punkten fliegt Fröbelinchen eine Minute lang in ihrem Spielzeug-Flugzeug nach Norden (-z). Finger ziehen bzw. Pfeiltasten lenken
  // frei nach links, rechts, oben und unten. Durch Ringe fliegen gibt Punkte; Ballons, Gewitterwolken und Vögel bringen sie
  // ins Trudeln, dann holt Anja in ihrem eigenen Flieger auf (wie das Stolpern am Boden).
  // Abstand bis zur nächsten Sonderphase: die erste kommt schon nach gut einer Minute, damit jede Runde etwas erlebt. Danach alle 3000 Punkte.
  const PHASEN_ABSTAND = [1000, 1200, 2500, 2500];
  const FLUG_AB = 3000, FLUG_DAUER = 30, FX = 7, FY0 = 3, FY1 = 13;   // jede Luftwelt und Bootsfahrt 30 Sekunden, eine Minute war dem Nutzer zu lang
  const WASSER_Y = .2;
  const SCHLITTEN_Y = 0, SCHLITTEN_ERSTE = 40, SCHLITTEN_WEITERE = 30, SCHLITTEN_GRUND = 19, SCHLITTEN_MIN = 14, SCHLITTEN_MAX = 32;   // Tempo in m/s                              // Höhe des Boots über dem Wasser (Wasser bei y = 0)
  const FL = { art: "folie", naechsteArt: "folie", phaseNr: 0, an: false, abflug: 0, x: 0, y: 7, z: 0, zx: 0, zy: 7, v: 18, neig: 0, nick: 0, naechst: 0, strecke: 0, trudeln: 0,
    regenbogen: 0, objekte: [], tasten: { x: 0, y: 0 }, ax: 0, ay: 7, ab: 3000, zeit: 0, landung: 0, rueck: 0, gewarnt: false };
  // Ziele je Fahrt: erstes und zweites. Gezählt werden Ringe, Sterne und Tore, FL.gesamt sind alle, an denen man vorbeikam
  const FLUG_ZIELE = { luft: [5, 6], wasser: [40, 48], schlitten: [16, 20], schlittenLang: [20, 25] };
  const FLUG_WORT = { luft: ["Ringe", "Ringen", "Ring"], wasser: ["Sterne", "Sternen", "Stern"], schlitten: ["Tore", "Toren", "Tor"] };
  const FLUG_KNAPP = { luft: 1, wasser: 8, schlitten: 3 };   // so viel ist in den letzten vier Sekunden noch zu schaffen
  const flugZiele = () => FLUG_ZIELE[FL.art === "schlitten" && FL.dauer > SCHLITTEN_WEITERE ? "schlittenLang" : FL.art];
  let flugUI = null;
  let bootSpur, schlittenSpuren = [], alleSpuren = [], spurPunkt = null;
  let FW, flieger, anjaFlieger, flugGruppe, blende, boot, anjaBoot, schlitten, anjaSchlitten;
  const fahrzeug = () => FL.art === "wasser" ? boot : FL.art === "schlitten" ? schlitten : flieger;
  const anjaFahrzeug = () => FL.art === "wasser" ? anjaBoot : FL.art === "schlitten" ? anjaSchlitten : anjaFlieger;
  const WINTER = () => W.zonen.findIndex(z => z.hecke === "schnee");
  const zoneMusik = () => W.zonen[aktZone].musik ?? aktZone;
  const aktuelleMusik = () => AB.an ? AB.an.lied ?? zoneMusik() : DU.an || FO.an ? 1 : BU.an ? 9 : PF.an || PU.an ? 6 : ZL.an ? ZL.an.lied : FL.an ? flugMusik() : zoneMusik();   // nach der Pause dasselbe Lied wie vorher
  const flugMusik = () => FL.art === "schlitten" ? 7 : FL.art === "wasser" ? 2 : 6;
  const tempoKmh = () => Math.round(FL.v * 2.6);
  const cockpitOrt = () => FL.art === "luft" && W.weihnachten ? "schlitten" : FL.art;   // Weihnachten: im Flug sitzt man im Rentierschlitten
  function flugAufbauen(modul) {
    FW = modul.flugWelt(THREE, W);
    flieger = FW.flieger(false); anjaFlieger = FW.flieger(true); flugGruppe = new THREE.Group();
    anjaFlieger.gruppe.scale.setScalar(.8);
    if (W.weihnachten) anjaFlieger.gruppe.traverse(o => { o.castShadow = false; });   // zwei Rentiergespanne: das zweite ohne Schatten, sonst zu viele Dreiecke fürs Handy
    bootSpur = FW.kielwasser(); schlittenSpuren = FW.kufenspuren(); alleSpuren = [bootSpur, ...schlittenSpuren]; spurPunkt = new THREE.Vector3();
    for (const sp of alleSpuren) szene.add(sp.mesh);
    szene.add(FW.schwarm); FW.schwarm.visible = false;
    boot = FW.boot(false); anjaBoot = FW.boot(true); anjaBoot.gruppe.scale.setScalar(.85);
    schlitten = FW.schlitten(false); anjaSchlitten = FW.schlitten(true); anjaSchlitten.gruppe.scale.setScalar(.9);
    for (const o of [flieger.gruppe, anjaFlieger.gruppe, flugGruppe, boot.gruppe, anjaBoot.gruppe, schlitten.gruppe, anjaSchlitten.gruppe]) { o.visible = false; szene.add(o); }
    blende = document.createElement("div");
    blende.style.cssText = "position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none";
    renderer.domElement.after(blende);                  // direkt über dem Bild, Anzeigen und Meldungen bleiben darüber sichtbar
    flugUI = document.createElement("div"); flugUI.className = "folie flug"; flugUI.hidden = true;
    flugUI.innerHTML = `<div class="fo-kopf"><div class="fo-balken"><i></i><span></span></div><div class="fo-zeit"></div></div>`;
    blende.after(flugUI);
  }
  const flugErgebnis = () => `${FL.wert} von ${FL.gesamt} ${FLUG_WORT[FL.art][1]}`;
  function flugAnzeige() {
    const ziel = flugZiele()[Math.min(FL.stufe, 1)], wort = FLUG_WORT[FL.art][0], rest = Math.max(0, FL.dauer - FL.zeit), setze = (e, s) => { if (e.textContent !== s) e.textContent = s; };
    setze(flugUI.querySelector(".fo-balken span"), FL.landung ? flugErgebnis() : FL.stufe < 2 ? `${FL.wert} / ${ziel} ${wort}` : `${FL.wert} ${wort}`);
    setze(flugUI.querySelector(".fo-zeit"), String(Math.ceil(rest)));
    flugUI.querySelector(".fo-balken i").style.transform = `scaleX(${Math.min(1, FL.wert / ziel)})`;
    flugUI.classList.toggle("eilig", rest < 6 && !FL.landung);
  }
  const flugFeiert = () => FL.zeit - FL.feier < 2.2;     // solange die Zielmeldung steht, redet nichts Unwichtiges dazwischen
  // Ring, Stern oder Tor geschafft. Beim Landen zählt nichts mehr, sonst ginge die Zielmeldung in der Landemeldung unter
  function flugZaehlen() {
    if (FL.landung) return;
    FL.wert++;
    if (FL.stufe < 2 && FL.wert >= flugZiele()[FL.stufe]) {
      FL.stufe++; FL.feier = FL.zeit; zielFeiern(FL.stufe, FL.stufe === 1 ? `${FL.wert} ${FLUG_WORT[FL.art][0]}! Schaffst du ${flugZiele()[1]}?` : `Super, sogar ${FL.wert} ${FLUG_WORT[FL.art][0]}!`);
      for (const f of ["#ffd54a", "#ff7aa2", "#6ec6ff"]) funkeln(fahrzeug().gruppe.position, f, 8);
    }
  }
  function flugStart(art) {
    FL.art = art || FL.naechsteArt; FL.an = true; R.flug = 1;
    const ski = FL.art === "schlitten", nass = FL.art === "wasser", unten = nass || ski;
    if (ski) { R.schlitten++; FL.rest = FL.ab - punkte; } else if (nass) R.boote++; else R.fluege++;
    FL.dauer = ski ? (R.schlitten === 1 ? SCHLITTEN_ERSTE : SCHLITTEN_WEITERE) : FLUG_DAUER;
    for (const ab of abschnitte) ab.gruppe.visible = false;
    for (const o of ski ? [boden, ferneGruppe] : W.weihnachten ? [boden, ferneGruppe] : [boden, ferneGruppe, W.luft]) o.visible = false;   // Weihnachten: auch beim Fliegen schneit es   // auf dem Schlitten bleiben Schneeboden und Schneefall
    for (const o of [fahrzeug().gruppe, anjaFahrzeug().gruppe, flugGruppe]) o.visible = true;
    flugLandschaftAn(FL.art);
    for (const sp of alleSpuren) { sp.reset(); sp.mesh.visible = sp === bootSpur ? nass : ski; }
    const y0 = ski ? SCHLITTEN_Y : nass ? WASSER_Y : 7;
    Object.assign(FL, { torX: 0, torZ: null, torSeite: 1, torNr: 0, serie: 0, reihe: 0, wert: 0, gesamt: 0, stufe: 0, feier: -9 });
    Object.assign(FL, { x: 0, y: y0, z: 0, zx: 0, zy: y0, v: ski ? Math.max(SCHLITTEN_GRUND, tempo) : nass ? Math.max(16, tempo) : Math.max(18, tempo), neig: 0, nick: 0, naechst: -45, strecke: 0, trudeln: 0, regenbogen: 250, ax: 0, ay: y0, zeit: 0, landung: 0, gewarnt: false });
    // Fröbelinchen sitzt im Cockpit (Beine im Rumpf versteckt), Anja genauso in ihrem rosa Flieger
    const [cy, cz, cs] = spieler.cockpit;
    fahrzeug().sitz.add(spieler.gruppe); spieler.gruppe.position.set(0, cy, cz); spieler.gruppe.rotation.set(0, 0, 0); spieler.gruppe.scale.setScalar(cs);
    spieler.koerper.position.y = 0; spieler.beine.forEach(b => { b.oben.visible = false; });
    blase.scale.setScalar(2.3 / spieler.cockpit[2]); blase.position.y = .6;
    FW.insCockpit(spieler, cockpitOrt()); const sk = spieler.gruppe.scale.x; blase.scale.setScalar(2.3 / sk); blase.position.y = (-.1 - spieler.gruppe.position.y) / sk;
    anjaFahrzeug().sitz.add(anja.gruppe); anja.gruppe.visible = true; anja.gruppe.position.set(0, -.75, .25);   // sichtbar: in der Laufwelt war sie evtl. gerade ausgeblendet anja.gruppe.rotation.set(0, 0, 0);
    anja.k.rotation.x = 0; anja.k.position.y = 0; anja.beine.forEach(b => { b.oben.visible = false; });
    FW.insCockpit(anja, cockpitOrt()); anjaSchatten(false);
    sternchen.forEach(st => { st.visible = false; });
    B.schubs = null; Object.assign(A, { nah: false, zeit: 0, abstand: 18, bis: 8 });
    szene.fog.near = 55; szene.fog.far = 165;
    stimmungSetzen(); schattenF.visible = schattenA.visible = false;
    while (FL.naechst > -170) reiheNeu();
    FW.schwarm.visible = true; kamPos = null; wackeln = 0;
    T.welt(); T.musik(flugMusik());
    flugUI.hidden = false; flugAnzeige();
    const ziel = flugZiele()[0];
    if (ski) meldung("Schlittenfahrt!", `${handy ? "Zieh nach links und rechts" : "Lenk mit ← und →"} und fahr durch ${ziel} Tore`);
    else if (nass) meldung("Bootsfahrt!", `${handy ? "Zieh nach links und rechts" : "Lenk mit ← und →"} und sammle ${ziel} Sterne`);
    else meldung("Luftwelt!", `${handy ? "Zieh mit dem Finger" : "Lenk mit den Pfeiltasten"} und flieg durch ${ziel} Ringe`);
  }
  // Anja sitzt im Fahrzeug, dessen Schatten reicht
  const anjaSchatten = (an) => { for (const k of anja.gruppe.children) if (k.isSkinnedMesh) k.castShadow = an; };
  function flugAus() {
    if (!FW) return;
    flugUI.hidden = true;
    if (FL.an) {
      flugLandschaftAus();
      szene.add(spieler.gruppe, anja.gruppe); FW.ausCockpit(spieler); FW.ausCockpit(anja); anjaSchatten(true);
      spieler.gruppe.position.set(0, 0, 0); spieler.gruppe.rotation.set(0, 0, 0); spieler.beine.forEach(b => { b.oben.visible = true; });
      anja.gruppe.position.set(0, 0, 0); anja.gruppe.rotation.set(0, 0, 0); anja.beine.forEach(b => { b.oben.visible = true; });
      spieler.gruppe.scale.setScalar(1); blasePassen(1);
      for (const o of [boden, ferneGruppe]) o.visible = true;
      W.luft.visible = qualitaet < 3;
      szene.fog.near = 45; szene.fog.far = 120;
    }
    for (const o of FL.objekte) { flugGruppe.remove(o.mesh); W.entsorgen(o.mesh); }
    for (const o of [flieger.gruppe, anjaFlieger.gruppe, flugGruppe, boot.gruppe, anjaBoot.gruppe, schlitten.gruppe, anjaSchlitten.gruppe]) o.visible = false;
    for (const sp of alleSpuren) sp.mesh.visible = false;
    FL.objekte = []; FL.an = false; FW.schwarm.visible = false; FL.abflug = 0; FL.landung = 0; blende.style.opacity = 0;
  }
  // Nach einer Minute: weiß überblenden und in der Laufwelt auf einem neuen Wegstück weiterrennen
  function flugLanden() {
    if (ZA) ZA.gelandet();
    duellAus(); folieAus(); bueroAus(); pfeileAus(); pulliAus(); zusatzAus(); flugAus();
    for (const ab of abschnitte) { szene.remove(ab.gruppe); W.entsorgen(ab.gruppe); }
    abschnitte = []; hindernisse = []; sterne = []; booster = [];
    if (B.schubs) { B.schubs = null; B.ruhe = 10; }     // ein angefangener Schubser gilt als geschafft
    startNr = S.idx + 1;
    Object.assign(S, { idx: startNr, s: 0, spur: 0, x: 0, y: 0, vy: 0, duck: 0, abbiegen: 0, stolper: 0, sprungPuffer: 0, eis: 0, lande: 0 });
    while (abschnitte.length < 4) abschnittNeu();
    streckeNeu(abschnitte, true);
    aktZone = abschnitte[0].zone; W.zoneWechsel(aktZone, true); stimmungSetzen();
    Object.assign(A, { nah: false, zeit: 0, abstand: 18, bis: 8 });
    kamYaw = 0; kamPos = null;
    const warSki = FL.art === "schlitten", ergebnis = FLUG_WORT[FL.art] && flugErgebnis() + (FL.stufe ? "!" : "");
    if (!warSki) FL.phaseNr++;
    const bisNaechste = warSki ? Math.max(500, Math.round(FL.rest)) : PHASEN_ABSTAND[FL.phaseNr] ?? FLUG_AB;
    FL.ab = Math.floor(punkte) + bisNaechste;      // gezählt werden die zu Fuß gesammelten Punkte
    const FOLGE = ["folie", "luft", "pfeile", "wasser", "duell", "buero", "pulli", "turm", "wolken", "wind"];
    if (!warSki) FL.naechsteArt = FOLGE[(FOLGE.indexOf(FL.art) + 1) % FOLGE.length];
    FL.schlittenBei = 0;
    FL.rueck = .001; if (ergebnis) FL.gelandet = R.zeit; blende.style.opacity = 1;
    T.welt(); T.musik(zoneMusik());
    meldung(ergebnis || "Weiter geht's!",   // nach Flug, Boot und Schlitten steht hier gleich das Ergebnis
      `${W.zonen[aktZone].name} · 🎰 nächstes Sonderlevel in ${bisNaechste.toLocaleString("de-DE")} Punkten`);
  }

  // Eine „Reihe“ im Himmel: Ring mit Sternenspur, Sternenbogen oder Hindernisse; dazu Inseln und Wolken am Rand
  function flugObjekt(typ, mesh, x, y, z, mehr = {}) {
    if (typ === "booster" && FL.art !== "schlitten") mesh.traverse(k => { k.castShadow = false; });
    mesh.position.set(x, y + LS.flug.hoeheBei(x, z), z); flugGruppe.add(mesh);   // am Schlittenhang auf dem Schnee, gerechnet wird mit y
    const o = { typ, mesh, x, y, z, y0: y, ph: Math.random() * 6, weg: false, getroffen: false, ...mehr };
    FL.objekte.push(o); return o;
  }
  function flugStern(x, y, z) { const m = FW.stern(); m.scale.setScalar(1.5);   // in der Luftwelt Sterne mit dunklem Rand: vor dem hellen Himmel gut zu sehen
    return flugObjekt("stern", m, x, y, z); }
  // Eine Reihe auf dem Wasser: Sternenspur oder Pylonen (als Reihe mit Lücke oder als kleine Gruppe), Booster, Inseln und Bojen am Rand
  function reiheWasser() {
    const z = FL.naechst, schwer = Math.min(1, FL.strecke / 3000 + schwerStufe() * .1), Y = WASSER_Y + .9;
    const rx = () => zufall(-FX + 1, FX - 1), klemmX = (x) => Math.max(-FX, Math.min(FX, x));
    if (FL.reihe++ % 3 === 1) {                          // jede dritte Reihe eine Sternenspur, damit jede Fahrt ähnlich viele Sterne hat
      const x0 = rx(), w = zufall(0, 6), welle = Math.random() < .55;
      for (let i = 0; i < 7; i++) flugStern(welle ? klemmX(x0 + Math.sin(w + i * .7) * 2.6) : x0, Y, z - i * 2.6);
    } else if (Math.random() < .5 + schwer * .2) {
      // locker verteilte Pylonen statt einer Wand: 2–3 Stück mit mindestens 4 m Abstand und leicht versetzt, es gibt immer mehrere Durchfahrten
      const reihen = 1 + (Math.random() < schwer * .5 ? 1 : 0);
      for (let j = 0; j < reihen; j++) {
        const zr = z - j * 15, n = 2 + (Math.random() < .3 + schwer * .4 ? 1 : 0), xs = [];
        for (let v = 0; v < 40 && xs.length < n; v++) { const x = zufall(-FX + .5, FX - .5); if (xs.every(a => Math.abs(a - x) >= 4)) xs.push(x); }
        xs.sort((a, b) => a - b).forEach(x => flugObjekt("pylon", FW.pylone(), x, 0, zr - zufall(0, 2.5), { r: 1.15, tiefe: .8 }));
        const rand = [-FX, ...xs, FX]; let lx = 0, lb = 0;          // Belohnung in der breitesten Lücke
        for (let i = 0; i < rand.length - 1; i++) if (rand[i + 1] - rand[i] > lb) { lb = rand[i + 1] - rand[i]; lx = (rand[i] + rand[i + 1]) / 2; }
        flugStern(lx, Y, zr + 3);
      }
    } else {
      const n = 2 + Math.floor(Math.random() * (2 + schwer * 2));
      for (let i = 0; i < n; i++) flugObjekt("pylon", FW.pylone(), rx(), 0, z - i * zufall(3, 6), { r: 1.15, tiefe: .8 });
    }
    if (Math.random() < .14) {
      const typ = flugBooster(), m = W.booster(typ); m.scale.setScalar(1.5);
      flugObjekt("booster", m, rx(), Y + .2, z - 9, { art: typ });
    }
    for (const seite of [-1, 1]) {
      if (Math.random() < .5) flugObjekt("deko", FW.boje(), seite * zufall(FX + 2.5, FX + 8), 0, z + zufall(-8, 8), { boje: true });
    }
    if (-z > FL.regenbogen) { FL.regenbogen += 1600; flugObjekt("deko", FW.regenbogen(), 0, -2, z - 60); }
    FL.naechst -= Math.max(14, FL.v) + zufall(2, 8) * (1.2 - schwer);
  }
  // Eine Reihe am Hang: Slalomtor abwechselnd links und rechts, Sterne auf der Linie dorthin, Schneemänner außen am Rand der Spur
  function reiheSchlitten() {
    const z = FL.naechst, schwer = Math.min(1, FL.strecke / 2500 + schwerStufe() * .1), Y = .9;
    const b = 4.2 - schwer, grenze = FX - b / 2 - .3;
    FL.torSeite = -FL.torSeite; FL.torNr++;
    const x = FL.torSeite * zufall(1.2, grenze), blau = FL.torNr % 2 === 0;
    const vorX = FL.torX, vorZ = FL.torZ ?? z + 20;
    flugObjekt("tor", FW.tor(blau, b), x, 0, z, { b, blau });
    if (Math.random() < .65) for (let i = 1; i <= 3; i++) { const f = i / 4; flugStern(vorX + (x - vorX) * f, Y, vorZ + (z - vorZ) * f); }
    if (Math.random() < .2 + schwer * .35) {           // wer zu weit ausholt, fährt in den Schneemann
      const s = wahl([-1, 1]), mx = s * Math.min(FX + .8, Math.max(s * vorX, s * x) + zufall(2.4, 3.4));
      flugObjekt("schneemann", W.schneemann(), mx, 0, (vorZ + z) / 2, { r: 1, tiefe: .8 });
    }
    if (Math.random() < .1) {
      const typ = flugBooster(), m = W.booster(typ); m.scale.setScalar(1.5);
      flugObjekt("booster", m, (vorX + x) / 2, Y + .2, (vorZ + z) / 2 - 3, { art: typ });
    }
    FL.torX = x; FL.torZ = z;
    FL.naechst -= Math.max(18, FL.v * 1.2) + zufall(0, 4) * (1.2 - schwer);
  }
  function torPruefen(o, faktor, unverwundbar) {
    const dx = Math.abs(FL.x - o.x); if (!FL.landung) FL.gesamt++;
    if (dx < o.b / 2 - .3) {                            // sauber durchs Tor: Punkte und mehr Tempo
      R.tore++; FL.serie++; FL.v = Math.min(SCHLITTEN_MAX, FL.v + 1.6);
      const p = (15 + 5 * Math.min(FL.serie, 5)) * faktor; punkte += p;
      T.ring(); funkeln(new THREE.Vector3(o.x, 1.2 + LS.flug.hoeheBei(o.x, o.z), o.z), o.blau ? "#7ab8ff" : "#ff8a80", 12); o.puls = .4;
      flugZaehlen();
      if (FL.serie % 5 === 0 && !flugFeiert()) meldung(`${FL.serie} Tore am Stück!`, `+${p} Punkte · Tempo ${tempoKmh()} km/h`);
    } else if (dx < o.b / 2 + .45 && !unverwundbar) {   // Fahne gestreift
      FL.serie = 0; FL.v = Math.max(SCHLITTEN_MIN, FL.v - 3); flugTreffer({ typ: "fahne" });
    } else {                                            // am Tor vorbei: kostet Tempo
      FL.serie = 0; FL.v = Math.max(SCHLITTEN_MIN, FL.v - 3.5); if (!flugFeiert()) meldung("Tor verpasst!", "Das kostet Tempo");
    }
  }
  function reiheNeu() {
    if (FL.art === "schlitten") { reiheSchlitten(); return; }
    if (FL.art === "wasser") { reiheWasser(); return; }
    const z = FL.naechst, schwer = Math.min(1, FL.strecke / 3000 + (FL.naechst < -1500 ? .2 : 0));
    const rx = () => zufall(-FX + 1, FX - 1), ry = () => zufall(FY0 + .8, FY1 - .8);
    const r = FL.reihe++ % 3 === 1 ? 0 : zufall(.32, 1);   // jede dritte Reihe fest ein Ring, sonst wäre das Ziel Glückssache
    if (r < .32) {                                       // Ring, davor eine Sternenspur, die hineinführt
      const x = rx(), y = ry();
      flugObjekt("ring", FW.ring(), x, y, z);
      for (let i = 1; i <= 4; i++) flugStern(x, y, z + i * 3.2);
    } else if (r < .5) {                                 // geschwungene Sternenspur
      const x0 = rx(), y0 = ry(), w = zufall(0, 6);
      for (let i = 0; i < 8; i++) flugStern(Math.max(-FX, Math.min(FX, x0 + Math.sin(w + i * .6) * 2.5)), Math.max(FY0, Math.min(FY1, y0 + Math.cos(w + i * .5) * 1.5)), z - i * 2.6);
    } else {                                             // Hindernisse, mit der Zeit mehr auf einmal
      const n = 1 + (Math.random() < schwer ? 1 : 0) + (Math.random() < schwer * .5 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const a = Math.random(), dz = z - i * 5;
        if (a < .45) flugObjekt("ballon", FW.heissluftballon(), rx(), ry(), dz, { r: 1.9, tiefe: 1.9 });
        else if (a < .75) flugObjekt("gewitter", FW.gewitter(), rx(), ry(), dz, { r: 2.4, tiefe: 1.8 });
        else {                                           // Vogelschwarm kreuzt von der Seite
          const von = wahl([-1, 1]);
          const o = flugObjekt("voegel", FW.voegel(), -von * (FX + 6), ry(), dz, { r: 1.6, tiefe: 1.2, vx: von * zufall(3.5, 5.5) });
          o.mesh.rotation.y = von > 0 ? -Math.PI / 2 : Math.PI / 2;
        }
      }
    }
    if (Math.random() < .14) {                           // Booster (kein Schubser in der Luft)
      const typ = flugBooster(), m = W.booster(typ); m.scale.setScalar(1.5);
      flugObjekt("booster", m, rx(), ry(), z - 9, { art: typ });
    }
    if (Math.random() < .09) {                         // Fröbel-Banner zwischen zwei Heißluftballons, am Rand
      const g = new THREE.Group(), seite = wahl([-1, 1]);
      for (const s of [-1, 1]) { const b = FW.heissluftballon(); b.position.x = s * 4.6; g.add(b); }
      const ban = W.froebelBanner(7.6, 1.45); ban.position.y = -2.6; g.add(ban);
      const seile = new THREE.BufferGeometry().setFromPoints([-1, 1].flatMap(s => [new THREE.Vector3(s * 4.6, -1.9, 0), new THREE.Vector3(s * 3.75, -1.88, 0)]));
      g.add(new THREE.LineSegments(seile, new THREE.LineBasicMaterial({ color: "#5a4632" })));
      flugObjekt("deko", g, seite * zufall(13, 19), zufall(5, 12), z - 12);
    }
    if (Math.random() < .12) flugObjekt("durch", FW.wolkenBallen(), rx(), ry(), z - 22);   // Wolke zum Durchfliegen
    if (-z > FL.regenbogen) { FL.regenbogen += 1600; flugObjekt("deko", FW.regenbogen(), 0, -8, z - 60); }
    FL.naechst -= Math.max(16, FL.v * 1.05) + zufall(2, 9) * (1.2 - schwer);
  }

  // Gerammte Pylone: kippt vom Boot weg, treibt zur Seite und geht unter, dazu spritzt Wasser hoch
  function pyloneKippen(o) {
    o.kipp = .001; o.seite = o.x < FL.x ? -1 : 1; T.schubs();
    for (let i = 0; i < 12; i++) {
      const f = teilchenHolen("funke", i % 3 ? "#eafaff" : "#7fd4ff"); f.position.set(o.x + zufall(-.4, .4), .25, o.z + zufall(-.4, .4)); f.scale.setScalar(zufall(.22, .42)); szene.add(f);
      teilchen.push({ k: f, v: new THREE.Vector3(o.seite * zufall(-.8, 3.4), zufall(3, 6), -FL.v * zufall(.7, 1.05)), t: 0, dauer: zufall(.5, .85), schwer: 11 });
    }
    for (let i = 0; i < 6; i++) {                        // weiße Gischt, die neben dem Bug hochschlägt
      const d = teilchenHolen("dampf"), w = i / 5; d.position.set(o.x + o.seite * w * .9, .3, o.z + 1); d.scale.setScalar(.3); szene.add(d);
      teilchen.push({ k: d, v: new THREE.Vector3(o.seite * w * 2.4, 5.5 - w * 2.5, -FL.v * .8), t: 0, dauer: zufall(.55, .8), wachsen: 1.7, alpha: 1, schwer: 9 });
    }
  }
  // Schneemann gerammt: er kippt um und rutscht zur Seite weg (Bewegung wie bei der Pylone), dazu stiebt Schnee auf
  function schneemannKippen(o) {
    o.kipp = .001; o.seite = o.x < FL.x ? -1 : 1; T.schubs(); const y = LS.flug.hoeheBei(o.x, o.z);
    for (let i = 0; i < 8; i++) {
      const d = teilchenHolen("dampf"); d.position.set(o.x + zufall(-.5, .5), y + zufall(.2, 1.5), o.z + zufall(0, .6)); d.scale.setScalar(.3); szene.add(d);
      teilchen.push({ k: d, v: new THREE.Vector3(o.seite * zufall(-.6, 2.6), zufall(1.2, 3.6), -FL.v * zufall(.75, 1)), t: 0, dauer: zufall(.55, .85), wachsen: 1.8, alpha: 1, schwer: 5 });
    }
  }
  function flugTreffer(o) {
    if (RE.schutz > 0) return;
    const sag = (oben, unten) => { if (!flugFeiert()) meldung(oben, unten); };
    komboWeg();
    const langsam = FL.art === "schlitten" ? SCHLITTEN_MIN : 16;
    if (R.anjaPhase || (A.nah && A.abstand < 7)) {      // im Sonderlevel endet die Runde nie: sie holt einen ein, das kostet viel Tempo, dann fällt sie zurück
      FL.trudeln = 1.3; FL.v = Math.min(FL.v, Math.max(langsam, FL.v * .65)); wackeln = .5; T.stolpern(); if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
      Object.assign(A, { nah: false, zeit: 0, abstand: 22, bis: 8 });
      sag(o.typ === "gewitter" ? `Blitz und Donner, ${JAGD()} hat dich!` : `${JAGD()} hat dich eingeholt!`, "Das kostet Tempo · weiter geht's"); return;
    }
    FL.trudeln = .8; FL.v = Math.min(FL.v, Math.max(langsam, FL.v * .85));
    wackeln = .35; T.stolpern(); if (navigator.vibrate) navigator.vibrate(40);
    const nah = A.nah, ruhig = B.ruhe > 0 || !!B.schubs || AB.an;             // erst sagen, was passiert ist, dann, dass Anja aufholt
    if (!nah && !ruhig) { A.nah = true; T.anja(); }
    if (!ruhig) A.zeit = 6;
    sag({ ballon: "Bumm, ein Ballon!", gewitter: "Blitz und Donner!", voegel: "Huch, Vögel!", pylon: "Bumm, eine Pylone!", fahne: "Autsch, die Fahne!", schneemann: "Bumm, ein Schneemann!" }[o.typ], nah ? `Pass auf, ${JAGD()} ist ganz nah!` : ruhig ? "Das kostet Tempo" : `Das kostet Tempo, ${JAGD()} holt auf!`);
  }
  function flugSchritt(dt) {
    R.zeit += dt; FL.zeit += dt; rekordPruefen(); anjaPhasePruefen();
    if (!FL.gewarnt && !flugFeiert() && FL.zeit >= FL.dauer - 4) { FL.gewarnt = true; const fehlt = flugZiele()[FL.stufe] - FL.wert, knapp = FL.stufe < 2 && fehlt <= FLUG_KNAPP[FL.art] ? `Nur noch ${fehlt} ${FLUG_WORT[FL.art][fehlt === 1 ? 2 : 0]} bis zum Ziel!` : ""; FL.art === "wasser" ? meldung("Gleich geht's an Land!", knapp || "Noch ein paar Sterne mitnehmen") : FL.art === "schlitten" ? meldung("Gleich ist der Hang zu Ende!", knapp || "Noch ein paar Tore mitnehmen") : meldung("Gleich wird gelandet!", knapp || "Noch ein paar Ringe mitnehmen"); }
    if (FL.zeit >= FL.dauer && !FL.landung) { FL.landung = .001; T.abflug(); }
    if (FL.landung) {
      FL.landung += dt; blende.style.opacity = Math.min(1, FL.landung / .9);
      if (FL.landung >= .9) { flugLanden(); return; }
    }
    if (FL.art === "schlitten") FL.v += (SCHLITTEN_GRUND - FL.v) * .05 * dt;   // ohne Tore wird der Schlitten langsam wieder gemütlicher
    else FL.v = Math.min(FL.art === "wasser" ? 25 : 30, FL.v + .15 * dt);
    for (const k of ["schild", "ruhe", "magnet", "doppelt"]) B[k] = Math.max(0, B[k] - dt);
    const faktor = B.doppelt > 0 ? 2 : 1, unverwundbar = B.schild > 0 || FL.abflug > 0 || FL.landung > 0;
    tempoPruefen();
    const v = FL.v * tempoFaktor() * (FL.trudeln > 0 ? .75 : 1);
    const zAlt = FL.z;
    FL.z -= v * dt; strecke += v * dt; FL.strecke += v * dt; punkte += v * dt * faktor;
    if (FL.abflug) {                                     // Blende wieder ausblenden
      FL.abflug += dt; blende.style.opacity = Math.max(0, 1 - (FL.abflug - .9) / .8);
      if (FL.abflug > 1.7) FL.abflug = 0;
    } else if (!FL.landung) { FL.nebel = Math.max(0, (FL.nebel || 0) - dt * 1.1); blende.style.opacity = FL.nebel; }   // in der Wolke kurz alles weiß
    // Lenken: das Ziel wandert mit den Tasten (der Finger setzt es direkt), das Flugzeug gleitet hinterher und legt sich in die Kurve
    FL.zx = Math.max(-FX, Math.min(FX, FL.zx + FL.tasten.x * 10 * dt));
    if (FL.art === "wasser") FL.zy = WASSER_Y;           // auf dem Wasser nur links und rechts
    else if (FL.art === "schlitten") FL.zy = SCHLITTEN_Y;
    else FL.zy = Math.max(FY0, Math.min(FY1, FL.zy + FL.tasten.y * 8 * dt));
    const ax = FL.x, ay = FL.y, k = Math.min(1, dt * (FL.trudeln > 0 ? 2.5 : 5));
    FL.x += (FL.zx - FL.x) * k; FL.y += (FL.zy - FL.y) * k;
    FL.neig += (Math.max(-.5, Math.min(.5, -(FL.x - ax) / dt * .09)) - FL.neig) * Math.min(1, dt * 6);
    FL.nick += (Math.max(-.4, Math.min(.4, (FL.y - ay) / dt * .06)) - FL.nick) * Math.min(1, dt * 6);
    FL.trudeln = Math.max(0, FL.trudeln - dt);
    while (FL.naechst > FL.z - 170) reiheNeu();

    const einsammeln = (o) => {
      o.weg = true; o.mesh.visible = false; sternZahl++; if (FL.art === "wasser" && !FL.landung) { o.gezaehlt = true; FL.gesamt++; flugZaehlen(); } punkte += 10 * faktor * kombo(); funkeln(o.mesh.position, "#ffe066", 8);
      T.stern(sternZahl); GE.freude = .35; hud.classList.remove("hupf"); void hud.offsetWidth; hud.classList.add("hupf");
    };
    for (const o of FL.objekte) {
      if (o.vx) { o.x += o.vx * dt; o.mesh.position.x = o.x; }
      if (o.typ === "ballon") { o.y = o.y0 + Math.sin(R.zeit * .8 + o.ph) * .6; o.mesh.position.y = o.y; }
      if (o.boje && !o.gelaeutet && o.z > FL.z - 16) { o.gelaeutet = true; T.glocke(Math.sign(o.x - FL.x)); }
      if ((o.typ === "pylon" && !o.kipp) || o.boje) o.mesh.position.y = Math.sin(R.zeit * 2.2 + o.ph) * .06;   // schaukeln auf den Wellen
      if (FL.art === "wasser" && o.typ === "stern" && !o.gezaehlt && !FL.landung && !o.zieht && o.z > FL.z + 1.2) { o.gezaehlt = true; FL.gesamt++; }   // vorbeigezogen
      if (o.weg || o.typ === "deko") continue;
      if (o.typ === "durch") {
        if (Math.abs(o.z - FL.z) < 3 && Math.hypot(o.x - FL.x, o.y - FL.y) < 5) { o.weg = true; FL.nebel = .6; }
        continue;
      }
      const dz = o.z - FL.z, abst = Math.hypot(o.x - FL.x, o.y - FL.y);
      // Trefferzone wie das Flugzeug: Rumpf, die ganze Spannweite der Flügel und Kopf/Hals über dem Cockpit.
      // Geprüft wird die ganze Strecke seit dem letzten Bild, damit bei hohem Tempo nichts durchrutscht.
      const dx = Math.abs(o.x - FL.x), dy = o.y - FL.y, durch = dz > -1.2 && o.z < zAlt + 1.2;
      const amFahrzeug = (r) => abst < r || (FL.art === "luft" && ((dx < 2.8 && dy > -.8 && dy < .7) || (dx < .9 && dy > -.2 && dy < 2.4)));
      if (o.typ === "stern") {
        if (o.zieht) {                                   // vom Magnet angezogen: zählt, sobald er ankommt, auch wenn der Magnet schon aus ist
          const m = o.mesh.position; if (Math.hypot(m.x - FL.x, m.y - FL.y - LS.flug.hoeheBei(FL.x, FL.z), m.z - FL.z) < 1.6) einsammeln(o);
          continue;
        }
        if (B.magnet > 0 && dz > -12 && dz < 1) { if (dz > -1.5) einsammeln(o); else o.zieht = true; continue; }
        if (durch && amFahrzeug(1.5)) einsammeln(o);
      } else if (o.typ === "ring") {
        if (o.z <= zAlt && o.z > FL.z) {                 // genau beim Durchfliegen prüfen
          o.weg = true; if (!FL.landung) FL.gesamt++;
          if (abst < (o.mesh.userData.radius || 1.55)) { R.ringe++; punkte += 25 * faktor; T.ring(); funkeln(o.mesh.position, "#ffcc33", 16); o.puls = .4; flugZaehlen(); if (!flugFeiert()) meldung("Durch den Ring!", `+${25 * faktor} Punkte`); }
        }
      } else if (o.typ === "tor") {
        if (o.z <= zAlt && o.z > FL.z) { o.weg = true; torPruefen(o, faktor, unverwundbar); if (zustand !== "laeuft") return; }
      } else if (o.typ === "booster") {
        if (durch && amFahrzeug(1.7)) {
          o.weg = true; o.mesh.visible = false; boosterNehmen(o.art);
          funkeln(o.mesh.position, BOOSTER_FUNKEN[o.art], 18);
        }
      } else if (!o.getroffen && Math.abs(dz) < o.tiefe && abst < o.r) {
        o.getroffen = true;                              // mit Schild durchflogen: zählt auch dann nicht mehr, wenn der Schutz mittendrin abläuft
        if (o.typ === "pylon") pyloneKippen(o);
        else if (o.typ === "schneemann") schneemannKippen(o);
        else o.vx = (o.x < FL.x ? -1 : 1) * 9;           // Ballon, Wolke und Vögel weichen zur Seite, statt durch das Flugzeug zu gleiten
        if (!unverwundbar) { flugTreffer(o); if (zustand !== "laeuft") return; }
      }
    }
    // weit hinter der Kamera: wegräumen
    FL.objekte = FL.objekte.filter(o => {
      if (o.z - FL.z < 20) return true;
      flugGruppe.remove(o.mesh); W.entsorgen(o.mesh); return false;
    });
    // Anja kommt auch in der Luft immer wieder hinterhergeflogen
    A.bis -= dt;
    if (!A.nah && A.bis <= 0 && !flugFeiert()) anjaKommt(5);
    if (R.anjaPhase) { A.nah = true; A.zeit = 99; }
    if (A.nah) { A.zeit -= dt; if (A.zeit <= 0) { A.nah = false; A.bis = zufall(15, 22) - schwerStufe() * 2.5; } }
    A.abstand += ((A.nah ? 6 : 22) - A.abstand) * Math.min(1, dt * (A.nah ? 1.4 : .5));
    hudZeigen(); flugAnzeige();
  }

  function flugBild(dt) {
    const fang = zustand === "fang" && schlussSzene && schlussSzene.art === "anja", t = performance.now() / 1000;
    const ski = FL.art === "schlitten", nass = FL.art === "wasser" || ski, fzg = fahrzeug(), afz = anjaFahrzeug(), fg = fzg.gruppe, hb = LS.flug.hoeheBei(FL.x, FL.z);   // hb: Höhe des Schlittenhangs
    const wackel = FL.trudeln > 0 ? Math.sin(FL.trudeln * 22) * (nass ? .25 : .45) : 0;
    if (ski) {                                          // Schlitten: rumpelt leicht über den Schnee und legt sich in die Kurve
      fg.position.set(FL.x, hb + FL.y + Math.abs(Math.sin(t * 9)) * .025, FL.z);
      fg.rotation.set(-LS.flug.neigung(FL.z), FL.neig * .5, FL.neig * .35 + wackel);
    } else if (nass) {                                  // Boot: schaukelt auf den Wellen und legt sich leicht in die Kurve
      fg.position.set(FL.x, FL.y + Math.sin(t * 3) * .05, FL.z);
      fg.rotation.set(Math.sin(t * 2.1) * .04 - .03, 0, FL.neig * .45 + Math.sin(t * 1.7) * .03 + wackel);
    } else {
      fg.position.set(FL.x, FL.y + Math.sin(t * 2) * .08, FL.z);
      fg.rotation.set(FL.nick, fzg.schlitten ? FL.neig * .3 : 0, FL.neig + wackel);
    }
    fzg.propeller.rotation.z += dt * 38; if (fzg.animiere) fzg.animiere(t, dt, FL.neig, FL.nick);
    spieler.hals.rotation.x = Math.sin(t * 1.6) * .07;
    spieler.schwanz.rotation.z = Math.sin(t * 3) * .3;
    blase.visible = B.schild > 0 && (B.schild > 1 || Math.floor(B.schild * 8) % 2 === 0);
    // Anjas Flieger folgt mit etwas Verzögerung, beim Fangen fliegt sie direkt daneben
    FL.ax += ((fang ? FL.x + 3 : FL.x + (FL.x > 2 ? -1 : 1) * (nass ? 2.2 : 4.2)) - FL.ax) * Math.min(1, dt * 1.5);
    FL.ay += ((fang || nass ? FL.y : FL.y - 1.3) - FL.ay) * Math.min(1, dt * 1.5);
    const ag = afz.gruppe;
    const hinten = nass ? .6 + A.abstand * .25 : (afz.schlitten ? 9.5 : 1.8) + A.abstand * .45;   // Rentierschlitten: Anjas Gespann ist lang, sie bleibt weiter hinten   // gestaucht, damit ihr Fahrzeug nie direkt vor der Kamera hängt
    ag.visible = hinten < (nass ? 4.2 : afz.schlitten ? 16 : 8.5);
    ag.position.set(FL.ax, FL.ay + Math.sin(t * 2.3) * (ski ? .02 : .1) + LS.flug.hoeheBei(FL.ax, FL.z + hinten), FL.z + hinten);
    ag.rotation.set(-LS.flug.neigung(FL.z + hinten), 0, (FL.x - FL.ax) * -.08);
    afz.propeller.rotation.z += dt * 40; if (afz.animiere) afz.animiere(t + 1.3, dt, 0, 0);
    anja.arme.forEach((a, i) => {                       // ein Arm winkt drohend, beim Fangen beide Arme hoch
      const winkt = fang || i === 0;
      a.oben.rotation.x = winkt ? 2.7 + Math.sin(t * 9 + i) * .25 : .2; a.unten.rotation.x = winkt ? .4 : .9; a.oben.rotation.z = 0;
    });
    anja.zopf.rotation.x = .9 + Math.sin(t * 12) * .15;  // Zopf flattert im Fahrtwind

    for (const o of FL.objekte) {
      if (o.typ === "stern") { o.mesh.rotation.y = Math.sin(performance.now() / 380 + o.z) * .65; if (o.zieht && !o.weg) o.mesh.position.lerp(fg.position, Math.min(1, dt * 9)); }
      else if (o.typ === "booster") o.mesh.userData.innen.rotation.y += dt * 3;
      else if (o.typ === "ring") {
        o.mesh.rotation.z += dt * .6;
        if (o.puls) { o.puls = Math.max(0, o.puls - dt); o.mesh.scale.setScalar(1 + Math.sin(o.puls / .4 * Math.PI) * .35); }
      }
      else if (o.kipp) {
        o.kipp += dt; const f = Math.min(1, o.kipp / .35), aus = 1 - (1 - f) * (1 - f);
        o.mesh.position.x += o.seite * dt * 5 * (1 - f * .6); o.mesh.position.z -= FL.v * dt * .75 * Math.max(0, 1 - o.kipp / .9);   // vom Bug mitgerissen, bleibt so lange im Bild
        o.mesh.rotation.z = -o.seite * aus * 1.75; o.mesh.position.y = LS.flug.hoeheBei(o.mesh.position.x, o.mesh.position.z) + Math.sin(f * Math.PI) * .45 - Math.max(0, o.kipp - .55) * 1.6;
      }
      else if (o.typ === "gewitter") o.mesh.userData.blitz.visible = Math.sin(t * 7 + o.ph * 3) > .93;
      else if (o.typ === "tor") {
        const zu = Math.max(.001, Math.min(1, (FL.z - o.z - 1) / 4));   // kurz vor dem Durchfahren rollen sich Fahnen und Banner ein, damit nichts durchs Bild zieht
        o.mesh.userData.fahnen.forEach((f, i) => { f.rotation.x = Math.sin(t * 6 + o.ph + i) * .12; f.scale.y = zu; });
        const tief = Math.max(.001, Math.min(1, 1 - (o.z - FL.z - .4) / 1.6)); for (const m of o.mesh.userData.masten) m.scale.setScalar(tief);   // hinter dem Schlitten versinken die Stangen im Schnee, sonst ziehen sie vor der Kamera vorbei
        if (o.puls) { o.puls = Math.max(0, o.puls - dt); o.mesh.scale.setScalar(1 + Math.sin(o.puls / .4 * Math.PI) * .15); }
      }
    }
    if (FL.art === "luft") FW.luftSchritt(t);
    sonneDrehen(0, dt); schattenNachfuehren(FL.x, FL.z, hb);

    // Kamera hinter dem Flugzeug, etwas erhöht; beim Fangen langsam herum
    if (fang) kamYaw += dt * .9; else kamYaw = 0;
    const sin = Math.sin(kamYaw), cos = Math.cos(kamYaw), hoch = kamera.aspect < .8;
    const boden2 = ski || nass, rad = fang ? 12 : hoch ? (ski ? 8.2 : boden2 ? 7.4 : 11) : boden2 ? 7 : 9.5;
    const anh = fzg.schlitten && FL.art === "luft" ? 4 : 0;   // Rentierschlitten: die Kamera bleibt hinter dem Schlitten, der hinter dem Gespann hängt
    const ziel = new THREE.Vector3(FL.x * .88 + sin * (rad + anh), hb + FL.y + (boden2 ? (hoch ? 3.3 : 2.6) : hoch ? 3.2 : 2.6) + anh * .15, FL.z + cos * (rad + anh));
    const neuKam = !kamPos;
    if (ski) { const n = LS.flug.neigung(FL.z - 3); FL.hang = neuKam ? n : FL.hang + (n - FL.hang) * Math.min(1, dt * 2.5); ziel.y = hb + Math.tan(FL.hang) * cos * rad + (hoch ? 5.8 : 4.4); }   // Piste: Kamera folgt dem Gefälle
    if (!kamPos) kamPos = ziel.clone(); else { const y = kamPos.y; kamPos.lerp(ziel, Math.min(1, dt * 6)); if (ski) kamPos.y = y + (ziel.y - y) * Math.min(1, dt * 14); }
    kamera.position.copy(kamPos);
    if (wackeln > 0) { wackeln = Math.max(0, wackeln - dt); kamera.position.x += (Math.random() - .5) * wackeln * .6; kamera.position.y += (Math.random() - .5) * wackeln * .4; }
    if (ski && !fang) kamera.lookAt(FL.x * .9, kamera.position.y - Math.tan(FL.hang + (hoch ? .23 : .19)) * (rad + 10), FL.z - 10);
    else kamera.lookAt(FL.x * .9 - sin * 10, hb - (ski ? .9 : 0) + FL.y + (ski ? .1 : nass ? .5 : .7), FL.z - cos * 10);   // am Hang geht der Blick bergab
    const tempoFahrt = zustand !== "laeuft" ? 0 : Math.max(0, Math.min(1, ski ? (FL.v - 14) / 18 : nass ? (FL.v - 13) / 20 : (FL.v - 16) / 22)); tempoZiel = tempoFahrt;
    kamera.fov += (((hoch ? (boden2 ? 66 : 70) : 60) + tempoFahrt * 6) - kamera.fov) * Math.min(1, dt * 3); kamera.updateProjectionMatrix();
    sonneZeigen(); flugLandschaft(dt, FL.x, FL.y + hb, FL.z, neuKam);
    // Kondensstreifen an den Flügelspitzen
    if (ski) LS.flug.staub(dt, FL.x, hb, FL.z, FL.v, -FL.neig / .09, zustand === "laeuft" && qualitaet < 3);
    if (!ski && (FL.dampfTakt = (FL.dampfTakt || 0) - dt) <= 0 && zustand === "laeuft" && qualitaet < 3) {
      FL.dampfTakt = nass ? .07 : .035;
      for (const sx of nass || fzg.schlitten ? [-.55, .55] : [-2.5, 2.5]) {       // in der Luft Kondensstreifen (beim Rentierschlitten hinter den Kufen), auf dem Wasser Gischt hinter dem Boot
        if (fzg.schlitten && !nass) {                    // Rentierschlitten: goldener Sternenstaub hinter den Kufen
          const f = teilchenHolen("funke", Math.random() < .7 ? "#ffd86b" : "#ffffff"); f.position.copy(fzg.heck.localToWorld(new THREE.Vector3(sx, 0, 0)));
          f.scale.setScalar(zufall(.12, .22)); szene.add(f);
          teilchen.push({ k: f, v: new THREE.Vector3(zufall(-.4, .4), zufall(-.6, -.1), zufall(0, .6)), t: 0, dauer: zufall(.6, 1.1), schwer: 0 });
          continue;
        }
        const d = teilchenHolen("dampf"); d.position.copy(fg.localToWorld(new THREE.Vector3(sx, nass ? 0 : -.15, nass ? 1.6 : .4)));
        if (nass) d.position.y = hb + .12;
        d.scale.setScalar(.3); szene.add(d);
        teilchen.push({ k: d, v: new THREE.Vector3(nass ? sx * 1.2 : 0, 0, 0), t: 0, dauer: nass ? .32 : .7, wachsen: nass ? .9 : .9, alpha: nass ? .4 : .55 });
      }
    }
    if (FL.art === "wasser") FW.bojenBlinken(t);
    if (FL.art === "wasser") bootSpur.schritt(fg.localToWorld(spurPunkt.set(0, 0, 1.75)));
    else if (ski) schlittenSpuren.forEach((sp, i) => sp.schritt(fg.localToWorld(spurPunkt.set(i ? .46 : -.46, 0, 1.3))));
    if (ski) FW.sammeln([flugGruppe, fg, ag]); else FW.sammeln([fg], [flugGruppe, ag]);
    gesicht(dt, .4);
    W.animieren(t); lichtSchritt(dt);
    teilchenSchritt(dt);
    zeichnen();
  }
}

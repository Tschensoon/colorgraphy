// Bosse: acht große Gestalten aus dem Leib-Bausatz.
// BOSSE[art]() → { gruppe, hoehe, breit, lang, luft, zeige(wesen, dt, zeit), bunt(v), blitz(v), treffer(v), zurueck(), L }
// Kommt sofort zurück, das Netz rechnet nebenbei (arbeite() aus leib.js) und erscheint, sobald es fertig ist. bestelleBoss(art) reiht es schon vorher ein.
// Wirbel, Schwindelsterne, Konfetti und Schatten zeichnet gegner.js. Jede Gestalt ist ein Zeichenaufruf, der Müller zwei.
import { T, klemme } from "./kern.js";
import { ZWEI } from "./gebiet.js";
import { fell } from "./fell.js";
import { lade, fertigFern } from "./netze.js";
import { freund } from "./figur-freunde.js";
import { STOFF, V, ell, kap, wuchs, haut, rohr, linie, kugel, flaeche, augen, spiegeln, glatt, leib, bestelle, istFertig, arbeite } from "./leib.js";
const { sin, cos, abs, min, max, sqrt, hypot, floor, PI } = Math, { FELL, GLATT, METALL, LICHT, HORN, STEIN, HOLZ, TUCH, PERLMUTT, BLATT, STRICH } = STOFF;

// ---------- Formhilfen ----------
const N3 = (v) => { const l = hypot(...v) || 1; return v.map((a) => a / l); }, X3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const zahl = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const misch = (a, b, t) => { t = Math.round(klemme(t, 0, 1) * 20) / 20; const p = zahl(a), q = zahl(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
export const folge = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;          // gleiche Zufallsfolge bei jedem Bau
// Von außen auf die Fläche f zugehen: Ort und Normale
export function auf(f, o, d, weit = 4) {
  d = N3(d); let t = weit; for (let i = 0; i < 90; i++) { const e = f(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t); if (e < .003) break; t -= max(e * .7, .003); if (t < 0) return null; }
  const p = o.map((v, i) => v + d[i] * t), e = .02, n = N3([0, 1, 2].map((k) => { const a = [...p], b = [...p]; a[k] += e; b[k] -= e; return f(...a) - f(...b); })); return { p, n };
}
const achsen = (n) => { const u = N3(X3(abs(n[1]) < .95 ? [0, 1, 0] : [0, 0, 1], n)); return [u, X3(n, u)]; };
export const plus = (p, n, t) => p.map((v, i) => v + n[i] * t);
// Flacher Stern auf einer Fläche
export function stern(p, n, r, z = 5, tief = .42, dreh = 0) {
  const [u, w] = achsen(n), P = [...plus(p, n, r * .16 + .012)], N = [...n], I = [];
  for (let i = 0; i < z * 2; i++) { const a = dreh + PI / 2 + i / z * PI, q = i % 2 ? r * tief : r; P.push(...p.map((v, k) => v + (u[k] * cos(a) + w[k] * sin(a)) * q + n[k] * .008)); N.push(...N3(n.map((v, k) => v + (u[k] * cos(a) + w[k] * sin(a)) * .35))); I.push(0, i + 1, (i + 1) % (z * 2) + 1); }
  return { roh: { P, N, I }, st: LICHT, leicht: true };
}
// Drehkörper um die Achse n durch p aus [[Halbmesser, Höhe], …]
export function dreh(p, n, profil, seg = 20, welle = null) {
  n = N3(n); const [u, w] = achsen(n), P = [], N = [], I = [], m = profil.length;
  profil.forEach(([r, h], j) => { const a = profil[max(j - 1, 0)], b = profil[min(j + 1, m - 1)], dr = b[0] - a[0], dh = b[1] - a[1], l = hypot(dr, dh) || 1;
    for (let i = 0; i <= seg; i++) { const t = i / seg * PI * 2, R = welle ? r * welle(t, j / (m - 1)) : r, c = cos(t), s = sin(t); P.push(...p.map((v, k) => v + (u[k] * c + w[k] * s) * R + n[k] * h)); N.push(...N3(n.map((v, k) => (u[k] * c + w[k] * s) * dh / l - v * dr / l))); if (i < seg && j < m - 1) { const q = j * (seg + 1) + i; I.push(q, q + 1, q + seg + 1, q + 1, q + seg + 2, q + seg + 1); } } });
  return { roh: { P, N, I } };
}
function knopf(p, n, r, farbe, an) {
  const [u, w] = achsen(n), t = [{ ...dreh(p, n, [[r, 0], [r, r * .28], [r * .86, r * .36], [r * .72, r * .22], [0, r * .22]], 14), an, st: GLATT, a: farbe, leicht: true }];
  for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) t.push({ ...dreh(p.map((v, k) => v + (u[k] * x + w[k] * y) * r * .24 + n[k] * r * .23), n, [[r * .13, 0], [0, .004]], 6), an, st: STRICH, a: "#3a1838", leicht: true });
  return t;
}
const innen = (t) => { t.roh.N = t.roh.N.map((v) => -v); return t; };          // nur von innen zu sehen
export const mund = (p, r, an, farbe = "#6a1838") => ({ ...kugel(p, r, 14), an, st: GLATT, a: farbe, leicht: true });
export const fest = (t, an) => spiegeln({ ...t, an }).map((q) => ({ ...q, an }));       // gespiegelt, beide Seiten am selben Gelenk

// ---------- Ablauf, für alle gleich ----------
// S: b fröhlich 0..1, p Weg, geh 0..1, hol Ausholen 0..1, hieb Zuschlagen 0..1, typ des Angriffs, frei Sekunden seit der Befreiung, taumel, zu (Schale), ph Abschnitt, roll Sturmlauf
const TYP = { flusenregen: "ruf", flusenrolle: "lauf", wasserstrahl: "strahl", perlenregen: "ruf", ranken: "boden", dornenhieb: "schlag", anlauf: "lauf", geweihstoss: "schlag", steinrollen: "lauf", zermahlen: "boden", mehlstaub: "licht", fluegelschlag: "schlag", mehlsack: "ruf", mahlgang: "boden", funkenmehl: "licht", rufen: "ruf", phase: "phase", walzgang: "lauf", laubsturm: "ruf", tenneauf: "strahl", hinsetzen: "boden", zungenhieb: "schlag", kroetensatz: "boden", dampfring: "licht", schirmschlag: "boden", lichtstrahl: "strahl", perlenschauer: "ruf", korkenknall: "lauf", zustoepseln: "boden", asselrolle: "lauf", lichtaus: "licht", einmachglas: "ruf", regalrutsch: "strahl", aufgegessen: "licht", wechseln: "still", wackeln: "still", taumeln: "still", zuklappen: "still", aufklappen: "still" };
const MUSTER = [["lauf", /lauf|sturm|roll|ramm/], ["ruf", /ruf|regen|schwarm|brut|wurf/], ["licht", /licht|funk|staub|wolke/], ["strahl", /strahl|spuck/], ["boden", /stampf|beben|kreis|ring|welle|rank|mahl|sprung/]];
const typVon = (a) => { if (TYP[a]) return TYP[a]; for (const [n, r] of MUSTER) if (r.test(a)) return n; return "schlag"; };
const TREFF = .62;                                                               // Treffer bei tat.treff Sekunden, sonst hier
const neuesS = () => ({ b: 0, soll: 0, p: 0, v: 0, geh: 0, hol: 0, hieb: 0, zitter: 0, typ: "schlag", art: "", tat: null, frei: 9, taumel: 0, zu: 0, wach: 0, roll: 0, ph: 1, war: false, neu: true, blink: 2, blitz: 0, fl: 0 });
function lage(S, w, dt) {
  const frei = w.zustand === "bunt" || w.seite === "freund", ziel = frei ? 1 : S.soll;
  if (ziel > .5 && !S.war) { S.war = true; S.frei = S.neu ? 9 : 0; } else if (ziel < .5) S.war = false;
  S.b = S.neu ? ziel : S.b + (ziel - S.b) * min(1, dt * 3); S.frei += dt; S.blitz *= Math.exp(-dt * 10);
  const v = w.fest > 0 || w.betaeubt > 0 ? 0 : w.tempoIst || 0, zug = (n, z, k) => { S[n] += (z - S[n]) * min(1, dt * k); };
  S.v = v; S.p += v * dt; zug("geh", min(1, v / 1.6), 8); zug("taumel", !frei && (w.betaeubt > 0 || w.wackel > 0) ? 1 : 0, 6); zug("zu", w.schild && !frei ? 1 : 0, 9); zug("wach", w.zustand === "kaempft" || w.zustand === "jagt" ? 1 : 0, 4); zug("roll", v > 7 && !frei ? 1 : 0, 10); S.ph = w.phase || 1;
  const tat = frei ? null : w.tat;
  if (tat) {
    if (tat !== S.tat) { S.art = String(tat.art); S.typ = typVon(S.art); S.tat = tat; }
    const d = tat.dauer || 1, k = klemme(tat.t / d, 0, 1), e = S.typ === "phase" ? .8 : klemme((tat.treff ?? d * TREFF) / d, .2, 1), still = S.typ === "still" ? 0 : 1, a = min(.12, e * .3), nach = min(1, e + .35);
    S.hol = still * glatt(0, e * .5, k) * (1 - glatt(e - a, e, k)); S.hieb = still * glatt(e - a, e, k) * (e < .98 ? 1 - glatt(e + (nach - e) * .3, nach, k) : 1); S.zitter = d > .8 ? glatt(.3 * e, .8 * e, k) * S.hol : 0;
  } else { S.tat = null; S.hol = max(0, S.hol - dt * 6); S.hieb = max(0, S.hieb - dt * 2.6); S.zitter = 0; }
  S.neu = false; S.blink -= dt; if (S.blink < -.13) S.blink = 1.8 + Math.random() * 3;
}
// Befreiung: ducken, Sprung mit Drehung, federnd landen
export function befreit(I, S, eigen, hoch) {
  const q = S.frei; if (q > 1.7) return; const h = glatt(0, .25, q) * (1 - glatt(.25, .4, q)), s = klemme((q - .3) / .8, 0, 1), y = sin(s * PI), l = q > 1.1 ? sin((q - 1.1) * 14) * .16 * (1 - (q - 1.1) / .6) : 0;
  I.position.y += y * hoch; I.rotation.y += glatt(0, 1, s) * PI * 2; I.scale.y *= 1 - h * .25 + y * .08 - l; I.scale.x *= 1 + h * .15 + l * .6; I.scale.z *= 1 + h * .15 + l * .6; eigen.uBlitz.value = max(eigen.uBlitz.value, .6 * (1 - glatt(0, .5, q)));
}
// Hülle, die sofort da ist und sich füllt, sobald das Netz gerechnet ist
export function spaeter(plan, baue, mehr, vorher) {
  const f = () => {
    const gruppe = new T.Group(), S = neuesS(); let X = null, bereit = !vorher; vorher?.().then(() => { bereit = true; }); bestelle(plan);
    return { gruppe, hoehe: plan.hoehe, luft: 0, ...mehr, L: null, bunt(v) { S.soll = v; }, blitz(v = 1) { S.blitz = max(S.blitz, v); }, treffer(v = 1) { S.blitz = max(S.blitz, v); }, zurueck() { for (const n in S) S[n] = undefined; Object.assign(S, neuesS()); if (X) X.L.eigen.uWeg.value = 0; },
      zeige(w, dt, zeit) { if (!X) { if (!istFertig(plan)) { arbeite(2); return; } if (!bereit) return; X = baue(gruppe, S); this.L = X.L; } lage(S, w, dt); X.zeige(w, dt, zeit); if (X.hoehe) this.hoehe = X.hoehe; } };
  };
  f.plan = plan; return f;
}
export function gestalt(plan, bewege, { tanz = 1, grimm = .5, ...mehr } = {}) {
  return spaeter(plan, (gruppe, S) => {
    const L = leib(plan), { G, ruhe, eigen } = L, I = L.gruppe, namen = Object.keys(G); gruppe.add(I);
    return { L, zeige(w, dt, zeit) {
      for (const n of namen) { const g = G[n]; g.position.copy(ruhe[n]); g.rotation.set(0, 0, 0); g.scale.set(1, 1, 1); } I.position.set(0, 0, 0); I.rotation.set(0, 0, 0); I.scale.set(1, 1, 1);
      eigen.uLid.value = S.blink < 0 ? 1 : 0; eigen.uFroh.value = S.b * .75; eigen.uGrimm.value = (1 - S.b) * (1 - S.taumel) * (grimm + .35 * S.hol); eigen.uWirr.value = S.taumel; eigen.uGlut.value = 1 + .5 * S.hol + .12 * sin(zeit * 3); eigen.uBlitz.value = S.blitz * .8; eigen.uFarbe.value = S.b > .5 ? klemme(S.frei / .8, 0, 1) : 0; eigen.uHauch.value.w += ((w.fest > 0 ? .5 : 0) - eigen.uHauch.value.w) * min(1, dt * 8);
      bewege(L, S, zeit, dt, w);
      I.scale.y *= 1 - .06 * S.blitz; I.position.z += .12 * S.blitz * (1 - S.hol);
      if (S.taumel > .01) { I.rotation.z += sin(zeit * 5) * .1 * S.taumel; I.rotation.x += cos(zeit * 5) * .07 * S.taumel; }
      if (S.zitter) I.position.x += sin(zeit * 55) * .025 * S.zitter;
      befreit(I, S, eigen, 1.1); if (S.frei > 1.7 && S.b > .5) { const t = zeit * 5.2; I.position.y += abs(sin(t)) * .1 * tanz * S.b; I.rotation.z += sin(t) * .05 * tanz * S.b; }
    } };
  }, mehr);
}

// ---------- Flusenkönig ----------
const KOENIG = { id: "flusenkoenig", hoehe: 3.5, huelle: 3.6, gelenke: { rumpf: [null, 0, .5, 0], mund: ["rumpf", 0, 1.1, -1.05], braueR: ["rumpf", .36, 2.14, -.96], braueL: ["rumpf", -.36, 2.14, -.96], krone: ["rumpf", .08, 2.38, 0], sack: ["rumpf", -.75, 1.95, .1], armR: ["rumpf", .98, 1.6, -.1], armL: ["rumpf", -.98, 1.6, -.1], fussR: [null, .5, .3, 0], fussL: [null, -.5, .3, 0] }, teile: () => {
  const z = folge(11), ball = V(.3, ell(0, 1.4, 0, 1.18, 1.06, 1.02), ell(0, .95, 0, 1.24, .7, 1.05)), rumpf = wuchs(ball, .06, 5.6), gesicht = ell(0, 1.3, -.95, .82, .72, .6), t = [];
  t.push(haut([["rumpf", rumpf], ["armR", V(.12, kap(.98, 1.55, -.1, 1.5, .98, -.4, .25, .22), ell(1.55, .88, -.45, .32, .3, .32)), .22], ["armL", V(.12, kap(-.98, 1.55, -.1, -1.5, .98, -.4, .25, .22), ell(-1.55, .88, -.45, .32, .3, .32)), .22], ["fussR", ell(.52, .26, -.2, .38, .27, .5), .1], ["fussL", ell(-.52, .26, -.2, .38, .27, .5), .1]],
    { lo: [-2.05, -.1, -1.3], hi: [2.05, 2.7, 1.3], h: .131, st: FELL, a: (x, y) => misch("#5a35c8", "#e0489c", (y - .2) / 2.1), b: "#ffd9ea", d: (x, y, zz) => -gesicht(x, y, zz) * .5, x: .95 }));
  const F = ["#ff5fa8", "#8a4be8", "#35c9d8", "#ffb03a", "#ff7ac0", "#6a5cf0"];
  for (let i = 0; i < 38; i++) { const a = i * 2.4, h = -.55 + 1.45 * (i + .5) / 38, r = sqrt(max(1 - h * h, .05)), n = [cos(a) * r, h, sin(a) * r]; if (n[2] < -.35 && n[1] < .62) continue; const q = auf(ball, [0, 1.35, 0], n); if (!q) continue; const l = .3 + z() * .28, s = [z() - .5, .5 + z() * .3, z() - .5];
    t.push({ ...rohr([[...plus(q.p, q.n, -.12), .16], [...plus(plus(q.p, q.n, l * .35), s, .05), .24], [...plus(plus(q.p, q.n, l * .8), s, .18), .17], [...plus(plus(q.p, q.n, l), s, .42), .03]], 6), an: "rumpf", st: FELL, a: F[i % 6], b: "#ffffff", x: .9, leicht: true }); }
  for (const [k, farbe] of [[0, "#ffd23f"], [1, "#2fd6c0"], [2, "#ff6a4a"]]) { const p = []; for (let i = 0; i <= 12; i++) { const a = -.3 + k * .3 + i / 12 * 3.4, q = auf(ball, [0, 1.35, 0], [cos(a), -.45 + k * .22 + .16 * sin(i * 1.3 + k), sin(a)]); p.push(plus(q.p, q.n, .1)); } t.push({ ...linie(p, .042, 5, 2), an: "rumpf", a: farbe }); }
  // Gesicht
  t.push(augen({ an: "rumpf", mitte: [.36, 1.72, -.98], r: [.27, .31, .2], dreh: .22, neig: .12, iris: "#ffb020", lid: "#b03fb4" }));
  t.push(mund([0, 1.1, -1.12], [.42, .2, .14], "mund"), { ...kugel([0, .99, -1.18], [.24, .08, .1], 10), an: "mund", st: GLATT, a: "#ff7a9a", leicht: true });
  for (const [x, r] of [[-.17, .085], [.13, .07]]) t.push({ ...kugel([x, 1.24, -1.21], [r, .1, .05], 8), an: "mund", st: GLATT, a: "#fffbe8", leicht: true });
  t.push(spiegeln({ ...linie([[.12, 2.12, -1.0], [.36, 2.2, -.96], [.62, 2.08, -.84]], .075), a: "#4a1f98", an: "braueR" }), fest({ ...kugel([.72, 1.32, -.96], [.17, .11, .07], 10), st: GLATT, a: "#ff7fb4", leicht: true }, "rumpf"));
  // Krone aus Löffeln und Knöpfen
  const K = [.08, 2.3, 0]; t.push({ ...dreh(K, [0, 1, 0], [[.58, 0], [.62, .03], [.62, .25], [.58, .28], [.53, .25], [.53, 0]], 26), an: "krone", st: METALL, a: "#ffc83d", b: "#e08a20" });
  for (let i = 0; i < 7; i++) { const a = -PI / 2 + i / 7 * PI * 2, c = cos(a), s = sin(a), o = (r, y) => [K[0] + c * r, K[1] + y, K[2] + s * r], g = i % 2 ? "#ffe08a" : "#ffc23a";
    t.push({ ...rohr([[...o(.6, .1), .045], [...o(.62, .5), .035], [...o(.66, .72), .04]], 6), an: "krone", st: METALL, a: g, b: g });
    const n = [c, .1, s], m = o(.68, .88 + (i === 0 ? .06 : 0)); t.push({ ...dreh(plus(m, n, -.03), n, [[0, 0], [.1, .0], [.16, .04], [.17, .08], [.14, .07], [.08, .035], [0, .02]], 12, (w) => 1 + .3 * abs(sin(w))), an: "krone", st: METALL, a: g, b: g });
    const b = a + PI / 7; t.push(...knopf([K[0] + cos(b) * .615, K[1] + .14, K[2] + sin(b) * .615], [cos(b), 0, sin(b)], .115, ["#ff4f7a", "#2fd0c8", "#7a5cff", "#ff8a2a"][i % 4], "krone")); }
  for (const [x, y, c] of [[0, .72, "#2fd0c8"], [.02, .46, "#ffb52e"]]) { const q = auf(ball, [0, y, 0], [x, 0, -1]); t.push(...knopf(plus(q.p, q.n, .07), q.n, .13, c, "rumpf")); }
  // Säckchen Funkenmehl mit Mühlenzeichen
  const sf = V(.1, ell(-1.0, 2.2, -.12, .37, .42, .33), kap(-1.14, 2.5, -.14, -1.22, 2.78, -.16, .12, .2)); t.push({ f: sf, lo: [-1.5, 1.7, -.55], hi: [-.5, 3.1, .3], h: .062, an: "sack", st: TUCH, a: "#fff0c8", b: "#ffd98a", d: (x, y) => y - 2.66 });
  t.push({ ...dreh([-1.16, 2.55, -.14], [-.25, 1, 0], [[.13, -.05], [.18, 0], [.13, .05]], 12), an: "sack", st: TUCH, a: "#e8344e" });
  { const q = auf(sf, [-1.0, 2.2, -.12], [-.12, 0, -1]), [u, w] = achsen(q.n), m = plus(q.p, q.n, .015); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5, e = u.map((v, k) => v * cos(a) + w[k] * sin(a)); t.push({ ...rohr([[...plus(m, e, .02), .02], [...plus(m, e, .13), .042], [...plus(m, e, .2), .012]], 5), an: "sack", st: STRICH, a: "#5b2fc0", leicht: true }); } }
  for (let i = 0; i < 7; i++) t.push({ ...stern([-1.4 + z() * .5, 2.85 + z() * .35, -.3 - z() * .1], [0, .2, -1], .05 + z() * .05, 4, .3), an: "sack", a: "#fff0a0", b: "#ffd040" });
  return t;
} };
function koenigGeht(L, S, zeit) {
  const { G } = L, I = L.gruppe, s = S.p * 2.6, at = sin(zeit * 2.2), h = S.hol, k = S.hieb, ruf = S.typ === "ruf" || S.typ === "licht" ? 1 : 0, bod = S.typ === "boden" || S.typ === "lauf" ? 1 : 0, r = S.roll;
  G.rumpf.scale.set(1 + .025 * at + .06 * k, 1 - .03 * at + .1 * h * (1 - k) - .16 * k, 1 + .025 * at + .06 * k); G.rumpf.position.y += abs(sin(s)) * .16 * S.geh * (1 - r); G.rumpf.rotation.z = sin(s) * .1 * S.geh * (1 - r); G.rumpf.rotation.x = .16 * h * (1 - ruf) - .3 * k * (1 - ruf);
  for (const [n, v] of [["R", 1], ["L", -1]]) {
    const f = G["fuss" + n], a = G["arm" + n]; f.position.y += max(0, sin(s) * v) * .22 * S.geh * (1 - r) + .25 * r; f.position.z += -cos(s) * v * .28 * S.geh * (1 - r);
    a.rotation.z = v * (.12 + .08 * at + (ruf || bod ? 2.1 : v > 0 ? 1.9 : .3) * h + S.b * (1.1 + .5 * sin(zeit * 10.4))) * (1 - k * .6); a.rotation.x = -.5 * h + 1.1 * k * (ruf ? 0 : 1) + sin(s) * v * .5 * S.geh; if (ruf) a.rotation.z += v * sin(zeit * 22) * .18 * h;
  }
  if (bod) I.position.y += h * .55 * (1 - k); G.krone.rotation.z = -.1 + sin(zeit * 1.7) * .04 + sin(s) * .08 * S.geh; G.krone.position.y += .12 * h - .05 * k; G.sack.rotation.z = sin(zeit * 2.6 + 1) * .06 + .1 * k; G.mund.scale.y = .55 + .12 * at + .9 * (ruf ? h : h * .5) + .8 * k + .35 * S.b; G.mund.scale.x = 1 + .22 * S.b; G.mund.position.y += .06 * S.b;
  G.braueR.rotation.z = .3 * (1 - S.b) + .1 * h - .1 * S.b; G.braueL.rotation.z = -G.braueR.rotation.z; G.braueR.position.y += .14 * S.b - .07 * h; G.braueL.position.y = G.braueR.position.y;
  if (r > .05) { S.kugel = (S.kugel ?? 0) - S.v * .0145; const a = S.kugel * r; I.rotation.x = a; I.position.y += 1.35 - 1.35 * cos(a) + .1; I.position.z += -1.35 * sin(a); G.krone.position.y -= .25 * r; } else S.kugel = 0;   // Dicke Rolle
}

// ---------- Alte Klappe ----------
const KY = .72, KZ = 1.05;
const schalenPunkt = (oben, innen) => (u, v) => { const a = (u - .5) * PI * 1.16, R = 1.98 * (1 - .05 * cos(a * 2)), rip = cos(a * 9), w = innen ? .9 : 1, dom = 1.32 * sqrt(max(v, 0)) * max(0, 1 - max(v, 0) ** 2.6) ** .62 * (oben ? 1.05 : .72) * w, zack = .17 * v ** 3 * rip; return [sin(a) * R * v, KY + (oben ? dom : -dom) + zack + rip * .055 * v * (oben ? 1 : -1) * (1 - v ** 3), KZ - cos(a) * R * v]; };
function schale(oben, innen, nu, nv) { const f = flaeche(schalenPunkt(oben, innen), nu, nv, 0), { P, N, I } = f.roh, h = I.length / 2; let s = 0; for (let i = 1; i < P.length / 2; i += 3) s += N[i]; const hoch = oben !== innen, erste = s > 0 === hoch; return { roh: { P, N, I: I.slice(erste ? 0 : h, erste ? h : 2 * h) } }; }
const KLAPPE = { id: "klappe", hoehe: 3, huelle: 3.6, gelenke: { fuss: [null, 0, 0, 0], oben: ["fuss", 0, KY, KZ], stielR: ["oben", .62, 1.62, -.25], stielL: ["oben", -.62, 1.62, -.25], perle: ["fuss", 0, .72, -.1], lippe: ["fuss", 0, .7, 0] }, teile: () => {
  const z = folge(5), t = [], P = schalenPunkt(true, false), ort = (u, v) => { const p = P(u, v), e = .02, a = P(u + e, v), b = P(u - e, v), c = P(u, v + e), d = P(u, v - e), n = N3(X3(a.map((q, i) => q - b[i]), c.map((q, i) => q - d[i]))); return { p, n: n[1] < 0 ? n.map((q) => -q) : n }; };
  const r = (x, y, zz) => hypot(x, zz - KZ) / 1.98, moos = (x, y, zz) => sin(x * 3.1 + 1) * sin(zz * 3.7 + x) * .12 + .62 - r(x, y, zz);
  t.push({ ...schale(true, false, 56, 11), an: "oben", st: STEIN, a: (x, y, zz) => { const q = r(x, y, zz), s = floor(q * 7) % 2; return s ? misch("#ff8a5c", "#ff5f86", q) : misch("#ffc27a", "#e84f9a", q); }, b: (x) => (sin(x * 5) > 0 ? "#58c84a" : "#2fa862"), d: moos });
  t.push({ ...schale(false, false, 48, 7), an: "fuss", st: STEIN, a: (x, y, zz) => misch("#8a4fc8", "#f0609a", r(x, y, zz)), b: "#3fb070", d: (x, y) => .25 - y + .1 * sin(x * 6) });
  t.push({ ...schale(true, true, 48, 8), an: "oben", st: PERLMUTT, a: "#ffe3f2" }, { ...schale(false, true, 48, 8), an: "fuss", st: PERLMUTT, a: "#ffd6ea" });
  // Mantel: gewellte Lippe mit Leuchtpunkten, darin Kissen und Perle
  for (const [k, rr, farbe, b] of [[0, .86, "#7a3ff0", .13], [1, .7, "#19c8d8", .11]]) t.push({ ...rohr(Array.from({ length: 41 }, (_, i) => { const a = (i / 40 - .5) * PI * 1.02, R = 1.98 * rr; return [sin(a) * R, .62 + .1 * cos(a * 9) + k * .03, KZ - cos(a) * R, b * (.4 + .6 * sin(i / 40 * PI))]; }), 7), an: "lippe", st: GLATT, a: farbe });
  for (let i = 0; i < 13; i++) { const a = (i / 12 - .5) * PI * .92, R = 1.98 * .87; t.push({ ...kugel([sin(a) * R, .75 + .1 * cos(a * 9), KZ - cos(a) * R - .05], .05, 6), an: "lippe", st: LICHT, a: "#aefcff", b: "#3fe0ff", leicht: true }); }
  t.push({ ...innen(dreh([0, KY, .5], [0, 1, 0], [[1.5, -.42], [1.42, 0], [1.38, .35], [1.3, .7], [1.05, 1.1]], 30, (a) => 1 + .035 * cos(a * 14))), an: (x, y) => { const q = glatt(.6, 1.6, y); return [["oben", q + .001], ["fuss", 1 - q + .001]]; }, weg: (x, y, zz) => zz < .28, st: GLATT, a: (x, y) => misch("#5a1f9a", "#c03fb8", (y - .5) / 1.2) });
  t.push({ ...kugel([0, .42, -.05], [1.0, .34, .85], 20), an: "lippe", st: GLATT, a: "#ff7fa6" });
  t.push({ ...kugel([0, 1.02, -.18], .44, 22), an: "perle", st: PERLMUTT, a: "#fff6ff", b: "#fff2fb", d: 1, x: .45 });
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; t.push({ ...stern([cos(a) * .6, 1.08 + sin(a) * .5, -.45], [0, .1, -1], .09, 4, .25), an: "perle", a: "#fff8c0", b: "#ffd860" }); }
  // Moos, Blümchen, Seepocken, Seestern, Korallenkrone
  for (let i = 0; i < 26; i++) { const u = .12 + .76 * z(), v = .22 + .42 * z(), q = ort(u, v), g = .1 + .1 * z(); t.push({ ...kugel(plus(q.p, q.n, .05), [g, g * .5, g], 7), an: "oben", st: BLATT, a: ["#6fdc4f", "#38b85c", "#a8e85a"][i % 3], leicht: true }); if (i % 3 === 0) t.push({ ...stern(plus(q.p, q.n, g * .7), N3([q.n[0], q.n[1], q.n[2] - .5]), .1, 5, .6), an: "oben", st: BLATT, a: ["#ffffff", "#ffe14a", "#ff9ad0"][i / 3 % 3 | 0] }); }
  for (const [u, v] of [[.2, .75], [.24, .68], [.77, .8], [.8, .72], [.6, .82]]) { const q = ort(u, v); t.push({ ...dreh(q.p, q.n, [[.12, -.02], [.075, .13], [.05, .13], [.04, .06], [0, .05]], 9), an: "oben", st: HORN, a: "#fff0d8", b: "#ffd0b0" }); }
  { const q = ort(.34, .74); t.push({ ...stern(plus(q.p, q.n, .05), q.n, .3, 5, .4, .3), an: "oben", st: GLATT, a: "#ff7a1f" }); }
  for (const [x, h, n] of [[0, .85, 0], [-.3, .6, -.35], [.32, .66, .35], [-.13, .5, -.12], [.16, .55, .14]]) { const y = 1.95, zz = .25; t.push({ ...rohr([[x, y - .25, zz, .1], [x + n * .4, y + h * .5, zz, .075], [x + n, y + h, zz + .05, .06]], 7, 2), an: "oben", st: GLATT, a: (a, b) => misch("#e8286a", "#ffb04a", (b - 1.9) / .8) }, { ...rohr([[x + n * .4, y + h * .45, zz, .055], [x + n * .4 + .2 * (n < 0 ? -1 : 1), y + h * .72, zz - .05, .05]], 6), an: "oben", st: GLATT, a: "#ff8a4a" }); }
  // Augen auf Stielen
  for (const [n, s] of [["R", 1], ["L", -1]]) t.push({ ...rohr([[s * .62, 1.35, -.2, .17], [s * .66, 1.75, -.3, .11], [s * .7, 2.0, -.34, .13]], 9, 2), an: "stiel" + n, st: GLATT, a: "#8a3ff0" });
  t.push(augen({ an: ["stielR", "stielL"], mitte: [.7, 2.16, -.38], r: [.25, .28, .23], dreh: .12, neig: .1, iris: "#18d0c0", lid: "#7a35e0" }));
  return t;
} };
function klappeGeht(L, S, zeit) {
  const { G, eigen } = L, I = L.gruppe, z = S.zu, at = sin(zeit * 1.6), h = S.hol, k = S.hieb, s = S.p * 2.2, off = (1 - z) * (.62 + .05 * at + .22 * h) - (S.typ === "schlag" ? .5 : -.1) * k * (1 - z) + .025 * z * abs(sin(zeit * 9)) * S.wach + S.b * .12 * sin(zeit * 10.4);
  G.oben.rotation.x = max(off, .02); for (const n of ["stielR", "stielL"]) { const g = G[n], v = n === "stielR" ? 1 : -1; g.rotation.x = -max(off, .02) * .85; g.scale.y = 1 - .38 * z + .12 * h; g.position.y -= .1 * z; g.rotation.z = v * (sin(zeit * 1.9 + v) * .08 - .1 * h); }
  G.perle.scale.setScalar(max(.001, (1 - z * .75) * (1 + .04 * at + .12 * h))); G.perle.position.y += (1 - z) * .06 * at - .3 * z; G.lippe.scale.set(1 - .12 * z, 1 - .45 * z + .06 * sin(zeit * 3) * (1 - z), 1 - .12 * z); eigen.uLid.value = max(eigen.uLid.value, .42 * z); eigen.uGlut.value = 1 + .7 * h * (1 - z);
  I.position.y += abs(sin(s)) * .28 * S.geh + (S.typ === "boden" || S.typ === "lauf" ? .5 * h * (1 - k) : 0); I.rotation.x = .2 * h * (S.typ === "strahl" ? 1.2 : .6) - .18 * k - .08 * sin(s * 2) * S.geh; I.rotation.z = sin(s) * .05 * S.geh; I.scale.y = 1 - .1 * k;
}

// ---------- Distelkönigin ----------
const blatt = (p, d, b, l, br, biegung = .25) => { const n = N3(X3(d, b)); return flaeche((u, v) => { const w = br * max(sin(PI * min(1, v * .92 + .06)), 0) ** .8 * (1 + .18 * sin(v * 22)), q = (u - .5) * 2; return p.map((x, k) => x + d[k] * l * v + b[k] * w * q + n[k] * (biegung * l * v * v - abs(q) * w * .25)); }, 4, 6, .03); };
const DISTEL = { id: "distelkoenigin", hoehe: 3.9, huelle: 4, gelenke: { rock: [null, 0, 1.6, 0], saum: ["rock", 0, .7, 0], brust: ["rock", 0, 1.75, 0], kopf: ["brust", 0, 2.5, 0], armR: ["brust", .3, 2.2, 0], handR: ["armR", .72, 1.82, -.12], armL: ["brust", -.3, 2.2, 0], handL: ["armL", -.72, 1.82, -.12],
  r1: [null, 1.25, 0, -.35], q1: ["r1", 1.55, .75, -.4], r2: [null, -1.25, 0, -.35], q2: ["r2", -1.55, .75, -.4], r3: [null, 1.0, 0, .75], q3: ["r3", 1.35, .85, .85], r4: [null, -1.0, 0, .75], q4: ["r4", -1.35, .85, .85] }, teile: () => {
  const z = folge(23), t = [], rockAn = (x, y) => { const k = glatt(.5, 1.4, y); return [["rock", k + .001], ["saum", 1 - k + .001]]; };
  t.push({ ...dreh([0, 0, 0], [0, 1, 0], [[1.12, .03], [1.08, .12], [.9, .45], [.66, .85], [.42, 1.25], [.25, 1.6], [.24, 1.75]], 30, (a, v) => 1 + .07 * (1 - v) * sin(a * 9)), an: rockAn, st: BLATT, a: (x, y) => misch("#a02ac0", "#1f7a5c", y / 1.1) });
  for (const [y, r, n, l, br, f1, f2, ver] of [[.92, .6, 11, 1.0, .25, "#19b88a", "#d63fd0", 0], [1.3, .38, 9, .85, .2, "#2fd08a", "#ff5fb8", .5], [1.66, .23, 7, .55, .13, "#7ae88a", "#ffa0d8", 0]]) for (let i = 0; i < n; i++) { const a = -PI / 2 + (i + ver) / n * PI * 2, c = cos(a), s = sin(a), d = N3([c * .62, -1, s * .62]); t.push({ ...blatt([c * r, y, s * r], d, [-s, 0, c], l, br, -.22), an: rockAn, st: BLATT, a: (x, yy) => misch(f1, f2, (y - yy) / l * 1.2 - .25) }); }
  // Oberkörper und Kopf
  const brust = V(.12, ell(0, 1.75, 0, .22, .2, .17), ell(0, 2.08, -.01, .27, .24, .19)), arm = (s) => kap(s * .3, 2.2, 0, s * .72, 1.82, -.12, .085, .062), hand = (s) => V(.05, kap(s * .72, 1.82, -.12, s * .78, 1.5, -.42, .06, .05), ell(s * .79, 1.46, -.48, .085, .09, .09)), kopf = V(.08, ell(0, 2.8, -.04, .34, .36, .32), ell(0, 2.64, -.1, .24, .2, .22));
  t.push(haut([["brust", brust], ["kopf", V(.08, kopf, kap(0, 2.3, 0, 0, 2.6, 0, .085, .08)), .08], ["armR", arm(1), .06], ["armL", arm(-1), .06], ["handR", hand(1), .05], ["handL", hand(-1), .05]], { lo: [-1, 1.5, -.7], hi: [1, 3.25, .4], h: .07, st: GLATT, a: (x, y) => (y < 2.24 && abs(x) < .3 ? "#8a2fc8" : misch("#7fe8a0", "#c8ffd0", (y - 2.2) / .8)) }));
  t.push(augen({ an: "kopf", mitte: [.145, 2.83, -.3], r: [.105, .13, .08], dreh: .2, iris: "#e83fd0", lid: "#a83fc8" }));
  t.push(fest({ ...linie([[.05, 2.97, -.36], [.16, 3.03, -.34], [.29, 3.0, -.25]], .024), a: "#5a1a88" }, "kopf"), fest({ ...linie([[.24, 2.87, -.33], [.32, 2.92, -.32], [.38, 3.0, -.3]], .016), a: "#3a1050" }, "kopf"), fest({ ...kugel([.2, 2.68, -.31], [.06, .04, .03], 8), st: GLATT, a: "#ff8fc0", leicht: true }, "kopf"));
  t.push({ ...linie([[-.09, 2.62, -.33], [0, 2.6, -.355], [.09, 2.62, -.33]], .034), a: "#d81f6a", an: "kopf" });
  // Blütenschopf, Kelch, Dornenkrone, Kragen
  t.push({ ...kugel([0, 3.02, .06], [.4, .27, .37], 16), an: "kopf", st: BLATT, a: "#2fa86a" });
  for (let i = 0; i < 74; i++) { const a = i * 2.39996, q = sqrt((i + .5) / 74), n = N3([cos(a) * q * .95, 1, sin(a) * q * .95]), p = [n[0] * .3, 3.06, .06 + n[2] * .3], l = .62 + .16 * z() - q * .1; t.push({ ...rohr([[...p, .045], [...plus(p, n, l * .6), .04], [...plus(plus(p, n, l), [n[0], -.4, n[2]], .12), .008]], 4), an: "kopf", st: BLATT, a: (x, y) => misch("#8a2be8", i % 3 ? "#ff4fc0" : "#ff9ae0", (y - 3.15) / .45), leicht: true }); }
  t.push({ ...dreh([0, 2.98, -.0], [0, 1, .12], [[.37, 0], [.41, .03], [.4, .1], [.36, .1]], 22), an: "kopf", st: METALL, a: "#ffd048", b: "#ff9a30" });
  for (let i = 0; i < 9; i++) { const a = -PI / 2 + i / 9 * PI * 2, c = cos(a), s = sin(a), h = i === 0 ? .4 : .27; t.push({ ...rohr([[c * .39, 3.02, s * .39, .05], [c * .47, 3.02 + h * .55, s * .47, .032], [c * .53, 3.02 + h, s * .53, .003]], 5), an: "kopf", st: METALL, a: "#ffd850", b: "#ffa030" }); }
  t.push({ ...kugel([0, 3.05, -.43], .06, 10), an: "kopf", st: LICHT, a: "#ff8af0", b: "#e030d0", leicht: true });
  for (let i = 0; i < 7; i++) { const a = (i - 3) * .42, d = N3([sin(a), 1, .35]); t.push({ ...blatt([sin(a) * .2, 2.18, .16], d, N3([cos(a), -sin(a) * .8, 0]), .95 - abs(i - 3) * .06, .17, .12), an: "brust", st: BLATT, a: (x, y) => misch("#1fa878", "#e04fd8", (y - 2.3) / .8) }); }
  // Distelzepter
  t.push({ ...rohr([[.79, .75, -.52, .03], [.79, 1.46, -.5, .036], [.79, 2.15, -.48, .035]], 6), an: "handR", st: HOLZ, a: "#4a9a50" }, { ...kugel([.79, 2.25, -.48], [.14, .15, .14], 10), an: "handR", st: BLATT, a: "#3fc07a" });
  for (let i = 0; i < 16; i++) { const a = i * 2.4, q = sqrt(i / 16), n = N3([cos(a) * q, 1, sin(a) * q]); t.push({ ...rohr([[...plus([.79, 2.28, -.48], n, .08), .03], [...plus([.79, 2.28, -.48], n, .38), .006]], 4), an: "handR", st: LICHT, a: "#ff7ae0", b: "#a830e0", leicht: true }); }
  // Vier Ranken
  for (const [n, x, zz] of [[1, 1.25, -.35], [2, -1.25, -.35], [3, 1, .75], [4, -1, .75]]) { const s = x > 0 ? 1 : -1, k = zz > 0 ? .1 : 0, w = [[x, -.1, zz, .15], [x + s * .22, .35, zz, .13], [x + s * .3, .75 + k, zz - .05, .11], [x + s * .12, 1.2 + k, zz - .1, .085], [x - s * .22, 1.45 + k, zz - .14, .06], [x - s * .42, 1.28 + k, zz - .16, .035], [x - s * .34, 1.1 + k, zz - .16, .015]], an = (a, y) => { const q = glatt(.55, .95, y); return [["r" + n, 1 - q + .001], ["q" + n, q + .001]]; };
    t.push({ ...rohr(w, 7, 3), an, st: BLATT, a: (a, y) => misch("#1c8a5a", "#58d86a", y / 1.4) });
    for (let i = 0; i < 9; i++) { const q = w[1 + i % 4], a = i * 2.2, d = N3([cos(a), .25, sin(a)]); t.push({ ...rohr([[...plus(q.slice(0, 3), d, q[3] * .7), .035], [...plus(q.slice(0, 3), d, q[3] + .15), .002]], 4), an, st: HORN, a: "#ffd070", leicht: true }); }
    t.push({ ...stern([x - s * .22, 1.56 + k, zz - .2], [0, .3, -1], .16, 6, .55), an: "q" + n, st: BLATT, a: "#ff6ad0" }); }
  return t;
} };
function distelGeht(L, S, zeit) {
  const { G } = L, at = sin(zeit * 1.8), h = S.hol, k = S.hieb, s = S.p * 2.4, ranke = S.typ === "schlag" ? .25 : 1;
  G.rock.position.y += .025 * at + .16 * h * ranke; G.rock.rotation.x = -.12 * S.geh + .1 * h - .22 * k; G.rock.rotation.z = sin(zeit * 1.3) * .025; G.saum.rotation.y = sin(s) * .22 * S.geh + sin(zeit * 1.1) * .06; G.saum.rotation.x = .16 * S.geh + .1 * k; G.saum.scale.x = G.saum.scale.z = 1 + .05 * sin(s * 2) * S.geh + .14 * h * ranke;
  G.brust.rotation.z = -sin(zeit * 1.3) * .03; G.kopf.rotation.x = .16 * h - .2 * k + .04 * at; G.kopf.rotation.z = sin(zeit * .9) * .06 + S.b * sin(zeit * 5.2) * .1;
  G.armR.rotation.z = .06 * at + 1.7 * h + S.b * (.9 + .3 * sin(zeit * 10.4)); G.armL.rotation.z = -(.06 * at + (ranke === 1 ? 1.7 : .4) * h + S.b * (.9 + .3 * sin(zeit * 10.4))); G.armR.rotation.x = 1.0 * k; G.armL.rotation.x = 1.0 * k * ranke; G.handR.rotation.x = -.35 * h - .5 * k; G.handR.rotation.z = -G.armR.rotation.z * .9;
  for (let i = 1; i < 5; i++) { const v = i % 2 ? 1 : -1, r = G["r" + i], q = G["q" + i], u = zeit * 1.7 + i * 1.9; r.rotation.z = v * (.1 * sin(u) - .28 * h * ranke + .75 * k * ranke); r.rotation.x = .08 * cos(u * .8); r.scale.setScalar(.86 + .55 * h * ranke + .25 * k * ranke - .15 * S.b); q.rotation.z = v * (.16 * sin(u * 1.2 + 1) - .5 * h * ranke + .5 * k * ranke); }
}

// ---------- Sternenhirsch ----------
const HIRSCH = { id: "grauhirsch", hoehe: 4.1, huelle: 4.2, gelenke: { rumpf: [null, 0, 1.7, 0], hals: ["rumpf", 0, 2.0, -.75], kopf: ["hals", 0, 2.85, -1.2], ohrR: ["kopf", .26, 3.05, -1.12], ohrL: ["kopf", -.26, 3.05, -1.12], schwanz: ["rumpf", 0, 2.0, 1.15], vR: ["rumpf", .33, 1.5, -.68], wvR: ["vR", .33, .8, -.66], vL: ["rumpf", -.33, 1.5, -.68], wvL: ["vL", -.33, .8, -.66], hR: ["rumpf", .33, 1.5, .78], whR: ["hR", .34, .82, .95], hL: ["rumpf", -.33, 1.5, .78], whL: ["hL", -.34, .82, .95] }, teile: () => {
  const z = folge(77), t = [], rumpf = V(.3, ell(0, 1.78, -.5, .53, .6, .62), ell(0, 1.78, .3, .47, .5, .72), ell(0, 1.82, .75, .47, .5, .46)), hals = V(.15, kap(0, 2.0, -.75, 0, 2.7, -1.08, .36, .25), ell(0, 1.95, -.98, .3, .42, .26)), kopf = V(.12, ell(0, 2.95, -1.2, .3, .3, .33), kap(0, 2.88, -1.35, 0, 2.7, -1.78, .21, .16), ell(0, 2.69, -1.8, .19, .16, .16));
  const vorn = (s) => kap(s * .33, 1.5, -.68, s * .33, .8, -.66, .21, .125), vu = (s) => V(.05, kap(s * .33, .8, -.66, s * .33, .24, -.68, .115, .09), ell(s * .33, .2, -.7, .13, .12, .15)), hint = (s) => V(.12, ell(s * .33, 1.5, .8, .24, .42, .36), kap(s * .33, 1.3, .8, s * .34, .82, .95, .2, .12)), hu = (s) => V(.05, kap(s * .34, .82, .95, s * .33, .24, .8, .11, .09), ell(s * .33, .2, .78, .13, .12, .15));
  const ganz = V(.2, rumpf, hals), blau = (x, y, zz) => (y < 1.05 ? misch("#1a1c78", "#3a48d8", y / 1.05) : misch("#4a2fc8", "#1c2aa0", (y - 1.2) / 1.2 + .25 * sin(zz * 3))), maul = ell(0, 2.62, -1.98, .24, .2, .28);
  t.push(haut([["rumpf", rumpf], ["hals", hals, .25], ["kopf", kopf, .12], ["vR", vorn(1), .15], ["vL", vorn(-1), .15], ["wvR", vu(1), .06], ["wvL", vu(-1), .06], ["hR", hint(1), .15], ["hL", hint(-1), .15], ["whR", hu(1), .06], ["whL", hu(-1), .06]],
    { lo: [-.8, 0, -2.1], hi: [.8, 3.4, 1.4], h: .086, st: FELL, a: blau, b: "#a9b8ff", d: (x, y, zz) => max(-maul(x, y, zz), 1.36 - y - (y < 1.1 ? 9 : 0) - abs(x) * .6, .34 - y) * .5, x: .3 }));
  for (const s of [1, -1]) for (const [zz, g] of [[-.7, "wv"], [.78, "wh"]]) t.push({ ...dreh([s * .33, 0, zz - .02], [0, 1, 0], [[.17, .0], [.17, .04], [.135, .2], [.1, .22]], 12), an: g + (s > 0 ? "R" : "L"), st: METALL, a: "#ffcf4a", b: "#ffa030" });
  // Brustkragen aus Flausch
  for (let i = 0; i < 22; i++) { const a = (i / 21 - .5) * 2.9, r = i % 2, p = auf(ganz, [0, 2.25 - r * .22, -.85], [sin(a), .1, -cos(a)]); if (!p) continue; const m = plus(p.p, p.n, .12); t.push({ ...rohr([[...plus(p.p, p.n, -.06), .15], [...plus(m, [0, -1, 0], .18), .11], [...plus(m, [0, -1, 0], .46), .01]], 6), an: "hals", st: FELL, a: i % 3 ? "#c9d2ff" : "#9aa8ff", x: .4 }); }
  // Sterne im Fell, dichter entlang eines Bandes über den Rücken
  for (let i = 0; i < 90; i++) { const band = i < 48, zz = -.95 + z() * 2.0, a = band ? (z() - .5) * 1.1 + (i % 2 ? .75 : -.75) : (z() - .5) * 4.4, q = auf(ganz, [0, 1.85, zz], [sin(a), cos(a), 0]); if (!q || q.p[1] < 1.25) continue; const r = band ? .022 + z() * .045 : .03 + z() * .05; t.push({ ...stern(plus(q.p, q.n, .035), q.n, i % 9 === 0 ? .11 : r * 1.25, 4, .3, z() * 2), an: q.p[2] < -.8 && q.p[1] > 1.9 ? "hals" : "rumpf", a: i % 4 ? "#fff8dc" : i % 8 ? "#9af4ff" : "#ffc8f4", b: "#ffe9a0" }); }
  for (let i = 0; i < 16; i++) { const a = (z() - .5) * 3.4, h = z(), q = auf(hals, [0, 2.15 + h * .55, -.8 - h * .28], [sin(a), .2, -cos(a) * .4 + .3]); if (q) t.push({ ...stern(plus(q.p, q.n, .035), q.n, .035 + z() * .04, 4, .3, z()), an: "hals", a: "#fff8dc", b: "#ffe9a0" }); }
  // Kopf
  t.push(augen({ an: "kopf", mitte: [.235, 3.02, -1.38], r: [.125, .15, .12], dreh: .5, neig: .05, iris: "#ffc83a", lid: "#3a30b8" }), { ...kugel([0, 2.77, -1.94], [.115, .085, .07], 12), an: "kopf", st: GLATT, a: "#2a1050" }, { ...linie([[-.1, 2.6, -1.9], [0, 2.57, -1.945], [.1, 2.6, -1.9]], .02), a: "#3a1a70", an: "kopf" }, { ...stern([0, 3.12, -1.52], N3([0, .55, -1]), .16, 4, .3), an: "kopf", a: "#fff6c8", b: "#ffd860" });
  t.push(spiegeln({ ...blatt([.24, 3.06, -1.12], N3([1, .38, .1]), N3([-.3, 1, -.3]), .46, .13, .1), an: "ohrR", st: BLATT, a: "#3a3ad0", b: "#ff9ad8", d: (x, y) => .1 - hypot((x - .46) * .5, y - 3.14) }));
  // Geweih mit Leuchtpilzen
  const G0 = [[.12, 3.2, -1.12, .075], [.36, 3.42, -1.02, .07], [.66, 3.6, -.95, .064], [.86, 3.88, -.98, .054], [.84, 4.2, -1.05, .02]], gold = (x, y) => misch("#ffb84a", "#fff0a8", (y - 3.2) / .9), ast = (e, gl, ...q) => fest({ ...rohr(q, e, gl), st: HORN, a: gold, b: gold, d: 1, x: .85 }, "kopf");
  t.push(ast(7, 3, ...G0), ast(6, 2, [.2, 3.28, -1.1, .055], [.26, 3.42, -1.34, .045], [.24, 3.68, -1.46, .012]), ast(6, 2, [.42, 3.46, -1.0, .055], [.42, 3.76, -1.02, .045], [.34, 4.02, -1.06, .012]), ast(6, 2, [.68, 3.62, -.95, .05], [.96, 3.62, -1.02, .042], [1.16, 3.82, -1.08, .012]), ast(6, 2, [.84, 3.84, -.98, .045], [1.04, 3.98, -1.02, .035], [1.08, 4.2, -1.06, .01]));
  const pilz = (x, y, zz, r, f) => [{ ...rohr([[x, y - .02, zz, r * .3], [x, y + r * .9, zz, r * .24]], 6), an: "kopf", st: HORN, a: "#fff0e0", leicht: true }, { ...dreh([x, y + r * .8, zz], [0, 1, 0], [[r * .3, .0], [r, .0], [r * .92, r * .32], [r * .55, r * .66], [0, r * .78]], 11), an: "kopf", st: LICHT, a: f, b: f, leicht: true }];
  for (const [x, y, zz, r, f] of [[.36, 3.46, -1.02, .13, "#4ff0e0"], [.56, 3.58, -.97, .1, "#ff7ad8"], [.78, 3.72, -.96, .14, "#6ad8ff"], [.98, 3.65, -1.02, .09, "#b88aff"], [-.3, 3.42, -1.04, .1, "#ff7ad8"], [-.48, 3.54, -.98, .14, "#4ff0e0"], [-.72, 3.68, -.96, .1, "#b88aff"], [-.95, 3.66, -1.02, .13, "#6ad8ff"]]) t.push(...pilz(x, y, zz, r * 1.45, f));
  t.push({ ...rohr([[0, 2.0, 1.12, .13], [0, 2.12, 1.32, .16], [0, 2.02, 1.55, .02]], 8, 2), an: "schwanz", st: FELL, a: "#c9d2ff", x: .7 });
  return t;
} };
function hirschGeht(L, S, zeit) {
  const { G } = L, I = L.gruppe, lauf = klemme((S.v - 3.5) / 3, 0, 1), s = S.p * (2.1 - .9 * lauf), g = S.geh, h = S.hol, k = S.hieb, an = S.typ === "lauf", bod = S.typ !== "schlag" && !an, at = sin(zeit * 1.7);
  const bein = (o, u, ph) => { const a = s + ph; G[o].rotation.x = sin(a) * (.45 + .3 * lauf) * g; G[u].rotation.x = max(0, cos(a)) * -(.7 + .4 * lauf) * g; };
  bein("vR", "wvR", 0); bein("vL", "wvL", PI * (1 - lauf * .8)); bein("hR", "whR", PI * (1 - lauf * .3)); bein("hL", "whL", PI * .9 * lauf);
  G.rumpf.position.y += .02 * at + abs(sin(s)) * (.06 + .18 * lauf) * g; G.rumpf.rotation.x = sin(s + .6) * .1 * lauf * g; G.hals.rotation.x = .04 * at - .08 * sin(s) * g - .9 * S.roll; G.kopf.rotation.x = -.03 * at - .4 * S.roll; G.kopf.rotation.y = sin(zeit * .6) * .12 * (1 - S.wach);
  if (an) { G.hals.rotation.x -= .75 * h + .7 * k * (1 - S.roll); G.kopf.rotation.x -= .5 * h + .45 * k * (1 - S.roll); G.rumpf.position.y -= .14 * h; G.rumpf.rotation.x -= .08 * h; I.position.z += .4 * h; G.vR.rotation.x += h * (.35 + .55 * sin(zeit * 9)); G.wvR.rotation.x -= h * .8 * max(0, sin(zeit * 9)); }
  else if (bod) { G.rumpf.rotation.x += .62 * h - .1 * k; G.rumpf.position.y += .32 * h; G.vR.rotation.x += 1.0 * h; G.vL.rotation.x += .8 * h; G.wvR.rotation.x -= 1.3 * h; G.wvL.rotation.x -= 1.1 * h; G.hR.rotation.x -= .6 * h; G.hL.rotation.x -= .6 * h; G.hals.rotation.x -= .3 * h + .3 * k; }
  else { G.hals.rotation.x += .4 * h - .8 * k; G.kopf.rotation.x += .1 * h - .5 * k; G.kopf.rotation.z = .35 * h - .5 * k; I.position.z -= .35 * k; }
  G.ohrR.rotation.z = .1 * at - .3 * h; G.ohrL.rotation.z = -.1 * at + .3 * h; G.ohrR.rotation.y = max(0, sin(zeit * 1.1) - .8) * 2; G.schwanz.rotation.y = sin(zeit * (3 + 5 * S.b)) * (.15 + .5 * S.b); G.schwanz.rotation.x = -.4 * S.b;
}

// ---------- Mahlsteinzwillinge ----------
// A: rund, Rubin und Gold, Sonne, Schnurrbart. B: gezahnt, Saphir und Silber, Mond, Wimpern. Der Reif rollt, das Gesicht bleibt aufrecht.
const steinPlan = (B) => ({ id: B ? "mahlsteinB" : "mahlsteinA", hoehe: 3.3, huelle: 3.2, gelenke: { mitte: [null, 0, 1.55, 0], reif: ["mitte", 0, 1.55, 0], mund: ["mitte", 0, 1.22, -.55], braueR: ["mitte", .3, 2.02, -.5], braueL: ["mitte", -.3, 2.02, -.5], handR: [null, 1.95, 1.1, -.5], handL: [null, -1.95, 1.1, -.5] }, teile: () => {
  const t = [], M = [0, 1.55, 0], F = B ? { stein: "#3f5ee0", stein2: "#6a3fe0", rand: "#d8e8ff", rand2: "#9ab8f0", feld: "#1c2a90", haut: "#8adcf4", backe: "#ff8ac8", juwel: ["#4ff0e8", "#b07aff", "#ff7ad0"], iris: "#a050ff", lid: "#3f7ae0", mund: "#3a1a78" } : { stein: "#e0384e", stein2: "#ff7a3a", rand: "#ffd048", rand2: "#ff9a28", feld: "#a01848", haut: "#ffc67a", backe: "#ff6a5a", juwel: ["#ffe45a", "#4fe0b0", "#ff70a8"], iris: "#2fa860", lid: "#e8843a", mund: "#7a1428" };
  const zahn = B ? (a) => (sin(a * 12) > 0 ? 1 : .93) : null, seg = B ? 72 : 48, R = 1.55, reif = (p, st, a, b, w = null, s = seg) => t.push({ ...dreh(M, [0, 0, -1], p, s, w), an: "reif", st, a, b });
  reif([[R - .1, -.36], [R, -.27], [R, .27], [R - .1, .36]], STEIN, (x, y) => misch(F.stein, F.stein2, .5 + .5 * sin(Math.atan2(y - 1.55, x) * 4)), F.stein, zahn);
  reif([[R - .08, .34], [R - .16, .42], [R - .27, .42], [R - .33, .36]], METALL, F.rand, F.rand2, zahn); reif([[R - .33, -.36], [R - .27, -.42], [R - .16, -.42], [R - .08, -.34]], METALL, F.rand, F.rand2, zahn);
  reif([[R - .32, .34], [.85, .34]], STEIN, F.feld, F.feld, null, 36); reif([[0, -.34], [R - .3, -.34]], STEIN, F.feld, F.feld, null, 30);
  // Malerei auf dem Mahlfeld: Strahlen oder Monde, dazwischen Juwelen
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, c = cos(a), s = sin(a), an = "reif", o = (r, zz) => [c * r, 1.55 + s * r, zz]; for (const v of [-1, 1]) {
    if (B) t.push(i % 2 ? { ...stern(o(1.03, v * .35), [0, 0, v], .15, 4, .32, a), an, a: "#fff6d0", b: "#ffe08a" } : { ...rohr(Array.from({ length: 6 }, (_, j) => { const w = a + .6 + j / 5 * 4, q = .115; return [c * 1.03 + cos(w) * q, 1.55 + s * 1.03 + sin(w) * q, v * .35, .008 + .045 * sin(j / 5 * PI)]; }), 5), an, st: METALL, a: "#f4f8ff", b: "#c8d8ff", leicht: true });
    else t.push({ ...rohr([[...o(.86, v * .33), .09], [...o(1.05, v * .33), .05 + .02 * (i % 2)], [...o(1.24, v * .33), .006]], 5), an, st: METALL, a: i % 2 ? "#ffe060" : "#ff9a3a", b: "#ff9a3a", leicht: true }); }
    const b = a + PI / 12, n = [cos(b), sin(b), 0], q = R * (B ? .93 : 1) - .02; t.push({ ...dreh([n[0] * q, 1.55 + n[1] * q, 0], n, [[.15, 0], [.13, .06], [.08, .1], [0, .11]], 8), an, st: GLATT, a: F.juwel[i % 3], b: F.juwel[i % 3], d: 1, x: .35, leicht: true }); }
  // Gesicht auf der Nabe
  t.push({ ...dreh(M, [0, 0, -1], [[.92, .2], [.92, .42], [.86, .48], [.8, .47], [.78, .43]], 34), an: "mitte", st: METALL, a: F.rand, b: F.rand2 }, { ...dreh(M, [0, 0, -1], [[.8, .42], [.7, .5], [.45, .57], [.2, .6], [0, .6]], 28), an: "mitte", st: GLATT, a: F.haut, b: F.haut, d: 1, x: .35 });
  t.push(augen({ an: "mitte", mitte: [.29, 1.72, -.52], r: [.21, .25, .15], dreh: .12, iris: F.iris, lid: F.lid }), fest({ ...kugel([.5, 1.36, -.55], [.13, .09, .05], 10), st: GLATT, a: F.backe, leicht: true }, "mitte"), { ...kugel([0, 1.5, -.66], B ? [.08, .08, .1] : [.17, .14, .16], 12), an: "mitte", st: GLATT, a: B ? "#6ac4ec" : "#ff9a5a" });
  t.push(mund([0, 1.2, -.57], [.25, .13, .07], "mund", F.mund), { ...kugel([-.06, 1.28, -.62], [.06, .05, .03], 8), an: "mund", st: GLATT, a: "#ffffff", leicht: true });
  if (B) t.push(fest({ ...linie([[.45, 1.86, -.6], [.55, 1.95, -.6], [.6, 2.08, -.58]], .028), a: "#1c1a60" }, "mitte"), fest({ ...linie([[.49, 1.76, -.58], [.61, 1.81, -.58], [.68, 1.91, -.56]], .026), a: "#1c1a60" }, "mitte"), { ...stern([0, 2.12, -.58], [0, .1, -1], .14, 4, .35), an: "mitte", a: "#fff6d0", b: "#ffe08a" });
  else t.push(fest({ ...rohr([[0, 1.36, -.7, .07], [.2, 1.31, -.7, .1], [.42, 1.3, -.64, .07], [.56, 1.46, -.6, .015]], 7, 2), st: FELL, a: "#fff0c0", x: .3 }, "mitte"));
  t.push(spiegeln({ ...linie([[.1, 1.98, -.6], [.3, 2.08, -.58], [.5, 2.0, -.55]], B ? .035 : .075), a: B ? "#1c1a60" : "#fff0c0", an: "braueR" }));
  for (const [n, s] of [["R", 1], ["L", -1]]) t.push({ f: V(.06, ell(s * 1.95, 1.1, -.5, .29, .25, .27), ...[-.17, 0, .17].map((x) => ell(s * 1.95 + x, 1.0, -.7, .095, .13, .13)), ell(s * 1.74, 1.3, -.58, .1, .15, .11)), lo: [s * 1.95 - .5, .65, -.98], hi: [s * 1.95 + .5, 1.6, -.05], h: .068, an: "hand" + n, st: STEIN, a: F.stein, b: F.stein2 }, { ...dreh([s * 1.95, 1.18, -.24], [0, .35, 1], [[.2, -.07], [.27, 0], [.2, .07], [0, .1]], 14), an: "hand" + n, st: METALL, a: F.rand, b: F.rand2 }, { ...stern([s * 1.95, 1.23, -.74], N3([0, .6, -1]), .13, B ? 4 : 8, B ? .3 : .55), an: "hand" + n, a: "#fff2b0", b: "#ffd860" });
  return t;
} });
const steinGeht = (B) => (L, S, zeit, dt) => {
  const { G } = L, I = L.gruppe, v = B ? -1 : 1, h = S.hol, k = S.hieb, roll = S.typ === "lauf" ? 1 : 0, bod = S.typ !== "schlag" && !roll ? 1 : 0, at = sin(zeit * 2 + (B ? 1.5 : 0));
  S.dreh = (S.dreh || 0) + dt * (S.v / 1.55 + roll * h * 9 + S.b * 1.2); const quer = klemme(S.geh * (.65 + .35 * S.roll) + roll * h, 0, 1);
  I.rotation.y = v * 1.1 * quer; G.reif.rotation.z = -v * S.dreh + sin(zeit * .8) * .08 * (1 - quer) - v * k * .6;
  I.position.y += .5 * h * bod * (1 - k) + abs(sin(S.p * 1.7)) * .06 * S.geh; I.rotation.x = .16 * h * (1 - roll) - .28 * k * (1 - roll); I.rotation.z = -v * .12 * S.geh + .03 * at; I.scale.y = 1 - .1 * k * bod + .015 * at; G.mitte.rotation.z = -I.rotation.z * .6;
  if (S.taumel > .01) { I.rotation.z += .3 * S.taumel * sin(zeit * 2.6); I.position.y -= .12 * S.taumel; }
  G.mund.scale.set(1 - .1 * h, .6 + .06 * at + 1.0 * h + .5 * S.b + .5 * k, 1); G.braueR.rotation.z = (1 - S.b) * .35 + .2 * h; G.braueL.rotation.z = -G.braueR.rotation.z; G.braueR.position.y = G.braueL.position.y = L.ruhe.braueR.y - .06 * h + .08 * S.b;
  for (const [n, s] of [["R", 1], ["L", -1]]) { const g = G["hand" + n]; g.position.y += .08 * sin(zeit * 2.2 + s) + 1.5 * h * (bod || s === v ? 1 : .2) - .5 * k + S.b * (.7 + .35 * sin(zeit * 10.4 + s)); g.position.x -= s * (.35 * quer + .5 * k * (bod ? .3 : 1)); g.position.z += .25 * h - 1.0 * k; g.rotation.x = -.6 * h + .9 * k; }
};

// ---------- Mehlmotte ----------
const MOTTE = { id: "mehlmotte", hoehe: 4, huelle: 4, gelenke: { rumpf: [null, 0, 2.1, 0], kopf: ["rumpf", 0, 2.55, -.12], leib: ["rumpf", 0, 1.9, .05], fuehlR: ["kopf", .12, 2.95, -.2], fuehlL: ["kopf", -.12, 2.95, -.2], obR: ["rumpf", .25, 2.35, .1], obL: ["rumpf", -.25, 2.35, .1], unR: ["rumpf", .22, 1.95, .14], unL: ["rumpf", -.22, 1.95, .14], armR: ["rumpf", .3, 2.1, -.25], armL: ["rumpf", -.3, 2.1, -.25], staub: [null, 0, 1.2, 0] }, teile: () => {
  const z = folge(31), t = [], brust = ell(0, 2.12, 0, .44, .46, .4), hint = V(.12, ell(0, 1.68, .05, .36, .4, .34), ell(0, 1.28, .08, .27, .32, .26), ell(0, .98, .08, .15, .2, .15)), kopf = ell(0, 2.72, -.12, .42, .38, .37);
  t.push(haut([["rumpf", brust], ["leib", hint, .1], ["kopf", kopf, .1]], { lo: [-.7, .7, -.7], hi: [.7, 3.25, .6], h: .074, st: FELL, a: (x, y) => (y > 2.4 ? "#ffe6c0" : floor(y * 4.2) % 2 ? "#ffb85a" : "#e85aa8"), b: "#fff6e0", d: (x, y, zz) => .24 - hypot(x, (y - 2.68) * 1.1) - (zz > -.2 ? 1 : 0), x: .9 }));
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, n = N3([cos(a), -.15, sin(a)]), p = [n[0] * .36, 2.42, n[2] * .33]; t.push({ ...rohr([[...plus(p, n, -.05), .13], [...plus(p, n, .18), .1], [...plus(plus(p, n, .34), [0, -1, 0], .12), .01]], 6), an: "rumpf", st: FELL, a: i % 2 ? "#fff4e0" : "#ffd0ec", x: .6 }); }
  // Vier Flügel mit Augenflecken
  const flug = (o, r1, r2, w1, w2, wel) => (u, v) => { const a = w1 + (w2 - w1) * u, r = v * (r1 + (r2 - r1) * u) * max(sin(PI * (.12 + .76 * u)), 0) ** .45 * (1 + wel * cos(u * PI * 7) * v * v); return [o[0] + cos(a) * r, o[1] + sin(a) * r, o[2] + .28 * v * v]; };
  const O = [.25, 2.35, .1], U = [.22, 1.95, .14], dO = [1.42, 2.98], dU = [1.05, 1.32];
  const farbeO = (x, y) => { const r = hypot(x - O[0], y - O[1]), e = hypot(x - dO[0], y - dO[1]); return r > 1.72 ? "#ffd86a" : r > 1.5 ? "#6a2fd8" : e < .52 ? "#ff8ad0" : misch("#ff9a5a", "#8a4ff0", r / 1.6); }, farbeU = (x, y) => { const r = hypot(x - U[0], y - U[1]), e = hypot(x - dU[0], y - dU[1]); return r > 1.28 ? "#ffd86a" : r > 1.1 ? "#1f9ad8" : e < .36 ? "#a8f4ff" : misch("#ffb06a", "#20c8c8", r / 1.1); };
  t.push(spiegeln({ ...flaeche(flug(O, 2.2, 1.8, 1.42, -.42, .05), 22, 13, .03), an: "obR", st: PERLMUTT, a: farbeO }), spiegeln({ ...flaeche(flug(U, 1.6, 1.5, .25, -1.5, .07), 18, 10, .03), an: "unR", st: PERLMUTT, a: farbeU }));
  const fleck = (o, an, zz, r) => [[r, "#3a1a90", 0], [r * .72, "#ffcf3a", .02], [r * .46, "#ff4fa0", .035], [r * .2, "#ffffff", .05]].flatMap(([q, f, h]) => [-1, 1].map((v) => ({ ...dreh([o[0], o[1], zz + v * (.035 + h)], [0, 0, v], [[q, 0], [q * .8, .012], [0, .015]], 14), st: h ? LICHT : GLATT, a: f, b: f, leicht: true, an })));
  for (const q of [...fleck(dO, "obR", .2, .34), ...fleck(dU, "unR", .24, .24)]) t.push(spiegeln(q));
  for (let i = 0; i < 7; i++) { const a = 1.08 - i * .19, r = 1.62; t.push(spiegeln({ ...stern([O[0] + cos(a) * r, O[1] + sin(a) * r, .2], [0, 0, -1], .075, 4, .35), an: "obR", a: "#fff6c0", b: "#ffe070" })); }
  // Kopf, Fühler, Beinchen
  t.push(augen({ an: "kopf", mitte: [.2, 2.76, -.4], r: [.18, .21, .13], dreh: .28, iris: "#e8409a", lid: "#ffb070" }), { ...linie([[-.1, 2.53, -.47], [0, 2.49, -.49], [.1, 2.53, -.47]], .03), a: "#a02a68", an: "kopf" }, fest({ ...kugel([.3, 2.58, -.41], [.07, .05, .03], 8), st: GLATT, a: "#ff8aa8", leicht: true }, "kopf"));
  const stiel = [[.12, 3.0, -.2], [.26, 3.4, -.24], [.55, 3.72, -.26], [.86, 3.76, -.26]]; t.push(spiegeln({ ...rohr(stiel.map((p, i) => [...p, .038 - i * .008]), 5, 3), an: "fuehlR", st: HORN, a: "#8a3fd0" }));
  for (let i = 0; i < 9; i++) { const f = .22 + i / 9 * .78, j = min(2, floor(f * 3)), q = f * 3 - j, p = stiel[j].map((v, k) => v + (stiel[j + 1][k] - v) * q), d = N3(stiel[j + 1].map((v, k) => v - stiel[j][k])), n = [-d[1], d[0], 0]; for (const s of [1, -1]) t.push(spiegeln({ ...rohr([[...p, .018], [...plus(plus(p, n, s * .17 * sin(PI * (.2 + .7 * f))), d, .1), .004]], 3), an: "fuehlR", st: BLATT, a: i % 2 ? "#ff9ad0" : "#ffd070", leicht: true })); }
  t.push(spiegeln({ ...rohr([[.3, 2.1, -.25, .07], [.48, 1.86, -.45, .055], [.36, 1.68, -.62, .06]], 6, 2), an: "armR", st: FELL, a: "#8a3fd0", x: .2 }));
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .6 + z() * 1.5; t.push({ ...stern([cos(a) * r, .2 + z() * 2.4, sin(a) * r * .7], [0, .15, -1], .045 + z() * .06, 4, .3), an: "staub", a: ["#fff4b0", "#ff9ae0", "#9af0ff"][i % 3], b: ["#ffd860", "#ff5fc8", "#4fd8ff"][i % 3] }); }
  return t;
} };
function motteGeht(L, S, zeit, dt) {
  const { G } = L, I = L.gruppe, h = S.hol, k = S.hieb, licht = S.typ === "schlag" || S.typ === "lauf" ? 0 : 1; S.fl += dt * (5 + 3 * S.geh + 3 * S.b) * (1 - .7 * h); const f = sin(S.fl), at = sin(zeit * 1.9);
  I.position.y += .28 + .16 * at + .5 * h - .35 * k; I.position.x += .1 * sin(zeit * 1.1); G.rumpf.rotation.x = -.18 * S.geh + .28 * h - .4 * k; G.leib.rotation.x = .15 + .08 * f + .3 * h - .5 * k;
  for (const [n, s] of [["R", 1], ["L", -1]]) { const o = .32 + .42 * f; G["ob" + n].rotation.y = s * (o * (1 - h) - (licht ? -.75 : .3) * h - .8 * k); G["ob" + n].rotation.z = s * (.06 * f + .28 * h - .2 * k); G["un" + n].rotation.y = s * ((o + .1) * (1 - h) + (licht ? .6 : -.2) * h - .7 * k); G["un" + n].rotation.z = s * (-.05 * f - .18 * h); G["fuehl" + n].rotation.z = s * (.08 * sin(zeit * 2.7 + s) - .25 * h); G["fuehl" + n].rotation.x = .1 * at - .3 * k; G["arm" + n].rotation.x = .2 * f + .9 * h * (1 - licht) + S.b * .6 * abs(sin(zeit * 5.2)); }
  G.staub.rotation.y = zeit * .5; G.staub.position.y += .15 * sin(zeit * .9); G.staub.scale.setScalar(1 + .5 * h + .9 * k); G.kopf.rotation.z = .06 * sin(zeit * 1.3); G.kopf.rotation.x = .1 * h - .15 * k;
}

// ---------- Müller Fahl ----------
// Kleider über der Figur „mueller“: Gelenke des Leibs hängen an denen der Figur. Die Goldstickerei steckt je Abschnitt (m1 bis m3) erst unter dem Stoff und tritt dann hervor.
const MM = 1.12, HAND = [.15 * MM, 1.1 * MM], KH = 1.545 * MM, MGROSS = 1.5;
const MUELLER = { id: "mueller-kleid", hoehe: 3.6, huelle: 3, gelenke: { koerper: [null, 0, 0, 0], kopf: ["koerper", 0, KH, 0], armR: ["koerper", -HAND[0], HAND[1], 0], armL: ["koerper", HAND[0], HAND[1], 0], stab: ["koerper", 0, 0, 0], m1: ["koerper", 0, .95, 0], m2: ["koerper", 0, .95, 0], m3: ["koerper", 0, .95, 0], h2: ["kopf", 0, KH + .4, 0], h3: ["kopf", 0, KH + .4, 0], funken: ["koerper", 0, 1.1, 0] }, teile: () => {
  const z = folge(9), t = [], rumpf = V(.14, ell(0, 1.02, 0, .37, .34, .33), ell(0, .76, 0, .37, .25, .34), ell(0, 1.2, 0, .31, .15, .23)), unten = (x, y, zz) => max((hypot(x, zz * 1.06) - .36 - max(0, .8 - y) * .3 - .016 * sin(Math.atan2(x, zz) * 11) * glatt(.8, .35, y)) * .85, max(.24 - y, y - .85)), auss = V(.06, rumpf, unten);
  for (const [n, v] of [["armR", -1], ["armL", 1]]) t.push({ ...rohr([[v * (HAND[0] + .0), HAND[1] + .02, 0, .15], [v * (HAND[0] + .05), HAND[1] - .2, 0, .165], [v * (HAND[0] + .1), HAND[1] - .5, 0, .2]], 14, 2), an: n, st: TUCH, a: "#2c3a9c" }, { ...dreh([v * (HAND[0] + .1), HAND[1] - .5, 0], [v * .12, -1, 0], [[.19, -.05], [.215, 0], [.19, .03]], 16), an: n, st: TUCH, a: "#e8b84a" });
  t.push(haut([["koerper", auss]], { lo: [-.62, .2, -.62], hi: [.62, 1.42, .62], h: .07, st: TUCH, a: (x, y) => misch("#1c2470", "#3546b0", (y - .2) / 1.1), b: "#e8b84a", d: (x, y) => .3 - y }));
  // Schürze mit Mühlenzeichen, Bänder
  t.push({ ...flaeche((u, v) => { const y = 1.24 - v * .98, br = v < .28 ? .15 + v * .28 : .3 + (v - .28) * .08, x = (u - .5) * 2 * br, q = auf(auss, [0, y, 0], [x, 0, -.42], 1.2), p = q ? q.p : [x, y, -.4]; return [x, y, min(p[2], -.3) - .035]; }, 12, 14, .02), an: "koerper", st: TUCH, a: "#fff1d2", b: "#e05a78", d: (x, y) => .34 - y });
  t.push(fest({ ...linie([[.12, 1.24, -.33], [.2, 1.36, -.2], [.16, 1.42, 0]], .03), a: "#fff1d2" }, "koerper"), { ...dreh([0, .93, 0], [0, 1, 0], [[.4, -.035], [.43, 0], [.4, .035]], 26), an: "koerper", st: TUCH, a: "#e05a78" });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, e = [cos(a), sin(a), -.02], m = [0, .68, -.485]; t.push({ ...rohr([[...plus(m, e, .02), .012], [...plus(m, e, .1), .035], [...plus(m, e, .15), .01]], 5), an: "koerper", st: STRICH, a: "#5b2fc0", leicht: true }); }
  // Mütze, Brauen, Schnurrbart
  const muetze = V(.1, ell(0, KH + .4, .05, .42, .17, .4), ell(.2, KH + .44, .1, .27, .15, .28));
  t.push({ ...dreh([0, KH + .2, .02], [0, 1, .16], [[.34, -.03], [.375, 0], [.375, .11], [.34, .14]], 24), an: "kopf", st: TUCH, a: "#e8b84a" }, { f: muetze, lo: [-.5, KH + .15, -.45], hi: [.6, KH + .7, .55], h: .064, an: "kopf", st: TUCH, a: "#f4ecff", b: "#c8c0f0", d: (x, y) => KH + .36 - y });
  t.push(fest({ ...rohr([[0, KH - .1, -.35, .045], [.1, KH - .13, -.36, .06], [.21, KH - .2, -.32, .045], [.27, KH - .32, -.27, .008]], 7, 2), st: FELL, a: "#fffaf0", x: .2 }, "kopf"), fest({ ...rohr([[.05, KH + .165, -.33, .02], [.13, KH + .18, -.33, .036], [.24, KH + .125, -.29, .012]], 6, 2), st: FELL, a: "#fffaf0", x: .2 }, "kopf"));
  // Mahlstab mit kleinem Mühlstein, steht um den Ursprung des Gelenks
  t.push({ ...rohr([[0, -.85, 0, .035], [0, .1, 0, .04], [0, 1.12, 0, .036]], 7), an: "stab", st: HOLZ, a: "#a8622e" }, { ...dreh([0, 1.32, 0], [0, 0, -1], [[0, -.1], [.27, -.1], [.3, -.07], [.3, .07], [.27, .1], [0, .1]], 20), an: "stab", st: STEIN, a: "#7a4fe0" }, { ...dreh([0, 1.32, 0], [0, 0, -1], [[.31, -.04], [.335, 0], [.31, .04]], 20), an: "stab", st: METALL, a: "#ffd048", b: "#ff9a30" });
  for (const v of [-1, 1]) t.push({ ...stern([0, 1.32, v * .11], [0, 0, v], .17, 5, .45), an: "stab", a: "#fff0a0", b: "#ffc83a" });
  // Goldstickerei: Saum (1), Mantel und Mützenband (2), Schultern und Mütze (3)
  const stick = (an, y0, y1, n, r) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, y = y0 + (y1 - y0) * ((i * .618) % 1), q = auf(auss, [0, y, 0], [sin(a), 0, cos(a)], 1.3); if (!q) continue; const vorn = q.p[2] < -.15 && abs(q.p[0]) < .36 && y < 1.24; if (vorn && hypot(q.p[0], y - .68) < .2) continue; t.push({ ...stern(plus(q.p, q.n, vorn ? .055 : .02), q.n, r * (.6 + .7 * z()), i % 3 ? 4 : 5, .38, z()), an, a: vorn ? "#ffc02a" : "#fff2b0", b: vorn ? "#ff9a20" : "#ffc030" }); } };
  stick("m1", .36, .62, 36, .085); stick("m2", .66, 1.02, 40, .085); stick("m3", 1.02, 1.32, 30, .08);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; t.push({ ...stern([sin(a) * .385, KH + .25, .02 - cos(a) * .385], [sin(a), 0, -cos(a)], .05, 4, .35), an: "h2", a: "#fffbe0", b: "#ffe070" }); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, q = auf(muetze, [.03, KH + .4, .05], [cos(a), .75, sin(a)], 1); if (q) t.push({ ...stern(plus(q.p, q.n, .01), q.n, .07, 5, .42, z()), an: "h3", a: "#ffd85a", b: "#ffb020" }); }
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = .75 + .35 * z(); t.push({ ...stern([cos(a) * r, .3 + 1.9 * z(), sin(a) * r], [0, .1, -1], .04 + .04 * z(), 4, .3), an: "funken", a: "#fff4b8", b: "#ffd040" }); }
  return t;
} };
function muellerBauen(gruppe, S) {
  const F = freund("mueller", null, fell()), L = leib(MUELLER), { G, eigen, ruhe } = L, I = new T.Group(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), lehne = new T.Euler();
  I.add(F.gruppe, L.gruppe); F.eigen.uFarbe.value = 1; F.netz.geometry = fertigFern("mueller") || F.netz.geometry; F.gruppe.updateMatrixWorld(true);
  // Vor dem Anhängen an die Spielwelt: Weltdrehung = Drehung in der Figur
  const haenge = (n, an) => { F[an].getWorldQuaternion(q0); F[an].add(G[n]); G[n].position.set(0, 0, 0); G[n].quaternion.copy(q0.invert()); };
  haenge("koerper", "koerper"); haenge("kopf", "kopf"); haenge("armR", "neigR"); haenge("armL", "neigL"); haenge("stab", "handR"); G.stab.position.set(0, -.2, -.1); gruppe.add(I);
  const tritt = (g, v) => { const q = .72 + .28 * v + sin(v * PI) * .1; g.scale.set(q, 1, q); g.visible = v > .02; };
  return { L, get hoehe() { return 2.4 * (S.gr ?? MGROSS); }, zeige(w, dt, zeit) {
    S.gr ??= S.b > .5 ? 1 : MGROSS; const m = S.m ||= S.b > .5 ? [1, 1, 1] : [0, 0, 0], los = S.b > .5, ph = los ? 4 : S.ph, h = S.hol, k = S.hieb, s = S.p * 2.7, at = sin(zeit * 1.6), muede = klemme(1 - (ph - 1) / 2, 0, 1) * (1 - S.b), boden = S.typ === "schlag" || S.typ === "still" ? 0 : 1, neu = S.typ === "phase" ? h : 0;
    S.gr += ((los && S.frei > 1.2 ? 1 : MGROSS) - S.gr) * min(1, dt * 2.5); I.position.set(0, 0, 0); I.rotation.set(0, 0, 0); I.scale.setScalar(S.gr);
    for (let i = 0; i < 3; i++) m[i] += ((ph > i + 1 ? 1 : 0) - m[i]) * min(1, dt * 1.8);
    tritt(G.m1, m[0]); tritt(G.m2, m[1]); tritt(G.m3, m[2]); tritt(G.h2, m[1]); G.h3.scale.setScalar(max(.6 + .4 * m[2], .01));
    S.fl += dt * (.5 + 3 * h + 6 * neu); G.funken.rotation.y = S.fl; if (neu) I.rotation.y = sin(zeit * 3) * .25 * neu; F.eigen.uBlitz.value = 0; G.funken.position.y = ruhe.funken.y + .1 * at; G.funken.scale.setScalar((.4 + .2 * (m[0] + m[1] + m[2])) * (1 + .3 * h + .5 * k));
    F.eigen.uLid.value = S.blink < 0 ? 1 : max(0, .48 * muede - .3 * h + .06); F.eigen.uFroh.value = .1 + .6 * S.b; eigen.uHauch.value.set(.35, .42, .85, .22 * muede); eigen.uGlut.value = 1 + .5 * h + .1 * sin(zeit * 4); eigen.uBlitz.value = max(S.blitz * .7, .25 * neu); eigen.uFarbe.value = los ? klemme(S.frei / .8, 0, 1) : 0;
    F.koerper.position.y = .02 * at + abs(sin(s)) * .05 * S.geh; F.koerper.rotation.set(-.1 * muede - .08 * S.geh + .16 * h - .3 * k, (boden ? 0 : -.35) * h + .3 * k * (1 - boden), sin(s) * .04 * S.geh); F.kopf.rotation.set(-.16 * muede + .12 * h - .1 * k + .03 * at, .1 * sin(zeit * .7) * (1 - S.wach), .05 * sin(zeit * .9));
    for (const n of ["R", "L"]) { const v = n === "R" ? 1 : -1, st = n === "R" ? 1 : 0, heb = st ? 1 : boden;
      F["bein" + n].rotation.x = sin(s) * v * .55 * S.geh; F["knie" + n].rotation.x = -max(0, cos(s) * v) * .7 * S.geh;
      F["arm" + n].rotation.set(sin(s) * -v * .4 * S.geh * (1 - st * .7) + .35 * st + 2.2 * h * heb + .9 * k * heb + S.b * (st ? .3 : 2.3), 0, -v * (.12 + .32 * st + .3 * h * heb + (st ? 0 : S.b * (.3 + .25 * sin(zeit * 9))))); F["hand" + n].rotation.x = .25 * (1 - st) + st * (.2 + .2 * h); }
    // Stab bleibt aufrecht, der Mühlstein lehnt nach außen, beim Schlag kippt er nach vorn
    q0.copy(F.koerper.quaternion).multiply(F.armR.quaternion).multiply(F.neigR.quaternion).multiply(F.handR.quaternion).invert(); G.stab.quaternion.copy(q0).multiply(q1.setFromEuler(lehne.set(.3 * h - 1.25 * k, 0, .24)));
    if (boden) I.position.y += .25 * h * (1 - k); if (S.zitter) I.position.x += sin(zeit * 55) * .02 * S.zitter; if (S.taumel > .01) I.rotation.z += sin(zeit * 5) * .1 * S.taumel;
    befreit(I, S, eigen, .7); if (los && S.frei > 1.7) I.position.y += abs(sin(zeit * 4.5)) * .06; F.eigen.uBlitz.value = eigen.uBlitz.value * .7;
  } };
}

export const BOSSE = {
  flusenkoenig: gestalt(KOENIG, koenigGeht, { breit: 1.35 }), klappe: gestalt(KLAPPE, klappeGeht, { breit: 1.9, lang: 1.4 }), distelkoenigin: gestalt(DISTEL, distelGeht, { tanz: .6, breit: 1.3 }), grauhirsch: gestalt(HIRSCH, hirschGeht, { grimm: .35, breit: .75, lang: 1.6 }),
  mahlsteinA: gestalt(steinPlan(false), steinGeht(false), { breit: 1.4, lang: .7 }), mahlsteinB: gestalt(steinPlan(true), steinGeht(true), { breit: 1.4, lang: .7 }), mehlmotte: gestalt(MOTTE, motteGeht, { tanz: .4, grimm: .4, breit: 1.1, luft: 1 }), mueller: spaeter(MUELLER, muellerBauen, { breit: .9 }, () => lade("mueller")),
};
// Netz eines Bosses vorab einreihen, etwa beim Annehmen der Quest
const zweite = ZWEI ? import("./bosse2.js").then((m) => { Object.assign(BOSSE, m.BOSSE2); }).catch((f) => console.error("Bosse 2", f)) : null;
export const bestelleBoss = (art) => { if (!BOSSE[art]) { zweite?.then(() => { if (BOSSE[art]) bestelleBoss(art); }); return; } bestelle(BOSSE[art].plan); if (art === "mueller" || art === "vorrat") lade(art); }, bossFertig = (art) => !!BOSSE[art] && istFertig(BOSSE[art].plan);

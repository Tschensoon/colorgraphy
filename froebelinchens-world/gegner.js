// Gegner: acht bunte Waldwesen, die ein Funke Unfug gepackt hat, dazu vier seltene. Formen über leib.js, Bewegung je Art von Hand.
// GEGNERBILD[art]() → { gruppe, hoehe, zeige(wesen, dt, zeit), bunt(v), blitz(v) }; baueGegner(szene, R) verwaltet alle Exemplare samt Bossen.
import { T, U, GLSL, bus, klemme } from "./kern.js";
import { boden } from "./karte.js";
import { ZWEI } from "./gebiet.js";
import { schnitt as szenenschnitt, REGIE } from "./regie.js";
import { grob } from "./netze.js";
import { ANGRIFFE, VORLAUF } from "./werte.js";
import { leib, bestelle, arbeite, istFertig, STOFF as S, V, ohne, schnitt, kette, wuchs, haut, rohr, linie, kugel, flaeche, augen, spiegeln, ell, kap, weichMax, glatt, vorn, mund, beide, zahn, zufall } from "./leib.js";
const { sin, cos, abs, min, max, sqrt, hypot, exp, atan2, floor, PI } = Math, TAU = PI * 2;

// ---------- Staubfluse ----------
const flusePlan = (id, F) => ({ id, hoehe: 1.15, gelenke: { wurzel: [null, 0, 0, 0], koerper: ["wurzel", 0, .52, 0], schopf: ["koerper", 0, .92, .02], armR: ["koerper", .43, .47, -.12], armL: ["koerper", -.43, .47, -.12], brauR: ["koerper", .2, .84, -.42], brauL: ["koerper", -.2, .84, -.42], fussR: ["wurzel", .2, .1, -.02], fussL: ["wurzel", -.2, .1, -.02] },
  teile: () => {
    const rumpf = wuchs(ell(0, .53, 0, .5, .45, .47), .03, 10), t = [{ f: rumpf, lo: [-.62, 0, -.6], hi: [.62, 1.08, .6], h: .072, st: S.FELL, an: "koerper", a: (x, y) => (y > .62 ? F.oben : F.mitte), b: F.streif, d: (x, y, z) => .055 - abs(((atan2(z, x) / TAU * 5 + y * 1.6 + 9) % 1) - .5) * .32 - (z < -.2 ? .06 : 0), x: 1 }];
    // Zotteln rundum, oben ein Schopf
    for (let i = 0; i < 20; i++) { const y = .75 - i / 20 * 1.35, r = sqrt(max(0, 1 - y * y)), w = i * 2.4, nx = cos(w) * r, nz = sin(w) * r; if (nz < -.45 && y < .75) continue; const p = [nx * .46, .53 + y * .41, nz * .43], l = .15 + zufall(i) * .1; t.push({ ...rohr([[...p, .075], [p[0] + nx * l * .6, p[1] + y * l * .5 + .02, p[2] + nz * l * .6, .05], [p[0] + nx * l * 1.1, p[1] + y * l * .6 - .05, p[2] + nz * l * 1.1, .006]], 5), st: S.FELL, an: "koerper", a: i % 3 ? F.mitte : F.streif, x: .4, leicht: true }); }
    for (let i = 0; i < 6; i++) { const w = i / 6 * TAU, l = .24 + zufall(i + 40) * .14; t.push({ ...rohr([[cos(w) * .07, .9, sin(w) * .07, .06], [cos(w) * .14, .9 + l * .6, sin(w) * .14, .045], [cos(w) * (.24 + l * .3), .9 + l, sin(w) * .22, .006]], 5, 2), st: S.FELL, an: "schopf", a: i % 2 ? F.streif : F.oben, leicht: true }); }
    if (F.krone) for (let i = 0; i < 5; i++) { const w = i / 5 * TAU; t.push({ ...rohr([[cos(w) * .2, .9, sin(w) * .2, .05], [cos(w) * .27, 1.22, sin(w) * .27, .012]], 5), st: S.LICHT, an: "schopf", a: "#fff0a0", b: "#ffb82e", leicht: true }, { ...kugel([cos(w) * .275, 1.25, sin(w) * .275], .045, 7), st: S.LICHT, an: "schopf", a: "#ffffff", b: "#ffd04a", leicht: true }); }
    t.push(augen({ an: "koerper", mitte: [.175, .62, -.385], r: [.165, .185, .13], dreh: .28, neig: .08, iris: F.iris, lid: F.oben }));
    t.push(...beide({ ...rohr([[.07, .8, -.5, .03], [.2, .86, -.47, .045], [.34, .85, -.36, .018]], 5, 2), st: S.FELL, an: "brauR", a: F.dunkel, leicht: true }));
    t.push(mund(rumpf, "koerper", [[-.15, .39], [-.06, .335], [.05, .33], [.17, .42]], .026), { ...zahn(.075, .345, vorn(rumpf, .075, .33) - .012, .075, .03), an: "koerper" }, { ...zahn(-.05, .345, vorn(rumpf, -.05, .33) - .012, .05, .024), an: "koerper" });
    // Ein verlorener Knopf und ein Faden stecken im Fell
    t.push({ ...kugel([-.36, .74, -.24], [.085, .085, .04], 9), st: S.GLATT, an: "koerper", a: F.knopf, leicht: true }, { ...linie([[-.36, .74, -.28], [-.5, .84, -.3], [-.6, .7, -.26], [-.68, .8, -.2]], .014), an: "koerper", a: F.knopf });
    t.push(...beide({ ...rohr([[.4, .47, -.12, .07], [.54, .4, -.18, .065], [.62, .38, -.24, .075]], 7, 2), st: S.FELL, an: "armR", a: F.dunkel, leicht: true }), ...beide({ ...kugel([.2, .075, -.07], [.115, .08, .17], 9), st: S.GLATT, an: "fussR", a: F.fuss, leicht: true }));
    return t; } });
function fluseGeht(L, Z) {
  const { G, ruhe } = L, h = Z.gang, hu = abs(sin(h)) * Z.lauf, sq = Z.hol * .32 - Z.hieb * .18 + (1 - hu) * Z.lauf * .1 + Z.stoss * .22 + sin(Z.t * 2.6) * .02;
  G.wurzel.position.set(0, hu * .26 + Z.hieb * .35 + Z.sprung, -Z.hieb * .75 + Z.hol * .22 + Z.stoss * .2); G.koerper.scale.set(1 + sq * .55, 1 - sq, 1 + sq * .55); G.koerper.position.y = ruhe.koerper.y - sq * .4;
  G.koerper.rotation.set(-Z.rolle * TAU + Z.hol * .25, Z.dreh, sin(h) * .13 * Z.lauf + sin(Z.t * 1.7) * .05 + Z.wank); G.schopf.rotation.set(.25 * sin(h * 2) * Z.lauf + sin(Z.t * 3.1) * .09 - Z.hol * .5, 0, sin(Z.t * 2.2) * .12);
  const a = Z.froh * (1.9 + .3 * sin(Z.t * 13)) + Z.hol * 1.2; for (const [s, n] of [[1, "R"], [-1, "L"]]) { G["arm" + n].rotation.set(sin(h + s) * .5 * Z.lauf, 0, s * (a + sin(Z.t * 2.3 + s) * .12)); G["fuss" + n].rotation.x = sin(h + (s > 0 ? 0 : PI)) * .8 * Z.lauf; G["fuss" + n].position.y = ruhe["fuss" + n].y + max(0, sin(h + (s > 0 ? 0 : PI))) * .08 * Z.lauf; G["brau" + n].rotation.z = s * (.5 * Z.grimm - .25 * Z.froh); G["brau" + n].position.y = ruhe["brau" + n].y - .05 * Z.grimm + .05 * Z.froh; }
}

// ---------- Rostkrähe ----------
const kraehePlan = (id, F) => ({ id, hoehe: 1.45, gelenke: { wurzel: [null, 0, 0, 0], koerper: ["wurzel", 0, .62, 0], kopf: ["koerper", 0, 1, -.12], schnabel: ["kopf", 0, 1.04, -.36], fluR: ["koerper", .27, .86, 0], fluL: ["koerper", -.27, .86, 0], fluHR: ["fluR", .72, .88, .05], fluHL: ["fluL", -.72, .88, .05], schwanz: ["koerper", 0, .6, .36], beinR: ["wurzel", .14, .4, .04], beinL: ["wurzel", -.14, .4, .04] },
  teile: () => {
    const rumpf = ell(0, .66, .06, .34, .37, .41), kopf = ell(0, 1.13, -.14, .31, .3, .3), t = [haut([["koerper", rumpf], ["koerper", ell(0, .56, .28, .2, .2, .26), .12], ["kopf", kopf, .14]], { lo: [-.42, .2, -.5], hi: [.42, 1.5, .62], h: .066, st: S.FELL, a: F.kleid, b: F.brust, d: (x, y, z) => (z < -.05 && y < .92 ? .2 - hypot(x, (y - .66) * .75) : -.2), x: .35 })];
    t.push(augen({ an: "kopf", mitte: [.155, 1.2, -.33], r: [.145, .16, .115], dreh: .42, neig: .08, iris: F.iris, lid: F.kleid }));
    // Kupferschnabel, leicht verbeult
    t.push({ ...rohr([[0, 1.1, -.34, .125], [0, 1.09, -.55, .1], [.01, 1.04, -.72, .06], [.015, .95, -.82, .012]], 9, 2), st: S.METALL, an: "kopf", a: F.kupfer, b: F.rost, d: -.04 }, { ...rohr([[0, 1.01, -.36, .085], [0, .98, -.52, .062], [0, .95, -.66, .012]], 8, 2), st: S.METALL, an: "schnabel", a: F.kupfer, b: F.rost, d: 0 });
    for (let i = 0; i < 5; i++) { const w = (i - 2) * .34; t.push({ ...rohr([[sin(w) * .06, 1.38, -.1, .045], [sin(w) * .2, 1.5 + cos(w) * .09, -.02 + i % 2 * .05, .04], [sin(w) * .32, 1.58 + cos(w) * .13, .1, .005]], 5, 2), st: S.FELL, an: "kopf", a: i % 2 ? F.feder2 : F.feder, leicht: true }); }
    // Flügel ausgebreitet gebaut: innen und Hand, hinten Federn mit Kupferspitzen
    const fl = (x0, x1, b0, b1, n) => flaeche((u, v) => { const x = x0 + (x1 - x0) * u, b = b0 + (b1 - b0) * u, z = -.16 + u * .06 + v * (b + .07 * abs(sin(u * n * PI))); return [x, .9 + sin(u * PI) * .05 - v * v * .1, z]; }, 10, 5, .05), feder = (x, y, z) => z - .27;
    t.push(...beide({ ...fl(.2, .76, .4, .58, 2), st: S.FLUEGEL, an: "fluR", a: F.kleid, b: F.feder, d: feder }), ...beide({ ...fl(.7, 1.38, .58, .24, 3), st: S.FLUEGEL, an: "fluHR", a: F.feder2, b: F.feder, d: (x, y, z) => z - .2 }), ...beide({ ...rohr([[.24, .91, -.12, .07], [.72, .95, -.14, .05], [1.3, .9, -.08, .012]], 6, 2), st: S.METALL, an: (x) => { const w = glatt(.62, .82, x); return [["fluR", 1 - w + 1e-4], ["fluHR", w]]; }, a: F.kupfer, b: F.rost, d: -.02 }));
    for (let i = -2; i <= 2; i++) t.push({ ...flaeche((u, v) => [sin(i * .22) * (.1 + v * .5) + (u - .5) * (.1 + .12 * sin(v * PI * .8)), .62 + v * .1 - abs(i) * .02, .38 + v * .5 * cos(i * .22)], 3, 5, .04), an: "schwanz", a: i % 2 ? F.feder : F.feder2, b: F.feder, d: (x, y, z) => z - .74 });
    t.push(...beide({ ...rohr([[.14, .42, .04, .05], [.15, .22, .07, .032], [.15, .06, .02, .032]], 6), st: S.METALL, an: "beinR", a: F.kupfer, b: F.rost, d: .02 })); for (const w of [-.5, 0, .5]) t.push(...beide({ ...rohr([[.15, .05, .03, .03], [.15 + sin(w) * .16, .03, .02 - cos(w) * .19, .008]], 5), st: S.METALL, an: "beinR", a: F.kupfer, b: F.rost, d: .02, leicht: true }));
    return t; } });
function kraeheGeht(L, Z) {
  const { G, ruhe } = L, flug = max(Z.lauf, Z.hol, Z.hieb, Z.froh * .9) * (1 - Z.taumel), s0 = sin(Z.gang * 1.25 + Z.t * 5), hoch = flug * .5;
  G.wurzel.position.set(0, hoch + s0 * .07 * flug + Z.sprung * .6 + Z.hol * .55 - Z.hieb * .35, Z.hol * .4 - Z.hieb * .75 + Z.stoss * .25); G.wurzel.rotation.set(-Z.hieb * .75 + Z.hol * .55 - Z.lauf * .25, Z.dreh, Z.wank + sin(Z.gang * .4) * .1 * Z.lauf);
  const pick = max(0, sin(Z.t * .9 + 1)) ** 14 * (1 - flug); G.koerper.rotation.x = -pick * .7; G.kopf.rotation.set(-pick * .5 + Z.hol * -.2 + Z.lauf * .25, sin(Z.t * 1.3) * .35 * (1 - flug) * (1 - Z.wach), sin(Z.t * .7) * .16); G.schnabel.rotation.x = -(Z.hol * .5 + max(0, sin(Z.t * 1.1)) ** 20 * .4 + Z.froh * (.25 + .2 * sin(Z.t * 16)) + Z.stoss * .4);
  for (const [s, n] of [[1, "R"], [-1, "L"]]) { const zu = 1 - flug, schlag = (s0 * .75 + .12) * flug + Z.hol * .5 - Z.hieb * .3; G["flu" + n].rotation.set(1.3 * zu, s * (-1.3 * zu + Z.hieb * -.55), s * (schlag - .3 * zu + sin(Z.t * 2) * .02), "YZX"); G["fluH" + n].rotation.set(0, s * -.08 * zu, s * ((sin(Z.gang * 1.25 + Z.t * 5 - .9) * .55) * flug - .12 * zu)); G["bein" + n].rotation.x = -flug * .9 + s * sin(Z.t * 3) * .1 * flug; }
  G.schwanz.rotation.set(-.15 * flug + sin(Z.t * 1.9) * .08 - Z.froh * .3, sin(Z.t * 2.4) * .14, 0);
}

// ---------- Nebelmolch ----------
const molchPlan = (id, F) => ({ id, hoehe: 1, gelenke: { wurzel: [null, 0, 0, 0], koerper: ["wurzel", 0, .34, .1], kopf: ["koerper", 0, .44, -.26], kiemR: ["kopf", .32, .58, -.4], kiemL: ["kopf", -.32, .58, -.4], s1: ["koerper", 0, .34, .5], s2: ["s1", 0, .36, .84], s3: ["s2", 0, .46, 1.14], vorR: ["koerper", .27, .27, -.18], vorL: ["koerper", -.27, .27, -.18], hinR: ["koerper", .26, .27, .4], hinL: ["koerper", -.26, .27, .4] },
  teile: () => {
    const kopf = V(.08, ell(0, .5, -.54, .4, .28, .33), ell(0, .41, -.68, .34, .15, .23)), fleck = (x, y, z) => { let d = -1; for (const [a, b, r] of [[.12, .05, .1], [-.17, .24, .085], [.1, .42, .075], [-.08, -.1, .06], [.03, .7, .055], [-.02, .95, .045], [.22, -.42, .055], [-.24, -.36, .06], [0, -.5, .05]]) d = max(d, r - hypot(x - a, z - b)); return y > .36 ? d : -.1; };
    const t = [haut([["koerper", ell(0, .36, .14, .31, .25, .47)], ["kopf", kopf, .12], ["s1", kap(0, .34, .5, 0, .34, .84, .2, .14), .12], ["s2", kap(0, .34, .84, 0, .44, 1.14, .14, .095), .06], ["s3", kap(0, .44, 1.14, 0, .62, 1.4, .095, .04), .05]], { lo: [-.52, .02, -1], hi: [.52, .86, 1.5], h: .068, st: F.stoff ?? S.GLATT, a: (x, y, z) => (y < .3 && z < .8 ? F.bauch : y > .5 || z > .8 ? F.oben : F.haut), b: F.fleck, d: fleck, x: F.leucht || 0 })];
    t.push({ ...flaeche((u, v) => { const z = .3 + u * 1.22, y = .52 - .06 * u + max(0, u - .55) * .42; return [0, y + v * sin(u * PI) ** .7 * (.24 + .04 * sin(u * 26)), z]; }, 16, 3, .05), st: S.FLUEGEL, an: (x, y, z) => (z < .5 ? [["koerper", 1]] : z < .84 ? [["s1", 1 - (z - .5) / .34 + .01], ["s2", (z - .5) / .34]] : [["s2", max(.01, 1 - (z - .84) / .4)], ["s3", min(1, (z - .84) / .4)]]), a: F.kieme, b: F.flosse, d: (x, y, z) => y - .64 - max(0, z - .95) * .3 });
    t.push(augen({ an: "kopf", mitte: [.215, .7, -.62], r: [.155, .165, .135], dreh: .34, neig: .26, iris: F.iris, lid: F.oben }));
    // Kiemenbüschel
    for (const [w, l] of [[1.05, .36], [.55, .42], [.02, .34]]) { const e = [.34 + cos(w) * l, .56 + sin(w) * l, -.36 + .08]; t.push(...beide({ ...rohr([[.32, .56, -.42, .055], [.33 + cos(w) * l * .55, .55 + sin(w) * l * .62, -.38, .045], [...e, .012]], 6, 2), st: S.GLATT, an: "kiemR", a: F.kieme, leicht: true })); for (const k of [.45, .7, .95]) for (const q of [1, -1]) { const p = [.32 + (e[0] - .32) * k, .56 + (e[1] - .56) * k, -.42 + (e[2] + .42) * k], v = w + q * 1.05; t.push(...beide({ ...rohr([[...p, .026], [p[0] + cos(v) * .1, p[1] + sin(v) * .1, p[2] + .02, .005]], 4), st: S.GLATT, an: "kiemR", a: F.flosse, leicht: true })); } }
    t.push(mund(kopf, "kopf", [[-.27, .47], [-.13, .4], [.02, .385], [.16, .41], [.29, .5]], .024, F.mund), ...beide({ ...kugel([.27, .43, vorn(kopf, .27, .43) + .015], [.055, .035, .02], 7), st: S.GLATT, an: "kopf", a: F.kieme, leicht: true }));
    for (const [g, x, z] of [["vorR", .27, -.18], ["hinR", .26, .4]]) { t.push(...beide({ ...rohr([[x - .04, .28, z, .1], [x + .13, .2, z - .02, .075], [x + .16, .07, z - .05, .075]], 7, 2), st: F.stoff ?? S.GLATT, an: g, a: F.haut })); for (const w of [-.6, 0, .6]) t.push(...beide({ ...rohr([[x + .16, .05, z - .06, .045], [x + .16 + sin(w) * .13, .035, z - .06 - cos(w) * .14, .03]], 5), st: S.GLATT, an: g, a: F.kieme, leicht: true })); }
    return t; } });
function molchGeht(L, Z) {
  const { G, ruhe } = L, h = Z.gang, w = sin(h) * .22 * Z.lauf + sin(Z.t * 1.4) * .05;
  G.wurzel.position.set(0, Z.sprung + Z.hieb * .22, Z.hol * .28 - Z.hieb * .6 + Z.stoss * .2); G.wurzel.rotation.set(Z.hol * .22 - Z.hieb * .12 + Z.froh * .2, Z.dreh, Z.wank);
  G.koerper.rotation.y = w; G.koerper.scale.set(1 + Z.stoss * .15, 1 - Z.stoss * .2 + sin(Z.t * 2.2) * .02, 1); const pust = Z.hol * .2; G.kopf.rotation.set(Z.hol * .55 - Z.hieb * .4 + sin(Z.t * 1.1) * .05 + Z.froh * .25, -w * 1.5 + sin(Z.t * .8) * .15 * (1 - Z.wach), sin(Z.t * .9) * .08); G.kopf.scale.set(1 + pust, 1 + pust * 1.2, 1 + pust * .6);
  const s = Z.lauf * .45 + .16 + Z.froh * .4, q = Z.t * (2 + Z.froh * 9) + h; G.s1.rotation.set(-Z.hol * .5 + Z.hieb * .3, sin(q - .8) * s, 0); G.s2.rotation.set(-Z.hol * .5 + Z.froh * -.3, sin(q - 1.7) * s * 1.2, 0); G.s3.rotation.set(-.1, sin(q - 2.6) * s * 1.4, 0);
  for (const [v, n] of [[1, "R"], [-1, "L"]]) { G["kiem" + n].rotation.set(0, v * (sin(Z.t * 2.7) * .12 - Z.hol * .5 + Z.lauf * -.3), v * (sin(Z.t * 2.1 + v) * .1 + Z.hol * .35 + Z.froh * .25)); const a = h + (v > 0 ? 0 : PI); G["vor" + n].rotation.set(sin(a) * .7 * Z.lauf, sin(a) * .3 * Z.lauf, v * max(0, cos(a)) * .35 * Z.lauf); G["hin" + n].rotation.set(-sin(a) * .7 * Z.lauf, -sin(a) * .3 * Z.lauf, v * max(0, -cos(a)) * .35 * Z.lauf); }
}

// ---------- Klappmuschel ----------
const muschelPlan = (id, F) => ({ id, hoehe: 1.15, gelenke: { wurzel: [null, 0, 0, 0], schale: ["wurzel", 0, .42, .3], deckel: ["schale", 0, .5, .46], weich: ["schale", 0, .46, .05], zunge: ["weich", 0, .47, -.3], fussR: ["wurzel", .3, .24, -.05], fussL: ["wurzel", -.3, .24, -.05] },
  teile: () => {
    // Fächerschalen: u läuft über die Rippen, v vom Scharnier zum Rand
    const schale = (hoch, s) => flaeche((u, v) => { const w = (u - .5) * 2.75, rand = 1.2 - .3 * abs(sin(w)) ** 1.5, r = rand * (.06 + .94 * v) * (1 + .035 * v * cos(u * TAU * 9)), k = sin(PI * (.05 + .95 * v) ** .72) * hoch * (.72 + .28 * cos(w)) + .035 * v * cos(u * TAU * 9); return [sin(w) * r * 1.02, .47 + s * k, .56 - cos(w) * r]; }, 36, 8, .07), band = (x, y, z) => .022 - abs(((hypot(x, z - .56) * 3.4 + 9) % 1) - .5) * .16;
    const t = [{ ...schale(.66, 1), st: S.PERLMUTT, an: "deckel", a: F.oben, b: F.band, d: band }, { ...schale(.42, -1), st: S.PERLMUTT, an: "schale", a: F.unten, b: F.band, d: band }];
    t.push(...beide({ ...rohr([[.02, .5, .55, .1], [.22, .5, .58, .09], [.34, .48, .52, .03]], 7), st: S.PERLMUTT, an: "schale", a: F.band }));
    const w = ell(0, .47, -.1, .58, .17, .46); t.push({ f: w, lo: [-.66, .26, -.62], hi: [.66, .7, .42], h: .1, st: S.GLATT, an: "weich", a: F.fleisch, b: F.fleisch2, d: (x, y, z) => .1 - hypot(x, z + .1) });
    // Augen auf kurzen Stielen, dazwischen die Perle
    t.push(...beide({ ...rohr([[.21, .52, -.24, .1], [.23, .68, -.36, .085]], 8), st: S.GLATT, an: "weich", a: F.fleisch, leicht: true }), augen({ an: "weich", mitte: [.225, .74, -.44], r: [.165, .175, .14], dreh: .2, neig: .04, iris: F.iris, lid: F.fleisch }), { ...kugel([0, .68, -.02], .12, 11), st: S.PERLMUTT, an: "weich", a: "#fff6ff", leicht: true });
    t.push({ ...flaeche((u, v) => [(u - .5) * (.27 - .1 * v * v), .57 - v * v * .16 + .03 * cos((u - .5) * PI * 2), -.42 - v * .4], 5, 6, .06), st: S.GLATT, an: "zunge", a: F.zunge });
    for (let i = 0; i < 7; i++) { const x = (i - 3) * .15, z = .6 - sqrt(1.3 - x * x * 1.6); t.push({ ...zahn(x, .5, z, .09, .045, -1), an: "deckel" }); }
    t.push(...beide({ ...rohr([[.3, .26, -.05, .085], [.36, .13, -.08, .07], [.37, .06, -.16, .085], [.37, .05, -.27, .05]], 7, 2), st: S.GLATT, an: "fussR", a: F.fuss }));
    t.push({ ...rohr([[.4, .84, .14, .05], [.48, 1, .16, .04], [.42, 1.12, .16, .03]], 6, 2), st: S.BLATT, an: "deckel", a: F.tang, leicht: true }, { ...rohr([[.44, .84, .1, .04], [.58, .95, .08, .03], [.64, 1.06, .1, .012]], 6, 2), st: S.BLATT, an: "deckel", a: F.tang, leicht: true });
    return t; } });
function muschelGeht(L, Z) {
  const { G, ruhe } = L, h = Z.gang * .8, hu = max(0, sin(h)) * Z.lauf, klapp = Z.zu ? .02 : .36 + sin(Z.t * 1.6) * .06 + hu * .18 + Z.hol * .62 - Z.hieb * .85 + Z.froh * (.25 + .28 * sin(Z.t * 15)) - Z.stoss * .4;
  G.wurzel.position.set(0, hu * .34 + Z.sprung + Z.hieb * .3, Z.hol * .22 - Z.hieb * .8 + Z.stoss * .2); G.schale.rotation.set(Z.hol * .3 - Z.hieb * .15 + cos(h) * .16 * Z.lauf, Z.dreh, Z.wank + sin(Z.t * 1.3) * .04); G.schale.scale.y = 1 - Z.stoss * .15 - (Z.lauf * max(0, -sin(h)) * .16);
  G.deckel.rotation.x = max(.02, klapp); const auf = klemme(klapp / .36, .25, 1.25); G.weich.scale.y = .35 + .65 * min(auf, 1.1); G.zunge.rotation.set(sin(Z.t * 2.4) * .1 - Z.hol * .5 + Z.froh * .3, sin(Z.t * 1.7) * .3, 0); G.zunge.scale.z = .3 + .7 * klemme(auf - Z.hieb, 0, 1);
  for (const [s, n] of [[1, "R"], [-1, "L"]]) { G["fuss" + n].rotation.set(hu * .8 + sin(Z.t * 2 + s) * .05, 0, s * hu * .5); }
}

// ---------- Distelbock ----------
const bockPlan = (id, F) => ({ id, hoehe: 1.75, gelenke: { wurzel: [null, 0, 0, 0], koerper: ["wurzel", 0, .82, .12], kopf: ["koerper", 0, 1.1, -.38], ohrR: ["kopf", .22, 1.34, -.46], ohrL: ["kopf", -.22, 1.34, -.46], schwanz: ["koerper", 0, .98, .6], vorR: ["wurzel", .2, .62, -.2], vorL: ["wurzel", -.2, .62, -.2], hinR: ["wurzel", .2, .62, .4], hinL: ["wurzel", -.2, .62, .4] },
  teile: () => {
    const kopf = V(.1, ell(0, 1.27, -.54, .25, .25, .26), ell(0, 1.13, -.76, .175, .15, .19)), t = [haut([["koerper", wuchs(ell(0, .82, .14, .37, .37, .5), .03, 11)], ["koerper", kap(0, .95, -.2, 0, 1.12, -.36, .25, .2), .14], ["kopf", kopf, .1]], { lo: [-.5, .36, -1.02], hi: [.5, 1.62, .74], h: .082, st: S.FELL, a: (x, y, z) => (z < -.63 && y < 1.24 ? F.maul : y > 1 ? F.oben : F.fell), b: F.streif, d: (x, y, z) => (z > -.2 ? .045 - abs(((z * 3.4 + abs(x) * .8 + 9) % 1) - .5) * .22 : -.1), x: .7 })];
    t.push(augen({ an: "kopf", mitte: [.15, 1.35, -.72], r: [.135, .15, .11], dreh: .36, neig: .04, iris: F.iris, lid: F.oben }), mund(kopf, "kopf", [[-.1, 1.06], [0, 1.035], [.12, 1.085]], .018), ...beide({ ...kugel([.06, 1.18, vorn(kopf, .06, 1.18)], [.03, .022, .016], 6), st: S.STRICH, an: "kopf", a: "#3a1a34", leicht: true }));
    // Große Schneckenhörner
    const ho = []; for (let i = 0; i <= 8; i++) { const q = i / 8, w = -.9 + q * 4.6, r = .27 - q * .12; ho.push([.15 + q * .3, 1.46 + sin(w + 1.2) * r + .06 - q * .06, -.3 - cos(w + 1.2) * r, .092 * (1 - q * .85) + .008]); } t.push(...beide({ ...rohr(ho, 7, 2), st: S.HORN, an: "kopf", a: F.horn, b: F.horn2, d: (x, y, z) => sin((atan2(y - 1.46, z + .3)) * 9) * .05 }));
    t.push(...beide({ ...flaeche((u, v) => [.2 + v * .32, 1.34 - v * .08 + (u - .5) * .15 * sin((v * .86 + .1) * PI), -.45 + abs(u - .5) * -.08], 3, 5, .05), st: S.BLATT, an: "ohrR", a: F.fell, b: F.streif, d: (x, y) => .03 - abs(y - 1.34 + (x - .2) * .25) }));
    // Distelköpfe auf dem Rücken, einer als Schopf, einer als Schwanz
    const distel = (c, r, an, neig = 0) => { const a = [{ ...kugel(c, [r, r * .9, r], 9), st: S.BLATT, an, a: F.kelch, b: F.streif, d: (x, y, z) => sin(y * 60) * .03 }]; for (let i = 0; i < 16; i++) { const q = .12 + i / 16 * 1.05, w = i * 2.4, d = [sin(q) * cos(w), cos(q), sin(q) * sin(w) + neig]; a.push({ ...rohr([[c[0] + d[0] * r * .7, c[1] + d[1] * r * .7, c[2] + d[2] * r * .7, r * .2], [c[0] + d[0] * r * 2.1, c[1] + d[1] * r * 2.2, c[2] + d[2] * r * 2.1, r * .05]], 4), st: S.LICHT, an, a: i % 3 ? F.distel : F.distel2, b: F.distel, leicht: true }); } return a; };
    t.push(distel([0, 1.5, -.42], .1, "kopf", -.1), distel([.13, 1.2, -.02], .115, "koerper"), distel([-.14, 1.22, .22], .125, "koerper"), distel([.1, 1.17, .44], .1, "koerper", .3), distel([0, 1.05, .7], .085, "schwanz", .7));
    t.push({ ...rohr([[0, 1.04, -.66, .09], [.02, .9, -.68, .075], [0, .74, -.62, .006]], 6, 2), st: S.FELL, an: "kopf", a: F.horn2, leicht: true });
    for (const [g, z] of [["vorR", -.2], ["hinR", .4]]) t.push(...beide({ ...rohr([[.19, .68, z, .13], [.2, .42, z + .02, .085], [.2, .14, z, .075]], 8, 2), st: S.FELL, an: g, a: F.fell }), ...beide({ ...rohr([[.2, .16, z, .085], [.2, .03, z - .02, .11]], 8), st: S.HORN, an: g, a: F.huf, b: F.huf }));
    return t; } });
function vierbeinGang(G, Z, weite) { const h = Z.gang; for (const [s, n] of [[1, "R"], [-1, "L"]]) { const a = h + (s > 0 ? 0 : PI); G["vor" + n].rotation.x = sin(a) * weite * Z.lauf; G["hin" + n].rotation.x = -sin(a) * weite * Z.lauf; } }
function bockGeht(L, Z) {
  const { G, ruhe } = L, h = Z.gang, wipp = abs(sin(h)) * .07 * Z.lauf;
  G.wurzel.position.set(0, wipp + Z.sprung, Z.hol * .35 - Z.hieb * 1 + Z.stoss * .15); G.wurzel.rotation.set(Z.froh * sin(Z.t * 11) * .22 - Z.hieb * .12, Z.dreh, Z.wank); G.koerper.rotation.set(-Z.hol * .1 + sin(h * 2) * .04 * Z.lauf, 0, sin(h) * .05 * Z.lauf); G.koerper.scale.setScalar(1 + sin(Z.t * 2) * .012);
  const kau = max(0, sin(Z.t * .5)) * (1 - Z.wach); G.kopf.rotation.set(-Z.hol * .85 - Z.hieb * .55 + sin(h * 2 + 1) * .08 * Z.lauf + Z.froh * .3 - kau * .15 + Z.stoss * .5, sin(Z.t * .7) * .28 * (1 - Z.wach), sin(Z.t * 1.1) * .06 + sin(Z.t * 30) * .05 * Z.hol); vierbeinGang(G, Z, .75);
  G.vorR.rotation.x += Z.hol * (sin(Z.t * 17) * .55 + .25); for (const n of ["R", "L"]) { G["hin" + n].rotation.x -= Z.hieb * .5; G["ohr" + n].rotation.set(0, 0, (n === "R" ? 1 : -1) * (sin(Z.t * 2.3 + (n === "R" ? 0 : 2)) * .14 - Z.hol * .5 + max(0, sin(Z.t * 1.7)) ** 12 * .5)); } G.schwanz.rotation.set(-.2 - Z.froh * .3, 0, sin(Z.t * (3 + Z.froh * 14)) * (.2 + .4 * Z.froh));
}

// ---------- Windbeißer ----------
const beisserPlan = (id, F) => ({ id, hoehe: 1.65, gelenke: { wurzel: [null, 0, 0, 0], kopf: ["wurzel", 0, 1, .05], kiefer: ["kopf", 0, .92, .2], floR: ["kopf", .42, 1.1, .1], floL: ["kopf", -.42, 1.1, .1], s1: ["kopf", 0, 1.05, .4], s2: ["s1", 0, 1.1, .8], s3: ["s2", 0, 1.25, 1.12] },
  teile: () => {
    const voll = V(.1, ell(0, 1.06, 0, .5, .46, .5), ell(0, .98, -.24, .42, .3, .36)), innen = ell(0, .95, -.32, .39, .26, .4), ober = schnitt(ohne(voll, innen, .03), (x, y, z) => .93 - y - max(0, z - .1) * 2.5, .03), unter = schnitt(ohne(ell(0, .93, -.12, .44, .3, .47), innen, .03), (x, y, z) => y - .9 + max(0, z - .05) * .5, .03);
    const welle = (x, y, z) => .05 - abs(((z * 2.1 + y * 1.1 - abs(x) * .7 + 9) % 1) - .5) * .28;
    const t = [haut([["kopf", ober], ["s1", kap(0, 1.05, .4, 0, 1.1, .8, .3, .19), .16], ["s2", kap(0, 1.1, .8, 0, 1.25, 1.12, .19, .11), .08], ["s3", kette(.05, [0, 1.25, 1.12, .11], [.1, 1.45, 1.26, .08], [.14, 1.6, 1.12, .055], [.06, 1.62, 1, .03]), .05]], { lo: [-.62, .56, -.72], hi: [.62, 1.76, 1.42], h: .073, st: S.FELL, a: (x, y, z) => (z > .75 ? F.spitze : y > 1.2 ? F.oben : F.haut), b: F.streif, d: (x, y, z) => (z > -.12 ? welle(x, y, z) : -.1), x: .5 }), { f: unter, lo: [-.56, .54, -.7], hi: [.56, .98, .46], h: .075, st: S.FELL, an: "kiefer", a: F.bauch, x: .2 }];
    t.push({ ...kugel([0, .97, -.12], [.37, .2, .4], 12), st: S.GLATT, an: "kopf", a: F.rachen, leicht: true }, { ...kugel([0, .8, -.26], [.2, .07, .28], 9), st: S.GLATT, an: "kiefer", a: F.zunge, leicht: true });
    for (let i = 0; i < 7; i++) { const w = (i - 3) * .36, x = sin(w) * .385, z = -.2 - cos(w) * .345, l = i % 2 ? .13 : .17; t.push({ ...zahn(x, .95, z, l, .055), an: "kopf" }); if (i < 6) { const v = (i - 2.5) * .38; t.push({ ...zahn(sin(v) * .36, .86, -.16 - cos(v) * .385, .12, .05, 1), an: "kiefer" }); } }
    t.push(augen({ an: "kopf", mitte: [.2, 1.3, -.34], r: [.165, .175, .13], dreh: .26, neig: .16, iris: F.iris, lid: F.oben }));
    // Windflossen und Kamm
    const zack = F.blitz ? (v) => .16 * (((v * 3) % 1) < .5 ? 1 : .25) : (v) => .06 * sin(v * 16);
    t.push(...beide({ ...flaeche((u, v) => [.4 + v * .62, 1.12 + v * .34 + (u - .5) * (.42 - v * .34) + zack(v), .1 + v * .34 + u * .06], 5, 9, .06), st: S.FLUEGEL, an: "floR", a: F.oben, b: F.flosse, d: (x) => x - .68, x: F.blitz ? .9 : 0 }));
    for (let i = 0; i < 4; i++) t.push({ ...rohr([[0, 1.44 - i * .035, -.12 + i * .2, .085], [0, 1.62 - i * .05, .02 + i * .22, .055], [0, 1.72 - i * .07, .2 + i * .24, .008]], 6, 2), st: F.blitz ? S.LICHT : S.FELL, an: i < 3 ? "kopf" : "s1", a: i % 2 ? F.flosse : F.spitze, b: F.flosse, leicht: true });
    return t; } });
function beisserGeht(L, Z) {
  const { G } = L, h = Z.gang * .55 + Z.t * 2.2; G.wurzel.position.set(sin(h * .5) * .08, -.12 + sin(h) * .1 + Z.sprung + Z.hol * .18 - Z.hieb * .1, Z.hol * .5 - Z.hieb * 1 + Z.stoss * .35); G.wurzel.rotation.set(Z.hol * .4 - Z.hieb * .25 - Z.lauf * .18, Z.dreh, Z.wank + sin(h * .5) * .1);
  const m = .24 + sin(Z.t * 2.7) * .08 + Z.hol * .75 - Z.hieb * .5 + Z.froh * (.2 + .15 * sin(Z.t * 14)) + Z.stoss * .3 + max(0, sin(Z.t * 1.3)) ** 16 * abs(sin(Z.t * 22)) * .4; G.kiefer.rotation.x = -max(-.05, m); G.kopf.rotation.set(Z.hol * .3 + Z.froh * .1, sin(Z.t * .9) * .25 * (1 - Z.wach), 0); G.kopf.scale.setScalar(1 + Z.hol * .1 - Z.stoss * .08);
  const q = h * 1.6, w = .28 + Z.lauf * .12 + Z.froh * .3; G.s1.rotation.set(sin(q * .7) * .1 - Z.hol * .25, sin(q) * w, 0); G.s2.rotation.set(sin(q * .7 - .8) * .14, sin(q - .9) * w * 1.3, 0); G.s3.rotation.set(0, sin(q - 1.8) * w * 1.5, Z.t * (Z.hol > .1 ? 0 : 0) + sin(q) * .3);
  for (const [s, n] of [[1, "R"], [-1, "L"]]) G["flo" + n].rotation.set(0, s * (-.2 - Z.hieb * .7 - Z.lauf * .2), s * (sin(h * 2.6) * (.22 + Z.froh * .4) + Z.hol * .6));
}

// ---------- Schattenmotte ----------
const mottePlan = (id, F) => ({ id, hoehe: 1.75, gelenke: { wurzel: [null, 0, 0, 0], koerper: ["wurzel", 0, 1, 0], kopf: ["koerper", 0, 1.2, -.08], fuehlR: ["kopf", .1, 1.5, -.14], fuehlL: ["kopf", -.1, 1.5, -.14], fluR: ["koerper", .14, 1.1, .12], fluL: ["koerper", -.14, 1.1, .12], untR: ["koerper", .13, .92, .14], untL: ["koerper", -.13, .92, .14], hinten: ["koerper", 0, .85, .08], armR: ["koerper", .2, .98, -.16], armL: ["koerper", -.2, .98, -.16] },
  teile: () => {
    const kopf = ell(0, 1.34, -.12, .29, .26, .26), t = [haut([["koerper", ell(0, 1, 0, .24, .24, .23)], ["hinten", kap(0, .85, .06, 0, .48, .2, .21, .1), .1], ["kopf", kopf, .07]], { lo: [-.38, .3, -.44], hi: [.38, 1.66, .4], h: .064, st: S.FELL, a: (x, y) => (y > 1.17 ? F.kopf : F.leib), b: F.ring, d: (x, y) => (y < .84 ? .03 - abs(((y * 7 + 9) % 1) - .5) * .16 : -.1), x: .8 })];
    for (let i = 0; i < 13; i++) { const w = i / 13 * TAU; t.push({ ...rohr([[cos(w) * .16, 1.16, sin(w) * .15 - .03, .075], [cos(w) * .31, 1.1, sin(w) * .29 - .03, .06], [cos(w) * .38, .98, sin(w) * .36 - .03, .008]], 5, 2), st: S.FELL, an: "koerper", a: i % 2 ? F.kragen : F.kragen2, x: .3, leicht: true }); }
    t.push(augen({ an: "kopf", mitte: [.15, 1.38, -.285], r: [.15, .165, .115], dreh: .34, neig: .02, iris: F.iris, lid: F.kopf }), mund(kopf, "kopf", [[-.07, 1.215], [0, 1.195], [.08, 1.225]], .016), { ...zahn(.035, 1.2, vorn(kopf, .035, 1.2) - .01, .045, .018), an: "kopf" });
    t.push(...beide({ ...rohr([[.09, 1.52, -.14, .025], [.18, 1.72, -.16, .02], [.36, 1.84, -.2, .018]], 5, 2), st: S.FELL, an: "fuehlR", a: F.leib, leicht: true }), ...beide({ ...kugel([.38, 1.85, -.2], .055, 8), st: S.LICHT, an: "fuehlR", a: F.glut, b: F.ring, leicht: true })); for (let i = 1; i < 5; i++) for (const q of [1, -1]) t.push(...beide({ ...rohr([[.14 + i * .05, 1.65 + i * .045, -.16, .016], [.14 + i * .05 + q * .05, 1.72 + i * .045 + (q < 0 ? .03 : -.05), -.15, .004]], 4), st: S.FELL, an: "fuehlR", a: F.kragen, leicht: true }));
    // Flügel stehen quer zum Blick: Augenflecken leuchten
    const gross = F.gross || 1, ober = (u, v) => { const r = v * 1.02 * gross, w = -.12 + u * 1.12; const l = r * (.8 + .32 * sin(u * PI)) * (1 + .05 * sin(u * 19)); return [.12 + cos(w) * l, 1.1 + sin(w) * l * .95, .13 + v * .12 + .05 * sin(u * PI)]; }, unter = (u, v) => { const w = -.18 - u * 1.18, l = v * .74 * gross * (.75 + .3 * sin(u * PI) + (F.schweif ? .55 * glatt(.55, .95, u) : 0)) * (1 + .06 * sin(u * 15)); return [.11 + cos(w) * l, .96 + sin(w) * l, .15 + v * .16]; };
    const m1 = ober(.52, .64), m2 = unter(.5, .62), auge = (m, r) => (x, y) => { const d = hypot(x - m[0], y - m[1]); return F.mond ? min(r - d, hypot(x - m[0] - r * .55, y - m[1] - r * .25) - r * .85) : max(min(r - d, d - r * .55), r * .28 - d); }, saum = (f, a, b) => (x, y) => (hypot(x - .12, y - 1.05) > f ? b : hypot(x - .12, y - 1.05) > f * .55 ? a : F.flu3);
    t.push(...beide({ ...flaeche(ober, 12, 10, .045), st: S.FLUEGEL, an: "fluR", a: saum(.8 * gross, F.flu1, F.flu2), b: F.glut, d: auge(m1, .2 * gross), x: .85 }), ...beide({ ...flaeche(unter, 10, 8, .04), st: S.FLUEGEL, an: "untR", a: saum(.62 * gross, F.flu2, F.flu1), b: F.ring, d: auge(m2, .14 * gross), x: .6 }));
    t.push(...beide({ ...rohr([[.19, .99, -.16, .05], [.27, .9, -.26, .045], [.2, .82, -.34, .05]], 6, 2), st: S.FELL, an: "armR", a: F.leib, leicht: true }));
    return t; } });
function motteGeht(L, Z) {
  const { G } = L, r = Z.t * (7 + Z.lauf * 4 + Z.froh * 5) * (1 - Z.hol * .5), f = sin(r); G.wurzel.position.set(sin(Z.t * 1.1) * .12, -.08 - f * .07 + sin(Z.t * 1.7) * .1 + Z.sprung + Z.hol * .3 - Z.taumel * .3, Z.hol * .3 - Z.hieb * .55 + Z.stoss * .4); G.wurzel.rotation.set(-Z.lauf * .28 + Z.hol * .3 - Z.hieb * .45, Z.dreh, Z.wank + sin(Z.t * 1.3) * .1);
  const zu = Z.hol * 1.15, vor = Z.hieb * 1; for (const [s, n] of [[1, "R"], [-1, "L"]]) { G["flu" + n].rotation.set(0, s * (f * (.5 - .3 * Z.hol) - .22 - zu + vor), s * (sin(r - .5) * .1 + Z.hol * .25)); G["unt" + n].rotation.set(0, s * (sin(r - .7) * .42 - .25 - zu * .9 + vor), s * sin(r - 1.1) * .08); G["fuehl" + n].rotation.set(sin(Z.t * 2.3 + s) * .14 + Z.lauf * .3, 0, s * (sin(Z.t * 1.9) * .12 - Z.hol * .5)); G["arm" + n].rotation.set(Z.hol * .8 - Z.hieb * 1.2 + Z.froh * (1.6 + sin(Z.t * 15) * .4), 0, s * (.1 + sin(Z.t * 3 + s) * .12)); }
  G.kopf.rotation.set(Z.hieb * .3 + sin(Z.t * 1.4) * .06, sin(Z.t * .8) * .3 * (1 - Z.wach), sin(Z.t * 1.2) * .12); G.hinten.rotation.x = sin(r - .9) * .12 - Z.lauf * .5 - Z.hieb * .6; L.eigen.uGlut.value = 1 + .25 * sin(Z.t * 3) + Z.hol * 1.4;
}

// ---------- Mühlenwächter ----------
const waechterPlan = (id, F) => ({ id, hoehe: 2.1, gelenke: { wurzel: [null, 0, 0, 0], koerper: ["wurzel", 0, .55, 0], kopf: ["koerper", 0, 1.36, 0], rad: ["kopf", 0, 1.92, .02], armR: ["koerper", .46, 1.2, 0], armL: ["koerper", -.46, 1.2, 0], handR: ["armR", .62, .86, -.08], handL: ["armL", -.62, .86, -.08], beinR: ["wurzel", .2, .5, 0], beinL: ["wurzel", -.2, .5, 0] },
  teile: () => {
    const t = [{ ...rohr([[0, .44, 0, .3], [0, .5, 0, .385], [0, .7, 0, .455], [0, .92, 0, .48], [0, 1.14, 0, .455], [0, 1.32, 0, .385], [0, 1.37, 0, .3]], 20), st: S.HOLZ, an: "koerper", a: F.holz, b: F.holz2, d: (x, y, z) => sin(atan2(x, z) * 10) * .05 - .02 }];
    for (const [y, r] of [[.6, .435], [1.23, .43]]) t.push({ ...rohr([[0, y - .055, 0, r + .005], [0, y - .045, 0, r + .035], [0, y + .045, 0, r + .035], [0, y + .055, 0, r + .005]], 20), st: S.METALL, an: "koerper", a: F.gold, b: F.rost, d: -.08 });
    // Wappen: ein kleines Mühlrad mit leuchtender Nabe
    t.push({ ...kugel([0, .92, -.475], [.17, .17, .05], 14), st: S.TUCH, an: "koerper", a: F.tuch, leicht: true }, { ...kugel([0, .92, -.52], [.055, .055, .035], 9), st: S.LICHT, an: "koerper", a: F.glut, b: F.gold, leicht: true }); for (let i = 0; i < 6; i++) { const w = i / 6 * TAU; t.push({ ...rohr([[cos(w) * .05, .92 + sin(w) * .05, -.53, .02], [cos(w) * .145, .92 + sin(w) * .145, -.52, .028]], 4), st: S.METALL, an: "koerper", a: F.gold, b: F.rost, d: -.1, leicht: true }); }
    // Kopf: runder Holzkopf unter Kesselhelm mit Zahnradkamm
    t.push({ ...kugel([0, 1.58, 0], [.33, .28, .31], 16), st: S.HOLZ, an: "kopf", a: F.gesicht }, { ...rohr([[0, 1.70, .02, .41], [0, 1.73, .02, .4], [0, 1.75, .02, .345], [0, 1.86, .02, .3], [0, 1.94, .02, .2], [0, 1.97, .02, .05]], 18), st: S.METALL, an: "kopf", a: F.helm, b: F.rost, d: -.1 });
    t.push(augen({ an: "kopf", mitte: [.135, 1.575, -.25], r: [.125, .135, .1], dreh: .3, iris: F.iris, lid: F.gesicht2 }), { ...rohr([[-.15, 1.43, -.255, .02], [-.07, 1.405, -.3, .05], [0, 1.42, -.32, .055], [.07, 1.405, -.3, .05], [.15, 1.43, -.255, .02]], 6, 2), st: S.FELL, an: "kopf", a: F.bart, leicht: true }, ...beide({ ...rohr([[.12, 1.41, -.28, .05], [.27, 1.42, -.24, .045], [.38, 1.54, -.18, .008]], 6, 2), st: S.FELL, an: "kopf", a: F.bart, leicht: true }));
    t.push({ f: (x, y, z) => { const p = hypot(y - 1.98, z - .02), w = atan2(y - 1.98, z - .02); return weichMax(weichMax(p - .2 - .035 * klemme(cos(w * 9) * 3, -1, 1), abs(x) - .045, .02), .07 - p, .02); }, lo: [-.09, 1.7, -.26], hi: [.09, 2.26, .3], h: .043, st: S.METALL, an: "rad", a: F.gold, b: F.rost, d: -.1 });
    // Arme mit Handschuhen, rechts die große Mehlschaufel
    t.push(...beide({ ...kugel([.47, 1.2, 0], [.15, .14, .15], 11), st: S.METALL, an: "armR", a: F.helm, b: F.rost, d: -.1 }), ...beide({ ...rohr([[.48, 1.16, 0, .085], [.6, 1, -.03, .08], [.63, .86, -.08, .08]], 8, 2), st: S.TUCH, an: "armR", a: F.tuch, b: F.tuch2, d: (x, y) => sin(y * 60) * .02 }), ...beide({ ...kugel([.64, .78, -.1], [.13, .13, .14], 11), st: S.GLATT, an: "handR", a: F.hand }));
    t.push({ ...rohr([[.66, .62, .5, .035], [.66, .78, -.1, .035], [.66, .92, -.62, .04]], 7), st: S.HOLZ, an: "handR", a: F.stiel }, { ...flaeche((u, v) => [.66 + (u - .5) * .52 * (1 - .25 * v * v), .93 + v * .16 - (.25 - (u - .5) ** 2) * .42, -.56 - v * .56], 7, 6, .07), st: S.METALL, an: "handR", a: F.gold, b: F.rost, d: -.05 });
    t.push(...beide({ ...rohr([[.2, .52, 0, .13], [.21, .3, 0, .12], [.21, .16, 0, .12]], 9), st: S.TUCH, an: "beinR", a: F.tuch2 }), ...beide({ ...kugel([.21, .1, -.07], [.145, .11, .22], 11), st: S.GLATT, an: "beinR", a: F.stiefel }));
    return t; } });
function waechterGeht(L, Z) {
  const { G } = L, h = Z.gang * .8, st = sin(h); G.wurzel.position.set(0, abs(cos(h)) * .06 * Z.lauf + Z.sprung, Z.hol * .1 - Z.hieb * .35 + Z.stoss * .12); G.wurzel.rotation.set(0, Z.dreh, st * .09 * Z.lauf + Z.wank);
  G.koerper.rotation.set(Z.hol * .28 - Z.hieb * .5 + sin(Z.t * 1.6) * .015, st * .14 * Z.lauf - Z.hol * .25, 0); G.koerper.scale.y = 1 + sin(Z.t * 1.6) * .012 - Z.stoss * .08; G.kopf.rotation.set(-Z.hol * .15 + Z.hieb * .2, sin(Z.t * .6) * .4 * (1 - Z.wach), sin(Z.t * 1.1) * .05 + Z.froh * sin(Z.t * 12) * .15); G.kopf.position.y = L.ruhe.kopf.y + Z.stoss * .12 + max(0, sin(Z.t * .9)) ** 20 * .06; G.rad.rotation.x = -Z.t * (.6 + Z.lauf * 3 + Z.hol * 9 + Z.froh * 12);
  G.armR.rotation.set(Z.hol * 2.5 - Z.hieb * -.35 - st * .45 * Z.lauf + Z.froh * 2.4, 0, Z.hol * .15 + .06); G.handR.rotation.set(Z.hol * .5 + Z.hieb * -1.2 + 1.05 * (1 - Z.lauf * .3), 0, 0); G.armL.rotation.set(Z.hol * 2.1 + Z.hieb * .5 + st * .55 * Z.lauf + Z.froh * (2.4 + sin(Z.t * 13) * .3), 0, -.08 - Z.hol * .35); G.handL.rotation.set(.1, 0, 0);
  G.beinR.rotation.x = st * .7 * Z.lauf - Z.hieb * .35; G.beinL.rotation.x = -st * .7 * Z.lauf + Z.hieb * .3;
}

// ---------- Arten und Farben ----------
const HOLZGOLD = { holz: "#8a4a9e", holz2: "#6d3488", gold: "#ffc63d", rost: "#e0762c", helm: "#4b6fd8", tuch: "#ff6a4d", tuch2: "#ffd25e", gesicht: "#f0b77a", gesicht2: "#c97f4c", bart: "#fff3da", hand: "#ffe9c2", stiel: "#b0622e", stiefel: "#c23a5c", glut: "#ffe88a", iris: "#36c4d8" };
export const ARTEN = {
  fluse: [flusePlan("g-fluse", { oben: "#ff4f9c", mitte: "#ff6fb4", streif: "#ffc23f", dunkel: "#c42a86", fuss: "#ff8a2b", knopf: "#2fd0c4", iris: "#28b7d6" }), fluseGeht, { takt: 7.5, breit: .5 }],
  kraehe: [kraehePlan("g-kraehe", { kleid: "#3a4fd0", brust: "#ffb54a", feder: "#ff7a36", feder2: "#22b6d6", kupfer: "#ffa14f", rost: "#d9481f", iris: "#ffc21f" }), kraeheGeht, { takt: 9, breit: .5, luft: 1 }],
  molch: [molchPlan("g-molch", { haut: "#22c7b8", oben: "#12a6c0", bauch: "#ffe08a", fleck: "#ffe14f", kieme: "#ff5a8c", flosse: "#ff9a4a", mund: "#7a1f4a", iris: "#ff9b26" }), molchGeht, { takt: 8, breit: .55, lang: 1.7 }],
  muschel: [muschelPlan("g-muschel", { oben: "#ff4d4a", unten: "#ff7440", band: "#ffc46b", fleisch: "#b95cf0", fleisch2: "#ff9fe0", zunge: "#ff4f86", iris: "#2fc48a", fuss: "#ffb52e", tang: "#2fbf6a" }), muschelGeht, { takt: 7, breit: .75 }],
  bock: [bockPlan("g-bock", { fell: "#57b947", oben: "#3fa050", streif: "#c9ec5a", maul: "#f5e6a0", horn: "#ffcf6b", horn2: "#e58a3a", distel: "#d23cf0", distel2: "#ff7ae0", kelch: "#2f8f4e", huf: "#6a3a86", iris: "#ff8a1f" }), bockGeht, { takt: 7.5, breit: .5, lang: 1.4 }],
  beisser: [beisserPlan("g-beisser", { haut: "#38b6ff", oben: "#2f7df0", spitze: "#a56bff", streif: "#c8f6ff", bauch: "#eafcff", rachen: "#a3164f", zunge: "#ff6f9a", flosse: "#ffb63a", iris: "#ff7a1f" }), beisserGeht, { takt: 7, breit: .5, luft: 1, lang: 1.4 }],
  motte: [mottePlan("g-motte", { kopf: "#7a4be0", leib: "#5a35c4", ring: "#ff8ae0", kragen: "#ffd2f0", kragen2: "#ff9ad2", flu1: "#7b3ff0", flu2: "#3a2bb8", flu3: "#e04fd8", glut: "#5cffe6", iris: "#39e0c8" }), motteGeht, { takt: 6, breit: .5, luft: 1 }],
  waechter: [waechterPlan("g-waechter", HOLZGOLD), waechterGeht, { takt: 6.5, breit: .55 }],
  goldfluse: [flusePlan("g-goldfluse", { oben: "#ffc21f", mitte: "#ffd84f", streif: "#fff6c0", dunkel: "#e08a12", fuss: "#ff5a7a", knopf: "#ff4f9c", iris: "#8a4bf0", krone: 1 }), fluseGeht, { takt: 7.5, breit: .5, gross: 1.2, glanz: "#ffd34a" }],
  opalmolch: [molchPlan("g-opalmolch", { haut: "#f3e8ff", oben: "#c9e6ff", bauch: "#fff4e4", fleck: "#ff9ff0", kieme: "#7a6bff", flosse: "#4fe6e0", mund: "#6a2f8a", iris: "#ff5aa8", stoff: S.PERLMUTT, leucht: .7 }), molchGeht, { takt: 8, breit: .55, lang: 1.7, gross: 1.2, glanz: "#b8f4ff" }],
  sturmbeisser: [beisserPlan("g-sturmbeisser", { haut: "#6a3fe0", oben: "#4a22b8", spitze: "#ffe14a", streif: "#ff8af0", bauch: "#e2d4ff", rachen: "#5a0f5a", zunge: "#ff5a8a", flosse: "#ffee5a", iris: "#ffd21f", blitz: 1 }), beisserGeht, { takt: 7, breit: .5, luft: 1, lang: 1.4, gross: 1.2, glanz: "#ffe95a" }],
  mondmotte: [mottePlan("g-mondmotte", { kopf: "#fff1d6", leib: "#ffdca8", ring: "#ffb84a", kragen: "#ffffff", kragen2: "#bfe6ff", flu1: "#8fd8ff", flu2: "#fff0c2", flu3: "#5a8cf0", glut: "#fff6a8", iris: "#5a6bff", mond: 1, schweif: 1, gross: 1.12 }), motteGeht, { takt: 6, breit: .5, luft: 1, gross: 1.2, glanz: "#fff2b0" }],
};

// ---------- Vom Wesen zur Bewegung ----------
// Ausholen läuft bis zum Treffer (Sonderangriffe: vorlauf, Schläge: 42 % der Dauer), der Hieb hat danach eine eigene Uhr und spielt auch zu Ende, wenn tat schon weg ist.
const HIEB = .46;
export function schwung(Z, w, dt) {
  const a = w.tat; let hol = 0; Z.hb += dt; if (w.tempoIst > 9 && Z.hb < HIEB) Z.hb = min(Z.hb, .13);   // im Sturmlauf bleibt der Hieb stehen
  if (a) { const A = ANGRIFFE[a.art], ti = a.treff ?? (A ? min(A.vorlauf || VORLAUF, a.dauer || 9) : (a.dauer || 1) * .42); if (a.t < ti - .07) { hol = glatt(0, ti * .75, a.t); Z.scharf = hol > .3; } else if (Z.scharf) hiebLos(Z); } else if (Z.scharf) { if (Z.hol > .6) hiebLos(Z); Z.scharf = false; }
  Z.hieb = Z.hb < .08 ? glatt(0, .08, Z.hb) : 1 - glatt(.16, HIEB, Z.hb); Z.rolle = klemme(Z.hb / HIEB, 0, 1) % 1; Z.hol = max(hol, Z.hb < .08 ? 1 : 0) * (1 - Z.hieb);
}
const hiebLos = (Z) => { Z.hb = 0; Z.scharf = false; };
export const neuesZ = () => ({ t: Math.random() * 40, gang: Math.random() * 6, lauf: 0, hol: 0, hieb: 0, hb: 9, scharf: false, rolle: 0, stoss: 0, sprung: 0, dreh: 0, wank: 0, froh: 0, grimm: 1, wach: 0, taumel: 0, blinz: 2, blitz: 0, zu: false });
export function rechne(Z, w, dt, takt) {
  const k = 1 - exp(-dt * 9), frei = w.zustand === "bunt", taumelt = !frei && w.betaeubt > 0, fest = w.fest > 0; if (!fest) Z.t += dt * (taumelt ? .6 : 1);
  const v = fest || taumelt ? 0 : w.tempoIst || 0; Z.lauf += (klemme(v / 2.2, 0, 1) - Z.lauf) * k; Z.gang += dt * takt * (.35 + .65 * min(v / 3.5, 1.6)) * (v > .05 ? 1 : 0);
  if (frei || taumelt) { Z.hol = Z.hieb = Z.rolle = 0; Z.hb = 9; Z.scharf = false; } else schwung(Z, w, dt); Z.stoss *= exp(-dt * 9); Z.blitz *= exp(-dt * 10); Z.taumel += ((taumelt ? 1 : 0) - Z.taumel) * k; Z.wach += ((w.zustand === "jagt" || w.zustand === "kaempft" ? 1 : 0) - Z.wach) * k;
  Z.sprung = 0; Z.dreh = 0; Z.wank = Z.taumel * sin(Z.t * 6) * .22;
  if (frei) { const t = w.t || 0; if (t < .4) Z.wank = sin(t * 48) * .28 * (1 - t / .4); else if (t < 1.15) { const p = (t - .4) / .75; Z.sprung = 4 * p * (1 - p) * 1.15; Z.dreh = glatt(0, 1, p) * TAU; } else Z.sprung = abs(sin((t - 1.15) * 7)) * .3 * exp(-(t - 1.15) * .4); }
  Z.froh += ((frei && (w.t || 0) > .3 ? 1 : 0) - Z.froh) * k; Z.grimm += ((frei || taumelt ? 0 : w.tat ? 1 : Z.wach > .5 ? .8 : .5) - Z.grimm) * k;
  if ((Z.blinz -= dt) < -.13) Z.blinz = 1.4 + Math.random() * 3.4;
}
function baue(art) {
  const [plan, geht, e] = ARTEN[art], L = leib(plan), Z = neuesZ(), u = L.eigen, aussen = new T.Group(); L.gruppe.scale.setScalar(e.gross || 1); aussen.add(L.gruppe); let wunsch = null;
  return { gruppe: aussen, L, Z, e, hoehe: plan.hoehe * (e.gross || 1), breit: e.breit * (e.gross || 1), lang: (e.lang || 1) * e.breit * (e.gross || 1), luft: e.luft || 0,
    zeige(w, dt) { rechne(Z, w, dt, e.takt); geht(L, Z, w); u.uBlitz.value = Z.blitz; u.uFroh.value = Z.froh; u.uGrimm.value = Z.grimm * (1 - Z.froh); u.uWirr.value = Z.taumel; u.uLid.value = Z.blinz < 0 ? 1 : Z.stoss * .8; u.uHauch.value.w += ((w.fest > 0 ? .5 : 0) - u.uHauch.value.w) * min(1, dt * 8); if (wunsch === null) u.uFarbe.value = klemme(w.zustand === "bunt" ? (w.t || 0) / .7 : 0, 0, 1); },
    bunt(v) { wunsch = v; u.uFarbe.value = v; Z.froh = v; }, blitz(v = 1) { Z.blitz = max(Z.blitz, v); }, treffer(v = 1) { Z.stoss = max(Z.stoss, v); Z.blitz = max(Z.blitz, v); }, zurueck() { wunsch = null; Object.assign(Z, neuesZ()); u.uWeg.value = 0; u.uHauch.value.w = 0; } };
}
export const GEGNERBILD = Object.fromEntries(Object.keys(ARTEN).map((a) => [a, () => baue(a)]));

// ---------- Schatten und Unfugwirbel: je ein Zeichenaufruf für alle ----------
const MAXBILD = 32;
function vielfach(geo, felder, vs, fs, ordnung) {
  const g = new T.InstancedBufferGeometry(); g.index = geo.index; g.attributes.position = geo.attributes.position; const f = {}; for (const n of felder) { f[n] = new T.InstancedBufferAttribute(new Float32Array(MAXBILD * 4), 4); f[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, f[n]); } g.instanceCount = 0;
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = ordnung; m.raycast = () => {}; return { m, g, f };
}
const SCHATTEN_V = GLSL + /* glsl */`attribute vec4 iOrt,iMass;varying vec2 q;varying float a;varying vec3 w;
void main(){q=position.xy*2.;float s=sin(iOrt.w),c=cos(iOrt.w);vec2 p=vec2(q.x*iMass.x,q.y*iMass.y+iMass.w);p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);w=vec3(iOrt.x+p.x,0.,iOrt.z+p.y);w.y=max(hoehe(w.xz),iOrt.y)+.05;a=iMass.z;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const SCHATTEN_F = GLSL + /* glsl */`varying vec2 q;varying float a;varying vec3 w;void main(){float r=length(q),d=a*(1.-smoothstep(.15,1.,r));if(d<.01)discard;gl_FragColor=vec4(nebel(mix(uDunkel*.35,vec3(.13,.07,.24),.6),w),d);}`;
const WIRBEL_V = GLSL + /* glsl */`attribute vec4 iOrt,iMass;varying vec2 q;varying vec4 m;varying vec3 w;
void main(){q=position.xy*2.;m=iMass;vec4 o=viewMatrix*vec4(iOrt.xyz,1.);o.xy+=q*iOrt.w;w=iOrt.xyz;gl_Position=projectionMatrix*o;}`;
// m.x Zeit, m.y Stärke. Beim Befreien weht der Wirbel auseinander, Konfetti und Schwindelsterne zeichnet zauber.js
const WIRBEL_F = GLSL + /* glsl */`varying vec2 q;varying vec4 m;varying vec3 w;
void main(){vec2 p=vec2(q.x,q.y*2.1);float r=length(p),a=atan(p.y,p.x),arm=sin(a*2.+log(r+.04)*5.5+m.x*7.),d=smoothstep(-.15,.25,arm)*(1.-smoothstep(.72,1.,r))*smoothstep(.03,.14,r);
 vec3 f=mix(vec3(.62,.24,.86),vec3(.24,.08,.42),smoothstep(.1,.7,r));f=mix(f,vec3(1.,.45,.85),smoothstep(.55,.95,arm)*.55);vec4 c=vec4(f,d*.95);
 for(int i=0;i<3;i++){float k=float(i),b=m.x*3.4+k*2.094;vec2 o=vec2(cos(b)*.82,sin(b)*.34+.2*sin(m.x*3.+k));c=mix(c,vec4(1.,.82,.35,1.),1.-smoothstep(.045,.075,length(q-o)));}
 c.a*=m.y;if(c.a<.01)discard;gl_FragColor=vec4(nebel(c.rgb,w),c.a);}`;

// ---------- Verwaltung ----------
const WEIT = 46, NAHE = 14, BEWEGT = 8;
// Szenen: ganze Gestalt hüpft, wiegt sich, steigt oder schüttelt sich; Mund und Kehle singen mit. ph versetzt jeden ein Stück
const MAUL = ["mund", "maul", "kinn", "kiefer"];
function spielt(tut, t, ph, g, G, mund) {
  if (mund) { if (tut === "singt") { const s = abs(sin(t * 2.6 + ph)) * (.85 + .15 * sin(t * 21)); for (const n of MAUL) if (G[n]) G[n].scale.y = max(G[n].scale.y, n === "kinn" ? 1 + 1.1 * s : .2 + 1.3 * s); } return; }
  const w = t * 5 + ph * 2.1, s = abs(sin(w));
  if (tut === "tanzt") { g.position.y += .42 * s; g.rotation.y += .7 * sin(w * .5); g.rotation.z = .17 * sin(w); const q = max(0, 1 - s * 4) * .14; g.scale.x *= 1 + q; g.scale.z *= 1 + q; g.scale.y *= 1 - q; }
  else if (tut === "singt") { const v = sin(t * 1.7 + ph * .5), a = abs(sin(t * 2.6 + ph)); g.rotation.z = .1 * v; g.scale.y *= 1 + .07 * a; g.scale.x *= 1 - .03 * a; }
  else if (tut === "steigt") { const h = 1 - exp(-t * .5); g.position.y += h * (3.2 + ph * .5) + .15 * sin(t * 2 + ph); g.rotation.y += t * .6; g.rotation.z = .1 * sin(t * 1.4 + ph); }
  else if (tut === "schuettelt") { const a = glatt(.3, .6, t) * (1 - glatt(1.9, 2.4, t)); g.rotation.z = .1 * sin(t * 27) * a; g.rotation.y += .22 * sin(t * 19) * a; g.position.y += .3 * max(0, sin(klemme((t - 2.4) / .5, 0, 1) * PI)); }
}
export function baueGegner(szene, R) {
  const gruppe = new T.Group(); gruppe.name = "gegner"; szene.add(gruppe); let BOSSE = {}, bild = 0; let bestelleBoss = null; import("./bosse.js").then((m) => { BOSSE = m.BOSSE || {}; bestelleBoss = m.bestelleBoss; }).catch(() => {});
  const vorrat = {}, da = new Map(), liste = [];
  const platte = new T.PlaneGeometry(1, 1, 5, 5), sch = vielfach(platte, ["iOrt", "iMass"], SCHATTEN_V, SCHATTEN_F, 2), wir = vielfach(new T.PlaneGeometry(1, 1), ["iOrt", "iMass"], WIRBEL_V, WIRBEL_F, 6); gruppe.add(sch.m, wir.m);
  const kugelR = new T.Sphere(), blick = new T.Frustum(), mat = new T.Matrix4();
  const hol = (art) => { const v = vorrat[art] ||= []; if (v.length) return v.pop(); const b = BOSSE[art]; if (b) { try { const x = typeof b === "function" ? b() : b.bau(); gruppe.add(x.gruppe); return x; } catch (f) { console.error("Boss " + art, f); delete BOSSE[art]; return null; } } if (!ARTEN[art]) return null; if (!istFertig(ARTEN[art][0])) { bestelle(ARTEN[art][0]); return null; } const x = baue(art); gruppe.add(x.gruppe); return x; };
  // Eins sofort (übersetzt den Shader mit), die übrigen Netze nebenbei
  const erst = (art, alle) => { const m = baue(art); m.gruppe.visible = false; gruppe.add(m.gruppe); (vorrat[art] ||= []).push(m); for (const a in alle) bestelle(alle[a][0]); };
  if (ZWEI) import("./gegner2.js").then((m) => { Object.assign(ARTEN, m.ARTEN2); erst("raschler", m.ARTEN2); }).catch((f) => console.error("Gegner 2", f)); else erst("fluse", ARTEN);
  // Wer nur für eine Szene auftritt, ist ein befreites Wesen, das die Regeln nicht kennen; steht das Original schon da, spielt es selbst mit
  let F = null; const truppe = [], rolle = new Map();
  const auftritt = (d) => {
    F = szenenschnitt(d); truppe.length = 0; rolle.clear(); if (!F) return; F.t = 0; const da1 = R.kampf?.wesen || [];
    for (const s of F.alleSchnitte) for (const [art] of REGIE[s.was]?.truppe || []) if (ARTEN[art]) bestelle(ARTEN[art][0]); else bestelleBoss?.(art);
    (F.regie.truppe || []).forEach(([art, x, z, tut], i) => {
      const echt = da1.find((w) => w.art === art && w.seite === "grau" && w.zustand === "bunt" && !rolle.has(w.id) && hypot(w.x - F.blick.x, w.z - F.blick.z) < 14); if (echt) { rolle.set(echt.id, tut); return; }
      const h = R.held; if (h && hypot(h.x - x, h.z - z) < 1.6) { const a = atan2(x - h.x, z - h.z); x = h.x + sin(a) * 1.9; z = h.z + cos(a) * 1.9; }
      const id = "szene-" + art + i; rolle.set(id, tut); truppe.push({ id, art, x, z, w: atan2(x - F.kamera.x, z - F.kamera.z), seite: "grau", zustand: "bunt", t: 9, tempoIst: 0, r: .5, betaeubt: 0, fest: 0, tat: null, phase: 1, boss: !ARTEN[art], deckel: false });
    });
  };
  const zurueck = (id, e) => { e.x.gruppe.visible = false; (vorrat[e.art] ||= []).push(e.x); da.delete(id); };
  const los = (von) => { const e = von && da.get(von.id ?? von); if (e?.x.Z?.scharf) hiebLos(e.x.Z); };   // Bild und Treffer fallen zusammen
  const weg = [bus.hoere("szenenbild", auftritt), bus.hoere("geschoss", ({ von }) => los(von)), bus.hoere("treffer", ({ von, an, krit }) => { los(von); const e = an && da.get(an.id ?? an); if (e) (e.x.treffer || e.x.blitz)?.call(e.x, krit ? 1.3 : 1); })];
  return { gruppe, exemplare: da, enden() { weg.forEach((f) => f()); szene.remove(gruppe); },
    // Höhe über dem Kopf für Namen und Balken
    kopf(id) { const e = da.get(id); return e ? e.py + e.x.hoehe : null; },
    update(dt, R1 = R, kamera) {
      arbeite(2.5); bild++; const h = R1.held || R1.kampf.held; liste.length = 0; mat.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); blick.setFromProjectionMatrix(mat);
      for (const e of da.values()) e.noch = false;
      if (F) F.t += dt; for (const w of truppe) { w._d = -20; liste.push(w); }
      for (const w of R1.kampf.wesen) { if (w.seite !== "grau" || w.zustand === "weg") continue; let d = hypot(w.x - h.x, w.z - h.z); if (F) d = min(d, hypot(w.x - F.blick.x, w.z - F.blick.z)); if (d > (w.boss ? WEIT * 1.6 : WEIT)) continue; w._d = d - (w === R1.kampf.ziel ? 30 : 0) - (w.boss ? 30 : 0); let i = liste.length; liste.push(w); while (i && liste[i - 1]._d > w._d) { liste[i] = liste[i - 1]; i--; } liste[i] = w; }
      if (liste.length > NAHE) liste.length = NAHE; let ns = 0, nw = 0, neu = 0, reg = 0; const zeit = R1.zeit || 0;
      for (const w of liste) {
        let e = da.get(w.id); if (e && e.art !== w.art) { zurueck(w.id, e); e = null; }
        if (!e) { if (neu) continue; const x = hol(w.art); if (!x) continue; neu++; x.zurueck?.(); x.gruppe.visible = true; e = { x, art: w.art, an: 0, px: w.x, py: boden(w.x, w.z), pz: w.z, w: w.w, wirbel: 1, weg: 0, noch: true, wz: Math.random() * 9, nr: bild & 3 }; da.set(w.id, e); }
        e.noch = true; e.weg = 0; e.an = min(1, e.an + dt * 3); e.px = w.x; e.pz = w.z; const b = boden(w.x, w.z); e.py += (b - e.py) * min(1, dt * 14); let dw = (w.w - e.w) % TAU; if (dw > PI) dw -= TAU; if (dw < -PI) dw += TAU; e.w += dw * min(1, dt * 10);
        const x = e.x, g = x.gruppe; g.position.set(e.px, e.py, e.pz); g.rotation.y = e.w; const gr = e.an < 1 ? 1 - (1 - e.an) ** 3 * cos(e.an * 5) : 1; g.scale.setScalar(max(.01, gr)); g.rotation.z = 0; const tut = F && rolle.get(w.id), ph = tut ? e.nr + w.x * 1.7 % 3 : 0; if (tut) spielt(tut, F.t, ph, g);
        kugelR.center.set(e.px, e.py + x.hoehe * .5, e.pz); kugelR.radius = x.hoehe * 1.4 + 1; const sicht = blick.intersectsSphere(kugelR); g.visible = sicht;
        // Die acht nächsten im Bild bewegen sich jedes Mal, die übrigen jedes vierte Bild
        e.stau = (e.stau || 0) + dt; if (sicht && (reg++ < BEWEGT || (bild + e.nr) % 4 === 0 || !(e.lief > 0))) { e.lief = 1; if (x.L && x.L.eigen.uBlick) { const a = atan2(-(h.x - w.x), -(h.z - w.z)) - e.w, u = x.L.eigen.uBlick.value; u.x += (klemme(-sin(a), -1, 1) * .34 * (cos(a) > -.2 ? 1 : 0) - u.x) * min(1, dt * 6); } x.zeige(w, min(e.stau, .1), zeit); if (tut && x.L) spielt(tut, F.t, ph, g, x.L.G, true); e.stau = 0; }
        if (!sicht) continue;
        if (x.L?.netz && !w.boss) { const n = x.L.netz, v = x.voll ||= n.geometry, z = w._d < 20 ? v : grob(v, .08); if (n.geometry !== z) n.geometry = z; }
        const frei = w.zustand === "bunt"; if (ns < MAXBILD) { const br = x.breit || w.r || .5; const vz = x.L?.G.wurzel?.position.z || 0; sch.f.iOrt.setXYZW(ns, e.px + sin(e.w) * vz, b, e.pz + cos(e.w) * vz, e.w); sch.f.iMass.setXYZW(ns++, br * 1.35 * gr, (x.lang || br) * 1.3 * gr, x.luft ? .3 : .46, ((x.lang || br) - br) * .35); }
        e.wirbel += ((frei || w.betaeubt > 0 ? 0 : 1) - e.wirbel) * min(1, dt * 14); e.wz += dt;
        if (nw < MAXBILD) { const wu = x.L?.G.wurzel?.position, vz = wu ? wu.z : 0, kx = e.px + sin(e.w) * vz, kz = e.pz + cos(e.w) * vz, ky = e.py + x.hoehe + (wu ? max(0, wu.y) + (x.Z ? x.Z.hol * .22 : 0) : 0) + (x.luft && x.Z ? .1 : 0) + .16 + sin(e.wz * 2) * .04; if (e.wirbel > .05) { wir.f.iOrt.setXYZW(nw, kx, ky, kz, (.17 + x.hoehe * .06) * (2 - e.wirbel) * gr); wir.f.iMass.setXYZW(nw++, e.wz, e.wirbel, 0, 0); } }
      }
      for (const [id, e] of da) if (!e.noch) { e.weg += dt * 2.6; const u = e.x.L?.eigen?.uWeg; if (u) u.value = min(1, e.weg); else e.x.gruppe.scale.setScalar(max(.01, 1 - e.weg)); if (e.weg >= 1) { if (u) u.value = 0; zurueck(id, e); } }
      sch.g.instanceCount = ns; wir.g.instanceCount = nw; sch.m.visible = ns > 0; wir.m.visible = nw > 0; for (const f of [sch.f.iOrt, sch.f.iMass, wir.f.iOrt, wir.f.iMass]) f.needsUpdate = true;
    } };
}

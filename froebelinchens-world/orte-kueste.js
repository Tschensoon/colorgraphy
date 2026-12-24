// Scherbenküste: Scherbenhafen mit der Seerose Zwei, Leuchtturm mit drehendem Licht, Korallenbucht, Sandbank, Muschelbrunnen.
import { T, bus } from "./kern.js";
import { hoehe, hindernis, rasterNeu, STEGE, zufall } from "./karte.js";
import { mat } from "./welt.js";
import { HOLZ, HOLZ2, haus, kiste, fass, roden } from "./bau.js";
import { Schein } from "./orte-wald.js";
import { Orte, Regung, fertig, kreis, eck, kette, lampion, moewe, fahne, rumpf, kahn, blumen, palme, seil } from "./orte-see.js";
import { Glaeser, GLASFARBEN, glut, oben, szenisch, aufstieg } from "./orte-glas.js";
const { sin, cos, PI, max, min, hypot, abs, exp, atan2 } = Math;
const BUNT = ["#ff6f7f", "#ffc93c", "#38c8b8", "#9a7cff", "#ff9a5c", "#5ab8ff"], KORALLE = ["#ff6a7a", "#ff9a4a", "#ff7fc8", "#a77cff", "#ffc24a"];
export const TURM = [44, -92], TUER = [-12, -119];

// Scherben: rund geschliffen, liegen wie Bonbons im Sand
const scherben = (B, x, z, r, n, saat) => { const q = zufall(saat * 313 + 7); for (let i = 0; i < n; i++) { const w = q() * 6.28, d = r * Math.sqrt(q()), X = x + cos(w) * d, Z = z + sin(w) * d, s = .12 + .16 * q(); B.kugel(s, GLASFARBEN[(i + saat) % 8], { x: X, y: hoehe(X, Z) + s * .15, z: Z, sy: .42, sx: 1.25, ry: w, n: 6, art: 7, glut: .28 + .3 * q(), unten: false }); } };
function koralle(B, x, z, s, f, saat) { B.am(x, z, saat, s, (B) => { for (let i = 0; i < 7; i++) { const w = i * .9 + saat, h = .9 + .9 * ((i * 3) % 5) / 4, r = .25 + .5 * ((i * 2) % 3) / 2, X = cos(w) * r, Z = sin(w) * r; B.rohr([[X * .2, -.2, Z * .2], [X * .75, h * .45, Z * .75], [X, h, Z]], .13, f, { l: 4, n: 6, glut: .12, unten: false }).kugel(.19, "#fff0dc", { x: X, y: h, z: Z, n: 6, unten: false }).rohr([[X * .75, h * .45, Z * .75], [X * 1.6 - Z * .3, h * .85, Z * 1.6 + X * .3]], .09, f, { l: 2, n: 5, glut: .12, unten: false }).kugel(.13, "#fff0dc", { x: X * 1.6 - Z * .3, y: h * .85, z: Z * 1.6 + X * .3, n: 5, unten: false }); } }); kreis(x, z, .75 * s); }
const faecher = (B, x, z, s, f, f2, ry) => { B.am(x, z, ry, s, (B) => { for (const k of [-1, 0, 1]) B.flaeche((u, v) => { const a = (u - .5) * 1.7 + k * .5, r = v * (1.7 + .18 * sin(u * 22)); return [sin(a) * r, cos(a) * r - .1, k * .16 + .16 * sin(u * 9 + k) * v]; }, 14, 4, f, { f2, glut: .1, unten: false }); B.stein(0, 0, 0, .5, "#ffd0a0", 3); }); kreis(x, z, .7 * s); };
function schirmkoralle(B, x, z, h, s, f, f2) { const y = hoehe(x, z); B.rohr([[x, y - .4, z], [x + .2, y + h * .5, z], [x, y + h, z]], .28 * s, f2, { l: 6, n: 8, unten: false }); B.dreh([[1.7, 0], [1.55, .35], [.9, .75], [0, .92]].map(([a, b]) => [a * s, b * s]), f, { x, y: y + h - .1, z, n: 16, unten: false }).dreh([[0, .3], [1.68, 0]].map(([a, b]) => [a * s, b * s]), f2, { x, y: y + h - .1, z, n: 16, unten: false, ao: .75 }); for (let i = 0; i < 8; i++) { const a = i * .785, r = 1.1 * s; B.kugel(.17 * s, "#fff0dc", { x: x + sin(a) * r, y: y + h + .52 * s, z: z + cos(a) * r, sy: .5, n: 6, unten: false }); } kreis(x, z, .5 * s); }
function muschelbrunnen(B, x, z) { B.am(x, z, 0, 1, (B) => { B.dreh([[1.05, -.2], [.95, .15], [1.15, .4], [1.02, .46], [.88, .34], [0, .3]], "#ffd6b8", { n: 18, art: 4 }).rad(.95, .95, .03, "#5fe6ee", { y: .36, n: 16, art: 7, glut: .7, unten: false }); B.kipp(0, .45, -.75, -1.15, 0, 0, (B) => B.flaeche((u, v) => { const a = (u - .5) * 2.6, ri = cos(u * 8 * 2 * PI), r = 1.7 * v * (1 - .1 * abs(u - .5) + .03 * ri); return [sin(a) * r, .5 * sin(v * PI * .8) + .06 * ri * v, cos(a) * r]; }, 28, 5, "#ff8f9e", { f2: "#fff0e0", glut: .15, unten: false })); B.kugel(.3, "#fff6ea", { y: .78, z: -.35, n: 10, art: 7, glut: .45, unten: false }); for (const s of [-1, 0, 1]) B.rohr([[s * .1, .95, -.3], [s * .35, 1.05, 0], [s * .55, .4, .3]], .03, "#d4fbff", { n: 3, l: 6, art: 7, glut: .8, unten: false }); }); kreis(x, z, 1.1); }

// ---------- Hafen ----------
function steg(B) {
  const q = zufall(41), TON = ["#e0a868", "#d29858", "#edb87a", "#c98a50"], S = STEGE.slice(0, 2);
  B.hin(0, 1.5, 0, 0, 1, (B) => S.forEach(([a, b, c, d], k) => { const quer = b - a > d - c, von = quer ? a : c, bis = quer ? -63.5 : d, breit = quer ? d - c : b - a, mi = quer ? (c + d) / 2 : (a + b) / 2, n = Math.round((bis - von) / .5);
    for (let i = 0; i < n; i++) { const l = von + (i + .5) * (bis - von) / n, L = breit + .22 * q(), m = mi + .1 * (q() - .5), o = { y: .035 - .012 * q(), ry: .03 * (q() - .5), unten: false, art: 2 }; quer ? B.brett(.46, .09, L, TON[(q() * 4) | 0], { x: l, z: m, ...o }) : B.brett(L, .09, .46, TON[(q() * 4) | 0], { x: m, z: l, ...o }); }
    for (const s of [-1, 1]) { const m = max(1, Math.round((bis - von) / 3.2)); let alt = null; for (let i = 0; i <= m; i++) { const l = von + .15 + i * (bis - von - .3) / m, x = quer ? l : mi + s * breit / 2, z = quer ? mi + s * breit / 2 : l; if (!quer && s < 0 && z < -102.5) { alt = null; continue; } const y = min(-.6, hoehe(x, z) - 1.7); B.rad(.14, .12, .85 - y, "#a8653f", { x, y, z, n: 6, art: 1, unten: false }).rad(.16, .12, .14, BUNT[(i + k * 2 + (s > 0)) % 6], { x, y: .8, z, n: 6, unten: false }); const p = [x, .66, z]; if (alt) seil(B, alt, p, .2); alt = p; } } }));
}
// Die Seerose Zwei: Rumpf in Korallenrot, zwei Masten, elf Bullaugen je Seite
function schiff(R, x, z) {
  R.hin(x, 0, z, 0, 1, (R) => R.regt(0, 0, 0, [1, 0, 0], { pendel: .025, hub: .07, ph: 1 }, (R) => R.hin(0, 2.3, 0, 0, 1, (R) => {
    const fo = rumpf(R, 13, 4.4, 3.2, "#ff5f5a", { f2: "#ff8a5c", nu: 18, nv: 12, unten: false }), band = (s, h) => { const p = fo(s, 1); return [p[0], p[1] - h, p[2] * (1 - h * .09) + .03]; };
    for (const s of [-1, 1]) for (const [h, r, f] of [[0, .13, "#fff1d8"], [.35, .06, "#ffd24a"]]) R.rohr([0, .12, .3, .5, .7, .88, 1].map((u) => { const p = band(u * 1.95 - .975, h); return [p[0], p[1], p[2] * s]; }), r, f, { l: 18, n: 5, unten: false });
    R.flaeche((u, v) => { const p = fo(u * 1.8 - .9, (v * 2 - 1) * .92); return [p[0], -.32, p[2] * .96]; }, 10, 1, "#e0a868", { art: 1, unten: false });
    for (let i = 0; i < 11; i++) { const p = band(-.78 + i * .155, 0); R.hin(p[0], p[1] - .95, p[2] * .93 + .03, 0, 1, (R) => R.ring(.25, .07, "#ffd24a", { n: 12, nr: 4, unten: false }).rad(.23, .23, .06, "#ffe08a", { rx: PI / 2, mitte: 1, n: 10, art: 7, glut: 1, unten: false })); }
    // Aufbau, Masten, Segel mit Seerose
    R.box(3.2, 1.5, 2.4, "#fff1d8", { x: 3.2, y: -.3, art: 1, unten: false }).box(3.7, .16, 2.9, "#38b8b0", { x: 3.2, y: 1.2, unten: false }); for (const k of [-.9, 0, .9]) R.box(.55, .6, .08, "#ffd27a", { x: 3.2 + k, y: .3, z: 1.22, art: 7, glut: .95, unten: false }); R.rad(.3, .24, 1, "#ff7fa8", { x: 4.1, y: 1.3, n: 9, unten: false });
    for (const [X, h, b, f, f2] of [[-2.9, 8.2, 3.6, "#fff6e6", "#ffd0a8"], [.7, 9.6, 4.2, "#ff9fb8", "#fff0e0"]]) { R.rad(.17, .1, h, HOLZ, { x: X, y: -.4, n: 7, art: 1, unten: false }).rad(.08, .08, b, HOLZ2, { x: X, y: h * .84, rz: PI / 2, mitte: 1, n: 5, unten: false }).rad(.09, .09, b * 1.15, HOLZ2, { x: X, y: h * .3, rz: PI / 2, mitte: 1, n: 5, unten: false });
      R.flaeche((u, v) => { const e = b * (.94 + .2 * v); return [X + (u - .5) * e, h * .83 - v * h * .52, .12 + .75 * sin(v * PI * .9) * (1 - .35 * abs(u - .5))]; }, 8, 6, f, { f2, art: 5, glut: .16, unten: false });
      if (X > 0) for (let i = 0; i < 7; i++) { const a = -1.35 + i * .45; R.kugel(.42, i % 2 ? "#ff5f8f" : "#fff6e6", { x: X + sin(a) * .5, y: h * .52 + cos(a) * .5, z: .95, sx: .42, sy: 1.1, sz: .16, rz: -a, n: 6, unten: false }); } }
    R.rohr([[-6.1, .3, 0], [-7.4, .9, 0], [-8.4, 1.5, 0]], .1, HOLZ, { n: 5, l: 4, unten: false }).flaeche((u, v) => [-3.1 - u * 4.8 * (1 - v), 7 * v + .6 + u * .5 * (1 - v), .4 * sin(u * PI) * (1 - v)], 6, 6, "#ffc93c", { f2: "#fff0c0", art: 5, unten: false });
    seil(R, [.7, 9.1, 0], [-8.3, 1.5, 0], .3); seil(R, [.7, 9.1, 0], [6.2, .5, 0], .5);
    kette(R, [.7, 9.1, 0], [-2.9, 7.8, 0], 7, .4, undefined, .13); kette(R, [.7, 9.1, .1], [6.2, .5, .1], 14, .6, BUNT, .13); kette(R, [-2.9, 7.7, .1], [-8.2, 1.6, .1], 12, .6, BUNT, .13); for (let i = 0; i < 6; i++) R.kugel(.2, BUNT[i], { x: -5 + i * 1.7, y: .45, z: 1.9 - .35 * abs(i - 2.5) * .5, n: 7, art: 7, glut: 1, unten: false });
  })));
  fahne(R, x + .7, 11.4, z, "#38b8b0", 1, 1.8, .9); fahne(R, x - 2.9, 10, z, "#ff5f8f", 2, 1.4, .7);
}
// ---------- Leuchtturm: oben sitzt ein Einmachglas als Lampe ----------
const TH = 8.2;
function turm(B) {
  const [x, z] = TURM; B.am(x, z, 0, 1, (B) => {
    const rad = (v) => 2.35 - .95 * v + .35 * exp(-v * 9); for (let i = 0; i < 8; i++) B.flaeche((u, v) => { const a = u * 2 * PI, t = (i + v) / 8, r = rad(t); return [sin(a) * r, t * TH, cos(a) * r]; }, 26, 2, i % 2 ? "#fff3e2" : ["#ff6a62", "#ff8a4a", "#ff6a8a", "#ff6a62"][i >> 1], { art: 2, unten: i < 1 });
    for (let i = 0; i < 12; i++) { const a = i * PI / 6; B.stein(sin(a) * 2.75, .1, cos(a) * 2.75, .5 + .15 * (i % 3), ["#ffd0a0", "#f2a99a", "#d9b0e0"][i % 3], i + 1); }
    B.box(1.6, 2.5, .3, "#fff3e2", { z: 2.35, rund: .1 }).box(1.2, 2.1, .3, "#2f9fb0", { z: 2.45, art: 1, rund: .1 }).kugel(.08, "#ffd24a", { x: .4, y: 1, z: 2.66, n: 6 }).ring(.3, .06, "#ffd24a", { y: 1.65, z: 2.63, n: 12, unten: false }).box(2.1, .2, 1, "#ffd6b8", { z: 2.9, art: 4 });
    for (const [a, v] of [[-.45, .42], [.42, .6], [-.3, .78]]) B.hin(sin(a) * rad(v), v * TH, cos(a) * rad(v), a, 1, (B) => B.rad(.42, .42, .14, "#ffd24a", { rx: PI / 2, mitte: 1, n: 14, unten: false }).rad(.32, .32, .1, "#ffe08a", { z: .06, rx: PI / 2, mitte: 1, n: 12, art: 7, glut: .9, unten: false }).brett(.05, .62, .05, "#ffd24a", { z: .13, unten: false }).brett(.62, .05, .05, "#ffd24a", { z: .13, unten: false }));
    // Galerie
    B.dreh([[1.4, 0], [2.2, .35], [2.25, .55], [0, .55]], "#38b0b8", { y: TH - .1, n: 20, unten: false }).ring(2.12, .07, "#ffd24a", { y: TH + 1.25, rx: PI / 2, n: 24, nr: 4, unten: false }); for (let i = 0; i < 14; i++) { const a = i * PI / 7; B.brett(.07, .85, .07, "#fff3e2", { x: sin(a) * 2.12, y: TH + .85, z: cos(a) * 2.12, ry: a, art: 0, unten: false }); }
  }); kreis(x, z, 3);
}
// Zwei drehende Lichtbahnen in einem Aufruf
function strahl(x, y, z) {
  const p = [], e = [], ix = []; for (let k = 0; k < 2; k++) for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) { p.push(x, y, z); e.push(s, i / 6, k); if (i && s > 0) { const a = p.length / 3 - 1; ix.push(a - 3, a - 1, a - 2, a - 2, a - 1, a); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("ecke", new T.Float32BufferAttribute(e, 3)); g.setIndex(ix); g.boundingSphere = new T.Sphere(new T.Vector3(x, y, z), 75);
  const m = new T.Mesh(g, mat(`attribute vec3 ecke;uniform float uWinkel,uAn;varying vec3 w,e;void main(){float a=uWinkel+ecke.z*3.14159;vec3 d=normalize(vec3(sin(a),.02,cos(a))),q=position+d*(.4+ecke.y*68.)*max(uAn,.01),s=normalize(cross(d,cameraPosition-q));w=q+s*ecke.x*mix(.7,6.5,ecke.y);e=ecke;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, `varying vec3 w,e;uniform float uAn,uFarbe;
vec3 vf(float k){k=mod(k,4.);return k<1.?vec3(1.,.42,.42):k<2.?vec3(1.,.82,.36):k<3.?vec3(.35,.92,.72):vec3(.45,.68,1.);}
void main(){float k=uFarbe+e.z*2.,f=fract(k),q=1.-abs(e.x);vec3 c=mix(vf(floor(k)),vf(floor(k)+1.),smoothstep(.75,1.,f));float n=texture2D(uRausch,vec2(e.y*1.4-uUhr*.03,e.x*.2+.3)).r;float a=(smoothstep(0.,.8,q)*.5+pow(max(q,0.),5.)*.35)*(1.-e.y)*(.55+.45*(1.-e.y))*(.7+.6*n)*uAn;gl_FragColor=vec4(c*1.08,min(a*.95,.8));}`, { uWinkel: { value: 0 }, uAn: { value: 0 }, uFarbe: { value: 0 } }, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, side: T.DoubleSide })); m.renderOrder = 25; m.matrixAutoUpdate = false; m.visible = false; return m;
}
const quallchen = (R, x, y, z, s, f, ph) => R.regt(x, y, z, [.3, 0, 1], { pendel: .1, hub: .45, ph }, (R) => { R.dreh([[.5, 0], [.48, .2], [.32, .42], [0, .5]].map(([a, b]) => [a * s, b * s]), f, { x, y, z, n: 10, art: 7, glut: .7, f2: "#fff4e0", unten: false }).kugel(.16 * s, "#fff6d0", { x, y: y + .1 * s, z, n: 6, art: 7, glut: 1.1, unten: false }); for (let i = 0; i < 5; i++) { const a = i * 1.257; R.rohr([[x + sin(a) * .3 * s, y + .05, z + cos(a) * .3 * s], [x + sin(a) * .36 * s, y - .4 * s, z + cos(a) * .3 * s], [x + sin(a + .6) * .26 * s, y - .85 * s, z + cos(a + .6) * .26 * s]], .025 * s, f, { n: 3, l: 4, art: 7, glut: .6, unten: false }); } });

export function baue(szene, q = {}) {
  const O = new Orte(szene, "scherbenkueste"), SZ = szenisch({ "seerose-zwei-hupt": 67, "leuchtturm-an": 69, "quallen-steigen": 72 });
  // ---------- Scherbenhafen ----------
  const S = new Schein(), E = new Glaeser();
  const hafen = O.ort(-64, -88, 18, (B, R) => {
    steg(B);
    B.am(-70.6, -84.6, .06, 1, (B) => haus(B, { b: 4.6, t: 3.6, h: 2.4, dh: 1.9, wand: "#8fdcd8", wandArt: 1, dachf: "#ff7a5c", dach2: "#ffb07a", laden: "#ffd24a", tuerf: "#ff5f7a", schlot: false, streben: false })); eck(-70.6, -84.6, 2.5, 2);
    B.am(-53.6, -84.8, -.08, 1, (B) => haus(B, { b: 4.8, t: 3.6, h: 2.5, dh: 2, wand: "#ffc7a0", wandArt: 1, dachf: "#7a6ff0", dach2: "#c79cff", laden: "#38b8b0", tuerf: "#38b8b0", streben: false })); eck(-53.6, -84.8, 2.6, 2);
    kiste(B, -65.8, 1.5, -84.2, .8, .2); kiste(B, -65.7, 2.3, -84.3, .55, .6); fass(B, -66.9, 1.5, -83.6, 1); kiste(B, -57.6, 1.5, -85.4, .8, -.2); fass(B, -58, 1.5, -84.2, .9); kreis(-66.2, -84, .8); kreis(-57.8, -84.9, .75);
    // Wimpelkette über dem Steganfang
    for (const x of [-66, -58]) { const y = hoehe(x, -87.2); B.rad(.13, .1, 4.2, "#a8653f", { x, y: y - .3, z: -87.2, n: 6, art: 1 }).kugel(.2, "#ffd24a", { x, y: y + 4, z: -87.2, n: 7, unten: false }); kreis(x, -87.2, .2); } { const a = oben(-66, -87.2, 3.7), b = oben(-58, -87.2, 3.7); seil(B, a, b, .5, .05); for (let i = 1; i < 12; i++) { const t = i / 12, y = a[1] - 2 * t * (1 - t), x = a[0] + 8 * t; B.flaeche((u, v) => [x + (u - .5) * .46 * (1 - v), y - v * .6, a[2]], 1, 1, BUNT[i % 6], { art: 5, unten: false }); } }
    kahn(R, -66.6, 0, -97.4, 1.35, "#38b8b0", "#8ff0dc", { ph: 2 }); kahn(R, -57.6, 0, -101, -.3, "#ffb52e", "#ffe08a", { ph: 4, L: 3 });
    for (const [x, z, h, n] of [[-76.4, -82.2, 5.4, .8], [-48.6, -85.4, 5.8, -.9]]) palme(B, x, z, h, n, 9); blumen(B, -73.6, hoehe(-73.6, -82), -82, .5, 9, BUNT, 3); blumen(B, -50.6, hoehe(-50.6, -82.4), -82.4, .5, 9, BUNT, 5);
    scherben(B, -63, -83.6, 4.5, 14, 1); for (let i = 0; i < 4; i++) moewe(R, -64 + i * 3, 9 + i * .8, -100 - i * 2, 4 + i, i * 1.9);
  }, { feld: [-80, -94, 36, 24], mal: (L) => { L.schatten(-70.6, -84.6, 2.3, 1.8, 0, 2.6).schatten(-53.6, -84.8, 2.4, 1.8, 0, 2.6).pflaster(-62, -81.6, 7, 2).pflaster(-62, -85, 2, 2.4); } });
  for (const [x, z, s, i, w] of [[-68, -82.3, 1, 4, 4], [-56, -82.4, .85, 5, 2], [-59.7, -87, .7, 0, 0]]) { E.glas(x, hoehe(x, z), z, s, GLASFARBEN[i], { wunsch: w }); S.hof(x, hoehe(x, z) + s * .45, z, s * 1.8, GLASFARBEN[i], 0, i, .8); } kreis(-68, -82.3, .4); kreis(-56, -82.4, .35);
  hafen.g.add(S.netz(), E.netz());
  const SB = new Regung(); schiff(SB, -72, -109.6); const boot = SB.netz(), dampf = aufstieg([[-67.9, 4.9, -109.6, "#ffffff"], [-67.9, 4.9, -109.4, "#fff0d8"]], 12, { gr: .75, hoch: 4, weit: 1.2, streu: 2.2, formen: 5 }); boot.visible = false; hafen.g.add(boot, dampf.m);   // steht bereit, sobald Mimi hupt

  // ---------- Leuchtturm ----------
  const L1 = new Glaeser(), LS = new Schein(), [tx, tz] = TURM, ty = hoehe(tx, tz) + TH + .45, licht = strahl(tx, ty + 1.45, tz);
  const turmOrt = O.ort(tx, tz + 4, 12, (B, R) => { turm(B);
    for (const [x, z, h, n] of [[36.6, -92.4, 5.6, -.8], [51.6, -91.6, 6, .8]]) palme(B, x, z, h, n, 9); blumen(B, 41, hoehe(41, -88.6), -88.6, .5, 9, BUNT, 7); blumen(B, 47.4, hoehe(47.4, -88.8), -88.8, .55, 9, BUNT, 8);
    B.am(53.4, -86.6, -.6, 1, (B) => { B.box(1.8, .9, .8, "#ff9f6a", { art: 1 }).box(2, .1, 1, "#fff1d8", { y: .9 }); for (let i = 0; i < 4; i++) B.rad(.13, .15, .24, BUNT[i], { x: -.65 + i * .42, y: 1, n: 8, unten: false }); }); eck(53.4, -86.6, 1, .55, -.6); fahne(R, tx, ty + 3.5, tz, "#ff6a8a", 0, 1.5, .8); scherben(B, 40, -80, 4, 12, 4);
  }, { feld: [34, -98, 22, 22], mal: (L) => { L.schatten(tx, tz, 2.2, 2.2, 0, 4).pflaster(44, -86.4, 3, 2.4).pflaster(44, -83, 1.6, 2); } });
  L1.glas(tx, ty, tz, 3, "#ffcf4a", { wunsch: 0, deckel: 1, seg: 22, schild: false, gruppe: 1 }).glas(39.6, hoehe(39.6, -90.2), -90.2, .95, "#ff7fd0", { wunsch: 1 }).glas(48.4, hoehe(48.4, -90.2), -90.2, .85, "#46a8ff", { wunsch: 4 }); kreis(39.6, -90.2, .38); kreis(48.4, -90.2, .35);
  LS.fleck(tx, hoehe(tx, -86) + .1, -86, 4, "#ffd98a", 4, 1, .8); for (const [x, z, f] of [[39.6, -90.2, "#ff7fd0"], [48.4, -90.2, "#46a8ff"]]) LS.hof(x, hoehe(x, z) + .45, z, 1.8, f); for (const r of [5, 2.4]) LS.hof(tx, ty + 1.4, tz, r, "#ffd98a", 7, r);
  const lampe = L1.netz(), hof = LS.netz(); hof.material.uniforms.uKegel.value.set(1, 0, 0, 0); hof.material.uniforms.uDuck.value = 1; turmOrt.g.add(lampe, hof); O.gruppe.add(licht);

  // ---------- Korallenbucht: der Kampfplatz bleibt im Umkreis von 12,5 m frei ----------
  const BS = new Schein();
  const bucht = O.ort(112, -84, 17, (B, R) => { const wo = (a, r) => [112 + sin(a) * r, -84 + cos(a) * r];
    for (const [a, r, s, i] of [[2.55, 13.9, 1.5, 0], [2.8, 15, 1.9, 2], [3.6, 14.6, 1.6, 1], [3.9, 14, 1.3, 3], [-1.25, 14.4, 1.2, 4], [1.2, 13.8, 1.3, 0], [.75, 14.2, 1, 2]]) koralle(B, ...wo(a, r), s, KORALLE[i], a * 3);
    for (const [a, r, s, i] of [[2.3, 14, 1.5, 1], [3.3, 15.6, 2, 3], [4.35, 14, 1.4, 0], [1.75, 14.4, 1.3, 2]]) faecher(B, ...wo(a, r), s, KORALLE[i], KORALLE[(i + 2) % 5], sin(a) * -.5);
    for (const [a, r, h, s, i] of [[2.05, 15.6, 3.8, 1.35, 2], [3.05, 17.5, 5.2, 1.8, 0], [4.05, 16.4, 4.2, 1.5, 3], [3.45, 18.6, 3.4, 1.2, 4]]) schirmkoralle(B, ...wo(a, r), h, s, KORALLE[i], "#fff0dc");
    // Muschelbogen am Zugang von Westen
    { const x = 97.6, z = -80.6, y = hoehe(x, z); B.rohr([[-.3, -.4, -2.7], [-.1, 2.4, -2.6], [0, 4, -1.4], [0, 4.5, 0], [0, 4, 1.4], [-.1, 2.4, 2.6], [-.3, -.4, 2.7]].map(([a, b, c]) => [x + a + c * .35, y + b, z + c]), .42, "#ff9f8a", { l: 18, n: 9, unten: false }); for (let i = 0; i < 9; i++) { const a = -1.3 + i * .325; B.kugel(.24, i % 2 ? "#fff0dc" : BUNT[i % 6], { x: x + sin(a) * 2.6 * .35 + .3, y: y + 1.9 + cos(a) * 2.6, z: z + sin(a) * 2.6 + .32, n: 7, unten: false }); } for (const c of [-2.7, 2.7]) kreis(x - .3 + c * .35, z + c, .5); }
    scherben(B, 112, -84, 12.5, 34, 2); for (let i = 0; i < 3; i++) moewe(R, 108 + i * 4, 9 + i, -98 - i * 2, 4 + i, i * 2.3);
  }, { feld: [96, -100, 32, 32], mal: (L) => { L.licht(112, -84, 7, .5); } });
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 4 + 9 * ((i * .618) % 1), x = 112 + sin(a) * r, z = -84 + cos(a) * r; BS.hof(x, hoehe(x, z) + .3, z, .12, i % 2 ? "#ffe9a0" : "#9affee", 6, i * 1.3); } bucht.g.add(BS.netz());
  O.leben(bucht, 72, (R) => { for (let i = 0; i < 9; i++) { const a = 1.7 + i * .36, r = 12.5 + 2.5 * (i % 3); quallchen(R, 112 + sin(a) * r, 2.7 + .7 * (i % 3), -84 + cos(a) * r, 1 + .35 * ((i * 2) % 3), GLASFARBEN[i % 8], i * 1.4); } });

  // ---------- Sandbank ----------
  const bank = O.ort(-118, -86, 15, (B, R) => {
    scherben(B, -118, -86, 11, 40, 5); for (const [x, z, h, n] of [[-128.6, -79.4, 5.6, -.8], [-107.6, -76.8, 5.2, .8]]) palme(B, x, z, h, n, 9);
    kahn(R, -122, -.2, -100, .5, "#ff7a8a", "#ffd0a8", { ph: 1, L: 3.4 }); B.am(-126.4, -88.6, .4, 1, (B) => B.kipp(0, .75, 0, 0, 0, .1, (B) => { const fo = rumpf(B, 4.2, 1.7, .9, "#38a8d0", { f2: "#a0ecff", unten: false }); for (const s of [-1, 1]) B.rohr([0, .25, .5, .75, 1].map((u) => fo(u * 1.94 - .97, s)), .07, "#fff1d8", { l: 10, n: 4, unten: false }); })); eck(-126.4, -88.6, 2, .8, .4);
    for (const [x, z, s, i] of [[-119.6, -94.6, 1, 0], [-110.6, -88.2, .9, 2], [-125.6, -92.6, .8, 3]]) koralle(B, x, z, s, KORALLE[i], i + 1);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, r = 7.5 + 2 * sin(i * 3); B.am(-118 + sin(a) * r, -86 + cos(a) * r, a * 2, .9, (B) => { for (let k = 0; k < 5; k++) B.kugel(.3, KORALLE[i % 5], { x: .26 * cos(k * 1.257), y: .06, z: .26 * sin(k * 1.257), ry: -k * 1.257, sx: 1.1, sy: .32, sz: .42, n: 6, unten: false }); }); }   // Seesterne
  }, { feld: [-132, -100, 28, 28], mal: (L) => { L.schatten(-126.4, -88.6, 1.8, .8, .4, 1).licht(-118, -86, 5, .4); } });
  const KG = new Glaeser(), KS = new Schein(); for (const [x, z, s, i, k, w] of [[-120.4, -90.6, 1.7, 5, .5, 4], [-115.2, -79.4, .9, 1, -.3, 0], [-109, -84.6, .7, 6, .2, 2]]) { KG.glas(x, hoehe(x, z) - .1, z, s, GLASFARBEN[i], { kipp: k, wunsch: w }); kreis(x - sin(k) * s * .4, z, s * .42); KS.hof(x - sin(k) * s * .4, hoehe(x, z) + s * .4, z, s * 1.7, GLASFARBEN[i]); } for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 9 * ((i * .618) % 1); KS.hof(-118 + sin(a) * r, .9, -86 + cos(a) * r, .1, "#ffe9a0", 6, i * 1.9); } bank.g.add(KG.netz(), KS.netz());
  O.leben(bank, 70, (R) => { const x = -118.4, z = -84.6, y = hoehe(x, z) - .02; R.hin(x, y, z, -.25, 1, (R) => { R.box(2, .5, 1.1, "#fff1d8", { art: 1, unten: false }).box(1.8, .2, 1, "#ff8a9e", { y: .5, z: .05, art: 5, rund: .1, unten: false }).box(1.8, .9, .2, "#ff8a9e", { y: .65, z: -.45, art: 5, rund: .1, unten: false }); for (const s of [-1, 1]) R.box(.12, 1.5, 1.1, "#e8b878", { x: s * 1, y: .1, art: 1, unten: false }); for (let i = 0; i < 8; i++) R.flaeche((u, v) => { const a = -.25 + v * 1.75; return [-1.08 + (i + u) * .27, 1.35 + sin(a) * .85, .55 - cos(a - .1) * 1.15 + .15]; }, 1, 6, i % 2 ? "#fff6ea" : "#38b8c8", { art: 5, unten: false }); }); R.rad(.05, .04, 3.4, HOLZ2, { x: x + 1.7, y, z: z - .3, n: 5, unten: false }); fahne(R, x + 1.7, y + 3.1, z - .3, "#ffc93c", 1, 1.2, .7); lampion(R, x - 1.7, y + 2, z + .3, "#ffd76a", 1, 1); R.rohr([[x - 1.3, y, z + .2], [x - 1.35, y + 1.9, z + .25], [x - 1.7, y + 2, z + .3]], .04, HOLZ2, { n: 4, l: 6, unten: false }); });

  // ---------- Muschelbrunnen am Strandweg ----------
  const quelle = O.ort(-20, -72, 6, (B, R) => { muschelbrunnen(B, -20, -72); scherben(B, -18, -75.5, 6, 26, 9); blumen(B, -22.4, hoehe(-22.4, -73), -73, .5, 9, BUNT, 2); blumen(B, -17.6, hoehe(-17.6, -73.2), -73.2, .45, 8, BUNT, 4); }, { feld: [-26, -78, 12, 12], mal: (L) => { L.schatten(-20, -72, 1.1, 1.1, 0, 1).pflaster(-20, -71.6, 2.3); } });
  O.leben(quelle, 68, (R) => { scherben(R, -38, -80, 7, 60, 11); scherben(R, 2, -80, 9, 80, 12); });
  // Nach Quest 71: Schlüssel an der Laterne, daneben die Klingel
  O.leben(quelle, 71, (R) => { const x = -16.2, z = -82, y = hoehe(x, z); R.rohr([[x, y - .3, z], [x, y + 2.3, z], [x, y + 2.75, z]], .09, HOLZ, { l: 3, n: 6, unten: false }).kugel(.16, "#ffd24a", { x, y: y + 2.85, z, n: 8, unten: false }).rohr([[x - .95, y + 2.45, z], [x, y + 2.6, z], [x + .95, y + 2.45, z]], .06, HOLZ2, { l: 6, n: 5, unten: false });
    R.regt(x - .9, y + 2.45, z, [.1, 0, 1], { pendel: .12, ph: 1 }, (R) => { const X = x - .9, Y = y + 1.72; R.rad(.012, .012, .3, "#6a5148", { x: X, y: Y + .45, z, n: 3, unten: false }).rad(.24, .1, .16, "#ff7a5c", { x: X, y: Y + .34, z, n: 8, unten: false }).rad(.17, .2, .36, "#ffe08a", { x: X, y: Y, z, n: 8, art: 7, glut: 1.1, unten: false }).rad(.22, .22, .06, "#ff7a5c", { x: X, y: Y - .05, z, n: 8, unten: false });
      R.ring(.15, .04, "#ffd24a", { x: X, y: Y - .28, z: z + .12, n: 12, unten: false }).rad(.035, .035, .5, "#ffd24a", { x: X, y: Y - .92, z: z + .12, n: 5, unten: false }).brett(.2, .07, .05, "#ffd24a", { x: X + .11, y: Y - .86, z: z + .12, art: 0, unten: false }).brett(.15, .07, .05, "#ffd24a", { x: X + .09, y: Y - .72, z: z + .12, art: 0, unten: false }); });
    R.regt(x + .9, y + 2.45, z, [.1, 0, 1], { pendel: .2, ph: 2.6 }, (R) => { const X = x + .9, Y = y + 1.85; R.dreh([[.34, 0], [.3, .08], [.22, .3], [.14, .44], [0, .48]], "#ffc93c", { x: X, y: Y, z, n: 14, unten: false }).ring(.33, .035, "#fff0c0", { x: X, y: Y + .02, z, rx: PI / 2, n: 14, nr: 4, unten: false }).kugel(.09, "#ff5f7a", { x: X, y: Y - .06, z, n: 7, unten: false }).rohr([[X, Y - .06, z], [X, Y - .5, z]], .018, "#ff5f7a", { l: 1, n: 3, unten: false }).kugel(.07, "#ff5f7a", { x: X, y: Y - .55, z, n: 6, unten: false }); }); });
  // Nach Quest 73: Lagerfeuer, vier Laternen im Kreis
  const FX = -25, FZ = -85.5, fy = hoehe(FX, FZ), FS = new Schein(); O.leben(quelle, 73, (R) => {
    for (let i = 0; i < 9; i++) { const a = i * .698; R.stein(FX + sin(a) * .85, fy + .05, FZ + cos(a) * .85, .24, ["#ffcfa8", "#f2a99a", "#d9b0e0"][i % 3], i + 1); } for (let i = 0; i < 4; i++) R.rad(.12, .1, 1.25, HOLZ, { x: FX, y: fy + .22, z: FZ, ry: i * .785, rx: PI / 2 - .25, mitte: 1, n: 6, unten: false });
    for (let i = 0; i < 8; i++) { const a = i * .785, r = i % 2 ? .3 : .12; R.regt(FX, fy, FZ, [sin(a), 0, cos(a)], { pendel: .13, hub: .07, ph: i * 1.7 }, (R) => R.dreh([[0, 0], [.2, .16], [.17, .42], [.07, .8], [0, 1.05]].map(([p, q]) => [p * (i % 2 ? 1 : 1.35), q * (i % 2 ? .9 : 1.35)]), ["#ff6a3c", "#ffb52e", "#ff8a3a", "#ffe08a"][i % 4], { x: FX + sin(a) * r, y: fy + .18, z: FZ + cos(a) * r, n: 7, art: 7, glut: 1.1, unten: false })); }
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .785, x = FX + sin(a) * 2.2, z = FZ + cos(a) * 2.2, y = hoehe(x, z); R.rad(.3, .3, .1, "#fff1d8", { x, y, z, n: 9, unten: false }).rad(.2, .23, .42, GLASFARBEN[[0, 1, 2, 5][i]], { x, y: y + .1, z, n: 9, art: 7, glut: 1, unten: false }).rad(.3, .1, .2, "#ffd24a", { x, y: y + .52, z, n: 9, unten: false }).ring(.11, .025, "#ffd24a", { x, y: y + .8, z, n: 10, nr: 4, unten: false }); }
    for (const [a, l] of [[.1, 1.5], [PI, 1.5]]) { const x = FX + sin(a) * 3.1, z = FZ + cos(a) * 3.1; R.rad(.26, .24, l, HOLZ, { x, y: hoehe(x, z) + .2, z, rz: PI / 2, mitte: 1, n: 9, art: 1, unten: false }); } });
  FS.hof(FX, fy + .8, FZ, 3, "#ff9a3a").fleck(FX, fy + .1, FZ, 4.2, "#ffab4a", 4, 0, 1.2); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .785; FS.hof(FX + sin(a) * 2.2, fy + .35, FZ + cos(a) * 2.2, 1.1, GLASFARBEN[[0, 1, 2, 5][i]]); } for (let i = 0; i < 10; i++) FS.hof(FX + .4 * sin(i * 2.4), fy + .6, FZ + .4 * cos(i * 2.4), .09, "#ffc24a", 6, i * 1.6);
  const glanz = FS.netz(); glanz.visible = false; quelle.g.add(glanz); const HI = { 71: [hindernis({ x: -16.2, z: -82, r: .2 })], 73: [hindernis({ x: FX, z: FZ, r: 1.05 }), hindernis({ x: FX + 3.1 * sin(.1), z: FZ + 3.1 * cos(.1), b: .8, t: .28 }), hindernis({ x: FX, z: FZ - 3.1, b: .8, t: .28 })] }; for (const l of Object.values(HI)) for (const o of l) o.an = false;
  roden([[FX, FZ, 3.4], [-70.6, -84.6, 2.6, 2.1], [-53.6, -84.8, 2.7, 2.1], [tx, tz, 3], [44, -83, 7.5, 6], [-20, -72, 1.4], [-62, -90, 2.1, 5]]);

  // Das Licht wird langsam, wenn es auf die Kellertür zeigt
  let kurs = 0; bus.hoere("szenenbild", ({ was }) => { if (was === "seerose-zwei-hupt") { kurs = 1; dampf.los(); } });
  let an = 0, winkel = 2, farbe = 0; const ziel = atan2(TUER[0] - tx, TUER[1] - tz);
  return { gruppe: O.gruppe, x: 0, z: -84, r: 120, deko(d) { O.deko(d); },
    update(dt, RG, k) {
      const R = SZ.R(RG, dt), s = fertig(R, 69) ? 1 : 0; O.update(dt, R); for (const nr in HI) { const da = fertig(R, nr); for (const o of HI[nr]) if (o.an !== da) { o.an = da; rasterNeu(); } } glanz.visible = fertig(R, 73);
      boot.visible = fertig(R, 67); kurs = max(0, kurs - dt / 3); boot.position.x = -26 * kurs * kurs; dampf.takt(dt);   // läuft von Westen ein und legt an
      an += (s - an) * min(1, dt * 1.1);
      licht.visible = an > .01 && hypot(k.position.x - tx, k.position.z - tz) < 130; const u = licht.material.uniforms, d = (((ziel - winkel) % PI) + PI * 1.5) % PI - PI / 2; winkel = (winkel + dt * .55 * (1 - .82 * exp(-d * d * 14))) % (2 * PI); farbe = (farbe + dt * .22) % 4; u.uWinkel.value = winkel; u.uAn.value = an; u.uFarbe.value = farbe;
      if (turmOrt.g.visible) { glut(lampe, 1, s ? 1 : .12, dt); hof.material.uniforms.uKegel.value.y = an; hof.material.uniforms.uDuck.value = 1 - an; }
    } };
}

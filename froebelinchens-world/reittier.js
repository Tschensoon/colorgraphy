// Rennschnecke Blitz und die Regenbogenschnecke: ein Netz, ein Zeichenaufruf, kriecht und wippt im Vertexshader.
import { T } from "./kern.js";
import { ell, kap, weichMin } from "./figur-giraffe.js";
import { Zeug, zeugStoff } from "./zeug.js";
const { sin, cos, abs, min, max, sqrt, hypot, atan2, PI } = Math;

const ARTEN = {
  blitz: { haut: "#ffc04d", bauch: "#fff0c4", haus: "#f0483e", haus2: "#ffe9b8", sattel: "#2f6fd8", zier: "#ffd23f", iris: "#3a2413", wange: "#ff8a6a" },
  regenbogen: { haut: "#a9e6ff", bauch: "#ffffff", haus: "#ff8ad0", haus2: "#ffffff", sattel: "#8a54e0", zier: "#ffe066", iris: "#3a2470", wange: "#ff9ed0", bunt: true },
};
export const SITZ = { y: .74, z: -.2 };                                           // Sattel, relativ zur Schnecke

// Maßraum wie bei den Figuren: Blick +z, form() dreht nach -z
const koerper = (() => {
  const fuss = ell(0, .13, -.12, .37, .17, 1.2), mitte = ell(0, .38, .2, .31, .3, .55), hals = kap(0, .42, .55, 0, .84, .96, .26, .22), kopf = ell(0, .98, 1.06, .29, .26, .28), stielR = kap(.13, 1.12, 1.06, .21, 1.47, 1.12, .055, .045);
  return (x, y, z) => weichMin(weichMin(weichMin(weichMin(fuss(x, y, z), mitte(x, y, z), .16), hals(x, y, z), .18), kopf(x, y, z), .12), stielR(abs(x), y, z), .07);
})();
const HAUS = [0, .84, -.62], windung = (y, z) => { const a = y - HAUS[1], b = z - HAUS[2]; return hypot(a, b) / .2 - atan2(a, b) / (2 * PI); };
const haus = (x, y, z) => { const e = ell(...HAUS, .43, .6, .6), f = windung(y, z), g = abs(f - Math.round(f)); return e(x, y, z) + .035 * max(0, 1 - g * 5) * min(1, abs(x) * 6); };

const NETZE = {};
function netzVon(art) {
  const F = ARTEN[art], q = new Zeug();
  q.form(koerper, [-.5, -.08, -1.42], [.5, 1.62, 1.44], .062, 1, F.haut, { b: F.bauch, art: 7, d: (x, y, z) => max(.1 - y, z > .8 ? .07 - hypot(x * .55, y - .78) : -1), ao: (x, y) => .62 + .38 * min(1, y * 2.2), weg: (x, y, z) => haus(x, y, z) < -.05 });
  q.form(haus, [-.54, .16, -1.32], [.54, 1.52, .06], .056, 1, F.haus, { b: F.haus2, art: F.bunt ? 8 : 0, d: F.bunt ? (x, y, z) => { const a = y - HAUS[1], b = z - HAUS[2]; return hypot(a, b) * 1.3 + abs(x) * .7; } : (x, y, z) => { const f = windung(y, z); return .13 - abs(f - Math.round(f)); }, ao: (x, y) => .68 + .32 * min(1, max(0, y - .3) * 2), weg: (x, y, z) => koerper(x, y, z) < -.06 });
  q.an("koerper");
  // Augen auf Stielen, Lächeln, Wangen
  for (const s of [-1, 1]) {
    const x = s * .21, y = 1.52, z = -1.13; q.kugel(.135, "#ffffff", { x, y, z, art: 0, n: 16 });
    q.teil(new T.SphereGeometry(.137, 18, 12, 0, PI * 2, 0, .82), F.iris, { x: x - s * .004, y, z: z - .002, rx: -PI / 2 + .08, art: 0, f2: "#0d0508", d: (a, b) => b - .115 }); q.kugel(.034, "#ffffff", { x: x - .04, y: y + .05, z: z - .125, art: 4, n: 8 });
    q.rohr([[x - .12, y + .09, z - .05], [x, y + .15, z - .04], [x + .12, y + .09, z - .05]], .013, "#2a1512", { l: 8, n: 5 });
    q.kugel(.06, F.wange, { x: s * .19, y: .93, z: -1.265, sz: .3, ry: -s * .6, art: 7, n: 10 });
  }
  q.rohr([-1, -.5, 0, .5, 1].map((t) => [t * .12, .86 + .05 * t * t, -1.335 + .035 * t * t]), .014, "#7a2a22", { l: 10, n: 6 });
  // Sattel mit Zügeln und Wimpel
  q.dreh([[.3, -.05], [.315, 0], [.28, .05], [.16, .06], [0, .045]], F.sattel, { x: 0, y: .69, z: -.2, sx: .98, sz: 1.05, art: 2, f2: F.zier, d: (x, y, z) => hypot(x, z) - .265 }); q.ring(.31, .022, F.zier, { y: .675, z: -.2, rx: PI / 2, sy: 1.05, art: 3 });
  for (const s of [-1, 1]) q.rohr([[s * .1, .98, -.36], [s * .27, .92, -.62], [s * .28, .92, -.98]], .016, F.sattel, { art: 2, l: 10, n: 6 }); q.teil(new T.TorusGeometry(.285, .02, 6, 24), F.sattel, { y: .93, z: -1.02, rx: .35, art: 2 });
  q.rohr([[.1, 1.3, .95], [.12, 1.7, 1.05], [.12, 2.05, 1.12]], .016, "#fff2d0", { art: 1, l: 6, n: 6 }); q.kugel(.035, F.zier, { x: .12, y: 2.07, z: 1.12, art: 3, n: 8 });
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(.42, -.12); s.lineTo(0, -.26); s.closePath(); q.teil(new T.ShapeGeometry(s), F.bunt ? "#ff6ab0" : F.zier, { x: .12, y: 2.03, z: 1.12, ry: -1, art: 2, f2: F.haus, d: (x, y) => .035 - abs(y + .13) - x * .02 }); }
  if (F.bunt) for (let i = 0; i < 9; i++) { const w = i / 8 * PI; q.kugel(.035, ["#ffe066", "#ff6a9a", "#6af0c0"][i % 3], { x: cos(w) * .44, y: .84 + sin(w) * .62, z: .62 + .02, art: 4, n: 7 }); }
  else {                                                                       // Blitz auf beiden Seiten und hinten
    const s = new T.Shape(); [[.03, .26], [-.13, -.03], [-.02, -.03], [-.07, -.26], [.14, .06], [.03, .06], [.12, .26]].forEach(([x, y], i) => s[i ? "lineTo" : "moveTo"](x, y)); s.closePath(); const g = () => new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 1 });
    q.teil(g(), F.zier, { x: 0, y: .9, z: 1.215, art: 4 }); for (const k of [-1, 1]) q.teil(g(), F.zier, { x: k * .435, y: .86, z: .62, ry: k * PI / 2, art: 4 });
  }
  return q.geo();
}
const VOR = { name: "schnecke", kopf: "uniform float uKriech,uEile;\n", teil: `{
 float y=position.y,z=position.z,u=1.-smoothstep(.05,.5,y),k=smoothstep(-.55,-.95,z),st=smoothstep(1.12,1.5,y)*k,wi=smoothstep(1.3,2.1,y)*step(.5,z);
 transformed.x*=1.+.09*u*sin(z*7.+uKriech*7.);transformed.z+=.05*u*sin(z*7.+uKriech*7.+1.);transformed.y+=.03*(1.-u)*sin(z*1.6+uKriech*3.5)*(.3+uEile);
 transformed.y+=.05*k*sin(uKriech*3.5+.8)*uEile+.012*sin(fZeit*2.);transformed.z+=st*(.05*sin(fZeit*2.3+position.x*3.)+.16*uEile);transformed.x+=st*.05*sin(fZeit*1.7+position.x*9.);
 transformed.z+=wi*uEile*.12;transformed.x+=step(1.7,y)*step(.5,z)*max(z-1.13,0.)*.4*sin(fZeit*9.-z*12.);}
` };
const STALL = {};                                                               // je Tier ein Netz mit Stoff, sonst übersetzt jedes Aufsteigen neu
/** art: Kennung aus stand.reittiere; alles mit „regenbogen“ ist bunt, sonst Blitz */
export function reittier(art) { const id = /regenbogen/.test(art) ? "regenbogen" : "blitz"; return STALL[id] ||= baue(id); }
reittier.muster = () => new T.Mesh(new T.PlaneGeometry(.01, .01), zeugStoff(undefined, VOR, { uKriech: { value: 0 }, uEile: { value: 0 } }));
function baue(id) {
  const uni = { uKriech: { value: 0 }, uEile: { value: 0 } }, m = new T.Mesh(NETZE[id] ||= netzVon(id), zeugStoff(undefined, VOR, uni)); m.frustumCulled = false;
  return { netz: m, art: id, sitz: SITZ, zeige(dt, tempo) { uni.uKriech.value += tempo * dt * .55; uni.uEile.value += (min(1, tempo / 9) - uni.uEile.value) * min(1, dt * 5); return .02 * sin(uni.uKriech.value * 3.5) * uni.uEile.value; }, weg() { m.removeFromParent(); } };
}
